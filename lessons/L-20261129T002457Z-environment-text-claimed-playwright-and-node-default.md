---
id: L-20261129T002457Z-environment-text-claimed-playwright-and-node-default
title: The session's environment text said Playwright was installed, and the sandbox default Node differed from the pin; only Node was probed at the start
status: active
supersedes: []
recurrence_of: L-20261009T150601Z-browser-tests-could-not-run-in-the-sandbox-so-four-defects-i
occurrences: 1
severity: Medium
tags: [tech:nodejs, tech:playwright, subject:sandbox-environment, phase:verification, kind:environment, kind:verification-gap]
recorded_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:24:57Z
---
## Trigger
A session's environment description lists a tool as pre-installed, or the default runtime version is not the pinned one, and S-000 probes only some of the capabilities the later steps rely on.
## What went wrong
The sandbox default was Node v26.13.0, not the pinned v22.23.5. S-000 caught this, downloaded v22.23.5 into the scratchpad, checked its checksum, put it first on the path and logged it in `DEVIATIONS.md`. Playwright was not installed although the environment text said it was; that was found only at S-007 ("playwright module not found", so no browser run), and again at S-ADVERSARIAL, which installed Playwright in the scratchpad. So the page was first driven in a real browser at the adversarial review, which found AD-001 (Pick another failed when storage was unavailable). This is the same pattern as the earlier lesson about browser tests that could not run in a sandbox.
## Correction
Node and Playwright were installed in the scratchpad only; the system install was not changed. The owner's browser checklist at G-002 covered the live page.
## Prevention rule
At S-000, run a probe for every tool the plan or the environment text names (`node --version`, `python3 --version`, a one-line Playwright import), record each as present or absent in `EXECUTION_LOG.md`, and for each absent tool name the step that will install it and add the deviation row in that commit.
## Detection check
The S-000 log row lists the result of a Playwright import probe as well as the Node version.
## Evidence
EXECUTION_LOG.md rows S-000 and S-007, DEVIATIONS.md row for Node, reviews/ADVERSARIAL_REVIEW.md AD-001 (method: Chromium through Playwright).
