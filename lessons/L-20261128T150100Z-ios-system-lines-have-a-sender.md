---
id: L-20261128T150100Z-ios-system-lines-have-a-sender
title: The parser spec assumed system lines have no sender, but iOS exports write the chat's name as sender
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [tech:whatsapp-export, domain:listening-log, phase:specification, kind:wrong-assumption]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T15:01:00Z
---
## Trigger
Specifying how to recognise system messages in a chat export.
## What went wrong
D-009 said a header line without `Sender:` is a system message, while the containment script written later in the same plan already treated the iOS chat name as a sender of system lines. The 4.7 audit found the contradiction.
## Correction
D-009: the sender of the end-to-end encryption notice is the chat name, and its messages are system messages.
## Prevention rule
When two artefacts in one plan model the same external format, reconcile them in one decision and cite it from both.
## Detection check
`grep -n "system message" plan/DECISIONS.md scripts/*.mjs` gives one consistent rule.
## Evidence
premortem/ASSUMPTION_AUDIT.md (D-009)
