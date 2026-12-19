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
- harness: sha256 <hash printed by lp-state>   (first checklist entry of a run only)
- result: <one-line summary>
- decisions:
  - <accept | adapt | reject>: <what> — <why>
- files: <paths>

No model, tokens or cost: they come from the session exports (protocol section 11).

Stop entry (a run that ends without a transition; protocol section 10):

### Stop · <ISO time> · <lp-build | lp-review>
- started: <the run's start time>
- kind: <BLOCKED | BUDGET_EXHAUSTED | UNSAFE | REVIEW_REQUIRED>
- reason: <one line>
- human: <what the user must do next>

Progress entry (lp-review, one per gate 3 batch except the last):

### Progress · <ISO time> · lp-review · gate3 · round <n>
- started: <the run's start time>
- batch: <id> (<n> of <total>)
- items: <C12 VERIFIED, C14 FAILED, …>
- review: .lp/reviews/gate3-round<n>.md · captures: .lp/screenshots/gate3-round<n>/

Outcome entry (lp-review, after its own entry, at DELIVERED or ESCALATED):

### Outcome · <ISO time>
- status: <final status line>
- rounds: gate 1 <n> · gate 2 <n> · gate 3 <n>
- false claims found: <n>
- questions answered by the human: <n>, in entries <#…>
- measured: run scripts/session-stats.mjs on the session exports; report in .lp/runs/
-->

## Log
