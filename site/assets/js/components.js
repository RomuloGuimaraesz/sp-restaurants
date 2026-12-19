import { fill, getDictionary, getLocale, getTranslations, t } from "./i18n.js";
import { store } from "./itinerary-store.js";

const ICON_PATHS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  grip: '<circle cx="9" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="17" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="17" r="1" fill="currentColor" stroke="none"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v6M12 16.5v.01"/>',
  "arrow-left": '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  "arrow-up": '<path d="M12 19V5M6 11l6-6 6 6"/>',
  "arrow-down": '<path d="M12 5v14M6 13l6 6 6-6"/>',
  spinner: '<path d="M12 3a9 9 0 1 0 9 9"/>',
  file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
};

function icon(name, className = "", size = 24) {
  return `<svg class="icon${className ? ` ${className}` : ""}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false">${ICON_PATHS[name] || ""}</svg>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const MONTH_NAMES = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
  janeiro: 1, fevereiro: 2, marco: 3, abril: 4, maio: 5, junho: 6,
  julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12,
  fev: 2, abr: 4, mai: 5, ago: 8, set: 9, out: 10, dez: 12,
};

function stripAccents(value) {
  return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function monthNumber(token) {
  const key = stripAccents(token).toLowerCase().replace(/\.$/, "");
  return MONTH_NAMES[key] || 0;
}

function parseDateValue(raw) {
  const value = String(raw == null ? "" : raw).trim();
  if (!value) return null;
  let y = 0;
  let m = 0;
  let d = 0;
  const iso = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) {
    y = Number(iso[1]);
    m = Number(iso[2]);
    d = Number(iso[3]);
  } else {
    let match = value.match(/^(\d{1,2})\s+de\s+([A-Za-zÀ-ÿ.]+)\s+de\s+(\d{4})$/);
    if (!match) match = value.match(/^(\d{1,2})\s+([A-Za-zÀ-ÿ.]+)\s+(\d{4})$/);
    if (match) {
      d = Number(match[1]);
      m = monthNumber(match[2]);
      y = Number(match[3]);
    } else {
      match = value.match(/^([A-Za-zÀ-ÿ.]+)\s+(\d{1,2}),?\s+(\d{4})$/);
      if (match) {
        m = monthNumber(match[1]);
        d = Number(match[2]);
        y = Number(match[3]);
      } else {
        match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (match) {
          d = Number(match[1]);
          m = Number(match[2]);
          y = Number(match[3]);
        }
      }
    }
  }
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const utc = Date.UTC(y, m - 1, d);
  const check = new Date(utc);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
  return {
    iso: `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    utc,
  };
}

function todayUtc() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

function countLabelFor(n) {
  if (Number(n) === 1 && t("itinerary.count.one")) return t("itinerary.count.one");
  return t("itinerary.count", { n });
}

function tierLabel(stars) {
  if (Number(stars) === 3) return t("tiers.three");
  if (Number(stars) === 2) return t("tiers.two");
  return t("tiers.one");
}

function readPrintPalette() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name) => styles.getPropertyValue(name).trim();
  return {
    paper: read("--color-print-paper"),
    primary: read("--color-print-primary"),
    secondary: read("--color-print-secondary"),
    hairline: read("--color-print-hairline"),
    accent: read("--color-print-accent"),
  };
}

class SpItineraryToggle extends HTMLElement {
  connectedCallback() {
    this.controller = new AbortController();
    this.id = this.dataset.restaurantId || "";
    this.name = this.dataset.restaurantName || "";
    const name = this.name;
    this.innerHTML = `<button type="button" class="toggle" aria-pressed="false" aria-label="${escapeHtml(fill(t("itinerary.add.sr"), { name }))}"><span class="toggle__icon toggle__icon--plus">${icon("plus")}</span><span class="toggle__icon toggle__icon--check">${icon("check")}</span></button>`;
    this.button = this.querySelector("button");
    this.button.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        event.stopPropagation();
        store.toggle(this.id);
        this.update();
      },
      { signal: this.controller.signal },
    );
    this.onStoreChange = () => this.update();
    document.addEventListener("itinerary:change", this.onStoreChange, { signal: this.controller.signal });
    this.update();
  }

  disconnectedCallback() {
    if (this.controller) this.controller.abort();
  }

  update() {
    if (!this.button) return;
    const added = store.has(this.id);
    this.button.classList.toggle("toggle--added", added);
    this.button.setAttribute("aria-pressed", String(added));
  }
}

class SpItineraryCounter extends HTMLElement {
  connectedCallback() {
    this.controller = new AbortController();
    const href = this.dataset.href || "#";
    const selected = this.dataset.selected === "true";
    const surface = this.dataset.surface === "media";
    this.innerHTML = `<a class="counter${surface ? " counter--media" : ""}${selected ? " counter--selected" : ""}" href="${escapeHtml(href)}" data-internal${selected ? ' aria-current="page"' : ""}><span class="counter__label">${escapeHtml(t("itinerary.counter"))}</span><span class="counter__count" data-counter-count>0</span></a>`;
    this.link = this.querySelector("a");
    this.countNode = this.querySelector("[data-counter-count]");
    this.onStoreChange = () => this.update();
    document.addEventListener("itinerary:change", this.onStoreChange, { signal: this.controller.signal });
    this.update();
  }

  disconnectedCallback() {
    if (this.controller) this.controller.abort();
  }

  update() {
    if (!this.link) return;
    const n = store.count();
    this.link.classList.toggle("counter--filled", n > 0);
    this.countNode.textContent = String(n);
    this.link.setAttribute("aria-label", fill(t("itinerary.counter.sr"), { n }));
  }
}

class SpItineraryRow extends HTMLElement {
  connectedCallback() {
    this.controller = new AbortController();
    this.id = this.dataset.id || "";
    this.index = Number(this.dataset.index) || 0;
    this.render();
  }

  disconnectedCallback() {
    if (this.controller) this.controller.abort();
  }

  render() {
    const restaurant = store.getRestaurant(this.id);
    if (!restaurant) {
      this.innerHTML = "";
      return;
    }
    const item = store.getItem(this.id) || { id: this.id, note: "" };
    const name = restaurant.name;
    const locale = getLocale();
    const cuisine = restaurant.cuisine?.[locale] || restaurant.cuisine?.en || "";
    const level =
      Number.isInteger(restaurant.priceLevel) && restaurant.priceLevel >= 1 && restaurant.priceLevel <= 4
        ? restaurant.priceLevel
        : null;
    const metaParts = [];
    if (cuisine) metaParts.push(escapeHtml(cuisine));
    if (level) {
      metaParts.push(
        `<span aria-hidden="true">${"$".repeat(level)}</span><span class="sr-only">${escapeHtml(fill(t("card.price.sr"), { n: level }))}</span>`,
      );
    }
    const meta = metaParts.join(" · ");
    const assets = document.body.dataset.assets || "assets/";
    const image = restaurant.image;
    const alt = image?.alt?.[locale] || image?.alt?.en || name;
    const note = item.note || "";
    const noteId = `note-${this.id}`;
    const hintId = `note-hint-${this.id}`;
    const countId = `note-count-${this.id}`;
    const first = this.index === 0;
    const last = this.index === store.count() - 1;
    const thumbFallback = `<div class="itinerary-row__thumb itinerary-row__thumb--empty" data-thumb-fallback><span>${escapeHtml(name)}</span></div>`;
    const thumb = image?.src
      ? `<div class="itinerary-row__thumb" data-thumb><img src="${escapeHtml(assets + String(image.src).replace(/^\/+/, ""))}" alt="${escapeHtml(alt)}" width="160" height="104" loading="lazy" decoding="async"></div>`
      : thumbFallback;

    this.innerHTML = `<div class="itinerary-row" data-row>
  <div class="itinerary-row__drag-col">
    <span class="itinerary-row__grip" data-drag-handle aria-hidden="true">${icon("grip")}</span>
    <span class="sr-only">${escapeHtml(fill(t("itinerary.drag.sr"), { name }))}</span>
    <button type="button" class="icon-button itinerary-row__move" data-action="up" aria-label="${escapeHtml(fill(t("itinerary.move.up.sr"), { name }))}"${first ? ' aria-disabled="true"' : ""}>${icon("arrow-up")}</button>
    <button type="button" class="icon-button itinerary-row__move" data-action="down" aria-label="${escapeHtml(fill(t("itinerary.move.down.sr"), { name }))}"${last ? ' aria-disabled="true"' : ""}>${icon("arrow-down")}</button>
  </div>
  ${thumb}
  <div class="itinerary-row__info">
    <p class="itinerary-row__tier">${escapeHtml(tierLabel(restaurant.stars))}</p>
    <p class="itinerary-row__name">${escapeHtml(name)}</p>
    <p class="itinerary-row__meta">${meta}</p>
  </div>
  <div class="itinerary-row__note">
    <label class="itinerary-row__note-label" for="${escapeHtml(noteId)}">${escapeHtml(t("itinerary.note.field.label"))}</label>
    <input class="itinerary-row__note-input" id="${escapeHtml(noteId)}" type="text" maxlength="200" value="${escapeHtml(note)}" placeholder="${escapeHtml(t("itinerary.note.placeholder"))}" aria-label="${escapeHtml(fill(t("itinerary.note.label"), { name }))}" aria-describedby="${escapeHtml(hintId)} ${escapeHtml(countId)}" data-note-input>
    <span class="itinerary-row__note-counter" id="${escapeHtml(countId)}">${note.length}/200</span>
    <span class="sr-only" id="${escapeHtml(hintId)}">${escapeHtml(t("itinerary.note.hint"))}</span>
  </div>
  <button type="button" class="icon-button itinerary-row__remove" data-remove aria-label="${escapeHtml(fill(t("itinerary.remove.sr"), { name }))}">${icon("close")}</button>
</div>`;

    const input = this.querySelector("[data-note-input]");
    const counter = this.querySelector(`#${countId}`);
    if (input) {
      input.addEventListener(
        "input",
        () => {
          const clean = store.setNote(this.id, input.value);
          if (input.value !== clean) input.value = clean;
          if (counter) counter.textContent = `${clean.length}/200`;
        },
        { signal: this.controller.signal },
      );
    }
    const thumbNode = this.querySelector("[data-thumb]");
    if (thumbNode) {
      const img = thumbNode.querySelector("img");
      if (img) {
        img.addEventListener(
          "error",
          () => {
            if (thumbNode.parentNode) thumbNode.outerHTML = thumbFallback;
          },
          { once: true, signal: this.controller.signal },
        );
      }
    }
  }
}

class SpItineraryList extends HTMLElement {
  connectedCallback() {
    this.controller = new AbortController();
    this.setAttribute("tabindex", "-1");
    this.onStoreChange = (event) => {
      const detail = event.detail || {};
      if (detail.type === "note" || detail.type === "form") return;
      if (this.dragging) return;
      this.render();
    };
    this.onClick = (event) => {
      const moveBtn = event.target.closest ? event.target.closest("[data-action]") : null;
      if (moveBtn) {
        if (moveBtn.getAttribute("aria-disabled") === "true") return;
        const row = moveBtn.closest("sp-itinerary-row");
        if (!row) return;
        const id = row.dataset.id;
        const action = moveBtn.dataset.action;
        const index = store.getItems().findIndex((item) => item.id === id);
        if (index < 0) return;
        const target = action === "up" ? index - 1 : index + 1;
        if (target < 0 || target >= store.count()) return;
        this.focusAfterRender = { id, action };
        if (!store.moveTo(id, target)) this.focusAfterRender = null;
        return;
      }
      const removeBtn = event.target.closest ? event.target.closest("[data-remove]") : null;
      if (removeBtn) {
        const row = removeBtn.closest("sp-itinerary-row");
        if (!row) return;
        const id = row.dataset.id;
        const index = store.getItems().findIndex((item) => item.id === id);
        if (index < 0) return;
        this.hideToast();
        const snapshot = store.remove(id);
        if (!snapshot) return;
        this.showUndoToast(snapshot);
        const rows = this.rowElements();
        if (rows.length) {
          const next = rows[Math.min(index, rows.length - 1)];
          const targetBtn = next.querySelector("[data-remove]");
          if (targetBtn) targetBtn.focus({ preventScroll: true });
        } else {
          this.focus();
        }
      }
    };
    this.onPointerDown = (event) => {
      const handle = event.target.closest ? event.target.closest("[data-drag-handle]") : null;
      if (!handle) return;
      const row = handle.closest("sp-itinerary-row");
      if (!row || store.count() < 2) return;
      event.preventDefault();
      this.hideToast();
      this.dragging = { row, id: row.dataset.id, pointerId: event.pointerId };
      const inner = row.querySelector(".itinerary-row");
      if (inner) inner.classList.add("is-dragging");
    };
    this.onPointerMove = (event) => {
      if (!this.dragging || event.pointerId !== this.dragging.pointerId) return;
      const { row } = this.dragging;
      event.preventDefault();
      const rows = this.rowElements();
      let beforeRow = null;
      for (const candidate of rows) {
        if (candidate === row) continue;
        const rect = candidate.getBoundingClientRect();
        if (event.clientY < rect.top + rect.height / 2) {
          beforeRow = candidate;
          break;
        }
      }
      if (beforeRow) {
        if (row.nextElementSibling !== beforeRow) this.insertBefore(row, beforeRow);
      } else {
        const last = rows[rows.length - 1];
        if (last && last !== row && row !== last) this.appendChild(row);
      }
    };
    this.onPointerUp = (event) => {
      if (!this.dragging) return;
      if (event && event.pointerId !== undefined && event.pointerId !== this.dragging.pointerId) return;
      const { row, id } = this.dragging;
      const inner = row.querySelector(".itinerary-row");
      if (inner) inner.classList.remove("is-dragging");
      this.dragging = null;
      const ids = this.rowElements().map((el) => el.dataset.id);
      const changed = store.reorderFromDom(ids, id);
      if (!changed) {
        /* keep the visually moved DOM in sync with the stored order */
        this.render();
      }
    };
    this.onKeydown = (event) => {
      if (event.key !== "Escape") return;
      this.hideToast();
    };

    document.addEventListener("itinerary:change", this.onStoreChange, { signal: this.controller.signal });
    this.addEventListener("click", this.onClick, { signal: this.controller.signal });
    this.addEventListener("pointerdown", this.onPointerDown, { signal: this.controller.signal });
    document.addEventListener("pointermove", this.onPointerMove, { signal: this.controller.signal });
    document.addEventListener("pointerup", this.onPointerUp, { signal: this.controller.signal });
    document.addEventListener("pointercancel", this.onPointerUp, { signal: this.controller.signal });
    document.addEventListener("keydown", this.onKeydown, { signal: this.controller.signal });
    this.render();
  }

  disconnectedCallback() {
    if (this.controller) this.controller.abort();
    this.clearUndoTimer();
    if (this.toast && this.toast.parentNode) this.toast.remove();
    this.toast = null;
  }

  rowElements() {
    return Array.from(this.children).filter((el) => el.tagName === "SP-ITINERARY-ROW");
  }

  clearUndoTimer() {
    if (this.undoTimer) {
      window.clearTimeout(this.undoTimer);
      this.undoTimer = 0;
    }
  }

  hideToast() {
    this.clearUndoTimer();
    if (this.toast && this.toast.parentNode) this.toast.remove();
    this.toast = null;
  }

  showUndoToast(snapshot) {
    this.hideToast();
    const page = this.closest(".page") || document.body;
    const message = fill(t("itinerary.announce.removed"), { name: snapshot.name, n: store.count() });
    const toast = document.createElement("div");
    toast.className = "undo-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.innerHTML = `<span class="undo-toast__message">${escapeHtml(message)}</span><button type="button" class="undo-toast__button" data-undo-button>${escapeHtml(t("itinerary.undo"))}</button>`;
    page.appendChild(toast);
    this.toast = toast;
    const button = toast.querySelector("[data-undo-button]");
    const commitDismiss = (restoreFocus) => {
      const wasInside = toast.contains(document.activeElement);
      this.hideToast();
      if (restoreFocus || wasInside) this.focusAfterRemoval();
    };
    if (button) {
      button.addEventListener("click", () => {
        this.clearUndoTimer();
        const restoreFocus = true;
        this.hideToast();
        const restored = store.restore(snapshot);
        if (restored) {
          const row = this.rowElements().find((el) => el.dataset.id === snapshot.id);
          const target = row ? row.querySelector("[data-remove]") : null;
          if (target) target.focus({ preventScroll: true });
          else this.focus();
        } else {
          this.focusAfterRemoval();
        }
        if (restoreFocus) {
          /* focus already placed above */
        }
      });
    }
    this.undoTimer = window.setTimeout(() => commitDismiss(false), 5000);
  }

  focusAfterRemoval() {
    const rows = this.rowElements();
    if (rows.length) {
      const target = rows[rows.length - 1].querySelector("[data-remove]");
      if (target) target.focus({ preventScroll: true });
    } else {
      this.focus();
    }
  }

  render() {
    const items = store.getItems();
    const section = this.closest(".itinerary-list-section");
    const countTitle = section ? section.querySelector("[data-itinerary-count-title]") : null;
    if (countTitle) countTitle.textContent = countLabelFor(items.length);
    if (section) section.classList.toggle("is-empty", items.length === 0);

    if (!items.length) {
      const entryHref = this.dataset.entryHref || "./";
      this.innerHTML = `<div class="itinerary-empty">
  <span class="itinerary-empty__icon" aria-hidden="true">${icon("plus", "", 32)}</span>
  <p class="itinerary-empty__title">${escapeHtml(t("itinerary.empty.title"))}</p>
  <p class="itinerary-empty__body">${escapeHtml(t("itinerary.empty.body"))}</p>
  <a class="button button--secondary itinerary-empty__browse" data-internal href="${escapeHtml(entryHref)}">${icon("arrow-left")}<span class="button__label">${escapeHtml(t("itinerary.empty.browse"))}</span></a>
</div>`;
    } else {
      this.innerHTML = items
        .map((item, index) => `<sp-itinerary-row data-id="${escapeHtml(item.id)}" data-index="${index}"></sp-itinerary-row>`)
        .join("");
    }

    const focusTarget = this.focusAfterRender;
    this.focusAfterRender = null;
    if (focusTarget) {
      const row = this.rowElements().find((el) => el.dataset.id === focusTarget.id);
      const btn = row ? row.querySelector(`[data-action="${focusTarget.action}"]`) : null;
      if (btn) btn.focus({ preventScroll: true });
    }
  }
}

class SpPdfForm extends HTMLElement {
  connectedCallback() {
    this.controller = new AbortController();
    this.form = this.querySelector("form");
    if (!this.form) return;
    this.inputs = {
      title: this.querySelector('[data-field-input="title"]'),
      name: this.querySelector('[data-field-input="name"]'),
      date: this.querySelector('[data-field-input="date"]'),
    };
    this.radios = Array.from(this.querySelectorAll("[data-pdf-lang-option]"));
    this.summary = this.querySelector("[data-error-summary]");
    this.summaryTitle = this.querySelector("[data-error-summary-title]");
    this.summaryDetail = this.querySelector("[data-error-summary-detail]");
    this.summaryLinks = this.querySelector("[data-error-summary-links]");
    this.fieldWrappers = {
      title: this.querySelector('[data-field="title"]'),
      name: this.querySelector('[data-field="name"]'),
      date: this.querySelector('[data-field="date"]'),
    };
    this.fieldErrors = {
      title: this.querySelector('[data-field-error="title"]'),
      name: this.querySelector('[data-field-error="name"]'),
      date: this.querySelector('[data-field-error="date"]'),
    };
    this.generateButton = this.querySelector("[data-generate-button]");
    this.generateLabel = this.querySelector("[data-generate-label]");
    this.generateIcon = this.querySelector("[data-generate-icon]");
    this.generateSpinner = this.querySelector("[data-generate-spinner]");
    this.disabledReason = this.querySelector("[data-disabled-reason]");
    this.readyBlock = this.querySelector("[data-ready]");
    this.downloadLink = this.querySelector("[data-download-link]");
    this.editButton = this.querySelector("[data-edit-button]");
    this.errorBlock = this.querySelector("[data-generate-error]");
    this.retryButton = this.querySelector("[data-retry-button]");
    this.printButton = this.querySelector("[data-print-button]");
    this.live = this.querySelector("[data-generate-live]");
    this.fileNameNode = this.querySelector("[data-file-name]");
    this.fileMetaNode = this.querySelector("[data-file-meta]");
    this.state = { status: "idle", submitted: false, blobUrl: null, filename: "", sizeKB: 0 };

    this.applyStoredForm();
    this.bind();
    this.renderState();
    this.updateFileSummary();
    document.addEventListener(
      "itinerary:change",
      (event) => {
        const detail = event.detail || {};
        if (detail.type === "form") return;
        if (this.state.status === "generating") return;
        if (this.state.status === "ready" || this.state.status === "error") {
          this.resetToIdle();
        }
        this.updateFileSummary();
        this.updateGenerateAvailability();
      },
      { signal: this.controller.signal },
    );
  }

  disconnectedCallback() {
    if (this.controller) this.controller.abort();
    this.clearLiveTimer();
    if (this.state && this.state.blobUrl) {
      try {
        URL.revokeObjectURL(this.state.blobUrl);
      } catch (error) {
        /* ignore */
      }
      this.state.blobUrl = null;
    }
  }

  clearLiveTimer() {
    if (this.liveTimer) {
      window.clearTimeout(this.liveTimer);
      this.liveTimer = 0;
    }
  }

  announce(message) {
    if (!this.live) return;
    this.clearLiveTimer();
    this.live.textContent = "";
    this.liveTimer = window.setTimeout(() => {
      this.liveTimer = 0;
      if (this.live && this.live.isConnected) this.live.textContent = message;
    }, 20);
  }

  bind() {
    const signal = this.controller.signal;
    this.form.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();
        this.handleSubmit();
      },
      { signal },
    );
    for (const key of ["title", "name", "date"]) {
      const input = this.inputs[key];
      if (!input) continue;
      input.addEventListener(
        "input",
        () => {
          if (key === "title" || key === "name") {
            if (input.value.length > 60) input.value = input.value.slice(0, 60);
          }
          if (this.state.status === "ready" || this.state.status === "error") this.resetToIdle();
          this.persistForm();
          this.updateFileSummary();
          this.updateGenerateAvailability();
        },
        { signal },
      );
      input.addEventListener(
        "blur",
        () => {
          if (!this.state.submitted) return;
          this.validateAndRender({ focusSummary: false });
        },
        { signal },
      );
    }
    this.radios.forEach((radio) => {
      radio.addEventListener(
        "change",
        () => {
          if (this.state.status === "ready" || this.state.status === "error") this.resetToIdle();
          this.persistForm();
          this.updateFileSummary();
        },
        { signal },
      );
    });
    if (this.summary) {
      this.summary.addEventListener(
        "click",
        (event) => {
          const link = event.target.closest ? event.target.closest("a[href^='#']") : null;
          if (!link) return;
          event.preventDefault();
          const id = link.getAttribute("href").slice(1);
          const target = document.getElementById(id);
          if (target) {
            try {
              target.focus({ preventScroll: true });
            } catch (error) {
              target.focus();
            }
            if (typeof target.scrollIntoView === "function") target.scrollIntoView({ block: "nearest" });
          }
        },
        { signal },
      );
    }
    if (this.editButton) {
      this.editButton.addEventListener(
        "click",
        () => {
          this.resetToIdle();
          this.updateGenerateAvailability();
          if (this.inputs.title) this.inputs.title.focus({ preventScroll: true });
        },
        { signal },
      );
    }
    if (this.retryButton) {
      this.retryButton.addEventListener("click", () => this.handleSubmit(), { signal });
    }
    if (this.printButton) {
      this.printButton.addEventListener("click", () => window.print(), { signal });
    }
  }

  applyStoredForm() {
    const stored = store.getForm();
    if (this.inputs.title) this.inputs.title.value = stored.title.slice(0, 60);
    if (this.inputs.name) this.inputs.name.value = stored.name.slice(0, 60);
    if (this.inputs.date) this.inputs.date.value = stored.date;
    const lang = stored.lang === "en" || stored.lang === "pt-BR" ? stored.lang : getLocale();
    this.radios.forEach((radio) => {
      radio.checked = radio.value === lang;
    });
  }

  getPdfLang() {
    const checked = this.radios.find((radio) => radio.checked);
    if (checked && (checked.value === "en" || checked.value === "pt-BR")) return checked.value;
    return getLocale();
  }

  getRawValues() {
    return {
      title: this.inputs.title ? this.inputs.title.value : "",
      name: this.inputs.name ? this.inputs.name.value : "",
      date: this.inputs.date ? this.inputs.date.value : "",
      lang: this.getPdfLang(),
    };
  }

  persistForm() {
    const values = this.getRawValues();
    store.setForm({
      title: values.title.slice(0, 60),
      name: values.name.slice(0, 60),
      date: values.date,
      lang: values.lang,
    });
  }

  validateAll() {
    const values = this.getRawValues();
    const errors = {};
    const title = values.title.trim();
    const name = values.name.trim();
    const dateRaw = values.date.trim();
    if (!title) errors.title = "form.title.required";
    else if (values.title.length > 60) errors.title = "form.title.max";
    if (values.name.length > 60) errors.name = "form.name.max";
    let parsedDate = null;
    if (!dateRaw) errors.date = "form.date.required";
    else {
      parsedDate = parseDateValue(dateRaw);
      if (!parsedDate) errors.date = "form.date.required";
      else if (parsedDate.utc < todayUtc()) errors.date = "form.date.past";
    }
    return { errors, parsedDate, values: { title, name, dateRaw, lang: values.lang } };
  }

  validateAndRender({ focusSummary }) {
    const result = this.validateAll();
    this.showErrors(result.errors, result.values, { focusSummary });
    return result;
  }

  showErrors(errors, values, { focusSummary } = {}) {
    const keys = Object.keys(errors);
    const labels = {
      title: t("form.title.label"),
      name: t("form.name.label"),
      date: t("form.date.label"),
    };
    const inputNodes = { title: this.inputs.title, name: this.inputs.name, date: this.inputs.date };
    for (const key of ["title", "name", "date"]) {
      const wrapper = this.fieldWrappers[key];
      const errorNode = this.fieldErrors[key];
      const input = inputNodes[key];
      const hasError = Boolean(errors[key]);
      if (wrapper) wrapper.classList.toggle("is-error", hasError);
      if (input) {
        if (hasError) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
      if (errorNode) {
        if (hasError) {
          errorNode.innerHTML = `${icon("alert", "field__error-icon", 16)}<span>${escapeHtml(t(errors[key]))}</span>`;
          errorNode.hidden = false;
        } else {
          errorNode.innerHTML = "";
          errorNode.hidden = true;
        }
      }
    }
    if (!this.summary) return;
    if (!keys.length) {
      this.summary.hidden = true;
      this.summaryLinks.innerHTML = "";
      return;
    }
    const n = keys.length;
    const titleTemplate = n === 1 && t("form.errors.summary.one") ? t("form.errors.summary.one") : t("form.errors.summary", { n });
    const detailTemplate = n === 1 && t("form.errors.detail.one") ? t("form.errors.detail.one") : t("form.errors.detail");
    if (this.summaryTitle) this.summaryTitle.textContent = titleTemplate;
    if (this.summaryDetail) this.summaryDetail.textContent = detailTemplate;
    if (this.summaryLinks) {
      this.summaryLinks.innerHTML = keys
        .map((key) => {
          const targetId = key === "title" ? "pdf-title" : key === "name" ? "pdf-name" : "pdf-date";
          return `<li><a class="error-summary__link" href="#${targetId}" data-error-link="${key}">${escapeHtml(labels[key])}: ${escapeHtml(t(errors[key]))}</a></li>`;
        })
        .join("");
    }
    this.summary.hidden = false;
    if (focusSummary) {
      try {
        this.summary.focus({ preventScroll: true });
      } catch (error) {
        this.summary.focus();
      }
      if (typeof this.summary.scrollIntoView === "function") this.summary.scrollIntoView({ block: "nearest" });
    }
  }

  updateGenerateAvailability() {
    if (!this.generateButton) return;
    const count = store.count();
    const generating = this.state.status === "generating";
    const hidden = this.state.status === "ready" || this.state.status === "error";
    this.generateButton.hidden = hidden;
    this.generateButton.disabled = generating || count === 0;
    if (generating) this.generateButton.setAttribute("aria-busy", "true");
    else this.generateButton.removeAttribute("aria-busy");
    if (count === 0 && !generating) {
      if (this.disabledReason) this.disabledReason.hidden = false;
      this.generateButton.setAttribute("aria-describedby", "pdf-disabled-reason");
    } else {
      if (this.disabledReason) this.disabledReason.hidden = true;
      this.generateButton.removeAttribute("aria-describedby");
    }
  }

  renderState() {
    const status = this.state.status;
    const generating = status === "generating";
    if (this.form) {
      this.form.classList.toggle("is-generating", generating);
      this.form.classList.toggle("is-ready", status === "ready");
      this.form.classList.toggle("is-error", status === "error");
    }
    const fieldControls = [
      this.inputs.title,
      this.inputs.name,
      this.inputs.date,
      ...this.radios,
    ].filter(Boolean);
    fieldControls.forEach((control) => {
      control.disabled = generating;
    });
    if (this.generateLabel) this.generateLabel.textContent = generating ? t("generate.busy") : t("generate.button");
    if (this.generateIcon) this.generateIcon.hidden = generating;
    if (this.generateSpinner) this.generateSpinner.hidden = !generating;
    if (this.readyBlock) this.readyBlock.hidden = status !== "ready";
    if (this.downloadLink) this.downloadLink.hidden = status !== "ready";
    if (this.errorBlock) this.errorBlock.hidden = status !== "error";
    this.updateGenerateAvailability();
    this.updateFileSummary();
  }

  updateFileSummary() {
    if (!this.fileNameNode || !this.fileMetaNode) return;
    const count = store.count();
    const lang = this.getPdfLang();
    const languages = getDictionary(lang)["footer.language"];
    const langLabel = Array.isArray(languages) ? languages[lang === "pt-BR" ? 1 : 0] : lang;
    let meta = fill(t("pdf.file.meta"), { n: count, language: langLabel });
    let name = t("pdf.file.none");
    if (this.state.status === "ready" && this.state.filename) {
      name = this.state.filename;
      meta = `${meta} · ${fill(t("pdf.file.size"), { size: this.state.sizeKB })}`;
    } else if (count > 0) {
      const title = this.inputs.title ? this.inputs.title.value.trim() : "";
      const parsed = this.inputs.date ? parseDateValue(this.inputs.date.value.trim()) : null;
      if (title && parsed) name = fill(t("pdf.filename"), { date: parsed.iso });
    }
    this.fileNameNode.textContent = name;
    this.fileMetaNode.textContent = meta;
  }

  resetToIdle() {
    if (this.state.blobUrl) {
      try {
        URL.revokeObjectURL(this.state.blobUrl);
      } catch (error) {
        /* ignore */
      }
      this.state.blobUrl = null;
    }
    this.state.status = "idle";
    this.state.filename = "";
    this.state.sizeKB = 0;
    if (this.downloadLink) {
      this.downloadLink.removeAttribute("href");
      this.downloadLink.removeAttribute("download");
    }
    this.renderState();
  }

  async handleSubmit() {
    if (store.count() === 0) return;
    this.state.submitted = true;
    const result = this.validateAndRender({ focusSummary: true });
    if (Object.keys(result.errors).length) return;
    if (this.state.status === "generating") return;
    this.persistForm();
    if (this.state.blobUrl) {
      try {
        URL.revokeObjectURL(this.state.blobUrl);
      } catch (error) {
        /* ignore */
      }
      this.state.blobUrl = null;
    }
    this.state.status = "generating";
    this.state.filename = "";
    this.state.sizeKB = 0;
    this.renderState();
    this.announce(t("generate.busy"));
    try {
      const items = store.getItems().map((item) => {
        const restaurant = store.getRestaurant(item.id);
        return restaurant ? { ...restaurant, note: item.note } : null;
      }).filter(Boolean);
      const data = store.getData();
      const translations = getTranslations();
      const pdfStrings = translations[result.values.lang] || {};
      const payload = {
        locale: result.values.lang,
        title: result.values.title,
        name: result.values.name,
        dateISO: result.parsedDate.iso,
        restaurants: items,
        edition: data.edition || this.dataset.edition || "",
        editionDate: data.editionDate || "",
        verifiedAt: data.verifiedAt || this.dataset.verifiedAt || "",
        strings: pdfStrings,
        palette: readPrintPalette(),
      };
      const generator = await import(new URL("./pdf-generator.js", import.meta.url).href);
      const generated = await generator.generatePdf(payload);
      if (!this.isConnected || this.state.status !== "generating") return;
      const blob = new Blob([generated.bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      this.state.blobUrl = url;
      this.state.filename = generated.filename;
      this.state.sizeKB = generated.sizeKB;
      this.state.status = "ready";
      if (this.downloadLink) {
        this.downloadLink.href = url;
        this.downloadLink.download = generated.filename;
      }
      this.renderState();
      this.announce(t("generate.ready"));
      if (this.downloadLink) {
        try {
          this.downloadLink.focus({ preventScroll: true });
        } catch (error) {
          this.downloadLink.focus();
        }
      }
    } catch (error) {
      if (!this.isConnected || this.state.status !== "generating") return;
      this.state.status = "error";
      this.renderState();
      this.announce(t("generate.error"));
      if (this.retryButton) {
        try {
          this.retryButton.focus({ preventScroll: true });
        } catch (errorFocus) {
          this.retryButton.focus();
        }
      }
    }
  }
}

export function defineComponents() {
  if (!customElements.get("sp-itinerary-toggle")) customElements.define("sp-itinerary-toggle", SpItineraryToggle);
  if (!customElements.get("sp-itinerary-counter")) customElements.define("sp-itinerary-counter", SpItineraryCounter);
  if (!customElements.get("sp-itinerary-list")) customElements.define("sp-itinerary-list", SpItineraryList);
  if (!customElements.get("sp-itinerary-row")) customElements.define("sp-itinerary-row", SpItineraryRow);
  if (!customElements.get("sp-pdf-form")) customElements.define("sp-pdf-form", SpPdfForm);
}

export { parseDateValue };
