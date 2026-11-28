---
id: L-20261128T150300Z-url-resolution-of-repo-paths
title: Reading git ls-files paths through new URL(path, base) mis-resolves names with '#', '%XX' or quoted non-ASCII
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [tech:nodejs, tech:javascript, phase:specification, kind:tooling]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T15:03:00Z
---
## Trigger
Writing a repository-wide guard test that iterates `git ls-files` output and opens each path.
## What went wrong
The frozen hygiene tests open files with `new URL(f, root)`. The audit showed that `#` truncates the path, `%41` silently decodes to another file, and git quotes non-ASCII names unless `-z` is used.
## Correction
S-REVIEW now checks that tracked names are plain ASCII (R-067); the tests stay frozen.
## Prevention rule
In new guard tests, list files with `git ls-files -z` and open them with `path.join(fileURLToPath(root), f)`, never via URL resolution.
## Detection check
`grep -n "new URL(f" tests/` finds no new uses.
## Evidence
premortem/ASSUMPTION_AUDIT.md (TP-06)
