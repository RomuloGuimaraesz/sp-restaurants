# Review · gate 1 · round 1

- reviewer: lp-review · fresh session: yes
- inputs: docs/prd.md · sha256 00fd37b402e4f8f57d24e734f9fcae2be3a37ce0abfb5b2ab0009a26ea64d5f7, .lp/figma/design.md · sha256 a28ec21e173f231801a79e659c95a94ce2b88f0ae3346f5ffef0516e11efbe36, .lp/checklist.md
- start checks: lock taken · memory chain consistent · PRD and design hashes unchanged since the last entry
- verdict: REJECTED
- new state: CHECKLIST_REJECTED

## Top issues

1. **F24 · FAILED (design fact not faithful to the snapshot).** F24 says the `states` frame uses "`drop-shadow(0 0 4px ...)` on cards/Site link, and `0 0 8px 0` on footer options". Measured from the frame at full resolution (`.lp/screenshots/gate1-round1/`, crops of `states.png`): card focus-visible = "outline: 4px #6677CC, glow: 0 0 8px 4px #6677CC at 25%"; Site link = "outline on the link: 2px #6677CC, glow: 0 0 8px #6677CC at 25%" (no spread); footer option = "glow: 0 0 8px #6677CC at 25%" (no spread); nav and chevron = "0 0 8px 4px". Passes when: F24 (and design.md line 105's "glow parameters differ" note if the values are quoted there) state the corrected per-element values. The human has resolved Conflict 2 in favour of the PRD uniform `drop-shadow(0 0 8px 4px #6677CC40)`; C36 must drop "pending Conflict 2 resolution" and pin that value.

2. **Coverage gaps: R8, R9, R10, R22, R64, R170 are cited by no C; F31 is cited by no C.** Gate 1 requires every R to have at least one C. R64 (RF-16, the video behaviour Must) is the worst: C4 verifies its content but does not cite it. Passes when: each of these R/F ids is cited by an appropriate C (e.g. R64→C4, R9/R10/R22→C18 or a new identity/proof item, R8→C3 or C18, R170→C46 or an item recording the Q1–Q7 decisions, F31→C36).

3. **C4 · FAILED (method dishonest per protocol §5).** Marked `code`, but its criterion contains render-dependent clauses: poster appearing before the video / video not being the LCP element, the static-only frame under `prefers-reduced-motion` / `Save-Data`, and "video does not reduce logo/H1 readability". Passes when: C4 becomes `both` with a capture matrix (e.g. 390x844 · dark · en, plus a reduced-motion capture), or those clauses move into a visual/both item. The static-frame and no-button state is now specified by the human's Q2 answer.

4. **C27/C18 · the human's pt-BR copy approval and sourceUrl decision change the verbatim PRD copy deck, and the checklist must record the override.** PRD copy deck (R146–R148, R161) says "3 Estrelas / 2 Estrelas / 2 Estrelas" caps and "MICHELIN é marca de seus titulares"; the human approved pt-BR **with changes**: "3 estrelas", "2 estrelas", "1 estrela" (lowercase), "MICHELIN é uma marca de seus titulares", and MICHELIN capitalised everywhere except "Guia Michelin" in `hero.h1`. `footer.changelog` stays "Change log: {entry}" in both locales on purpose. C27 requires "present and exact" copy-deck match as drafted — under the approved edits it would FAIL a correct implementation. Likewise C18's "each sourceUrl is present or explicitly null" must be replaced by the 10 exact human-supplied URLs (checked 2026-12-18, "Do not derive URLs from a pattern"). Passes when: the checklist cites the human's decisions (per PRD line 303, the pt-BR copy was "proposta até a revisão" — this review's answers are the authority) and the criteria check the approved strings, not the pre-approval ones.

5. **C5/C12 vs RD-10 (R98): new contradiction introduced by the pause-button answer.** The human's Q2 spec gives the pause button a surface "#000000 at 7% with an 8px background blur", while RD-10/R98 and C12 say "O único desfoque é o da navegação" / "no other shadows/glows/blur besides nav blur". Passes when: the checklist records the human's decision as an explicit exception to R98 (or C12's criterion names the pause button as the second allowed blur), with the reason in memory. C5 must also gain the approved placement/size/icon/focus details (desktop: 112px from viewport edge, 16px above the tier nav; mobile: 32px from edge; 24×24 hit target; inline SVG icons; hover icon #EDEDED 150ms; focus 2px + glow; button not rendered under reduced motion/Save-Data).

## Coverage gaps (gate 1 only, list all)

- R8, R9, R10, R22, R64, R170 — no checklist item cites them (see Top issue 2).
- F31 — no checklist item cites it (2px radius on the Site-link/footer/chevron focus rings is otherwise unverified; C36 should cite it).
- `image.licensed` field from the PRD data model is not verified by any C (Q6/R6 only require visible credit). Minor — the human's asset answer notes licences come with the fonts; C18 or C20 could assert `licensed: false` matches Q6.
- C22 and C43 capture-matrix entries are descriptive ("2+ data state verified by code/data mutation (no frame)", "mobile 4G simulated metrics") rather than viewport·theme·lang tuples. Acceptable as-is but the round-2 draft should keep the convention consistent.
- No C verifies favicons; the human mentioned none. Not in the PRD, so not a gap — noted for completeness.
- Verbatim quote check: all 170 R quotes match the PRD; six differ only in markdown normalization (R10–R13 render the table `|` as `·` between ID and text; R58 and R126 drop table pipes/bold markers). Accepted as faithful.
- Scenario tags: every R and every C is covered by at least one scenario tag; no references to undefined ids.

## Item status

Statuses here rate checklist coherence (gate 1), not implementation.

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| R1–R170 quotes | — | VERIFIED | `python3` verbatim diff against `docs/prd.md` (164/170 exact; 6 markdown-normalization variants accepted) | see Coverage gaps |
| F24 | — | FAILED | `.lp/figma/frames/states.png` crops 8816:47–62, 8819:170, 8816:102: card glow is `0 0 8px 4px`, Site link `0 0 8px` — not `0 0 4px` | Top issue 1 |
| F1–F31 others | — | VERIFIED | spot-checked F1–F3, F11, F12, F18, F22, F26 vs the three page frames; arithmetic 3×426.6+2×16=1311.8; x=1392 and x=342 peeks = 48px | — |
| C4 | code | FAILED | `.lp/checklist.md:233` — code-marked with rendered-only clauses | Top issue 3 |
| C5 | both | FAILED | criterion lacks the human's approved Q2 spec; `.lp/checklist.md:234` | Top issue 5 |
| C12 | both | FAILED | "no other … blur besides nav blur" contradicts the human's pause-button 8px-blur answer; `.lp/checklist.md:241` | Top issue 5 |
| C18 | code | FAILED | sourceUrl clause outdated by the human's 10 exact URLs; `.lp/checklist.md:247` | Top issue 4 |
| C27 | both | FAILED | "exact in en and pt-BR" against the un-updated copy deck; `.lp/checklist.md:256` | Top issue 4 |
| C36 | both | FAILED (partial) | still says "pending Conflict 2 resolution"; `.lp/checklist.md:265`; also should cite F31 | Top issue 1 |
| C8, C9, C10, C11, C13, C14, C15, C16, C17, C19–C26, C28–C35, C37–C46 | — | VERIFIED | origins, criteria and methods coherent; verbatim quotes confirmed; R64 needs a citation on C4 (origin gap, criterion itself fine) | — |
| D1, D2, D3 | — | VERIFIED | reference §2/§4, §7, §5; D1 confirmed by the human | — |

## False claims (gate 2 and 3)

- n/a (gate 1)

## Questions for the user

Asked and answered in this session (recorded verbatim in the memory entry #002): snapshot confirmation (confirmed, run-c), Conflicts 1–6 (all resolved as proposed by the checklist: 1 — Figma 4px blur wins; 2 — PRD uniform focus glow wins; 3 — exact Figma gradients win; 4 — no visible middle dots; 5 — 20px H1, no CTA; 6 — PRD address verbatim both locales), open questions (pause button spec, video label "Drizzle effect background video" added, pt-BR copy approved with three changes, 10 exact sourceUrls, assets supplied by the human under `site/assets/`, dark surface #0A0A0A confirmed, single changelog entry approved, OG image supplied by the human).

## What a round-2 draft must contain

1. Correct F24 values; pin Conflict resolutions in the affected items (C6 blur 4px, C36 uniform glow, C14 Figma gradients, C30 no dots, C16 PRD address) and remove "pending" wording.
2. Cite R8, R9, R10, R22, R64, R170, F31.
3. Re-method C4 to `both` with a matrix; fold the human's Q2 spec into C5; record the pause-button blur as an explicit exception to R98/C12.
4. Update C27 and related items with the approved pt-BR strings; update C18 with the 10 exact sourceUrls (marked "do not derive from pattern"); record the asset-delivery agreement (site/assets/ file list, builder generates AVIF/WebP + poster + video ≤1.5 MB stays ≤ spec) and the single changelog entry as the data content C31 will verify.
5. Record in the checklist (or a new D/decision line) that the video is labelled with an English string "Drizzle effect background video".
