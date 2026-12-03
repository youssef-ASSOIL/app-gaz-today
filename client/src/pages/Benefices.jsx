import { Fragment, useEffect, useState } from 'react';
import * as E from '../engine/engine.js';
import { gasoilMois } from './Gasoil.jsx';
import { api } from '../api.js';
import { fm, Num, Kpi, Btn, EmptyRow, useForce } from '../components/ui.jsx';

/* Bénéfices du mois (camions seulement), pour les associés.
   Par tournée : bouteilles vendues × marge − dépenses de la tournée − manque + étrangers (fer9 encaissé − coût d'échange).
   Pour le mois : − salaires et primes payés (Paie). */
Object.assign(E.I18N.fr, { tabBenef: 'Bénéfices' });
Object.assign(E.I18N.ar, { tabBenef: 'الأرباح' });

const TY = [{ i: 2, l: '12 kg' }, { i: 3, l: 'BNG' }, { i: 1, l: '6 kg' }, { i: 0, l: '3 kg' }, { i: 4, l: '34 kg' }];
const SZ = ['12 kg', '6 kg', '3 kg'];
const DEF = { marge: { 0: 2.05, 1: 3.82, 2: 7.64, 3: 7.64 } };
const r2 = (x) => Math.round(x * 100) / 100;

function avgPartnerCost() {
  const a = [[], [], []];
  (E.getPartners ? E.getPartners() : E.partners || []).forEach((p) => Object.entries(p.prix || {}).forEach(([k, v]) => { const sz = +k.split('|')[1]; if (E.num(v) > 0 && a[sz]) a[sz].push(E.num(v)); }));
  return a.map((L) => (L.length ? r2(L.reduce((x, y) => x + y, 0) / L.length) : 0));
}

export default function Benefices() {
  const force = useForce();
  const [m, setM] = useState(new Date().toISOString().slice(0, 7));
  const [bc, setBc] = useState([]);
  const [open, setOpen] = useState('');
  const [edit, setEdit] = useState(false);
  useEffect(() => { api('/api/bc').then(setBc).catch(() => {}); }, []);
  const saved = E.store.get('gt_benef', null);
  const FIX0 = { comptable: 750, primeRetour: 100, salRem: 7500, nbRem: 2, assoil: 48000, loyer: 17000 };
  const cfg = { marge: { ...DEF.marge, ...((saved && saved.marge) || {}) }, etr: (saved && saved.etr) || avgPartnerCost(), fix: { ...FIX0, ...((saved && saved.fix) || {}) }, mois: (saved && saved.mois) || {} };
  const man = cfg.mois[m] || {};
  const setMan = (k, v) => saveCfg({ ...cfg, mois: { ...cfg.mois, [m]: { ...man, [k]: v } } });
  const setFix = (k, v) => saveCfg({ ...cfg, fix: { ...cfg.fix, [k]: v } });
  const saveCfg = (c) => { E.store.set('gt_benef', c); force(); };

  // propane : prix de vente actuel − prix d'achat Afriquia du mois (moyenne des BC importés), sinon prix d'achat de l'app
  const pv34 = E.num(E.tarifs.gaz[4]);
  const bcM = bc.filter((c) => String(c.date).startsWith(m) && c.lignes).flatMap((c) => c.lignes.filter((l) => l.ty === 4 && l.pu).map((l) => [l.qte, l.pu]));
  const pa34 = bcM.length ? r2(bcM.reduce((a, [q, p]) => a + q * p, 0) / bcM.reduce((a, [q]) => a + q, 0)) : E.num(E.pAch(4));
  const marge = (ty) => (ty === 4 ? r2(pv34 - pa34) : E.num(cfg.marge[ty]));

  const tours = E.getJournal().filter((t) => String(t.date).startsWith(m)).sort((a, b) => a.date.localeCompare(b.date) || String(a.camion).localeCompare(String(b.camion)));
  const rows = tours.map((t) => {
    const c = E.calc(t);
    const q = [0, 0, 0, 0, 0];
    c.g.forEach((x, i) => { q[i] = E.num(x.v) - E.num((t.gaz[i] || {}).d); });
    const brut = r2(q.reduce((a, v, i) => a + v * marge(i), 0));
    // bouteilles complètes données : le gaz (non payé) + l'emballage perdu sont des pertes
    const dep = r2(c.dep + c.don + c.donE);
    const manque = c.ecart < -0.005 ? r2(-c.ecart) : 0;
    const eq = [0, 0, 0]; let ef = 0;
    (t.etr || []).forEach((x) => { const sz = +x.sz; if (eq[sz] !== undefined) eq[sz] += E.num(x.q); ef += E.num(x.m); });
    const eCout = r2(eq.reduce((a, v, i) => a + v * E.num(cfg.etr[i]), 0));
    const etr = r2(ef - eCout);
    return { t, q, brut, dep, manque, eq, ef, eCout, etr, res: r2(brut - dep - manque + etr) };
  });
  const S = (k) => r2(rows.reduce((a, r) => a + r[k], 0));
  const qT = [0, 1, 2, 3, 4].map((i) => rows.reduce((a, r) => a + r.q[i], 0));
  const F = cfg.fix, N = (v) => E.num(v);
  const inM = (d) => String(d || '').startsWith(m);
  const trips = E.getStk().filter((e) => e.k === 'rem');
  const remSids = new Set(trips.map((e) => e.sid).filter(Boolean));
  const retours = trips.filter((e) => e.status === 'recu' && inM(e.dateRet));
  const chgM = E.getChgs().filter((e) => inM(e.date));
  const salOuv = chgM.filter((e) => e.cat === 'salaire' && !remSids.has(e.sid));
  const chgDep = chgM.filter((e) => !['salaire', 'primeRem', 'fournisseur'].includes(e.cat) && !['fournisseur', 'paie', 'remorque', 'gasoil'].includes(e.src));
  const fpM = E.getFpays().filter((p) => inM(p.date));
  const fByF = new Map(); fpM.forEach((p) => { const f = E.getFours().find((x) => x.id === p.fid); const k = f ? f.nom : p.fid; fByF.set(k, r2((fByF.get(k) || 0) + N(p.m))); });
  const depM = E.getDeps().filter((e) => inM(e.date));
  const depAchVi = r2(-depM.filter((e) => e.k === 'achatVi').reduce((a, e) => a + E.depEffect(e).cash, 0));
  const depNet = r2(depM.filter((e) => e.k !== 'achatVi').reduce((a, e) => a + E.depEffect(e).cash, 0));
  const tourAchVi = r2(tours.reduce((a, t) => a + (t.bt2 || []).filter((x) => x.k === 'achat').reduce((b, x) => b + N(x.m), 0), 0));
  const consig = r2(bc.filter((c) => inM(c.date) && c.consignation).reduce((a, c) => a + N(c.ttc), 0));
  const sumL = (L) => r2(L.reduce((a, e) => a + N(e.m), 0));
  // signe : montant positif = charge (à déduire) ; le dépôt peut rapporter (négatif = gain)
  const CH = [
    { k: 'gasoil', l: 'Gasoil (mazout) du mois', man: true },
    { k: 'cnss', l: 'CNSS — assurance des ouvriers', man: true },
    { k: 'comptable', l: 'Comptable', v: N(F.comptable), d: 'fixe par mois', fix: 'comptable' },
    { k: 'tvaComp', l: 'TVA (estimée par le comptable)', man: true },
    { k: 'remPrime', l: 'Remorque — primes de retour', v: retours.length * N(F.primeRetour), d: retours.length + ' retour(s) validé(s) × ' + fm(N(F.primeRetour)) },
    { k: 'remSal', l: 'Remorque — salaires des chauffeurs', v: N(F.nbRem) * N(F.salRem), d: N(F.nbRem) + ' chauffeur(s) × ' + fm(N(F.salRem)) },
    { k: 'salOuv', l: 'Salaires des ouvriers payés (Paie)', v: sumL(salOuv), d: salOuv.length + ' paiement(s), sans les chauffeurs de remorque' },
    { k: 'assoil', l: 'Partenaire ASSOIL', v: N(F.assoil), d: 'fixe par mois', fix: 'assoil' },
    { k: 'depot', l: 'Dépôt (comptoir) — ventes − achats', v: -depNet, d: depNet >= 0 ? 'le dépôt a rapporté ' + fm(depNet) : 'le dépôt a coûté ' + fm(-depNet) },
    { k: 'chgDep', l: 'Charges du dépôt (page Charges)', v: sumL(chgDep), d: [...new Set(chgDep.map((e) => E.tr('cc_' + e.cat)))].join(', ') || '—' },
    { k: 'dons', l: 'Dons (sadaqa)', man: true },
    { k: 'four', l: 'Fournisseurs payés', v: r2([...fByF.values()].reduce((a, v) => a + v, 0)), d: [...fByF].map(([n, v]) => n + ' ' + fm(v)).join(' · ') || '—' },
    { k: 'loyer', l: 'Location (kira) du dépôt', v: N(F.loyer), d: 'fixe par mois', fix: 'loyer' },
    { k: 'achVi', l: 'Achats de bouteilles vides', v: r2(depAchVi + tourAchVi + consig), d: 'dépôt ' + fm(depAchVi) + ' · tournées ' + fm(tourAchVi) + ' · consignation Afriquia ' + fm(consig) },
    { k: 'assurCam', l: 'Assurances des camions', man: true },
    { k: 'banque', l: 'Frais de banque', man: true },
    { k: 'tvaRev', l: 'Impôt sur le revenu', man: true },
  ].map((c) => (c.k === 'gasoil' && (man.gasoil === undefined || man.gasoil === '') ? { ...c, man: false, v: r2(gasoilMois(m)), d: 'page Gasoil (pleins saisis)' } : { ...c, v: c.man ? N(man[c.k]) : r2(c.v) }));
  const totCh = r2(CH.reduce((a, c) => a + c.v, 0));
  const net = r2(S('res') - totCh);
  // par camion
  const byCam = new Map();
  rows.forEach((r) => { const k = r.t.camion || '—'; const o = byCam.get(k) || { cam: k, liv: new Set(), n: 0, q: [0, 0, 0, 0, 0], brut: 0, dep: 0, manque: 0, etr: 0, res: 0 }; o.n++; o.liv.add(r.t.livreur); r.q.forEach((v, i) => { o.q[i] += v; }); ['brut', 'dep', 'manque', 'etr', 'res'].forEach((k2) => { o[k2] = r2(o[k2] + r[k2]); }); byCam.set(k, o); });
  const cams = [...byCam.values()].sort((a, b) => b.res - a.res);
  // par jour
  const days = [...new Set(rows.map((r) => r.t.date))];

  const moisL = new Date(m + '-01T12:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  // feuille simple en arabe pour les partenaires : seulement les charges choisies, le bénéfice et le reste
  const imprimerAssocies = (lg) => {
    const ar = lg === 'ar';
    const esc = (x) => String(x ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    const f2 = (x) => r2(x).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const V = (k) => (CH.find((c) => c.k === k) || { v: 0 }).v;
    const L = [
      ['الشركاء (ASSOIL)', 'Partenaires (ASSOIL)', V('assoil')], ['الغازوال', 'Gasoil', V('gasoil')], ['الضمان الاجتماعي (CNSS)', 'CNSS', V('cnss')], ['الكراء', 'Location', V('loyer')], ['الموردون', 'Fournisseurs', V('four')],
      ['المحاسب', 'Comptable', V('comptable')], ['التأمين', 'Assurance', V('assurCam')], ['الضريبة على القيمة المضافة (TVA)', 'TVA', V('tvaComp')], ['الضريبة على الدخل', 'Impôt sur le revenu', V('tvaRev')],
      ['مصاريف البنك', 'Frais de banque', V('banque')], ['القنينات الأجنبية', 'Bouteilles étrangères', r2(-S('etr'))], ['الصدقة', 'Les dons (sadaqa)', V('dons')],
    ];
    const totC = r2(L.reduce((a, [, , v]) => a + v, 0));
    const totB = r2(net + totC);
    const moisA = new Date(m + '-01T12:00').toLocaleDateString('ar-MA', { month: 'long', year: 'numeric' });
    const moisF = new Date(m + '-01T12:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }).replace(/^./, (c) => c.toUpperCase());
    const rowsH = L.map(([l, fr, v], i) => `<tr><td class="n">${i + 1}</td><td>${esc(ar ? l : fr)}</td><td class="m">${v < 0 ? '+' + f2(-v) : f2(v)}</td></tr>`).join('');
    const html = `<!doctype html><html lang="${ar ? 'ar' : 'fr'}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${esc(ar ? moisA : moisF)}</title><style>
@page{size:A4;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",Arial,sans-serif;color:#1d2433;margin:0;font-size:15px}
.pg{position:relative;width:210mm;min-height:297mm;padding:16mm 18mm 30mm}
.top{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #F08A12;padding-bottom:12px}.top img{height:56px}
h1{margin:0;color:#16578A;font-size:28px}.sub{color:#555;margin-top:6px;font-size:16px}
table{width:100%;border-collapse:collapse;margin-top:22px}
th{background:#16578A;color:#fff;padding:11px 12px;text-align:start;font-size:14px}th.m,td.m{text-align:end;direction:ltr;font-variant-numeric:tabular-nums}
td{padding:11px 12px;border-bottom:1px solid #e3e7ee}td.n{width:40px;color:#F08A12;font-weight:800;text-align:center}
tr:nth-child(even) td{background:#f7f9fb}
.sum{margin-top:18px;border:1px solid #dfe3ea;border-radius:12px;overflow:hidden}
.sum div{display:flex;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #eef0f4;font-size:16px}
.sum div span:last-child{direction:ltr;font-weight:800}
.sum .r{background:#16578A;color:#fff;font-size:20px;border:0}
.fr{direction:ltr;unicode-bidi:isolate;color:#7a8597;font-size:12.5px;margin-right:10px}th .fr,.r .fr{color:#cfe0f0}
.hf{direction:ltr;text-align:right;color:#F08A12;font-weight:700;font-size:17px;margin-top:4px}
.foot{position:absolute;bottom:12mm;left:18mm;right:18mm;text-align:center;font-size:11px;color:#777;border-top:1px solid #e3e6ec;padding-top:6px}
</style></head><body><div class="pg">
<div class="top"><div><h1>${esc(ar ? moisA : moisF)}</h1></div><img src="${location.origin}/logo-facture.png"></div>
<table><thead><tr><th class="n">#</th><th>${ar ? 'المصاريف' : 'Charges'}</th><th class="m">${ar ? 'المبلغ (درهم)' : 'Montant (DH)'}</th></tr></thead><tbody>${rowsH}</tbody></table>
<div class="sum"><div><span>${ar ? 'مجموع المصاريف' : 'Total des charges'}</span><span>${f2(totC)} DH</span></div><div><span>${ar ? 'مجموع الأرباح' : 'Total bénéfice'}</span><span>${f2(totB)} DH</span></div><div class="r"><span>${ar ? 'الباقي ديال الشهر' : 'Reste du mois'}</span><span>${f2(net)} DH</span></div></div>
<div class="foot">GAZ TODAY — 23 BLOC 3 BIRANZARANE, 31000 Sefrou — Tél 06 61 41 14 39</div>
</div></body></html>`;
    const ifr = document.createElement('iframe'); ifr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(ifr);
    const d = ifr.contentDocument; d.open(); d.write(html); d.close();
    setTimeout(() => { try { ifr.contentWindow.print(); } catch (e) { /* */ } setTimeout(() => ifr.remove(), 60000); }, 400);
  };

  const imprimer = () => {
    const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    const f2 = (x) => r2(x).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const tr = cams.map((c) => `<tr><td><b>${esc(c.cam)}</b><div class="s">${esc([...c.liv].join(', '))}</div></td><td>${c.n}</td>${TY.map((x) => `<td>${c.q[x.i] || ''}</td>`).join('')}<td>${f2(c.brut)}</td><td>−${f2(c.dep)}</td><td>${c.manque ? '−' + f2(c.manque) : ''}</td><td>${f2(c.etr)}</td><td class="b">${f2(c.res)}</td></tr>`).join('');
    const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Bénéfices ${esc(moisL)}</title><style>
@page{size:A4 landscape;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:"Segoe UI",Roboto,Arial,sans-serif;color:#1d2433;margin:0;font-size:12px}.pg{padding:12mm 14mm}
.top{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #F08A12;padding-bottom:10px}.top img{height:48px}
h1{margin:0;color:#16578A;font-size:24px;letter-spacing:2px}.sub{color:#555;margin-top:4px}
.k{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:14px 0}.k div{border:1px solid #dfe3ea;border-radius:8px;padding:8px 10px}.k small{display:block;color:#666;font-size:10.5px}.k b{font-size:15px}
.k .g{background:#16578A;color:#fff;border-color:#16578A}.k .g small{color:#dbe8f5}
table{width:100%;border-collapse:collapse}th{background:#16578A;color:#fff;font-size:10.5px;padding:7px;text-align:right}th:first-child,td:first-child{text-align:left}
td{padding:7px;border-bottom:1px solid #e6e9ee;text-align:right}.s{color:#777;font-size:10.5px}.b{font-weight:800}
tfoot td{font-weight:800;background:#f3f6fa}.fin{margin-top:12px;display:flex;justify-content:flex-end}.fin table{width:auto;min-width:320px}.fin td{text-align:right}.fin .g td{background:#16578A;color:#fff;font-size:15px}
.note{color:#666;font-size:10.5px;margin-top:10px}</style></head><body><div class="pg">
<div class="top"><img src="${location.origin}/logo-facture.png"><div style="text-align:right"><h1>BÉNÉFICES</h1><div class="sub">${esc(moisL)} · camions</div></div></div>
<div class="k"><div><small>Bouteilles vendues</small><b>${qT.reduce((a, b) => a + b, 0)}</b></div><div><small>Marge brute</small><b>${f2(S('brut'))}</b></div><div><small>Dépenses tournées</small><b>−${f2(S('dep'))}</b></div><div><small>Manques</small><b>−${f2(S('manque'))}</b></div><div><small>Charges société</small><b>−${f2(totCh)}</b></div><div class="g"><small>Bénéfice total</small><b>${f2(net)} DH</b></div></div>
<table><thead><tr><th>Camion / livreur</th><th>Tournées</th>${TY.map((x) => `<th>${x.l}</th>`).join('')}<th>Marge</th><th>Dépenses</th><th>Manque</th><th>Étrangers</th><th>Résultat</th></tr></thead><tbody>${tr}</tbody>
<tfoot><tr><td>Total</td><td>${rows.length}</td>${TY.map((x) => `<td>${qT[x.i]}</td>`).join('')}<td>${f2(S('brut'))}</td><td>−${f2(S('dep'))}</td><td>−${f2(S('manque'))}</td><td>${f2(S('etr'))}</td><td>${f2(S('res'))}</td></tr></tfoot></table>
<div class="fin"><table><tr><td style="text-align:left"><b>Résultat des camions</b></td><td><b>${f2(S('res'))}</b></td></tr>${CH.filter((c) => c.v).map((c) => `<tr><td style="text-align:left">${esc(c.l)}</td><td>${c.v < 0 ? '+' + f2(-c.v) : '−' + f2(c.v)}</td></tr>`).join('')}<tr><td style="text-align:left">Total des charges</td><td>−${f2(totCh)}</td></tr><tr class="g"><td style="text-align:left">Bénéfice total de la société</td><td>${f2(net)} DH</td></tr></table></div>
<div class="note">Marges par bouteille : 12 kg et BNG ${f2(cfg.marge[2])} · 6 kg ${f2(cfg.marge[1])} · 3 kg ${f2(cfg.marge[0])} · 34 kg ${f2(marge(4))} (vente ${f2(pv34)} − achat ${f2(pa34)}). Étrangers : fer9 encaissé − coût d'échange (12 kg ${f2(cfg.etr[0])} · 6 kg ${f2(cfg.etr[1])} · 3 kg ${f2(cfg.etr[2])}).</div>
</div></body></html>`;
    const ifr = document.createElement('iframe'); ifr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(ifr);
    const d = ifr.contentDocument; d.open(); d.write(html); d.close();
    setTimeout(() => { try { ifr.contentWindow.print(); } catch (e) { /* */ } setTimeout(() => ifr.remove(), 60000); }, 400);
  };

  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <label className="f"><span>Mois</span><input type="month" value={m} onChange={(e) => setM(e.target.value || m)} /></label>
          <Btn p onClick={() => imprimerAssocies('fr')}>Feuille des associés (Français)</Btn>
          <Btn p onClick={() => imprimerAssocies('ar')}>ورقة الشركاء (عربية)</Btn>
          <Btn onClick={imprimer}>Rapport détaillé</Btn>
          <Btn onClick={() => setEdit(!edit)}>{edit ? 'Fermer les réglages' : 'Réglages des marges'}</Btn>
        </div>
        {edit && (
          <div className="frm" style={{ marginTop: 12, background: '#F4F8FC', borderRadius: 12, padding: 12 }}>
            {[[2, 'Marge 12 kg'], [3, 'Marge BNG'], [1, 'Marge 6 kg'], [0, 'Marge 3 kg']].map(([i, l]) => (
              <label className="f" key={i}><span>{l} (DH / bouteille)</span><input type="number" step="0.01" value={cfg.marge[i]} onChange={(e) => saveCfg({ ...cfg, marge: { ...cfg.marge, [i]: e.target.value } })} /></label>
            ))}
            {SZ.map((l, i) => (
              <label className="f" key={'e' + i}><span>Coût d’échange étrangère {l}</span><input type="number" step="0.01" value={cfg.etr[i]} onChange={(e) => { const a = [...cfg.etr]; a[i] = e.target.value; saveCfg({ ...cfg, etr: a }); }} /></label>
            ))}
            <p className="note" style={{ gridColumn: '1/-1', margin: 0 }}>34 kg : marge = prix de vente ({fm(pv34)}) − prix d’achat Afriquia du mois ({fm(pa34)}{bcM.length ? ', moyenne des bons de commande importés' : ', prix d’achat de l’application'}) = <b>{fm(marge(4))} DH</b>. Coût d’échange par défaut = moyenne des prix de vos partenaires.</p>
          </div>
        )}
      </section>
      <div className="kpis">
        <Kpi label="Bouteilles vendues" value={qT.reduce((a, b) => a + b, 0)} small={TY.map((x) => (qT[x.i] ? x.l + ' ' + qT[x.i] : '')).filter(Boolean).join(' · ')} />
        <Kpi label="Marge brute" value={fm(S('brut')) + ' DH'} />
        <Kpi label="Dépenses + manques" value={'−' + fm(S('dep') + S('manque')) + ' DH'} small={'dépenses ' + fm(S('dep')) + ' · manques ' + fm(S('manque'))} />
        <Kpi label="Étrangers" value={fm(S('etr')) + ' DH'} small={'fer9 ' + fm(S('ef')) + ' − échange ' + fm(S('eCout'))} color={S('etr') < 0 ? 'var(--redt)' : undefined} />
        <Kpi label="Charges de la société" value={'−' + fm(totCh) + ' DH'} />
        <Kpi dark label={'Bénéfice total · ' + moisL} value={fm(net) + ' DH'} />
      </div>
      <section className="card"><h2>Par camion</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">Camion</th><th className="l">Livreur(s)</th><th>Tournées</th>{TY.map((x) => <th key={x.l}>{x.l}</th>)}<th>Marge</th><th>Dépenses</th><th>Manque</th><th>Étrangers</th><th>Résultat</th></tr></thead>
          <tbody>{cams.length ? cams.map((c) => (
            <tr key={c.cam}><td className="l"><b>{c.cam}</b></td><td className="l">{[...c.liv].join(', ')}</td><td>{c.n}</td>{TY.map((x) => <td key={x.l}>{c.q[x.i] ? <Num>{c.q[x.i]}</Num> : ''}</td>)}
              <td><Num>{fm(c.brut)}</Num></td><td><Num>−{fm(c.dep)}</Num></td><td>{c.manque ? <Num>−{fm(c.manque)}</Num> : ''}</td><td><Num>{fm(c.etr)}</Num></td><td><b><Num>{fm(c.res)}</Num></b></td></tr>
          )) : <EmptyRow cols={13} text="Aucune tournée ce mois." />}</tbody>
          {cams.length > 0 && <tfoot><tr><td className="l" colSpan={2}>Résultat des tournées</td><td>{rows.length}</td>{TY.map((x) => <td key={x.l}>{qT[x.i] || ''}</td>)}<td>{fm(S('brut'))}</td><td>−{fm(S('dep'))}</td><td>−{fm(S('manque'))}</td><td>{fm(S('etr'))}</td><td><b>{fm(S('res'))}</b></td></tr>
          </tfoot>}
        </table></div>
      </section>
      <section className="card"><h2>Charges de la société — {moisL}</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">Charge</th><th className="l">Détail</th><th>Montant</th></tr></thead>
          <tbody>{CH.map((c) => (
            <tr key={c.k}><td className="l"><b>{c.l}</b></td><td className="l" style={{ whiteSpace: 'normal' }}>{c.man ? <span className="note" style={{ margin: 0 }}>à saisir chaque mois</span> : <span className="note" style={{ margin: 0 }}>{c.d}</span>}</td>
              <td style={{ whiteSpace: 'nowrap' }}>{c.man || c.fix
                ? <input type="number" step="0.01" min="0" style={{ width: 130, textAlign: 'right' }} value={c.man ? (man[c.k] ?? '') : (F[c.fix] ?? '')} placeholder="0,00" onChange={(e) => (c.man ? setMan(c.k, e.target.value) : setFix(c.fix, e.target.value))} />
                : <b style={{ color: c.v < 0 ? 'var(--green)' : undefined }}><Num>{c.v < 0 ? '+' + fm(-c.v) : '−' + fm(c.v)}</Num></b>}</td></tr>
          ))}</tbody>
          <tfoot>
            <tr><td className="l" colSpan={2}>Résultat des camions</td><td><b><Num>{fm(S('res'))}</Num></b></td></tr>
            <tr><td className="l" colSpan={2}>Total des charges de la société</td><td><b><Num>−{fm(totCh)}</Num></b></td></tr>
            <tr><td className="l" colSpan={2}><b>Bénéfice total de la société</b></td><td><b style={{ fontSize: 17, color: net < 0 ? 'var(--redt)' : 'var(--green)' }}><Num>{fm(net)} DH</Num></b></td></tr>
          </tfoot>
        </table></div>
        <div className="fbar" style={{ marginTop: 10 }}>
          <label className="f"><span>Prime remorque par retour</span><input type="number" value={F.primeRetour} onChange={(e) => setFix('primeRetour', e.target.value)} style={{ width: 100 }} /></label>
          <label className="f"><span>Salaire chauffeur remorque</span><input type="number" value={F.salRem} onChange={(e) => setFix('salRem', e.target.value)} style={{ width: 110 }} /></label>
          <label className="f"><span>Nombre de chauffeurs remorque</span><input type="number" value={F.nbRem} onChange={(e) => setFix('nbRem', e.target.value)} style={{ width: 80 }} /></label>
        </div>
        <p className="note">Les montants « à saisir chaque mois » sont gardés pour ce mois-là. Comptable, ASSOIL et location sont fixes (modifiables ici). Le dépôt est compté à part : s’il a rapporté, il s’ajoute (+). Les dépenses déjà notées dans les tournées (gasoil de tournée, jondarm…) sont dans le résultat des camions.</p>
      </section>
      <section className="card"><h2>Jour par jour</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">Date</th><th className="l">Camion · livreur</th>{TY.map((x) => <th key={x.l}>{x.l}</th>)}<th>Marge</th><th>Dépenses</th><th>Manque</th><th>Étrangers</th><th>Résultat</th></tr></thead>
          <tbody>{days.length ? days.map((d) => {
            const R = rows.filter((r) => r.t.date === d);
            const tot = r2(R.reduce((a, r) => a + r.res, 0));
            return (
              <Fragment key={d}>
                <tr style={{ cursor: 'pointer', background: '#F4F8FC' }} onClick={() => setOpen(open === d ? '' : d)}>
                  <td className="l"><b><Num>{E.dfr(d)}</Num></b></td><td className="l">{R.length} camion(s) {open === d ? '▲' : '▼'}</td>
                  {TY.map((x) => <td key={x.l}>{R.reduce((a, r) => a + r.q[x.i], 0) || ''}</td>)}
                  <td><Num>{fm(R.reduce((a, r) => a + r.brut, 0))}</Num></td><td><Num>−{fm(R.reduce((a, r) => a + r.dep, 0))}</Num></td><td>{R.some((r) => r.manque) ? <Num>−{fm(R.reduce((a, r) => a + r.manque, 0))}</Num> : ''}</td>
                  <td><Num>{fm(R.reduce((a, r) => a + r.etr, 0))}</Num></td><td><b><Num>{fm(tot)}</Num></b></td>
                </tr>
                {open === d && R.map((r) => (
                  <tr key={r.t.id}><td></td><td className="l">{r.t.camion} · {r.t.livreur}</td>{TY.map((x) => <td key={x.l}>{r.q[x.i] ? <Num>{r.q[x.i]}</Num> : ''}</td>)}
                    <td><Num>{fm(r.brut)}</Num></td><td><Num>−{fm(r.dep)}</Num></td><td>{r.manque ? <Num>−{fm(r.manque)}</Num> : ''}</td>
                    <td title={'fer9 ' + fm(r.ef) + ' − échange ' + fm(r.eCout)}><Num>{fm(r.etr)}</Num></td><td><Num>{fm(r.res)}</Num></td></tr>
                ))}
              </Fragment>
            );
          }) : <EmptyRow cols={11} />}</tbody>
        </table></div>
        <p className="note">Résultat d’une tournée = bouteilles vendues × marge − dépenses de la tournée − manque (si le livreur a versé moins que le net) + étrangers (fer9 encaissé − coût d’échange chez le partenaire). Les ventes au dépôt ne sont pas comptées. Les salaires et primes sont ceux payés dans le mois (page Paie). Cliquez sur un jour pour voir chaque camion.</p>
      </section>
    </div>
  );
}
