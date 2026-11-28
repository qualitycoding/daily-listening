# Human gates

Each gate record is written from the template in `HANDOFF.md` (§ Gate record) as `GATE-<id>.md` at the repository root of the implementation branch.

## G-INT: create `main` (route `merge-after-gate`, D-011)

Round limit: no limit. Rounds are numbered in the order they open, and each gate record states its purpose:
- **Review rounds** (the first round, and every round after a `hold`) allow `merge-and-publish`, `hold: <notes>`, `keep-collection-private` and `stop`. Only `merge-and-publish` signs off both the merge and the publication; a bare `merge` is not an allowed response and the gate stays open.
- **Default-branch rounds** (opened only by S-INTEGRATE action 4) allow `default-branch-set` and `stop`.


- **Trigger step:** S-INTEGRATE.
- **Evidence bundle:**
  - the `impl-<run_id>` head commit;
  - the local `node --test --test-reporter=tap "tests/*.test.mjs"` summary (expected `# tests 87`, `# fail 0`);
  - the `sha256sum -c tests/FROZEN_MANIFEST.sha256` output;
  - `reviews/CODE_REVIEW.md` and `reviews/ADVERSARIAL_REVIEW.md`, with every Critical and High finding closed;
  - a diff summary (`git diff --stat` against the generation branch).
- **Questions:**
  1. May `main` be created from this commit and made the default branch?
  2. Publication (D-022): pushing `main` makes these public permanently: your Discogs username (also visible in public workflow logs), your whole Discogs collection (titles, artists, years), your dated listening history from the chat import, the pick history and the 7-day schedule. Do you consent?
  3. Do you also accept that pushing `main` starts a Daily run at once, and from then on the 04:17 and 05:17 UTC schedule commits data to `main` every day. Nothing is deployed while `DEPLOY_ENABLED` is unset. Answer `merge-and-publish` to agree to questions 1 to 3 together, or `keep-collection-private` if the collection must not be published.
- **Allowed responses:** see the round purposes above.
- **Branches:**
  - `merge-and-publish` → S-INTEGRATE actions 3 to 5 (push `main`, set the default branch, check the runs).
  - `default-branch-set` → continue S-INTEGRATE action 5.
  - `keep-collection-private` → halt with `BLOCKED.md`: the planner must replan the data storage (D-022).
  - `hold` → apply the notes through the normal steps and re-open this gate as the next review round.
  - `stop` → `S-RETRO`, `S-KNOW`.

## G-005: credentials

Answer in chat only. Do not edit the gate file or comment on GitHub, because those are public at once, and never paste the token anywhere (R-029). Create `DISCOGS_TOKEN` as a **secret**, not a variable; if a variable of that name exists, delete it (R-051). Later rounds are recorded as `GATE-G-005-r<n>.md`.

- **Trigger step:** S-009 (before S-INTEGRATE, because the first push of `main` runs the daily job).
- **Evidence bundle:** the exact settings to create (names only, never values): Actions secret `DISCOGS_TOKEN` (a Discogs personal access token from https://www.discogs.com/settings/developers) and Actions variable `DISCOGS_USERNAME`.
- **Questions:**
  1. Have you created the secret and the variable?
  2. Is your Discogs collection public or private? Either works, because the token is always sent.
- **Allowed responses:** `credentials-set`, `stop`.
- **Branches:**
  - `credentials-set` → S-INTEGRATE.
  - Round 2 (after a red run in S-INTEGRATE or S-010 caused by a wrong name or token): the same responses.
  - `stop` → `S-RETRO`, `S-KNOW`.

## G-004: listening history import

Answer in chat only, with the allowed response and `id:date` pairs. Do not quote messages, edit the gate file or comment on GitHub (R-029).

- **Trigger step:** S-012.
- **Evidence bundle:**
  - the importer's summary (matched, unmatched, ambiguous, system and added counts);
  - the date range covered.
  The unmatched and ambiguous messages are shown to the owner in chat only. They are never written to the gate record or to any file other than the git-ignored `private/import-review.txt`, which is deleted with `private/` (D-023).
- **Questions:**
  1. Do the matched counts look right for the last two years, and does the `covers` range start at least 730 days back (or is the chat younger than that)? An export that starts later than you expect may have been cut short.
  2. Is `system` what you expect: about 1 for an Android export, and for an iOS export the chat's own notices (group changes) and nothing more? A `system` of 0 on an iOS export that has group changes means the export did not start with the encryption notice (R-083), so a group notice that quotes an album title may count as a listen. If so, answer `accept` as usual: the import is still usable, and R-083 already records the effect.
  3. Should any unmatched or ambiguous post be added by release id? Answer as `id:date` pairs only. Please do not quote messages, because the answer is recorded in a public file.
- **Allowed responses:** `accept`, `accept-with-additions: <id:date, …>`, `re-export: <notes>`, `skip-history`.
- **Branches:**
  - `accept` → commit `data/listened.json` through a pull request.
  - `accept-with-additions` → add the pairs with the importer's `--add` option, then commit.
  - `re-export` → wait for a new file; round 2.
  - `skip-history` → no `data/listened.json`; SC-3 is then vacuous, recorded in `DEVIATIONS.md`.
- **Precondition:** the owner attaches the export file to the implementer's session (S-012 action 1). The gate is opened only once the summary exists. Until then S-012 waits and S-013 may proceed. To close the run without history, the owner answers `skip-history`.

## G-002: first public deployment (external action)

Rounds are numbered in the order they open, and each gate record states its purpose: the first round is a **deploy round**, a **settings round** is opened only by S-013 On failure (at most one), and every later round is a **checklist round**.

- **Trigger step:** S-013.
- **Evidence bundle:**
  - the S-INTEGRATE or S-011 Daily run URL and its data commit;
  - `site/data/today.json` from `main`;
  - the contract-check output from S-010;
  - the residual risks (R-003, R-004, R-005).
- **Questions:**
  1. Have you set Settings → Pages → Source to "GitHub Actions" and created `DEPLOY_ENABLED` with value `true` under Settings → Secrets and variables → Actions → Variables → **Repository variables**? Not as an environment variable and not as a secret: the workflow cannot see those (R-044).
  2. Do you accept the Discogs terms risk (R-004: hotlinked cover images and published album data)?
  3. After the deploy, open the page and work through the browser checklist, then answer below.
  4. (Only when S-INTEGRATE recorded a Daily-run actor other than `qualitycoding`.) GitHub sends failure e-mails for scheduled runs to the account that created or last re-enabled the workflow. Please open Actions → Daily → "…" → Disable workflow, then Enable workflow, so that the e-mails come to you.
- **Browser checklist** (phone and desktop):
  1. A picture, the title and the artist are shown.
  2. Before 07:30 the page says it is yesterday's album.
  3. Refresh shows a different album each time and is disabled at the end.
  4. A reload keeps the Refresh position.
  5. The footer credits Discogs.
  6. For an album that has Cover Art Archive art, the picture loads from archive.org (open it in a new tab to check the address). If the browser console reports a Content-Security-Policy violation for an image, note the host in the answer (R-068).
- **Allowed responses:** round 1: `deploy` (questions 1 and 2 answered yes), or `deploy-notifications-moved` (the same, and question 4 done; required instead of `deploy` whenever question 4 was asked), or `stop`. Checklist rounds: `checklist-passed`, `checklist-failed: <item numbers and notes>`, `stop`. Settings rounds (opened only by S-013 On failure, asking about `DEPLOY_ENABLED` and the Pages source): `settings-fixed`, `stop`; `settings-fixed` → dispatch again and continue S-013.
- **Branches:**
  - `settings-fixed` (settings round) → dispatch `daily.yml` again and continue S-013 action 2.
  - `deploy` or `deploy-notifications-moved` → dispatch `daily.yml` and run the smoke test, then open a checklist round with question 3.
  - `checklist-passed` → S-013 passes. S-RETRO follows once S-012 is also passed or closed (see S-RETRO Depends on).
  - `checklist-failed` → fix through new steps under the default rule, redeploy, then open the next checklist round.
  - `stop` → the owner sets `DEPLOY_ENABLED` to `false`; S-013 is closed; S-RETRO follows once S-012 is passed or closed.
- **Note:** `deploy` signs off the deployment only. `checklist-passed` is a separate sign-off.

## G-HIST: rewrite history after a public leak

- **Trigger:** the decision rule for gate answers on GitHub, when chat text from the export reached a commit on the implementation branch.
- **Evidence bundle:** the commit IDs and file names that contain the text. Never the text itself.
- **Questions:** may the implementation branch's history be rewritten to remove those commits' content? A rewrite alone leaves the old commits reachable by their IDs and in cached views. To purge them you contact GitHub Support ("remove sensitive data"); existing clones or forks cannot be recalled.
- **Allowed responses:** `rewrite`, `leave`.
- **Branches:**
  - `rewrite` → `git checkout -b rebuilt <parent of the first affected commit>`. For each later commit in order: `git cherry-pick -n <commit>`, remove the text if it is an affected commit, run `node scripts/check-no-chat.mjs ../dl-history/private/chat.txt .` (must exit 0), then `git commit -C <commit>`. Append the old-to-new hash mapping to `EXECUTION_LOG.md` and commit it on `rebuilt`. Then `git push --force-with-lease origin rebuilt:impl-gen-20261128T001500Z-daily-listening` and `git checkout -B impl-gen-20261128T001500Z-daily-listening rebuilt` (R-054). This is the only force-push the plan allows, and never to `main`. Record the old and new head commits in `EXECUTION_LOG.md`.
  - `leave` → record it in `DEVIATIONS.md` and continue.

## G-003: lessons and knowledge push

- **Trigger step:** S-KNOW.
- **Evidence bundle:**
  - the lessons and knowledge items to push (IDs, titles, tags);
  - the source register on its own line, with its source count and the number of rows whose licence is `unknown` or `none stated`.
- **Questions:** push to the proposed stores?
- **Proposed targets:** `qualitycoding/Lessons` for `lessons/` and `qualitycoding/knowledge` for `knowledge/`.
- **Allowed responses:** `push-to-proposed`, `push-to: <lesson-target> [knowledge-target]` (without a knowledge target, knowledge items go to the proposed knowledge store), `do-not-push`.
- **Branches:** as in `HANDOFF.md` § S-KNOW.

`G-001` is not applicable (no `math` or `computational` profile).
