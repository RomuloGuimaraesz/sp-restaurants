import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const OUT = '/tmp/precheck-e/toast';
const BASE = 'http://localhost:4174';
const PORT = 9226;
const PROFILE = `${OUT}/chrome-profile-chips`;

const results = {
  startedAt: new Date().toISOString(),
  cases: {},
};
const log = (name, data) => { console.log(name, JSON.stringify(data)); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn('google-chrome', [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
  '--window-size=1440,900', '--force-device-scale-factor=1', '--mute-audio',
  `--user-data-dir=${PROFILE}`, `--remote-debugging-port=${PORT}`, 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });
let chromeErr = '';
chrome.stderr.on('data', (d) => { chromeErr += d; });
chrome.on('exit', (c) => console.log('chrome exit', c));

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
function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error('CDP timeout ' + method)); } }, 30000);
  });
}
async function evaluate(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) {
    throw new Error('eval exception: ' + JSON.stringify(r.exceptionDetails).slice(0, 1200) + ' expr=' + expr.slice(0, 300));
  }
  return r.result.value;
}
async function waitFor(expr, timeout = 10000, label = '') {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await evaluate(`!!(${expr})`)) return true; } catch {}
    await sleep(80);
  }
  throw new Error('waitFor timeout ' + label + ' expr=' + expr);
}

const INJECT = `(() => {
  window.__probe = { t0: 0, events: [], navs: [], fetches: [], bodyMutations: [], spaceSeen: false };
  window.__oldBody = document.body;
  document.body.dataset.probeBodyMarker = 'pre-space-body-marker';
  window.__bodyMarkerValue = 'pre-space-body-marker';

  window.__desc = (el) => {
    if (!el) return null;
    if (el === document.body) return { tag: 'BODY', id: el.id || null, cls: el.className || null, text: null };
    return {
      tag: el.tagName || null,
      id: el.id || null,
      cls: typeof el.className === 'string' ? el.className : null,
      text: (el.textContent || '').trim().slice(0, 40),
      filterValue: el.dataset ? (el.dataset.filterValue || null) : null,
      filterScope: el.dataset ? (el.dataset.filterScope || null) : null,
    };
  };

  window.__snapState = () => {
    const panel = document.querySelector('[data-filter-panel]');
    const sheetLayer = document.querySelector('[data-filter-sheet-layer]');
    const sheet = document.querySelector('[data-filter-sheet]');
    const toggle = document.querySelector('[data-filter-toggle]');
    const panelCs = panel ? getComputedStyle(panel) : null;
    const panelRect = panel ? panel.getBoundingClientRect() : null;
    const sheetRect = sheet ? sheet.getBoundingClientRect() : null;
    const ae = document.activeElement;
    return {
      atMsFromSpace: window.__probe.t0 ? +(performance.now() - window.__probe.t0).toFixed(2) : null,
      url: location.href,
      body: {
        markerPresent: document.body.dataset.probeBodyMarker === window.__bodyMarkerValue,
        markerValue: document.body.dataset.probeBodyMarker || null,
        sameBodyElement: document.body === window.__oldBody,
        oldBodyConnected: window.__oldBody ? window.__oldBody.isConnected : null,
      },
      panel: {
        sameNode: panel ? panel === window.__oldPanel : null,
        oldPanelConnected: window.__oldPanel ? window.__oldPanel.isConnected : null,
        hiddenAttr: panel ? panel.hasAttribute('hidden') : null,
        display: panelCs ? panelCs.display : null,
        rect: panelRect ? { x: +panelRect.x.toFixed(1), y: +panelRect.y.toFixed(1), w: +panelRect.width.toFixed(1), h: +panelRect.height.toFixed(1) } : null,
        visible: !!(panel && !panel.hidden && panelRect && panelRect.height > 0),
      },
      sheet: {
        layerSameNode: sheetLayer ? sheetLayer === window.__oldSheetLayer : null,
        layerHidden: sheetLayer ? sheetLayer.hasAttribute('hidden') : null,
        sheetSameNode: sheet ? sheet === window.__oldSheet : null,
        open: !!(sheetLayer && !sheetLayer.hidden),
        rect: sheetRect ? { x: +sheetRect.x.toFixed(1), y: +sheetRect.y.toFixed(1), w: +sheetRect.width.toFixed(1), h: +sheetRect.height.toFixed(1) } : null,
      },
      focus: {
        activeElement: window.__desc(ae),
        isOldJapaneseChip: ae === window.__oldJapaneseChip,
        japaneseChipConnected: window.__oldJapaneseChip ? window.__oldJapaneseChip.isConnected : null,
        isInsidePanel: !!(panel && ae && panel.contains(ae)),
        isInsideSheet: !!(sheet && ae && sheet.contains(ae)),
      },
      toggle: {
        ariaExpanded: toggle ? toggle.getAttribute('aria-expanded') : null,
        sameNode: toggle ? toggle === window.__oldToggle : null,
      },
      japaneseChip: {
        oldChipAriaPressed: window.__oldJapaneseChip ? window.__oldJapaneseChip.getAttribute('aria-pressed') : null,
        currentPanelJapanesePressed: (() => {
          const c = document.querySelector('[data-filter-panel] .filter-chip[data-filter-value="japanese"]');
          return c ? c.getAttribute('aria-pressed') : null;
        })(),
        currentSheetJapanesePressed: (() => {
          const c = document.querySelector('[data-filter-sheet] .filter-chip[data-filter-value="japanese"]');
          return c ? c.getAttribute('aria-pressed') : null;
        })(),
      },
    };
  };

  if (window.navigation && typeof window.navigation.addEventListener === 'function') {
    window.navigation.addEventListener('navigate', (e) => {
      window.__probe.navs.push({
        at: window.__probe.t0 ? +(performance.now() - window.__probe.t0).toFixed(2) : null,
        destination: (() => { try { return e.destination.url; } catch { return null; } })(),
        navigationType: (() => { try { return e.navigationType; } catch { return null; } })(),
        canIntercept: (() => { try { return e.canIntercept; } catch { return null; } })(),
      });
    });
  }

  const origFetch = window.fetch;
  window.fetch = function(input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || String(input);
    window.__probe.fetches.push({ at: window.__probe.t0 ? +(performance.now() - window.__probe.t0).toFixed(2) : null, url });
    return origFetch.apply(this, arguments);
  };

  const bodyMo = new MutationObserver((records) => {
    for (const m of records) {
      if (!m.addedNodes.length && !m.removedNodes.length) continue;
      window.__probe.bodyMutations.push({
        at: window.__probe.t0 ? +(performance.now() - window.__probe.t0).toFixed(2) : null,
        added: m.addedNodes.length,
        removed: m.removedNodes.length,
        bodyMarkerStillPresent: document.body.dataset.probeBodyMarker === window.__bodyMarkerValue,
        oldPanelConnected: window.__oldPanel ? window.__oldPanel.isConnected : null,
      });
    }
  });
  bodyMo.observe(document.body, { childList: true });

  document.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.code !== 'Space') return;
    if (document.activeElement !== window.__oldJapaneseChip) return;
    window.__probe.spaceSeen = true;
    window.__probe.t0 = performance.now();
    window.__probe.spaceEvent = {
      key: e.key, code: e.code, repeat: e.repeat,
      target: window.__desc(e.target),
      activeElement: window.__desc(document.activeElement),
      defaultPrevented: e.defaultPrevented,
    };
    setTimeout(() => { window.__probe.mark500 = window.__snapState(); }, 500);
  }, true);

  document.addEventListener('click', (e) => {
    const chip = e.target && e.target.closest ? e.target.closest('.filter-chip') : null;
    if (!chip) return;
    window.__probe.events.push({
      at: window.__probe.t0 ? +(performance.now() - window.__probe.t0).toFixed(2) : null,
      type: 'click',
      chip: window.__desc(chip),
      trusted: e.isTrusted,
    });
  }, true);

  return true;
})()`;

const SET_REFS = `(() => {
  window.__oldPanel = document.querySelector('[data-filter-panel]');
  window.__oldSheetLayer = document.querySelector('[data-filter-sheet-layer]');
  window.__oldSheet = document.querySelector('[data-filter-sheet]');
  window.__oldToggle = document.querySelector('[data-filter-toggle]');
  window.__oldJapaneseChip = document.querySelector(SCOPE_SELECTOR);
  return {
    panel: !!window.__oldPanel,
    sheetLayer: !!window.__oldSheetLayer,
    toggle: !!window.__oldToggle,
    japaneseChip: !!window.__oldJapaneseChip,
    chipRect: window.__oldJapaneseChip ? (() => { const r = window.__oldJapaneseChip.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })() : null,
  };
})()`;

async function dispatchTab() {
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
  await sleep(40);
}

async function dispatchSpace() {
  await send('Input.dispatchKeyEvent', {
    type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, nativeVirtualKeyCode: 32,
    text: ' ', unmodifiedText: ' ',
  });
  await send('Input.dispatchKeyEvent', {
    type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, nativeVirtualKeyCode: 32,
  });
}

async function mouseClick(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

async function touchTap(x, y) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, radiusX: 2, radiusY: 2, force: 1, id: 1 }] });
  await sleep(30);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function centerOf(selector) {
  return evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const hit = document.elementFromPoint(x, y);
    return { x, y, rect: { x: r.x, y: r.y, w: r.width, h: r.height },
      hitIsSelfOrChild: !!(hit && (hit === el || el.contains(hit))),
      hit: hit ? { tag: hit.tagName, cls: typeof hit.className === 'string' ? hit.className : null } : null };
  })()`);
}

async function screenshot(name) {
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  writeFileSync(`${OUT}/${name}`, Buffer.from(shot.data, 'base64'));
  return name;
}

async function freshNavigate(width, height, mobile) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await send('Emulation.setTouchEmulationEnabled', { enabled: mobile, maxTouchPoints: mobile ? 1 : 0 });
  await send('Page.navigate', { url: BASE + '/' });
  await waitFor(`document.readyState === 'complete'`, 20000, 'load');
  await waitFor(`!!document.querySelector('[data-filter-toggle]')`, 10000, 'toggle');
  await sleep(600);
}

async function runDesktop() {
  const out = { viewport: '1440x900', steps: {} };
  await freshNavigate(1440, 900, false);
  await evaluate(INJECT);
  out.pre = await evaluate(`({
    viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
    url: location.href,
    panelHidden: document.querySelector('[data-filter-panel]').hidden,
    sheetHidden: document.querySelector('[data-filter-sheet-layer]').hidden,
    desktopMatches: matchMedia('(min-width: 1024px)').matches,
  })`);

  // Open the filters panel via a real mouse click on the toggle.
  const toggleInfo = await centerOf('[data-filter-toggle]');
  out.steps.toggleClick = toggleInfo;
  await mouseClick(toggleInfo.x, toggleInfo.y);
  await waitFor(`(() => { const p = document.querySelector('[data-filter-panel]'); return p && !p.hidden && p.getBoundingClientRect().height > 0; })()`, 5000, 'panel open');
  out.steps.panelOpen = await evaluate(`(() => {
    const p = document.querySelector('[data-filter-panel]');
    const r = p.getBoundingClientRect();
    return { hidden: p.hidden, rect: { x: r.x, y: r.y, w: r.width, h: r.height }, activeElement: document.activeElement ? document.activeElement.tagName : null };
  })()`);

  await evaluate(INJECT);
  out.steps.refs = await evaluate(SET_REFS.replace('SCOPE_SELECTOR', JSON.stringify('[data-filter-panel] .filter-chip[data-filter-value="japanese"]')));

  // Tab until the Japanese chip in the panel has focus.
  const tabs = [];
  let focused = false;
  for (let i = 1; i <= 40; i++) {
    await dispatchTab();
    const info = await evaluate(`(() => {
      const ae = document.activeElement;
      const jp = document.querySelector('[data-filter-panel] .filter-chip[data-filter-value="japanese"]');
      return { step: ${'i'}, activeElement: window.__desc(ae), isJapanese: ae === jp };
    })()`.replace('${i}', String(i)));
    tabs.push(info);
    if (info.isJapanese) { focused = true; break; }
  }
  out.steps.tabs = tabs;
  out.steps.tabsCount = tabs.length;
  if (!focused) throw new Error('Japanese chip never received focus via Tab');

  // Space press; t0 is captured in-page at keydown.
  await dispatchSpace();
  await waitFor(`window.__probe && window.__probe.t0 > 0`, 3000, 'space captured');
  const t0Epoch = await evaluate(`performance.timeOrigin + window.__probe.t0`);

  // Snapshot as close to 500 ms as possible (authoritative in-page mark is also collected).
  const waitMs = t0Epoch + 500 - Date.now();
  if (waitMs > 0) await sleep(waitMs);
  const at500 = await evaluate(`window.__snapState()`);
  const shotName = 'chip-desktop-1440x900-500ms.png';
  await screenshot(shotName);

  await waitFor(`window.__probe.mark500 !== undefined`, 3000, 'in-page 500ms mark');
  const mark500 = await evaluate(`window.__probe.mark500`);
  out.mark500 = mark500;
  out.snapshotNear500 = at500;
  out.screenshot = shotName;
  out.after = await evaluate(`({
    url: location.href,
    probe: window.__probe,
  })`);
  results.cases.desktop = out;
  log('desktop', out);
}

async function runMobile() {
  const out = { viewport: '390x844', steps: {} };
  await freshNavigate(390, 844, true);
  await evaluate(INJECT);
  out.pre = await evaluate(`({
    viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
    url: location.href,
    panelHidden: document.querySelector('[data-filter-panel]').hidden,
    sheetHidden: document.querySelector('[data-filter-sheet-layer]').hidden,
    desktopMatches: matchMedia('(min-width: 1024px)').matches,
  })`);

  // Open the filters sheet with a real tap on the toggle.
  const toggleInfo = await centerOf('[data-filter-toggle]');
  out.steps.toggleTap = toggleInfo;
  await touchTap(toggleInfo.x, toggleInfo.y);
  await waitFor(`(() => { const l = document.querySelector('[data-filter-sheet-layer]'); return l && !l.hidden; })()`, 5000, 'sheet open');
  await sleep(250);
  out.steps.sheetOpen = await evaluate(`(() => {
    const l = document.querySelector('[data-filter-sheet-layer]');
    const s = document.querySelector('[data-filter-sheet]');
    const r = s.getBoundingClientRect();
    return { layerHidden: l.hidden, rect: { x: r.x, y: r.y, w: r.width, h: r.height }, activeElement: window.__desc(document.activeElement) };
  })()`);

  await evaluate(INJECT);
  out.steps.refs = await evaluate(SET_REFS.replace('SCOPE_SELECTOR', JSON.stringify('[data-filter-sheet] .filter-chip[data-filter-value="japanese"]')));

  const chipInfo = await centerOf('[data-filter-sheet] .filter-chip[data-filter-value="japanese"]');
  out.steps.japaneseTap = chipInfo;
  if (!chipInfo || !chipInfo.hitIsSelfOrChild) throw new Error('Japanese chip in sheet not hittable: ' + JSON.stringify(chipInfo));

  // The sheet has a 200ms/300ms transition; tap after it settles.
  await sleep(300);
  const tapEpoch = Date.now();
  await touchTap(chipInfo.x, chipInfo.y);
  // t0 for mobile is the tap; there is no keydown. Set probe.t0 immediately after the tap.
  await evaluate(`window.__probe.t0 = performance.now(); window.__probe.tapSeen = true;`);
  const t0Epoch = await evaluate(`performance.timeOrigin + window.__probe.t0`);

  const waitMs = t0Epoch + 500 - Date.now();
  if (waitMs > 0) await sleep(waitMs);
  const at500 = await evaluate(`window.__snapState()`);
  const shotName = 'chip-mobile-390x844-500ms.png';
  await screenshot(shotName);

  out.snapshotNear500 = at500;
  out.screenshot = shotName;
  out.after = await evaluate(`({ url: location.href, probe: window.__probe })`);
  out.tapEpochMinusFirstDispatch = tapEpoch - t0Epoch;
  results.cases.mobile = out;
  log('mobile', out);
}

try {
  const ver = await waitJson(`http://127.0.0.1:${PORT}/json/version`);
  log('browser', ver.Browser);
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
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.bringToFront');

  await runDesktop();
  await runMobile();

  writeFileSync(`${OUT}/chip-results.json`, JSON.stringify(results, null, 2));
  console.log('DONE');
} catch (e) {
  console.error('ERROR', e);
  results.error = String(e && e.stack ? e.stack : e);
  try { writeFileSync(`${OUT}/chip-results.json`, JSON.stringify(results, null, 2)); } catch {}
} finally {
  try { if (ws) ws.close(); } catch {}
  try { chrome.kill('SIGTERM'); } catch {}
  await sleep(1200);
  try { if (chrome.exitCode === null) chrome.kill('SIGKILL'); } catch {}
  console.log('chrome closed');
}
