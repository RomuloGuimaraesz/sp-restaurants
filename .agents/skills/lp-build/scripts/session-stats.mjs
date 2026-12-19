#!/usr/bin/env node
// session-stats.mjs · landing-page-skills
//
// Measures a run from the agent platform's own session exports, so nobody has
// to trust what the agents wrote about themselves. Prints a Markdown report:
// sessions, events (model switches, compactions, errors), totals by skill and
// by model, an optional cost estimate, and how the sessions line up with the
// entries in .lp/memory.md.
//
// Usage:
//   node session-stats.mjs [--memory .lp/memory.md] [--prices prices.json] [--config opencode.jsonc] export.json [...]
//
// With --config, each session's steps are compared with its agent's "steps" limit.
//
// Reads OpenCode session exports (`opencode session export <id> > file.json`).
// Duplicate exports of the same session are counted once. No dependencies.

import { readFileSync } from "node:fs";
import { basename } from "node:path";

// ---------- arguments ----------

const args = process.argv.slice(2);
let memoryPath = null;
let pricesPath = null;
let configPath = null;
const files = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--memory") memoryPath = args[++i];
  else if (args[i] === "--prices") pricesPath = args[++i];
  else if (args[i] === "--config") configPath = args[++i];
  else if (args[i] === "-h" || args[i] === "--help") usage(0);
  else files.push(args[i]);
}
if (files.length === 0) usage(1);

function usage(code) {
  console.error("usage: node session-stats.mjs [--memory .lp/memory.md] [--prices prices.json] [--config opencode.jsonc] <export.json> [...]");
  process.exit(code);
}

// ---------- helpers ----------

const fmtN = (n) => Math.round(n).toLocaleString("en-US");
const fmtMin = (ms) => `${(ms / 60000).toFixed(1)} min`;
const iso = (ms) => (Number.isFinite(ms) ? new Date(ms).toISOString().slice(0, 19) + "Z" : "n/a");
const hhmm = (ms) => new Date(ms).toISOString().slice(11, 16);
const fmtDur = (ms) => {
  const m = Math.round(ms / 60000);
  return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}` : `${m} min`;
};
const emptyTok = () => ({ input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0 });
const addTok = (t, s) => {
  if (!s) return;
  t.input += s.input ?? 0;
  t.output += s.output ?? 0;
  t.reasoning += s.reasoning ?? 0;
  t.cacheRead += s.cache?.read ?? 0;
  t.cacheWrite += s.cache?.write ?? 0;
};
const modelId = (m) => (m ? `${m.providerID ?? "?"}/${m.id ?? m.modelID ?? "?"}` : "unknown");
const end = (m) => m.time?.completed ?? m.time?.created ?? 0;

// ---------- load sessions ----------

const byId = new Map();
const writeHits = []; // { n, model, at }: a tool call that wrote memory entry #n
// A tool call writes the memory only if it edits or writes .lp/memory.md, or if a shell
// command redirects into it. Reading it (cat, sed, grep) never counts.
function writesMemory(name, inp) {
  const path = String(inp.path ?? inp.filePath ?? inp.file_path ?? "");
  if (path) return /(^|\/)\.lp\/memory\.md$/.test(path);
  const cmd = String(inp.command ?? "");
  return /(>>?|\btee\b(\s+-a)?)\s*["']?[^\s"'|;&]*\.lp\/memory\.md/.test(cmd);
}
for (const file of files) {
  let data;
  try {
    data = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    console.error(`skipping ${file}: ${e.message}`);
    continue;
  }
  if (!data?.info?.id || !Array.isArray(data.messages)) {
    console.error(`skipping ${file}: not a session export`);
    continue;
  }
  const prev = byId.get(data.info.id);
  if (!prev || (data.info.time?.updated ?? 0) > (prev.data.info.time?.updated ?? 0)) {
    byId.set(data.info.id, { file: basename(file), data });
  }
}

const sessions = [];
for (const { file, data } of byId.values()) {
  const msgs = data.messages;
  const s = {
    file,
    id: data.info.id,
    title: data.info.title ?? "",
    agents: new Set(),
    skill: null,
    start: msgs[0]?.time?.created ?? data.info.time?.created,
    end: Math.max(...msgs.map(end)),
    steps: 0,
    workMs: 0,
    questionMs: 0,
    prompts: 0,
    tok: emptyTok(),
    perModel: new Map(),
    tools: {},
    events: [],
    blockedMs: 0,
    reported: 0,
    hasReported: false,
  };

  let pendingError = null;
  for (const m of msgs) {
    if (m.type === "user") {
      s.prompts++;
      if (pendingError) {
        s.blockedMs += m.time.created - pendingError;
        pendingError = null;
      }
      const prompt = m.text ?? "";
      if (!s.skill) {
        const hit = prompt.match(/@(lp-build|lp-review)\b/);
        if (hit) s.skill = hit[1];
      }
    } else if (m.type === "assistant") {
      const model = modelId(m.model);
      if (m.agent) s.agents.add(m.agent);
      const dur = Math.max(0, end(m) - m.time.created);
      let qMs = 0;
      for (const c of m.content ?? []) {
        if (c.type !== "tool") continue;
        s.tools[c.name] = (s.tools[c.name] ?? 0) + 1;
        if (c.name === "skill" && !s.skill) s.skill = c.state?.input?.id ?? c.state?.input?.name ?? null;
        if (c.name === "question") qMs += Math.max(0, (c.time?.completed ?? 0) - (c.time?.created ?? 0));
        // Which model wrote which memory entry: new "### #nnn" headings in a call that writes the memory.
        const inp = c.state?.input ?? {};
        if (writesMemory(c.name, inp)) {
          const written = String(inp.content ?? inp.newString ?? inp.command ?? "");
          const before = String(inp.oldString ?? "");
          for (const hit of written.matchAll(/### #(\d{3,})/g)) {
            if (!before.includes(hit[0])) writeHits.push({ n: hit[1], model, at: c.time?.created ?? m.time.created });
          }
        }
      }
      s.steps++;
      s.workMs += dur - qMs;
      s.questionMs += qMs;
      addTok(s.tok, m.tokens);
      const pm = s.perModel.get(model) ?? { steps: 0, workMs: 0, tok: emptyTok(), first: m.time.created, last: end(m), reported: 0 };
      pm.steps++;
      pm.workMs += dur - qMs;
      pm.last = end(m);
      addTok(pm.tok, m.tokens);
      if (typeof m.cost === "number") { s.reported += m.cost; pm.reported += m.cost; s.hasReported = true; }
      s.perModel.set(model, pm);
      if (m.finish === "error" && !pendingError) pendingError = end(m);
    } else if (m.type === "compaction") {
      const model = modelId(m.model);
      addTok(s.tok, m.tokens);
      const pm = s.perModel.get(model) ?? { steps: 0, workMs: 0, tok: emptyTok(), first: m.time.created, last: m.time.created, reported: 0 };
      addTok(pm.tok, m.tokens);
      if (typeof m.cost === "number") { s.reported += m.cost; pm.reported += m.cost; s.hasReported = true; }
      s.perModel.set(model, pm);
      s.events.push({ at: m.time.created, kind: "compaction", detail: `context compacted (${m.reason ?? "?"})` });
    } else if (m.type === "model-switched") {
      s.events.push({ at: m.time.created, kind: "model switch", detail: `${modelId(m.previous)} → ${modelId(m.model)}` });
    } else if (m.type === "idle" && m.outcome === "failed") {
      const e = m.error ?? {};
      s.events.push({ at: m.time.created, kind: "error", detail: `${e.type ?? "error"}${e.status ? ` (${e.status})` : ""}: ${(e.message ?? "").slice(0, 90)}` });
      if (!pendingError) pendingError = m.time.created;
    } else if (m.type === "synthetic" && pendingError) {
      // A background job finishing can wake the session up without a prompt.
      s.blockedMs += m.time.created - pendingError;
      pendingError = null;
    }
  }
  if (data.info.agent) s.agents.add(data.info.agent);
  if (!s.skill) s.skill = [...s.agents].join("+") || "unknown";
  // Each skill belongs to one agent; another agent runs it with the wrong model and permissions.
  const owner = { "lp-build": "lp-builder", "lp-review": "lp-reviewer" }[s.skill];
  if (owner && s.agents.size && !s.agents.has(owner)) {
    s.events.push({ at: s.start, kind: "wrong agent", detail: `${s.skill} ran under ${[...s.agents].join(", ")}, not ${owner}` });
  }
  s.compactions = s.events.filter((e) => e.kind === "compaction").length;
  s.switches = s.events.filter((e) => e.kind === "model switch").length;
  s.errors = s.events.filter((e) => e.kind === "error").length;
  sessions.push(s);
}
sessions.sort((a, b) => a.start - b.start);
// The first write wins, by time, whatever order the export files were given in.
const writers = new Map(); // memory entry number -> { model, at }
for (const h of writeHits.sort((a, b) => a.at - b.at)) if (!writers.has(h.n)) writers.set(h.n, h);
const anyReported = sessions.some((s) => s.hasReported);
if (configPath) {
  const { parseJsonc } = await import("./lp-preflight.mjs");
  const cfg = parseJsonc(readFileSync(configPath, "utf8"));
  const agentsCfg = cfg.agents ?? cfg.agent ?? {};
  for (const s of sessions) {
    const limit = [...s.agents].map((a) => agentsCfg[a]?.steps).find((n) => Number.isInteger(n));
    s.limit = limit ?? null;
    if (limit && s.steps >= limit) s.events.push({ at: s.end, kind: "step limit", detail: `${s.steps} steps, limit ${limit}: OpenCode stopped the session` });
  }
}
if (sessions.length === 0) {
  console.error("no session exports could be read");
  process.exit(1);
}

// ---------- prices ----------

let prices = null;
if (pricesPath) {
  prices = JSON.parse(readFileSync(pricesPath, "utf8"));
}
function priceFor(model) {
  if (!prices) return null;
  const id = model.split("/").pop();
  const keys = Object.keys(prices).filter((k) => !k.startsWith("_") && (id === k || id.startsWith(k)));
  keys.sort((a, b) => b.length - a.length);
  return keys.length ? prices[keys[0]] : null;
}
function cost(tok, p) {
  if (!p) return null;
  return (tok.input * p.input + tok.cacheRead * p.cacheRead + (tok.output + tok.reasoning) * p.output + tok.cacheWrite * (p.cacheWrite ?? p.input)) / 1e6;
}

// ---------- memory ----------

let entries = [];
const stopsAndProgress = [];
if (memoryPath) {
  const text = readFileSync(memoryPath, "utf8");
  const blocks = text.split(/^### /m).slice(1);
  for (const b of blocks) {
    const head = b.split("\n")[0];
    if (/^(Stop|Progress)\b/.test(head)) {
      const parts = head.split("·").map((x) => x.trim());
      stopsAndProgress.push({ type: parts[0], at: parts[1], skill: parts[2] ?? "", kind: b.match(/^- kind:\s*(.+)$/m)?.[1]?.trim() ?? null, batch: b.match(/^- batch:\s*(.+)$/m)?.[1]?.trim() ?? null, reason: b.match(/^- reason:\s*(.+)$/m)?.[1]?.trim() ?? "" });
      continue;
    }
    const num = head.match(/^#(\d+)/);
    if (!num) continue;
    const parts = head.split("·").map((x) => x.trim());
    const started = b.match(/started:\s*(\S+)/)?.[1];
    const finished = b.match(/finished:\s*(\S+)/)?.[1];
    const state = b.match(/state:\s*(.+)/)?.[1]?.trim();
    const claimed = b.match(/^- model:\s*(.+)$/m)?.[1]?.trim() ?? null;
    entries.push({
      n: num[1],
      skill: parts[2] ?? "",
      stage: parts[3] ?? "",
      start: Date.parse(started ?? parts[1]),
      finish: Date.parse(finished ?? started ?? parts[1]),
      state,
      claimed,
    });
  }
}

const SLACK = 120000; // 2 minutes: the agent reads the clock a step after the session starts
function sessionAt(t) {
  const inside = sessions.filter((s) => t >= s.start && t <= s.end);
  if (inside.length) return inside.at(-1);
  const near = sessions.filter((s) => t >= s.start - SLACK && t <= s.end + SLACK);
  near.sort((a, b) => Math.min(Math.abs(t - a.start), Math.abs(t - a.end)) - Math.min(Math.abs(t - b.start), Math.abs(t - b.end)));
  return near[0] ?? null;
}
function modelsDuring(s, a, b) {
  const out = [];
  for (const [model, pm] of s.perModel) {
    if (pm.steps === 0) continue;
    if (pm.first <= b + SLACK && pm.last >= a - SLACK) out.push(model);
  }
  return out;
}
for (const e of entries) {
  e.session = sessionAt(e.start);
  e.models = e.session ? modelsDuring(e.session, e.start, e.finish) : [];
  e.writer = writers.get(e.n) ?? null;
  e.flags = [];
  const same = (a, b) => a.split("/").pop() === b.split("/").pop();
  if (!e.session) e.flags.push("no session covers this entry");
  if (e.claimed && e.writer && !same(e.writer.model, e.claimed)) {
    e.flags.push(`entry says ${e.claimed}, written by ${e.writer.model}`);
  } else if (e.claimed && e.models.length && !e.models.some((m) => same(m, e.claimed))) {
    e.flags.push(`entry says ${e.claimed}; ran: ${e.models.join(", ")}`);
  }
  if (e.models.length > 1) e.flags.push(`${e.models.length} models ran during this entry`);
}

// ---------- report ----------

const out = [];
const first = sessions[0].start;
const last = Math.max(...sessions.map((s) => s.end));
const blocked = sessions.reduce((a, s) => a + s.blockedMs, 0);

out.push("# Run report", "");
out.push(`Generated by session-stats.mjs from ${files.length} export file(s): ${sessions.length} session(s). All times UTC.`, "");
out.push(`- Wall time: ${iso(first)} → ${iso(last)} (${fmtDur(last - first)})`);
if (blocked > 0) out.push(`- Stopped by provider errors until someone resumed: ${fmtDur(blocked)}`);
out.push(`- Working time: agent steps, tools included, minus the time spent waiting for the human's answers`);
out.push("");

out.push("## Sessions", "");
out.push(`| # | Start | End | Skill | Agent | Models | Steps | Working time | Human answers | Input | Output | Reasoning | Cache read | Cache write | Compactions | Model switches | Errors | Prompts |${anyReported ? " Reported cost (US$) |" : ""}`);
out.push(`| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |${anyReported ? " --- |" : ""}`);
sessions.forEach((s, i) => {
  const models = [...s.perModel.entries()].filter(([, pm]) => pm.steps > 0).map(([m]) => m).join(", ");
  out.push(`| ${i + 1} | ${iso(s.start)} | ${iso(s.end)} | ${s.skill} | ${[...s.agents].join(", ")} | ${models} | ${s.steps} | ${fmtMin(s.workMs)} | ${fmtMin(s.questionMs)} | ${fmtN(s.tok.input)} | ${fmtN(s.tok.output)} | ${fmtN(s.tok.reasoning)} | ${fmtN(s.tok.cacheRead)} | ${fmtN(s.tok.cacheWrite)} | ${s.compactions} | ${s.switches} | ${s.errors} | ${s.prompts} |${anyReported ? ` ${s.hasReported ? s.reported.toFixed(3) : "—"} |` : ""}`);
});
out.push("");

const allEvents = sessions.flatMap((s, i) => s.events.map((e) => ({ ...e, session: i + 1 })));
out.push("## Events", "");
if (allEvents.length === 0) out.push("None: no compactions, model switches or provider errors.");
else {
  out.push("| Time | Session | Event | Detail |", "| --- | --- | --- | --- |");
  for (const e of allEvents.sort((a, b) => a.at - b.at)) out.push(`| ${iso(e.at)} | ${e.session} | ${e.kind} | ${e.detail.replace(/\|/g, "/")} |`);
}
out.push("");

function totalsTable(title, groups) {
  out.push(`## ${title}`, "");
  const withCost = prices !== null;
  out.push(`| ${title === "Totals by skill" ? "Skill" : "Model"} | Steps | Working time | Input | Output | Reasoning | Cache read | Cache write |${withCost ? " Est. cost (US$) |" : ""}${anyReported ? " Reported cost (US$) |" : ""}`);
  out.push(`| --- | --- | --- | --- | --- | --- | --- | --- |${withCost ? " --- |" : ""}${anyReported ? " --- |" : ""}`);
  for (const [k, g] of groups) {
    const c = g.cost;
    out.push(`| ${k} | ${g.steps} | ${fmtMin(g.workMs)} | ${fmtN(g.tok.input)} | ${fmtN(g.tok.output)} | ${fmtN(g.tok.reasoning)} | ${fmtN(g.tok.cacheRead)} | ${fmtN(g.tok.cacheWrite)} |${withCost ? ` ${c === null ? "no price" : c.toFixed(3)} |` : ""}${anyReported ? ` ${g.reported.toFixed(3)} |` : ""}`);
  }
  out.push("");
}

// by model (from each step's own model, so a switch inside a session is split correctly)
const byModel = new Map();
const bySkill = new Map();
for (const s of sessions) {
  for (const [model, pm] of s.perModel) {
    const g = byModel.get(model) ?? { steps: 0, workMs: 0, tok: emptyTok(), cost: 0, reported: 0 };
    g.steps += pm.steps;
    g.reported += pm.reported;
    g.workMs += pm.workMs;
    for (const k of Object.keys(g.tok)) g.tok[k] += pm.tok[k];
    byModel.set(model, g);
    const sk = bySkill.get(s.skill) ?? { steps: 0, workMs: 0, tok: emptyTok(), cost: 0, reported: 0 };
    sk.steps += pm.steps;
    sk.reported += pm.reported;
    sk.workMs += pm.workMs;
    for (const k of Object.keys(sk.tok)) sk.tok[k] += pm.tok[k];
    const c = cost(pm.tok, priceFor(model));
    sk.cost = sk.cost === null || c === null ? null : sk.cost + c;
    bySkill.set(s.skill, sk);
  }
}
for (const [model, g] of byModel) g.cost = cost(g.tok, priceFor(model));
const all = { steps: 0, workMs: 0, tok: emptyTok(), cost: 0, reported: 0 };
for (const g of bySkill.values()) {
  all.steps += g.steps;
  all.reported += g.reported;
  all.workMs += g.workMs;
  for (const k of Object.keys(all.tok)) all.tok[k] += g.tok[k];
  all.cost = all.cost === null || g.cost === null ? null : all.cost + g.cost;
}
totalsTable("Totals by skill", [...bySkill.entries(), ["all", all]]);
totalsTable("Totals by model", [...byModel.entries()]);

if (prices) {
  out.push(`Cost is an estimate: each model's tokens at the list prices in ${basename(pricesPath)}, reasoning billed as output. It says what the run would cost at those prices, not what was charged.`, "");
}
if (anyReported) {
  out.push(`Reported cost is the sum of the \`cost\` the platform recorded on each step of the exports.`, "");
  const covered = sessions.filter((s) => s.hasReported).length;
  if (covered < sessions.length) out.push(`The reported cost covers ${covered} of ${sessions.length} sessions: the others carry no cost in their export.`, "");
  else if (prices && all.cost !== null && all.reported > 0) {
    const gap = (all.cost - all.reported) / all.reported;
    if (Math.abs(gap) > 0.1) out.push(`! The estimate differs from the reported cost by ${Math.round(gap * 100)}%: check the prices in ${basename(pricesPath)}.`, "");
  }
}
const ratio = all.tok.input ? (all.tok.cacheRead / all.tok.input).toFixed(1) : "n/a";
out.push(`Cache reads are ${ratio}× the fresh input: most tokens are the model re-reading its own context at every step.`, "");

if (entries.length) {
  out.push("## Memory entries", "");
  out.push("Each entry is matched to the session running when it started. Flags point at entries whose own record disagrees with the export.", "");
  out.push("| Entry | Skill · stage | State | Started | Session | Models that ran | Written by | Flags |");
  out.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const e of entries) {
    const sn = e.session ? sessions.indexOf(e.session) + 1 : "—";
    const w = e.writer ? `${e.writer.model} at ${hhmm(e.writer.at)}` : "—";
    out.push(`| #${e.n} | ${e.skill} · ${e.stage} | ${e.state ?? ""} | ${iso(e.start)} | ${sn} | ${e.models.join(", ") || "—"} | ${w} | ${e.flags.join("; ") || "—"} |`);
  }
  out.push("");
}

if (stopsAndProgress.length) {
  out.push("## Stops and gate 3 progress", "");
  out.push("Runs that ended without a state transition, and gate 3 batches. Both come from the memory.", "");
  out.push("| Time | Skill | Kind | Detail |", "| --- | --- | --- | --- |");
  for (const x of stopsAndProgress) out.push(`| ${x.at} | ${x.skill} | ${x.type === "Stop" ? x.kind : "progress"} | ${(x.type === "Stop" ? x.reason : `batch ${x.batch}`).replace(/\|/g, "/")} |`);
  const kinds = {};
  for (const x of stopsAndProgress) if (x.type === "Stop") kinds[x.kind] = (kinds[x.kind] ?? 0) + 1;
  if (Object.keys(kinds).length) out.push("", `Stops: ${Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join(" · ")}.`);
  out.push("");
}

out.push("## Tools per session", "");
sessions.forEach((s, i) => {
  const t = Object.entries(s.tools).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(" · ");
  out.push(`${i + 1}. ${s.skill} (${s.file}, ${hhmm(s.start)}–${hhmm(s.end)}): ${t || "none"}`);
});

console.log(out.join("\n"));
