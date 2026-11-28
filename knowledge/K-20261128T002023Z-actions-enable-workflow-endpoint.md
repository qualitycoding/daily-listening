---
id: K-20261128T002023Z-actions-enable-workflow-endpoint
statement: "PUT /repos/{owner}/{repo}/actions/workflows/{workflow_id}/enable sets a workflow's state to active and returns 204; workflow_id may be the file name; it needs Actions write permission (granted to GITHUB_TOKEN by the job's 'actions: write' permission, inferred)."
status: current
supersedes: []
tags: [subject:github-actions-schedule, tech:github-actions, phase:research]
applies_to_version: version-independent
source: { url: "https://docs.github.com/en/enterprise-server@3.22/rest/actions/workflows", doi: "", title: "GitHub REST API: workflows (Enable a workflow)", locator: "Enable a workflow", accessed: "2026-11-28", tier: 1 }
confidence: corroborated
derived_from: [C-024]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:20:23Z
---
Generated mechanically from research/claims.json (C-024). Further sources are listed in the claim.
