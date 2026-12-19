# Review · gate 1 · round 1

- reviewer: lp-review · fresh session: yes (lp-reviewer agent; no access to the lp-build conversation; model per agent config)
- inputs: docs/prd.md · sha256 fc844603a9b3edfebaf21d1d6e6e63e81b6c5374828e1e8bfcf8c0fa03b6c5fb (v2.1); .lp/figma/design.md · sha256 612e5c07f44fe23fa0c96684c919d8f3dc006aa09d6b2f8fe843a006898bda44 (run-e + kept run-c/run-d frames); .lp/checklist.md; .lp/acceptance.feature; .lp/capture-plan.json; .lp/assets.md. No handoff at gate 1.
- start checks: lock taken · memory chain consistent (`lp-state.mjs check` exit 0, 28 entries, state CHECKLIST_DRAFTED from #028) · PRD and design hashes unchanged since the last entry · harness sha256 unchanged since #028 · two carried informational warnings on v1.1 history (#013 label, v1.1 Outcome wording) remain un-editable under append-only memory
- verdict: REJECTED
- new state: CHECKLIST_REJECTED

## What was verified clean

1. **R verbatim (check 1, pass).** All 77 R quotes compared line-by-line against docs/prd.md: lines 14, 18, 26, 58, 65, 91, 94, 101, 105–110, 114, 118–121, 199, 215, 230, 236–245, 332–339, 348–349, 450, 454–467, 519–527, 533–539, 541–542, 567–575. All verbatim; only markdown pipe-escaping (`\|`) and table-cell wrapping as normalization (same acceptance basis as #002/#017). One PRD omission exists — see Coverage gaps (launch criterion #8, line 540).
2. **Design facts (check 2, pass).** ≥5 F values (actually F1–F22 sampled: F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F19, F20, F21, F22) checked against design.md lines 31–39, 91–124, 111–120, 133, 160–170, 196, 200, 205–224, 245–246 and eight frame PNGs (e-02, e-03, e-04, e-05, e-06, e-07, components-round-e, components-feedback). Confirmed in frames: half-height 10px highlight band in e-02/e-03/e-04/e-05/e-06 (F22); disabled "Clear filters" in e-02's panel footer (F19); e-04 bar "Showing 0 of 10" + "Italian ✕ $$$ ✕" + **"Clear all"** label (F5/Conflict 4); star-specific tier-empty samples (F7); mobile sheet contents incl. selected Japanese chip, "Show 4 restaurants", no filter-toggle behind the scrim (F9/F10); warning banner + toast on the ENTRY screen in e-06 with the sample sentences (F14/F21/Conflict 8); e-07 ready/error panels with no Print secondary and the "One A4 page, ready to print or share." hint (F15/Conflict 5); status-message 4×3 set + light preview tokens (F12/F13); the "(proposed, round E)" board title (OQ9). design.md lists no-frame combinations in "Not drawn" incl. all v2.1 rows (lines 67–74).
3. **Coverage both ways (check 3, pass for the R set as drafted).** Every R1–R77 is cited by ≥1 C and scenario-tagged in ≥1 of the 17 scenarios; every C1–C18 cites ≥1 R/F/D; every F1–F22 and D1 is cited; no phantom refs. (The missing line-540 criterion is the only origin gap.)
4. **Defaults (check 4, pass).** D1 cites design-reference §7; its additions (focus loop detail, reduced-motion fallback) do not contradict PRD RF-31 or the snapshot.
5. **Criteria checkable (check 5, pass).** No vague words; all pinned to concrete values, keys, sizes and roles. Conditional wording remains in C6 and C9 (top issue 1).
6. **Scenarios (check 7, pass with two stale lines).** Observable, in PRD language, `# language: pt`, both locales referenced; acceptance.feature:89 and :177 still speak of pending approval — re-status after encoding (top issue 1).
7. **Capture plan script (check 9, exit 0).** `node .agents/skills/lp-review/scripts/lp-capture.mjs validate` → "✓ valid · 3 batches · 27 captures". Batch sizes 10/9/8 ≤ 12; 3 batches ≤ 4 lots (D21). The plan's premises are honest: lp-capture.mjs supports storage pre-seed (:89, :212–213), reducedMotion (:206), click/focus/scroll states — and has no storage-block switch and no request interception (grep-verified), exactly as open question 5 claims.
8. **Assets (check 10, pass except the criterion-#8 conflict).** .lp/assets.md has 31 rows incl. OG image; minima derived from layout in both axes with who-supplies and notes; v2.1 adds no production files (design.md:255 confirms new icons are inline SVG). The 12 "accepted below limits" rows are the carried #020 state; their interaction with launch criterion #8 goes to the human below.

## Top issues

1. **Human answers exist now but are not encoded.** All 15 conflicts and 9 open questions were answered in this session (verbatim in memory #029). The draft still says "decide use existing key or this draft" (C6, checklist.md:131), "(and disabled variant only if gate 1 chooses the frame's disabled state)" (C6), "pending gate 1 approval" (C9, checklist.md:134 and drafted-keys header), dates "pending the answer" (C15), "ask human to confirm" wording in Conflicts 1–15, and acceptance.feature:89/:177. Passes when a round-2 draft encodes each answer word-for-word into the affected C rows, marks Conflicts 1–15 and Open questions 1–9 answered with their memory cite (keeping them visible, per #018's precedent), and re-statuses the two scenario lines.
2. **Launch criterion #8 is missing from the checklist (check 1 violation).** docs/prd.md:540 "Todos os assets passando no `lp-assets.mjs check`, sem exceções aceitas." is quoted in no R and owned by no C, while human decision #020 set 12 manifest rows to current sizes "accepted below limits". The human decided: **"Carry #020 + cover #8"** — pass condition: add one R quoting line 540 verbatim; add (or fold into a changed C) a checkable item asserting `lp-assets.mjs check` passes on the amended manifest with the 12 known-limitation rows listed in the final delivery status line as human-decision items.
3. **Method honesty for C12 and C14 (check 6).** C12 (checklist.md:137, method `code`, matrix `—`) keeps rendered facts — the banner appearing, its position, closing, session persistence — under `code`; C14 (checklist.md:139, same) keeps the rendered error state. This is the exact pattern that failed gate 1 in both prior cycles (#004 C44; #017 C44/C61). The human chose the path: **"Code + manual precheck"** — pass condition: re-annotate both items as code-verified plus human-checked manual precheck captures at gate 3 (banner forced by blocked storage; error forced), state the method explicitly in the rows (or `manual`), remove "open question Q5" wording, and never present the rendered clauses as passed on code alone. C18's "or visual output" clause and C16's runtime-flow clauses should carry the same explicit annotation.
4. **Capture plan misses four declared combinations/states (check 9 gaps).** (a) C8's declared 390x844 · dark · pt-BR `/pt/?cuisine=italian&price=3` no-results shot (checklist.md:133) has no capture in the plan; (b) C9's declared 1440x900 · dark · pt-BR `/pt/?cuisine=japanese` (checklist.md:134) has no capture; (c) C3's chip focus and selected states (matrix "chip states compared to components-round-e + tokens", checklist.md:128) have no dedicated captures — the plan contains only `.filter-toggle` focus (capture-plan.json:14) and selected appears only inside mobile sheet shots; (d) C10's declared warning-banner comparison (checklist.md:135) has no capture — tie it to the manual-precheck path from issue 3. Pass condition: plan gains these captures (batches stay ≤12 and ≤4 batches) or the matrices are honestly amended to name the manual precheck evidence.
5. **Drafted-keys table duplicated header (minor).** checklist.md:150–152 repeats the header row ("Key | en (from frame) | …" twice); remove one in the round-2 edit. Also encode the approved toast body decision (human approved `toast.filtersCleared.body`) as required-or-optional explicitly in C9/C11.

## Coverage gaps (gate 1 only, list all)

- docs/prd.md:540 (launch criterion #8): no R, no C — human decision "Carry #020 + cover #8" requires round-2 coverage (issue 2).
- C8 390x844 dark pt-BR no-results combination: declared in matrix, absent from capture plan (issue 4a).
- C9 1440x900 dark pt-BR `/pt/?cuisine=japanese`: declared in matrix, absent from capture plan (issue 4b).
- C3 chip focus / selected-on-desktop states: criterion state has no own capture (issue 4c).
- C10 warning banner appearance: declared comparison with no capture; depends on the manual-precheck decision (issue 4d).
- Negative clause for Conflict 8: with the banner decided to the itinerary screen only, no item yet states that a blocked-storage entry page must NOT show the banner; fold into C12 in round 2 (the e-06 entry placement is now rejected).
- Not gaps: favicon (PRD requires none, #003 precedent); v2.0 unchanged items (out of Round E scope per #027 human instruction and D21).

## Item status

Gate 1 status across the 18 checklist items — gate-2 verification begins from the round-2 draft:

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| C1 | both | needs-edit | checklist.md:126; F22 verified in frames | encode Conflict 1 (full height; frames stale) |
| C2 | code | OK | checklist.md:127; PRD 332–339, 456–467 | labels confirmed by human OQ6 |
| C3 | both | needs-edit | checklist.md:128; capture-plan b1/b2 | add chip focus/selected captures (issue 4c) |
| C4 | both | needs-edit | checklist.md:129 | encode Conflicts 7/12 decisions in place |
| C5 | both | needs-edit | checklist.md:130 | encode Conflict 14 (1024px) as decided |
| C6 | both | needs-edit | checklist.md:131 conditional wording | hide at 0; approved filters.clearAll for e-04 slot |
| C7 | both | OK | checklist.md:132; PRD 109 | — |
| C8 | both | needs-edit | checklist.md:133 vs capture-plan | missing mobile pt combo (4a) |
| C9 | both | needs-edit | checklist.md:134; feature:89 | keys approved — drop pending wording; missing dark-pt combo (4b) |
| C10 | both | needs-edit | checklist.md:135 | banner comparison → manual precheck (4d) |
| C11 | both | needs-edit | checklist.md:136 | encode Conflicts 9; toast body approved |
| C12 | code | needs-edit | checklist.md:137 | re-method per OQ5 answer; add entry-page negative (issue 3) |
| C13 | both | OK | checklist.md:138; capture-plan b3 storage+click | PDF-ready captures exist |
| C14 | code | needs-edit | checklist.md:139 | re-method per OQ5 answer; encode Conflicts 11 carried |
| C15 | both | needs-edit | checklist.md:140 | dates fixed 2026-12-19 both entries |
| C16 | both | needs-edit | checklist.md:141 | annotate runtime clauses scope |
| C17 | code | needs-edit | checklist.md:142 | encode Conflict 2 stale line 199 |
| C18 | code | needs-edit | checklist.md:143 | annotate visual clause (issue 3) |

## False claims (gate 2 and 3)

- n/a at gate 1 (no handoff).

## Questions for the user — answered this run (verbatim in memory #029)

- Snapshot: "Yes, matches run-e (Recommended)" · Changelog: "Both 2026-12-19 (Recommended)" · Drafted keys: "Approve all 5" · Conflict 1: "Full height, PRD wins (Recommended)" · Conflict 3: "PRD wins — hide at 0" · Conflicts 2+7: "Confirm both (Recommended)" · Conflict 8: "Itinerary only, per RF-36" · Conflicts 9+10: "Confirm both" · Conflicts 11–14: "Carry all four" · OQ5: "Code + manual precheck (Recommended)" · OQ8: "Carry #020 + cover #8" · OQ6: "Confirm reading" · OQ7+OQ9: "Confirm both".

## What a round-2 draft must contain

1. Encode all 14 human answers verbatim into C1–C18 and the Conflicts/Open-questions sections (keep them visible, marked answered, with memory cite #029); remove conditional/pending wording (C6, C9, C15, Conflicts 1–15 phrasing, drafted-keys header, feature:89/:177).
2. Add R quoting PRD line 540 and an owning checklist item per "Carry #020 + cover #8"; the delivery line will list the 12 known-limitation rows.
3. Re-method C12/C14 to code + human-checked manual precheck captures at gate 3 (and annotate C16/C18 visual clauses); C12 gains the negative clause (no banner on the entry page when storage is blocked); drop the "open question Q5" references.
4. Update .lp/capture-plan.json: add the C8 mobile pt no-results capture, the C9 dark pt /pt/?cuisine=japanese capture, at least one chip-focus capture and a desktop selected-chip capture (panel open with selection), and a manual-precheck note for the warning banner; re-run `lp-capture.mjs validate` (must stay exit 0, batches ≤12, ≤4 batches).
5. Remove the duplicated header row at checklist.md:150–152; state whether toast.filtersCleared.body is required or optional (approved; recommend required, matching e-06).
