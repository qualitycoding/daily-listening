# Operations runbook

## What runs

| Workflow | Trigger | Does |
|---|---|---|
| `.github/workflows/daily.yml` | cron `17 4 * * *` and `17 5 * * *` (UTC), `push` to `main`, `workflow_dispatch` (input `regenerate`, boolean, default `true`) | Runs the tests, then the keep-alive call (enable endpoint, expects 204), then `npm run daily` (skipped when `regenerate` is false), then commits `data/` and `site/data/`, builds `_site`, and deploys when `vars.DEPLOY_ENABLED == 'true'` |
| `.github/workflows/ci.yml` | `pull_request`, `push` | Runs the tests and the freeze check |
| `.github/workflows/contract.yml` | `workflow_dispatch` | Live contract check against Discogs and MusicBrainz |

## Monitoring and alerting

- GitHub emails the owner when a workflow run fails (the account's default notification setting). Every failure mode listed below fails the run visibly. No step swallows errors.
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

  Review the summary and open a pull request with `data/listened.json`. Never commit the export.
- **Rotate the Discogs token.** Generate a new token on Discogs, update the `DISCOGS_TOKEN` secret, then dispatch `contract.yml`.

## Rollback (D-020)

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
