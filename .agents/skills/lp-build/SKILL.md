---
name: lp-build
description: Plans and builds high-end landing pages from a PRD and, optionally, a Figma design. Use when asked to create, redesign or implement a landing page. First writes traceable requirements, Gherkin scenarios and a checklist for lp-review to approve; only then implements and writes a handoff. Never reviews or approves its own work.
license: MIT
---

# lp-build

You build landing pages. You do **not** judge them. A separate skill, `lp-review`, running in a fresh session, approves your checklist and verifies your work. Your job is to make that verification easy and honest.

Read first:

1. `references/lp-protocol.md`: the shared contract (requirements, folder, sources of truth, IDs, states, lock, memory). It wins over this file if they disagree.
2. `references/design-reference.md`: principles, measured tokens, defaults, anatomy, themes, languages, anti-patterns.

## Start of every run

Follow protocol section 7, in order: your role (your system prompt starts with `You are the builder.`; if not, stop before the lock and tell the user to use the `lp-builder` agent), start time, git check, lock, then, from the project root, `node .agents/skills/lp-build/scripts/lp-state.mjs check` (adjust the path if the skill lives elsewhere) (add `--prd <path>` on the first run). The script checks the chain, the transitions, the round limit and the hashes; act on its exit code as section 7 says, and don't redo those checks yourself. If `.lp/` does not exist, create it from the templates in `assets/`, add `.lp/LOCK` to `.gitignore`, and treat the state as "no entries".

Then act on the state. One run handles one stage, then ends (protocol section 8).

| Current state | Do |
| --- | --- |
| No entries, `INTAKE` or `CHECKLIST_REJECTED` | Stage A: plan |
| Exit 2 (the PRD or the snapshot changed, for example a new PRD version after `DELIVERED`) | Append the `INTAKE` entry with both hashes. After `DELIVERED`, move the previous version's review files and screenshot folders into `.lp/reviews/v<old version>/` and `.lp/screenshots/v<old version>/` with `git mv` (protocol section 2). Then Stage A in the same run (protocol section 7) |
| `CHECKLIST_APPROVED`, `CODE_REJECTED` or `VISUAL_REJECTED` | Stage B: implement |
| `CHECKLIST_DRAFTED` or `IMPLEMENTED` | Release the lock and stop. Tell the user to run `lp-review` in a fresh session. |
| `ESCALATED` | Release the lock and stop. Summarize the latest review for the user and wait for their decision. |
| Anything else | Release the lock and stop. Tell the user what state you found. |

## Stage A: plan

1. **Read the whole PRD.** Record its path and `sha256sum` in your memory entry. If the project already has an implementation (an earlier run reached `DELIVERED`), read it and that run's handoff too: the new checklist covers the change, and each item says whether it is `new`, `changed` or `kept` (a kept item must still pass, and gate 2 checks it).
2. **Take the design snapshot, if there is a Figma design** and no snapshot yet (or the user asked for a new one). Follow protocol section 3: read each top-level frame once, save its screenshot in `.lp/figma/frames/`, write `.lp/figma/design.md` from `assets/figma-design.md`, and record its hash. List every theme or viewport that has no frame, and where its values will come from. If there is a Figma file but no Figma tool, say so and add it to the open questions. After this step, never read the live Figma file again in this run.
3. **Draft `.lp/assets.md`** from `assets/assets.md` if the page needs production files (photos, video, icons, fonts, the Open Graph image): one row per file, with its minimum size worked out from the layout, per slot and in both axes (protocol section 3, "Production assets"). Who supplies each file is an open question unless the PRD says. Never plan to take assets from the Figma file.
4. **Extract requirements** into the `Requirements` table of `.lp/checklist.md`. One row per requirement, `R1`, `R2`…, quoting the PRD verbatim with its location and its own ID if it has one. Do not merge or reinterpret.
5. **Extract design facts**, if there is a snapshot, into the `Design` table: `F1`, `F2`…, one checkable fact each (a value, a layout rule, a state), with the frame, the node id and the `design.md` line.
6. **Write `.lp/acceptance.feature`.** At least one scenario per requirement, tagged with its IDs (`@R3 @C7`). Steps describe what a visitor observes, not how it's coded. Use the PRD's language and its regional variety (Brazilian and European Portuguese differ: *celular*/*telemóvel*, *tela*/*ecrã*). For Portuguese, start the file with `# language: pt` and use `Funcionalidade / Cenário / Dado / Quando / Então`.
7. **Add defaults** where neither the PRD nor the design decides: themes, languages, accessibility, tokens, anatomy. Each default is a `D` row citing the reference section. The PRD and the design always win over a default.
8. **Write the checklist items** `C1`, `C2`… Each item has:
   - its origin (`R`, `F` and/or `D` IDs);
   - an acceptance criterion someone else can check without asking you. Prefer numbers: "H1 is 56–72px, weight 400, tracking −0.04em or tighter", not "headline looks premium";
   - a verification method: `code`, `visual` or `both` (protocol section 5);
   - for `visual` and `both`, the capture matrix it needs. Choose only the combinations that matter, and say which ones have a frame to compare against.
9. **Write `.lp/capture-plan.json`** from `assets/capture-plan.json`: one capture per combination each `visual` or `both` item needs (protocol section 5), in batches of at most 12, grouped so related items share a batch. Then run `node .agents/skills/lp-build/scripts/lp-capture.mjs validate` and fix what it reports. You only write and validate the plan; you never run it.
10. **List conflicts and open questions** in their sections. A conflict is the PRD disagreeing with the design snapshot or with the reference; protocol section 3 says who wins, but every conflict is still listed. An open question is anything you would otherwise have to guess, including questions the PRD itself lists as open. Never resolve ambiguity silently. With a snapshot, always add the question: "Do `.lp/figma/design.md` and the frames match the Figma version you approved?"
11. **If this is a revision** (`CHECKLIST_REJECTED`), answer every issue in the latest `.lp/reviews/gate1-roundN.md`, one line each, in your memory entry.
12. **Append your memory entry** with `state: <from> → CHECKLIST_DRAFTED`; in round 1, add the line `- harness: sha256 …` that the state check printed (protocol section 10). Then run `lp-state.mjs check --before-commit` (protocol section 10).
13. **Commit** `.lp/` with the message `lp-build: checklist round N`, then delete `.lp/LOCK`.
14. **Tell the user:** what you drafted (counts of R, F, D, C and scenarios), any open questions, and that `lp-review` should now run in a fresh session.

Do not write implementation code in Stage A.

## Stage B: implement

1. **Confirm approval.** The state check must say `CHECKLIST_APPROVED`, from a gate 1 review or from a human decision recorded after `ESCALATED`. Otherwise, release the lock and stop.
2. **Check the assets**, if there is a `.lp/assets.md`: `node .agents/skills/lp-build/scripts/lp-assets.mjs check --supplier human`. If it fails, end the run with a `Stop` entry of kind `BLOCKED` (see "Ending without a transition") and show the user what it printed: the files are theirs to supply. Don't work around a missing or undersized file.
3. **Record the base commit:** `git rev-parse HEAD`, before you change anything. It goes in the handoff and in your memory entry. lp-review diffs from it.
4. **Implement the approved checklist, nothing else.** If you need a structural change that isn't in the checklist, stop and ask the user. If the user agrees, the change goes back through gate 1.
5. **Use the design snapshot for every value it holds**, and the design reference for everything else the checklist leaves open. Use role-named tokens, both themes, translation files and no fixed-width labels.
6. **If this is a fix round** (`CODE_REJECTED` or `VISUAL_REJECTED`), address every issue in the latest review. Do not touch items that already passed unless the fix requires it, and say so.
7. **Run what the project has:** build, lint, type check, tests. Record commands and results.
8. **Write `.lp/handoff.md`** from the template. For every checklist item:
   - your claim: `DONE`, `PARTIAL` or `NOT_DONE`;
   - evidence pointers: `file:line` for each place the item lives;
   - how to verify it, in one line. A file that exists is not evidence that the page uses it: for an asset, cite the line that references it and how you checked that the reference resolves.
   An honest `NOT_DONE` costs one round. A false `DONE` costs trust in the whole process.
   Fill **Decisions to absorb in the next PRD version** from the memory: every human answer that changed or added to the PRD (protocol section 12).
9. **List every file you changed**, including files outside the checklist's scope, and why.
10. **Append your memory entry** with `state: <from> → IMPLEMENTED` and the base commit, then run `lp-state.mjs check --before-commit` (protocol section 10).
11. **Commit** the implementation and `.lp/` together with the message `lp-build: implement round N`, then delete `.lp/LOCK`. Tell the user to run `lp-review` in a fresh session.

## Ending without a transition

Some runs can't reach their transition: a file the human supplies is missing, the step budget runs out, the next step needs a permission you don't have. Then (protocol section 10):

1. Append a `Stop` entry: `started` (your start time), `kind` (`BLOCKED`, `BUDGET_EXHAUSTED`, `UNSAFE` or `REVIEW_REQUIRED`), `reason` in one line, and `human`: exactly what the user must do next.
2. Run `lp-state.mjs check --before-commit`, commit `.lp/memory.md` (and any `.lp/` file you finished) with the message `lp-build: stop · <kind>`, and delete `.lp/LOCK`. Leave work in progress outside `.lp/` uncommitted only if the user asks; otherwise discard it, so the next run starts clean.
3. Tell the user the kind, the reason and what to do.

When the agent platform says the step limit is reached, do this at once with `BUDGET_EXHAUSTED`, listing what is left.

If your context gets compacted during a stage, the state is in the files: re-read the approved checklist, the handoff so far, the memory and `git status` before you continue.

## Never

- Approve, verify or mark anything as passed.
- Write in `.lp/reviews/`, or edit any existing memory entry.
- Say anything about how the page looks rendered. You haven't been asked to check, and you would be grading yourself.
- Change the checklist after it was approved without going back to gate 1.
- Read the live Figma file after the snapshot, or change the snapshot without the user asking.
- Take production assets from the Figma file, or implement with files that fail `lp-assets.mjs check`.
- Delete a lock you didn't create, or clean up after another run: that is the user's call (protocol section 10).
- Run `lp-capture.mjs run` or any browser: you write the capture plan, the reviewer runs it.
- Decide the state, the chain or the hashes yourself instead of running the state check, or commit when `--before-commit` fails.
- Record your model, tokens or cost, or explain a gap between two times. You can't see them; they are measured from the session exports (protocol section 11).
