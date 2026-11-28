# Assumption and premise audit (4.7)

- **Auditor:** a fresh-context T2 agent with an adversarial stance.
- **Plan audited:** pass 1 at commit `5f882a5`.
- **Method:** local probes, and prototypes of every module written from the plan text only. Those prototypes passed 85 of the 87 frozen tests; T-009a and T-009b need `site/`, which does not exist yet. Web search was available, but gave titles only.

| Item | Verdict | Evidence checked | Resulting IDs |
|---|---|---|---|
| A-001 | unverifiable | no remote probe allowed | R-069 (S-000 and S-INTEGRATE probes) |
| A-002 | confirmed | C-007; chain order in prototypes | — |
| A-003 | **falsified** (wording: `contract.yml` and push/dispatch runs also use the token) | workflows in Appendix W | L-20261128T150200Z, D-025 |
| A-004 | unverifiable | no real export | G-004 (covers-range question), R-069 |
| A-005 | confirmed | time arithmetic; T-004d prototype | — |
| A-006 | confirmed | pick prototype, T-001 14/14 | — |
| A-007 | confirmed | T-003, T-004g prototype | — |
| A-008 | unverifiable (intake wording); consistent | D-015, D-022, T-008k | G-INT consent (D-022) |
| A-009 | confirmed | state.json | — |
| A-010 | confirmed | state.json | — |
| A-011 | unverifiable | as A-001 | R-069 |
| A-012 | confirmed | no notification code | — |
| A-013 | unverifiable (low stakes) | intake default | — |
| A-014 | confirmed (existence), unverifiable (rest) | state.json | R-001 |
| A-015 | as A-014 | state.json | R-001 |
| A-016 | confirmed | constants; T-001e | — |
| A-017 | confirmed | T-001c, T-005a prototypes | — |
| A-018 | **falsified** (wording: last-word artist rule, whole words, dominance) | PLAN S-004; T-002g | L-20261128T150200Z, D-025 |
| A-019 | **falsified** (fallback: cache-mode runs always commit); main premise unverifiable | simulation of two cache runs | L-20261128T150000Z, D-025, R-064 |
| A-020 | confirmed | T-001n prototype 82 to 95 ms on 2 vCPU | — |
| D-001 | confirmed | node v22.23.5; glob works; no deps | — |
| D-002 | confirmed | reachability records | — |
| D-003 | spec confirmed; live parts unverifiable | T-005 prototype 9/9 | S-010, R-069 |
| D-004 | confirmed | T-005b prototype | — |
| D-005 | unverifiable (live shape) | T-006, T-007f prototypes | S-010, R-069 |
| D-006 | confirmed | C-007 | — |
| D-007 | timing confirmed; keep-alive unverifiable; **rejected-alternative rationale falsified** | view prototype after a dropped run | L-20261128T150200Z, D-025, OPERATIONS day-50 check |
| D-008 | unverifiable | terms page title only | G-002 question 2, R-004 |
| D-009 | **falsified** (iOS system lines carry the chat name; "follows A-018"); rest confirmed | T-002 prototype 15/15; check-no-chat.mjs | L-20261128T150100Z, K-20261128T150400Z, D-025, R-065 |
| D-010 | unverifiable (live) | pins against records | G-002 smoke test, R-069 |
| D-011 | unverifiable | — | S-INTEGRATE base check |
| D-012 | confirmed (Node) | formatToParts probe | — |
| D-013 | unverifiable (redirect host); rest confirmed | CSP string; prototypes | G-002 checklist item 6, R-068 |
| D-014 | confirmed; **rejected-alternative rationale partly falsified** | T-007 prototype 11/11; BOT set equals the commit list | L-20261128T150200Z, D-025 |
| D-015 | confirmed | prototypes | — |
| D-016 | confirmed (text); enable permission unverifiable | Appendix W against T-008a to T-008g | 403 decision rule |
| D-017 | confirmed | suite and negative controls | — |
| D-018 | unverifiable | — | G-002 checklist |
| D-019 | confirmed | no deps; one engine | — |
| D-020 | confirmed | T-001e determinism; T-007a | — |
| D-021 | unverifiable | docs titles only | S-INTEGRATE |
| D-022 | confirmed | variables unmasked; error paths contain the username | — |
| D-023 | confirmed | `git cat-file -e` exit codes | — |
| D-024 | confirmed | COLD_READ.md | — |
| C-005 | unverifiable | — | R-003, S-010 |
| C-006 | unverifiable | — | R-004 |
| C-008 | unverifiable | — | R-005, OPERATIONS day-50 check |
| C-013 | confirmed (figure) | several page titles | — |
| C-016 | unverifiable | — | R-006, S-010 |
| C-022 | unverifiable | — | R-033, OPERATIONS day-50 check |
| C-023 | unverifiable (harmless) | — | footer |
| TP-01 | confirmed | test glob runs | — |
| TP-02 | confirmed | Response and Headers probe | — |
| TP-03 | confirmed | execFileSync URL cwd; recursive readdirSync | — |
| TP-04 | confirmed (local) | London Intl spike | — |
| TP-05 | confirmed | FNV-1a values computed | — |
| TP-06 | **falsified in general** (`#`, `%XX` and quoted names) | scratch repository | L-20261128T150300Z, K-20261128T150500Z, R-067 |
| TP-07 | confirmed | BOT set equals D-014 and Appendix W | — |
| TP-08 | unverifiable; partly falsified (iOS system-line form missing) | fixtures | R-065, G-004 |
| TP-09 | unverifiable | — | S-010 |
| TP-10 | confirmed | T-001n time | — |
| TP-11 | confirmed (record); pin currency unverifiable | Appendix W 12/12 | S-000 pin re-check (R-069) |
| TP-12 | confirmed | git check-ignore | — |
| TP-13 | confirmed | 85 of 87 satisfiable by prototypes; T-009a and T-009b need `site/` | — |

**Extra finding:** no test covered the `picks.json` entry for a cache-then-live day. T-007c was amended (R-066).

**Totals for pass 1:** 6 falsified (A-003, A-018, A-019, D-009, TP-06, and the D-007/D-014 rationales counted together), 21 unverifiable (each mapped to a mitigation), and the rest confirmed.

**Iteration:** the falsified items led to D-025. Pass 2 re-audits the changed set.

## Pass 2 (changed set)

A fresh agent re-audited the changed set, cold-read it and ran a pre-mortem on it.

**Re-audit verdicts:**
- A-003, A-019 (including `paths-ignore` semantics from the GitHub workflow-syntax page), D-007, the T-007c amendment, the S-000 pin re-check and the S-REVIEW file-name rule: confirmed.
- A-018: confirmed, with a wording mismatch that has now been aligned.
- D-014 rationale: falsified in its wording (keep-alive and day count); corrected.
- D-009 system-message rule: unverifiable; narrowed to lines starting with the encryption notice, with two passes and `sender: null`.
- G-004 question 1: falsified as a check; reworded.
- Day-50 check: given a command.

**Pre-mortem:**
- One High finding (borderline Medium): after D-025, a D-020 fix merge starts no run. D-020 and OPERATIONS now dispatch a regeneration.
- No Critical findings.

**Iteration:** these amendments are wording and procedure only, with no test change. A third audit pass (the bound is 3) was not run; the residual is recorded as R-070.
