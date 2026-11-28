---
id: K-20261128T002000Z-discogs-token-auth
statement: "Discogs personal access tokens authenticate with the header 'Authorization: Discogs token=<token>', and every request must send a unique User-Agent; a missing User-Agent gives empty or 403 responses."
status: current
supersedes: []
tags: [subject:discogs-api, tech:discogs-api, domain:music-collection, phase:research]
applies_to_version: version-independent
source: { url: "https://www.discogs.com/developers", doi: "", title: "Discogs API v2.0 documentation (cached copy at distantreader.org)", locator: "Authentication; FAQ 1", accessed: "2026-11-28", tier: 1 }
confidence: corroborated
derived_from: [C-001]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:20:00Z
---
Generated mechanically from research/claims.json (C-001). Further sources are listed in the claim.
