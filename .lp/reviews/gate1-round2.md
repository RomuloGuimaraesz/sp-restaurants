# Review · gate 1 · round 2

- reviewer: lp-review · fresh session: yes
- inputs: docs/prd.md · sha256 00fd37b402e4f8f57d24e734f9fcae2be3a37ce0abfb5b2ab0009a26ea64d5f7, .lp/figma/design.md · sha256 a28ec21e173f231801a79e659c95a94ce2b88f0ae3346f5ffef0516e11efbe36 (verified by state check; hash read from header), .lp/checklist.md (round 2 draft), .lp/acceptance.feature (41 scenarios)
- start checks: lock taken · memory chain consistent (3 entries, state CHECKLIST_DRAFTED) · PRD and design hashes unchanged since the last entry
- verdict: REJECTED — round 2, so the new state is ESCALATED per protocol §8
- new state: ESCALATED

## Round-1 issues — re-verified status

All five round-1 top issues were independently re-checked against the sources, not against memory #003's claims:

1. **F24 · FIXED.** The corrected per-element values match `states.png` captions read at native resolution this session: tier-nav focus-visible "outline: 4px #6677CC, glow: 0 0 8px 4px #6677CC at 25%"; card focus-visible "outline: 4px …, glow: 0 0 8px 4px …"; chevron "outline: 4px …, glow: 0 0 8px 4px …"; Site link "outline on the link: 2px …, glow: 0 0 8px #6677CC at 25%" (no spread); footer option "outline on the option: 2px …, glow: 0 0 8px …" (no spread). Corroborated by the round-1 crops in `.lp/screenshots/gate1-round1/`. C36 pins the human-approved uniform glow `drop-shadow(0 0 8px 4px #6677CC40)`, keeps per-element outline widths, cites F31, and no longer says "pending". C6 (4px), C14 (exact gradients), C30 (no dots), C16 (verbatim address) pin their resolutions; no "pending / as drafted / TBD" wording remains in the checklist or feature (grep clean).
2. **Coverage gaps · CLOSED.** Script check: all 170 R ids cited by ≥1 C (R64→C4, R8/R10/R22→C18+C47, R9/R21→C47, R170→C48), F31→C36, all 31 F and 3 D cited; every C cites ≥1 R/F/D (no scope creep); all 170 R and all 48 C appear in ≥1 scenario tag; no tag references an undefined id.
3. **C4 method · FIXED.** Now `both` with a matrix including a `prefers-reduced-motion`/`Save-Data` static-frame capture; the human Q2 static-frame + no-button rule is folded in; R64 cited.
4. **C27/C18 data/copy · FIXED.** C18's 10 `sourceUrl` values are set-equal to the human list in memory #002 (script diff: 0 extra, 0 missing; "do not derive" recorded); `image.licensed: false` asserted (C18/C48/dataset scenario). C27 pins the approved pt-BR strings ("3 estrelas", "2 estrelas", "1 estrela", new disclaimer wording, Guia-Michelin-vs-MICHELIN rule, `footer.changelog` both locales, new `video.label`). C31 pins the approved single changelog entry verbatim. Asset-delivery agreement recorded in Decisions.
5. **C5/C12 vs RD-10 · FIXED.** C5 carries the full human Q2 spec (placement 112px/32px, 24×24 size+hit target, `#000000` 7% + 8px blur, SVG icon geometry, hover/focus, second tab stop, not rendered under RM/Save-Data). The 8px blur is recorded as the explicit second blur exception to R98 (Conflict 8) in C12 and C5.

## Top issues

1. **C44 · FAILED (verification method dishonest — the blocking finding).** `.lp/checklist.md:293`. Origin R138/R139/R101; method `code`, matrix `—`. The criterion states "layout and features work in the last two versions of Chrome, Edge, Firefox, Safari and iOS Safari 17+, from 360 to 1920px **without horizontal overflow** or broken controls; progressive enhancement **keeps content readable if JS fails**". Protocol §5 lists overflow as a rendered-only fact — the skill's gate 1 check 6 names it verbatim ("Anything that depends on rendering (contrast over images, overflow, text expansion, theme appearance) must be visual or both, with a capture matrix"). This is the same defect class round 1 rejected C4 for (issue 3). Consequence: as `code`, gate 2 can only "pass" C44 by reading the source, which can never produce evidence for overflow or no-JS readability — either a pass without evidence or a NOT_VERIFIED that should never have been a code item. Worse, the edge widths 360px and 1920px (RNF-03, RD-13) appear in no other item's capture matrix — C27 covers "360 to 1920px" text clipping as `both` but its matrix only captures 1440 and 390 — so under the current labeling nobody ever measures those edges. The cross-browser clause is also not checkable by any gate of this pipeline (check 5): the visual review has one browser. Passes when: C44 splits — the `code` part keeps "vanilla HTML/CSS/JS, no framework, files under site/"; the overflow / broken-controls / readable-without-JS clauses move to a `both` item with a matrix that includes at least 360x844 · dark · pt-BR and 1920x1080 · dark · en (longest-expansion locale at the narrow edge, widest edge check), or those clauses are added to C27's criterion and matrix; and the multi-browser clause is recorded as delegated/out-of-pipeline with the reason in memory, so the delivery says it was not verified rather than pretending it was.
2. **C25 · MINOR (rendered-dependent clauses under a `code` label).** `.lp/checklist.md:274`. "keyboard operable" and "position … updates when the page/card changes" are runtime behaviors, not static source facts; the accessible names/`aria-live` markup is genuinely `code`. Not independently blocking because C33 (`both`) exercises the same behaviors, but the round-2 fix for issue 1 should either move the dynamic clauses into C33's criterion or state in C25 that the update behavior is verified via C33.
3. **C27/C30 reconciliation · NOTE.** `footer.language` = "English · Português" and `footer.theme` = "System · Dark · Light" must "match the copy deck exactly" (C27) while Conflict 4 forbids rendering the middle dots (C30). Both are resolvable from the Decisions line, but an independent verifier could read C27 as requiring the literal dotted strings in translation files and C30 as forbidding them in the DOM. A half-sentence in C27 ("the selector rows are lists of option labels, not rendered strings — see Conflict 4") removes the ambiguity.
4. **PRD change-table wording vs F8 · NOTE.** PRD §Mudanças line 353 says "Faixa #B02525 5px" while the hero band is 10px (F8, RD-02 context, `design.md:100`) and 5px is the tab indicator. The R rows correctly quote the normative sections instead, but one line in C2 ("10px hero band per F8; 5px belongs to the selected-tab indicator per F10") prevents a gate-2 misread.

## Coverage gaps (gate 1 only, list all)

- none. Round-1 gaps (R8/R9/R10/R22/R64/R170, F31, `image.licensed`) are all closed — verified by script, not by memory. C22 and C43 matrices now use viewport·theme·lang tuples as agreed.

## Checks that pass (with evidence)

- **R faithfulness:** all 170 R quotes found verbatim in `docs/prd.md` by script (whitespace/markdown-escape normalization; R4's parenthetical and R58's escaped quote inspected line-by-line). Nothing merged or reinterpreted; PRD sections map 1:1 onto R ranges Q1–Q7 (R1–R7), resumo/metas (R8–R20), escopo (R21–R32), fontes/conteúdo/dados (R33–R51), RF (R52–R67), RD-01/02/07/08–13 (R68–R101), estados/tabulação (R102–R114), a11y (R115–R134), RNF (R135–R142), copy deck (R143–R164), critérios de lançamento (R165–R170).
- **F faithfulness:** F24 verified (above). Spot-checks beyond it, against `design.md` lines and the four frame PNGs: F1/F2/F3 (PNG sizes 1440×1736, 1440×1736, 390×1736; backgrounds `#000000`/`#FAFAFA`; 64/16px insets and 16px gaps; mobile nav 3-tab row at header bottom), F4/F5 (desktop 328px header, 49px nav; mobile stacked brand-hero), F6–F8 (wordmark gradient, 20px H1, `#B02525` band behind the whole phrase), F9/F10 (nav scrim/dividers; selected rule + 5px indicator "halfway sitted", states caption), F12 (card widths 1312/358/426.6/310; 426.6×3+16×2=1311.8), F18 (next-card peek x=1392 @1440 and x=342 @390), F19 (chevron 64px flush right, hover 4px/200ms, Next hidden last card), F22 (footer rows language→theme→disclaimer→changelog; y=216/234), F26 (light frame: header/card copy stays `#EDEDED`/`#A1A1A1` over dark media; footer light tokens), F30 (disclaimer 2-line desktop / 3-line mobile), F31 (2px ring radii). `design.md` "Not drawn" lists every theme/viewport/lang combination with no frame and its fallback source. ✓
- **Defaults:** D1 (§2/§4, human-confirmed `#0A0A0A`), D2 (§7), D3 (§5) — citations valid, no contradiction with PRD or snapshot.
- **Conflicts and questions:** Conflicts 1–9 each record a human resolution; all wordings match the verbatim answers in memory #002 (checked line by line); PRD's own Q1–Q7 answered in-PRD and applied; snapshot confirmed ("Yes, they match run-c"); Open questions: none. `design.md` still says "confirmed by the human: pending" internally, which is correct — the file is hash-locked; the confirmation lives in #002 and the Decisions section.
- **Criteria checkable:** vague-word scan (modern/clean/premium/…) found none in C criteria; C47's "high-end gallery" is backed by enumerable specifics (328px photo cards, single accent scope, progressive disclosure, 10 restaurants, personal-selection framing).
- **Methods:** every `both`/`visual` item has a viewport·theme·lang matrix with frame/no-frame annotations (107 declared combos); C46 carries the PRD's 4-combination × 2-viewport matrix (8 captures). All other `code` items (C8, C11, C13, C17–C20, C25*, C26, C38–C42, C44✗) hold source-readable claims except as flagged in issues 1–2.
- **Scenarios:** 41, in the PRD's language (pt), observable Given/When/Then for a visitor or AT user; no implementation vocabulary; all tagged with defined ids.

## Item status

| ID | Method | Status | Evidence | Note |
| --- | --- | --- | --- | --- |
| R1–R170 | — | VERIFIED | verbatim-diff script vs `docs/prd.md` (170/170 after escape/whitespace normalization) | — |
| F1–F31 | — | VERIFIED | F24 + 14 values re-read this session against `design.md` and the four PNGs | — |
| D1–D3 | — | VERIFIED | design-reference §2/§4, §7, §5 | — |
| C1–C3, C5–C43, C45–C48 | — | VERIFIED | origins, criteria, methods, matrices coherent; round-1 fixes confirmed in text | C25 dynamic clauses — see issue 2 |
| C44 | code | FAILED | `.lp/checklist.md:293` — rendered-only clauses (overflow 360–1920px; readable without JS) under a `code` label, matrix `—` | issue 1 — blocking |
| C46 | visual | VERIFIED | 8-capture matrix matches PRD release criterion 3 | — |

## False claims (gate 2 and 3)

- none in gate 1 scope; #003's five fix claims all verified true. C44 was not a round-1 issue, so its miss is not a false claim.

## Questions for the user

- The gate 1 round limit is reached with one blocking defect (C44 method labeling) in an otherwise coherent draft. Per protocol §6 the next state is whatever the human names, quoting their decision — see the run summary for the options.
