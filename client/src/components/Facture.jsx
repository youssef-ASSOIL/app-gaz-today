import { useState } from 'react';
import * as E from '../engine/engine.js';
import { fm } from './ui.jsx';

/* Factures clients du dépôt : numérotation AA/NNNNN, mise en page A4 professionnelle, impression directe. */
export const EMETTEUR = {
  nom: 'GAZ TODAY', adr: '23 BLOC 3 BIRANZARANE', ville: '31000 Sefrou', tel: '06 61 41 14 39', mail: 'tissirgaz@gmail.com',
  legal: 'IF 15235040  ·  T.P. 15314585  ·  ICE 001668913000020',
};
const TVA = 10;
const r2 = (x) => Math.round(x * 100) / 100;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const money = (x) => r2(x).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ | /g, ' ');

export const getFacts = () => E.store.get('gt_fact', []) || [];
const saveFacts = (L) => E.store.set('gt_fact', L);
export const factOfDep = (depId) => getFacts().find((f) => !f.annulee && (f.depIds || []).includes(depId));
export const setFacts = (L) => saveFacts(L);

// nouvelle série de numéros : en 2026 on repart de 26/00700
const DEBUT = { '26': 700 };
export function nextNum(date) {
  const yy = String(date || new Date().toISOString()).slice(2, 4);
  const n = getFacts().filter((f) => f.num.startsWith(yy + '/')).map((f) => parseInt(f.num.split('/')[1], 10) || 0);
  const start = DEBUT[yy] || 1;
  const max = Math.max(start - 1, ...n.filter((v) => v >= start));
  return yy + '/' + String(max + 1).padStart(5, '0');
}

// désignation d'une opération du dépôt
const GAZ = (ty) => (ty === 4 ? 'Gaz Propane' : 'Gaz Butane');
const BTL = (ty) => ['Bouteille 3 kg', 'Bouteille 6 kg', 'Bouteille 12 kg', 'Bouteille 12 kg BNG', 'Bouteille 34 kg'][ty] || '';
export function depLines(ops) {
  const L = [];
  ops.forEach((e) => {
    const ty = +e.ty;
    if (e.k === 'recharge') L.push({ des: GAZ(ty), type: BTL(ty) + ' (recharge)', q: E.num(e.q), pu: E.num(e.pu) || (E.num(e.m) / Math.max(1, E.num(e.q))), date: e.date });
    else if (e.k === 'complete') L.push({ des: GAZ(ty) + ' + emballage', type: BTL(ty) + ' complète', q: E.num(e.q), pu: E.num(e.pu) || (E.num(e.m) / Math.max(1, E.num(e.q))), date: e.date });
    else if (e.k === 'echange' && E.num(e.m) > 0) L.push({ des: 'Échange d’emballages', type: E.depDetail(e), q: 1, pu: E.num(e.m), date: e.date });
  });
  return L.map((l) => ({ ...l, pu: r2(l.pu), tot: r2(l.q * l.pu) }));
}
export const isFacturable = (e) => (e.k === 'recharge' || e.k === 'complete' || (e.k === 'echange' && E.num(e.m) > 0));

// montant en lettres (français, dirhams et centimes)
const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const D = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];
function lt100(n) {
  if (n < 20) return U[n];
  const d = Math.floor(n / 10), u = n % 10;
  if (d === 7 || d === 9) return D[d] + (d === 7 && u === 1 ? '-et-' : '-') + U[10 + u];
  if (u === 0) return D[d] + (d === 8 ? 's' : '');
  return D[d] + (u === 1 && d !== 8 ? '-et-' : '-') + U[u];
}
function lt1000(n) {
  const c = Math.floor(n / 100), r = n % 100;
  const cs = c === 0 ? '' : c === 1 ? 'cent' : U[c] + ' cent' + (r === 0 ? 's' : '');
  return [cs, r ? lt100(r) : ''].filter(Boolean).join(' ') || 'zéro';
}
export function enLettres(x) {
  const n = Math.floor(r2(x)), c = Math.round((r2(x) - n) * 100);
  const part = (v) => {
    if (v === 0) return 'zéro';
    const m = Math.floor(v / 1e6), k = Math.floor((v % 1e6) / 1000), r = v % 1000;
    const s = [];
    if (m) s.push((m === 1 ? 'un' : lt1000(m)) + ' million' + (m > 1 ? 's' : ''));
    if (k) s.push(k === 1 ? 'mille' : lt1000(k).replace(/cents$/, 'cent') + ' mille');
    if (r) s.push(lt1000(r));
    return s.join(' ');
  };
  return (part(n) + ' dirham' + (n > 1 ? 's' : '') + (c ? ' et ' + part(c) + ' centime' + (c > 1 ? 's' : '') : '')).toUpperCase();
}

export function totals(lignes, tvaP = TVA) {
  const tp = E.num(tvaP);
  const ttc = r2(lignes.reduce((a, l) => a + l.tot, 0));
  const ht = r2(ttc / (1 + tp / 100));
  return { ttc, ht, tva: r2(ttc - ht), tvaP: tp };
}

export function factureHTML(f, view = false, nb = false) {
  const T = totals(f.lignes, f.tvaP === undefined ? TVA : f.tvaP);
  const logo = location.origin + '/logo-facture.png';
  const rows = f.lignes.map((l, i) => `<tr class="${i % 2 ? 'z' : ''}"><td class="c">${i + 1}</td><td>${l.date ? esc(E.dfr(l.date)) : ''}</td><td><b>${esc(l.des)}</b><div class="t">${esc(l.type || '')}</div></td><td class="n">${esc(l.q)}</td><td class="n">${money(l.pu)}</td><td class="n b">${money(l.tot)}</td></tr>`).join('');
  const PM = { esp: 'Espèces', chq: 'Chèque', vir: 'Virement', eff: 'Effet', credit: 'À crédit' };
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Facture ${esc(f.num)}</title><style>
:root{--c1:#16578A;--c2:#F08A12;--bgw:#FFF5E8;--cw:#7a4b0c;--bgd:#F1F6FB;--bdd:#c3d6e8;--z:#f7f9fb}
.nb{--c1:#111;--c2:#111;--bgw:#f1f1f1;--cw:#111;--bgd:#f4f4f4;--bdd:#999;--z:#f6f6f6}
.nb .top img{filter:grayscale(1) contrast(1.25)}
.nb th{border-top:1px solid #111;border-bottom:1px solid #111}
.nb .box,.nb .tot{border-color:#777}
.nb td{border-bottom-color:#bbb}

@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1d2433;margin:0;font-size:12.5px;background:#fff}
.pg{position:relative;width:210mm;min-height:297mm;padding:14mm 14mm 82mm;background:#fff;margin:0 auto}
.top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid var(--c2);padding-bottom:14px}
.top img{height:62px}.fx{text-align:right}.fx h1{margin:0;font-size:30px;letter-spacing:6px;color:var(--c1)}
.fx .num{display:inline-block;margin-top:6px;background:var(--c1);color:#fff;border-radius:6px;padding:5px 12px;font-weight:700;font-size:14px}
.fx .d{margin-top:6px;color:#555}
.parts{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:18px 0}
.box{border:1px solid #e3e6ec;border-radius:10px;padding:12px 14px;min-height:110px}
.box h3{margin:0 0 8px;font-size:11px;letter-spacing:1.5px;color:var(--c2);text-transform:uppercase}
.box .nm{font-size:15px;font-weight:800;margin-bottom:4px}.box div{line-height:1.55}
.dest{background:var(--bgd);border-color:var(--bdd)}
table{width:100%;border-collapse:collapse;margin-top:4px}
th{background:var(--c1);color:#fff;font-size:11px;text-transform:uppercase;letter-spacing:.5px;padding:9px 8px;text-align:left}
th.n,td.n{text-align:right}td.c,th.c{text-align:center;width:34px}
td{padding:9px 8px;border-bottom:1px solid #e9ecf1;vertical-align:top}tr.z td{background:var(--z)}
td .t{color:#6b7280;font-size:11px;margin-top:2px}.b{font-weight:800}
.bottom{display:grid;grid-template-columns:1.25fr 1fr;gap:18px;margin-top:16px;align-items:start}
.words{border-left:4px solid var(--c2);background:var(--bgw);padding:10px 12px;border-radius:6px}
.words small{display:block;color:var(--cw);font-weight:700;margin-bottom:3px}.words b{font-size:12.5px}
.tot{border:1px solid #e3e6ec;border-radius:10px;overflow:hidden}
.tot div{display:flex;justify-content:space-between;padding:8px 14px;border-bottom:1px solid #eef0f4}
.tot .g{background:var(--c1);color:#fff;font-size:16px;font-weight:800;border:0}
.meta{margin-top:12px;color:#444;line-height:1.7}
.sign{position:absolute;right:14mm;bottom:34mm;width:48%}
.sign div{border:1px dashed #c9ced8;border-radius:10px;height:110px;padding:8px 12px;color:#777;font-size:11px}
.foot{position:absolute;bottom:10mm;left:14mm;right:14mm;text-align:center;font-size:10.5px;color:#555;border-top:1px solid #e3e6ec;padding-top:6px}
.foot b{color:var(--c1)}
@media screen{body.view{background:#e9ebef;padding:20px 0}body.view .pg{box-shadow:0 2px 18px rgba(0,0,0,.15)}}
</style></head><body class="${view ? 'view' : ''} ${nb ? 'nb' : ''}"><div class="pg">
<div class="top"><img src="${logo}" alt="GAZ TODAY"><div class="fx"><h1>FACTURE</h1><div class="num">N° ${esc(f.num)}</div><div class="d">Date : <b>${esc(E.dfr(f.date))}</b></div></div></div>
<div class="parts">
 <div class="box"><h3>Émetteur</h3><div class="nm">${EMETTEUR.nom}</div><div>${EMETTEUR.adr}<br>${EMETTEUR.ville}<br>Tél : ${EMETTEUR.tel}<br>${EMETTEUR.mail}</div></div>
 <div class="box dest"><h3>Facturé à</h3><div class="nm">${esc(f.client.nom || '—')}</div><div>${f.client.adr ? esc(f.client.adr) + '<br>' : ''}${f.client.ice ? 'ICE : ' + esc(f.client.ice) + '<br>' : ''}${f.client.tel ? 'Tél : ' + esc(f.client.tel) : ''}</div></div>
</div>
<table><thead><tr><th class="c">#</th><th>Date livraison</th><th>Désignation</th><th class="n">Qté</th><th class="n">Prix unitaire TTC</th><th class="n">Total TTC</th></tr></thead><tbody>${rows}</tbody></table>
<div class="bottom">
 <div><div class="words"><small>Arrêtée la présente facture à la somme de :</small><b>${enLettres(T.ttc)}</b></div>
  <div class="meta">Mode de paiement : <b>${esc(PM[f.mode] || f.mode || '—')}</b>${f.note ? '<br>Remarque : ' + esc(f.note) : ''}</div></div>
 <div class="tot"><div><span>Total HT</span><b>${money(T.ht)} DH</b></div><div><span>TVA ${String(T.tvaP).replace('.', ',')} %</span><b>${money(T.tva)} DH</b></div><div class="g"><span>Total TTC</span><span>${money(T.ttc)} DH</span></div></div>
</div>
<div class="sign"><div>Signature et cachet ${EMETTEUR.nom}</div></div>
<div class="foot"><b>${EMETTEUR.nom}</b> — ${EMETTEUR.adr}, ${EMETTEUR.ville} — Tél ${EMETTEUR.tel} — ${EMETTEUR.mail}<br>${EMETTEUR.legal}</div>
</div></body></html>`;
}

const fname = (f) => ('Facture_' + f.num.replace('/', '-') + '_' + (f.client.nom || '').replace(/[^\w\u00C0-\u017F-]+/g, '_')).replace(/_+$/, '') + '.pdf';
export async function pdfFacture(f, nb = false) {
  const J = window.jspdf && window.jspdf.jsPDF, H = window.html2canvas;
  if (!J || !H) { printFacture(f, nb); return; }
  const ifr = document.createElement('iframe');
  ifr.style.cssText = 'position:fixed;left:-10000px;top:0;width:820px;height:1200px;border:0';
  document.body.appendChild(ifr);
  const d = ifr.contentDocument;
  d.open(); d.write(factureHTML(f, false, nb)); d.close();
  await new Promise((ok) => { const img = d.querySelector('img'); if (img && !img.complete) { img.onload = ok; img.onerror = ok; } else setTimeout(ok, 120); });
  try {
    const cv = await H(d.querySelector('.pg'), { scale: 2.5, backgroundColor: '#ffffff', useCORS: true, logging: false });
    const pdf = new J({ unit: 'mm', format: 'a4' });
    const w = 210, h = (cv.height * w) / cv.width, img = cv.toDataURL('image/jpeg', 0.95);
    if (h <= 297.5) pdf.addImage(img, 'JPEG', 0, 0, w, Math.min(h, 297));
    else { let y = 0; while (y < h) { pdf.addImage(img, 'JPEG', 0, -y, w, h); y += 297; if (y < h) pdf.addPage(); } }
    pdf.setProperties({ title: 'Facture ' + f.num, author: EMETTEUR.nom });
    pdf.save(nb ? fname(f).replace('.pdf', '_NB.pdf') : fname(f));
  } finally { ifr.remove(); }
}

export function printFacture(f, nb = false) {
  const ifr = document.createElement('iframe');
  ifr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(ifr);
  const d = ifr.contentDocument;
  d.open(); d.write(factureHTML(f, false, nb)); d.close();
  const go = () => { try { ifr.contentWindow.focus(); ifr.contentWindow.print(); } catch (e) { const w = window.open('', '_blank'); if (w) { w.document.write(factureHTML(f, false, nb)); w.document.close(); } } setTimeout(() => ifr.remove(), 60000); };
  const img = d.querySelector('img');
  if (img && !img.complete) { img.onload = go; img.onerror = go; } else setTimeout(go, 150);
}

/* crée la facture (vérifie, numérote, enregistre, imprime) ; renvoie un message d'erreur ou la facture */
export function createFacture(ops, d) {
  const num = String(d.num || nextNum(d.date)).trim();
  const lignes = depLines(ops);
  if (!/^\d{2}\/\d{3,6}$/.test(num)) return 'Numéro : AA/NNNNN (ex. 26/00012)';
  if (getFacts().some((x) => x.num === num)) return 'Ce numéro de facture existe déjà';
  if (!String(d.client.nom || '').trim()) return 'Nom du client obligatoire';
  if (!lignes.length) return 'Aucune vente à facturer';
  const tp = String(d.tvaP ?? TVA).trim();
  if (tp === '' || !(E.num(tp) >= 0 && E.num(tp) <= 30)) return 'TVA : entre 0 et 30 %';
  const T = totals(lignes, tp);
  const fac = { id: 'FA' + Date.now(), num, date: d.date, client: { ...d.client, nom: String(d.client.nom).trim() }, mode: d.mode, note: d.note || '', lignes, ...T, tvaP: E.num(tp), depIds: ops.map((o) => o.id), cree: new Date().toISOString() };
  saveFacts([...getFacts(), fac]);
  pdfFacture(fac);
  return fac;
}
// dernières infos connues d'un client (ICE, adresse, téléphone, TVA)
export function clientInfo(nom) {
  const k = E.ck(nom || '');
  const f = k && [...getFacts()].reverse().find((x) => E.ck(x.client.nom) === k);
  return f ? { ...f.client, tvaP: f.tvaP } : null;
}
export const factClients = () => [...new Set(getFacts().map((f) => f.client.nom))].sort();

/* boîte de dialogue : crée la facture à partir d'opérations du dépôt */
export function FactureDialog({ ops, onClose, onDone }) {
  const prev = [...getFacts()].reverse();
  const cl0 = ops.find((o) => o.client) || {};
  const known = prev.find((f) => cl0.client && E.ck(f.client.nom) === E.ck(cl0.client));
  const date0 = ops.map((o) => o.date).sort().pop() || new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({ num: nextNum(date0), date: date0, mode: ops[0] ? ops[0].mode : 'esp', note: '', tvaP: known && known.tvaP !== undefined ? String(known.tvaP) : String(TVA),
    client: { nom: cl0.client || '', ice: known ? known.client.ice : '', adr: known ? known.client.adr : '', tel: known ? known.client.tel : '' } });
  const [err, setErr] = useState('');
  const lignes = depLines(ops);
  const T = totals(lignes, f.tvaP);
  const setC = (k) => (e) => {
    const v = e.target.value;
    const c = { ...f.client, [k]: v };
    if (k === 'nom') { const k2 = prev.find((x) => E.ck(x.client.nom) === E.ck(v)); if (k2) Object.assign(c, { ice: c.ice || k2.client.ice, adr: c.adr || k2.client.adr, tel: c.tel || k2.client.tel }); if (k2 && k2.tvaP !== undefined) { setF({ ...f, client: c, tvaP: String(k2.tvaP) }); return; } }
    setF({ ...f, client: c });
  };
  const save = () => {
    const num = String(f.num).trim();
    if (!/^\d{2}\/\d{3,6}$/.test(num)) return setErr('Numéro : AA/NNNNN (ex. 26/00012)');
    if (getFacts().some((x) => x.num === num)) return setErr('Ce numéro de facture existe déjà');
    if (!f.client.nom.trim()) return setErr('Nom du client obligatoire');
    if (!lignes.length) return setErr('Aucune vente à facturer');
    if (!(E.num(f.tvaP) >= 0 && E.num(f.tvaP) <= 30) || String(f.tvaP).trim() === '') return setErr('TVA : entre 0 et 30 %');
    const fac = { id: 'FA' + Date.now(), num, date: f.date, client: { ...f.client, nom: f.client.nom.trim() }, mode: f.mode, note: f.note, lignes, ...T, tvaP: E.num(f.tvaP), depIds: ops.map((o) => o.id), cree: new Date().toISOString() };
    saveFacts([...getFacts(), fac]);
    pdfFacture(fac);
    onDone && onDone(fac);
  };
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" style={{ maxWidth: 760 }}>
        <h2>Facture client</h2>
        <div className="frm">
          <label className="f"><span>N° de facture</span><input value={f.num} onChange={(e) => setF({ ...f, num: e.target.value })} /></label>
          <label className="f"><span>Date</span><input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <label className="f"><span>Paiement</span><select value={f.mode} onChange={(e) => setF({ ...f, mode: e.target.value })}>
            <option value="esp">Espèces</option><option value="chq">Chèque</option><option value="vir">Virement</option><option value="eff">Effet</option><option value="credit">À crédit</option></select></label>
          <label className="f"><span>TVA (%)</span><input type="number" min="0" max="30" step="0.01" value={f.tvaP} onChange={(e) => setF({ ...f, tvaP: e.target.value })} /></label>
          <label className="f" style={{ gridColumn: '1/-1' }}><span>Client (raison sociale / nom)</span><input value={f.client.nom} onChange={setC('nom')} list="factCli" />
            <datalist id="factCli">{[...new Set(prev.map((x) => x.client.nom))].map((n) => <option key={n} value={n} />)}</datalist></label>
          <label className="f"><span>ICE du client</span><input value={f.client.ice} onChange={setC('ice')} inputMode="numeric" /></label>
          <label className="f"><span>Téléphone</span><input value={f.client.tel} onChange={setC('tel')} /></label>
          <label className="f" style={{ gridColumn: '1/-1' }}><span>Adresse</span><input value={f.client.adr} onChange={setC('adr')} /></label>
          <label className="f" style={{ gridColumn: '1/-1' }}><span>Remarque (optionnel)</span><input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        </div>
        <div className="scroll" style={{ marginTop: 12 }}><table>
          <thead><tr><th className="l">Désignation</th><th className="l">Type</th><th>Qté</th><th>PU TTC</th><th>Total TTC</th></tr></thead>
          <tbody>{lignes.map((l, i) => <tr key={i}><td className="l">{l.des}</td><td className="l">{l.type}</td><td>{l.q}</td><td>{fm(l.pu)}</td><td><b>{fm(l.tot)}</b></td></tr>)}</tbody>
          <tfoot><tr><td className="l" colSpan={4}>Total HT · TVA {f.tvaP} % · <b>Total TTC</b></td><td>{fm(T.ht)} · {fm(T.tva)} · <b>{fm(T.ttc)}</b></td></tr></tfoot>
        </table></div>
        <p className="note">{enLettres(T.ttc)}</p>
        {err && <p className="warn">{err}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 12 }}>
          <button type="button" className="btn" onClick={onClose}>Annuler</button>
          <button type="button" className="btn p" onClick={save}>Créer la facture (PDF)</button>
        </div>
      </div>
    </div>
  );
}
