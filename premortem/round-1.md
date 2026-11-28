# Pre-mortem round 1

- **Reviewer:** a fresh-context T2 agent that did not write the plan.
- **Plan reviewed:** commit `cd19cc1`.

## Incident report (mid-2027, summary in the planner's words)

- **What was exposed.** The chat's unmatched messages were written into the public G-004 gate record. The full Discogs collection was public, although A-008 said it would not be.
- **What degraded.**
  - Cover Art Archive images never showed, because the CSP did not allow apex `archive.org`.
  - Albums chosen with Refresh came back within weeks.
- **What broke.** A ruleset on `main` made the daily data push fail. The site still deployed uncommitted state, and albums began to repeat.
- **Why nobody noticed.** Failure e-mails went to the account that pushed `main`.

## Findings

All 17 findings are new: 15 from the simulation, plus R-017 and R-018, which came from reviewing the texts amended in cold-read pass 5 (R-008).

| ID | Severity | Likelihood | Disposition |
|---|---|---|---|
| R-009 | Critical | plausible | mitigated |
| R-010 | Critical | plausible | mitigated |
| R-011 | Critical | remote | mitigated |
| R-012 | Medium | expected | mitigated |
| R-013 | High | plausible | mitigated |
| R-014 | Medium | expected | accepted |
| R-015 | High | plausible | mitigated |
| R-016 | Medium | plausible | mitigated (residual of R-005) |
| R-017 | Medium | plausible | mitigated |
| R-018 | Medium | plausible | mitigated |
| R-019 | Medium | plausible | mitigated |
| R-020 | High | remote | mitigated |
| R-021 | Medium | plausible | accepted |
| R-022 | Medium | remote | mitigated |
| R-023 | Critical | remote | mitigated |
| R-024 | Low | plausible | accepted |
| R-025 | Low | plausible | accepted |

## Restated

R-003, R-004, R-006 and R-007. For R-007, the keep-alive step now runs even when Test fails.

## Hardening applied (4.4)

- **Tests, through Phase 2:** T-004k (lateness) and T-008l (chat-line and token guard) were added, and T-008f was extended with the commit gate. All were red-verified; T-008l is a guard with a negative control. The suite was re-frozen at 84 tests.
- **Script:** `scripts/check-no-chat.mjs` (spike `research/spikes/check-no-chat.out`).
- **Decisions:** D-022 (publication consent), D-023 (gate screening), D-024 (cold-read re-runs).
- **Gate questions:** G-INT question 2 (consent), G-002 question 4 (notification owner) and checklist item 6.
- **Rule changes:** the S-010, S-013 and S-KNOW rules.

The 4.4 cold-read re-run follows under D-024.
