// Communication avec le serveur Express (base de données JSON côté serveur).
// Le moteur de calcul lit/écrit via SERVER_STORE ; chaque modification est envoyée à l'API.
const API = import.meta.env.VITE_API_URL || '';
const TK = 'gt_token';
export const getToken = () => { try { return localStorage.getItem(TK) || ''; } catch (e) { return ''; } };
const setToken = (t) => { try { if (t) localStorage.setItem(TK, t); else localStorage.removeItem(TK); } catch (e) { /* */ } };
const authH = () => (getToken() ? { Authorization: 'Bearer ' + getToken() } : {});
const onAuthFail = (r) => { if (r.status === 401) { setToken(''); window.dispatchEvent(new Event('gt:logout')); } };

export async function login(username, password) {
  const r = await fetch(`${API}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status);
  setToken(j.token);
  return j.user;
}
export function logout() { setToken(''); window.location.hash = ''; window.location.reload(); }
export async function me() {
  if (!getToken()) return null;
  const r = await fetch(`${API}/api/me`, { headers: authH() });
  if (r.status === 401) { setToken(''); return null; }
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
/* appel JSON authentifié */
export async function api(path, opts = {}) {
  const r = await fetch(`${API}${path}`, { ...opts, headers: { 'Content-Type': 'application/json', ...authH(), ...(opts.headers || {}) }, body: opts.body && typeof opts.body !== 'string' ? JSON.stringify(opts.body) : opts.body });
  onAuthFail(r);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status);
  return j;
}
const BACKUP = 'gt_offline_backup';

let DB = {};
const pending = new Map();
let timer = null;

const headers = () => ({ 'Content-Type': 'application/json', ...authH() });
const emit = (ok, msg) => window.dispatchEvent(new CustomEvent('gt:sync', { detail: { ok, pending: pending.size, msg } }));

export async function loadDB() {
  try {
    const r = await fetch(`${API}/api/store`, { headers: headers() });
    onAuthFail(r);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    DB = await r.json();
    // des modifications faites hors ligne ? on les renvoie
    const off = JSON.parse(localStorage.getItem(BACKUP) || 'null');
    if (off && off.pending) {
      Object.keys(off.pending).forEach((k) => { DB[k] = off.pending[k]; pending.set(k, off.pending[k]); });
      flush();
    }
    emit(true);
    return { online: true };
  } catch (e) {
    const off = JSON.parse(localStorage.getItem(BACKUP) || 'null');
    DB = (off && off.db) || {};
    emit(false, String(e.message || e));
    return { online: false };
  }
}

function saveBackup() {
  try {
    localStorage.setItem(BACKUP, JSON.stringify({ db: DB, pending: Object.fromEntries(pending) }));
  } catch (e) { /* stockage plein */ }
}

async function flush() {
  timer = null;
  const items = [...pending.entries()];
  let err = null;
  for (const [k, v] of items) {
    try {
      const r = await fetch(`${API}/api/store/${encodeURIComponent(k)}`, { method: 'PUT', headers: headers(), body: JSON.stringify({ value: v }) });
      onAuthFail(r);
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        // une clé refusée ne doit jamais bloquer l'envoi des autres
        if (r.status >= 400 && r.status < 500 && r.status !== 401) { err = k + ' : ' + (j.error || 'HTTP ' + r.status); continue; }
        throw new Error('HTTP ' + r.status);
      }
      if (pending.get(k) === v) pending.delete(k);
    } catch (e) {
      saveBackup();
      emit(false, String(e.message || e));
      timer = setTimeout(flush, 5000); // serveur injoignable : nouvel essai
      return;
    }
  }
  saveBackup();
  if (err) { emit(false, err); timer = setTimeout(flush, 15000); } else emit(true);
}

export const SERVER_STORE = {
  get(k, d) {
    const v = DB[k];
    return v === undefined || v === null ? d : JSON.parse(JSON.stringify(v));
  },
  set(k, v) {
    if (v === undefined) return;
    const snap = JSON.parse(JSON.stringify(v));
    DB[k] = snap;
    pending.set(k, snap);
    saveBackup();
    clearTimeout(timer);
    timer = setTimeout(flush, 250);
  },
};

// Enregistrement d'un fichier (PDF / CSV) sur l'ordinateur
export const LOCAL_DOWNLOADS = {
  async save({ filename, data }) {
    const type = filename.endsWith('.pdf') ? 'application/pdf' : 'text/csv;charset=utf-8';
    const url = URL.createObjectURL(new Blob([data], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  },
};

// Photo (chèque, virement) : réduite dans le navigateur puis envoyée au serveur.
// Si le serveur ne répond pas, la photo est gardée dans la tournée (data URL).
async function shrink(file, max = 1600, q = 0.72) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', q));
    return { blob, dataUrl: c.toDataURL('image/jpeg', 0.6) };
  } finally { URL.revokeObjectURL(url); }
}

export async function uploadImage(file, o = {}) {
  const { blob, dataUrl } = await shrink(file, o.max || 1600, o.q || 0.72);
  try {
    const r = await fetch(`${API}/api/upload`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg', ...authH() }, body: blob });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    return { url: `${API}${j.url}`, local: false };
  } catch (e) {
    return { url: dataUrl, local: true };
  }
}

// Photo ou PDF (facture fournisseur…)
export async function uploadFile(file) {
  if (file.type !== 'application/pdf') return uploadImage(file);
  try {
    const r = await fetch(`${API}/api/upload`, { method: 'POST', headers: { 'Content-Type': 'application/pdf', ...authH() }, body: file });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    return { url: `${API}${j.url}`, local: false, name: file.name };
  } catch (e) {
    const dataUrl = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(file); });
    return { url: dataUrl, local: true, name: file.name };
  }
}

// PDF téléchargé du portail Afriquia (bon de commande ou BL) → lecture exacte côté serveur
export async function importAfq(file) {
  const r = await fetch(`${API}/api/afq/pdf`, { method: 'POST', headers: { 'Content-Type': 'application/pdf', ...authH() }, body: file });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status);
  return j;
}
