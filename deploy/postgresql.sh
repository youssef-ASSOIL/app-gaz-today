#!/usr/bin/env bash
# GazToday — passage à PostgreSQL. À lancer UNE fois en root sur le serveur :
#   bash /opt/gaztoday/deploy/postgresql.sh
# • installe PostgreSQL (seulement accessible depuis le serveur lui-même, port fermé à Internet)
# • crée l'utilisateur et la base « gaztoday » avec un mot de passe aléatoire (jamais affiché)
# • range la connexion dans /etc/gaztoday.env (lisible seulement par root et le service)
# • redémarre GazToday : au premier démarrage, toutes les données de db.json sont copiées dans PostgreSQL
# • ajoute une sauvegarde PostgreSQL (pg_dump) chaque nuit
# On peut le relancer sans danger : rien n'est effacé.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "À lancer en root"; exit 1; }

echo "== 1/5 Installation de PostgreSQL"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq postgresql postgresql-client >/dev/null
systemctl enable --now postgresql >/dev/null

echo "== 2/5 Sauvegarde de sécurité avant le changement"
mkdir -p /var/backups/gaztoday/avant-postgresql
tar -czf "/var/backups/gaztoday/avant-postgresql/data-$(date +%Y-%m-%d_%Hh%M).tar.gz" -C /opt/gaztoday/server data
chmod 700 /var/backups/gaztoday

echo "== 3/5 Utilisateur et base « gaztoday »"
ENVF=/etc/gaztoday.env
if [ -f "$ENVF" ] && grep -q '^PGPASSWORD=' "$ENVF"; then
  PASS=$(grep '^PGPASSWORD=' "$ENVF" | cut -d= -f2-)
else
  PASS=$(openssl rand -hex 24)
fi
sudo -u postgres psql -X -q -v ON_ERROR_STOP=1 -v pass="$PASS" <<'SQL'
SELECT 'CREATE ROLE gaztoday LOGIN' WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'gaztoday') \gexec
ALTER ROLE gaztoday WITH LOGIN PASSWORD :'pass';
SELECT 'CREATE DATABASE gaztoday OWNER gaztoday' WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'gaztoday') \gexec
SQL
umask 077
cat > "$ENVF" <<EOT
# Connexion PostgreSQL de GazToday (ne pas partager)
PGHOST=127.0.0.1
PGPORT=5432
PGUSER=gaztoday
PGDATABASE=gaztoday
PGPASSWORD=$PASS
EOT
chown root:gaztoday "$ENVF"; chmod 640 "$ENVF"

echo "== 4/5 Branchement du service GazToday"
mkdir -p /etc/systemd/system/gaztoday.service.d
cat > /etc/systemd/system/gaztoday.service.d/postgresql.conf <<'EOT'
[Unit]
After=postgresql.service
Wants=postgresql.service
[Service]
EnvironmentFile=/etc/gaztoday.env
EOT
systemctl daemon-reload
systemctl restart gaztoday
sleep 4
journalctl -u gaztoday -n 15 --no-pager | grep -E "PostgreSQL|GazToday API|Base" || true
curl -s http://127.0.0.1:4000/api/health; echo

echo "== 5/5 Sauvegardes (avec pg_dump chaque nuit)"
if [ -f /opt/gaztoday/deploy/sauvegardes.sh ]; then bash /opt/gaztoday/deploy/sauvegardes.sh >/dev/null && echo "sauvegardes à jour"; fi

echo
if curl -s http://127.0.0.1:4000/api/health | grep -q '"db":"postgresql"'; then
  echo "OK ✅  GazToday tourne sur PostgreSQL."
else
  echo "⚠ GazToday tourne encore sur db.json — envoyez-moi :  journalctl -u gaztoday -n 40 --no-pager"
fi
