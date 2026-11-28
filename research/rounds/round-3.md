# Research round 3 (R5, R6, R3, saturation check)

- **R5, adversarial pass.** A fresh-context agent reviewed every load-bearing claim by web search (17 searches). The search tool returned titles and URLs without page text, and fetching was not permitted, so the reviewer relied partly on background knowledge, which it marked. Verdicts:
  - Survive: C-001, C-002, C-003, C-005 (already `inferred`), C-007, C-017.
  - Weakened:
    - C-004: instance_id and duplicate copies were missing → new C-020.
    - C-006: single source, possibly an attribution clause → new C-023.
    - C-008: re-sourced to GitHub Docs; whether bot commits count as activity is only inferred → new C-022.
    - C-011: 12-hour and U+202F variants were missing → new C-021.
    - C-016: cited a personal draft page and missed the exact-URL form → re-sourced and corrected.
  - Contradicted: none.
- **Corrections recorded as lessons:**
  - `L-20261128T004000Z-whatsapp-spike-missed-12-hour`
  - `L-20261128T004100Z-personal-wiki-page-cited-as-docs`
- **R6.** `spike-whatsapp-regex-2.mjs` → C-021 `verified`.
- **Knowledge items.** The C-008 and C-016 items were regenerated in place on this branch before any push to the store. The superseded wording remains in git history at commit `34cb472`. Under Rule 12 and R7 this is allowed because the items had not been published.
- **Design consequences** (recorded in `plan/DECISIONS.md`):
  - deduplicate by release id and treat spacer images as no image (D-004);
  - build the MusicBrainz resource URL exactly and allow several CAA candidates (D-005);
  - a keep-alive step that calls the enable-workflow endpoint, plus a stale-data banner (D-007);
  - a Discogs attribution line on the page (D-008);
  - normalise U+202F and U+00A0 before parsing (D-009).
- **R3 and saturation.** This round produced new load-bearing claims (C-020 to C-022), so saturation is not yet reached; round 4 runs.

## Sources checked

The R5 reviewer's register is merged here; rows already in rounds 1 and 2 are not repeated.

| Source | URL | Accessed | Outcome | Reason |
|---|---|---|---|---|
| GitHub Docs, Disable and enable workflows | https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows | 2026-11-28 | used | C-008 60-day rule (title only) |
| keepalive-workflow (npm) | https://www.npmjs.com/package/keepalive-workflow | 2026-11-28 | used | C-022 |
| DEV, prevent GitHub suspending cron triggers | https://dev.to/gautamkrishnar/how-to-prevent-github-from-suspending-your-cronjob-based-triggers-knf | 2026-11-28 | corroborating | C-022 |
| gh-action-keepalive | https://github.com/efrecon/gh-action-keepalive | 2026-11-28 | corroborating | C-022 |
| gh-workflow-immortality | https://github.com/PhrozenByte/gh-workflow-immortality | 2026-11-28 | corroborating | C-022 |
| reenable-gha | https://github.com/oprypin/reenable-gha | 2026-11-28 | corroborating | C-022 |
| Community discussion 181236 | https://github.com/orgs/community/discussions/181236 | 2026-11-28 | not relevant | about forks |
| Community discussion 57858 | https://github.com/orgs/community/discussions/57858 | 2026-11-28 | not relevant | no content seen |
| discogsAPI Collection.R | https://rdrr.io/github/Pascallio/discogsAPI/src/R/Collection.R | 2026-11-28 | corroborating | C-003 |
| KDE Bug 495521 | https://bugs.kde.org/show_bug.cgi?id=495521 | 2026-11-28 | corroborating | C-005 403 risk |
| mp3tag, Discogs artwork failure | https://community.mp3tag.de/t/discogs-album-artwork-failure/71409 | 2026-11-28 | corroborating | C-005 fragility |
| mp3tag, cover art fails to download | https://community.mp3tag.de/t/15507/4 | 2026-11-28 | corroborating | C-005 fragility |
| Bubble forum, Discogs API issue | https://forum.bubble.io/t/discogs-api-issue/109287 | 2026-11-28 | corroborating | C-001 User-Agent |
| MusicBrainz wiki ws/2 | https://wiki.musicbrainz.org/ws/2 | 2026-11-28 | corroborating | C-016 |
| MusicBrainz WS2 notes (personal page) | https://wiki.musicbrainz.org/User:Ianmcorvidae/WS2 | 2026-11-28 | rejected | personal draft, not documentation |
| MetaBrainz forum, MBID via Discogs URL | https://community.metabrainz.org/t/query-release-musicbrainzid-via-a-discogsid-url/478327 | 2026-11-28 | corroborating | C-016 |
| MusicBrainz URL doc | https://musicbrainz.org/doc/URL | 2026-11-28 | used | C-016 exact form |
| Style/Relationships/URLs (mirror) | https://music.kde.cs.tsukuba.ac.jp/doc/Style/Relationships/URLs | 2026-11-28 | not relevant | mirror of musicbrainz.org |
| wc-parser datetime.rs | https://docs.rs/crate/wc-parser/0.1.2/source/src/datetime.rs | 2026-11-28 | used | C-021 |
| WhatsR parse_ios.R | https://rdrr.io/cran/WhatsR/src/R/parse_ios.R | 2026-11-28 | corroborating | C-021 |
| whatsapp-chat-parser 4.0.2 README | https://unpkg.com/whatsapp-chat-parser@4.0.2/README.md | 2026-11-28 | corroborating | C-021 |
| whatstk header format | https://whatstk.readthedocs.io/en/v0.4.1/source/getting_started/hformat.html | 2026-11-28 | corroborating | C-011 |
| Discogs Image API (apis.io) | https://apis.io/apis/discogs/discogs-image-api/ | 2026-11-28 | rejected | aggregator |
| Google Developers blog (pt-br) | https://developers.googleblog.com/pt-br/google-photos-picker-api-launch-and-library-api-updates | 2026-11-28 | corroborating | C-007; same post as round 1 in another language |
