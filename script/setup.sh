#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

APPLICATION_CONFIGURATION_DIR="$REPO_ROOT/service/auth-application/.configuration"
APPLICATION_SECRET_DIR="$REPO_ROOT/service/auth-application/.secret"
ADMIN_CONFIGURATION_DIR="$REPO_ROOT/service/auth-admin/.configuration"
ADMIN_SECRET_DIR="$REPO_ROOT/service/auth-admin/.secret"

AUTH_DATABASE_USER="${AUTH_DATABASE_USER:-user}"
AUTH_DATABASE_PASSWORD="${AUTH_DATABASE_PASSWORD:-password}"

generate_hex() {
  local bytes="$1"

  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex "$bytes"
    return
  fi

  if command -v node >/dev/null 2>&1; then
    node -e "process.stdout.write(require('node:crypto').randomBytes(${bytes}).toString('hex'))"
    return
  fi

  echo "Error: neither openssl nor node is available to generate secret keys" >&2
  exit 1
}

validate_secret_key() {
  local secret_key="$1"

  if [[ "$secret_key" =~ ^[0-9a-fA-F]{64}$ ]]; then
    return
  fi

  echo "Error: SHARED_SECRET_KEY must be exactly 64 hex characters (32 bytes)" >&2
  exit 1
}

write_gitignore() {
  local target_dir="$1"

  cat > "$target_dir/.gitignore" <<'EOF'
*
!.gitignore
EOF
}

write_auth_application_configuration() {
  mkdir -p "$APPLICATION_CONFIGURATION_DIR"
  write_gitignore "$APPLICATION_CONFIGURATION_DIR"

  cat > "$APPLICATION_CONFIGURATION_DIR/auth-database.name" <<'EOF'
auth
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/auth-database.uri" <<'EOF'
mongodb://mongo:27017
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/auth-service.application.allowed-origins" <<'EOF'
localhost:9010
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/auth-service.application.allowed-return-url-domains" <<'EOF'
localhost:9020
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/auth-service.application.log.level" <<'EOF'
debug
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/auth-service.application.log.path" <<'EOF'
/log
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/auth-service.application.server.host" <<'EOF'
localhost
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/auth-service.application.server.port" <<'EOF'
9010
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/cookie.access-token.domain" <<'EOF'
localhost
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/cookie.access-token.name" <<'EOF'
auth.token.access
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/cookie.identity-token.domain" <<'EOF'
localhost
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/cookie.identity-token.name" <<'EOF'
auth.token.identity
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/cookie.refresh-token.domain" <<'EOF'
localhost
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/cookie.refresh-token.name" <<'EOF'
auth.token.refresh
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/cookie.refreshable-token.domain" <<'EOF'
localhost
EOF

  cat > "$APPLICATION_CONFIGURATION_DIR/cookie.refreshable-token.name" <<'EOF'
auth.token.refreshable
EOF

  echo "Created auth application configuration files in: $APPLICATION_CONFIGURATION_DIR"
}

write_auth_admin_configuration() {
  mkdir -p "$ADMIN_CONFIGURATION_DIR"
  write_gitignore "$ADMIN_CONFIGURATION_DIR"

  cat > "$ADMIN_CONFIGURATION_DIR/auth-database.name" <<'EOF'
auth
EOF

  cat > "$ADMIN_CONFIGURATION_DIR/auth-database.uri" <<'EOF'
mongodb://mongo:27017
EOF

  cat > "$ADMIN_CONFIGURATION_DIR/auth-service.admin.allowed-origins" <<'EOF'
localhost
EOF

  cat > "$ADMIN_CONFIGURATION_DIR/auth-service.admin.log.level" <<'EOF'
debug
EOF

  cat > "$ADMIN_CONFIGURATION_DIR/auth-service.admin.log.path" <<'EOF'
/log
EOF

  cat > "$ADMIN_CONFIGURATION_DIR/auth-service.admin.server.host" <<'EOF'
localhost
EOF

  cat > "$ADMIN_CONFIGURATION_DIR/auth-service.admin.server.port" <<'EOF'
9020
EOF

  cat > "$ADMIN_CONFIGURATION_DIR/auth-service.application.credentials-login-url" <<'EOF'
http://localhost:9010/credentials/login
EOF

  cat > "$ADMIN_CONFIGURATION_DIR/cookie.access-token.name" <<'EOF'
auth.token.access
EOF

  echo "Created auth admin configuration files in: $ADMIN_CONFIGURATION_DIR"
}

write_secret_files() {
  local target_dir="$1"
  local shared_secret_key="$2"
  local service_label="$3"

  mkdir -p "$target_dir"
  write_gitignore "$target_dir"

  printf '%s\n' "$AUTH_DATABASE_USER" > "$target_dir/auth-database.user"
  printf '%s\n' "$AUTH_DATABASE_PASSWORD" > "$target_dir/auth-database.password"
  printf '%s\n' "$shared_secret_key" > "$target_dir/encrypter.secret-key"
  printf '%s\n' "$shared_secret_key" > "$target_dir/jwt.secret-key"

  echo "Created ${service_label} secret files in: $target_dir"
}

SHARED_SECRET_KEY="${SHARED_SECRET_KEY:-$(generate_hex 32)}"
validate_secret_key "$SHARED_SECRET_KEY"

write_auth_application_configuration
write_auth_admin_configuration
write_secret_files "$APPLICATION_SECRET_DIR" "$SHARED_SECRET_KEY" "auth application"
write_secret_files "$ADMIN_SECRET_DIR" "$SHARED_SECRET_KEY" "auth admin"

echo "Setup completed"
