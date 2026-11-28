---
id: L-20261128T004000Z-whatsapp-spike-missed-12-hour
title: A chat-export parser spike covered only 24-hour headers and missed 12-hour and U+202F variants
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [tech:whatsapp-export, domain:listening-log, phase:research, kind:verification-gap]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:40:00Z
---
## Trigger
Writing a parser spike for a locale-dependent text format (chat exports, logs, CSV from phones) using samples written by the agent rather than samples from the owner.
## What went wrong
The first WhatsApp header spike used only 24-hour samples. The R5 adversarial pass pointed out that UK 12-hour exports use lower-case am/pm, no leading zero, and often U+202F before am/pm; the regex would have missed those lines and silently dropped history.
## Correction
Added spike-whatsapp-regex-2 with 12-hour, U+202F and U+00A0 samples, normalised those spaces before matching, and recorded C-021.
## Prevention rule
For any locale-dependent format, include in the spike at least one sample for each of 12-hour and 24-hour time, each date order, and each special space character the platform is known to emit, before marking the parse claim verified.
## Detection check
The spike's sample list contains an am/pm sample and a U+202F sample (grep for ` ` and `pm` in research/spikes/*whatsapp*.mjs).
## Evidence
research/spikes/spike-whatsapp-regex.out, research/spikes/spike-whatsapp-regex-2.out
