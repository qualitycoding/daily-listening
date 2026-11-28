---
id: K-20261128T150400Z-ios-export-system-line-sender
statement: "In iOS WhatsApp exports, system lines such as the end-to-end encryption notice are written with the chat's own name in the sender position (\"[date, time] <chat name>: Messages and calls are end-to-end encrypted...\"), unlike Android, which omits the sender."
status: current
supersedes: []
tags: [subject:whatsapp-chat-export, tech:whatsapp-export, domain:listening-log, phase:verification]
applies_to_version: version-independent
source: { url: "", doi: "", title: "4.7 assumption audit of the daily-listening plan, reconciling D-009 with scripts/check-no-chat.mjs", locator: "premortem/ASSUMPTION_AUDIT.md D-009", accessed: "2026-11-28", tier: 4 }
confidence: inferred
derived_from: [C-011]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T15:04:00Z
---
Not verified against a real export in this run; G-004 sees the owner's real export.
