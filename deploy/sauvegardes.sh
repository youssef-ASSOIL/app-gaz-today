#!/usr/bin/env bash
# GazToday — sauvegardes automatiques. À lancer UNE fois en root sur le serveur :
#   bash /opt/gaztoday/deploy/sauvegardes.sh
# • toutes les heures : copie de la base (gardée 3 jours)
# • chaque nuit à 03:15 : archive complète base + comptes + photos (gardée 90 jours) + copie PostgreSQL (pg_dump)
# • chaque copie est vérifiée (JSON lisible) avant d'être gardée
set -euo pipefail
mkdir -p /var/backups/gaztoday/heure /var/backups/gaztoday/jour
chmod 700 /var/backups/gaztoday

cat > /usr/local/bin/gaztoday-sauvegarde <<'EOF'
#!/bin/sh
# usage : gaztoday-sauvegarde heure|jour
set -e
D=/opt/gaztoday/server/data
B=/var/backups/gaztoday
T=$(date +%Y-%m-%d_%Hh%M)
node -e "JSON.parse(require('fs').readFileSync('$D/db.json','utf8'));JSON.parse(require('fs').readFileSync('$D/users.json','utf8'))" || { echo "base illisible, copie annulée" >&2; exit 1; }
if [ "$1" = "heure" ]; then
  gzip -c "$D/db.json" > "$B/heure/db-$T.json.gz"
  find "$B/heure" -name 'db-*.json.gz' -mmin +4320 -delete
else
  tar -czf "$B/jour/gaztoday-$T.tar.gz" -C /opt/gaztoday/server data
  find "$B/jour" -name 'gaztoday-*.tar.gz' -mtime +90 -delete
  # PostgreSQL : copie complète de la base (format pg_dump, vérifiée)
  if [ -f /etc/gaztoday.env ] && command -v pg_dump >/dev/null; then
    ( set -a; . /etc/gaztoday.env; set +a
      pg_dump -Fc -f "$B/jour/gaztoday-pg-$T.dump" && pg_restore -l "$B/jour/gaztoday-pg-$T.dump" >/dev/null ) || { echo "pg_dump raté" >&2; rm -f "$B/jour/gaztoday-pg-$T.dump"; }
    find "$B/jour" -name 'gaztoday-pg-*.dump' -mtime +90 -delete
  fi
fi
EOF
chmod 700 /usr/local/bin/gaztoday-sauvegarde

cat > /etc/cron.d/gaztoday <<'EOF'
SHELL=/bin/sh
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
5 * * * *  root /usr/local/bin/gaztoday-sauvegarde heure
15 3 * * * root /usr/local/bin/gaztoday-sauvegarde jour
EOF
rm -f /etc/cron.daily/gaztoday-backup

# première copie tout de suite
/usr/local/bin/gaztoday-sauvegarde heure
/usr/local/bin/gaztoday-sauvegarde jour
echo
ls -lh /var/backups/gaztoday/heure /var/backups/gaztoday/jour | tail -6
echo "OK. Sauvegardes : chaque heure (3 jours) + chaque nuit (90 jours, avec PostgreSQL) dans /var/backups/gaztoday"
