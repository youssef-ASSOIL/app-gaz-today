#!/usr/bin/env bash
# GazToday — envoyer l'application du Mac vers le serveur. À lancer sur le Mac, dans le dossier APP_GAZ_TODAY :
#   bash deploy/envoyer.sh            → envoie le code et redémarre (les données du serveur ne sont PAS touchées)
#   bash deploy/envoyer.sh --donnees  → PREMIÈRE FOIS seulement : envoie aussi les données du Mac (base, comptes, photos)
set -euo pipefail
SERVEUR="root@77.216.167.59"
APP=/opt/gaztoday
cd "$(dirname "$0")/.."

echo "== Envoi du code vers $SERVEUR"
rsync -az --delete \
  --exclude node_modules --exclude client/dist --exclude server/data --exclude .DS_Store --exclude '.git' \
  ./ "$SERVEUR:$APP/"

if [ "${1:-}" = "--donnees" ]; then
  echo "== Envoi des données (base, comptes, photos)"
  rsync -az --exclude backups server/data/ "$SERVEUR:$APP/server/data/"
fi

echo "== Construction et redémarrage sur le serveur"
ssh "$SERVEUR" "set -e; cd $APP; chmod -R a+rX $APP/client $APP/server/src $APP/deploy $APP/package.json $APP/server/package.json 2>/dev/null || true; command -v npm >/dev/null || { echo 'Code envoyé. Lancez maintenant : bash $APP/deploy/installer-serveur.sh'; exit 0; }; npm install --prefix server --omit=dev --silent; npm install --prefix client --silent; npm run build --prefix client >/dev/null; chown -R gaztoday:gaztoday $APP; chmod 700 $APP/server/data; systemctl restart gaztoday 2>/dev/null || true; echo OK"
