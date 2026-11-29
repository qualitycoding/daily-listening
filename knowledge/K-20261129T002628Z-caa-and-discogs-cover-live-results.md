---
id: K-20261129T002628Z-caa-and-discogs-cover-live-results
statement: "In the first live runs, a Cover Art Archive id was found through the MusicBrainz Discogs-URL lookup for 3 of 3 sampled albums and for 20 of the albums in the first seven-day schedule, and a HEAD request for one Discogs cover image URL returned status 200."
status: current
supersedes: []
tags: [subject:cover-art-archive, tech:cover-art-archive, tech:musicbrainz-api, domain:album-art, phase:verification]
applies_to_version: observed 2026-11-28
source: { url: "https://github.com/qualitycoding/daily-listening/actions/runs/46201172912", doi: "", title: "Contract run and first Daily run, daily-listening", locator: "mbid lines and cover HEAD status line; run 46199952161", accessed: "2026-11-29", tier: 1 }
confidence: single-source
derived_from: [C-005, C-016]
discovered_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:26:28Z
---
Small samples. The denominator for the 20 is the set of albums looked up for the first schedule, which the records give only as 20 found in a 7-day schedule, so a hit rate is not derivable. The cover HEAD check covers one image, so it supports but does not prove that Discogs cover URLs display without a login for every album (C-005 stays a risk, R-003; the page falls back to the Cover Art Archive and then a placeholder). G-002 round 2 (owner checklist) passed, which includes the picture item.
