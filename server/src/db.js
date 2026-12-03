// Base de données : PostgreSQL (si configuré sur le serveur) + copie JSON locale data/db.json.
// • PostgreSQL = la référence : chaque changement y est écrit dans une transaction, avec historique.
// • data/db.json reste écrit à chaque changement (écriture atomique) : copie de secours lisible et
//   base de repli si PostgreSQL est indisponible. Une sauvegarde JSON par jour dans data/backups.
// • Si PostgreSQL a manqué des écritures (panne), le fichier data/pg-a-rattraper est créé et toute
//   la base est renvoyée à PostgreSQL dès qu'il répond de nouveau (ou au redémarrage).
import fs from 'node:fs';
import path from 'node:path';
import { pgEnabled, pgInit, pgLoad, pgWrite, pgPrune, pgKeepOnly } from './pg.js';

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
  'gt_gasoil', // pleins de gasoil (par employé / camion)
  'gt_camdocs', // papiers et entretien des camions
  'gt_msgs', // messages du gérant aux livreurs / gardien
  'gt_msgs_vu', // qui a lu quel message (écrit par le serveur)
  'gt_push', // abonnements aux notifications du téléphone (rappel du soir)
  'gt_alertes', // dernières alertes calculées (pour le résumé du matin)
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

  // ---- PostgreSQL ----
  const lagFile = path.join(dir, 'pg-a-rattraper');
  const st = { pg: false, lag: fs.existsSync(lagFile), lastErr: '' };
  const dirty = new Set();
  const markLag = (e) => { st.lastErr = e.message; if (!st.lag) { st.lag = true; try { fs.writeFileSync(lagFile, new Date().toISOString()); } catch (x) { /* */ } } console.error('PostgreSQL : écriture ratée (gardée dans db.json, sera rattrapée) —', e.message); };
  const clearLag = () => { st.lag = false; st.lastErr = ''; try { fs.unlinkSync(lagFile); } catch (x) { /* */ } };
  const allPairs = () => Object.keys(data).filter((k) => data[k] !== undefined).map((k) => [k, JSON.stringify(data[k])]);

  const ready = (async () => {
    if (!pgEnabled()) { console.log('Base : fichier JSON (PostgreSQL non configuré)'); return; }
    try {
      await pgInit();
      const rows = await pgLoad();
      if (!rows.size || st.lag) {
        // première mise en route, ou PostgreSQL en retard sur db.json → on lui envoie tout
        await pgWrite(allPairs()); clearLag();
        console.log('PostgreSQL : base envoyée depuis db.json (' + Object.keys(data).length + ' données)');
      } else {
        data = Object.fromEntries(rows);
        const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(data)); fs.renameSync(tmp, file);
        console.log('PostgreSQL : connecté, ' + rows.size + ' données chargées');
      }
      st.pg = true;
      setInterval(() => pgPrune().catch(() => {}), 24 * 3600e3).unref();
    } catch (e) {
      markLag(e);
      console.error('PostgreSQL indisponible au démarrage → on continue avec db.json');
      st.pg = true; // on réessaiera à chaque écriture
    }
  })();

  let writing = Promise.resolve();
  function persist(keys) {
    (keys || Object.keys(data)).forEach((k) => dirty.add(k));
    const pairs = st.pg ? (st.lag ? allPairs() : [...dirty].filter((k) => data[k] !== undefined).map((k) => [k, JSON.stringify(data[k])])) : [];
    dirty.clear();
    if (st.pg && pairs.length) {
      const wasLag = st.lag;
      writing = writing.then(() => pgWrite(pairs).then(() => { if (wasLag) { clearLag(); console.log('PostgreSQL : rattrapage terminé'); } }).catch(markLag));
    }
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
    async set(k, v) { data[k] = v; await persist([k]); },
    async replace(obj) {
      data = {};
      KEYS.forEach((k) => { if (obj[k] !== undefined) data[k] = obj[k]; });
      await persist();
      if (st.pg && !st.lag) await pgKeepOnly(Object.keys(data)).catch(markLag);
    },
    ready,
    status: () => ({ mode: st.pg && !st.lag ? 'postgresql' : st.pg ? 'postgresql (rattrapage en attente)' : 'json', erreur: st.lastErr || undefined }),
    file,
  };
}
