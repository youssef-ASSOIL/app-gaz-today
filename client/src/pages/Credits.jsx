import * as E from '../engine/engine.js';
import { WithAv } from '../components/Visual.jsx';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, Count, PeriodFilter, Lk, useForce } from '../components/ui.jsx';

export default function Credits() {
  const force = useForce();
  const F = E.F;
  const set = (k, v) => { F[k] = v; force(); };
  const ledger = E.getLedger();
  const years = [...new Set(ledger.map((e) => e.date.slice(0, 4)).concat([F.annee]))].sort().reverse();
  const livs = [...new Set(E.LIVREURS.slice(1).concat(ledger.map((e) => e.livreur).filter(Boolean)))];
  const rows = E.filtered(), B = E.balances();
  let A = 0, R = 0, na = 0, nr = 0;
  rows.forEach((e) => { if (e.k === 'accordé') { A += e.m; na++; } else { R += e.m; nr++; } });
  let enc = 0, nd = 0;
  B.forEach((b) => { const sb = b.a - b.r; if (sb > 0.009) { enc += sb; nd++; } });
  const pl = E.perLabel();
  const exact = B.get(E.ck(F.cli));
  let run = null;
  if (exact) {
    run = {}; let s0 = 0;
    ledger.filter((e) => E.ck(e.client) === exact.k).sort((a, b) => a.date.localeCompare(b.date))
      .forEach((e) => { s0 += e.k === 'accordé' ? e.m : -e.m; run[e.id] = s0; });
  }
  const goCli = (n) => { F.cli = n; F.per = 'tout'; force(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const L = new Map();
  rows.forEach((e) => { const n = e.livreur || '—'; const o = L.get(n) || { a: 0, r: 0 }; if (e.k === 'accordé') o.a += e.m; else o.r += e.m; L.set(n, o); });
  const q = E.ck(F.cli);
  const S = [...B.values()].filter((b) => (!q || b.k.includes(q)) && (F.liv === 'Tous' || b.livs.has(F.liv))).sort((a, b) => (b.a - b.r) - (a.a - a.r));
  const vb = exact && E.vBal().get(exact.k);

  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <PeriodFilter P={F} onChange={force} yearSelect years={years} />
          <label className="f"><span>{t('livreur')}</span>
            <select value={F.liv} onChange={(e) => set('liv', e.target.value)}>
              {['Tous', ...livs].map((x) => <option key={x} value={x}>{x === 'Tous' ? t('tous') : x}</option>)}
            </select></label>
          <label className="f"><span>{t('nature')}</span>
            <select value={F.type} onChange={(e) => set('type', e.target.value)}>
              <option value="Tous">{t('tous')}</option><option value="accordé">{t('natA')}</option><option value="recouvré">{t('natR')}</option>
            </select></label>
          <label className="f" style={{ flex: '2 1 220px' }}><span>{t('client')}</span>
            <input type="search" list="clientsList" placeholder={t('cliPh2')} value={F.cli} onChange={(e) => set('cli', e.target.value)} /></label>
          <Btn onClick={() => { Object.assign(F, { per: 'tout', liv: 'Tous', type: 'Tous', cli: '' }); force(); }}>{t('reset')}</Btn>
          <Btn onClick={() => E.exportCsv()}>{t('csv')}</Btn>
          <Btn p onClick={() => E.openCr()}>{t('cpBtn')}</Btn>
          <Btn onClick={() => E.openVd('pleine', '')}>{t('addVP')}</Btn>
        </div>
      </section>

      <div className="kpis">
        <Kpi label={t('kA') + ' · ' + pl} value={fm(A) + ' DH'} color="var(--redt)" small={<><Num>{na}</Num> {t('mvt')}</>} />
        <Kpi label={t('kR') + ' · ' + pl} value={fm(R) + ' DH'} color="var(--green)" small={<><Num>{nr}</Num> {t('mvt')}</>} />
        <Kpi label={t('kV')} value={(A - R >= 0 ? '+' : '−') + fm(Math.abs(A - R)) + ' DH'} small={t(A - R >= 0 ? 'up' : 'down')} />
        <Kpi dark label={t('kE')} value={fm(enc) + ' DH'} small={<><Num>{nd}</Num> {t('debs')}</>} />
      </div>

      {exact && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <div><h2 style={{ margin: 0 }}><span className="idb">{E.cliCode(E.cliResolve(exact.name)) || '—'}</span> {exact.name}</h2>
              <span className="note" style={{ margin: 0 }}>{t('livreurs')} : {[...exact.livs].join(', ') || '—'} · {t('lastM')} <Num>{E.dfr(exact.last)}</Num></span></div>
            <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', alignItems: 'center' }}>
              <Btn s onClick={() => E.openCr({ scope: 'client', cli: exact.name })}>{t('printCli')}</Btn>
              {[['accorde', exact.a, 'inherit'], ['recouvre', exact.r, 'inherit'], ['solde', exact.a - exact.r, exact.a - exact.r > 0.009 ? 'var(--redt)' : 'var(--green)']].map(([k, v, col]) => (
                <div key={k}><span className="note">{t(k)}</span><div style={{ fontWeight: 800, fontSize: 20, color: col }}><Num>{fm(v) + (k === 'solde' ? ' DH' : '')}</Num></div></div>
              ))}
            </div>
          </div>
          {vb && vb.tot ? (
            <div className="note" style={{ marginTop: 10 }}>{t('vCliCard')} : <b>{E.VTY.filter((i) => vb.t[i]).map((i) => vb.t[i] + ' × ' + E.typL(E.TYPES[i])).join(' · ')}</b> — <a href="#vides" onClick={() => { E.VF.cli = vb.name; E.VF.per = 'tout'; }}>{t('tabV')}</a></div>
          ) : null}
        </section>
      )}

      <div className="cols2">
        <section className="card"><h2><span>{t('mvts')}</span> <Count n={rows.length} /></h2>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('date')}</th><th className="l">{t('client')}</th><th className="l">{t('livreur')}</th><th className="l">{t('camion')}</th><th className="l">{t('nature')}</th><th>{t('q12')}</th><th>{t('dh')}</th><th>{t('montant')}</th>{run && <th>{t('soldeCli')}</th>}</tr></thead>
            <tbody>
              {rows.length ? rows.slice(0, 300).map((e) => (
                <tr key={e.id}>
                  <td className="l"><Num>{E.dfr(e.date)}</Num></td>
                  <td className="l"><Lk onClick={() => goCli(e.client)}>{e.client}</Lk></td>
                  <td className="l">{e.livreur ? <WithAv nom={e.livreur} size={24} /> : '—'}{e.pour ? <small style={{ display: 'block', color: 'var(--mute)' }}>{t('crPourL')} {e.pour}</small> : null}</td><td className="l">{e.camion || '—'}</td>
                  <td className="l"><Pill cls={e.k === 'accordé' ? 'pa' : 'pr2'}>{t(e.k === 'accordé' ? 'pAcc' : 'pRec')}</Pill></td>
                  <td>{e.q ? <Num>{e.q}</Num> : ''}</td><td>{e.dh ? <Num>{fm(e.dh)}</Num> : ''}</td>
                  <td><span className={'bdg ' + (e.k === 'accordé' ? 'r' : 'g')}><Num>{fm(e.m)}</Num></span></td>
                  {run && <td>{run[e.id] === undefined ? '—' : <Num>{fm(run[e.id])}</Num>}</td>}
                </tr>
              )) : <EmptyRow cols={9} text={t('noM')} />}
            </tbody>
          </table></div>
          <p className="note">{rows.length > 300 ? `300 ${t('first')} ${rows.length}. ${t('refine')}` : t('mHelp').replace('{p}', fm(E.tarifs.gaz[2]))}</p>
        </section>
        <section className="card"><h2>{t('parLiv')}</h2>
          <div className="scroll"><table>
            <thead><tr><th>{t('livreur')}</th><th>{t('accordes')}</th><th>{t('recouvres')}</th></tr></thead>
            <tbody>
              {L.size ? [...L.entries()].sort((a, b) => b[1].a - a[1].a).map(([n, o]) => (
                <tr key={n}><td>{n}</td><td style={{ color: 'var(--redt)' }}><Num>{fm(o.a)}</Num></td><td style={{ color: 'var(--green)' }}><Num>{fm(o.r)}</Num></td></tr>
              )) : <EmptyRow cols={3} />}
            </tbody>
          </table></div>
          <p className="note">{t('parLivNote')}</p>
        </section>
      </div>

      <section className="card"><h2>{t('soldes')}</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('idL')}</th><th>{t('client')}</th><th>{t('accorde')}</th><th>{t('recouvre')}</th><th>{t('solde')}</th><th>{t('dernier')}</th><th className="l">{t('livreurs')}</th><th>{t('statut')}</th></tr></thead>
          <tbody>
            {S.length ? S.slice(0, 200).map((b) => {
              const sb = b.a - b.r, st = sb > 0.009 ? ['stD', 'pa'] : b.a > 0 && sb > -0.009 ? ['stR', 'pr2'] : ['stA', 'po'];
              return (
                <tr key={b.k}>
                  <td className="l"><span className="idb">{E.cliCode(E.cliResolve(b.name)) || '—'}</span></td>
                  <td><Lk onClick={() => goCli(b.name)}>{b.name}</Lk></td>
                  <td><Num>{fm(b.a)}</Num></td><td><Num>{fm(b.r)}</Num></td>
                  <td><b style={{ color: sb > 0.009 ? 'var(--redt)' : 'inherit' }}><Num>{fm(sb)}</Num></b></td>
                  <td><Num>{E.dfr(b.last)}</Num></td><td className="l">{[...b.livs].join(', ')}</td>
                  <td><Pill cls={st[1]}>{t(st[0])}</Pill></td>
                </tr>
              );
            }) : <EmptyRow cols={8} text={t('noC')} />}
          </tbody>
        </table></div>
        <p className="note">{t('soldesNote')}</p>
      </section>
    </div>
  );
}
