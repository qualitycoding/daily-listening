# Pre-mortem round 2

- **Reviewer:** a fresh-context T2 agent.
- **Plan reviewed:** commit `c8fd93c`, which includes the R-026 texts.

## Incident report (summary)

- **Launch stalled.** The site launched a week late because the G-002 settings question had no allowed response.
- **Collection frozen.** A regenerated Discogs token froze the collection for four months. The page looked healthy, because lateness was computed from the schedule date.
- **Chat leaked.** A monthly re-import leaked chat lines into a pull-request body.
- **Rollback stalled.** A data rollback stalled on the fix-path list and on merge conflicts.
- **Daily data stopped.** From June 2027, real-clock tests turned the daily job red.

## Findings

R-026 is closed: its faulty texts became the findings below.

| Proposed | Register | Class | Severity | Likelihood | Disposition |
|---|---|---|---|---|---|
| N-1 | R-027 | residual (R-021, R-016) | High | plausible | mitigated: T-004l, T-007c amended, `collectionFetchedAt` |
| N-2 | R-028 | residual (R-009) | Critical | plausible | mitigated: messages go only to the review file; OPERATIONS containment |
| N-3 | R-029 | residual (R-011, R-009) | Critical | remote | mitigated: answer in chat only; leak decision rule |
| N-4 | R-030 | new | High | plausible | mitigated: fixed clock in T-002m and T-002n; T-008l skips bot data; S-REVIEW check |
| N-5 | R-031 | residual (R-018) | High | plausible | mitigated: G-002 settings rounds |
| N-6 | R-032 | residual (R-019) | Medium | expected | mitigated |
| N-7 | R-033 | — | Medium | remote | speculative (no verified failure path); recorded |
| N-8 | R-034 | residual (R-025) | Medium | plausible | accepted |
| N-9 | R-035 | new | Low (re-rated with evidence: a Discogs username is a public profile handle) | expected | mitigated: consent text |
| N-10 | R-036 | new | Low | expected | mitigated: script fixed, spike re-run |
| N-11 | R-037 | new | Low | remote | mitigated |
| N-12 | R-038 | new | Low | remote | accepted |
| N-13 | R-039 | new | Low | expected | accepted |

N-9 was proposed as "Critical by the rubric's letter". The planner rates it Low. The evidence is that a Discogs username is the public handle in the profile URL (`discogs.com/user/<name>`), so printing it discloses nothing beyond what that public URL already shows. This is recorded in R-035.

## Hardening applied

- **Tests, through Phase 2:**
  - new T-004l;
  - amended T-002m (fixed clock, keeps old entries), T-002n (fixed clock), T-007c (`collectionFetchedAt`, cache not rewritten) and T-008l (skips `data/` and `site/data/`);
  - all red-verified; the T-008l negative control was moved to a tracked root file and re-run;
  - the suite was re-frozen at 85 tests.
- **Interfaces:** the JSDoc of `viewModel` and `importChat`.
- **Decisions:** D-009, D-015 and D-022, plus one new decision rule.
- **Gates:** G-002 settings rounds, and chat-only answers at G-004 and G-005.
- **Operations and handoff:** the OPERATIONS re-import recipe; HANDOFF fix paths and the `merge` note; the S-REVIEW clock check.
