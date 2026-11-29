---
id: L-20261129T002548Z-protocol-probe-every-named-tool-at-s-000
title: Protocol proposal, S-000 probes every tool that the environment text or the plan names, not only the pinned runtime
status: active
supersedes: []
recurrence_of: null
occurrences: 1
severity: Medium
tags: [subject:sandbox-environment, phase:verification, kind:protocol]
recorded_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:25:48Z
---
## Trigger
The session's environment text lists tools as installed, and the plan's setup commands check only some of them.
## What went wrong
The setup commands in `plan/ENVIRONMENT.md` check Node, npm, the test count, the freeze and the schema script. Playwright, which the environment text listed as installed, was not in the list, and was found missing only at S-007 and S-ADVERSARIAL. The planner's own diagnostic recorded the sandbox's hosts and runtime but not browsers.
## Correction
Proposed wording for the environment-diagnostic step (0.1) and the S-000 template.
## Prevention rule
The 0.1 diagnostic and S-000 each run one probe per tool named in the environment text or in any step's actions, and write present or absent per tool to the state file and `EXECUTION_LOG.md`; an absent tool gets a named installing step.
## Detection check
`.checkpoints/state.json` `diagnostic` lists a browser tool entry; the S-000 log row names it.
## Evidence
Protocol performance table, row "Problems first found during implementation" (Playwright absent, found at S-007); EXECUTION_LOG.md S-000 and S-007 rows.
