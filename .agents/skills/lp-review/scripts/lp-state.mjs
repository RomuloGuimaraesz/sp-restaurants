#!/usr/bin/env node
// lp-state.mjs · landing-page-skills
//
// Checks .lp/memory.md against the protocol, so no agent has to decide by
// itself that the chain of states is valid. Read-only: it never writes.
//
// Usage:
//   node lp-state.mjs check [--before-commit] [--prd <path>] [--dir <project root>]
//
// Exit codes:
//   0  valid; prints the current state and what may come next
//   1  the memory breaks the protocol (start of run: append an ESCALATED entry
//      with the reasons; before commit: don't commit, fix your own new entry once)
//   2  the PRD or the design snapshot changed since the last entry (append INTAKE)
//   4  stop and ask the human (uncommitted changes in .lp/ at the start of a run,
//      or the skills changed since the run recorded them)
//   3  usage or file error
//
// No dependencies.

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

// ---------- protocol table (keep in sync with lp-protocol.md section 6; scripts/check.mjs compares them) ----------

export const TRANSITIONS = [
  { from: ["—", "INTAKE", "CHECKLIST_REJECTED"], to: ["CHECKLIST_DRAFTED"], by: "lp-build" },
  { from: ["CHECKLIST_DRAFTED"], to: ["CHECKLIST_APPROVED", "CHECKLIST_REJECTED", "ESCALATED"], by: "lp-review" },
  { from: ["CHECKLIST_APPROVED", "CODE_REJECTED", "VISUAL_REJECTED"], to: ["IMPLEMENTED"], by: "lp-build" },
  { from: ["IMPLEMENTED"], to: ["CODE_VERIFIED", "CODE_REJECTED", "VISUAL_REQUESTED", "ESCALATED"], by: "lp-review" },
  { from: ["CODE_VERIFIED"], to: ["VISUAL_REQUESTED", "DELIVERED"], by: "lp-review" },
  { from: ["VISUAL_REQUESTED"], to: ["VISUAL_REJECTED", "DELIVERED", "ESCALATED"], by: "lp-review" },
];
export const STATES = [
  "INTAKE", "CHECKLIST_DRAFTED", "CHECKLIST_APPROVED", "CHECKLIST_REJECTED", "IMPLEMENTED",
  "CODE_VERIFIED", "CODE_REJECTED", "VISUAL_REQUESTED", "VISUAL_REJECTED", "DELIVERED", "ESCALATED",
];
const REJECTION_GATE = { CHECKLIST_REJECTED: 1, CODE_REJECTED: 2, VISUAL_REJECTED: 3 };
const HUMAN_EXCEPTIONS = " · \\d+ items? not verified \\(human decision #\\d{3}(?:, #\\d{3})*\\)";
export const STATUS_LINES = [
  new RegExp(`^DELIVERED · verified in code and visually(?:${HUMAN_EXCEPTIONS})?$`),
  new RegExp(`^DELIVERED · verified in code · \\d+ visual items? not verified \\(visual review declined\\)(?:${HUMAN_EXCEPTIONS})?$`),
  /^ESCALATED · .+$/,
];
// A human decision that leaves part of an item unverified (protocol section 9).
const LEAVES_UNVERIFIED = /not[- ]verified|out[- ]of[- ]pipeline/i;
const NONE = new Set(["—", "-", "none", "no entries", "(none)"]);
// A run that ends without a transition records why (protocol section 10).
export const STOP_KINDS = ["BLOCKED", "BUDGET_EXHAUSTED", "UNSAFE", "REVIEW_REQUIRED"];

// ---------- parsing ----------

export function parseMemory(text) {
  const entries = [];
  const outcomes = [];
  const stops = [];
  const progress = [];
  const log = text.split(/^## Log\s*$/m).pop();
  const blocks = log.split(/^### /m).slice(1);
  for (const raw of blocks) {
    const head = raw.split("\n")[0].trim();
    const parts = head.split("·").map((p) => p.trim());
    const field = (name) => raw.match(new RegExp(`^- ${name}:\\s*(.+)$`, "m"))?.[1]?.trim() ?? null;
    if (/^(Outcome|Totals)\b/.test(head)) {
      outcomes.push({ kind: parts[0], at: parts[1], status: field("status") ?? field("outcome"), raw });
      continue;
    }
    if (/^Stop\b/.test(head)) {
      stops.push({ at: parts[1] ?? null, skill: parts[2] ?? "", kind: field("kind"), reason: field("reason"), human: field("human"), started: field("started"), after: entries.length, raw });
      continue;
    }
    if (/^Progress\b/.test(head)) {
      progress.push({ at: parts[1] ?? null, skill: parts[2] ?? "", stage: parts[3] ?? "", round: Number(parts[4]?.match(/round\s+(\d+)/)?.[1] ?? NaN), batch: field("batch"), started: field("started"), after: entries.length, raw });
      continue;
    }
    const num = head.match(/^#(\d+)/);
    if (!num) continue;
    const state = field("state");
    const st = state?.match(/^(.+?)\s*(?:→|->)\s*(.+)$/);
    const started = raw.match(/started:\s*(\S+)/)?.[1] ?? parts[1] ?? null;
    entries.push({
      n: Number(num[1]),
      id: `#${num[1]}`,
      time: parts[1] ?? null,
      skill: parts[2] ?? "",
      stage: parts[3] ?? "",
      round: Number(parts[4]?.match(/round\s+(\d+)/)?.[1] ?? NaN),
      recheck: /re-?check/i.test(parts[4] ?? ""),
      from: st ? normState(st[1]) : null,
      to: st ? normState(st[2]) : null,
      started,
      prd: field("prd"),
      design: field("design"),
      harness: field("harness"),
      raw,
    });
  }
  return { entries, outcomes, stops, progress };
}

function normState(s) {
  const t = s.replace(/[`*]/g, "").trim();
  if (NONE.has(t.toLowerCase()) || NONE.has(t)) return "—";
  return t.split(/\s/)[0];
}

const hashesIn = (line) => (line ? [...line.matchAll(/\b[0-9a-f]{64}\b|\b[0-9a-f]{4,}…[0-9a-f]{3,}\b/g)].map((m) => m[0]) : []);
const sameHash = (recorded, actual) => {
  if (!recorded || !actual) return false;
  if (!recorded.includes("…")) return recorded === actual;
  const [a, b] = recorded.split("…");
  return actual.startsWith(a) && actual.endsWith(b);
};

// ---------- validation ----------

export function validate({ entries, outcomes, stops = [], progress = [] }) {
  const errors = [];
  const warnings = [];
  const err = (i, msg) => errors.push({ i, msg });

  let prevTo = null;
  const rejections = { 1: 0, 2: 0, 3: 0 };
  let sawVisualRejected = false;

  entries.forEach((e, i) => {
    const prev = entries[i - 1];
    if (e.n !== i + 1) err(i, `${e.id}: expected #${String(i + 1).padStart(3, "0")} (entries are numbered in sequence)`);
    if (!e.from || !e.to) { err(i, `${e.id}: no "state: <from> → <to>" line`); prevTo = e.to ?? prevTo; return; }
    if (!STATES.includes(e.to)) err(i, `${e.id}: unknown state ${e.to}`);
    if (!["lp-build", "lp-review"].includes(e.skill)) err(i, `${e.id}: unknown skill "${e.skill}"`);

    const expectedFrom = i === 0 ? "—" : prevTo;
    if (e.from !== expectedFrom) err(i, `${e.id}: starts from ${e.from}, but the previous entry ended at ${expectedFrom}`);

    // Is the transition allowed, and for this skill?
    const special =
      e.to === "INTAKE" || e.to === "ESCALATED" || e.from === "ESCALATED";
    if (!special) {
      const rule = TRANSITIONS.find((t) => t.from.includes(e.from) && t.to.includes(e.to));
      if (!rule) err(i, `${e.id}: ${e.from} → ${e.to} is not an allowed transition`);
      else if (rule.by !== e.skill) err(i, `${e.id}: ${e.from} → ${e.to} is set by ${rule.by}, not ${e.skill}`);
    }
    if (e.from === "IMPLEMENTED" && e.to === "VISUAL_REQUESTED" && !sawVisualRejected) {
      err(i, `${e.id}: IMPLEMENTED → VISUAL_REQUESTED is only allowed when re-checking a VISUAL_REJECTED fix`);
    }
    if (e.to === "INTAKE") {
      const before = prev ? [...hashesIn(prev.prd), ...hashesIn(prev.design)] : [];
      const now = [...hashesIn(e.prd), ...hashesIn(e.design), ...hashesIn(e.raw)];
      if (before.length && now.every((h) => before.some((b) => sameHash(b, h) || sameHash(h, b)))) {
        warnings.push(`${e.id}: back to INTAKE, but no new PRD or design hash is recorded in the entry`);
      }
    }
    if (e.from === "ESCALATED" && !/["“]/.test(e.raw)) {
      warnings.push(`${e.id}: leaves ESCALATED without quoting the human's decision`);
    }

    // Round limit: a second rejection in the same gate must be ESCALATED.
    const gate = REJECTION_GATE[e.to];
    if (gate) {
      if (rejections[gate] >= 1) err(i, `${e.id}: second rejection in gate ${gate}; the protocol requires ESCALATED`);
      rejections[gate]++;
    }
    if (e.to === "VISUAL_REJECTED") sawVisualRejected = true;
    if (e.to === "INTAKE") { rejections[1] = 0; rejections[2] = 0; rejections[3] = 0; }
    if (e.from === "ESCALATED") { rejections[1] = 0; rejections[2] = 0; rejections[3] = 0; }
    // The gate 2 check of a VISUAL_REJECTED fix is a re-check, not a new round (protocol section 8).
    const isGate2 = /^gate\s*2/.test(e.stage) && e.from === "IMPLEMENTED";
    const afterVisualFix = isGate2 && entries.slice(0, i).map((x) => x.to).filter((t) => ["VISUAL_REJECTED", "CODE_REJECTED", "CODE_VERIFIED", "VISUAL_REQUESTED"].includes(t)).at(-1) === "VISUAL_REJECTED";
    if (afterVisualFix && !e.recheck) warnings.push(`${e.id}: checks a VISUAL_REJECTED fix; label it "gate2 · re-check", not a round`);
    if (e.recheck && !afterVisualFix) warnings.push(`${e.id}: says re-check, but there is no VISUAL_REJECTED fix to re-check`);
    if (/^gate\s*\d/.test(e.stage) && Number.isFinite(e.round) && !e.recheck) {
      const g = Number(e.stage.match(/\d/)[0]);
      const expected = rejections[g] - (gate === g ? 1 : 0) + 1;
      if (e.round !== expected && !(g === 2 && sawVisualRejected)) {
        warnings.push(`${e.id}: says round ${e.round} of gate ${g}; the history says round ${expected}`);
      }
    }
    prevTo = e.to;
  });

  // One gate per run: entries of one run share the run's start time.
  const runs = new Map();
  entries.forEach((e, i) => {
    if (!e.started) return;
    const k = `${e.skill}|${e.started}`;
    runs.set(k, [...(runs.get(k) ?? []), i]);
  });
  for (const idx of runs.values()) {
    if (idx.length === 1) continue;
    const [a, b] = idx.map((i) => entries[i]);
    const gate2Pair = idx.length === 2 && a.to === "CODE_VERIFIED" && b.from === "CODE_VERIFIED" && b.to === "VISUAL_REQUESTED";
    const decisionPair = idx.length === 2 && a.to === "ESCALATED" && b.from === "ESCALATED";
    const intakePair = idx.length === 2 && a.skill === "lp-build" && a.to === "INTAKE" && b.from === "INTAKE" && b.to === "CHECKLIST_DRAFTED";
    if (!gate2Pair && !decisionPair && !intakePair) {
      err(idx[1], `${idx.map((i) => entries[i].id).join(", ")} share one run (same start time): one gate or stage per run; two entries only for CODE_VERIFIED then VISUAL_REQUESTED, ESCALATED then the state the human names, or INTAKE then CHECKLIST_DRAFTED`);
    }
  }

  // Stop entries: a run that ends without a transition (protocol section 10).
  for (const st of stops) {
    const where = `Stop ${st.at ?? ""}`;
    if (!STOP_KINDS.includes(st.kind)) errors.push({ i: st.after, msg: `${where}: kind "${st.kind ?? ""}" is not one of ${STOP_KINDS.join(", ")}` });
    if (!st.started) errors.push({ i: st.after, msg: `${where}: no started time` });
    if (!["lp-build", "lp-review"].includes(st.skill)) errors.push({ i: st.after, msg: `${where}: unknown skill "${st.skill}"` });
    if (!st.human) warnings.push(`${where}: doesn't say what the human must do ("- human: …")`);
  }
  // Progress entries: gate 3 in batches, inside VISUAL_REQUESTED (protocol section 8).
  for (const pr of progress) {
    const where = `Progress ${pr.at ?? ""}`;
    const stateThen = pr.after ? entries[pr.after - 1]?.to : "—";
    if (pr.skill !== "lp-review" || !/^gate\s*3/.test(pr.stage)) errors.push({ i: pr.after, msg: `${where}: only lp-review records progress, during gate 3` });
    else if (stateThen !== "VISUAL_REQUESTED") errors.push({ i: pr.after, msg: `${where}: gate 3 progress while the state is ${stateThen}, not VISUAL_REQUESTED` });
    if (!pr.batch) errors.push({ i: pr.after, msg: `${where}: no "- batch:" line` });
    if (!pr.started) errors.push({ i: pr.after, msg: `${where}: no started time` });
  }

  // Outcome.
  if (entries.at(-1)?.to === "DELIVERED" && outcomes.length === 0) {
    warnings.push("the run is DELIVERED but there is no Outcome entry");
  }
  for (const o of outcomes) {
    if (o.kind === "Totals") { warnings.push(`a Totals entry (protocol 0.1) is present; since 0.2 the final entry is Outcome`); continue; }
    if (!o.status || !STATUS_LINES.some((r) => r.test(o.status))) {
      errors.push({ i: entries.length, msg: `Outcome ${o.at ?? ""}: status line "${o.status ?? ""}" is not one of the protocol's status lines` });
    } else if (o.status.startsWith("DELIVERED") && !o.status.includes("human decision")) {
      const decided = entries.filter((e) => e.raw.split("\n").some((l) => /accept \(human/.test(l) && LEAVES_UNVERIFIED.test(l)));
      if (decided.length) warnings.push(`Outcome ${o.at ?? ""}: ${decided.map((e) => e.id).join(", ")} left items not verified by human decision, but the status line doesn't say so (protocol section 9)`);
    }
  }

  // Problems that a later ESCALATED entry already reported are history, not new errors.
  const lastEscalation = entries.map((e) => e.to).lastIndexOf("ESCALATED");
  const open = [];
  for (const e of errors) {
    if (e.i < lastEscalation) warnings.push(`${e.msg} (escalated in ${entries[lastEscalation].id})`);
    else open.push(e.msg);
  }
  return { errors: open, warnings };
}

export function nextSteps(state, entries) {
  if (!state || state === "—") return ["lp-build: CHECKLIST_DRAFTED"];
  if (state === "ESCALATED") return ["either skill: the state the human names, quoting the decision"];
  const out = [];
  for (const t of TRANSITIONS) {
    if (!t.from.includes(state)) continue;
    let to = t.to;
    if (state === "IMPLEMENTED" && !entries.some((e) => e.to === "VISUAL_REJECTED")) to = to.filter((s) => s !== "VISUAL_REQUESTED");
    out.push(`${t.by}: ${to.join(", ")}`);
  }
  if (state === "DELIVERED") out.push("none: the run is finished (a new PRD version starts the next one at INTAKE)");
  return out;
}

// ---------- files and git ----------

const sha = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

// sha256 over every file of both skills, by relative path and content, in a fixed order.
export function harnessDigest(skillsDir) {
  const roots = ["lp-build", "lp-review"].map((s) => join(skillsDir, s)).filter((p) => existsSync(p));
  if (!roots.length) return null;
  const files = [];
  const walk = (p) => {
    for (const name of readdirSync(p).sort()) {
      const f = join(p, name);
      if (statSync(f).isDirectory()) walk(f);
      else files.push(f);
    }
  };
  roots.forEach(walk);
  const h = createHash("sha256");
  for (const f of files) { h.update(relative(skillsDir, f)); h.update("\0"); h.update(readFileSync(f)); h.update("\0"); }
  return h.digest("hex");
}
function git(dir, args) {
  try { return execFileSync("git", args, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); }
  catch { return null; }
}

function main() {
  const args = process.argv.slice(2);
  if (args[0] !== "check") {
    console.error("usage: node lp-state.mjs check [--before-commit] [--prd <path>] [--dir <project root>]");
    process.exit(3);
  }
  let dir = process.cwd();
  let prdArg = null;
  let beforeCommit = false;
  for (let i = 1; i < args.length; i++) {
    if (args[i] === "--dir") dir = args[++i];
    else if (args[i] === "--prd") prdArg = args[++i];
    else if (args[i] === "--before-commit") beforeCommit = true;
    else { console.error(`unknown option ${args[i]}`); process.exit(3); }
  }

  const memPath = join(dir, ".lp", "memory.md");
  const lines = [];
  const problems = [];
  const warnings = [];
  let code = 0;

  const text = existsSync(memPath) ? readFileSync(memPath, "utf8") : null;
  const parsed = text ? parseMemory(text) : { entries: [], outcomes: [] };
  const { entries } = parsed;
  const state = entries.length ? entries.at(-1).to : "—";
  lines.push(`lp-state check · ${text ? ".lp/memory.md" : "no .lp/memory.md yet"} · ${entries.length} entries`);
  lines.push(`state: ${state === "—" ? "no entries" : state}${entries.length ? ` (last entry ${entries.at(-1).id})` : ""}`);

  const v = validate(parsed);
  problems.push(...v.errors);
  warnings.push(...v.warnings);
  if (v.errors.length) code = 1;

  // Append-only: the committed memory must be an unchanged prefix of the current one.
  const committed = git(dir, ["show", "HEAD:.lp/memory.md"]);
  if (committed !== null && text !== null && !text.replace(/\s+$/, "").startsWith(committed.replace(/\s+$/, ""))) {
    problems.push("committed entries were changed or removed: the memory is append-only (compare with `git diff .lp/memory.md`)");
    code = 1;
  }
  // Anything uncommitted in .lp/ (staged or not) at the start of a run was left by a run that didn't finish.
  if (!beforeCommit) {
    const pending = (git(dir, ["status", "--porcelain", "--untracked-files=all", "--", ".lp"]) ?? "")
      .split("\n").filter((l) => l.trim() && !/\.lp\/LOCK$/.test(l));
    if (pending.length) {
      const shown = pending.slice(0, 6).map((l) => l.trim()).join(", ") + (pending.length > 6 ? `, … (${pending.length} in all)` : "");
      problems.push(`uncommitted changes in .lp/ (${shown}): a previous run may have stopped before its commit. Ask the human; to discard them: git restore --staged --worktree --source=HEAD .lp/ && git clean -n .lp/`);
      if (code === 0) code = 4;
    }
  }

  // The harness a run measures: both skill folders, hashed. A change mid-run is the human's call.
  const skillsDir = join(dir, ".agents", "skills");
  const harness = harnessDigest(skillsDir);
  const harnessEntry = [...entries].reverse().find((e) => e.harness);
  const harnessRecorded = harnessEntry ? hashesIn(harnessEntry.harness).at(-1) : null;
  if (!harness) lines.push("harness: no .agents/skills/lp-build or lp-review folder found");
  else if (!harnessRecorded) lines.push(`harness: sha256 ${harness} (none recorded yet: the next entry records it as "- harness: sha256 ${harness}")`);
  else if (sameHash(harnessRecorded, harness)) lines.push(`harness: sha256 unchanged since ${harnessEntry.id}`);
  else if (entries.indexOf(harnessEntry) > Math.max(entries.map((e) => e.to).lastIndexOf("DELIVERED"), entries.map((e) => e.to).lastIndexOf("INTAKE"))) {
    problems.push(`the skills changed since ${harnessEntry.id} (recorded ${harnessRecorded}, now ${harness}): a run measures the version it started with. Ask the human.`);
    if (code === 0) code = 4;
  } else lines.push(`harness: sha256 ${harness} (changed since ${harnessEntry.id}, which belongs to an earlier run: the next CHECKLIST_DRAFTED entry records the new one)`);

  // Hashes against the last recorded ones.
  const lastWith = (key) => [...entries].reverse().find((e) => e[key]);
  const prdEntry = lastWith("prd");
  const prdPath = prdArg ?? prdEntry?.prd?.split("·")[0].trim();
  if (prdPath) {
    const p = join(dir, prdPath);
    if (!existsSync(p)) { problems.push(`PRD not found: ${prdPath}`); code = code || 3; }
    else {
      const actual = sha(p);
      const recorded = prdEntry ? hashesIn(prdEntry.prd).at(-1) : null;
      if (!recorded) lines.push(`prd: ${prdPath} · sha256 ${actual} (no hash recorded yet)`);
      else if (sameHash(recorded, actual)) lines.push(`prd: ${prdPath} · sha256 unchanged`);
      else { problems.push(`PRD changed: recorded ${recorded}, now ${actual}. Append an INTAKE entry with both hashes.`); if (code === 0 || code === 4) code = 2; }
    }
  }
  const designPath = join(dir, ".lp", "figma", "design.md");
  const designEntry = lastWith("design");
  const designRecorded = designEntry && !/^none\b/i.test(designEntry.design) ? hashesIn(designEntry.design).at(-1) : null;
  if (existsSync(designPath)) {
    const actual = sha(designPath);
    if (!designEntry) lines.push(`design: .lp/figma/design.md · sha256 ${actual} (no hash recorded yet)`);
    else if (!designRecorded) { problems.push("a design snapshot exists, but the last entry records none. Append an INTAKE entry."); if (code === 0 || code === 4) code = 2; }
    else if (sameHash(designRecorded, actual)) lines.push("design: .lp/figma/design.md · sha256 unchanged");
    else { problems.push(`design snapshot changed: recorded ${designRecorded}, now ${actual}. Append an INTAKE entry with both hashes.`); if (code === 0 || code === 4) code = 2; }
  } else if (designRecorded) {
    problems.push("the last entry records a design snapshot, but .lp/figma/design.md is missing");
    code = code || 1;
  } else lines.push("design: none");

  // Lock.
  const lockPath = join(dir, ".lp", "LOCK");
  lines.push(existsSync(lockPath) ? `lock: held · ${readFileSync(lockPath, "utf8").trim()}` : "lock: free");
  if ((git(dir, ["ls-files", ".lp/LOCK"]) ?? "").trim()) warnings.push(".lp/LOCK is tracked by git; it should be in .gitignore");
  const gi = join(dir, ".gitignore");
  if (!existsSync(gi) || !/^\.lp\/LOCK\s*$/m.test(readFileSync(gi, "utf8"))) warnings.push(".gitignore does not list .lp/LOCK");

  // Runs that stopped without a transition, and gate 3 progress, since the last transition.
  const sinceLast = (list) => list.filter((x) => x.after === entries.length);
  for (const st of sinceLast(parsed.stops ?? [])) lines.push(`stopped: ${st.kind} · ${st.skill} · ${st.at}${st.reason ? ` · ${st.reason}` : ""}${st.human ? ` · human: ${st.human}` : ""}`);
  const done = sinceLast(parsed.progress ?? []).map((p) => p.batch.split(/\s/)[0]);
  if (state === "VISUAL_REQUESTED") {
    const planPath = join(dir, ".lp", "capture-plan.json");
    let all = null;
    try { all = JSON.parse(readFileSync(planPath, "utf8")).batches.map((b) => b.id); } catch {}
    if (done.length || all) lines.push(`gate 3 batches: ${done.length ? `done ${done.join(", ")}` : "none done"}${all ? ` · left ${all.filter((b) => !done.includes(b)).join(", ") || "none: write the verdict"}` : ""}`);
  }

  // Review files and screenshots left at the top level by an earlier PRD version (protocol section 2).
  const lastIntake = entries.map((e) => e.to).lastIndexOf("INTAKE");
  if (lastIntake > 0 && entries.slice(0, lastIntake).some((e) => e.to === "DELIVERED")) {
    const since = Date.parse(entries[lastIntake].time ?? "");
    const stale = [];
    for (const sub of ["reviews", "screenshots"]) {
      const base = join(dir, ".lp", sub);
      if (!existsSync(base)) continue;
      for (const name of readdirSync(base)) {
        if (!/^gate\d/.test(name)) continue;
        const added = (git(dir, ["log", "--diff-filter=A", "--format=%cI", "--", `.lp/${sub}/${name}`]) ?? "").trim().split("\n").at(-1);
        if (added && Date.parse(added) < since) stale.push(`.lp/${sub}/${name}`);
      }
    }
    if (stale.length) warnings.push(`${stale.length} review file(s) or screenshot folder(s) from before ${entries[lastIntake].id} are still at the top level (${stale.slice(0, 4).join(", ")}${stale.length > 4 ? ", …" : ""}): lp-build moves them into a folder named after the previous PRD version (protocol section 2)`);
  }

  lines.push(`next: ${nextSteps(state, entries).join(" · ")}`);
  for (const w of warnings) lines.push(`! ${w}`);
  for (const p of problems) lines.push(`✗ ${p}`);
  lines.push(code === 0 ? "✓ valid" : `exit ${code}: ${{ 1: "the memory breaks the protocol", 2: "INTAKE required", 3: "file error", 4: "ask the human" }[code]}`);
  console.log(lines.join("\n"));
  process.exit(code);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
