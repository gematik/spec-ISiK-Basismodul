#!/usr/bin/env bash
#
# Copies the shared FSH files (aliases, rule sets, common search parameters)
# into every IG under publisher-guides that has its own input/fsh folder, so
# that an IG-local SUSHI run can resolve them. The copies are build-time only
# and must not be committed.
#
# Usage:
#   bash scripts/ig-publisher/copy-fsh-commons.sh                 # all IGs
#   bash scripts/ig-publisher/copy-fsh-commons.sh <ig-dir> [...]  # selected IGs
#   bash scripts/ig-publisher/copy-fsh-commons.sh --clean [...]   # remove copies
#
# Environment (optional):
#   FSH_COMMONS_SRC   source folder   (default: Resources/input/fsh/_Commons)
#   IG_PUBLISHER_DIR  single IG dir, used when no <ig-dir> argument is given

set -euo pipefail

REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || (cd "$(dirname "$0")/../.." && pwd))"
cd "$REPO_ROOT"

SRC="${FSH_COMMONS_SRC:-Resources/input/fsh/_Commons}"
TARGET_SUBDIR="input/fsh/_Commons"

clean=false
ig_dirs=()
for arg in "$@"; do
  case "$arg" in
    --clean) clean=true ;;
    -h|--help) sed -n '2,15p' "$0"; exit 0 ;;
    *) ig_dirs+=("${arg%/}") ;;
  esac
done

if [ ${#ig_dirs[@]} -eq 0 ]; then
  if [ -n "${IG_PUBLISHER_DIR:-}" ]; then
    ig_dirs=("${IG_PUBLISHER_DIR%/}")
  else
    for d in publisher-guides/*/; do
      ig_dirs+=("${d%/}")
    done
  fi
fi

echo "=== Copy FSH Commons ==="
echo "Source:  $SRC"
echo "Mode:    $([ "$clean" = true ] && echo clean || echo copy)"
echo "IGs:     ${#ig_dirs[@]}"
echo ""

if [ "$clean" = false ]; then
  if [ ! -d "$SRC" ]; then
    echo "ERROR: Source folder not found: $SRC"
    exit 1
  fi
  shopt -s nullglob
  src_files=("$SRC"/*.fsh)
  shopt -u nullglob
  if [ ${#src_files[@]} -eq 0 ]; then
    echo "ERROR: No .fsh files in $SRC"
    exit 1
  fi
fi

done_count=0
skip_count=0
for ig in "${ig_dirs[@]}"; do
  if [ ! -d "$ig" ]; then
    echo "ERROR: IG directory not found: $ig"
    exit 1
  fi

  fsh_dir="$ig/input/fsh"
  target="$ig/$TARGET_SUBDIR"

  if [ ! -d "$fsh_dir" ]; then
    echo "SKIP  $ig (no input/fsh)"
    skip_count=$((skip_count + 1))
    continue
  fi

  # Always start from an empty target so removed/renamed commons do not linger
  rm -rf -- "$target"

  if [ "$clean" = true ]; then
    echo "CLEAN $target"
  else
    mkdir -p "$target"
    cp -a "$SRC/." "$target/"
    echo "COPY  $SRC -> $target ($(find "$target" -type f -name '*.fsh' | wc -l | tr -d ' ') .fsh files)"
  fi
  done_count=$((done_count + 1))
done

echo ""
echo "=== Summary ==="
echo "Processed: $done_count, skipped: $skip_count"
echo "==============="
