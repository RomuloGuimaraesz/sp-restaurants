/* Single itinerary state module. Components read state through this module and
   subscribe to document events; no component touches localStorage directly. */
const STORAGE_KEY = "sp-restaurants-itinerary";
const FORMAT_VERSION = 1;

let data = { restaurants: [] };
const byId = new Map();
let items = [];
let form = { title: "", name: "", date: "", lang: null };
let storageAvailable = false;

function storage() {
  try {
    const s = window.localStorage;
    return s || null;
  } catch (error) {
    return null;
  }
}

function probeStorage() {
  try {
    const target = window.localStorage;
    if (!target) return null;
    const key = "sp-restaurants-storage-probe";
    target.setItem(key, "1");
    target.removeItem(key);
    return target;
  } catch (error) {
    return null;
  }
}

function nameOf(id) {
  const r = byId.get(id);
  return r ? r.name : String(id);
}

function notify(type, detail = {}) {
  if (typeof document === "undefined") return;
  document.dispatchEvent(
    new CustomEvent("itinerary:change", {
      detail: { type, name: detail.id ? nameOf(detail.id) : "", ...detail },
    }),
  );
}

function save() {
  if (!storageAvailable) return;
  const target = storage();
  if (!target) return;
  try {
    target.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: FORMAT_VERSION,
        items: items.map((item) => ({ id: item.id, note: item.note })),
        form: {
          title: form.title,
          name: form.name,
          date: form.date,
          lang: form.lang,
        },
      }),
    );
  } catch (error) {
    /* Storage can disappear or reject writes; the in-memory itinerary keeps working. */
  }
}

function sanitizeForm(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const lang = source.lang === "en" || source.lang === "pt-BR" ? source.lang : null;
  return {
    title: typeof source.title === "string" ? source.title.slice(0, 60) : "",
    name: typeof source.name === "string" ? source.name.slice(0, 60) : "",
    date: typeof source.date === "string" ? source.date : "",
    lang,
  };
}

function load() {
  const target = storage();
  if (!target) return;
  let changed = false;
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== FORMAT_VERSION || !Array.isArray(parsed.items)) {
      changed = true;
      items = [];
      form = sanitizeForm(null);
    } else {
      const seen = new Set();
      const next = [];
      for (const entry of parsed.items) {
        if (!entry || typeof entry.id !== "string") {
          changed = true;
          continue;
        }
        if (!byId.has(entry.id) || seen.has(entry.id)) {
          changed = true;
          continue;
        }
        seen.add(entry.id);
        const note = typeof entry.note === "string" ? entry.note.slice(0, 200) : "";
        if (typeof entry.note === "string" && entry.note.length > 200) changed = true;
        next.push({ id: entry.id, note });
      }
      items = next;
      const rawForm = sanitizeForm(parsed.form);
      if (parsed.form && (parsed.form.title || parsed.form.name || parsed.form.date || parsed.form.lang)) {
        const title = typeof parsed.form.title === "string" ? parsed.form.title : "";
        const name = typeof parsed.form.name === "string" ? parsed.form.name : "";
        if (title.length > 60 || name.length > 60) changed = true;
      }
      form = rawForm;
    }
  } catch (error) {
    items = [];
    form = sanitizeForm(null);
    changed = true;
  }
  if (changed) save();
}

export function initStore() {
  const dataNode = document.getElementById("restaurants-data");
  if (dataNode) {
    try {
      const parsed = JSON.parse(dataNode.textContent || "{}");
      if (parsed && Array.isArray(parsed.restaurants)) data = parsed;
    } catch (error) {
      data = { restaurants: [] };
    }
  }
  byId.clear();
  for (const restaurant of data.restaurants || []) {
    if (restaurant && typeof restaurant.id === "string") byId.set(restaurant.id, restaurant);
  }
  items = [];
  form = sanitizeForm(null);
  storageAvailable = Boolean(probeStorage());
  load();
}

export const store = {
  STORAGE_KEY,
  FORMAT_VERSION,
  hasStorage() {
    return storageAvailable;
  },
  getData() {
    return data;
  },
  getRestaurant(id) {
    return byId.get(id) || null;
  },
  getRestaurants() {
    return (data.restaurants || []).slice();
  },
  getItems() {
    return items.map((item) => ({ id: item.id, note: item.note }));
  },
  getItem(id) {
    const found = items.find((item) => item.id === id);
    return found ? { ...found } : null;
  },
  count() {
    return items.length;
  },
  has(id) {
    return items.some((item) => item.id === id);
  },
  getNote(id) {
    const found = items.find((item) => item.id === id);
    return found ? found.note : "";
  },
  add(id) {
    if (!byId.has(id) || items.some((item) => item.id === id)) return false;
    items.push({ id, note: "" });
    save();
    notify("added", { id, n: items.length });
    return true;
  },
  remove(id) {
    const index = items.findIndex((item) => item.id === id);
    if (index < 0) return null;
    const [removed] = items.splice(index, 1);
    save();
    const snapshot = { id: removed.id, note: removed.note, index, name: nameOf(removed.id) };
    notify("removed", { id: removed.id, n: items.length, index });
    return snapshot;
  },
  restore(snapshot) {
    if (!snapshot || !byId.has(snapshot.id) || items.some((item) => item.id === snapshot.id)) return false;
    const index = Math.max(0, Math.min(Number(snapshot.index) || 0, items.length));
    items.splice(index, 0, { id: snapshot.id, note: typeof snapshot.note === "string" ? snapshot.note.slice(0, 200) : "" });
    save();
    notify("added", { id: snapshot.id, n: items.length, restored: true });
    return true;
  },
  toggle(id) {
    if (this.has(id)) {
      this.remove(id);
      return "removed";
    }
    this.add(id);
    return "added";
  },
  moveTo(id, newIndex, options = {}) {
    const from = items.findIndex((item) => item.id === id);
    if (from < 0) return false;
    let to = Math.max(0, Math.min(Number(newIndex) || 0, items.length - 1));
    if (to === from) return false;
    const [item] = items.splice(from, 1);
    items.splice(to, 0, item);
    save();
    if (options.announce !== false) notify("moved", { id, i: to + 1, total: items.length });
    return true;
  },
  reorderFromDom(ids, movedId) {
    const ordered = [];
    const seen = new Set();
    for (const id of ids) {
      const found = items.find((item) => item.id === id);
      if (found && !seen.has(id)) {
        ordered.push(found);
        seen.add(id);
      }
    }
    for (const item of items) {
      if (!seen.has(item.id)) ordered.push(item);
    }
    const oldIndex = items.findIndex((item) => item.id === movedId);
    const changed = ordered.some((item, index) => item.id !== items[index].id);
    if (!changed) return false;
    items = ordered;
    save();
    const newIndex = items.findIndex((item) => item.id === movedId);
    if (movedId && newIndex >= 0) {
      notify("moved", { id: movedId, i: newIndex + 1, total: items.length });
    } else {
      notify("reordered", { n: items.length });
    }
    return true;
  },
  setNote(id, note) {
    const found = items.find((item) => item.id === id);
    if (!found) return "";
    const clean = String(note == null ? "" : note).slice(0, 200);
    if (found.note === clean) return clean;
    found.note = clean;
    save();
    notify("note", { id });
    return clean;
  },
  getForm() {
    return { ...form };
  },
  setForm(patch) {
    if (!patch || typeof patch !== "object") return;
    let changed = false;
    for (const key of ["title", "name", "date", "lang"]) {
      if (!Object.prototype.hasOwnProperty.call(patch, key)) continue;
      let value = patch[key];
      if (key === "title" || key === "name") value = typeof value === "string" ? value.slice(0, 60) : "";
      else if (key === "date") value = typeof value === "string" ? value : "";
      else if (key === "lang") value = value === "en" || value === "pt-BR" ? value : null;
      if (form[key] !== value) {
        form[key] = value;
        changed = true;
      }
    }
    if (changed) save();
  },
};
