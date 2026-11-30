import * as E from '../engine/engine.js';
import { t, fm, Num, Kpi, Btn, EmptyRow, Count, PeriodFilter, LivSelect, ClientSearch, Lk, useForce, gainColor } from '../components/ui.jsx';

export default function L3amer() {
  const force = useForce();
  const AF = E.AF;
  const set = (k, v) => { AF[k] = v; force(); };
  const ty = (i) => E.typL(E.TYPES[i]);
  const rows = E.amFiltered();
  const tot = rows.reduce((a, e) => ({ q: a.q + e.q, m: a.m + e.m, g: a.g + e.gaz, e: a.e + e.emb }), { q: 0, m: 0, g: 0, e: 0 });
  const byC = E.amGroup(rows, (e) => e.client), byT = E.amGroup(rows, (e) => e.ty).sort((a, b) => a.k - b.k), byL = E.amGroup(rows, (e) => e.livreur || '—');
  const pl = E.perLab(AF);
  const goCli = (n) => { AF.cli = n; AF.per = 'tout'; force(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const P = { per: AF.per, jour: AF.jour, mois: AF.mois, annee: AF.annee };
  const printOpts = () => (AF.liv !== 'Tous' ? { scope: 'livreur', liv: AF.liv, ...P }
    : AF.cli && E.getAmers().some((e) => E.ck(e.client) === E.ck(AF.cli)) ? { scope: 'client', cli: AF.cli, ...P } : { scope: 'tout', ...P });

  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <PeriodFilter P={AF} onChange={force} />
          <LivSelect value={AF.liv} list={E.livList()} onChange={(v) => set('liv', v)} />
          <label className="f"><span>{t('taille')}</span>
            <select value={String(AF.ty)} onChange={(e) => set('ty', e.target.value)}>
              <option value="Tous">{t('tous')}</option>
              {E.TYPES.map((x, i) => <option key={i} value={i}>{ty(i)}</option>)}
            </select></label>
          <ClientSearch value={AF.cli} onChange={(v) => set('cli', v)} />
          <Btn onClick={() => { Object.assign(AF, { per: 'tout', liv: 'Tous', ty: 'Tous', cli: '' }); force(); }}>{t('reset')}</Btn>
          <Btn onClick={() => E.exportACsv()}>{t('csv')}</Btn>
          <Btn p onClick={() => E.openRp('amer', printOpts())}>{t('apBtn')}</Btn>
        </div>
      </section>
      <div className="kpis">
        <Kpi label={t('aK1') + ' · ' + pl} value={tot.q} />
        <Kpi dark label={t('aK2')} value={fm(tot.m) + ' DH'} />
        <Kpi label={t('aK3')} value={fm(tot.e) + ' DH'} color="var(--green)" small={<>{t('dontGaz')} <Num>{fm(tot.g)}</Num></>} />
        <Kpi label={t('aK4')} value={byC.length} />
      </div>
      <section className="card"><h2><span>{t('aMv')}</span> <Count n={rows.length} /></h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('date')}</th><th className="l">{t('client')}</th><th className="l">{t('livreur')}</th><th className="l">{t('camion')}</th><th className="l">{t('taille')}</th><th>{t('qte')}</th><th>{t('prixU')}</th><th>{t('montant')}</th><th>{t('dontGaz')}</th><th>{t('emb')}</th></tr></thead>
          <tbody>
            {rows.length ? rows.slice(0, 400).map((e) => (
              <tr key={e.id}><td className="l"><Num>{E.dfr(e.date)}</Num></td><td className="l"><Lk onClick={() => goCli(e.client)}>{e.client}</Lk></td>
                <td className="l">{e.livreur || '—'}</td><td className="l">{e.camion || '—'}</td><td className="l">{ty(e.ty)}</td>
                <td><Num>{e.q}</Num></td><td><Num>{fm(e.pu)}</Num></td><td><b><Num>{fm(e.m)}</Num></b></td><td><Num>{fm(e.gaz)}</Num></td>
                <td style={{ color: gainColor(e.emb) }}><Num>{fm(e.emb)}</Num></td></tr>
            )) : <EmptyRow cols={10} text={t('noM')} />}
          </tbody>
        </table></div>
        <p className="note">{t('amNote')}</p>
      </section>
      <div className="cols2">
        <section className="card"><h2>{t('parCli')}</h2>
          <div className="scroll"><table>
            <thead><tr><th>{t('client')}</th><th>{t('qte')}</th><th>{t('montant')}</th><th>{t('dernier')}</th></tr></thead>
            <tbody>{byC.length ? byC.map((o) => <tr key={o.k}><td><Lk onClick={() => goCli(o.k)}>{o.k}</Lk></td><td><Num>{o.q}</Num></td><td><b><Num>{fm(o.m)}</Num></b></td><td><Num>{E.dfr(o.last)}</Num></td></tr>) : <EmptyRow cols={4} />}</tbody>
          </table></div>
        </section>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <section className="card"><h2>{t('parType')}</h2>
            <div className="scroll"><table>
              <thead><tr><th>{t('taille')}</th><th>{t('qte')}</th><th>{t('montant')}</th><th>{t('prixMoy')}</th></tr></thead>
              <tbody>{byT.length ? byT.map((o) => <tr key={o.k}><td>{ty(o.k)}</td><td><Num>{o.q}</Num></td><td><Num>{fm(o.m)}</Num></td><td><b><Num>{fm(o.q ? o.m / o.q : 0)}</Num></b></td></tr>) : <EmptyRow cols={4} />}</tbody>
            </table></div>
          </section>
          <section className="card"><h2>{t('parLiv')}</h2>
            <div className="scroll"><table>
              <thead><tr><th>{t('livreur')}</th><th>{t('qte')}</th><th>{t('montant')}</th></tr></thead>
              <tbody>{byL.length ? byL.map((o) => <tr key={o.k}><td>{o.k}</td><td><Num>{o.q}</Num></td><td><b><Num>{fm(o.m)}</Num></b></td></tr>) : <EmptyRow cols={3} />}</tbody>
            </table></div>
          </section>
        </div>
      </div>
    </div>
  );
}
