---
id: L-20261129T002456Z-deviations-missing-for-playwright-install-and-request-timeouts
title: DEVIATIONS.md missed the Playwright scratchpad install and the added request timeouts, although the substitution lesson was loaded
status: active
supersedes: []
recurrence_of: L-20261101T041900Z-log-every-substitution-in-the-commit-it-happens
occurrences: 1
severity: Medium
tags: [tech:nodejs, tech:playwright, phase:retrospective, kind:process]
recorded_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:24:56Z
---
## Trigger
An implementation session installs a tool outside the pinned manifest (here a browser test tool in a scratch directory) or adds a limit that the plan text does not contain (here a 30 second timeout on every request), and the closing diff against `plan/ENVIRONMENT.md` is left to the retrospective.
## What went wrong
`DEVIATIONS.md` has four entries (the Node binary, an escape helper module, the build-site check order, the page imports). The retrospective diff found two unlogged differences. First, Playwright was installed in the scratchpad for the adversarial review, outside the pinned manifest, and only an `EXECUTION_LOG.md` note at S-007 ("playwright module not found") hints at it. Second, the request timeouts added by the S-REVIEW fix (CR-001) appear in `reviews/CODE_REVIEW.md` and as accepted risk R-074, but not in `DEVIATIONS.md`. The workflows, `package.json` and the action pins match the plan: `.github/` and `package.json` changed only in the S-008 commit, and the independent review found the three workflows identical to Appendix W. The `EXECUTION_LOG.md` also numbers some attempts loosely (S-012 shows a note for attempt 2 before its pass row, which says attempt 1).
## Correction
Both differences are now recorded in RETROSPECTIVE.md (the tracked deliverables stay unchanged by this step).
## Prevention rule
At the end of each implementation step that touches a workflow, manifest, tool install or limit, diff against `plan/ENVIRONMENT.md` and `plan/DECISIONS.md` and add the `DEVIATIONS.md` row in the same commit; S-REVIEW repeats the diff and lists every unexplained difference as a finding.
## Detection check
`git diff <plan base>..HEAD -- .github package.json` and `grep -rn "AbortSignal" src/` each return only differences that have a matching row in `DEVIATIONS.md`.
## Evidence
DEVIATIONS.md (4 rows), EXECUTION_LOG.md S-007 row, reviews/CODE_REVIEW.md CR-001, premortem/RISK_REGISTER.md R-074.
