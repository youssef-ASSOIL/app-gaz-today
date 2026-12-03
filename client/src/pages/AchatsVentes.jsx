import * as E from '../engine/engine.js';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, Count, PeriodFilter, LivSelect, useForce, signed, gainColor } from '../components/ui.jsx';

export default function AchatsVentes() {
  const force = useForce();
  const BF = E.BF;
  const set = (k, v) => { BF[k] = v; force(); };
  const rows = E.btFiltered(), pl = E.perLab(BF);
  const G = ({ v }) => <b style={{ color: gainColor(v) }}><Num>{signed(v)}</Num></b>;
  const s = rows.reduce((a, e) => ({
    ach: a.ach + (e.k === 'achat' ? e.m : 0), ven: a.ven + (e.k === 'vente' ? e.m : 0), venV: a.venV + (e.k === 'vente' ? e.val : 0),
    ech: a.ech + (e.k === 'echange' ? e.gain : 0), g: a.g + e.gain,
  }), { ach: 0, ven: 0, venV: 0, ech: 0, g: 0 });
  const L = E.btByLiv(rows);
  const P = { per: BF.per, jour: BF.jour, mois: BF.mois, annee: BF.annee };

  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <PeriodFilter P={BF} onChange={force} />
          <LivSelect value={BF.liv} list={E.livList()} onChange={(v) => set('liv', v)} />
          <label className="f"><span>{t('nature')}</span>
            <select value={BF.k} onChange={(e) => set('k', e.target.value)}>
              <option value="Tous">{t('tous')}</option>
              {['achat', 'vente', 'echange'].map((k) => <option key={k} value={k}>{t(E.BKL[k])}</option>)}
            </select></label>
          <Btn onClick={() => { Object.assign(BF, { per: 'tout', liv: 'Tous', k: 'Tous' }); force(); }}>{t('reset')}</Btn>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
          <Btn onClick={() => E.openBt('achat')}>{t('addMv')}</Btn>
          <Btn onClick={() => E.exportBCsv()}>{t('csv')}</Btn>
          <Btn p onClick={() => E.openRp('av', BF.liv !== 'Tous' ? { scope: 'livreur', liv: BF.liv, ...P } : { scope: 'tout', ...P })}>{t('avBtn')}</Btn>
        </div>
      </section>
      <div className="kpis">
        <Kpi label={t('avK1') + ' · ' + pl} value={fm(s.ach) + ' DH'} />
        <Kpi label={t('avK2')} value={fm(s.ven) + ' DH'} small={<>{t('valFixe')} <Num>{fm(s.venV)}</Num></>} />
        <Kpi label={t('avK3')} value={signed(s.ech)} />
        <Kpi dark label={t('avK4')} value={signed(s.g) + ' DH'} color={s.g >= 0 ? '#8FE3B0' : '#FFB3A9'} />
      </div>
      <section className="card"><h2><span>{t('avMv')}</span> <Count n={rows.length} /></h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('date')}</th><th className="l">{t('livreur')}</th><th className="l">{t('nature')}</th><th className="l">{t('detail')}</th><th>{t('valFixe')}</th><th>{t('montant')}</th><th>{t('gainPerte')}</th><th>{t('effetNet')}</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.slice(0, 400).map((e) => (
              <tr key={e.id}>
                <td className="l"><Num>{E.dfr(e.date)}</Num></td><td className="l">{e.livreur || '—'}</td>
                <td className="l"><Pill cls={e.don ? 'pr2' : e.k === 'achat' ? 'pr2' : e.k === 'vente' ? 'pa' : 'po'}>{t(e.don ? 'bkDon' : e.cr ? 'bkVC' : E.BKL[e.k])}</Pill>{e.don && e.cl ? <small style={{ display: 'block', color: 'var(--mute)' }}>{t('donA')} {e.cl}</small> : null}</td>
                <td className="l">{E.btDetail(e)}{e.cr ? <> · <b>{e.cl || '—'}</b> · {t('avRecu')} {fm(e.av)} · {t('resteCr')} <b style={{ color: '#C0392B' }}>{fm(e.reste)}</b></> : null}</td>
                <td>{e.k === 'echange' ? '' : <Num>{fm(e.val)}</Num>}</td>
                <td>{e.k === 'echange' ? '' : <Num>{fm(e.m)}</Num>}</td>
                <td><G v={e.gain} /></td>
                <td>{e.net ? <Num>{fm(e.net)}</Num> : '—'}</td>
                <td>{e.src === 'manuel'
                  ? <button className="x" type="button" aria-label={t('delMv')} onClick={() => E.delBt(e.id)}>×</button>
                  : <span className="note" style={{ margin: 0 }}>{t('srcT')}</span>}</td>
              </tr>
            )) : <EmptyRow cols={9} text={t('noM')} />}
          </tbody>
        </table></div>
        <p className="note">{t('btNote')}</p>
      </section>
      <section className="card"><h2>{t('avParLiv')}</h2>
        <div className="scroll"><table>
          <thead><tr><th>{t('livreur')}</th><th>{t('fK2')}</th><th>{t('avK1')}</th><th>{t('avK2')}</th><th>{t('valFixe')}</th><th>{t('avK3')}</th><th>{t('gainPerte')}</th></tr></thead>
          <tbody>
            {L.length ? L.map((o) => (
              <tr key={o.k}><td>{o.k}</td><td><Num>{o.n}</Num></td><td><Num>{fm(o.ach)}</Num></td><td><Num>{fm(o.ven)}</Num></td><td><Num>{fm(o.venV)}</Num></td><td><Num>{fm(o.ech)}</Num></td><td><G v={o.gain} /></td></tr>
            )) : <EmptyRow cols={7} />}
          </tbody>
        </table></div>
      </section>
    </div>
  );
}
