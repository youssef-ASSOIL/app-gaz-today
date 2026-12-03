import crypto from 'node:crypto';
// Serveur Express GazToday : API REST + fichiers du client React (après "npm run build").
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDb, KEYS } from './db.js';
import { createAuth } from './auth.js';
import { loadVapid, sendPush, nowMa } from './push.js';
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
await db.ready; // PostgreSQL chargé (ou repli sur db.json) avant de servir
const auth = createAuth(DATA_DIR);

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));

// photos (chèques, virements) : enregistrées dans data/uploads
const UP_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UP_DIR, { recursive: true });
app.use('/api/files', express.static(UP_DIR, { maxAge: '30d', fallthrough: false }));

// connexion obligatoire (sauf santé, connexion et photos)
// anti-force brute : 8 essais ratés par adresse IP en 15 min, puis blocage 15 min
const FAILS = new Map();
app.set('trust proxy', 'loopback');
app.post('/api/login', (req, res) => {
  const ip = req.ip || '?', now = Date.now();
  const f = FAILS.get(ip);
  if (f && f.n >= 8 && now - f.t < 15 * 60e3) return res.status(429).json({ error: 'Trop d’essais. Réessayez dans 15 minutes.' });
  const r = auth.login(req.body && req.body.username, req.body && req.body.password);
  if (!r) {
    const g = f && now - f.t < 15 * 60e3 ? f : { n: 0, t: now };
    g.n++; FAILS.set(ip, g);
    return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect' });
  }
  FAILS.delete(ip);
  res.json(r);
});
app.use('/api', (req, res, next) => {
  if (req.path === '/health' || req.path === '/login' || req.path === '/push/inbox' || req.path.startsWith('/files/')) return next();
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
app.get('/api/liv/context', only('livreur', 'remorque', 'gardien', 'admin', 'gerant'), (req, res) => {
  const staff = (db.get('gt_staff') || []).find((s) => s.id === req.user.sid) || null;
  const pref = staff && staff.pref ? staff.pref : '';
  // combien de fois ce livreur a déjà travaillé avec chaque client (crédits, vides, ventes de bouteilles, fer9) → les plus fréquents d'abord
  const nk = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const me = staff ? nk(staff.nom) : '';
  const fq = new Map(), bump = (k) => { if (k) fq.set(k, (fq.get(k) || 0) + 1); };
  if (me) ['gt_ledger', 'gt_vides', 'gt_bt', 'gt_fer9'].forEach((key) => (db.get(key) || []).forEach((e) => {
    if (nk(e.livreur) !== me) return;
    const nm = e.client || e.cl;
    if (e.cid) bump('#' + e.cid); else if (nm) bump(nk(nm));
  }));
  const clients = (db.get('gt_clients') || []).filter((c) => c.actif !== false)
    .map((c) => ({ id: c.id, code: (c.pref ? c.pref + '-' : '') + c.id, nom: c.nom, tel: c.tel || '', mine: !!pref && c.pref === pref,
      n: (fq.get('#' + c.id) || 0) + (fq.get(nk(c.nom)) || 0) + (c.alias || []).reduce((a, x) => a + (fq.get(nk(x)) || 0), 0) }))
    .sort((a, b) => (b.n - a.n) || (b.mine - a.mine) || a.nom.localeCompare(b.nom));
  const livreurs = (db.get('gt_staff') || []).filter((s) => s.actif !== false && s.role === 'livreur' && (!staff || s.id !== staff.id)).map((s) => ({ id: s.id, nom: s.nom }));
  const partners = req.user.role === 'livreur' || req.user.role === 'remorque' ? [] : (db.get('gt_partners') || []).filter((p) => p.actif !== false).map((p) => ({ id: p.id, name: p.name }));
  res.json({ user: auth.pub(req.user), staff: staff && { id: staff.id, nom: staff.nom, camion: staff.camion || '', pref }, tarifs: db.get('gt_tarifs') || null, clients, livreurs, partners });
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
    if (nomL && (ck(e.livreur) === nomL || ck(e.pour) === nomL)) b.mine = true;
    b.mov.push({ date: e.date, k: e.k === 'accordé' ? 'a' : 'r', q: Number(e.q) || 0, dh: Number(e.dh) || 0, m, liv: e.livreur || '', pour: e.pour || '' });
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
  const nouvelle = !d;
  if (!d) { d = { id: 'D' + Date.now(), uid: req.user.id, cree: now }; L.push(d); }
  if (kind === 'rem' && d.data) ['blDoc', 'pl', 'ret', 'bl', 'dateRet', 'chqM', 'chqN', 'chqPhoto', 'noteRet', 'retour'].forEach((k) => { if (d.data[k] !== undefined && data[k] === undefined) data = { ...data, [k]: d.data[k] }; });
  const keep = d.status === 'depart' ? 'depart' : 'envoyee';
  Object.assign(d, { kind,
    sid: req.user.sid || '', livreur: staff ? staff.nom : req.user.nom, camion: b.camion || req.user.camion || (staff && staff.camion) || '',
    date: b.date || now.slice(0, 10), data, status: keep, maj: now,
  });
  await db.set('gt_decl', L);
  res.json(d);
  if (req.user.role !== 'admin' && req.user.role !== 'gerant') notifyStaff({
    title: (kind === 'rem' ? '🚛 ' : '📥 ') + d.livreur + (nouvelle ? ' a envoyé sa feuille' : ' a modifié sa feuille'),
    body: (kind === 'rem' ? 'Remorque' : 'Tournée') + ' du ' + d.date.split('-').reverse().join('/') + (d.camion ? ' · ' + d.camion : '') + ' — à vérifier et clôturer', url: '/#tournee', tag: 'decl-' + d.id, prio: 'warn' });
});

// ---- rappel du soir sur le téléphone (Web Push) ----
const VAPID = loadVapid(DATA_DIR);
const RAPPEL_H = Number(process.env.GT_RAPPEL || 19); // 19:00 heure du Maroc
app.get('/api/push/key', (req, res) => res.json({ key: VAPID.publicKey, h: RAPPEL_H }));
async function subscribe(req, res) {
  const s = (req.body || {}).sub;
  if (!s || typeof s.endpoint !== 'string' || !/^https:\/\//.test(s.endpoint)) return res.status(400).json({ error: 'Abonnement invalide' });
  const P = db.get('gt_push') || {};
  const L = (P[req.user.id] || []).filter((x) => x.endpoint !== s.endpoint);
  L.push({ endpoint: s.endpoint, keys: s.keys || {}, at: new Date().toISOString() });
  P[req.user.id] = L.slice(-5);
  await db.set('gt_push', P); res.json({ ok: true });
}
app.post('/api/liv/push', only('livreur', 'remorque', 'gardien'), subscribe);
app.post('/api/push/sub', subscribe); // tout compte connecté (gérant, admin…)
app.get('/api/push/moi', (req, res) => res.json({ n: ((db.get('gt_push') || {})[req.user.id] || []).length }));

// ---- boîte de notifications : le texte est gardé ici ; le téléphone le récupère au moment du « push » ----
// (le push lui-même est vide, donc pas besoin de chiffrer : l'adresse d'abonnement sert de clé)
const INBOX = new Map(); // endpoint → [{ id, title, body, url, tag, prio, at }]
async function notify(uid, msg) {
  const P = db.get('gt_push') || {}; const subs = P[uid] || [];
  if (!subs.length) return 0;
  const m = { id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6), at: new Date().toISOString(), url: '/', tag: 'gt', prio: 'info', ...msg };
  const garde = []; let ok = 0;
  for (const s of subs) {
    const L = INBOX.get(s.endpoint) || []; L.push(m); INBOX.set(s.endpoint, L.slice(-8));
    const c = await sendPush(VAPID, s);
    if (c === 404 || c === 410) INBOX.delete(s.endpoint); else { garde.push(s); if (c >= 200 && c < 300) ok++; }
  }
  if (garde.length !== subs.length) { P[uid] = garde; await db.set('gt_push', P); }
  return ok;
}
const staffIds = () => auth.list().filter((u) => (u.role === 'admin' || u.role === 'gerant') && u.actif !== false).map((u) => u.id);
const notifyStaff = (msg) => Promise.all(staffIds().map((id) => notify(id, msg))).catch((e) => console.error('notif', e.message));
app.post('/api/push/inbox', (req, res) => {
  const ep = String((req.body || {}).endpoint || '');
  const L = INBOX.get(ep) || []; INBOX.delete(ep);
  res.json(L);
});
app.get('/api/push/etat', STAFF, (req, res) => {
  const P = db.get('gt_push') || {};
  res.json({ h: RAPPEL_H, users: auth.list().filter((u) => (P[u.id] || []).length).map((u) => ({ id: u.id, nom: u.nom || u.username, role: u.role })) });
});
// chaque minute : à l'heure du rappel, une fois par jour, on prévient les livreurs qui n'ont pas encore envoyé la feuille du jour
const rappelFile = path.join(DATA_DIR, 'rappel.json');
let rappelFait = (() => { try { return JSON.parse(fs.readFileSync(rappelFile, 'utf8')).date || ''; } catch (e) { return ''; } })();
async function rappelSoir(force) {
  const n = nowMa();
  if (!force && (n.h < RAPPEL_H || n.h >= 23 || rappelFait === n.date)) return null;
  rappelFait = n.date; try { fs.writeFileSync(rappelFile, JSON.stringify({ date: n.date })); } catch (e) { /* */ }
  const P = db.get('gt_push') || {}, D = db.get('gt_decl') || [];
  let envoyes = 0, morts = 0;
  for (const u of auth.list().filter((x) => x.role === 'livreur' && x.actif !== false)) {
    if (!(P[u.id] || []).length) continue;
    if (D.some((d) => d.uid === u.id && d.date === n.date)) continue; // feuille déjà envoyée aujourd'hui
    const avant = (P[u.id] || []).length;
    envoyes += await notify(u.id, { title: 'GazToday — ورقة النهار', body: 'ما صيفطتيش الورقة ديال اليوم. عمرها وصيفطها للجيرون 🙏', url: '/', tag: 'gt-rappel', prio: 'warn' });
    morts += avant - ((db.get('gt_push') || {})[u.id] || []).length;
  }
  console.log(`Rappel du soir (${n.date}) : ${envoyes} notification(s) envoyée(s)${morts ? ', ' + morts + ' abonnement(s) expiré(s) retiré(s)' : ''}`);
  return { envoyes, morts };
}
// alertes calculées par l'application du gérant (stock bas, papiers des camions…) → gardées pour le résumé du matin
// et une notification immédiate pour chaque nouvelle alerte rouge (une fois par jour)
app.post('/api/push/alertes', STAFF, async (req, res) => {
  const b = req.body || {}, n = nowMa();
  const L = (Array.isArray(b.items) ? b.items : []).slice(0, 30).map((x) => ({ k: String(x.k || '').slice(0, 80), lv: x.lv === 'crit' ? 'crit' : x.lv === 'warn' ? 'warn' : 'info', tx: String(x.tx || '').slice(0, 200), url: String(x.url || '/').slice(0, 40) }));
  const prev = db.get('gt_alertes') || {}, deja = prev.date === n.date ? new Set(prev.vus || []) : new Set();
  const nouv = L.filter((x) => x.lv === 'crit' && !deja.has(x.k));
  nouv.forEach((x) => deja.add(x.k));
  await db.set('gt_alertes', { date: n.date, at: new Date().toISOString(), items: L, vus: [...deja] });
  res.json({ ok: true, nouvelles: nouv.length });
  for (const x of nouv) await notifyStaff({ title: '🔴 Urgent', body: x.tx, url: x.url, tag: 'al-' + x.k, prio: 'crit' });
});
// résumé du matin (08:00 heure du Maroc) pour le gérant
const RESUME_H = Number(process.env.GT_RESUME || 8);
const resumeFile = path.join(DATA_DIR, 'resume.json');
let resumeFait = (() => { try { return JSON.parse(fs.readFileSync(resumeFile, 'utf8')).date || ''; } catch (e) { return ''; } })();
async function resumeMatin(force) {
  const n = nowMa();
  if (!force && (n.h < RESUME_H || n.h >= 12 || resumeFait === n.date)) return null;
  resumeFait = n.date; try { fs.writeFileSync(resumeFile, JSON.stringify({ date: n.date })); } catch (e) { /* */ }
  const D = (db.get('gt_decl') || []).filter((d) => d.status === 'envoyee');
  const f = D.filter((d) => d.kind !== 'gard').length, g = D.filter((d) => d.kind === 'gard').length;
  const A = (db.get('gt_alertes') || {}).items || [];
  const parts = [];
  if (f) parts.push(f + ' feuille(s) à clôturer');
  if (g) parts.push(g + ' demande(s) du gardien');
  A.filter((x) => x.lv === 'crit').slice(0, 3).forEach((x) => parts.push(x.tx));
  if (A.filter((x) => x.lv === 'warn').length) parts.push(A.filter((x) => x.lv === 'warn').length + ' point(s) à surveiller');
  const body = parts.length ? parts.join(' · ') : 'Tout est en ordre. Bonne journée !';
  await notifyStaff({ title: '☀️ Bonjour — GazToday', body, url: '/#accueil', tag: 'resume', prio: parts.length ? 'warn' : 'info' });
  console.log('Résumé du matin envoyé :', body);
  return { body };
}
setInterval(() => { rappelSoir().catch((e) => console.error('rappel', e.message)); resumeMatin().catch((e) => console.error('resume', e.message)); }, 60000).unref();
app.post('/api/push/resume', STAFF, async (req, res) => { try { res.json(await resumeMatin(true)); } catch (e) { res.status(500).json({ error: e.message }); } });
app.post('/api/push/test', async (req, res) => { const n = await notify(req.user.id, { title: '🔔 GazToday', body: 'Les notifications marchent sur cet appareil ✓', url: '/', tag: 'test', prio: 'info' }); res.json({ ok: n > 0, n }); });
app.post('/api/push/maintenant', STAFF, async (req, res) => { try { res.json(await rappelSoir(true)); } catch (e) { res.status(500).json({ error: e.message }); } });

// messages du gérant → livreurs, remorques, gardien (lecture + « vu »)
const msgsFor = (u) => {
  const lim = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10), vu = db.get('gt_msgs_vu') || {};
  return (db.get('gt_msgs') || []).filter((m) => m.date >= lim && (m.to === 'all' || m.to === u.sid || m.to === 'role:' + u.role))
    .map((m) => ({ id: m.id, date: m.date, at: m.at, text: m.text, from: m.from || '', vu: !!(vu[m.id] && vu[m.id][u.id]) })).sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 20);
};
app.get('/api/liv/msgs', only('livreur', 'remorque', 'gardien'), (req, res) => res.json(msgsFor(req.user)));
app.post('/api/liv/msgs/vu', only('livreur', 'remorque', 'gardien'), async (req, res) => {
  const id = String((req.body || {}).id || ''); if (!id) return res.status(400).json({ error: 'id manquant' });
  const vu = db.get('gt_msgs_vu') || {}; vu[id] = { ...(vu[id] || {}), [req.user.id]: new Date().toISOString() };
  await db.set('gt_msgs_vu', vu); res.json({ ok: true });
});
app.get('/api/msgs/vu', STAFF, (req, res) => res.json({ vu: db.get('gt_msgs_vu') || {}, users: auth.list().map((u) => ({ id: u.id, nom: u.nom, sid: u.sid, role: u.role, actif: u.actif })) }));

// gardien du dépôt : stock compté, ventes au dépôt, crédits — tout reste « en attente » jusqu'à validation du gérant
app.get('/api/gard/ops', only('gardien', 'admin', 'gerant'), (req, res) => {
  res.json((db.get('gt_decl') || []).filter((d) => d.kind === 'gard' && d.uid === req.user.id).slice(-60).reverse());
});
app.post('/api/gard/op', only('gardien', 'admin', 'gerant'), async (req, res) => {
  const b = req.body || {};
  if (!['inv', 'vente', 'credit', 'ech'].includes(b.type)) return res.status(400).json({ error: 'Type inconnu' });
  const L = db.get('gt_decl') || [];
  const staff = (db.get('gt_staff') || []).find((s) => s.id === req.user.sid);
  const now = new Date().toISOString();
  const d = { id: 'G' + Date.now(), uid: req.user.id, kind: 'gard', type: b.type, sid: req.user.sid || '', livreur: staff ? staff.nom : (req.user.nom || req.user.username),
    camion: '', date: /^\d{4}-\d{2}-\d{2}$/.test(b.date || '') ? b.date : now.slice(0, 10), data: b.data || {}, status: 'envoyee', cree: now, maj: now };
  L.push(d);
  await db.set('gt_decl', L);
  res.json(d);
  const TY = { inv: 'stock compté', vente: 'vente au dépôt', credit: 'crédit donné', ech: 'échange étrangères' };
  notifyStaff({ title: '🛡️ ' + d.livreur + ' : ' + (TY[d.type] || d.type), body: 'Demande du gardien à valider', url: '/#stock', tag: 'gard-' + d.id, prio: 'warn' });
});
app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString(), db: db.status().mode }));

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
  app.use(express.static(dist, { setHeaders: (res, f) => { if (f.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache'); if (f.endsWith('.svg')) res.setHeader('Content-Type', 'image/svg+xml'); } }));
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

// au démarrage (une seule fois) : Hamid, gardien du dépôt 24h/24 → fiche Personnel + compte « hamid » (rôle gardien).
// Le compte est créé avec un code aléatoire inconnu : le gérant lui choisit son code dans « Utilisateurs ».
try {
  const staff = db.get('gt_staff') || [];
  let s = staff.find((x) => x.role === 'gardien' || /^hamid$/i.test(String(x.nom).trim()));
  if (!s) {
    const n = staff.reduce((m, x) => Math.max(m, parseInt(String(x.id).replace(/\D/g, ''), 10) || 0), 0) + 1;
    s = { id: 'L' + String(n).padStart(3, '0'), nom: 'Hamid', role: 'gardien', tel: '', cin: '', alias: [], actif: true, cree: new Date().toISOString().slice(0, 10), camion: '', pref: '' };
    db.set('gt_staff', [...staff, s]); console.log('Personnel : Hamid (gardien) ajouté →', s.id);
  }
  if (!auth.list().some((u) => u.role === 'gardien' || u.sid === s.id || /^hamid$/i.test(u.username))) {
    const r = auth.add({ username: 'hamid', nom: s.nom, role: 'gardien', sid: s.id, password: crypto.randomBytes(24).toString('hex') });
    console.log(r.err ? 'Compte Hamid : ' + r.err : 'Compte « hamid » (gardien) créé — choisir son code dans Utilisateurs');
  }
} catch (e) { console.error('compte gardien', e.message); }

// changements ponctuels demandés par le gérant (appliqués une seule fois, notés dans data/migrations.json)
try {
  const mf = path.join(path.dirname(db.file), 'migrations.json');
  const done = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : [];
  const run = (id, fn) => { if (done.includes(id)) return; fn(); done.push(id); fs.writeFileSync(mf, JSON.stringify(done, null, 1)); console.log('Migration appliquée :', id); };
  // 2026-12 : Azzouz ne travaille plus (remplacé par Redouane) → fiche et compte désactivés, son historique reste
  run('2026-12-azzouz-inactif', () => {
    const staff = db.get('gt_staff') || [];
    const s = staff.find((x) => /^azzouz$/i.test(String(x.nom).trim()));
    if (s && s.actif !== false) { s.actif = false; db.set('gt_staff', staff); }
    auth.list().filter((u) => (s && u.sid === s.id) || /^azzouz$/i.test(u.username)).forEach((u) => { if (u.actif) auth.update(u.id, { actif: false }); });
  });
} catch (e) { console.error('migrations', e.message); }

app.listen(PORT, process.env.HOST || '0.0.0.0', () => {
  console.log(`GazToday API → http://localhost:${PORT}  (base : ${db.file})`);
});
