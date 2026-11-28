# Human gates

Each gate record is written from the template in `HANDOFF.md` (§ Gate record) as `GATE-<id>.md` at the repository root of the implementation branch.

## G-INT: create `main` (route `merge-after-gate`, D-011)

- **Trigger step:** S-INTEGRATE.
- **Evidence bundle:**
  - the `impl-<run_id>` head commit;
  - the local `node --test "tests/*.test.mjs"` summary (expected `# tests 81`, `# fail 0`);
  - the `sha256sum -c tests/FROZEN_MANIFEST.sha256` output;
  - `reviews/CODE_REVIEW.md` and `reviews/ADVERSARIAL_REVIEW.md`, with every Critical and High finding closed;
  - a diff summary (`git diff --stat` against the generation branch).
- **Questions:**
  1. May `main` be created from this commit and made the default branch?
  2. Do you accept that, once `main` exists, the 04:17 and 05:17 UTC schedule starts committing data to `main` (but not deploying, because `DEPLOY_ENABLED` is unset)?
- **Allowed responses:** `merge`, `hold: <notes>`, `stop`.
- **Branches:**
  - `merge` → push `main`, then continue with S-009.
  - `hold` → apply the notes through the normal steps and re-open this gate as round 2.
  - `stop` → `S-RETRO`, `S-KNOW`.

## G-005: credentials

- **Trigger step:** S-009.
- **Evidence bundle:** the exact settings to create (names only, never values): Actions secret `DISCOGS_TOKEN` (a Discogs personal access token from https://www.discogs.com/settings/developers) and Actions variable `DISCOGS_USERNAME`.
- **Questions:**
  1. Have you created the secret and the variable?
  2. Is your Discogs collection public or private? Either works, because the token is always sent.
- **Allowed responses:** `credentials-set`, `stop`.
- **Branches:**
  - `credentials-set` → S-009 continues: dispatch `contract.yml`.
  - `stop` → `S-RETRO`, `S-KNOW`.

## G-004: listening history import

- **Trigger step:** S-010.
- **Evidence bundle:**
  - the importer's summary (matched, unmatched and ambiguous counts);
  - the date range covered;
  - the unmatched and ambiguous messages, shown in chat only and never committed.
- **Questions:**
  1. Do the matched counts look right for the last two years?
  2. Should any unmatched or ambiguous post be added by release id? Answer as `id:date` pairs.
- **Allowed responses:** `accept`, `accept-with-additions: <id:date, …>`, `re-export: <notes>`, `skip-history`.
- **Branches:**
  - `accept` → commit `data/listened.json` through a pull request.
  - `accept-with-additions` → add the pairs with the importer's `--add` option, then commit.
  - `re-export` → wait for a new file; round 2.
  - `skip-history` → no `data/listened.json`; SC-3 is then vacuous, recorded in `DEVIATIONS.md`.
- **Precondition:** the owner supplies the export file. If no file arrives, the gate stays open; S-011 and S-012 may continue meanwhile.

## G-002: first public deployment (external action)

- **Trigger step:** S-012.
- **Evidence bundle:**
  - the S-011 run URL and its data commit;
  - `site/data/today.json` from `main`;
  - the contract-check output from S-009;
  - the residual risks (R-003, R-004, R-005).
- **Questions:**
  1. Have you set Settings → Pages → Source to "GitHub Actions" and created the Actions variable `DEPLOY_ENABLED` with value `true`?
  2. Do you accept the Discogs terms risk (R-004: hotlinked cover images and published album data)?
  3. After the deploy, open the page and work through the browser checklist, then answer below.
- **Browser checklist** (phone and desktop):
  1. A picture, the title and the artist are shown.
  2. Before 07:30 the page says it is yesterday's album.
  3. Refresh shows a different album each time and is disabled at the end.
  4. A reload keeps the Refresh position.
  5. The footer credits Discogs.
- **Allowed responses:** `deploy`, `checklist-passed`, `checklist-failed: <item numbers and notes>`, `stop`.
- **Branches:**
  - `deploy` (questions 1 and 2) → dispatch `daily.yml` and run the smoke test, then ask question 3 as round 2.
  - `checklist-passed` → S-RETRO.
  - `checklist-failed` → fix through new steps under the default rule, redeploy, round 3 onwards.
  - `stop` → set `DEPLOY_ENABLED` to `false` (owner), then S-RETRO.
- **Note:** `deploy` signs off the deployment only. `checklist-passed` is a separate sign-off.

## G-003: lessons and knowledge push

- **Trigger step:** S-KNOW.
- **Evidence bundle:**
  - the lessons and knowledge items to push (IDs, titles, tags);
  - the source register on its own line, with its source count and the number of rows whose licence is `unknown`.
- **Questions:** push to the proposed stores?
- **Proposed targets:** `qualitycoding/Lessons` for `lessons/` and `qualitycoding/knowledge` for `knowledge/`.
- **Allowed responses:** `push-to-proposed`, `push-to: <lesson-target> [knowledge-target]`, `do-not-push`.
- **Branches:** as in `HANDOFF.md` § S-KNOW.

`G-001` is not applicable (no `math` or `computational` profile).
