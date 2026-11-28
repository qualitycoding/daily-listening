# Pre-mortem round 4

- **Reviewer:** a fresh-context T2 agent.
- **Plan reviewed:** commit `02dbbd9`, with the changed texts since `7c84a07`.

## Summary

There is no new or residual High finding at expected or plausible likelihood. There are four Critical findings, all remote. The planner never accepts a Critical (4.5), so all four were mitigated.

## Findings

| Round 4 | Register | Class | Severity | Likelihood | Disposition |
|---|---|---|---|---|---|
| P4-1 | R-051 | new | Critical | remote | mitigated: name-only listings, `gh secret list`, D-023 extended, G-005 note |
| P4-2 | R-050 | residual (R-009, R-046) | Critical | remote | mitigated: `\p{Cf}` stripping, the `~` prefix, phone-digit matching, T-002p and a new fixture, spike re-run |
| P4-3 | R-049 | residual (R-041) | Critical | remote | mitigated: exemption by file name; T-008k allows only the known files (negative control k2) |
| P4-4 | R-055 | residual (R-027, R-015) | Medium | plausible | accepted |
| P4-5 | R-053 | new | Medium | remote | mitigated: answers count only from chat or the owner's login |
| P4-6 | — | new | Low | plausible | fixed: the OPERATIONS recipe was reordered in the round-3 re-read; `covers` is defined; the PR-body placeholder is fixed |
| P4-7 | R-054 | new | Low | remote | mitigated: cherry-pick rebuild; "new G-005 round" wording |
| P4-8 | R-052 | residual (Rule 16) | Critical | remote | mitigated: the review file is untrusted, relayed in a quote, never acted on |

**Restated:** R-003, R-004, R-005, R-006, R-009, R-014, R-016, R-019, R-020, R-021, R-029, R-034, R-036, R-038, R-039, R-040, R-044 and R-048.

## Hardening applied

- **Tests:**
  - new T-002p and fixture `chat-decorated.txt`;
  - T-008h, T-008j, T-008k and T-008l amended (the `BOT` set);
  - red-verified, negative controls re-run (k2 added), re-frozen at 87 tests.
- **Scripts:** `check-no-chat.mjs` and its spike.
- **Plan text:** D-009, D-023 and the R-029 rule; S-012, S-013 and G-005; G-HIST; OPERATIONS; the HANDOFF screening section.
