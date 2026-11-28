---
id: K-20261128T002002Z-discogs-collection-endpoint
statement: "GET /users/{username}/collection/folders/0/releases lists every item in the collection (folder 0 is 'All'), paged with page and per_page (maximum 100), returning a pagination object {page, pages, items, per_page, urls{next,last,...}} and a releases array."
status: current
supersedes: []
tags: [subject:discogs-api, tech:discogs-api, domain:music-collection, phase:research]
applies_to_version: version-independent
source: { url: "https://www.discogs.com/developers", doi: "", title: "Discogs API documentation, Pagination", locator: "Pagination", accessed: "2026-11-28", tier: 1 }
confidence: corroborated
derived_from: [C-003]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:20:02Z
---
Generated mechanically from research/claims.json (C-003). Further sources are listed in the claim.
