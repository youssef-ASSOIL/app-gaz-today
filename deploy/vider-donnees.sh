#!/usr/bin/env bash
# GazToday — remise à zéro pour le démarrage réel. À lancer en root SUR LE SERVEUR :
#   bash /opt/gaztoday/deploy/vider-donnees.sh
# Garde : personnel (+ camions), noms des clients, comptes de connexion, tarifs et réglages.
# Supprime : tout le reste (tournées, stock, crédits, vides, caisse, charges, factures, paie, BL/BC, étrangers, fournisseurs…)
set -euo pipefail
DATA=/opt/gaztoday/server/data
TS=$(date +%Y%m%d-%H%M)
SAUVE=/var/backups/gaztoday/avant-demarrage-$TS
mkdir -p "$SAUVE"

echo "== Arrêt de l'application"
systemctl stop gaztoday

echo "== Sauvegarde complète dans $SAUVE"
cp -a "$DATA"/. "$SAUVE"/

echo "== Remise à zéro de la base"
node - "$DATA/db.json" <<'EOF'
const fs = require('fs');
const f = process.argv[2];
const d = JSON.parse(fs.readFileSync(f, 'utf8'));
const GARDE = ['gt_staff', 'gt_clients', 'gt_tarifs', 'gt_lang', 'gt_benef'];
const avant = {};
for (const k of Object.keys(d)) {
  if (GARDE.includes(k)) continue;
  avant[k] = Array.isArray(d[k]) ? d[k].length : typeof d[k];
  d[k] = Array.isArray(d[k]) ? [] : (d[k] && typeof d[k] === 'object' ? {} : d[k]);
}
if (d.gt_benef && typeof d.gt_benef === 'object') d.gt_benef.mois = {};   // saisies mensuelles effacées, marges gardées
fs.writeFileSync(f + '.tmp', JSON.stringify(d));
fs.renameSync(f + '.tmp', f);
console.log('Vidé :', Object.entries(avant).filter(([, n]) => n).map(([k, n]) => k + ' (' + n + ')').join(', ') || 'rien');
console.log('Gardé : personnel', (d.gt_staff || []).length, '· clients', (d.gt_clients || []).length);
EOF

echo "== Photos (BL, factures) déplacées dans la sauvegarde"
if [ -d "$DATA/uploads" ]; then rm -rf "$DATA/uploads"; mkdir -p "$DATA/uploads"; fi
rm -f "$DATA"/backups/db-*.json 2>/dev/null || true
chown -R gaztoday:gaztoday "$DATA"

echo "== Redémarrage"
systemctl start gaztoday
sleep 2
systemctl is-active gaztoday
echo
echo "OK. Base remise à zéro. Sauvegarde de l'ancienne : $SAUVE"
