// measure-styles.js
// Paste into the page with your browser tool's "run JavaScript" action.
// Returns a compact JSON string with the computed styles lp-review compares
// against the checklist criteria, and the WCAG contrast of every visible text.
// Read-only: it changes nothing on the page.
//
// Output is kept short on purpose, because many browser tools truncate long results.
// Colors are hex; "@0.08" means alpha 0.08. "x12" means "seen on 12 elements".
//
// Contrast: text color against the first solid background behind it, with
// semi-transparent layers blended in. Text over a background image or gradient
// can't be computed here: it is listed under contrast.overImage and must be
// judged from a screenshot. Not handled: the CSS opacity property, text-shadow,
// pseudo-elements and blend modes.
//
// In Node (for tests), the file exports its color functions instead of measuring.

(() => {
  const parseColor = (c) => {
    const m = String(c).match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    const [r, g, b, a] = m.map(Number);
    return { r, g, b, a: a === undefined ? 1 : a };
  };
  const hexColor = (c) => {
    const h = '#' + [c.r, c.g, c.b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
    return c.a < 1 ? `${h}@${+c.a.toFixed(2)}` : h;
  };
  // Paints a (possibly translucent) color over an opaque one.
  const composite = (top, bottom) => ({
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a),
    a: 1,
  });
  const luminance = (c) => {
    const ch = (v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
  };
  const contrast = (fg, bg) => {
    const a = luminance(fg), b = luminance(bg);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  // WCAG AA: 3:1 for large text (24px, or 18.66px bold), 4.5:1 otherwise.
  const requiredRatio = (sizePx, weight) => (sizePx >= 24 || (sizePx >= 18.66 && Number(weight) >= 700) ? 3 : 4.5);

  const api = { parseColor, hexColor, composite, luminance, contrast, requiredRatio };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    return null;
  }

  const LIMIT = 6000;
  const hex = (c) => {
    const p = parseColor(c);
    return p ? hexColor(p) : c;
  };
  const top = (arr, n = 4) =>
    Object.entries(arr.reduce((o, k) => ((o[k] = (o[k] || 0) + 1), o), {}))
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([k, c]) => `${k}x${c}`);
  const visible = (e) => e.offsetHeight > 0 && e.offsetWidth > 0;
  const type = (e) => {
    if (!e) return null;
    const s = getComputedStyle(e);
    const size = parseFloat(s.fontSize);
    const ls = s.letterSpacing === 'normal' ? 0 : parseFloat(s.letterSpacing);
    return {
      text: e.innerText.trim().slice(0, 40),
      font: s.fontFamily.split(',')[0].replace(/"/g, ''),
      size: s.fontSize,
      lineHeight: s.lineHeight,
      weight: s.fontWeight,
      trackingEm: +(ls / size).toFixed(3),
      color: hex(s.color),
    };
  };

  // The background actually behind an element: translucent layers blended over
  // the first opaque one. Returns null when an image or gradient is in the way.
  const backgroundOf = (e) => {
    const layers = [];
    for (let n = e; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage && s.backgroundImage !== 'none') return null;
      const c = parseColor(s.backgroundColor);
      if (c && c.a > 0) {
        layers.push(c);
        if (c.a >= 1) break;
      }
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    if (layers.length && layers[layers.length - 1].a >= 1) base = layers.pop();
    return layers.reverse().reduce((acc, layer) => composite(layer, acc), base);
  };

  const everything = [...document.querySelectorAll('body *')];
  const all = everything.slice(0, LIMIT);
  const h1s = [...document.querySelectorAll('h1')].filter(visible);
  const h2 = [...document.querySelectorAll('h2')].find(visible);
  const body = [...document.querySelectorAll('p')].filter(visible).find((e) => e.innerText.length > 60);

  const borderColors = all
    .map((e) => {
      const s = getComputedStyle(e);
      const side = ['Top', 'Bottom', 'Left', 'Right'].find((k) => {
        const w = parseFloat(s[`border${k}Width`]);
        return w > 0 && w <= 1.5 && s[`border${k}Style`] !== 'none';
      });
      return side ? hex(s[`border${side}Color`]) : null;
    })
    .filter(Boolean);

  const ctas = [...document.querySelectorAll('a, button')]
    .filter((e) => {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      return (
        r.top >= 0 && r.top < innerHeight && r.height >= 28 && r.height <= 64 &&
        (s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth) > 0) &&
        e.innerText.trim().length > 1
      );
    })
    .slice(0, 4)
    .map((e) => {
      const s = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      return {
        text: e.innerText.trim().slice(0, 24),
        height: Math.round(r.height),
        width: Math.round(r.width),
        radius: s.borderRadius,
        bg: hex(s.backgroundColor),
        color: hex(s.color),
        size: s.fontSize,
        weight: s.fontWeight,
      };
    });

  // Contrast of every visible element that holds text directly.
  const pairs = new Map();
  const overImage = [];
  let checked = 0;
  for (const e of all) {
    const ownText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!ownText || !visible(e)) continue;
    const s = getComputedStyle(e);
    if (s.visibility === 'hidden') continue;
    const fg = parseColor(s.color);
    const bg = backgroundOf(e);
    const text = e.innerText.trim().slice(0, 30);
    if (!bg) {
      if (overImage.length < 6) overImage.push(text);
      continue;
    }
    checked++;
    const shown = fg.a < 1 ? composite(fg, bg) : fg;
    const ratio = contrast(shown, bg);
    const need = requiredRatio(parseFloat(s.fontSize), s.fontWeight);
    const key = `${hexColor(fg)} on ${hexColor(bg)} · need ${need}`;
    const p = pairs.get(key) ?? { pair: key, ratio: +ratio.toFixed(2), pass: ratio >= need, count: 0, sample: text };
    p.count++;
    pairs.set(key, p);
  }
  const list = [...pairs.values()];

  return JSON.stringify({
    viewport: `${innerWidth}x${innerHeight}`,
    lang: document.documentElement.lang || null,
    prefersDark: matchMedia('(prefers-color-scheme: dark)').matches,
    elements: everything.length,
    capped: everything.length > LIMIT,
    h1Count: h1s.length,
    h1: type(h1s[0]),
    h2: type(h2),
    body: type(body),
    background: hex(getComputedStyle(document.body).backgroundColor),
    textColors: top([...document.querySelectorAll('p, span, a, li, h1, h2, h3')].filter(visible).map((e) => hex(getComputedStyle(e).color))),
    borders: top(borderColors),
    radii: top(all.map((e) => getComputedStyle(e).borderTopLeftRadius).filter((r) => r !== '0px'), 5),
    ctasInViewport: ctas,
    horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
    contrast: {
      textsChecked: checked,
      failing: list.filter((p) => !p.pass).sort((a, b) => a.ratio - b.ratio).slice(0, 8),
      lowestPassing: list.filter((p) => p.pass).sort((a, b) => a.ratio - b.ratio).slice(0, 4),
      overImage,
    },
  });
})();
