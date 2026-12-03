import { useState } from 'react';
import * as E from '../engine/engine.js';
import { WithAv } from '../components/Visual.jsx';
import { t, fm, Num, Kpi, Btn, EmptyRow, PeriodFilter, DelBtn, useForce } from '../components/ui.jsx';

// Historique de toutes les clôtures de tournée : retrouver, voir, modifier, imprimer ou supprimer
Object.assign(E.I18N.fr, {
  tabClo: 'Clôtures passées', cloT: 'Toutes les clôtures de tournée', cloN: 'Clôtures', cloOpen: 'Ouvrir / modifier', cloCam: 'Camion',
  cloHint: 'Cliquez une ligne pour l’ouvrir dans « Clôture de tournée » : vous pouvez la corriger puis l’enregistrer.', cloSort: 'Plus récentes d’abord',
  cloEcarts: 'Avec écart seulement', cloSorties: 'Sorties 12 kg',
});
Object.assign(E.I18N.ar, {
  tabClo: 'الكلوتورات القديمة', cloT: 'جميع كلوتورات الجولات', cloN: 'الكلوتورات', cloOpen: 'فتح / تعديل', cloCam: 'الشاحنة',
  cloHint: 'اضغط على السطر باش تحلها فـ «إغلاق الجولة»: تقدر تصححها وتسجلها.', cloSort: 'الجداد اللول',
  cloEcarts: 'غير اللي فيها فرق', cloSorties: 'خروج 12 كلغ',
});

const today = () => new Date().toISOString().slice(0, 10);
const P = { per: 'mois', jour: today(), mois: today().slice(0, 7), annee: today().slice(0, 4), liv: 'Tous', cam: 'Tous', ecart: false };
const inP = (d) => P.per === 'tout' || (P.per === 'jour' ? d === P.jour : P.per === 'mois' ? String(d).startsWith(P.mois) : String(d).startsWith(P.annee));

export default function Clotures({ setCur }) {
  const force = useForce();
  const [, setX] = useState(0);
  const all = E.getJournal();
  const livs = [...new Set(all.map((x) => x.livreur).filter((x) => x && x !== '—'))].sort();
  const cams = [...new Set(all.map((x) => x.camion).filter(Boolean))].sort();
  const rows = all
    .filter((x) => inP(x.date) && (P.liv === 'Tous' || x.livreur === P.liv) && (P.cam === 'Tous' || x.camion === P.cam))
    .map((x) => ({ x, c: E.calc(x) }))
    .filter((r) => !P.ecart || Math.abs(r.c.ecart) >= 0.01)
    .sort((a, b) => b.x.date.localeCompare(a.x.date) || String(b.x.id).localeCompare(String(a.x.id)));
  const T = rows.reduce((a, { x, c }) => ({ g: a.g + c.gaz, d: a.d + c.dep, n: a.n + c.net, v: a.v + c.verse, e: a.e + c.ecart, s: a.s + E.num((x.gaz[2] || {}).s) - E.num((x.gaz[2] || {}).r) }), { g: 0, d: 0, n: 0, v: 0, e: 0, s: 0 });
  const open = (x) => { setCur(JSON.parse(JSON.stringify(x))); location.hash = '#tournee'; };

  return (
    <div className="wrap2">
      <section className="card">
        <h2>{t('cloT')}</h2>
        <div className="fbar">
          <PeriodFilter P={P} onChange={() => setX((n) => n + 1)} />
          <label className="f"><span>{t('livreur')}</span>
            <select value={P.liv} onChange={(e) => { P.liv = e.target.value; force(); }}>
              <option value="Tous">{t('tous')}</option>{livs.map((l) => <option key={l} value={l}>{l}</option>)}</select></label>
          <label className="f"><span>{t('cloCam')}</span>
            <select value={P.cam} onChange={(e) => { P.cam = e.target.value; force(); }}>
              <option value="Tous">{t('tous')}</option>{cams.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          <label className="f" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'end', minHeight: 44 }}>
            <input type="checkbox" checked={P.ecart} onChange={(e) => { P.ecart = e.target.checked; force(); }} style={{ width: 20, height: 20 }} /><span>{t('cloEcarts')}</span></label>
        </div>
      </section>

      <div className="kpis">
        <Kpi label={t('cloN')} value={rows.length} />
        <Kpi label={t('ventes')} value={fm(T.g)} />
        <Kpi label={t('net')} value={fm(T.n)} />
        <Kpi dark label={t('ecart')} value={fm(T.e)} />
      </div>

      <section className="card">
        <p className="note" style={{ marginTop: 0 }}>{t('cloHint')}</p>
        <div className="scroll"><table className="jr">
          <thead><tr><th className="l">{t('date')}</th><th>{t('camion')}</th><th className="l">{t('livreur')}</th><th>{t('cloSorties')}</th><th>{t('ventes')}</th><th>{t('depenses')}</th><th>{t('net')}</th><th>{t('verse')}</th><th>{t('ecart')}</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.map(({ x, c }) => (
              <tr key={x.id} onClick={() => open(x)} style={{ cursor: 'pointer' }} title={t('cloOpen')}>
                <td className="l"><b><Num>{E.dfr(x.date)}</Num></b></td>
                <td>{x.camion || '—'}</td><td className="l">{x.livreur && x.livreur !== '—' ? <WithAv nom={x.livreur} size={26} /> : '—'}</td>
                <td><Num>{E.num((x.gaz[2] || {}).s) - E.num((x.gaz[2] || {}).r)}</Num></td>
                <td><Num>{fm(c.gaz)}</Num></td><td><Num>{fm(c.dep)}</Num></td>
                <td><b><Num>{fm(c.net)}</Num></b></td><td><Num>{fm(c.verse)}</Num></td>
                <td><span className={'bdg ' + (Math.abs(c.ecart) < 0.01 ? 'g' : c.ecart < 0 ? 'r' : 'o')}>{Math.abs(c.ecart) < 0.01 ? '✓ ' : ''}<Num>{fm(c.ecart)}</Num></span></td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Btn s onClick={(e) => { e.stopPropagation(); open(x); }}>{t('cloOpen')}</Btn>{' '}
                  <button className="pr" type="button" aria-label={t('print')} onClick={(e) => { e.stopPropagation(); E.openBon(x); }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z" /></svg>
                  </button>
                  <DelBtn onClick={(e) => { e.stopPropagation(); if (window.confirm(t('confDel'))) { E.deleteTour(x.id); E.toast(t('tDel')); force(); } }} />
                </td>
              </tr>
            )) : <EmptyRow cols={10} text={t('noJ')} />}
          </tbody>
          {rows.length > 0 && <tfoot><tr><td className="l" colSpan={3}>{t('total')}</td><td><Num>{T.s}</Num></td><td><Num>{fm(T.g)}</Num></td><td><Num>{fm(T.d)}</Num></td><td><Num>{fm(T.n)}</Num></td><td><Num>{fm(T.v)}</Num></td><td><Num>{fm(T.e)}</Num></td><td></td></tr></tfoot>}
        </table></div>
      </section>
    </div>
  );
}
