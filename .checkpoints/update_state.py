"""Planning tool: refresh artifact hashes and the phase fields in .checkpoints/state.json.
Usage (from repo root): python3 -I .checkpoints/update_state.py <phase> <subphase> [completed-item ...]
"""
import hashlib, json, pathlib, subprocess, sys, datetime

root = pathlib.Path(".")
state_path = root / ".checkpoints/state.json"
state = json.loads(state_path.read_text(encoding="utf-8"))
state["phase"], state["subphase"] = sys.argv[1], sys.argv[2]
for item in sys.argv[3:]:
    if item not in state["completed"]:
        state["completed"].append(item)
    if item in state["pending"]:
        state["pending"].remove(item)
files = subprocess.run(["git", "ls-files", "--cached", "--others", "--exclude-standard"], capture_output=True, text=True, check=True).stdout.split()
state["artifacts"] = {f: hashlib.sha256((root / f).read_bytes()).hexdigest() for f in sorted(files)
                      if not f.startswith(".checkpoints/") and (root / f).is_file()}
state["sequence"] += 1
state["updated_at"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
state_path.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
print("state sequence", state["sequence"], "artifacts", len(state["artifacts"]))
