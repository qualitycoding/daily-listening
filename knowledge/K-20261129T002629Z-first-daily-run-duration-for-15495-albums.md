---
id: K-20261129T002629Z-first-daily-run-duration-for-15495-albums
statement: "With a collection of 15,495 albums, the first Daily run on main took about 13 minutes and the live contract check, which fetches every page, took about 5 minutes; MusicBrainz lookups are spaced 1.1 seconds apart and Discogs requests about one second."
status: current
supersedes: []
tags: [subject:discogs-api, tech:github-actions, tech:discogs-api, phase:verification]
applies_to_version: observed 2026-11-28
source: { url: "https://github.com/qualitycoding/daily-listening/actions/runs/46199952161", doi: "", title: "First Daily run on main, daily-listening", locator: "run duration 13m11s; contract run 46201172912 duration 5m13s", accessed: "2026-11-29", tier: 1 }
confidence: single-source
derived_from: []
discovered_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:26:29Z
---
Durations are from the Actions run list. In the contract log the page fetch ran from 23:21:23Z to 23:26:04Z (about 4 minutes 40 seconds). The workflow has no timeout-minutes (R-074), so the six-hour default applies unless the job stalls (each request now has a 30 second abort timeout). The plan assumed up to 10,000 albums and under 2 minutes; see L-20261129T002458Z-collection-size-and-run-time-assumption-too-low.
