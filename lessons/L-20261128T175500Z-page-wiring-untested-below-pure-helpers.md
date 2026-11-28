---
id: L-20261128T175500Z-page-wiring-untested-below-pure-helpers
title: Frozen tests covered the storage helpers but not the page that used them, so a storage failure broke Refresh
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: High
tags: [phase:specification, kind:test-gap, domain:web, tech:browser-storage, applies:all]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T17:55:00Z
---
## Trigger
Specifying tests for a browser page whose behaviour is built from pure helpers (here `loadIndex` and `saveIndex`) plus glue code in the page script.
## What went wrong
T-003d proved that the helpers never throw when storage fails, but no test ran `site/app.js`. The page re-read its position from storage after every click, so with storage blocked "Pick another" did nothing. The adversarial review found it (AD-001, High), after implementation.
## Correction
Amendment 1 (D-026): a pure `createRefreshState` that keeps the index in memory, plus T-010c and T-010d, which run the page script under a minimal fake DOM with each storage failure.
## Prevention rule
When a success criterion is delivered by page glue code, freeze at least one test that executes the page script itself (a minimal fake DOM is enough, with no dependency) for each degraded condition the criterion allows; helper-level tests are not sufficient.
## Detection check
For every SC that names a page behaviour, `plan/TRACEABILITY.md` lists a test that imports or runs the page script.
## Evidence
`reviews/ADVERSARIAL_REVIEW.md` AD-001 on `impl-gen-20261128T001500Z-daily-listening`; `research/spikes/amendment-1/red-against-impl-d7a1fb7.tap`
