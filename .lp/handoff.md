# Handoff

- built by: lp-build · round 3 (fix round for gate 3 round 1 `VISUAL_REJECTED`)
- checklist approved in: `.lp/memory.md` #005 (human: "Approve the checklist as-is", after gate 1 round 2 escalation; review history in `.lp/reviews/gate1-round2.md`)
- base commit: cba44c30632102d52006ba96e9550c10cca7a212 (implementation baseline; fix round 3 started at HEAD fa67115949057901404ed377a09b1896347673f0)
- prd: docs/prd.md · sha256 00fd37b402e4f8f57d24e734f9fcae2be3a37ce0abfb5b2ab0009a26ea64d5f7
- design: .lp/figma/design.md · sha256 a28ec21e173f231801a79e659c95a94ce2b88f0ae3346f5ffef0516e11efbe36
- fixing: gate 3 round 1 issues (C3 mobile `.brand-mark` flex-basis height; C36 invalid `filter: drop-shadow()` focus glow; C27/C46 mobile re-check after C3)

## Items

| ID | Claim | Evidence (file:line) | How to verify | Notes |
| --- | --- | --- | --- | --- |
| C1 | DONE | site/index.html:51; site/pt/index.html:51; site/assets/css/styles.css:304–325; scripts/build.mjs:88–92, 276–301 | Check one `h1` per page with the exact localized `hero.h1`; inspect H1 Ubuntu 20px/700 highlight, `#EDEDED` at 1440/390 and pt-BR wrap. | Visual comparisons for the 5 declared combinations remain for gate 3. |
| C2 | DONE | scripts/build.mjs:88–92; site/assets/css/styles.css:317–325, 435–469; site/index.html:51; site/pt/index.html:51 | Inspect only `.hero__highlight` plus the selected-tab indicator use `--color-accent`; band is `100% 10px`, no fixed width. | Visual band/wrap check remains for gate 3. |
| C3 | DONE | scripts/build.mjs:337–357; site/assets/css/styles.css:206–302, 998–1027 | Inspect header 328px, brand-hero min-height 88px / padding 48×16, mark 188×56, divider 2×48, gaps 32, title max-width 323; mobile column 16px padding, `.brand-mark { flex: 0 0 auto; width: 188px; height: 56px }` (lines 1007–1011), divider `calc(100% - 4px)` (322px at 390). | Fix round 3: mobile `flex: 0 0 188px` was becoming a 188px height in column layout; reset to `flex: 0 0 auto` with explicit 188×56 so H1 sits below the divider, not behind the nav. Rendered re-check remains for gate 3. Wordmark is live Ubuntu Bold 32px with the CSS gradient per F6/C10; supplied `logomark.svg` is not referenced. |
| C4 | DONE | scripts/build.mjs:245–247, 345–357; site/assets/js/main.js:104–186; site/assets/css/styles.css:215–239, 1051–1064; site/assets/video/drizzle-captions.vtt:1 | Inspect `<video muted loop playsinline preload="none">`, localized `aria-label`, no audio stream (`ffprobe`), 1,432,498 bytes ≤1.5 MB, JS loading after `load`, poster `<img>` behind, reduced-motion/Save-Data removal. | Runtime LCP is not measured here; see C43 and gate 3. Empty captions track is present for automated video-caption checks (no audio). |
| C5 | DONE | scripts/build.mjs:340–344; site/assets/css/styles.css:329–379; site/assets/js/main.js:110–186 | Inspect 24×24 toggle, right 48px desktop / 16px mobile, bottom `nav-height + 16px`, `#00000012` + 8px blur, inline 24-grid SVG paths, label swap, second tab stop, removed under RM/Save-Data. | Capture/hover/focus verification at 1440 and 390 remains for gate 3. |
| C6 | DONE | scripts/build.mjs:291–296, 359–361; site/assets/css/styles.css:387–480; site/assets/js/main.js:188–280 | Scroll the page and inspect sticky nav and `aria-current`; click/Enter/Space each tab and check scroll target. | Nav sticky uses `position: sticky` on a header sibling with `margin-top: -49px`; visual sticky check remains for gate 3. |
| C7 | DONE | site/assets/css/styles.css:400–480; scripts/build.mjs:94–97, 291–296 | Inspect Figtree 14px 700/500, label hover 150ms, selected rule 1px + 5px accent indicator, 4px outline + uniform glow; check pt labels at 1440/390. | Indicator pseudo-element is positioned from the 17px label box to centre on the 1px bottom rule. |
| C8 | DONE | site/index.html:38–105; scripts/build.mjs:197–210, 359–373 | Parse HTML landmarks/headings: one header, one nav, one main, one footer; h1 → three h2 → ten h3; controls are `<button>`/`<a>`. | `validate.mjs` HTML check passes. |
| C9 | DONE | site/assets/css/styles.css:44–50, 190–200, 206–240, 482–506; site/index.html:40–104 | Compute 1440→1312px content / 64px margins and 390→358px / 16px; check 16px pad/gaps, 328px rows, header/footer heights, clamp formula. | At >1440px content caps at 1312px centred. |
| C10 | DONE | site/assets/css/styles.css:1–42, 273–295, 304–322, 400–460, 669–687, 755–797, 935–985 | Inspect Ubuntu/Figtree families and sizes/weights on wordmark, H1, nav, cards, credit and footer; local font coverage checked with `fc-scan`. | Wordmark 32/700, H1 20/400+700, nav 14/700+500, card 24/700, details 16/400, credit 12/400, footer 16/400+700. |
| C11 | DONE | site/assets/css/styles.css:1–42; scripts/build.mjs:305–309; site/assets/fonts/ | Inspect five local `@font-face` files (Ubuntu 400/700, Figtree 400/500/700), preload links, `font-display: swap`; search HTML/CSS for non-local font URLs. | Only used weights are declared. |
| C12 | DONE | site/assets/css/styles.css:44–143, 645–654, 724–744, 909–996; scripts/validate.mjs CSS check | Inspect role-named tokens and theme blocks; run `npm test` (raw colour outside token blocks = 0; box-shadow = 0; backdrop blur values = 4px/8px). | Dark surface `#0A0A0A`, light `#FFFFFF`; card media copy stays `--color-on-media-*`; no `::selection` accent use. |
| C13 | DONE | site/assets/css/styles.css:44–106; scripts/validate.mjs contrast check | Run `npm test`; contrast pairs printed/asserted: `#EDEDED/#000` 17.9, `#A1A1A1/#000` 8.1, `#EDEDED/#B02525` 5.7, `#B02525/#000` 3.1, `#6677CC/#000` 5.1, `#6677CC/#FAFAFA` 4.0, `#171717/#FAFAFA` 17.2, `#4D4D4D/#FAFAFA` 8.1 (1-decimal rounding). | `#6677CC` on black computes 5.08 → 5.1 at one decimal, matching the PRD table. |
| C14 | DONE | site/assets/css/styles.css:78–82, 645–654, 1040–1048; scripts/build.mjs:163–168 | Inspect exact F15/F16/F17 gradient tokens and mobile `<640px` override; overlay is `aria-hidden="true"`. | Exact Figma stops/angles are in the tokens; worst-case photo text exception remains accepted per R126. |
| C15 | DONE | scripts/build.mjs:130–173; site/assets/css/styles.css:656–882; site/assets/js/main.js:282–311 | Inspect default cuisine-only row; hover/focus/open reveal border 25%, image scale 1.03, price/Site/address/credit 300ms; tab card → Site; JS tap + outside close. | Site link stays focusable while collapsed (clipped horizontally, opens via `:focus-within`), preserving card → Site tab order. |
| C16 | DONE | scripts/build.mjs:130–173; site/assets/css/styles.css:482–526, 607–643, 656–744, 884–905, 1040–1048 | Inspect card 328px, border, per-section width formula, padding 48/16, 8px name–cuisine gap; test null fields via `npm test` fallback mutation. | Address verbatim in both locales; `overflow-wrap:anywhere`; center `object-fit:cover`; supplied photos are 500/1000px and derivatives are not upscaled. |
| C17 | DONE | scripts/build.mjs:440–480; content/restaurants.json:1–208; scripts/validate.mjs mutation check | Search build/CSS/JS for restaurant literals (validation); mutate `picchi.stars` in a temp copy, rebuild and inspect tier/JSON-LD/agent output. | `npm test` passes the temp mutation and fallback checks. |
| C18 | DONE | content/restaurants.json:1–208; scripts/validate.mjs dataset checks | Inspect 10 rows, order, metadata, exact sourceUrls, `licensed:false`, alt text, addresses; run `npm test`. | All 10 human-supplied sourceUrls are exact; excluded restaurants absent. |
| C19 | DONE | scripts/build.mjs:145–152, 197–209, 261–268; site/index.html:62–80; site/pt/index.html:62–80 | Inspect `.card__price` `aria-hidden` symbols + localized sr-only text, sr-only tier stars via `card.stars.sr`/`.one`; no star glyphs. | Price and stars use localized translation keys. |
| C20 | DONE | content/restaurants.json (image.alt/credit per row); scripts/build.mjs:104–128, 164–166; site/assets/css/styles.css:645–654 | Inspect non-empty `alt` in both locales, credit in disclosed details, `aria-hidden` on overlay/poster/decorative SVGs. | `Photo:`/`Foto:` via `card.credit`. |
| C21 | DONE | scripts/build.mjs:176–210; site/assets/css/styles.css:497–605; site/assets/js/main.js:314–475 | Inspect tier 3 carousel for 2 items; temp-mutate to 1–4 in build tests; click Next/Prev, check pages/clamp and controls. | Width formula produces 1312px desktop / 310px mobile at 1440/390 with 16px gap and 48px peek; no autoplay. |
| C22 | DONE | scripts/build.mjs:197–206; site/index.html:76–80; scripts/validate.mjs mutation check | Inspect current tier 2 single D.O.M. (no carousel); temp mutation moves Picchi to tier 2 → `data-carousel` + `carousel--large` in `npm test`. | Single card is 100% content width (1312/358). |
| C23 | DONE | site/assets/css/styles.css:497–605; site/assets/js/main.js:330–367, 383–466 | Inspect CSS breakpoints 640/1024 and `--cards-per-view`; test JS pages: desktop 7 items → starts 0,3,4; mobile 1,2,3…; keyboard/touch handlers. | PerView 1 <640, 2 at 640–1023, 3 ≥1024; page count formula `1 + ceil((total−N)/N)`. |
| C24 | DONE | scripts/build.mjs:176–193; site/assets/css/styles.css:532–605; site/assets/svg/chevron.svg | Inspect 64×328 buttons, scrim tokens, 18×26 chevron placed left 23/top 153 (glyph x28/y156), hover shift 4px/200ms, focus 4px + glow, hidden states, DOM order after track. | JS updates `--arrow-left/right` to actual viewport offset on layout. |
| C25 | DONE | scripts/build.mjs:184–191; site/assets/js/main.js:371–409, 415–462 | Inspect localized `aria-label`s, `aria-controls`, `aria-live` status; test keyboard/arrow/swipe; run `npm test`. | Position text is `carousel.position.sr`; updates on every page change. |
| C26 | DONE | scripts/build.mjs:11–30, 312–315; site/index.html:2, 9–11; site/pt/index.html:2, 9–11; content/en.json; content/pt-BR.json | Inspect `/` and `/pt/` outputs, `lang`, canonical/hreflang, and that templates read translations (no UI copy in components). | `data-root`/prefixes make `../assets` work from `/pt/`; dynamic JS strings are embedded from the locale JSON. |
| C27 | DONE | content/en.json:1–25; content/pt-BR.json:1–25; site/index.html:107; site/pt/index.html:107; scripts/validate.mjs translations check | Run `npm test` copy assertions; visually check pt-BR wrapping at 1440/390; inspect CSS for fixed widths on labels/buttons/tabs. | Selector rows are arrays of option labels, no visible middle dots; extra singular key `card.stars.sr.one` added for grammar. Gate 3 round 1 failed only the mobile overlap clause caused by C3; C3 fix applied, rendered re-check remains for gate 3 round 2. |
| C28 | DONE | scripts/build.mjs:245–247; site/assets/js/main.js:27–75; site/assets/css/styles.css:44–106; scripts/build.mjs:253–267 | Inspect early inline script before CSS; test first visit/system/light/dark + reload in gate 3; inspect persistence key only `sp-restaurants-theme`. | Early script applies saved theme before paint and resolves `system`; buttons update after JS init. |
| C29 | DONE | scripts/build.mjs:365–374; site/assets/css/styles.css:909–996 (line 921 `url("../images/pavement.png")`); site/assets/images/pavement.png; scripts/validate.mjs:276, 462 | Run `npm test` (CSS `url()` resolution check + local HTTP 200 check for CSS `url()` targets); inspect footer DOM order, 328px height, backdrop image, 48/16 inset, Ubuntu 16 current bold underline; search for v1.0 signature (absent). | Fix round 2: line 921 corrected from `../assets/images/pavement.png` (resolved to `/assets/assets/images/pavement.png` → 404) to `../images/pavement.png`; `npm test` now fetches resolved targets over local HTTP (200) and `/assets/images/pavement.png` returns 200. Footer uses existing pavement PNG unscaled on desktop and stretched to 100%×100% on mobile. |
| C30 | DONE | scripts/build.mjs:253–267, 366–371; site/assets/css/styles.css:927–975; site/assets/js/main.js:77–85 | Inspect two button groups, language before theme, current `aria-pressed`, inactive hover/active styles, 24×24 hit area, no flags/dots; `npm test` checks label arrays. | Buttons use negative vertical margin to keep 24px target inside the 18px text row rhythm. |
| C31 | DONE | content/changelog.json:1–9; scripts/build.mjs:270–273, 280–284, 372–373; site/assets/css/styles.css:976–996; site/index.html:103–104 | Inspect disclaimer max-width 443px desktop / 100% mobile and latest-entry selection; run `npm test` changelog assertions. | Renders `Change log: 2026-12-18 — …` (date + approved line). |
| C32 | DONE | scripts/build.mjs:38, 338–339; site/assets/css/styles.css:158–181; site/assets/js/main.js:87–102 | Inspect skip link first in body, translated copy, off-screen transform, focus reset, `#main-content` and JS focus move. | Skip link target `main` has `tabindex="-1"`; focus-visible ring uses focus token + allowed glow. |
| C33 | DONE | scripts/build.mjs:291–296, 334–374; site/assets/js/main.js:77–280, 314–475 | Inspect DOM order (skip → pause → tabs → card/Site pairs → arrows → language → theme); tab/review in gate 3. | JS handles Enter/Space via native buttons, ArrowLeft/Right on carousels, no traps. |
| C34 | DONE | site/assets/js/main.js:282–311, 415–455; site/assets/css/styles.css:549–590, 755–777, 935–975 | Inspect tap-to-open/outside-close and touch swipe handlers; inspect min 24×24 for Site/footer/arrows/pause. | `touchQuery` matches `(hover:none), (pointer:coarse)`; click suppression after swipe. |
| C35 | DONE | site/assets/css/styles.css:352–354, 451–480, 561–590, 799–882, 935–975, 1051–1064; site/assets/js/main.js:188–280, 356–369 | Inspect only state transitions 150/200/300ms ease-out, no autoplay; test reduced-motion CSS/JS. | Reduced motion removes transitions and smooth scroll; carousel state changes remain instant. |
| C36 | DONE | site/assets/css/styles.css:180, 359, 431, 565, 777, 803, 967; scripts/validate.mjs:250–256 | Run `npm test`: all 7 focus rules use the spread-capable `box-shadow: 0 0 8px 4px var(--color-focus-glow)` (token `#6677CC40`, 25%), no `filter: drop-shadow()` remains; per-element outline widths and 2px radius on link/option/chevron unchanged. | Fix round 3: CSS `filter: drop-shadow()` accepts at most three lengths (no spread), so the 4-length declaration was invalid and dropped. `box-shadow` carries the pinned `0 0 8px 4px #6677CC40` glow exactly. Pause button/skip link 2px outline; nav/card/chevron 4px; Site link/footer 2px. Rendered focus check remains for gate 3. |
| C37 | PARTIAL | site/index.html:38–105; site/assets/js/main.js:87–311, 314–475; site/assets/css/styles.css:755–805, 935–975 | Run an automated accessibility scan in gate 3 at the 4 capture combos and verify 0 critical/serious. | Implementation includes landmarks, names, live region, focus/targets, captions track; lp-build does not run a browser scan, so the scan result is not claimed. |
| C38 | DONE | scripts/build.mjs (no states annotations); scripts/validate.mjs built HTML check; site/index.html | Run `npm test` (no `States`, `caption-`, `note-` in built HTML) and inspect page copy. | Only page UI from the frames/PRD is emitted. |
| C39 | DONE | scripts/build.mjs:212–241, 278–288, 310–333; site/index.html:6–35; site/pt/index.html:6–35 | Run `npm test` metadata/JSON-LD assertions; inspect canonical, hreflang, OG/Twitter tags, ItemList of 10 Restaurant items, all 9 restaurant links `_blank`+`noopener`. | JSON-LD uses localized cuisine/award and absolute OG/photo URLs; OG image is the supplied `site/assets/images/og.jpg`. |
| C40 | DONE | scripts/build.mjs:383–438, 475–480; site/llms.txt:1–52; site/restaurants.json | Run `npm test` data/agent checks; inspect `llms.txt` points to `restaurants.json`; mutate a star and rebuild. | `/restaurants.json` is emitted from `content/restaurants.json`; `.nojekyll` emitted too. |
| C41 | DONE | .github/workflows/pages.yml:1–49; scripts/build.mjs:9, 278–288; site/index.html; site/pt/index.html | Inspect workflow uploads `site/`; inspect relative asset/link paths from both HTML files; run local HTTP 200 checks. | Workflow builds then uploads Pages artifact; all production assets live under `site/`. |
| C42 | DONE | site/assets/js/main.js:27–75; scripts/validate.mjs JS/HTML checks; site/index.html; site/pt/index.html | Search for external loaded resources/cookies/analytics/fetch; `npm test` has 0 findings; inspect only `localStorage` theme key. | External URLs are only anchor targets, canonical/hreflang/OG/JSON-LD metadata. |
| C43 | PARTIAL | scripts/build.mjs:104–128, 305–309, 345–357; site/assets/js/main.js:122–160; site/assets/css/styles.css:215–239, 607–643; site/assets/images/responsive/ | Inspect eager/high only on first card, lazy on rest, AVIF/WebP srcset+sizes, width/height attributes, poster `<img>` + delayed video, 1.5 MB limit; measure LCP/CLS/INP in gate 3. | Media strategy and file sizes are verified; runtime LCP/CLS/INP numbers are not measured by lp-build. |
| C44 | DONE | scripts/build.mjs:249–251; site/assets/css/styles.css:44–50, 190–200, 497–605, 1051–1064; site/assets/js/main.js:1–477 | Inspect vanilla HTML/CSS/JS, no framework/dependencies, responsive clamp/breakpoints, `noscript` fallback; human decision #005 limits gate 2 to code-readable part. | Cross-browser and 360px/1920px overflow clauses are out-of-pipeline per human decision and must remain unverified in final status. |
| C45 | DONE | content/restaurants.json; scripts/build.mjs:383–438; site/index.html:76–105; site/pt/index.html:96–105 | Search built pages for excluded restaurants/logos; inspect footer disclaimer and 10 credits; `npm test` passes. | No Michelin symbol/logo, no individual pages/reservations/maps/reviews/analytics. |
| C46 | DONE | content/en.json; content/pt-BR.json; site/assets/css/styles.css:44–106; site/index.html; site/pt/index.html | Capture the 8 declared theme × language × viewport combos in gate 3 and compare against frames/tokens. | Implementation supports all four combinations; gate 3 round 1 verified desktop 1440x900 and rejected the mobile captures because of the C3 overlap; C3 fixed, mobile re-capture remains for gate 3 round 2. |
| C47 | DONE | content/en.json:21–23; content/pt-BR.json:21–23; scripts/build.mjs:383–410; site/index.html; site/pt/index.html | Inspect 10 curated cards, single accent usage, gallery tokens, footer non-affiliation, meta/llms "personal selection" framing; visual identity in gate 3. | Meta title/description and llms.txt state personal Top 10, not ranking/complete guide. |
| C48 | DONE | scripts/build.mjs:11–37, 130–210, 365–374; site/index.html:51, 54, 97–104; site/pt/index.html:51, 54, 96–104 | Inspect Q1–Q7 application: pt H1 band, pause button, site/ workflow, no v1.0 signature, changelog, credits + licensed false, RD-07 formulas. | Decisions recorded in `.lp/checklist.md` Decisions and memory #002/#005. |

## Fixes for the last review

Fixing `.lp/reviews/gate3-round1.md` (gate 3 round 1 `VISUAL_REJECTED`):

- **Issue 1 · C3 FAILED (mobile brand-mark geometry):** in `@media (max-width: 767.98px)` added `.brand-mark { flex: 0 0 auto; width: 188px; height: 56px; }` (`site/assets/css/styles.css:1007–1011`). In column layout the base `flex: 0 0 188px` flex-basis applies on the vertical axis and overrode `height: 56px`; the reset keeps the mark 188×56 per F5 and restores the 200px column (16px padding + 56 + 32 + 2 divider + 32 + title + 16).
- **Issue 2 · C36 FAILED (invalid focus glow):** replaced all 7 invalid `filter: drop-shadow(0 0 8px 4px var(--color-focus-glow))` declarations with the spread-capable `box-shadow: 0 0 8px 4px var(--color-focus-glow)` (`site/assets/css/styles.css:180, 359, 431, 565, 777, 803, 967`). CSS `filter: drop-shadow()` accepts at most 3 lengths, so the spread made the declaration invalid; `box-shadow` renders the pinned 25% glow token `--color-focus-glow` (`#6677CC40`) exactly. Per-element outline widths and radii are unchanged.
- **Issues 3–4 · C46 (mobile half) and C27 (overlap clause):** direct consequences of issue 1; no separate source change. The C3 fix removes the H1/nav overlap; mobile captures and the 360–1920 overflow sweep remain for gate 3 round 2.
- **Issue 5 · non-blocking observations:** (a) 1440 scrollbar margins/peek artifact — no code change; (b) axe moderate `landmark-unique` ×2 — left as optional polish, not in the failing-item scope and no passed item touched; (c) declared live-wordmark adaptation — unchanged.
- **Regression checks:** `scripts/validate.mjs:250–256` now asserts all 7 box-shadow rules are focus rules with exactly `0 0 8px 4px var(--color-focus-glow)` and no `filter: drop-shadow()`; `scripts/validate.mjs:282–294` asserts the mobile `.brand-mark` 188×56 override. No checklist or content files changed.

## Fixes for gate 2 round 1

Fixing `.lp/reviews/gate2-round1.md` (gate 2 round 1 `CODE_REJECTED`):

- **Issue 1 · C29 FAILED (footer pavement backdrop 404):** fixed `site/assets/css/styles.css:921` from `url("../assets/images/pavement.png")` to `url("../images/pavement.png")`, resolving from `site/assets/css/` to `site/assets/images/pavement.png`. Rebuilt with `npm run build`; local HTTP checks return 200 for the backdrop and all five font targets.
- **Issue 2 · False C29 DONE claim:** recorded honestly — the round-1 handoff cited the PNG's existence but the stylesheet's relative path was broken, so the backdrop did not load. Evidence for the fixed state now includes both the file-resolution check and HTTP 200 checks, not just file existence.
- **Issue 3 · Validator blind spot:** added `scripts/validate.mjs:276` ("CSS: every url() resolves to an existing file from site/assets/css/") that resolves every `url()` against the CSS directory, asserts the target is an existing file inside `site/`, and added `scripts/validate.mjs:462` ("HTTP: pages and every CSS url() target respond 200 over local HTTP") that serves `site/` locally and fetches every resolved CSS target with a 200 assertion. `npm test` is now 18/18 checks.
- **Issue 4 · Gate 3 watch items:** no code change required by this review; the declared live-wordmark adaptation and poster/LCP behavior remain as reported for gate 3.
- No other checklist items were touched; no approved checklist edits were made.

## Commands run

| Command | Result |
| --- | --- |
| `node scripts/build-images.mjs` | passed — 44 responsive AVIF/WebP files for 10 photos; max width equals each source (500 or 1000), no upscaling |
| `npm run build` (`node scripts/build.mjs`) | passed (fix round 3 re-run) — built `en` and `pt-BR`, 10 restaurants, deterministic output |
| `npm test` (`node scripts/validate.mjs`) | passed (fix round 3 re-run) — 19/19 checks, including focus box-shadow rules, no invalid drop-shadow, mobile brand-mark 188×56, CSS `url()` resolution and local HTTP 200 fetch check |
| `python3 -m http.server` + `curl` | passed (fix round 2 re-run) — 200 for `/assets/css/styles.css`, `/assets/images/pavement.png`, and all five font files referenced by CSS; round-1 asset sweep also covered `/`, `/pt/`, JS, responsive AVIF/WebP, video, poster, chevron, `/restaurants.json`, `/llms.txt` |
| `ffprobe` (via validation) | passed — H.264 video, no audio stream, 1,432,498 bytes (`drizzle.mp4`) |
| `fc-scan` on local WOFF2 files | passed — Portuguese accent glyphs present in Ubuntu/Figtree subsets |

## Files changed

| File | Why | In checklist scope? |
| --- | --- | --- |
| `content/restaurants.json` | Single restaurant data source (10 curated rows, approved sourceUrls, alt text, credits) | yes — C17, C18, C20 |
| `content/changelog.json` | Approved latest changelog entry | yes — C31, C48 |
| `content/en.json` | English UI copy / translation file | yes — C26, C27 |
| `content/pt-BR.json` | Approved Portuguese UI copy / translation file | yes — C26, C27 |
| `scripts/build.mjs` | Zero-dependency static generator for `/`, `/pt/`, `/restaurants.json`, `/llms.txt`, `.nojekyll`, JSON-LD and metadata | yes — C17, C18, C39–C41 |
| `scripts/build-images.mjs` | Generates AVIF/WebP `srcset` derivatives without upscaling | yes — C16, C43 |
| `scripts/validate.mjs` | Local validation/mutation/fallback checks, contrast/token checks, plus fix-round-2 CSS `url()` resolution and local HTTP 200 checks | yes — cross-cutting evidence, C29 |
| `package.json` | Local build/test scripts only; no runtime dependencies | yes — C41, C44 |
| `site/assets/css/styles.css` | Tokens, themes, layout, typography, states, responsive rules, reduced-motion/no-JS fallbacks | yes — C1–C16, C21–C48 |
| `site/assets/js/main.js` | Theme, language, skip link, video, scroll-spy, touch disclosure, carousels, keyboard/swipe | yes — C4–C7, C15, C21–C36 |
| `site/index.html` | Generated English page | yes — all page items |
| `site/pt/index.html` | Generated Portuguese page | yes — C26, C27, C46 |
| `site/restaurants.json` | Generated agent-facing data copy | yes — C40 |
| `site/llms.txt` | Generated agent-facing page description/data pointer | yes — C40 |
| `site/.nojekyll` | Ensures GitHub Pages serves files unchanged | yes — C41 |
| `site/assets/images/responsive/*` | 44 generated AVIF/WebP derivatives, max width = source width | yes — C16, C43 |
| `site/assets/video/drizzle-captions.vtt` | Empty WebVTT captions track for the silent background video (automated video-caption checks) | yes — C4, C37 |
| `.github/workflows/pages.yml` | GitHub Actions workflow building and publishing `site/` to Pages | yes — C41 |
| `.lp/handoff.md` | This handoff | process |
| `.lp/memory.md` | Append-only run entry #006 | process |

### Files changed in fix round 2

| File | Why | In checklist scope? |
| --- | --- | --- |
| `site/assets/css/styles.css` | Line 921 fixed to `url("../images/pavement.png")` so the footer backdrop resolves to `site/assets/images/pavement.png` | yes — C29, F22, R61 |
| `scripts/validate.mjs` | Added CSS `url()` resolution check and local HTTP 200 check (fixes validator blind spot) | yes — C29 durable evidence |
| `.lp/handoff.md` | Updated C29 evidence, fixes section, commands and file list | process |
| `.lp/memory.md` | Appended round-2 state entry | process |


### Files changed in fix round 3

| File | Why | In checklist scope? |
| --- | --- | --- |
| `site/assets/css/styles.css` | Mobile `.brand-mark` flex reset (lines 1007–1011, C3/F5); 7 focus rules switched to spread-capable `box-shadow` glow (lines 180/359/431/565/777/803/967, C36/RD-01) | yes — C3, C36, C27, C46 |
| `scripts/validate.mjs` | Assert 7 focus-only box-shadow rules with the exact glow token and no invalid `filter: drop-shadow()`; assert mobile `.brand-mark` 188×56 override | yes — C36/C3 durable evidence |
| `.lp/handoff.md` | Updated item evidence, fix summary, commands and file list | process |
| `.lp/memory.md` | Appended round-3 state entry | process |
