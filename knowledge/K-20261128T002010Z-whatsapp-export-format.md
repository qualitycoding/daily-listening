---
id: K-20261128T002010Z-whatsapp-export-format
statement: "WhatsApp 'Export chat' writes a UTF-8 text file with one header per message: iOS '[DD/MM/YYYY, HH:MM:SS] Name: text', Android 'DD/MM/YYYY, HH:MM - Name: text'; date order and 12/24-hour time follow the phone locale, lines may carry U+200E marks, continuation lines have no header, and system lines have no sender."
status: current
supersedes: []
tags: [subject:whatsapp-chat-export, tech:whatsapp-export, domain:listening-log, phase:research]
applies_to_version: 0.6.0
source: { url: "https://docs.rs/crate/chatpack/0.6.0/source/src/parsing/whatsapp.rs", doi: "", title: "chatpack WhatsApp parser source", locator: "DateFormat enum", accessed: "2026-11-28", tier: 1 }
confidence: corroborated
derived_from: [C-011]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:20:10Z
---
Generated mechanically from research/claims.json (C-011). Further sources are listed in the claim.
