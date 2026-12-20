#!/usr/bin/env node
// Light-theme precheck captures for .lp/capture-plan.json (Round E).
// Reproduces every capture whose colorScheme is "light" with the site theme
// forced to Light via localStorage before any page script runs.
// Writes <capture id>.png and results.json to /tmp/precheck-e/light/.

import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";

const OUT = "/tmp/precheck-e/light";
const BASE = "http://localhost:4173";
const PLAN = "/home/user/Documentos/0/playground/sp-restaurants/.lp/capture-plan.json";
const THEME_KEY = "sp-restaurants-theme";
const THEME_VALUE = "light";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms, what) =>
  Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(`${what}: timed out after ${ms / 1000}s`)), ms))]);

function findChrome() {
  for (const dir of (process.env.PATH ?? "").split(":")) {
    for (const name of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]) {
      if (existsSync(join(dir, name))) return join(dir, name);
    }
  }
  return null;
}

async function launch() {
  const bin = findChrome();
  if (!bin) throw new Error("no Chrome or Chromium found: set CHROME_PATH");
  const profile = mkdtempSync(join(OUT, "profile-"));
  const args = [
    "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--hide-scrollbars",
    "--mute-audio", "--disable-extensions", "--disable-background-networking",
    "--disable-component-update", "--disable-sync", "about:blank",
  ];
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
  return { wsUrl, close };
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

function parseRgb(str) {
  const m = /rgba?\(([^)]+)\)/.exec(str || "");
  if (!m) return null;
  const p = m[1].split(",").map((v) => parseFloat(v.trim()));
  return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
}

// WCAG relative luminance, used only as a secondary "does it look dark" signal.
function luminance(str) {
  const c = parseRgb(str);
  if (!c) return null;
  const f = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}

const THEME_PROBE = `(() => {
  const html = document.documentElement;
  const hs = getComputedStyle(html);
  const bs = document.body ? getComputedStyle(document.body) : null;
  let storage = null;
  try { storage = localStorage.getItem(${JSON.stringify(THEME_KEY)}); } catch (e) { storage = "unavailable"; }
  return JSON.stringify({
    attribute: html.getAttribute("data-theme"),
    storage,
    mediaDark: matchMedia("(prefers-color-scheme: dark)").matches,
    htmlBackground: hs.backgroundColor,
    bodyBackground: bs ? bs.backgroundColor : null,
    htmlColor: hs.color,
    bodyColor: bs ? bs.color : null,
    htmlClass: html.className
  });
})()`;

async function captureOne(cdp, cap, batchId) {
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => cdp.send(m, p, sessionId);
  try {
    await s("Page.enable");
    await s("Runtime.enable");
    await s("Network.enable");

    const [w, h] = cap.viewport.split("x").map(Number);
    await s("Emulation.setDeviceMetricsOverride", {
      width: w, height: h, deviceScaleFactor: 1, mobile: w < 768,
    });
    await s("Emulation.setEmulatedMedia", {
      features: [
        { name: "prefers-color-scheme", value: cap.colorScheme ?? "light" },
        { name: "prefers-reduced-motion", value: "no-preference" },
      ],
    });

    if (cap.lang) {
      const ua = (await cdp.send("Browser.getVersion")).userAgent.replace("HeadlessChrome", "Chrome");
      await s("Network.setUserAgentOverride", { userAgent: ua, acceptLanguage: cap.lang });
      await s("Emulation.setLocaleOverride", { locale: cap.lang }).catch(() => {});
    }

    // Theme (and the plan's optional storage) set before page scripts run.
    const entries = Object.entries({ ...(cap.storage ?? {}), [THEME_KEY]: THEME_VALUE });
    await s("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { for (const [k, v] of ${JSON.stringify(entries)}) localStorage.setItem(k, v); } catch (e) {}`,
    });

    const url = new URL(cap.path ?? "/", BASE).href;
    const loaded = new Promise((resolve) => {
      const o = cdp.on((m) => {
        if (m.sessionId === sessionId && m.method === "Page.loadEventFired") { o(); resolve(); }
      });
    });
    await s("Page.navigate", { url });
    await withTimeout(loaded, 45000, `loading ${url}`);
    await sleep(cap.wait ?? 600);

    const evalJSON = async (expr) => {
      const r = await s("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return JSON.parse(r.result.value);
    };

    if (cap.state) {
      const box = await evalJSON(`(() => {
        const e = document.querySelector(${JSON.stringify(cap.state.selector)});
        if (!e) return 'null';
        e.scrollIntoView({ block: 'center' });
        const r = e.getBoundingClientRect();
        return JSON.stringify({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
      })()`);
      if (!box) throw new Error(`no element matches ${cap.state.selector}`);
      if (cap.state.action === "hover") {
        await s("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
      } else if (cap.state.action === "click") {
        for (const type of ["mousePressed", "mouseReleased"]) {
          await s("Input.dispatchMouseEvent", { type, x: box.x, y: box.y, button: "left", clickCount: 1 });
        }
      } else if (cap.state.action === "scroll") {
        await evalJSON(`(() => {
          const e = document.querySelector(${JSON.stringify(cap.state.selector)});
          e.scrollIntoView({ block: 'end' });
          return 'null';
        })()`);
      } else if (cap.state.action === "focus") {
        await evalJSON(`(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0); return 'null'; })()`);
        let hit = false;
        for (let i = 0; i < 200 && !hit; i++) {
          await s("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
          await s("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
          hit = await evalJSON(`JSON.stringify(document.activeElement?.matches(${JSON.stringify(cap.state.selector)}) ?? false)`);
        }
        if (!hit) throw new Error(`Tab never reached ${cap.state.selector}`);
      }
      await sleep(cap.state.wait ?? 400);
    }

    const theme = await evalJSON(THEME_PROBE);
    theme.htmlLuminance = luminance(theme.htmlBackground);
    theme.bodyLuminance = luminance(theme.bodyBackground);
    theme.appearsDark = theme.attribute !== "light" ||
      (theme.bodyLuminance !== null && theme.bodyLuminance < 0.4);

    const shot = await s("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    const file = join(OUT, `${cap.id}.png`);
    writeFileSync(file, Buffer.from(shot.data, "base64"));

    return {
      id: cap.id,
      batch: batchId,
      path: cap.path,
      url,
      viewport: cap.viewport,
      lang: cap.lang ?? null,
      colorScheme: cap.colorScheme,
      state: cap.state ?? null,
      storage: cap.storage ?? null,
      themeRequested: THEME_VALUE,
      themeKey: THEME_KEY,
      theme,
      renderedLight: theme.attribute === "light",
      screenshot: file,
      error: null,
    };
  } finally {
    await cdp.send("Target.closeTarget", { targetId }).catch(() => {});
  }
}

function summarize(captures) {
  const ok = captures.filter((c) => !c.error && c.renderedLight);
  const dark = captures.filter((c) => !c.error && !c.renderedLight);
  const errors = captures.filter((c) => c.error);
  return {
    requested: captures.length,
    light: ok.length,
    dark: dark.length,
    errors: errors.length,
    allLight: dark.length === 0 && errors.length === 0,
    darkIds: dark.map((c) => c.id),
    errorIds: errors.map((c) => c.id),
  };
}

const plan = JSON.parse(readFileSync(PLAN, "utf8"));
const lightCaptures = [];
for (const b of plan.batches) {
  for (const c of b.captures ?? []) {
    if (c.colorScheme === "light") lightCaptures.push({ cap: c, batch: b.id });
  }
}

mkdirSync(OUT, { recursive: true });
const results = {
  generatedAt: new Date().toISOString(),
  base: BASE,
  plan: PLAN,
  themeKey: THEME_KEY,
  themeValue: THEME_VALUE,
  captures: [],
  summary: null,
};
const writeResults = () => {
  results.summary = summarize(results.captures);
  writeFileSync(join(OUT, "results.json"), JSON.stringify(results, null, 2) + "\n");
};
writeResults();

const browser = await launch();
let cdp;
try {
  cdp = await CDP.open(browser.wsUrl);
  results.browser = (await cdp.send("Browser.getVersion")).product;
  writeResults();
  for (const { cap, batch } of lightCaptures) {
    process.stdout.write(`capture ${cap.id} (${cap.viewport} ${cap.path} ${cap.lang}) ... `);
    try {
      const rec = await withTimeout(captureOne(cdp, cap, batch), 60000, `capture ${cap.id}`);
      results.captures.push(rec);
      console.log(rec.renderedLight ? "LIGHT" : `NOT LIGHT (data-theme=${rec.theme.attribute})`);
    } catch (e) {
      results.captures.push({
        id: cap.id, batch, path: cap.path, viewport: cap.viewport, lang: cap.lang ?? null,
        colorScheme: cap.colorScheme, state: cap.state ?? null, storage: cap.storage ?? null,
        themeRequested: THEME_VALUE, themeKey: THEME_KEY, theme: null,
        renderedLight: false, screenshot: null, error: e.message,
      });
      console.log(`ERROR: ${e.message}`);
    }
    writeResults();
  }
} finally {
  cdp?.close();
  browser.close();
}

writeResults();
console.log(JSON.stringify(results.summary, null, 2));
