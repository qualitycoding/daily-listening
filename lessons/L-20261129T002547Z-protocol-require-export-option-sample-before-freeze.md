---
id: L-20261129T002547Z-protocol-require-export-option-sample-before-freeze
title: Protocol proposal, require a real sample or an option-level gate question for every assumption about a user-supplied export
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [tech:whatsapp-export, phase:planning, kind:protocol]
recorded_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:25:47Z
---
## Trigger
Phase 2B or 4.7 records an assumption about the contents of a file the owner will supply later, with the note that no sample was available.
## What went wrong
A-004 and A-018 were recorded as unverifiable ("no real export") and mapped to gate G-004, whose questions asked only about match counts. That caught the problem, but after the first import, and the cost was a second gate round. The assumption audit gave 23 unverifiable verdicts in all; this one was the only one whose failure changed the delivered result (45 matches against 909).
## Correction
Proposed wording for the protocol's assumption-audit step.
## Prevention rule
In the assumption audit (4.7), an assumption about the contents of an owner-supplied file may be marked `unverifiable` only if the gate that closes it asks about the option that produces the content (for example the export setting), and the plan's owner-facing instructions name that option.
## Detection check
Each `unverifiable` row of `premortem/ASSUMPTION_AUDIT.md` that concerns a supplied file points to a gate question naming the producing option.
## Evidence
Protocol performance table (RETROSPECTIVE.md), rows "Assumption-audit verdicts" (23 unverifiable) and "Rounds at each gate" (G-004: 2 rounds); GATE-G-004.md and GATE-G-004-r2.md.
