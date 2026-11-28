---
id: L-20261128T014500Z-planted-secret-in-negative-control
title: A negative-control script for a secret scanner contained a literal fake token and tripped the scanner itself
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: High
tags: [tech:github-actions, phase:verification, kind:verification-gap, applies:all]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T01:45:00Z
---
## Trigger
Writing a script or fixture that plants a violation (a fake credential, a forbidden pattern) to prove that a repository-wide scanner can fail.
## What went wrong
`research/spikes/guard-negative-controls.sh` contained the literal string a secret scan matches, so the tracked script made guard T-008j fail on the branch, contradicting the plan's "exactly 4 guard tests pass" and S-008's "all green". The mechanical cold read caught it.
## Correction
The script now builds the fake token at run time from concatenated parts, so no tracked file contains the pattern; red verification was re-run.
## Prevention rule
Never write a literal that matches a repository scanner's pattern into a tracked file; assemble planted violations at run time, and re-run the full suite after adding any negative-control script.
## Detection check
`node --test "tests/*.test.mjs"` on the branch shows the expected number of passing guard tests after any change under research/spikes/.
## Evidence
research/spikes/guard-negative-controls.sh; research/spikes/red-run.out
