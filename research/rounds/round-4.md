# Research round 4 (R4 depth on the round-3 gaps)

- C-022 follow-up: the REST endpoint for re-enabling a workflow is documented (C-024, `corroborated`). That `GITHUB_TOKEN` with `actions: write` may call it is inferred; the plan's keep-alive step (S-009) checks the 204 response and fails loudly otherwise.
- C-023 follow-up: no page text of the Discogs terms could be read; one Tier 4 aggregator shows the attribution text "Data from Discogs". C-023 stays `inferred`; D-008 adds an attribution line regardless, which costs nothing.
- New load-bearing claim this round: C-024. Saturation not reached; round 5 runs.

## Sources checked

| Source | URL | Accessed | Outcome | Reason |
|---|---|---|---|---|
| GitHub REST API, workflows (GHES 3.22 copy of the cloud docs) | https://docs.github.com/en/enterprise-server@3.22/rest/actions/workflows | 2026-11-28 | used | C-024 |
| GitHub REST API, workflows (GHES 3.15) | https://docs.github.com/en/enterprise-server@3.15/rest/actions/workflows | 2026-11-28 | corroborating | list workflows permissions |
| aprovanlabs registry, enable a workflow | https://aprovanlabs.github.io/registry/providers/github/actions/enable-workflow | 2026-11-28 | corroborating | C-024 |
| fastcrw Discogs provider page | https://fastcrw.com/pergamon/discogs | 2026-11-28 | corroborating | C-023 attribution text |
| Wikipedia (archived), Discogs | https://webcf.waybackmachine.org/web/20220512102908/https://en.wikipedia.org/wiki/Discogs | 2026-11-28 | not relevant | licence history only |
| SoundCloud buttons and logos | https://developers.soundcloud.com/docs/api/buttons-logos | 2026-11-28 | not relevant | other service |
| Spotify design guidelines | https://developer.spotify.com/documentation/design | 2026-11-28 | not relevant | other service |
| Last.fm API terms | https://www.last.fm/api/tos | 2026-11-28 | not relevant | other service |
| Discogs privacy policy | https://support.discogs.com/hc/articles/360009334513 | 2026-11-28 | not relevant | not about the API |
