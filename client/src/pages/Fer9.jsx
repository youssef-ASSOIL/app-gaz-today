import * as E from '../engine/engine.js';
import { t, fm, Num, Kpi, Btn, EmptyRow, Count, PeriodFilter, LivSelect, ClientSearch, Lk, useForce } from '../components/ui.jsx';

export default function Fer9() {
  const force = useForce();
  const FF = E.FF;
  const set = (k, v) => { FF[k] = v; force(); };
  const rows = E.f9Filtered();
  const tot = rows.reduce((a, e) => a + e.m, 0);
  const byC = E.f9Group(rows, (e) => e.client), byL = E.f9Group(rows, (e) => e.livreur || '—');
  const pl = E.perLab(FF);
  const goCli = (n) => { FF.cli = n; FF.per = 'tout'; force(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const P = { per: FF.per, jour: FF.jour, mois: FF.mois, annee: FF.annee };
  const printOpts = () => (FF.liv !== 'Tous' ? { scope: 'livreur', liv: FF.liv, ...P }
    : FF.cli && E.getFer9().some((e) => E.ck(e.client) === E.ck(FF.cli)) ? { scope: 'client', cli: FF.cli, ...P } : { scope: 'tout', ...P });

  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <PeriodFilter P={FF} onChange={force} />
          <LivSelect value={FF.liv} list={E.livList()} onChange={(v) => set('liv', v)} />
          <ClientSearch value={FF.cli} onChange={(v) => set('cli', v)} />
          <Btn onClick={() => { Object.assign(FF, { per: 'tout', liv: 'Tous', cli: '' }); force(); }}>{t('reset')}</Btn>
          <Btn onClick={() => E.exportFCsv()}>{t('csv')}</Btn>
          <Btn p onClick={() => E.openRp('fer9', printOpts())}>{t('fpBtn')}</Btn>
        </div>
      </section>
      <div className="kpis">
        <Kpi dark label={t('fK1') + ' · ' + pl} value={fm(tot) + ' DH'} />
        <Kpi label={t('fK2')} value={rows.length} />
        <Kpi label={t('moyOp')} value={fm(rows.length ? tot / rows.length : 0)} />
        <Kpi label={t('fK4')} value={byC.length} />
      </div>
      <section className="card"><h2><span>{t('fMv')}</span> <Count n={rows.length} /></h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('date')}</th><th className="l">{t('client')}</th><th className="l">{t('livreur')}</th><th className="l">{t('camion')}</th><th className="l">{t('motif')}</th><th>{t('montant')}</th></tr></thead>
          <tbody>
            {rows.length ? rows.slice(0, 400).map((e) => (
              <tr key={e.id}><td className="l"><Num>{E.dfr(e.date)}</Num></td><td className="l"><Lk onClick={() => goCli(e.client)}>{e.client}</Lk></td>
                <td className="l">{e.livreur || '—'}</td><td className="l">{e.camion || '—'}</td><td className="l">{e.motif || ''}</td><td><b><Num>{fm(e.m)}</Num></b></td></tr>
            )) : <EmptyRow cols={6} text={t('noM')} />}
          </tbody>
        </table></div>
        <p className="note">{t('f9Note')}</p>
      </section>
      <div className="cols2">
        <section className="card"><h2>{t('parCli')}</h2>
          <div className="scroll"><table>
            <thead><tr><th>{t('client')}</th><th>{t('fK2')}</th><th>{t('montant')}</th><th>{t('dernier')}</th><th className="l">{t('motif')}</th></tr></thead>
            <tbody>
              {byC.length ? byC.map((o) => (
                <tr key={o.k}><td><Lk onClick={() => goCli(o.k)}>{o.k}</Lk></td><td><Num>{o.n}</Num></td><td><b><Num>{fm(o.m)}</Num></b></td><td><Num>{E.dfr(o.last)}</Num></td><td className="l">{[...o.motifs].join(', ')}</td></tr>
              )) : <EmptyRow cols={5} />}
            </tbody>
          </table></div>
        </section>
        <section className="card"><h2>{t('parLiv')}</h2>
          <div className="scroll"><table>
            <thead><tr><th>{t('livreur')}</th><th>{t('fK2')}</th><th>{t('montant')}</th></tr></thead>
            <tbody>{byL.length ? byL.map((o) => <tr key={o.k}><td>{o.k}</td><td><Num>{o.n}</Num></td><td><b><Num>{fm(o.m)}</Num></b></td></tr>) : <EmptyRow cols={3} />}</tbody>
          </table></div>
        </section>
      </div>
    </div>
  );
}
