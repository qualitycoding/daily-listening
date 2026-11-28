"""Planning tool (R7): compile the source register from round logs and claims.json, and check completeness.
Run from the repository root: python3 -I research/spikes/build_register.py
Exit status 1 if the completeness check (R7 step 4) fails.
"""
import json, pathlib, re, sys

root = pathlib.Path(".")
RUN = "gen-20261128T001500Z-daily-listening"
KID = "K-20261128T005900Z-source-register-daily-listening"

rows = {}  # url -> row
def norm(u):
    return u.strip().split(" ")[0].rstrip("/")

# Licences read from the source itself in this session (R7 step 2: where the licence was read).
READ_LICENCES = {
    "https://github.com/actions/checkout": ("MIT (LICENSE file at tag v7.0.1)", "adapt with attribution"),
    "https://github.com/actions/setup-node": ("MIT (LICENSE file at tag v7.1.0)", "adapt with attribution"),
    "https://github.com/actions/upload-pages-artifact": ("MIT (LICENSE file at tag v5.0.0)", "adapt with attribution"),
    "https://github.com/actions/deploy-pages": ("MIT (LICENSE file at tag v5.0.1)", "adapt with attribution"),
    "https://github.com/actions/configure-pages": ("MIT (LICENSE file at tag v6.0.0)", "adapt with attribution"),
    "https://github.com/qualitycoding/skills": ("Apache-2.0 (LICENSE file at a87d63c)", "adapt with attribution"),
}

table_re = re.compile(r"^\| (?P<title>[^|]+?) \| (?P<url>[^|]+?) \| (?P<acc>[^|]+?) \| (?P<out>[^|]+?) \| (?P<reason>[^|]+?) \|$")
for log in sorted((root / "research/rounds").glob("round-*.md")):
    in_sources = False
    for line in log.read_text(encoding="utf-8").splitlines():
        if line.startswith("## Sources checked"):
            in_sources = True
            continue
        m = table_re.match(line) if in_sources else None
        if not m or m["url"].strip() in ("URL", "---"):
            continue
        url = norm(m["url"])
        rows.setdefault(url, {"title": m["title"].strip(), "url": url, "accessed": m["acc"].strip(),
                              "outcome": m["out"].strip(), "content": m["reason"].strip(), "claims": set(), "round": log.stem})

claims = json.loads((root / "research/claims.json").read_text(encoding="utf-8"))
for c in claims:
    for s in c["sources"]:
        url = norm(s["url"])
        if url.startswith("research/"):
            continue  # planning spike outputs: produced in this run, not external sources
        r = rows.setdefault(url, {"title": s["title"], "url": url, "accessed": s["accessed"], "outcome": "used",
                                  "content": s["title"], "claims": set(), "round": "claims.json"})
        r["claims"].add(c["id"])

def tier(url):
    if "docs.github.com" in url or "github.blog" in url or "developers.google.com" in url or url.startswith("https://github.com/actions/") \
       or "discogs.com/developers" in url or "support.discogs.com" in url or "musicbrainz.org/doc" in url or "wiki.musicbrainz.org/Cover_Art" in url \
       or "docs.rs/crate" in url or "lxr.kde.org" in url or "pkg.go.dev" in url or url.endswith("Collection.R"):
        return "1"
    if "community" in url or "forum" in url or "discussions" in url or "bugs." in url:
        return "2" if "github.com/orgs" in url or "bugs." in url else "4"
    return "3"

lines = ["| # | Source (title) | URL | Version or date | Accessed | Tier | Outcome | Content (own words) | Claims | Licence or terms (read where) | Permitted use | Access notes |",
         "|---|---|---|---|---|---|---|---|---|---|---|---|"]
unknown = 0
for i, r in enumerate(rows.values(), 1):
    lic, use = None, None
    for k, v in READ_LICENCES.items():
        if r["url"].startswith(k):
            lic, use = v
    if lic is None:
        lic, use = "unknown: page body not readable in this session (search snippets only; fetch not permitted)", "read only"
        unknown += 1
    access = "fetch not permitted in planning session; read via search snippet" if "unknown" in lic else "cloned at pinned tag"
    if r["outcome"] == "unreachable":
        access = "fetch needed owner approval, not given"
    lines.append(f"| {i} | {r['title']} | {r['url']} | as accessed | {r['accessed']} | {tier(r['url'])} | {r['outcome']} | {r['content']} | {', '.join(sorted(r['claims'])) or 'none'} | {lic} | {use} | {access} |")

counts = {}
for r in rows.values():
    counts[r["outcome"]] = counts.get(r["outcome"], 0) + 1
derived = sorted({c for r in rows.values() for c in r["claims"]})
stmt = (f"Source register for the daily-listening planning research (run {RUN}): {len(rows)} external sources checked, "
        + ", ".join(f"{v} {k}" for k, v in sorted(counts.items())) + f"; {unknown} have an unknown licence (page body not readable).")
head = f"""---
id: {KID}
statement: {json.dumps(stmt)}
status: current
supersedes: []
tags: [subject:daily-listening-research, tech:discogs-api, tech:github-actions, tech:whatsapp-export, phase:research, kind:source-register]
applies_to_version: version-independent
source: {{ url: "", doi: "", title: "Source register, run {RUN}", locator: "table below", accessed: "2026-11-28", tier: n/a }}
confidence: single-source
derived_from: [{', '.join(derived)}]
discovered_by: planner
run: {RUN}
recorded_at: 2026-11-28T00:59:00Z
---
Confidence is `single-source`, not `verified`: the R7 step 3 review could not read licences from the live sources (fetching was not permitted), so every row whose licence is `unknown` stays unknown. Rows are in the order first checked.

"""
(root / "knowledge" / f"{KID}.md").write_text(head + "\n".join(lines) + "\n", encoding="utf-8")

# R7 step 4: completeness. The union of URLs in round logs, SOURCES.md and claims.json must equal the register's URLs.
union = set()
for log in (root / "research/rounds").glob("round-*.md"):
    union |= {norm(m["url"]) for line in log.read_text(encoding="utf-8").splitlines() if (m := table_re.match(line)) and m["url"].strip() not in ("URL", "---")}
union |= {norm(s["url"]) for c in claims for s in c["sources"] if not s["url"].startswith("research/")}
srcmd = root / "research/SOURCES.md"
if srcmd.exists():
    union |= {norm(u) for u in re.findall(r"https?://[^\s|)]+", srcmd.read_text(encoding="utf-8"))}
missing = union - set(rows)
extra = set(rows) - union
print(stmt)
if missing or extra:
    print("MISSING:", sorted(missing)); print("EXTRA:", sorted(extra)); sys.exit(1)
print("completeness check passed")
