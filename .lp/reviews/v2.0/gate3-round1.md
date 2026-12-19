# Review · gate 3 · round 1

- reviewer: lp-review · fresh session: yes (no access to the lp-build sessions)
- inputs: docs/prd.md · sha256 c3c67cea797aa7f2663ff3bb5e573de2c8d1bad9676ea4b48a9a05e34c4bcb4a; .lp/figma/design.md · sha256 3fb4ae7ba29c12575ff642f3ac48c513aa72ca6aef02d3c2937fc2d241615813 (both verified unchanged by lp-state); .lp/checklist.md; .lp/handoff.md; base 68eb0cc..HEAD 204f8fd (implementation at 4cbc5ac)
- start checks: lock taken · memory chain consistent · PRD and design hashes unchanged since the last entry (lp-state.mjs check exit 0, state VISUAL_REQUESTED). Two informational warnings on v1.1 history (#013 re-check label, v1.1 Outcome status-line wording) stand unchanged — recorded at #017, uneditable under append-only memory.
- scope (limited by human decision): this round does NOT run the full capture matrices. The human's verbatim decision: "Gate 3 round 1 covers only three defects, already investigated outside this session. Every other visual item stays out of this review and is listed as not verified (human decision)."
- method: read-only verification. No browser, no server, no scripts and no new captures were run in this session (human limitation). `scripts/css-check.js` needs no repeat: gate 2 round 1 ran it with a browser (940 declarations, 0 dropped, memory #021) and no stylesheet changed since (git diff 4cbc5ac..HEAD touches no source). The three defects were re-confirmed by the reviewer directly from the source with file:line reads and own contrast math; D2's rendered observation comes from the human-checked screenshots (quoted below, stored at `.lp/screenshots/precheck/`), whose contents the reviewer also read. Light-theme itinerary combinations have no Figma frame: judgment is against the RD-01 tokens ("verified against tokens, no frame" reduced to source reading here).
- verdict: REJECTED
- new state: VISUAL_REJECTED

## Top issues

1. **D1 · C46, C51, C28, C12, C64 · FAILED — light-theme itinerary header: the highlighted phrase is invisible-grade contrast.** In light theme the brand-row title's highlighted phrase ("Land of Drizzle" / "Terra da Garoa") renders `var(--color-on-media-primary)` = `#EDEDED` (`site/assets/css/styles.css:1381-1383` → token `site/assets/css/styles.css:157`) on the light page background `#FAFAFA` (`site/assets/css/styles.css:126`, painted at `site/assets/css/styles.css:185`; the compact header and `.brand-hero--compact` set no background — `site/assets/css/styles.css:1340-1357`, and the itinerary header markup has no video or image behind it — `scripts/build.mjs:541-546`, built `site/itinerary/index.html:47`, `site/pt/itinerary/index.html:47`, strings `content/en.json:74`, `content/pt-BR.json:74`). The accent band behind it is only 10px tall (`background-size: 100% 10px`, `site/assets/css/styles.css:402-409`), so most of the glyph area sits directly on `#FAFAFA`: reviewer-computed contrast `#EDEDED` on `#FAFAFA` = **1.12:1** (L 0.9559 vs 0.8469). The text is Ubuntu 20px with the highlight at weight 700 (`site/assets/css/styles.css:389-400`, `:405`) = WCAG large text, which needs **≥3:1** under the PRD's "Todas as telas atendem WCAG 2.2 AA" (`docs/prd.md:123`); the PRD's `#EDEDED`-over-highlight-red pair (5.7:1, `docs/prd.md:130`) covers only the 10px strip and 1.12:1 is below even the band-strip reading when measured against the page. The rest of the title is `--color-text-primary` `#171717` (`site/assets/css/styles.css:1363-1367`) → 17.2:1, passes (`docs/prd.md:134`). The `#EDEDED` on-media token is correct on dark media only; using it in the light header contradicts C12 (token roles), C28 ("all theme × language combinations keep readable tokens"), C51 (light theme uses the RD-01 light tokens), C64 (light itinerary is an undrawn combination defined by RD-01 light tokens) and C46 (no contrast regression outside the accepted photo exception — the exception is for card photos, not a solid header). **Passes when:** the light-theme itinerary header's highlighted phrase measures ≥3:1 against the rendered header background in both locales (fix choice is lp-build's — e.g. a theme-flipping role token for the itinerary-context highlight), re-measured in the rendered light combos declared by C46/C51/C64 at the declared viewports. Dark theme is unaffected (`#EDEDED` on dark ≥17.9:1, `docs/prd.md:127`) and must stay as drawn by d-02.

2. **D2 · C51, C64, C27, C46 · FAILED — itinerary header has no tablet rules between 768 and 1023.98px; the pt-BR brand title breaks the 89px header.** The header keeps its desktop composition at every width ≥768px: `.itinerary-header` padding `0 48px`, gap 32, `min-height: 89px` (`site/assets/css/styles.css:1340-1348`), `.brand-hero--compact` fixed `height/min-height: 88px` with mark + divider + title (`site/assets/css/styles.css:1350-1361`), `.itinerary-brand-title` `flex: 0 1 323px; max-width: 323px` (`site/assets/css/styles.css:1363-1367`). The only layout breakpoints are `@media (max-width: 1023.98px)` (`site/assets/css/styles.css:2226-2232`), which touches **only** `.itinerary-body`, and `@media (max-width: 767.98px)` (`site/assets/css/styles.css:2234`), where the header finally adapts: padding/gaps collapse (`site/assets/css/styles.css:2258-2277`) and the divider and brand title are hidden (`site/assets/css/styles.css:2270-2273`). A `@media` and selector grep of the whole stylesheet confirms no other rule touches `.itinerary-header`, `.brand-hero--compact` or `.itinerary-brand-title` between 768 and 1023.98px (remaining queries are hover, carousel-only 640/1024 at `:677-687`, and ≤379.98 at `:2347-2365`). So in that band the actions block (counter + full "Voltar para a seleção" label) squeezes the 323px-capped title column: at ~800px available width the brand row has roughly 115px for the title, and the pt-BR string "Seu roteiro na Terra da Garoa" (`content/pt-BR.json:74`, built `site/pt/itinerary/index.html:47`) wraps to one word per line, overflowing the fixed 89px header. Human's observation, verbatim: "at 800px the pt-BR title is one word per line and overflows the 89px header; at 900px it is a cramped 3-line column" — evidence screenshots (human-checked, supplied by the human; reviewer read both): `.lp/screenshots/precheck/d2-800.png` (six single-word lines "Seu / roteiro / na / Terra / da / Garoa" spilling past the header hairline over the body) and `.lp/screenshots/precheck/d2-900.png` ("Seu roteiro / naTerra / da Garoa" — three cramped lines, the highlight bands touching the back button). Contradicts C51 (header/layout matches d-02 at desktop and collapses cleanly below 1024 with the compact header on mobile), C64 (widths 361–1439px reflow without clipping/overflow), C27 (no clipping or overlap from 360 to 1920px, pt-BR copy) and C46 (no clipping, all theme × language combinations, entry and itinerary). **Passes when:** in the rendered page, 768–1023.98px shows the itinerary header without title overflow past the header, without one-word-per-line breaking and without overlap of the title with the divider/back/counter in both locales and both themes — either an intermediate breakpoint adapting the brand row or the mobile hide-rule extended to this band — re-captured at several widths in the range (e.g. 800, 900, 1023) as part of the round-2 matrix.

3. **D3 · C56, C66, C43 · FAILED — PDF "Try again" can never succeed after a first failure: rejected promises are cached forever.** `pdf-generator.js` memoizes the library and font loads in module-level promises (`site/assets/js/pdf-generator.js:9-10`) — `loadLibraries()` creates `libsPromise` once (`site/assets/js/pdf-generator.js:23-37`) and `loadFonts()` creates `fontsPromise` once (`site/assets/js/pdf-generator.js:39-52`) — and neither is ever reset: a grep of the file shows the only assignments are inside the `if (!promise)` guards, so once a rejection settles (a transient network error on `pdf-lib.min.js`/`fontkit.umd.min.js` load or a font `fetch`), every later call returns the same rejected promise. `generatePdf` awaits both (`site/assets/js/pdf-generator.js:517-518`). The error state's "Try again" button calls `handleSubmit()` again (`site/assets/js/components.js:663-664`; `handleSubmit` at `:874`, submit path at `:591`), which reaches the same generator: `await import(...)` resolves — the module itself loaded fine — and `generator.generatePdf(payload)` re-awaits the cached rejected promises (`site/assets/js/components.js:914-915`), so the catch at `site/assets/js/components.js:938-939` sets the error state again, deterministically, until a full page reload. The three generation states render (gate 2 verified the markup side), but the retry action is dead: C56's error state with "Try again" (`generate.retry`) does not deliver a working retry (PRD RF-25, `docs/prd.md:90`: "Erro: mensagem, botão 'Tentar de novo'…"), C66's end-to-end flow requires the error state to be recoverable ("os estados … de geração conferidos", `docs/prd.md:452`; Must criteria pass), and C43's clause "PDF generation with 10 restaurants ≤3s after click" (`docs/prd.md` §desempenho) is unreachable on any retry attempt after a first failure. **Passes when:** `loadLibraries`/`loadFonts` clear their cached promise on rejection (or re-attempt on demand), and a rendered check forces a first-attempt failure (e.g. block the vendor request once), shows the error state, then restores the network and clicks "Try again" — the second attempt loads the libraries, generates the PDF and reaches the ready state with the download link, values preserved.

## Coverage gaps (gate 1 only, list all)

- n/a — gate 3.

## Item status

Statuses below apply the human limitation verbatim above: the 9 `both`/`visual` items the three defects belong to are **FAILED** (evidence above); every other `both`/`visual` item is **NOT_VERIFIED** with the note "out of review (human decision)"; the 19 `code`-method items keep their gate 2 round 1 statuses (`.lp/reviews/gate2-round1.md`, each with file:line evidence) because the reviewer verified no source changed after that review — `git diff --name-only 4cbc5ac..HEAD` = `.lp/memory.md`, `.lp/reviews/gate2-round1.md`, `opencode.jsonc` only. Tally: 19 VERIFIED (code, carried), 9 FAILED, 38 NOT_VERIFIED, 0 PENDING_VISUAL remaining outside this round's decision — 45 of 66 items not verified in total including the code-side carries, which are not re-checked here.

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| C1 | both | NOT_VERIFIED | — | out of review (human decision) |
| C2 | both | NOT_VERIFIED | — | out of review (human decision) |
| C3 | both | NOT_VERIFIED | — | out of review (human decision) |
| C4 | both | NOT_VERIFIED | — | out of review (human decision) |
| C5 | both | NOT_VERIFIED | — | out of review (human decision) |
| C6 | both | NOT_VERIFIED | — | out of review (human decision) |
| C7 | both | NOT_VERIFIED | — | out of review (human decision) |
| C8 | code | VERIFIED (gate 2 r1) | .lp/reviews/gate2-round1.md file:line table; tree unchanged since 4cbc5ac | code item; not re-run in gate 3 |
| C9 | both | NOT_VERIFIED | — | out of review (human decision) |
| C10 | both | NOT_VERIFIED | — | out of review (human decision) |
| C11 | code | VERIFIED (gate 2 r1) | as C8 | |
| C12 | both | FAILED | D1: styles.css:1381-1383, :157, :126/:185; 1.12:1 computed | token-role use of on-media color in a media-less light header |
| C13 | code | VERIFIED (gate 2 r1) | as C8 | PRD table pairs; D1's pair is outside the table (unlisted combination) |
| C14 | both | NOT_VERIFIED | — | out of review (human decision) |
| C15 | both | NOT_VERIFIED | — | out of review (human decision) |
| C16 | both | NOT_VERIFIED | — | out of review (human decision) |
| C17 | code | VERIFIED (gate 2 r1) | as C8 | |
| C18 | code | VERIFIED (gate 2 r1) | as C8 | |
| C19 | code | VERIFIED (gate 2 r1) | as C8 | |
| C20 | code | VERIFIED (gate 2 r1) | as C8 | |
| C21 | both | NOT_VERIFIED | — | out of review (human decision) |
| C22 | both | NOT_VERIFIED | — | out of review (human decision) |
| C23 | both | NOT_VERIFIED | — | out of review (human decision) |
| C24 | both | NOT_VERIFIED | — | out of review (human decision) |
| C25 | code | VERIFIED (code part, gate 2 r1) | as C8 | rendered keyboard/live clauses out of pipeline (human #017 carrying #005) |
| C26 | code | VERIFIED (gate 2 r1) | as C8 | |
| C27 | both | FAILED | D2: styles.css:1340-1367 + breakpoints :2226-2232/:2234/:2258-2273; .lp/screenshots/precheck/d2-800.png, d2-900.png | pt-BR header copy breaks reflow clause 768–1023.98px |
| C28 | both | FAILED | D1: as C12 | readable-tokens clause fails in light × itinerary |
| C29 | both | NOT_VERIFIED | — | out of review (human decision) |
| C30 | both | NOT_VERIFIED | — | out of review (human decision) |
| C31 | both | NOT_VERIFIED | — | out of review (human decision) |
| C32 | both | NOT_VERIFIED | — | out of review (human decision) |
| C33 | both | NOT_VERIFIED | — | out of review (human decision) |
| C34 | both | NOT_VERIFIED | — | out of review (human decision) |
| C35 | both | NOT_VERIFIED | — | out of review (human decision) |
| C36 | both | NOT_VERIFIED | — | out of review (human decision) |
| C37 | both | NOT_VERIFIED | — | out of review (human decision); no scan run this round |
| C38 | code | VERIFIED (gate 2 r1) | as C8 | |
| C39 | code | VERIFIED (gate 2 r1) | as C8 | |
| C40 | code | VERIFIED (gate 2 r1) | as C8 | |
| C41 | code | VERIFIED (code part, gate 2 r1) | as C8 | live Pages URL is CI-time |
| C42 | code | VERIFIED (gate 2 r1) | as C8 | |
| C43 | both | FAILED | D3: pdf-generator.js:9-10, 23-37, 39-52, 517-518; components.js:663-664, 914-915, 938-939 | retry path after a failed load can never generate; runtime metrics themselves not measured |
| C44 | code | VERIFIED (code part, gate 2 r1) | as C8 | cross-browser / 360–1920 overflow / no-JS rendered clauses out of pipeline (human #017 carrying #005) |
| C45 | both | NOT_VERIFIED | — | out of review (human decision) |
| C46 | visual | FAILED | D1 + D2 (combined evidence of C12/C27 rows) | light × itinerary contrast + tablet header overflow, both locales |
| C47 | both | NOT_VERIFIED | — | out of review (human decision) |
| C48 | both | NOT_VERIFIED | — | out of review (human decision) |
| C49 | both | NOT_VERIFIED | — | out of review (human decision) |
| C50 | both | NOT_VERIFIED | — | out of review (human decision) |
| C51 | both | FAILED | D1 + D2 (as C12, C27) | header criteria contradicted in light theme and 768–1023.98px |
| C52 | both | NOT_VERIFIED | — | out of review (human decision) |
| C53 | both | NOT_VERIFIED | — | out of review (human decision) |
| C54 | both | NOT_VERIFIED | — | out of review (human decision) |
| C55 | both | NOT_VERIFIED | — | out of review (human decision) |
| C56 | both | FAILED | D3: pdf-generator.js:9-10, 23-52, 517-518; components.js:591, 663-664, 874, 914-915, 938-939 | error-state retry never re-attempts the loads |
| C57 | both | NOT_VERIFIED | — | out of review (human decision) |
| C58 | both | NOT_VERIFIED | — | out of review (human decision) |
| C59 | code | VERIFIED (code part, gate 2 r1) | as C8 | observed network capture / PDF weight clauses out of pipeline (human #017) |
| C60 | code | VERIFIED (gate 2 r1) | as C8 | |
| C61 | code | VERIFIED (code part, gate 2 r1) | as C8 | rendered no-JS clause out of pipeline (human #017) |
| C62 | both | NOT_VERIFIED | — | out of review (human decision) |
| C63 | both | NOT_VERIFIED | — | out of review (human decision) |
| C64 | visual | FAILED | D1 + D2 (as C12, C27; breakpoints grep incl. :677-687, :2347-2365) | undrawn light × itinerary + 361–1439px reflow clauses contradicted |
| C65 | code | VERIFIED (gate 2 r1) | as C8; .lp/assets.md notes | 12 rows accepted below minima by human decision #020 — list in the final status line |
| C66 | both | FAILED | D3 (as C56/C43) | end-to-end error-recovery step not achievable without reload |

## False claims (gate 2 and 3)

- none. The handoff marks C46/C51/C56/C64/C66 DONE with explicit deferrals ("rendered matrix/states remain gate 3", "builder does not claim rendered results", `.lp/handoff.md:59, 69, 77, 79`) and C43 honestly PARTIAL (`.lp/handoff.md:56`), consistent with its declared no-browser stance (#020). The three failures are rendered-behavior and latent-logic findings outside what gate 2's code-side check covered; D3 in particular was a code-readable defect that gate 2 round 1 did not surface — disclosed here as a gate 2 miss, not a builder claim.

## Questions for the user

- none — the round-2 decision (fix round → gate 2 re-check → gate 3 round 2 with the full declared matrices, or a narrower scope again) is the human's at the next step; the round counter is 1 of 2 for gate 3.
