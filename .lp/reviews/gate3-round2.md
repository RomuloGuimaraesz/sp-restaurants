# Review · gate 3 · round 2

- reviewer: lp-review · fresh session: yes (no access to the lp-build sessions)
- inputs: docs/prd.md · sha256 00fd37b402e4f8f57d24e734f9fcae2be3a37ce0abfb5b2ab0009a26ea64d5f7; .lp/figma/design.md · sha256 a28ec21e173f231801a79e659c95a94ce2b88f0ae3346f5ffef0516e11efbe36 (verified unchanged by lp-state); .lp/checklist.md; .lp/handoff.md; base cba44c3 · HEAD 14b1aed (fix round 3 at 4778ad3)
- start checks: lock taken · memory chain consistent · PRD and design hashes unchanged since the last entry (lp-state.mjs check exit 0, state VISUAL_REQUESTED)
- method: `npm run build` re-run by the reviewer — output byte-identical to HEAD (git clean after build); page served from `site/` over local HTTP (:8355); Chrome 151.0.7922.137 headless via CDP; exact device metrics 1440x900 / 390x844 (mobile:true + touch for 390); `scripts/measure-styles.js` run fresh for all 8 C46 combinations (85 text pairs each, `capped: false`, 0 fails dark); focus states reached by real keyboard-Tab walks (all 7 control kinds, dark+light 1440 · en + 390 · dark · pt-BR) with computed styles and document-coordinate clips; axe-core 4.10.2 (sha256 b511cd9d…75e3, same file as round 1) on the 4 declared combos; LCP/CLS/INP via `PerformanceObserver` under 150 ms / 1.6 Mbps; geometry + h1/nav overlap measured at 16 widths 360–1920. Captures: `.lp/screenshots/gate3-round2/` (36 files)
- verdict: APPROVED
- new state: DELIVERED

## Round 1 failures → round 2 result

1. **C3 · VERIFIED (was FAILED).** Mobile brand-hero geometry now matches F5 in all four 390x844 theme×language combos, freshly captured: mark **188×56** (x=32, y=32), divider **322×2** (y=120), hero title **y=154** absolute = y=138 relative to the header exactly as F5, nav at y=295 h=49, **h1/nav overlap = false** with a 93 px gap, brand-hero 358×202 inside the 328px header (frame column 355×200; width 358 = the mobile content box, 202 = min-height 200 + the 48px rendered title box vs the frame's 46 — 2 px Ubuntu metric, not a layout error). Fix confirmed at source: `site/assets/css/styles.css:1007–1011` (`.brand-mark { flex: 0 0 auto; width: 188px; height: 56px }` inside `@media (max-width: 767.98px)`). Evidence: `C46-390x844-*-full/viewport.png` + JSON geometry; `C4-390x844-dark-en-reduced-motion.png` (same fix holds with video off).
2. **C36 · VERIFIED (was FAILED).** The human-pinned Conflict-2 glow now renders: computed `box-shadow: rgba(102, 119, 204, 0.25) 0px 0px 8px 4px` = `#6677CC40` 0/0/8/4 on **all seven** `:focus-visible`/`:focus` controls reached by real Tab — skip-link (:180), video-toggle (:359), tier-tab (:431), carousel arrow (:565), site link (:777), card (:803), footer option (:967) — in dark 1440, light 1440 and on 390 pt-BR; `:focus-visible` true on every one; per-element outlines unchanged from `states` (4/4/2/2 px per F24, radii 2 px per F31). Halo visibly rendered in `C36-1440x900-dark-en-focus-{tab,card,arrow,pause,sitelink,footeropt}.png`, `C36-1440x900-light-en-focus-footeropt.png` (on the light pavement) and `C36-390x844-dark-pt-BR-focus-tab.png`. Root cause of round 1 (`filter: drop-shadow` has no spread; computed `filter: none`) is gone — no `filter: drop-shadow` remains in the stylesheet (grep empty in my read).
3. **C46 · VERIFIED (mobile was FAILED).** All eight declared combinations re-captured fresh this round: correct localized copy and theme tokens, no clipping, no overlap, no missing section, no horizontal overflow (geometry `scrollW == innerW` in 8/8; measure `horizontalOverflow: false` 8/8). Frames: dark×en desktop/mobile compared against `page-desktop-dark` / `page-mobile-dark`; light×en desktop against `page-desktop-light`; the four no-frame combos (light×pt desktop, dark/light×pt mobile, light×en mobile) verified against tokens, no frame.
4. **C27 · VERIFIED (overlap clause was FAILED).** 16-width sweep 360→1920 (dark, en and pt-BR captures at 390): horizontal overflow false and h1/nav overlap false at every width; the column→row breakpoint switches at 768 (brand-hero 200→88); at 360 the title wraps to three lines inside a 226px column without touching the nav. Approved pt-BR copy renders with accented glyphs (É periphery: "Português", "Moderna", "Italiana", "Escuro", "Terra da Garoa" band, lowercase tier labels, "Change log:" line) in `C46-390x844-*-pt-BR-full.png`.

## Regression check on the rest of the matrix

The round-3 fix diff is limited to the 7 focus lines + the mobile brand block in `styles.css` plus validator additions in `scripts/validate.mjs` (confirmed at gate 2 round 3 and re-verified in my source read). Everything else was re-evidenced this round or carried with justification:

- Re-measured fresh this round: all 8 C46 combos (geometry + measure-styles), 17 focus states, RM + Save-Data at 390, C43 metrics, C37 axe ×4, 16-width sweep. C1 (h1=1 Ubuntu 20/400 #ededed in 8/8), C2 (band on both locales, both viewports, accent only band+indicator), C5 (pause position + focus glow), C9/C12/C13/C14/C16/C29/C31 (static full captures + measure JSON; footer 1312/358×328 at y=1392 with pavement backdrop), C30/C32/C33 (Tab order: skip → pause → tabs → card → site → arrows → footer reached in order; skip-link renders focused at y=8 in `C36-1440x900-*-focus-skip-link.png`), C43: LCP **1552 ms** element `IMG.hero__poster` (not the video), CLS **0**, INP **48 ms** under 150 ms/1.6 Mbps at 390 — all well inside R165/166 budgets; first card `eager`, rest `lazy`, AVIF srcset present.
- Carried from round 1 (unchanged code, round-1 captures remain in `.lp/screenshots/gate3-round1/`): pointer-dependent states — C7/C15/C24 hover, C21/C23 carousel advancing, C22 mutation builds, C28 persistence clicks, C34 tap reveal, C35 transition timings. The round-3 diff touches no `@media (hover:)`, transition, carousel or JS code; the served tree is byte-identical to the one those captures were taken from except the two fix areas re-verified above.

## Environment and measurement honesty

- Headless Chrome 151 in my instance reported `matchMedia('(hover: hover)') === false` on desktop even with `--blink-settings=hover=hover,pointer=fine` (the flag did not take effect in this build). This does not weaken any round-2 finding: every item re-verified here is keyboard-, touch- or media-query-driven, none depends on the `hover` feature; the round-1 hover captures (taken with a pinned instance that asserted `hover=true`) cover unchanged rules. Recorded as a method difference from round 1, not a page finding.
- The four `contrast.failing` pairs in light theme (`#ededed on #ffffff/#e8e8e8`, `#a1a1a1 …`) are the same `measure-styles.js` sibling-image blind spot documented in round 1 (text painted over poster/photo/gradient layers): judged from the light captures instead — header, tab and card copy stay legible over the dark media in `C46-1440x900-light-*-full.png` and `C46-390x844-light-*-full.png`; the PRD's accepted photo exception (R118/R126) applies to card detail text over bright photos. Solid-background pairs in dark: 0 failing of 85 checked in all four dark combos.
- `overImage` texts (wordmark, hero title, footer options over the pavement) judged from screenshots, legible in both themes.
- First-pass clips for footer-option/arrow/pause were computed in viewport coordinates while CDP clips are page coordinates and the page smooth-scrolled; those shots were re-taken with instant scrolling and document coordinates (all re-captured shots verified visually). One discarded intermediate crop per affected control was overwritten by the corrected capture.
- Known non-blocking artifacts, unchanged from round 1 and not held against items: at exactly 1440 CSS px the 15px classic scrollbar makes content margins 56.5 px and the next-card peek ≈55 px (frame 64/48 assume no scrollbar; mobile exact: margins 16, peek 48, second.x=342 = F18); axe moderate `landmark-unique` ×2 (tier regions share names with carousel regions); `logomark.svg` unused (live wordmark + hexagon — declared adaptation, size/gradient match F6).

## Item status

All 33 gate-3 items now VERIFIED (statuses above and in the regression check; code-side statuses are those of gate 2 round 3, re-cross-checked this round for render contradictions — none found). Tally: **48 items — 15 `code` VERIFIED, 33 `both`/`visual` VERIFIED with rendered evidence, 0 FAILED, 0 NOT_VERIFIED, 0 PENDING_VISUAL.** Known unverified residuals, disclosed per the human's decision #005 (verbatim: "…those clauses must appear as not-verified items in the final delivery status line"):

- **C44 clauses, out-of-pipeline by human decision #005** — cross-browser proof (Chrome 151 only), no-JS-in-browser rendering proof; the 360–1920 overflow clause itself passed in Chrome this round (16 widths).
- **C41 live Pages URL** — repo-side workflow and base-path resolution verified in code; the live `https://romuloguimaraesz.github.io/sp-restaurants/` check is CI-time.
- **C37** — automated scan only (axe-core 4.10.2, 0 critical/serious ×4 combos; moderate `landmark-unique` ×2 does not count as a violation for this criterion).

## False claims (gate 2 and 3)

- none this gate or round. Cumulative: 1 (gate 2 round 1, C29 — honestly recorded by lp-build in round 2; the fix rendered on screen in gate 3 round 1 and is re-confirmed in this round's 8 fresh full captures).

## Questions for the user

- none — gate 3 round 2 passes; the run proceeds to Delivery.

## Final status line

DELIVERED · verified in code and visually

*(With the disclosed not-verified residuals listed above: C44 cross-browser and no-JS clauses out-of-pipeline per human decision #005; C41 live URL is a CI-time check.)*
