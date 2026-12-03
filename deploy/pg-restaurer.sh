#!/usr/bin/env bash
# GazToday — revenir à une version précédente d'une donnée (PostgreSQL garde une copie toutes les 30 min pendant 14 jours).
#   bash /opt/gaztoday/deploy/pg-restaurer.sh                 → liste des données et de leurs copies récentes
#   bash /opt/gaztoday/deploy/pg-restaurer.sh gt_journal      → les 30 dernières copies de « gt_journal »
#   bash /opt/gaztoday/deploy/pg-restaurer.sh remettre 1234   → remet la copie n° 1234 (la version actuelle est gardée dans l'historique)
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "À lancer en root"; exit 1; }
set -a; . /etc/gaztoday.env; set +a
q() { psql -X -q -v ON_ERROR_STOP=1 "$@"; }
if [ "${1:-}" = "remettre" ]; then
  ID="${2:?numéro de copie manquant}"; [[ "$ID" =~ ^[0-9]+$ ]] || { echo "numéro invalide"; exit 1; }
  KEY=$(q -At -c "SELECT key FROM gt_kv_history WHERE id = $ID")
  [ -n "$KEY" ] || { echo "copie $ID introuvable"; exit 1; }
  echo "Remettre « $KEY » à la copie n° $ID du $(q -At -c "SELECT to_char(at,'DD/MM/YYYY HH24:MI') FROM gt_kv_history WHERE id = $ID") ? (oui/non)"
  read -r R; [ "$R" = "oui" ] || { echo "annulé"; exit 0; }
  systemctl stop gaztoday
  q -c "BEGIN;
        INSERT INTO gt_kv_history (key, value) SELECT key, value FROM gt_kv WHERE key = '$KEY';
        INSERT INTO gt_kv (key, value, updated_at) SELECT key, value, now() FROM gt_kv_history WHERE id = $ID
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
        COMMIT;"
  rm -f /opt/gaztoday/server/data/pg-a-rattraper
  systemctl start gaztoday
  echo "OK — « $KEY » remis à la copie n° $ID. GazToday redémarré."
elif [ -n "${1:-}" ]; then
  q -c "SELECT id AS \"n°\", to_char(at,'DD/MM/YYYY HH24:MI') AS \"date\", pg_size_pretty(pg_column_size(value)::bigint) AS taille FROM gt_kv_history WHERE key = '${1//\'/}' ORDER BY at DESC LIMIT 30"
else
  q -c "SELECT k.key AS donnee, to_char(k.updated_at,'DD/MM HH24:MI') AS modifiee, (SELECT count(*) FROM gt_kv_history h WHERE h.key = k.key) AS copies FROM gt_kv k ORDER BY k.key"
fi
