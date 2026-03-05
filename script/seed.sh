#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
AUTH_DATABASE_SEED_DIR="$REPO_ROOT/service/mongo/seed/auth"

AUTH_DATABASE_USER="${AUTH_DATABASE_USER:-user}"
AUTH_DATABASE_PASSWORD="${AUTH_DATABASE_PASSWORD:-password}"

if ! command -v docker >/dev/null 2>&1; then
  echo "Error: docker is required to seed MongoDB" >&2
  exit 1
fi

if [[ ! -d "$AUTH_DATABASE_SEED_DIR" ]]; then
  echo "Error: seed directory not found at $AUTH_DATABASE_SEED_DIR" >&2
  exit 1
fi

if ! (cd "$REPO_ROOT" && docker compose ps --status running --services | grep -qx "mongo"); then
  echo "Error: mongo is not running. Start services first with: docker compose up -d" >&2
  exit 1
fi

collections=("users" "credentials" "permissions")
for collection in "${collections[@]}"; do
  seed_file="$AUTH_DATABASE_SEED_DIR/${collection}.json"

  if [[ ! -f "$seed_file" ]]; then
    echo "Error: seed file not found at $seed_file" >&2
    exit 1
  fi

  (cd "$REPO_ROOT" && docker compose exec -T mongo mongoimport \
    --username "$AUTH_DATABASE_USER" \
    --password "$AUTH_DATABASE_PASSWORD" \
    --authenticationDatabase admin \
    --db auth \
    --collection "$collection" \
    --jsonArray \
    --drop) < "$seed_file"

  echo "Seeded auth.${collection} from $seed_file"
done

echo "Seeding completed"
