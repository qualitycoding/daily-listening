---
id: L-20261128T210500Z-precondition-in-and-list-ignored-by-set-e
title: A pre-push check in an && list failed silently under set -e, and the push ran without its precondition
status: active
supersedes: []
recurrence_of: L-20261128T165500Z-checkpoint-status-not-verified-after-write
occurrences: 1
severity: Medium
tags: [phase:delivery, kind:verification-gap, tech:bash, tech:git, applies:all]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T21:05:00Z
---
## Trigger
Guarding a state-changing command (push, commit, publish) with a check in the same shell script.
## What went wrong
Before pushing amendment 1, the planner wrote `test "$(git rev-parse origin/<branch>)" = <sha> && echo "remote unchanged"` in a `set -euo pipefail` script. The clone has no fetch refspec, so `origin/<branch>` did not exist; `git rev-parse` echoed its argument, the test failed, and nothing was printed. `set -e` does not stop on a failure inside an `&&` list, so the push ran. The push was a fast-forward and the remote was in fact unchanged, so no harm followed, but the precondition was not checked. The `verify-before-reporting` skill had been written in the same run but was not loaded; it was followed from memory, and it did not yet cover this case.
## Correction
The remote state was verified after the push (`verify_remote.sh`, 11 checks), and the skill was amended in qualitycoding/skills at c4c3fe4: load it before the first state-changing command; `set -e` ignores failures in `&&` lists; preconditions are hard gates; `git rev-parse --verify --quiet`; fetch with an explicit refspec.
## Prevention rule
Load `verify-before-reporting` before the first state-changing command of a task. Write every precondition as `if ! check; then exit 1; fi`, or run it as its own command and read the output before the next one; never as `check && echo ok`.
## Detection check
`grep -nE '&& *echo' <script>` finds no check guarding a later state change, and every `git rev-parse` used in a comparison has `--verify --quiet`.
## Evidence
qualitycoding/skills commit c4c3fe4; this branch's commit 4f02cba (the push the check did not guard)
