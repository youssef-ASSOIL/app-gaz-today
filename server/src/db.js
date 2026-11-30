// Base de données JSON simple : un fichier data/db.json + une sauvegarde par jour.
// Écriture atomique (fichier temporaire puis renommage) pour ne jamais corrompre les données.
import fs from 'node:fs';
import path from 'node:path';

export const KEYS = [
  'gt_journal', // tournées clôturées
  'gt_tarifs', // prix gaz / consigne / achat Afriquia
  'gt_lang', // langue (fr / ar)
  'gt_ledger', // crédits clients (jamais supprimés)
  'gt_vides', // vides chez les clients
  'gt_partners', // partenaires étrangers
  'gt_etr', // mouvements bouteilles étrangères
  'gt_fer9', // suppléments de prix (fer9)
  'gt_amer', // l3amer
  'gt_bt', // achats / ventes / échanges de bouteilles
  'gt_stk', // stock : inventaires + remorque
  'gt_clients', // fiches clients (ID unique C0001…)
  'gt_staff', // personnel (ID unique L001…)
  'gt_dep', // opérations au dépôt (comptoir)
  'gt_chg', // charges (mécanique, primes de voyage…)
  'gt_four', // fournisseurs (ID F001…)
  'gt_ffac', // factures fournisseurs
  'gt_fpay', // paiements fournisseurs
  'gt_decl', // feuilles envoyées par les livreurs
  'gt_pointage', // présence des employés (jour par jour)
  'gt_paie', // salaires : réglages, paiements, avances, primes, retenues
  'gt_benef', // réglages de la page Bénéfices (marges)
  'gt_fact', // factures clients (dépôt)
  'gt_bc', // bons de commande Afriquia (PDF / portail)
  'gt_bl', // bons de livraison Afriquia (photo + lecture vérifiée)
];

export function createDb(dir) {
  const file = path.join(dir, 'db.json');
  const backups = path.join(dir, 'backups');
  fs.mkdirSync(backups, { recursive: true });

  let data = {};
  if (fs.existsSync(file)) {
    try {
      data = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
      const bad = file + '.corrompu-' + Date.now();
      fs.copyFileSync(file, bad);
      console.error('db.json illisible, copie gardée dans', bad);
      data = {};
    }
  }

  let writing = Promise.resolve();
  function persist() {
    const snapshot = JSON.stringify(data);
    writing = writing.then(async () => {
      const tmp = file + '.tmp';
      await fs.promises.writeFile(tmp, snapshot);
      await fs.promises.rename(tmp, file);
      const day = new Date().toISOString().slice(0, 10);
      const bk = path.join(backups, `db-${day}.json`);
      await fs.promises.writeFile(bk, snapshot);
    }).catch((e) => console.error('Erreur écriture base :', e));
    return writing;
  }

  return {
    all: () => data,
    get: (k) => data[k],
    async set(k, v) { data[k] = v; await persist(); },
    async replace(obj) {
      data = {};
      KEYS.forEach((k) => { if (obj[k] !== undefined) data[k] = obj[k]; });
      await persist();
    },
    file,
  };
}
