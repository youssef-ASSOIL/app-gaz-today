import * as E from '../engine/engine.js';
import { t, Num, Kpi, Btn, Pill, EmptyRow, Count, PeriodFilter, Lk, useForce } from '../components/ui.jsx';

export default function Vides() {
  const force = useForce();
  const VF = E.VF;
  const set = (k, v) => { VF[k] = v; force(); };
  const vides = E.getVides();
  const ty = (i) => E.typL(E.TYPES[i]);
  const years = [...new Set(vides.map((e) => (e.date || '').slice(0, 4)).filter(Boolean).concat([VF.annee]))].sort().reverse();
  const rows = E.vFiltered(), B = E.vBal();
  let O = 0, Rr = 0;
  rows.forEach((e) => { if (e.k === 'recup') Rr += e.q; else O += e.q; });
  let tot = 0, nd = 0;
  B.forEach((b) => { if (b.tot > 0) { tot += b.tot; nd++; } });
  const pl = E.perLab(VF);
  const ex = B.get(E.ck(VF.cli));
  let run = null;
  if (ex) {
    run = {}; const acc = [0, 0, 0, 0];
    vides.filter((e) => E.ck(e.client) === ex.k)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.k === 'recup' ? 1 : 0) - (b.k === 'recup' ? 1 : 0))
      .forEach((e) => { acc[e.ty] += E.vSign(e.k) * e.q; run[e.id] = acc[e.ty]; });
  }
  const goCli = (n) => { VF.cli = n; VF.per = 'tout'; force(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const L = new Map();
  rows.forEach((e) => { const n = e.livreur || '—'; const o = L.get(n) || { o: 0, r: 0 }; if (e.k === 'recup') o.r += e.q; else o.o += e.q; L.set(n, o); });
  const q = E.ck(VF.cli);
  const S = [...B.values()].filter((b) => (!q || b.k.includes(q)) && (VF.liv === 'Tous' || b.livs.has(VF.liv))).sort((a, b) => b.tot - a.tot);
  const printOpts = () => (VF.liv !== 'Tous' ? { scope: 'livreur', liv: VF.liv } : B.get(E.ck(VF.cli)) ? { scope: 'client', cli: VF.cli } : { scope: 'mois', mois: VF.per === 'mois' ? VF.mois : E.RP.mois });

  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <PeriodFilter P={VF} onChange={force} yearSelect years={years} />
          <label className="f"><span>{t('livreur')}</span>
            <select value={VF.liv} onChange={(e) => set('liv', e.target.value)}>
              {['Tous', ...E.livList()].map((x) => <option key={x} value={x}>{x === 'Tous' ? t('tous') : x}</option>)}
            </select></label>
          <label className="f"><span>{t('nature')}</span>
            <select value={VF.k} onChange={(e) => set('k', e.target.value)}>
              <option value="Tous">{t('tous')}</option>
              {E.VK.map((k) => <option key={k} value={k}>{t(E.VKL[k])}</option>)}
            </select></label>
          <label className="f"><span>{t('taille')}</span>
            <select value={String(VF.ty)} onChange={(e) => set('ty', e.target.value)}>
              <option value="Tous">{t('tous')}</option>
              {E.VTY.map((i) => <option key={i} value={i}>{ty(i)}</option>)}
            </select></label>
          <label className="f" style={{ flex: '2 1 200px' }}><span>{t('client')}</span>
            <input type="search" list="clientsList" placeholder={t('cliPh2')} value={VF.cli} onChange={(e) => set('cli', e.target.value)} /></label>
          <Btn onClick={() => { Object.assign(VF, { per: 'tout', liv: 'Tous', k: 'Tous', ty: 'Tous', cli: '' }); force(); }}>{t('reset')}</Btn>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
          <Btn onClick={() => E.openVd('laisse', '')}>{t('addMv')}</Btn>
          <Btn onClick={() => E.exportVCsv()}>{t('csv')}</Btn>
          <Btn p onClick={() => E.openRp('vides', printOpts())}>{t('vpBtn')}</Btn>
        </div>
      </section>

      <div className="kpis">
        <Kpi label={t('vKA') + ' · ' + pl} value={O} color="var(--redt)" small={t('vkL') + ' + ' + t('vkP')} />
        <Kpi label={t('vKR') + ' · ' + pl} value={Rr} color="var(--green)" />
        <Kpi label={t('kV')} value={(O - Rr >= 0 ? '+' : '−') + Math.abs(O - Rr)} />
        <Kpi dark label={t('vKE')} value={tot} small={<><Num>{nd}</Num> {t('vKC')}</>} />
      </div>

      {ex && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <div><h2 style={{ margin: 0 }}><span className="idb">{E.cliCode(E.cliResolve(ex.name)) || '—'}</span> {ex.name}</h2>
              <span className="note" style={{ margin: 0 }}>{t('livreurs')} : {[...ex.livs].join(', ') || '—'} · {t('lastM')} <Num>{E.dfr(ex.last)}</Num></span></div>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
              <Btn s onClick={() => E.openRp('vides', { scope: 'client', cli: ex.name })}>{t('printCli')}</Btn>
              <Btn s onClick={() => E.openVd('recup', ex.name)}>{t('addVR')}</Btn>
              {E.VTY.map((i) => (
                <div key={i}><span className="note">{ty(i)}</span><div style={{ fontWeight: 800, fontSize: 20, color: ex.t[i] > 0 ? 'var(--redt)' : 'inherit' }}><Num>{ex.t[i]}</Num></div></div>
              ))}
              <div><span className="note">{t('ttl')}</span><div style={{ fontWeight: 800, fontSize: 20 }}><Num>{ex.tot}</Num></div></div>
            </div>
          </div>
        </section>
      )}

      <div className="cols2">
        <section className="card"><h2><span>{t('vMv')}</span> <Count n={rows.length} /></h2>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('date')}</th><th className="l">{t('client')}</th><th className="l">{t('livreur')}</th><th className="l">{t('camion')}</th><th className="l">{t('nature')}</th><th className="l">{t('taille')}</th><th>{t('qte')}</th>{run && <th>{t('chezCli')}</th>}<th></th></tr></thead>
            <tbody>
              {rows.length ? rows.slice(0, 300).map((e) => (
                <tr key={e.id}>
                  <td className="l">{e.date ? <Num>{E.dfr(e.date)}</Num> : '—'}</td>
                  <td className="l"><Lk onClick={() => goCli(e.client)}>{e.client}</Lk></td>
                  <td className="l">{e.livreur || '—'}</td><td className="l">{e.camion || '—'}</td>
                  <td className="l"><Pill cls={e.k === 'recup' ? 'pr2' : e.k === 'pleine' ? 'po' : 'pa'}>{t(E.VKL[e.k])}</Pill></td>
                  <td className="l">{ty(e.ty)}</td>
                  <td><b><Num>{(e.k === 'recup' ? '−' : '+') + e.q}</Num></b></td>
                  {run && <td>{run[e.id] === undefined ? '—' : <Num>{run[e.id]}</Num>}</td>}
                  <td>{e.src === 'manuel'
                    ? <button className="x" type="button" aria-label={t('delMv')} title={t('manual')} onClick={() => E.delVd(e.id)}>×</button>
                    : <span className="note" style={{ margin: 0 }}>{t(e.src === 'tournee' ? 'srcT' : 'srcX')}</span>}</td>
                </tr>
              )) : <EmptyRow cols={9} text={t('noM')} />}
            </tbody>
          </table></div>
          {rows.length > 300 && <p className="note">{`300 ${t('first')} ${rows.length}. ${t('refine')}`}</p>}
        </section>
        <section className="card"><h2>{t('parLiv')}</h2>
          <div className="scroll"><table>
            <thead><tr><th>{t('livreur')}</th><th>{t('sortis')}</th><th>{t('recups')}</th></tr></thead>
            <tbody>
              {L.size ? [...L.entries()].sort((a, b) => b[1].o - a[1].o).map(([n, o]) => (
                <tr key={n}><td>{n}</td><td style={{ color: 'var(--redt)' }}><Num>{o.o}</Num></td><td style={{ color: 'var(--green)' }}><Num>{o.r}</Num></td></tr>
              )) : <EmptyRow cols={3} />}
            </tbody>
          </table></div>
        </section>
      </div>

      <section className="card"><h2>{t('vSo')}</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('idL')}</th><th>{t('client')}</th>{E.VTY.map((i) => <th key={i}>{ty(i)}</th>)}<th>{t('ttl')}</th><th>{t('dernier')}</th><th className="l">{t('livreurs')}</th><th>{t('statut')}</th></tr></thead>
          <tbody>
            {S.length ? S.slice(0, 250).map((b) => {
              const st = b.tot > 0 ? ['vStD', 'pa'] : b.tot === 0 ? ['vStOk', 'pr2'] : ['vStA', 'po'];
              return (
                <tr key={b.k}>
                  <td className="l"><span className="idb">{E.cliCode(E.cliResolve(b.name)) || '—'}</span></td>
                  <td><Lk onClick={() => goCli(b.name)}>{b.name}</Lk></td>
                  {E.VTY.map((i) => <td key={i}>{b.t[i] ? <Num>{b.t[i]}</Num> : ''}</td>)}
                  <td><b style={{ color: b.tot > 0 ? 'var(--redt)' : 'inherit' }}><Num>{b.tot}</Num></b></td>
                  <td>{b.last ? <Num>{E.dfr(b.last)}</Num> : '—'}</td>
                  <td className="l">{[...b.livs].join(', ')}</td>
                  <td><Pill cls={st[1]}>{t(st[0])}</Pill></td>
                </tr>
              );
            }) : <EmptyRow cols={10} text={t('noC')} />}
          </tbody>
        </table></div>
        <p className="note">{t('vSoNote')}</p>
      </section>
    </div>
  );
}
