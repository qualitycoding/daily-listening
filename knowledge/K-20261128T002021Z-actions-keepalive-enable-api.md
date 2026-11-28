---
id: K-20261128T002021Z-actions-keepalive-enable-api
statement: "GitHub does not define 'repository activity' for the 60-day schedule rule; whether commits pushed with GITHUB_TOKEN count is inferred only. Re-enabling through the REST 'enable a workflow' endpoint with actions: write is the approach keepalive tools moved to."
status: current
supersedes: []
tags: [subject:github-actions-schedule, tech:github-actions, phase:research]
applies_to_version: version-independent
source: { url: "https://www.npmjs.com/package/keepalive-workflow", doi: "", title: "keepalive-workflow package", locator: "README", accessed: "2026-11-28", tier: 4 }
confidence: inferred
derived_from: [C-022]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:20:21Z
---
Generated mechanically from research/claims.json (C-022). Further sources are listed in the claim.
