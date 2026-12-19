# Review · gate 2 · round 2

- reviewer: lp-review · fresh session: yes (no access to the lp-build fix conversation)
- inputs: docs/prd.md · sha256 00fd37b402e4f8f57d24e734f9fcae2be3a37ce0abfb5b2ab0009a26ea64d5f7; .lp/figma/design.md · sha256 a28ec21e173f231801a79e659c95a94ce2b88f0ae3346f5ffef0516e11efbe36; .lp/checklist.md; .lp/handoff.md (round 2); base cba44c3 · fix commit range 7161966→5770695 (HEAD)
- start checks: lock taken · memory chain consistent · PRD and design hashes unchanged since the last entry (lp-state.mjs check exit 0)
- verdict: CODE_VERIFIED (gate 2 round 2 passes; human agreed to the visual review → `VISUAL_REQUESTED`, gate 3 in a fresh session)
- new state: CODE_VERIFIED → VISUAL_REQUESTED (entries #009/#010)

## Scope of this round

Gate 2 round 1 (`CODE_REJECTED`) rejected on C29 (pavement backdrop 404), one false DONE claim, and a validator blind spot. This round re-checks C29, verifies the validator additions, and re-confirms every other item: the fix commit touched only `site/assets/css/styles.css` (one line, 921) and `scripts/validate.mjs` (two checks added) plus `.lp/` files, so every evidence file cited in round 1 is byte-identical except those two; all round-1 line pointers in the untouched files still hold, and the key code facts were independently re-run in this round anyway.

## Commands run by the reviewer

| Command | Result |
| --- | --- |
| `git status --porcelain` | clean (ignoring `.lp/LOCK`) |
| `git diff --name-only 3260758..HEAD` | exactly the 4 declared files: `site/assets/css/styles.css`, `scripts/validate.mjs`, `.lp/handoff.md`, `.lp/memory.md` — no undeclared changes |
| `git diff 7161966..HEAD -- styles.css` | one hunk: line 921 `url("../assets/images/pavement.png")` → `url("../images/pavement.png")` |
| `git diff cba44c3..HEAD --stat` | 64 files, +3717; all in the handoff file lists (round-1 63 + round-2 process files) |
| `npm run build` | passed; working tree unchanged after rebuild (deterministic) |
| `npm test` | passed — 18/18 checks, incl. the two new ones |
| own local HTTP server + per-url resolution | 200 for `/`, `/pt/`, `styles.css` and every CSS `url()` target resolved against the stylesheet's own directory, incl. `/assets/images/pavement.png` |
| sabotage test in `/tmp` copy (re-broke the url) | `npm test` fails (16/18, exit 1) on exactly the two new checks → the checks are non-vacuous |
| independent contrast computation (python) | all 8 PRD token pairs match the table at 1-decimal rounding (17.94 / 8.13 / 5.72 / 3.14 / 5.08 / 3.96 / 17.18 / 8.10) |
| greps this round | literals empty in build.mjs/styles.css/main.js; no `States`/`caption-`/`note-`/star glyphs in built HTML; no excluded restaurants; `backdrop-filter` only at 346–347 (8px pause) and 396–397 (4px nav); zero `box-shadow`; 7× identical uniform focus glow; accent used 2× in CSS; `fetch(`/XHR/cookie/document.write: 0 in main.js; `localStorage` only `sp-restaurants-theme` |

## Top issues

- none blocking.

Watch items carried to gate 3 (unchanged from round 1, code side verified): (1) supplied `logomark.svg` unused — declared adaptation (live Ubuntu wordmark + CSS gradient, `styles.css:273–295`, stops match design.md F6 `35.135%→81.081%`); frame-compare in desktop dark/light captures. (2) `hero__poster` is the LCP candidate; confirm crop vs RNF-01a at the 390x844 capture. (3) C44's cross-browser/360–1920/no-JS-in-browser clauses remain out-of-pipeline per human decision (memory #005) and must appear as not-verified in the final delivery status line.

## Coverage gaps (gate 1 only, list all)

- n/a (gate 2)

## Item status

`code` items fully verified this round with reviewer-found evidence; `both` items show the code side verified with the render-dependent part `PENDING_VISUAL`; `visual` items `PENDING_VISUAL` in full. Files marked "unchanged since round-1 verification" were byte-identical to the tree reviewed in round 1 (`git diff --name-only 3260758..HEAD` lists only styles.css one line + validate.mjs additions).

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| C1 | both | PENDING_VISUAL | site/index.html:51 + pt:51 (one h1 each, own grep count); `hero.h1` verbatim = PRD line 308 both locales (content/en.json, pt-BR.json; own read); styles.css:304–325 unchanged | 5 declared captures remain |
| C2 | both | PENDING_VISUAL | accent used exactly 2× in CSS (own grep: band 321, indicator 470); `100% 10px` band styles.css:317–325 unchanged | band-vs-frame remains |
| C3 | both | PENDING_VISUAL | styles.css:206–325 ranges untouched by the fix (diff is line-921-only); values as round 1 (328/88/188×56/2×48/32/323) | logomark.svg unused — declared; frame compare |
| C4 | both | PENDING_VISUAL | site/index.html `<video muted loop playsinline preload="none" poster aria-label width=1312 height=328>` (own grep); npm test "video: silent H.264 ≤1.5 MB" passes in my run; late-load JS main.js:104–186 unchanged | mobile LCP capture remains |
| C5 | both | PENDING_VISUAL | styles.css:329–379 untouched; `class="video-toggle" data-video-toggle aria-controls="hero-video" aria-label="Pause background video"` (own grep); npm test blur check | hover/focus captures remain |
| C6 | both | PENDING_VISUAL | styles.css:387–480, JS:188–280 unchanged since round-1 verification | sticky capture remains |
| C7 | both | PENDING_VISUAL | styles.css:400–480 unchanged; indicator rule verified by round 1; accent grep ✓ | pt labels captures remain |
| C8 | code | VERIFIED | own grep counts: 1 h1, 3 h2, 10 h3 per page; landmarks and `<button>`/`<a>` controls (build.mjs untouched) | |
| C9 | both | PENDING_VISUAL | styles.css:44–50 tokens (own read): `--content-max:1312px`, `--page-margin: clamp(16px,…,64px)`, `--card-height/--header-height:328px`, `--gap:16px` | captures remain |
| C10 | both | PENDING_VISUAL | styles.css type ranges untouched | rendered font check remains |
| C11 | code | VERIFIED | 5 preloads + 1 stylesheet own-grep (site/index.html:28–33); npm test url-resolution passes; own HTTP: all 5 font urls 200 | |
| C12 | both | PENDING_VISUAL | own read styles.css:44–104 = RD-01/design.md exact; own grep: blurs only 4px nav + 8px pause; 0 box-shadow; on-media constants; light `#FAFAFA/#FFFFFF/#171717/#4D4D4D` | theme captures remain |
| C13 | code | VERIFIED | my own WCAG computation of all 8 pairs matches the PRD table at 1 decimal; AA thresholds pass | |
| C14 | both | PENDING_VISUAL | own read styles.css:78–82: F15/F16/F17/F19 gradients verbatim vs design.md 63–65 (215.904°/221.607°/226.6°/chevron scrims) | rendered gradient compare |
| C15 | both | PENDING_VISUAL | styles.css/JS disclosure ranges untouched | state captures remain |
| C16 | both | PENDING_VISUAL | card ranges untouched; npm test fallback + "no empty links" passes in my run; 9 `card__link` + kan-suke none (own grep) | fallback capture remains |
| C17 | code | VERIFIED | own grep: no restaurant literals in build.mjs/styles.css/main.js; npm test "mutation: moving a star…" passes in my run | |
| C18 | code | VERIFIED | own read of content/restaurants.json: 10 rows; order 3★ evvai/tuju, 2★ dom, 1★ alphabetical fame→picchi; all 10 sourceUrls character-equal to the approved list; `licensed:false` ×10; edition/editionDate/verifiedAt = PRD 124–126 | |
| C19 | code | VERIFIED | own grep: 10× "Price: n of 4" sr text; localized star sr strings incl. singular (content JSON own read); no star glyphs (grep) | |
| C20 | code | VERIFIED | alt/credit per row in content (validated by npm test dataset check, run by me); `aria-hidden` decorative render unchanged; "Photo:"/"Foto:" via card.credit | |
| C21 | both | PENDING_VISUAL | data-tier="3" carousel with 2 items, data-tier="1" carousel (own grep); ranges untouched | captures + mutation remain (mutation check passes in my npm test) |
| C22 | both | PENDING_VISUAL | tier 2 `data-tier` absent from carousel greps = single-card section (own grep); npm test mutation ✓ | mutation capture remains |
| C23 | both | PENDING_VISUAL | JS ranges untouched since round-1 verification | pagination captures remain |
| C24 | both | PENDING_VISUAL | styles.css:532–605 untouched; 2× Next + 2× Previous aria-labels (own grep) | state captures remain |
| C25 | code | VERIFIED | localized labels/`aria-controls`/`aria-live` unchanged; no unlabeled buttons (round-1 read; build.mjs byte-identical) | runtime announcement review at gate 3 |
| C26 | code | VERIFIED | own read: site/index.html `lang="en"`, pt `lang="pt-BR"`; canonical + 3× `rel=alternate` hreflang (own grep); pt page uses `../assets/` (own grep); only 2 HTML pages (own find) | |
| C27 | both | PENDING_VISUAL | own read of both locale JSONs: lowercase pt tiers, approved disclaimer, Guia Michelin vs MICHELIN, `Change log:` in both, `video.label`; key sets equal; npm test translations ✓ | pt wrap/glyph captures remain |
| C28 | both | PENDING_VISUAL | own read: inline script at site/index.html:27 before preloads/stylesheet; default dark, key `sp-restaurants-theme`, `system` resolution; JS:27–75 untouched | first-visit/reload checks remain |
| C29 | both | PENDING_VISUAL | **fixed**: styles.css:921 = `url("../images/pavement.png")` (own read); resolves to `site/assets/images/pavement.png`; my HTTP fetch of the joined URL = 200; DOM order/insets/changelog ranges untouched | 4 declared captures remain (footer backdrop over photo-free canvas) |
| C30 | both | PENDING_VISUAL | own read site/index.html:98–102: language group precedes theme group; real buttons; `aria-pressed` 2×true/3×false correct; labels English/Português + System/Dark/Light, no flags | state captures remain |
| C31 | both | PENDING_VISUAL | own grep: rendered `Change log: 2026-12-18 — …` with the approved en/pt strings verbatim; max-width 443/100% CSS untouched | wrap captures remain |
| C32 | both | PENDING_VISUAL | skip link first-in-body + focus handling ranges untouched | keyboard capture remains |
| C33 | both | PENDING_VISUAL | DOM order ranges untouched (build.mjs byte-identical) | tab-through review at gate 3 |
| C34 | both | PENDING_VISUAL | touch JS ranges untouched | touch-emulation captures remain |
| C35 | both | PENDING_VISUAL | transition ranges untouched; no keyframes (round-1 grep; file unchanged except line 921) | reduced-motion capture remains |
| C36 | both | PENDING_VISUAL | own grep: 7× identical `filter: drop-shadow(0 0 8px 4px var(--color-focus-glow))`; glow token `#6677CC40` = 25% (own read) | on-screen focus captures remain |
| C37 | both | PENDING_VISUAL | implementation side verified (landmarks, names, live region, focus, targets, captions track); handoff honestly does not claim a scan | automated scan runs at gate 3 |
| C38 | code | VERIFIED | own grep: no `States`/`caption-`/`note-` in either built HTML | |
| C39 | code | VERIFIED | own parse of JSON-LD: ItemList, 10 Restaurant items, positions 1–10, localized award, absolute OG; twitter card; hreflang set; 9× `target=_blank` + 9× `rel=noopener`; og.jpg exists, served 200 | |
| C40 | code | VERIFIED | own read site/llms.txt: points to restaurants.json, correct framing; npm test "built data: /restaurants.json equals content data…" passes in my run | |
| C41 | code | VERIFIED | own read pages.yml: build step then `upload-pages-artifact@v3` `path: site`; relative asset refs verified 200 by me | live Pages URL = CI-time check (non-blocking, per round 1) |
| C42 | code | VERIFIED | own grep: 0 fetch/XHR/cookie/document.write in main.js; only localStorage key `sp-restaurants-theme` (main.js + inline script) | |
| C43 | both | PENDING_VISUAL | media strategy code side unchanged (eager first/lazy rest, srcset, poster-first video); sizes verified by npm test in my run | LCP/CLS/INP measured at gate 3 only |
| C44 | code | VERIFIED (in-pipeline part) | own checks: no dependencies key in package.json; vanilla HTML/CSS/JS; `noscript` present in built HTML; responsive clamp/breakpoints in CSS | cross-browser + 360/1920 + no-JS-in-browser clauses out-of-pipeline per human decision (#005) — must appear as not-verified in the final status line |
| C45 | both | PENDING_VISUAL | own grep: no excluded restaurants in built HTML; star glyphs absent; only 2 HTML pages; disclaimer + 10 credits present | visual confirmation at gate 3 |
| C46 | visual | PENDING_VISUAL | code supports all 4 combos (theme blocks own read; locale routes own read) | 8 captures in gate 3 |
| C47 | both | PENDING_VISUAL | own read: llms.txt + meta.description "personal selection … not a ranking"; 10 curated cards; single accent | gallery-identity captures at gate 3 |
| C48 | both | PENDING_VISUAL | Q1 pt band ✓ (own read); Q2 pause button ✓; Q3 site/ + workflow ✓; Q4 no v1.0 (grep ✓); Q5 changelog ✓ (own read); Q6 credits + `licensed:false` ×10 ✓; Q7 tokens ✓ | pt captures at gate 3 |

Tally: 15 `code` items VERIFIED (C44 in-pipeline part per human #005); 32 `both` items PENDING_VISUAL with the code side verified (C29 now among them, the round-1 FAILED resolved); 1 `visual` item PENDING_VISUAL. 0 FAILED, 0 NOT_VERIFIED.

## False claims (gate 2 and 3)

- **C29** (recorded at round 1, handoff DONE → FAILED): the round-2 handoff records the DONE→FAILED delta honestly ("the round-1 handoff cited the PNG's existence but the stylesheet's relative path was broken") and no new false claim was found this round. Cumulative false claims: 1.

## Fixes-for-issue verification

- Issue 1 (C29): fixed and verified — path, file, HTTP 200 by my own server.
- Issue 2 (false claim): delta recorded in handoff "Fixes for the last review" and memory #008. ✓
- Issue 3 (validator blind spot): `scripts/validate.mjs:276` (CSS url() file resolution) and `:462` (local HTTP 200 per url() target) added; proven non-vacuous by sabotage test; 18/18 green. ✓
- Issue 4 (gate 3 watch items): carried, no code change requested. ✓

## Questions for the user

- Run the gate 3 visual review? — **Answered (verbatim): "Yes, run gate 3 (Recommended)"**. Recorded in memory entries #009/#010; gate 3 runs in a fresh session.
