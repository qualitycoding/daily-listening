# Pre-mortem round 3

- **Reviewer:** a fresh-context T2 agent.
- **Plan reviewed:** commit `7c84a07`, with the changed texts since `c8fd93c`.

## Incident report (summary)

- **Launch stalled.** `DEPLOY_ENABLED` was created as an environment variable, which the build job cannot see, so the settings rounds looped.
- **Review halted.** A literal S-REVIEW clock check halted the run against frozen tests.
- **History drifted.** A re-import from a phone with dotted dates silently imported nothing.
- **Remaining gaps:**
  - the logging and status-text mitigations had no tests;
  - binary files bypassed the chat checks;
  - the leak remedy was incomplete.

## Findings

| Round 3 | Register | Class | Severity | Likelihood | Disposition |
|---|---|---|---|---|---|
| F-1 | R-047 | new | High | plausible | mitigated |
| F-2 | R-041 | residual (R-030) | High | remote | mitigated (T-008h and T-008j amended) |
| F-3 | R-027 (row amended in the register) | residual (R-027) | High | remote | mitigated (T-009b asserts `lateDays` and `collectionAgeDays` in app.js) |
| F-4 | R-042 | residual (R-028) | Critical | remote | mitigated (T-002l amended) |
| F-5 | R-043 | residual (R-029) | Critical | remote | mitigated |
| F-6 | R-040 | new | Medium | plausible | mitigated (T-002o) |
| F-7 | R-044 | new | High | plausible | mitigated |
| F-8 | — | new | Low | expected | already fixed by the D-024 re-read: the OPERATIONS check now runs after `git add` |
| F-9 | R-045 | new | Medium | plausible | mitigated |
| F-10 | — | new | Low | plausible | already fixed by the D-024 re-read ("any file other than the git-ignored review file") |
| F-11 | — | new | Low | expected | fixed: `research/spikes/check-no-chat-spike.sh` regenerates the output, including the group-name false positive |
| F-12 | R-046 | residual (R-009) | Critical | remote | mitigated |
| F-13 | R-048 | new | Low | expected | accepted |

**Restated:** R-003, R-004, R-005, R-006, R-007, R-014, R-016, R-020, R-021, R-024, R-025, R-032, R-033, R-034, R-036, R-038 and R-039.

## Hardening applied

- **Tests, through Phase 2:**
  - new T-002o;
  - amended T-002l, T-008h, T-008j and T-009b;
  - red-verified, negative controls re-run (the h and j plants moved out of `data/`), re-frozen at 86 tests.
- **Script and spike:** the `check-no-chat.mjs` binary check, with its spike generator.
- **Plan text:** D-009, D-020 and the R-029 rule; G-002 question 1 and settings rounds (at most one); G-HIST purge text; S-013 variable listing; S-REVIEW exceptions; the OPERATIONS count check.
