---
id: L-20261128T150000Z-fallback-argument-not-checked-in-degraded-mode
title: A "the loop stops after one run" fallback held in the normal path but not in the degraded (cache) path
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [tech:github-actions, phase:specification, kind:wrong-assumption]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T15:00:00Z
---
## Trigger
Justifying that a self-triggering workflow (a job that commits and is triggered by pushes) cannot loop, by pointing at an idempotency check.
## What went wrong
A-019 argued that a bot push would at worst cause one extra run, because the second run finds the data fresh. In cache mode the fresh check fails by design and every run rewrites a timestamp, so each run would commit again. The 4.7 audit falsified it with a prototype.
## Correction
The push trigger now ignores the bot-written paths (`paths-ignore`), independent of the idempotency argument (D-025).
## Prevention rule
When arguing that a self-triggering job terminates, check the argument in every mode the job has (normal, degraded, error), and prefer a structural guard (trigger filters) over an idempotency argument.
## Detection check
Every workflow that commits to a branch it is triggered by has a `paths-ignore` or `paths` filter excluding what it commits.
## Evidence
premortem/ASSUMPTION_AUDIT.md (A-019)
