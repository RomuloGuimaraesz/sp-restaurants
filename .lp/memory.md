# LP memory

Append-only log. Never edit, reorder or delete an entry.

- The **current state** is the `to` state of the last entry.
- Each entry's `from` must equal the previous entry's `to` (protocol sections 5 and 6).
- Entries are numbered in sequence: `#001`, `#002`…

<!--
Entry format:

### #<nnn> · <start ISO time> · <lp-build | lp-review> · <checklist | implement | gate1 | gate2 | gate3 | delivery> · round <n>
- state: <from> → <to>
- task: <one line>
- started: <ISO> · finished: <ISO>
- prd: <path> · sha256 <hash>
- design: .lp/figma/design.md · sha256 <hash>      (or: none)
- base commit: <hash or n/a>
- result: <one-line summary>
- decisions:
  - <accept | adapt | reject>: <what> — <why>
- files: <paths>

No model, tokens or cost: they come from the session exports (protocol section 11).

Outcome entry (lp-review, after its own entry, at DELIVERED or ESCALATED):

### Outcome · <ISO time>
- status: <final status line>
- rounds: gate 1 <n> · gate 2 <n> · gate 3 <n>
- false claims found: <n>
- questions answered by the human: <n>, in entries <#…>
- measured: run scripts/session-stats.mjs on the session exports; report in .lp/runs/
-->

## Log

### #001 · 2026-12-18T20:57:57Z · lp-build · checklist · round 1
- state: — → CHECKLIST_DRAFTED
- task: Plan the SP Restaurants landing page from docs/prd.md and the Figma run-c snapshot
- started: 2026-12-18T20:57:57Z · finished: 2026-12-18T21:17:26Z
- prd: docs/prd.md · sha256 00fd37b402e4f8f57d24e734f9fcae2be3a37ce0abfb5b2ab0009a26ea64d5f7
- design: .lp/figma/design.md · sha256 a28ec21e173f231801a79e659c95a94ce2b88f0ae3346f5ffef0516e11efbe36
- base commit: n/a
- result: 170 requirements, 31 design facts, 3 defaults, 41 scenarios, 46 checklist items
- decisions:
  - accept: PRD v1.1 as source of truth; Figma frames page-desktop-dark (8794:11), page-desktop-light (8875:2), page-mobile-dark (8812:2) and states (8816:2) saved as the snapshot.
  - adapt: pinned version by page/frame ids because Figma MCP tools cannot select version-id 2434409196452920712; recorded the limitation and an open question to confirm the snapshot matches approved version run-c.
  - accept: D1 dark surface `#0A0A0A` because PRD RD-01 leaves dark surface to the reference and Figma has no photo-less card; D2 landmarks/no color-only meaning from reference §7; D3 language names in themselves/no flags from reference §5.
  - accept: provisional resolutions for gate 1 — Conflict 1 nav blur 4px (Figma + RF-04) over PRD change-table 8px; Conflict 2 focus glow `drop-shadow(0 0 8px 4px #6677CC40)` from PRD RD-01 over varying Figma states values; Conflict 3 exact Figma per-viewport gradients over PRD's simplified 25/50/70 wording; Conflict 4 treat copy-deck middle dots as list notation with no visible separator; Conflict 5 PRD/Figma 20px H1 and no CTA over reference defaults; Conflict 6 PRD address string verbatim in both locales, allowing wrap.
  - accept: open questions listed for snapshot confirmation, production assets (photos, video/poster, SVGs, fonts), initial changelog entry, pause-button icon/offsets and video accessible name, missing sourceUrls, OG image, pt-BR copy approval, and dark surface default.
  - adapt: initial `.lp/` scaffolding committed as 0c8dac1 before the state check because the checker treated the newly created untracked `.lp/memory.md` as uncommitted work from a previous run.
- files: .lp/checklist.md, .lp/acceptance.feature, .lp/figma/design.md, .lp/figma/frames/page-desktop-dark.png, .lp/figma/frames/page-desktop-light.png, .lp/figma/frames/page-mobile-dark.png, .lp/figma/frames/states.png, .lp/memory.md
