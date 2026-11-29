---
id: L-20261128T012000Z-node-test-directory-argument
title: "\"node --test tests/\" fails on Node 22 because a directory argument is treated as a module path"
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [tech:nodejs, tech:javascript, phase:specification, kind:tooling]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T01:20:00Z
---
## Trigger
Writing an npm script or CI step that runs the built-in Node test runner over a folder of tests.
## What went wrong
The first red-verification run used `node --test tests/`. On Node 22.23.5 the runner tried to load `/…/tests` as a module (MODULE_NOT_FOUND) and reported one failing pseudo-test, which hides whether the real tests ran.
## Correction
Changed the command to `node --test "tests/*.test.mjs"` (quoted glob, expanded by Node's runner) and re-ran: 78 tests reported.
## Prevention rule
Run Node's test runner with an explicit quoted glob of test files, and check that the reported test count equals the number of test cases written before accepting a red or green run.
## Detection check
The run output's `# tests N` line equals the count of `test(` calls in the test files (`grep -c "^test(" tests/*.test.mjs`).
## Evidence
research/spikes/red-run.out (second run); commit history of package.json
