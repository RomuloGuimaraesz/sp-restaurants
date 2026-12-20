# Round 2 checks — SP Restaurants

- **Site:** http://localhost:4175/ (served from `site/`; already running: `python3 -m http.server 4175 -d site`, HTTP 200).
- **Browser:** headless Chrome 151.0.7922.137 (new headless) driven over raw CDP from `run.mjs`; one Chrome instance at a time, fresh profile at `/tmp/precheck-e/round2/chrome-profile`, closed at the end. No project files were edited, staged or committed (`git status --short` clean).
- **Run:** 2026-12-20T02:26:24Z → 02:27:09Z. Zero page exceptions. Raw data: `results.json`, console output: `run.log`.
- **Input:** real CDP mouse/touch/keyboard events (mouse moved/clicked, touchStart/touchEnd tap, Tab/Space key events), not JS `.click()`.

## Summary

| # | Expectation | Result |
|---|-------------|--------|
| 1a | Toast visible at 500 ms and 3 s, gone by 7 s | **Pass** |
| 1b | Mouse over toast from 1 s to 8 s keeps it visible at 8 s | **Pass** |
| 2 | Undo restores Kan Suke + Kuro and the URL | **Pass** |
| 3 | Desktop panel stays open and Japanese chip keeps focus after Space | **Pass** |
| 4 | Mobile sheet stays open after tapping a chip | **Pass** |
| 5 | Focus lands on a specific element when PDF is ready | **Pass** — Download PDF link |

**No expectation failed.**

---

## 1. Clear toast timing and hover pause

Start: `http://localhost:4175/?cuisine=japanese&price=3` at 1440×900. Initial visible cards: **Kan Suke, Kuro** (2). Clicked the first `.clear-link` (the "Clear filters" button in the active-filters bar, hit-tested as `BUTTON.clear-link` at 446,388). After the click the URL is `/` and all 10 cards are visible.

### 1a. Without hover — toast times out

| Check | Elapsed after click | Toast visible? | Notes |
|-------|--------------------|----------------|-------|
| 500 ms sample | 501 ms | **Yes** (not hovered) | "Filters cleared / Showing all 10 restaurants. / Undo / ×" |
| 3 s sample | 3002 ms | **Yes** (not hovered) | still fully visible |
| 7 s sample | 7001 ms | **No** (`hidden` attribute set) | dismissed after the 6000 ms timer |

Screenshots (capture adds ~0.4 s after the sampled state):
- 500 ms: ![case 1 toast 500ms](case1-toast-500ms.png)
- 3 s: ![case 1 toast 3s](case1-toast-3s.png)
- 7 s: ![case 1 toast 7s](case1-toast-7s.png)

### 1b. Mouse over the toast from 1 s to 8 s

Repeated the same start and Clear click. At ~1.0 s (`hoverEnterAtMs: 1012`) the mouse was moved onto the toast center (toast rect x=64, y=812, w=360, h=72 → pointer at 244,848) and kept inside the toast with small moves until 8 s. `toast.matches(':hover')` was `true` at every sample.

| Check | Elapsed after click | Toast visible? | `:hover` |
|-------|--------------------|----------------|----------|
| Hover engaged | 1012 ms (check at 1263 ms) | Yes | true |
| 3 s sample | 3066 ms | **Yes** | true |
| 8 s sample | 8065 ms | **Yes** (`hidden` attribute absent) | true |

After the mouse left the toast (at ~8.1 s), the remaining ~5 s of the timer resumed and the toast hid **5012 ms** after leaving, confirming pause/resume works rather than the timer never running.

Screenshots:
- 3 s (hovered): ![case 1 hover 3s](case1-hover-3s.png)
- 8 s (hovered, still visible): ![case 1 hover 8s](case1-hover-8s.png)

**Verdict 1:** Pass. Visible at 500 ms and 3 s, gone by 7 s; hovered from 1 s to 8 s it is still visible at 8 s.

---

## 2. Clear, then toast Undo

Start: `http://localhost:4175/?cuisine=japanese&price=3` (Kan Suke, Kuro). Clicked the first `.clear-link` ("Clear filters"), confirmed 10 cards and URL `/` with the toast visible, then clicked the toast's `Undo` button with the mouse.

After Undo (sampled ~600 ms later):
- **URL:** `http://localhost:4175/?cuisine=japanese&price=3` (`?cuisine=japanese&price=3` restored exactly)
- **Visible cards:** **Kan Suke, Kuro** — the 2 results came back
- Active-filters bar is visible again with the Japanese and $$$ tags; Filters toggle count is back to `2`; the toast is hidden
- Screenshot shows "Showing 2 of 10", Japanese and $$$ tags, "Clear filters", empty 3-star/2-star tiers and the Kan Suke / Kuro cards:

![case 2 after undo](case2-after-undo.png)

**Verdict 2:** Pass. Both the 2 results and the URL come back.

---

## 3. Desktop filters panel — Tab to Japanese chip, press Space

Start: `http://localhost:4175/` at 1440×900. Clicked the Filters toggle; panel opened showing all 10. Pressed **Tab** four times: focus moved `Modern → Creative → Italian → Japanese` (all panel chips, `data-filter-scope="panel"`). With the Japanese chip focused, pressed **Space** (keyDown + keyUp).

At ~500 ms after Space:
- **Panel still open?** **Yes** — `data-filter-panel` not `hidden`, visible.
- **Active element still the chip?** **Yes** — `document.activeElement` is `BUTTON.filter-chip` with `data-filter-group="cuisine"`, `data-filter-value="japanese"`, `data-filter-scope="panel"`, `aria-pressed="true"`, `:focus-visible` true (focus ring visible in the screenshot).
- Filter applied: URL became `?cuisine=japanese`, cards filtered to Jun Sakamoto, Kan Suke, Kuro, Murakami (4), panel count "Showing 4 of 10 restaurants".
- Still the same at 1 s and 2.5 s after Space (panel open, focus on Japanese chip).

![case 3 chip space 500ms](case3-chip-space-500ms.png)

**Verdict 3:** Pass. Panel stays open and focus stays on the Japanese chip.

---

## 4. Mobile 390×844 filters sheet — tap a chip

Viewport set to 390×844 (mobile/touch emulation enabled). Start `/`. Tapped `[data-filter-toggle]` via touch events; sheet layer became visible (`is-sheet-open` on `<html>`, focus on the sheet close button, Apply button "Show 10 restaurants"). Then tapped the sheet's Japanese chip (`[data-filter-scope="sheet"]`, touch at 310,517).

At ~500 ms after the tap:
- **Sheet still open?** **Yes** — sheet layer not `hidden`, visible in viewport, `html.is-sheet-open` present; still open at 1.5 s too.
- Chip is selected in the sheet (`aria-pressed="true"`), Apply label updated to "Show 4 restaurants".
- Sheet is pending-state only: page URL still `/` and background still shows all 10 cards until Apply, as designed.
- Focus (from the tap) is on the sheet's Japanese chip.

Sheet before the chip tap:

![case 4 sheet open](case4-sheet-open.png)

After tapping Japanese (~500 ms):

![case 4 sheet after chip 500ms](case4-sheet-after-chip-500ms.png)

**Verdict 4:** Pass. Sheet remains open after tapping a chip.

---

## 5. Add a restaurant, generate PDF, focus when ready

- On `/` at 1440×900 with clean `localStorage`, clicked the first itinerary toggle (Evvai): button `aria-pressed="true"`, counter "Itinerary 1", stored `{"version":1,"items":[{"id":"evvai","note":""}],...}`. Screenshot: ![case 5 entry added](case5-entry-added.png)
- Navigated to `/itinerary/` (1 restaurant row: Evvai). Filled **Itinerary title** = `Round 2 itinerary check` and **Visit date** = `19 Dec 2026` (today's local date in the browser; parsed with no field errors). Before generating, focus was on `INPUT#pdf-date`.
- Clicked **Generate PDF**. PDF became ready in **~510 ms** ("Your PDF is ready", file summary `sp-restaurants-itinerary-2026-12-19.pdf · 1 restaurants · A4 · English · 17 KB`, live region "Your PDF is ready").
- **Element with focus after ready:** the **Download PDF link** — `A.button.button--primary.button--full` with `data-download-link`, text "Download PDF", `href="blob:http://localhost:4175/…"`, `download="sp-restaurants-itinerary-2026-12-19.pdf"`. `document.activeElement === downloadLink` is true at ~150 ms and again at ~1.15 s after ready; it does not bounce to body or the toggle. Note `:focus-visible` is false for that link because focus was placed programmatically after a mouse click, so the screenshot shows the button without a focus ring.

![case 5 pdf ready focus](case5-pdf-ready-focus.png)

**Verdict 5:** Pass. Focus is on the Download PDF link once the PDF is ready.

---

## Final statement

**None of the expectations failed.** All five cases matched the expected behaviour: the clear toast is visible at 500 ms and 3 s, hidden by 7 s, and stays visible past 8 s while hovered; Undo restores both the 2 results (Kan Suke, Kuro) and the `?cuisine=japanese&price=3` URL; the desktop panel stays open with focus on the Japanese chip after Space; the 390×844 sheet stays open after tapping a chip; and after PDF generation focus moves to the Download PDF link.
