import { useState } from 'react';
import * as E from '../engine/engine.js';
import StockBottles from '../components/StockBottles.jsx';
import GardPanel from '../components/GardPanel.jsx';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, negStyle } from '../components/ui.jsx';
import RemDeclPanel from '../components/RemDeclPanel.jsx';

const sm = (a) => a.reduce((x, y) => x + y, 0);

Object.assign(E.I18N.fr, { etrT: 'Bouteilles étrangères au dépôt', etrInv: 'Inventaire des étrangères', etrInvH: 'Comptez les bouteilles étrangères au dépôt et saisissez le nombre réel. Laissez vide ce que vous n’avez pas compté.', etrCompte: 'Compté', etrCalc: 'Calculé', etrNone: 'Aucune bouteille étrangère en stock.', etrHist: 'Inventaires des étrangères', etrSaved: 'Inventaire des étrangères enregistré', etrTot: 'Étrangères' });
Object.assign(E.I18N.ar, { etrT: 'القنينات الأجنبية في المستودع', etrInv: 'جرد القنينات الأجنبية', etrInvH: 'احسب القنينات الأجنبية وأدخل العدد الحقيقي.', etrCompte: 'المحسوب', etrCalc: 'حسب البرنامج', etrNone: 'لا توجد قنينات أجنبية.', etrHist: 'جرد الأجنبية', etrSaved: 'تم حفظ الجرد', etrTot: 'الأجنبية' });

function EtrInv({ onClose }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [c, setC] = useState({});
  const S = E.eStock();
  const cur = (br, sz) => { const o = S.find((x) => x.br === br && x.sz === sz); return o ? o.stock : 0; };
  const save = () => {
    const L = E.getEtr(), op = 'inv' + Date.now();
    let n = 0;
    Object.entries(c).forEach(([k, v]) => {
      if (v === '') return;
      const [br, sz] = k.split('|').map(Number), q = Math.max(0, Math.round(E.num(v)));
      L.push({ id: op + '-' + k.replace('|', '-'), op, k: 'inventaire', date, part: '', br, sz, compte: q, q: q - cur(br, sz), src: 'manuel' });
      n++;
    });
    if (n) { E.store.set('gt_etr', L); E.refresh(); E.toast(t('etrSaved')); }
    onClose();
  };
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" style={{ maxWidth: 640 }}>
        <h2>{t('etrInv')}</h2>
        <p className="note">{t('etrInvH')}</p>
        <label className="f" style={{ maxWidth: 200, marginBottom: 10 }}><span>{t('date')}</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('marque')}</th>{E.ESZ.map((z, sz) => <th key={sz}>{E.szL(sz)}</th>)}</tr></thead>
          <tbody>
            {E.BRANDS.map((_, br) => br === 0 ? null : (
              <tr key={br}>
                <td className="l"><b>{E.brL(br)}</b></td>
                {E.ESZ.map((z, sz) => (
                  <td key={sz}>
                    <input type="number" min="0" inputMode="numeric" style={{ width: 80 }} placeholder={String(cur(br, sz))} value={c[br + '|' + sz] ?? ''} onChange={(e) => setC({ ...c, [br + '|' + sz]: e.target.value })} />
                    <div className="note" style={{ margin: 0 }}>{t('etrCalc')} {cur(br, sz)}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table></div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14 }}><Btn onClick={onClose}>{t('cancel')}</Btn><Btn p onClick={save}>{t('saveL')}</Btn></div>
      </div>
    </div>
  );
}

export default function Stock() {
  const [etrInv, setEtrInv] = useState(false);
  const R = E.stockAll();
  const ES = E.eStock().filter((o) => o.stock || o.rec || o.don || o.inv);
  const esTot = ES.reduce((a, o) => a + o.stock, 0);
  const eInvs = E.getEtr().filter((e) => e.k === 'inventaire').sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 30);
  const ty = (i) => E.typL(E.TYPES[i]);
  const T5 = E.T5;
  const det = (a) => T5.filter((i) => a[i]).map((i) => a[i] + ' × ' + ty(i)).join(' · ') || '—';
  const Neg = ({ v }) => <b style={negStyle(v)}><Num>{v}</Num></b>;
  const trips = E.remTrips();
  const inv = E.getStk().filter((e) => e.k === 'inv').sort((a, b) => b.date.localeCompare(a.date));
  const flows = [
    ['stPl', [['fInv', R.F.pl.inv], ['fRemIn', R.F.pl.rem], ['fTourOut', R.F.pl.tour], ['fDep', R.F.pl.dep]], R.pl],
    ['stVi', [['fInv', R.F.vi.inv], ['fTourVi', R.F.vi.tour], ['fRemOut', R.F.vi.rem], ['fBt', R.F.vi.bt], ['fEtrP', R.F.vi.etr], ['fDep', R.F.vi.dep]], R.vi],
    ['stDf', [['fInv', R.F.df.inv], ['fTourDf', R.F.df.tour], ['fRemOut', R.F.df.rem]], R.df],
  ];
  const parts = (a) => T5.filter((i) => a[i]).map((i) => ty(i) + ' ' + a[i]).join(' · ');

  return (
    <div className="wrap2">
      {etrInv && <EtrInv onClose={() => setEtrInv(false)} />}
      <StockBottles R={R} />
      <GardPanel only={['inv']} />
      <RemDeclPanel />
      <section className="card">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Btn onClick={() => E.openSk('inv')}>{t('stInvT')}</Btn>
          <Btn onClick={() => E.openSk('dep')}>{t('remDep')}</Btn>
          <Btn onClick={() => setEtrInv(true)}>{t('etrInv')}</Btn>
          <Btn p onClick={() => E.openRp('st')}>{t('avBtn')}</Btn>
        </div>
      </section>
      <div className="kpis">
        <Kpi label={t('stPl')} value={sm(R.pl)} small={parts(R.pl)} />
        <Kpi label={t('stVi')} value={sm(R.vi)} small={parts(R.vi)} />
        <Kpi label={t('stDf')} value={sm(R.df)} color="var(--redt)" />
        <Kpi dark label={t('stRoute')} value={sm(R.route)} />
        <Kpi label={t('etrTot')} value={esTot} small={E.ESZ.map((z, sz) => { const v = ES.filter((o) => o.sz === sz).reduce((a, o) => a + o.stock, 0); return v ? z + ' ' + v : ''; }).filter(Boolean).join(' · ')} />
      </div>
      <section className="card"><h2>{t('tabSt')}</h2>
        <div className="scroll"><table>
          <thead><tr><th>{t('taille')}</th><th>{t('stPl')}</th><th>{t('stVi')}</th><th>{t('stDf')}</th><th>{t('stRoute')}</th><th>{t('stCli2')}</th><th>{t('stTotE')}</th></tr></thead>
          <tbody>
            {T5.map((i) => (
              <tr key={i}><td>{ty(i)}</td><td><Neg v={R.pl[i]} /></td><td><Neg v={R.vi[i]} /></td><td><Neg v={R.df[i]} /></td><td><Num>{R.route[i]}</Num></td><td><Num>{R.cli[i]}</Num></td><td><Num>{R.tot[i]}</Num></td></tr>
            ))}
            <tr><td><b>{t('total')}</b></td>{[R.pl, R.vi, R.df, R.route, R.cli, R.tot].map((a, k) => <td key={k}><b><Num>{sm(a)}</Num></b></td>)}</tr>
          </tbody>
        </table></div>
      </section>
      <section className="card"><h2>{t('etrT')}</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('marque')}</th>{E.ESZ.map((z, sz) => <th key={sz}>{E.szL(sz)}</th>)}<th>{t('total')}</th></tr></thead>
          <tbody>
            {E.BRANDS.map((_, br) => {
              const v = E.ESZ.map((z, sz) => { const o = ES.find((x) => x.br === br && x.sz === sz); return o ? o.stock : 0; });
              if (!v.some((x) => x)) return null;
              return <tr key={br}><td className="l"><b>{E.brL(br)}</b></td>{v.map((x, i) => <td key={i}><Neg v={x} /></td>)}<td><b><Num>{sm(v)}</Num></b></td></tr>;
            })}
            {!ES.some((o) => o.stock) && <EmptyRow cols={5} text={t('etrNone')} />}
            <tr><td><b>{t('total')}</b></td>{E.ESZ.map((z, sz) => <td key={sz}><b><Num>{ES.filter((o) => o.sz === sz).reduce((a, o) => a + o.stock, 0)}</Num></b></td>)}<td><b><Num>{esTot}</Num></b></td></tr>
          </tbody>
        </table></div>
        {eInvs.length > 0 && (
          <>
            <h3 style={{ margin: '14px 0 6px' }}>{t('etrHist')}</h3>
            <div className="scroll"><table>
              <thead><tr><th className="l">{t('date')}</th><th className="l">{t('marque')}</th><th>{t('taille')}</th><th>{t('etrCompte')}</th><th>{t('invAdj')}</th><th></th></tr></thead>
              <tbody>{eInvs.map((e) => (
                <tr key={e.id}><td className="l"><Num>{E.dfr(e.date)}</Num></td><td className="l">{E.brL(e.br)}</td><td>{E.szL(e.sz)}</td><td>{e.compte !== undefined ? <Num>{e.compte}</Num> : ''}</td><td><b style={negStyle(e.q)}><Num>{e.q > 0 ? '+' + e.q : e.q}</Num></b></td>
                  <td><button className="x" type="button" aria-label={t('delMv')} onClick={() => { if (window.confirm(t('delMv') + ' ?')) { const L = E.getEtr(); const i = L.findIndex((x) => x.id === e.id); if (i >= 0) { L.splice(i, 1); E.store.set('gt_etr', L); E.refresh(); } } }}>×</button></td></tr>
              ))}</tbody>
            </table></div>
          </>
        )}
      </section>
      <section className="card"><h2>{t('remT')}</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('dateDep')}</th><th className="l">{t('remName')}</th><th className="l">{t('remInfoDep')}</th><th className="l">{t('statut')}</th><th className="l">{t('dateRet')}</th><th>{t('recPl')}</th><th>{t('ecartRem')}</th><th className="l">{t('bl')}</th><th>{t('coutAf')}</th><th></th></tr></thead>
          <tbody>
            {trips.length ? trips.map((e) => {
              const s = E.remSent(e), S = sm(s) - sm(e.retVi || []), r = sm(e.recPl), recu = e.status === 'recu';
              return (
                <tr key={e.id}>
                  <td className="l"><Num>{E.dfr(e.dateDep)}</Num></td><td className="l">{e.rem || '—'}{e.chauffeur ? <div className="note" style={{ margin: 0 }}>{e.chauffeur}{e.prime ? ' · ' + t('primeTot') + ' ' + fm(e.prime) : ''}</div> : null}</td><td className="l">{det(s)}{sm(e.retVi || []) ? <div className="note" style={{ margin: 0 }}>{t('blRet')} : {det(e.retVi)}</div> : null}</td>
                  <td className="l">{recu ? <Pill cls="pr2">{t('stRecu')}</Pill> : <Pill cls="po">{t('enAtt')}</Pill>}</td>
                  <td className="l">{e.dateRet ? <Num>{E.dfr(e.dateRet)}</Num> : ''}</td>
                  <td>{recu ? <Num>{r}</Num> : ''}</td>
                  <td>{recu ? <b style={negStyle(r - S)}><Num>{r - S}</Num></b> : ''}</td>
                  <td className="l">{e.bl || ''}{e.chq && e.chq.m ? <div className="note" style={{ margin: 0 }}>{t('rdChqL')} {fm(e.chq.m)}{e.chq.num ? ' · N° ' + e.chq.num : ''}</div> : null}</td>
                  <td>{recu ? <Num>{fm(T5.reduce((a, i) => a + e.recPl[i] * E.pAch(i), 0))}</Num> : ''}</td>
                  <td>{!recu && <>
                    <button className="btn s p" type="button" onClick={() => E.openSk('val', e.id)}>{t('remVal')}</button>{' '}
                    <button className="x" type="button" aria-label={t('delRem')} title={t('delRem')} onClick={() => E.delRem(e.id)}>×</button>
                  </>}</td>
                </tr>
              );
            }) : <EmptyRow cols={10} text={t('noRem')} />}
          </tbody>
        </table></div>
        <p className="note">{t('remNote')}</p>
      </section>
      <section className="card"><h2>{t('stFlow')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(400px,100%),1fr))', gap: 18 }}>
          {flows.map(([k, rows, eq]) => (
            <div key={k}><h3 style={{ margin: '0 0 8px' }}>{t(k)}</h3>
              <div className="scroll"><table>
                <thead><tr><th></th>{T5.map((i) => <th key={i}>{ty(i)}</th>)}</tr></thead>
                <tbody>
                  {rows.map(([l, a]) => <tr key={l}><td className="l">{t(l)}</td>{a.map((v, i) => <td key={i}><Num>{v}</Num></td>)}</tr>)}
                  <tr><td><b>{t('stEq')}</b></td>{eq.map((v, i) => <td key={i}><Neg v={v} /></td>)}</tr>
                </tbody>
              </table></div>
            </div>
          ))}
        </div>
        <p className="note">{t('stockNote2')}</p>
      </section>
      <section className="card"><h2>{t('fInv')}</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('date')}</th><th className="l">{t('stState')}</th>{T5.map((i) => <th key={i}>{ty(i)}</th>)}<th></th></tr></thead>
          <tbody>
            {inv.length ? inv.map((e) => (
              <tr key={e.id}><td className="l"><Num>{E.dfr(e.date)}</Num></td><td className="l">{t(E.SSL[e.st])}</td>
                {T5.map((i) => <td key={i}>{e.counts[i] === '' ? '' : <Num>{e.counts[i]}</Num>}</td>)}
                <td><button className="x" type="button" aria-label={t('delMv')} onClick={() => E.delInv(e.id)}>×</button></td></tr>
            )) : <EmptyRow cols={8} />}
          </tbody>
        </table></div>
      </section>
    </div>
  );
}
