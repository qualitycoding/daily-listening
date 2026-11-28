---
id: L-20261128T165500Z-checkpoint-status-not-verified-after-write
title: The plan was marked READY but the checkpoint state still said BLOCKED with a pending phase
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [phase:delivery, kind:verification-gap, applies:all]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T16:55:00Z
---
## Trigger
Changing the plan's status (READY or BLOCKED) after Phase 5, or closing a phase, where the status lives in several files (plan/PLAN.md header, .checkpoints/state.json, RESUME.md).
## What went wrong
After the owner accepted R-063, the planner reported READY, but none of the edits had happened. In a chained shell command, an earlier `git rev-parse` failed and the `&&` stopped the edit script, while the later `;` commands still committed and pushed. PLAN.md, RESUME.md, the risk register and state.json all still said BLOCKED. The planner did not read the files back. The implementing agent found the mismatch.
## Correction
PLAN.md, RESUME.md, RISK_REGISTER.md and state.json were updated, read back and checked for agreement, then pushed.
## Prevention rule
Run status edits as their own command, never after a `&&` chain whose earlier parts can fail. After any status change, read back every file that records status (plan/PLAN.md header, .checkpoints/state.json status and pending, RESUME.md) and check they agree before pushing.
## Detection check
`python3 -c "import json;s=json.load(open('.checkpoints/state.json'));assert s['pending']==[] and s['status'].startswith('READY')"` passes when PLAN.md says READY.
## Evidence
Commit history of .checkpoints/state.json on the generation branch
