#!/usr/bin/env bash
# GazToday — copie des sauvegardes du serveur vers le Mac (2e endroit, hors du serveur).
# À lancer sur le Mac, par exemple une fois par semaine :
#   bash deploy/recuperer-sauvegardes.sh
set -euo pipefail
SERVEUR="root@77.216.167.59"
DEST="$HOME/Documents/GazToday-sauvegardes"
mkdir -p "$DEST"
rsync -az "$SERVEUR:/var/backups/gaztoday/jour/" "$DEST/"
echo "OK. Sauvegardes copiées dans $DEST :"
ls -lh "$DEST" | tail -5
