---
id: K-20261128T002001Z-discogs-rate-limit
statement: "Discogs throttles by source IP to 60 requests per minute authenticated and 25 unauthenticated, as a moving average over 60 s, and reports X-Discogs-Ratelimit, X-Discogs-Ratelimit-Used and X-Discogs-Ratelimit-Remaining headers; excess gives HTTP 429."
status: current
supersedes: []
tags: [subject:discogs-api, tech:discogs-api, phase:research]
applies_to_version: version-independent
source: { url: "https://www.discogs.com/developers", doi: "", title: "Discogs API documentation, Rate Limiting", locator: "Rate Limiting", accessed: "2026-11-28", tier: 1 }
confidence: corroborated
derived_from: [C-002]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:20:01Z
---
Generated mechanically from research/claims.json (C-002). Further sources are listed in the claim.
