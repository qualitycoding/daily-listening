# Assumptions

Intake (0.3.6) ran once, on 2026-11-27 23:52 to 2026-11-28 00:11 Europe/London. The owner answered item 1 ("Use qualitycoding daily-listening"). Every other item adopts its proposed default (0.3.6 step 3). Each record says which.

## Intake restatement (0.3.1, 0.3.2)

- **Goal.** Every day at 07:30 Europe/London, a page on GitHub Pages shows one album from the owner's Discogs collection, with a picture, avoiding repeats. A Refresh button offers another album when the owner has already used that one in the last two years.
- **In scope.** Reading the collection; the daily choice; avoiding repeats; the picture; the Refresh button; importing the "Daily Listening" WhatsApp export into a history of albums and dates; the GitHub Pages site and the scheduled workflow.
- **Out of scope.** Google Photos (A-002); notifications (A-012); writing to Discogs; any server other than GitHub Pages and GitHub Actions; posting to WhatsApp.
- **Success criteria** (each maps to tests in `plan/TRACEABILITY.md`):
  - SC-1. For any London date, the album shown is fixed by the committed state and the date: the same on every device and every reload.
  - SC-2. From 07:30:00 London time (GMT or BST) the page shows that date's album; before 07:30 it shows the previous day's album, labelled as such.
  - SC-3. No album is picked if it appears in the imported WhatsApp history within the 730 days before the pick date, except on a relaxed day, when fewer than 11 albums are eligible (D-004 Pick algorithm, chosen by the owner on 2026-11-28, D-026).
  - SC-4. No album is picked twice until every eligible album in the collection has been picked once; then the least recently picked album is reused first.
  - SC-5. Refresh moves through that day's shortlist of up to 10 alternative albums in a fixed order, skipping none and repeating none, and remembers the position on that device for that day.
  - SC-6. Every album shown has a picture: the Cover Art Archive front image, else the Discogs cover image, else a generated placeholder, with the next one used when an image fails to load.
  - SC-7. A late or missed scheduled run does not leave the page blank: the published data carries the choices for the next 7 days, and the run for a date reuses the choice already published for that date.
  - SC-8. The Discogs token never appears in the repository, the site or logs; the raw chat export is never committed, and the imported history holds only Discogs release IDs and dates.
- **Constraints.** Static hosting on GitHub Pages; GitHub Actions on the free plan for a public repository; Node.js 22.23.5; no third-party npm packages at run time or test time; British English in prose.
- **Target users and platforms.** One user (the owner) on a phone browser and a desktop browser: current Safari on iOS, current Chrome on Android and desktop. The scheduled job runs on GitHub-hosted Linux runners.
- **Runtime and deployment.** The site is deployed to GitHub Pages by `actions/deploy-pages`. The daily job runs on `ubuntu-24.04`.
- **Performance and scale.** Collections up to 10,000 items (100 pages at 100 per page, under 2 minutes at the documented 60 requests per minute). The page's first render is under 1 s on a phone over 4G for a `today.json` under 50 kB.
- **Threat model and data sensitivity.** Gate records are public too, so they never hold chat text or secrets (D-023). Secrets: one Discogs personal access token (`DISCOGS_TOKEN`, read-only use). Personal data: the WhatsApp export contains other members' names, phone numbers and messages, and is classified confidential; the derived history (release IDs and dates) and the collection's album titles are classified public by the owner (A-008). Threats: token leak through logs, commits or the page; personal data committed by mistake; a malicious pull request changing the workflow (mitigated by triggers that never run untrusted code with secrets).
- **Data handling and retention.** The chat export is read from a path outside the working tree (or git-ignored) and is never committed or uploaded. The history file is kept indefinitely.
- **Release channel and versioning.** Continuous deployment from `main`; no version numbers. The first public deployment is gate `G-002`.
- **Maintenance.** The owner re-imports the chat export when they want the two-year rule refreshed; the daily commit keeps the repository active so GitHub does not disable the schedule (C-008).

## Records

| ID | Item | Value | Source |
|---|---|---|---|
| A-001 | Target repository | `qualitycoding/daily-listening`, public, default branch `main` (empty when planned) | **Owner's answer** ("Use qualitycoding daily-listening"); probed in 0.1: exists, empty, push and admin permission |
| A-002 | Picture source | Cover Art Archive front image, else Discogs cover image, else a placeholder; Google Photos is out of scope because the Library API can no longer read the owner's library unattended (C-007) and photos in a public repository would be public | Default (intake item 2) |
| A-003 | Discogs access | Personal access token stored as Actions secret `DISCOGS_TOKEN`; it is used only by `daily.yml` (scheduled, push and dispatch runs) and the dispatch-only `contract.yml` (corrected in the 4.7 audit); the Discogs username is stored as Actions variable `DISCOGS_USERNAME` | Default (intake item 3) |
| A-004 | WhatsApp history | The owner exports "Daily Listening" with Include media and hands the zip, or the `.txt` file inside it, to a session (corrected in plan revision 1: the Without media export drops the captions of picture posts, where most albums are named; it matched 45 albums against 909 with media); `npm run import-chat -- <path>` writes `data/listened.json` (release IDs and dates only) for commit; the raw export is never committed. No sample posts were supplied, so the parser accepts the iOS and Android UK-locale formats and the matcher is checked on the real export at gate `G-004` | Default (intake item 4); samples not supplied |
| A-005 | Timing | Two UTC cron entries at 04:17 and 05:17 (before 07:30 London in both GMT and BST); the page reveals the date's album at 07:30 London time | Default (intake item 5); see D-007 |
| A-006 | Repeat rules | Never an album in the WhatsApp history within 730 days of the pick date; no repeats of the app's own picks until the eligible collection is exhausted | Default (intake item 6) |
| A-007 | Refresh | Each day's data includes a shortlist of up to 10 alternatives; Refresh steps through it on the device; the choice is stored in that browser only; the WhatsApp post remains the record of what was played | Default (intake item 7) |
| A-008 | Visibility | Public repository and public Pages site: the full collection (`data/collection.json`), the daily shortlists, the pick history and the derived listening history are public, as the intake item said ("your collection and history are public"). Corrected in Phase 4 (R-010): the earlier text here wrongly said the collection was not published. Explicit consent is asked at G-INT (D-022) | Default (intake item 8) |
| A-009 | Profiles | `software`, `software.deploys = true` | Default (intake item 9) |
| A-010 | Rigour | `standard` | Default (intake item 10) |
| A-011 | Integration route | `pull-request` into `main`; the owner merges. `main` does not exist yet: the implementer creates it (3.12 item 6 makes this `merge-after-gate` for the first integration, see D-011) | Default (intake item 11) |
| A-012 | Notifications | Out of scope | Default (intake item 13) |
| A-013 | Project nature | `hobby`; redistributable reference material preferred; private references allowed under Rule 15 | Default (0.3.1) |
| A-014 | Lesson store | `qualitycoding/Lessons` (exists, private; owner can push per account listing). Not readable from this planning session (access request refused) | Default (intake item 12); probe result recorded in state.json |
| A-015 | Knowledge store | `qualitycoding/knowledge` (exists, private). Not readable from this planning session | Default (intake item 12) |
| A-016 | Shortlist length and lookahead | Shortlist of 10 alternatives; schedule published for today plus 6 days | Planner decision (no intake item); recorded here because it shapes SC-5 and SC-7 |
| A-017 | Album identity | An "album" is a Discogs release ID in the collection; duplicate copies of one release count once; different pressings of one master count as different albums | Planner decision |
| A-018 | Matching WhatsApp posts | A post matches an album when its normalised text contains, as whole words, the album's normalised title and either the normalised first artist or that artist's last word of at least 4 letters; when one matched title's occurrence lies inside the words of another matched title, the shorter match is dropped; other multiple matches are ambiguous; ambiguous or unmatched posts are reported, not guessed (D-009; wording corrected in the 4.7 audit). The album is usually named in a picture's caption, which only an export with media contains (plan revision 1) | Planner decision; checked at `G-004` |
| A-019 | Workflow loops | A push to `main` made with `GITHUB_TOKEN` (the daily data commit) does not start new workflow runs. Independently of that, `daily.yml`'s `push` trigger ignores `data/**` and `site/data/**` (D-025), because the earlier fallback argument was wrong: in cache mode every run rewrites `generatedAt`, so a triggered run would commit again (falsified in the 4.7 audit) | Planner assumption (well-known GitHub behaviour, not re-researched this run); checked in the 4.7 audit |
| A-020 | Performance test in the daily job | `daily.yml` runs the full suite, including T-001n (500 ms budget), before choosing albums. A slow runner could fail the test and skip that day's data; the 7-day lookahead (SC-7) covers such a day | Planner decision; risk R-007 |
