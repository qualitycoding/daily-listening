"""Planning tool: writes research/claims.json and one knowledge item per claim (Rule 12, R2 mechanical generation).
Run from the repository root: python3 -I research/spikes/build_claims.py
"""
import json, pathlib

RUN = "gen-20261128T001500Z-daily-listening"
ACC = "2026-11-28"

def src(url, title, tier, locator="", version=""):
    return {"url": url, "doi": "", "title": title, "version": version, "locator": locator, "accessed": ACC, "tier": tier}

CLAIMS = [
 dict(id="C-001", slug="discogs-token-auth", subject="discogs-api", tags=["tech:discogs-api", "domain:music-collection"],
  claim="Discogs personal access tokens authenticate with the header 'Authorization: Discogs token=<token>', and every request must send a unique User-Agent; a missing User-Agent gives empty or 403 responses.",
  kind="software", lb=True, conf="corroborated",
  sources=[src("https://www.discogs.com/developers", "Discogs API v2.0 documentation (cached copy at distantreader.org)", 1, "Authentication; FAQ 1"),
           src("https://gist.github.com/jackdpage/16e3515bab09ade2a8978bd64b4bd123", "Independent client script using 'Discogs token=' header", 4, "headers line")],
  informs=["D-003", "T-005"]),
 dict(id="C-002", slug="discogs-rate-limit", subject="discogs-api", tags=["tech:discogs-api"],
  claim="Discogs throttles by source IP to 60 requests per minute authenticated and 25 unauthenticated, as a moving average over 60 s, and reports X-Discogs-Ratelimit, X-Discogs-Ratelimit-Used and X-Discogs-Ratelimit-Remaining headers; excess gives HTTP 429.",
  kind="software", lb=True, conf="corroborated",
  sources=[src("https://www.discogs.com/developers", "Discogs API documentation, Rate Limiting", 1, "Rate Limiting"),
           src("https://rdrr.io/github/Pascallio/discogsAPI/f/README.md", "discogsAPI R client README", 3, "Authorization section")],
  informs=["D-003", "T-005"]),
 dict(id="C-003", slug="discogs-collection-endpoint", subject="discogs-api", tags=["tech:discogs-api", "domain:music-collection"],
  claim="GET /users/{username}/collection/folders/0/releases lists every item in the collection (folder 0 is 'All'), paged with page and per_page (maximum 100), returning a pagination object {page, pages, items, per_page, urls{next,last,...}} and a releases array.",
  kind="software", lb=True, conf="corroborated",
  sources=[src("https://www.discogs.com/developers", "Discogs API documentation, Pagination", 1, "Pagination"),
           src("https://lxr.kde.org/source/office/tellico/src/translators/discogsimporter.cpp", "Tellico Discogs importer source", 1, "loadPage(), lines 89-122"),
           src("https://docsearch.algolia.com/mcp/docs/repo/joalla/discogs_client", "python3-discogs-client docs: folder 0 is all releases", 3, "Collection folders")],
  informs=["D-003", "T-005"]),
 dict(id="C-004", slug="discogs-collection-item-shape", subject="discogs-api", tags=["tech:discogs-api"],
  claim="Each collection release item carries id, date_added and basic_information {id, title, year, artists[{name}], cover_image, thumb, formats}; year may be 0 when unknown.",
  kind="software", lb=True, conf="corroborated",
  sources=[src("https://pkg.go.dev/github.com/irlndts/go-discogs@v0.3.1", "go-discogs CollectionItemSource/BasicInformation types", 1, "type definitions", "v0.3.1"),
           src("https://lxr.kde.org/source/office/tellico/src/translators/discogsimporter.cpp", "Tellico importer reads basic_information, cover_image, thumb", 1, "lines 122-181"),
           src("https://awesome.ecosyste.ms/projects/github.com%2Fiamjoshk%2Fdiscogs_sync", "discogs_sync sample output shows year: 0", 4, "sample YAML")],
  informs=["D-004", "T-005", "T-001"]),
 dict(id="C-005", slug="discogs-image-hotlink", subject="discogs-api", tags=["tech:discogs-api", "domain:album-art"],
  claim="cover_image values in collection responses are signed i.discogs.com URLs; whether a browser can display them without authentication is not documented, and the full image API requires authentication.",
  kind="software", lb=True, conf="inferred",
  sources=[src("https://python3-discogs-client.readthedocs.io/en/v2.4/fetching_data.html", "python3-discogs-client docs: must be authenticated to get image URL", 3, "Images"),
           src("https://repo.rock-n-code.com/rock-n-code/discogs-service/raw/tag/v0.2.0/Sources/DiscogsService/openapi.yaml", "OpenAPI transcription of Discogs docs: signed image URLs", 3, "FAQ 5-6")],
  informs=["D-005", "T-006"]),
 dict(id="C-006", slug="discogs-api-terms", subject="discogs-api", tags=["tech:discogs-api"],
  claim="The Discogs API Terms of Use (last updated 27 May 2025) classify Discogs User Data and User Images as restricted (non-CC0) data, while database data is CC0; prohibited uses include selling or giving API content to third parties.",
  kind="policy", lb=True, conf="single-source",
  sources=[src("https://support.discogs.com/hc/en-us/articles/360009334593", "Discogs API Terms of Use", 1, "Restricted Data", "2025-05-27")],
  informs=["D-005", "D-008"]),
 dict(id="C-007", slug="google-photos-library-api-restriction", subject="google-photos-api", tags=["tech:google-photos-api", "domain:album-art"],
  claim="Since 31 March 2025 the Google Photos Library API can list and read only media created by the calling app; choosing from a user's whole library requires the Picker API, in which the user selects items interactively.",
  kind="software", lb=True, conf="corroborated",
  sources=[src("https://developers.google.com/photos/support/updates", "Updates to the Google Photos APIs", 1, "Library API: impact on common use cases"),
           src("https://forum.rclone.org/t/add-the-new-google-photos-picker-api-to-rclone/47938", "rclone forum: Google's notice email quoted", 4, "first post")],
  informs=["D-006", "A-002"]),
 dict(id="C-008", slug="actions-schedule-behaviour", subject="github-actions-schedule", tags=["tech:github-actions"],
  claim="GitHub Actions schedule triggers run on the default branch only, use UTC unless a timezone is given, have a 5-minute minimum interval, can be delayed under load (worst at the top of the hour) and may be dropped, and are disabled in public repositories after 60 days without repository activity.",
  kind="software", lb=True, conf="single-source",
  sources=[src("https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows", "GitHub Docs: Events that trigger workflows, schedule (located by R5; body not read in session)", 1, "schedule"),
           src("https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows", "GitHub Docs: Disable and enable workflows (located by R5; body not read)", 1, "60-day rule"),
           src("https://hackernoon.com/your-github-actions-cron-job-can-disappear-without-failing", "Summary of GitHub schedule-event documentation", 3, "body"),
           src("https://cronuru.com/dialects/github-actions", "GitHub Actions cron dialect reference", 3, "Quick reference"),
           src("https://github.com/orgs/community/discussions/201738", "Community discussion quoting the docs", 2, "answer")],
  informs=["D-007", "T-004"]),
 dict(id="C-009", slug="actions-cron-timezone", subject="github-actions-schedule", tags=["tech:github-actions"],
  claim="Since the late-March 2026 GitHub Actions update, a schedule entry may carry a timezone field with an IANA name alongside cron.",
  kind="software", lb=False, conf="corroborated",
  sources=[src("https://github.blog/changelog/2026-03-19-github-actions-late-march-2026-updates/", "GitHub changelog: late March 2026 updates", 1, "timezone item"),
           src("https://cronuru.com/guides/github-actions-scheduled-workflows", "cronuru guide", 3, "Timezones")],
  informs=["D-007"]),
 dict(id="C-010", slug="node-intl-london-dst", subject="europe-london-time", tags=["tech:javascript", "tech:nodejs"],
  claim="Intl.DateTimeFormat with timeZone 'Europe/London' on Node 22.23.5 (ICU 78.3, tz 2026e) converts instants to London wall-clock time correctly across the 2027-03-28 and 2027-10-31 DST changes.",
  kind="software", lb=True, conf="verified",
  sources=[src("research/spikes/spike-london-time.out", "Planning spike output", 1, "all lines", "node v22.23.5")],
  informs=["D-007", "T-004"]),
 dict(id="C-011", slug="whatsapp-export-format", subject="whatsapp-chat-export", tags=["tech:whatsapp-export", "domain:listening-log"],
  claim="WhatsApp 'Export chat' writes a UTF-8 text file with one header per message: iOS '[DD/MM/YYYY, HH:MM:SS] Name: text', Android 'DD/MM/YYYY, HH:MM - Name: text'; date order and 12/24-hour time follow the phone locale, lines may carry U+200E marks, continuation lines have no header, and system lines have no sender.",
  kind="software", lb=True, conf="corroborated",
  sources=[src("https://docs.rs/crate/chatpack/0.6.0/source/src/parsing/whatsapp.rs", "chatpack WhatsApp parser source", 1, "DateFormat enum", "0.6.0"),
           src("https://dev.to/chattopdf/whatsapp-chat-export-complete-guide-iphone-android-zip-pdf-2026-10lo", "WhatsApp export guide", 4, "file format section"),
           src("https://www.ruby-toolbox.com/projects/whatsapp-chat-parser", "whatsapp-chat-parser (Ruby) description", 3, "body")],
  informs=["D-009", "T-002"]),
 dict(id="C-012", slug="whatsapp-header-regex", subject="whatsapp-chat-export", tags=["tech:whatsapp-export", "tech:javascript"],
  claim="One header regular expression matches both iOS-bracketed and Android-dashed UK-locale headers, including two-digit years and leading U+200E; sender-less system lines do not match it and need their own rule.",
  kind="software", lb=True, conf="verified",
  sources=[src("research/spikes/spike-whatsapp-regex.out", "Planning spike output", 1, "all lines")],
  informs=["D-009", "T-002"]),
 dict(id="C-013", slug="whatsapp-export-cap", subject="whatsapp-chat-export", tags=["tech:whatsapp-export"],
  claim="A WhatsApp export without media includes at most the most recent 40,000 messages.",
  kind="software", lb=False, conf="single-source",
  sources=[src("https://dev.to/chattopdf/whatsapp-chat-export-complete-guide-iphone-android-zip-pdf-2026-10lo", "WhatsApp export guide", 4, "limit section")],
  informs=["A-004"]),
 dict(id="C-014", slug="actions-pins", subject="github-actions-pins", tags=["tech:github-actions"],
  claim="These action tags exist as lightweight tags on these commits: actions/checkout v7.0.1 3d3c42e5aac5ba805825da76410c181273ba90b1; actions/setup-node v7.1.0 949feb2413d6458794dcd2491c4babbbce0c15c1; actions/upload-pages-artifact v5.0.0 fc324d3547104276b827a68afc52ff2a11cc49c9; actions/deploy-pages v5.0.1 368f82528645a54fb793d4d04e342629a3f51346; actions/configure-pages v6.0.0 45bfe0192ca1faeb007ade9deae92b16b8254a0d.",
  kind="software", lb=True, conf="verified",
  sources=[src("research/spikes/action-tags.txt", "git ls-remote and shallow clone at each tag", 1, "all lines")],
  informs=["D-010"]),
 dict(id="C-015", slug="pages-deploy-requirements", subject="github-pages-actions-deploy", tags=["tech:github-actions", "tech:github-pages"],
  claim="actions/deploy-pages needs job permissions pages: write and id-token: write and the github-pages environment; enabling Pages from configure-pages needs a token other than GITHUB_TOKEN, so the owner sets Pages source to 'GitHub Actions' by hand.",
  kind="software", lb=True, conf="verified",
  sources=[src("https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/README.md", "deploy-pages README at v5.0.1", 1, "lines 31-36, 77-78", "v5.0.1"),
           src("https://github.com/actions/configure-pages/blob/45bfe0192ca1faeb007ade9deae92b16b8254a0d/action.yml", "configure-pages action.yml at v6.0.0", 1, "enablement input", "v6.0.0")],
  informs=["D-010", "G-002"]),
 dict(id="C-016", slug="musicbrainz-discogs-url-lookup", subject="musicbrainz-api", tags=["tech:musicbrainz-api", "domain:album-art"],
  claim="MusicBrainz /ws/2/url?resource=<url>&inc=release-rels&fmt=json returns the releases linked to an external URL; the resource must match MusicBrainz's stored form exactly, which for Discogs is https://www.discogs.com/release/<id> (no slug, no trailing slash), otherwise 404; one URL may link several releases and many Discogs releases have none; about one request per second with a meaningful User-Agent.",
  kind="software", lb=True, conf="single-source",
  sources=[src("https://musicbrainz.org/doc/MusicBrainz_API", "MusicBrainz API: non-MBID lookups (url resource)", 1, "Lookups"),
           src("https://community.metabrainz.org/t/query-release-musicbrainzid-via-a-discogsid-url/478327", "MetaBrainz forum: MBID via Discogs URL", 4, "thread"),
           src("https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting", "MusicBrainz rate limiting", 1, "body")],
  informs=["D-005", "T-006"]),
 dict(id="C-017", slug="caa-front-endpoint", subject="cover-art-archive", tags=["tech:cover-art-archive", "domain:album-art"],
  claim="Cover Art Archive /release/{mbid}/front-500 answers with a 307 redirect to the image, or 404 when the release has no front image; 503 signals rate limiting.",
  kind="software", lb=True, conf="corroborated",
  sources=[src("https://wiki.musicbrainz.org/Cover_Art_Archive/API", "Cover Art Archive API", 1, "/release/{mbid}/front"),
           src("https://github.com/jbraithwaite/coverart", "coverart Node client (independent)", 3, "README")],
  informs=["D-005", "T-006"]),
 dict(id="C-018", slug="sandbox-egress", subject="agent-sandbox-environment-class", tags=["tech:agent-sandbox"],
  claim="The planning sandbox reaches registry.npmjs.org, api.github.com and github.com but not api.discogs.com, musicbrainz.org, coverartarchive.org, i.discogs.com or googleapis.com; the GitHub Pages and Actions settings API paths are refused by the session proxy.",
  kind="software", lb=True, conf="verified",
  sources=[src("research/spikes/reachability.out", "Planning reachability probe", 1, "all lines")],
  informs=["D-002", "G-001"]),
 dict(id="C-019", slug="node-pin", subject="nodejs-runtime", tags=["tech:nodejs"],
  claim="Node.js 22.23.5 exists and runs the planning spikes; node:test and ESM need no third-party packages.",
  kind="software", lb=True, conf="verified",
  sources=[src("research/spikes/spike-london-time.out", "Planning spike output (node version line)", 1, "last line", "v22.23.5")],
  informs=["D-001"]),
 dict(id="C-020", slug="discogs-private-collection-instances", subject="discogs-api", tags=["tech:discogs-api"],
  claim="Listing folder 0 of a private collection needs the owner's authentication; each item carries instance_id (one per owned copy), folder_id and rating, so one release id can appear more than once; cover_image may be empty or a spacer placeholder when a release has no art.",
  kind="software", lb=True, conf="corroborated",
  sources=[src("https://www.discogs.com/developers", "Discogs API documentation (cached copy), Collection", 1, "Collection Items By Folder"),
           src("https://rdrr.io/github/Pascallio/discogsAPI/src/R/Collection.R", "discogsAPI R source: private collection needs owner authentication", 1, "get_collection_folder details"),
           src("https://python3-discogs-client.readthedocs.io/en/v2.4/fetching_data.html", "python3-discogs-client: instances", 3, "Collection items")],
  informs=["D-003", "D-004", "T-005"]),
 dict(id="C-021", slug="whatsapp-12-hour-variants", subject="whatsapp-chat-export", tags=["tech:whatsapp-export"],
  claim="UK 12-hour WhatsApp exports write the hour without a leading zero and lower-case am/pm, often preceded by U+202F or U+00A0; after normalising those to spaces, one header rule matches 12-hour and 24-hour iOS and Android headers.",
  kind="software", lb=True, conf="verified",
  sources=[src("research/spikes/spike-whatsapp-regex-2.out", "Planning spike output", 1, "all lines"),
           src("https://docs.rs/crate/wc-parser/0.1.2/source/src/datetime.rs", "wc-parser datetime normalisation", 1, "normalize_time", "0.1.2")],
  informs=["D-009", "T-002"]),
 dict(id="C-022", slug="actions-keepalive-enable-api", subject="github-actions-schedule", tags=["tech:github-actions"],
  claim="GitHub does not define 'repository activity' for the 60-day schedule rule; whether commits pushed with GITHUB_TOKEN count is inferred only. Re-enabling through the REST 'enable a workflow' endpoint with actions: write is the approach keepalive tools moved to.",
  kind="software", lb=True, conf="inferred",
  sources=[src("https://www.npmjs.com/package/keepalive-workflow", "keepalive-workflow package", 4, "README"),
           src("https://github.com/efrecon/gh-action-keepalive", "gh-action-keepalive", 4, "README")],
  informs=["D-007", "S-009"]),
 dict(id="C-023", slug="discogs-attribution", subject="discogs-api", tags=["tech:discogs-api"],
  claim="The Discogs API terms may require visible attribution such as 'Data provided by Discogs' with a link; unverified in this session.",
  kind="policy", lb=False, conf="inferred",
  sources=[src("https://support.discogs.com/hc/en-us/articles/360009334593", "Discogs API Terms of Use (body not read)", 1, "whole page", "2025-05-27")],
  informs=["D-008"]),

 dict(id="C-024", slug="actions-enable-workflow-endpoint", subject="github-actions-schedule", tags=["tech:github-actions"],
  claim="PUT /repos/{owner}/{repo}/actions/workflows/{workflow_id}/enable sets a workflow's state to active and returns 204; workflow_id may be the file name; it needs Actions write permission (granted to GITHUB_TOKEN by the job's 'actions: write' permission, inferred).",
  kind="software", lb=True, conf="corroborated",
  sources=[src("https://docs.github.com/en/enterprise-server@3.22/rest/actions/workflows", "GitHub REST API: workflows (Enable a workflow)", 1, "Enable a workflow"),
           src("https://aprovanlabs.github.io/registry/providers/github/actions/enable-workflow", "Independent API registry entry", 3, "PUT enable")],
  informs=["D-007", "S-009"]),
]

root = pathlib.Path(".")
out = []
for c in CLAIMS:
    out.append({"id": c["id"], "claim": c["claim"], "kind": c["kind"], "load_bearing": c["lb"], "sources": c["sources"],
                "confidence": c["conf"], "evidence_class": "n/a", "contradicted_by": [], "informs": c["informs"],
                "tags": c["tags"] + ["subject:" + c["subject"]]})
(root / "research/claims.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

for i, c in enumerate(CLAIMS):
    kid = f"K-20261128T0020{i:02d}Z-{c['slug']}"
    s = c["sources"][0]
    tags = ", ".join(["subject:" + c["subject"]] + c["tags"] + ["phase:research"])
    ver = s["version"] or "version-independent"
    body = f"""---
id: {kid}
statement: {json.dumps(c['claim'], ensure_ascii=False)}
status: current
supersedes: []
tags: [{tags}]
applies_to_version: {ver}
source: {{ url: "{s['url']}", doi: "", title: {json.dumps(s['title'], ensure_ascii=False)}, locator: "{s['locator']}", accessed: "{ACC}", tier: {s['tier']} }}
confidence: {c['conf']}
derived_from: [{c['id']}]
discovered_by: planner
run: {RUN}
recorded_at: 2026-11-28T00:20:{i:02d}Z
---
Generated mechanically from research/claims.json ({c['id']}). Further sources are listed in the claim.
"""
    (root / "knowledge" / f"{kid}.md").write_text(body, encoding="utf-8")
print(len(out), "claims written")
