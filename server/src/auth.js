// Comptes et connexion : admin, gérant, livreur.
// Les utilisateurs sont dans data/users.json (jamais envoyés avec la base).
// Mots de passe hachés (scrypt) ; jeton signé (HMAC) valable 30 jours.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const ROLES = ['admin', 'gerant', 'livreur', 'remorque', 'gardien'];
const DAYS = 30;

export function createAuth(dir) {
  const file = path.join(dir, 'users.json');
  const keyFile = path.join(dir, 'secret.key');
  if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile, crypto.randomBytes(32).toString('hex'));
  const secret = fs.readFileSync(keyFile, 'utf8').trim();

  let users = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const save = () => { fs.writeFileSync(file + '.tmp', JSON.stringify(users, null, 1)); fs.renameSync(file + '.tmp', file); };

  const hash = (pw, salt = crypto.randomBytes(16).toString('hex')) => salt + ':' + crypto.scryptSync(String(pw), salt, 64).toString('hex');
  const check = (pw, stored) => {
    const [salt, h] = String(stored).split(':');
    const a = Buffer.from(crypto.scryptSync(String(pw), salt, 64).toString('hex'));
    const b = Buffer.from(h || '');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  };
  const sign = (payload) => {
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return body + '.' + crypto.createHmac('sha256', secret).update(body).digest('base64url');
  };
  const verify = (token) => {
    const [body, sig] = String(token || '').split('.');
    if (!body || !sig) return null;
    const good = crypto.createHmac('sha256', secret).update(body).digest('base64url');
    if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (p.exp < Date.now()) return null;
    const u = users.find((x) => x.id === p.id && x.actif !== false);
    if (!u || u.v !== p.v) return null; // mot de passe changé ou compte désactivé
    return u;
  };
  const pub = (u) => ({ id: u.id, username: u.username, nom: u.nom, role: u.role, sid: u.sid || '', camion: u.camion || '', actif: u.actif !== false, cree: u.cree });

  // premier démarrage : compte administrateur
  if (!users.length) {
    const pw = process.env.ADMIN_PASSWORD || 'gaztoday2026';
    users.push({ id: 'u1', username: 'admin', nom: 'Administrateur', role: 'admin', pw: hash(pw), v: 1, actif: true, cree: new Date().toISOString() });
    save();
    console.log(`Compte créé → identifiant : admin · mot de passe : ${pw}  (changez-le dans « Utilisateurs »)`);
  }

  return {
    login(username, password) {
      // identifiant sans majuscules, accents ni espaces (ex. « Jamaï » = « jamai ») ; on accepte aussi l'ID employé (L005)
      const norm = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '').toLowerCase();
      const n = norm(username);
      const u = users.find((x) => x.actif !== false && (norm(x.username) === n || (x.sid && norm(x.sid) === n)));
      if (!u) return null;
      const pw = String(password || '');
      if (!check(pw, u.pw) && !check(pw.trim(), u.pw)) return null;
      return { token: sign({ id: u.id, v: u.v, exp: Date.now() + DAYS * 864e5 }), user: pub(u) };
    },
    verify,
    pub,
    list: () => users.map(pub),
    add(f) {
      const username = String(f.username || '').trim();
      if (!username || !f.password) return { err: 'Identifiant et mot de passe obligatoires' };
      if (users.some((x) => x.username.toLowerCase() === username.toLowerCase())) return { err: 'Cet identifiant existe déjà' };
      if (!ROLES.includes(f.role)) return { err: 'Rôle inconnu' };
      const id = 'u' + (users.reduce((m, x) => Math.max(m, parseInt(x.id.slice(1), 10) || 0), 0) + 1);
      const u = { id, username, nom: String(f.nom || username).trim(), role: f.role, sid: f.sid || '', camion: f.camion || '', pw: hash(f.password), v: 1, actif: true, cree: new Date().toISOString() };
      users.push(u); save(); return { user: pub(u) };
    },
    update(id, f) {
      const u = users.find((x) => x.id === id);
      if (!u) return { err: 'Compte introuvable' };
      if (f.username !== undefined) {
        const n = String(f.username).trim();
        if (!n) return { err: 'Identifiant obligatoire' };
        if (users.some((x) => x.id !== id && x.username.toLowerCase() === n.toLowerCase())) return { err: 'Cet identifiant existe déjà' };
        u.username = n;
      }
      if (f.role !== undefined) {
        if (!ROLES.includes(f.role)) return { err: 'Rôle inconnu' };
        if (u.role === 'admin' && f.role !== 'admin' && users.filter((x) => x.role === 'admin' && x.actif !== false).length < 2) return { err: 'Il faut garder au moins un administrateur' };
        u.role = f.role;
      }
      ['nom', 'sid', 'camion'].forEach((k) => { if (f[k] !== undefined) u[k] = String(f[k]); });
      if (f.actif !== undefined) {
        if (!f.actif && u.role === 'admin' && users.filter((x) => x.role === 'admin' && x.actif !== false).length < 2) return { err: 'Il faut garder au moins un administrateur' };
        u.actif = !!f.actif; u.v++;
      }
      if (f.password) { u.pw = hash(f.password); u.v++; }
      save(); return { user: pub(u) };
    },
  };
}
