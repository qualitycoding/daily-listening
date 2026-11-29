# Sources (bibliography with verification notes)

Working list from which R7 compiles the source register (`knowledge/K-20261128T005900Z-source-register-daily-listening.md`). Every external URL here also appears in a round log or in `research/claims.json`.

## Command and pin verification (1.3.6)

| Item in the plan | Verification | Locator |
|---|---|---|
| `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` (v7.0.1), input `persist-credentials` | source read at the tag | https://github.com/actions/checkout `action.yml` lines 52-54 |
| `actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1` (v7.1.0), input `node-version` | source read at the tag | https://github.com/actions/setup-node `action.yml` line 5 |
| `actions/upload-pages-artifact@fc324d3547104276b827a68afc52ff2a11cc49c9` (v5.0.0), input `path` | source read at the tag | https://github.com/actions/upload-pages-artifact `action.yml` line 9; README line 51 (hidden files excluded) |
| `actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346` (v5.0.1), permissions and environment | source read at the tag | https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/README.md lines 31-36, 77-78 |
| `actions/configure-pages` | not used: enablement needs a non-GITHUB_TOKEN token (C-015); the owner enables Pages by hand at G-002 | https://github.com/actions/configure-pages/blob/45bfe0192ca1faeb007ade9deae92b16b8254a0d/action.yml |
| `node --test`, `node:test`, `node:assert/strict`, ESM | executed in planning (red verification, `research/spikes/red-run.out`) on Node 22.23.5 | research/spikes/red-run.out |
| `sha256sum -c tests/FROZEN_MANIFEST.sha256` | executed in planning | research/spikes/freeze-check.out |
| Discogs `GET /users/{u}/collection/folders/0/releases?page=&per_page=100`, header `Authorization: Discogs token=` | cannot run in sandbox (C-018); docs copy; first live use is S-003 contract check, which fails loudly | https://www.discogs.com/developers |
| MusicBrainz `GET /ws/2/url?resource=https%3A%2F%2Fwww.discogs.com%2Frelease%2F<id>&inc=release-rels&fmt=json` | cannot run in sandbox; official docs; first live use is S-003 | https://musicbrainz.org/doc/MusicBrainz_API |
| `gh variable list --json name --jq '.[].name'`, `gh secret list --json name --jq '.[].name'` (S-013, R-051) | `--json` option present in `gh` 2.89.0 `--help` in the planning sandbox; S-000 prints `gh --version` | sandbox `gh variable list --help`, `gh secret list --help` |
| REST `PUT /repos/{o}/{r}/actions/workflows/daily.yml/enable` | cannot run in sandbox (proxy refuses Actions paths); docs; first live use in S-009 with a 204 check | https://docs.github.com/en/enterprise-server@3.22/rest/actions/workflows |

## Claim sources

### C-001 (corroborated)
- Discogs API v2.0 documentation (cached copy at distantreader.org): https://www.discogs.com/developers (tier 1, locator: Authentication; FAQ 1, accessed 2026-11-28)
- Independent client script using 'Discogs token=' header: https://gist.github.com/jackdpage/16e3515bab09ade2a8978bd64b4bd123 (tier 4, locator: headers line, accessed 2026-11-28)

### C-002 (corroborated)
- Discogs API documentation, Rate Limiting: https://www.discogs.com/developers (tier 1, locator: Rate Limiting, accessed 2026-11-28)
- discogsAPI R client README: https://rdrr.io/github/Pascallio/discogsAPI/f/README.md (tier 3, locator: Authorization section, accessed 2026-11-28)

### C-003 (corroborated)
- Discogs API documentation, Pagination: https://www.discogs.com/developers (tier 1, locator: Pagination, accessed 2026-11-28)
- Tellico Discogs importer source: https://lxr.kde.org/source/office/tellico/src/translators/discogsimporter.cpp (tier 1, locator: loadPage(), lines 89-122, accessed 2026-11-28)
- python3-discogs-client docs: folder 0 is all releases: https://docsearch.algolia.com/mcp/docs/repo/joalla/discogs_client (tier 3, locator: Collection folders, accessed 2026-11-28)

### C-004 (corroborated)
- go-discogs CollectionItemSource/BasicInformation types: https://pkg.go.dev/github.com/irlndts/go-discogs@v0.3.1 (tier 1, locator: type definitions, accessed 2026-11-28)
- Tellico importer reads basic_information, cover_image, thumb: https://lxr.kde.org/source/office/tellico/src/translators/discogsimporter.cpp (tier 1, locator: lines 122-181, accessed 2026-11-28)
- discogs_sync sample output shows year: 0: https://awesome.ecosyste.ms/projects/github.com%2Fiamjoshk%2Fdiscogs_sync (tier 4, locator: sample YAML, accessed 2026-11-28)

### C-005 (inferred)
- python3-discogs-client docs: must be authenticated to get image URL: https://python3-discogs-client.readthedocs.io/en/v2.4/fetching_data.html (tier 3, locator: Images, accessed 2026-11-28)
- OpenAPI transcription of Discogs docs: signed image URLs: https://repo.rock-n-code.com/rock-n-code/discogs-service/raw/tag/v0.2.0/Sources/DiscogsService/openapi.yaml (tier 3, locator: FAQ 5-6, accessed 2026-11-28)

### C-006 (single-source)
- Discogs API Terms of Use: https://support.discogs.com/hc/en-us/articles/360009334593 (tier 1, locator: Restricted Data, accessed 2026-11-28)

### C-007 (corroborated)
- Updates to the Google Photos APIs: https://developers.google.com/photos/support/updates (tier 1, locator: Library API: impact on common use cases, accessed 2026-11-28)
- rclone forum: Google's notice email quoted: https://forum.rclone.org/t/add-the-new-google-photos-picker-api-to-rclone/47938 (tier 4, locator: first post, accessed 2026-11-28)

### C-008 (single-source)
- GitHub Docs: Events that trigger workflows, schedule (located by R5; body not read in session): https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows (tier 1, locator: schedule, accessed 2026-11-28)
- GitHub Docs: Disable and enable workflows (located by R5; body not read): https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows (tier 1, locator: 60-day rule, accessed 2026-11-28)
- Summary of GitHub schedule-event documentation: https://hackernoon.com/your-github-actions-cron-job-can-disappear-without-failing (tier 3, locator: body, accessed 2026-11-28)
- GitHub Actions cron dialect reference: https://cronuru.com/dialects/github-actions (tier 3, locator: Quick reference, accessed 2026-11-28)
- Community discussion quoting the docs: https://github.com/orgs/community/discussions/201738 (tier 2, locator: answer, accessed 2026-11-28)

### C-009 (corroborated)
- GitHub changelog: late March 2026 updates: https://github.blog/changelog/2026-03-19-github-actions-late-march-2026-updates/ (tier 1, locator: timezone item, accessed 2026-11-28)
- cronuru guide: https://cronuru.com/guides/github-actions-scheduled-workflows (tier 3, locator: Timezones, accessed 2026-11-28)

### C-010 (verified)
- Planning spike output: research/spikes/spike-london-time.out (tier 1, locator: all lines, accessed 2026-11-28)

### C-011 (corroborated)
- chatpack WhatsApp parser source: https://docs.rs/crate/chatpack/0.6.0/source/src/parsing/whatsapp.rs (tier 1, locator: DateFormat enum, accessed 2026-11-28)
- WhatsApp export guide: https://dev.to/chattopdf/whatsapp-chat-export-complete-guide-iphone-android-zip-pdf-2026-10lo (tier 4, locator: file format section, accessed 2026-11-28)
- whatsapp-chat-parser (Ruby) description: https://www.ruby-toolbox.com/projects/whatsapp-chat-parser (tier 3, locator: body, accessed 2026-11-28)

### C-012 (verified)
- Planning spike output: research/spikes/spike-whatsapp-regex.out (tier 1, locator: all lines, accessed 2026-11-28)

### C-013 (single-source)
- WhatsApp export guide: https://dev.to/chattopdf/whatsapp-chat-export-complete-guide-iphone-android-zip-pdf-2026-10lo (tier 4, locator: limit section, accessed 2026-11-28)

### C-014 (verified)
- git ls-remote and shallow clone at each tag: research/spikes/action-tags.txt (tier 1, locator: all lines, accessed 2026-11-28)

### C-015 (verified)
- deploy-pages README at v5.0.1: https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/README.md (tier 1, locator: lines 31-36, 77-78, accessed 2026-11-28)
- configure-pages action.yml at v6.0.0: https://github.com/actions/configure-pages/blob/45bfe0192ca1faeb007ade9deae92b16b8254a0d/action.yml (tier 1, locator: enablement input, accessed 2026-11-28)

### C-016 (single-source)
- MusicBrainz API: non-MBID lookups (url resource): https://musicbrainz.org/doc/MusicBrainz_API (tier 1, locator: Lookups, accessed 2026-11-28)
- MetaBrainz forum: MBID via Discogs URL: https://community.metabrainz.org/t/query-release-musicbrainzid-via-a-discogsid-url/478327 (tier 4, locator: thread, accessed 2026-11-28)
- MusicBrainz rate limiting: https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting (tier 1, locator: body, accessed 2026-11-28)

### C-017 (corroborated)
- Cover Art Archive API: https://wiki.musicbrainz.org/Cover_Art_Archive/API (tier 1, locator: /release/{mbid}/front, accessed 2026-11-28)
- coverart Node client (independent): https://github.com/jbraithwaite/coverart (tier 3, locator: README, accessed 2026-11-28)

### C-018 (verified)
- Planning reachability probe: research/spikes/reachability.out (tier 1, locator: all lines, accessed 2026-11-28)

### C-019 (verified)
- Planning spike output (node version line): research/spikes/spike-london-time.out (tier 1, locator: last line, accessed 2026-11-28)

### C-020 (corroborated)
- Discogs API documentation (cached copy), Collection: https://www.discogs.com/developers (tier 1, locator: Collection Items By Folder, accessed 2026-11-28)
- discogsAPI R source: private collection needs owner authentication: https://rdrr.io/github/Pascallio/discogsAPI/src/R/Collection.R (tier 1, locator: get_collection_folder details, accessed 2026-11-28)
- python3-discogs-client: instances: https://python3-discogs-client.readthedocs.io/en/v2.4/fetching_data.html (tier 3, locator: Collection items, accessed 2026-11-28)

### C-021 (verified)
- Planning spike output: research/spikes/spike-whatsapp-regex-2.out (tier 1, locator: all lines, accessed 2026-11-28)
- wc-parser datetime normalisation: https://docs.rs/crate/wc-parser/0.1.2/source/src/datetime.rs (tier 1, locator: normalize_time, accessed 2026-11-28)

### C-022 (inferred)
- keepalive-workflow package: https://www.npmjs.com/package/keepalive-workflow (tier 4, locator: README, accessed 2026-11-28)
- gh-action-keepalive: https://github.com/efrecon/gh-action-keepalive (tier 4, locator: README, accessed 2026-11-28)

### C-023 (inferred)
- Discogs API Terms of Use (body not read): https://support.discogs.com/hc/en-us/articles/360009334593 (tier 1, locator: whole page, accessed 2026-11-28)

### C-024 (corroborated)
- GitHub REST API: workflows (Enable a workflow): https://docs.github.com/en/enterprise-server@3.22/rest/actions/workflows (tier 1, locator: Enable a workflow, accessed 2026-11-28)
- Independent API registry entry: https://aprovanlabs.github.io/registry/providers/github/actions/enable-workflow (tier 3, locator: PUT enable, accessed 2026-11-28)

## Added after the implementation run (S-RETRO)

Sources used during implementation that were missing from the register. They are rows 94 to 96 of `knowledge/K-20261128T005900Z-source-register-daily-listening.md`.

- Node.js v22.23.5 linux-x64 distribution and checksum file: https://nodejs.org/dist/v22.23.5/ (tier 1, locator: tarball and SHA256 list, accessed 2026-11-28)
- Playwright 1.65.1 package: https://www.npmjs.com/package/playwright (tier 1, locator: license field of the installed package.json, accessed 2026-11-28)
- Live API responses through the contract run: https://github.com/qualitycoding/daily-listening/actions/runs/46201172912 (tier 1, locator: field-name, mbid and cover HEAD lines, accessed 2026-11-29)
