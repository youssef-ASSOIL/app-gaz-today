import { useState } from 'react';
import * as E from '../engine/engine.js';
import Icon from '../components/Icon.jsx';
import { uploadImage } from '../api.js';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, Count, PeriodFilter, useForce } from '../components/ui.jsx';
import { Photo } from '../components/PayForm.jsx';

const today = () => new Date().toISOString().slice(0, 10);
const P = { per: 'mois', jour: today(), mois: today().slice(0, 7), annee: today().slice(0, 4), cat: 'Tous', veh: 'Tous' };
const inP = (d) => P.per === 'tout' || (P.per === 'jour' ? d === P.jour : P.per === 'mois' ? String(d).startsWith(P.mois) : String(d).startsWith(P.annee));
const blank = () => ({ date: today(), cat: 'meca', veh: 'Dépôt', sid: '', benef: '', lib: '', m: '', mode: 'esp', photo: '' });

function ChgForm({ onSaved }) {
  const [f, setF] = useState(blank);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: k === 'm' ? e.target.value.replace(/-/g, '') : e.target.value });
  const pick = async (e) => {
    const file = e.target.files && e.target.files[0]; e.target.value = '';
    if (!file) return;
    setBusy(t('photoUp')); const r = await uploadImage(file); setBusy(r.local ? t('photoErr') : ''); setF((x) => ({ ...x, photo: r.url }));
  };
  const save = () => {
    if (!(E.num(f.m) > 0)) { setErr(t('montReq')); return; }
    E.addChg(f); E.toast(t('chgSaved'));
    setF({ ...blank(), date: f.date, cat: f.cat, veh: f.veh }); setErr(''); onSaved();
  };
  return (
    <section className="card">
      <h2>{t('chgNew')}</h2>
      <div className="frm">
        <label className="f"><span>{t('date')}</span><input type="date" value={f.date} onChange={set('date')} /></label>
        <label className="f"><span>{t('cat')}</span>
          <select value={f.cat} onChange={set('cat')}>{E.CHG_CATS.map((c) => <option key={c} value={c}>{t('cc_' + c)}</option>)}</select></label>
        <label className="f"><span>{t('vehL')}</span>
          <select value={f.veh} onChange={set('veh')}>{E.chgVehicules().map((v) => <option key={v} value={v}>{v}</option>)}</select></label>
        <label className="f"><span>{t('montant')} (DH)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={f.m} onChange={set('m')} /></label>
        <label className="f"><span>{t('benefL')}</span>
          <input list="benefList" value={f.sid ? (E.stById(f.sid) || {}).nom : f.benef}
            onChange={(e) => { const s = E.stResolve(e.target.value); setF({ ...f, benef: e.target.value, sid: s && E.ck(s.nom) === E.ck(e.target.value) ? s.id : '' }); }} />
          <datalist id="benefList">{E.getStaff().filter((s) => s.actif !== false).map((s) => <option key={s.id} value={s.nom}>{s.id}</option>)}</datalist></label>
        <label className="f"><span>{t('detail')}</span><input value={f.lib} onChange={set('lib')} /></label>
        <label className="f"><span>{t('modePay')}</span>
          <select value={f.mode} onChange={set('mode')}>{E.DEP_MODES.map((m) => <option key={m} value={m}>{t('mp_' + m)}</option>)}</select></label>
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginTop: 12 }}>
        <label className="btn s" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }}><Icon name="camera" size={16} /> {f.photo ? t('chgPhoto') : t('addPhoto')}
          <input type="file" accept="image/*" capture="environment" onChange={pick} style={{ display: 'none' }} /></label>
        {f.photo && <Photo src={f.photo} size={56} />}
        {busy && <span className="note" style={{ margin: 0 }}>{busy}</span>}
        <Btn p onClick={save} style={{ minWidth: 200 }}>{t('saveL')}</Btn>
      </div>
      {err && <p className="warn">{err}</p>}
      <p className="note">{t('chgNote')}</p>
    </section>
  );
}

export default function Charges() {
  const force = useForce();
  const [, setX] = useState(0);
  const all = E.getChgs().filter((e) => inP(e.date));
  const rows = all.filter((e) => (P.cat === 'Tous' || e.cat === P.cat) && (P.veh === 'Tous' || e.veh === P.veh)).sort((a, b) => b.date.localeCompare(a.date));
  const total = rows.reduce((a, e) => a + e.m, 0);
  const group = (key) => { const m = new Map(); rows.forEach((e) => { const k = key(e); const o = m.get(k) || { k, n: 0, m: 0 }; o.n++; o.m += e.m; m.set(k, o); }); return [...m.values()].sort((a, b) => b.m - a.m); };
  const byVeh = group((e) => e.veh), byCat = group((e) => e.cat);
  const primes = group((e) => (e.cat === 'primeRem' ? (e.benef || '—') : null)).filter((o) => o.k !== null);

  return (
    <div className="wrap2">
      <ChgForm onSaved={force} />
      <section className="card">
        <div className="fbar">
          <PeriodFilter P={P} onChange={() => setX((x) => x + 1)} />
          <label className="f"><span>{t('cat')}</span>
            <select value={P.cat} onChange={(e) => { P.cat = e.target.value; force(); }}>
              <option value="Tous">{t('tous')}</option>{E.CHG_CATS.map((c) => <option key={c} value={c}>{t('cc_' + c)}</option>)}</select></label>
          <label className="f"><span>{t('vehL')}</span>
            <select value={P.veh} onChange={(e) => { P.veh = e.target.value; force(); }}>
              <option value="Tous">{t('tous')}</option>{E.chgVehicules().map((v) => <option key={v} value={v}>{v}</option>)}</select></label>
        </div>
      </section>
      <div className="kpis">
        <Kpi dark label={t('chgTot') + ' · ' + E.perLab(P)} value={fm(total) + ' DH'} small={<><Num>{rows.length}</Num> {t('mvt')}</>} />
        {byCat.slice(0, 3).map((o) => <Kpi key={o.k} label={t('cc_' + o.k)} value={fm(o.m) + ' DH'} small={<><Num>{o.n}</Num> {t('mvt')}</>} />)}
      </div>
      <section className="card"><h2><span>{t('tabChg')}</span> <Count n={rows.length} /></h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('date')}</th><th className="l">{t('cat')}</th><th className="l">{t('vehL')}</th><th className="l">{t('benefL')}</th><th className="l">{t('detail')}</th><th className="l">{t('modePay')}</th><th>{t('montant')}</th><th>{t('photoL')}</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.map((e) => (
              <tr key={e.id}>
                <td className="l"><Num>{E.dfr(e.date)}</Num></td>
                <td className="l"><Pill cls={e.cat === 'primeRem' ? 'po' : 'pa'}>{t('cc_' + e.cat)}</Pill></td>
                <td className="l">{e.veh}</td>
                <td className="l">{e.sid ? <><span className="idb">{e.sid}</span> {e.benef}</> : (e.benef || '—')}</td>
                <td className="l">{e.lib}</td><td className="l">{t('mp_' + e.mode)}</td>
                <td><b><Num>{fm(e.m)}</Num></b></td>
                <td><Photo src={e.photo} /></td>
                <td>{e.src === 'remorque'
                  ? <span className="note" style={{ margin: 0 }}>{t('chgAuto')}</span>
                  : <button className="x" type="button" aria-label={t('delMv')} onClick={() => { if (window.confirm(t('delMv') + ' ?')) { E.delChg(e.id); force(); } }}>×</button>}</td>
              </tr>
            )) : <EmptyRow cols={9} text={t('noM')} />}
          </tbody>
          <tfoot><tr><td className="l" colSpan={6}>{t('total')}</td><td><Num>{fm(total)}</Num></td><td colSpan={2}></td></tr></tfoot>
        </table></div>
      </section>
      <div className="cols2">
        <section className="card"><h2>{t('parVeh')}</h2>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('vehL')}</th><th>{t('mvt')}</th><th>{t('montant')}</th></tr></thead>
            <tbody>{byVeh.length ? byVeh.map((o) => <tr key={o.k}><td className="l">{o.k}</td><td><Num>{o.n}</Num></td><td><b><Num>{fm(o.m)}</Num></b></td></tr>) : <EmptyRow cols={3} />}</tbody>
          </table></div>
        </section>
        <section className="card"><h2>{t('primesCh')}</h2>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('chauffeurL')}</th><th>{t('voyages2')}</th><th>{t('montant')}</th></tr></thead>
            <tbody>{primes.length ? primes.map((o) => <tr key={o.k}><td className="l">{o.k}</td><td><Num>{o.n}</Num></td><td><b><Num>{fm(o.m)}</Num></b></td></tr>) : <EmptyRow cols={3} />}</tbody>
          </table></div>
        </section>
      </div>
    </div>
  );
}
