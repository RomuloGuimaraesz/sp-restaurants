#!/usr/bin/env node
// lp-capture.mjs · landing-page-skills
//
// Runs the gate 3 capture plan in a real browser, one capture at a time, and
// reports what a machine can decide on its own. The reviewer judges the rest
// from the screenshots. The plan is written by lp-build in Stage A and approved
// at gate 1, so the reviewer doesn't write its own verification code.
//
// Usage:
//   node lp-capture.mjs validate [--plan .lp/capture-plan.json] [--checklist .lp/checklist.md]
//   node lp-capture.mjs run --url <base url> --out <folder> [--plan …] [--batch <id>]
//                           [--timeout <seconds per capture, default 45>]
//
// The browser: CHROME_PATH, or google-chrome / chromium / chromium-browser on PATH.
// It runs in the foreground with its own temporary profile, and only the browser
// this script started is stopped at the end. Nothing runs in the background.
//
// What "run" reports as findings, per capture:
//   css-dropped        a declaration the browser drops as invalid (css-check.js, once per path)
//   contrast           a text pair below its WCAG threshold (measure-styles.js)
//   overflow           horizontal overflow at the capture's viewport
//   console-error      console.error or an uncaught exception
//   request-failed     a same-origin request that failed or returned 4xx/5xx
//   focus-not-visible  state "focus": the focused element shows no outline and no box-shadow
//   motion             reducedMotion: a playing video or a running animation longer than 1s
//   state-target       the state's selector matched nothing
// Texts over images or gradients can't be computed: they are listed under
// overImage for the reviewer to judge from the screenshot.
//
// Exit codes: 0 no findings · 1 findings · 3 usage, plan or browser error.
// No dependencies (Node 22: global WebSocket).

import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- plan ----------

const VIEWPORT = /^(\d{3,4})x(\d{3,4})$/;
const STATES = new Set(["hover", "focus", "click", "scroll"]);

export function checklistItems(text) {
  const items = new Map();
  for (const line of text.split("\n")) {
    const cells = line.split("|").map((c) => c.trim());
    if (!/^C\d+$/.test(cells[1] ?? "")) continue;
    items.set(cells[1], { id: cells[1], verify: (cells[5] ?? "").toLowerCase() });
  }
  return items;
}

export function validatePlan(plan, checklistText) {
  const errors = [];
  const warnings = [];
  if (!plan || !Array.isArray(plan.batches) || plan.batches.length === 0) return { errors: ["the plan has no batches"], warnings, captures: 0 };
  const items = checklistText ? checklistItems(checklistText) : null;
  const seenBatch = new Set();
  const seenId = new Set();
  const covered = new Set();
  let count = 0;
  for (const b of plan.batches) {
    if (!b.id || seenBatch.has(b.id)) errors.push(`batch id "${b.id ?? ""}" is missing or repeated`);
    seenBatch.add(b.id);
    if (!Array.isArray(b.captures) || b.captures.length === 0) { errors.push(`batch ${b.id}: no captures`); continue; }
    if (b.captures.length > 12) warnings.push(`batch ${b.id}: ${b.captures.length} captures; keep a batch to 12 or fewer so one session can judge it`);
    for (const c of b.captures) {
      count++;
      const where = `batch ${b.id}, capture ${c.id ?? "?"}`;
      if (!c.id || seenId.has(c.id)) errors.push(`${where}: id missing or repeated`);
      seenId.add(c.id);
      const its = [].concat(c.items ?? c.item ?? []);
      if (!its.length) errors.push(`${where}: no checklist item`);
      for (const it of its) {
        covered.add(it);
        if (items && !items.has(it)) errors.push(`${where}: ${it} is not in the checklist`);
        else if (items && !/visual|both/.test(items.get(it).verify)) warnings.push(`${where}: ${it} is verified by "${items.get(it).verify}", not visual or both`);
      }
      if (!VIEWPORT.test(c.viewport ?? "")) errors.push(`${where}: viewport "${c.viewport ?? ""}" is not WIDTHxHEIGHT`);
      if (c.colorScheme && !["light", "dark"].includes(c.colorScheme)) errors.push(`${where}: colorScheme must be light or dark`);
      if (c.path && !c.path.startsWith("/")) errors.push(`${where}: path must start with /`);
      if (c.state) {
        if (!STATES.has(c.state.action)) errors.push(`${where}: state.action must be one of ${[...STATES].join(", ")}`);
        if (!c.state.selector) errors.push(`${where}: state.selector is missing`);
      }
      if (c.storage && (typeof c.storage !== "object" || Object.values(c.storage).some((v) => typeof v !== "string"))) errors.push(`${where}: storage must map keys to strings`);
    }
  }
  if (items) for (const it of items.values()) if (/visual|both/.test(it.verify) && !covered.has(it.id)) errors.push(`${it.id} is ${it.verify} but no capture covers it`);
  return { errors, warnings, captures: count };
}

// ---------- browser ----------

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const dir of (process.env.PATH ?? "").split(":")) {
    for (const name of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]) {
      if (existsSync(join(dir, name))) return join(dir, name);
    }
  }
  for (const p of ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium"]) if (existsSync(p)) return p;
  return null;
}

async function launch() {
  const bin = findChrome();
  if (!bin) throw new Error("no Chrome or Chromium found: set CHROME_PATH");
  const profile = mkdtempSync(join(tmpdir(), "lp-capture-"));
  const args = ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check",
    "--disable-gpu", "--hide-scrollbars", "--mute-audio", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "about:blank"];
  if (process.getuid?.() === 0) args.unshift("--no-sandbox");
  const child = spawn(bin, args, { stdio: ["ignore", "ignore", "pipe"] });
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = "";
    const t = setTimeout(() => reject(new Error("the browser did not start within 20s")), 20000);
    child.stderr.on("data", (d) => {
      buf += d;
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(t); resolve(m[1]); }
    });
    child.on("exit", (code) => { clearTimeout(t); reject(new Error(`the browser exited (${code})`)); });
  });
  const close = () => {
    try { child.kill("SIGKILL"); } catch {}
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  };
  return { wsUrl, pid: child.pid, close };
}

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = []; }
  static open(url) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      const c = new CDP(ws);
      ws.onopen = () => resolve(c);
      ws.onerror = () => reject(new Error("could not connect to the browser"));
      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.id && c.pending.has(msg.id)) {
          const { resolve: ok, reject: no } = c.pending.get(msg.id);
          c.pending.delete(msg.id);
          msg.error ? no(new Error(msg.error.message)) : ok(msg.result);
        } else if (msg.method) for (const l of c.listeners) l(msg);
      };
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  on(fn) { this.listeners.push(fn); return () => { this.listeners = this.listeners.filter((l) => l !== fn); }; }
  close() { try { this.ws.close(); } catch {} }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(`${what}: timed out after ${ms / 1000}s`)), ms))]);

const PAGE_CHECKS = `(() => {
  const out = {};
  out.motion = { videosPlaying: [...document.querySelectorAll('video')].filter(v => !v.paused && !v.ended).length,
    longAnimations: document.getAnimations().filter(a => a.playState === 'running' && ((a.effect?.getComputedTiming?.().activeDuration ?? 0) > 1000)).length };
  return JSON.stringify(out);
})()`;

const FOCUS_CHECK = `(() => {
  const e = document.activeElement;
  if (!e || e === document.body) return JSON.stringify({ focused: null });
  const s = getComputedStyle(e);
  const outline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
  const shadow = s.boxShadow && s.boxShadow !== 'none';
  return JSON.stringify({ focused: e.tagName.toLowerCase() + (e.id ? '#' + e.id : ''), outline: outline ? s.outlineWidth + ' ' + s.outlineStyle + ' ' + s.outlineColor : null, shadow: shadow ? s.boxShadow : null });
})()`;

async function captureOne(cdp, base, cap, outDir, opts) {
  const findings = [];
  const add = (kind, detail) => findings.push({ kind, detail });
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => cdp.send(m, p, sessionId);
  const origin = new URL(base).origin;
  const requests = new Map();
  const off = cdp.on((msg) => {
    if (msg.sessionId !== sessionId) return;
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") add("console-error", msg.params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 200));
    if (msg.method === "Runtime.exceptionThrown") add("console-error", (msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text).split("\n")[0].slice(0, 200));
    if (msg.method === "Network.responseReceived") {
      const r = msg.params.response;
      // The browser asks for /favicon.ico by itself; only a favicon the page declares counts.
      if (r.url.startsWith(origin) && r.status >= 400 && !(msg.params.type === "Other" && r.url.endsWith("/favicon.ico"))) add("request-failed", `${r.status} ${r.url.slice(origin.length)}`);
    }
    if (msg.method === "Network.loadingFailed" && !msg.params.canceled && requests.get(msg.params.requestId)?.startsWith(origin)) add("request-failed", `${msg.params.errorText} ${requests.get(msg.params.requestId).slice(origin.length)}`);
    if (msg.method === "Network.requestWillBeSent") requests.set(msg.params.requestId, msg.params.request.url);
  });
  try {
    await s("Page.enable"); await s("Runtime.enable"); await s("Network.enable");
    const [w, h] = cap.viewport.split("x").map(Number);
    await s("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    const features = [];
    if (cap.colorScheme) features.push({ name: "prefers-color-scheme", value: cap.colorScheme });
    features.push({ name: "prefers-reduced-motion", value: cap.reducedMotion ? "reduce" : "no-preference" });
    await s("Emulation.setEmulatedMedia", { features });
    if (cap.lang) {
      await s("Network.setUserAgentOverride", { userAgent: (await cdp.send("Browser.getVersion")).userAgent.replace("HeadlessChrome", "Chrome"), acceptLanguage: cap.lang });
      await s("Emulation.setLocaleOverride", { locale: cap.lang }).catch(() => {});
    }
    if (cap.storage) {
      const entries = JSON.stringify(Object.entries(cap.storage));
      await s("Page.addScriptToEvaluateOnNewDocument", { source: `try { for (const [k, v] of ${entries}) localStorage.setItem(k, v); } catch (e) {}` });
    }
    const url = new URL(cap.path ?? "/", base).href;
    const loaded = new Promise((resolve) => { const o = cdp.on((m) => { if (m.sessionId === sessionId && m.method === "Page.loadEventFired") { o(); resolve(); } }); });
    await s("Page.navigate", { url });
    await withTimeout(loaded, opts.timeoutMs, `loading ${url}`);
    await sleep(cap.wait ?? 600);

    const evalJSON = async (expr) => {
      const r = await s("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return JSON.parse(r.result.value);
    };

    if (cap.state) {
      const box = await evalJSON(`(() => { const e = document.querySelector(${JSON.stringify(cap.state.selector)}); if (!e) return 'null';
        e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return JSON.stringify({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); })()`);
      if (!box) add("state-target", `no element matches ${cap.state.selector}`);
      else if (cap.state.action === "hover") await s("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
      else if (cap.state.action === "click") {
        for (const type of ["mousePressed", "mouseReleased"]) await s("Input.dispatchMouseEvent", { type, x: box.x, y: box.y, button: "left", clickCount: 1 });
      } else if (cap.state.action === "focus") {
        // Keyboard focus, so :focus-visible applies: Tab until the element is focused (at most 200 presses).
        await evalJSON(`(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0); return 'null'; })()`);
        let hit = false;
        for (let i = 0; i < 200 && !hit; i++) {
          await s("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
          await s("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
          hit = await evalJSON(`JSON.stringify(document.activeElement?.matches(${JSON.stringify(cap.state.selector)}) ?? false)`);
        }
        if (!hit) add("state-target", `Tab never reached ${cap.state.selector}`);
      }
      await sleep(cap.state.wait ?? 400);
      if (cap.state.action === "focus") {
        const f = await evalJSON(FOCUS_CHECK);
        if (f.focused && !f.outline && !f.shadow) add("focus-not-visible", `${f.focused} has no outline and no box-shadow when focused`);
        cap._focus = f;
      }
    }

    const measure = await evalJSON(readFileSync(join(here, "measure-styles.js"), "utf8"));
    for (const p of measure.contrast?.failing ?? []) add("contrast", `${p.pair}: ${p.ratio} ("${p.sample}", ${p.count}x)`);
    // Against the device width, not innerWidth: a mobile browser zooms out to fit a page that overflows.
    const sw = await evalJSON(`JSON.stringify(document.documentElement.scrollWidth)`);
    if (sw > w || measure.horizontalOverflow) add("overflow", `page is ${sw}px wide at a ${w}px viewport`);
    if (!opts.cssChecked.has(cap.path ?? "/")) {
      opts.cssChecked.add(cap.path ?? "/");
      const css = await evalJSON(readFileSync(join(here, "css-check.js"), "utf8"));
      for (const sh of css.sheets ?? []) for (const d of sh.dropped ?? []) add("css-dropped", `${sh.sheet}: ${typeof d === "string" ? d : JSON.stringify(d)}`);
    }
    if (cap.reducedMotion) {
      const m = await evalJSON(PAGE_CHECKS);
      if (m.motion.videosPlaying) add("motion", `${m.motion.videosPlaying} video(s) playing with prefers-reduced-motion: reduce`);
      if (m.motion.longAnimations) add("motion", `${m.motion.longAnimations} animation(s) longer than 1s running with prefers-reduced-motion: reduce`);
    }
    const shot = await s("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!cap.fullPage });
    const file = join(outDir, `${cap.id}.png`);
    writeFileSync(file, Buffer.from(shot.data, "base64"));
    return { id: cap.id, items: [].concat(cap.items ?? cap.item), viewport: cap.viewport, colorScheme: cap.colorScheme ?? null, lang: cap.lang ?? null, state: cap.state ?? null,
      reducedMotion: !!cap.reducedMotion, screenshot: file, findings, overImage: measure.contrast?.overImage ?? [], focus: cap._focus ?? null,
      measured: { lang: measure.lang, h1Count: measure.h1Count, h1: measure.h1, body: measure.body, background: measure.background, capped: measure.capped } };
  } finally {
    off();
    await cdp.send("Target.closeTarget", { targetId }).catch(() => {});
  }
}

export async function runPlan({ plan, base, outDir, batch, timeoutMs = 45000 }) {
  const batches = batch ? plan.batches.filter((b) => b.id === batch) : plan.batches;
  if (!batches.length) throw new Error(`no batch "${batch}" in the plan`);
  for (const f of ["measure-styles.js", "css-check.js"]) if (!existsSync(join(here, f))) throw new Error(`${f} is not next to lp-capture.mjs: run it from the lp-review skill's scripts folder`);
  mkdirSync(outDir, { recursive: true });
  const browser = await launch();
  const results = [];
  let cdp;
  try {
    cdp = await CDP.open(browser.wsUrl);
    const version = (await cdp.send("Browser.getVersion")).product;
    const opts = { timeoutMs, cssChecked: new Set() };
    for (const b of batches) for (const cap of b.captures) {
      try { results.push({ batch: b.id, ...(await withTimeout(captureOne(cdp, base, cap, outDir, opts), timeoutMs + 15000, `capture ${cap.id}`)) }); }
      catch (e) { results.push({ batch: b.id, id: cap.id, items: [].concat(cap.items ?? cap.item), error: e.message, findings: [{ kind: "capture-error", detail: e.message }] }); }
    }
    return { browser: version, base, batches: batches.map((b) => b.id), captures: results, findings: results.reduce((n, r) => n + r.findings.length, 0) };
  } finally {
    cdp?.close();
    browser.close();
  }
}

// ---------- CLI ----------

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const opt = {};
  for (let i = 0; i < rest.length; i++) {
    if (!rest[i].startsWith("--")) { console.error(`unexpected ${rest[i]}`); process.exit(3); }
    opt[rest[i].slice(2)] = rest[i + 1]; i++;
  }
  const planPath = opt.plan ?? ".lp/capture-plan.json";
  const usage = "usage: node lp-capture.mjs validate [--plan …] [--checklist …] | run --url <base> --out <folder> [--plan …] [--batch <id>] [--timeout <s>]";
  if (!["validate", "run"].includes(cmd)) { console.error(usage); process.exit(3); }
  let plan;
  try { plan = JSON.parse(readFileSync(planPath, "utf8")); }
  catch (e) { console.error(`✗ can't read the plan ${planPath}: ${e.message}`); process.exit(3); }

  if (cmd === "validate") {
    const cl = opt.checklist ?? ".lp/checklist.md";
    const v = validatePlan(plan, existsSync(cl) ? readFileSync(cl, "utf8") : null);
    console.log(`lp-capture validate · ${planPath} · ${plan.batches?.length ?? 0} batches · ${v.captures} captures${existsSync(cl) ? ` · against ${cl}` : " · no checklist found"}`);
    for (const w of v.warnings) console.log(`! ${w}`);
    for (const e of v.errors) console.log(`✗ ${e}`);
    console.log(v.errors.length ? "exit 1: the plan needs fixing" : "✓ valid");
    process.exit(v.errors.length ? 1 : 0);
  }

  if (!opt.url || !opt.out) { console.error(usage); process.exit(3); }
  const v = validatePlan(plan, null);
  if (v.errors.length) { console.error(v.errors.map((e) => `✗ ${e}`).join("\n")); process.exit(3); }
  let report;
  try { report = await runPlan({ plan, base: opt.url, outDir: opt.out, batch: opt.batch, timeoutMs: Number(opt.timeout ?? 45) * 1000 }); }
  catch (e) { console.error(`✗ ${e.message}`); process.exit(3); }
  const name = `report${opt.batch ? `-${opt.batch}` : ""}.json`;
  writeFileSync(join(opt.out, name), JSON.stringify(report, null, 2));
  console.log(`lp-capture run · ${report.browser} · ${report.captures.length} captures · ${report.findings} findings · ${join(opt.out, name)}`);
  for (const c of report.captures) {
    console.log(`${c.findings.length ? "✗" : "✓"} ${c.id} (${c.items.join(", ")}) ${c.viewport ?? ""} ${c.colorScheme ?? ""} ${c.lang ?? ""}${c.state ? ` ${c.state.action} ${c.state.selector}` : ""}`);
    for (const f of c.findings) console.log(`    ${f.kind}: ${f.detail}`);
    if (c.overImage?.length) console.log(`    judge from the screenshot (text over image): ${c.overImage.join(" | ")}`);
  }
  process.exit(report.findings ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
