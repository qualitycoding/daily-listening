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

- **Refresh the two-year history.** Export "Daily Listening" from WhatsApp without media. Then, in a session with the repository, run:

  ```bash
  npm run import-chat -- private/chat.txt
  ```

  The command prints counts only and writes the unmatched messages to `private/import-review.txt`, which is git-ignored. Read that file privately. Then:

  ```bash
  node scripts/check-no-chat.mjs private/chat.txt .   # must exit 0 before committing
  git add data/listened.json && git commit -m "Re-import listening history"
  ```

  Open the pull request with exactly this body: "Release ids and dates only; matched N, unmatched N." Never paste importer output or messages into a pull request, commit message or issue. Afterwards delete `private/` (R-028).
- **Re-import monthly.** Refresh choices are remembered only on the device, so an album chosen with Refresh counts as played only after the next chat import. Re-importing about once a month keeps the two-year rule accurate (R-014).
- **Branch rules on `main`.** If you add a ruleset or branch protection to `main`, list GitHub Actions as a bypass actor. Otherwise the daily data commit is rejected; the job then goes red and stops deploying (R-013).
- **Bump a pinned action or Node version.** The frozen hygiene tests assert the exact pins (T-008b, T-008f, T-008i). To bump a pin, edit the workflow, the `PINS` table in `tests/t008-hygiene.test.mjs` and `package.json` together, regenerate `tests/FROZEN_MANIFEST.sha256` with `sha256sum tests/*.test.mjs tests/fixtures/* > tests/FROZEN_MANIFEST.sha256`, and open a pull request. This is an owner change to frozen tests (R-020).
- **Rotate the Discogs token.** Generate a new token on Discogs, update the `DISCOGS_TOKEN` secret, then dispatch `contract.yml`.

## Rollback (D-020)

A bad **data** commit (wrong albums) is not reverted, because the push would regenerate the same data. Follow D-020: set `DEPLOY_ENABLED` to `false`; merge a fix pull request that corrects the input and deletes `site/data/today.json`; check the regenerated `site/data/today.json`; set `DEPLOY_ENABLED` to `true`; dispatch `daily.yml` with `regenerate=false`. For a bad **code** change:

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
