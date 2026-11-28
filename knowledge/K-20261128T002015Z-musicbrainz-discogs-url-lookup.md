---
id: K-20261128T002015Z-musicbrainz-discogs-url-lookup
statement: "MusicBrainz /ws/2/url?resource=<url>&inc=release-rels&fmt=json returns the releases linked to an external URL; the resource must match MusicBrainz's stored form exactly, which for Discogs is https://www.discogs.com/release/<id> (no slug, no trailing slash), otherwise 404; one URL may link several releases and many Discogs releases have none; about one request per second with a meaningful User-Agent."
status: current
supersedes: []
tags: [subject:musicbrainz-api, tech:musicbrainz-api, domain:album-art, phase:research]
applies_to_version: version-independent
source: { url: "https://musicbrainz.org/doc/MusicBrainz_API", doi: "", title: "MusicBrainz API: non-MBID lookups (url resource)", locator: "Lookups", accessed: "2026-11-28", tier: 1 }
confidence: single-source
derived_from: [C-016]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:20:15Z
---
Generated mechanically from research/claims.json (C-016). Further sources are listed in the claim.
