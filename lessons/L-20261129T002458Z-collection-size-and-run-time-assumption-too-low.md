---
id: L-20261129T002458Z-collection-size-and-run-time-assumption-too-low
title: The plan assumed a collection of up to 10,000 albums and a two-minute fetch; the real one has 15,495 albums and the first Daily run took about 13 minutes
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [tech:github-actions, phase:planning, kind:wrong-assumption]
recorded_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:24:58Z
---
## Trigger
A plan states a scale ("up to N items", "under M minutes") from the documented rate limit alone, without asking the owner for the real size, and the first live run is a blocking step.
## What went wrong
`plan/ASSUMPTIONS.md` (performance and scale) said up to 10,000 items, 100 pages, under 2 minutes. The collection holds 15,495 albums. The contract check (a fetch of every page) ran 5 minutes 13 seconds, and the first Daily run on `main` took 13 minutes 11 seconds, because it fetches every page and spaces MusicBrainz lookups 1.1 seconds apart. Nothing failed, but the daily workflow has no `timeout-minutes` (accepted as R-074), and S-INTEGRATE's wait for the first run was much longer than the plan implied. The two later dispatched Daily runs (the deploy run and the rollback rehearsal) took 39 and 34 seconds.
## Correction
None needed in code. The runs were green; the figures are recorded here and in the knowledge items.
## Prevention rule
At intake, ask the owner for the size of any collection the job will read, derive the run time from it at the documented request spacing, and state the result in the plan with a `timeout-minutes` value set from that figure.
## Detection check
`grep -n "timeout-minutes" .github/workflows/*.yml` prints one line per job, and the plan's scale assumption quotes the owner's figure.
## Evidence
EXECUTION_LOG.md rows S-INTEGRATE and S-010, `gh run list` (Daily run 46199952161: 13m11s; Contract run 46201172912: 5m13s), plan/ASSUMPTIONS.md.
