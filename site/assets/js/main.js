(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = Boolean(connection && connection.saveData);

  let t = {};
  const i18nNode = document.getElementById("i18n-data");
  if (i18nNode) {
    try {
      t = JSON.parse(i18nNode.textContent || "{}");
    } catch (error) {
      t = {};
    }
  }

  function fill(template, vars) {
    if (typeof template !== "string") return "";
    return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) =>
      Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match,
    );
  }

  /* -----------------------------------------------------------------------
     Theme: dark on first visit, System / Dark / Light buttons, persisted.
     ----------------------------------------------------------------------- */
  const THEME_KEY = "sp-restaurants-theme";
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-mode]"));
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
    themeButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeMode === themeMode));
    });
  }

  renderTheme();

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      themeMode = button.dataset.themeMode;
      try {
        window.localStorage.setItem(THEME_KEY, themeMode);
      } catch (error) {
        /* Local storage can be unavailable; the theme still changes for this page. */
      }
      renderTheme();
    });
  });

  const onSystemThemeChange = () => {
    if (themeMode === "system") renderTheme();
  };
  if (typeof systemDark.addEventListener === "function") {
    systemDark.addEventListener("change", onSystemThemeChange);
  } else if (typeof systemDark.addListener === "function") {
    systemDark.addListener(onSystemThemeChange);
  }

  /* -----------------------------------------------------------------------
     Language selector: each option is a button; the current one is inert.
     ----------------------------------------------------------------------- */
  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      const href = button.dataset.href;
      if (href) window.location.assign(href);
    });
  });

  /* Skip link: keep the browser's anchor scroll and make sure focus moves. */
  const skipLink = document.querySelector(".skip-link");
  if (skipLink) {
    skipLink.addEventListener("click", () => {
      const main = document.getElementById("main-content");
      if (!main) return;
      window.setTimeout(() => {
        try {
          main.focus({ preventScroll: true });
        } catch (error) {
          main.focus();
        }
      }, 0);
    });
  }

  /* -----------------------------------------------------------------------
     Header video: poster first, video loaded after, pause/play button.
     Under reduced motion or Save-Data only the static poster remains.
     ----------------------------------------------------------------------- */
  const heroVideo = document.getElementById("hero-video");
  const videoToggle = document.querySelector("[data-video-toggle]");

  function removeVideo() {
    root.setAttribute("data-video", "off");
    if (heroVideo && heroVideo.parentNode) heroVideo.remove();
    if (videoToggle && videoToggle.parentNode) videoToggle.remove();
  }

  function setVideoButtonState(toggle, playing) {
    toggle.classList.toggle("is-paused", !playing);
    const label = playing ? t["video.pause"] : t["video.play"];
    if (label) toggle.setAttribute("aria-label", label);
  }

  function initVideo(video, toggle) {
    setVideoButtonState(toggle, true);
    let started = false;

    const source = video.querySelector("source[data-src]");

    const start = () => {
      if (started) return;
      started = true;
      if (source && source.dataset.src) source.src = source.dataset.src;
      video.load();
      const attempt = video.play();
      if (attempt && typeof attempt.catch === "function") {
        attempt.catch(() => setVideoButtonState(toggle, false));
      }
    };

    const scheduleStart = () => {
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(start, { timeout: 1500 });
      } else {
        window.setTimeout(start, 300);
      }
    };

    if (document.readyState === "complete") {
      scheduleStart();
    } else {
      window.addEventListener("load", scheduleStart, { once: true });
    }

    video.addEventListener("playing", () => {
      video.classList.add("is-playing");
      setVideoButtonState(toggle, true);
    });
    video.addEventListener("play", () => setVideoButtonState(toggle, true));
    video.addEventListener("pause", () => setVideoButtonState(toggle, false));
    video.addEventListener("error", () => {
      video.classList.remove("is-playing");
      setVideoButtonState(toggle, false);
    });

    toggle.addEventListener("click", () => {
      if (!started) {
        start();
        return;
      }
      if (video.paused || video.ended) {
        const attempt = video.play();
        if (attempt && typeof attempt.catch === "function") {
          attempt.catch(() => setVideoButtonState(toggle, false));
        }
      } else {
        video.pause();
      }
    });

    const onMotionPreferenceChange = (event) => {
      if (event.matches) removeVideo();
    };
    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", onMotionPreferenceChange);
    } else if (typeof reduceMotion.addListener === "function") {
      reduceMotion.addListener(onMotionPreferenceChange);
    }
  }

  if (reduceMotion.matches || saveData) {
    removeVideo();
  } else if (heroVideo && videoToggle) {
    initVideo(heroVideo, videoToggle);
  }

  /* -----------------------------------------------------------------------
     Sticky tier navigation: click to scroll, scroll-spy for the active tab.
     ----------------------------------------------------------------------- */
  const tierNav = document.querySelector(".tier-nav");
  const tierTabs = Array.from(document.querySelectorAll("[data-tier-target]"));
  const tierSections = tierTabs
    .map((tab) => document.getElementById(tab.dataset.tierTarget))
    .filter(Boolean);
  let activeTierId = tierSections[0] ? tierSections[0].id : null;
  let programmaticTierId = null;
  let programmaticTierTimer = 0;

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

  function updateScrollSpy() {
    if (!tierSections.length) return;
    if (programmaticTierId) {
      setActiveTier(programmaticTierId);
      return;
    }
    const doc = document.documentElement;
    const atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 2;
    let currentId = tierSections[0].id;

    if (atBottom) {
      currentId = tierSections[tierSections.length - 1].id;
    } else {
      const threshold = navHeight() + 16 + 1;
      for (const section of tierSections) {
        if (section.getBoundingClientRect().top <= threshold) currentId = section.id;
        else break;
      }
    }

    if (currentId !== activeTierId) setActiveTier(currentId);
  }

  let spyFrame = 0;
  function requestSpyUpdate() {
    if (spyFrame) return;
    spyFrame = window.requestAnimationFrame(() => {
      spyFrame = 0;
      updateScrollSpy();
    });
  }

  tierTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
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
    });
  });

  window.addEventListener("scroll", requestSpyUpdate, { passive: true });
  window.addEventListener("resize", requestSpyUpdate, { passive: true });
  window.addEventListener("load", requestSpyUpdate, { once: true });
  updateScrollSpy();

  /* -----------------------------------------------------------------------
     Touch disclosure for cards: first tap reveals, outside tap closes.
     ----------------------------------------------------------------------- */
  const cards = Array.from(document.querySelectorAll("[data-card]"));
  const touchQuery = window.matchMedia("(hover: none), (pointer: coarse)");

  cards.forEach((card) => {
    card.addEventListener("click", (event) => {
      if (!touchQuery.matches) return;
      if (event.target.closest(".card__link")) return;
      if (card.classList.contains("is-open")) return;
      cards.forEach((other) => {
        if (other !== card) other.classList.remove("is-open");
      });
      card.classList.add("is-open");
    });
  });

  document.addEventListener("click", (event) => {
    if (!touchQuery.matches) return;
    cards.forEach((card) => {
      if (!card.classList.contains("is-open")) return;
      if (card.contains(event.target)) return;
      card.classList.remove("is-open");
      if (card.contains(document.activeElement) && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
    });
  });

  /* -----------------------------------------------------------------------
     Carousels: data-driven pages, breakpoints, keyboard, swipe, live position.
     ----------------------------------------------------------------------- */
  function initCarousel(carousel) {
    const track = carousel.querySelector("[data-carousel-track]");
    const prev = carousel.querySelector("[data-carousel-prev]");
    const next = carousel.querySelector("[data-carousel-next]");
    const status = carousel.querySelector("[data-carousel-status]");
    if (!track || !prev || !next) return;

    const slides = Array.from(track.children);
    const total = slides.length;
    if (total <= 1) return;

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

    const computePages = (view) => {
      if (total <= view) return 1;
      return 1 + Math.ceil((total - view) / view);
    };

    const startIndex = () => {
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

    const applyTransform = (animate) => {
      const first = slides[0];
      if (!first) return;
      const gap = parseFloat(window.getComputedStyle(track).columnGap || "16") || 16;
      const cardWidth = first.getBoundingClientRect().width;
      const x = startIndex() * (cardWidth + gap);

      updateArrowOffsets();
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
      const template = t["carousel.position.sr"];
      status.textContent = template ? fill(template, { i: page + 1, total: pages }) : "";
    };

    const sync = (animate) => {
      perView = getPerView();
      pages = computePages(perView);
      if (page > pages - 1) page = pages - 1;
      if (page < 0) page = 0;
      applyTransform(animate);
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

    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));

    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        if (go(1)) event.preventDefault();
      } else if (event.key === "ArrowLeft") {
        if (go(-1)) event.preventDefault();
      }
    });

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
      { passive: true },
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
      { passive: true },
    );

    carousel.addEventListener(
      "click",
      (event) => {
        if (Date.now() < suppressClickUntil) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true,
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
    window.addEventListener("resize", onResize, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => sync(false)).catch(() => {});
    }

    sync(false);
  }

  document.querySelectorAll("[data-carousel]").forEach(initCarousel);
})();
