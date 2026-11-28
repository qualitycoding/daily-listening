# Environment

Every pin below was checked to exist at planning time (1.3.6). Evidence is in `research/spikes/` and `research/SOURCES.md`.

## Runtime and tools

| Item | Pin | Existence check |
|---|---|---|
| Node.js | `22.23.5` (`package.json` `engines.node`; `actions/setup-node` `node-version: '22.23.5'`) | `node --version` printed `v22.23.5` in the planning sandbox (`research/spikes/spike-london-time.out`). ICU 78.3, tz 2026e |
| npm | ships with Node 22.23.5 (10.9.9) | `npm --version` in the sandbox |
| Test runner | built-in `node:test`, `node:assert/strict`; run as `node --test --test-reporter=tap "tests/*.test.mjs"` locally (CI runs `node --test "tests/*.test.mjs"`, where the exit status gates) | `research/spikes/red-run.out` |
| Third-party npm packages | none (D-001). There is no lockfile because there are no dependencies; `package.json` is the manifest | T-008i |
| Python | any Python 3.9 or later on the implementer's side, for `scripts/check_knowledge_schema.py` (S-000, S-RETRO) and the stores' `scripts/build_index.py` (S-KNOW); `ubuntu-24.04` runners ship Python 3. The planner used 3.13.18. S-000 prints `python3 --version` and halts with `BLOCKED.md` if it is missing or older than 3.9 | sandbox `python3 --version` → 3.13.18 |
| `sha256sum` | GNU coreutils on `ubuntu-24.04` and in the sandbox | `research/spikes/freeze-check.out` |
| `git`, `gh` | as installed in the implementer's environment; S-000 action 2 prints `git --version` and `gh --version` | — |

## GitHub Actions

| Action | Commit (pin) | Tag | Check |
|---|---|---|---|
| `actions/checkout` | `3d3c42e5aac5ba805825da76410c181273ba90b1` | v7.0.1 | `git ls-remote` plus shallow clone at the tag (`research/spikes/action-tags.txt`) |
| `actions/setup-node` | `949feb2413d6458794dcd2491c4babbbce0c15c1` | v7.1.0 | same |
| `actions/upload-pages-artifact` | `fc324d3547104276b827a68afc52ff2a11cc49c9` | v5.0.0 | same |
| `actions/deploy-pages` | `368f82528645a54fb793d4d04e342629a3f51346` | v5.0.1 | same; README at the tag gives the permissions |

**Runner label:** `ubuntu-24.04` only (software-ci 3.9 item 2). The label could not be existence-checked from the planning sandbox, because the runner-images listing could not be fetched. The first `ci.yml` run on `main` (S-INTEGRATE action 5) is the check: if its `Set up job` log does not show an Ubuntu 24.04 image, halt with `BLOCKED.md`. The image version printed in that log is recorded in `EXECUTION_LOG.md`.

**CI matrix (3.9):** one job, `ubuntu-24.04` x64. The deliverable is a static web page plus a Node script that only ever runs on GitHub-hosted Linux, so there is nothing to build per platform. Browser coverage is handled by D-018, and the waivers are recorded in D-019.

## Setup commands (run in S-000)

```bash
node --version                      # must print v22.23.5
npm --version
node --test --test-reporter=tap "tests/*.test.mjs"   # must print "# tests 82" (red against stubs, 4 guards pass, D-017)
sha256sum -c tests/FROZEN_MANIFEST.sha256
python3 scripts/check_knowledge_schema.py
```

In the planning sandbox:
- the first two commands printed `v22.23.5` and `10.9.9`;
- the third reported 82 tests, failing against the stubs as designed (`research/spikes/red-run.out`);
- the freeze check passed (`research/spikes/freeze-check.out`);
- the schema check printed `all entries valid`.

## Configuration the owner provides (implementer credentials)

| Name | Kind | Where | Used by |
|---|---|---|---|
| `DISCOGS_TOKEN` | Actions **secret** | Settings → Secrets and variables → Actions | `daily.yml` fetch step, `contract.yml` |
| `DISCOGS_USERNAME` | Actions **variable** | same page, Variables tab | same |
| Pages source | repository setting: Settings → Pages → Source = "GitHub Actions" | owner, at gate G-002 | `deploy-pages` |
| Workflow permissions | default `GITHUB_TOKEN` permissions may stay read-only; each job declares what it needs | — | — |

No sandbox target exists for Discogs. Dry runs use the recorded fixtures in `tests/`.

**Implementer's GitHub credential.** It must push branches, including workflow files (the `workflow` permission); read `qualitycoding/Lessons` and `qualitycoding/knowledge`; and use `gh api`, `gh workflow run` and `gh pr create` on `qualitycoding/daily-listening`. S-000 probes each one. The fallbacks are in `plan/PLAN.md` (§ GitHub access).
