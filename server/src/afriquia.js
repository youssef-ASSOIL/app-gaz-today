// Lecture EXACTE des documents du portail Afriquia (depositaire.akwagroup.com) :
// PDF de bon de commande (BC), PDF de bon de livraison (BL), texte copié des pages du portail.
import { pdfLines } from './pdftext.js';
import { PRODUITS } from './blread.js';

const nb = (s) => { const x = parseFloat(String(s || '').replace(/[\s.]/g, (c) => (c === '.' && /,/.test(s) ? '' : c === '.' ? '.' : '')).replace(',', '.')); return Number.isFinite(x) ? x : 0; };
const d2 = (s) => { const m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
export const LIB = { '26101034': 'BUTANE COND 3 KG-CAMPING', '26101062': 'BUTANE COND 6 KG-TISSIR', '26101122': 'BUTANE COND 12 KG-TISSIR', '26108122': 'BUTANE COND 12 KG-BNG', '26201341': 'PROPANE COND 34 KG' };
const r2 = (x) => Math.round(x * 100) / 100;
const tyOf = (code, lib) => (PRODUITS[code] !== undefined ? PRODUITS[code] : /CONSIGNATION/i.test(lib) ? -2 : -1);

// --- PDF bon de commande ---
export function parseBC(lines) {
  const J = lines.map((l) => l.replace(/\s+/g, ''));
  const all = J.join('\n');
  const num = (all.match(/Commanden°(BC\d{8})/) || [])[1] || '';
  if (!num) return null;
  const dt = all.match(/Datedecommande:.*\n(\d{2}\/\d{2}\/\d{4})(\d{2}:\d{2}:\d{2})?/) || all.match(/(\d{2}\/\d{2}\/\d{4})(\d{2}:\d{2}:\d{2})/);
  const lignes = [];
  J.forEach((l, k) => {
    const m = l.match(/^\[(\d{8})\](.*?)([\d.]+,\d{3,5})U([\d.]+,\d{3,5})(?:TVA(\d+)%[A-Za-zÉé]*)?([\d.]+,\d{2})DH$/);
    if (m) lignes.push({ code: m[1], produit: LIB[m[1]] || m[2], ty: tyOf(m[1], m[2]), qte: nb(m[3]), pu: nb(m[4]), tva: m[5] ? +m[5] : 0, total: nb(m[6]) });
  });
  const ht = nb((all.match(/MontantHT([\d.]+,\d{2})DH/) || [])[1]);
  const tvaM = all.match(/\nTVA(\d+)%([\d.]+,\d{2})DH/);
  const ttc = nb((all.match(/\nTotal([\d.]+,\d{2})DH/) || [])[1]);
  const veh = (all.match(/Véhicule:?([\w-]+)/) || [])[1] || '';
  const cond = (all.match(/Conditionsderèglement:([^\n]*)/) || [])[1] || '';
  const bc = { type: 'BC', numero: num, date: dt ? d2(dt[1]) : '', heure: dt && dt[2] ? dt[2] : '', vehicule: veh, lignes, ht, tauxTva: tvaM ? +tvaM[1] : 0, tva: tvaM ? nb(tvaM[2]) : 0, ttc, conditions: cond };
  bc.controle = verifBC(bc);
  return bc;
}

// le document se vérifie lui-même : les prix unitaires sont TTC (41,36 × 315 = 13 028,40),
// la somme des lignes = Total TTC, HT = TTC / (1 + TVA), HT + TVA = Total
export function verifBC(b) {
  const E = [];
  b.lignes.forEach((l) => { if (Math.abs(r2(l.qte * l.pu) - l.total) > 0.011) E.push(`${l.code} : ${l.qte} × ${l.pu} ≠ ${l.total}`); if (l.ty === -1) E.push(`code produit inconnu ${l.code}`); });
  const st = r2(b.lignes.reduce((a, l) => a + l.total, 0));
  if (Math.abs(st - b.ttc) > 0.011) E.push(`somme des lignes ${st} ≠ Total ${b.ttc}`);
  if (b.tauxTva && Math.abs(r2(b.ttc / (1 + b.tauxTva / 100)) - b.ht) > 0.011) E.push(`HT ${b.ht} ≠ Total / ${1 + b.tauxTva / 100}`);
  if (Math.abs(r2(b.ht + b.tva) - b.ttc) > 0.011) E.push(`HT + TVA ≠ Total ${b.ttc}`);
  if (!b.lignes.length) E.push('aucune ligne lue');
  return { ok: !E.length, erreurs: E };
}

// --- PDF bon de livraison (même système d'impression que le papier) ---
export function parseBLpdf(lines) {
  const J = lines.map((l) => l.replace(/\s+/g, ''));
  const all = J.join('\n');
  if (!/BONDELIVRAISON/i.test(all)) return null;
  const num = (all.match(/(BL\d{8})/) || [])[1] || '';
  const date = d2((all.match(/DATE:?(\d{2}\/\d{2}\/\d{4})/i) || [])[1]);
  const cmd = all.match(/Commande(?:N°)?:?(BC\d{8})du(\d{2}\/\d{2}\/\d{4})/i);
  const lignes = [];
  J.forEach((l, k) => {
    const m = l.match(/^\[(\d{8})\](.*?)(\d[\d.]*,\d{5})(\d[\d.]*,\d{5})(\d+)(\d[\d.]*,\d{5})U?$/);
    if (m) lignes.push({ code: m[1], produit: LIB[m[1]] || m[2], ty: tyOf(m[1], m[2]), peinte: nb(m[3]), defec: nb(m[4]), retenue: +m[5], livree: nb(m[6]) });
  });
  return { type: 'BL', numero: num, date, commande: cmd ? cmd[1] : '', dateCommande: cmd ? d2(cmd[2]) : '', vehicule: (all.match(/Véhicule:?([\w-]+)/i) || [])[1] || '', lignes, exact: true };
}

export function parsePdf(buf) {
  const L = pdfLines(buf);
  return parseBC(L) || parseBLpdf(L) || { type: '?', texte: L.slice(0, 30) };
}

// --- texte copié depuis le portail (page d'une commande, liste des commandes, page d'un BL) ---
export function parsePortail(text) {
  const T = String(text || '').replace(/\r/g, '');
  const out = { commandes: [], liste: [], bls: [] };
  // liste des commandes : « BC50982958	26/11/2026 11:10:07	26/11/2026	2149:AFRIQUIA GAZ(Jorf El Melha)	Fait »
  for (const m of T.matchAll(/^(BC\d{8})\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{2}:\d{2}:\d{2})\s+(\d{2}\/\d{2}\/\d{4})?\s*([^\n\t]*\))?\s*(Fait|Annulé|En cours|Brouillon)?\s*$/gm)) {
    out.liste.push({ numero: m[1], date: d2(m[2]), heure: m[3], livraison: d2(m[4]), centre: (m[5] || '').trim(), etat: m[6] || '' });
  }
  // pages de commande : découpées sur « Bon de commande BC… » suivi de « Date de commande »
  const blocs = T.split(/(?=Bon de commande BC\d{8}\s*\n\s*Date de commande)/);
  for (const b of blocs) {
    const h = b.match(/^Bon de commande (BC\d{8})\s*\n\s*Date de commande\s*:\s*(\d{2}\/\d{2}\/\d{4})/);
    if (!h) continue;
    const c = { type: 'BC', numero: h[1], date: d2(h[2]), vehicule: ((b.match(/Véhicule\s*:\s*([^\n]+)/) || [])[1] || '').trim(), centre: ((b.match(/Centre Emplisseur:\s*\n\s*([^\n]+)/) || [])[1] || '').trim(), bls: [], lignes: [], source: 'portail' };
    for (const m of b.matchAll(/(BL\d{8})\s+Date\s*:\s*(\d{2}\/\d{2}\/\d{4})\s*\n\s*([^\n]+)/g)) c.bls.push({ numero: m[1], date: d2(m[2]), etat: m[3].trim() });
    for (const m of b.matchAll(/\[(\d{8})\]\s*([^\t\n]+?)\s*\t\s*([\d\s.]+,\d+)\s*U\s*\t?\s*\n\s*([\d\s.]+,\d+)\s*\n\s*(-?[\d.]+)/g)) {
      c.lignes.push({ code: m[1], produit: m[2].trim(), ty: tyOf(m[1], m[2]), qte: nb(m[3]), defec: nb(m[4]), retenue: parseFloat(m[5]) || 0 });
    }
    const ht = b.match(/Montant HT\s+([\d\s.]+,\d{2})/), tv = b.match(/TVA (\d+)%\s+([\d\s.]+,\d{2})/), tt = b.match(/\nTotal\s+([\d\s.]+,\d{2})/);
    if (ht) c.ht = nb(ht[1]);
    if (tv) { c.tauxTva = +tv[1]; c.tva = nb(tv[2]); }
    if (tt) c.ttc = nb(tt[1]);
    c.consignation = c.lignes.some((l) => l.ty === -2);
    out.commandes.push(c);
  }
  // page d'un BL : « BL50465875 … Véhicule : … Date prévue : … Document Source : BC… Articles Demande Fait … »
  for (const b of T.split(/(?=\n\s*BL\d{8}\s*\n\s*Centre Emplisseur)/)) {
    const h = b.match(/\n\s*(BL\d{8})\s*\n\s*Centre Emplisseur/);
    if (!h) continue;
    const bl = { numero: h[1], vehicule: ((b.match(/Véhicule\s*:\s*\n?\s*([^\n]+)/) || [])[1] || '').trim(), date: d2((b.match(/Date prévue\s*:\s*(\d{2}\/\d{2}\/\d{4})/) || [])[1]), commande: (b.match(/Document Source\s*:\s*(BC\d{8})/) || [])[1] || '', lignes: [] };
    for (const m of b.matchAll(/\n\s*([A-Z][A-Z0-9 .-]+KG[^\t\n]*)\s*\t?\s*\n\s*([\d\s.]+,\d+)\s*U\s*\n\s*([\d\s.]+,\d+)/g)) {
      const lib = m[1].trim(); const code = Object.keys(PRODUITS).find((k) => ({ '26101034': /3 KG/, '26101062': /6 KG/, '26101122': /12 KG-TISSIR/, '26108122': /BNG/, '26201341': /PROPANE/ })[k].test(lib)) || '';
      bl.lignes.push({ code, produit: lib, ty: tyOf(code, lib), demande: nb(m[2]), fait: nb(m[3]) });
    }
    out.bls.push(bl);
  }
  return out;
}
