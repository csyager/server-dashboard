#!/usr/bin/env bash
# install.sh — install or update the server dashboard
#
# Safe to re-run: skips steps that are already done, restarts
# the service if it was already running.
#
# Usage:
#   sudo ./install.sh

set -euo pipefail

# ── Config ────────────────────────────────────────────────────────────────────
APP_USER=dashboard
BACKEND_SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/backend" && pwd)"
FRONTEND_SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/frontend" && pwd)"
BACKEND_DEST=/opt/server-dashboard/backend
FRONTEND_DEST=/var/www/dashboard
ENV_FILE=/etc/server-dashboard/env
SYSTEMD_UNIT=dashboard-backend.service
NGINX_SNIPPET=/etc/nginx/snippets/ssl-common.conf
NGINX_SITE=/etc/nginx/sites-available/dashboard

# ── Helpers ───────────────────────────────────────────────────────────────────
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

info()    { echo -e "${GREEN}==>${NC} $*"; }
warn()    { echo -e "${YELLOW}  !${NC} $*"; }
error()   { echo -e "${RED}ERR${NC} $*" >&2; exit 1; }
step()    { echo -e "\n${GREEN}── $* ──${NC}"; }

# ── Preflight ─────────────────────────────────────────────────────────────────
[[ $EUID -ne 0 ]] && error "Run as root: sudo ./install.sh"

step "Checking dependencies"
for cmd in node npm nginx; do
  command -v "$cmd" &>/dev/null && info "$cmd found" || error "$cmd not found — install it first"
done

# ── User ──────────────────────────────────────────────────────────────────────
step "Dashboard user"
if id "$APP_USER" &>/dev/null; then
  info "User '$APP_USER' already exists"
else
  useradd --system --no-create-home --shell /usr/sbin/nologin "$APP_USER"
  info "Created user '$APP_USER'"
fi

if groups "$APP_USER" | grep -q docker; then
  info "User '$APP_USER' already in docker group"
else
  usermod -aG docker "$APP_USER"
  info "Added '$APP_USER' to docker group"
fi

# ── Backend ───────────────────────────────────────────────────────────────────
step "Deploying backend"
mkdir -p "$BACKEND_DEST"
rsync -a --delete \
  --exclude='.env' \
  --exclude='node_modules' \
  "$BACKEND_SRC/" "$BACKEND_DEST/"
chown -R "$APP_USER:$APP_USER" "$BACKEND_DEST"
info "Backend files copied to $BACKEND_DEST"

info "Installing backend dependencies"
cd "$BACKEND_DEST"
sudo -u "$APP_USER" npm install --omit=dev --silent
cd - >/dev/null

# ── Environment file ──────────────────────────────────────────────────────────
step "Environment file"
mkdir -p /etc/server-dashboard
if [[ -f "$ENV_FILE" ]]; then
  info "Env file already exists — leaving it unchanged"
else
  cat > "$ENV_FILE" <<EOF
PORT=3847
CORS_ORIGIN=https://dashboard.home.connoryager.com

# Generate with: node /opt/server-dashboard/backend/scripts/hash-secret.js <password>
DASHBOARD_SECRET_HASH=

# Generate with: openssl rand -hex 32
JWT_SECRET=

JWT_EXPIRES_IN=24h
EOF
  chown "$APP_USER:$APP_USER" "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  warn "Env file created at $ENV_FILE — fill in DASHBOARD_SECRET_HASH and JWT_SECRET before starting"
fi

# ── Systemd ───────────────────────────────────────────────────────────────────
step "Systemd service"
cp "$(dirname "${BASH_SOURCE[0]}")/systemd/$SYSTEMD_UNIT" "/etc/systemd/system/$SYSTEMD_UNIT"
systemctl daemon-reload
info "Installed $SYSTEMD_UNIT"

# ── Frontend ──────────────────────────────────────────────────────────────────
step "Building frontend"
cd "$FRONTEND_SRC"
npm install --silent
npm run build
cd - >/dev/null

mkdir -p "$FRONTEND_DEST"
rsync -a --delete "$FRONTEND_SRC/dist/" "$FRONTEND_DEST/"
info "Frontend deployed to $FRONTEND_DEST"

# ── Nginx ─────────────────────────────────────────────────────────────────────
step "Nginx"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

mkdir -p /etc/nginx/snippets
cp "$SCRIPT_DIR/nginx/ssl-common.conf" "$NGINX_SNIPPET"
info "Installed SSL snippet"

cp "$SCRIPT_DIR/nginx/dashboard.conf" "$NGINX_SITE"
if [[ ! -L /etc/nginx/sites-enabled/dashboard ]]; then
  ln -s "$NGINX_SITE" /etc/nginx/sites-enabled/dashboard
  info "Enabled Nginx site"
else
  info "Nginx site already enabled"
fi

# Check if rate limit zone is already in nginx.conf
if grep -q "zone=login" /etc/nginx/nginx.conf; then
  info "Rate limit zone already configured"
else
  # Insert into the http block
  sed -i '/http {/a\\tlimit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;' /etc/nginx/nginx.conf
  info "Added rate limit zone to nginx.conf"
fi

nginx -t && systemctl reload nginx
info "Nginx reloaded"

# ── Service start/restart ─────────────────────────────────────────────────────
step "Starting service"

# Check env file is filled in before starting
SECRET_HASH=$(grep "^DASHBOARD_SECRET_HASH=" "$ENV_FILE" 2>/dev/null | cut -d= -f2)
JWT=$(grep "^JWT_SECRET=" "$ENV_FILE" 2>/dev/null | cut -d= -f2)

if [[ -z "$SECRET_HASH" || -z "$JWT" ]]; then
  warn "DASHBOARD_SECRET_HASH or JWT_SECRET is missing or empty in $ENV_FILE"
  warn "Fill them in, then run: sudo systemctl start dashboard-backend"
  warn ""
  warn "  Generate secret hash : node $BACKEND_DEST/scripts/hash-secret.js <password>"
  warn "  Generate JWT secret  : openssl rand -hex 32"
else
  if systemctl is-active --quiet dashboard-backend; then
    systemctl restart dashboard-backend
    info "Service restarted"
  else
    systemctl start dashboard-backend
    info "Service started"
  fi
  systemctl status dashboard-backend --no-pager
fi

# ── Done ──────────────────────────────────────────────────────────────────────
echo ""
info "Done! Dashboard available at https://dashboard.home.connoryager.com"
info "To enable on boot: sudo systemctl enable dashboard-backend"
