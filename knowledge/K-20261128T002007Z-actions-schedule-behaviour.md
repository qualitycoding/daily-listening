---
id: K-20261128T002007Z-actions-schedule-behaviour
statement: "GitHub Actions schedule triggers run on the default branch only, use UTC unless a timezone is given, have a 5-minute minimum interval, can be delayed under load (worst at the top of the hour) and may be dropped, and are disabled in public repositories after 60 days without repository activity."
status: current
supersedes: []
tags: [subject:github-actions-schedule, tech:github-actions, phase:research]
applies_to_version: version-independent
source: { url: "https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows", doi: "", title: "GitHub Docs: Events that trigger workflows, schedule (located by R5; body not read in session)", locator: "schedule", accessed: "2026-11-28", tier: 1 }
confidence: single-source
derived_from: [C-008]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:20:07Z
---
Generated mechanically from research/claims.json (C-008). Further sources are listed in the claim.
