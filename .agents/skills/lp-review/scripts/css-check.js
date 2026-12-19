// css-check.js
// Paste into the page with your browser tool's "run JavaScript" action.
// Returns a compact JSON string with every CSS declaration the browser would
// drop as invalid, from the page's own stylesheets (same origin) and <style>
// blocks. Read-only: it changes nothing on the page.
//
// Why: a value can be in the checklist, approved by the human and written in
// the source, and still be thrown away by the browser. Run C pinned
// `filter: drop-shadow(0 0 8px 4px …)`; drop-shadow() takes no spread, so the
// browser dropped all seven rules, and only a rendered check could see it.
//
// Each declaration is tested with CSS.supports(property, value). Skipped:
// custom properties (--x), descriptors inside @font-face, @page, @property and
// @counter-style, and values that use var() (they are only checked when used).
// Vendor-prefixed properties the browser doesn't know are listed apart.
//
// In Node (for tests), the file exports its parser instead of measuring.

(() => {
  const DESCRIPTOR_BLOCKS = /^@(font-face|page|property|counter-style|font-feature-values|font-palette-values|viewport)\b/i;
  const RULE_BLOCKS = /^@(media|supports|layer|container|document|scope|starting-style)\b/i;

  // Returns [{ selector, prop, value }] for every declaration in a stylesheet's text.
  const declarations = (css) => {
    const text = String(css).replace(/\/\*[\s\S]*?\*\//g, '');
    const out = [];
    const stack = []; // { prelude, skip }
    let buf = '';
    let paren = 0;
    let quote = null;
    const flush = () => {
      const d = buf.trim();
      buf = '';
      const top = stack[stack.length - 1];
      if (!d || !top || top.skip || RULE_BLOCKS.test(top.prelude) || /^@keyframes\b/i.test(top.prelude)) return;
      const colon = d.indexOf(':');
      if (colon < 1) return;
      const prop = d.slice(0, colon).trim().toLowerCase();
      const value = d.slice(colon + 1).replace(/!\s*important\s*$/i, '').trim();
      if (prop.startsWith('--') || !value) return;
      out.push({ selector: top.prelude.replace(/\s+/g, ' ').slice(0, 80), prop, value });
    };
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quote) {
        buf += c;
        if (c === '\\') { buf += text[++i] ?? ''; continue; }
        if (c === quote) quote = null;
        continue;
      }
      if (c === '"' || c === "'") { quote = c; buf += c; continue; }
      if (c === '(') paren++;
      if (c === ')') paren = Math.max(0, paren - 1);
      if (paren === 0 && c === '{') {
        // A nested rule inside a declaration block: what's buffered after the last ';' is its selector.
        const prelude = buf.trim();
        buf = '';
        const parent = stack[stack.length - 1];
        stack.push({ prelude, skip: (parent && parent.skip) || DESCRIPTOR_BLOCKS.test(prelude) });
        continue;
      }
      if (paren === 0 && c === '}') { flush(); stack.pop(); continue; }
      if (paren === 0 && c === ';') {
        if (stack.length) flush(); else buf = ''; // top-level statements (@import, @charset)
        continue;
      }
      buf += c;
    }
    return out;
  };

  // Splits declarations into the ones the browser would drop and the unknown prefixed ones.
  const check = (css, supports) => {
    const dropped = [];
    const prefixed = [];
    let checked = 0;
    for (const d of declarations(css)) {
      if (/var\(/i.test(d.value)) continue;
      checked++;
      if (supports(d.prop, d.value)) continue;
      (d.prop.startsWith('-') ? prefixed : dropped).push(d);
    }
    return { checked, dropped, prefixed };
  };

  const api = { declarations, check };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    return;
  }

  // In the page.
  const sources = [];
  for (const el of document.querySelectorAll('link[rel~="stylesheet"][href], style')) {
    if (el.tagName === 'STYLE') { sources.push({ name: 'inline <style>', css: el.textContent }); continue; }
    const url = new URL(el.getAttribute('href'), location.href);
    if (url.origin !== location.origin) { sources.push({ name: url.href, skipped: 'other origin' }); continue; }
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url.href, false); // synchronous on purpose: many browser tools don't wait for promises
    xhr.send();
    sources.push(xhr.status === 200 ? { name: url.pathname, css: xhr.responseText } : { name: url.pathname, skipped: `HTTP ${xhr.status}` });
  }
  const supports = (p, v) => CSS.supports(p, v);
  const report = sources.map((s) => {
    if (s.skipped) return { sheet: s.name, skipped: s.skipped };
    const r = check(s.css, supports);
    return { sheet: s.name, checked: r.checked, dropped: r.dropped.slice(0, 20), droppedCount: r.dropped.length, unknownPrefixed: r.prefixed.length };
  });
  return JSON.stringify({ browser: navigator.userAgent.match(/(Chrome|Firefox|Safari)\/[\d.]+/)?.[0] ?? navigator.userAgent, sheets: report });
})();
