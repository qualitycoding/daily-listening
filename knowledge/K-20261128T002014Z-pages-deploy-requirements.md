---
id: K-20261128T002014Z-pages-deploy-requirements
statement: "actions/deploy-pages needs job permissions pages: write and id-token: write and the github-pages environment; enabling Pages from configure-pages needs a token other than GITHUB_TOKEN, so the owner sets Pages source to 'GitHub Actions' by hand."
status: current
supersedes: []
tags: [subject:github-pages-actions-deploy, tech:github-actions, tech:github-pages, phase:research]
applies_to_version: v5.0.1
source: { url: "https://github.com/actions/deploy-pages/blob/368f82528645a54fb793d4d04e342629a3f51346/README.md", doi: "", title: "deploy-pages README at v5.0.1", locator: "lines 31-36, 77-78", accessed: "2026-11-28", tier: 1 }
confidence: verified
derived_from: [C-015]
discovered_by: planner
run: gen-20261128T001500Z-daily-listening
recorded_at: 2026-11-28T00:20:14Z
---
Generated mechanically from research/claims.json (C-015). Further sources are listed in the claim.
