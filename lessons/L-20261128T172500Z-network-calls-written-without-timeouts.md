---
id: L-20261128T172500Z-network-calls-written-without-timeouts
title: Network clients were written with retry logic but no request timeout, and a helper overwrote a newer date
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [tech:nodejs, tech:github-actions, phase:implementation, kind:verification-gap]
recorded_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T17:25:00Z
---
## Trigger
Writing a client that calls `fetch` with retry and back-off rules, or a map update next to a helper that already keeps the later value.
## What went wrong
The Discogs and MusicBrainz clients retried on returned statuses and thrown errors, but nothing bounded a stalled connection, so a hung call could hold a scheduled job for the runner's six-hour default. Separately, two `lastPicked.set` calls overwrote a later date, although a helper for "later wins" was already in the same function. The independent review (S-REVIEW, CR-001 and CR-005) found both. The frozen tests passed throughout.
## Correction
Every request now carries `AbortSignal.timeout(30000)`, and both updates use the later-date helper.
## Prevention rule
When writing any outbound call, pass an abort signal with an explicit timeout before writing the retry logic, and use the existing helper for every update of a map that has a "later wins" rule.
## Detection check
`grep -n "fetchImpl(" src/node/*.js` shows a `signal:` on every call; `grep -n "lastPicked.set" src/core/pick.js` prints nothing.
## Evidence
reviews/CODE_REVIEW.md, CR-001 and CR-005; fix commit named in that file.
