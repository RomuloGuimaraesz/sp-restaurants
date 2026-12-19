#!/usr/bin/env node
// Static site generator for SP Restaurants.
// All restaurant, changelog and interface copy comes from content/*.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SITE_BASE = process.env.SITE_BASE || "https://romuloguimaraesz.github.io/sp-restaurants/";

const LOCALE_DEFS = [
  {
    code: "en",
    lang: "en",
    ogLocale: "en_US",
    ogAlternate: "pt_BR",
    dirs: { entry: "", itinerary: "itinerary" },
  },
  {
    code: "pt-BR",
    lang: "pt-BR",
    ogLocale: "pt_BR",
    ogAlternate: "en_US",
    dirs: { entry: "pt", itinerary: "pt/itinerary" },
  },
];

const SCREENS = ["entry", "itinerary"];

const TIERS = [
  { stars: 3, id: "tier-3", labelKey: "tiers.three" },
  { stars: 2, id: "tier-2", labelKey: "tiers.two" },
  { stars: 1, id: "tier-1", labelKey: "tiers.one" },
];

const THEME_MODES = ["system", "dark", "light"];
const LANGUAGE_ORDER = ["en", "pt-BR"];

const ICON_PATHS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  grip: '<circle cx="9" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="17" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="17" r="1" fill="currentColor" stroke="none"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v6M12 16.5v.01"/>',
  "arrow-left": '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  spinner: '<path d="M12 3a9 9 0 1 0 9 9"/>',
  file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
  filter: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><path d="M15 6v4M9 14v4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8v.01M12 11v5"/>',
  success: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>',
  warning: '<path d="M12 4.5 21 19.5H3z"/><path d="M12 10v4.5M12 17v.01"/>',
};

function icon(name, className = "", size = 24) {
  return `<svg class="icon${className ? ` ${className}` : ""}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false">${ICON_PATHS[name] || ""}</svg>`;
}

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

function relFrom(fromDir, toDir) {
  if (fromDir === toDir) return "./";
  const fromParts = fromDir ? fromDir.split("/") : [];
  const toParts = toDir ? toDir.split("/") : [];
  let common = 0;
  while (common < fromParts.length && common < toParts.length && fromParts[common] === toParts[common]) common += 1;
  const up = Array(fromParts.length - common).fill("..");
  const down = toParts.slice(common);
  const rel = [...up, ...down].join("/");
  return rel ? `${rel}/` : "./";
}

function urlFor(rel) {
  return new URL(rel.replace(/^\/+/, ""), SITE_BASE).href;
}

function pageConfig(localeDef, screen) {
  const dir = localeDef.dirs[screen];
  const prefix = "../".repeat(dir ? dir.split("/").length : 0);
  const links = {
    entry: relFrom(dir, ""),
    entryPt: relFrom(dir, "pt"),
    itinerary: relFrom(dir, "itinerary"),
    itineraryPt: relFrom(dir, "pt/itinerary"),
  };
  const languageHrefs = screen === "entry"
    ? { en: links.entry, "pt-BR": links.entryPt }
    : { en: links.itinerary, "pt-BR": links.itineraryPt };
  const enDir = screen === "entry" ? "" : "itinerary";
  const ptDir = screen === "entry" ? "pt" : "pt/itinerary";
  return {
    ...localeDef,
    screen,
    dir,
    prefix,
    assets: `${prefix}assets/`,
    links,
    languageHrefs,
    counterHref: localeDef.code === "en" ? links.itinerary : links.itineraryPt,
    backHref: localeDef.code === "en" ? links.entry : links.entryPt,
    canonical: urlFor(dir ? `${dir}/` : ""),
    enUrl: urlFor(enDir ? `${enDir}/` : ""),
    ptUrl: urlFor(`${ptDir}/`),
  };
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

function brandTitleMarkup(template) {
  const match = String(template).match(/^(.*)\{highlight\}(.*)\{\/highlight\}(.*)$/s);
  if (!match) return esc(template);
  const before = match[1];
  const split = before.match(/^(.*\S) (in the|na) $/);
  const beforeHtml = split ? `${esc(split[1])} <br>${esc(split[2])} ` : esc(before);
  return `${beforeHtml}<strong class="hero__highlight">${esc(match[2])}</strong>${esc(match[3])}`;
}

function splitTier(label) {
  const match = String(label).match(/^(\d+)\s+(.*)$/);
  return match ? { number: match[1], label: match[2] } : { number: "", label: String(label) };
}

function starsSr(stars, t) {
  if (Number(stars) === 1) return t["card.stars.sr.one"];
  return fill(t["card.stars.sr"], { n: stars });
}

function countLabel(t, n) {
  if (Number(n) === 1 && t["itinerary.count.one"]) return t["itinerary.count.one"];
  return fill(t["itinerary.count"], { n });
}

const AREA_VALUES = ["jardins", "pinheiros", "jardim-paulistano", "paraiso"];
const PRICE_VALUES = [3, 4];

function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function filterOptions(restaurants, t, localeCode) {
  const cuisines = [];
  const seen = new Set();
  for (const restaurant of restaurants) {
    const en = restaurant.cuisine?.en || null;
    if (!en) continue;
    const value = slugify(en);
    if (!value || seen.has(value)) continue;
    seen.add(value);
    const localized =
      localeCode === "pt-BR"
        ? restaurant.cuisine?.["pt-BR"] || restaurant.cuisine?.en || en
        : restaurant.cuisine?.en || en;
    cuisines.push({ value, label: localized });
  }
  const prices = PRICE_VALUES.map((level) => ({ value: String(level), label: "$".repeat(level) }));
  const areas = AREA_VALUES.map((value) => ({ value, label: t[`area.${value}`] || value }));
  return { cuisine: cuisines, price: prices, area: areas };
}

function filterAttrs(restaurant) {
  const cuisine = restaurant.cuisine?.en ? slugify(restaurant.cuisine.en) : "";
  const price =
    Number.isInteger(restaurant.priceLevel) && restaurant.priceLevel >= 1 && restaurant.priceLevel <= 4
      ? String(restaurant.priceLevel)
      : "";
  const area = typeof restaurant.area === "string" ? restaurant.area : "";
  return ` data-filter-item data-cuisine="${esc(cuisine)}" data-price="${esc(price)}" data-area="${esc(area)}"`;
}

const TONE_ICON = { info: "info", success: "success", warning: "warning", danger: "alert" };

function statusMessage({ tone, layout, role, title, body = "", action = null, close = null, attrs = "", className = "", iconName = TONE_ICON[tone] }) {
  const roleAttr = role ? ` role="${role}"` : "";
  const actionMarkup = action
    ? `<button type="button" class="status-message__action"${action.attrs || ""}>${esc(action.label)}</button>`
    : "";
  const closeMarkup = close
    ? `<button type="button" class="status-message__close"${close.attrs || ""} aria-label="${esc(close.label)}">${icon("close", "", 16)}</button>`
    : "";
  const bodyMarkup = body ? `<p class="status-message__body">${esc(body)}</p>` : "";
  return `<div class="status-message status-message--${layout} status-message--${tone}${className ? ` ${className}` : ""}"${roleAttr}${attrs}>
  <span class="status-message__bar" aria-hidden="true"></span>
  <span class="status-message__icon" aria-hidden="true">${icon(iconName, "", 20)}</span>
  <div class="status-message__text">
    <p class="status-message__title">${esc(title)}</p>
    ${bodyMarkup}
  </div>
  ${actionMarkup}
  ${closeMarkup}
</div>`;
}

function renderFilterToggle(t) {
  const sr = fill(t["filters.toggle.sr"], { n: 0 });
  return `<button type="button" class="filter-toggle" data-filter-toggle aria-expanded="false" aria-controls="filter-panel filter-sheet" aria-label="${esc(sr)}">
    ${icon("filter", "filter-toggle__icon", 20)}
    <span class="filter-toggle__label">${esc(t["filters.toggle"])}</span>
    <span class="filter-toggle__count" data-filter-count hidden>0</span>
  </button>`;
}

function renderFilterGroup(group, label, options, idPrefix, scope) {
  const groupId = `${idPrefix}-${group}-label`;
  const chips = options
    .map(
      (option) =>
        `<button type="button" class="filter-chip" data-filter-group="${group}" data-filter-value="${esc(option.value)}" data-filter-scope="${scope}" aria-pressed="false"><span class="filter-chip__check" aria-hidden="true">${icon("check", "", 16)}</span><span class="filter-chip__label">${esc(option.label)}</span></button>`,
    )
    .join("");
  return `<div class="filter-group" role="group" aria-labelledby="${groupId}">
        <p class="filter-group__label" id="${groupId}">${esc(label)}</p>
        <div class="filter-chips">${chips}</div>
      </div>`;
}

function renderFilterGroups(options, idPrefix, scope, t) {
  const groups = [
    ["cuisine", t["filters.cuisine"]],
    ["price", t["filters.price"]],
    ["area", t["filters.area"]],
  ];
  return `<div class="filter-groups${scope === "sheet" ? " filter-groups--sheet" : ""}">
      ${groups.map(([group, label]) => renderFilterGroup(group, label, options[group], idPrefix, scope)).join("\n      ")}
    </div>`;
}

function renderActiveFilters(t) {
  return `<div class="active-filters" data-active-filters hidden>
  <span class="active-filters__count" data-active-count></span>
  <div class="active-filters__tags" data-active-tags></div>
  <button type="button" class="clear-link" data-active-clear data-clear-filters>${esc(t["filters.clear"])}</button>
</div>`;
}

function renderFilterPanel(t, options, total) {
  const count = fill(t["filters.showing.restaurants"], { n: total, total });
  return `<div class="filter-panel" id="filter-panel" data-filter-panel hidden>
  ${renderFilterGroups(options, "filter", "panel", t)}
  <div class="panel-footer">
    <p class="filter-panel__count" data-panel-count>${esc(count)}</p>
    <button type="button" class="clear-link" data-panel-clear data-clear-filters hidden>${esc(t["filters.clear"])}</button>
  </div>
</div>`;
}

function renderFilterSheet(t, options, total) {
  const applyLabel = fill(t["filters.apply"], { n: total });
  return `<div class="filter-sheet-layer" data-filter-sheet-layer hidden>
  <div class="filter-sheet__scrim" data-filter-sheet-scrim aria-hidden="true"></div>
  <div class="filter-sheet" id="filter-sheet" role="dialog" aria-modal="true" aria-labelledby="filter-sheet-title" data-filter-sheet>
    <span class="filter-sheet__grip" aria-hidden="true"></span>
    <div class="filter-sheet__header">
      <p class="filter-sheet__title" id="filter-sheet-title">${esc(t["filters.toggle"])}</p>
      <button type="button" class="filter-sheet__close" data-filter-sheet-close aria-label="${esc(t["filters.close.sr"])}">${icon("close", "", 24)}</button>
    </div>
    ${renderFilterGroups(options, "sheet-filter", "sheet", t)}
    <div class="filter-sheet__footer">
      <button type="button" class="clear-link" data-sheet-clear data-clear-filters hidden>${esc(t["filters.clear"])}</button>
      <button type="button" class="button button--primary filter-sheet__apply" data-sheet-apply>${esc(applyLabel)}</button>
    </div>
  </div>
</div>`;
}

function renderNoResults(t) {
  return `<div class="no-results" data-no-results hidden>
    <p class="no-results__title">${esc(t["filters.none.title"])}</p>
    <p class="no-results__body">${esc(t["filters.none.body"])}</p>
    <span class="no-results__spacer" aria-hidden="true"></span>
    <button type="button" class="clear-link" data-clear-filters>${esc(t["filters.clear"])}</button>
  </div>`;
}

function renderFilterToast(t, total) {
  return statusMessage({
    tone: "info",
    layout: "toast",
    role: "status",
    title: t["toast.filtersCleared"],
    body: fill(t["toast.filtersCleared.body"], { total }),
    action: { label: t["itinerary.undo"], attrs: " data-filter-toast-undo" },
    close: { label: t["message.close.sr"], attrs: " data-filter-toast-close" },
    attrs: " data-filter-toast hidden",
    className: "filter-toast",
  });
}

function renderStorageBanner(t) {
  return statusMessage({
    tone: "warning",
    layout: "banner",
    role: "status",
    title: t["banner.storage.title"],
    body: t["banner.storage.body"],
    close: { label: t["message.close.sr"], attrs: " data-storage-banner-close" },
    attrs: " data-storage-banner hidden",
    className: "storage-banner",
  });
}

function pictureMarkup(restaurant, ctx, tierStars, isFirst) {
  const { t, locale, assets, imagesDir } = ctx;
  const image = restaurant.image;
  const widths = imageWidths(imagesDir, restaurant.id || path.basename(image.src, path.extname(image.src)));
  const alt = image.alt?.[locale.code] || image.alt?.en || restaurant.name;
  const sizes =
    tierStars === 1
      ? "(min-width: 1024px) 427px, (min-width: 640px) 46vw, calc(100vw - 80px)"
      : "(min-width: 768px) 1312px, calc(100vw - 80px)";
  const loading = isFirst ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"';
  const maxWidth = widths.length ? widths[widths.length - 1] : 500;
  const fallback = `${assets}${String(image.src).replace(/^\/+/, "")}`;
  const mediaBase = `${assets}images/responsive/${esc(restaurant.id)}`;

  let sources = "";
  if (widths.length) {
    const avif = widths.map((w) => `${mediaBase}-${w}.avif ${w}w`).join(", ");
    const webp = widths.map((w) => `${mediaBase}-${w}.webp ${w}w`).join(", ");
    sources =
      `<source type="image/avif" srcset="${avif}" sizes="${sizes}">` +
      `<source type="image/webp" srcset="${webp}" sizes="${sizes}">`;
  }

  return `<picture class="card__picture">${sources}<img class="card__image" src="${esc(fallback)}" alt="${esc(alt)}" width="${maxWidth}" height="${maxWidth}"${loading} decoding="async" onerror="this.closest('.card').classList.add('card--no-photo'); var s=this.closest('.card-slot'); if(s)s.classList.add('card-slot--no-photo'); this.remove();"></picture>`;
}

function renderCard(restaurant, ctx, tierStars) {
  const { t, locale } = ctx;
  const isFirst = !ctx.firstCardTaken.value;
  if (isFirst) ctx.firstCardTaken.value = true;

  const name = restaurant.name;
  const safeId = String(restaurant.id).replace(/[^a-zA-Z0-9_-]/g, "-");
  const titleId = `card-${safeId}-title`;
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

  const toggle = hasImage
    ? `<sp-itinerary-toggle data-restaurant-id="${esc(restaurant.id)}" data-restaurant-name="${esc(name)}"></sp-itinerary-toggle>`
    : "";

  return `<div class="card-slot${hasImage ? "" : " card-slot--no-photo"}">${toggle}<article class="${classes.join(" ")}" tabindex="0" aria-labelledby="${titleId}" data-card>${media}<div class="card__content"><h3 class="card__name" id="${titleId}">${esc(name)}</h3>${meta}${details}</div></article></div>`;
}

function renderCarousel(tier, items, ctx) {
  const { t, assets } = ctx;
  const type = tier.stars === 1 ? "carousel--small" : "carousel--large";
  const trackId = `tier-${tier.stars}-track`;
  const statusId = `tier-${tier.stars}-status`;
  const slides = items
    .map((restaurant) => `<li class="carousel__slide"${filterAttrs(restaurant)}>${renderCard(restaurant, ctx, tier.stars)}</li>`)
    .join("");

  return `<div class="carousel ${type}" data-carousel data-tier="${tier.stars}" data-tier-content role="region" aria-roledescription="carousel" aria-labelledby="${tier.id}-title">
  <ul class="carousel__track" id="${trackId}" data-carousel-track>${slides}</ul>
  <button type="button" class="carousel__arrow carousel__arrow--prev" data-carousel-prev aria-controls="${trackId}" aria-label="${esc(t["carousel.prev"])}" hidden>
    <img class="carousel__arrow-icon carousel__arrow-icon--prev" src="${assets}svg/chevron.svg" alt="" width="18" height="26" aria-hidden="true">
  </button>
  <button type="button" class="carousel__arrow carousel__arrow--next" data-carousel-next aria-controls="${trackId}" aria-label="${esc(t["carousel.next"])}">
    <img class="carousel__arrow-icon carousel__arrow-icon--next" src="${assets}svg/chevron.svg" alt="" width="18" height="26" aria-hidden="true">
  </button>
  <p class="sr-only" id="${statusId}" aria-live="polite" data-carousel-status></p>
</div>`;
}

function renderTier(tier, items, ctx) {
  const { t } = ctx;
  const tierLabel = t[tier.labelKey];
  const single = items.length <= 1;
  const inner = single
    ? `<div class="tier__single" data-tier-content${items[0] ? filterAttrs(items[0]) : ""}>${items.map((restaurant) => renderCard(restaurant, ctx, tier.stars)).join("")}</div>`
    : renderCarousel(tier, items, ctx);

  return `<section class="tier tier--${tier.stars}" id="${tier.id}" data-tier-section="${tier.stars}" aria-labelledby="${tier.id}-title">
  <h2 class="sr-only" id="${tier.id}-title">${esc(tierLabel)}</h2>
  <p class="sr-only">${esc(starsSr(tier.stars, t))}</p>
  ${inner}
  <div class="tier-empty" data-tier-empty hidden>${esc(t["filters.tierEmpty"])}</div>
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

function buildFooterSelectors(t, config) {
  const languageLabels = t["footer.language"];
  const themeLabels = t["footer.theme"];
  const languageButtons = LANGUAGE_ORDER.map((code, index) => {
    const current = code === config.code;
    const href = config.languageHrefs[code];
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
  if (!entries.length) return null;
  const latestDate = entries.reduce((max, entry) => (String(entry.date) > max ? String(entry.date) : max), String(entries[0].date));
  const sameDate = entries.filter((entry) => String(entry.date) === latestDate);
  return sameDate[sameDate.length - 1];
}

function renderFooter(t, config, changelogEntry) {
  const changelogLine = changelogEntry
    ? fill(t["footer.changelog"], { entry: `${changelogEntry.date} — ${changelogEntry[config.code] || changelogEntry.en}` })
    : "";
  const { languageButtons, themeButtons } = buildFooterSelectors(t, config);
  return `<footer class="site-footer">
  <div class="footer-selector footer-selector--language">
    ${languageButtons}
  </div>
  <div class="footer-selector footer-selector--theme">
    ${themeButtons}
  </div>
  <p class="footer-disclaimer">${esc(t["footer.disclaimer"])}</p>
  ${changelogLine ? `<p class="footer-changelog">${esc(changelogLine)}</p>` : ""}
</footer>`;
}

function brandMarkup(t) {
  return `<div class="brand-mark">
      <svg class="brand-mark__hex" width="46" height="52" viewBox="0 0 46 52" fill="none" aria-hidden="true" focusable="false"><path d="M23 1.5 44 13.5v25L23 50.5 2 38.5v-25L23 1.5Z" stroke="currentColor" stroke-width="1"/></svg>
      <span class="brand-wordmark">${esc(t.brand)}</span>
    </div>`;
}

function renderHead({ config, t, title, canonical, ogImage, jsonLd, assets }) {
  const fontFiles = ["ubuntu-400", "ubuntu-700", "figtree-400", "figtree-500", "figtree-700"];
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(t["meta.description"])}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${config.enUrl}">
<link rel="alternate" hreflang="pt-BR" href="${config.ptUrl}">
<link rel="alternate" hreflang="x-default" href="${config.enUrl}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(t.brand)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(t["meta.description"])}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:locale" content="${config.ogLocale}">
<meta property="og:locale:alternate" content="${config.ogAlternate}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(t["meta.description"])}">
<meta name="twitter:image" content="${ogImage}">
<script>${earlyHeadScript()}</script>
${fontFiles.map((file) => `<link rel="preload" href="${assets}fonts/${file}.woff2" as="font" type="font/woff2" crossorigin>`).join("\n")}
<link rel="stylesheet" href="${assets}css/styles.css">
${noscriptStyles()}
<script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll("<", "\\u003c")}</script>`;
}

function renderPdfForm(t, config, data) {
  const languageLabels = t["footer.language"];
  const defaultLangIndex = config.code === "pt-BR" ? 1 : 0;
  const meta = fill(t["pdf.file.meta"], { n: 0, language: languageLabels[defaultLangIndex] });
  const radio = (code, index, label) =>
    `<label class="language-switch__option"><input type="radio" name="pdf-lang" value="${code}"${code === config.code ? " checked" : ""} data-pdf-lang-option><span>${esc(label)}</span></label>`;

  return `<sp-pdf-form class="pdf-panel" data-verified-at="${esc(data.verifiedAt)}" data-edition="${esc(data.edition)}">
  <form class="pdf-form" novalidate>
    <div class="pdf-panel__header">
      <h2 class="pdf-panel__heading" id="pdf-heading">${esc(t["pdf.heading"])}</h2>
      <p class="pdf-panel__hint">${esc(t["pdf.panel.hint"])}</p>
    </div>
    <div class="error-banner error-summary" data-error-summary hidden tabindex="-1" role="group" aria-labelledby="pdf-error-summary-title">
      <div class="error-banner__row">
        ${icon("alert", "error-banner__icon")}
        <div class="error-banner__text">
          <p class="error-banner__title" id="pdf-error-summary-title" data-error-summary-title></p>
          <p class="error-banner__detail" data-error-summary-detail></p>
        </div>
      </div>
      <ul class="error-summary__links" data-error-summary-links></ul>
    </div>
    <div class="pdf-field" data-field="title">
      <label class="field__label" for="pdf-title">${esc(t["form.title.label"])}</label>
      <input class="field__input" id="pdf-title" name="title" type="text" maxlength="60" placeholder="${esc(t["form.title.placeholder"])}" autocomplete="off" aria-describedby="pdf-title-error" data-field-input="title">
      <p class="field__error" id="pdf-title-error" data-field-error="title" hidden></p>
    </div>
    <div class="pdf-field" data-field="name">
      <label class="field__label" for="pdf-name">${esc(t["form.name.label"])}</label>
      <input class="field__input" id="pdf-name" name="name" type="text" maxlength="60" placeholder="${esc(t["form.name.placeholder"])}" autocomplete="off" aria-describedby="pdf-name-error" data-field-input="name">
      <p class="field__error" id="pdf-name-error" data-field-error="name" hidden></p>
    </div>
    <div class="pdf-field" data-field="date">
      <label class="field__label" for="pdf-date">${esc(t["form.date.label"])}</label>
      <input class="field__input" id="pdf-date" name="date" type="text" inputmode="text" placeholder="${esc(t["form.date.placeholder"])}" autocomplete="off" aria-describedby="pdf-date-error" data-field-input="date">
      <p class="field__error" id="pdf-date-error" data-field-error="date" hidden></p>
    </div>
    <fieldset class="pdf-field pdf-field--lang">
      <legend class="field__label">${esc(t["form.lang.label"])}</legend>
      <div class="language-switch">${radio("en", 0, languageLabels[0])}${radio("pt-BR", 1, languageLabels[1])}</div>
    </fieldset>
    <div class="pdf-file-summary" data-file-summary>
      <span class="pdf-file-summary__icon" aria-hidden="true">${icon("file")}</span>
      <span class="pdf-file-summary__text">
        <span class="pdf-file-summary__name" data-file-name>${esc(t["pdf.file.none"])}</span>
        <span class="pdf-file-summary__meta" data-file-meta>${esc(meta)}</span>
      </span>
    </div>
    <button type="submit" class="button button--primary button--full pdf-generate" data-generate-button disabled aria-describedby="pdf-disabled-reason">
      <span class="button__icon" data-generate-icon>${icon("download")}</span>
      <span class="button__label" data-generate-label>${esc(t["generate.button"])}</span>
      <span class="button__spinner" data-generate-spinner hidden>${icon("spinner", "icon--spin")}</span>
    </button>
    <p class="pdf-disabled-reason" id="pdf-disabled-reason" data-disabled-reason>${esc(t["generate.disabled"])}</p>
    <div class="pdf-ready" data-ready hidden>
      ${statusMessage({ tone: "success", layout: "inline", role: "status", title: t["generate.ready"] })}
      <a class="button button--primary button--full" data-download-link hidden download>${icon("download")}<span class="button__label">${esc(t["generate.download"])}</span></a>
      <button type="button" class="button button--secondary button--full" data-edit-button>${esc(t["generate.edit"])}</button>
    </div>
    <div class="pdf-generate-error" data-generate-error hidden>
      ${statusMessage({ tone: "danger", layout: "inline", role: "alert", title: t["generate.error"], body: t["generate.error.body"] })}
      <button type="button" class="button button--primary button--full" data-retry-button>${esc(t["generate.retry"])}</button>
      <button type="button" class="button button--secondary button--full" data-print-button>${esc(t["generate.print"])}</button>
    </div>
    <p class="sr-only" data-generate-live aria-live="polite"></p>
  </form>
</sp-pdf-form>`;
}

function buildPage({ config, t, sorted, data, changelogEntry, translations, ctx }) {
  const { lang, code, assets, screen } = config;
  const brand = t.brand;
  const ogImage = urlFor("assets/images/og.jpg");
  const jsonLd = buildJsonLd(sorted, t, config.canonical, lang);
  const title = screen === "entry" ? t["meta.title"] : t["meta.itinerary.title"];
  const skip = esc(t["a11y.skip"]);
  const i18nJson = JSON.stringify(translations).replaceAll("<", "\\u003c");
  const dataJson = JSON.stringify(data).replaceAll("<", "\\u003c");
  const footer = renderFooter(t, config, changelogEntry);

  let mainMarkup;
  if (screen === "entry") {
    const heroTitle = heroMarkup(t["hero.h1"]);
    const options = filterOptions(sorted, t, code);
    const total = sorted.length;
    const tierNav = TIERS.map((tier) => {
      const parts = splitTier(t[tier.labelKey]);
      const current = tier.stars === 3;
      return `<button type="button" class="tier-tab" data-tier-target="${tier.id}"${current ? ' aria-current="true"' : ""}><span class="tier-tab__number">${esc(parts.number)}</span> <span class="tier-tab__label"><span class="tier-tab__label-text">${esc(parts.label)}</span></span></button>`;
    }).join("");
    const sections = TIERS.map((tier) => {
      const items = sorted.filter((restaurant) => Number(restaurant.stars) === tier.stars);
      return renderTier(tier, items, ctx);
    }).join("\n");

    mainMarkup = `  <div class="page page--entry">
<a class="skip-link" href="#main-content">${skip}</a>
<header class="hero">
  <button type="button" class="video-toggle" data-video-toggle aria-controls="hero-video" aria-label="${esc(t["video.pause"])}">
    <svg class="video-toggle__icon video-toggle__icon--pause" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M9 7v10M15 7v10" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>
    <svg class="video-toggle__icon video-toggle__icon--play" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M9 7l8 5-8 5V7z" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter"/></svg>
  </button>
  <div class="brand-hero">
    ${brandMarkup(t)}
    <span class="brand-divider" aria-hidden="true"></span>
    <h1 class="hero-title" tabindex="-1">${heroTitle}</h1>
  </div>
  <img class="hero__poster" src="${assets}video/drizzle-poster.jpg" alt="" aria-hidden="true" width="1312" height="328" decoding="async">
  <video class="hero__video" id="hero-video" muted loop playsinline preload="none" poster="${assets}video/drizzle-poster.jpg" aria-label="${esc(t["video.label"])}" width="1312" height="328">
    <track kind="captions" src="${assets}video/drizzle-captions.vtt" srclang="${lang}">
    <source data-src="${assets}video/drizzle.mp4" type="video/mp4">
  </video>
</header>
<nav class="tier-nav">
  ${tierNav}
  <sp-itinerary-counter data-href="${esc(config.counterHref)}" data-selected="false" data-surface="media"></sp-itinerary-counter>
  ${renderFilterToggle(t)}
</nav>
${renderActiveFilters(t)}
${renderFilterPanel(t, options, total)}
${renderFilterSheet(t, options, total)}
<main id="main-content" tabindex="-1">
${renderNoResults(t)}
<p class="sr-only" aria-live="polite" data-filter-results-live></p>
${sections}
</main>
${footer}
${renderFilterToast(t, total)}
<div class="sr-only" aria-live="polite" data-itinerary-live></div>
</div>`;
  } else {
    const brandTitle = brandTitleMarkup(t["itinerary.brand.title"]);
    mainMarkup = `  <div class="page page--itinerary">
<a class="skip-link" href="#main-content">${skip}</a>
<header class="itinerary-header">
  <div class="brand-hero brand-hero--compact">
    ${brandMarkup(t)}
    <span class="brand-divider" aria-hidden="true"></span>
    <p class="hero-title itinerary-brand-title">${brandTitle}</p>
  </div>
  <div class="itinerary-header__actions">
    <sp-itinerary-counter data-href="${esc(config.counterHref)}" data-selected="true"></sp-itinerary-counter>
    <a class="button button--secondary itinerary-back" data-internal href="${esc(config.backHref)}">${icon("arrow-left")}<span class="button__label itinerary-back__label">${esc(t["itinerary.back"])}</span></a>
  </div>
</header>
${renderStorageBanner(t)}
<main id="main-content" tabindex="-1">
  <h1 class="sr-only itinerary-h1" tabindex="-1">${esc(t["itinerary.title"])}</h1>
  <div class="itinerary-body">
    <section class="itinerary-list-section" data-itinerary-list-section aria-labelledby="itinerary-list-title">
      <div class="itinerary-list-header" data-itinerary-list-header>
        <h2 class="itinerary-list-title" id="itinerary-list-title" data-itinerary-count-title>${esc(countLabel(t, 0))}</h2>
        <p class="itinerary-list-hint">${esc(t["itinerary.list.hint"])}</p>
      </div>
      <sp-itinerary-list data-entry-href="${esc(config.backHref)}"></sp-itinerary-list>
    </section>
    <section class="pdf-panel-section" aria-labelledby="pdf-heading">
      ${renderPdfForm(t, config, data)}
    </section>
  </div>
</main>
${footer}
<div class="sr-only" aria-live="polite" data-itinerary-live></div>
</div>`;
  }

  return `<!doctype html>
<html lang="${lang}" data-theme="dark" data-video="on">
<head>
${renderHead({ config, t, title, canonical: config.canonical, ogImage, jsonLd, assets })}
</head>
<body data-assets="${esc(assets)}" data-screen="${screen}" data-locale="${code}">
${mainMarkup}
<script type="application/json" id="i18n-data">${i18nJson}</script>
<script type="application/json" id="restaurants-data">${dataJson}</script>
<script type="module" src="${assets}js/main.js"></script>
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
  lines.push(`- English itinerary and PDF screen: ${urlFor("itinerary/")}`);
  lines.push(`- Tela de roteiro e PDF em português: ${urlFor("pt/itinerary/")}`);
  lines.push(`- Machine-readable data: ${urlFor("restaurants.json")} (site path under base: /restaurants.json)`);
  lines.push(`- Open Graph image: ${urlFor("assets/images/og.jpg")}`);
  lines.push("");
  lines.push("## Itinerary and PDF");
  lines.push("");
  lines.push("Visitors add starred restaurants from the cards using the add-to-itinerary toggle. A counter links to the itinerary screen (/itinerary/ in English, /pt/itinerary/ in Portuguese), where the list can be reordered by drag or move buttons, annotated with optional notes up to 200 characters, and prepared for a typographic A4 PDF. The short form takes an itinerary title (required, up to 60 characters), an optional name (up to 60 characters), a visit date (today or later) and the PDF language (English or Português, defaulting to the page language). The PDF includes the title, name if present, visit date and each chosen restaurant in the visitor's order with stars, cuisine, address, website and note; it has no photos and is generated in the browser. Everything stays on the device in localStorage (key sp-restaurants-itinerary with a format version); there is no account, backend or server-side storage. The hosted PDF library and fonts load only on the first Generate PDF click.");
  lines.push("");
  lines.push("## Filters");
  lines.push("");
  lines.push("The entry page has filters by cuisine, price and neighborhood. Each chip is a toggle button; OR applies within a group (cuisine, price, area) and AND applies across groups. Filters only hide cards and never change their order. The active filters are kept in the URL query string (cuisine, price, area, multiple values separated by commas; price values are 3 and 4 for $$$ and $$$$). On screens narrower than 1024px the filters open in a bottom sheet whose Apply button commits the selection.");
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
      const area = restaurant.area || "n/a";
      const credit = restaurant.image?.credit || "n/a";
      const source = restaurant.sourceUrl || "n/a";
      lines.push(
        `- ${restaurant.name} — ${cuisine}; ${price}; area: ${area}; website: ${website}; address: ${restaurant.address || "n/a"}; photo: ${credit}; source: ${source}`,
      );
    }
    lines.push("");
  }
  lines.push("## Data model");
  lines.push("");
  lines.push("restaurants.json contains edition, editionDate, verifiedAt and restaurants[]. Required restaurant fields are id, name, stars and order; the other fields may be null. Each restaurant has an area value: jardins, pinheiros, jardim-paulistano or paraiso. Localized fields are objects with en and pt-BR values; image.alt is also localized. All image.licensed values are false: photo authorization is not registered.");
  lines.push("");
  lines.push("## Notes");
  lines.push("");
  lines.push(`- ${en["footer.disclaimer"]}`);
  lines.push("- Stars are stored as the number of MICHELIN stars (1, 2 or 3); the page groups restaurants by stars and then by their order field.");
  lines.push("- Changing a restaurant's stars in content/restaurants.json and rebuilding moves it to that tier and updates this file, restaurants.json, the entry page, JSON-LD, the itinerary rows and the PDF.");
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
  const translations = Object.fromEntries(
    LOCALE_DEFS.map((locale) => [locale.code, readJson(path.join(contentDir, `${locale.code}.json`))]),
  );
  const assetImagesDir = imagesDir;
  const restaurants = Array.isArray(data.restaurants) ? data.restaurants : [];
  const sorted = sortRestaurants(restaurants);
  const changelogEntry = latestChangelog(changelog);

  mkdirSync(outDir, { recursive: true });
  for (const localeDef of LOCALE_DEFS) {
    for (const screen of SCREENS) {
      const config = pageConfig(localeDef, screen);
      const ctx = {
        t: translations[localeDef.code],
        locale: { code: localeDef.code, lang: localeDef.lang },
        assets: config.assets,
        imagesDir: assetImagesDir,
        firstCardTaken: { value: false },
      };
      const html = buildPage({
        config,
        t: translations[localeDef.code],
        sorted,
        data,
        changelogEntry,
        translations,
        ctx,
      });
      const targetDir = config.dir ? path.join(outDir, config.dir) : outDir;
      mkdirSync(targetDir, { recursive: true });
      writeFileSync(path.join(targetDir, "index.html"), html);
    }
  }

  writeFileSync(path.join(outDir, ".nojekyll"), "");
  writeFileSync(path.join(outDir, "restaurants.json"), `${JSON.stringify(data, null, 2)}\n`);
  writeFileSync(
    path.join(outDir, "llms.txt"),
    buildLlms({ sorted, en: translations.en, data }),
  );

  return { locales: LOCALE_DEFS.map((l) => l.code), screens: SCREENS, restaurants: sorted.length, outDir };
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
  console.log(`built ${result.locales.join(", ")} · ${result.screens.join(", ")} · ${result.restaurants} restaurants → ${path.relative(ROOT, result.outDir)}`);
}
