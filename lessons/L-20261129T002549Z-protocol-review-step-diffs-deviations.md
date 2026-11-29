---
id: L-20261129T002549Z-protocol-review-step-diffs-deviations
title: Protocol proposal, S-REVIEW repeats the deviations diff so a missing entry is found while the step can still fix it
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [phase:retrospective, kind:protocol, kind:process]
recorded_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:25:49Z
---
## Trigger
The only deviations diff is in the retrospective, after the code is delivered.
## What went wrong
The retrospective diff (question 1a) found two unlogged differences, the Playwright install and the request timeouts, after the whole run was done. A lesson about logging substitutions had been loaded at the start and still did not prevent it (see L-20261129T002456Z-deviations-missing-for-playwright-install-and-request-timeouts).
## Correction
Proposed wording for the code-review step.
## Prevention rule
The S-REVIEW checklist includes item "diff workflows, manifests and tool installs against `plan/ENVIRONMENT.md`; every unexplained difference is a finding".
## Detection check
`reviews/CODE_REVIEW.md` has a row for this diff in its checks table.
## Evidence
Protocol performance table, row "Implementation halts, amendments and DEVIATIONS.md entries" (4 entries, 2 more found at the retrospective); reviews/CODE_REVIEW.md checks table (no deviations-diff row).
