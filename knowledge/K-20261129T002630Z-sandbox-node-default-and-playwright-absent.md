---
id: K-20261129T002630Z-sandbox-node-default-and-playwright-absent
statement: "In the implementation sandbox the default Node was v26.13.0 and Playwright was not installed, although the environment text said it was; Node v22.23.5 from nodejs.org (checksum verified) and Playwright installed in a scratch directory both worked without touching the system install."
status: current
supersedes: []
tags: [subject:sandbox-environment, tech:nodejs, tech:playwright, phase:verification]
applies_to_version: sandbox as observed on 2026-11-28
source: { url: "", doi: "", title: "DEVIATIONS.md and EXECUTION_LOG.md, daily-listening implementation", locator: "DEVIATIONS.md row S-000; EXECUTION_LOG.md rows S-000 and S-007", accessed: "2026-11-29", tier: 1 }
confidence: verified
derived_from: [C-018]
discovered_by: implementer
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-29T00:26:30Z
---
The Node download needed the nodejs.org host to be reachable from the sandbox. Playwright 1.65.1 (Apache-2.0 in its package metadata) was installed in the scratchpad for the adversarial review. A Google Drive connector cannot carry a file as large as a 261 MB zip (the content goes through the context as base64) and a private Drive link cannot be downloaded from the sandbox; an extracted text file attached to the session works.
