#!/usr/bin/env node
// Static site generator for SP Restaurants.
// All restaurant, changelog and interface copy comes from content/*.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SITE_BASE = process.env.SITE_BASE || "https://romuloguimaraesz.github.io/sp-restaurants/";

const LOCALES = [
  {
    code: "en",
    lang: "en",
    dir: "",
    prefix: "",
    ogLocale: "en_US",
    ogAlternate: "pt_BR",
    links: { en: "./", "pt-BR": "pt/" },
  },
  {
    code: "pt-BR",
    lang: "pt-BR",
    dir: "pt",
    prefix: "../",
    ogLocale: "pt_BR",
    ogAlternate: "en_US",
    links: { en: "../", "pt-BR": "./" },
  },
];

const TIERS = [
  { stars: 3, id: "tier-3", labelKey: "tiers.three" },
  { stars: 2, id: "tier-2", labelKey: "tiers.two" },
  { stars: 1, id: "tier-1", labelKey: "tiers.one" },
];

const THEME_MODES = ["system", "dark", "light"];
const LANGUAGE_ORDER = ["en", "pt-BR"];

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

export function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function fill(template, vars) {
  return String(template).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) =>
    Object.hasOwn(vars, key) ? String(vars[key]) : match,
  );
}

function urlFor(rel) {
  return new URL(rel.replace(/^\/+/, ""), SITE_BASE).href;
}

function absoluteImage(restaurant) {
  if (!restaurant.image?.src) return null;
  return urlFor(`assets/${restaurant.image.src}`);
}

function sortRestaurants(restaurants) {
  return [...restaurants].sort(
    (a, b) => Number(b.stars) - Number(a.stars) || Number(a.order) - Number(b.order) || String(a.name).localeCompare(String(b.name)),
  );
}

function imageWidths(imagesDir, id) {
  const dir = path.join(imagesDir, "responsive");
  if (!existsSync(dir)) return [];
  return [
    ...new Set(
      readdirSync(dir)
        .map((file) => file.match(new RegExp(`^${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-(\\d+)\\.avif$`)))
        .filter(Boolean)
        .map((m) => Number(m[1])),
    ),
  ].sort((a, b) => a - b);
}

function heroMarkup(template) {
  const match = String(template).match(/^(.*)\{highlight\}(.*)\{\/highlight\}(.*)$/s);
  if (!match) return esc(template);
  return `${esc(match[1])}<strong class="hero__highlight">${esc(match[2])}</strong>${esc(match[3])}`;
}

function splitTier(label) {
  const match = String(label).match(/^(\d+)\s+(.*)$/);
  return match ? { number: match[1], label: match[2] } : { number: "", label: String(label) };
}

function starsSr(stars, t) {
  if (Number(stars) === 1) return t["card.stars.sr.one"];
  return fill(t["card.stars.sr"], { n: stars });
}

function pictureMarkup(restaurant, ctx, tierStars, isFirst) {
  const { t, locale, prefix, imagesDir } = ctx;
  const image = restaurant.image;
  const widths = imageWidths(imagesDir, restaurant.id || path.basename(image.src, path.extname(image.src)));
  const alt = image.alt?.[locale.code] || image.alt?.en || restaurant.name;
  const sizes =
    tierStars === 1
      ? "(min-width: 1024px) 427px, (min-width: 640px) 46vw, calc(100vw - 80px)"
      : "(min-width: 768px) 1312px, calc(100vw - 80px)";
  const loading = isFirst ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"';
  const maxWidth = widths.length ? widths[widths.length - 1] : 500;
  const fallback = `${prefix}assets/${String(image.src).replace(/^\/+/, "")}`;
  const mediaBase = `${prefix}assets/images/responsive/${esc(restaurant.id)}`;

  let sources = "";
  if (widths.length) {
    const avif = widths.map((w) => `${mediaBase}-${w}.avif ${w}w`).join(", ");
    const webp = widths.map((w) => `${mediaBase}-${w}.webp ${w}w`).join(", ");
    sources =
      `<source type="image/avif" srcset="${avif}" sizes="${sizes}">` +
      `<source type="image/webp" srcset="${webp}" sizes="${sizes}">`;
  }

  return `<picture class="card__picture">${sources}<img class="card__image" src="${esc(fallback)}" alt="${esc(alt)}" width="${maxWidth}" height="${maxWidth}"${loading} decoding="async" onerror="this.closest('.card').classList.add('card--no-photo'); this.remove();"></picture>`;
}

function renderCard(restaurant, ctx, tierStars) {
  const { t, locale } = ctx;
  const isFirst = !ctx.firstCardTaken.value;
  if (isFirst) ctx.firstCardTaken.value = true;

  const name = restaurant.name;
  const titleId = `card-${String(restaurant.id).replace(/[^a-zA-Z0-9_-]/g, "-")}-title`;
  const cuisine = restaurant.cuisine?.[locale.code] || restaurant.cuisine?.en || null;
  const level = Number.isInteger(restaurant.priceLevel) && restaurant.priceLevel >= 1 && restaurant.priceLevel <= 4 ? restaurant.priceLevel : null;
  const website = typeof restaurant.website === "string" && restaurant.website.trim() ? restaurant.website.trim() : null;
  const credit = restaurant.image?.credit || null;
  const hasImage = Boolean(restaurant.image?.src);
  const classes = ["card", tierStars === 1 ? "card--small" : "card--large"];
  if (!hasImage) classes.push("card--no-photo");

  const price = level
    ? `<span class="card__price"><span aria-hidden="true">${"$".repeat(level)}</span><span class="sr-only">${esc(fill(t["card.price.sr"], { n: level }))}</span></span>`
    : "";
  const link = website
    ? `<a class="card__link" href="${esc(website)}" target="_blank" rel="noopener" aria-label="${esc(fill(t["card.website.sr"], { name }))}">${esc(t["card.website"])}</a>`
    : "";
  const extra = price || link
    ? `<span class="card__meta-extra"><span class="card__meta-extra-inner">${price}${link}</span></span>`
    : "";
  const metaClasses = ["card__meta"];
  if (!cuisine) metaClasses.push("card__meta--extra-only");
  const meta = cuisine || extra
    ? `<div class="${metaClasses.join(" ")}">${cuisine ? `<p class="card__cuisine">${esc(cuisine)}</p>` : ""}${extra}</div>`
    : "";

  const address = restaurant.address ? `<p class="card__address">${esc(restaurant.address)}</p>` : "";
  const creditLine = hasImage && credit
    ? `<p class="card__credit">${esc(fill(t["card.credit"], { credit }))}</p>`
    : "";
  const hasDetails = Boolean(address || creditLine);
  const details = hasDetails
    ? `<div class="card__details"><div class="card__details-inner">${address}${creditLine}</div></div>`
    : "";

  const media = hasImage
    ? `<div class="card__media">${pictureMarkup(restaurant, ctx, tierStars, isFirst)}<div class="card__overlay" aria-hidden="true"></div></div>`
    : "";

  return `<article class="${classes.join(" ")}" tabindex="0" aria-labelledby="${titleId}" data-card>${media}<div class="card__content"><h3 class="card__name" id="${titleId}">${esc(name)}</h3>${meta}${details}</div></article>`;
}

function renderCarousel(tier, items, ctx) {
  const { t, prefix } = ctx;
  const type = tier.stars === 1 ? "carousel--small" : "carousel--large";
  const trackId = `tier-${tier.stars}-track`;
  const statusId = `tier-${tier.stars}-status`;
  const slides = items
    .map((restaurant) => `<li class="carousel__slide">${renderCard(restaurant, ctx, tier.stars)}</li>`)
    .join("");

  return `<div class="carousel ${type}" data-carousel data-tier="${tier.stars}" role="region" aria-roledescription="carousel" aria-labelledby="${tier.id}-title">
  <ul class="carousel__track" id="${trackId}" data-carousel-track>${slides}</ul>
  <button type="button" class="carousel__arrow carousel__arrow--prev" data-carousel-prev aria-controls="${trackId}" aria-label="${esc(t["carousel.prev"])}" hidden>
    <img class="carousel__arrow-icon carousel__arrow-icon--prev" src="${prefix}assets/svg/chevron.svg" alt="" width="18" height="26" aria-hidden="true">
  </button>
  <button type="button" class="carousel__arrow carousel__arrow--next" data-carousel-next aria-controls="${trackId}" aria-label="${esc(t["carousel.next"])}">
    <img class="carousel__arrow-icon carousel__arrow-icon--next" src="${prefix}assets/svg/chevron.svg" alt="" width="18" height="26" aria-hidden="true">
  </button>
  <p class="sr-only" id="${statusId}" aria-live="polite" data-carousel-status></p>
</div>`;
}

function renderTier(tier, items, ctx) {
  const { t } = ctx;
  const tierLabel = t[tier.labelKey];
  const single = items.length <= 1;
  const inner = single
    ? `<div class="tier__single">${items.map((restaurant) => renderCard(restaurant, ctx, tier.stars)).join("")}</div>`
    : renderCarousel(tier, items, ctx);

  return `<section class="tier tier--${tier.stars}" id="${tier.id}" data-tier-section="${tier.stars}" aria-labelledby="${tier.id}-title">
  <h2 class="sr-only" id="${tier.id}-title">${esc(tierLabel)}</h2>
  <p class="sr-only">${esc(starsSr(tier.stars, t))}</p>
  ${inner}
</section>`;
}

function buildJsonLd(sorted, t, canonicalUrl, lang) {
  const items = sorted.map((restaurant, index) => {
    const localizedCuisine = restaurant.cuisine?.[lang] || restaurant.cuisine?.en || null;
    const level = Number.isInteger(restaurant.priceLevel) && restaurant.priceLevel >= 1 && restaurant.priceLevel <= 4 ? restaurant.priceLevel : null;
    const website = typeof restaurant.website === "string" && restaurant.website.trim() ? restaurant.website.trim() : null;
    const image = absoluteImage(restaurant);
    const venueUrl = website || restaurant.sourceUrl || canonicalUrl;
    const item = {
      "@type": "Restaurant",
      name: restaurant.name,
      url: venueUrl,
      award: starsSr(restaurant.stars, t),
    };
    if (localizedCuisine) item.servesCuisine = localizedCuisine;
    if (level) item.priceRange = "$".repeat(level);
    if (restaurant.address) item.address = restaurant.address;
    if (image) item.image = image;
    if (restaurant.sourceUrl) item.sameAs = restaurant.sourceUrl;
    return { "@type": "ListItem", position: index + 1, item };
  });

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t["meta.title"],
    description: t["meta.description"],
    inLanguage: lang,
    numberOfItems: items.length,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    itemListElement: items,
  };
}

function earlyHeadScript() {
  return `(function(){var d=document.documentElement,m="dark";try{var s=localStorage.getItem("sp-restaurants-theme");if(s==="light"||s==="system"||s==="dark"){m=s==="system"?(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):s}}catch(e){}d.setAttribute("data-theme",m);var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;var off=(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)||Boolean(c&&c.saveData);if(off){d.setAttribute("data-video","off")}})();`;
}

function noscriptStyles() {
  return `<noscript><style>.video-toggle{display:none !important}.carousel__arrow{display:none !important}.tier{height:auto !important}.carousel{height:auto !important}.carousel__track{display:flex;flex-wrap:wrap;gap:16px;height:auto !important;transform:none !important}.carousel__slide{flex:1 1 100% !important;width:100% !important}.carousel__slide .card{width:100% !important}</style></noscript>`;
}

function buildFooterSelectors(t, locale) {
  const languageLabels = t["footer.language"];
  const themeLabels = t["footer.theme"];
  const languageButtons = LANGUAGE_ORDER.map((code, index) => {
    const current = code === locale.code;
    const href = locale.links[code];
    return `<button type="button" class="footer-option" data-language="${code}" data-href="${esc(href)}" aria-pressed="${current ? "true" : "false"}">${esc(languageLabels[index])}</button>`;
  }).join("");

  const themeButtons = THEME_MODES.map((mode, index) => {
    const current = mode === "dark";
    return `<button type="button" class="footer-option" data-theme-mode="${mode}" aria-pressed="${current ? "true" : "false"}">${esc(themeLabels[index])}</button>`;
  }).join("");

  return { languageButtons, themeButtons };
}

function latestChangelog(changelog) {
  const entries = Array.isArray(changelog?.entries) ? [...changelog.entries] : [];
  entries.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return entries[0] || null;
}

function buildPage({ locale, t, sorted, changelogEntry, ctx }) {
  const { prefix, lang, dir } = locale;
  const canonical = urlFor(dir ? `${dir}/` : "");
  const enUrl = urlFor("");
  const ptUrl = urlFor("pt/");
  const ogImage = urlFor("assets/images/og.jpg");
  const brand = t.brand;
  const heroTitle = heroMarkup(t["hero.h1"]);
  const skip = esc(t["a11y.skip"]);
  const changelogLine = changelogEntry
    ? fill(t["footer.changelog"], { entry: `${changelogEntry.date} — ${changelogEntry[locale.code] || changelogEntry.en}` })
    : "";
  const { languageButtons, themeButtons } = buildFooterSelectors(t, locale);
  const jsonLd = buildJsonLd(sorted, t, canonical, lang);

  const tierNav = TIERS.map((tier) => {
    const parts = splitTier(t[tier.labelKey]);
    const current = tier.stars === 3;
    return `<button type="button" class="tier-tab" data-tier-target="${tier.id}"${current ? ' aria-current="true"' : ""}><span class="tier-tab__number">${esc(parts.number)}</span> <span class="tier-tab__label"><span class="tier-tab__label-text">${esc(parts.label)}</span></span></button>`;
  }).join("");

  const sections = TIERS.map((tier) => {
    const items = sorted.filter((restaurant) => Number(restaurant.stars) === tier.stars);
    return renderTier(tier, items, ctx);
  }).join("\n");

  const i18n = JSON.stringify(t).replaceAll("<", "\\u003c");
  const fontFiles = ["ubuntu-400", "ubuntu-700", "figtree-400", "figtree-500", "figtree-700"];

  return `<!doctype html>
<html lang="${lang}" data-theme="dark" data-video="on">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t["meta.title"])}</title>
<meta name="description" content="${esc(t["meta.description"])}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${enUrl}">
<link rel="alternate" hreflang="pt-BR" href="${ptUrl}">
<link rel="alternate" hreflang="x-default" href="${enUrl}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(brand)}">
<meta property="og:title" content="${esc(t["meta.title"])}">
<meta property="og:description" content="${esc(t["meta.description"])}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:locale" content="${locale.ogLocale}">
<meta property="og:locale:alternate" content="${locale.ogAlternate}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t["meta.title"])}">
<meta name="twitter:description" content="${esc(t["meta.description"])}">
<meta name="twitter:image" content="${ogImage}">
<script>${earlyHeadScript()}</script>
${fontFiles.map((file) => `<link rel="preload" href="${prefix}assets/fonts/${file}.woff2" as="font" type="font/woff2" crossorigin>`).join("\n")}
<link rel="stylesheet" href="${prefix}assets/css/styles.css">
${noscriptStyles()}
<script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll("<", "\\u003c")}</script>
</head>
<body>
<a class="skip-link" href="#main-content">${skip}</a>
<div class="page">
<header class="hero">
  <button type="button" class="video-toggle" data-video-toggle aria-controls="hero-video" aria-label="${esc(t["video.pause"])}">
    <svg class="video-toggle__icon video-toggle__icon--pause" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M9 7v10M15 7v10" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>
    <svg class="video-toggle__icon video-toggle__icon--play" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M9 7l8 5-8 5V7z" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter"/></svg>
  </button>
  <div class="brand-hero">
    <div class="brand-mark">
      <svg class="brand-mark__hex" width="46" height="52" viewBox="0 0 46 52" fill="none" aria-hidden="true" focusable="false"><path d="M23 1.5 44 13.5v25L23 50.5 2 38.5v-25L23 1.5Z" stroke="currentColor" stroke-width="1"/></svg>
      <span class="brand-wordmark">${esc(brand)}</span>
    </div>
    <span class="brand-divider" aria-hidden="true"></span>
    <h1 class="hero-title">${heroTitle}</h1>
  </div>
  <img class="hero__poster" src="${prefix}assets/video/drizzle-poster.jpg" alt="" aria-hidden="true" width="1312" height="328" decoding="async">
  <video class="hero__video" id="hero-video" muted loop playsinline preload="none" poster="${prefix}assets/video/drizzle-poster.jpg" aria-label="${esc(t["video.label"])}" width="1312" height="328">
    <track kind="captions" src="${prefix}assets/video/drizzle-captions.vtt" srclang="${lang}">
    <source data-src="${prefix}assets/video/drizzle.mp4" type="video/mp4">
  </video>
</header>
<nav class="tier-nav">
  ${tierNav}
</nav>
<main id="main-content" tabindex="-1">
${sections}
</main>
<footer class="site-footer">
  <div class="footer-selector footer-selector--language">
    ${languageButtons}
  </div>
  <div class="footer-selector footer-selector--theme">
    ${themeButtons}
  </div>
  <p class="footer-disclaimer">${esc(t["footer.disclaimer"])}</p>
  ${changelogLine ? `<p class="footer-changelog">${esc(changelogLine)}</p>` : ""}
</footer>
</div>
<script type="application/json" id="i18n-data">${i18n}</script>
<script src="${prefix}assets/js/main.js" defer></script>
</body>
</html>
`;
}

function buildLlms({ sorted, en, data }) {
  const base = SITE_BASE;
  const byStar = (stars) => sorted.filter((restaurant) => Number(restaurant.stars) === stars);
  const lines = [];
  lines.push("# SP Restaurants");
  lines.push("");
  lines.push(`> ${en["meta.description"]} This is a personal Top 10 selection, not a ranking and not the complete MICHELIN Guide.`);
  lines.push("");
  lines.push("Independent project with no affiliation to Michelin. MICHELIN is a trademark of its owners.");
  lines.push("");
  lines.push("## Pages and data");
  lines.push("");
  lines.push(`- English page: ${base}`);
  lines.push(`- Página em português: ${urlFor("pt/")}`);
  lines.push(`- Machine-readable data: ${urlFor("restaurants.json")} (site path under base: /restaurants.json)`);
  lines.push(`- Open Graph image: ${urlFor("assets/images/og.jpg")}`);
  lines.push("");
  lines.push("## Edition and verification");
  lines.push("");
  lines.push(`- Edition: ${data.edition}`);
  lines.push(`- Edition date: ${data.editionDate}`);
  lines.push(`- Data verified: ${data.verifiedAt}`);
  lines.push(`- Restaurants: ${sorted.length}`);
  lines.push("");
  lines.push("## Restaurants");
  lines.push("");
  for (const tier of TIERS) {
    const items = byStar(tier.stars);
    lines.push(`### ${starsSr(tier.stars, en)}`);
    lines.push("");
    for (const restaurant of items) {
      const cuisine = restaurant.cuisine?.en || "";
      const price = Number.isInteger(restaurant.priceLevel) ? "$".repeat(restaurant.priceLevel) : "n/a";
      const website = restaurant.website || "n/a";
      const credit = restaurant.image?.credit || "n/a";
      const source = restaurant.sourceUrl || "n/a";
      lines.push(
        `- ${restaurant.name} — ${cuisine}; ${price}; website: ${website}; address: ${restaurant.address || "n/a"}; photo: ${credit}; source: ${source}`,
      );
    }
    lines.push("");
  }
  lines.push("## Data model");
  lines.push("");
  lines.push("restaurants.json contains edition, editionDate, verifiedAt and restaurants[]. Required restaurant fields are id, name, stars and order; the other fields may be null. Localized fields are objects with en and pt-BR values; image.alt is also localized. All image.licensed values are false: photo authorization is not registered.");
  lines.push("");
  lines.push("## Notes");
  lines.push("");
  lines.push(`- ${en["footer.disclaimer"]}`);
  lines.push("- Stars are stored as the number of MICHELIN stars (1, 2 or 3); the page groups restaurants by stars and then by their order field.");
  lines.push("- Changing a restaurant's stars in content/restaurants.json and rebuilding moves it to that tier and updates this file, restaurants.json, the page and its JSON-LD.");
  lines.push("- Interface copy lives in content/en.json and content/pt-BR.json.");
  lines.push("- Photo credits and the non-affiliation notice are required.");
  lines.push("");
  return lines.join("\n");
}

export function buildSite({
  contentDir = path.join(ROOT, "content"),
  outDir = path.join(ROOT, "site"),
  imagesDir = path.join(ROOT, "site/assets/images"),
} = {}) {
  const data = readJson(path.join(contentDir, "restaurants.json"));
  const changelog = readJson(path.join(contentDir, "changelog.json"));
  const translations = Object.fromEntries(LOCALES.map((locale) => [locale.code, readJson(path.join(contentDir, `${locale.code}.json`))]));
  const assetImagesDir = imagesDir;

  const restaurants = Array.isArray(data.restaurants) ? data.restaurants : [];
  const sorted = sortRestaurants(restaurants);
  const changelogEntry = latestChangelog(changelog);

  mkdirSync(outDir, { recursive: true });
  for (const locale of LOCALES) {
    const ctx = {
      t: translations[locale.code],
      locale,
      prefix: locale.prefix,
      imagesDir: assetImagesDir,
      firstCardTaken: { value: false },
    };
    const html = buildPage({
      locale,
      t: translations[locale.code],
      sorted,
      changelogEntry,
      ctx,
    });
    const targetDir = locale.dir ? path.join(outDir, locale.dir) : outDir;
    mkdirSync(targetDir, { recursive: true });
    writeFileSync(path.join(targetDir, "index.html"), html);
  }

  writeFileSync(path.join(outDir, ".nojekyll"), "");
  writeFileSync(path.join(outDir, "restaurants.json"), `${JSON.stringify(data, null, 2)}\n`);
  writeFileSync(
    path.join(outDir, "llms.txt"),
    buildLlms({ sorted, en: translations.en, data }),
  );

  return { locales: LOCALES.map((l) => l.code), restaurants: sorted.length, outDir };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (name) => {
    const index = process.argv.indexOf(name);
    return index >= 0 ? process.argv[index + 1] : undefined;
  };
  const result = buildSite({
    contentDir: arg("--content") ? path.resolve(arg("--content")) : undefined,
    outDir: arg("--out") ? path.resolve(arg("--out")) : undefined,
  });
  console.log(`built ${result.locales.join(", ")} · ${result.restaurants} restaurants → ${path.relative(ROOT, result.outDir)}`);
}
