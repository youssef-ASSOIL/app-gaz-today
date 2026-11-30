// Serveur Express GazToday : API REST + fichiers du client React (après "npm run build").
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDb, KEYS } from './db.js';
import { createAuth } from './auth.js';
import { lireBL, apiKey, MODELS, normalise, controles } from './blread.js';
import { parsePdf, parsePortail } from './afriquia.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// lecture simple de server/.env (sans dépendance)
const envFile = path.join(__dirname, '..', '.env');
if (fs.existsSync(envFile)) {
  fs.readFileSync(envFile, 'utf8').split(/\r?\n/).forEach((l) => {
    const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  });
}

const PORT = Number(process.env.PORT) || 4000;
const DATA_DIR = path.resolve(path.join(__dirname, '..'), process.env.DATA_DIR || './data');
const db = createDb(DATA_DIR);
const auth = createAuth(DATA_DIR);

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));

// photos (chèques, virements) : enregistrées dans data/uploads
const UP_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UP_DIR, { recursive: true });
app.use('/api/files', express.static(UP_DIR, { maxAge: '30d', fallthrough: false }));

// connexion obligatoire (sauf santé, connexion et photos)
app.post('/api/login', (req, res) => {
  const r = auth.login(req.body && req.body.username, req.body && req.body.password);
  if (!r) return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect' });
  res.json(r);
});
app.use('/api', (req, res, next) => {
  if (req.path === '/health' || req.path === '/login' || req.path.startsWith('/files/')) return next();
  const h = req.get('authorization') || '';
  const u = auth.verify(h.startsWith('Bearer ') ? h.slice(7) : '');
  if (!u) return res.status(401).json({ error: 'Connexion requise' });
  req.user = u;
  next();
});
const only = (...roles) => (req, res, next) => (roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'Accès refusé' }));
const STAFF = only('admin', 'gerant');

app.get('/api/me', (req, res) => res.json(auth.pub(req.user)));

// comptes (administrateur seulement)
app.get('/api/users', only('admin'), (req, res) => res.json(auth.list()));
app.post('/api/users', only('admin'), (req, res) => { const r = auth.add(req.body || {}); r.err ? res.status(400).json({ error: r.err }) : res.json(r.user); });
app.put('/api/users/:id', only('admin'), (req, res) => { const r = auth.update(req.params.id, req.body || {}); r.err ? res.status(400).json({ error: r.err }) : res.json(r.user); });
app.put('/api/me/password', (req, res) => {
  const p = req.body && req.body.password;
  if (!p || String(p).length < 4) return res.status(400).json({ error: 'Mot de passe trop court' });
  const r = auth.update(req.user.id, { password: p });
  res.json({ ok: true, user: r.user });
});

// espace livreur : ce dont il a besoin pour remplir sa feuille, sans les finances de la société
app.get('/api/liv/context', only('livreur', 'remorque', 'admin', 'gerant'), (req, res) => {
  const staff = (db.get('gt_staff') || []).find((s) => s.id === req.user.sid) || null;
  const pref = staff && staff.pref ? staff.pref : '';
  const clients = (db.get('gt_clients') || []).filter((c) => c.actif !== false)
    .map((c) => ({ id: c.id, code: (c.pref ? c.pref + '-' : '') + c.id, nom: c.nom, tel: c.tel || '', mine: !!pref && c.pref === pref }))
    .sort((a, b) => (b.mine - a.mine) || a.nom.localeCompare(b.nom));
  res.json({ user: auth.pub(req.user), staff: staff && { id: staff.id, nom: staff.nom, camion: staff.camion || '', pref }, tarifs: db.get('gt_tarifs') || null, clients });
});
// crédits des clients du livreur — lecture seule (calculés côté serveur, rien n'est modifiable ici)
app.get('/api/liv/credits', only('livreur', 'remorque', 'admin', 'gerant'), (req, res) => {
  const ck = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const staff = (db.get('gt_staff') || []).find((s) => s.id === req.user.sid) || null;
  const pref = staff && staff.pref ? staff.pref : '';
  const nomL = staff ? ck(staff.nom) : '';
  const clients = db.get('gt_clients') || [];
  const byId = new Map(clients.map((c) => [c.id, c]));
  const byName = new Map(clients.map((c) => [ck(c.nom), c]));
  const B = new Map();
  for (const e of db.get('gt_ledger') || []) {
    const c = (e.cid && byId.get(e.cid)) || byName.get(ck(e.client));
    const k = c ? c.id : ck(e.client);
    if (!k || k === '—') continue;
    let b = B.get(k);
    if (!b) { b = { c, nom: c ? c.nom : e.client, a: 0, r: 0, mine: false, mov: [] }; B.set(k, b); }
    const m = Number(e.m) || 0;
    if (e.k === 'accordé') b.a += m; else b.r += m;
    if (nomL && ck(e.livreur) === nomL) b.mine = true;
    b.mov.push({ date: e.date, k: e.k === 'accordé' ? 'a' : 'r', q: Number(e.q) || 0, dh: Number(e.dh) || 0, m, liv: e.livreur || '' });
  }
  const all = req.user.role !== 'livreur' && !staff;
  const out = [];
  for (const b of B.values()) {
    const solde = Math.round((b.a - b.r) * 100) / 100;
    if (solde < 0.01) continue;
    if (!all && !b.mine && !(pref && b.c && b.c.pref === pref)) continue;
    b.mov.sort((x, y) => String(y.date).localeCompare(String(x.date)));
    const lastPay = b.mov.find((x) => x.k === 'r');
    out.push({ id: b.c ? b.c.id : '', code: b.c ? (b.c.pref ? b.c.pref + '-' : '') + b.c.id : '', nom: b.nom, tel: (b.c && b.c.tel) || '',
      solde, accorde: b.a, recouvre: b.r, last: b.mov[0] ? b.mov[0].date : '', lastPay: lastPay ? lastPay.date : '', mov: b.mov.slice(0, 12) });
  }
  out.sort((x, y) => y.solde - x.solde);
  res.json({ total: out.reduce((a, x) => a + x.solde, 0), clients: out, maj: new Date().toISOString() });
});
// retour de la remorque : feuille séparée, rattachée au départ
app.post('/api/liv/rem-ret', only('remorque', 'admin', 'gerant'), async (req, res) => {
  const b = req.body || {};
  const L = db.get('gt_decl') || [];
  const d = L.find((x) => x.id === b.id && (x.uid === req.user.id || req.user.role !== 'remorque'));
  if (!d || d.kind !== 'rem') return res.status(404).json({ error: 'Voyage introuvable' });
  if (d.status !== 'envoyee' && d.status !== 'depart') return res.status(409).json({ error: 'Voyage déjà clôturé par le gérant' });
  const r = b.data || {};
  const keep = ['blDoc', 'pl', 'ret', 'bl', 'dateRet', 'chqM', 'chqN', 'chqPhoto', 'noteRet'];
  keep.forEach((k) => { if (r[k] !== undefined) d.data[k] = r[k]; });
  d.data.retour = new Date().toISOString();
  d.maj = d.data.retour;
  await db.set('gt_decl', L);
  res.json(d);
});
app.get('/api/liv/decl', only('livreur', 'remorque', 'admin', 'gerant'), (req, res) => {
  res.json((db.get('gt_decl') || []).filter((d) => d.uid === req.user.id).slice(-40).reverse());
});
app.post('/api/liv/decl', only('livreur', 'remorque', 'admin', 'gerant'), async (req, res) => {
  const b = req.body || {};
  const L = db.get('gt_decl') || [];
  const staff = (db.get('gt_staff') || []).find((s) => s.id === req.user.sid);
  const now = new Date().toISOString();
  let d = b.id && L.find((x) => x.id === b.id && x.uid === req.user.id);
  const kind = req.user.role === 'remorque' || b.kind === 'rem' ? 'rem' : 'liv';
  let data = b.data || {};
  if (d && d.status === 'depart' && d.kind === 'rem') {
    // départ déjà validé par le gérant : seul le retour (pleines, BL, chèque) peut encore être complété
    data = { ...data, dateDep: d.data.dateDep, rem: d.data.rem, vi: d.data.vi, df: d.data.df };
  } else if (d && d.status !== 'envoyee') return res.status(409).json({ error: 'Déjà traitée par le gérant' });
  if (!d) { d = { id: 'D' + Date.now(), uid: req.user.id, cree: now }; L.push(d); }
  if (kind === 'rem' && d.data) ['blDoc', 'pl', 'ret', 'bl', 'dateRet', 'chqM', 'chqN', 'chqPhoto', 'noteRet', 'retour'].forEach((k) => { if (d.data[k] !== undefined && data[k] === undefined) data = { ...data, [k]: d.data[k] }; });
  const keep = d.status === 'depart' ? 'depart' : 'envoyee';
  Object.assign(d, { kind,
    sid: req.user.sid || '', livreur: staff ? staff.nom : req.user.nom, camion: b.camion || req.user.camion || (staff && staff.camion) || '',
    date: b.date || now.slice(0, 10), data, status: keep, maj: now,
  });
  await db.set('gt_decl', L);
  res.json(d);
});

app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// toute la base (chargée au démarrage du client)
// feuilles des livreurs (gérant / admin)
app.get('/api/decl', STAFF, (req, res) => res.json((db.get('gt_decl') || []).slice(-300).reverse()));
app.put('/api/decl/:id', STAFF, async (req, res) => {
  const L = db.get('gt_decl') || [];
  const d = L.find((x) => x.id === req.params.id);
  if (!d) return res.status(404).json({ error: 'Feuille introuvable' });
  const b = req.body || {};
  if (['envoyee', 'depart', 'traitee', 'rejetee'].includes(b.status)) d.status = b.status;
  if (b.rid !== undefined) d.rid = b.rid;
  if (b.tid !== undefined) d.tid = b.tid;
  if (b.note !== undefined) d.noteG = String(b.note);
  d.par = req.user.username; d.trt = new Date().toISOString();
  await db.set('gt_decl', L);
  res.json(d);
});

app.get('/api/store', STAFF, (req, res) => res.json(db.all()));

app.get('/api/store/:key', STAFF, (req, res) => {
  const { key } = req.params;
  if (!KEYS.includes(key)) return res.status(404).json({ error: 'Clé inconnue' });
  res.json({ key, value: db.get(key) ?? null });
});

app.put('/api/store/:key', STAFF, async (req, res) => {
  const { key } = req.params;
  if (!KEYS.includes(key)) return res.status(400).json({ error: 'Clé inconnue' });
  if (!req.body || !('value' in req.body)) return res.status(400).json({ error: 'Champ "value" manquant' });
  const v = req.body.value;
  // listes pour presque tout ; objets acceptés (réglages : tarifs, bénéfices…) ; texte pour la langue
  if (key !== 'gt_lang' && (v === null || typeof v !== 'object')) return res.status(400).json({ error: 'Liste ou objet attendu' });
  await db.set(key, v);
  res.json({ ok: true });
});

app.post('/api/upload', only('admin', 'gerant', 'livreur', 'remorque'), express.raw({ type: ['image/*', 'application/pdf'], limit: '20mb' }), async (req, res) => {
  if (!req.body || !req.body.length) return res.status(400).json({ error: 'Image vide' });
  const ext = { 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' }[req.get('content-type')] || 'jpg';
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  await fs.promises.writeFile(path.join(UP_DIR, name), req.body);
  res.json({ url: `/api/files/${name}` });
});

// ---------- bons de livraison Afriquia ----------
const fileOf = (url) => { const m = String(url || '').match(/\/api\/files\/([\w.-]+)$/); return m ? path.join(UP_DIR, m[1]) : ''; };
app.get('/api/ai', STAFF, (req, res) => res.json({ configured: !!apiKey(DATA_DIR), modeles: MODELS() }));
app.put('/api/ai', only('admin'), async (req, res) => {
  const k = String((req.body || {}).key || '').trim();
  if (k && !/^sk-ant-[\w-]{20,}$/.test(k)) return res.status(400).json({ error: 'Clé invalide (elle commence par sk-ant-)' });
  const f = path.join(DATA_DIR, 'anthropic.key');
  if (k) await fs.promises.writeFile(f, k, { mode: 0o600 }); else await fs.promises.rm(f, { force: true });
  res.json({ configured: !!apiKey(DATA_DIR) });
});
app.post('/api/bl/read', only('admin', 'gerant', 'remorque'), async (req, res) => {
  const f = fileOf((req.body || {}).photo);
  if (!f || !fs.existsSync(f)) return res.status(400).json({ error: 'Photo introuvable sur le serveur' });
  try { res.json(await lireBL(DATA_DIR, f)); } catch (e) {
    if (e.code === 'no_key') return res.status(412).json({ error: 'no_key' });
    res.status(502).json({ error: 'Lecture impossible : ' + e.message });
  }
});
app.get('/api/bl', STAFF, (req, res) => res.json((db.get('gt_bl') || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))));
app.get('/api/bl/check/:num', only('admin', 'gerant', 'remorque'), (req, res) => {
  const x = (db.get('gt_bl') || []).find((b) => b.numero === String(req.params.num).toUpperCase());
  res.json({ existe: !!x, id: x ? x.id : '' });
});
app.post('/api/bl', STAFF, async (req, res) => {
  const b = req.body || {};
  const L = db.get('gt_bl') || [];
  const rec = { ...normalise({ ...b, bt: 0 }), ...b };
  rec.numero = String(rec.numero || '').toUpperCase().replace(/\s+/g, '');
  if (!/^BL\d{8}$/.test(rec.numero)) return res.status(400).json({ error: 'Numéro de BL invalide (BL + 8 chiffres)' });
  if (!rec.date) return res.status(400).json({ error: 'Date du BL manquante' });
  const dup = L.find((x) => x.numero === rec.numero && x.id !== rec.id);
  if (dup) return res.status(409).json({ error: 'Ce BL (' + rec.numero + ') est déjà enregistré', id: dup.id });
  const i = L.findIndex((x) => x.id === rec.id);
  const now = new Date().toISOString();
  const out = { ...rec, id: rec.id || 'B' + Date.now(), par: req.user.username, maj: now, cree: i >= 0 ? L[i].cree : now };
  if (i >= 0) L[i] = out; else L.push(out);
  await db.set('gt_bl', L);
  res.json(out);
});
app.delete('/api/bl/:id', only('admin'), async (req, res) => {
  await db.set('gt_bl', (db.get('gt_bl') || []).filter((x) => x.id !== req.params.id));
  res.json({ ok: true });
});

// ---------- portail Afriquia : bons de commande (PDF exacts + texte copié) ----------
const mergeBC = (L, c, extra = {}) => {
  const i = L.findIndex((x) => x.numero === c.numero);
  const old = i >= 0 ? L[i] : { id: 'C' + Date.now() + Math.random().toString(36).slice(2, 5), cree: new Date().toISOString() };
  const n = { ...old, ...Object.fromEntries(Object.entries(c).filter(([, v]) => v !== '' && v !== undefined && !(Array.isArray(v) && !v.length))), ...extra, maj: new Date().toISOString() };
  // lignes : le PDF donne prix et totaux, le portail donne défectueuses et retenues → on fusionne par code
  if (old.lignes && c.lignes && c.lignes.length) n.lignes = c.lignes.map((l) => ({ ...(old.lignes.find((o) => o.code === l.code) || {}), ...l }));
  if (old.bls && c.bls) n.bls = c.bls;
  if (i >= 0) L[i] = n; else L.push(n);
  return n;
};
app.get('/api/bc', STAFF, (req, res) => res.json((db.get('gt_bc') || []).slice().sort((a, b) => String(b.date + (b.heure || '')).localeCompare(String(a.date + (a.heure || ''))))));
app.post('/api/afq/pdf', STAFF, express.raw({ type: ['application/pdf', 'application/octet-stream'], limit: '20mb' }), async (req, res) => {
  if (!req.body || !req.body.length) return res.status(400).json({ error: 'PDF vide' });
  let r;
  try { r = parsePdf(req.body); } catch (e) { return res.status(400).json({ error: 'PDF illisible : ' + e.message }); }
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.pdf`;
  await fs.promises.writeFile(path.join(UP_DIR, name), req.body);
  const pdf = `/api/files/${name}`;
  if (r.type === 'BC') {
    const L = db.get('gt_bc') || [];
    const n = mergeBC(L, { ...r, type: undefined }, { pdf, source: 'pdf', par: req.user.username });
    await db.set('gt_bc', L);
    return res.json({ type: 'BC', bc: n });
  }
  if (r.type === 'BL') return res.json({ type: 'BL', bl: { ...r, photo: pdf, lecture: { auto: true, pdf: true, doutes: [] } } });
  res.status(422).json({ error: 'Document non reconnu (ni BC ni BL Afriquia)', texte: r.texte });
});
app.post('/api/afq/text', STAFF, async (req, res) => {
  const p = parsePortail((req.body || {}).text);
  const L = db.get('gt_bc') || [];
  let nl = 0, nc = 0;
  p.liste.forEach((x) => { const ex = L.find((c) => c.numero === x.numero); if (!ex) nl++; mergeBC(L, ex ? { etat: x.etat, centre: x.centre, livraison: x.livraison } : { ...x, liste: true }); });
  p.commandes.forEach((c) => { nc++; mergeBC(L, { ...c, type: undefined, liste: false }, { portail: true }); });
  p.bls.forEach((b) => { const c = L.find((x) => x.numero === b.commande); if (c) { c.blsDetail = [...(c.blsDetail || []).filter((x) => x.numero !== b.numero), b]; } });
  await db.set('gt_bc', L);
  res.json({ liste: p.liste.length, nouveaux: nl, commandes: nc, bls: p.bls.length });
});
app.delete('/api/bc/:id', only('admin'), async (req, res) => { await db.set('gt_bc', (db.get('gt_bc') || []).filter((x) => x.id !== req.params.id)); res.json({ ok: true }); });

// sauvegarde complète (téléchargement) et restauration
app.get('/api/backup', only('admin'), (req, res) => {
  res.setHeader('Content-Disposition', `attachment; filename="gaztoday-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json(db.all());
});
app.post('/api/restore', only('admin'), async (req, res) => {
  if (!req.body || typeof req.body !== 'object') return res.status(400).json({ error: 'JSON attendu' });
  await db.replace(req.body);
  res.json({ ok: true });
});

// client React compilé (production)
const dist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(dist)) {
  // index.html jamais en cache (sinon un téléphone garde l'ancienne version après « npm run build »)
  app.use(express.static(dist, { setHeaders: (res, f) => { if (f.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache'); } }));
  app.get(/^(?!\/api).*/, (req, res) => { res.setHeader('Cache-Control', 'no-cache'); res.sendFile(path.join(dist, 'index.html')); });
}

// au démarrage : fiche du personnel alignée sur le compte (chauffeurs de remorque → fonction « remorque » + leur matricule)
try {
  const staff = db.get('gt_staff') || [];
  let ch = false;
  for (const u of auth.list()) {
    const s = u.sid && staff.find((x) => x.id === u.sid);
    if (!s) continue;
    if (u.role === 'remorque' && s.role !== 'remorque') { s.role = 'remorque'; ch = true; }
    if (u.camion && !s.camion) { s.camion = u.camion; s.camSet = true; ch = true; }
  }
  if (ch) { db.set('gt_staff', staff); console.log('Personnel : fonctions / matricules mis à jour depuis les comptes'); }
} catch (e) { console.error('sync personnel', e.message); }

app.listen(PORT, () => {
  console.log(`GazToday API → http://localhost:${PORT}  (base : ${db.file})`);
});
