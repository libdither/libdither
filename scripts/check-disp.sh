#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

find_disp_dir() {
	if [ -n "${DISP_DIR:-}" ] && [ -d "$DISP_DIR" ]; then
		echo "$DISP_DIR"
		return 0
	fi
	if [ -d "$REPO_ROOT/../disp" ]; then
		echo "$(cd "$REPO_ROOT/../disp" && pwd)"
		return 0
	fi
	if command -v disp >/dev/null 2>&1; then
		local bin
		bin="$(readlink -f "$(command -v disp)")"
		local cand
		cand="$(cd "$(dirname "$bin")/.." && pwd)"
		if [ -f "$cand/src/run.ts" ]; then
			echo "$cand"
			return 0
		fi
	fi
	echo "error: could not locate a disp checkout (set DISP_DIR=/path/to/disp or clone sibling ../disp)" >&2
	return 1
}

DISP_ROOT="$(find_disp_dir)"
TSX="$DISP_ROOT/node_modules/.bin/tsx"
CAPPED="$DISP_ROOT/scripts/capped.sh"

mapfile -t DISP_FILES < <(find "$REPO_ROOT/protocol" -name '*.disp' | sort)
mapfile -t TEST_FILES < <(find "$REPO_ROOT/protocol" -name '*.test.disp' | sort)

if [ "${#DISP_FILES[@]}" -eq 0 ]; then
	echo "no .disp files under protocol/"
	exit 0
fi

echo "==> disp lint --strict (${#DISP_FILES[@]} files)"
"$TSX" "$DISP_ROOT/scripts/lint.ts" --strict "${DISP_FILES[@]}"

for t in "${TEST_FILES[@]}"; do
	echo "==> disp --strict-kernel ${t#"$REPO_ROOT/"}"
	if [ -x "$CAPPED" ]; then
		"$CAPPED" "$TSX" "$DISP_ROOT/src/run.ts" --strict-kernel "$t"
	else
		"$TSX" "$DISP_ROOT/src/run.ts" --strict-kernel "$t"
	fi
done
