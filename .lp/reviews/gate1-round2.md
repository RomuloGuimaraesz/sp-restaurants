# Review · gate 1 · round 2

- reviewer: lp-review · fresh session: yes (lp-reviewer; no access to the lp-build conversation; independent re-derivation of every round-1 fix, not taken from memory)
- inputs: docs/prd.md · sha256 fc844603a9b3edfebaf21d1d6e6e63e81b6c5374828e1e8bfcf8c0fa03b6c5fb (v2.1); .lp/figma/design.md · sha256 612e5c07f44fe23fa0c96684c919d8f3dc006aa09d6b2f8fe843a006898bda44 (run-e + kept run-c/run-d frames, 20 frames); .lp/checklist.md; .lp/acceptance.feature; .lp/capture-plan.json; .lp/assets.md. No handoff at gate 1.
- start checks: lock taken · `lp-state.mjs check` exit 0, 30 entries, state CHECKLIST_DRAFTED from #030 · PRD and design hashes unchanged since the last entry · harness sha256 unchanged since #028 · working tree clean except `opencode.jsonc` (modified outside .lp/, informational; added penpot/paper MCP servers) · the two carried informational v1.1 warnings (#013 label, v1.1 Outcome wording) and the stale-top-level-path warning (this file's predecessor gate1-round1.md is current-version, created after #027) remain as noted in #029/#030.
- verdict: APPROVED
- new state: CHECKLIST_APPROVED

## Checks

1. **R verbatim (pass).** All 78 R rows compared line-by-line against the cited PRD lines (14, 18, 26, 58, 65, 91, 94, 101, 105–110, 114, 118–121, 199, 215, 230, 236, 240–243, 245, 332, 336–339, 348–349, 450, 454–467, 519–527, 533–539, 540, 541–542, 567–575): each quote matches its PRD line verbatim after table-cell normalization (`\|` escaping — same acceptance basis as #002/#017/#029). R78 (new) quotes docs/prd.md:540 exactly: "8. Todos os assets passando no `lp-assets.mjs check`, sem exceções aceitas." No PRD v2.1 new/changed content is missing from scope: the only prior omission (line 540) is now R78; out-of-scope v2.0-unchanged items are excluded per the #027 human instruction and D21/R59.
2. **Design facts faithful (pass).** My own spot-check, this run: F1/F2/F3/F9/F14/F15/F22 traced to design.md lines 31/112/111/219/221/222/91+200 and verified in four frame PNGs read this run — e-04 ("Clear all" + tags Italian ✕ / $$$ ✕ + "Showing 0 of 10", sample no-results sentences, thin highlight band), e-06 (warning banner on the ENTRY screen with the F21 sample sentences, info toast "Filters cleared / Showing all 10 restaurants." with Undo + close above the dashed 900px fold guide), e-07 (success inline "Your PDF is ready" title-only above Download PDF + Edit details; error panel shows only "Try again", no Print secondary; 12px captions; sample filename/size), e-05 (sheet contents per F9; selected Japanese chip with check; three tier tabs and NO filter-toggle behind the scrim — F10). design.md lists no-frame combinations in "Not drawn" (lines 41–74), incl. all v2.1 rows. Note: design.md:8 "confirmed by the human: pending" cannot be edited without changing the locked design hash; the confirmation is recorded verbatim in memory #029 and checklist Open question 1 — the correct mechanism.
3. **Coverage both ways (pass).** All 78 R are cited by ≥1 C origin AND tagged in ≥1 of the 18 scenarios (manually traced per C row and per feature tag line); all 22 F are cited by ≥1 C; D1 is cited (C5); all 19 C cite ≥1 R (several also F/D); no phantom references (the "C57/C58/C59" mentions in assets.md notes are v2.0 checklist IDs in carried manifest prose, not references in this checklist). Scenarios: 18, every C has one (C19's new scenario at acceptance.feature:182–188).
4. **Defaults legitimate (pass).** Only D1, citing design-reference §7 (accessibility baseline: visible focus, keyboard operation, animation-independent states). It supplements PRD RF-31 (focus trap, Esc, return) without contradicting the PRD or the snapshot.
5. **Criteria checkable (pass).** No vague words; every criterion pins concrete values, keys, sizes, roles, selectors or commands (e.g. C19: `lp-assets.mjs check` exit 0 on the named 31-row manifest; C15: both changelog dates fixed 2026-12-19). C16's "representative combinations" names its four combos in its matrix, per PRD criterion #3.
6. **Verification methods honest (pass — round-1 issue 3 fixed).** C12 and C14 are now method `manual` with the explicit "code + manual precheck" protocol text (gate 2 code-readable clauses; gate 3 human-checked manual precheck captures; never passed on code alone) and no "open question Q5" wording remains (grep: zero hits for pending/decide/ask-human/Q5 patterns; the only "pending" is C5's "discards pending changes", behavior text). C10's banner row and C3's chip-focus row point to the manual-precheck path; C16's runtime clauses and C18's rendered clause carry the same annotation. Matrices are `—` only where the item is manual/code and the plan's manualPrecheck block states the evidence.
7. **Scenarios observable (pass).** `# language: pt`, Given/When/Then in visitor/AT-user terms, both locales referenced; the two stale lines flagged in round 1 (feature:89 and :177) are now re-statused ("Filters cleared"/"Filtros limpos" appears…; "a faixa do destaque fica na altura toda da expressão") and the approved-keys wording states approval as decided.
8. **Questions (none open).** All 15 Conflicts and 9 Open questions remain visible, marked answered with their verbatim human quotes and memory #029 cites; every answer is encoded in the owning C (Conflicts 1→C1, 3→C6, 2+7→C4/C5/C17, 8→C12 negative clause "the banner MUST NOT appear" on entry, 9+10→C11/C12, 11–14→C4/C5/C10/C14, 15/OQ2→C15, 4–6/OQ3→C6/C8/C9/C11/C18 + drafted-keys table (5 rows, all "Approved"), OQ5→C12/C14/C10/C16/C18, OQ6→C2/C3, OQ7/OQ9→C17, OQ8→R78/C19/assets notes, OQ1→header+OQ1 line). No new questions arose this run.
9. **Capture plan (pass — round-1 issue 4 fixed).** `node .agents/skills/lp-review/scripts/lp-capture.mjs validate` → exit 0, "✓ valid · 3 batches · 30 captures". Batches 12/10/8 ≤ 12; 3 ≤ 4 (D21). Round-1 gaps closed: (a) c-filter-noresults-390-dark-pt (C8, /pt/?cuisine=italian&price=3, 390x844 dark pt-BR); (b) c-filter-active-1440-dark-pt (C9, /pt/?cuisine=japanese); (c) c-filter-chip-selected-1440-dark-en (panel open via click .filter-toggle on /?cuisine=japanese, C3) + chip keyboard focus tied to manualPrecheck item 4 (single-action state genuinely cannot open the panel and Tab to a chip — verified premise in #029); (d) C10 warning banner tied to manualPrecheck item 3. Every `visual`/`both` item's declared combos are present as captures (traced per item: C1×4, C3×6+manual, C4 incl. focus capture and active 1/2 via c-filter-japanese/c-filter-noresults, C5 incl. 1024 boundary, C6×2, C7×3, C8×5, C9 across 8 captures, C10 via toast/PDF captures + manual, C11×3, C13×3, C15×2, C16). Selectors (.filter-toggle, .clear-link, .site-footer, [data-generate-button]) and storage pre-seed keys match the checklist text.
10. **Assets (pass — round-1 issue 2 covered).** .lp/assets.md: 31 rows (10 photos, pavement, og.jpg 1200×630, video+poster+captions, 2 SVGs, 5 woff2 + 5 PDF TTFs, 4 vendor), each with kind, supplier, layout-derived minima in both axes (documented per row: 1312×328/426.6×328 cards ×2; 310×328 mobile) and the "accepted below limits … memory #020, carried into v2.1 by human decision #029" notes on exactly the 12 rows named in C19. Header states v2.1 adds no files and cites the OQ8 decision; criterion #8 is owned by C19 (method code) and scenario @R78 @R60 @C19. The delivery status line will list the 12 rows as human-decision items (C19 criterion says so). Minor, non-blocking: the og.jpg row's note cites "PRD RF-15, line 75"; RF-15 is at docs/prd.md:79 — a stale pointer in carried prose, not a criterion.

## Round-1 issues → disposition

1. Answers not encoded → **fixed**: grep clean; all 14 verbatim answers embedded in C rows/Conflicts/OQs/feature (check 8).
2. Criterion #8 uncovered → **fixed**: R78 + C19 + scenario + assets notes (checks 1, 10).
3. C12/C14 method honesty → **fixed**: `manual` with explicit code+manual-precheck text; C10/C16/C18 annotated; C12 entry-page negative added (check 6).
4. Capture-plan gaps → **fixed**: three captures added, two clauses tied to manualPrecheck, validate exit 0 (check 9).
5. Duplicated drafted-keys header → **fixed**: single header at checklist.md:151 (grep 1 match); toast.filtersCleared.body marked "Approved and required, matching e-06" (checklist.md:157, C11).

## Coverage gaps (gate 1 only, list all)

- none

## Top issues

- none blocking. Observations recorded in checks 2 and 10 (design.md confirmation field is hash-locked; og.jpg note line pointer off by 4).

## Item status

Gate 1 status across the 19 checklist items — gate-2 verification begins from this approved draft:

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| C1 | both | approved | checklist.md:127; F22 verified in e-04/e-06/e-05/e-07 frames this run | Conflict 1 encoded |
| C2 | code | approved | checklist.md:128; PRD 332–339, 454–467 | OQ6 reading encoded |
| C3 | both | approved | checklist.md:129; plan b1/b2 + manualPrecheck | selected capture added |
| C4 | both | approved | checklist.md:130; F2/F10/F20 | Conflicts 2+7+12 encoded |
| C5 | both | approved | checklist.md:131; F9/F18 | 1024px encoded |
| C6 | both | approved | checklist.md:132; F5/F19 | hide-at-0 + clearAll encoded |
| C7 | both | approved | checklist.md:133; PRD 109 | — |
| C8 | both | approved | checklist.md:134; c-filter-noresults-390-dark-pt | mobile-pt gap closed |
| C9 | both | approved | checklist.md:135; c-filter-active-1440-dark-pt | keys approved; gap closed |
| C10 | both | approved | checklist.md:136; manualPrecheck item 3 | banner comparison routed manual |
| C11 | both | approved | checklist.md:137; F14 verified in e-06 frame | Conflicts 9+10 encoded |
| C12 | manual | approved | checklist.md:138; negative clause present | re-methoded per OQ5 |
| C13 | both | approved | checklist.md:139; F15 verified in e-07 frame | PDF-ready captures exist |
| C14 | manual | approved | checklist.md:140; Print secondary per Conflicts 11–14 | re-methoded per OQ5 |
| C15 | both | approved | checklist.md:141; dates fixed | Conflict 15 encoded |
| C16 | both | approved | checklist.md:142; runtime annotation | plan b1/b2/b3 + manual |
| C17 | code | approved | checklist.md:143; line-199 stale clause | Conflicts 2/14, OQ7/OQ9 |
| C18 | code | approved | checklist.md:144; rendered-clause annotation | gate-3 evidence stated |
| C19 | code | approved | checklist.md:145; assets.md header + 12 notes | criterion #8 covered |

## False claims (gate 2 and 3)

- n/a at gate 1 (no handoff).

## Questions for the user

- none — all questions were answered at round 1 (memory #029) and verified encoded.
