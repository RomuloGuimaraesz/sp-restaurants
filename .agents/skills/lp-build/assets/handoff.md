# Handoff

- built by: lp-build · round <n>
- checklist approved in: .lp/reviews/gate1-round<n>.md
- base commit: <output of `git rev-parse HEAD` before implementing>
- prd: <path> · sha256 <hash>
- design: .lp/figma/design.md · sha256 <hash>   (or: none)
- fixing: <.lp/reviews/… or "first implementation">

## Items

<!--
One row per checklist item, including the ones you did not finish.
An honest NOT_DONE costs one round. A false DONE costs trust in the whole process.
-->

| ID | Claim | Evidence (file:line) | How to verify | Notes |
| --- | --- | --- | --- | --- |
| C1 | DONE | src/components/Hero.tsx:12, src/styles/tokens.css:40 | `h1` font-size and letter-spacing in tokens.css | — |

## Fixes for the last review

<!-- Only in fix rounds. One line per issue in the review: what you changed, or why you didn't. -->

## Decisions to absorb in the next PRD version

<!-- Every human answer that changed or added to what the PRD says (copy, data, specs the design didn't draw, accepted limits), with its memory entry. The next PRD version starts from this list. "None" if there were none. -->

| Decision | Memory entry | PRD section it changes |
| --- | --- | --- |
| Portuguese tier labels in lowercase | #002 | Copy deck |

## Commands run

| Command | Result |
| --- | --- |
| `npm run build` | passed |

## Files changed

| File | Why | In checklist scope? |
| --- | --- | --- |
| src/components/Hero.tsx | C1, C2 | yes |
