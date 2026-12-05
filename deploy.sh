#!/bin/bash
# Deploy script for Info-site 27 Zagin
# Run with: sudo bash deploy.sh

set -e

if [ "$(id -u)" -ne 0 ]; then
    echo "ERROR: This script must be run as root (use: sudo bash deploy.sh)"
    exit 1
fi

echo "=== Deploying Info-site 27 Zagin ==="

# 1. Create API service
echo "[1/5] Creating API service file..."
cat > /etc/systemd/system/info-27zagin-api.service << 'EOF'
[Unit]
Description=Info-site 27 Zagin API
After=network.target

[Service]
WorkingDirectory=/home/vitalik/info-site/27zagin/app
ExecStart=/usr/bin/dotnet /home/vitalik/info-site/27zagin/app/BorderGuard.API.dll
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=ASPNETCORE_URLS=http://localhost:5360
User=vitalik
Restart=always
RestartSec=5
SyslogIdentifier=info-27zagin-api

[Install]
WantedBy=multi-user.target
EOF

# 2. Create tunnel service
echo "[2/5] Creating tunnel service file..."
cat > /etc/systemd/system/cloudflared-27zagin.service << 'EOF'
[Unit]
Description=cloudflared tunnel (27zagin)
After=network-online.target
Wants=network-online.target

[Service]
ExecStart=/usr/bin/cloudflared --config /etc/cloudflared/27zagin.yml tunnel run
Restart=always
User=root

[Install]
WantedBy=multi-user.target
EOF

# 3. Reload systemd
echo "[3/5] Reloading systemd..."
systemctl daemon-reload

# 4. Enable and start services
echo "[4/5] Starting API service..."
systemctl enable --now info-27zagin-api.service

echo "[5/5] Starting tunnel service..."
systemctl enable --now cloudflared-27zagin.service

# 6. Status check
echo ""
echo "=== Service Status ==="
sleep 2
echo "--- API ---"
systemctl status info-27zagin-api.service --no-pager || true
echo ""
echo "--- Tunnel ---"
systemctl status cloudflared-27zagin.service --no-pager || true

echo ""
echo "=== Testing local access ==="
curl -s -o /dev/null -w "HTTP status: %{http_code}\n" http://localhost:5360 || echo "Cannot reach localhost:5360 yet"

echo ""
echo "=== DEPLOYMENT COMPLETE ==="
echo "Site should be available at: https://27zagin.krpjournal.com"
