let allTranslations = {};
let currentLocale = "en";

export function fill(template, vars = {}) {
  if (typeof template !== "string") return "";
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match,
  );
}

export function normalizeLocale(locale) {
  if (locale === "pt-BR" || locale === "pt" || String(locale || "").startsWith("pt")) return "pt-BR";
  return "en";
}

export function setI18nData(translations, locale) {
  allTranslations = translations && typeof translations === "object" ? translations : {};
  currentLocale = normalizeLocale(locale);
}

export function loadI18nFromDocument(doc = document) {
  const node = doc.getElementById("i18n-data");
  let parsed = {};
  if (node) {
    try {
      parsed = JSON.parse(node.textContent || "{}");
    } catch (error) {
      parsed = {};
    }
  }
  const locale = doc.body?.dataset?.locale || doc.documentElement?.lang || "en";
  setI18nData(parsed, locale);
  return { translations: allTranslations, locale: currentLocale };
}

export function getLocale() {
  return currentLocale;
}

export function getTranslations() {
  return allTranslations;
}

export function getDictionary(locale = currentLocale) {
  return allTranslations[normalizeLocale(locale)] || {};
}

export function t(key, vars = {}) {
  return fill(getDictionary(currentLocale)[key], vars);
}

export function tFor(locale, key, vars = {}) {
  return fill(getDictionary(locale)[key], vars);
}
