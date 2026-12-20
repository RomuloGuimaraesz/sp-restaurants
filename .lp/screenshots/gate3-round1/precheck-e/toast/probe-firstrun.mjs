import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const OUT = '/tmp/precheck-e/toast';
mkdirSync(OUT, { recursive: true });

const BASE = 'http://localhost:4174';
const URL_UNDER_TEST = BASE + '/?cuisine=japanese';
const PORT = 9224;
const CHROME_PROFILE = `${OUT}/chrome-profile`;

const results = { url: URL_UNDER_TEST, startedAt: new Date().toISOString(), marks: [], screenshot: null };
const log = (name, data) => { results[name] = data; console.log(name, JSON.stringify(data)); };

const chrome = spawn('google-chrome', [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
  '--window-size=1440,900', '--force-device-scale-factor=1', '--mute-audio',
  `--user-data-dir=${CHROME_PROFILE}`, `--remote-debugging-port=${PORT}`, 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });
let chromeErr = '';
chrome.stderr.on('data', (d) => { chromeErr += d; });
chrome.on('exit', (c) => console.log('chrome exit', c));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
    throw new Error('eval exception: ' + JSON.stringify(r.exceptionDetails).slice(0, 800) + ' expr=' + expr.slice(0, 200));
  }
  return r.result.value;
}

async function waitFor(expr, timeout = 10000, label = '') {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await evaluate(`!!(${expr})`)) return true; } catch {}
    await sleep(100);
  }
  throw new Error('waitFor timeout ' + label + ' expr=' + expr);
}

const METRICS_EXPR = `(() => {
  const t = document.querySelector('[data-filter-toast]');
  if (!t) return { missing: true };
  const cs = getComputedStyle(t);
  const r = t.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const fully = r.top >= 0 && r.left >= 0 && r.right <= vw && r.bottom <= vh;
  const intersects = r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh;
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
    fullyInViewport: fully,
    intersectsViewport: intersects,
    role: t.getAttribute('role'),
    className: t.className,
    text: t.textContent.replace(/\\s+/g, ' ').trim().slice(0, 200),
  };
})()`;

async function metrics() { return await evaluate(METRICS_EXPR); }

async function screenshot(file) {
  const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  writeFileSync(`${OUT}/${file}`, Buffer.from(r.data, 'base64'));
  console.log('saved', file);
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
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  await send('Page.navigate', { url: URL_UNDER_TEST });
  await waitFor(`document.readyState === 'complete'`, 20000, 'load');
  // Let modules boot, filters apply, fonts settle.
  await waitFor(`(() => {
    const bar = document.querySelector('[data-active-filters]');
    const link = document.querySelector('.clear-link');
    return bar && !bar.hidden && link && link.getBoundingClientRect().width > 0;
  })()`, 10000, 'active filter bar + clear link');
  await sleep(800);

  log('preClick', {
    viewport: await evaluate(`({ width: innerWidth, height: innerHeight, dpr: devicePixelRatio })`),
    url: await evaluate(`location.href`),
    activeBarHidden: await evaluate(`document.querySelector('[data-active-filters]').hidden`),
    clearLinkCount: await evaluate(`document.querySelectorAll('.clear-link').length`),
    firstClearLink: await evaluate(`(() => {
      const el = document.querySelector('.clear-link');
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        text: el.textContent.trim(),
        display: cs.display,
        visibility: cs.visibility,
        rect: { x: r.x, y: r.y, width: r.width, height: r.height },
        inViewport: r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
      };
    })()`),
    toast: await metrics(),
    toastEvents: await evaluate(`window.__toastEvents || null`),
  });

  // Instrument: record the exact click time and every hidden-attribute mutation.
  await evaluate(`(() => {
    window.__toastLog = [];
    window.__clickAt = 0;
    const toast = document.querySelector('[data-filter-toast]');
    document.addEventListener('click', (e) => {
      const link = e.target.closest ? e.target.closest('.clear-link') : null;
      if (!link) return;
      window.__clickAt = Date.now();
      window.__toastLog.push({ at: 0, event: 'click', target: link.className });
    }, true);
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        window.__toastLog.push({
          at: window.__clickAt ? Date.now() - window.__clickAt : null,
          event: 'mutation',
          attribute: m.attributeName,
          hidden: toast.hasAttribute('hidden'),
        });
      }
    });
    mo.observe(toast, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
    return true;
  })()`);

  // Real mouse click on the first .clear-link, verified by hit-testing.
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
  const t0 = Date.now();

  let clickWorked = await evaluate(`document.querySelector('[data-filter-toast]').hidden === false`);
  if (!clickWorked) {
    console.log('real click did not unhide toast; falling back to element.click()');
    await evaluate(`document.querySelector('.clear-link').click()`);
    clickWorked = await evaluate(`document.querySelector('[data-filter-toast]').hidden === false`);
  }
  log('click', { method: clickWorked ? 'real mouse event' : 'none', toastUnhidden: clickWorked });

  for (const delay of [100, 500, 1000, 3000, 7000]) {
    const wait = t0 + delay - Date.now();
    if (wait > 0) await sleep(wait);
    const actual = Date.now() - t0;
    const data = await metrics();
    results.marks.push({ requestedMs: delay, actualMs: actual, ...data });
    console.log('mark', delay, 'actual', actual, JSON.stringify(data));

    if (delay === 500) {
      await screenshot('toast-500ms.png');
      results.screenshot = { file: 'toast-500ms.png', capturedAtMs: Date.now() - t0 };
    }
  }

  log('after', {
    url: await evaluate(`location.href`),
    activeBarHidden: await evaluate(`document.querySelector('[data-active-filters]').hidden`),
    toastEvents: await evaluate(`window.__toastLog`),
  });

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
