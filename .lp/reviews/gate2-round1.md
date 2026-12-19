# Review · gate 2 · round 1

- reviewer: lp-review · fresh session: yes (no access to the lp-build implementation conversation)
- inputs: docs/prd.md · sha256 00fd37b402e4f8f57d24e734f9fcae2be3a37ce0abfb5b2ab0009a26ea64d5f7; .lp/figma/design.md · sha256 a28ec21e173f231801a79e659c95a94ce2b88f0ae3346f5ffef0516e11efbe36; .lp/checklist.md; .lp/handoff.md; cba44c3..7161966
- start checks: lock taken · memory chain consistent · PRD and design hashes unchanged since the last entry (lp-state.mjs check exit 0)
- verdict: REJECTED
- new state: CODE_REJECTED

## Commands run by the reviewer

| Command | Result |
| --- | --- |
| `git status --porcelain` | clean (working tree matches `7161966`; `.lp/LOCK` ignored) |
| `git diff --stat cba44c3..HEAD` | 63 files, +3499; every changed path appears in the handoff's file list — no undeclared changes |
| `npm run build` | passed; output byte-identical to committed `site/` (deterministic) |
| `npm test` | passed — 16/16 checks |
| own mutation build (`picchi.stars` 1→2, temp dir) | tier 2 gains a carousel, tier 1 loses the card, JSON-LD and `restaurants.json` update — C17 re-verified independently |
| `python3 -m http.server` + `curl` | 200 for `/`, `/pt/`, `/llms.txt`, `/restaurants.json`, CSS, JS, fonts, video, poster, chevron and all HTML-referenced assets; **404 for the CSS-referenced footer backdrop** (see issue 1) |
| `ffprobe` on `drizzle.mp4` | single `video` stream (no audio), 1,432,498 bytes ≤ 1.5 MB |
| `identify` | 9 photos 500×500, tuju 1000×1000, poster 1312×328, og.jpg 1200×630 |
| independent WCAG contrast computation | all 8 PRD token pairs match the table at one-decimal rounding (17.94 / 8.13 / 5.72 / 3.14 / 5.08 / 3.96 / 17.18 / 8.10) |
| raw-colour / shadow / blur scans of `styles.css` | no hex or `rgb()` outside the token blocks (lines 44–104); zero `box-shadow`; `backdrop-filter` only at 346 (8px pause) and 396 (4px nav) |
| annotation / literal / exclusion greps | no `States`/`caption-`/`note-` in built HTML; no restaurant names in `build.mjs`/`styles.css`/`main.js`; no star glyph; no excluded restaurants; no `v1.0` signature |

## Top issues

1. **C29 · FAILED** — the footer pavement backdrop does not load. `site/assets/css/styles.css:921` uses `url("../assets/images/pavement.png")`; resolved against the stylesheet's own directory (`site/assets/css/`) this becomes `/assets/assets/images/pavement.png`, which returns 404 (verified with a local HTTP server). The file exists at `site/assets/images/pavement.png` — the reference is off by one directory (`../images/pavement.png` is correct). F22/R61 require the decorative backdrop on every combination, so this fails in all eight gate-3 captures. Passes when the path is fixed, the build re-run, and the resolved CSS `url()` targets are fetched over HTTP with a 200 assertion.
2. **False claim (C29 DONE)** — the handoff cites "site/assets/images/pavement.png" (file existence) as evidence but the reference from CSS was never resolution-checked; the handoff's own curl list omits the backdrop while listing every other asset. Record the DONE→FAILED delta.
3. **Validator blind spot that let issue 1 through** — `scripts/validate.mjs` checks that referenced media files exist (`images:` check, line 190) but never resolves the `url()` strings inside `styles.css` relative to the CSS directory. Adding a "every CSS url() resolves to an existing file from `site/assets/css/`" check would make C29/C43 evidence durable.
4. **Gate 3 watch items (not findings here, code side verified):** the supplied `logomark.svg` is unused (declared adaptation: live Ubuntu wordmark + decorative hexagon, `styles.css:263-288`, `build.mjs:347`) — must be frame-compared against F4/F6 in the dark and light desktop captures; the `hero__poster` is the first-paint LCP candidate and its `object-fit: cover` crop vs the 1312×328 box needs the mobile capture to confirm RNF-01a intent.

## Coverage gaps (gate 1 only, list all)

- n/a (gate 2)

## Item status

Method legend: `code` items are fully verified here; `both` items show the code-side status with the render-dependent part `PENDING_VISUAL`; `visual` items are `PENDING_VISUAL` in full.

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| C1 | both | PENDING_VISUAL | build.mjs:88-92, 351; site/index.html:51; styles.css:304-327; `grep -c "<h1"` = 1 per page; en/pt `hero.h1` = R145 exactly (content/en.json:3, pt-BR.json:3); wordmark is `<span>` (build.mjs:348) | 5 declared captures remain (band wrap over media, pt-BR) |
| C2 | both | PENDING_VISUAL | styles.css:317-327 (`background-size: 100% 10px`, accent token only), accent used only at 321 and 470; build.mjs:91 | band-vs-frame visual check remains |
| C3 | both | PENDING_VISUAL | styles.css:241-302, 998-1017 (328/88/16×48/188×56/2×48/32/323; mobile column, divider `calc(100% - 4px)`); wordmark 273-288 with F6 stops (styles.css:77, `#FFFFFF0D` = 5.1%) | logomark.svg unused — declared; frame compare at gate 3 |
| C4 | both | PENDING_VISUAL | build.mjs:353-357 (`muted loop playsinline preload="none"`, localized `video.label` aria-label); ffprobe: video-only stream, 1,432,498 B; JS 107-193 (source after `load`, poster behind, removal under RM/Save-Data); styles.css:215-239, 379-382; JS 189-193 | mobile LCP capture remains |
| C5 | both | PENDING_VISUAL | styles.css:329-350, 1019-1021 (24×24, right 48/16, `bottom: nav+16`, `#00000012`+8px blur, square, no border); build.mjs:341-343 (paths 9,7→17 exactly per human spec; 1.5 stroke; square caps); JS 116-120 label swap; second tab stop (build.mjs:338→341) | hover/focus/capture checks remain |
| C6 | both | PENDING_VISUAL | styles.css:387-398 (sticky, `margin-top: -49px`, scrim `#00000012`, 4px blur); JS 199-279 (scroll-spy, click/Enter/Space → smooth scroll, lock during animation, bottom rule) | sticky behavior over captures remains |
| C7 | both | PENDING_VISUAL | styles.css:400-477 (Figtree 14; number 700 `--color-on-media-primary`, label 500 secondary; hover 150ms; `aria-current` 1px rule + 5px `#B02525` indicator centred on it at label width; focus 4px + uniform glow) | pt labels at 1440/390 remain |
| C8 | code | VERIFIED | build.mjs:340/359/362/365 landmarks; h1 (351) → 3×h2 (206) → 10×h3 (173); site/index.html landmarks; buttons/anchors real (294, 187-192, 259-264) | validated by my own HTML read + grep counts |
| C9 | both | PENDING_VISUAL | styles.css:47-49, 190-201; formula math: 1440→1312/64; 390→358/16; margin clamp linear 16→64 (64px at 1440 ✓); rows 328 with 16 gaps (248-251 `.tier` 482-486; footer 916-917) | >1440 cap centred ✓; captures remain |
| C10 | both | PENDING_VISUAL | styles.css:273-315, 400-418, 669-687, 746-753, 780-797, 947-950, 976-985 — all roles match F6/F7/F14/F23 sizes/weights; families only Ubuntu/Figtree | rendered font check remains |
| C11 | code | VERIFIED | styles.css:1-39 (5 local faces, `swap`, only used weights); build.mjs:303, 332 preload; files exist (curl 200); no external font URL anywhere | |
| C12 | both | PENDING_VISUAL | styles.css:44-104 role tokens = RD-01/F-snapshot exact; raw-colour scan empty outside blocks; 0 box-shadow; blurs only 4px+8px; on-media colors constant (68-70, 98-99); surface `#0A0A0A`/`#FFFFFF`; accent only band+indicator | note: wordmark gradient starts pure `#FFFFFF` (74) — spec'd by R80/F6, precedence: design wins for the wordmark; all content text uses token colors |
| C13 | code | VERIFIED | my own WCAG computation of the 8 token pairs matches the PRD table at 1-decimal rounding; AA thresholds pass; accent unchanged `#B02525` both themes (styles.css:64, 95) | |
| C14 | both | PENDING_VISUAL | styles.css:78-80, 645-654, 1040-1045 = design.md 63-65 verbatim (F15/F16/F17); overlay `aria-hidden` build.mjs:170 | rendered gradient comparison remains |
| C15 | both | PENDING_VISUAL | styles.css:689-733, 799-882 (default hidden, reveal on `:hover`/`:focus-visible`/`:focus-within`/`.is-open`, 300ms, 1.03, 25% border); build.mjs:148-153 (`target=_blank rel=noopener` localized sr label); clipped-but-focusable link (724-733); JS 287-309 tap/open/close | state captures remain |
| C16 | both | PENDING_VISUAL | card formula styles.css:499 → 1312/426.67/358/310 at 1440/390 (my math); inset 48/16 (665, 1023) + 8 gap (711-717); fallback CSS 884-904 + onerror build.mjs:127; null guards build.mjs:137-167; addresses PRD-verbatim in content/restaurants.json (all 10 rows compared) | fallback visual + capture matrix remain |
| C17 | code | VERIFIED | restaurant-literal grep empty in build.mjs/styles.css/main.js; my mutation build: picchi→tier 2, `data-carousel data-tier="2"` appears, JSON-LD order `D.O.M., Picchi, …`, agent JSON stars=2 | |
| C18 | code | VERIFIED | content/restaurants.json:1-207 read fully: 10 rows, order 3★ Evvai/Tuju, 2★ D.O.M. (final period), 1★ Fame→Picchi alphabetical; names/stars/price/websites (kan-suke null)/addresses/credits = R36–R46; edition/editionDate/verifiedAt = R34/R35/R50; 10 sourceUrls character-equal to the human list (#002); `licensed:false` ×10; no excluded rows | |
| C19 | code | VERIFIED | build.mjs:145-147 (`aria-hidden` `$` + sr-only "Price: n of 4"/"Preço: n de 4"); 99-102, 207 sr-only "{n} MICHELIN stars" incl. singular; no star glyph (grep); content keys ✓ | |
| C20 | code | VERIFIED | alt en+pt-BR per row (content/restaurants.json); `card.credit` render build.mjs:161-163; overlay/poster/hex/divider `aria-hidden` (build.mjs:170, 347, 350, 353) | |
| C21 | both | PENDING_VISUAL | tier 3 renders as carousel with 2 items (site/index.html:66-79); formula → 1312 desktop / 310 mobile + 48px peek (my math matches F18 x=1392/x=342); JS 337-347, 371-375 (prev hidden, next hides at end, clamp); no autoplay | captures + 1–4 records mutation remain |
| C22 | both | PENDING_VISUAL | current data: tier 2 = `tier__single`, no controls (site/index.html:79-81; build.mjs:200-203); my mutation → carousel + arrows | mutation capture remains |
| C23 | both | PENDING_VISUAL | CSS breakpoints 592-602; JS 330-347: 7 items/3 per view → pages 3, starts 0/3/4 (last right-aligned), mobile by 1; keys 404-410; swipe 416-443; live status 377-381 | pagination captures remain |
| C24 | both | PENDING_VISUAL | styles.css:532-590 (64×328 flush via `--arrow-*`, scrims 81-82, icon 18×26 @23/153 → glyph ≈27.75/155.75 vs F19 x28/y156 ≤1px); hover 4px/200ms; focus 4px+glow+2px radius; DOM order after track build.mjs:186-192; hidden states 545-547 | state captures remain |
| C25 | code | VERIFIED | build.mjs:187-193 (localized `aria-label`, `aria-controls`); 193 + JS 377-381 (`aria-live="polite"` status `carousel.position.sr`, updated every sync); no unlabeled buttons | runtime announcement review at gate 3 |
| C26 | code | VERIFIED | site/index.html:2 `lang="en"`; site/pt/index.html:2 `lang="pt-BR"`; canonical + reciprocal hreflang en/pt-BR/x-default both pages; all UI strings from content JSON (build.mjs reads translations; main.js uses `t[...]` only); routes `/` + `/pt/` (workflow artifact) | |
| C27 | both | PENDING_VISUAL | all copy-deck keys present both locales (en.json/pt-BR.json:1-26 vs R144–R164 + human overrides: lowercase tiers, new disclaimer, Guia Michelin/MICHELIN split, `Change log:` in pt, `video.label`); selector lists are arrays (no dots); fixed-width grep: text controls use min-width/flex only | pt wrapping + glyph captures remain |
| C28 | both | PENDING_VISUAL | early script before CSS (build.mjs:245-247, 331; site/index.html:27): default dark, `sp-restaurants-theme` key, `system` resolution; selector order System/Dark/Light (build.mjs:38, 262-265; pt Sistema/Escuro/Claro); JS 30-74 persistence + aria-pressed | first-visit/light-system/reload checks remain |
| C29 | both | **FAILED** | DOM order, 328px height, insets, changelog line all match (build.mjs:365-374; styles.css:909-933, 976-993; footer HTML 97-106) **but** the pavement backdrop 404s: styles.css:921 `url("../assets/images/pavement.png")` resolves to `/assets/assets/images/pavement.png` (curl 404); the correct reference is `../images/pavement.png` (file exists, direct fetch 200) | criterion requires the decorative pavement backdrop (F22) |
| C30 | both | PENDING_VISUAL | groups + order (build.mjs:366-371); real buttons + `aria-pressed` (259-264); states styles.css:935-974 (current primary bold underline, inactive secondary, hover→primary 150ms, no block); min 24 targets (939-940); no flags/dots | state captures remain |
| C31 | both | PENDING_VISUAL | disclaimer strings = approved copy both locales (en.json:22, pt-BR.json:22); `content/changelog.json:1-9` = approved single entry; latest-entry selection build.mjs:270-274; rendered line site/index.html:105; max-width 443/100% styles.css:987-989; no v1.0 (grep) | wrap captures remain |
| C32 | both | PENDING_VISUAL | skip link first in body (build.mjs:338; site/index.html:38, pt:38); hidden until focus (styles.css:158-177); `#main-content` tabindex -1 (362); JS focus move 87-101 | keyboard-capture check remains |
| C33 | both | PENDING_VISUAL | DOM order verified against R108–R113: skip → toggle → tabs → card/Site pairs → arrows after track → language → theme (build.mjs:338-374); native buttons; arrows 404-410; no focus traps in JS read | tab-through review at gate 3 |
| C34 | both | PENDING_VISUAL | `touchQuery` 285; tap reveal 287-297; outside close 299-309; swipe 416-443 + click suppression; min 24 targets (styles.css:759-760, 939-940; `.carousel__arrow` 64×328; `.video-toggle` 24×24) | touch-emulation captures remain |
| C35 | both | PENDING_VISUAL | transitions present: 150 (349, 456, 953), 200 (575), 300 (517, 618, 642, 693, 704, 732) — all ease-out state changes only; no keyframes/parallax/marquee (grep); RM block styles.css:1051-1064; JS auto-scroll under RM 264 | reduced-motion capture remains |
| C36 | both | PENDING_VISUAL | uniform `drop-shadow(0 0 8px 4px var(--color-focus-glow))` on every focus-visible rule (styles.css:180, 359, 431, 565, 777, 803, 967); widths: tab/card/arrow 4px, link/footer/toggle/skip 2px; 2px radii (564, 762, 944); glow token `#6677CC40` = 25% | on-screen focus captures remain |
| C37 | both | PENDING_VISUAL | implementation-side evidence reviewed (landmarks, names, live region, focus, targets, captions track vtt); handoff correctly does not claim a scan result | automated scan runs at gate 3 (honest PARTIAL) |
| C38 | code | VERIFIED | `grep -io "states|caption-|note-" site/index.html site/pt/index.html` → empty; build.mjs emits no annotations | |
| C39 | code | VERIFIED | site/index.html:6-35 + pt equivalents: title/description = R163/R164; canonical/hreflang absolute per locale; OG set incl. 1200×630 og.jpg (exists, 200); twitter card; JSON-LD ItemList 10 Restaurant positions 1–10 matching data incl. localized award; all 9 website links `_blank noopener` | |
| C40 | code | VERIFIED | site/llms.txt:1-52 describes page, links `/restaurants.json` (line 11); site/restaurants.json semantically equal to content (diff); both served 200 locally | |
| C41 | code | VERIFIED | .github/workflows/pages.yml:30-39 builds then uploads `site/`; only `/` and `/pt/` pages (find); relative asset paths curl-verified 200 for both roots; package.json has no dependencies | live Pages deployment URL = CI-time check (out of local pipeline, non-blocking) |
| C42 | code | VERIFIED | full read of main.js + early script: no fetch/XHR/cookies/analytics; only `localStorage` key `sp-restaurants-theme`; grep: no external src/href/import beyond anchor targets and metadata URLs; no iframes | |
| C43 | both | PENDING_VISUAL | build.mjs:113 (first card eager+high, rest lazy), 119-127 (AVIF/WebP srcset+sizes, width/height), poster img first + `preload="none"` video + late source; sizes verified (1.43 MB, square dims, reserved 1312×328) | LCP/CLS/INP under 4G: gate 3 (honest PARTIAL) |
| C44 | code | VERIFIED (in-pipeline part) | vanilla: no deps (package.json), no framework grep; noscript fallback build.mjs:249-251; responsive clamp/breakpoints styles.css:47-49, 592-602, 998-1045 | cross-browser + 360/1920 + no-JS-in-browser clauses out-of-pipeline per human decision #005 — must appear as not-verified in the delivery status line |
| C45 | both | PENDING_VISUAL | no Michelin logo/star glyph (greps); stars as number+text; disclaimer + 10 credits present; excluded restaurants absent (grep); only 2 HTML pages; no reservation/map/review/account/analytics code | visual confirmation at gate 3 |
| C46 | visual | PENDING_VISUAL | code supports all 4 combos (theme tokens + locale routes) | 8 captures in gate 3 |
| C47 | both | PENDING_VISUAL | 10 curated cards from data; single accent; dark/light canvases, video header, disclosure — all present in code; framing strings "personal selection… not a ranking" in meta.description + llms.txt:3 | gallery-identity captures at gate 3 |
| C48 | both | PENDING_VISUAL | Q1 pt band ✓; Q2 pause button ✓; Q3 site/ + workflow ✓; Q4 no v1.0 signature ✓ (grep); Q5 changelog ✓; Q6 credits + `licensed:false` ✓; Q7 RD-07 formulas ✓ (math above) | pt captures at gate 3 |

Tally: 15 `code` items VERIFIED (including C44's in-pipeline part per human #005); 31 `both` items PENDING_VISUAL with the code side verified; 1 `visual` item PENDING_VISUAL; **1 FAILED (C29)**.

## False claims (gate 2 and 3)

- **C29**: handoff `DONE` → found `FAILED`. The evidence pointer (`site/assets/images/pavement.png` exists) is true, but the stylesheet's relative reference to it resolves to a 404 path; the backdrop never loads. This is the only DONE→FAILED delta; the two PARTIAL claims (C37, C43) were accurate and honest.

## Questions for the user

- none — this is a gate 2 rejection; the fix round goes back to lp-build (state `CODE_REJECTED`). After the fix, gate 2 round 2 re-checks; gate 3 round counting is unaffected.
