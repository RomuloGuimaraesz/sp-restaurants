# Checklist

- prd: <path> · sha256 <hash>
- design: .lp/figma/design.md · sha256 <hash> · Figma <url>, version <name or id>   (or: none)
- drafted by: lp-build · round <n>

## Requirements (from the PRD)

| ID | Requirement (verbatim) | PRD location |
| --- | --- | --- |
| R1 | "…" | §2, line 14 |

## Design (from the Figma snapshot)

<!-- Only with a design snapshot. One checkable fact per row. -->

| ID | Fact | Frame · node | design.md line |
| --- | --- | --- | --- |
| F1 | Hero H1 is 64px, weight 600, tracking −0.01em, color `text-primary` | page-desktop-dark · 12:34 `hero-title` | 41 |

## Defaults (from the design reference)

| ID | Default | Reference section | Why it applies |
| --- | --- | --- | --- |
| D1 | Light and dark themes with role-named tokens | design-reference §4 | PRD is silent on themes |

## Checklist items

| ID | Item | Origin | Acceptance criterion | Verify | Capture matrix |
| --- | --- | --- | --- | --- | --- |
| C1 | Hero headline | R1, F1 | One `h1` with the copy-deck text; 64px desktop / 40px mobile, weight 600, tracking −0.01em | both | 1440x900 (frame), 390x844 (frame) · dark · en, pt-BR |

## Conflicts

<!-- PRD vs design snapshot, PRD vs reference, design vs reference. Protocol section 3 says who wins; list each one anyway so the reviewer and the user can see it. -->

- none

## Open questions

<!-- Anything you would otherwise have to guess. The reviewer asks the user before approving. With a design snapshot, always include: "Do .lp/figma/design.md and the frames match the Figma version you approved?" -->

- none
