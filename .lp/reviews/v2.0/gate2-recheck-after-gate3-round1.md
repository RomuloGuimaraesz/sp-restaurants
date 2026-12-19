# Review · gate 2 · re-check (after gate 3 round 1)

- reviewer: lp-review · fresh session: yes (no access to the lp-build fix session or earlier review conversations)
- inputs: docs/prd.md · sha256 c3c67cea797aa7f2663ff3bb5e573de2c8d1bad9676ea4b48a9a05e34c4bcb4a; .lp/figma/design.md · sha256 3fb4ae7ba29c12575ff642f3ac48c513aa72ca6aef02d3c2937fc2d241615813 (both verified unchanged by lp-state); .lp/checklist.md; .lp/handoff.md (round 2 "Fixes for the last review"); fix commit a593395 (base f302ee3..a593395)
- start checks: lock taken (2026-12-19T18:04:00Z) · `lp-state.mjs check` exit 0, state IMPLEMENTED (#024) · PRD and design hashes unchanged · two informational v1.1-history warnings stand unmodified (#013 re-check label — honored here; v1.1 Outcome status-line wording — append-only, recorded at #017/#023). Re-check file did not exist at `.lp/reviews/` and `.lp/reviews/v1.1/` holds no re-check copy (ls, glob) → the anticipated `git rm` step was not applicable.
- scope (human limitation, verbatim task): "Gate 2 re-check after the VISUAL_REJECTED fix … Scope: only the three fixes from .lp/reviews/gate3-round1.md (D1, D2, D3) in commit a593395. Do NOT open a browser, start a server or write scripts." This re-check verifies the three fixes in source only; the 9 gate-3-failed items are re-statused VERIFIED (code) or FAILED; every other item keeps its gate 2 round 1 status.
- verdict: PASS — all three fixes verified in code, 0 FAILED, no false claims
- new state: VISUAL_REQUESTED (the human already agreed to the visual review at #022; protocol §6/§8 allow IMPLEMENTED → VISUAL_REQUESTED for a passing VISUAL_REJECTED re-check; gate 3 round 2 runs in a fresh session)

## Diff scope (step 2)

- Working tree clean at start (`git status --porcelain` empty; LOCK is gitignored) and still clean after my `npm test` run — the test changed no tracked file.
- `git diff --stat a593395^..a593395` = exactly `site/assets/css/styles.css` (+10), `site/assets/js/pdf-generator.js` (+8/−1), `.lp/handoff.md`, `.lp/memory.md` — the four allowed paths. No undeclared source changes. `.lp/checklist.md`, `.lp/acceptance.feature`, `.lp/figma/`, `scripts/build.mjs` and the built HTML are untouched by the fix commit; the handoff's build claim says output byte-identical, consistent with no markup change (re-verified by my npm test: "built HTML: working tree output is current (rebuild is byte-identical)" ok).
- Stylesheets' only content in the diff is the two blocks verified below; JS diff only the two catch handlers.

## Fix verification (step 3 — evidence read by me, cited file:line)

### D1 · light-theme itinerary highlight band — PASS

- New rule `[data-theme="light"] .itinerary-header .hero__highlight { background-position: 0 0; background-size: 100% 100%; }` at `site/assets/css/styles.css:1385–1388`. The band is the base rule's `linear-gradient(var(--color-accent), var(--color-accent))` fill (`site/assets/css/styles.css:402–412`, `background-repeat: no-repeat`, `box-decoration-break: clone` at `:410–411`); size `100% 100%` + position `0 0` makes it cover the fragment's full box behind the whole phrase in every line it wraps (clone), replacing the 10px strip at `0 55%` from `:408–409`.
- Cascade: a grep shows `hero__highlight` appears in exactly three rules — `:402` (0‑1‑0), `:1381–1383` (0‑2‑0, sets only `color: var(--color-on-media-primary)`), `:1385` (0‑3‑0, wins background-position/size in the light itinerary context). No print or later rule overrides it (no other `hero__highlight` occurrence in the stylesheet).
- Pair values: text `var(--color-on-media-primary)` = `#EDEDED` (`site/assets/css/styles.css:1382` → `:157` light, `:105` dark); band `var(--color-accent)` = `#B02525` (`:133` light, `:64` dark). My own contrast math: L(#EDEDED) = 0.8469, L(#B02525) = 0.1069 → **5.72:1** (rounds the PRD table's 5.7:1 for "#EDEDED sobre o vermelho do destaque", limit 4.5:1, `docs/prd.md:130`; WCAG AA large-text need ≥3:1, `docs/prd.md:123`). Round 1's failing pair (#EDEDED on #FAFAFA = 1.12:1) is eliminated because the band now covers the whole glyph box behind the phrase.
- Dark theme unchanged: the new rule is gated by `[data-theme="light"]`, no dark-scoped rule was added or modified, and `data-theme` is set on `<html>` (`site/index.html:2` + the early inline script at `:27`), matching the token-block convention (`[data-theme="light"]` at `styles.css:123`). Dark itinerary keeps `:1381–1383` over the base 10px band as drawn by d-02.
- Entry page unchanged: the rule requires a `.itinerary-header` ancestor; `grep -n "itinerary-header" scripts/build.mjs` = `:541/:547`, itinerary branch only (`:537–551`), and the built entry pages contain 0 occurrences of `brand-hero--compact` (`grep -c` on `site/index.html`, `site/pt/index.html` = 0; itinerary files = 1 each). Entry `.hero__highlight` keeps the base `100% 10px` / `0 55%` band untouched at `:402–412`.

### D2 · itinerary header 768–1023.98px — PASS

- Inside `@media (max-width: 1023.98px)` (`site/assets/css/styles.css:2231`), the added rule at `:2238–2241` is exactly `.brand-hero--compact .brand-divider, .brand-hero--compact .itinerary-brand-title { display: none; }`. The block's only other rule is the pre-existing `.itinerary-body` one-column rule (`:2232–2236`); the `@media` selector list contains no other selector.
- Not hidden (markup `scripts/build.mjs:541–551`): the brand mark is `.brand-mark` + `.brand-mark__hex` + `.brand-wordmark` (`build.mjs:368–373`, rendered at `:543`) — matches neither hide selector; the counter `sp-itinerary-counter` (`:548`) and back link `a.itinerary-back` (`:549`) live in `.itinerary-header__actions` (`:547`), outside `.brand-hero--compact` and unmatched by any selector in the block.
- No re-show risk: all later rules touching these names are `:2273` (`.brand-hero--compact` container inside the ≤767.98 block), `:2280–2281` (the pre-existing mobile hide of the same two children — unchanged), `:2369` (container only) and `:1098` (inside the early mobile block — sets flex/width/height, no `display`); nothing after `:2241` re-assigns `display` to either child with ≥ 0‑2‑0 specificity. The ≤767.98px block is byte-identical to before (diff adds only inside the 1023.98 block), so mobile behavior is preserved.
- The `.itinerary-brand-title` element carries both `hero-title` and `itinerary-brand-title` classes (`build.mjs:545`), so hiding it removes the highlighted phrase and the round-1 pt-BR overflow source from this width band. Rendered confirmation at 800/900/1023 in both locales/themes moves to gate 3 round 2 (capture re-check requested by `.lp/reviews/gate3-round1.md` D2).

### D3 · PDF load promises retry — PASS

- `loadLibraries()` (`site/assets/js/pdf-generator.js:23–40`): the memoized `libsPromise` chain now ends `.catch((error) => { libsPromise = null; throw error; })` (`:34–37`); `loadFonts()` (`:42–58`) mirrors it with `fontsPromise = null` (`:52–55`). The cache variable is assigned synchronously before the chain can settle, so by the time a catch runs it clears the settled promise; the next call re-enters the `if (!libsPromise)` branch and re-executes `loadScript`/`fetch`. The rejection is re-thrown, so the in-flight attempt still fails to its awaiting caller (the error state still renders).
- `generatePdf` awaits both loaders freshly on every call (`site/assets/js/pdf-generator.js:524` — `await Promise.all([loadLibraries(), loadFonts()])`). The retry path in `site/assets/js/components.js` is untouched by the commit (unchanged file): the error-state "Try again" button (`content/en.json:63`) calls `handleSubmit` on click (`components.js:663–664` → `:874`, submit path `:591`), dynamic-imports the already-loaded module and calls `generatePdf` again (`:914–915`), which now hits the cleared caches and re-attempts the loads instead of re-awaiting a cached rejection. Round 1's "dead retry" precondition is removed at code level.
- Concurrency is still memoized (two callers in flight share one promise; one rejection clears once), so the fix introduces no double-load on the happy path. The rendered force-failure → "Try again" → ready flow remains gate 3 round 2 (round 1's Passes-when).

## Commands run by me (step 4)

- `node .agents/skills/lp-review/scripts/lp-state.mjs check` → exit 0, state IMPLEMENTED (#024), hashes unchanged, lock mine.
- `git status --porcelain` → clean before and after the test run.
- `git diff --stat a593395^..a593395` and both file diffs read in full (sections above).
- Source reads/greps: styles.css :385–419, :1092–1105, :1338–1407, :2222–2251 and selector/theme greps; pdf-generator.js :1–60 and loader-await grep; build.mjs :368–373, :530–551; components.js retry grep; built-HTML occurrence counts; docs/prd.md :121–135.
- `npm test` → **22/22 passed** (incl. "token contrast ratios meet the PRD table", CSS no-literals and url-resolution checks, rebuild byte-identical, node PDF EN/PT generation, HTTP sweep). No tracked file changed by the run.

## css-check status (protocol §8 step 6)

- **Not run: no browser tool was available in this session (human limitation: no browser, server or scripts).** The last browser declaration check is gate 2 round 1 (940 declarations, 0 dropped, memory #021); `styles.css` changed by 10 lines since, so its verdict does not cover the new declarations. Gate 3 round 2 must run `scripts/css-check.js` first; the three added declarations (`background-position`, `background-size`, `display`) are ordinary, so drop risk is low — recorded as expectation, not result.

## Item status (step 5)

The 9 items that failed gate 3 round 1 are re-statused **VERIFIED (code)** — code-side evidence above; their rendered clauses are gate 3 round 2's. The other 57 items keep their gate 2 round 1 statuses, carried through the gate 3 round 1 table: 19 `code`-method items VERIFIED (`.lp/reviews/gate2-round1.md` file:line table; the fix commit changes nothing those items cite except the D2/D1 CSS lines, which the table's C12/C27/C28/C51/C64 rows' code support is re-read here and still holds); C46/C64 visual and the remaining `both` items stay NOT_VERIFIED "out of review (human decision)". Tally: 28 VERIFIED (19 carried code + 9 re-check code), 38 NOT_VERIFIED (out of review, human decision), 0 FAILED, 0 false claims.

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| C1 | both | NOT_VERIFIED | — | out of review (human decision) |
| C2 | both | NOT_VERIFIED | — | out of review (human decision) |
| C3 | both | NOT_VERIFIED | — | out of review (human decision) |
| C4 | both | NOT_VERIFIED | — | out of review (human decision) |
| C5 | both | NOT_VERIFIED | — | out of review (human decision) |
| C6 | both | NOT_VERIFIED | — | out of review (human decision) |
| C7 | both | NOT_VERIFIED | — | out of review (human decision) |
| C8 | code | VERIFIED (gate 2 r1 carried) | .lp/reviews/gate2-round1.md table; HTML/build untouched by a593395 | |
| C9 | both | NOT_VERIFIED | — | out of review (human decision) |
| C10 | both | NOT_VERIFIED | — | out of review (human decision) |
| C11 | code | VERIFIED (gate 2 r1 carried) | as C8 | |
| C12 | both | VERIFIED (code, re-check) | D1: styles.css:1385–1388; :1382→:157 #EDEDED; :133 #B02525; 5.72:1 computed; prd.md:130 | rendered matrix = gate 3 r2 |
| C13 | code | VERIFIED (gate 2 r1 carried) | as C8; pair now inside the PRD table (5.7:1 row) — no conflict | |
| C14 | both | NOT_VERIFIED | — | out of review (human decision) |
| C15 | both | NOT_VERIFIED | — | out of review (human decision) |
| C16 | both | NOT_VERIFIED | — | out of review (human decision) |
| C17 | code | VERIFIED (gate 2 r1 carried) | as C8 | |
| C18 | code | VERIFIED (gate 2 r1 carried) | as C8 | |
| C19 | code | VERIFIED (gate 2 r1 carried) | as C8 | |
| C20 | code | VERIFIED (gate 2 r1 carried) | as C8 | |
| C21 | both | NOT_VERIFIED | — | out of review (human decision) |
| C22 | both | NOT_VERIFIED | — | out of review (human decision) |
| C23 | both | NOT_VERIFIED | — | out of review (human decision) |
| C24 | both | NOT_VERIFIED | — | out of review (human decision) |
| C25 | code | VERIFIED (code part, gate 2 r1 carried) | as C8 | live clauses out of pipeline (human #017) |
| C26 | code | VERIFIED (gate 2 r1 carried) | as C8 | |
| C27 | both | VERIFIED (code, re-check) | D2: styles.css:2238–2241 hides divider+title; mark build.mjs:368–373, back :549, counter :548 unaffected; no re-show rule | 361–1439px reflow capture = gate 3 r2 |
| C28 | both | VERIFIED (code, re-check) | D1 as C12; `:1098` block sets no display; theme attribute on `<html>` (site/index.html:2, :27) | readable-token clause holds in code |
| C29 | both | NOT_VERIFIED | — | out of review (human decision) |
| C30 | both | NOT_VERIFIED | — | out of review (human decision) |
| C31 | both | NOT_VERIFIED | — | out of review (human decision) |
| C32 | both | NOT_VERIFIED | — | out of review (human decision) |
| C33 | both | NOT_VERIFIED | — | out of review (human decision) |
| C34 | both | NOT_VERIFIED | — | out of review (human decision) |
| C35 | both | NOT_VERIFIED | — | out of review (human decision) |
| C36 | both | NOT_VERIFIED | — | out of review (human decision) |
| C37 | both | NOT_VERIFIED | — | out of review (human decision) |
| C38 | code | VERIFIED (gate 2 r1 carried) | as C8 | |
| C39 | code | VERIFIED (gate 2 r1 carried) | as C8 | |
| C40 | code | VERIFIED (gate 2 r1 carried) | as C8 | |
| C41 | code | VERIFIED (gate 2 r1 carried) | as C8 | live Pages URL = CI-time |
| C42 | code | VERIFIED (gate 2 r1 carried) | as C8 | |
| C43 | both | VERIFIED (code, re-check) | D3: pdf-generator.js:34–37, :52–55, :524; components.js:663–664/:874/:914–915 unchanged | runtime ≤3s timing still gate 3 r2 |
| C44 | code | VERIFIED (code part, gate 2 r1 carried) | as C8 | out-of-pipeline clauses unchanged (human #017) |
| C45 | both | NOT_VERIFIED | — | out of review (human decision) |
| C46 | visual | VERIFIED (code, re-check) | D1+D2 code sides as C12/C27; 0 raw colors in new rules (npm test CSS checks pass) | 12-combination capture matrix = gate 3 r2 |
| C47 | both | NOT_VERIFIED | — | out of review (human decision) |
| C48 | both | NOT_VERIFIED | — | out of review (human decision) |
| C49 | both | NOT_VERIFIED | — | out of review (human decision) |
| C50 | both | NOT_VERIFIED | — | out of review (human decision) |
| C51 | both | VERIFIED (code, re-check) | D1 styles.css:1385–1388 + D2 :2238–2241; ≤767.98 block unchanged (:2280–2281) | rendered header captures = gate 3 r2 |
| C52 | both | NOT_VERIFIED | — | out of review (human decision) |
| C53 | both | NOT_VERIFIED | — | out of review (human decision) |
| C54 | both | NOT_VERIFIED | — | out of review (human decision) |
| C55 | both | NOT_VERIFIED | — | out of review (human decision) |
| C56 | both | VERIFIED (code, re-check) | D3: cache reset before caller re-entry; error still surfaces (re-throw :36/:54) | forced-fail → retry → ready flow = gate 3 r2 |
| C57 | code+PDF | PENDING_VISUAL (gate 2 r1 carried) | as C8; pdf-generator.js diff does not touch the template code that row verified | raster-vs-d-06 = gate 3 r2 |
| C58 | code+PDF | PENDING_VISUAL (gate 2 r1 carried) | as C8 | visual layout = gate 3 r2 |
| C59 | code | VERIFIED (code part, gate 2 r1 carried) | as C8 | observed network capture out of pipeline (human #017); memoization change noted — lazy-load behavior per gate 2 r1 holds |
| C60 | code | VERIFIED (gate 2 r1 carried) | as C8; PDF generation test re-passed in my npm test run | |
| C61 | code | VERIFIED (code part, gate 2 r1 carried) | as C8 | rendered no-JS clause out of pipeline |
| C62 | both | NOT_VERIFIED | — | out of review (human decision) |
| C63 | both | NOT_VERIFIED | — | out of review (human decision) |
| C64 | visual | VERIFIED (code, re-check) | D1+D2 code sides (light tokens :123–164 unchanged + new rule; breakpoint coverage) | undrawn light × itinerary + 361–1439px captures = gate 3 r2 |
| C65 | code | VERIFIED (gate 2 r1 carried) | as C8; manifest untouched by the fix commit | 12 accepted-below-limits rows still owed in the delivery status line (human #020) |
| C66 | both | VERIFIED (code, re-check) | D3 as C56/C43 | end-to-end error-recovery run = gate 3 r2 |

## Top issues

None blocking. Non-blocking notes for gate 3 round 2:

1. **css-check.js pending over the changed stylesheet** — the browser kept 940/940 declarations at gate 2 r1, but styles.css gained 4 declarations since and no browser ran in this re-check; round 2 runs it first (protocol §8).
2. **D1 rendered contrast unmeasured** — 5.72:1 is source/token math; round 2 measures the light × itinerary combos (C46/C51/C64 declared viewports, both locales) and checks the band's wrap behavior under `box-decoration-break: clone`.
3. **D2 rendered band 768–1023.98px uncaptured** — round 2 captures ≈800/900/1023px both locales/themes per the round-1 Passes-when; confirm no leftover gap where the title was (header still one line, ≤89px).
4. **D3 rendered retry flow unexercised** — round 2 forces one vendor-load failure, verifies error state → restore → "Try again" reaches ready with values preserved.

## False claims (gate 2 and 3)

- none. The handoff's three fix bullets match the code exactly (cited lines verified: styles.css:1385–1388, :2238–2241, pdf-generator.js:23–56); its "no browser, screenshots or throwaway scripts" stance is consistent with a code-only fix; memory #024's claims (build byte-identical, 22/22 tests) independently confirmed by my npm test run.

## Questions for the user

- none. The visual review was already approved (human answer at #022); per protocol §8 the re-check pass goes straight to VISUAL_REQUESTED. Gate 3 round 2 (final round) runs in a fresh session with the full declared capture matrices plus the four notes above.
