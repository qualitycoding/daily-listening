---
id: L-20261128T004100Z-personal-wiki-page-cited-as-docs
title: A personal user page on a project wiki was cited as the project's API documentation
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Low
tags: [tech:musicbrainz-api, phase:research, kind:wrong-assumption]
recorded_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:41:00Z
---
## Trigger
A search result on a project's wiki domain whose path starts with `User:` (MediaWiki user space) or similar personal namespaces.
## What went wrong
C-016 first cited wiki.musicbrainz.org/User:Ianmcorvidae/WS2, an old personal draft, as Tier 2 evidence for the URL lookup, and missed the exact-URL requirement.
## Correction
Re-sourced to musicbrainz.org/doc/MusicBrainz_API, marked the draft rejected, and added the exact Discogs URL form to the claim.
## Prevention rule
Never cite a page under a wiki's user namespace as documentation; find the project's official page for the same fact or mark the claim single-source.
## Detection check
`grep -n "User:" research/claims.json` returns nothing outside rejected rows.
## Evidence
research/rounds/round-3.md; commit history of research/claims.json
