# Server Dashboard

A self-hosted home server dashboard with system metrics, Docker containers, systemd services, top processes, and security events. Served over HTTPS via Nginx with JWT authentication.

## What it shows

- CPU usage (aggregate + per-core), memory, and network I/O — live charts with configurable history window
- Disk usage with SMART health status
- Docker container status and resource usage
- Systemd service status
- Top processes by CPU and memory
- Recent failed SSH login attempts (24h)

---

## Prerequisites

Install these before running the install script:

```bash
# Node.js 20+
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Nginx
sudo apt install -y nginx

# Certbot with Route53 plugin (for wildcard SSL cert)
sudo apt install -y certbot python3-certbot-dns-route53

# smartmontools (for SMART disk health)
sudo apt install -y smartmontools

# Docker (if not already installed)
# https://docs.docker.com/engine/install/debian/
```

Verify:
```bash
node --version   # v20+
npm --version
nginx -v
certbot --version
smartctl --version
docker info
```

---

## 1. DNS and SSL certificate

The dashboard runs at `dashboard.home.example.com`. The install assumes a wildcard cert for `*.home.example.com` obtained via DNS-01 challenge against Route53.

### Route53 setup

1. In Route53, create an A record pointing your subdomain to your home IP:
   ```
   dashboard.home.example.com  A  <your-public-ip>
   ```
   A wildcard record (`*.home.example.com`) covers all future subdomains if you prefer.

2. Create an IAM user with programmatic access and this policy:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "route53:GetChange",
           "route53:ChangeResourceRecordSets",
           "route53:ListResourceRecordSets"
         ],
         "Resource": [
           "arn:aws:route53:::change/*",
           "arn:aws:route53:::hostedzone/<YOUR_ZONE_ID>"
         ]
       },
       {
         "Effect": "Allow",
         "Action": ["route53:ListHostedZones"],
         "Resource": "*"
       }
     ]
   }
   ```

3. Configure AWS credentials:
   ```bash
   sudo mkdir -p /root/.aws
   sudo tee /root/.aws/credentials <<EOF
   [default]
   aws_access_key_id = AKIA...
   aws_secret_access_key = ...
   EOF
   sudo chmod 600 /root/.aws/credentials
   ```

### Obtain the wildcard certificate

```bash
sudo certbot certonly \
  --dns-route53 \
  -d "home.example.com" \
  -d "*.home.example.com"
```

Certbot will add a `_acme-challenge` TXT record to Route53 automatically. The certificate is saved to `/etc/letsencrypt/live/home.example.com/`.

If the domain in the cert doesn't match what's in `nginx/ssl-common.conf`, update that file:
```
ssl_certificate     /etc/letsencrypt/live/home.example.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/home.example.com/privkey.pem;
```

---

## 2. Router port forwarding

Forward port **443** (TCP) on your router to your server's local IP. Port 80 is used only for HTTP→HTTPS redirects and can optionally be forwarded as well.

---

## 3. SMART disk health (NVMe)

Grant `smartctl` raw disk access without sudo:

```bash
sudo setcap cap_sys_rawio+ep /usr/bin/smartctl
```

This is required for SMART data to appear in the dashboard. Without it, all drives will show `Unknown` status.

---

## 4. Run the install script

```bash
sudo ./install.sh
```

The script:
- Creates a `dashboard` system user and adds it to the `docker` group
- Deploys backend files to `/opt/server-dashboard/backend` and installs production dependencies
- Creates an env file template at `/etc/server-dashboard/env` (if it doesn't exist)
- Installs and enables the Nginx site and SSL snippet
- Adds a rate-limit zone to `/etc/nginx/nginx.conf`
- Builds the frontend and deploys it to `/var/www/dashboard`
- Installs the systemd service unit

The script is safe to re-run for updates — it skips steps that are already complete and restarts the service if it was running.

---

## 5. Fill in the environment file

The service won't start until both secrets are set:

```bash
sudo nano /etc/server-dashboard/env
```

**Generate the password hash:**
```bash
node /opt/server-dashboard/backend/scripts/hash-secret.js <your-password>
```
Copy the output (`$2a$12$...`) into `DASHBOARD_SECRET_HASH=`.

**Generate the JWT secret:**
```bash
openssl rand -hex 32
```
Copy the output into `JWT_SECRET=`.

The file should look like:
```
PORT=3847
CORS_ORIGIN=https://dashboard.home.example.com

DASHBOARD_SECRET_HASH=$2a$12$...
JWT_SECRET=aabbcc...

JWT_EXPIRES_IN=24h
```

---

## 6. Start and enable the service

```bash
sudo systemctl start dashboard-backend
sudo systemctl enable dashboard-backend   # start on boot

# Check it's running
sudo systemctl status dashboard-backend
```

---

## 7. Verify

```bash
# Backend is listening locally
ss -tlnp | grep 3847

# Nginx is up and config is valid
sudo nginx -t
sudo systemctl status nginx

# HTTPS is reachable
curl -I https://dashboard.home.example.com
```

Navigate to `https://dashboard.home.example.com` and log in with the password you hashed in step 5.

---

## Updating

Pull new code and re-run the install script:

```bash
git pull
sudo ./install.sh
```

The script redeploys the backend and frontend and restarts the service.

---

## File layout

```
.
├── backend/
│   ├── src/
│   │   ├── index.js          # Express app entry point
│   │   ├── collector.js      # Background metrics sampler (3s interval)
│   │   ├── middleware/auth.js
│   │   └── routes/           # auth, metrics, docker, services, processes, security
│   ├── scripts/hash-secret.js
│   └── .env.example
├── frontend/
│   └── src/
│       ├── pages/            # Login, Dashboard
│       ├── components/       # Charts, panels, UI primitives
│       ├── hooks/            # usePolling, useHistory
│       └── lib/api.js
├── nginx/
│   ├── dashboard.conf        # Nginx site config
│   └── ssl-common.conf       # Shared SSL settings
├── systemd/
│   └── dashboard-backend.service
├── install.sh                # Install/update script
└── setup.sh                  # Dev: npm install in both workspaces
```

---

## Development

```bash
./setup.sh              # install all dependencies

# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev  # → http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://localhost:3001` (configured in `frontend/vite.config.js`). Update the port there if you run the backend on a different port locally.
