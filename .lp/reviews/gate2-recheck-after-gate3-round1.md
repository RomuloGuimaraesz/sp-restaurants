# Review · gate 2 · re-check (after gate 3 round 1) — **verdict PASS** (Round E · PRD v2.1)

- reviewer: lp-review · fresh session: yes (no build conversation visible; role line checked; lock taken at 2026-12-20T02:09:10Z)
- inputs: docs/prd.md · sha256 fc844603a9b3edfebaf21d1d6e6e63e81b6c5374828e1e8bfcf8c0fa03b6c5fb; .lp/figma/design.md · sha256 612e5c07f44fe23fa0c96684c919d8f3dc006aa09d6b2f8fe843a006898bda44; .lp/checklist.md (C1–C19, approved #031); .lp/handoff.md (fix round); .lp/reviews/gate3-round1.md (the rejection being fixed); base commit b63eb65 (implementation baseline) · fix round be84903..9d0f810
- start checks: `lp-state.mjs check` exit 0 — state IMPLEMENTED (#036), chain valid, PRD/design hashes unchanged, harness unchanged since #028, warnings only the two known v1.1 informational items and the current-cycle review files at top level (#030 note); lock taken; `git status --porcelain` clean before and after the checks run this session.
- nature: this is the gate 2 **re-check** of a `VISUAL_REJECTED` fix (protocol §8). The human already agreed to the visual review (#034), so no new question is asked; a pass goes to `VISUAL_REQUESTED`. This re-check uses a gate 2 round only if it rejects.
- verdict: **PASS** → new state `VISUAL_REQUESTED`. Gate 3 round 2 runs in a fresh session.

## Fix verification (the five issues of .lp/reviews/gate3-round1.md)

1. **Issue 1 · C11 — toast never renders. FIXED in code.** `site/assets/js/router.js:77` (guard, with the explanatory comment at :72–76): the Navigation API `navigate` listener returns **before** `event.intercept()` (:78) when `event.navigationType === "replace"` and `url.pathname === window.location.pathname`. `history.replaceState` from `writeQuery()` (`filters.js:81`) therefore stays a same-document URL update; no `fetchDocument`/`applyDocument`/`document.body.replaceChildren`. Ordering is right: `clearFilters()` (`filters.js:390–401`) calls `writeQuery()` then `render()` then `showToast()` last (:400) — with no interception, the shown toast node (`filters.js:342–349`, un-hiding the pre-rendered `[data-filter-toast]` from `build.mjs:324–333`) survives. The mechanism it addresses is the human-checked diagnosis already on record (.lp/screenshots/gate3-round1/precheck-e/toast/report.md + results.json, copied in #035): navigate event at +1.3 ms (`navigationType: "replace"`, `canIntercept: true`) → `replaceChildren` at +115.5 ms wiped the toast.
2. **Issue 2 · wider blast radius — addressed at the same root.** All UI updates after a filter change are self-contained in filters.js: every state-change path calls `writeQuery` + `render` directly — panel chips (:419–430), tag removal (:469–482), Undo (:497–519), sheet apply (:320–331), clear (:390–401); `render()` (:273–282) re-applies visibility, counts, `aria-pressed`, active bar and toggle, and dispatches `filters:change` for the carousels (main.js, verified #033). Nothing depended on the router replacing `<body>`, so the DOM node identity (chip focus, open `panelOpen`/`sheetOpen` state, toast) is preserved across changes. Non-intercepted paths verified: `loadInto`'s own `pushState` (:52) is `navigationType "push"`; language switch/links use `navApi.navigate` (:89–101) → push → still intercepted; traverses (back/forward) → `navigationType "traverse"` → still intercepted; different-path replaces → pathname differs → still intercepted. History API fallback branch (:102–117) untouched (diff confirms): there, `replaceState` never fired popstate, so the bug could not occur and the guard is not needed. A repo grep shows exactly one `history.replaceState` call site: `filters.js:81`.
3. **Issue 3 · C16 toast+Undo flow — enabled by the same fix.** Undo (`filters.js:497–519`) closes the toast (`hideToast` :372–388), restores the snapshot, `writeQuery` (no longer intercepted), `render`, focus to toggle; no history entry is added (`replaceState` with `window.history.state` at :81).
4. **Issue 4 · C6 toast clause — same fix** (clause 1 of this table).
5. **Issue 5 · C10 toast layout / C13 focus clause — no code change claimed, and none found:** `styles.css`, `build.mjs`, `components.js` are byte-identical to what gate 2 round 1 verified (#033: toast CSS :2930–2961, markup build.mjs:324–333, focus code components.js:923–948) — `git diff --name-status 8fef315..HEAD -- site content scripts docs .github` lists **only** `site/assets/js/router.js` and `scripts/validate.mjs`. The capture plan was not modified (#035 noted plan changes need gate 1; none was made).

## Undeclared changes and process

- `git diff --name-status be84903..HEAD` (the fix round): `.lp/handoff.md`, `.lp/memory.md`, `scripts/validate.mjs`, `site/assets/js/router.js` — exactly the handoff's declared list. No checklist, acceptance.feature, capture-plan, assets.md or figma changes. 0 undeclared changes.
- Regression assertion added at `scripts/validate.mjs:497–500` (inside the JS-architecture check): asserts both guard substrings in router.js.
  **Non-vacuity (static):** each asserted string occurs repo-wide exactly twice — `router.js:77` (the guard) and `validate.mjs:499` (the assertion itself) — and the router.js comment text (`navigationType "replace"` at :72–73) does not match either string. Removing the guard line makes the check fail by construction. Disclosure: this session's permission layer denied the ad-hoc commands needed for a live /tmp sabotage run (`mkdir`, `cp`, `node scripts/build.mjs`, `node --check` — same pattern as #031), so the proof here is the string-uniqueness argument, not a re-executed sabotage.

## Checks run by the reviewer

- `node .agents/skills/lp-review/scripts/lp-state.mjs check` — exit 0 (start of run).
- `git status --porcelain` — clean before and after; `git log` — HEAD 9d0f810.
- `git diff --name-status be84903..HEAD` and `8fef315..HEAD` (path scope) — as above; `git diff be84903..HEAD -- site/assets/js/router.js scripts/validate.mjs` read in full (one hunk each; no other edits).
- `npm test` — **24/24** in my run, including the JS-architecture check with the new assertion, the rebuild byte-identical check (the suite re-runs the build itself), the dataset/copy/token/HTTP 200 sweep, and the PDF node checks. (`npm run build` and `node --check` as standalone commands were denied by session permissions; the suite covers build determinism, and router.js was read in full — syntactically valid, one added `if` line.)
- `node .agents/skills/lp-review/scripts/lp-assets.mjs check` — exit 0, 31/31 files, "all listed assets pass".
- `node .agents/skills/lp-review/scripts/lp-capture.mjs validate` — exit 0, 3 batches, 30 captures, valid (plan unchanged).
- Own source reads: router.js (full, 124 lines), filters.js (full, 581 lines), capture-plan.json (full), checklist.md (full), handoff.md (full), gate3-round1 review (full), memory #027–#036.
- css-check carry: `styles.css` is byte-identical to the tree gate 2 round 1 ran in the browser (#033: 1235 declarations, 0 dropped, 0 console errors); no CSS or markup changed this round, so the result carries. Gate 3's lp-capture runs report dropped declarations per batch (protocol §8).

## Item status (19 items; re-checked items in bold context, others carried)

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| C1 | both | VERIFIED (code #033; rendered VERIFIED gate 3 r1) | styles.css:414–424 etc. (#033) | Files byte-unchanged since 8fef315; router fix touches none of it. |
| C2 | code | VERIFIED (carried #033) | restaurants.json:12,33,…,201; build.mjs:178–220 (#033) | content/ byte-unchanged. |
| C3 | both | VERIFIED (code #033; rendered VERIFIED gate 3 r1) | filters.js:419–447; styles.css:2600–2664 (#033) | Chip focus across a click is now a gate 3 r2 confirmation (issue 2) — the node-persistence claim is code-verified above. |
| C4 | both | VERIFIED (code #033; rendered VERIFIED gate 3 r1) | build.mjs:243–250; filters.js:199–212; styles.css:2394–2473 (#033) | unchanged files. |
| C5 | both | VERIFIED (code #033; rendered VERIFIED gate 3 r1) | filters.js:284–340, 403–417, 443–450, 524–567 (#033) | sheet/panel survive a change: re-confirm rendered in gate 3 r2 (issue 2). |
| C6 | both | VERIFIED (code; incl. previously failing clause's fix) → clause PENDING_VISUAL | filters.js:390–401 (showToast last), router.js:77 | Gate 3 r1 FAILED clause "shows the RF-35 toast" — code fix verified; round 2 must show the toast rendered after clear. |
| C7 | both | VERIFIED (code re-checked against the new router; rendered VERIFIED gate 3 r1) | filters.js:48–85; router.js:64–77 read this run; main.js:73–102 (#033) | Guard is replace-only + same-path: URL persistence, no-history-entry and language-switch (push) behavior all intact. |
| C8 | both | VERIFIED (code #033; rendered VERIFIED gate 3 r1) | build.mjs:449–463, 315–321; filters.js:158–197 (#033) | unchanged files. |
| C9 | both | VERIFIED (code #033; rendered VERIFIED gate 3 r1 except toast strings) | content/en.json:91–118, content/pt-BR.json:91–118 (#033) | `toast.filtersCleared*` become observable rendered in r2. |
| C10 | both | VERIFIED (code #033) → toast-layout clause PENDING_VISUAL | styles.css:70–74/145–149/2829–2966; build.mjs:222–241, 324–347 (all #033, unchanged) | CSS/markup untouched; observable once the toast renders (r2). |
| C11 | both | VERIFIED (code) → rendered PENDING_VISUAL | router.js:77 (this run); filters.js:8, 342–388, 484–522; build.mjs:324–333 | Full C11 clause set (toast appearance, 6 s, hover/focus pause, Undo, close, focus-not-moved) is gate 3 r2 judgment. |
| C12 | manual | VERIFIED (code #033; rendered VERIFIED via manual precheck gate 3 r1) | build.mjs:338–348, 733; itinerary-store.js:21–31; main.js:620–685 | itinerary-store.js/main.js byte-unchanged; unaffected. |
| C13 | both | VERIFIED (code #033) → focus clause PENDING_VISUAL | components.js:788–833, 923–935 (unchanged, verified #033) | Needs a real focus observation in r2 (capture-plan note from #035: `focus: null` on click captures is not evidence). |
| C14 | manual | VERIFIED (code #033; rendered VERIFIED via manual precheck gate 3 r1) | build.mjs:647–654; components.js:666–668, 936–948 | pdf-generator.js byte-unchanged since 8fef315. |
| C15 | both | VERIFIED (code #033; rendered VERIFIED gate 3 r1) | changelog.json:12–17; build.mjs:523–530 | unchanged. |
| C16 | both | VERIFIED (code) → toast+Undo flow clause PENDING_VISUAL | filters.js + router.js:77 (this run); manual clauses VERIFIED gate 3 r1 | Round 2 must complete the criterion #5 flow end-to-end: clear → toast → Undo restores the 2 results (both locales). |
| C17 | code | VERIFIED (carried #033) | see #033 | unchanged files. |
| C18 | code | VERIFIED (carried #033) | validate.mjs Round E checks; #033 | unchanged. |
| C19 | code | VERIFIED (re-run this run) | `lp-assets.mjs check` exit 0, 31/31 "all listed assets pass" | 12 below-minima rows remain human-decision items (#020/#029) for the final status line. |

Tally: 19/19 items pass the code gate — 0 FAILED, 0 NOT_VERIFIED (code scope); the fix's rendered consequences move to gate 3 round 2: **C6 toast clause, C10 toast layout, C11 full rendered set, C13 focus clause, C16 toast+Undo flow**, plus the regression watch from issue 2 (chip focus and open panel/sheet across a filter change).

## False claims (re-check)

- none. Every claim in the fix-round handoff checked out against the source; "Files changed" matched exactly; cumulative for v2.1: 0.

## What gate 3 round 2 must judge

- Re-run batch b3's toast captures (`c-toast-clear-1440-dark-en`, `c-toast-clear-390-dark-pt`) and the manual light toast combination; judge C11's rendered set (appearance 360×72, info tone, strings, Undo restore + no history entry, 6 s dismiss, hover/focus pause, close, focus not moved) and C6/C10/C16 toast clauses; a focus observation for C13 (manual precheck — the approved plan is unchanged); the issue-2 watch list (chip keeps focus; panel/sheet stay open across a change).
- Out of pipeline stays out: C44-style cross-browser/edge clauses (human #005 carried via #017); #035's non-blocking "1 restaurants" PDF meta line stays for the next PRD version.

## Questions for the user

- none — the visual review was approved in #034; a pass goes straight to `VISUAL_REQUESTED` (protocol §6, §8).
