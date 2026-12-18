# LP protocol

Shared contract between `lp-build` and `lp-review`. Both skills follow it exactly. If anything in a SKILL.md seems to contradict this file, this file wins.

Protocol version: 0.2.2

## 0. Requirements

- **The project is a git repository.** Gate 2 compares the implementation against a base commit. If `git rev-parse --is-inside-work-tree` fails, stop and ask the user to run `git init` and commit the current state.
- **The PRD is a file inside the repository** (for example `docs/prd.md`), so its hash can be checked.
- **One skill runs at a time** on a project. Sessions take turns; they never overlap (see section 10).
- **A Figma design is optional.** If there is one, lp-build reads it once and saves a snapshot in `.lp/figma/` (section 3). From then on the snapshot is the design; nobody reads the live file again during the run.

## 1. Roles

| Skill | Does | Never does |
| --- | --- | --- |
| `lp-build` | Saves the Figma snapshot, if there is a design. Turns the PRD and the snapshot into requirements, Gherkin scenarios and a checklist. After approval, implements and writes a handoff. | Approves anything. Writes in `.lp/reviews/`. Claims visual results. |
| `lp-review` | Checks the checklist against the PRD and the snapshot, the handoff against the source code and, if the user agrees, the rendered page against the PRD and the snapshot. | Edits source code. Fixes what it finds. Accepts a claim without evidence. Reads the live Figma file. |
| Human | Answers open questions, confirms the design snapshot, decides on visual review, resolves escalations, exports the sessions for measurement. | — |

The point of the split: an agent that judges its own work tends to approve it. `lp-review` must run in a **fresh session or subagent**, ideally on a different model, and must not read the conversation in which the work was built.

## 2. The `.lp/` folder

Created in the project root on first run.

```
.lp/
├── LOCK                   exists only while a skill is running (section 10)
├── memory.md              append-only log; the last entry holds the current state
├── acceptance.feature     Gherkin scenarios, one or more per requirement
├── checklist.md           requirements (R), design facts (F), defaults (D) and checklist items (C)
├── handoff.md             what lp-build claims it did, with evidence pointers
├── figma/                 only with a Figma design (section 3)
│   ├── design.md          the snapshot: version, frames, tokens per theme
│   └── frames/            one PNG per frame
├── reviews/
│   ├── gate1-round1.md
│   ├── gate2-round1.md
│   └── gate3-round1.md
├── screenshots/
│   └── gate3-round1/
└── runs/                  measured reports, written by the script in section 11
```

Commit `.lp/` with the project, except `LOCK`: add `.lp/LOCK` to `.gitignore`. Commit at the end of every step, so each step is one commit and the history matches the memory log.

## 3. Sources of truth

### Precedence

| Source | Decides | Wins over |
| --- | --- | --- |
| PRD | Content and copy, behavior, data, accessibility, performance, scope | Everything |
| Figma snapshot (`.lp/figma/`) | Layout, sizes, spacing, colors, type, the look of each state it draws | The design reference |
| Design reference | Anything neither of the above decides | — |

A disagreement between the PRD and the snapshot is never resolved silently. lp-build lists it under Conflicts, and gate 1 takes it to the human.

### The Figma snapshot

lp-build writes it at the start of Stage A, when a Figma file is named and a Figma tool (for example the Figma MCP server) is available:

1. Read each top-level frame once: its structure, its values and a screenshot.
2. Save the screenshots as `.lp/figma/frames/<frame-name>.png`.
3. Write `.lp/figma/design.md` from the template: the file URL, the version the human saved (or "unversioned" and the read date), one row per frame (node id, viewport, theme, language, screenshot), the tokens by role for every theme, and which themes or viewports have **no frame** and where their values come from.
4. Record `sha256sum .lp/figma/design.md` in the checklist header and in the memory entry.

If a Figma file is named but no Figma tool is available, lp-build says so and lists it as an open question. The human can export the frames into `.lp/figma/frames/` and the tokens into `design.md` by hand.

The design hash is checked at every gate, like the PRD hash. A changed snapshot sends the work back to `INTAKE`. To change the design, the human updates Figma, saves a new version and asks lp-build to redo the snapshot.

## 4. IDs

| Prefix | Meaning | Rule |
| --- | --- | --- |
| `R1`, `R2`… | Requirement from the PRD | Quote the PRD verbatim and say where it is (section or line). If the PRD has its own IDs (for example `RF-04`), cite them. |
| `F1`, `F2`… | Design fact from the Figma snapshot | State one checkable fact with its value, and cite the frame, the node id and the `design.md` line. |
| `D1`, `D2`… | Default from the design reference, not asked for by the PRD or the design | Cite the reference section. The PRD and the snapshot always win over a default. |
| `C1`, `C2`… | Checklist item | Cites at least one `R`, `F` or `D`. An item with no origin is scope creep. |

Gherkin scenarios are tagged with the IDs they cover: `@R3 @C7`.

## 5. Verification method

Every checklist item declares how it will be verified:

| Method | Use for | Examples |
| --- | --- | --- |
| `code` | Facts readable in the source | Token values in CSS, `h1` count, `lang` attribute, alt text, link targets |
| `visual` | Facts that only exist once rendered | Text contrast over a photo, overflow at 390px, Portuguese copy breaking a button, glow in dark mode |
| `both` | Set in code, must be confirmed on screen | Theme switching, sticky nav behavior, active states |

Visual and `both` items also declare their **capture matrix**: which viewports (`1440x900`, `390x844`), themes (`light`, `dark`) and languages (`en`, `pt-BR`) matter. Do not default to all 8 combinations; pick what the item needs.

With a design snapshot, a combination that has a frame is compared against that frame. A combination with no frame (for example a light theme defined only by tokens) is compared against the tokens in `design.md`, and the review says so: "verified against tokens, no frame".

## 6. States and allowed transitions

There is no stored "current state" to overwrite. **The current state is the `to` state of the last entry in `memory.md`.**

| From | To | Set by |
| --- | --- | --- |
| — (no entries yet), `INTAKE`, `CHECKLIST_REJECTED` | `CHECKLIST_DRAFTED` | lp-build |
| `CHECKLIST_DRAFTED` | `CHECKLIST_APPROVED`, `CHECKLIST_REJECTED`, `ESCALATED` | lp-review |
| `CHECKLIST_APPROVED`, `CODE_REJECTED`, `VISUAL_REJECTED` | `IMPLEMENTED` | lp-build |
| `IMPLEMENTED` | `CODE_VERIFIED`, `CODE_REJECTED`, `VISUAL_REQUESTED`, `ESCALATED` | lp-review |
| `CODE_VERIFIED` | `VISUAL_REQUESTED`, `DELIVERED` | lp-review, after asking the human |
| `VISUAL_REQUESTED` | `VISUAL_REJECTED`, `DELIVERED`, `ESCALATED` | lp-review |
| any state | `INTAKE` | either skill, only when the PRD hash or the design hash changed |
| any state | `ESCALATED` | either skill, only when the chain check fails (section 7) |
| `ESCALATED` | any state the human names | either skill, quoting the human's decision |

`IMPLEMENTED → VISUAL_REQUESTED` is only allowed when re-checking a `VISUAL_REJECTED` fix: the human already agreed to the visual review.

## 7. Every run starts the same way

Both skills do these steps, in this order, before any other work:

1. **Record the start time:** `date -u +%Y-%m-%dT%H:%M:%SZ`.
2. **Check requirements** (section 0). If git is missing, stop.
3. **Take the lock** (section 10). If another run holds it, stop.
4. **Run the state check** from the project root: `node <skill folder>/scripts/lp-state.mjs check` (on the first run, add `--prd <path>`). It reads the memory and checks, without changing anything: the numbering, the chain of states, that every transition is allowed by section 6 and set by the right skill, the round limit, one gate per run, the PRD and design hashes against the last entry, and that committed entries are unchanged. Don't repeat these checks yourself; act on its exit code:
   - `0`: continue from the state it prints. It also lists the transitions allowed next.
   - `1`: the memory breaks the protocol. Append an entry to `ESCALATED` with the reasons it printed, release the lock and stop.
   - `2`: the PRD or the design snapshot changed since the last entry. Append an entry to `INTAKE` with the old and new hashes, release the lock and stop: gate 1 must run again. This happens at every gate, not only gate 1.
   - `4`: stop and show the human what it printed (for example, uncommitted memory left by a run that didn't finish). Append nothing.
   - `3`, or the script can't run: say so to the human and stop.

## 8. Gates, rounds and sessions

| Gate | Checks | Owner |
| --- | --- | --- |
| 1 · Coherence | Checklist and Gherkin against the PRD and the design snapshot | lp-review |
| 2 · Code | Handoff claims against the source, from the base commit | lp-review |
| 3 · Visual (optional) | Rendered page against the PRD and the design snapshot | lp-review, only if the human agrees |

**At most 2 rounds per gate.** If a gate rejects in round 2, the state becomes `ESCALATED` and both skills stop until the human decides.

**One gate per run.** A run of lp-review handles one gate and ends. When gate 2 passes and the human agrees to the visual review, lp-review records `VISUAL_REQUESTED` and stops; gate 3 runs in a fresh session. A run of lp-build handles one stage (plan or implement) and ends. Long sessions run out of context or quota halfway through, and a session that ends at a gate boundary leaves nothing half done.

A `VISUAL_REJECTED` fix goes back through gate 2 before gate 3. That gate 2 check only uses up a gate 2 round if it rejects. The gate 3 counter keeps counting, and the human is not asked about the visual review again: they already said yes.

## 9. Item status in reviews

| Status | Meaning | Counts as pass? |
| --- | --- | --- |
| `VERIFIED` | Evidence found and it matches the criterion | Yes |
| `FAILED` | Evidence found and it contradicts the criterion | No |
| `NOT_VERIFIED` | No evidence found | No |
| `PENDING_VISUAL` | Code part is fine; the rest can only be seen rendered | Not until gate 3 |

Every `VERIFIED` cites its evidence: `file:line`, a measured value, or a screenshot path. No evidence, no pass.

The final report always uses one of these status lines, never a bare "approved":

- `DELIVERED · verified in code and visually`
- `DELIVERED · verified in code · N visual items not verified (visual review declined)`
- `ESCALATED · gate X round 2 · see .lp/reviews/…`

## 10. Lock and memory

### Lock

- At the start of a run, if `.lp/LOCK` does not exist, create it with one line: `<skill> · <start ISO time>`.
- If it exists, **stop** and show its content to the user. Do not delete it yourself: the user decides whether the other run is dead.
- At the end of a run, after appending your memory entry, delete `.lp/LOCK`.
- The lock is advisory. It prevents accidents between well-behaved sessions; it does not stop a session that ignores it.

### Memory

- **Strictly append-only.** Never edit, reorder or delete an entry, yours or the other skill's. There is no block that gets overwritten. A correction is a new entry that names the one it corrects.
- **One entry per state transition**, numbered in sequence (`#001`, `#002`…). A run appends one transition entry, or two only at the end of gate 2 when the human agrees to the visual review (`… → CODE_VERIFIED`, then `CODE_VERIFIED → VISUAL_REQUESTED`). The Outcome entry is not a transition and doesn't count.
- **Every entry of a run uses the run's start time** (the time in the LOCK) as `started`, so the entries of one run can be told apart.
- **Check before you commit.** After appending, run `lp-state.mjs check --before-commit`. If it fails, you may correct the entry you appended in this run, once, and check again; never touch an earlier entry. If it fails again, don't commit: release the lock and show the human what it printed.
- **`from` and `to` states in every entry**, so the chain can be checked (section 7). An `INTAKE` entry records the old and the new hash; an entry that leaves `ESCALATED` quotes the human's decision.
- **Times from the system clock.** Never guess them, and never explain a gap between two times: you can't see what happened outside your own steps.
- **No model, tokens or cost.** An agent can't see which model is running it, and a session can switch models halfway through. These numbers come from the session exports (section 11), never from the agent.
- **Decisions with reasons.** Every accept, adapt or reject gets one line of why.
- **Memory is history, not evidence.** lp-review never passes an item because memory says it was done.

Entry format:

```markdown
### #004 · 2026-12-13T14:02:11Z · lp-build · checklist · round 1
- state: INTAKE → CHECKLIST_DRAFTED
- task: Draft requirements, scenarios and checklist from docs/prd.md
- started: 2026-12-13T14:02:11Z · finished: 2026-12-13T14:09:40Z
- prd: docs/prd.md · sha256 3f9a…c21
- design: .lp/figma/design.md · sha256 8b1e…07d   (or: none)
- base commit: n/a   (lp-build implement: the commit before implementing)
- result: 9 requirements, 6 design facts, 14 scenarios, 22 items
- decisions:
  - Added D3 (light theme) because neither the PRD nor the design covers it.
  - Open question Q1: PRD says "hero video" but gives no asset.
- files: .lp/checklist.md, .lp/acceptance.feature
```

At `DELIVERED` or `ESCALATED`, lp-review appends an **Outcome** entry after its own: the final status line, rounds per gate, false claims found, and the questions the human answered. Time, tokens, cost and models are not in it: they are measured from the exports.

## 11. Measuring a run

Agents record what they did and why. How long it took, what it cost and which model did it come from the agent platform's own session records.

1. After every session, the human exports it. In OpenCode: `opencode session list`, then `opencode session export <id> > exports/<n>.json`. Exports hold the whole conversation: keep them out of the repository (add `exports/` to `.gitignore`).
2. At the end of the run, the human runs `node .agents/skills/lp-review/scripts/session-stats.mjs --memory .lp/memory.md exports/*.json > .lp/runs/<run-name>.md` and commits the report.
3. The report matches each session to its memory entries by time, and flags model switches, context compactions, provider errors and memory entries whose times fall outside any session. With `--prices <file.json>` it also estimates cost at list prices.

## 12. When to ask the human

- Gate 1 finds open questions or conflicts (PRD vs design snapshot, PRD vs reference).
- Gate 1, with a design snapshot: confirm that `.lp/figma/design.md` and the frames match the Figma version the human approved.
- Gate 2 passes: ask whether to run the visual review, listing the pending items and the number of captures.
- Any `ESCALATED`.
- The lock is held by another run.
- lp-build wants to change structure outside the approved checklist.

When you offer options, present them neutrally. Mark one as recommended only when the PRD, the design snapshot or the reference already proposes it, and name that source.
