import { useState } from 'react';
import * as E from '../engine/engine.js';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, Count, PeriodFilter, LivSelect, Lk, useForce } from '../components/ui.jsx';
import { Photo } from '../components/PayForm.jsx';

const today = new Date().toISOString();
const P = { per: 'mois', jour: today.slice(0, 10), mois: today.slice(0, 7), annee: today.slice(0, 4), liv: 'Tous', type: 'Tous', q: '' };
const inP = (d) => P.per === 'tout' || (P.per === 'jour' ? d === P.jour : P.per === 'mois' ? String(d).startsWith(P.mois) : String(d).startsWith(P.annee));
const sum = (L) => L.reduce((a, x) => a + x.m, 0);
const byDate = (a, b) => b.date.localeCompare(a.date);

/* toutes les lignes d'encaissement des tournées enregistrées */
function collect() {
  const tours = [], chq = [], virC = [], virG = [];
  E.getJournal().forEach((tr) => {
    if (!inP(tr.date) || (P.liv !== 'Tous' && tr.livreur !== P.liv)) return;
    const c = E.calc(tr);
    const base = { tid: tr.id, date: tr.date, livreur: tr.livreur, camion: tr.camion };
    const lines = (L, total, kind) => {
      const det = (L || []).filter((x) => E.num(x.m)).map((x, i) => ({ ...base, ...x, kind, key: tr.id + kind + i, m: E.num(x.m) }));
      const rest = Math.round((E.num(total) - det.reduce((a, x) => a + x.m, 0)) * 100) / 100;
      if (rest > 0.009) det.push({ ...base, kind, key: tr.id + kind + 'r', m: rest, sansDet: true });
      return det;
    };
    const C = lines(tr.chqs, tr.vChq, 'chq'), V = lines(tr.virs, tr.vVir, 'vir');
    const VG = V.filter((x) => x.vt === 'gz'), VC = V.filter((x) => x.vt !== 'gz');
    chq.push(...C); virC.push(...VC); virG.push(...VG);
    tours.push({ ...base, bil: E.num(tr.vEsp), pie: E.num(tr.vPie), chq: sum(C), virC: sum(VC), virG: sum(VG), tot: c.verse, net: c.net, ecart: c.ecart });
  });
  const dep = new Map(), depOps = [];
  E.getDeps().forEach((e) => {
    if (!inP(e.date)) return;
    const x = E.depEffect(e);
    depOps.push({ e, cash: x.cash });
    const o = dep.get(e.date) || { date: e.date, enc: 0, dec: 0, n: 0, mode: {} };
    if (x.cash >= 0) o.enc += x.cash; else o.dec += -x.cash;
    o.mode[e.mode] = (o.mode[e.mode] || 0) + x.cash; o.n++; dep.set(e.date, o);
  });
  const k = E.ck(P.q);
  const match = (x) => !k || [x.de, x.banque, x.num, x.compte, x.ref, x.mode, x.livreur].some((v) => E.ck(v || '').includes(k));
  // partenaires (bouteilles étrangères) : ce que nous leur payons sort de la caisse, ce qu'ils nous paient y entre
  const etr = E.getEtr().filter((e) => e.k === 'avance' && e.date && e.src !== 'excel' && inP(e.date)).map((e) => ({ e, cash: E.eNous(e) ? -E.eNousAmt(e) : E.num(e.m) }))
    .sort((a, b) => String(b.e.date).localeCompare(String(a.e.date)));
  depOps.sort((a, b) => String(b.e.date + (b.e.heure || '')).localeCompare(String(a.e.date + (a.e.heure || ''))));
  return { etr, depOps, dep: [...dep.values()].sort(byDate), tours: tours.sort(byDate), chq: chq.filter(match).sort(byDate), virC: virC.filter(match).sort(byDate), virG: virG.filter(match).sort(byDate) };
}

function PayTable({ rows, kind, openTour }) {
  const gz = kind === 'virG';
  const cols = kind === 'chq'
    ? ['date', 'livreur', 'deL', 'banqueL', 'numChq', 'compteL', 'echL']
    : gz ? ['date', 'livreur', 'employeL', 'modeL', 'banqueL', 'compteGz', 'dateVir', 'refVir']
      : ['date', 'livreur', 'deL', 'banqueL', 'compteL', 'dateVir', 'refVir'];
  const cell = (x, c) => {
    switch (c) {
      case 'date': return <Num>{E.dfr(x.date)}</Num>;
      case 'livreur': return x.livreur || '—';
      case 'deL': case 'employeL': return x.sansDet ? <span className="note" style={{ margin: 0 }}>{t('sansDet')}</span> : (gz && x.sid ? <><span className="idb">{x.sid}</span> {x.de}</> : (x.de || '—'));
      case 'banqueL': return x.banque || '';
      case 'numChq': return <Num>{x.num || ''}</Num>;
      case 'compteL': case 'compteGz': return <Num>{x.compte || ''}</Num>;
      case 'echL': return x.ech ? <Num>{E.dfr(x.ech)}</Num> : '';
      case 'dateVir': return x.dv ? <Num>{E.dfr(x.dv)}</Num> : '';
      case 'refVir': return x.ref || '';
      case 'modeL': return x.mode || '';
      default: return '';
    }
  };
  return (
    <div className="scroll"><table>
      <thead><tr>{cols.map((c) => <th className="l" key={c}>{t(c)}</th>)}<th>{t('montant')}</th><th>{t('photoL')}</th><th></th></tr></thead>
      <tbody>
        {rows.length ? rows.map((x) => (
          <tr key={x.key}>
            {cols.map((c) => <td className="l" key={c}>{cell(x, c)}</td>)}
            <td><b><Num>{fm(x.m)}</Num></b></td>
            <td><Photo src={x.photo} /></td>
            <td><Lk onClick={() => openTour(x.tid)}>{t('ouvrirT')}</Lk></td>
          </tr>
        )) : <EmptyRow cols={cols.length + 3} text={t('noM')} />}
      </tbody>
      <tfoot><tr><td className="l" colSpan={cols.length}>{t('total')} · {rows.length}</td><td><Num>{fm(sum(rows))}</Num></td><td colSpan={2}></td></tr></tfoot>
    </table></div>
  );
}

Object.assign(E.I18N.fr, { depOpsT: 'Détail des opérations au dépôt', etrEncK: 'Partenaires (étrangères)' });
Object.assign(E.I18N.ar, { depOpsT: 'تفاصيل عمليات المستودع', etrEncK: 'الشركاء (الأجنبية)' });

export default function Encaissements({ setCur }) {
  const force = useForce();
  const [, setX] = useState(0);
  const set = (k, v) => { P[k] = v; force(); };
  const D = collect();
  const tot = (k) => D.tours.reduce((a, x) => a + x[k], 0);
  const depNet = D.dep.reduce((a, x) => a + x.enc - x.dec, 0);
  const etrNet = P.type === 'Tous' ? D.etr.reduce((a, o) => a + o.cash, 0) : 0;
  const chgT = E.getChgs().filter((e) => inP(e.date)).reduce((a, e) => a + e.m, 0);
  const comptes = new Map();
  D.chq.forEach((x) => {
    const key = (x.banque || '—') + '|' + (x.compte || '—');
    const o = comptes.get(key) || { banque: x.banque || '—', compte: x.compte || (x.sansDet ? t('sansDet') : '—'), n: 0, m: 0, de: new Set() };
    o.n++; o.m += x.m; if (x.de) o.de.add(x.de); comptes.set(key, o);
  });
  const emps = new Map();
  D.virG.forEach((x) => {
    const key = x.sid || x.de || '—';
    const o = emps.get(key) || { id: x.sid || '', nom: x.de || '—', n: 0, m: 0, last: '' };
    o.n++; o.m += x.m; if (x.date > o.last) o.last = x.date; emps.set(key, o);
  });
  const openTour = (id) => { const tt = E.getJournal().find((j) => j.id === id); if (tt) { setCur(JSON.parse(JSON.stringify(tt))); location.hash = 'tournee'; } };
  const show = (k) => P.type === 'Tous' || P.type === k;

  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <PeriodFilter P={P} onChange={() => setX((x) => x + 1)} />
          <LivSelect value={P.liv} list={E.livList()} onChange={(v) => set('liv', v)} />
          <label className="f"><span>{t('typeL')}</span>
            <select value={P.type} onChange={(e) => set('type', e.target.value)}>
              <option value="Tous">{t('tousT')}</option>
              <option value="bil">{t('billetsL')}</option><option value="pie">{t('piecesL')}</option>
              <option value="chq">{t('chequesL')}</option><option value="virC">{t('virCliL')}</option><option value="virG">{t('virGzL')}</option>
            </select></label>
          <label className="f" style={{ flex: '2 1 200px' }}><span>{t('client')}</span>
            <input type="search" placeholder={t('searchPay')} value={P.q} onChange={(e) => set('q', e.target.value)} /></label>
          <Btn onClick={() => { Object.assign(P, { per: 'tout', liv: 'Tous', type: 'Tous', q: '' }); force(); }}>{t('reset')}</Btn>
        </div>
        <p className="note">{t('encNote')}</p>
      </section>

      <div className="kpis k6">
        <Kpi label={t('billetsL')} value={fm(tot('bil')) + ' DH'} />
        <Kpi label={t('piecesL')} value={fm(tot('pie')) + ' DH'} />
        <Kpi label={t('chequesL')} value={fm(sum(D.chq)) + ' DH'} small={<><Num>{D.chq.length}</Num> {t('nbChq')}</>} />
        <Kpi label={t('virCliL')} value={fm(sum(D.virC)) + ' DH'} small={<><Num>{D.virC.length}</Num> {t('nbVir')}</>} />
        <Kpi label={t('virGzL')} value={fm(sum(D.virG)) + ' DH'} small={<><Num>{D.virG.length}</Num> {t('nbVir')}</>} />
        <Kpi label={t('depEncK')} value={fm(depNet) + ' DH'} small={<>{t('encDep')} <Num>{fm(D.dep.reduce((a, x) => a + x.enc, 0))}</Num> · {t('decDep')} <Num>{fm(D.dep.reduce((a, x) => a + x.dec, 0))}</Num></>} />
        {P.type === 'Tous' && D.etr.length > 0 && <Kpi label={t('etrEncK')} value={fm(etrNet) + ' DH'} color={etrNet < 0 ? 'var(--redt)' : undefined} small={<>{t('eIlPaie')} <Num>{fm(D.etr.filter((o) => o.cash > 0).reduce((x, o) => x + o.cash, 0))}</Num> · {t('eNousPay')} <Num>{fm(-D.etr.filter((o) => o.cash < 0).reduce((x, o) => x + o.cash, 0))}</Num></>} />}
        <Kpi label={t('totEncF') + ' · ' + E.perLab(P)} value={fm(tot('tot') + depNet + etrNet) + ' DH'} small={<><Num>{D.tours.length}</Num> {t('nbTours').toLowerCase()}</>} />
        <Kpi label={t('chgPay')} value={'− ' + fm(chgT) + ' DH'} color="var(--redt)" small={<a className="lk" href="#charges">{t('tabChg')}</a>} />
        <Kpi dark label={t('netCaisse')} value={fm(tot('tot') + depNet + etrNet - chgT) + ' DH'} />
      </div>

      {show('chq') && <section className="card"><h2><span>{t('listeChq')}</span> <Count n={D.chq.length} /></h2><PayTable rows={D.chq} kind="chq" openTour={openTour} /></section>}
      {show('chq') && (
        <section className="card"><h2>{t('parCompte')}</h2>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('banqueL')}</th><th className="l">{t('compteL')}</th><th>{t('nbChq')}</th><th>{t('montant')}</th><th className="l">{t('deL')}</th></tr></thead>
            <tbody>
              {comptes.size ? [...comptes.values()].sort((a, b) => b.m - a.m).map((o) => (
                <tr key={o.banque + o.compte}><td className="l">{o.banque}</td><td className="l"><Num>{o.compte}</Num></td><td><b><Num>{o.n}</Num></b></td><td><b><Num>{fm(o.m)}</Num></b></td><td className="l">{[...o.de].join(', ')}</td></tr>
              )) : <EmptyRow cols={5} />}
            </tbody>
          </table></div>
        </section>
      )}
      {show('virC') && <section className="card"><h2><span>{t('virCliL')}</span> <Count n={D.virC.length} /></h2><PayTable rows={D.virC} kind="virC" openTour={openTour} /></section>}
      {show('virG') && (
        <section className="card"><h2><span>{t('listeVirGz')}</span> <Count n={D.virG.length} /></h2>
          <p className="note" style={{ marginTop: 0 }}>{t('virGzNote')}</p>
          <PayTable rows={D.virG} kind="virG" openTour={openTour} />
          <h3 style={{ margin: '16px 0 8px' }}>{t('parEmp')}</h3>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('idL')}</th><th className="l">{t('employeL')}</th><th>{t('nbVir')}</th><th>{t('montant')}</th><th>{t('dernier')}</th></tr></thead>
            <tbody>
              {emps.size ? [...emps.values()].sort((a, b) => b.m - a.m).map((o) => (
                <tr key={o.id + o.nom}><td className="l">{o.id ? <span className="idb">{o.id}</span> : '—'}</td><td className="l">{o.nom}</td><td><b><Num>{o.n}</Num></b></td><td><b><Num>{fm(o.m)}</Num></b></td><td><Num>{E.dfr(o.last)}</Num></td></tr>
              )) : <EmptyRow cols={5} />}
            </tbody>
          </table></div>
        </section>
      )}
      {P.type === 'Tous' && (
        <section className="card"><h2><span>{t('depEncK')}</span> <Count n={D.dep.reduce((a, x) => a + x.n, 0)} /></h2>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('date')}</th><th>{t('opsDep')}</th>{E.DEP_MODES.map((m) => <th key={m}>{t('mp_' + m)}</th>)}<th>{t('encDep')}</th><th>{t('decDep')}</th><th>{t('netDep')}</th><th></th></tr></thead>
            <tbody>
              {D.dep.length ? D.dep.map((x) => (
                <tr key={x.date}><td className="l"><Num>{E.dfr(x.date)}</Num></td><td><Num>{x.n}</Num></td>
                  {E.DEP_MODES.map((m) => <td key={m}><Num>{fm(x.mode[m] || 0)}</Num></td>)}
                  <td><Num>{fm(x.enc)}</Num></td><td style={{ color: 'var(--redt)' }}><Num>{fm(x.dec)}</Num></td><td><b><Num>{fm(x.enc - x.dec)}</Num></b></td>
                  <td><a className="lk" href="#depot">{t('vue')}</a></td></tr>
              )) : <EmptyRow cols={9} />}
            </tbody>
          </table></div>
          <h3 style={{ margin: '16px 0 6px' }}>{t('depOpsT')}</h3>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('date')}</th><th className="l">{t('heureL')}</th><th className="l">{t('nature')}</th><th className="l">{t('detail')}</th><th className="l">{t('client')}</th><th className="l">{t('modePay')}</th><th className="l">{t('parL')}</th><th>{t('montant')}</th></tr></thead>
            <tbody>
              {D.depOps.length ? D.depOps.map(({ e, cash }) => (
                <tr key={e.id}>
                  <td className="l"><Num>{E.dfr(e.date)}</Num></td><td className="l"><Num>{e.heure || ''}</Num></td>
                  <td className="l"><Pill cls={cash < 0 ? 'pa' : 'pr2'}>{t('dk_' + e.k)}</Pill></td>
                  <td className="l"><Num>{E.depDetail(e)}</Num>{e.note ? <div className="note" style={{ margin: 0 }}>{e.note}</div> : null}</td>
                  <td className="l">{e.client || '—'}</td><td className="l">{t('mp_' + e.mode)}</td><td className="l">{e.par || '—'}</td>
                  <td><b style={{ color: cash < 0 ? 'var(--redt)' : 'inherit' }}><Num>{(cash > 0 ? '+' : '') + fm(cash)}</Num></b></td>
                </tr>
              )) : <EmptyRow cols={8} />}
            </tbody>
            {D.depOps.length > 0 && <tfoot><tr><td className="l" colSpan={7}>{t('netDep')}</td><td><b><Num>{fm(D.depOps.reduce((a, o) => a + o.cash, 0))}</Num></b></td></tr></tfoot>}
          </table></div>
        </section>
      )}
      {P.type === 'Tous' && D.etr.length > 0 && (
        <section className="card"><h2><span>{t('etrEncK')}</span> <Count n={D.etr.length} /></h2>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('date')}</th><th className="l">{t('partenaires')}</th><th className="l">{t('opL')}</th><th className="l">{t('detail')}</th><th>{t('montant')}</th><th></th></tr></thead>
            <tbody>{D.etr.map(({ e, cash }) => (
              <tr key={e.id}><td className="l"><Num>{E.dfr(e.date)}</Num></td><td className="l"><b>{E.pName(e.part)}</b></td>
                <td className="l">{t(cash < 0 ? 'eNousPay' : 'eIlPaie')}</td><td className="l">{e.note || ''}</td>
                <td><b style={{ color: cash < 0 ? 'var(--redt)' : 'inherit' }}><Num>{(cash > 0 ? '+' : '') + fm(cash)}</Num></b></td>
                <td><a className="lk" href="#etrangers">{t('vue')}</a></td></tr>
            ))}</tbody>
            <tfoot><tr><td className="l" colSpan={4}>{t('total')}</td><td><b><Num>{fm(etrNet)}</Num></b></td><td></td></tr></tfoot>
          </table></div>
        </section>
      )}
      {(show('bil') || show('pie')) && (
        <section className="card"><h2>{t('parTour')}</h2>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('date')}</th><th className="l">{t('livreur')}</th><th className="l">{t('camion')}</th><th>{t('billetsL')}</th><th>{t('piecesL')}</th><th>{t('chequesL')}</th><th>{t('virCliL')}</th><th>{t('virGzTot')}</th><th>{t('totEncF')}</th><th>{t('net')}</th><th>{t('ecart')}</th><th></th></tr></thead>
            <tbody>
              {D.tours.length ? D.tours.map((x) => (
                <tr key={x.tid}>
                  <td className="l"><Num>{E.dfr(x.date)}</Num></td><td className="l">{x.livreur}</td><td className="l">{x.camion}</td>
                  {['bil', 'pie', 'chq', 'virC', 'virG'].map((k) => <td key={k}><Num>{fm(x[k])}</Num></td>)}
                  <td><b><Num>{fm(x.tot)}</Num></b></td><td><Num>{fm(x.net)}</Num></td>
                  <td style={{ color: Math.abs(x.ecart) < 0.01 ? 'var(--green)' : 'var(--redt)' }}><b><Num>{fm(x.ecart)}</Num></b></td>
                  <td><Lk onClick={() => openTour(x.tid)}>{t('ouvrirT')}</Lk></td>
                </tr>
              )) : <EmptyRow cols={12} text={t('noJ')} />}
            </tbody>
            <tfoot><tr><td className="l" colSpan={3}>{t('total')}</td>
              {['bil', 'pie', 'chq', 'virC', 'virG', 'tot', 'net', 'ecart'].map((k) => <td key={k}><Num>{fm(tot(k))}</Num></td>)}<td></td></tr></tfoot>
          </table></div>
        </section>
      )}
    </div>
  );
}
