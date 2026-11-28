---
id: L-20261128T020500Z-lookahead-missed-days-not-seeded
title: A rolling-schedule spec forgot that days shown but never recorded still count as used
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: High
tags: [domain:music-collection, tech:javascript, phase:specification, kind:verification-gap]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T02:05:00Z
---
## Trigger
Specifying a "no repeats" chooser that publishes a lookahead window and records history only when a run happens, so that runs can be missed.
## What went wrong
The pick algorithm seeded its last-picked map only from recorded picks. Days shown from the lookahead during missed runs were recorded afterwards but not counted, so their albums could be chosen again within days. The frozen tests did not cover it (T-007j stopped short of the affected dates). A cold-read agent found it with a prototype.
## Correction
The spec now seeds last-picked from previous-schedule days before the start date that have no recorded pick; new frozen test T-001o; a prototype in research/spikes/pick-prototype shows that the corrected spec passes every T-001 test and the old one fails T-001o.
## Prevention rule
For any stateful selection algorithm, prototype the spec against its frozen tests during planning and include a test that skips runs and checks the invariant across the next full window.
## Detection check
research/spikes/pick-prototype/run.out exists and shows the corrected spec green and the negative variant failing.
## Evidence
research/spikes/pick-prototype/run.out; tests/t001-pick.test.mjs (T-001o)
