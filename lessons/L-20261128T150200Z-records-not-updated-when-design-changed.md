---
id: L-20261128T150200Z-records-not-updated-when-design-changed
title: Assumption and decision text lagged behind design changes made in later phases
status: active
supersedes: []
recurrence_of: null
occurrences: 4
severity: Low
tags: [phase:specification, kind:wrong-assumption, applies:all]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T15:02:00Z
---
## Trigger
Changing behaviour during cold read or pre-mortem hardening (new triggers, new matching rules, a lookahead) without revisiting the assumption and rejected-alternative text written earlier.
## What went wrong
The 4.7 audit falsified four records whose wording no longer matched the design: A-003 (token users), A-018 (matching rule), and the rejected-alternative reasons in D-007 and D-014 (which ignored the 7-day lookahead).
## Correction
All four were reworded to match the design (D-025).
## Prevention rule
After each hardening round, grep the assumption and decision tables for every identifier the round changed and re-read those rows, including the rejected-alternative column.
## Detection check
For each changed decision or test in a round's log, the rows citing it in plan/ASSUMPTIONS.md and plan/DECISIONS.md were edited in the same commit or are listed as checked.
## Evidence
premortem/ASSUMPTION_AUDIT.md (A-003, A-018, D-007, D-014)
