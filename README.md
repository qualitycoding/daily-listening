# Daily listening

[Open the live page](https://qualitycoding.github.io/daily-listening/)

A small GitHub Pages app that shows one album a day from a Discogs collection. A new album appears at 07:30 (Europe/London) each day. Each one comes with a cover picture. The app avoids repeats, and it skips anything posted in the owner's "Daily Listening" WhatsApp chat in the last two years. A "Pick another" button steps through a short list of alternatives for the day.

The page is static. A scheduled GitHub Actions job (`.github/workflows/daily.yml`) reads the collection from Discogs, chooses the next seven days of albums, commits the data and publishes the site.

## What the owner sets up

All of these are in the repository's Settings.

| Setting | Kind | Where | Purpose |
|---|---|---|---|
| The DISCOGS_TOKEN secret | Actions secret | Secrets and variables, Actions | A Discogs personal access token, used to read the collection |
| DISCOGS_USERNAME | Actions variable | Secrets and variables, Actions, Variables | The Discogs account that owns the collection |
| DEPLOY_ENABLED | Actions variable (repository level) | Same page | Set to `true` when the site should be published. While it is unset, the job still commits data but deploys nothing |
| Pages source | Pages setting | Pages | Set the source to "GitHub Actions" |

## Importing the listening history

The history of albums already posted in the chat is imported locally from a WhatsApp export. The export itself is personal data and must never be committed.

1. In WhatsApp, open the chat and choose Export chat, then **Include media**. Do not choose Without media: that option drops the captions of picture posts, and most albums are posted as a picture with a caption, so almost nothing would match.
2. The export is a zip file that can be hundreds of megabytes because of the pictures. Only the text file inside it is needed. Unzip it and, on a branch (not `main`), save that text file as `private/chat.txt`. The `private/` folder is ignored by git.
3. Run `npm run import-chat -- private/chat.txt`. Add `--date-order dmy` or `--date-order mdy` if the date format is not detected, and `--add <releaseId>:<YYYY-MM-DD>` for each album the importer could not match.
4. The command prints counts only. Messages it could not match are written to `private/import-review.txt`, which is also ignored. Read it privately.
5. Commit only `data/listened.json`, which holds release ids and dates and nothing else, and open a pull request.
6. Delete `private/` afterwards.

## Development

The code needs Node.js 22.23.5 and has no dependencies. Run the tests with `npm test`. The test files in `tests/` are frozen: `sha256sum -c tests/FROZEN_MANIFEST.sha256` must print `OK` for every line.

| Command | Does |
|---|---|
| `npm run daily` | Chooses albums and writes `data/` and `site/data/today.json` (needs the Discogs settings in the environment) |
| `npm run build-site` | Builds the static site into `_site/` |
| `npm run import-chat -- <file>` | Imports a WhatsApp export |
| `npm run contract` | Checks the live Discogs and MusicBrainz responses |

## Operations

Monitoring, routine tasks, rollback and troubleshooting are in [`plan/OPERATIONS.md`](plan/OPERATIONS.md).

## Credits

Data provided by [Discogs](https://www.discogs.com/). Cover art from the [Cover Art Archive](https://coverartarchive.org/) where available.
