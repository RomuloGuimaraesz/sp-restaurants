# Review · gate 1 · round 2

- reviewer: lp-review · fresh session: yes (no access to the lp-build round-2 drafting session)
- inputs: docs/prd.md · sha256 c3c67cea797aa7f2663ff3bb5e573de2c8d1bad9676ea4b48a9a05e34c4bcb4a; .lp/figma/design.md · sha256 3fb4ae7ba29c12575ff642f3ac48c513aa72ca6aef02d3c2937fc2d241615813 (11 frames); .lp/checklist.md (round-2 draft, commit 37de830); .lp/acceptance.feature; .lp/assets.md
- start checks: lock taken (lp-review · 2026-12-19T11:35:29Z) · `lp-state.mjs check` exit 0, state CHECKLIST_DRAFTED (#018), chain consistent, PRD and design hashes unchanged · the two non-blocking v1.1 checker warnings (#013 re-check label, v1.1 Outcome status line) remain un-editable under append-only memory, as noted in #017 · this run overwrites the plain `.lp/reviews/gate1-round2.md`, which held the v1.1 round-2 file; verified byte-identical to `.lp/reviews/v1.1/gate1-round2.md` (also preserved at commit 7713e93) before replacing, same pattern the round-1 run used for gate1-round1.md
- verdict: **APPROVED**
- new state: **CHECKLIST_APPROVED**

## Context

This run opened with the human instructing two `.lp/assets.md` rows (fontkit) and recording "pdf-lib is 1.17.1". All four claims were verified independently before anything was written, then the run continued as gate 1 round 2 for the v2.0 cycle (the round-1 review's seven "round-2 draft must contain" requirements plus the standard gate checks).

## Human answers recorded this run (verbatim)

- Instruction, unsolicited, opening message: "Add two rows to .lp/assets.md: site/assets/vendor/fontkit.umd.min.js (text, human, MIT, @pdf-lib/fontkit 1.1.1, required by pdf-lib to embed the TTF fonts) and site/assets/vendor/fontkit.LICENSE.txt. pdf-lib is 1.17.1."
- `pdf.panel.hint` edge note → **"Rephrase without the count"** (string reworded to "Ready to print or share." / "Pronta para imprimir ou compartilhar."; A4 stays in `pdf.file.meta`).
- `pdf.standfirst` edge note → **"Parameterize the count"** (`{n} restaurants in São Paulo, from the MICHELIN Guide 2026 selection.`, singular handled).
- Drafted copy keys (19) → **"Approve all as drafted"**.

## Verified before recording (asset claims)

1. `site/assets/vendor/pdf-lib.min.js` is byte-identical with npm `pdf-lib@1.17.1` `dist/pdf-lib.min.js` (both sha256 `0f9a5cad07941f0826586c94e089d89b918c46e5c17cf2d5a3c6f666e3bc694f`) — the 1.17.1 claim holds.
2. `site/assets/vendor/fontkit.umd.min.js` is byte-identical with npm `@pdf-lib/fontkit@1.1.1` `dist/fontkit.umd.min.js` (both sha256 `d8df561b9fba98e24f2e5130e40948809281bbbc55a20c412359f1a0a5eb35a6`); package.json: version 1.1.1, license MIT — the version and licence claims hold.
3. "Required by pdf-lib to embed the TTF fonts" holds in the bundle itself: `pdf-lib.min.js` contains `registerFontkit`, `FontkitNotRegisteredError` and the message "…Fontkit(...)` before embedding custom fonts." — and the PDF roster (PRD D10, C57/C58) embeds custom TTFs, so a standard-fonts-only path does not exist.
4. `fontkit.LICENSE.txt` contains the full MIT text with the fork attribution (@pdf-lib/fontkit 1.1.1, fork of foliojs/fontkit, © 2014 Devon Govett) — consistent with the npm package metadata; `pdf-lib.LICENSE.txt` is the MIT text (© 2019 Andrew Dillon); the pdf-lib bundle carries an embedded tslib banner (Microsoft, Apache-2.0), licence-compatible — noted in the row.
5. Kind `text` for the `.js` bundle matches `lp-assets.mjs sniff` (no null bytes) and passes the check; both new rows were checked live (below).

Manifest updated: the two fontkit rows added as instructed; the two existing pdf-lib rows amended only where now false or incomplete (version 1.17.1 with the verified hash; "Not yet present" → present-but-untracked, since all four vendor files are on disk).

## What passed (checked personally, with evidence)

1. **Requirements faithful.** Script (`/tmp/opencode/g1r2b.mjs`, unescape-aware): all 296 R quotes are exact (whitespace-normalized) matches of a `docs/prd.md` line — 0 misses; all cited line numbers match the found line ±1; R1–R296, C1–C66, F1–F54 contiguous. Reverse coverage: every PRD content line is quoted except table header/label rows, document metadata rows, and four process/lead lines (79, 445, 477, 479 — 445 is the lead into the launch-criteria list whose items are quoted as R280–R293; 79/477/479 were already listed as non-build process lines in #018). Spot diffs: R27 vs PRD line 66 and R38 vs line 84 are verbatim after `\|`/`\"` unescaping.
2. **Round-1 fix requirements 1–7, each checked in the rows:**
   1. Pending wording: grep for "gate 1 must decide"/"conflict listed"/"subject to the human decision" → zero hits; Conflicts 1–14 all show "Encoded in C…" and the named C rows pin the answers (e.g. C28 dark default, C49 top-left, C51 compact 89px + 32px h1, C56 visible Print action, C57/C58 20mm margins, C63 14px buttons, C64 mobile/light).
   2. Method carve-outs present verbatim in C25/C44/C59/C61 (lines 402/421/436/438): "Gate 2 verifies only this code-readable part… out-of-pipeline per the human decision carrying #005 to v2.0 (memory #017), listed as not-verified items in the final delivery status line".
   3. Origin fixes confirmed in the rows: C2 → R22/R110/R185 (R35 gone); C4 → R33/R49/R91/R136/R194 (R193/R281 gone); C5 → R33/R82/R139/R195/R244/R283 (R36/R282 gone); C7 → R118/R138/R142 (R106 gone); C38 → R1/R183/F28/F43/F53 with the design.md-line-12 note (R294 gone). Script: no undefined or orphan refs anywhere; scenario tags re-synced (all tags resolve).
   4. Drafted copy keys table: 19 rows, en verbatim from the frames, pt-BR proposals; C27 criterion reads "plus every key in the extended deck"; C38 cites "the keys in the Drafted copy keys table (extended deck)"; conflict 13 says "the 19 new keys are drafted… for human approval at the round-2 review". Approved this round (answers above).
   5. Assets follow-through: all 10 photo rows at 2624×656 citing conflict 14 / #017, `figtree-500.ttf` row, pdf-lib rows, OG location noted — plus this run's fontkit rows. C65 asserts the manifest, the minima, the library rows and no accepted exceptions.
   6. F honesty: F8, F35, F37, F49, F50 all carry "(… measured from frame/node)" wording (checklist lines 319/346/348/360/361).
   7. C31 (line 408) and C66 (line 443) pin the 2026-12-19 final date and retained v1.1 changelog entry, citing #017.
3. **Coverage, both ways.** Script: every R has ≥1 C origin and ≥1 scenario; every C cites ≥1 R/F/D and appears in ≥1 scenario tag; every F and D is cited by ≥1 C; 32 scenarios (matches #018); statuses 20 kept / 28 changed / 18 new (grep tally matches the claim).
4. **Design facts.** design.md hash unchanged; "Not drawn" section lists the no-frame combinations with their sources (light/mobile/tablet from tokens, 361–1439px from RD-07, pause button from RD-14) ✓. Own spot-checks (5+): F1 vs design.md background/margins/gap/1736px lines; F2 light `#FAFAFA` vs background line; F22 footer rows y=48/98/148/216/234 vs the footer line; F44 PDF frame 794×1123, paddings 64/56/48, running head 35px+pb16 vs the PDF page line; F35 89px compact header vs design.md line 152 and conflict note line 49. F24 glow values were re-read pixel-by-pixel by the round-1 run from states.png; design.md is hash-locked since, so those checks stand.
5. **Defaults legitimate.** Only D1 and D2; D1 cites design-reference §7 (line 132 "Accessibility baseline": landmarks, no meaning by colour alone ✓); D2 cites §5 (line 111: each language named in itself, no flags ✓). Neither contradicts PRD or frames.
6. **Criteria checkable; methods honest.** Values, tokens, strings and dimensions are pinned per item; no vague adjectives found in C criteria; 45 `both` + 2 `visual` all carry capture matrices; the four runtime-heavy items (`code`) carry the explicit out-of-pipeline carve-out the human chose, so what will be checked matches what the text claims.
7. **Scenarios observable.** Portuguese Gherkin, `# language: pt`, visitor-visible steps; regional variety en/pt-BR; the sampled scenarios (form errors, PDF content, local library loading) encode the round-1 decisions verbatim (20mm margins, figtree-500 for Medium, `pdf.by` eyebrow, locale-long dates, whole-entry pagination, literal-phrase highlight, click-time loading).
8. **Assets check run:** `lp-assets.mjs check` → 31 files, 18 pass / 13 fail; both new fontkit rows and the amended pdf-lib rows pass; no unlisted-file warnings in `site/assets/vendor/`. The 13 failures are exactly the pre-implementation supply list the human committed to in #017 (10 photos + pavement + poster below the 2624×656 minima, `figtree-500.ttf` missing) — not new findings; the vendor files themselves are still untracked in git (expected: the human commits them before the implementation session).

## Reviewer edits disclosed

Per gate 1's mandate to record the human's asset and open-question answers, this run wrote only what the human decided, with each edit citing memory #019: `.lp/assets.md` (2 new rows + correction of the two now-stale pdf-lib notes) and `.lp/checklist.md` (drafted-keys heading and intro, the two amended key rows, the answered open-question bullet, one C65 traceability clause naming the fontkit companion and the 1.17.1 pin). No checklist item was added, removed, reworded beyond recording those answers, or re-scoped.

## Top issues

None blocking. Carried to later gates as notes:

1. **Vendor files uncommitted.** All four `site/assets/vendor/` files and the future photo/pavement/poster/`figtree-500.ttf` replacements must be committed by the human before the implementation session (protocol §3; #017 commitment). Gate 2 re-runs `lp-assets.mjs check`.
2. **Gate 2 scope for the fontkit file.** C59's code part now reaches `fontkit.umd.min.js` too (hosted under `site/`, licence next to it, loaded only on the first Generate PDF click); check it together with pdf-lib in the entry-network review.
3. **Stale v1.1 review files remain at plain paths** (`gate2-round1..3`, `gate3-round1..2`): byte-identical archives exist in `.lp/reviews/v1.1/`; each v2.0 round will take its plain file as it goes, as #017 established for gate1-round1/2.

## Coverage gaps (gate 1, all)

- Unchanged from round 1 (and annotated in the draft): PRD lines 79, 477, 479 are process lines quoted by no R; line 445 is a lead-in whose quoted items are R280–R293. None is a build requirement.
- Favicon: none listed — PRD requires none (accepted precedent #003/#018).

## Questions asked this round (all answered)

- Drafted copy keys (19) → "Approve all as drafted".
- `pdf.panel.hint` multi-page conflict → "Rephrase without the count".
- `pdf.standfirst` variable-count conflict → "Parameterize the count".
- Assets/fontkit → answered proactively by the human in the run's opening instruction (verbatim above).
- Snapshot confirmation was answered in round 1 ("Yes, they match run-d", memory #017) and the design hash is unchanged, so it was not re-asked.
