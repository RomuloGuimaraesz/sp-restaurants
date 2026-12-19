# Design snapshot

The design as it was when this run started. lp-build writes it once, at the start of Stage A, from the Figma file; nobody reads the live file again during the run. Its sha256 goes in the checklist header and in every memory entry. If it changes, the work goes back to `INTAKE`.

- figma file: https://www.figma.com/design/YYi7erNfKFEGI7jPCSJuXR/codex-sp-restaurants?version-id=2434518392237385096&node-id=8828-3
- version: run-d (version-id 2434518392237385096, saved 2026-12-19, per the PRD and the user); pages `run-c` and `run-d`
- read: 2026-12-19T07:23:23Z · by lp-build, with the Figma MCP server (`get_metadata`, `get_design_context`, `get_screenshot`)
- confirmed by the human: pending

Scope of this snapshot: exactly the 11 frames named by the user — four from page `run-c` (8794:11, 8875:2, 8812:2, 8816:2) and seven from page `run-d` (8829:2, 8828:3, 8832:67, 8834:142, 8834:321, 8834:463, 8834:638). The Figma MCP tools do not expose a version selector; the pages and all 11 top-level frame node ids match the PRD and the user's list. Screenshots are clipped to each frame's own bounds (the carousel overflow in `page-desktop-dark` and `d-01-explore`, and the shadow padding around `d-06-pdf-a4`, are not part of the frame).

The annotation section `round-d-flow` (8835:350) is not a UI frame and has no screenshot here. It gives the order of the six run-d screens: **01 Explore and add** (`d-01-explore`, 8828:3) → **02 Your itinerary** (`d-02-itinerary`, 8832:67) → **03 Empty itinerary** (`d-03-itinerary-empty`, 8834:142) → **04 Form errors** (`d-04-form-errors`, 8834:321) → **05 Generate: generating, ready, error** (`d-05-generate-states`, 8834:463) → **06 The PDF (A4)** (`d-06-pdf-a4`, 8834:638). Its arrows, arrow chips (`Add 3, open Itinerary`, `Generate PDF`, `Download PDF`, `Remove every restaurant`, `Generate with invalid fields`, `Fix the fields, generate again`, `Browse the selection`), step labels and flow title/subtitle are annotations, never UI. `d-components` (8829:2) is a component reference sheet, also not page UI.

## Frames

One row per top-level frame. Screenshots live next to this file, in `frames/`.

| Frame | Node id | Viewport | Theme | Language | Screenshot |
| --- | --- | --- | --- | --- | --- |
| page-desktop-dark | 8794:11 | 1440×1736 | dark | en | frames/page-desktop-dark.png |
| page-desktop-light | 8875:2 | 1440×1736 | light | en | frames/page-desktop-light.png |
| page-mobile-dark | 8812:2 | 390×1736 | dark | en | frames/page-mobile-dark.png |
| states | 8816:2 | 1440×2312 | dark | en | frames/states.png |
| d-components | 8829:2 | 2144×1946 | dark | en | frames/d-components.png |
| d-01-explore | 8828:3 | 1440×1720 | dark | en | frames/d-01-explore.png |
| d-02-itinerary | 8832:67 | 1440×1204 | dark | en | frames/d-02-itinerary.png |
| d-03-itinerary-empty | 8834:142 | 1440×1245 | dark | en | frames/d-03-itinerary-empty.png |
| d-04-form-errors | 8834:321 | 1440×1342 | dark | en | frames/d-04-form-errors.png |
| d-05-generate-states | 8834:463 | 1440×1032 | dark | en | frames/d-05-generate-states.png |
| d-06-pdf-a4 | 8834:638 | 794×1123 | print (light paper) | en | frames/d-06-pdf-a4.png |

## Not drawn

Every combination the checklist will need that has no frame, and where its values come from.

| Missing | Values come from | How gate 3 checks it |
| --- | --- | --- |
| light theme, mobile and tablet widths on the entry page | light column of the tokens below, read from `page-desktop-light`; PRD RD-01 says mobile light uses the same tokens | against tokens only, no frame |
| Portuguese (`pt-BR`) copy, all viewports, themes and screens | PRD Copy deck; copy comes from translation files, never baked into images | against PRD Copy deck and tokens/frames, no pt frame |
| widths 361–1439px and 360px / 1920px edges | PRD RD-07: content max 1312px, horizontal margin grows 16→64px; 1-star carousel shows 1 card under 640px, 2 cards at 640–1023px, 3 cards at ≥1024px, always 48px peek | against tokens and RD-07, no frame |
| header pause button | PRD RD-14: 24×24px, bottom-right of header, icon `#A1A1A1`, focus `#6677CC`; RF-16 and accessibility require pause/resume | against PRD RD-14, no frame |
| header video motion, poster frame, `Save-Data` / reduced-motion static state | PRD RF-16 and RNF-01a; Figma shows the static `background-video-drizzle-effect` visual in the header | code + visual spot-check against RF-16, no state frame |
| card hover / focus / touch-revealed details on mobile | `states` frame gives desktop dark states and says `page-mobile-dark` follows the same rules except hover; PRD RF-08 and Estados define tap | against `states` + PRD on 390px, no mobile state frame |
| tier 2 carousel with 2+ restaurants, and tier 3 after advancing | PRD RF-05/RF-06 define behavior; card, chevron and focus appearance from `states` and the tier 3 frame | against PRD + `states`, no frame |
| 1-star last page aligned right (cards 5–7), Previous button, end state without Next | PRD RF-07 + `states` end-state caption and mirrored Previous rule | against PRD + `states`, no frame |
| fallback typographic card for missing photo / partial data | PRD RF-12; card geometry from frames; `surface` tokens below | against tokens + PRD, no frame |
| selected / hover / focus states for footer language and theme selectors in light theme | `states` frame (dark) + light footer values in `page-desktop-light` | against `states` + light tokens, no frame |
| light theme, mobile and tablet layouts of `/itinerary/` and `/pt/itinerary/`, including the itinerary panel states | PRD RD-01 light tokens from `page-desktop-light`; RD-07 says one column below 1024px, list then PDF panel; the six run-d screens are desktop dark only | against tokens + RD-07 + run-d frames, no frame |
| itinerary header at mobile widths; same header vs compact header wording | PRD RF-20 says "mesmo header"; `d-02`/`d-03`/`d-04` draw a compact 89px brand-only header with back link and counter; see Conflicts/Open questions | against the human decision on the conflict, no frame |
| "your itinerary" h1 size and hierarchy | PRD RD-02 says itinerary h1 is Ubuntu 32px Bold; `d-02`/`d-03`/`d-04` draw a 20px hero title and 24px list title; see Conflicts/Open questions | against the human decision on the conflict, no frame |
| move-up / move-down buttons in itinerary rows | PRD RF-21 requires keyboard and screen-reader reorder buttons; `d-components` draws only grip, note and remove | against PRD RF-21, no frame |
| undo-delete affordance (5 seconds) | PRD D8 / Accessibility: "Desfazer" announced; not drawn in Figma | against PRD D8, no frame |
| error summary links to each invalid field | PRD RF-24 requires a summary with links to each field; `d-04` draws a single alert banner with title/detail and no links | against PRD RF-24, no frame |
| separate "Print instead" action on generation error | PRD RF-25/D3 and copy key `generate.print`; `d-05` draws only "Try again" plus explanatory body text | against PRD RF-25 + copy deck, no frame |
| hover/focus/disabled/loading states of the new controls in light and mobile | `d-components` and `d-05` show desktop dark states; PRD Estados gives tokens and rules | against tokens + frames, no frame |
| PDF red highlight over an arbitrary user-entered title, PDF with 4+ entries / multiple pages, and PDF in Portuguese | `d-06-pdf-a4` shows only a 3-entry English sample titled "Land of Drizzle, March"; PRD RF-26/RD-15 define localization, pagination and no-split rule | against PRD + `d-06` sample, no frame |
| Open Graph image asset | not designed in Figma; PRD RF-15 requires one | code only unless asset supplied |

## Tokens

Values by role, read from the frames. Name each role by what it does, not by its color. The source is the node the value was read from.

### Color

| Role | Dark | Light | Source |
| --- | --- | --- | --- |
| background | `#000000` | `#FAFAFA` | page fills, 8794:11 / 8875:2 |
| surface (card without photo, itinerary panel, fields) | `#0A0A0A` | `#FFFFFF` | PRD RD-01; itinerary panel 8832:153, 8834:163, 8834:342; no light itinerary frame |
| text-primary | `#EDEDED` | `#171717` | names/headings/footers: 8794:37, 8875:50, 8875:94; body over photos is `#EDEDED` in both themes |
| text-secondary | `#A1A1A1` | `#4D4D4D` | cuisine/details 8794:38, light footer 8875:92; body over photos is `#A1A1A1` in both themes |
| border | `#FFFFFF` at 7% (`#FFFFFF12`) | `#000000` at 7% (`#00000012`) | card/panel borders 8794:33, 8875:24, 8832:153; row rule 8830:81 |
| border-hover | `#FFFFFF` at 25% (`#FFFFFF40`) | not drawn; `#000000` at 25% (`#00000040`) by the same role (PRD Estados) | states 8816:44; light derived from PRD |
| border-subtle (nav dividers) | `#FFFFFF` at 7% (`#FFFFFF12`) | `#FFFFFF` at 7% (`#FFFFFF12`) | tier-nav dividers 8794:26, 8875:17 (nav always sits over the dark header media) |
| accent | `#B02525` | `#B02525` | signature-highlight 8794:20, selected indicator 8819:144, PDF highlight 8834:647; light 8875:11 |
| danger | `#F26B6B` | `#B02525` | PRD RD-01; error input border/icon/text 8830:43/50, 8834:346; error banner 8834:425 (`#F26B6B14` bg, `#F26B6B99` border) |
| focus | `#6677CC`, glow `#6677CC` at 25% (`#6677CC40`); PRD RD-01 says `box-shadow: 0 0 8px 4px` | `#6677CC`, glow `#6677CC` at 25% (`#6677CC40`) | states captions 8816:31/62/79/102; components 8829:94, 8829:112, 8830:32, 8830:121; see Conflicts |
| nav-scrim | `#000000` at 7% (`#00000012`) + backdrop blur 4px | `#000000` at 7% (`#00000012`) + backdrop blur 4px | 8794:22, 8875:13, 8812:13 |
| link-underline | `#A1A1A1` | `#4D4D4D` | Site link in states 8819:179; footer active underline uses `text-primary` |
| footer current option | `#EDEDED`, Bold, underlined | `#171717`, Bold, underlined | 8798:294, 8875:94; states 8816:87 |
| footer inactive option | `#A1A1A1` | `#4D4D4D` | 8798:294, 8875:94; states 8816:88 |
| footer hover option | `#EDEDED`, no underline | not drawn; `#171717` by role | states 8816:93/96 |
| component scrim / toggle default | `#000000` at 48% (`#0000007A`) + 4px backdrop blur + border `#FFFFFF24` | not drawn; use dark-media tokens (controls sit over photos) | 8829:85, d-01 cards 8832:40 |
| component toggle hover / focus | bg `#000000` at 64% (`#000000A3`), border `#FFFFFF52`; focus border 2px `#6677CC` + glow | not drawn | 8829:88, 8829:94 |
| component toggle added | bg `#EDEDED`, check icon dark | not drawn | 8829:91; d-01 8832:37 |
| button primary | bg `#EDEDED`, text `#000000`; hover `#CCCCCC`; disabled opacity 40% | not drawn | 8829:45/49/57/61 |
| button secondary | transparent, border `#FFFFFF24`, text `#EDEDED`; hover bg `#FFFFFF0A`, border `#FFFFFF52`; disabled opacity 40% | not drawn | 8829:66/70/78 |
| field | bg `#FFFFFF` at 2% (`#FFFFFF05`), border `#FFFFFF24`; default text `#A1A1A1`, filled/focus/error `#EDEDED`; error border `#F26B6B`; disabled opacity 40% | not drawn; use light tokens + danger `#B02525` | 8830:10/20/30/41/51 |
| language switch | container border `#FFFFFF24`, padding 2px, gap 2px; active segment bg `#EDEDED` text `#000000`; inactive text `#A1A1A1` | not drawn | 8830:64/66/71 |
| itinerary row | border-bottom `#FFFFFF12`; thumbnail border `#FFFFFF12`; remove button border `#FFFFFF24`; dragging bg `#0A0A0A` border `#FFFFFF24` + shadow `0 16px 16px #00000099` | not drawn; light tokens | 8830:81, 8830:101, 8830:121 |
| PDF print palette | paper `#FFFFFF`; primary text `#171717`; secondary text `#4D4D4D`; hairline `#00000014` (8% black); accent `#B02525` | — | 8834:638, RD-15 |
| overlay gradient, large card (3/2 stars) | `linear-gradient(215.904deg, rgba(0,0,0,.25) 74.42%, rgba(0,0,0,.502) 82.836%, rgba(0,0,0,.7) 91.251%)` | same gradient (over photo) | 8794:35, 8794:41, 8794:50, 8875:26 |
| overlay gradient, small card (1 star) | `linear-gradient(221.607deg, rgba(0,0,0,.25) 53.596%, rgba(0,0,0,.502) 63.418%, rgba(0,0,0,.7) 73.24%)` | same gradient (over photo) | 8794:57, 8875:48 |
| overlay gradient, mobile | `linear-gradient(226.6deg, rgba(0,0,0,.25) 0%, rgba(0,0,0,.5) 40%, rgba(0,0,0,.85) 70%, rgba(0,0,0,.92) 85%, rgba(0,0,0,.95) 100%)` | not drawn; use same photo gradient | 8812:26, 8812:32, 8812:41, 8812:48 |
| chevron scrim | `#000000` at 25% → 0% | not drawn; use `#000000` at 25% → 0% per states caption | states caption 8816:70 |

### Type

All type is left-aligned, non-italic, line-height normal (no explicit line-height in the frames beyond the box heights below), letter-spacing 0 except the PDF eyebrow/tier labels (8%).

| Role | Family | Size desktop / mobile | Weight | Line height | Tracking | Source |
| --- | --- | --- | --- | --- | --- | --- |
| brand wordmark | Ubuntu | 32 / 32px | Bold | normal (37px box) | 0 | 8794:17; gradient clipped to text, white 100% at 35.135% → white 5% at 81.081% |
| h1 / hero title (entry) | Ubuntu | 20 / 20px | Regular; highlighted phrase Bold | normal (two lines, 46px box) | 0 | 8794:21, 8875:12, 8812:12 |
| entry / itinerary compact header title | Ubuntu | 20px | Regular; highlighted phrase Bold | normal (two lines, 46px box) | 0 | 8828:13, 8832:76, 8834:151 |
| itinerary screen h1 (PRD only; conflict) | Ubuntu | 32px per RD-02; Figma shows no 32px page title in d-02 | Bold per RD-02 | — | 0 | PRD RD-02; see Conflicts |
| nav number | Figtree | 14 / 14px | Bold | normal | 0 | 8794:24, 8816:11 |
| nav label | Figtree | 14 / 14px | Medium | normal | 0 | 8794:25, 8816:12 |
| counter label | Figtree | 14 / 14px | Medium | normal | 0 | 8829:101, 8829:105 |
| counter number | Figtree | 12 / 12px | Bold | normal | 0 | 8829:103, 8829:107 |
| card name | Ubuntu | 24 / 24px | Bold | normal (28px box) | 0 | 8794:37, 8812:28 |
| card cuisine / details | Figtree | 16 / 16px | Regular | normal (19px box) | 0 | 8794:38, 8816:49, 8819:147 |
| photo credit | Figtree | 12 / 12px | Regular | normal (14px box) | 0 | 8816:50, 8816:59 |
| carousel position / captions (sr only in page) | Figtree | 14 / 14px | Regular | normal | 0 | `states` annotations; page position text is SR-only per RF-07 |
| footer / selector | Ubuntu | 16 / 16px | Regular; current option Bold + underline | normal (18px box) | 0 | 8798:294/302/293/312, 8875:94/95/92/93 |
| state captions and notes (`states`, `d-components`, `d-05`, `round-d-flow` only) | Figtree | 12–40px | Regular/Medium | normal | 0 | 8816:5, 8829:3/5, 8835:351; documentation, not page UI |
| itinerary list heading / PDF panel heading | Ubuntu | 24px | Bold | normal | 0 | 8832:91, 8832:155, 8834:165 |
| itinerary list hint & panel hint | Figtree | 16px / 14px | Regular | normal | 0 | 8832:92, 8832:156 |
| itinerary row tier label | Figtree | 14px | Medium | normal | 0 | 8830:91 |
| itinerary row name | Ubuntu | 24px | Bold | normal | 0 | 8830:92 |
| itinerary row meta | Figtree | 16px | Regular | normal | 0 | 8830:93 |
| itinerary note label | Figtree | 12px | Medium | normal | 0 | 8830:95 |
| itinerary note input / placeholder | Figtree | 16px | Regular | normal | 0 | 8830:97 |
| field label | Figtree | 14px | Medium | normal | 0 | 8830:11 |
| field value | Figtree | 16px | Regular | normal | 0 | 8830:13 |
| field error message | Figtree | 14px | Regular | normal | 0 | 8830:50 |
| language switch label / segments | Figtree | 14px | Medium | normal | 0 | 8830:65, 8830:68 |
| button label | Figtree | 14px in Figma; PRD RD-02 says 16px (conflict) | Medium | normal | 0 | 8829:48, 8829:65, 8829:69 |
| banner/error title | Figtree | 14px | Medium | normal | 0 | 8834:431, 8834:589 |
| banner/error detail | Figtree | 14px | Regular | normal | 0 | 8834:432, 8834:590 |
| PDF running wordmark | Ubuntu | 16px | Bold | normal | 0 | 8834:640 |
| PDF running meta | Figtree | 11px | Regular | normal | 0 | 8834:642 |
| PDF eyebrow | Figtree | 11px | Medium | normal | 8% | 8834:644 |
| PDF title | Ubuntu | 44px | Bold | normal | 0 | 8834:648/649 |
| PDF standfirst | Figtree | 14px | Regular | normal | 0 | 8834:650 |
| PDF entry index | Figtree | 12px | Medium | normal | 0 | 8834:653 |
| PDF tier label | Figtree | 10px | Medium | normal | 8% | 8834:655 |
| PDF entry name | Ubuntu | 24px | Bold | normal | 0 | 8834:656 |
| PDF entry meta | Figtree | 13px | Regular | normal | 0 | 8834:657 |
| PDF contact row | Figtree | 12px | Regular | normal | 0 | 8834:659/660 |
| PDF note label | Figtree | 10px (frame uses Figtree Medium 500; PDF font roster has 400/700 — see Conflicts) | Medium | normal | 0 | 8834:662 |
| PDF note text | Figtree | 13px | Regular | normal | 0 | 8834:663 |
| PDF footer disclaimer / page number | Figtree | 9px | Regular / Medium | normal | 0 | 8834:689/691 |

### Space and shape

| Token | Value | Source |
| --- | --- | --- |
| content max width | 1312px desktop, 358px mobile | 8794:11, 8812:2; RD-07 |
| side margin desktop / mobile | 64px / 16px | page padding 8794:11, 8812:2; run-d frames px64 |
| vertical padding / block gap | 16px top/bottom page padding on entry; 16px between all blocks and carousel cards; run-d frames use 64px gap between header/body/footer or states header/row | 8794:11, 8812:2, 8832:67, 8834:142, 8834:463 |
| section spacing | entry: 16px continuous stack; run-d: 64px between header, body, footer; 40px on states sheet | 8794:11, 8832:67, 8834:463 |
| header height | entry 328px desktop/mobile with 49px nav pinned to bottom; itinerary compact header 89px (88px brand-hero + 1px bottom border), no video/nav drawn | 8794:12/22, 8812:3/13, 8832:68/69, 8834:143/144 |
| brand-hero desktop | 1312×88px box at header top; inner 48px horizontal / 16px vertical padding; mark 188×56px, 2×48px divider, 32px gap, hero-title 323×46px; `d-01` adds right-aligned counter 111×42px | 8794:14–21, 8828:6/33 |
| brand-hero mobile | stacked column 355×200px, 16px padding, 32px gap; mark 188×56px, horizontal divider 322×2px, hero-title at y=138px | 8812:5–12 |
| tier sections | entry three rows 328px tall, starting at page y=360, 704, 1048 (after 16px gap each); footer at y=1392; frame height 1736px | 8794:32/47/54/101; 8812:23/38/45/90 |
| card size | 328px tall everywhere; width 1312px (3-star and 2-star desktop), 358px (2-star mobile), 426.6px (1-star desktop), 310px (1-star and 3-star mobile carousel) | 8794:33/48/55, 8812:24/39/46; RD-07 |
| carousel gap / peek | 16px gap between cards; 48px of the next card visible at the viewport's right edge (desktop next card starts x=1392 at 1440px; mobile x=342 at 390px) | 8794:32/54 overflow-clip + 16 gap; 8812:23/45; RD-07; screenshot |
| radii | 0 on cards, cards' photos, highlight band, tab indicator, panels, fields, buttons; focus ring on Site link/selector uses 2px radius, chevron focus ring 2px | 8794:33, 8816:77, 8825:2, 8816:100, 8832:153, 8830:12 |
| border width | 1px card/panel/input border; 1px nav divider lines; 1px selected bottom rule; 5px accent selected indicator; 10px hero highlight band; 12px PDF title highlight band; 2px focus outline; 2px PDF note left rule; 4px active row focus border (component) | 8794:33/18/20, 8819:141/144, 8834:647, 8830:121 |
| card text inset | 48px from left edge desktop (47px layer + 1px border), 16px effective mobile (15px layer + 1px border); 16px bottom padding; 8px gap between name and cuisine/details; itinerary-toggle at 47px left / 31px top (40×40) | 8794:36, 8812:27, 8828:28/37 |
| card hover/focus disclosure | details group grows upward: title block moves from y=241 to y=192 on desktop; row gap 8px between meta row, address, credit; address/meta `#A1A1A1`; credit 12px | 8816:47/56, 8819:148–147/181 |
| carousel chevron | 64px wide (65px in states), 328px tall, flush to viewport right edge (1px inset in frame), full-height scrim, chevron icon 8×16px at x=28px, y=156px; transparent hit button at least 24×24px | 8794:45/99, 8816:67/71; states |
| footer | 1312×328px desktop, 358×328px mobile; 48px left inset desktop, 16px mobile; decorative pavement backdrop; language row y=48, theme row y=98, disclaimer y=148, changelog y=216 desktop / y=234 mobile | 8794:101, 8875:90, 8812:90, 8832:209, 8834:177 |
| focus ring | outline `#6677CC`; glow `#6677CC` at 25%; widths per element: nav 4px, card 4px, Site link 2px, chevron 4px, footer option 2px; new components draw 2px outline + varied glow (toggle/counter/row/secondary button `0 0 8px 0`, field `0 0 8px 2px`, primary button `0 0 4px`); PRD RD-01 says uniform `box-shadow: 0 0 8px 4px` — see Conflicts | states 8816:31/62/77/102, 8819:170; components 8829:53/74/94/112, 8830:32/121; RD-01 |
| motion | state transitions only: nav/footer hover 150ms ease-out, card reveal 300ms ease-out, chevron hover 200ms ease-out; reduced motion removes transitions; generation spinner rotates | states captions 8816:19/52/74/96; RD-12 |
| d-components board | 2144×1946 dark board, p64, gap56; icons 24px grid, 1.5px stroke; base button 44px high, px20, gap8, sample width 160px; toggle 40×40px; counter 111×42px; field label gap8 + input 44px; language switch 183×68px per value; row 832px wide, px16 py20, gap24, thumbnail 160×104px, info 240px, note flex, remove 40×40px | 8829:2, 8829:6, 8829:82, 8829:97, 8829:116, 8830:61, 8830:78, 8830:141 |
| itinerary screen layout | `d-02`: content 1312px with body px48 inside; two columns: list 768px + 48px gap + PDF panel 400px; panel p32, gap24; rows 768×145px; footer 328px after 64px gap; frame 1440×1204 | 8832:67/88/89/153/209; `d-03` 8834:142; `d-04` 8834:321 |
| itinerary empty state | left 768×480px dashed border `#FFFFFF24`, centered column gap16: plus 32px, title 24px, body 16px w360px, secondary button 160×44px; panel 400×684px | 8834:155/156/246/163 |
| generation states | three 400px panels side by side, gap48, on a 1440×1032px annotation sheet; generating panel 400×643, ready 400×759, error 400×765; captions 12px below panels are annotations | 8834:463/467/468/522/569 |
| error banner | full panel width, padding 14×12px, gap12, bg `#F26B6B14`, border 1px `#F26B6B99`; alert icon 20px; title 14px medium primary, detail 14px regular secondary; error field height 94px (label + 8 + input 44 + 8 + message) | 8834:425, 8834:583, 8830:41 |
| PDF page | A4 portrait 794×1123px mock (ratio 1:1.414); frame padding 64px sides, 56px top, 48px bottom (≈17mm/15mm/13mm; PRD RD-15 says 20mm margins — conflict); running head 35px+pb16 border-bottom; title block pt56 pb40 gap14; entries full 666px width; entry py28, gap24; note column 200px with 2px left rule + pl14; page-foot border-top + pt16; print palette; no photos; displayed sample strings/entries/notes/dates/placeholders are illustrative, copy deck wins | 8834:638/639/643/651/652/688; RD-15 |

## Layers

How the layer names map to the page, and anything the names say beyond the structure.

- Layer names are kebab-case and name the role. Entry page: `header`, `background-video-drizzle-effect` → header background video/poster; `brand-hero` → brand row; `brand-mark` → logomark + `brand-wordmark`; `hero-title` → `h1`; `signature-highlight` → accent band behind the highlighted phrase; `tier-nav` / `tier-nav-item` / `tier-nav-num-stars` / `tier-nav-label` → sticky tier navigation; `itinerary-counter` → counter link; `tier-section-3-carousel` / `tier-section-2` / `tier-section-1-carousel` → tier sections; `tier-card` → card; `itinerary-toggle` → add/added toggle on each card; `gradient-mask` → overlay gradient; `title-subtitle` → name + cuisine + progressive details; `card-details` / `card-details-text` / `card-meta-row` → disclosed price/site/address; `photo-credit` → credit; `carousel-chevron` / `carousel-next-chevron` → arrows; `footer`, `sp-pavement-backdrop`, `selector-language`, `selector-option-current`, `selector-option` → footer.
- Itinerary screens: `d-01-explore` reuses the entry page and adds counter/toggles; `d-02-itinerary` adds `header` (compact `brand-hero` + `back-to-selection` + `itinerary-counter`), `body` with `itinerary-list` (`list-header`, `itinerary-row`) and `pdf-panel` (`panel-header`, `field-itinerary-title`, `field-your-name`, `field-visit-date`, `pdf-language`, `file-summary`, `generate-pdf`), and `footer`; `d-03` adds `empty-state` (`browse-selection`) and `disabled-reason`; `d-04` adds `error-summary`, error field states and message; `d-05` states `state-generating` / `state-ready` / `state-error` with `ready-status`, `download-pdf`, `edit-details`, `generate-error`, `try-again`.
- Components sheet: `group-icons-24px-1-5px-stroke` (icon/plus, check, close, grip, download, alert, arrow-left, spinner, file), `button` (`primary`/`secondary` × `default`/`hover`/`focus`/`disabled`, primary `loading`), `itinerary-toggle` (`default`/`hover`/`added`/`focus`), `itinerary-counter` (`empty`/`filled`/`hover`/`focus`), `text-field` (`default`/`filled`/`focus`/`error`/`disabled`), `language-switch` (`en`/`pt`), `itinerary-row` (`default`/`dragging`/`focus`).
- PDF: `running-head`, `title-block` (`eyebrow`, `title-line`, `signature-highlight-wrap`, `signature-highlight`, `title-highlight`, `title-rest`, `standfirst`), `entries` (`entry`, `entry-index`, `entry-body`, `entry-tier`, `entry-name`, `entry-meta`, `entry-contact`, `entry-address`, `entry-website`, `entry-note`, `note-label`, `note-text`, `entries-end`), `page-foot` (`disclaimer`, `page-number`).
- `decor-*` layers and decorative layers (`background-video-drizzle-effect`, `gradient-mask`, `sp-pavement-backdrop`, `signature-highlight` band) become `aria-hidden` / decorative; the highlight text itself remains readable.
- `*-highlight` marks the single accent `#B02525`; `tier-nav-selected-indicator` is the 5px accent bar under the selected tab; PDF `signature-highlight` is the 12px accent band; `focus-ring` layers are focus states, not resting decoration.
- `states` is a reference sheet, not a page section: its `caption-*` and `note-*` text is documentation and must not ship in the page.
- `d-components` is a reference sheet: its `board-title`, `group-label`, sample labels ("Button", "Label", "Value", "Message", "Itinerary · 0", "Note for the PDF", "Evvai", "3 Stars", etc.) and board layout are documentation/component examples, not page content. The group label "itinerary-toggle · on each card, top right" contradicts its own left-aligned placement and `d-01`'s x=47px left placement; PRD RF-18/D6 place it top-left aligned to the text — see Conflicts.
- `d-05-generate-states` is a state reference sheet: its `states-header` (title + note) and `caption-*` texts are annotations, not page UI. Its panels are the `pdf-panel` of `d-02` in the three generation states.
- `round-d-flow` (8835:350) is a flow annotation section: its title, subtitle, `label-s01`…`label-s06`, arrows and arrow chips are documentation, not UI. It orders the six run-d screens 01→06.
- Entry `states` notes: tier-nav-item `8816:8` "The current item follows the section in view (scroll-spy)."; tier-card `8816:34` "Price, site, address and photo credit are progressive disclosure: hidden by default, shown on hover, on keyboard focus (the card is the first Tab stop, its Site link the next) and on tap on touch screens. The credit and address shown are examples: use the real data per restaurant."; carousel-chevron `8816:65` "Shown only when there are more cards than fit. On touch, swipe works too."; footer selector `8816:85` "Language shown here; the theme selector (System · Dark · Light) has the same states. Each option is its own button." Entry v2.0 adds the itinerary toggle as the first Tab stop of each card (PRD RF-08 tab order: toggle → card → Site link), before the card.
- `d-01-explore` shows the entry page with three restaurants added (Evvai, D.O.M., Fame Osteria): their toggles are in `added` state (`#EDEDED` background, check icon), the rest in `default`; the header counter shows the filled state with count 3. `d-02` shows sample filled rows/notes/title/name/date and "3 restaurants"/"Drag to reorder..." sample copy; `d-03`/`d-04` show placeholder/error sample copy; all of it is example text, never overriding the copy deck. `d-01`/`d-02`/`d-03`/`d-04` footer shows `System` as the current theme option, while the run-c desktop dark page shows `Dark`; PRD RF-10 says dark is the default — see Conflicts.
- Dark/light note: the header media and all card photos keep dark overlays in both themes, so copy over them stays `#EDEDED` / `#A1A1A1`; only page UI outside media (footer, blank cards, itinerary panels/rows/fields) switches to `#171717` / `#4D4D4D` / light tokens.
- The d-components toggle/counter/field/button/row focus glows and the dragging row shadow use values not covered by PRD RD-01/RD-10 (`0 0 8px 0`, `0 0 8px 2px`, `0 0 4px`, and `0 16px 16px #00000099`); see Conflicts.

## Could not read

- **Figma variables:** the MCP variable endpoint was not used to overwrite values; token values above were read directly from frame layers and `design_context`, and match PRD RD-01 where the PRD defines them.
- **Pinned version:** the Figma MCP tools do not take a version-id parameter; the read was of the current `run-c` and `run-d` pages, whose frame node ids match the PRD and the user's list. Whether the current pages equal saved version `run-d` (2434518392237385096) is an open question for the human.
- **Header media:** `background-video-drizzle-effect` has no readable video/poster fill in `get_design_context`; the frames show its dark circular drizzle visual and bounds (2400×1800px centred/cropped in the 328px header), but the video file, poster image and pause/play icon assets are not in the snapshot.
- **Production assets:** restaurant photos, `brand-logomark`, dividers, chevron SVGs, `sp-pavement-backdrop`, PDF font files and the Ubuntu/Figtree font files are visible in frames/design context but are not archived as production assets in this snapshot; see `.lp/assets.md` and Open questions.
- **Per-restaurant photo crop:** each `tier-card` uses a different source photo at its own position/size (e.g. Evvai photo 1440×1080 offset in 1312×328 desktop; Tuju 1312×1312; D.O.M. 1312×1312; 1-star photos ~426px square; mobile crops differ). Source images and art-directed crops are needed for fidelity; the snapshot records layout boxes, not original files.
- **Annotations vs UI:** flow arrows/chips/labels, `d-components` board labels, `d-05` notes/captions and `states` captions/notes are documentation only. The frames do not show move-up/down buttons, the undo-toast, error-summary field links, a separate print action, the light theme or mobile layouts for run-d, or how the PDF highlights an arbitrary title.
