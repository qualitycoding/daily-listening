# Operations runbook

## What runs

| Workflow | Trigger | Does |
|---|---|---|
| `.github/workflows/daily.yml` | cron `17 4 * * *` and `17 5 * * *` (UTC), `push` to `main`, `workflow_dispatch` (input `regenerate`, boolean, default `true`) | Runs the tests, then the keep-alive call (enable endpoint, expects 204), then `npm run daily` (skipped when `regenerate` is false), then commits `data/` and `site/data/`, builds `_site`, and deploys when `vars.DEPLOY_ENABLED == 'true'` |
| `.github/workflows/ci.yml` | `pull_request`, `push` | Runs the tests and the freeze check |
| `.github/workflows/contract.yml` | `workflow_dispatch` | Live contract check against Discogs and MusicBrainz |

## Monitoring and alerting

- GitHub e-mails failures of scheduled runs to the account that created, or last re-enabled, the workflow. S-INTEGRATE records that account, and G-002 question 4 moves it to the owner if needed (R-015). Every failure mode listed below fails the run visibly. No step swallows errors.
- If the date is past the end of the published 7-day schedule, the page labels the last day it has as stale (T-004h). Inside the 7 days a missed run is invisible on the page, by design (SC-7), but the red run e-mails the owner.
- Exit codes from `npm run daily`:
  - 0: ok.
  - 1: the Discogs fetch failed. The schedule was built from the cache, the run is red, and data is still committed and deployed by the steps that follow under `if: ${{ !cancelled() }}`.
  - 2: configuration error. The run is red and nothing is written.
  - 3: a state file is corrupt. The run is red and nothing is written.

## Routine tasks

- **Refresh the two-year history.** This is for the owner, or a later session, after the implementation run; during the run the import is S-012. Export "Daily Listening" from WhatsApp with **Include media**, not Without media: most albums are posted as a picture with the album in its caption, and the Without media export drops those captions, so the first import matched only 45 albums instead of 909 (corrected in plan revision 1). The export is a zip. With media, WhatsApp exports at most the latest 10,000 messages, so check below that it reaches back two years. Then, in a clean checkout of the repository with no uncommitted changes, do this on a branch, never on `main`:

  ```bash
  git fetch origin main
  git checkout -B reimport-$(date -u +%Y%m%d) origin/main
  mkdir -p private          # copy the export zip to private/export.zip
  unzip -o private/export.zip -d private/
  # rename the one .txt file it contains (_chat.txt on iOS) to private/chat.txt; ask if there is more than one
  npm run import-chat -- private/chat.txt
  ```

  The command prints counts only and writes the unmatched messages to `private/import-review.txt`, which is git-ignored. Read that file privately. Check that `matched` is in the hundreds, not a few dozen (a few dozen means the export was made Without media: export again with Include media), that the `covers` end date is within a week of the export, and that the `covers` start date is at least two years before it (otherwise the chat has passed the 10,000-message limit for exports with media: ask for help). If `matched` is 0 or the `covers` end date is wrong, the phone's date format was not recognised: stop and ask for help (R-040). Separately, check `system`: about 1 for an Android export; for an iOS export, the chat's own notices (group changes). A `system` of 0 on an iOS export that has group changes means the export did not start with the encryption notice, so a group notice quoting an album title may count as a listen (R-083); the import is still usable. Only then:

  ```bash
  git add data/listened.json
  node scripts/check-no-chat.mjs private/chat.txt .   # after git add, before git commit; must exit 0
  node --test "tests/*.test.mjs"                       # must pass
  git commit -m "Re-import listening history"
  git push -u origin HEAD
  gh pr create --base main --title "Re-import listening history" --body "Release ids and dates only; matched <n>, unmatched <n>."   # put the real counts in
  ```

  Never paste importer output or messages into a pull request, commit message or issue. Once the pull request is merged, delete `private/` (R-028). The new history takes effect from the next scheduled run.
- **Re-import monthly.** Refresh choices are remembered only on the device, so an album chosen with Refresh counts as played only after the next chat import. Re-importing about once a month keeps the two-year rule accurate (R-014).
- **Branch rules on `main`.** If you add a ruleset or branch protection to `main`, list GitHub Actions as a bypass actor. Otherwise the daily data commit is rejected; the job then goes red and stops deploying (R-013).
- **Bump a pinned action or Node version.** The frozen hygiene tests assert the exact pins (T-008b, T-008f, T-008i). To bump a pin, edit the workflow, the `PINS` table in `tests/t008-hygiene.test.mjs` and `package.json` together, regenerate `tests/FROZEN_MANIFEST.sha256` with `sha256sum tests/*.test.mjs tests/fixtures/* > tests/FROZEN_MANIFEST.sha256`, and open a pull request. This is an owner change to frozen tests (R-020).
- **Day-50 check.** About 50 days after launch, run `gh api repos/qualitycoding/daily-listening/actions/workflows/daily.yml --jq .state` (expect `active`) and check that the latest scheduled run is under a day old: `gh run list --workflow daily.yml --event schedule --limit 1 --json createdAt` (R-005, R-033).
- **Rotate the Discogs token.** Generate a new token on Discogs, update the `DISCOGS_TOKEN` secret, then dispatch `contract.yml`.

## Rollback (D-020)

A bad **data** commit (wrong albums) is not reverted, because the push would regenerate the same data. Follow D-020: set `DEPLOY_ENABLED` to `false`; merge a fix pull request that corrects the input and deletes `site/data/today.json`; dispatch `daily.yml` with `regenerate=true` (the merge itself starts no run); check the regenerated `site/data/today.json`; set `DEPLOY_ENABLED` to `true`; dispatch `daily.yml` with `regenerate=false`. For a bad **code** change:

```bash
# 1. Find the commit that broke the site.
git log --oneline -n 20 main
# 2. Revert it and push; the push trigger redeploys the previous state.
git revert --no-edit <bad-commit>
git push origin main
# 3. To redeploy what is on main without choosing new albums:
gh workflow run daily.yml --ref main -f regenerate=false
```

If `gh workflow run` is refused, use the Actions tab instead: Daily → Run workflow → untick "regenerate".

To take the site offline, set the variable `DEPLOY_ENABLED` to `false` and then disable Pages under Settings → Pages.

## Post-release verification

The deploy job's "Smoke test" step (Appendix W in `plan/PLAN.md`) fetches `<page_url>data/today.json?run=<run id>` up to 5 times, 30 s apart. It passes when the live `generatedFor` equals the `generatedFor` of the `_site` the build job uploaded, and otherwise fails the job. The page labels data as stale only after the 7-day schedule has run out (T-004h).

## Escalation

There is one owner, `qualitycoding`, and no on-call rota. A red run waits for the owner, and the page keeps working for up to 6 days on the published lookahead (SC-7).

## Keep-alive

The step calls `PUT repos/{owner}/{repo}/actions/workflows/daily.yml/enable` with the job token (`actions: write`) and requires HTTP 204. If it returns 403, follow the decision rule in `plan/DECISIONS.md`.
