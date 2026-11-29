---
id: K-20261129T002626Z-discogs-collection-live-field-names
statement: "A live Discogs collection response for this account has items with the fields basic_information, date_added, folder_id, id, instance_id, notes and rating, and basic_information with artists, cover_image, formats, genres, id, labels, master_id, master_url, resource_url, styles, thumb, title and year."
status: current
supersedes: []
tags: [subject:discogs-api, tech:discogs-api, domain:music-collection, phase:verification]
applies_to_version: Discogs API as observed on 2026-11-28
source: { url: "https://github.com/qualitycoding/daily-listening/actions/runs/46201172912", doi: "", title: "Contract run, live check of the collection response", locator: "log lines 'item fields' and 'basic_information fields'", accessed: "2026-11-29", tier: 1 }
confidence: verified
derived_from: [C-004]
discovered_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:26:26Z
---
Observed through the token-authenticated collection request on a GitHub-hosted runner, for a public collection of 15,495 albums. It extends K-20261128T002003Z-discogs-collection-item-shape, which listed a smaller set from a library's type definitions (folder_id, notes, rating, genres, labels, styles, master_id, master_url and resource_url were not named there). The identity check also matched the configured username.
