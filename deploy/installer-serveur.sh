#!/usr/bin/env bash
# GazToday — installation du serveur (Ubuntu, Contabo). À lancer UNE fois, en root, sur le serveur :
#   bash /opt/gaztoday/deploy/installer-serveur.sh gaztoday.com
set -euo pipefail
DOMAINE="${1:-gaztoday.com}"
APP=/opt/gaztoday

echo "== 1/6 Mise à jour du système"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y && apt-get upgrade -y
apt-get install -y curl ca-certificates gnupg ufw rsync debian-keyring debian-archive-keyring apt-transport-https unattended-upgrades

echo "== 2/6 Node.js 22"
if ! command -v node >/dev/null || ! node -v | grep -q '^v2[2-9]'; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
node -v

echo "== 3/6 Caddy (HTTPS automatique)"
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y && apt-get install -y caddy
fi
cat > /etc/caddy/Caddyfile <<EOF
www.$DOMAINE {
  redir https://$DOMAINE{uri} permanent
}
$DOMAINE {
  encode gzip
  request_body {
    max_size 30MB
  }
  reverse_proxy 127.0.0.1:4000
}
EOF
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
systemctl restart caddy

echo "== 4/6 Utilisateur et application"
id gaztoday >/dev/null 2>&1 || useradd --system --home $APP --shell /usr/sbin/nologin gaztoday
mkdir -p $APP/server/data
cd $APP
npm install --prefix server --omit=dev
npm install --prefix client
npm run build --prefix client
chown -R gaztoday:gaztoday $APP
chmod 700 $APP/server/data

cat > /etc/systemd/system/gaztoday.service <<EOF
[Unit]
Description=GazToday
After=network.target

[Service]
User=gaztoday
WorkingDirectory=$APP/server
Environment=NODE_ENV=production HOST=127.0.0.1 PORT=4000
ExecStart=/usr/bin/node src/index.js
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now gaztoday
systemctl restart gaztoday

echo "== 5/6 Pare-feu (SSH + web seulement)"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "== 6/6 Sauvegarde chaque nuit (30 derniers jours) + mises à jour de sécurité automatiques"
mkdir -p /var/backups/gaztoday
cat > /etc/cron.daily/gaztoday-backup <<'EOF'
#!/bin/sh
tar -czf /var/backups/gaztoday/data-$(date +%F).tar.gz -C /opt/gaztoday/server data
find /var/backups/gaztoday -name 'data-*.tar.gz' -mtime +30 -delete
EOF
chmod +x /etc/cron.daily/gaztoday-backup
dpkg-reconfigure -f noninteractive unattended-upgrades || true

sleep 2
systemctl --no-pager --lines=5 status gaztoday || true
echo
echo "OK. Ouvrez https://$DOMAINE (le certificat HTTPS arrive dès que le DNS pointe ici)."
