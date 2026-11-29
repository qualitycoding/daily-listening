# GATE G-003 (round 1 of no limit)
- Status: ANSWERED
- Opened: 2026-11-29T00:33:25Z, commit d0b18ff, step S-KNOW
- Blocks: S-KNOW (the pushes to the lesson and knowledge stores)
- Continues meanwhile: none
## Evidence
Source register (knowledge item): K-20261128T005900Z-source-register-daily-listening, 96 sources, 84 rows with an unknown or none-stated licence.

Lessons to push (22):
- L-20261128T004000Z-whatsapp-spike-missed-12-hour: A chat-export parser spike covered only 24-hour headers and missed 12-hour and U+202F variants [tech:whatsapp-export, domain:listening-log, phase:research, kind:verification-gap]
- L-20261128T004100Z-personal-wiki-page-cited-as-docs: A personal user page on a project wiki was cited as the project's API documentation [tech:musicbrainz-api, phase:research, kind:wrong-assumption]
- L-20261128T012000Z-node-test-directory-argument: node --test tests/" fails on Node 22 because a directory argument is treated as a module path [tech:nodejs, tech:javascript, phase:specification, kind:tooling]
- L-20261128T014500Z-planted-secret-in-negative-control: A negative-control script for a secret scanner contained a literal fake token and tripped the scanner itself [tech:github-actions, phase:verification, kind:verification-gap, applies:all]
- L-20261128T020500Z-lookahead-missed-days-not-seeded: A rolling-schedule spec forgot that days shown but never recorded still count as used [domain:music-collection, tech:javascript, phase:specification, kind:verification-gap]
- L-20261128T150000Z-fallback-argument-not-checked-in-degraded-mode: A "the loop stops after one run" fallback held in the normal path but not in the degraded (cache) path [tech:github-actions, phase:specification, kind:wrong-assumption]
- L-20261128T150100Z-ios-system-lines-have-a-sender: The parser spec assumed system lines have no sender, but iOS exports write the chat's name as sender [tech:whatsapp-export, domain:listening-log, phase:specification, kind:wrong-assumption]
- L-20261128T150200Z-records-not-updated-when-design-changed: Assumption and decision text lagged behind design changes made in later phases [phase:specification, kind:wrong-assumption, applies:all]
- L-20261128T150300Z-url-resolution-of-repo-paths: Reading git ls-files paths through new URL(path, base) mis-resolves names with '#', '%XX' or quoted non-ASCII [tech:nodejs, tech:javascript, phase:specification, kind:tooling]
- L-20261128T165500Z-checkpoint-status-not-verified-after-write: The plan was marked READY but the checkpoint state still said BLOCKED with a pending phase [phase:delivery, kind:verification-gap, applies:all]
- L-20261128T172500Z-network-calls-written-without-timeouts: Network clients were written with retry logic but no request timeout, and a helper overwrote a newer date [tech:nodejs, tech:github-actions, phase:implementation, kind:verification-gap]
- L-20261128T175500Z-page-wiring-untested-below-pure-helpers: Frozen tests covered the storage helpers but not the page that used them, so a storage failure broke Refresh [phase:specification, kind:test-gap, domain:web, tech:browser-storage, applies:all]
- L-20261128T210500Z-precondition-in-and-list-ignored-by-set-e: A pre-push check in an && list failed silently under set -e, and the push ran without its precondition [phase:delivery, kind:verification-gap, tech:bash, tech:git, applies:all]
- L-20261129T002454Z-export-without-media-drops-picture-captions: The plan assumed a text-only chat export holds the album names, but the default export option drops the captio [tech:whatsapp-export, domain:listening-log, phase:specification, kind:wrong-assumption]
- L-20261129T002456Z-deviations-missing-for-playwright-install-and-request-timeouts: DEVIATIONS.md missed the Playwright scratchpad install and the added request timeouts, although the substituti [tech:nodejs, tech:playwright, phase:retrospective, kind:process]
- L-20261129T002457Z-environment-text-claimed-playwright-and-node-default: The session's environment text said Playwright was installed, and the sandbox default Node differed from the p [tech:nodejs, tech:playwright, subject:sandbox-environment, phase:verification, kind:environment, kind:verification-gap]
- L-20261129T002458Z-collection-size-and-run-time-assumption-too-low: The plan assumed a collection of up to 10,000 albums and a two-minute fetch; the real one has 15,495 albums an [tech:github-actions, phase:planning, kind:wrong-assumption]
- L-20261129T002459Z-large-export-needs-extracted-text-file: The plan did not say how a large chat export reaches the session, and the first two routes failed [phase:implementation, kind:tooling, kind:environment]
- L-20261129T002547Z-protocol-require-export-option-sample-before-freeze: Protocol proposal, require a real sample or an option-level gate question for every assumption about a user-su [tech:whatsapp-export, phase:planning, kind:protocol]
- L-20261129T002548Z-protocol-probe-every-named-tool-at-s-000: Protocol proposal, S-000 probes every tool that the environment text or the plan names, not only the pinned ru [subject:sandbox-environment, phase:verification, kind:protocol]
- L-20261129T002549Z-protocol-review-step-diffs-deviations: Protocol proposal, S-REVIEW repeats the deviations diff so a missing entry is found while the step can still f [phase:retrospective, kind:protocol, kind:process]
- L-20261129T002941Z-degenerate-inputs-found-only-by-adversarial-review: Four degenerate-input cases and a scale case were found only by the reviews: all albums blocked, inconsistent  [tech:javascript, phase:specification, kind:verification-gap]

Knowledge items to push (33):
- K-20261128T002000Z-discogs-token-auth: Discogs personal access tokens authenticate with the header 'Authorization: Discogs token=<token>', and every  [subject:discogs-api, tech:discogs-api, domain:music-collection, phase:research]
- K-20261128T002001Z-discogs-rate-limit: Discogs throttles by source IP to 60 requests per minute authenticated and 25 unauthenticated, as a moving ave [subject:discogs-api, tech:discogs-api, phase:research]
- K-20261128T002002Z-discogs-collection-endpoint: GET /users/{username}/collection/folders/0/releases lists every item in the collection (folder 0 is 'All'), pa [subject:discogs-api, tech:discogs-api, domain:music-collection, phase:research]
- K-20261128T002003Z-discogs-collection-item-shape: Each collection release item carries id, date_added and basic_information {id, title, year, artists[{name}], c [subject:discogs-api, tech:discogs-api, phase:research]
- K-20261128T002004Z-discogs-image-hotlink: cover_image values in collection responses are signed i.discogs.com URLs; whether a browser can display them w [subject:discogs-api, tech:discogs-api, domain:album-art, phase:research]
- K-20261128T002005Z-discogs-api-terms: The Discogs API Terms of Use (last updated 27 May 2025) classify Discogs User Data and User Images as restrict [subject:discogs-api, tech:discogs-api, phase:research]
- K-20261128T002006Z-google-photos-library-api-restriction: Since 31 March 2025 the Google Photos Library API can list and read only media created by the calling app; cho [subject:google-photos-api, tech:google-photos-api, domain:album-art, phase:research]
- K-20261128T002007Z-actions-schedule-behaviour: GitHub Actions schedule triggers run on the default branch only, use UTC unless a timezone is given, have a 5- [subject:github-actions-schedule, tech:github-actions, phase:research]
- K-20261128T002008Z-actions-cron-timezone: Since the late-March 2026 GitHub Actions update, a schedule entry may carry a timezone field with an IANA name [subject:github-actions-schedule, tech:github-actions, phase:research]
- K-20261128T002009Z-node-intl-london-dst: Intl.DateTimeFormat with timeZone 'Europe/London' on Node 22.23.5 (ICU 78.3, tz 2026e) converts instants to Lo [subject:europe-london-time, tech:javascript, tech:nodejs, phase:research]
- K-20261128T002010Z-whatsapp-export-format: WhatsApp 'Export chat' writes a UTF-8 text file with one header per message: iOS '[DD/MM/YYYY, HH:MM:SS] Name: [subject:whatsapp-chat-export, tech:whatsapp-export, domain:listening-log, phase:research]
- K-20261128T002011Z-whatsapp-header-regex: One header regular expression matches both iOS-bracketed and Android-dashed UK-locale headers, including two-d [subject:whatsapp-chat-export, tech:whatsapp-export, tech:javascript, phase:research]
- K-20261128T002012Z-whatsapp-export-cap: A WhatsApp export without media includes at most the most recent 40,000 messages. [subject:whatsapp-chat-export, tech:whatsapp-export, phase:research]
- K-20261128T002013Z-actions-pins: These action tags exist as lightweight tags on these commits: actions/checkout v7.0.1 3d3c42e5aac5ba805825da76 [subject:github-actions-pins, tech:github-actions, phase:research]
- K-20261128T002014Z-pages-deploy-requirements: actions/deploy-pages needs job permissions pages: write and id-token: write and the github-pages environment;  [subject:github-pages-actions-deploy, tech:github-actions, tech:github-pages, phase:research]
- K-20261128T002015Z-musicbrainz-discogs-url-lookup: MusicBrainz /ws/2/url?resource=<url>&inc=release-rels&fmt=json returns the releases linked to an external URL; [subject:musicbrainz-api, tech:musicbrainz-api, domain:album-art, phase:research]
- K-20261128T002016Z-caa-front-endpoint: Cover Art Archive /release/{mbid}/front-500 answers with a 307 redirect to the image, or 404 when the release  [subject:cover-art-archive, tech:cover-art-archive, domain:album-art, phase:research]
- K-20261128T002017Z-sandbox-egress: The planning sandbox reaches registry.npmjs.org, api.github.com and github.com but not api.discogs.com, musicb [subject:agent-sandbox-environment-class, tech:agent-sandbox, phase:research]
- K-20261128T002018Z-node-pin: Node.js 22.23.5 exists and runs the planning spikes; node:test and ESM need no third-party packages. [subject:nodejs-runtime, tech:nodejs, phase:research]
- K-20261128T002019Z-discogs-private-collection-instances: Listing folder 0 of a private collection needs the owner's authentication; each item carries instance_id (one  [subject:discogs-api, tech:discogs-api, phase:research]
- K-20261128T002020Z-whatsapp-12-hour-variants: UK 12-hour WhatsApp exports write the hour without a leading zero and lower-case am/pm, often preceded by U+20 [subject:whatsapp-chat-export, tech:whatsapp-export, phase:research]
- K-20261128T002021Z-actions-keepalive-enable-api: GitHub does not define 'repository activity' for the 60-day schedule rule; whether commits pushed with GITHUB_ [subject:github-actions-schedule, tech:github-actions, phase:research]
- K-20261128T002022Z-discogs-attribution: The Discogs API terms may require visible attribution such as 'Data provided by Discogs' with a link; unverifi [subject:discogs-api, tech:discogs-api, phase:research]
- K-20261128T002023Z-actions-enable-workflow-endpoint: PUT /repos/{owner}/{repo}/actions/workflows/{workflow_id}/enable sets a workflow's state to active and returns [subject:github-actions-schedule, tech:github-actions, phase:research]
- K-20261128T005900Z-source-register-daily-listening: Source register for the daily-listening planning research (run gen-20261128T001500Z-daily-listening): 96 exter [subject:daily-listening-research, tech:discogs-api, tech:github-actions, tech:whatsapp-export, phase:research, kind:source-register]
- K-20261128T150400Z-ios-export-system-line-sender: In iOS WhatsApp exports, system lines such as the end-to-end encryption notice are written with the chat's own [subject:whatsapp-chat-export, tech:whatsapp-export, domain:listening-log, phase:verification]
- K-20261128T150500Z-node-url-resolution-of-file-names: In Node 22.23.5, new URL(name, base) for a repository file name treats '#' as a fragment and decodes '%XX' esc [subject:nodejs-runtime, tech:nodejs, tech:javascript, phase:verification]
- K-20261129T002624Z-whatsapp-export-without-media-drops-captions: A WhatsApp chat export made with the option Without media omits the captions of picture posts: each such post  [subject:whatsapp-chat-export, tech:whatsapp-export, domain:listening-log, phase:verification]
- K-20261129T002625Z-whatsapp-export-with-media-caption-layout: In a WhatsApp export made with media included, a picture post appears as a line that names the attached file,  [subject:whatsapp-chat-export, tech:whatsapp-export, domain:listening-log, phase:verification]
- K-20261129T002626Z-discogs-collection-live-field-names: A live Discogs collection response for this account has items with the fields basic_information, date_added, f [subject:discogs-api, tech:discogs-api, domain:music-collection, phase:verification]
- K-20261129T002628Z-caa-and-discogs-cover-live-results: In the first live runs, a Cover Art Archive id was found through the MusicBrainz Discogs-URL lookup for 3 of 3 [subject:cover-art-archive, tech:cover-art-archive, tech:musicbrainz-api, domain:album-art, phase:verification]
- K-20261129T002629Z-first-daily-run-duration-for-15495-albums: With a collection of 15,495 albums, the first Daily run on main took about 13 minutes and the live contract ch [subject:discogs-api, tech:github-actions, tech:discogs-api, phase:verification]
- K-20261129T002630Z-sandbox-node-default-and-playwright-absent: In the implementation sandbox the default Node was v26.13.0 and Playwright was not installed, although the env [subject:sandbox-environment, tech:nodejs, tech:playwright, phase:verification]

Notes: the store taxonomy files do not yet list every tag these items use (the retrospective names them); they would be added to the store taxonomies in the same push. Lessons and knowledge items contain no chat text and no credentials.
## Questions
Push to the proposed stores?
Proposed targets: qualitycoding/Lessons for lessons/, and qualitycoding/knowledge for knowledge/.
## Allowed responses
push-to-proposed, push-to: <lesson-target> [knowledge-target], do-not-push
## Response
- Response: push-to-proposed
- Given by: the owner (qualitycoding), 2026-11-29T00:41:16Z, via chat
- Verbatim: "push-to-proposed"
- Recorded by: implementer agent, commit 1480061
