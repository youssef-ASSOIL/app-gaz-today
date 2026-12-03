import * as E from '../engine/engine.js';

/* Activité d'un client : toutes les opérations où il est nommé (crédits, vides, ventes au dépôt,
   ventes de bouteilles, fer9, L3amer). Le gaz vendu « à la volée » en tournée n'est pas lié à un client. */
const DAY = 864e5;
export function activityMap() {
  const byCid = new Map(), byName = new Map();
  E.getClients().forEach((c) => { byCid.set(c.id, c); [c.nom, ...(c.alias || [])].forEach((n) => byName.set(E.ck(n), c)); });
  const A = new Map();
  const add = (cid, name, date, q) => {
    if (!date) return;
    const c = (cid && byCid.get(cid)) || byName.get(E.ck(name || ''));
    if (!c) return;
    const o = A.get(c.id) || { last: '', dates: [], q: 0 };
    o.dates.push(date); if (date > o.last) o.last = date; o.q += E.num(q); A.set(c.id, o);
  };
  E.getLedger().forEach((e) => add(e.cid, e.client, e.date, e.k === 'accordé' ? e.q : 0));
  E.getVides().forEach((e) => add(e.cid, e.client, e.date, 0));
  E.getDeps().forEach((e) => add(e.cid, e.client, e.date, e.q));
  E.getBts().forEach((e) => { if (e.cl || e.cid) add(e.cid, e.cl, e.date, e.q); });
  E.getFer9().forEach((e) => add(e.cid, e.client, e.date, 0));
  E.getAmers().forEach((e) => add(e.cid, e.client, e.date, e.q));
  return A;
}
export const daysSince = (iso, now = new Date()) => (iso ? Math.floor((new Date(now.toISOString().slice(0, 10)) - new Date(iso)) / DAY) : null);

// clients actifs qui ont déjà acheté mais rien depuis `jours` (on ignore ceux partis depuis plus de 6 mois)
export function inactifs(jours = 21, A = activityMap()) {
  return E.getClients().filter((c) => c.actif !== false).map((c) => ({ c, a: A.get(c.id) })).filter((x) => x.a && x.a.last)
    .map((x) => ({ ...x, j: daysSince(x.a.last) })).filter((x) => x.j >= jours && x.j <= 180).sort((a, b) => a.j - b.j);
}
// lien WhatsApp (numéro marocain 06/07… → 2126/2127…)
export function waLink(tel, text) {
  let n = String(tel || '').replace(/[^\d+]/g, '');
  if (!n) return '';
  if (n.startsWith('+')) n = n.slice(1); else if (n.startsWith('00')) n = n.slice(2); else if (n.startsWith('0')) n = '212' + n.slice(1);
  return 'https://wa.me/' + n + (text ? '?text=' + encodeURIComponent(text) : '');
}
