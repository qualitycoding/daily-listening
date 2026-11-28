# Research round 5 (saturation round)

- C-020 corroborated: the discogsAPI R source documents that a private collection needs owner authentication, independently of the Discogs docs copy. The plan always sends the token, so this only confirms D-003.
- No new load-bearing claims, no confidence downgrades, no unresolved contradictions: **saturation reached** after 5 rounds (bound 3 to 6).
- Load-bearing claims still below `corroborated` after the last round, carried to `premortem/RISK_REGISTER.md`: C-005 (R-003), C-006 (R-004), C-008 (R-005), C-016 (R-006), C-022 (R-005).

## Sources checked

| Source | URL | Accessed | Outcome | Reason |
|---|---|---|---|---|
| discogsAPI R man page, items by release | https://rdrr.io/github/Pascallio/discogsAPI/man/get_collection_items_by_release.html | 2026-11-28 | corroborating | C-020 |
| python3-discogs-client v2.5 | https://python3-discogs-client.readthedocs.io/en/v2.5/fetching_data.html | 2026-11-28 | corroborating | C-020 instances |
| rock-n-code collection endpoints PR | https://repo.rock-n-code.com/rock-n-code/discogs-service/pulls/12/files | 2026-11-28 | corroborating | C-020 (transcribes Discogs docs) |
| discogr R package | https://rdrr.io/github/ewenme/discogr/man/discogs_user_collection.html | 2026-11-28 | not relevant | signature only |
| minim Discogs API | https://bbye98.github.io/minim/api/minim.discogs.API.html | 2026-11-28 | not relevant | general |
| minim UsersAPI | https://minim.readthedocs.io/en/dev/api-ref/minim.api.discogs.UsersAPI.html | 2026-11-28 | not relevant | write endpoints |
| Artsy collections API | https://developers.artsy.net/v2/docs/collections | 2026-11-28 | not relevant | other service |
| discogs-mcp | https://awesome.ecosyste.ms/projects/github.com%2Frianvdm%2Fdiscogs-mcp | 2026-11-28 | not relevant | tools list |
