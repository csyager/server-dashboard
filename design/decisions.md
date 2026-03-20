# Design Decisions

## Authentication

**Decision: Single shared secret → JWT session**

A password is submitted to `POST /api/auth/login`. The backend compares it to `DASHBOARD_SECRET` from the environment (never stored in code or source control). On success a signed JWT is returned with a 24h expiry. The React app stores it in `localStorage` and sends it as a `Bearer` token on every API call.

**Why not OS user identities (PAM)?**
Exposing PAM over HTTP on an internet-facing service couples web app security to system account security. A compromised web endpoint could grant shell-level access. A separate secret keeps the blast radius contained to the dashboard.

**Trade-offs:**
- No per-user accounts — single secret = single level of access
- Token is stored in `localStorage` (XSS risk); acceptable for a single-user home server, but `httpOnly` cookie would be more hardened if needed later
- 24h expiry is a balance between convenience and session lifetime

---

## Backend: Node.js + Express

**Decision: Node.js with ES modules**

- Same ecosystem as the React frontend (one language, shared mental model)
- `systeminformation` is the most complete cross-platform system metrics library for Node
- `dockerode` provides typed access to the Docker socket without shelling out
- ES modules (`"type": "module"`) used throughout for consistency

**Alternatives considered:**
- Python + FastAPI: great for scripting/metrics but adds a second runtime
- Go: fast and self-contained but more setup for this scope

---

## Backend: Systemd services endpoint

**Decision: Shell out to `systemctl list-units --output=json`**

Rather than parsing `/proc` or using a D-Bus library, `systemctl`'s JSON output mode is stable, well-documented, and gives exactly the fields needed. The backend runs as a `dashboard` user; `systemctl list-units` works without elevated privileges for all user-visible units.

---

## Frontend: React + Vite + Tailwind + Recharts

**Decision: No shadcn/ui component scaffolding; hand-rolled primitives**

shadcn/ui requires running `npx shadcn@latest add [component]` for each component, which pulls in Radix UI primitives. For the small set of components needed (Card, Badge, Button) the overhead wasn't worth it — simpler to write them directly in Tailwind. Recharts is used directly rather than through the shadcn chart wrapper.

**Why Recharts over Chart.js / D3?**
- React-native (declarative JSX, not imperative canvas)
- Responsive containers built in
- Good support for time-series area charts

---

## Polling Strategy

**Decision: Two polling intervals**

| Data | Interval | Reason |
|------|----------|--------|
| CPU, memory, network | 3s | Fast-changing, useful as live graphs |
| Disk, Docker, services | 10s | Slow-changing, no need to hammer |

History is kept in a 60-point rolling buffer per metric (3 minutes of data at 3s cadence). All polling is done client-side via `setInterval` — no WebSockets or SSE, keeping the backend stateless.

---

## Nginx Role

**Decision: Nginx serves static files + reverse proxies `/api/*`**

- The built React bundle is copied to `/var/www/dashboard` and served directly by Nginx (no Node process needed for the frontend in production)
- Only `/api/*` requests are forwarded to the Node backend on `127.0.0.1:3001`
- The backend binds to `127.0.0.1` only — never exposed directly to the internet
- HTTPS via Let's Encrypt / certbot is left as commented config to enable when a domain is in place

---

## Systemd Service Hardening

The `dashboard-backend.service` unit runs as a dedicated `dashboard` user (not root), is in the `docker` group for socket access, and uses:
- `NoNewPrivileges=true`
- `PrivateTmp=true`
- `ProtectSystem=strict`

Secrets are loaded from `/etc/server-dashboard/env` (an `EnvironmentFile` outside the app directory and outside source control).
