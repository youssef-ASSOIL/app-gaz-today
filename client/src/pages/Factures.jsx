import { useState } from 'react';
import * as E from '../engine/engine.js';
import { fm, Num, Kpi, Btn, EmptyRow, Count, useForce } from '../components/ui.jsx';
import { getFacts, setFacts, printFacture, pdfFacture } from '../components/Facture.jsx';

/* Suivi de toutes les factures clients (particuliers et sociétés) */
const PM = { esp: 'Espèces', chq: 'Chèque', vir: 'Virement', eff: 'Effet', credit: 'À crédit' };
Object.assign(E.I18N.fr, { tabFact: 'Factures clients' });
Object.assign(E.I18N.ar, { tabFact: 'فواتير الزبناء' });

export default function Factures({ user }) {
  const force = useForce();
  const now = new Date().toISOString();
  const [per, setPer] = useState('tout');
  const [mois, setMois] = useState(now.slice(0, 7));
  const [annee, setAnnee] = useState(now.slice(0, 4));
  const [q, setQ] = useState('');
  const [cli, setCli] = useState('');
  const k = E.ck(q);
  const all = getFacts();
  const inPer = (d) => per === 'tout' || String(d).startsWith(per === 'mois' ? mois : annee);
  const rows = all.filter((f) => inPer(f.date) && (!cli || f.client.nom === cli) && (!k || [f.num, f.client.nom, f.client.ice, f.note].some((v) => E.ck(v || '').includes(k))))
    .sort((a, b) => String(b.date + b.num).localeCompare(String(a.date + a.num)));
  const ok = rows.filter((f) => !f.annulee);
  const sum = (key) => ok.reduce((a, f) => a + E.num(f[key]), 0);
  const byCli = new Map();
  ok.forEach((f) => { const o = byCli.get(f.client.nom) || { nom: f.client.nom, ice: f.client.ice, n: 0, ttc: 0, ht: 0, tva: 0, last: '' }; o.n++; o.ttc += f.ttc; o.ht += f.ht; o.tva += f.tva; if (f.date > o.last) o.last = f.date; if (f.client.ice) o.ice = f.client.ice; byCli.set(f.client.nom, o); });
  const clis = [...byCli.values()].sort((a, b) => b.ttc - a.ttc);
  const annuler = (f) => { if (!window.confirm('Annuler la facture ' + f.num + ' ? Le numéro reste réservé ; les ventes pourront être refacturées.')) return; setFacts(getFacts().map((x) => (x.id === f.id ? { ...x, annulee: new Date().toISOString() } : x))); force(); };
  const renum = (f) => {
    const v = window.prompt('Nouveau numéro pour la facture ' + f.num + ' (format AA/NNNNN) :', f.num);
    if (v === null) return;
    const n = v.trim();
    if (!/^\d{2}\/\d{3,6}$/.test(n)) { window.alert('Format : AA/NNNNN (ex. 26/00699)'); return; }
    if (n === f.num) return;
    if (getFacts().some((x) => x.num === n)) { window.alert('Le numéro ' + n + ' existe déjà'); return; }
    setFacts(getFacts().map((x) => (x.id === f.id ? { ...x, num: n, ancienNum: x.ancienNum || x.num } : x))); force();
  };
  const csv = () => {
    const L = ['N°;Date;Client;ICE;Paiement;HT;TVA %;TVA;TTC;Statut'].concat(rows.map((f) => [f.num, f.date, f.client.nom, f.client.ice || '', PM[f.mode] || f.mode, f.ht, f.tvaP ?? 10, f.tva, f.ttc, f.annulee ? 'Annulée' : 'Valide'].map((v) => String(v).replace(/;/g, ',').replace('.', ',')).join(';')));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + L.join('\n')], { type: 'text/csv' })); a.download = 'factures_' + (per === 'mois' ? mois : per === 'annee' ? annee : 'tout') + '.csv'; a.click();
  };
  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <label className="f"><span>Période</span><select value={per} onChange={(e) => setPer(e.target.value)}><option value="mois">Mois</option><option value="annee">Année</option><option value="tout">Tout</option></select></label>
          {per === 'mois' && <label className="f"><span>Mois</span><input type="month" value={mois} onChange={(e) => setMois(e.target.value || mois)} /></label>}
          {per === 'annee' && <label className="f"><span>Année</span><input type="number" value={annee} onChange={(e) => setAnnee(e.target.value)} style={{ width: 100 }} /></label>}
          <label className="f"><span>Client / société</span><select value={cli} onChange={(e) => setCli(e.target.value)}><option value="">Tous</option>{[...new Set(all.map((f) => f.client.nom))].sort().map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          <label className="f" style={{ flex: '2 1 220px' }}><span>Recherche (N°, nom, ICE)</span><input value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <Btn onClick={csv}>Exporter CSV</Btn>
        </div>
        <p className="note">Les factures se créent depuis la page Dépôt (comptoir) : bouton « Facture » sur une vente, ou plusieurs ventes cochées.</p>
      </section>
      <div className="kpis">
        <Kpi label="Factures" value={ok.length} small={rows.length - ok.length ? (rows.length - ok.length) + ' annulée(s)' : ''} />
        <Kpi label="Total HT" value={fm(sum('ht')) + ' DH'} />
        <Kpi label="TVA facturée" value={fm(sum('tva')) + ' DH'} />
        <Kpi dark label="Total TTC" value={fm(sum('ttc')) + ' DH'} small={clis.length + ' client(s)'} />
      </div>
      <section className="card"><h2>Factures <Count n={rows.length} /></h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">N°</th><th className="l">Date</th><th className="l">Client / société</th><th className="l">ICE</th><th className="l">Paiement</th><th>HT</th><th>TVA</th><th>TTC</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.map((f) => (
              <tr key={f.id} style={f.annulee ? { opacity: 0.5, textDecoration: 'line-through' } : undefined}>
                <td className="l"><b>{f.num}</b></td><td className="l"><Num>{E.dfr(f.date)}</Num></td>
                <td className="l"><b>{f.client.nom}</b>{f.client.adr ? <div className="note" style={{ margin: 0 }}>{f.client.adr}</div> : null}</td>
                <td className="l"><Num>{f.client.ice || '—'}</Num></td><td className="l">{PM[f.mode] || f.mode}</td>
                <td><Num>{fm(f.ht)}</Num></td><td><Num>{fm(f.tva)}</Num><div className="note" style={{ margin: 0 }}>{f.tvaP ?? 10} %</div></td><td><b><Num>{fm(f.ttc)}</Num></b></td>
                <td style={{ whiteSpace: 'nowrap', textDecoration: 'none' }}>
                  <Btn s p onClick={() => pdfFacture(f)}>PDF</Btn>{' '}<Btn s onClick={() => pdfFacture(f, true)}>PDF N&amp;B</Btn>{' '}<Btn s onClick={() => printFacture(f)}>Imprimer</Btn>{' '}<Btn s onClick={() => printFacture(f, true)}>Imprimer N&amp;B</Btn>{' '}
                  {!f.annulee && user && user.role === 'admin' && <><Btn s onClick={() => renum(f)}>Changer le N°</Btn>{' '}<Btn s onClick={() => annuler(f)}>Annuler</Btn></>}
                  {f.annulee && <span className="note" style={{ margin: 0 }}>Annulée</span>}
                </td>
              </tr>
            )) : <EmptyRow cols={9} text="Aucune facture pour cette période." />}
          </tbody>
          {ok.length > 0 && <tfoot><tr><td className="l" colSpan={5}>Total</td><td><Num>{fm(sum('ht'))}</Num></td><td><Num>{fm(sum('tva'))}</Num></td><td><b><Num>{fm(sum('ttc'))}</Num></b></td><td></td></tr></tfoot>}
        </table></div>
      </section>
      <section className="card"><h2>Par client / société <Count n={clis.length} /></h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">Client / société</th><th className="l">ICE</th><th>Factures</th><th>HT</th><th>TVA</th><th>TTC</th><th className="l">Dernière facture</th><th></th></tr></thead>
          <tbody>
            {clis.length ? clis.map((c) => (
              <tr key={c.nom}><td className="l"><b>{c.nom}</b></td><td className="l"><Num>{c.ice || '—'}</Num></td><td><Num>{c.n}</Num></td>
                <td><Num>{fm(c.ht)}</Num></td><td><Num>{fm(c.tva)}</Num></td><td><b><Num>{fm(c.ttc)}</Num></b></td><td className="l"><Num>{E.dfr(c.last)}</Num></td>
                <td><button type="button" className="lk" onClick={() => setCli(c.nom)}>Voir ses factures</button></td></tr>
            )) : <EmptyRow cols={8} />}
          </tbody>
        </table></div>
      </section>
    </div>
  );
}
