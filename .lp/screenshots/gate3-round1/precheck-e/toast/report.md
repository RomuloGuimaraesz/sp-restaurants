# Filter toast precheck

## Setup

- URL: `http://localhost:4174/?cuisine=japanese`
- Viewport: 1440 × 900 (device scale factor 1), headless Chrome 151 (`--headless=new`).
- Nothing was listening on port 4174 at the start, so a static server was started from `site/` (`python3 -m http.server 4174 --bind 127.0.0.1`) and left running.
- Only one headless Chrome was used at a time; it was closed at the end.
- The first `.clear-link` in the DOM (the "Clear filters" button in the active-filters bar) was clicked with a real mouse press/release at its center, hit-tested to the button (`371.4, 388`).
- No project files were edited, staged or committed (`git status` is clean). Scripts, logs and screenshots are in `/tmp/precheck-e/toast/`.

## Measurements

Toast element: `div.status-message.status-message--toast.status-message--info.filter-toast[data-filter-toast]` at `site/index.html:176`.

Before the click it has `hidden`, `display: none`, a 0×0 rect at the origin, and is not rendered.

| Requested time | Actual elapsed | `hidden` attribute | computed `display` | `visibility` | `opacity` | bounding box (`x, y, w × h`) | Inside viewport? |
|---|---|---|---|---|---|---|---|
| 100 ms | 122.1 ms | present (`true`) | `none` | `visible` | `1` | `0, 0, 0 × 0` | No — no rendered box (`intersectsViewport: false`) |
| 500 ms | 500.3 ms | present (`true`) | `none` | `visible` | `1` | `0, 0, 0 × 0` | No — no rendered box |
| 1 s | 1008 ms | present (`true`) | `none` | `visible` | `1` | `0, 0, 0 × 0` | No — no rendered box |
| 3 s | 3000.3 ms | present (`true`) | `none` | `visible` | `1` | `0, 0, 0 × 0` | No — no rendered box |
| 7 s | 7000.3 ms | present (`true`) | `none` | `visible` | `1` | `0, 0, 0 × 0` | No — no rendered box |

All `top`/`right`/`bottom`/`left` values are `0`; computed `position` is `fixed`, `z-index` is `70`. `visibility: visible` and `opacity: 1` are simply the CSS defaults; they are irrelevant because `display: none` removes the box entirely.

At every mark after the click, the toast currently in the document is **not the same DOM node** as the toast that was in the page before the click (and the pre-click node is no longer connected).

Screenshot at 500 ms: `/tmp/precheck-e/toast/toast-500ms.png` (1440 × 900). Capture started 500.2 ms after the click. The toast is not visible in it.

### Note on the 100 ms sample

The in-page 100 ms timer fired at 122.1 ms because the main thread was busy replacing the page body just before it. A separate identical run (`results-firstrun.json`, `toast-500ms-firstrun.png`) sampled at 101 ms and also found `hidden` present and `display: none`. The toast's exact disappearance varies with the fetch/replace scheduling (roughly between 20 ms and ~120 ms after the click), so it is gone by the 100 ms-ish samples and certainly by 500 ms onward.

## Relevant code and CSS

### `site/index.html`

- Line 176: the toast is server-rendered with the `hidden` attribute:
  ```html
  <div class="status-message status-message--toast status-message--info filter-toast" role="status" data-filter-toast hidden>
  ```

### `site/assets/js/filters.js`

- Line 8: `const TOAST_DURATION = 6000;` — the toast is designed to auto-hide after 6 seconds.
- Lines 342–349, `showToast(snapshot)`:
  ```js
  toast.hidden = false;
  toastVisible = true;
  toastPaused = false;
  scheduleToast(TOAST_DURATION);
  ```
  This does remove `hidden` and starts the 6 s timer.
- Lines 390–401, `clearFilters()`:
  - returns early only if no filter is active (here `?cuisine=japanese` is active, so it proceeds);
  - snapshots the filter state, resets it, calls `writeQuery(active)` (line 394) and `render(...)`, then calls `showToast(snapshot)` (line 400).
- Lines 452–467: the click listener for `[data-clear-filters]` calls `clearFilters()`.
- Line 81, inside `writeQuery()`: `window.history.replaceState(window.history.state, "", next);` — this changes the URL from `/?cuisine=japanese` to `/`.
- Lines 351–356, `scheduleToast(ms)`: sets a `setTimeout(() => hideToast(false), ms)`; `hideToast()` (lines 372–388) sets `toast.hidden = true`.

### `site/assets/css/styles.css`

- Lines 221–223:
  ```css
  [hidden] {
    display: none !important;
  }
  ```
- Lines 2829–2840: `.status-message { position: relative; display: flex; ... width: 100%; ... }`.
- Lines 2950–2961: `.status-message--toast { width: 360px; max-width: calc(100vw - var(--page-margin) * 2); ... }` and `.filter-toast { position: fixed; left: var(--page-margin); bottom: 16px; z-index: 70; }`.
- Lines 3010–3012: small-screen `.filter-toast { bottom: 16px; }`.

The CSS is not the cause of the failure: `[hidden]` uses `display: none !important`, so while the `hidden` attribute is present it reliably beats `.status-message`'s `display: flex`. If `hidden` were removed and left removed, the toast would render as a fixed 360 px-wide box at the bottom-left of the viewport.

## Why the toast does not show

1. The click on the first `.clear-link` works, and `clearFilters()` reaches `showToast()`.
   Instrumentation on the original toast node showed its `hidden` attribute being removed at **+22 ms** after the click (and the `mutation` was observed on the original node).
2. That visibility lasts only a moment. Line 394 of `filters.js` calls `writeQuery()`, which calls `history.replaceState()` to change `?cuisine=japanese` to `/`.
3. In Chrome, `history.replaceState()` fires a Navigation API `navigate` event. The instrumentation recorded it at **+1.3 ms**:
   - destination: `http://localhost:4174/`
   - `navigationType: "replace"`
   - `canIntercept: true`
4. `site/assets/js/router.js` (lines 62–82) installs a `window.navigation.addEventListener("navigate", ...)` handler that intercepts every same-origin navigation whose path ends in `/`, without excluding `replaceState`/`replace` navigations. It calls `event.intercept(...)`, whose handler fetches the destination document (observed `fetch("http://localhost:4174/")` at **+4 ms**).
5. The router's `onApply` callback (`site/assets/js/main.js:788–794`) calls `applyDocument()` (`main.js:717–775`). That parses the freshly fetched `/` HTML, clones its body, and at line 773 runs:
   ```js
   document.body.replaceChildren(...nodes);
   ```
   The body swap was observed at about **+115.5 ms** in the main run. This removes the old toast node (the one `showToast()` had just unhidden) and inserts the fresh toast node from the server HTML, which still has the `hidden` attribute. `setupPage()` (`main.js:676–693`) then re-runs `initFilters(signal)` on the new DOM.
6. From that point on, `document.querySelector("[data-filter-toast]")` returns the new, hidden toast. That is why every sample shows `hidden` present, `display: none`, a 0×0 box, and a different DOM node from the pre-click toast. The old toast's 6 s timer only ever toggles the `hidden` property on the detached old node, so it has no visible effect.

### Plain-words summary

The toast code itself runs correctly and briefly unhides the toast. But clearing the filter also rewrites the URL, and the site's client-side router mistakes that URL rewrite for an internal page navigation. It refetches the page and replaces the whole `<body>` with a fresh copy of the server HTML, where the toast is `hidden` by default. The newly shown toast is thrown away and replaced by a hidden one within about a tenth of a second, so the user never sees the "Filters cleared" message (or sees at most a very brief flash).

Separately, the toast is designed to disappear after 6 seconds (`TOAST_DURATION = 6000`), so even without this router replacement, the 7 s sample would be expected to be hidden. Here it is already hidden long before that; the 7 s state adds no new problem.

## Artifacts

- `/tmp/precheck-e/toast/probe2.mjs` — main CDP probe (in-page timing, navigation/fetch/body-swap instrumentation).
- `/tmp/precheck-e/toast/probe2-output.log` — console output of the main run.
- `/tmp/precheck-e/toast/results.json` — full structured data for the main run.
- `/tmp/precheck-e/toast/toast-500ms.png` — 500 ms screenshot.
- `/tmp/precheck-e/toast/probe-firstrun.mjs`, `results-firstrun.json`, `toast-500ms-firstrun.png`, `probe-firstrun-output.log` — corroborating first run.
- `/tmp/precheck-e/toast/server.log` — static server log.
