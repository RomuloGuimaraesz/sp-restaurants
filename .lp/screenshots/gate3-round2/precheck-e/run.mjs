import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';

const OUT = '/tmp/precheck-e/round2';
mkdirSync(OUT, { recursive: true });
const BASE = 'http://localhost:4175';
const PORT = 9235;
const PROFILE = `${OUT}/chrome-profile`;

const results = { startedAt: new Date().toISOString(), base: BASE, cases: {} };
const log = (name, data) => { console.log(name, JSON.stringify(data)); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}

const chrome = spawn('google-chrome', [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
  '--window-size=1440,900', '--force-device-scale-factor=1', '--mute-audio',
  '--no-first-run', '--no-default-browser-check',
  `--user-data-dir=${PROFILE}`, `--remote-debugging-port=${PORT}`, 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });
let chromeErr = '';
chrome.stderr.on('data', (d) => { chromeErr += d; });
let chromeExited = false;
chrome.on('exit', (c) => { chromeExited = true; console.log('chrome exit', c); });
process.on('exit', () => { try { if (!chromeExited) chrome.kill('SIGTERM'); } catch {} });

async function waitJson(url, timeout = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { const r = await fetch(url); if (r.ok) return await r.json(); } catch {}
    await sleep(200);
  }
  throw new Error('timeout waiting ' + url + ' chromeErr=' + chromeErr.slice(-2000));
}

let ws = null;
let nextId = 1;
const pending = new Map();
const exceptions = [];
function send(method, params = {}, timeout = 45000) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error('CDP timeout ' + method)); } }, timeout);
  });
}
async function evaluate(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('eval exception: ' + JSON.stringify(r.exceptionDetails).slice(0, 1500) + '\nEXPR: ' + expr.slice(0, 400));
  return r.result.value;
}
async function waitFor(expr, timeout = 12000, label = '') {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await evaluate(`!!(${expr})`)) return true; } catch {}
    await sleep(60);
  }
  throw new Error('waitFor timeout ' + label + ' :: ' + expr);
}

async function screenshot(name) {
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  writeFileSync(`${OUT}/${name}`, Buffer.from(shot.data, 'base64'));
  return name;
}

async function setViewport(width, height, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await send('Emulation.setTouchEmulationEnabled', { enabled: mobile, maxTouchPoints: mobile ? 1 : 0 }).catch(() => {});
  await sleep(200);
}

async function navigateAndSettle(url, readyExpr, settleMs = 800) {
  await send('Page.navigate', { url });
  await waitFor(`document.readyState === 'complete'`, 25000, 'load ' + url);
  if (readyExpr) await waitFor(readyExpr, 15000, 'ready ' + url);
  try { await evaluate(`(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; return true; })()`); } catch {}
  await sleep(settleMs);
}

async function rectOf(selector) {
  return evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), cx: +(r.left + r.width / 2).toFixed(1), cy: +(r.top + r.height / 2).toFixed(1) };
  })()`);
}

async function mouseMove(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0 });
}
async function mouseClick(x, y) {
  await mouseMove(x, y);
  await sleep(40);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
  await sleep(30);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
}
async function clickSelector(selector, { scroll = true } = {}) {
  if (scroll) {
    await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', inline: 'center' }); return true; })()`);
    await sleep(120);
  }
  const r = await rectOf(selector);
  if (!r) throw new Error('selector not found: ' + selector);
  const hit = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); const h = document.elementFromPoint(${r.cx}, ${r.cy}); return { ok: !!(h && (h === el || el.contains(h))), hit: h ? h.tagName + '.' + (typeof h.className === 'string' ? h.className : '') : null }; })()`);
  await mouseClick(r.cx, r.cy);
  return { ...r, hit, method: 'mouse' };
}

async function tapSelector(selector) {
  await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', inline: 'center' }); return true; })()`);
  await sleep(250);
  const r = await rectOf(selector);
  if (!r) throw new Error('selector not found: ' + selector);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.cx, y: r.cy, id: 1, radiusX: 4, radiusY: 4, force: 1 }] });
  await sleep(60);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  return { ...r, method: 'touch' };
}

async function pressKey(key, code, vk, text) {
  const base = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk };
  await send('Input.dispatchKeyEvent', text ? { type: 'keyDown', ...base, text, unmodifiedText: text } : { type: 'rawKeyDown', ...base });
  await sleep(35);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
}

async function fillField(selector, text) {
  await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return false;
    el.scrollIntoView({ block: 'center' });
    el.focus();
    try { el.select(); } catch (e) {}
    return true;
  })()`);
  await sleep(120);
  await send('Input.insertText', { text });
  await sleep(120);
  return evaluate(`document.querySelector(${JSON.stringify(selector)}).value`);
}

const DESCRIBE_FOCUS = `(() => {
  const ae = document.activeElement;
  if (!ae) return null;
  const r = ae.getBoundingClientRect();
  return {
    tag: ae.tagName,
    id: ae.id || null,
    cls: typeof ae.className === 'string' ? ae.className : null,
    text: (ae.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 80),
    role: ae.getAttribute('role'),
    href: ae.getAttribute('href') || null,
    download: ae.getAttribute('download') || null,
    dataset: Object.assign({}, ae.dataset),
    ariaPressed: ae.getAttribute('aria-pressed'),
    focusVisible: typeof ae.matches === 'function' ? ae.matches(':focus-visible') : null,
    rect: { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) },
    matchesToggle: !!(ae.matches && ae.matches('[data-filter-toggle]')),
  };
})()`;

const DESCRIBE_FILTERS = `(() => {
  const toast = document.querySelector('[data-filter-toast]');
  const tr = toast ? toast.getBoundingClientRect() : null;
  const tcs = toast ? getComputedStyle(toast) : null;
  const panel = document.querySelector('[data-filter-panel]');
  const sheetLayer = document.querySelector('[data-filter-sheet-layer]');
  const sheet = document.querySelector('[data-filter-sheet]');
  const visibleCards = Array.from(document.querySelectorAll('[data-filter-item]')).filter((el) => !el.hidden && el.getClientRects().length > 0).map((el) => { const n = el.querySelector('.card__name'); return n ? n.textContent.trim() : null; }).filter(Boolean);
  const activeBar = document.querySelector('[data-active-filters]');
  return {
    url: location.href,
    pathname: location.pathname,
    search: location.search,
    toast: {
      exists: !!toast,
      hidden: toast ? toast.hasAttribute('hidden') : null,
      visible: !!(toast && !toast.hasAttribute('hidden') && tr && tr.width > 0 && tr.height > 0 && tcs.visibility !== 'hidden' && tcs.display !== 'none'),
      hovered: toast ? toast.matches(':hover') : null,
      text: toast ? (toast.textContent || '').trim().replace(/\\s+/g, ' ') : null,
      rect: tr ? { x: +tr.x.toFixed(1), y: +tr.y.toFixed(1), w: +tr.width.toFixed(1), h: +tr.height.toFixed(1) } : null,
      rectAtLoad: window.__toastRect || null,
    },
    panelOpen: !!(panel && !panel.hasAttribute('hidden') && panel.getClientRects().length > 0),
    panelHiddenAttr: panel ? panel.hasAttribute('hidden') : null,
    sheetOpen: !!(sheetLayer && !sheetLayer.hasAttribute('hidden') && sheet && sheet.getClientRects().length > 0),
    sheetHiddenAttr: sheetLayer ? sheetLayer.hasAttribute('hidden') : null,
    htmlSheetOpenClass: document.documentElement.classList.contains('is-sheet-open'),
    activeBarVisible: !!(activeBar && !activeBar.hasAttribute('hidden') && activeBar.getClientRects().length > 0),
    visibleCards,
    visibleCount: visibleCards.length,
    toggleAriaExpanded: (() => { const t = document.querySelector('[data-filter-toggle]'); return t ? t.getAttribute('aria-expanded') : null; })(),
    sheetChipPressed: (() => {
      const c = document.querySelector('[data-filter-sheet] .filter-chip[data-filter-group="cuisine"][data-filter-value="japanese"]');
      return c ? c.getAttribute('aria-pressed') : null;
    })(),
    panelChipPressed: (() => {
      const c = document.querySelector('[data-filter-panel] .filter-chip[data-filter-group="cuisine"][data-filter-value="japanese"]');
      return c ? c.getAttribute('aria-pressed') : null;
    })(),
    applyLabel: (() => { const b = document.querySelector('[data-sheet-apply]'); return b ? b.textContent.trim() : null; })(),
    activeElement: ${DESCRIBE_FOCUS},
  };
})()`;

let chromePid = null;
async function run() {
  const ver = await waitJson(`http://127.0.0.1:${PORT}/json/version`);
  chromePid = ver.webSocketDebuggerUrl;
  log('browser', { browser: ver.Browser, protocol: ver['Protocol-Version'] });
  const targets = await waitJson(`http://127.0.0.1:${PORT}/json/list`);
  const pageTarget = targets.find((t) => t.type === 'page');
  if (!pageTarget) throw new Error('no page target');

  ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
      else p.resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      exceptions.push({ at: new Date().toISOString(), detail: msg.params.exceptionDetails });
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.bringToFront');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }, { name: 'prefers-reduced-motion', value: 'no-preference' }] });

  const entryReady = `document.querySelector('sp-itinerary-toggle button') && document.querySelector('[data-filter-toggle]')`;
  const itineraryReady = `document.querySelector('sp-pdf-form') && document.querySelector('[data-generate-button]') && document.querySelector('[data-return]') !== null || (document.querySelector('sp-pdf-form') && document.querySelector('[data-generate-button]'))`;

  /* ================= CASE 1A: clear then let toast time out ================= */
  await setViewport(1440, 900, false);
  await navigateAndSettle(`${BASE}/?cuisine=japanese&price=3`, entryReady);
  await evaluate(`window.scrollTo(0,0)`);
  await sleep(200);
  const c1Initial = await evaluate(DESCRIBE_FILTERS);
  const c1ClearClick = await clickSelector('.clear-link', { scroll: false });
  const t1 = Date.now();
  // move mouse away from toast to neutral spot
  await mouseMove(720, 450);
  await sleep(Math.max(0, 500 - (Date.now() - t1)));
  const elapsed500 = Date.now() - t1;
  const c1At500 = await evaluate(DESCRIBE_FILTERS);
  await screenshot('case1-toast-500ms.png');
  const shot500 = Date.now() - t1;
  await sleep(Math.max(0, 3000 - (Date.now() - t1)));
  const elapsed3s = Date.now() - t1;
  const c1At3s = await evaluate(DESCRIBE_FILTERS);
  await screenshot('case1-toast-3s.png');
  const shot3s = Date.now() - t1;
  await sleep(Math.max(0, 7000 - (Date.now() - t1)));
  const elapsed7s = Date.now() - t1;
  const c1At7s = await evaluate(DESCRIBE_FILTERS);
  await screenshot('case1-toast-7s.png');
  const shot7s = Date.now() - t1;
  results.cases['1a-clear-timeout'] = {
    expect: 'initial 2 results; after click URL clears & 10 results; toast visible at 500ms and 3s, gone by 7s (6000ms timer)',
    initial: c1Initial,
    clearClick: c1ClearClick,
    at500: { elapsedMs: elapsed500, screenshotAtMs: shot500, ...c1At500 },
    at3s: { elapsedMs: elapsed3s, screenshotAtMs: shot3s, ...c1At3s },
    at7s: { elapsedMs: elapsed7s, screenshotAtMs: shot7s, ...c1At7s },
  };
  log('1a', { initial: c1Initial.visibleCards, at500: { toastVisible: c1At500.toast.visible, hovered: c1At500.toast.hovered, cards: c1At500.visibleCards, url: c1At500.search }, at3s: { toastVisible: c1At3s.toast.visible, hovered: c1At3s.toast.hovered }, at7s: { toastVisible: c1At7s.toast.visible, hidden: c1At7s.toast.hidden } });

  /* ================= CASE 1B: hover toast from 1s to 8s ================= */
  await navigateAndSettle(`${BASE}/?cuisine=japanese&price=3`, entryReady);
  await evaluate(`window.scrollTo(0,0)`);
  await sleep(200);
  const c1bInitial = await evaluate(DESCRIBE_FILTERS);
  const c1bClearClick = await clickSelector('.clear-link', { scroll: false });
  const t1b = Date.now();
  let toastRect = await rectOf('[data-filter-toast]');
  // move mouse over the toast at ~1s
  await sleep(Math.max(0, 1000 - (Date.now() - t1b)));
  toastRect = await rectOf('[data-filter-toast]');
  const hx = toastRect.x + toastRect.w / 2;
  const hy = toastRect.y + toastRect.h / 2;
  await mouseMove(hx - 10, hy);
  await mouseMove(hx, hy);
  const hoverEnterAt = Date.now() - t1b;
  await sleep(250);
  const hoverCheckElapsed = Date.now() - t1b;
  const c1bHoverCheck = await evaluate(DESCRIBE_FILTERS);
  // keep mouse within toast until 8s (small moves between scheduled sample times)
  for (const [at, dx] of [[1600, -6], [2300, 6], [2800, -4]]) {
    await sleep(Math.max(0, at - (Date.now() - t1b)));
    await mouseMove(hx + dx, hy);
  }
  await sleep(Math.max(0, 3000 - (Date.now() - t1b)));
  const e3 = Date.now() - t1b;
  await mouseMove(hx, hy);
  await sleep(60);
  const c1bAt3s = await evaluate(DESCRIBE_FILTERS);
  const e3eval = Date.now() - t1b;
  await screenshot('case1-hover-3s.png');
  const e3shot = Date.now() - t1b;
  for (const [at, dx] of [[4300, 6], [5100, -6], [6200, 4], [7100, -4]]) {
    await sleep(Math.max(0, at - (Date.now() - t1b)));
    await mouseMove(hx + dx, hy);
  }
  await sleep(Math.max(0, 8000 - (Date.now() - t1b)));
  await mouseMove(hx, hy);
  await sleep(60);
  const elapsed8 = Date.now() - t1b;
  const c1bAt8s = await evaluate(DESCRIBE_FILTERS);
  await screenshot('case1-hover-8s.png');
  const e8shot = Date.now() - t1b;
  results.cases['1b-clear-hover'] = {
    expect: 'mouse over toast from 1s to 8s pauses dismissal; toast still visible at 8s',
    initial: c1bInitial,
    clearClick: c1bClearClick,
    hoverEnterAtMs: hoverEnterAt,
    toastRect,
    hoverPointer: { x: hx, y: hy },
    hoverCheck: { elapsedMs: hoverCheckElapsed, hovered: c1bHoverCheck.toast?.hovered, visible: c1bHoverCheck.toast?.visible },
    at3s: { elapsedMs: e3eval, screenshotAtMs: e3shot, ...c1bAt3s },
    at8s: { elapsedMs: elapsed8, screenshotAtMs: e8shot, ...c1bAt8s },
  };
  log('1b', { hoverEnterAt, hoverCheck: { hovered: c1bHoverCheck.toast.hovered, visible: c1bHoverCheck.toast.visible }, at3s: { ms: e3, visible: c1bAt3s.toast.visible, hovered: c1bAt3s.toast.hovered }, at8s: { ms: elapsed8, visible: c1bAt8s.toast.visible, hidden: c1bAt8s.toast.hidden, hovered: c1bAt8s.toast.hovered } });
  // move mouse away: diagnostic for resume (remaining ~5s should elapse, then hide)
  const leaveAt = Date.now();
  await mouseMove(720, 450);
  let hiddenAfterLeave = null;
  try {
    await waitFor(`document.querySelector('[data-filter-toast]').hasAttribute('hidden')`, 8000, 'toast hidden after hover leave');
    hiddenAfterLeave = Date.now() - leaveAt;
  } catch (e) { hiddenAfterLeave = 'NOT hidden within 8s'; }
  const c1bAfterLeave = await evaluate(DESCRIBE_FILTERS);
  results.cases['1b-clear-hover'].afterLeave = { hiddenAfterLeaveMs: hiddenAfterLeave, toastVisible: c1bAfterLeave.toast.visible, toastHidden: c1bAfterLeave.toast.hidden, hovered: c1bAfterLeave.toast.hovered };
  log('1b-after-leave', { hiddenAfterLeaveMs: hiddenAfterLeave, visible: c1bAfterLeave.toast.visible, hidden: c1bAfterLeave.toast.hidden });

  /* ================= CASE 2: clear then Undo ================= */
  await navigateAndSettle(`${BASE}/?cuisine=japanese&price=3`, entryReady);
  await evaluate(`window.scrollTo(0,0)`);
  await sleep(200);
  const c2Initial = await evaluate(DESCRIBE_FILTERS);
  const c2ClearClick = await clickSelector('.clear-link', { scroll: false });
  await sleep(350);
  const c2AfterClear = await evaluate(DESCRIBE_FILTERS);
  const c2UndoClick = await clickSelector('[data-filter-toast-undo]', { scroll: false });
  await sleep(600);
  const c2AfterUndo = await evaluate(DESCRIBE_FILTERS);
  await screenshot('case2-after-undo.png');
  results.cases['2-undo'] = {
    expect: 'after Clear then toast Undo: results Kan Suke & Kuro return, URL restores ?cuisine=japanese&price=3, toast hidden',
    initial: { url: c2Initial.url, cards: c2Initial.visibleCards },
    clearClick: c2ClearClick,
    afterClear: { url: c2AfterClear.url, cards: c2AfterClear.visibleCards, toastVisible: c2AfterClear.toast.visible, toastHidden: c2AfterClear.toast.hidden },
    undoClick: c2UndoClick,
    afterUndo: c2AfterUndo,
  };
  log('2', { initial: c2Initial.url, afterClear: { url: c2AfterClear.url, cards: c2AfterClear.visibleCards }, afterUndo: { url: c2AfterUndo.url, cards: c2AfterUndo.visibleCards, toastVisible: c2AfterUndo.toast.visible, toastHidden: c2AfterUndo.toast.hidden } });

  /* ================= CASE 3: desktop panel keyboard Space on chip ================= */
  await navigateAndSettle(`${BASE}/`, entryReady);
  await evaluate(`window.scrollTo(0,0)`);
  await sleep(200);
  const c3ToggleClick = await clickSelector('[data-filter-toggle]', { scroll: false });
  await waitFor(`(() => { const p = document.querySelector('[data-filter-panel]'); return p && !p.hasAttribute('hidden') && p.getClientRects().length > 0; })()`, 4000, 'panel open');
  await sleep(200);
  const c3AfterOpen = await evaluate(DESCRIBE_FILTERS);
  const tabTrace = [];
  let tabFound = false;
  for (let i = 0; i < 25; i++) {
    await pressKey('Tab', 'Tab', 9);
    await sleep(80);
    const info = await evaluate(`(() => { const a = document.activeElement; return { tag: a && a.tagName, cls: a && typeof a.className === 'string' ? a.className : null, group: a && a.dataset ? a.dataset.filterGroup : null, value: a && a.dataset ? a.dataset.filterValue : null, scope: a && a.dataset ? a.dataset.filterScope : null, text: a ? (a.textContent || '').trim() : null }; })()`);
    tabTrace.push(info);
    if (info.tag === 'BUTTON' && info.cls && info.cls.includes('filter-chip') && info.scope === 'panel' && info.value === 'japanese' && info.group === 'cuisine') { tabFound = true; break; }
  }
  const c3BeforeSpace = await evaluate(DESCRIBE_FILTERS);
  await sleep(100);
  const t3 = Date.now();
  await pressKey(' ', 'Space', 32, ' ');
  const spaceKeyUpAt = Date.now();
  await sleep(Math.max(0, 500 - (Date.now() - t3)));
  const e3_500 = Date.now() - t3;
  const c3At500 = await evaluate(DESCRIBE_FILTERS);
  await screenshot('case3-chip-space-500ms.png');
  await sleep(Math.max(0, 1000 - (Date.now() - t3)));
  const c3At1s = await evaluate(DESCRIBE_FILTERS);
  await sleep(Math.max(0, 2500 - (Date.now() - t3)));
  const c3At2500 = await evaluate(DESCRIBE_FILTERS);
  results.cases['3-panel-space'] = {
    expect: 'desktop /: open filters panel, Tab to Japanese chip, press Space -> panel still open and focus still on the Japanese chip at 500ms',
    toggleClick: c3ToggleClick,
    afterOpen: { panelOpen: c3AfterOpen.panelOpen, activeElement: c3AfterOpen.activeElement },
    tabFound, tabTrace,
    beforeSpace: c3BeforeSpace,
    spaceKeyUpAtMsAfterStart: spaceKeyUpAt - t3,
    at500: { elapsedMs: e3_500, ...c3At500 },
    at1s: c3At1s,
    at2500: c3At2500,
  };
  log('3', { tabFound, before: { panelOpen: c3BeforeSpace.panelOpen, active: c3BeforeSpace.activeElement, url: c3BeforeSpace.search }, at500: { panelOpen: c3At500.panelOpen, active: c3At500.activeElement, url: c3At500.search, cards: c3At500.visibleCards, panelChipPressed: c3At500.panelChipPressed } });

  /* ================= CASE 4: mobile sheet tap chip ================= */
  await setViewport(390, 844, true);
  await navigateAndSettle(`${BASE}/`, entryReady);
  await evaluate(`window.scrollTo(0,0)`);
  await sleep(300);
  const c4Before = await evaluate(DESCRIBE_FILTERS);
  const c4ToggleTap = await tapSelector('[data-filter-toggle]');
  await waitFor(`(() => { const l = document.querySelector('[data-filter-sheet-layer]'); const s = document.querySelector('[data-filter-sheet]'); return l && !l.hasAttribute('hidden') && s && s.getClientRects().length > 0; })()`, 4000, 'sheet open');
  await sleep(500);
  const c4SheetOpen = await evaluate(DESCRIBE_FILTERS);
  await screenshot('case4-sheet-open.png');
  const sheetChipSel = '[data-filter-sheet] .filter-chip[data-filter-group="cuisine"][data-filter-value="japanese"]';
  const c4ChipTap = await tapSelector(sheetChipSel);
  const t4 = Date.now();
  await sleep(Math.max(0, 500 - (Date.now() - t4)));
  const e4_500 = Date.now() - t4;
  const c4At500 = await evaluate(DESCRIBE_FILTERS);
  await screenshot('case4-sheet-after-chip-500ms.png');
  await sleep(Math.max(0, 1500 - (Date.now() - t4)));
  const c4At1500 = await evaluate(DESCRIBE_FILTERS);
  results.cases['4-sheet-tap'] = {
    expect: '390x844: open filters sheet, tap a chip -> sheet stays open (pending selection, Apply still shown)',
    before: { sheetOpen: c4Before.sheetOpen, toggleExpanded: c4Before.toggleAriaExpanded },
    toggleTap: c4ToggleTap,
    sheetOpenState: { sheetOpen: c4SheetOpen.sheetOpen, htmlSheetOpenClass: c4SheetOpen.htmlSheetOpenClass, activeElement: c4SheetOpen.activeElement, applyLabel: c4SheetOpen.applyLabel },
    chipTap: c4ChipTap,
    at500: { elapsedMs: e4_500, ...c4At500 },
    at1500: c4At1500,
  };
  log('4', { sheetBefore: c4SheetOpen.sheetOpen, at500: { sheetOpen: c4At500.sheetOpen, hiddenAttr: c4At500.sheetHiddenAttr, cls: c4At500.htmlSheetOpenClass, chipPressed: c4At500.sheetChipPressed, applyLabel: c4At500.applyLabel, url: c4At500.search, active: c4At500.activeElement }, at1500: { sheetOpen: c4At1500.sheetOpen } });

  /* ================= CASE 5: add restaurant, generate PDF, focus after ready ================= */
  await setViewport(1440, 900, false);
  await send('Page.navigate', { url: `${BASE}/` });
  await waitFor(`document.readyState === 'complete'`, 25000, 'load /');
  await evaluate(`(() => { try { localStorage.clear(); } catch (e) {} return true; })()`);
  await navigateAndSettle(`${BASE}/`, entryReady);
  await evaluate(`window.scrollTo(0,0)`);
  await sleep(300);
  const c5AddClick = await clickSelector('sp-itinerary-toggle button');
  await waitFor(`(() => { const b = document.querySelector('sp-itinerary-toggle button'); return b && b.getAttribute('aria-pressed') === 'true'; })()`, 5000, 'added restaurant');
  const c5AfterAdd = await evaluate(`(() => ({ url: location.href, pressed: document.querySelector('sp-itinerary-toggle button').getAttribute('aria-pressed'), counter: document.querySelector('.counter') ? document.querySelector('.counter').textContent.trim().replace(/\\s+/g, ' ') : null, stored: localStorage.getItem('sp-restaurants-itinerary') }))()`);
  await screenshot('case5-entry-added.png');

  await navigateAndSettle(`${BASE}/itinerary/`, itineraryReady);
  await evaluate(`window.scrollTo(0,0)`);
  await sleep(400);
  const todayLocal = await evaluate(`(() => { const d = new Date(); const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear(); })()`);
  const todayISO = await evaluate(`(() => { const d = new Date(); const p = (x) => String(x).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); })()`);
  const c5TitleValue = await fillField('[data-field-input="title"]', 'Round 2 itinerary check');
  const c5DateValue = await fillField('[data-field-input="date"]', todayLocal);
  await sleep(300);
  const c5BeforeGenerate = await evaluate(`(() => {
    const g = document.querySelector('[data-generate-button]');
    const t = document.querySelector('[data-field-input="title"]');
    const d = document.querySelector('[data-field-input="date"]');
    const te = document.querySelector('[data-field-error="title"]');
    const de = document.querySelector('[data-field-error="date"]');
    const list = Array.from(document.querySelectorAll('sp-itinerary-row')).map((r) => (r.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 60));
    return {
      url: location.href, title: t ? t.value : null, date: d ? d.value : null,
      titleError: te ? { hidden: te.hasAttribute('hidden'), text: te.textContent.trim() } : null,
      dateError: de ? { hidden: de.hasAttribute('hidden'), text: de.textContent.trim() } : null,
      generate: g ? { hidden: g.hasAttribute('hidden'), disabled: g.disabled, text: g.textContent.trim().replace(/\\s+/g, ' ') } : null,
      rows: list,
      activeElement: ${DESCRIBE_FOCUS},
    };
  })()`);
  const c5GenClick = await clickSelector('[data-generate-button]');
  const t5 = Date.now();
  await waitFor(`(() => { const r = document.querySelector('[data-ready]'); const d = document.querySelector('[data-download-link]'); return r && !r.hasAttribute('hidden') && r.getBoundingClientRect().height > 0 && d && !d.hasAttribute('hidden'); })()`, 45000, 'pdf ready');
  const readyMs = Date.now() - t5;
  await sleep(150);
  const c5Ready150 = await evaluate(`(() => ({ activeElement: ${DESCRIBE_FOCUS}, readyVisible: !document.querySelector('[data-ready]').hasAttribute('hidden'), download: (() => { const d = document.querySelector('[data-download-link]'); const r = d.getBoundingClientRect(); return { hidden: d.hasAttribute('hidden'), href: d.getAttribute('href'), download: d.getAttribute('download'), text: d.textContent.trim().replace(/\\s+/g,' '), rect: { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }, focused: document.activeElement === d }; })(), fileSummary: (() => { const n = document.querySelector('[data-file-name]'); const m = document.querySelector('[data-file-meta]'); return { name: n ? n.textContent.trim() : null, meta: m ? m.textContent.trim() : null }; })(), live: (() => { const l = document.querySelector('[data-generate-live]'); return l ? l.textContent.trim() : null; })() }))()`);
  await screenshot('case5-pdf-ready-focus.png');
  await sleep(1000);
  const c5Ready1s = await evaluate(`(() => ({ activeElement: ${DESCRIBE_FOCUS} }))()`);
  const c5Ready = { readyMs, at150ms: c5Ready150, at1150ms: c5Ready1s };
  results.cases['5-pdf-focus'] = {
    expect: 'after PDF ready, focus moves to the Download PDF link (a[data-download-link])',
    addedRestaurant: c5AfterAdd,
    todayLocal, todayISO,
    titleValue: c5TitleValue,
    dateValue: c5DateValue,
    beforeGenerate: c5BeforeGenerate,
    generateClick: c5GenClick,
    ready: c5Ready,
  };
  log('5', { readyMs, todayLocal, titleValue: c5TitleValue, dateValue: c5DateValue, beforeGenerate: c5BeforeGenerate, ready150: c5Ready150, ready1s: c5Ready1s });

  results.finishedAt = new Date().toISOString();
  results.exceptions = exceptions;
  writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
}

run()
  .catch((err) => {
    console.error('RUN ERROR', err && err.stack ? err.stack : err);
    results.error = String(err && err.stack ? err.stack : err);
    try { writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2)); } catch {}
    process.exitCode = 1;
  })
  .finally(async () => {
    try { if (ws) ws.close(); } catch {}
    try { await send('Browser.close', {}, 5000).catch(() => {}); } catch {}
    try { chrome.kill('SIGTERM'); } catch {}
    await sleep(1200);
    try { if (!chromeExited) chrome.kill('SIGKILL'); } catch {}
    // also make sure no leftover headless chrome from this profile
    try {
      const { execSync } = await import('node:child_process');
      execSync(`pkill -f "user-data-dir=${PROFILE}" || true`, { stdio: 'ignore' });
    } catch {}
    process.exit(process.exitCode || 0);
  });
