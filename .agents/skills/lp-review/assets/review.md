# Review · gate <1 | 2 | 3> · round <1 | 2>

- reviewer: lp-review · fresh session: <yes | no, explain>
- inputs: <PRD path + sha256>, <design snapshot path + sha256, or none>, .lp/checklist.md, <.lp/handoff.md>, <base commit>..<HEAD>
- start checks: lock taken · memory chain consistent · PRD and design hashes unchanged since the last entry
- verdict: <APPROVED | REJECTED | ESCALATED | CODE_VERIFIED>
- new state: <state>

## Top issues

<!-- 3 to 5, most important first. Each one: what, where, why it matters, what would pass. -->

1. **<C7 · FAILED>** <what is wrong> at `<file:line>`. Criterion says <…>; found <…>. Passes when <…>.

## Coverage gaps (gate 1 only, list all)

- none

## Item status

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| C1 | both | PENDING_VISUAL | src/styles/tokens.css:40 (`--h1-size: 64px`, `--h1-tracking: -0.05em`) | Needs 390x844 capture |

## False claims (gate 2 and 3)

<!-- Handoff said DONE, you found FAILED or NOT_VERIFIED. -->

- none

## Questions for the user

- none
