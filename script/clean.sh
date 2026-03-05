#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
DRY_RUN="${DRY_RUN:-0}"

if [[ "$DRY_RUN" != "0" && "$DRY_RUN" != "1" ]]; then
  echo "Error: DRY_RUN must be 0 or 1" >&2
  exit 1
fi

run_cmd() {
  if [[ "$DRY_RUN" == "1" ]]; then
    printf '[dry-run]'
    printf ' %q' "$@"
    printf '\n'
    return
  fi

  "$@"
}

remove_path() {
  local path="$1"

  if [[ -e "$path" ]]; then
    run_cmd rm -rf "$path"
    echo "Removed: $path"
  fi
}

clear_dir_preserving_gitignore() {
  local dir="$1"

  if [[ ! -d "$dir" ]]; then
    return
  fi

  while IFS= read -r -d '' entry; do
    run_cmd rm -rf "$entry"
    echo "Removed: $entry"
  done < <(find "$dir" -mindepth 1 ! -name '.gitignore' -print0)
}

echo "Cleaning configuration and secret files..."
clear_dir_preserving_gitignore "$REPO_ROOT/service/auth-application/.configuration"
clear_dir_preserving_gitignore "$REPO_ROOT/service/auth-application/.secret"
clear_dir_preserving_gitignore "$REPO_ROOT/service/auth-admin/.configuration"
clear_dir_preserving_gitignore "$REPO_ROOT/service/auth-admin/.secret"
remove_path "$REPO_ROOT/.secret"

echo "Cleaning dependencies..."
while IFS= read -r node_modules_dir; do
  remove_path "$node_modules_dir"
done < <(find "$REPO_ROOT" -type d -name node_modules -prune -print)

echo "Cleaning artifacts, logs, and temp files..."
remove_path "$REPO_ROOT/artifact"
remove_path "$REPO_ROOT/coverage"
remove_path "$REPO_ROOT/tmp"
remove_path "$REPO_ROOT/certificate"
remove_path "$REPO_ROOT/.yarn/install-state.gz"
remove_path "$REPO_ROOT/yarn-error.log"
clear_dir_preserving_gitignore "$REPO_ROOT/log"

run_cmd mkdir -p "$REPO_ROOT/log/application"
run_cmd mkdir -p "$REPO_ROOT/log/auth-admin"
run_cmd mkdir -p "$REPO_ROOT/log/auth-application"
run_cmd mkdir -p "$REPO_ROOT/log/auth-dashboard"
run_cmd mkdir -p "$REPO_ROOT/log/dashboard"

echo "Cleaning runtime database files..."
clear_dir_preserving_gitignore "$REPO_ROOT/service/mongo/data"

echo "Cleaning generated CSS outputs..."
remove_path "$REPO_ROOT/service/auth-admin/public/stylesheet.css"
remove_path "$REPO_ROOT/service/auth-application/public/stylesheet.css"

echo "Clean completed"
if [[ "$DRY_RUN" == "1" ]]; then
  echo "No files were deleted because DRY_RUN=1"
fi
