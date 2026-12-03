import { useState } from 'react';
import * as E from '../engine/engine.js';
import { Avatar } from '../components/Visual.jsx';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, Count, Lk, useForce, PeriodFilter } from '../components/ui.jsx';

const P = { per: 'mois', jour: new Date().toISOString().slice(0, 10), mois: new Date().toISOString().slice(0, 7), annee: String(new Date().getFullYear()) };
const inP2 = (d) => P.per === 'tout' || (P.per === 'jour' ? d === P.jour : P.per === 'mois' ? String(d).startsWith(P.mois) : String(d).startsWith(P.annee));
const virGz = (s) => E.getJournal().filter((tr) => inP2(tr.date)).reduce((a, tr) => a + (tr.virs || []).filter((x) => x.vt === 'gz' && x.sid === s.id).reduce((b, x) => b + E.num(x.m), 0), 0);
const primes = (s) => E.getChgs().filter((e) => e.sid === s.id && inP2(e.date)).reduce((a, e) => a + e.m, 0);
const ecStyle = (v) => ({ color: Math.abs(v) < 0.01 ? 'var(--green)' : v < 0 ? 'var(--redt)' : 'inherit' });

function StaffForm({ s, onDone }) {
  const [f, setF] = useState({ camion: s ? s.camion || '' : '', pref: s ? s.pref || '' : '', nom: s ? s.nom : '', role: s ? s.role : 'livreur', tel: s ? s.tel : '', cin: s ? s.cin : '', actif: s ? s.actif !== false : true });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: k === 'actif' ? e.target.checked : e.target.value });
  const save = () => {
    const r = s ? E.updateStaff(s.id, f) : E.addStaff(f);
    if (r.err) { setErr(r.err); return; }
    if (!s && f.actif === false) E.updateStaff(r.s.id, { actif: false });
    E.toast(t('saved') + ' : ' + (r.s || s).id);
    onDone((r.s || s).id);
  };
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onDone(); }}>
      <div className="modal" role="dialog" aria-modal="true">
        <h2>{s ? t('editL') + ' — ' + s.id : t('addSt')}</h2>
        <div className="frm">
          <label className="f"><span>{t('nomL')}</span><input value={f.nom} onChange={set('nom')} autoFocus /></label>
          <label className="f"><span>{t('roleL')}</span>
            <select value={f.role} onChange={set('role')}>{E.ROLES.map((r) => <option key={r} value={r}>{t('ro_' + r)}</option>)}</select></label>
          <label className="f"><span>{t('telL')}</span><input type="tel" value={f.tel} onChange={set('tel')} /></label>
          <label className="f"><span>{t('cinL')}</span><input value={f.cin} onChange={set('cin')} /></label>
          <label className="f"><span>{t('camAttr')}</span>
            <select value={f.camion} onChange={set('camion')}><option value="">—</option>{E.CAMIONS.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          <label className="f"><span>{t('prefStL')}</span><input value={f.pref} onChange={set('pref')} maxLength={6} placeholder="IM" /></label>
        </div>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12, fontWeight: 600 }}>
          <input type="checkbox" checked={f.actif} onChange={set('actif')} style={{ width: 'auto' }} /> {t('actifL')}
        </label>
        <p className="note">{t('prefNote')} {t('camNote')}</p>
        {err && <p className="warn">{err}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14 }}>
          <Btn onClick={() => onDone()}>{t('cancel')}</Btn><Btn p onClick={save}>{t('saveL')}</Btn>
        </div>
      </div>
    </div>
  );
}

export default function Personnel({ setCur }) {
  const force = useForce();
  const [sel, setSel] = useState(() => { const v = sessionStorage.getItem('gt_open_staff'); if (v) sessionStorage.removeItem('gt_open_staff'); return v || ''; });
  const [form, setForm] = useState(null);
  const [into, setInto] = useState('');
  const staff = E.getStaff();
  const rows = staff.map((s) => ({ s, o: { ...E.stSummary(s, P), vg: virGz(s), pr: primes(s) } })).sort((a, b) => (b.s.actif !== false) - (a.s.actif !== false) || b.o.gaz - a.o.gaz || a.s.nom.localeCompare(b.s.nom));
  const T = rows.reduce((a, { o }) => ({ n: a.n + o.n, gaz: a.gaz + o.gaz, manque: a.manque + o.manque, av: a.av + o.avances }), { n: 0, gaz: 0, manque: 0, av: 0 });
  const cur = E.stById(sel);
  const co = cur && rows.find((r) => r.s.id === cur.id).o;
  const pl = E.perLab(P);
  const merge = () => {
    const b = E.stById(into);
    if (!b || !cur) return;
    if (!window.confirm(t('mergeConf').replace('{a}', cur.nom).replace('{b}', b.nom).replace('{id}', b.id))) return;
    E.mergeStaff(cur.id, b.id); setSel(b.id); setInto(''); E.toast(t('mergeDone')); force();
  };

  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <PeriodFilter P={P} onChange={force} />
          <Btn p onClick={() => setForm('new')}>{t('addSt')}</Btn>
        </div>
        <p className="note">{t('stNote')}</p>
      </section>

      <div className="kpis">
        <Kpi label={t('tabPe')} value={staff.filter((s) => s.actif !== false).length} small={t('actifL').toLowerCase()} />
        <Kpi label={t('nbTours') + ' · ' + pl} value={T.n} />
        <Kpi label={t('ventesGaz') + ' · ' + pl} value={fm(T.gaz) + ' DH'} />
        <Kpi dark label={t('manqueTot') + ' · ' + pl} value={fm(T.manque) + ' DH'} small={<>{t('avances')} <Num>{fm(T.av)}</Num></>} />
      </div>

      {cur && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ margin: 0 }}><span className="idb">{cur.id}</span> {cur.nom} <Pill cls="po">{t('ro_' + cur.role)}</Pill> {cur.actif === false && <Pill cls="pa">{t('inactifL')}</Pill>}</h2>
              <div className="note" style={{ margin: '6px 0 0' }}>{t('telL')} : {cur.tel || '—'} · {t('cinL')} : {cur.cin || '—'}{cur.camion ? ' · ' + t('camAttr') + ' : ' + cur.camion : ''}{(cur.alias || []).length > 0 && <> · {t('aliasL')} : {cur.alias.join(', ')}</>}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Btn s onClick={() => setForm(cur)}>{t('editL')}</Btn>
              <Btn s onClick={() => setSel('')}>{t('close')}</Btn>
            </div>
          </div>
          <div className="kpis" style={{ marginTop: 14 }}>
            <Kpi label={t('nbTours') + ' · ' + pl} value={co.n} small={<><Num>{co.vendu}</Num> {t('vendu').toLowerCase()}</>} />
            <Kpi label={t('netTot')} value={fm(co.net) + ' DH'} small={<>{t('verseTot')} <Num>{fm(co.verse)}</Num></>} />
            <Kpi label={t('manqueTot')} value={fm(co.manque) + ' DH'} color={co.manque > 0.009 ? 'var(--redt)' : 'var(--green)'} small={<>{t('excesTot')} <Num>{fm(co.exces)}</Num> · {t('ecart')} <Num>{fm(co.ecart)}</Num></>} />
            <Kpi label={t('virGzTot')} value={fm(co.vg) + ' DH'} />
            <Kpi label={t('primeTot')} value={fm(co.pr) + ' DH'} />
            <Kpi label={t('avances')} value={fm(co.avances) + ' DH'} small={<>{t('crAcc')} <Num>{fm(co.crA)}</Num> · {t('crRec')} <Num>{fm(co.crR)}</Num></>} />
          </div>
          <div className="fbar" style={{ marginTop: 14 }}>
            <label className="f" style={{ flex: '2 1 260px' }}><span>{t('mergeIntoSt')}</span>
              <select value={into} onChange={(e) => setInto(e.target.value)}>
                <option value="">—</option>
                {staff.filter((s) => s.id !== cur.id).map((s) => <option key={s.id} value={s.id}>{s.id} · {s.nom}</option>)}
              </select></label>
            <Btn onClick={merge} disabled={!into}>{t('mergeL')}</Btn>
          </div>
          <h3 style={{ margin: '16px 0 8px' }}>{t('nbTours')} <Count n={co.tours.length} /></h3>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('date')}</th><th className="l">{t('camion')}</th><th>{t('ventesGaz')}</th><th>{t('netTot')}</th><th>{t('verseTot')}</th><th>{t('ecart')}</th><th></th></tr></thead>
            <tbody>
              {co.tours.length ? co.tours.map((x) => (
                <tr key={x.id}>
                  <td className="l"><Num>{E.dfr(x.date)}</Num></td><td className="l">{x.camion}</td>
                  <td><Num>{fm(x.gaz)}</Num></td><td><b><Num>{fm(x.net)}</Num></b></td><td><Num>{fm(x.verse)}</Num></td>
                  <td style={ecStyle(x.ecart)}><b><Num>{fm(x.ecart)}</Num></b></td>
                  <td><Lk onClick={() => { const tt = E.getJournal().find((j) => j.id === x.id); if (tt) { setCur(JSON.parse(JSON.stringify(tt))); location.hash = 'tournee'; } }}>{t('fiche')}</Lk></td>
                </tr>
              )) : <EmptyRow cols={7} text={t('noJ')} />}
            </tbody>
          </table></div>
        </section>
      )}

      <section className="card"><h2><span>{t('tabPe')}</span> <Count n={staff.length} /></h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('idL')}</th><th className="l">{t('nomL')}</th><th className="l">{t('roleL')}</th><th className="l">{t('telL')}</th><th>{t('nbTours')}</th><th>{t('ventesGaz')}</th><th>{t('netTot')}</th><th>{t('verseTot')}</th><th>{t('ecart')}</th><th>{t('avances')}</th><th>{t('virGzTot')}</th><th>{t('primeTot')}</th><th>{t('statut')}</th></tr></thead>
          <tbody>
            {rows.length ? rows.map(({ s, o }) => (
              <tr key={s.id}>
                <td className="l"><span className="idb">{s.id}</span></td>
                <td className="l"><span className="wav"><Avatar nom={s.nom} size={28} /><Lk onClick={() => { setSel(s.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{s.nom}</Lk></span></td>
                <td className="l">{t('ro_' + s.role)}{s.pref ? <> · <span className="idb">{s.pref}</span></> : null}{s.camion ? <div className="note" style={{ margin: 0 }}>{s.camion}</div> : null}</td><td className="l">{s.tel || ''}</td>
                <td><Num>{o.n}</Num></td><td><Num>{fm(o.gaz)}</Num></td><td><Num>{fm(o.net)}</Num></td><td><Num>{fm(o.verse)}</Num></td>
                <td style={ecStyle(o.ecart)}><b><Num>{fm(o.ecart)}</Num></b></td>
                <td><Num>{fm(o.avances)}</Num></td>
                <td><Num>{fm(o.vg)}</Num></td>
                <td><Num>{fm(o.pr)}</Num></td>
                <td>{s.actif === false ? <Pill cls="pa">{t('inactifL')}</Pill> : <Pill cls="pr2">{t('actifL')}</Pill>}</td>
              </tr>
            )) : <EmptyRow cols={13} />}
          </tbody>
        </table></div>
      </section>

      {form && <StaffForm s={form === 'new' ? null : form} onDone={(id) => { setForm(null); if (id) setSel(id); force(); }} />}
    </div>
  );
}
