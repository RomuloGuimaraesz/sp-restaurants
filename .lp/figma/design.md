# Design snapshot

The design as it was when this run started. lp-build writes it once, at the start of Stage A, from the Figma file; nobody reads the live file again during the run. Its sha256 goes in the checklist header and in every memory entry. If it changes, the work goes back to `INTAKE`.

- figma file: https://www.figma.com/design/YYi7erNfKFEGI7jPCSJuXR/codex-sp-restaurants?node-id=8794-9
- version: run-c (version-id 2434409196452920712, saved 2026-12-18, per the PRD and the user)
- read: 2026-12-18T21:00:55Z · by lp-build, with the Figma MCP server (`get_metadata`, `get_design_context`, `get_screenshot`)
- confirmed by the human: pending

Page read: `run-c`, node `8794:9`. The MCP tools do not expose a version selector; the page and all four top-level frame node ids match the ones named in the PRD.

## Frames

One row per top-level frame. Screenshots live next to this file, in `frames/`.

| Frame | Node id | Viewport | Theme | Language | Screenshot |
| --- | --- | --- | --- | --- | --- |
| page-desktop-dark | 8794:11 | 1440×1736 | dark | en | frames/page-desktop-dark.png |
| page-desktop-light | 8875:2 | 1440×1736 | light | en | frames/page-desktop-light.png |
| page-mobile-dark | 8812:2 | 390×1736 | dark | en | frames/page-mobile-dark.png |
| states | 8816:2 | 1440×2312 | dark | en | frames/states.png |

## Not drawn

Every combination the checklist will need that has no frame, and where its values come from.

| Missing | Values come from | How gate 3 checks it |
| --- | --- | --- |
| light theme, mobile and tablet widths | light column of the tokens below, read from `page-desktop-light`; PRD RD-01 says mobile light uses the same tokens | against tokens only, no frame |
| Portuguese (`pt-BR`) copy, all viewports and themes | PRD Copy deck; copy comes from translation files, never baked into images | against PRD Copy deck and tokens/frames, no pt frame |
| widths 361–1439px (and 360px / 1920px edges) | PRD RD-07: content max 1312px, horizontal margin grows 16→64px, 1-star carousel shows 1 card under 640px, 2 cards at 640–1023px, 3 cards at ≥1024px, always 48px peek | against tokens and RD-07, no frame |
| header pause button | PRD Q2: 24×24px, bottom-right of header, icon `#A1A1A1`, focus `#6677CC`; RF-16 and accessibility require pause/resume | against PRD Q2, no frame |
| header video motion, poster frame, `Save-Data` / reduced-motion static state | PRD RF-16 and RNF-01a; Figma only shows the static `background-video-drizzle-effect` visual in the header | code + visual spot-check against RF-16, no state frame |
| card hover / focus / touch-revealed details on mobile | `states` frame gives desktop dark states and says `page-mobile-dark` follows the same rules except hover; PRD RF-08 and Estados define tap | against `states` + PRD on 390px, no mobile state frame |
| tier 2 carousel with 2+ restaurants, and tier 3 after advancing | PRD RF-05/RF-06 define behavior; card, chevron and focus appearance from `states` and the tier 3 frame | against PRD + `states`, no frame |
| 1-star last page aligned right (cards 5–7), Previous button, end state without Next | PRD RF-07 + `states` frame end-state caption and mirrored Previous rule | against PRD + `states`, no frame |
| fallback typographic card for missing photo / partial data | PRD RF-12; card geometry from frames; `surface` tokens below | against tokens + PRD, no frame |
| selected / hover / focus states for footer language and theme selectors in light theme | `states` frame (dark) + light footer values in `page-desktop-light` | against `states` + light tokens, no frame |
| Open Graph image asset | not designed in Figma; PRD RF-15 requires one | code only unless asset supplied |

## Tokens

Values by role, read from the frames. Name each role by what it does, not by its color. The source is the node the value was read from.

### Color

| Role | Dark | Light | Source |
| --- | --- | --- | --- |
| background | `#000000` | `#FAFAFA` | page fills, 8794:11 / 8875:2 |
| surface (card without photo, RF-12) | not drawn in Figma; `#0A0A0A` default from design reference §2/§4 (D1) | `#FFFFFF` (PRD RD-01; no card without photo in frame) | PRD RD-01; no Figma layer |
| text-primary | `#EDEDED` | `#171717` | names/headings/footers: 8794:37, 8875:50, 8875:94; body over photos is `#EDEDED` in both themes |
| text-secondary | `#A1A1A1` | `#4D4D4D` | cuisine/details 8794:38, light footer 8875:92; body over photos is `#A1A1A1` in both themes |
| border | `#FFFFFF` at 7% (`#FFFFFF12`) | `#000000` at 7% (`#00000012`) | card borders 8794:33, 8875:24 |
| border-hover | `#FFFFFF` at 25% (`#FFFFFF40`) | not drawn; `#000000` at 25% (`#00000040`) by the same role (PRD Estados) | states 8816:44; light derived from PRD |
| border-subtle (nav dividers) | `#FFFFFF` at 7% (`#FFFFFF12`) | `#FFFFFF` at 7% (`#FFFFFF12`) | tier-nav dividers 8794:26, 8875:17 (nav always sits over the dark header media) |
| accent | `#B02525` | `#B02525` | signature-highlight 8794:20, selected indicator 8819:144; light 8875:11 |
| focus | `#6677CC`, glow `#6677CC` at 25% (`#6677CC40`) | `#6677CC`, glow `#6677CC` at 25% (`#6677CC40`) | states captions 8816:31/62/79/102 and 8825:3 |
| nav-scrim | `#000000` at 7% (`#00000012`) + backdrop blur 4px | `#000000` at 7% (`#00000012`) + backdrop blur 4px | 8794:22, 8875:13, 8812:13 |
| link-underline | `#A1A1A1` | `#4D4D4D` | Site link in states 8819:179; footer active underline uses `text-primary` |
| footer current option | `#EDEDED`, Bold, underlined | `#171717`, Bold, underlined | 8798:294, 8875:94; states 8816:87 |
| footer inactive option | `#A1A1A1` | `#4D4D4D` | 8798:294, 8875:94; states 8816:88 |
| footer hover option | `#EDEDED`, no underline | not drawn; `#171717` by role | states 8816:93/96 |
| overlay gradient, large card (3/2 stars) | linear-gradient(215.904deg, rgba(0,0,0,.25) 74.42%, rgba(0,0,0,.502) 82.836%, rgba(0,0,0,.7) 91.251%) | same gradient (over photo) | 8794:35, 8794:41, 8794:50, 8875:26 |
| overlay gradient, small card (1 star) | linear-gradient(221.607deg, rgba(0,0,0,.25) 53.596%, rgba(0,0,0,.502) 63.418%, rgba(0,0,0,.7) 73.24%) | same gradient (over photo) | 8794:57, 8875:48 |
| overlay gradient, mobile | linear-gradient(226.6deg, rgba(0,0,0,.25) 0%, rgba(0,0,0,.5) 40%, rgba(0,0,0,.85) 70%, rgba(0,0,0,.92) 85%, rgba(0,0,0,.95) 100%) | not drawn; use same photo gradient | 8812:26, 8812:32, 8812:41, 8812:48 |
| chevron scrim | `#000000` at 25% → 0% | not drawn; use `#000000` at 25% → 0% per states caption | states caption 8816:70 |

### Type

All type is left-aligned, non-italic, line-height normal (no explicit line-height in the frames beyond the box heights below), letter-spacing 0.

| Role | Family | Size desktop / mobile | Weight | Line height | Tracking | Source |
| --- | --- | --- | --- | --- | --- | --- |
| brand wordmark | Ubuntu | 32 / 32px | Bold | normal (37px box) | 0 | 8794:17; gradient clipped to text, white 100% at 35.135% → white 5% at 81.081% |
| h1 / hero title | Ubuntu | 20 / 20px | Regular; highlighted phrase Bold | normal (two lines, 46px box) | 0 | 8794:21, 8875:12, 8812:12 |
| nav number | Figtree | 14 / 14px | Bold | normal | 0 | 8794:24, 8816:11 |
| nav label | Figtree | 14 / 14px | Medium | normal | 0 | 8794:25, 8816:12 |
| card name | Ubuntu | 24 / 24px | Bold | normal (28px box) | 0 | 8794:37, 8812:28 |
| card cuisine / details | Figtree | 16 / 16px | Regular | normal (19px box) | 0 | 8794:38, 8816:49, 8819:147 |
| photo credit | Figtree | 12 / 12px | Regular | normal (14px box) | 0 | 8816:50, 8816:59 |
| carousel position / captions (sr only in page) | Figtree | 14 / 14px | Regular | normal | 0 | `states` annotations; page position text is SR-only per RF-07 |
| footer / selector | Ubuntu | 16 / 16px | Regular; current option Bold + underline | normal (18px box) | 0 | 8798:294/302/293/312, 8875:94/95/92/93 |
| state captions and notes (`states` frame only) | Figtree | 12–14px | Regular/Medium | normal | 0 | 8816:5, 8816:8, 8816:34 — documentation, not page UI |

### Space and shape

| Token | Value | Source |
| --- | --- | --- |
| content max width | 1312px desktop, 358px mobile | 8794:11, 8812:2; RD-07 |
| side margin desktop / mobile | 64px / 16px | page padding 8794:11, 8812:2 |
| vertical padding / block gap | 16px top/bottom page padding; 16px between all blocks and between carousel cards | 8794:11 flex gap 16; 8812:2 |
| section spacing | 16px (page is a continuous 16px-gap stack; no larger inter-section spacing) | 8794:11, 8875:2, 8812:2 |
| header height | 328px desktop and mobile; nav 49px pinned to header bottom | 8794:12/22, 8812:3/13 |
| brand-hero desktop | 1312×88px box at header top; inner 48px horizontal / 16px vertical padding; mark 188×56px, 2×48px divider, 32px gap, hero-title 323×46px | 8794:14–21 |
| brand-hero mobile | stacked column 355×200px, 16px padding, 32px gap; mark 188×56px, horizontal divider 322×2px, hero-title at y=138px | 8812:5–12 |
| tier sections | three rows 328px tall, starting at page y=360, 704, 1048 (after 16px gap each); footer at y=1392; frame height 1736px | 8794:32/47/54/101; 8812:23/38/45/90 |
| card size | 328px tall everywhere; width 1312px (3-star and 2-star desktop), 358px (2-star mobile), 426.6px (1-star desktop), 310px (1-star and 3-star mobile carousel) | 8794:33/48/55, 8812:24/39/46; RD-07 |
| carousel gap / peek | 16px gap between cards; the carousel row is wider than the 1312px/358px content box and overflows into the right margin so 48px of the next card is visible at the viewport's right edge (desktop: next card starts at x=1392 on a 1440px viewport; mobile: next card starts at x=342 on a 390px viewport) | 8794:32/54 overflow-clip + 16 gap; 8812:23/45; RD-07; screenshot |
| radii | 0 on cards, cards' photos, highlight band and tab indicator; focus ring on Site link/selector uses 2px radius, chevron focus ring 2px | 8794:33, 8816:77, 8825:2, 8816:100 |
| border width | 1px card border; 1px nav divider lines; 1px selected bottom rule; 5px accent selected indicator; 10px hero highlight band | 8794:33/18/20, 8819:141/144 |
| card text inset | 48px from left edge desktop (47px layer + 1px border), 16px effective mobile (15px layer + 1px border); 16px bottom padding; 8px gap between name and cuisine/details | 8794:36, 8812:27 |
| card hover/focus disclosure | details group grows upward: title block moves from y=241 to y=192 on desktop; row gap 8px between meta row, address, credit; address/meta `#A1A1A1`; credit 12px | 8816:47/56, 8819:148–147/181 |
| carousel chevron | 64px wide (65px in states), 328px tall, flush to viewport right edge (1px inset in frame), full-height scrim, chevron icon 8×16px at x=28px, y=156px; transparent hit button at least 24×24px | 8794:45/99, 8816:67/71; states |
| footer | 1312×328px desktop, 358×328px mobile; 48px left inset desktop, 16px mobile; decorative pavement backdrop; language row y=48, theme row y=98, disclaimer y=148, changelog y=216 desktop / y=234 mobile | 8794:101, 8875:90, 8812:90 |
| focus ring | outline `#6677CC`; glow `#6677CC` at 25%; widths per element: nav 4px, card 4px, Site link 2px, chevron 4px, footer option 2px (glow parameters conflict with PRD RD-01 — see checklist Conflicts) | states 8816:31/62/77/102, 8819:170; RD-01 |
| motion | state transitions only: nav/footer hover 150ms ease-out, card reveal 300ms ease-out, chevron hover 200ms ease-out; reduced motion removes transitions | states captions 8816:19/52/74/96; RD-12 |

## Layers

How the layer names map to the page, and anything the names say beyond the structure.

- Layer names are kebab-case and name the role. Map directly: `header`, `background-video-drizzle-effect` → header background video/poster; `brand-hero` → brand row; `brand-mark` → logomark + `brand-wordmark`; `hero-title` → `h1`; `signature-highlight` → accent band behind the highlighted phrase; `tier-nav` / `tier-nav-item` / `tier-nav-num-stars` / `tier-nav-label` → sticky tier navigation; `tier-section-3-carousel` / `tier-section-2` / `tier-section-1-carousel` → tier sections; `tier-card` → card; `gradient-mask` → overlay gradient; `title-subtitle` → name + cuisine + progressive details; `card-details` / `card-details-text` / `card-meta-row` → disclosed price/site/address; `photo-credit` → credit; `carousel-chevron` / `carousel-next-chevron` → arrows; `footer`, `sp-pavement-backdrop`, `selector-language`, `selector-option-current`, `selector-option` → footer.
- `decor-*` layers and decorative layers (`background-video-drizzle-effect`, `gradient-mask`, `sp-pavement-backdrop`, `signature-highlight` band) become `aria-hidden` / decorative; the highlight text itself remains readable.
- `*-highlight` marks the single accent `#B02525`; `tier-nav-selected-indicator` is the 5px accent bar under the selected tab; `focus-ring` layers are focus states, not resting decoration.
- `states` is a reference sheet, not a page section: its `caption-*` and `note-*` text is documentation and must not ship in the page. It covers `state-tier-nav-item-*`, `state-tier-card-*`, `state-tier-card-link-focus-visible`, `state-carousel-chevron-*` (including `decor-hidden-placeholder` for hidden Next on the last card) and `state-selector-*`.
- State copy to implement: default tier nav (`number #EDEDED`, `label #A1A1A1`); hover (`label #EDEDED`, 150ms ease-out); selected (`both #EDEDED`, 1px `#EDEDED` bottom rule, 5px `#B02525` indicator vertically centred on that rule, width matching the label text); focus-visible (4px `#6677CC` outline + glow). Card default: 1px border at 7%, details/credit hidden. Card hover: border 25%, photo scale 1.03, details + credit fade in over 300ms ease-out. Card focus-visible: 4px `#6677CC` outline + glow, details shown. Site link focus: 2px `#6677CC` outline + glow, card keeps details via `:focus-within`. Chevron: scrim 25%→0%, 1.5px `#EDEDED` glyph, hover moves 4px right over 200ms ease-out; focus 4px outline + glow; Next hidden on last card, Previous mirrors left after first move. Footer selector: current bold underlined; inactive `#A1A1A1`/`#4D4D4D`; hover inactive becomes primary with no underline over 150ms; focus 2px outline + glow.
- State rules from the `states` header (`8816:5`): "Interaction states for page-desktop-dark. One example per interactive element, each caption names what changes and how fast. page-mobile-dark follows the same rules, except hover: touch has none, what hover reveals must also be reachable by tap or focus. Respect prefers-reduced-motion: drop the transitions, keep the changes."
- Other `states` notes: tier-nav-item `8816:8` "The current item follows the section in view (scroll-spy)."; tier-card `8816:34` "Price, site, address and photo credit are progressive disclosure: hidden by default, shown on hover, on keyboard focus (the card is the first Tab stop, its Site link the next) and on tap on touch screens. The credit and address shown are examples: use the real data per restaurant."; carousel-chevron `8816:65` "Shown only when there are more cards than fit. On touch, swipe works too."; footer selector `8816:85` "Language shown here; the theme selector (System · Dark · Light) has the same states. Each option is its own button."
- Dark/light note: the header media and all card photos keep dark overlays in both themes, so copy over them stays `#EDEDED` / `#A1A1A1`; only page UI outside media (footer, blank cards) switches to `#171717` / `#4D4D4D`.

## Could not read

- **Figma variables:** `get_variable_defs` returned "nothing selected" for page `8794:9`; token values above were read directly from frame layers, `design_context`, and the token note in `states` (`8825:3`), which matches the PRD RD-01 token table.
- **Pinned version:** the Figma MCP tools do not take a version-id parameter, so the read was of the current `run-c` page (`8794:9`), whose four frame node ids match the PRD's `run-c`/version-id reference. Whether the current page equals saved version `run-c` is an open question.
- **Header media:** `background-video-drizzle-effect` has no readable video/poster fill in `get_design_context`; the frames show its dark circular drizzle visual and bounds (2400×1800px centred/cropped in the 328px header), but the video file, poster image and pause/play icon assets are not in the snapshot.
- **Production assets:** restaurant photos, `brand-logomark`, dividers, chevron SVGs, `sp-pavement-backdrop`, and the Ubuntu/Figtree font files are visible in the frames/design context but are not archived as production assets in this snapshot; see Open questions in the checklist.
- **Per-restaurant photo crop:** each `tier-card` uses a different source photo at its own position/size (e.g. Evvai photo 1440×1080 offset in 1312×328 desktop; Tuju 1312×1312; D.O.M. 1312×1312; 1-star photos ~426px square; mobile crops differ). Source images and art-directed crops are needed for fidelity; the snapshot records the layout boxes, not the original image files.
