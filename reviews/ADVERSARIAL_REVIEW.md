# Adversarial review (S-ADVERSARIAL)

Scope: the implementation at branch `impl-gen-20261128T001500Z-daily-listening` (HEAD `8a3c072`, after the S-REVIEW fixes in `5149772`). Reviewer: fresh-context agent that wrote none of the code. Node 22.23.5; Chromium through Playwright for the page. Every experiment ran in a scratch copy of the repository, with fake `fetch` implementations or a loopback HTTP server (no real network; the browser's requests to any non-loopback host were intercepted and aborted). No real credential was read; the fake token strings were invented. The suite was 87 of 87 green in the scratch copy before the attacks. Only this file was written in the real repository.

Method: read HANDOFF "Code review steps" item 2, PLAN S-ADVERSARIAL, ASSUMPTIONS (A-001 to A-020), DECISIONS, CODE_REVIEW (CR-001 to CR-014, not re-reported) and the risk register (R-071 to R-074 accepted, not re-reported), then attacked the nine areas the brief names. Severity follows the Global Rule 4 rubric in HANDOFF.md.

## Result

0 Critical, 1 High, 3 Medium, 10 Low (14 confirmed breaks). The High break blocks S-009 unless it is fixed through the amendment machinery. Dispositions below are suggestions for the planner and the implementer; none has been applied.

| Severity | Count | IDs |
|---|---|---|
| Critical | 0 | none |
| High | 1 | AD-001 |
| Medium | 3 | AD-002, AD-003, AD-004 |
| Low | 10 | AD-005 to AD-014 |

Judgement note on AD-003 and AD-004: both lose or distort data without any message, which the rubric lists under Critical ("silently wrong results"). I rated them Medium because the effect is bounded (a smaller candidate pool that heals at the next successful run, or one sender's posts missing from a two-year blocking list), needs an abnormal upstream response or a hostile chat member, and cannot show the owner an album they have not seen. The planner may raise them.

## Confirmed breaks

### AD-001 "Pick another" does nothing when browser storage is unavailable
- Severity: High (a feature fails with no workaround, under that condition).
- Where: site/app.js:48 and 65-70 with src/core/refresh.js:13-31.
- Reproduction: build the site in a scratch copy, serve `_site/`, and load it in Chromium with an init script that makes `Storage.prototype.setItem` throw, or makes the `window.localStorage` getter throw, or returns null from it. Click the button three times.
- Observed: the title stays on the day's pick after every click; the button stays enabled; the status line stays empty. With working storage the same clicks step through three different albums. All four failing-storage variants (setItem throws, getter throws, getItem throws, storage null) behave the same way.
- Expected: SC-5 says Refresh moves through the shortlist; only the remembering is allowed to be lost. `saveIndex` correctly returns false instead of throwing, but `render()` then re-reads the index from storage, gets 0, and shows the pick again, so the click has no effect.
- Cause: the current index lives only in storage. There is no in-memory copy for the page's lifetime.
- Likely real-world triggers: Safari with all cookies blocked, a locked-down in-app web view, or a full storage quota.
- Suggested disposition: new test needed (via the amendment machinery): load `app.js` against a fake DOM whose storage throws, click twice, and expect the second album. The fix is a module-level index that `saveIndex` mirrors to storage.

### AD-002 When every album is blocked by the history, the same album is picked every day
- Severity: Medium (degraded behaviour, workaround is the Refresh shortlist).
- Where: src/core/pick.js:69-72 (the relaxed branch ignores `lastPicked`).
- Reproduction: `buildSchedule` with three albums, each with a listened entry in the last 730 days (on 2026-01-01, 2026-02-01 and 2026-03-01), start date 2026-06-10, no picks, no previous schedule. Then roll the schedule forward five days, feeding `picksToRecord` back in.
- Observed: the seven-day schedule is the oldest-listened album seven times, all flagged relaxed; the rolling sequence is that album again on each of the next five days.
- Expected: SC-4 says no repeat until the collection is exhausted, and the text of D-004 for the relaxed case says to sort by latest listened date only. The code follows D-004 exactly, so this is a plan-level gap rather than a coding slip. It appears whenever the whole collection falls inside the 730-day window, which is plausible for a small collection after the history import.
- Suggested disposition: new test needed (via the amendment machinery) together with a D-004 amendment: in relaxed mode, order by `lastPicked` first, then by listened date. If the owner accepts the behaviour, record it as an accepted risk instead.

### AD-003 Inconsistent Discogs pagination silently truncates the collection and overwrites the cache
- Severity: Medium (see the judgement note above).
- Where: src/node/discogs.js:73-82 (loop bound taken from every page's own `pagination.pages`; neither `pagination.page` nor `pagination.items` is checked) and src/node/daily.js:71-74 and 108.
- Reproduction (fake fetch, no network): `fetchCollection` against a stub that (a) reports 5 pages on page 1 and 2 pages on page 2, or (b) ignores the `page` parameter and returns the same 100 items with `pages` of 5, or (c) returns `pages` of -3 or 0 together with 100 items.
- Observed: (a) returns 4 albums after 2 requests, (b) returns 100 albums after 5 requests (the same page five times), (c) returns 100 albums after one request. All return normally; `runDaily` then treats the result as a live success and rewrites `data/collection.json` with the short list. Only the case of more than 1000 pages is rejected (confirmed: 10,000 pages throws "malformed: pages" after one request).
- Expected: a page whose number differs from the one requested, or a final album count far below `pagination.items`, should be an error, so the run falls back to the cache (exit 1) and leaves `data/collection.json` alone. Note that `data/collection.json` then also serves as the fallback during a later Discogs outage.
- Suggested disposition: new test needed (via the amendment machinery): a stub with a changing `pages` value must make `fetchCollection` throw.

### AD-004 A forged header line inside a message can silently remove another member's posts from the history
- Severity: Medium (hostile chat member required; silent loss of blocking data).
- Where: src/node/whatsapp.js:53-57 (the chat name is taken from the first header line whose text starts with the encryption notice and that has a sender; every message from that sender is then treated as a system message and skipped without a review line). Related: whatsapp.js:25-35 (date-order detection counts every header-shaped line, including continuation lines).
- Reproduction: parse an Android-style export in which the real notice line has no sender (so the chat name stays null), followed by a normal post from member A that names an album in the collection, followed by a post from member B whose second physical line has the shape of a header for member A and whose text starts with the encryption notice (build the lines in code from a date, a time, a dash, a name and the notice text).
- Observed: every message from member A, before and after, is parsed with `system: true`, so `matchMessages` skips them silently. In the experiment A's album post was not matched and was not listed as unmatched. The same forging technique also attacks the date order. In an export whose real lines are all ambiguous (every day and month field is 12 or below, for example a short chat), one forged line with a day field above 12 flips the whole file to the other order without any message (checked both ways: a day-first file read as month-first, and the reverse). In an export that also has unambiguous real lines, the forged line triggers the date-order conflict error and the import aborts; under a forced date order a forged out-of-range date aborts it with the invalid-date error. The iOS layout, where the real notice comes first with the chat name as sender, held against a forged notice (the forged sender stayed a normal sender).
- Expected: the owner is told when a sender's messages are being discarded, and a single forged line cannot choose which sender is discarded.
- Suggested disposition: new test needed (via the amendment machinery): take the chat name only from the first message of the file, or only from a line that precedes every ordinary message, and report the count of system-treated messages per distinct sender in the summary. Otherwise record as an accepted risk (the format cannot distinguish a forged line from a real one).

### AD-005 The placeholder image breaks on XML-invalid characters, and a lone surrogate takes the whole page down
- Severity: Low (needs an odd album title; SC-6 "every album has a picture" is the property at risk).
- Where: src/core/images.js:14-22.
- Reproduction: in the browser, serve a `today.json` whose pick has the title "Bell", a control character U+0007, then "Ring", and no cover image. Separately, give a title a lone high surrogate.
- Observed: with the control character the page shows the text but the `<img>` is broken (natural width 0), because the data URI is not well-formed XML and there is no later candidate to fall back to. With the lone surrogate `encodeURIComponent` throws `URIError`, `viewModel` throws, and the page shows only "Could not load today's album." A 2 MB title still renders (natural width 500).
- Suggested disposition: accept as risk (Discogs titles do not carry these characters); the cheap fix is to strip characters outside the XML 1.0 range and use `toWellFormed()` before encoding. A test can be added through the amendment machinery if wanted.

### AD-006 A failed write in `runDaily` exits 1 with a stack trace and leaves a half-updated state
- Severity: Low.
- Where: src/node/daily.js:108-121 (writes are not guarded), src/node/daily-cli.js:13.
- Reproduction: copy a valid state, make `site/data` read-only, run the CLI with a stub `fetch` preloaded through `--import`.
- Observed: exit status 1, an uncaught `EACCES` stack on stderr (no `::error::` line), and `data/collection.json`, `data/picks.json` and `data/mbids.json` already rewritten while `site/data/today.json` is the old file. Exit 1 is the code D-014 reserves for "live fetch failed, cache used", so the workflow cannot tell the two apart. The workflow's Commit step still runs (`!cancelled()`) and would commit the partial set.
- Expected: write the four files in a way that fails before any of them changes (for example write all temporary files first, then rename), and return a distinct code.
- Suggested disposition: accept as risk (needs a full disk or a permissions fault on the runner; the next run recomputes).

### AD-007 The "fresh" shortcut trusts `today.json` completely
- Severity: Low (needs a hand-edited or otherwise damaged file).
- Where: src/node/daily.js:53 and 60-63.
- Reproduction: a `today.json` with `generatedFor` set to the run date, `collectionSource` "live", and either an empty `days` array or days whose album ids are missing from `albums`. Run `runDaily` at 04:17 UTC.
- Observed: exit 0 with `fresh: true` and nothing written; the published page then shows "No albums yet." for the whole day (confirmed in Chromium for the empty `days` case). The shape check at step 2 covers `days` only.
- Suggested disposition: accept as risk; D-020's recovery (delete `site/data/today.json`, then dispatch) is the documented way out. A cheap hardening is to apply the fresh shortcut only when every id in `days` is present in `albums`.

### AD-008 `buildSite` deletes any directory named `_site`, including its own source
- Severity: Low (library-level only; the CLI always uses the working directory's `_site`).
- Where: src/node/build-site.js:10 and 20.
- Reproduction: `buildSite({root: X, outDir: Y})` where `Y` is an existing directory named `_site` holding an unrelated file, or where `X` and `Y` are the same directory named `_site`.
- Observed: the unrelated file is deleted; in the second case the sources are deleted and the copy then fails with `ENOENT`. A `..` segment in `outDir` did not change this.
- Suggested disposition: accept as risk (nothing but the CLI calls it in production); T-009 already pins the basename rule.

### AD-009 Several paths are super-linear and have no size guard
- Severity: Low (local tools, owner-supplied input, bounded in practice).
- Where: src/node/whatsapp.js:62 (`normalise`), whatsapp.js:79-84 (`candidatesFor` filter), src/node/daily.js:104-106.
- Measurements: one 50 MB message through the import CLI took 24.6 s and 2.0 GB of memory; a 100 MB export of 700,000 ordinary messages took 10.2 s and 1.0 GB; 10,000 albums that all match one message (same artist, distinct titles) took 8.5 s in `matchMessages` (6,000: 3.1 s; 2,000: 0.37 s), which is quadratic in the number of matched albums; `runDaily` with 60,000 picks entries took 22 s (the duplicate filter is quadratic). A 600 MB file fails cleanly with a length error that carries no chat text.
- Suggested disposition: accept as risk; the real limits (65,000 characters per message, one pick per day) are far below these sizes.

### AD-010 The page renders in several steps, so a hostile `today.json` can leave a mixed screen with the button enabled
- Severity: Low (needs a hand-edited file; the job writes consistent data).
- Where: site/app.js:51-64 (text fields are set before `v.album.artists.join` and the image step can throw; `load()` then only appends the failure message).
- Reproduction: serve a `today.json` whose pick has `artists` as a plain string.
- Observed: the status reads "Could not load today's album." while the previous title text is shown, the label and artist are empty, and the Refresh button is enabled. No script ran in any of the hostile cases (see "Attacks that held").
- Suggested disposition: accept as risk; a cheap fix is to build all values first and assign them in one block.

### AD-011 A corrupt state file's own text is copied into the workflow log, including line breaks
- Severity: Low (needs write access to the repository state files, which already allows far more).
- Where: src/node/daily.js:55.
- Reproduction: a `data/picks.json` that is truncated JSON followed by a line starting with the characters of a workflow command.
- Observed: the message from `JSON.parse` quotes about ten characters either side of the error, newline included, so the log line is split in two and the second line starts with `::`. A ten-character command such as a debug line could be injected; longer commands are cut off.
- Suggested disposition: accept as risk; the fix is to log a fixed message (file name only) or strip control characters from `e.message`.

### AD-012 Very short titles match ordinary words, and silent matches are never shown to the owner
- Severity: Low.
- Where: src/node/whatsapp.js:79-84 with src/node/import-chat.js:92 (only unmatched and ambiguous messages are written for review).
- Reproduction: an album titled "A" by "Cher" and a message that says "a Cher yes".
- Observed: a listened entry is created for that album. A title of one or two letters needs only the artist (or its last word of four or more letters) elsewhere in the message. Matched messages are not reviewed, so the owner cannot spot such a false match at G-004. Empty titles never match (held).
- Suggested disposition: accept as risk (consistent with R-072 and A-018); a possible improvement is to list matches whose normalised title is shorter than three characters in the review file.

### AD-013 Strings from Discogs are stored verbatim, so a server that echoes the request would publish the token
- Severity: Low (needs Discogs, or a proxy in front of it, to echo the Authorization header into an album field).
- Where: src/node/discogs.js:85-98 (only the error path is scrubbed).
- Reproduction: a stub whose item title is the request's token; `fetchCollection` returns it unchanged, and `runDaily` writes it into the public `data/collection.json` and `site/data/today.json`.
- Not an issue today: error messages, thrown messages and the log never contained the token in any of the failure shapes tried (500 with the token in the body, a thrown fetch error that includes it, a 403 body, a non-JSON 200).
- Suggested disposition: accept as risk; a cheap guard is to reject any collection whose serialised form contains the token before writing.

### AD-014 MusicBrainz lookups read only the first relation, and have a long worst case
- Severity: Low.
- Where: src/node/musicbrainz.js:35 and 66-75.
- Reproduction: a 200 response with two relations, the first with a non-UUID release id and the second valid.
- Observed: the result is null (the valid second relation is ignored), so the cover falls back to the Discogs image. When several MusicBrainz releases link one Discogs release, the first listed wins, which may be a different edition's cover.
- Derived, not run: with MusicBrainz unreachable, each of up to 77 shown ids takes 4 attempts at the 30 s timeout plus 14 s of back-off, about 2.9 hours in total, because the job has no `timeout-minutes` (R-074 already accepts the missing limit).
- Suggested disposition: accept as risk.

## Attacks that held

Hostile today.json (areas 1 and 6):
- Script, image and SVG markup in title and artist, tried in the real page, rendered as text; `window.__pwn` stayed undefined in every case; the DOM text equals the input.
- A `javascript:` cover URL, a `data:text/html` cover URL and a `data:image/svg+xml` cover URL with an onload handler: none executed; the CSP blocked the first, and the others fell through to the placeholder.
- A cover URL on a host outside the CSP list: blocked by the CSP, the fallback chain moved on.
- A `__proto__` key in `albums` (raw JSON, not an object literal): ignored.
- A `__proto__` or `constructor` pick id: `viewModel` throws a caught error, the page shows "Could not load", no pollution.
- A 5 MB title and 200,000 day entries: rendered in under a second.
- Missing `days`, `days` null, an empty array, a non-JSON body, and the JSON value null: each ends in a defined message with the button disabled.
- Wrong types for `generatedFor` and `collectionFetchedAt`: no crash except an object-typed `generatedFor` in `viewModel` (caught by the page).

Hostile chat exports (area 2):
- 100 MB export (704,488 messages): 10.2 s, finished, wrote the review file mode 0600.
- 5 MB and 20 MB single-line messages, 200,000 spaces in a row, and long punctuation runs: under 1.3 s each.
- No headers: "no messages recognised", exit 1, nothing written. Mixed day-first and month-first lines: the conflict error with line numbers only.
- Right-to-left and other format characters around and inside headers, senders and text: stripped; parsing and matching unaffected.
- Title with regular-expression characters, empty title, empty `artists`: matching uses plain string search, no regular expression is built from album data; no crash. An album object with no `artists` key throws a `TypeError`, but only from a hand-damaged `collection.json`.
- Message text leakage: a sentinel word planted in matched, unmatched, ambiguous, system and continuation lines appeared only in `private/import-review.txt`. Stdout, stderr, the thrown and printed messages for a bad date, a date-order conflict, no headers, a directory path, an invalid `--add` value and a 600 MB file, `data/listened.json`, and every other file in the repository contained none of it.
- The export path guard: a file inside the repository, `private/../x`, a `private2` look-alike, a symlink in `private/` that points back into the repository, a symlink outside that points into the repository, and a repository root given through a symlink were all refused; a real file in `private/` and a symlink from `private/` to a file outside were accepted.
- CLI argument handling: `--date-order` with no value and an unknown option (`--help`) each exit 1 with a one-line message. An ambiguous date file defaults to day-first by design (D-009) and the covers range at G-004 is the check.

Discogs and MusicBrainz (area 3):
- 10,000 pages: rejected after one request. 1,000 pages: accepted in 1,000 stub requests.
- Redirect to another origin (real loopback servers): the Authorization header was not forwarded to the other origin; a redirect loop ends as a network failure after about 70 ms.
- A stalled response body (headers sent, body never ends, real loopback server): aborted at 30 s; no hang (CR-001 fix holds).
- A 300 MB response body: parsed with 400 MB resident, no crash.
- Token echo: not present in any thrown or logged message for 500, 403, 429-forever, non-JSON, thrown-fetch and 301 stubs.
- Item shapes: missing id, null item, string pages, and a float page count are rejected or bounded; the artist suffix is stripped; the spacer image is dropped; usernames are URL-encoded (a `../` username stays one path segment).
- MusicBrainz: null relations, empty relations, a missing release, a non-UUID id, an upper-case UUID, an array or null body, 400, 429, 500, 503 forever, a thrown fetch and non-JSON bodies all return null or throw the documented error without touching the token.

State files and exit codes (area 4):
- Through `runDaily`: corrupt JSON, an empty file, a BOM, a directory in place of a file, a null element in `albums` or `entries`, a wrong container type, and a non-array `days` or non-integer shortlist all give exit 3 with nothing written; through the real CLI the process status is 3. An empty username or token gives 2. No collection and a failed fetch gives 1 with nothing written. A cached collection with a failed fetch gives 1 and a full schedule.
- Raw-JSON `__proto__` and `constructor` keys in `mbids.json`, `picks.json`, `listened.json` and `collection.json`: no prototype pollution, keys survive a write cycle as plain data.
- A cached `mbids.json` entry with a non-UUID value cannot reach the page (the UUID check holds).
- A 10,000-album collection with 50,000 listened entries: 0.46 s, `today.json` 18.7 kB, below the 50 kB target.

Clock (area 5):
- `londonParts` was compared with an independent British Summer Time rule at about 437,000 instants between 2024 and 2030 (odd stride, seconds included): 0 differences.
- 07:29:59.999 and 07:30:00 in both GMT and BST, 31 December into 1 January, 29 February 2028, midnight London in summer (23:00 UTC), both DST change days at 04:17 and 05:17 UTC: all give the expected reveal date; the 04:17 and 05:17 runs always fall on the same London date as UTC.
- In the real page with a fake clock: before and after 07:30 labels, the 61-second poll flipping from yesterday to today without a reload, stale labels beyond the 7-day window, and the "late" message all behaved as designed.

Pick algorithm (area 7):
- A randomised run of 400 collections (1 to 25 albums, optional history, optional missed days, 80 days each) found no repeat inside any schedule with 7 or more eligible albums, no repeat before the collection is exhausted when the collection is stable and runs are daily, no blocked pick outside relaxed mode, no duplicate or self-containing shortlist, identical output for identical input, and no change to an already published date.
- Collections of 1 and 2 albums: schedules and shortlists are as specified (1 album: empty shortlist). Duplicate release ids in the live path are removed; huge integer ids (up to 1e300) round-trip through `today.json` and the page lookup.
- The 730-day boundary: an entry exactly 730 days before the pick date blocks; one day older does not.

Paths and build (area 8): a `..` segment in `outDir` does not bypass the basename rule, and a relative `outDir` works; the required-file and JSON checks run before the old output is removed (a missing or corrupt `today.json` leaves the old `_site` intact, exit 1).

Workflows (area 9, read-only analysis of `.github/workflows/`):
- No `${{ }}` expression is interpolated into a shell script; inputs, variables and the secret reach steps only through `env`. The only user-controlled input is a boolean used in an `if`.
- The secret is present in exactly two steps (the daily step and the contract workflow's step); the contract workflow is dispatch-only with read permission; CI runs without secrets and without persisted credentials on pull requests, including from forks.
- Third-party actions are pinned to full commit hashes, and the write permission sits at job level. No finding beyond the points below.
- Points for the record, not breaks: any collaborator with write access can dispatch a copy of the workflow from a branch and read the secret (no environment protection on it); the build job's write-capable token is stored in the checkout while the repository's own tests run. Both need write access to the repository, so they are accepted by the threat model.

## Not attacked in depth

- `scripts/check-no-chat.mjs` was read but not attacked: by its own header it only checks senders of 3 or more characters and texts of 12 or more characters, so shorter material passes by design.
- Safari-specific behaviour (for example `Intl` hour cycles and storage rules) cannot be reproduced here; the page was tested in Chromium only.
- Action pins against current releases cannot be checked without network access (R-069 owns that).

## Disposition summary for the planner

| ID | Severity | Suggested disposition |
|---|---|---|
| AD-001 | High | New test via the amendment machinery, then fix; blocks S-009 |
| AD-002 | Medium | Fixed by the D-004 amendment (rotation by the later of last pick and last listen). Tests T-010h, T-010j, T-010k, T-010l; code in commit 1985699 |
| AD-003 | Medium | Fixed. Test T-010e; `fetchCollection` rejects a page number that differs from the one requested, a changing `pages`, and a non-positive `pages` with items (commit 1985699) |
| AD-004 | Medium | Fixed for the chat name (T-010f, T-010g; the `system N` count is logged and returned). The date-order effect of a forged line is accepted as R-080 |
| AD-005 to AD-014 | Low | Accept as risk (suggested R-075 onwards), optional hardening noted in each entry |

## Dispositions (implementer)

| Finding | Severity | Disposition |
|---|---|---|
| AD-001 | High | Fixed. Tests T-010a to T-010d and T-010i (D-026); `createRefreshState` and the page wiring are in commit 1985699 and the merge before it |
| AD-002 | Medium | Fixed by the D-004 amendment (rotation by the later of last pick and last listen). Tests T-010h, T-010j, T-010k, T-010l; code in commit 1985699 |
| AD-003 | Medium | Fixed. Test T-010e; `fetchCollection` rejects a page number that differs from the one requested, a changing `pages`, and a non-positive `pages` with items (commit 1985699) |
| AD-004 | Medium | Fixed for the chat name (T-010f, T-010g; the `system N` count is logged and returned). The date-order effect of a forged line is accepted as R-080 |
| AD-005 to AD-010 | Low | Accepted as R-075 |
| AD-011 to AD-014 | Low | Accepted as R-076 |

## Review of the amendment 1 changes

A fresh-context reviewer read commit 1985699 and `createRefreshState` against D-003, D-004, D-009, D-013 and D-026: 0 Critical, 0 High, 2 Medium, 6 Low, 1 observation. The sort cost of the new relaxed rule was measured at 138 ms for 3,000 albums and 5,000 history entries over seven days.

| Finding | Severity | Disposition |
|---|---|---|
| M1 refresh state rebuilt when the same date's data is re-fetched | Medium | Fixed: the state is keyed on the date only |
| M2 a non-integer `pages` value silently shortens the collection | Medium | Fixed: `page` and `pages` must be integers |
| L1 a failed re-fetch at 07:30 is never retried | Low | Fixed: the reveal date is remembered only after a successful load |
| L2 a 200 response with a bad body replaces good data | Low | Fixed: the body must hold a `days` array |
| L3 a missing album makes the click handler throw | Low | Fixed: the page shows the load-failure text |
| L6 relaxed sort compared dates with `localeCompare` | Low | Fixed: plain comparison |
| L4 a reused day can keep a stale `relaxed` flag; L5 `days: 0` throws | Low | Accepted as R-085 |
| O1 relaxed days that hold blocked albums are never reused | Observation | Follows D-004 as amended; no change |

