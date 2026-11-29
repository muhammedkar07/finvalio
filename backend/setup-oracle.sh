#!/usr/bin/env bash
set -euo pipefail

echo "==> 1. Adding 2GB swap for 1GB Always Free Micro safety..."
if [ ! -f /swapfile ]; then
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

echo "==> 2. Opening HTTP (80) and HTTPS (443) in Oracle Ubuntu iptables..."
sudo iptables -I INPUT 1 -p tcp --dport 80 -j ACCEPT || true
sudo iptables -I INPUT 1 -p tcp --dport 443 -j ACCEPT || true
# Switch from slow/flaky OCI regional mirror to fast global archive.ubuntu.com
sudo sed -i 's|http://[a-z0-9-]*\.clouds\.archive\.ubuntu\.com/ubuntu|http://archive.ubuntu.com/ubuntu|g' /etc/apt/sources.list /etc/apt/sources.list.d/*.sources 2>/dev/null || true
sudo apt-get update -y
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y curl ca-certificates gnupg iptables-persistent debian-keyring debian-archive-keyring apt-transport-https
sudo netfilter-persistent save || true

echo "==> 3. Installing Node.js 22 LTS..."
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

echo "==> 4. Installing Caddy (Automatic Let's Encrypt HTTPS)..."
if ! command -v caddy >/dev/null 2>&1; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg --yes
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
  sudo apt-get update -y
  sudo apt-get install -y caddy
fi

echo "==> 5. Creating /opt/finvalio-api and systemd service..."
sudo mkdir -p /opt/finvalio-api/data
sudo chown -R ubuntu:ubuntu /opt/finvalio-api

if [ ! -f /opt/finvalio-api/.env ]; then
  ADMIN_SECRET=$(openssl rand -hex 24)
  echo "PORT=4000" > /opt/finvalio-api/.env
  echo "FINVALIO_ADMIN_TOKEN=${ADMIN_SECRET}" >> /opt/finvalio-api/.env
  chmod 600 /opt/finvalio-api/.env
fi

sudo tee /etc/systemd/system/finvalio-api.service >/dev/null <<'EOF'
[Unit]
Description=FinValio Mobile & Live Rates API
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/opt/finvalio-api
EnvironmentFile=/opt/finvalio-api/.env
ExecStart=/usr/bin/node /opt/finvalio-api/server.mjs
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable finvalio-api
echo "==> Base setup finished! Ready to copy server.mjs & Caddyfile."
