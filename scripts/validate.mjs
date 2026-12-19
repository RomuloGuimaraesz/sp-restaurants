#!/usr/bin/env node
// Local sanity checks for the SP Restaurants static build. No third-party packages.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSite, SITE_BASE } from "./build.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content");
const SITE = path.join(ROOT, "site");
const failures = [];
let checks = 0;

function check(name, fn) {
  checks += 1;
  try {
    fn();
    console.log(`ok   ${name}`);
  } catch (error) {
    failures.push(`${name}: ${error.message}`);
    console.log(`FAIL ${name}: ${error.message}`);
  }
}

async function checkAsync(name, fn) {
  checks += 1;
  try {
    await fn();
    console.log(`ok   ${name}`);
  } catch (error) {
    failures.push(`${name}: ${error.message}`);
    console.log(`FAIL ${name}: ${error.message}`);
  }
}

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

function readText(file) {
  return readFileSync(file, "utf8");
}

function runOptional(command, args) {
  try {
    return execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

function luminance(hex) {
  const channels = hex
    .replace("#", "")
    .slice(0, 6)
    .match(/.{2}/g)
    .map((value) => parseInt(value, 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const EXPECTED_RESTAURANTS = [
  ["evvai", "Evvai", 3, 1, "Modern", "Moderna", 4, "https://www.evvai.com.br/", "Tadeu Brunelli", "https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/evvai"],
  ["tuju", "Tuju", 3, 2, "Creative", "Criativa", 4, "https://www.tuju.com.br/", "Rubens Kato", "https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/tuju"],
  ["dom", "D.O.M.", 2, 1, "Creative", "Criativa", 4, "https://domrestaurante.com.br/", "Sergio Coimbra", "https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/d-o-m"],
  ["fame-osteria", "Fame Osteria", 1, 1, "Italian", "Italiana", 4, "https://www.instagram.com/fame_osteria/", "Tadeu Brunelli", "https://guide.michelin.com/br/pt_BR/sao-paulo-region/sao-paulo/restaurant/fame-osteria"],
  ["jun-sakamoto", "Jun Sakamoto", 1, 2, "Japanese", "Japonesa", 4, "https://www.junsakamoto.com.br/", "Rodrigo Sacramento", "https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/jun-sakamoto"],
  ["kan-suke", "Kan Suke", 1, 3, "Japanese", "Japonesa", 3, null, "Guia MICHELIN", "https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/kan-suke"],
  ["kuro", "Kuro", 1, 4, "Japanese", "Japonesa", 3, "https://kuroeshiro.com.br/", "Nani Rodrigues", "https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/kuro"],
  ["mani", "Maní", 1, 5, "Creative", "Criativa", 3, "https://www.restaurantemani.com.br/", "Juliana Primon", "https://guide.michelin.com/en/sao-paulo-region/sao-paulo/restaurant/mani"],
  ["murakami", "Murakami", 1, 6, "Japanese", "Japonesa", 4, "https://www.murakamimu.com/", "Estúdio Mió", "https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/murakami"],
  ["picchi", "Picchi", 1, 7, "Italian", "Italiana", 4, "https://restaurantepicchi.com.br/", "Erica Mayumi", "https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/picchi"],
];

const data = readJson(path.join(CONTENT, "restaurants.json"));

check("dataset: metadata, 10 rows, exact order, exact sourceUrls, licensed false", () => {
  assert.equal(data.edition, "Guia MICHELIN São Paulo 2026");
  assert.equal(data.editionDate, "2026-04-13");
  assert.equal(data.verifiedAt, "2026-12-18");
  assert.equal(data.restaurants.length, 10);
  data.restaurants.forEach((restaurant, index) => {
    const expected = EXPECTED_RESTAURANTS[index];
    assert.deepEqual(
      [
        restaurant.id,
        restaurant.name,
        restaurant.stars,
        restaurant.order,
        restaurant.cuisine.en,
        restaurant.cuisine["pt-BR"],
        restaurant.priceLevel,
        restaurant.website,
        restaurant.image.credit,
        restaurant.sourceUrl,
      ],
      expected,
    );
    assert.equal(restaurant.image.licensed, false);
    assert.ok(restaurant.image.src.endsWith(`${restaurant.id}.jpg`));
    assert.ok(restaurant.image.alt.en.length > 10);
    assert.ok(restaurant.image.alt["pt-BR"].length > 10);
    assert.ok(restaurant.address.includes("São Paulo"));
    assert.ok(restaurant.address.endsWith("Brasil"));
  });
  assert.equal(new Set(data.restaurants.map((r) => r.id)).size, 10);
});

check("dataset: addresses match the PRD verbatim", () => {
  const expected = {
    evvai: "Rua Joaquim Antunes 108, São Paulo, 05415-000, Brasil",
    tuju: "Rua Frei Galvão, 135, São Paulo, 01454-060, Brasil",
    dom: "Rua Barão de Capanema 549, São Paulo, 01411-011, Brasil",
    "fame-osteria": "Rua Oscar Freire 216, São Paulo, 01426-001, Brasil",
    "jun-sakamoto": "Rua Lisboa 55, São Paulo, 05413-000, Brasil",
    "kan-suke": "Rua Manoel da Nóbrega 76 - Loja 12, São Paulo, 01401-000, Brasil",
    kuro: "Rua Padre João Manuel 712, São Paulo, 01411-000, Brasil",
    mani: "Rua Joaquim Antunes 210, São Paulo, 05415-000, Brasil",
    murakami: "Alameda Lorena 1186, São Paulo, 01424-004, Brasil",
    picchi: "Rua Oscar Freire 533, São Paulo, 01426-001, Brasil",
  };
  for (const r of data.restaurants) assert.equal(r.address, expected[r.id]);
});

check("changelog: approved single entry", () => {
  const changelog = readJson(path.join(CONTENT, "changelog.json"));
  assert.equal(changelog.entries.length, 1);
  assert.equal(changelog.entries[0].date, "2026-12-18");
  assert.equal(changelog.entries[0].en, "v1.1 launch: curated Top 10 São Paulo Michelin-starred restaurants.");
  assert.equal(changelog.entries[0]["pt-BR"], "lançamento v1.1: curadoria dos 10 restaurantes estrelados de SP.");
});

const COPY_DECK_KEYS = [
  "brand", "hero.h1", "tiers.three", "tiers.two", "tiers.one", "card.website", "card.website.sr",
  "card.price.sr", "card.credit", "card.stars.sr", "card.stars.sr.one", "carousel.prev", "carousel.next", "carousel.position.sr",
  "video.pause", "video.play", "video.label", "a11y.skip", "footer.language", "footer.theme",
  "footer.disclaimer", "footer.changelog", "meta.title", "meta.description",
];

check("translations: copy deck keys, approved pt-BR copy, no dots in selector lists", () => {
  const en = readJson(path.join(CONTENT, "en.json"));
  const pt = readJson(path.join(CONTENT, "pt-BR.json"));
  assert.deepEqual(Object.keys(en).sort(), [...COPY_DECK_KEYS].sort());
  assert.deepEqual(Object.keys(pt).sort(), [...COPY_DECK_KEYS].sort());
  assert.equal(en["hero.h1"], "Top 10 Michelin-starred restaurants in the {highlight}Land of Drizzle{/highlight}");
  assert.equal(pt["hero.h1"], "Os 10 restaurantes estrelados do Guia Michelin na {highlight}Terra da Garoa{/highlight}");
  assert.equal(en["tiers.three"], "3 Stars");
  assert.equal(pt["tiers.three"], "3 estrelas");
  assert.equal(pt["tiers.two"], "2 estrelas");
  assert.equal(pt["tiers.one"], "1 estrela");
  assert.equal(pt["footer.disclaimer"], "Este é um projeto independente, sem afiliação com a Michelin. MICHELIN é uma marca de seus titulares.");
  assert.equal(en["footer.disclaimer"], "This is an independent project, with no affiliation to Michelin. MICHELIN is a trademark of its owners.");
  assert.equal(pt["footer.changelog"], "Change log: {entry}");
  assert.equal(en["footer.changelog"], "Change log: {entry}");
  assert.deepEqual(en["footer.language"], ["English", "Português"]);
  assert.deepEqual(pt["footer.language"], ["English", "Português"]);
  assert.deepEqual(en["footer.theme"], ["System", "Dark", "Light"]);
  assert.deepEqual(pt["footer.theme"], ["Sistema", "Escuro", "Claro"]);
  assert.equal(en["video.label"], "Drizzle effect background video");
  assert.equal(pt["video.label"], "Vídeo de efeito de garoa");
  assert.equal(en["video.pause"], "Pause background video");
  assert.equal(pt["video.pause"], "Pausar vídeo de fundo");
  assert.equal(pt["carousel.next"], "Próximo");
  assert.equal(pt["card.price.sr"], "Preço: {n} de 4");
  assert.equal(pt["card.stars.sr"], "{n} estrelas MICHELIN");
  assert.equal(pt["meta.title"], "Os 10 restaurantes estrelados de São Paulo · Terra da Garoa");
  assert.equal(pt["meta.description"], "Uma seleção pessoal de 10 restaurantes de São Paulo com estrelas no Guia MICHELIN 2026.");
  for (const locale of [en, pt]) {
    assert.ok(Array.isArray(locale["footer.language"]));
    assert.ok(locale["footer.language"].every((item) => !item.includes("·")));
    assert.ok(locale["footer.theme"].every((item) => !item.includes("·")));
  }
});

check("token contrast ratios meet the PRD table", () => {
  const pairs = [
    ["#EDEDED", "#000000", 17.9],
    ["#A1A1A1", "#000000", 8.1],
    ["#EDEDED", "#B02525", 5.7],
    ["#B02525", "#000000", 3.1],
    ["#6677CC", "#000000", 5.1],
    ["#6677CC", "#FAFAFA", 4.0],
    ["#171717", "#FAFAFA", 17.2],
    ["#4D4D4D", "#FAFAFA", 8.1],
  ];
  for (const [fg, bg, minimum] of pairs) {
    const value = Math.round(contrast(fg, bg) * 10) / 10;
    assert.ok(value >= minimum, `${fg} on ${bg} = ${value.toFixed(1)} < ${minimum}`);
  }
});

check("images: originals and responsive AVIF/WebP exist; no derivative upscales its source", () => {
  const imagesDir = path.join(SITE, "assets/images");
  for (const r of data.restaurants) {
    const original = path.join(imagesDir, `${r.id}.jpg`);
    assert.ok(existsSync(original), `missing ${original}`);
    const size = runOptional("identify", ["-format", "%w %h", original]);
    const sourceWidth = size ? Number(size.split(/\s+/)[0]) : 0;
    const responsiveDir = path.join(imagesDir, "responsive");
    const files = readdirSync(responsiveDir).filter((file) => file.startsWith(`${r.id}-`));
    const widths = [...new Set(files.map((file) => Number(file.match(/-(\d+)\.(?:avif|webp)$/)?.[1])).filter(Boolean))];
    assert.ok(widths.length >= 1, `no responsive files for ${r.id}`);
    for (const width of widths) {
      assert.ok(existsSync(path.join(responsiveDir, `${r.id}-${width}.avif`)));
      assert.ok(existsSync(path.join(responsiveDir, `${r.id}-${width}.webp`)));
      if (sourceWidth) assert.ok(width <= sourceWidth, `${r.id}-${width} upscales source ${sourceWidth}`);
    }
    if (sourceWidth) assert.ok(Math.max(...widths) === sourceWidth, `${r.id} max derivative should equal source width`);
  }
  const og = runOptional("identify", ["-format", "%w %h", path.join(imagesDir, "og.jpg")]);
  if (og) assert.equal(og, "1200 630");
});

check("video: silent H.264 MP4 <= 1.5 MB with 1312x328 poster", () => {
  const video = path.join(SITE, "assets/video/drizzle.mp4");
  assert.ok(existsSync(video));
  const bytes = readFileSync(video).length;
  assert.ok(bytes <= 1.5 * 1024 * 1024, `video is ${bytes} bytes`);
  assert.ok(existsSync(path.join(SITE, "assets/video/drizzle-poster.jpg")));
  assert.ok(existsSync(path.join(SITE, "assets/video/drizzle-captions.vtt")));
  const info = runOptional("ffprobe", [
    "-v", "error", "-show_entries", "stream=codec_type,codec_name:format=size", "-of", "json", video,
  ]);
  if (info) {
    const parsed = JSON.parse(info);
    const audio = parsed.streams.filter((s) => s.codec_type === "audio");
    assert.equal(audio.length, 0, "video must have no audio stream");
    assert.ok(parsed.streams.some((s) => s.codec_name === "h264"));
    assert.ok(Number(parsed.format.size) <= 1.5 * 1024 * 1024);
  }
});

check("CSS: raw colours only in token blocks, only allowed blurs/shadows, no restaurant literals", () => {
  const css = readText(path.join(SITE, "assets/css/styles.css"));
  const withoutTokens = css
    .replace(/:root\s*\{[^}]*\}/s, "")
    .replace(/\[data-theme="light"\]\s*\{[^}]*\}/s, "");
  const rawColours = withoutTokens.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g) || [];
  assert.deepEqual(rawColours, [], `raw colour values outside token blocks: ${rawColours.join(", ")}`);
  const glowRules = [...css.matchAll(/([^{}]+)\{([^{}]*box-shadow:\s*([^;]+);[^{}]*)\}/g)];
  assert.equal(glowRules.length, 7, "expected 7 focus glow box-shadow rules");
  for (const [, selector, , glow] of glowRules) {
    assert.match(selector.trim(), /(?::focus-visible|\.skip-link:focus)$/, `box-shadow outside a focus rule: ${selector.trim()}`);
    assert.equal(glow.trim(), "0 0 8px 4px var(--color-focus-glow)", `unexpected box-shadow: ${glow.trim()}`);
  }
  assert.equal((css.match(/filter:\s*drop-shadow\(/g) || []).length, 0, "filter: drop-shadow() has no spread; focus glow must use box-shadow");
  const blurs = [...css.matchAll(/backdrop-filter:\s*blur\(([^)]+)\)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(blurs)].sort(), ["4px", "8px"]);
  const tokenBlock = css.match(/:root\s*\{[^}]*\}/s)[0];
  for (const value of ["#000000", "#0A0A0A", "#EDEDED", "#A1A1A1", "#B02525", "#6677CC", "#FFFFFF12", "#FFFFFF40", "#00000012", "#6677CC40"]) {
    assert.ok(tokenBlock.includes(value), `dark token block missing ${value}`);
  }
  const lightBlock = css.match(/\[data-theme="light"\]\s*\{[^}]*\}/s)[0];
  for (const value of ["#FAFAFA", "#FFFFFF", "#171717", "#4D4D4D", "#00000012", "#00000040", "#B02525", "#6677CC"]) {
    assert.ok(lightBlock.includes(value), `light token block missing ${value}`);
  }
  const gradients = tokenBlock;
  assert.ok(gradients.includes("linear-gradient(215.904deg, rgba(0, 0, 0, 0.25) 74.42%, rgba(0, 0, 0, 0.502) 82.836%, rgba(0, 0, 0, 0.7) 91.251%)"));
  assert.ok(gradients.includes("linear-gradient(221.607deg, rgba(0, 0, 0, 0.25) 53.596%, rgba(0, 0, 0, 0.502) 63.418%, rgba(0, 0, 0, 0.7) 73.24%)"));
  assert.ok(gradients.includes("linear-gradient(226.6deg, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0.5) 40%, rgba(0, 0, 0, 0.85) 70%, rgba(0, 0, 0, 0.92) 85%, rgba(0, 0, 0, 0.95) 100%)"));
  assert.ok(css.includes("--gradient-wordmark: linear-gradient(180deg, var(--color-wordmark-start) 35.135%, var(--color-wordmark-end) 81.081%)"));
  const codeWithoutData = [
    css,
    readText(path.join(SITE, "assets/js/main.js")),
    readText(path.join(ROOT, "scripts/build.mjs")),
  ].join("\n");
  for (const r of data.restaurants) {
    assert.ok(!codeWithoutData.includes(r.name), `restaurant literal "${r.name}" found in CSS/JS/build script`);
  }
});

check("CSS: mobile brand mark keeps 188×56 and resets its flex basis", () => {
  const css = readText(path.join(SITE, "assets/css/styles.css"));
  const mobile = css.match(/@media\s*\(max-width:\s*767\.98px\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(mobile, "mobile media query missing");
  const mark = mobile[1].match(/\.brand-mark\s*\{([^}]*)\}/);
  assert.ok(mark, "mobile .brand-mark override missing");
  assert.match(mark[1], /flex:\s*0 0 auto\s*;/);
  assert.match(mark[1], /width:\s*188px\s*;/);
  assert.match(mark[1], /height:\s*56px\s*;/);
  const base = css.match(/\.brand-mark\s*\{([^}]*)\}/);
  assert.ok(base, "base .brand-mark rule missing");
  assert.match(base[1], /flex:\s*0 0 188px\s*;/);
});

check("CSS: every url() resolves to an existing file from site/assets/css/", () => {
  const cssDir = path.join(SITE, "assets/css");
  const css = readText(path.join(cssDir, "styles.css"));
  const urls = [...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)]
    .map((m) => m[1].trim())
    .filter((u) => !/^(?:data:|https?:|\/\/)/.test(u));
  assert.ok(urls.length > 0, "expected CSS url() references");
  for (const url of urls) {
    const clean = url.split(/[?#]/)[0];
    const target = path.resolve(cssDir, clean);
    assert.ok(!path.relative(SITE, target).startsWith(".."), `CSS url("${url}") escapes site/`);
    assert.ok(existsSync(target) && statSync(target).isFile(), `CSS url("${url}") resolves to missing ${target}`);
  }
});

check("JS: no cookies, analytics, third-party fetches or frameworks; syntax valid", () => {
  const jsFiles = [path.join(SITE, "assets/js/main.js"), path.join(ROOT, "scripts/build.mjs"), path.join(ROOT, "scripts/validate.mjs"), path.join(ROOT, "scripts/build-images.mjs")];
  for (const file of jsFiles) {
    const syntax = runOptional("node", ["--check", file]);
    assert.notEqual(syntax, null, `syntax check failed for ${file}`);
  }
  const js = readText(path.join(SITE, "assets/js/main.js"));
  for (const forbidden of ["document.cookie", "fetch(", "XMLHttpRequest", "gtag", "analytics", "googletagmanager", "localStorage.removeItem", "sessionStorage"]) {
    assert.ok(!js.includes(forbidden), `forbidden JS API/token: ${forbidden}`);
  }
  assert.ok(js.includes("sp-restaurants-theme"));
});

const builtEn = readText(path.join(SITE, "index.html"));
const builtPt = readText(path.join(SITE, "pt/index.html"));

check("built HTML: one h1, three h2, ten h3, landmarks, 10 cards, no states annotations", () => {
  for (const [label, html, lang] of [["en", builtEn, "en"], ["pt", builtPt, "pt-BR"]]) {
    assert.ok(html.includes(`<html lang="${lang}"`), `${label} lang`);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${label} h1 count`);
    assert.equal((html.match(/<h2\b/g) || []).length, 3, `${label} h2 count`);
    assert.equal((html.match(/<h3\b/g) || []).length, 10, `${label} h3 count`);
    assert.equal((html.match(/<article class="card /g) || []).length, 10, `${label} card count`);
    assert.equal((html.match(/<header\b/g) || []).length, 1);
    assert.equal((html.match(/<nav\b/g) || []).length, 1);
    assert.equal((html.match(/<main\b/g) || []).length, 1);
    assert.equal((html.match(/<footer\b/g) || []).length, 1);
    assert.ok(html.includes('<a class="skip-link" href="#main-content">'));
    assert.ok(!/>States</.test(html));
    assert.ok(!/caption-|note-/.test(html));
    for (const r of data.restaurants) assert.ok(html.includes(r.name), `${label} missing ${r.name}`);
    for (const excluded of ["Kanoe", "Kazuo", "Kinoshita", "Oizumi", "Ryo Gastronomia", "Tangará", "Huto"]) {
      assert.ok(!html.includes(excluded), `${label} includes excluded ${excluded}`);
    }
  }
});

check("built HTML: localized metadata, hreflang, Open Graph, JSON-LD, structured data", () => {
  const en = readJson(path.join(CONTENT, "en.json"));
  const pt = readJson(path.join(CONTENT, "pt-BR.json"));
  assert.ok(builtEn.includes(`<title>${en["meta.title"]}</title>`));
  assert.ok(builtPt.includes(`<title>${pt["meta.title"]}</title>`));
  assert.ok(builtEn.includes(`content="${en["meta.description"]}"`));
  assert.ok(builtPt.includes(`content="${pt["meta.description"]}"`));
  assert.ok(builtEn.includes('rel="canonical" href="https://romuloguimaraesz.github.io/sp-restaurants/"'));
  assert.ok(builtPt.includes('rel="canonical" href="https://romuloguimaraesz.github.io/sp-restaurants/pt/"'));
  assert.ok(builtEn.includes('hreflang="pt-BR" href="https://romuloguimaraesz.github.io/sp-restaurants/pt/"'));
  assert.ok(builtPt.includes('hreflang="en" href="https://romuloguimaraesz.github.io/sp-restaurants/"'));
  assert.ok(builtEn.includes('hreflang="x-default" href="https://romuloguimaraesz.github.io/sp-restaurants/"'));
  assert.ok(builtEn.includes('property="og:image" content="https://romuloguimaraesz.github.io/sp-restaurants/assets/images/og.jpg"'));
  assert.ok(builtPt.includes('property="og:locale" content="pt_BR"'));
  for (const [label, html, expectedAward] of [["en", builtEn, "MICHELIN stars"], ["pt", builtPt, "estrelas MICHELIN"]]) {
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(match, `${label} JSON-LD missing`);
    const ld = JSON.parse(match[1]);
    assert.equal(ld["@type"], "ItemList");
    assert.equal(ld.itemListElement.length, 10);
    assert.ok(ld.itemListElement.every((entry) => entry["@type"] === "ListItem" && entry.item["@type"] === "Restaurant"));
    assert.ok(JSON.stringify(ld).includes(expectedAward));
    assert.equal(ld.itemListElement[0].item.name, "Evvai");
    assert.equal(ld.itemListElement[0].item.award, label === "en" ? "3 MICHELIN stars" : "3 estrelas MICHELIN");
    assert.equal(ld.itemListElement[2].item.name, "D.O.M.");
  }
  assert.equal((builtEn.match(/target="_blank"/g) || []).length, 9);
  assert.equal((builtEn.match(/rel="noopener"/g) || []).length, 9);
});

check("built HTML: no third-party loaded resources, no iframes; accessibility copy present", () => {
  for (const html of [builtEn, builtPt]) {
    assert.ok(!/<script[^>]+\bsrc="(?:https?:)?\/\//i.test(html), "third-party script found");
    assert.ok(!/<(?:img|source|video|audio|iframe)[^>]+\bsrc(?:set)?="(?:https?:)?\/\//i.test(html), "third-party media found");
    assert.ok(!/<link[^>]+rel="(?:stylesheet|preload|preconnect|dns-prefetch|icon|manifest)"[^>]+\bhref="(?:https?:)?\/\//i.test(html), "third-party link resource found");
    assert.ok(!/<iframe\b/i.test(html));
    assert.ok(!/analytics|googletagmanager|google-analytics/i.test(html));
  }
  assert.ok(builtEn.includes('aria-label="Drizzle effect background video"'));
  assert.ok(builtPt.includes('aria-label="Vídeo de efeito de garoa"'));
  assert.ok(builtEn.includes('rel="noopener"'));
  assert.ok(builtEn.includes('loading="lazy"'));
  assert.equal((builtEn.match(/fetchpriority="high"/g) || []).length, 1);
  assert.equal((builtEn.match(/loading="eager"/g) || []).length, 1);
  assert.ok(builtEn.includes('rel="noopener" aria-label="Evvai website, opens in a new tab">Site</a>'));
  assert.ok(builtPt.includes('rel="noopener" aria-label="Site de Evvai, abre em nova aba">Site</a>'));
  assert.ok(builtPt.includes('<span class="sr-only">Preço: 4 de 4</span>'));
  assert.ok(builtEn.includes('<span class="sr-only">Price: 4 of 4</span>'));
  assert.ok(builtPt.includes("Change log: 2026-12-18 — lançamento v1.1: curadoria dos 10 restaurantes estrelados de SP."));
  assert.ok(builtEn.includes("Change log: 2026-12-18 — v1.1 launch: curated Top 10 São Paulo Michelin-starred restaurants."));
});

check("built data: /restaurants.json equals content data, /llms.txt references it, .nojekyll exists", () => {
  const built = readJson(path.join(SITE, "restaurants.json"));
  assert.deepEqual(built, data);
  const llms = readText(path.join(SITE, "llms.txt"));
  assert.ok(llms.includes("restaurants.json"));
  assert.ok(llms.includes(`${SITE_BASE}restaurants.json`));
  assert.ok(llms.includes("not a ranking and not the complete MICHELIN Guide"));
  for (const r of data.restaurants) assert.ok(llms.includes(r.name));
  assert.ok(existsSync(path.join(SITE, ".nojekyll")));
  assert.ok(existsSync(path.join(ROOT, ".github/workflows/pages.yml")));
});

check("built HTML: working tree output is current (rebuild is byte-identical)", () => {
  const temp = mkdtempSync(path.join(os.tmpdir(), "sp-restaurants-build-"));
  try {
    buildSite({ outDir: temp });
    for (const rel of ["index.html", "pt/index.html", "restaurants.json", "llms.txt"]) {
      assert.equal(readText(path.join(temp, rel)), readText(path.join(SITE, rel)), `${rel} differs from a fresh build`);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

check("mutation: moving a star moves the card tier, carousel, JSON-LD and agent files", () => {
  const temp = mkdtempSync(path.join(os.tmpdir(), "sp-restaurants-mutation-"));
  try {
    const content = path.join(temp, "content");
    const out = path.join(temp, "site");
    cpSync(CONTENT, content, { recursive: true });
    const mutated = readJson(path.join(content, "restaurants.json"));
    mutated.restaurants.find((r) => r.id === "picchi").stars = 2;
    writeFileSync(path.join(content, "restaurants.json"), JSON.stringify(mutated, null, 2));

    buildSite({ contentDir: content, outDir: out });
    const html = readText(path.join(out, "index.html"));
    const tier2 = html.match(/<section class="tier tier--2"[\s\S]*?<\/section>/)[0];
    const tier1 = html.match(/<section class="tier tier--1"[\s\S]*?<\/section>/)[0];
    assert.ok(tier2.includes("Picchi"));
    assert.ok(!tier1.includes("Picchi"));
    assert.ok(tier2.includes("data-carousel"));
    assert.ok(tier2.includes("carousel--large"));
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const picchiLd = ld.itemListElement.find((entry) => entry.item.name === "Picchi");
    assert.equal(picchiLd.item.award, "2 MICHELIN stars");
    assert.equal(readJson(path.join(out, "restaurants.json")).restaurants.find((r) => r.id === "picchi").stars, 2);
    const llms = readText(path.join(out, "llms.txt"));
    assert.ok(/### 2 MICHELIN stars\n\n- D\.O\.M\.[\s\S]*- Picchi/.test(llms));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

check("fallback: missing photo and null fields do not break the build or leave empty links", () => {
  const temp = mkdtempSync(path.join(os.tmpdir(), "sp-restaurants-fallback-"));
  try {
    const content = path.join(temp, "content");
    const out = path.join(temp, "site");
    cpSync(CONTENT, content, { recursive: true });
    const mutated = readJson(path.join(content, "restaurants.json"));
    const target = mutated.restaurants.find((r) => r.id === "kuro");
    target.image = null;
    target.website = null;
    target.cuisine = null;
    target.priceLevel = null;
    target.address = null;
    writeFileSync(path.join(content, "restaurants.json"), JSON.stringify(mutated, null, 2));

    buildSite({ contentDir: content, outDir: out });
    const html = readText(path.join(out, "index.html"));
    const card = html.match(/<article class="card card--small card--no-photo"[\s\S]*?<\/article>/);
    assert.ok(card, "typing fallback card class missing");
    assert.ok(!card[0].includes("<img"));
    assert.ok(!card[0].includes("card__link"));
    assert.ok(!card[0].includes("card__price"));
    assert.ok(!card[0].includes("card__address"));
    assert.ok(card[0].includes("Kuro"));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

await checkAsync("HTTP: pages and every CSS url() target respond 200 over local HTTP", async () => {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    const rel = urlPath === "/" ? "index.html" : urlPath.endsWith("/") ? `${urlPath.slice(1)}index.html` : urlPath.slice(1);
    const target = path.resolve(SITE, rel);
    if (!target.startsWith(SITE + path.sep) || !existsSync(target) || !statSync(target).isFile()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200);
    res.end(readFileSync(target));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;
    for (const page of ["/", "/pt/"]) {
      const response = await fetch(`${base}${page}`);
      assert.equal(response.status, 200, `${page} status`);
    }
    const cssUrl = `${base}/assets/css/styles.css`;
    const cssResponse = await fetch(cssUrl);
    assert.equal(cssResponse.status, 200, "styles.css status");
    const css = await cssResponse.text();
    const urls = [...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)]
      .map((m) => m[1].trim())
      .filter((u) => !/^(?:data:|https?:|\/\/)/.test(u));
    assert.ok(urls.length > 0, "expected CSS url() references");
    for (const url of urls) {
      const target = new URL(url, cssUrl).toString();
      const response = await fetch(target);
      assert.equal(response.status, 200, `CSS url("${url}") -> ${target} status`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

console.log(`\n${checks - failures.length}/${checks} checks passed`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
