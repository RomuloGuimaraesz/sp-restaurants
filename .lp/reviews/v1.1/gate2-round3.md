# Review · gate 2 · round 3 (re-check after VISUAL_REJECTED fix)

- reviewer: lp-review · fresh session: yes (no access to the lp-build sessions)
- inputs: docs/prd.md · sha256 00fd37b402e4f8f57d24e734f9fcae2be3a37ce0abfb5b2ab0009a26ea64d5f7; .lp/figma/design.md · sha256 a28ec21e173f231801a79e659c95a94ce2b88f0ae3346f5ffef0516e11efbe36; .lp/checklist.md; .lp/handoff.md (round 3); base cba44c3 · fix round 3 range fa67115→4778ad3 (HEAD)
- start checks: lock taken · memory chain consistent · PRD and design hashes unchanged since the last entry (lp-state.mjs check exit 0, state IMPLEMENTED)
- verdict: CODE_VERIFIED (gate 2 re-check passes; this is the post-VISUAL_REJECTED re-check, so the human's earlier "Yes, run gate 3" stands — no new question)
- new state: VISUAL_REQUESTED

## Scope of this round

Gate 3 round 1 (`VISUAL_REJECTED`) failed C3 (mobile brand-mark 188px flex-basis became height in the column layout), C36 (the pinned focus glow was written as `filter: drop-shadow(0 0 8px 4px …)`, an invalid 4-length declaration that browsers drop), and the C27/C46 mobile clauses with the same C3 root cause. This round verifies the fix in source, checks for regressions and undeclared changes, and re-confirms every other checklist item.

`git diff --name-only fa67115..HEAD` returns exactly the four declared files: `site/assets/css/styles.css`, `scripts/validate.mjs`, `.lp/handoff.md`, `.lp/memory.md`. Every other source file is byte-identical to the tree verified in gate 2 round 2 and cross-checked in gate 3 round 1; the fix-round evidence was re-checked in source anyway, and the base→HEAD diff (111 files) contains nothing outside the handoff's declared file lists plus `.lp/` review artifacts. Working tree clean at start and after my rebuild.

## Fixes-for-issue verification (my own evidence)

- **Issue 1 · C3 (mobile brand-mark):** styles.css:1007–1011 inside `@media (max-width: 767.98px)` (line 998) sets `.brand-mark { flex: 0 0 auto; width: 188px; height: 56px; }`. Read the full stylesheet: in the mobile column layout (`.brand-hero { flex-direction: column; align-items: flex-start; gap: 32px; min-height: 200px; padding: 16px }`, lines 999–1005) the base `flex: 0 0 188px` (line 254) made flex-basis the vertical main size and overrode `height: 56px`; the reset restores 188×56 (F5). Column math: 16+56+32+2+32+~46+16 = 200 = F5's 355×200; divider `flex: 0 0 2px; width: calc(100% - 4px)` (1015–1017) → 2×322 at 390 ✓ F5. With brand-hero ≤ 200 < 279 (header 328 − nav 49), the H1 sits above the nav top; the overlap cannot recur in the static layout. Rendered re-check remains for gate 3 round 2 (C1/C2/C3/C27/C46 mobile captures).
- **Issue 2 · C36 (focus glow):** my own grep: exactly 7 `box-shadow` occurrences — lines 180 (`.skip-link:focus`), 359 (`.video-toggle:focus-visible`), 431 (`.tier-tab:focus-visible`), 565 (`.carousel__arrow:focus-visible`), 777 (`.card__link:focus-visible`), 803 (`.card:focus-visible`), 967 (`.footer-option:focus-visible`) — all `0 0 8px 4px var(--color-focus-glow)`; token `#6677CC40` (lines 66, 97) = the pinned 25% glow; zero `filter: drop-shadow` remains. Per-element outline widths unchanged: 4px tab/card/chevron, 2px skip/pause/Site/footer (matches F24); 2px radius on Site link (762), footer option (944) and chevron focus rule (564) (matches F31). Substitution note: the Conflict-2 pin names Figma's glow effect (`drop-shadow x0 y0 blur8 spread4 25%`); CSS cannot express it as a filter (no spread), so `box-shadow` with the identical 0/0/8/4/#6677CC40 parameters is the faithful rendering — gate 3 round 1 explicitly prescribed this path ("use box-shadow — spread-capable"). Intent of the criterion (uniform visible glow on every focusable element) is met by this reading; on-screen appearance stays with gate 3.
- **Issues 3–4 · C27/C46 mobile clauses:** accepted — both tracked to the C3 root cause; no separate source defect; mobile re-capture remains for gate 3 round 2.
- **Issue 5 · non-blocking observations:** accepted as out of item scope (scrollbar artifact noted, axe `landmark-unique` moderate ×2 optional, declared wordmark adaptation unchanged).
- **Durable evidence:** validate.mjs:250–256 asserts 7 box-shadow rules, focus-only selectors, the exact glow value and zero `filter: drop-shadow(`; validate.mjs:282–294 asserts the mobile `.brand-mark` override plus the base `flex: 0 0 188px`. Non-vacuity proven by my sabotage copies in /tmp: removing the override → check fails; reverting one rule to `filter: drop-shadow` → count check fails; adding a box-shadow to a non-focus rule → fails. Project tree untouched by all of this.

## Commands run by the reviewer

| Command | Result |
| --- | --- |
| `git status --porcelain` | clean before and after my build (ignoring `.lp/LOCK`) |
| `npm run build` | passed — built en, pt-BR · 10 restaurants → site; rebuild byte-identical (validator "working tree output is current" green; `git status` clean after) |
| `npm test` | passed — **19/19** checks in my own run, incl. the two new fix-round checks, dataset, translations, contrast, CSS tokens, url() resolution, local HTTP 200 sweep, mutation and fallback |
| `git diff --name-only fa67115..HEAD` | exactly the 4 declared files |
| `git diff fa67115..HEAD -- styles.css validate.mjs` | read in full — matches the handoff description line for line |
| sabotage tests (/tmp copies) | 3/3 mutations caught (see above) |
| own greps this round | 7 box-shadow / 0 drop-shadow; `filter:` only as `backdrop-filter` 4px nav (396–397) + 8px pause (346–347); accent used exactly 2× (321 band, 470 indicator); no star glyphs; no "Feito com"; no excluded restaurants; no restaurant literals in build.mjs/styles.css/main.js; no external URLs in CSS/JS; only `sp-restaurants-theme` localStorage key; `package.json` has no `dependencies` |
| independent contrast computation (node) | all 8 PRD pairs match the table at 1-decimal rounding: 17.94 / 8.13 / 5.72 / 3.14 / 5.08 / 3.96 / 17.18 / 8.10 (AA thresholds pass; #6677CC on #FAFAFA passes the PRD's own 4.0 to one decimal, consistent with rounds 1–2) |
| file facts | drizzle.mp4 1,432,498 B ≤ 1.5 MB, ffprobe shows one `video` stream, no audio; captions VTT empty `WEBVTT`; 5 local woff2 + 2 licence files; 44 responsive derivatives (= 22 widths × 2 formats, max = source width); llms.txt points to /restaurants.json with the "not a ranking" framing |

## Top issues

- none blocking.

Watch items carried to gate 3 round 2 (re-capture, not new defects): (1) mobile header geometry across the four 390x844 theme×lang captures (C3 root; C1/C2/C27/C46 mobile clauses) — mark 188×56, divider 322×2, title clear of the nav, pt wrap; (2) rendered focus glow on all seven control kinds, dark and light and on media (C36; C7/C24/C30/C5 glow clauses share the root); (3) desktop 1440 spot captures to confirm the global CSS edit caused no regression outside the focus rules; (4) prior non-blocking notes (scrollbar-px margins, axe moderate `landmark-unique` ×2, declared live-wordmark adaptation) unchanged.

## Coverage gaps (gate 1 only, list all)

- n/a (gate 2)

## Item status

`code` items fully verified this round against the current tree; `both` items: code side VERIFIED (fix ranges read in full by me), render-dependent part `PENDING_VISUAL`; `visual` item `PENDING_VISUAL` in full. Files outside styles.css/validate.mjs are byte-identical to the trees verified in gate 2 round 2 and gate 3 round 1; I re-checked their key evidence pointers myself anyway rather than relying on history.

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| C1 | both | PENDING_VISUAL | site/index.html:51 + pt/index.html:51 (own read: one h1, verbatim `hero.h1` with `{highlight}`→strong); styles.css:304–327 (own read: Ubuntu 20/400, strong 700, on-media color) | mobile re-capture (C3 fix) in gate 3 round 2 |
| C2 | both | PENDING_VISUAL | band `100% 10px` + accent (styles.css:317–327 own read); accent exactly 2× (own grep: 321, 470); `box-decoration-break: clone` (325–326) | band vs frame + mobile re-capture |
| C3 | both | PENDING_VISUAL | desktop: 88px/48×16/188×56/2×48/32/323 (styles.css:241–315 own read); **fix verified**: mobile override styles.css:1007–1011; validator sabotage-tested non-vacuous | rendered mobile geometry re-check in gate 3 round 2 |
| C4 | both | PENDING_VISUAL | site/index.html:53–57 (own read: muted loop playsinline preload=none, labelled, poster img, data-src source); main.js:103–193 late load + RM/Save-Data removal; ffprobe in my run: video-only stream, 1,432,498 B | mobile 4G LCP capture (unchanged area) |
| C5 | both | PENDING_VISUAL | styles.css:329–360 (24×24, right 48/bottom nav+16, mobile right 16 @1026, `#00000012`+blur(8px), icon colors); build.mjs:341–344 exact SVG paths per Q2 spec (own read); DOM: toggle before brand-hero (index.html:41) | hover/focus captures (glow → C36) |
| C6 | both | PENDING_VISUAL | styles.css:387–398 sticky top 0, scrim `#00000012`, blur(4px), margin-top −49 (own read); main.js:195–279 scroll-spy + click scroll | sticky capture (unchanged area) |
| C7 | both | PENDING_VISUAL | styles.css:400–477 (Figtree 14, number 700 #EDEDED, label 500 #A1A1A1, hover 150ms, selected 1px rule 435–443, 5px accent indicator 463–471) | state captures (glow → C36) |
| C8 | code | VERIFIED | own read of built HTML: 1 header / 1 nav / 1 main / 1 footer; h1×1, h2×3, h3×10; all controls `<button>`/`<a>`; validate.mjs:327–346 green in my run | |
| C9 | both | PENDING_VISUAL | styles.css:44–53, 190–201 (own read): content 1312 max, margin clamp(16→64), header/card/nav 328/328/49, gaps 16; mobile 16px padding @1004 | captures (unchanged area) |
| C10 | both | PENDING_VISUAL | own read styles.css: wordmark 32/700 (273–288), H1 20/400+700 (304–315), nav 14/700+500 (400–457), card name 24/700 (669–677), details 16/400 (679–687), credit 12/400 (795–797), footer 16/400+700-underline (935–962) | rendered font check |
| C11 | code | VERIFIED | 5 `@font-face` local files (styles.css:1–39 own read) + licences in site/assets/fonts (own ls); preload×5 (index.html:28–32); no http(s) URLs in CSS/JS (own grep); `font-display: swap` | |
| C12 | both | PENDING_VISUAL | own read styles.css:44–104 = RD-01/design.md exact (dark #000/#0A0A0A/#EDEDED/#A1A1A1/#FFFFFF12/#B02525/#6677CC; light #FAFAFA/#FFFFFF/#171717/#4D4D4D/#00000012); raw colours outside token blocks = 0 (validator green in my run); blurs only 4px+8px (own grep); shadows only the 7 focus rules (own grep — new this round, within the allowed "focus glow"); on-media constants unchanged (68–70, 98–99) | theme captures; R77-vs-RD-02 wordmark gradient handled at gate 1 |
| C13 | code | VERIFIED | my own node WCAG computation: 17.94 / 8.13 / 5.72 / 3.14 / 5.08 / 3.96 / 17.18 / 8.10 — all ≥ PRD thresholds at the table's 1-decimal rounding; validate.mjs:185–200 green | |
| C14 | both | PENDING_VISUAL | own read styles.css:78–82 = F15/F16/F17/F19 verbatim; mobile switch @1046–1051; overlay `aria-hidden` (build.mjs:170) | rendered gradient compare |
| C15 | both | PENDING_VISUAL | styles.css:689–882 (own read: default collapsed; focus/within/open → border 25%, scale 1.03, reveal; 300ms); main.js:284–309 tap/outside-close; card tab order via tabindex=0 + nested link (build.mjs:173) | state captures (unchanged area) |
| C16 | both | PENDING_VISUAL | card 328/border/width formula (styles.css:497–530, 607–619); insets 48/16 (665, 1030); address verbatim incl. "Brasil" (validate.mjs:119–133 green; rendered in index.html:67 own read); null-field fallback (build.mjs:145–173; fallback test green) | fallback capture |
| C17 | code | VERIFIED | own grep: no restaurant names in build.mjs/styles.css/main.js; single source content/restaurants.json (build.mjs:445–451 own read); mutation check green in my run (validate.mjs:424–451) | |
| C18 | code | VERIFIED | own comparison of content/restaurants.json vs PRD lines 102–111 + approved sourceUrls + `licensed:false`×10 + edition/editionDate/verifiedAt (spot-checked in my node run; validator deepEqual green) | |
| C19 | code | VERIFIED | index.html:67 etc. (own read): `$$$$` aria-hidden + "Price: 4 of 4" sr-only; star sr via `card.stars.sr`/`.one`; no star glyphs (own grep) | |
| C20 | code | VERIFIED | alt en+pt-BR per row (validate.mjs:111–112 green; own spot read); "Photo:"/"Foto:" via card.credit (build.mjs:161–163); overlay/poster/SVG `aria-hidden` (index.html:42–53 own read) | |
| C21 | both | PENDING_VISUAL | tier 3 carousel rendered from data (build.mjs:176–195, 297–300 own read); 1 card/view + peek via `--card-w` formula (styles.css:497–502); controls clamp/hide (main.js:371–375); 1–4 items generic (mutation test green) | behavior captures |
| C22 | both | PENDING_VISUAL | single tier-2 card without controls (index.html:80 own read; build.mjs:200–202 `items.length <= 1`); 2+ mutation → `carousel--large` (validate.mjs:440–441 green in my run) | mutation capture |
| C23 | both | PENDING_VISUAL | breakpoints 640/1024 (styles.css:592–602) + `getPerView` (main.js:330–335); page formula 342–347 (7→starts 0,3,4 own compute); keyboard/swipe (main.js:404–443); no autoplay anywhere | pagination captures |
| C24 | both | PENDING_VISUAL | 64×328 (styles.css:532–543), scrims 81–82 + 549–559, icon 18×26 @23/153 (568–574), hover 4px/200ms (582–590), DOM after track (index.html:68–73 own read) | state captures (glow → C36) |
| C25 | code | VERIFIED | localized prev/next labels + `aria-controls` + `aria-live` status (build.mjs:185–193; index.html:68–74, 87–93 own read); status template `carousel.position.sr` (main.js:377–381) | runtime announcement re-checked at gate 3 |
| C26 | code | VERIFIED | index.html:2 `lang="en"` / pt:2 `lang="pt-BR"`; reciprocal hreflang ×3 + x-default (both files own read); all UI copy from content JSON (build.mjs reads, i18n-data block); `../assets/` ×18 on pt page (own grep) | |
| C27 | both | PENDING_VISUAL | own read of both locale files: every deck key incl. `video.label` + `card.stars.sr.one`; approved pt strings verbatim; selector arrays with no `·` (validate.mjs:178–182 green); no fixed widths on labels (own CSS read) | pt wrap/overlap mobile re-capture (C3 root) |
| C28 | both | PENDING_VISUAL | inline script before preloads/stylesheet (index.html:27–33 own read); default dark, `system` resolution, key `sp-restaurants-theme` (script + main.js:30–65); persistence + live system-change (main.js:55–74) | first-visit/reload captures |
| C29 | both | PENDING_VISUAL | footer DOM order lang→theme→disclaimer→changelog (index.html:97–106 own read); 328px, 48/16 insets (styles.css:909–925, 1038); backdrop `url("../images/pavement.png")` (921 own read) resolves + HTTP 200 (validate.mjs:296–309, 482–519 green in my run); no v1.0 (own grep); changelog latest-entry logic (build.mjs:270–274) | captures (round-2 fix stands; unchanged region) |
| C30 | both | PENDING_VISUAL | groups + order + real buttons + `aria-pressed` (index.html:98–103 own read); current bold+underline / inactive secondary / hover 150ms (styles.css:935–974); 24×24 mins (939–940); no flags (labels own read) | state captures (glow → C36) |
| C31 | both | PENDING_VISUAL | approved disclaimer + changelog rendered verbatim in both locales (index.html:104–105, pt:104–105 own read); 443px desktop / 100% mobile (987–992, 1041–1043) | wrap captures |
| C32 | both | PENDING_VISUAL | skip link first in body, localized, hidden until focus (styles.css:158–181; index.html:38 own read); focus moved to main (main.js:87–101) | focus capture (glow rule changed → re-shoot) |
| C33 | both | PENDING_VISUAL | DOM order skip→toggle→tabs→cards/Site→arrows→language→theme (index.html:38–105 own read) matches R108–113; native buttons + arrow keys, no traps (main.js) | tab-through re-review at gate 3 |
| C34 | both | PENDING_VISUAL | touchQuery + tap/outside (main.js:285–309); click suppression after swipe (445–454); mins: link 24×24 (759–760), options 24 (939–940), arrows 64×328 (536–537), pause 24 (337–340) | touch captures |
| C35 | both | PENDING_VISUAL | own grep of every `transition:` = only 150/200/300ms ease-out on state properties; no keyframes/marquee/parallax (full CSS read); RM block removes transitions, keeps states (1057–1069; main.js:189–193, 264) | RM captures |
| C36 | both | PENDING_VISUAL | **fix verified**: 7 rules `box-shadow: 0 0 8px 4px var(--color-focus-glow)` at styles.css:180/359/431/565/777/803/967 (own grep); token #6677CC40 = 25%; zero `filter: drop-shadow`; outlines/radii per F24/F31 (own read); validate.mjs:250–256 + sabotage-proven | rendered glow at all focusable kinds, dark/light/on media, in gate 3 round 2 |
| C37 | both | PENDING_VISUAL | implementation side verified this round (landmarks, names, live region, targets, captions track, focus rules valid CSS); handoff honestly claims no scan | axe re-scan at the 4 combos in gate 3 round 2 |
| C38 | code | VERIFIED | own read of built HTML + validate.mjs:339–340 green: no `States`, `caption-`, `note-` | |
| C39 | code | VERIFIED | own read index.html:6–26 (title/description/canonical/hreflang×3/OG incl. og.jpg 1200×630 + locales/twitter); JSON-LD ItemList 10 Restaurants, positions 1–10, localized award, `_blank`+`noopener` ×9 (validate.mjs:348–376 green in my run) | |
| C40 | code | VERIFIED | site/llms.txt (own read): describes page, points to /restaurants.json, "not a ranking and not the complete MICHELIN Guide"; site/restaurants.json = content (deepEqual green); .nojekyll exists | |
| C41 | code | VERIFIED | pages.yml (own read): node build → upload-pages-artifact path `site` → deploy-pages; all production files under site/; relative paths resolve from `/` and `/pt/` (own grep + HTTP 200 sweep green in my run); SITE_BASE = the Pages URL | live URL = CI-time |
| C42 | code | VERIFIED | own greps: no external loads in CSS/JS; no cookies/analytics/fetch/XHR (validate.mjs:311–322 green); only localStorage key `sp-restaurants-theme` ×2 files; external URLs only in anchors/metadata | |
| C43 | both | PENDING_VISUAL | eager+fetchpriority=high exactly 1 (first card), lazy rest (index.html own read + validator count); AVIF/WebP srcset+sizes with reserved width/height (build.mjs:104–128); 44 derivatives ≤ source width (own ls + validator); poster first, video after idle/load, ≤1.5 MB (own stat) | LCP/CLS/INP measured at gate 3 |
| C44 | code | VERIFIED (in-pipeline part) | own checks: no `dependencies` in package.json; vanilla build (node only); `noscript` fallback present (index.html:34); clamp + breakpoints in CSS; human decision #005 keeps cross-browser / 360–1920 / no-JS-in-browser clauses out of pipeline | those clauses stay not-verified in the final status line |
| C45 | both | PENDING_VISUAL | own reads/greps: numbers+words only, no star glyphs or Michelin marks; 10 credits + disclaimer; only the 10 curated restaurants; 2 HTML pages; no reservation/map/review/analytics/backend | visual confirmation at gate 3 |
| C46 | visual | PENDING_VISUAL | all four combos supported in code (theme blocks + locale routes own read); gate 3 round 1 verified the four desktop halves | 8 declared captures; mobile 390x844 set must be re-shot after C3 fix |
| C47 | both | PENDING_VISUAL | single accent exactly 2× (own grep); tokens/gallery structure (own read); "personal selection … not a ranking" in meta + llms (own read) | gallery-identity captures |
| C48 | both | PENDING_VISUAL | Q1 pt band ✓; Q2 pause spec ✓; Q3 site/+workflow/SITE_BASE ✓; Q4 no v1.0 ✓; Q5 changelog latest entry ✓; Q6 credits + licensed:false ×10 ✓; Q7 RD-07 tokens ✓ (all own reads this round) | pt/decisions captures at gate 3 |

Tally: 15 `code` items VERIFIED (C44 in-pipeline part per human #005); 32 `both` items with the code side VERIFIED and the render part PENDING_VISUAL; 1 `visual` item PENDING_VISUAL. 0 FAILED, 0 NOT_VERIFIED.

## False claims (gate 2 and 3)

- none this round. Both fix claims (C3, C36) match the source exactly. Cumulative: 1 (C29, gate 2 round 1, recorded honestly by lp-build and confirmed fixed on screen in gate 3 round 1).

## Questions for the user

- none — this is the post-VISUAL_REJECTED re-check; the human already approved the visual review (memory #009/#010, "Yes, run gate 3 (Recommended)"). Gate 3 round 2 runs in a fresh session (protocol §8).
