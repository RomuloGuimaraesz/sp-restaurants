import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const OUT = '/tmp/precheck-e/toast';
const BASE = 'http://localhost:4174';
const URL_UNDER_TEST = BASE + '/?cuisine=japanese';
const PORT = 9225;
const PROFILE = `${OUT}/chrome-profile-2`;

const results = {
  url: URL_UNDER_TEST,
  viewportRequested: { width: 1440, height: 900 },
  startedAt: new Date().toISOString(),
  marks: [],
};
const log = (name, data) => { results[name] = data; console.log(name, JSON.stringify(data)); };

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

const INSTALL = `(() => {
  const originalToast = document.querySelector('[data-filter-toast]');
  originalToast.__probeOriginal = true;
  window.__originalToast = originalToast;
  window.__clickPerf = 0;
  window.__marks = [];
  window.__diag = {
    click: null,
    fetches: [],
    navigations: [],
    originalToastAttrMutations: [],
    bodyChanges: [],
  };

  if (window.navigation && typeof window.navigation.addEventListener === 'function') {
    window.navigation.addEventListener('navigate', (e) => {
      const entry = {
        at: window.__clickPerf ? +(performance.now() - window.__clickPerf).toFixed(2) : null,
        destination: (() => { try { return e.destination ? e.destination.url : null; } catch { return null; } })(),
        navigationType: (() => { try { return e.navigationType; } catch { return null; } })(),
        canIntercept: (() => { try { return e.canIntercept; } catch { return null; } })(),
        hashChange: (() => { try { return e.hashChange; } catch { return null; } })(),
        downloadRequest: (() => { try { return e.downloadRequest; } catch { return null; } })(),
        formData: (() => { try { return !!e.formData; } catch { return null; } })(),
        userInitiated: (() => { try { return e.userInitiated; } catch { return null; } })(),
      };
      window.__diag.navigations.push(entry);
      console.log('PROBE_NAVIGATE ' + JSON.stringify(entry));
    });
  }

  const origFetch = window.fetch;
  window.fetch = function(input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || String(input);
    const at = window.__clickPerf ? +(performance.now() - window.__clickPerf).toFixed(2) : null;
    window.__diag.fetches.push({ at, url, method: (init && init.method) || 'GET' });
    return origFetch.apply(this, arguments);
  };

  const attrMo = new MutationObserver((mutations) => {
    for (const m of mutations) {
      window.__diag.originalToastAttrMutations.push({
        at: window.__clickPerf ? +(performance.now() - window.__clickPerf).toFixed(2) : null,
        attribute: m.attributeName,
        hidden: originalToast.hasAttribute('hidden'),
      });
    }
  });
  attrMo.observe(originalToast, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });

  const bodyMo = new MutationObserver((mutations) => {
    for (const m of mutations) {
      const current = document.querySelector('[data-filter-toast]');
      window.__diag.bodyChanges.push({
        at: window.__clickPerf ? +(performance.now() - window.__clickPerf).toFixed(2) : null,
        addedCount: m.addedNodes.length,
        removedCount: m.removedNodes.length,
        originalConnected: originalToast.isConnected,
        currentIsOriginal: current === originalToast,
        currentHidden: current ? current.hasAttribute('hidden') : null,
      });
    }
  });
  bodyMo.observe(document.body, { childList: true });

  window.__snapshotToast = () => {
    const t = document.querySelector('[data-filter-toast]');
    if (!t) return { missing: true };
    const cs = getComputedStyle(t);
    const r = t.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return {
      hiddenAttr: t.hasAttribute('hidden'),
      hiddenProperty: t.hidden,
      display: cs.display,
      visibility: cs.visibility,
      opacity: cs.opacity,
      position: cs.position,
      zIndex: cs.zIndex,
      rect: {
        x: +r.x.toFixed(2), y: +r.y.toFixed(2),
        width: +r.width.toFixed(2), height: +r.height.toFixed(2),
        top: +r.top.toFixed(2), right: +r.right.toFixed(2),
        bottom: +r.bottom.toFixed(2), left: +r.left.toFixed(2),
      },
      viewport: { width: vw, height: vh },
      hasRenderedBox: r.width > 0 && r.height > 0,
      fullyInsideViewport: r.width > 0 && r.height > 0 && r.top >= 0 && r.left >= 0 && r.right <= vw && r.bottom <= vh,
      intersectsViewport: r.width > 0 && r.height > 0 && r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh,
      sameNodeAsPreClickToast: t === originalToast,
      preClickToastConnected: originalToast.isConnected,
      activeBarHidden: document.querySelector('[data-active-filters]')
        ? document.querySelector('[data-active-filters]').hidden : null,
      url: location.href,
    };
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest ? e.target.closest('.clear-link') : null;
    if (!link) return;
    const now = performance.now();
    window.__clickPerf = now;
    window.__diag.click = { atPerf: now, className: link.className, text: link.textContent.trim() };
    const offsets = [100, 500, 1000, 3000, 7000];
    for (const ms of offsets) {
      setTimeout(() => {
        const actual = performance.now() - window.__clickPerf;
        window.__marks.push({ requestedMs: ms, actualMs: +actual.toFixed(2), ...window.__snapshotToast() });
      }, ms);
    }
  }, true);
  return true;
})()`;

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
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  await send('Page.navigate', { url: URL_UNDER_TEST });
  await waitFor(`document.readyState === 'complete'`, 20000, 'load');
  await waitFor(`(() => {
    const bar = document.querySelector('[data-active-filters]');
    const link = document.querySelector('.clear-link');
    return bar && !bar.hidden && link && link.getBoundingClientRect().width > 0;
  })()`, 10000, 'active filter bar + clear link');
  await sleep(800);

  log('preClick', await evaluate(`({
    viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
    url: location.href,
    clearLinkCount: document.querySelectorAll('.clear-link').length,
    activeBarHidden: document.querySelector('[data-active-filters]').hidden,
    firstClearLink: (() => {
      const el = document.querySelector('.clear-link');
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        text: el.textContent.trim(),
        display: cs.display,
        visibility: cs.visibility,
        rect: { x: r.x, y: r.y, width: r.width, height: r.height },
      };
    })(),
    toast: window.__snapshotToast ? window.__snapshotToast() : (() => {
      const t = document.querySelector('[data-filter-toast]');
      const cs = getComputedStyle(t);
      const r = t.getBoundingClientRect();
      return { hiddenAttr: t.hasAttribute('hidden'), display: cs.display, visibility: cs.visibility, opacity: cs.opacity, rect: { x: r.x, y: r.y, width: r.width, height: r.height } };
    })(),
    navigationApiAvailable: !!(window.navigation && typeof window.navigation.addEventListener === 'function'),
  })`));

  await evaluate(INSTALL);

  const clickInfo = await evaluate(`(() => {
    const el = document.querySelector('.clear-link');
    el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const hit = document.elementFromPoint(x, y);
    return {
      x, y,
      hitIsLink: !!(hit && (hit === el || el.contains(hit))),
      hitTag: hit ? hit.tagName : null,
      hitClass: hit ? hit.className : null,
    };
  })()`);
  log('clickInfo', clickInfo);

  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: clickInfo.x, y: clickInfo.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: clickInfo.x, y: clickInfo.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: clickInfo.x, y: clickInfo.y, button: 'left', clickCount: 1 });

  await waitFor(`window.__clickPerf > 0`, 3000, 'click captured');
  const clickMeta = await evaluate(`({ clickPerf: window.__clickPerf, clickEpoch: performance.timeOrigin + window.__clickPerf })`);

  // Capture screenshot at 500 ms after the click (based on the in-page click timestamp).
  const shotStartDelay = clickMeta.clickEpoch + 500 - Date.now();
  if (shotStartDelay > 0) await sleep(shotStartDelay);
  const shotStartRel = +(Date.now() - clickMeta.clickEpoch).toFixed(2);
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  const shotDoneRel = +(Date.now() - clickMeta.clickEpoch).toFixed(2);
  writeFileSync(`${OUT}/toast-500ms.png`, Buffer.from(shot.data, 'base64'));
  log('screenshot', { file: 'toast-500ms.png', requestedMs: 500, captureStartedAtMs: shotStartRel, captureFinishedAtMs: shotDoneRel });

  // Wait for all in-page marks (last is at 7000 ms).
  await waitFor(`window.__marks.length >= 5`, 12000, 'all marks');
  results.marks = await evaluate(`window.__marks`);
  for (const m of results.marks) console.log('mark', JSON.stringify(m));

  log('after', await evaluate(`({
    url: location.href,
    activeBarHidden: document.querySelector('[data-active-filters]')
      ? document.querySelector('[data-active-filters]').hidden : null,
    diag: window.__diag,
  })`));

  writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
  console.log('DONE');
} catch (e) {
  console.error('ERROR', e);
  results.error = String(e && e.stack ? e.stack : e);
  try { writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2)); } catch {}
} finally {
  try { if (ws) ws.close(); } catch {}
  try { chrome.kill('SIGTERM'); } catch {}
  await sleep(1000);
  try { if (chrome.exitCode === null) chrome.kill('SIGKILL'); } catch {}
  console.log('chrome closed');
}
