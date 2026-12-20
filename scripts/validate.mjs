#!/usr/bin/env node
// Local sanity checks for the SP Restaurants static build. No third-party packages.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSite, SITE_BASE } from "./build.mjs";
import { buildPdfDocument } from "../site/assets/js/pdf-generator.js";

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
  ["picchi", "Picchi", 1, 7, "Italian", "Italiana", 4, "https://restaurantepicchi.com.br/", "Erika Mayumi", "https://guide.michelin.com/us/en/sao-paulo-region/sao-paulo/restaurant/picchi"],
];

const REQUIRED_COPY_KEYS = [
  "brand", "hero.h1", "tiers.three", "tiers.two", "tiers.one", "card.website", "card.website.sr",
  "card.price.sr", "card.credit", "card.stars.sr", "carousel.prev", "carousel.next", "carousel.position.sr",
  "video.pause", "video.play", "video.label", "a11y.skip", "footer.language", "footer.theme",
  "footer.disclaimer", "footer.changelog", "meta.title", "meta.description",
  "itinerary.add", "itinerary.added", "itinerary.add.sr", "itinerary.counter", "itinerary.counter.sr",
  "itinerary.announce.added", "itinerary.announce.removed", "itinerary.announce.moved",
  "itinerary.title", "itinerary.back", "itinerary.empty.title", "itinerary.empty.body",
  "itinerary.move.up.sr", "itinerary.move.down.sr", "itinerary.drag.sr", "itinerary.remove.sr",
  "itinerary.undo", "itinerary.note.label", "itinerary.note.hint",
  "pdf.heading", "form.title.label", "form.name.label", "form.date.label", "form.lang.label",
  "form.errors.summary", "form.title.required", "form.title.max", "form.name.max",
  "form.date.required", "form.date.past", "generate.button", "generate.disabled", "generate.busy",
  "generate.ready", "generate.download", "generate.error", "generate.retry", "generate.print",
  "pdf.filename", "pdf.visit", "pdf.by", "pdf.footer", "meta.itinerary.title",
  "itinerary.count", "itinerary.list.hint", "itinerary.empty.browse", "itinerary.brand.title",
  "itinerary.note.field.label", "itinerary.note.placeholder", "form.title.placeholder",
  "form.name.placeholder", "form.date.placeholder", "form.errors.detail", "generate.edit",
  "generate.error.body", "pdf.panel.hint", "pdf.file.meta", "pdf.file.none", "pdf.file.size",
  "pdf.running.meta", "pdf.standfirst", "pdf.note.label",
  "filters.toggle", "filters.toggle.sr", "filters.cuisine", "filters.price", "filters.area",
  "filters.clear", "filters.apply", "filters.close.sr", "filters.results.sr", "filters.tierEmpty",
  "filters.none.title", "filters.none.body", "toast.filtersCleared", "banner.storage.title",
  "banner.storage.body", "message.close.sr",
  "filters.showing", "filters.showing.restaurants", "filters.tag.remove.sr", "filters.clearAll",
  "toast.filtersCleared.body",
];

const ALLOWED_HELPER_KEYS = [
  "card.stars.sr.one", "itinerary.count.one", "form.errors.summary.one", "form.errors.detail.one",
  "filters.toggle.sr.one", "filters.apply.one", "filters.results.sr.one",
  "area.jardins", "area.pinheiros", "area.jardim-paulistano", "area.paraiso",
];

const data = readJson(path.join(CONTENT, "restaurants.json"));
const en = readJson(path.join(CONTENT, "en.json"));
const pt = readJson(path.join(CONTENT, "pt-BR.json"));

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

check("dataset: area field matches the PRD v2.1 table", () => {
  const expectedArea = {
    evvai: "pinheiros",
    tuju: "jardim-paulistano",
    dom: "jardins",
    "fame-osteria": "jardins",
    "jun-sakamoto": "pinheiros",
    "kan-suke": "paraiso",
    kuro: "jardins",
    mani: "pinheiros",
    murakami: "jardins",
    picchi: "jardins",
  };
  for (const r of data.restaurants) assert.equal(r.area, expectedArea[r.id]);
});

check("changelog: v2.1 and v2.0 entries dated 2026-12-19, v1.1 retained", () => {
  const changelog = readJson(path.join(CONTENT, "changelog.json"));
  assert.equal(changelog.entries.length, 3);
  const v11 = changelog.entries.find((entry) => entry.date === "2026-12-18");
  const v20 = changelog.entries.filter((entry) => entry.date === "2026-12-19").find((entry) => entry.en.startsWith("v2.0:"));
  const v21 = changelog.entries.filter((entry) => entry.date === "2026-12-19").find((entry) => entry.en.startsWith("v2.1:"));
  assert.ok(v11 && v20 && v21);
  assert.equal(v11.en, "v1.1 launch: curated Top 10 São Paulo Michelin-starred restaurants.");
  assert.equal(v11["pt-BR"], "lançamento v1.1: curadoria dos 10 restaurantes estrelados de SP.");
  assert.equal(v20.en, "v2.0: build your itinerary and download it as a PDF.");
  assert.equal(v20["pt-BR"], "v2.0: monte seu roteiro e baixe em PDF.");
  assert.equal(v21.en, "v2.1: filter by cuisine, price and neighborhood.");
  assert.equal(v21["pt-BR"], "v2.1: filtre por cozinha, preço e bairro.");
});

check("translations: full copy deck + drafted keys in both locales, approved pt-BR copy", () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(pt).sort());
  const actualKeys = Object.keys(en).sort();
  const expectedKeys = [...REQUIRED_COPY_KEYS, ...ALLOWED_HELPER_KEYS].sort();
  assert.deepEqual(actualKeys, expectedKeys);
  assert.equal(en["hero.h1"], "Top 10 Michelin-starred restaurants in the {highlight}Land of Drizzle{/highlight}");
  assert.equal(pt["hero.h1"], "Os 10 restaurantes estrelados do Guia Michelin na {highlight}Terra da Garoa{/highlight}");
  assert.equal(en["tiers.three"], "3 Stars");
  assert.equal(pt["tiers.three"], "3 estrelas");
  assert.equal(pt["tiers.two"], "2 estrelas");
  assert.equal(pt["tiers.one"], "1 estrela");
  assert.equal(en["footer.disclaimer"], "This is an independent project, with no affiliation to Michelin. MICHELIN is a trademark of its owners.");
  assert.equal(pt["footer.disclaimer"], "Este é um projeto independente, sem afiliação com a Michelin. MICHELIN é uma marca de seus titulares.");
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
  assert.equal(en["meta.description"], "A personal selection of 10 São Paulo restaurants with MICHELIN stars in the 2026 Guide. Build your itinerary and download it as a PDF.");
  assert.equal(pt["meta.description"], "Uma seleção pessoal de 10 restaurantes de São Paulo com estrelas no Guia MICHELIN 2026. Monte seu roteiro e baixe em PDF.");
  assert.equal(en["itinerary.title"], "Your itinerary");
  assert.equal(pt["itinerary.title"], "Seu roteiro");
  assert.equal(en["itinerary.empty.browse"], "Browse the selection");
  assert.equal(pt["itinerary.empty.browse"], "Explorar a seleção");
  assert.equal(en["generate.error"], "The PDF couldn’t be generated.");
  assert.equal(pt["generate.error"], "Não foi possível gerar o PDF.");
  assert.equal(en["pdf.panel.hint"], "Ready to print or share.");
  assert.equal(pt["pdf.panel.hint"], "Pronta para imprimir ou compartilhar.");
  assert.equal(en["form.errors.summary.one"], "Fix 1 field to generate the PDF");
  assert.equal(pt["form.errors.summary.one"], "Corrija 1 campo para gerar o PDF");
  assert.equal(en["pdf.footer"], "Independent project, no affiliation with Michelin. Stars from the MICHELIN Guide São Paulo 2026, checked on {verifiedAt}. Page {page} of {pages}.");
  assert.equal(pt["pdf.footer"], "Projeto independente, sem afiliação com a Michelin. Estrelas do Guia MICHELIN São Paulo 2026, conferidas em {verifiedAt}. Página {page} de {pages}.");
  for (const locale of [en, pt]) {
    assert.deepEqual(locale["footer.language"], ["English", "Português"]);
    assert.ok(locale["footer.theme"].every((item) => !item.includes("·")));
  }
  // v2.1 filters and system messages copy deck.
  assert.equal(en["filters.toggle"], "Filters");
  assert.equal(pt["filters.toggle"], "Filtros");
  assert.equal(en["filters.toggle.sr"], "Filters, {n} active");
  assert.equal(en["filters.toggle.sr.one"], "Filters, 1 active");
  assert.equal(pt["filters.toggle.sr"], "Filtros, {n} ativos");
  assert.equal(pt["filters.toggle.sr.one"], "Filtros, 1 ativo");
  assert.equal(en["filters.cuisine"], "Cuisine");
  assert.equal(en["filters.price"], "Price");
  assert.equal(en["filters.area"], "Neighborhood");
  assert.equal(pt["filters.cuisine"], "Cozinha");
  assert.equal(pt["filters.price"], "Preço");
  assert.equal(pt["filters.area"], "Bairro");
  assert.equal(en["filters.clear"], "Clear filters");
  assert.equal(pt["filters.clear"], "Limpar filtros");
  assert.equal(en["filters.apply"], "Show {n} restaurants");
  assert.equal(en["filters.apply.one"], "Show 1 restaurant");
  assert.equal(pt["filters.apply"], "Mostrar {n} restaurantes");
  assert.equal(pt["filters.apply.one"], "Mostrar 1 restaurante");
  assert.equal(en["filters.close.sr"], "Close filters");
  assert.equal(pt["filters.close.sr"], "Fechar filtros");
  assert.equal(en["filters.results.sr"], "{n} restaurants match");
  assert.equal(en["filters.results.sr.one"], "1 restaurant matches");
  assert.equal(pt["filters.results.sr"], "{n} restaurantes encontrados");
  assert.equal(pt["filters.results.sr.one"], "1 restaurante encontrado");
  assert.equal(en["filters.tierEmpty"], "No restaurants in this tier match your filters.");
  assert.equal(pt["filters.tierEmpty"], "Nenhum restaurante deste nível corresponde aos filtros.");
  assert.equal(en["filters.none.title"], "No restaurants match");
  assert.equal(en["filters.none.body"], "Remove a filter or clear them all.");
  assert.equal(en["toast.filtersCleared"], "Filters cleared");
  assert.equal(pt["toast.filtersCleared"], "Filtros limpos");
  assert.equal(en["banner.storage.title"], "Your itinerary won’t be saved");
  assert.equal(pt["banner.storage.title"], "Seu roteiro não será salvo");
  assert.equal(en["banner.storage.body"], "This browser blocks storage, so your itinerary lasts until you close this tab.");
  assert.equal(pt["banner.storage.body"], "Este navegador bloqueia o armazenamento; o roteiro dura até você fechar esta aba.");
  assert.equal(en["message.close.sr"], "Close message");
  assert.equal(pt["message.close.sr"], "Fechar mensagem");
  for (const [locale, expected] of [
    [en, {
      showing: "Showing {n} of {total}",
      showingRestaurants: "Showing {n} of {total} restaurants",
      tagRemove: "Remove {filter} filter",
      clearAll: "Clear all",
      toastBody: "Showing all {total} restaurants.",
    }],
    [pt, {
      showing: "Mostrando {n} de {total}",
      showingRestaurants: "Mostrando {n} de {total} restaurantes",
      tagRemove: "Remover filtro {filter}",
      clearAll: "Limpar todos",
      toastBody: "Mostrando todos os {total} restaurantes.",
    }],
  ]) {
    assert.equal(locale["filters.showing"], expected.showing);
    assert.equal(locale["filters.showing.restaurants"], expected.showingRestaurants);
    assert.equal(locale["filters.tag.remove.sr"], expected.tagRemove);
    assert.equal(locale["filters.clearAll"], expected.clearAll);
    assert.equal(locale["toast.filtersCleared.body"], expected.toastBody);
    assert.equal(locale["area.jardins"], "Jardins");
    assert.equal(locale["area.pinheiros"], "Pinheiros");
    assert.equal(locale["area.jardim-paulistano"], "Jardim Paulistano");
    assert.equal(locale["area.paraiso"], "Paraíso");
  }
});

check("token contrast ratios meet the PRD table incl. danger and print palette", () => {
  const pairs = [
    ["#EDEDED", "#000000", 17.9],
    ["#A1A1A1", "#000000", 8.1],
    ["#EDEDED", "#B02525", 5.7],
    ["#B02525", "#000000", 3.1],
    ["#6677CC", "#000000", 5.1],
    ["#6677CC", "#FAFAFA", 4.0],
    ["#171717", "#FAFAFA", 17.2],
    ["#4D4D4D", "#FAFAFA", 8.1],
    ["#F26B6B", "#000000", 7.1],
    ["#F26B6B", "#0A0A0A", 6.7],
    ["#B02525", "#FAFAFA", 6.4],
    ["#171717", "#FFFFFF", 17.9],
    ["#4D4D4D", "#FFFFFF", 8.5],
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

check("fonts and local PDF assets: hosted under site/ with licences", () => {
  for (const file of ["ubuntu-400.woff2", "ubuntu-700.woff2", "figtree-400.woff2", "figtree-500.woff2", "figtree-700.woff2"]) {
    assert.ok(existsSync(path.join(SITE, "assets/fonts", file)), `missing font ${file}`);
  }
  assert.ok(existsSync(path.join(SITE, "assets/fonts/LICENSE-ubuntu.txt")));
  assert.ok(existsSync(path.join(SITE, "assets/fonts/LICENSE-figtree.txt")));
  for (const file of ["ubuntu-400.ttf", "ubuntu-700.ttf", "figtree-400.ttf", "figtree-500.ttf", "figtree-700.ttf"]) {
    assert.ok(existsSync(path.join(SITE, "assets/fonts/pdf", file)), `missing PDF font ${file}`);
  }
  assert.ok(existsSync(path.join(SITE, "assets/fonts/pdf/LICENSE-ubuntu.txt")));
  assert.ok(existsSync(path.join(SITE, "assets/fonts/pdf/LICENSE-figtree.txt")));
  assert.ok(existsSync(path.join(SITE, "assets/vendor/pdf-lib.min.js")));
  assert.ok(existsSync(path.join(SITE, "assets/vendor/pdf-lib.LICENSE.txt")));
  assert.ok(existsSync(path.join(SITE, "assets/vendor/fontkit.umd.min.js")));
  assert.ok(existsSync(path.join(SITE, "assets/vendor/fontkit.LICENSE.txt")));
});

check("CSS: raw colours only in token blocks, uniform focus glow, allowed blur/shadow tokens, no literals", () => {
  const css = readText(path.join(SITE, "assets/css/styles.css"));
  const withoutTokens = css
    .replace(/:root\s*\{[^}]*\}/s, "")
    .replace(/\[data-theme="light"\]\s*\{[^}]*\}/s, "");
  const rawColours = withoutTokens.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g) || [];
  assert.deepEqual(rawColours, [], `raw colour values outside token blocks: ${rawColours.join(", ")}`);
  const shadowRules = [...css.matchAll(/([^{}]+)\{([^{}]*box-shadow:\s*([^;]+);[^{}]*)\}/g)];
  assert.ok(shadowRules.length >= 15, `expected focus box-shadow rules on all new controls, found ${shadowRules.length}`);
  for (const [, selector, , glow] of shadowRules) {
    assert.match(selector.trim(), /:focus-visible|:focus-within|\.skip-link:focus$/, `box-shadow outside a focus rule: ${selector.trim()}`);
    assert.equal(glow.trim(), "0 0 8px 4px var(--color-focus-glow)", `unexpected box-shadow: ${glow.trim()}`);
  }
  assert.equal((css.match(/filter:\s*drop-shadow\(/g) || []).length, 0, "focus glow must use box-shadow; no direct filter: drop-shadow()");
  assert.ok(css.includes("--shadow-row-drag: drop-shadow(0 16px 16px #00000099);"), "dragging shadow token missing");
  assert.ok(css.includes("filter: var(--shadow-row-drag);"), "dragging row must use the approved shadow token");
  const blurs = [...css.matchAll(/backdrop-filter:\s*blur\(([^)]+)\)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(blurs)].sort(), ["4px", "8px"]);
  const tokenBlock = css.match(/:root\s*\{[^}]*\}/s)[0];
  for (const value of ["#000000", "#0A0A0A", "#EDEDED", "#A1A1A1", "#B02525", "#6677CC", "#F26B6B", "#F26B6B14", "#F26B6B99", "#4CC38A", "#F5B94C", "#8A9BE6", "#00000099", "#FFFFFF24", "#FFFFFF52", "#FFFFFF0A", "#FFFFFF05", "#FFFFFF12", "#FFFFFF40", "#FFFFFF33", "#00000012", "#0000007A", "#000000A3", "#CCCCCC", "#6677CC40", "#FFFFFF", "#171717", "#4D4D4D", "#00000014"]) {
    assert.ok(tokenBlock.includes(value), `dark/print token block missing ${value}`);
  }
  const lightBlock = css.match(/\[data-theme="light"\]\s*\{[^}]*\}/s)[0];
  for (const value of ["#FAFAFA", "#FFFFFF", "#171717", "#4D4D4D", "#00000012", "#00000024", "#00000052", "#00000040", "#B02525", "#B0252514", "#B0252599", "#6677CC", "#1A7F4B", "#8A5A00", "#3D4FA8", "#00000099", "#00000033"]) {
    assert.ok(lightBlock.includes(value), `light token block missing ${value}`);
  }
  const gradients = tokenBlock;
  assert.ok(gradients.includes("linear-gradient(215.904deg, rgba(0, 0, 0, 0.25) 74.42%, rgba(0, 0, 0, 0.502) 82.836%, rgba(0, 0, 0, 0.7) 91.251%)"));
  assert.ok(gradients.includes("linear-gradient(221.607deg, rgba(0, 0, 0, 0.25) 53.596%, rgba(0, 0, 0, 0.502) 63.418%, rgba(0, 0, 0, 0.7) 73.24%)"));
  assert.ok(gradients.includes("linear-gradient(226.6deg, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0.5) 40%, rgba(0, 0, 0, 0.85) 70%, rgba(0, 0, 0, 0.92) 85%, rgba(0, 0, 0, 0.95) 100%)"));
  assert.ok(css.includes("--gradient-wordmark: linear-gradient(180deg, var(--color-wordmark-start) 35.135%, var(--color-wordmark-end) 81.081%)"));
  const jsFiles = readdirSync(path.join(SITE, "assets/js")).filter((file) => file.endsWith(".js"));
  const codeWithoutData = [
    css,
    ...jsFiles.map((file) => readText(path.join(SITE, "assets/js", file))),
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

check("JS architecture: Light DOM Web Components, single store, router and lazy PDF module", () => {
  const jsDir = path.join(SITE, "assets/js");
  const jsFiles = readdirSync(jsDir).filter((file) => file.endsWith(".js")).map((file) => path.join(jsDir, file));
  jsFiles.push(path.join(ROOT, "scripts/build.mjs"), path.join(ROOT, "scripts/validate.mjs"), path.join(ROOT, "scripts/build-images.mjs"));
  for (const file of jsFiles) {
    const syntax = runOptional("node", ["--check", file]);
    assert.notEqual(syntax, null, `syntax check failed for ${file}`);
  }
  const allJs = readdirSync(jsDir).filter((file) => file.endsWith(".js")).map((file) => readText(path.join(jsDir, file))).join("\n");
  for (const forbidden of ["document.cookie", "XMLHttpRequest", "gtag", "analytics", "googletagmanager", "localStorage.removeItem", "sessionStorage"]) {
    assert.ok(!allJs.includes(forbidden), `forbidden JS API/token: ${forbidden}`);
  }
  const main = readText(path.join(jsDir, "main.js"));
  const components = readText(path.join(jsDir, "components.js"));
  const store = readText(path.join(jsDir, "itinerary-store.js"));
  const router = readText(path.join(jsDir, "router.js"));
  const pdf = readText(path.join(jsDir, "pdf-generator.js"));
  assert.ok(main.includes("sp-restaurants-theme"));
  assert.ok(!main.includes("sp-restaurants-itinerary"));
  assert.ok(store.includes("sp-restaurants-itinerary"));
  assert.ok(store.includes("FORMAT_VERSION"));
  assert.ok(store.includes("CustomEvent(\"itinerary:change\""));
  assert.ok(!components.includes("localStorage"));
  assert.ok(!components.includes("attachShadow"));
  for (const tag of ["sp-itinerary-toggle", "sp-itinerary-counter", "sp-itinerary-list", "sp-itinerary-row", "sp-pdf-form"]) {
    assert.ok(components.includes(`customElements.define("${tag}"`), `missing custom element definition ${tag}`);
  }
  assert.ok(components.includes("pdf-generator.js"), "PDF generator must be loaded lazily from the form component");
  assert.ok(router.includes("window.navigation"), "Navigation API selection missing");
  assert.ok(router.includes('addEventListener("navigate"'), "Navigation API navigate interception missing");
  assert.ok(router.includes("history.pushState"), "History API fallback missing");
  assert.ok(router.includes('addEventListener("popstate"'), "History API popstate fallback missing");
  assert.ok(router.includes("startViewTransition"), "View Transitions support missing");
  assert.ok(
    router.includes('event.navigationType === "replace"') && router.includes("url.pathname === window.location.pathname"),
    "router must not intercept same-path replace navigations (history.replaceState filter updates)",
  );
  assert.ok(pdf.includes("../vendor/") && pdf.includes("../fonts/pdf/"), "PDF library/fonts must be local");
  assert.ok(!/https?:\/\//.test(pdf.replace(/https?:\/\/github\.com\/Hopding\/pdf-lib/g, "")), "unexpected external URL in pdf-generator.js");
  const htmlFiles = ["index.html", "pt/index.html", "itinerary/index.html", "pt/itinerary/index.html"];
  for (const rel of htmlFiles) {
    const html = readText(path.join(SITE, rel));
    assert.ok(!/pdf-lib|fontkit|pdf-generator|fonts\/pdf/i.test(html), `${rel} must not reference PDF library/fonts`);
  }
});

const builtEn = readText(path.join(SITE, "index.html"));
const builtPt = readText(path.join(SITE, "pt/index.html"));
const builtItEn = readText(path.join(SITE, "itinerary/index.html"));
const builtItPt = readText(path.join(SITE, "pt/itinerary/index.html"));

check("built HTML: entry pages one h1, three h2, ten h3, landmarks, cards, toggles and counter", () => {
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
    assert.equal((html.match(/<sp-itinerary-toggle\b/g) || []).length, 10, `${label} toggle hosts`);
    assert.equal((html.match(/<sp-itinerary-counter\b/g) || []).length, 1, `${label} counter host`);
    assert.ok(html.includes('<a class="skip-link" href="#main-content">'));
    assert.ok(!/>States</.test(html));
    assert.ok(!/caption-|note-/.test(html));
    for (const r of data.restaurants) assert.ok(html.includes(r.name), `${label} missing ${r.name}`);
    for (const excluded of ["Kanoe", "Kazuo", "Kinoshita", "Oizumi", "Ryo Gastronomia", "Tangará", "Huto"]) {
      assert.ok(!html.includes(excluded), `${label} includes excluded ${excluded}`);
    }
  }
});

check("built HTML: itinerary pages one h1, list h2, PDF h2, landmarks, form and static copy", () => {
  for (const [label, html, lang, h1Text, pdfHeading] of [
    ["en", builtItEn, "en", "Your itinerary", "Your PDF"],
    ["pt", builtItPt, "pt-BR", "Seu roteiro", "Seu PDF"],
  ]) {
    assert.ok(html.includes(`<html lang="${lang}"`), `${label} lang`);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${label} h1 count`);
    assert.equal((html.match(/<h2\b/g) || []).length, 2, `${label} h2 count`);
    assert.equal((html.match(/<h3\b/g) || []).length, 0, `${label} h3 count`);
    assert.equal((html.match(/<header\b/g) || []).length, 1);
    assert.equal((html.match(/<main\b/g) || []).length, 1);
    assert.equal((html.match(/<footer\b/g) || []).length, 1);
    assert.ok(html.includes(`>${h1Text}</h1>`), `${label} h1 text`);
    assert.ok(html.includes(`>${pdfHeading}</h2>`), `${label} pdf heading`);
    assert.ok(html.includes('<sp-itinerary-list'), `${label} list host`);
    assert.ok(html.includes('<sp-pdf-form'), `${label} pdf form host`);
    assert.ok(html.includes('data-pdf-lang-option'), `${label} language switch`);
    assert.ok(html.includes('data-generate-button'), `${label} generate button`);
    assert.ok(html.includes('data-error-summary'), `${label} error summary`);
    assert.ok(html.includes('data-retry-button'), `${label} retry`);
    assert.ok(html.includes('data-print-button'), `${label} print alternative`);
    assert.ok(html.includes('aria-describedby="pdf-disabled-reason"'), `${label} disabled reason association`);
    assert.ok(!/caption-|note-/.test(html), `${label} annotation leak`);
    const embedded = html.match(/<script type="application\/json" id="restaurants-data">([\s\S]*?)<\/script>/);
    assert.ok(embedded, `${label} embedded data`);
    const parsed = JSON.parse(embedded[1]);
    assert.equal(parsed.restaurants.length, 10);
    for (const r of data.restaurants) assert.ok(html.includes(r.name), `${label} missing ${r.name}`);
    for (const excluded of ["Kanoe", "Kazuo", "Kinoshita", "Oizumi", "Ryo Gastronomia", "Tangará", "Huto"]) {
      assert.ok(!html.includes(excluded), `${label} includes excluded ${excluded}`);
    }
  }
  assert.ok(builtItEn.includes('placeholder="e.g. Land of Drizzle, March"'));
  assert.ok(builtItEn.includes('placeholder="e.g. Marina Costa"'));
  assert.ok(builtItEn.includes('placeholder="e.g. 14 Mar 2027"'));
  assert.ok(builtItEn.includes('placeholder="Add a note"') === false);
  assert.ok(builtItPt.includes('placeholder="ex.: Terra da Garoa, março"'));
  assert.ok(builtItPt.includes('placeholder="ex.: Marina Costa"'));
  assert.ok(builtItPt.includes('placeholder="ex.: 14 mar 2027"'));
});

check("built HTML: localized metadata, canonicals, hreflang, Open Graph, JSON-LD", () => {
  assert.ok(builtEn.includes(`<title>${en["meta.title"]}</title>`));
  assert.ok(builtPt.includes(`<title>${pt["meta.title"]}</title>`));
  assert.ok(builtItEn.includes(`<title>${en["meta.itinerary.title"]}</title>`));
  assert.ok(builtItPt.includes(`<title>${pt["meta.itinerary.title"]}</title>`));
  for (const [html, locale] of [[builtEn, en], [builtPt, pt], [builtItEn, en], [builtItPt, pt]]) {
    assert.ok(html.includes(`content="${locale["meta.description"]}"`));
  }
  const base = "https://romuloguimaraesz.github.io/sp-restaurants/";
  assert.ok(builtEn.includes(`rel="canonical" href="${base}"`));
  assert.ok(builtPt.includes(`rel="canonical" href="${base}pt/"`));
  assert.ok(builtItEn.includes(`rel="canonical" href="${base}itinerary/"`));
  assert.ok(builtItPt.includes(`rel="canonical" href="${base}pt/itinerary/"`));
  assert.ok(builtEn.includes(`hreflang="pt-BR" href="${base}pt/"`));
  assert.ok(builtPt.includes(`hreflang="en" href="${base}"`));
  assert.ok(builtItEn.includes(`hreflang="pt-BR" href="${base}pt/itinerary/"`));
  assert.ok(builtItPt.includes(`hreflang="en" href="${base}itinerary/"`));
  assert.ok(builtEn.includes(`hreflang="x-default" href="${base}"`));
  assert.ok(builtItEn.includes(`hreflang="x-default" href="${base}itinerary/"`));
  assert.ok(builtEn.includes(`property="og:image" content="${base}assets/images/og.jpg"`));
  assert.ok(builtPt.includes('property="og:locale" content="pt_BR"'));
  assert.ok(builtItPt.includes(`property="og:url" content="${base}pt/itinerary/"`));
  for (const [label, html, expectedAward] of [["en", builtEn, "MICHELIN stars"], ["pt", builtPt, "estrelas MICHELIN"], ["it-en", builtItEn, "MICHELIN stars"], ["it-pt", builtItPt, "estrelas MICHELIN"]]) {
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(match, `${label} JSON-LD missing`);
    const ld = JSON.parse(match[1]);
    assert.equal(ld["@type"], "ItemList");
    assert.equal(ld.itemListElement.length, 10);
    assert.ok(ld.itemListElement.every((entry) => entry["@type"] === "ListItem" && entry.item["@type"] === "Restaurant"));
    assert.ok(JSON.stringify(ld).includes(expectedAward));
    assert.equal(ld.itemListElement[0].item.name, "Evvai");
    assert.equal(ld.itemListElement[0].item.award, label.endsWith("pt") ? "3 estrelas MICHELIN" : "3 MICHELIN stars");
    assert.equal(ld.itemListElement[2].item.name, "D.O.M.");
  }
  assert.equal((builtEn.match(/target="_blank"/g) || []).length, 9);
  assert.equal((builtEn.match(/rel="noopener"/g) || []).length, 9);
});

check("built HTML: no third-party loaded resources, no iframes; changelog v2.0 and accessibility copy", () => {
  for (const html of [builtEn, builtPt, builtItEn, builtItPt]) {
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
  for (const [html, line] of [
    [builtEn, "Change log: 2026-12-19 — v2.1: filter by cuisine, price and neighborhood."],
    [builtItEn, "Change log: 2026-12-19 — v2.1: filter by cuisine, price and neighborhood."],
    [builtPt, "Change log: 2026-12-19 — v2.1: filtre por cozinha, preço e bairro."],
    [builtItPt, "Change log: 2026-12-19 — v2.1: filtre por cozinha, preço e bairro."],
  ]) {
    assert.ok(html.includes(line));
  }
  assert.ok(builtEn.includes('<sp-itinerary-counter data-href="itinerary/"'));
  assert.ok(builtItEn.includes('data-internal href="../"'));
  assert.ok(builtItEn.includes('<sp-itinerary-counter data-href="./"'));
  assert.ok(builtItPt.includes('data-internal href="../"'));
});

check("built HTML: Round E filters, sheet, status messages, storage banner and single alert", () => {
  for (const [label, html, t] of [["en", builtEn, en], ["pt", builtPt, pt]]) {
    assert.ok(html.includes('class="filter-toggle"'), `${label} filter toggle`);
    assert.ok(html.includes('aria-expanded="false"'), `${label} toggle expanded`);
    assert.ok(html.includes('id="filter-panel"'), `${label} filter panel`);
    assert.ok(html.includes('id="filter-sheet"'), `${label} filter sheet`);
    assert.ok(html.includes('role="dialog"'), `${label} sheet dialog`);
    assert.equal((html.match(/data-filter-item/g) || []).length, 10, `${label} filter items`);
    assert.equal((html.match(/class="filter-chip"/g) || []).length, 20, `${label} panel + sheet chips`);
    assert.ok(html.includes(t["toast.filtersCleared"]), `${label} toast title`);
    assert.ok(html.includes(fillText(t["toast.filtersCleared.body"], { total: 10 })), `${label} toast body`);
    assert.ok(html.includes('data-no-results hidden'), `${label} no results`);
    assert.ok(html.includes(t["filters.tierEmpty"]), `${label} tier empty copy`);
    assert.ok(!html.includes('data-storage-banner'), `${label} entry has no storage banner`);
    for (const bad of ["No 3-star restaurant", "No 2-star restaurant", "Showing 4 of 10\"", "We couldn't create the PDF", "One A4 page"]) {
      assert.ok(!html.includes(bad), `${label} contains frame sample copy: ${bad}`);
    }
  }
  for (const [label, html, t] of [["it-en", builtItEn, en], ["it-pt", builtItPt, pt]]) {
    assert.ok(html.includes('data-storage-banner hidden'), `${label} storage banner present hidden`);
    assert.ok(html.includes(t["banner.storage.title"]), `${label} banner title`);
    assert.ok(html.includes(t["banner.storage.body"]), `${label} banner body`);
    assert.ok(html.includes('class="status-message status-message--inline status-message--success" role="status"'), `${label} ready message`);
    assert.ok(html.includes('class="status-message status-message--inline status-message--danger" role="alert"'), `${label} error message`);
    assert.equal((html.match(/role="alert"/g) || []).length, 1, `${label} only the error message uses role alert`);
    assert.ok(html.includes('data-print-button'), `${label} print action retained`);
    assert.ok(html.includes(t["generate.ready"]), `${label} ready copy`);
    assert.ok(html.includes(t["generate.error"]), `${label} error copy`);
  }
});

function fillText(template, vars) {
  return String(template).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) =>
    Object.hasOwn(vars, key) ? String(vars[key]) : match,
  );
}

check("built data: /restaurants.json equals content, /llms.txt covers itinerary and data, .nojekyll exists", () => {
  const built = readJson(path.join(SITE, "restaurants.json"));
  assert.deepEqual(built, data);
  const llms = readText(path.join(SITE, "llms.txt"));
  assert.ok(llms.includes("restaurants.json"));
  assert.ok(llms.includes(`${SITE_BASE}restaurants.json`));
  assert.ok(llms.includes("not a ranking and not the complete MICHELIN Guide"));
  assert.ok(llms.includes(`${SITE_BASE}itinerary/`));
  assert.ok(llms.includes(`${SITE_BASE}pt/itinerary/`));
  assert.ok(/itinerary/i.test(llms) && /PDF/.test(llms));
  for (const r of data.restaurants) assert.ok(llms.includes(r.name));
  assert.ok(existsSync(path.join(SITE, ".nojekyll")));
  assert.ok(existsSync(path.join(ROOT, ".github/workflows/pages.yml")));
});

check("built HTML: working tree output is current (rebuild is byte-identical)", () => {
  const temp = mkdtempSync(path.join(os.tmpdir(), "sp-restaurants-build-"));
  try {
    buildSite({ outDir: temp });
    for (const rel of ["index.html", "pt/index.html", "itinerary/index.html", "pt/itinerary/index.html", "restaurants.json", "llms.txt"]) {
      assert.equal(readText(path.join(temp, rel)), readText(path.join(SITE, rel)), `${rel} differs from a fresh build`);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

check("mutation: moving a star moves the card tier, carousel, JSON-LD, agent files and embedded itinerary data", () => {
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
    const itineraryHtml = readText(path.join(out, "itinerary/index.html"));
    const embedded = JSON.parse(itineraryHtml.match(/<script type="application\/json" id="restaurants-data">([\s\S]*?)<\/script>/)[1]);
    assert.equal(embedded.restaurants.find((r) => r.id === "picchi").stars, 2);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

check("fallback: missing photo and null fields do not break the build, omit toggle and links", () => {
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
    const slotBefore = html.slice(Math.max(0, html.indexOf(card[0]) - 120), html.indexOf(card[0]));
    assert.ok(slotBefore.includes("card-slot--no-photo"), "no-photo slot missing");
    assert.ok(!slotBefore.includes("sp-itinerary-toggle"), "toggle must not show over missing data");
    const itineraryHtml = readText(path.join(out, "itinerary/index.html"));
    assert.ok(itineraryHtml.includes("<sp-pdf-form"));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

await checkAsync("PDF: 10-restaurant English and Portuguese PDFs build, stay <=300 KB, A4, paginated whole entries, metadata and text", async () => {
  const temp = mkdtempSync(path.join(os.tmpdir(), "sp-restaurants-pdf-"));
  try {
    cpSync(path.join(SITE, "assets/vendor/pdf-lib.min.js"), path.join(temp, "pdf-lib.cjs"));
    cpSync(path.join(SITE, "assets/vendor/fontkit.umd.min.js"), path.join(temp, "fontkit.cjs"));
    const requireTemp = createRequire(path.join(temp, "loader.cjs"));
    const PDFLib = requireTemp(path.join(temp, "pdf-lib.cjs"));
    const fontkit = requireTemp(path.join(temp, "fontkit.cjs"));
    const fonts = {};
    for (const [key, file] of Object.entries({
      ubuntu400: "ubuntu-400.ttf",
      ubuntu700: "ubuntu-700.ttf",
      figtree400: "figtree-400.ttf",
      figtree500: "figtree-500.ttf",
      figtree700: "figtree-700.ttf",
    })) {
      fonts[key] = new Uint8Array(readFileSync(path.join(SITE, "assets/fonts/pdf", file)));
    }
    const palette = { paper: "#FFFFFF", primary: "#171717", secondary: "#4D4D4D", hairline: "#00000014", accent: "#B02525" };
    const withNotes = data.restaurants.map((r, index) => ({ ...r, note: index % 2 === 0 ? "Anniversary dinner" : "" }));
    const enResult = await buildPdfDocument({
      PDFLib,
      fontkit,
      fonts,
      payload: {
        locale: "en",
        title: "Land of Drizzle, March",
        name: "Marina Costa",
        dateISO: "2027-03-14",
        restaurants: withNotes,
        edition: data.edition,
        verifiedAt: data.verifiedAt,
        strings: en,
        palette,
      },
    });
    assert.ok(enResult.bytes.length <= 300 * 1024, `PDF is ${enResult.bytes.length} bytes > 300 KB`);
    assert.ok(enResult.pageCount >= 2, "10-restaurant PDF should paginate");
    assert.equal(enResult.filename, "sp-restaurants-itinerary-2027-03-14.pdf");
    const loaded = await PDFLib.PDFDocument.load(enResult.bytes);
    assert.equal(loaded.getPageCount(), enResult.pageCount);
    const page = loaded.getPage(0);
    assert.ok(Math.abs(page.getWidth() - 595.276) < 0.5 && Math.abs(page.getHeight() - 841.89) < 0.5, "not A4 portrait");
    assert.equal(loaded.getTitle(), "Land of Drizzle, March");
    assert.equal(loaded.getAuthor(), "Marina Costa");
    assert.ok(loaded.getCreationDate() instanceof Date);
    assert.ok(loaded.catalog.get(PDFLib.PDFName.of("Lang"))?.toString().includes("en"), "PDF language metadata missing");

    const ptResult = await buildPdfDocument({
      PDFLib,
      fontkit,
      fonts,
      payload: {
        locale: "pt-BR",
        title: "Terra da Garoa, março",
        name: "",
        dateISO: "2027-03-14",
        restaurants: data.restaurants.map((r) => ({ ...r, note: "Uma notação longa ".repeat(12).trim().slice(0, 200) })),
        edition: data.edition,
        verifiedAt: data.verifiedAt,
        strings: pt,
        palette,
      },
    });
    assert.ok(ptResult.bytes.length <= 300 * 1024, `PT PDF is ${ptResult.bytes.length} bytes > 300 KB`);
    assert.equal(ptResult.filename, "sp-restaurants-roteiro-2027-03-14.pdf");
    assert.equal(ptResult.pageCount, enResult.pageCount);
    const ptLoaded = await PDFLib.PDFDocument.load(ptResult.bytes);
    assert.equal(ptLoaded.getAuthor(), "SP Restaurants");
    assert.ok(ptLoaded.catalog.get(PDFLib.PDFName.of("Lang"))?.toString().includes("pt"), "PT PDF language metadata missing");

    const txt = runOptional("pdftotext", ["-layout", "-", "-"]);
    if (txt !== null) {
      const write = (name, bytes) => writeFileSync(path.join(temp, name), bytes);
      write("en.pdf", enResult.bytes);
      write("pt.pdf", ptResult.bytes);
      const enText = runOptional("pdftotext", ["-layout", path.join(temp, "en.pdf"), "-"]) || "";
      assert.ok(enText.includes("Land of Drizzle, March"));
      assert.ok(enText.includes("Prepared by Marina Costa"));
      assert.ok(enText.includes("Evvai"));
      assert.ok(enText.includes("D.O.M."));
      assert.ok(enText.includes("Anniversary dinner"));
      assert.ok(enText.includes("Page 1 of"));
      assert.ok(enText.includes("checked on December 18, 2026"));
      const evvaiIndex = enText.indexOf("Evvai");
      const tujuIndex = enText.indexOf("Tuju");
      const domIndex = enText.indexOf("D.O.M.");
      assert.ok(evvaiIndex > 0 && tujuIndex > evvaiIndex && domIndex > tujuIndex, "entry order not preserved in PDF");
      const ptText = runOptional("pdftotext", ["-layout", path.join(temp, "pt.pdf"), "-"]) || "";
      assert.ok(ptText.includes("Terra da Garoa, março"));
      assert.ok(ptText.includes("Preparada") === false);
      assert.ok(ptText.includes("Visita em 14 de março de 2027"));
      assert.ok(ptText.includes("Página 1 de"));
      assert.ok(ptText.includes("Evvai"));
      assert.ok(ptText.includes("Uma notação longa"));
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

await checkAsync("HTTP: all four pages, data files and every CSS url() target respond 200 over local HTTP", async () => {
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
    for (const page of ["/", "/pt/", "/itinerary/", "/pt/itinerary/", "/restaurants.json", "/llms.txt", "/assets/vendor/pdf-lib.min.js", "/assets/vendor/fontkit.umd.min.js", "/assets/fonts/pdf/figtree-500.ttf"]) {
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
