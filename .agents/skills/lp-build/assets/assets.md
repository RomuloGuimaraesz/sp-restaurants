# Assets

Production files the page needs (protocol section 3, "Production assets"). lp-build drafts this in Stage A; gate 1 confirms it with the human; the human commits the files before the implementation session. Check with `node .agents/skills/lp-build/scripts/lp-assets.mjs check`.

<!--
One row per file, including files that aren't on the canvas (Open Graph image, favicon).
- Kind: jpeg, png, webp, avif, gif, svg, mp4, webm, woff2, woff, text or any. The check reads the real type from the file.
- Min size: the largest box the file fills at any breakpoint, times 2 for high-density screens, in both axes:
  a square photo in a 1312×328 card needs 2624 wide; in a 310×328 mobile card it needs 656 tall. Write WxH, or Wx / xH for one axis.
- Max bytes: a number, or with k / m (1.5m). Empty for no limit.
- Notes: "no audio" makes the check fail on an audio track. A human acceptance below the limits goes here, with its memory entry.
-->

| Path | Kind | Supplied by | Min size (px) | Max bytes | Notes |
| --- | --- | --- | --- | --- | --- |
| site/assets/images/example.jpg | jpeg | human | 2624x656 | 5m | Hero card, desktop 1312×328 |
