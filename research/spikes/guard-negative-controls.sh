#!/usr/bin/env bash
# Planning spike: show that the invariant guards T-008h, T-008i, T-008j, T-008k and T-008l can fail (Rule 14), by planting one violation each in a scratch copy.
set -euo pipefail
src="$(pwd)"
for case in h i j k k2 l; do
  w="$(mktemp -d)"
  cp -r "$src/tests" "$src/package.json" "$src/.gitignore" "$w/"
  mkdir -p "$w/data"
  case $case in
    h) printf '01/12/2025, 07:31 - Sam: a\n02/12/2025, 07:31 - Sam: b\n03/12/2025, 07:31 - Sam: c\n' > "$w/notes.md" ;;
    i) sed -i 's/"private": true,/"private": true, "dependencies": {"left-pad": "1.3.0"},/' "$w/package.json" ;;
    j) printf "token: %s%s\n" "gh""p_" "abcdefghijklmnopqrstuvwxyz0123" > "$w/oops.md" ;;  # built at run time so this script itself never matches the pattern
    k) echo '{"importedAt":"x","entries":[{"date":"2025-12-01","releaseId":1,"sender":"Sam"}]}' > "$w/data/listened.json" ;;
    k2) printf '{}\n' > "$w/data/notes.json" ;;  # an unknown file in data/ (R-049)
    l) printf "%s %s Sam: %s\n" "2025-12-06" "07:45" "Something I do not own" > "$w/GATE-note.md" ;;  # importer-style line, assembled at run time
  esac
  (cd "$w" && git init -q && git add -A -f && git -c user.name=x -c user.email=x@x commit -q -m x)
  if (cd "$w" && node --test --test-name-pattern="T-008${case:0:1} " "tests/t008-hygiene.test.mjs" >/dev/null 2>&1); then
    echo "T-008${case} plant: DID NOT FAIL (guard broken)"; exit 1
  else
    echo "T-008${case} plant: fails as expected on a planted violation"
  fi
done
