#!/usr/bin/env node
// lp-preflight.mjs · landing-page-skills
//
// The pre-run check (protocol section 0). The human runs it from the project
// root before the first session. Read-only: it changes nothing, and prints the
// fix for every failure.
//
// Usage:
//   node lp-preflight.mjs [--dir <project root>] [--prd docs/prd.md] [--config opencode.jsonc]
//
// Exit codes: 0 ready · 1 at least one failure · 3 usage error
// No dependencies.

import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Files every skill copy must carry, identical (scripts/sync-shared.sh in the harness repository).
export const SHARED = [
  "references/lp-protocol.md",
  "references/design-reference.md",
  "scripts/lp-state.mjs",
  "scripts/lp-preflight.mjs",
  "scripts/lp-assets.mjs",
  "scripts/session-stats.mjs",
  "scripts/prices.example.json",
];

// ---------- JSONC ----------

export function parseJsonc(text) {
  let out = "";
  let inStr = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      out += c;
      if (c === "\\") { out += text[++i] ?? ""; continue; }
      if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; out += c; continue; }
    if (c === "/" && text[i + 1] === "/") { while (i < text.length && text[i] !== "\n") i++; out += "\n"; continue; }
    if (c === "/" && text[i + 1] === "*") { i += 2; while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++; i++; continue; }
    out += c;
  }
  return JSON.parse(out.replace(/,(\s*[}\]])/g, "$1"));
}

// ---------- the checks ----------

function git(dir, args) {
  try { return execFileSync("git", args, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); }
  catch { return null; }
}

// Permissions: the last matching rule wins (OpenCode V2).
function effect(rules, action, resource) {
  const glob = (pattern, value) => pattern === "*" || new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*")}$`).test(value);
  let out = null;
  for (const r of rules ?? []) if (glob(r.action ?? "", action) && glob(r.resource ?? "*", resource)) out = r.effect;
  return out;
}

export function preflight({ dir, prd = "docs/prd.md", config = null }) {
  const results = [];
  const ok = (name) => results.push({ level: "ok", name });
  const fail = (name, fix) => results.push({ level: "fail", name, fix });
  const warn = (name, fix) => results.push({ level: "warn", name, fix });
  const read = (p) => readFileSync(join(dir, p), "utf8");

  // git
  if (git(dir, ["rev-parse", "--is-inside-work-tree"])?.trim() !== "true") fail("git repository", "run `git init` and commit the project");
  else if (!git(dir, ["rev-parse", "HEAD"])) fail("at least one commit", "commit the current state: `git add -A && git commit -m \"start\"`");
  else {
    ok("git repository with a commit");
    const dirty = (git(dir, ["status", "--porcelain"]) ?? "").trim();
    if (dirty) fail("clean working tree", `commit or remove: ${dirty.split("\n").slice(0, 5).map((l) => l.slice(3)).join(", ")}${dirty.split("\n").length > 5 ? ", …" : ""}`);
    else ok("clean working tree");
  }
  const gi = existsSync(join(dir, ".gitignore")) ? read(".gitignore") : "";
  const missing = [".lp/LOCK", "exports/"].filter((e) => !new RegExp(`^/?${e.replace(/[.\/]/g, "\\$&")}\\s*$`, "m").test(gi));
  if (missing.length) fail(".gitignore", `add these lines, exactly: ${missing.join(", ")}`);
  else ok(".gitignore lists .lp/LOCK and exports/");

  // PRD
  if (!existsSync(join(dir, prd))) fail("PRD", `put the PRD at ${prd} (or pass --prd <path>)`);
  else {
    const text = read(prd);
    ok(`PRD at ${prd}`);
    if (!/(version|vers[aã]o)[^\n]*\d+\.\d+|\bv\d+\.\d+\b/i.test(text.slice(0, 3000))) warn("PRD version", "write the PRD's version near the top, so runs can name it");
    if (/figma\.com\/(design|file)\//.test(text) && !/version-id=\d+|versão salva|saved version/i.test(text)) {
      fail("Figma version", "save a version in Figma and put its link (with version-id) in the PRD");
    }
    const open = text.match(/^#+\s*(open questions|questões em aberto|perguntas em aberto)\s*$([\s\S]*?)(?=^#+\s|$(?![\s\S]))/im);
    if (open && /^\s*([-*]|\d+\.|\|)\s*(?!(none|nenhuma)\b)\S/im.test(open[2])) {
      fail("open questions in the PRD", `answer them before the run, or move the answers to a "Decisions" section ("${open[1]}")`);
    } else ok("no open questions left in the PRD");
  }

  // Agent configuration
  const cfgPath = config ?? ["opencode.jsonc", "opencode.json"].find((f) => existsSync(join(dir, f)));
  let models = [];
  if (!cfgPath || !existsSync(join(dir, cfgPath))) fail("agent configuration", "create opencode.jsonc at the project root, as the README shows");
  else {
    let cfg = null;
    try { cfg = parseJsonc(read(cfgPath)); ok(`${cfgPath} parses`); }
    catch (e) { fail(`${cfgPath} parses`, `fix the syntax: ${e.message}`); }
    if (cfg) {
      const agents = cfg.agents ?? cfg.agent ?? {};
      for (const name of ["lp-builder", "lp-reviewer"]) {
        const a = agents[name];
        if (!a) { fail(`agent ${name}`, `add "${name}" under "agents"`); continue; }
        if (!a.model || /MODEL_ID|<|your-model/i.test(a.model)) fail(`${name} model`, `set "model" to an id from /models (now "${a.model ?? ""}")`);
        else { models.push(a.model); ok(`${name} runs ${a.model}`); }
      }
      // Step budget the host enforces (OpenCode "steps"), and the role line the skills look for.
      const role = { "lp-builder": "You are the builder.", "lp-reviewer": "You are the independent reviewer." };
      const suggested = { "lp-builder": 90, "lp-reviewer": 70 };
      for (const name of ["lp-builder", "lp-reviewer"]) {
        const a = agents[name];
        if (!a) continue;
        if (!(Number.isInteger(a.steps) && a.steps > 0)) fail(`${name} step budget`, `add "steps": ${suggested[name]} to ${name}: OpenCode stops the session there and asks for a summary, so no session runs unbounded`);
        else ok(`${name} stops after ${a.steps} steps`);
        const prompt = [a.system, a.prompt].filter((x) => typeof x === "string").join("\n");
        if (!prompt.includes(role[name])) fail(`${name} role line`, `start its "system" prompt with "${role[name]}" — the skill checks for it before taking the lock`);
      }
      // Only the matching agent may load each skill: OpenCode's built-in agents start from "allow everything".
      const global = cfg.permissions ?? cfg.permission;
      const rulesOf = (name) => [...(Array.isArray(global) ? global : []), ...(Array.isArray(agents[name]?.permissions ?? agents[name]?.permission) ? (agents[name].permissions ?? agents[name].permission) : [])];
      const leaks = [];
      for (const name of ["build", "plan", "general"]) for (const skill of ["lp-build", "lp-review"]) if (effect(rulesOf(name), "skill", skill) !== "deny") leaks.push(`${name} → ${skill}`);
      for (const [name, own, other] of [["lp-builder", "lp-build", "lp-review"], ["lp-reviewer", "lp-review", "lp-build"]]) {
        if (!agents[name]) continue;
        if (effect(rulesOf(name), "skill", own) !== "allow") leaks.push(`${name} can't load ${own}`);
        if (effect(rulesOf(name), "skill", other) !== "deny") leaks.push(`${name} → ${other}`);
      }
      if (leaks.length) fail("skills only in their own agent", `add a top-level "permissions": [{ "action": "skill", "resource": "lp-*", "effect": "deny" }] and keep each lp agent's allow for its own skill (now: ${leaks.join(", ")})`);
      else ok("lp-build loads only in lp-builder, lp-review only in lp-reviewer");

      const b = agents["lp-builder"], r = agents["lp-reviewer"];
      if (b?.model && r?.model && b.model === r.model) warn("two models", "builder and reviewer run the same model; the protocol prefers a reviewer from another family");
      if (r) {
        const p = r.permissions ?? r.permission;
        if (!Array.isArray(p)) fail("reviewer permissions", 'add the "permissions" list from the README to lp-reviewer');
        else {
          if (effect(p, "edit", "site/index.html") !== "deny") fail("reviewer can't edit source", 'add { "action": "edit", "resource": "*", "effect": "deny" } before the .lp/** allow');
          else if (effect(p, "edit", ".lp/memory.md") !== "allow") fail("reviewer can write .lp/", 'add { "action": "edit", "resource": ".lp/**", "effect": "allow" } after the deny');
          else ok("reviewer edits only .lp/");
        }
      }
      const figma = cfg.mcp?.servers?.figma ?? cfg.mcp?.figma;
      if (figma) {
        if (figma.codemode !== false) fail("Figma without Code Mode", 'add "codemode": false to mcp.servers.figma, so its tools are named figma_* and the reviewer rule applies');
        else ok("Figma tools named figma_*");
        const p = r?.permissions ?? r?.permission;
        if (Array.isArray(p) && effect(p, "figma_get_design_context", "*") !== "deny") fail("reviewer can't read Figma", 'add { "action": "figma_*", "resource": "*", "effect": "deny" } to lp-reviewer');
        else if (Array.isArray(p)) ok("reviewer can't read the live Figma file");
      }
    }
  }

  // Prices
  if (!existsSync(join(dir, "prices.json"))) warn("prices.json", "copy scripts/prices.example.json to prices.json and set the prices you read; without it the report has no cost estimate");
  else {
    let prices = null;
    try { prices = JSON.parse(read("prices.json")); } catch (e) { fail("prices.json parses", e.message); }
    if (prices) {
      for (const m of models) {
        const id = m.split("/").pop();
        const key = Object.keys(prices).filter((k) => !k.startsWith("_") && (id === k || id.startsWith(k))).sort((a, b) => b.length - a.length)[0];
        const p = key ? prices[key] : null;
        if (!p || !["input", "output", "cacheRead"].every((k) => typeof p[k] === "number")) fail(`price for ${id}`, `add "${id}": { "input": …, "cacheRead": …, "output": … } (US$ per million tokens) to prices.json`);
        else ok(`price for ${id}`);
      }
    }
  }

  // Skills
  const skills = ["lp-build", "lp-review"].map((s) => join(".agents", "skills", s));
  const present = skills.filter((s) => existsSync(join(dir, s, "SKILL.md")));
  if (present.length < 2) fail("both skills", `copy .agents/skills/lp-build and lp-review from the release (found: ${present.map((s) => s.split("/").pop()).join(", ") || "none"})`);
  else {
    const drift = SHARED.filter((f) => {
      const [a, b] = skills.map((s) => join(dir, s, f));
      return !existsSync(a) || !existsSync(b) || readFileSync(a, "utf8") !== readFileSync(b, "utf8");
    });
    if (drift.length) fail("skill copies match", `copy both skills from the same release; these differ or are missing: ${drift.join(", ")}`);
    else ok(`both skills, same release (protocol ${read(join(skills[0], SHARED[0])).match(/Protocol version: (\S+)/)?.[1] ?? "?"})`);
  }

  // Memory, if a run already started
  const mem = join(dir, ".lp", "memory.md");
  return { results, memory: existsSync(mem) ? mem : null };
}

async function main() {
  const args = process.argv.slice(2);
  const opts = { dir: process.cwd() };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--dir") opts.dir = args[++i];
    else if (args[i] === "--prd") opts.prd = args[++i];
    else if (args[i] === "--config") opts.config = args[++i];
    else { console.error("usage: node lp-preflight.mjs [--dir <project root>] [--prd docs/prd.md] [--config opencode.jsonc]"); process.exit(3); }
  }
  const { results, memory } = preflight(opts);
  if (memory) {
    const { parseMemory, validate } = await import(pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "lp-state.mjs")).href);
    const v = validate(parseMemory(readFileSync(memory, "utf8")));
    if (v.errors.length) results.push({ level: "fail", name: ".lp/memory.md", fix: v.errors.join("; ") });
    else results.push({ level: "ok", name: ".lp/memory.md is valid (run lp-state.mjs check for the details)" });
  }
  const mark = { ok: "✓", warn: "!", fail: "✗" };
  const lines = ["lp-preflight · " + opts.dir];
  for (const r of results) lines.push(`${mark[r.level]} ${r.name}${r.fix ? ` — ${r.fix}` : ""}`);
  const failed = results.filter((r) => r.level === "fail").length;
  lines.push(failed ? `exit 1: ${failed} to fix before the first session` : "✓ ready for the first session");
  console.log(lines.join("\n"));
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
