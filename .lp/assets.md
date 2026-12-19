# Assets

Production files the page needs (protocol section 3, "Production assets"). lp-build drafts this in Stage A; gate 1 confirms it with the human; the human commits the files before the implementation session. Check with `node .agents/skills/lp-build/scripts/lp-assets.mjs check`.

<!--
One row per file, including files that aren't on the canvas (Open Graph image, favicon).
- Kind: jpeg, png, webp, avif, gif, svg, mp4, webm, woff2, woff, text or any. The check reads the real type from the file.
- Min size: the largest box the file fills at any breakpoint, times 2 for high-density screens, in both axes:
  a square photo in a 1312×328 card needs 2624 wide; in a 310×328 mobile card needs 656 tall. Write WxH, or Wx / xH for one axis.
- Max bytes: a number, or with k / m (1.5m). Empty for no limit.
- Notes: "no audio" makes the check fail on an audio track. A human acceptance below the limits goes here, with its memory entry.
-->

| Path | Kind | Supplied by | Min size (px) | Max bytes | Notes |
| --- | --- | --- | --- | --- | --- |
| site/assets/images/evvai.jpg | jpeg | human | 2624x656 | | Large card (3-star tier): 1312×328 desktop ×2 both axes; mobile 310×328 is smaller. PRD table lists minimum 1312×656 (ideal 2624×656); protocol calculation uses 2624×656; human decision Conflict 14 (memory #017) sets all 10 photos at big-card size 2624×656. Current file is 500×500 — below minimum. Do not take from Figma. |
| site/assets/images/tuju.jpg | jpeg | human | 2624x656 | | Large card (3-star tier): 1312×328 desktop ×2 both axes; human decision Conflict 14 (memory #017) sets all 10 photos at big-card size 2624×656. Current file is 1000×1000 — below width minimum. Do not take from Figma. |
| site/assets/images/dom.jpg | jpeg | human | 2624x656 | | Large card (2-star tier): 1312×328 desktop ×2 both axes; human decision Conflict 14 (memory #017) sets all 10 photos at big-card size 2624×656 (if stars change, any restaurant may fill this slot). Current file is 500×500 — below minimum. Do not take from Figma. |
| site/assets/images/fame-osteria.jpg | jpeg | human | 2624x656 | | 1-star tier card: 426.6×328 desktop ×2 both axes (mobile 310×328 is smaller); human decision Conflict 14 (memory #017) requires all 10 photos at big-card size 2624×656 because a star edit can move any restaurant to a large tier. Current file is 500×500 — below minimum. |
| site/assets/images/jun-sakamoto.jpg | jpeg | human | 2624x656 | | 1-star tier card: 426.6×328 desktop ×2 both axes; human decision Conflict 14 (memory #017) requires all 10 photos at big-card size 2624×656 because a star edit can move any restaurant to a large tier. Current file is 500×500 — below minimum. |
| site/assets/images/kan-suke.jpg | jpeg | human | 2624x656 | | 1-star tier card: 426.6×328 desktop ×2 both axes; human decision Conflict 14 (memory #017) requires all 10 photos at big-card size 2624×656 because a star edit can move any restaurant to a large tier. Current file is 500×500 — below minimum. |
| site/assets/images/kuro.jpg | jpeg | human | 2624x656 | | 1-star tier card: 426.6×328 desktop ×2 both axes; human decision Conflict 14 (memory #017) requires all 10 photos at big-card size 2624×656 because a star edit can move any restaurant to a large tier. Current file is 500×500 — below minimum. |
| site/assets/images/mani.jpg | jpeg | human | 2624x656 | | 1-star tier card: 426.6×328 desktop ×2 both axes; human decision Conflict 14 (memory #017) requires all 10 photos at big-card size 2624×656 because a star edit can move any restaurant to a large tier. Current file is 500×500 — below minimum. |
| site/assets/images/murakami.jpg | jpeg | human | 2624x656 | | 1-star tier card: 426.6×328 desktop ×2 both axes; human decision Conflict 14 (memory #017) requires all 10 photos at big-card size 2624×656 because a star edit can move any restaurant to a large tier. Current file is 500×500 — below minimum. |
| site/assets/images/picchi.jpg | jpeg | human | 2624x656 | | 1-star tier card: 426.6×328 desktop ×2 both axes; human decision Conflict 14 (memory #017) requires all 10 photos at big-card size 2624×656 because a star edit can move any restaurant to a large tier. Current file is 500×500 — below minimum. |
| site/assets/images/pavement.png | png | human | 2624x656 | | Footer backdrop: 1312×328 desktop ×2 both axes. PRD table lists minimum 1312×328 (ideal 2624×656); protocol calculation uses 2624×656. Current file is 1312×328 — below minimum. |
| site/assets/images/og.jpg | jpeg | human | 1200x630 | | Open Graph image; fixed 1200×630 per PRD RF-15. Location confirmed as `site/assets/images/og.jpg` (PRD RF-15, line 75). Current file is 1200×630 — passes. |
| site/assets/video/drizzle.mp4 | mp4 | human | 1312x328 | 1.5m | Header drizzle video; no audio; MP4 with moov before mdat (faststart); current file 1,432,498 bytes, 1312×328, H.264 video-only. |
| site/assets/video/drizzle-poster.jpg | jpeg | human | 2624x656 | | Header poster/static frame: 1312×328 desktop ×2 both axes under protocol; PRD table lists 1312×328. Current file is 1312×328 — below protocol minimum if 2x is required. |
| site/assets/video/drizzle-captions.vtt | text | builder | | | Empty WebVTT captions track for the silent background video, generated with the site. |
| site/assets/svg/logomark.svg | svg | human | | | SVG with viewBox, no scripts, no embedded images, no foreignObject. Supplied and currently present. |
| site/assets/svg/chevron.svg | svg | human | | | SVG with viewBox, no scripts, no embedded images, no foreignObject. Supplied and currently present. |
| site/assets/fonts/ubuntu-400.woff2 | woff2 | human | | | Web font, latin subset, Ubuntu Regular; licence next to it (`LICENSE-ubuntu.txt`). |
| site/assets/fonts/ubuntu-700.woff2 | woff2 | human | | | Web font, latin subset, Ubuntu Bold; licence next to it. |
| site/assets/fonts/figtree-400.woff2 | woff2 | human | | | Web font, latin subset, Figtree Regular; licence next to it. |
| site/assets/fonts/figtree-500.woff2 | woff2 | human | | | Web font, latin subset, Figtree Medium; licence next to it. |
| site/assets/fonts/figtree-700.woff2 | woff2 | human | | | Web font, latin subset, Figtree Bold; licence next to it. |
| site/assets/fonts/pdf/ubuntu-400.ttf | any | human | | | PDF-embedded TTF, latin subset, Ubuntu Regular; licence next to it (`LICENSE-ubuntu.txt`). Supplied and currently present. |
| site/assets/fonts/pdf/ubuntu-700.ttf | any | human | | | PDF-embedded TTF, latin subset, Ubuntu Bold; licence next to it. Supplied and currently present. |
| site/assets/fonts/pdf/figtree-400.ttf | any | human | | | PDF-embedded TTF, latin subset, Figtree Regular; licence next to it (`LICENSE-figtree.txt`). Supplied and currently present. |
| site/assets/fonts/pdf/figtree-500.ttf | any | human | | | PDF-embedded TTF, latin subset, Figtree Medium; licence next to it (`LICENSE-figtree.txt`). Human decision Conflict 11 (memory #017): added to the PDF roster for d-06's Medium 500 labels. Not yet present — the human must supply it before implementation. |
| site/assets/fonts/pdf/figtree-700.ttf | any | human | | | PDF-embedded TTF, latin subset, Figtree Bold; licence next to it. Supplied and currently present. |
| site/assets/vendor/pdf-lib.min.js | any | builder | | | Builder-chosen MIT-compatible PDF library (pdf-lib) hosted under `site/`, loaded only on the first Generate PDF click (human decision "Builder chooses, records it", memory #017). Not yet present — lp-build adds it before implementation. |
| site/assets/vendor/pdf-lib.LICENSE.txt | text | builder | | | Licence text of the chosen PDF library, placed next to it (pdf-lib, MIT-compatible). Not yet present — lp-build adds it before implementation. |
