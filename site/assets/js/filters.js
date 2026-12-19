/* Entry-page filters: cuisine, price and neighborhood chips.
   Filters only hide cards. State lives in the URL query string via
   history.replaceState. Below 1024px the chips live in a bottom sheet with
   pending state that is discarded unless Apply is pressed. */
import { fill, t } from "./i18n.js";

const GROUPS = ["cuisine", "price", "area"];
const TOAST_DURATION = 6000;
const CLOSE_ICON =
  '<svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';

function emptyState() {
  return { cuisine: [], price: [], area: [] };
}

function cloneState(state) {
  return { cuisine: state.cuisine.slice(), price: state.price.slice(), area: state.area.slice() };
}

function stateCount(state) {
  return GROUPS.reduce((sum, group) => sum + state[group].length, 0);
}

function normalizeState(state, options) {
  const next = emptyState();
  for (const group of GROUPS) {
    const valid = options[group].map((option) => option.value);
    const selected = new Set(Array.isArray(state[group]) ? state[group] : []);
    next[group] = valid.filter((value) => selected.has(value));
  }
  return next;
}

function toggleValue(state, group, value, options) {
  if (!options[group] || !options[group].some((option) => option.value === value)) return;
  if (state[group].includes(value)) {
    state[group] = state[group].filter((entry) => entry !== value);
    return;
  }
  const selected = new Set(state[group].concat(value));
  state[group] = options[group].map((option) => option.value).filter((entry) => selected.has(entry));
}

function removeValue(state, group, value) {
  state[group] = state[group].filter((entry) => entry !== value);
}

function readQuery(options) {
  const params = new URLSearchParams(window.location.search);
  const state = emptyState();
  for (const group of GROUPS) {
    const raw = params.get(group);
    if (!raw) continue;
    state[group] = raw
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
  }
  return normalizeState(state, options);
}

function writeQuery(state) {
  let url;
  try {
    url = new URL(window.location.href);
  } catch (error) {
    return;
  }
  const params = new URLSearchParams(url.search);
  for (const group of GROUPS) params.delete(group);
  const filterParts = [];
  for (const group of GROUPS) {
    if (!state[group].length) continue;
    const values = state[group].map((value) => encodeURIComponent(value)).join(",");
    filterParts.push(`${group}=${values}`);
  }
  const rest = params.toString();
  const search = [rest, ...filterParts].filter(Boolean).join("&");
  const next = `${url.pathname}${search ? `?${search}` : ""}${url.hash}`;
  try {
    window.history.replaceState(window.history.state, "", next);
  } catch (error) {
    /* History API can be unavailable; the filters still work in memory. */
  }
}

export function initFilters(signal) {
  const toggle = document.querySelector("[data-filter-toggle]");
  const panel = document.querySelector("[data-filter-panel]");
  if (!toggle || !panel) return;

  const sheetLayer = document.querySelector("[data-filter-sheet-layer]");
  const sheet = document.querySelector("[data-filter-sheet]");
  const activeBar = document.querySelector("[data-active-filters]");
  const activeCountNode = document.querySelector("[data-active-count]");
  const activeTags = document.querySelector("[data-active-tags]");
  const activeClear = document.querySelector("[data-active-clear]");
  const panelCount = document.querySelector("[data-panel-count]");
  const panelClear = document.querySelector("[data-panel-clear]");
  const noResults = document.querySelector("[data-no-results]");
  const live = document.querySelector("[data-filter-results-live]");
  const toast = document.querySelector("[data-filter-toast]");
  const toastUndo = toast ? toast.querySelector("[data-filter-toast-undo]") : null;
  const toastClose = toast ? toast.querySelector("[data-filter-toast-close]") : null;
  const desktopQuery = window.matchMedia("(min-width: 1024px)");
  const items = Array.from(document.querySelectorAll("[data-filter-item]"));
  const sections = Array.from(document.querySelectorAll("[data-tier-section]"));
  const total = items.length;

  const options = { cuisine: [], price: [], area: [] };
  panel.querySelectorAll(".filter-chip").forEach((chip) => {
    const group = chip.dataset.filterGroup;
    const value = chip.dataset.filterValue;
    if (!options[group] || !value) return;
    const labelNode = chip.querySelector(".filter-chip__label");
    options[group].push({ value, label: labelNode ? labelNode.textContent.trim() : value });
  });

  let active = readQuery(options);
  let pending = cloneState(active);
  let panelOpen = false;
  let sheetOpen = false;
  let previousFocus = null;
  let toastSnapshot = null;
  let toastTimer = 0;
  let toastShownAt = 0;
  let toastRemaining = TOAST_DURATION;
  let toastPaused = false;
  let toastVisible = false;
  let liveTimer = 0;

  function labelFor(group, value) {
    const option = options[group].find((entry) => entry.value === value);
    return option ? option.label : value;
  }

  function matches(item, state) {
    if (state.cuisine.length && !state.cuisine.includes(item.dataset.cuisine || "")) return false;
    if (state.price.length && !state.price.includes(item.dataset.price || "")) return false;
    if (state.area.length && !state.area.includes(item.dataset.area || "")) return false;
    return true;
  }

  function countMatches(state) {
    return items.reduce((sum, item) => sum + (matches(item, state) ? 1 : 0), 0);
  }

  function setPressed(root, state) {
    if (!root) return;
    root.querySelectorAll(".filter-chip").forEach((chip) => {
      const group = chip.dataset.filterGroup;
      const value = chip.dataset.filterValue;
      const pressed = Boolean(state[group] && state[group].includes(value));
      chip.setAttribute("aria-pressed", String(pressed));
    });
  }

  function applyVisibility(state) {
    let visibleTotal = 0;
    for (const section of sections) {
      const sectionItems = Array.from(section.querySelectorAll("[data-filter-item]"));
      let visible = 0;
      for (const item of sectionItems) {
        const show = matches(item, state);
        item.hidden = !show;
        if (show) visible += 1;
      }
      visibleTotal += visible;
      const content = section.querySelector("[data-tier-content]");
      const empty = section.querySelector("[data-tier-empty]");
      const isEmpty = visible === 0;
      section.classList.toggle("tier--empty", isEmpty);
      if (content) content.hidden = isEmpty;
      if (empty) empty.hidden = !isEmpty;
      section.hidden = false;
    }
    const none = visibleTotal === 0;
    if (noResults) noResults.hidden = !none;
    if (none) {
      for (const section of sections) section.hidden = true;
    }
    return visibleTotal;
  }

  function announce(visibleTotal) {
    if (!live) return;
    const message =
      visibleTotal === 1 && t("filters.results.sr.one")
        ? t("filters.results.sr.one")
        : fill(t("filters.results.sr"), { n: visibleTotal });
    window.clearTimeout(liveTimer);
    live.textContent = "";
    liveTimer = window.setTimeout(() => {
      liveTimer = 0;
      if (live.isConnected) live.textContent = message;
    }, 20);
  }

  function updateToggle(activeCount) {
    const countNode = toggle.querySelector("[data-filter-count]");
    if (countNode) {
      countNode.textContent = String(activeCount);
      countNode.hidden = activeCount === 0;
    }
    toggle.classList.toggle("is-active", activeCount > 0);
    const label =
      activeCount === 1 && t("filters.toggle.sr.one")
        ? t("filters.toggle.sr.one")
        : fill(t("filters.toggle.sr"), { n: activeCount });
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("aria-expanded", String(panelOpen || sheetOpen));
  }

  function renderActiveBar(state, visibleTotal) {
    if (!activeBar) return;
    const activeCount = stateCount(state);
    activeBar.hidden = activeCount === 0;
    if (activeCount === 0) {
      if (activeTags) activeTags.innerHTML = "";
      return;
    }
    if (activeCountNode) {
      activeCountNode.textContent = fill(t("filters.showing"), { n: visibleTotal, total });
    }
    if (activeTags) {
      activeTags.innerHTML = "";
      for (const group of GROUPS) {
        for (const value of state[group]) {
          const label = labelFor(group, value);
          const tag = document.createElement("span");
          tag.className = "filter-tag";
          const text = document.createElement("span");
          text.className = "filter-tag__label";
          text.textContent = label;
          const remove = document.createElement("button");
          remove.type = "button";
          remove.className = "filter-tag__remove";
          remove.dataset.filterGroup = group;
          remove.dataset.filterValue = value;
          remove.setAttribute("aria-label", fill(t("filters.tag.remove.sr"), { filter: label }));
          remove.innerHTML = CLOSE_ICON;
          tag.append(text, remove);
          activeTags.appendChild(tag);
        }
      }
    }
    if (activeClear) {
      activeClear.textContent =
        visibleTotal === 0 && t("filters.clearAll") ? t("filters.clearAll") : t("filters.clear");
    }
  }

  function updatePanel(state, visibleTotal) {
    if (panelCount) {
      panelCount.textContent = fill(t("filters.showing.restaurants"), { n: visibleTotal, total });
    }
    if (panelClear) panelClear.hidden = stateCount(state) === 0;
  }

  function updateSheet(state) {
    if (!sheet) return;
    setPressed(sheet, state);
    const n = countMatches(state);
    const applyButton = sheet.querySelector("[data-sheet-apply]");
    if (applyButton) {
      applyButton.textContent =
        n === 1 && t("filters.apply.one") ? t("filters.apply.one") : fill(t("filters.apply"), { n });
    }
    const clearButton = sheet.querySelector("[data-sheet-clear]");
    if (clearButton) clearButton.hidden = stateCount(state) === 0;
  }

  function render(state, { announce: shouldAnnounce = false } = {}) {
    const visibleTotal = applyVisibility(state);
    setPressed(panel, state);
    updatePanel(state, visibleTotal);
    renderActiveBar(state, visibleTotal);
    updateToggle(stateCount(state));
    if (shouldAnnounce) announce(visibleTotal);
    document.dispatchEvent(new CustomEvent("filters:change", { detail: { total: visibleTotal } }));
    return visibleTotal;
  }

  function openPanel() {
    panelOpen = true;
    panel.hidden = false;
  }

  function closePanel() {
    panelOpen = false;
    panel.hidden = true;
  }

  function sheetFocusable() {
    if (!sheet) return [];
    return Array.from(
      sheet.querySelectorAll(
        'button:not([disabled]):not([hidden]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((node) => node.getClientRects().length > 0);
  }

  function openSheet() {
    if (!sheetLayer || !sheet) return;
    pending = cloneState(active);
    updateSheet(pending);
    previousFocus = toggle;
    sheetOpen = true;
    sheetLayer.hidden = false;
    document.documentElement.classList.add("is-sheet-open");
    const closeButton = sheet.querySelector("[data-filter-sheet-close]");
    const target = closeButton || sheetFocusable()[0] || sheet;
    try {
      target.focus({ preventScroll: true });
    } catch (error) {
      target.focus();
    }
  }

  function closeSheet({ apply = false } = {}) {
    if (!sheetOpen) return;
    if (apply) {
      active = cloneState(pending);
      writeQuery(active);
    }
    sheetOpen = false;
    if (sheetLayer) sheetLayer.hidden = true;
    document.documentElement.classList.remove("is-sheet-open");
    pending = cloneState(active);
    updateSheet(pending);
    if (apply) render(active, { announce: true });
    else updateToggle(stateCount(active));
    const target = previousFocus && previousFocus.isConnected ? previousFocus : toggle;
    previousFocus = null;
    try {
      target.focus({ preventScroll: true });
    } catch (error) {
      target.focus();
    }
  }

  function showToast(snapshot) {
    if (!toast) return;
    toastSnapshot = snapshot;
    toast.hidden = false;
    toastVisible = true;
    toastPaused = false;
    scheduleToast(TOAST_DURATION);
  }

  function scheduleToast(ms) {
    window.clearTimeout(toastTimer);
    toastShownAt = Date.now();
    toastRemaining = ms;
    toastTimer = window.setTimeout(() => hideToast(false), ms);
  }

  function pauseToast() {
    if (!toastVisible || toastPaused) return;
    toastPaused = true;
    window.clearTimeout(toastTimer);
    toastTimer = 0;
    toastRemaining = Math.max(0, toastRemaining - (Date.now() - toastShownAt));
  }

  function resumeToast() {
    if (!toastVisible || !toastPaused) return;
    toastPaused = false;
    scheduleToast(toastRemaining);
  }

  function hideToast(restoreFocus) {
    if (!toast) return;
    const hadFocus = toast.contains(document.activeElement);
    window.clearTimeout(toastTimer);
    toastTimer = 0;
    toast.hidden = true;
    toastVisible = false;
    toastPaused = false;
    toastSnapshot = null;
    if (restoreFocus || hadFocus) {
      try {
        toggle.focus({ preventScroll: true });
      } catch (error) {
        toggle.focus();
      }
    }
  }

  function clearFilters() {
    if (stateCount(active) === 0) return;
    const snapshot = cloneState(active);
    active = emptyState();
    writeQuery(active);
    render(active, { announce: true });
    if (sheetOpen) {
      pending = cloneState(active);
      updateSheet(pending);
    }
    showToast(snapshot);
  }

  toggle.addEventListener(
    "click",
    () => {
      if (desktopQuery.matches) {
        if (panelOpen) closePanel();
        else openPanel();
        updateToggle(stateCount(active));
        return;
      }
      if (sheetOpen) closeSheet({ apply: false });
      else openSheet();
      updateToggle(stateCount(active));
    },
    { signal },
  );

  panel.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener(
      "click",
      () => {
        toggleValue(active, chip.dataset.filterGroup, chip.dataset.filterValue, options);
        hideToast(false);
        writeQuery(active);
        render(active, { announce: true });
      },
      { signal },
    );
  });

  if (sheet) {
    sheet.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener(
        "click",
        () => {
          toggleValue(pending, chip.dataset.filterGroup, chip.dataset.filterValue, options);
          updateSheet(pending);
        },
        { signal },
      );
    });
    const sheetClose = sheet.querySelector("[data-filter-sheet-close]");
    if (sheetClose) sheetClose.addEventListener("click", () => closeSheet({ apply: false }), { signal });
    const sheetApply = sheet.querySelector("[data-sheet-apply]");
    if (sheetApply) sheetApply.addEventListener("click", () => closeSheet({ apply: true }), { signal });
  }

  const scrim = document.querySelector("[data-filter-sheet-scrim]");
  if (scrim) scrim.addEventListener("click", () => closeSheet({ apply: false }), { signal });

  document.querySelectorAll("[data-clear-filters]").forEach((button) => {
    button.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        const inSheet = button.closest ? button.closest("[data-filter-sheet]") : null;
        if (inSheet && stateCount(active) === 0) {
          pending = emptyState();
          updateSheet(pending);
          return;
        }
        clearFilters();
      },
      { signal },
    );
  });

  if (activeTags) {
    activeTags.addEventListener(
      "click",
      (event) => {
        const button = event.target.closest ? event.target.closest(".filter-tag__remove") : null;
        if (!button) return;
        removeValue(active, button.dataset.filterGroup, button.dataset.filterValue);
        hideToast(false);
        writeQuery(active);
        render(active, { announce: true });
      },
      { signal },
    );
  }

  if (toast) {
    toast.addEventListener("pointerenter", pauseToast, { signal });
    toast.addEventListener("pointerleave", resumeToast, { signal });
    toast.addEventListener("focusin", pauseToast, { signal });
    toast.addEventListener(
      "focusout",
      (event) => {
        if (toast.contains(event.relatedTarget)) return;
        resumeToast();
      },
      { signal },
    );
  }
  if (toastUndo) {
    toastUndo.addEventListener(
      "click",
      () => {
        const snapshot = toastSnapshot ? cloneState(toastSnapshot) : null;
        hideToast(false);
        if (!snapshot) return;
        active = snapshot;
        writeQuery(active);
        render(active, { announce: true });
        if (sheetOpen) {
          pending = cloneState(active);
          updateSheet(pending);
        }
        try {
          toggle.focus({ preventScroll: true });
        } catch (error) {
          toggle.focus();
        }
      },
      { signal },
    );
  }
  if (toastClose) {
    toastClose.addEventListener("click", () => hideToast(true), { signal });
  }

  document.addEventListener(
    "keydown",
    (event) => {
      if (!sheetOpen || !sheet) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeSheet({ apply: false });
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = sheetFocusable();
      if (!focusables.length) {
        event.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const current = document.activeElement;
      if (event.shiftKey) {
        if (current === first || !sheet.contains(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last || !sheet.contains(current)) {
        event.preventDefault();
        first.focus();
      }
    },
    { signal },
  );

  const onViewportChange = () => {
    if (desktopQuery.matches) {
      if (sheetOpen) closeSheet({ apply: false });
    } else if (panelOpen) {
      closePanel();
      updateToggle(stateCount(active));
    }
  };
  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", onViewportChange, { signal });
  } else if (typeof desktopQuery.addListener === "function") {
    desktopQuery.addListener(onViewportChange);
  }

  signal.addEventListener(
    "abort",
    () => {
      window.clearTimeout(toastTimer);
      window.clearTimeout(liveTimer);
      document.documentElement.classList.remove("is-sheet-open");
    },
    { once: true },
  );

  updateSheet(pending);
  render(active, { announce: false });
}
