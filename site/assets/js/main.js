import { fill, loadI18nFromDocument, setI18nData, t } from "./i18n.js";
import { initStore, store } from "./itinerary-store.js";
import { defineComponents } from "./components.js";
import { createRouter } from "./router.js";
import { initFilters } from "./filters.js";

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
const saveData = Boolean(connection && connection.saveData);

loadI18nFromDocument();
initStore();
defineComponents();

/* -------------------------------------------------------------------------
   Theme: dark on first visit, System / Dark / Light buttons, persisted.
   ------------------------------------------------------------------------- */
const THEME_KEY = "sp-restaurants-theme";
let themeMode = "dark";
try {
  const saved = window.localStorage.getItem(THEME_KEY);
  if (saved === "system" || saved === "dark" || saved === "light") themeMode = saved;
} catch (error) {
  themeMode = "dark";
}

function resolvedTheme(mode) {
  if (mode === "system") return systemDark.matches ? "dark" : "light";
  return mode;
}

function renderTheme() {
  root.setAttribute("data-theme", resolvedTheme(themeMode));
  document.querySelectorAll("[data-theme-mode]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeMode === themeMode));
  });
}

renderTheme();

const onSystemThemeChange = () => {
  if (themeMode === "system") renderTheme();
};
if (typeof systemDark.addEventListener === "function") {
  systemDark.addEventListener("change", onSystemThemeChange);
} else if (typeof systemDark.addListener === "function") {
  systemDark.addListener(onSystemThemeChange);
}

let router = null;
let pageAbort = null;

function initTheme(signal) {
  document.querySelectorAll("[data-theme-mode]").forEach((button) => {
    button.addEventListener(
      "click",
      () => {
        themeMode = button.dataset.themeMode;
        try {
          window.localStorage.setItem(THEME_KEY, themeMode);
        } catch (error) {
          /* Local storage can be unavailable; the theme still changes for this page. */
        }
        renderTheme();
      },
      { signal },
    );
  });
}

function preservedFilterQuery() {
  if (!document.body || document.body.dataset.screen !== "entry") return "";
  const params = new URLSearchParams(window.location.search);
  const parts = [];
  for (const key of ["cuisine", "price", "area"]) {
    const value = params.get(key);
    if (!value) continue;
    const encoded = value
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => encodeURIComponent(entry))
      .join(",");
    if (encoded) parts.push(`${key}=${encoded}`);
  }
  return parts.join("&");
}

function initLanguage(signal) {
  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener(
      "click",
      () => {
        if (button.getAttribute("aria-pressed") === "true") return;
        let href = button.dataset.href;
        if (!href) return;
        const query = preservedFilterQuery();
        if (query) href += `${href.includes("?") ? "&" : "?"}${query}`;
        if (router) router.navigate(href);
        else window.location.assign(href);
      },
      { signal },
    );
  });
}

function initSkipLink(signal) {
  const skipLink = document.querySelector(".skip-link");
  if (!skipLink) return;
  skipLink.addEventListener(
    "click",
    () => {
      const main = document.getElementById("main-content");
      if (!main) return;
      window.setTimeout(() => {
        try {
          main.focus({ preventScroll: true });
        } catch (error) {
          main.focus();
        }
      }, 0);
    },
    { signal },
  );
}

/* -------------------------------------------------------------------------
   Header video: poster first, video loaded after, pause/play button.
   Under reduced motion or Save-Data only the static poster remains.
   ------------------------------------------------------------------------- */
function setVideoButtonState(toggle, playing) {
  toggle.classList.toggle("is-paused", !playing);
  const label = playing ? t("video.pause") : t("video.play");
  if (label) toggle.setAttribute("aria-label", label);
}

function initVideo(signal) {
  const heroVideo = document.getElementById("hero-video");
  const videoToggle = document.querySelector("[data-video-toggle]");

  function removeVideo() {
    root.setAttribute("data-video", "off");
    const currentVideo = document.getElementById("hero-video");
    const currentToggle = document.querySelector("[data-video-toggle]");
    if (currentVideo && currentVideo.parentNode) currentVideo.remove();
    if (currentToggle && currentToggle.parentNode) currentToggle.remove();
  }

  if (!heroVideo || !videoToggle) return;

  if (reduceMotion.matches || saveData) {
    removeVideo();
    return;
  }

  root.setAttribute("data-video", "on");
  setVideoButtonState(videoToggle, true);
  let started = false;

  const source = heroVideo.querySelector("source[data-src]");

  const start = () => {
    if (started || !heroVideo.isConnected) return;
    started = true;
    if (source && source.dataset.src) source.src = source.dataset.src;
    heroVideo.load();
    const attempt = heroVideo.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(() => setVideoButtonState(videoToggle, false));
    }
  };

  const scheduleStart = () => {
    if (!heroVideo.isConnected) return;
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(start, { timeout: 1500 });
    } else {
      window.setTimeout(start, 300);
    }
  };

  if (document.readyState === "complete") {
    scheduleStart();
  } else {
    window.addEventListener("load", scheduleStart, { once: true, signal });
  }

  heroVideo.addEventListener(
    "playing",
    () => {
      heroVideo.classList.add("is-playing");
      setVideoButtonState(videoToggle, true);
    },
    { signal },
  );
  heroVideo.addEventListener("play", () => setVideoButtonState(videoToggle, true), { signal });
  heroVideo.addEventListener("pause", () => setVideoButtonState(videoToggle, false), { signal });
  heroVideo.addEventListener(
    "error",
    () => {
      heroVideo.classList.remove("is-playing");
      setVideoButtonState(videoToggle, false);
    },
    { signal },
  );

  videoToggle.addEventListener(
    "click",
    () => {
      if (!started) {
        start();
        return;
      }
      if (heroVideo.paused || heroVideo.ended) {
        const attempt = heroVideo.play();
        if (attempt && typeof attempt.catch === "function") {
          attempt.catch(() => setVideoButtonState(videoToggle, false));
        }
      } else {
        heroVideo.pause();
      }
    },
    { signal },
  );

  const onMotionPreferenceChange = (event) => {
    if (event.matches) removeVideo();
  };
  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", onMotionPreferenceChange, { signal });
  } else if (typeof reduceMotion.addListener === "function") {
    reduceMotion.addListener(onMotionPreferenceChange);
  }
}

/* -------------------------------------------------------------------------
   Sticky tier navigation: click to scroll, scroll-spy for the active tab.
   ------------------------------------------------------------------------- */
function initTierNav(signal) {
  const tierNav = document.querySelector(".tier-nav");
  const tierTabs = Array.from(document.querySelectorAll("[data-tier-target]"));
  const tierSections = tierTabs
    .map((tab) => document.getElementById(tab.dataset.tierTarget))
    .filter(Boolean);
  if (!tierNav || !tierTabs.length || !tierSections.length) return;

  let activeTierId = tierSections[0].id;
  let programmaticTierId = null;
  let programmaticTierTimer = 0;
  let spyFrame = 0;

  function setActiveTier(id) {
    activeTierId = id;
    tierTabs.forEach((tab) => {
      if (tab.dataset.tierTarget === id) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    });
  }

  function navHeight() {
    return tierNav ? tierNav.getBoundingClientRect().height : 49;
  }

  function updateStuck() {
    if (!tierNav.isConnected) return;
    tierNav.classList.toggle("is-stuck", tierNav.getBoundingClientRect().top <= 0);
  }

  function updateScrollSpy() {
    updateStuck();
    if (!tierSections.length) return;
    if (programmaticTierId) {
      setActiveTier(programmaticTierId);
      return;
    }
    const doc = document.documentElement;
    const atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 2;
    const visibleSections = tierSections.filter((section) => !section.hidden);
    if (!visibleSections.length) {
      updateStuck();
      return;
    }
    let currentId = visibleSections[0].id;

    if (atBottom) {
      currentId = visibleSections[visibleSections.length - 1].id;
    } else {
      const threshold = navHeight() + 16 + 1;
      for (const section of visibleSections) {
        if (section.getBoundingClientRect().top <= threshold) currentId = section.id;
        else break;
      }
    }

    if (currentId !== activeTierId) setActiveTier(currentId);
  }

  function requestSpyUpdate() {
    if (spyFrame) return;
    spyFrame = window.requestAnimationFrame(() => {
      spyFrame = 0;
      updateScrollSpy();
    });
  }

  tierTabs.forEach((tab) => {
    tab.addEventListener(
      "click",
      () => {
        const section = document.getElementById(tab.dataset.tierTarget);
        if (!section) return;
        const targetTop = Math.max(
          0,
          section.getBoundingClientRect().top + window.scrollY - navHeight() - 16,
        );
        programmaticTierId = section.id;
        window.clearTimeout(programmaticTierTimer);
        setActiveTier(section.id);
        window.scrollTo({
          top: targetTop,
          behavior: reduceMotion.matches ? "auto" : "smooth",
        });
        programmaticTierTimer = window.setTimeout(
          () => {
            programmaticTierId = null;
            updateScrollSpy();
          },
          reduceMotion.matches ? 0 : 700,
        );
      },
      { signal },
    );
  });

  signal.addEventListener(
    "abort",
    () => {
      window.clearTimeout(programmaticTierTimer);
      if (spyFrame) window.cancelAnimationFrame(spyFrame);
    },
    { once: true },
  );

  window.addEventListener("scroll", requestSpyUpdate, { passive: true, signal });
  window.addEventListener("resize", requestSpyUpdate, { passive: true, signal });
  window.addEventListener("load", requestSpyUpdate, { once: true, signal });
  updateScrollSpy();
}

/* -------------------------------------------------------------------------
   Touch disclosure for cards: first tap reveals, outside tap closes.
   ------------------------------------------------------------------------- */
function initCards(signal) {
  const cards = Array.from(document.querySelectorAll("[data-card]"));
  if (!cards.length) return;
  const touchQuery = window.matchMedia("(hover: none), (pointer: coarse)");

  cards.forEach((card) => {
    card.addEventListener(
      "click",
      (event) => {
        if (!touchQuery.matches) return;
        if (event.target.closest && event.target.closest(".card__link")) return;
        if (card.classList.contains("is-open")) return;
        cards.forEach((other) => {
          if (other !== card) other.classList.remove("is-open");
        });
        card.classList.add("is-open");
      },
      { signal },
    );
  });

  document.addEventListener(
    "click",
    (event) => {
      if (!touchQuery.matches) return;
      if (event.target.closest && event.target.closest("sp-itinerary-toggle")) return;
      cards.forEach((card) => {
        if (!card.classList.contains("is-open")) return;
        if (card.contains(event.target)) return;
        card.classList.remove("is-open");
        if (card.contains(document.activeElement) && typeof document.activeElement.blur === "function") {
          document.activeElement.blur();
        }
      });
    },
    { signal },
  );
}

/* -------------------------------------------------------------------------
   Carousels: data-driven pages, breakpoints, keyboard, swipe, live position.
   ------------------------------------------------------------------------- */
function initCarousel(carousel, signal) {
  const track = carousel.querySelector("[data-carousel-track]");
  const prev = carousel.querySelector("[data-carousel-prev]");
  const next = carousel.querySelector("[data-carousel-next]");
  const status = carousel.querySelector("[data-carousel-status]");
  if (!track || !prev || !next) return;

  const getSlides = () => Array.from(track.children).filter((slide) => !slide.hidden);

  let page = 0;
  let perView = 1;
  let pages = 1;
  let suppressClickUntil = 0;

  const getPerView = () => {
    if (String(carousel.dataset.tier) !== "1") return 1;
    if (window.matchMedia("(min-width: 1024px)").matches) return 3;
    if (window.matchMedia("(min-width: 640px)").matches) return 2;
    return 1;
  };

  const computePages = (view, total) => {
    if (total <= view) return 1;
    return 1 + Math.ceil((total - view) / view);
  };

  const startIndex = (total) => {
    if (pages <= 1) return 0;
    const step = Math.max(1, Math.min(perView, total));
    const maxStart = Math.max(0, total - perView);
    return Math.min(page * step, maxStart);
  };

  const updateArrowOffsets = () => {
    const rect = carousel.getBoundingClientRect();
    const clientWidth = document.documentElement.clientWidth || window.innerWidth;
    carousel.style.setProperty("--arrow-left", `${Math.max(0, rect.left)}px`);
    carousel.style.setProperty("--arrow-right", `${Math.max(0, clientWidth - rect.right)}px`);
  };

  const applyTransform = (animate, total) => {
    const slides = getSlides();
    const first = slides[0];
    updateArrowOffsets();
    if (!first || pages <= 1) {
      if (!animate) track.classList.add("no-transition");
      track.style.transform = "translate3d(0px, 0, 0)";
      if (!animate) {
        window.requestAnimationFrame(() => track.classList.remove("no-transition"));
      }
      return;
    }
    const gap = parseFloat(window.getComputedStyle(track).columnGap || "16") || 16;
    const cardWidth = first.getBoundingClientRect().width;
    const x = startIndex(total) * (cardWidth + gap);

    if (!animate) track.classList.add("no-transition");
    track.style.transform = `translate3d(${-x}px, 0, 0)`;
    if (!animate) {
      window.requestAnimationFrame(() => track.classList.remove("no-transition"));
    }
  };

  const updateControls = () => {
    const multiple = pages > 1;
    prev.hidden = !multiple || page <= 0;
    next.hidden = !multiple || page >= pages - 1;
  };

  const updateStatus = () => {
    if (!status) return;
    if (pages <= 1) {
      status.textContent = "";
      return;
    }
    const template = t("carousel.position.sr");
    status.textContent = template ? fill(template, { i: page + 1, total: pages }) : "";
  };

  const sync = (animate) => {
    if (!carousel.isConnected) return;
    const total = getSlides().length;
    perView = getPerView();
    pages = computePages(perView, total);
    if (page > pages - 1) page = pages - 1;
    if (page < 0) page = 0;
    applyTransform(animate, total);
    updateControls();
    updateStatus();
  };

  const go = (delta) => {
    const target = Math.min(Math.max(page + delta, 0), pages - 1);
    if (target === page) return false;
    page = target;
    sync(true);
    return true;
  };

  prev.addEventListener("click", () => go(-1), { signal });
  next.addEventListener("click", () => go(1), { signal });

  carousel.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "ArrowRight") {
        if (go(1)) event.preventDefault();
      } else if (event.key === "ArrowLeft") {
        if (go(-1)) event.preventDefault();
      }
    },
    { signal },
  );

  let touchStartX = 0;
  let touchStartY = 0;
  let touching = false;

  carousel.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length !== 1) return;
      touching = true;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true, signal },
  );

  carousel.addEventListener(
    "touchend",
    (event) => {
      if (!touching) return;
      touching = false;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
        suppressClickUntil = Date.now() + 350;
        if (dx < 0) go(1);
        else go(-1);
      }
    },
    { passive: true, signal },
  );

  carousel.addEventListener(
    "click",
    (event) => {
      if (Date.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    { capture: true, signal },
  );

  let resizeFrame = 0;
  const onResize = () => {
    if (resizeFrame) return;
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0;
      const nextPerView = getPerView();
      if (nextPerView !== perView) page = 0;
      sync(false);
    });
  };
  window.addEventListener("resize", onResize, { passive: true, signal });

  document.addEventListener(
    "filters:change",
    () => {
      page = 0;
      sync(false);
    },
    { signal },
  );

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => sync(false)).catch(() => {});
  }

  sync(false);
}

/* -------------------------------------------------------------------------
   Polite live region announcements for add/remove/move.
   ------------------------------------------------------------------------- */
function initLive(signal) {
  const live = document.querySelector("[data-itinerary-live]");
  if (!live) return;
  let timer = 0;
  signal.addEventListener(
    "abort",
    () => {
      window.clearTimeout(timer);
    },
    { once: true },
  );
  document.addEventListener(
    "itinerary:change",
    (event) => {
      const detail = event.detail || {};
      let message = "";
      if (detail.type === "added" || detail.type === "restored") {
        message = fill(t("itinerary.announce.added"), { name: detail.name, n: detail.n });
      } else if (detail.type === "removed") {
        message = fill(t("itinerary.announce.removed"), { name: detail.name, n: detail.n });
      } else if (detail.type === "moved") {
        message = fill(t("itinerary.announce.moved"), { name: detail.name, i: detail.i, total: detail.total });
      }
      if (!message) return;
      window.clearTimeout(timer);
      live.textContent = "";
      timer = window.setTimeout(() => {
        if (live.isConnected) live.textContent = message;
      }, 20);
    },
    { signal },
  );
}

const BANNER_DISMISS_TOKEN = "sp-restaurants-storage-banner-dismissed";
let bannerDismissedInMemory = false;

function storageBannerDismissed() {
  if (bannerDismissedInMemory) return true;
  try {
    return String(window.name || "")
      .split(/\s+/)
      .includes(BANNER_DISMISS_TOKEN);
  } catch (error) {
    return false;
  }
}

function markStorageBannerDismissed() {
  bannerDismissedInMemory = true;
  try {
    const parts = String(window.name || "")
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.includes(BANNER_DISMISS_TOKEN)) {
      parts.push(BANNER_DISMISS_TOKEN);
      window.name = parts.join(" ");
    }
  } catch (error) {
    /* window.name can be restricted; the in-memory flag still covers this page. */
  }
}

function initStorageBanner(signal) {
  const banner = document.querySelector("[data-storage-banner]");
  if (!banner) return;
  if (store.hasStorage() || storageBannerDismissed()) {
    banner.hidden = true;
    return;
  }
  banner.hidden = false;
  const closeButton = banner.querySelector("[data-storage-banner-close]");
  if (!closeButton) return;
  closeButton.addEventListener(
    "click",
    () => {
      markStorageBannerDismissed();
      banner.hidden = true;
      const main = document.getElementById("main-content");
      if (!main) return;
      try {
        main.focus({ preventScroll: true });
      } catch (error) {
        main.focus();
      }
    },
    { signal },
  );
}

function setupPage() {
  if (pageAbort) pageAbort.abort();
  const controller = new AbortController();
  pageAbort = controller;
  const signal = controller.signal;
  loadI18nFromDocument();
  renderTheme();
  initTheme(signal);
  initLanguage(signal);
  initSkipLink(signal);
  initVideo(signal);
  initTierNav(signal);
  initCards(signal);
  initFilters(signal);
  document.querySelectorAll("[data-carousel]").forEach((carousel) => initCarousel(carousel, signal));
  initStorageBanner(signal);
  initLive(signal);
}

function absolutizeUrl(value, baseUrl) {
  if (!value || value.startsWith("#")) return value;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return value;
  try {
    return new URL(value, baseUrl).href;
  } catch (error) {
    return value;
  }
}

function absolutizeSrcset(value, baseUrl) {
  return String(value)
    .split(",")
    .map((part) => {
      const trimmed = part.trim();
      const match = trimmed.match(/^(\S+)(\s+.*)?$/);
      if (!match) return trimmed;
      return `${absolutizeUrl(match[1], baseUrl)}${match[2] || ""}`;
    })
    .join(", ");
}

function applyDocument(newDoc, targetUrl) {
  const baseUrl = targetUrl ? new URL(targetUrl.href || targetUrl, window.location.href).href : window.location.href;
  const i18nSource = newDoc.getElementById("i18n-data");
  let translations = {};
  if (i18nSource) {
    try {
      translations = JSON.parse(i18nSource.textContent || "{}");
    } catch (error) {
      translations = {};
    }
  }
  const nextLocale = newDoc.body.dataset.locale || newDoc.documentElement.lang || "en";
  setI18nData(translations, nextLocale);

  const newBody = newDoc.body.cloneNode(true);
  newBody.querySelectorAll("script[src]").forEach((node) => node.remove());
  newBody.querySelectorAll("a[href], area[href]").forEach((node) => {
    node.setAttribute("href", absolutizeUrl(node.getAttribute("href"), baseUrl));
  });
  newBody.querySelectorAll("[src]").forEach((node) => {
    if (node.tagName === "SCRIPT") return;
    node.setAttribute("src", absolutizeUrl(node.getAttribute("src"), baseUrl));
  });
  newBody.querySelectorAll("[poster]").forEach((node) => {
    node.setAttribute("poster", absolutizeUrl(node.getAttribute("poster"), baseUrl));
  });
  newBody.querySelectorAll("[data-src]").forEach((node) => {
    node.setAttribute("data-src", absolutizeUrl(node.getAttribute("data-src"), baseUrl));
  });
  newBody.querySelectorAll("[data-href]").forEach((node) => {
    node.setAttribute("data-href", absolutizeUrl(node.getAttribute("data-href"), baseUrl));
  });
  newBody.querySelectorAll("[data-entry-href]").forEach((node) => {
    node.setAttribute("data-entry-href", absolutizeUrl(node.getAttribute("data-entry-href"), baseUrl));
  });
  newBody.querySelectorAll("[srcset]").forEach((node) => {
    node.setAttribute("srcset", absolutizeSrcset(node.getAttribute("srcset"), baseUrl));
  });
  if (newBody.dataset.assets) {
    newBody.dataset.assets = absolutizeUrl(newBody.dataset.assets, baseUrl);
  }

  document.title = newDoc.title;
  document.documentElement.lang = newDoc.documentElement.lang;
  const selector =
    'meta[name="description"], link[rel="canonical"], link[rel="alternate"][hreflang], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]';
  document.head.querySelectorAll(selector).forEach((node) => node.remove());
  newDoc.head.querySelectorAll(selector).forEach((node) => {
    document.head.appendChild(document.importNode(node, true));
  });

  for (const attr of ["data-assets", "data-screen", "data-locale"]) {
    if (newBody.hasAttribute(attr)) document.body.setAttribute(attr, newBody.getAttribute(attr));
    else document.body.removeAttribute(attr);
  }
  const nodes = Array.from(newBody.childNodes).map((node) => document.importNode(node, true));
  document.body.replaceChildren(...nodes);
  window.scrollTo(0, 0);
}

function focusNewHeading() {
  const heading = document.querySelector("h1");
  if (!heading) return;
  heading.setAttribute("tabindex", "-1");
  try {
    heading.focus({ preventScroll: true });
  } catch (error) {
    heading.focus();
  }
}

router = createRouter({
  onApply: (newDoc, targetUrl) => {
    applyDocument(newDoc, targetUrl);
    setupPage();
    focusNewHeading();
  },
});

setupPage();
router.start();
