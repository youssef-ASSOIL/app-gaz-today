import { useState } from 'react';
import * as E from '../engine/engine.js';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, Count, Lk, useForce } from '../components/ui.jsx';

const KCLS = { crA: 'pa', crR: 'pr2', vd_laisse: 'pa', vd_recup: 'pr2', vd_pleine: 'po', f9: 'po', am: 'po' };

function ClientForm({ c, onDone }) {
  const [f, setF] = useState({ pref: c ? c.pref || '' : '', nom: c ? c.nom : '', tel: c ? c.tel : '', adr: c ? c.adr : '', note: c ? c.note : '', actif: c ? c.actif !== false : true });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: k === 'actif' ? e.target.checked : e.target.value });
  const save = () => {
    const r = c ? E.updateClient(c.id, f) : E.addClient(f);
    if (r.err) { setErr(r.err); return; }
    if (!c && f.actif === false) E.updateClient(r.c.id, { actif: false });
    E.toast(c ? t('saved') : t('cliCreated') + ' : ' + E.cliCode(r.c));
    onDone((r.c || c).id);
  };
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onDone(); }}>
      <div className="modal" role="dialog" aria-modal="true">
        <h2>{c ? t('editL') + ' — ' + E.cliCode(c) : t('addCli')}</h2>
        <div className="frm">
          <label className="f"><span>{t('nomL')}</span><input value={f.nom} onChange={set('nom')} autoFocus /></label>
          <label className="f"><span>{t('prefL')} ({t('codeCli')} : {(f.pref ? f.pref.toUpperCase() + '-' : '') + (c ? c.id : 'C…')})</span><input value={f.pref} onChange={set('pref')} maxLength={6} placeholder="IM" /></label>
          <label className="f"><span>{t('telL')}</span><input type="tel" value={f.tel} onChange={set('tel')} /></label>
          <label className="f"><span>{t('adrL')}</span><input value={f.adr} onChange={set('adr')} /></label>
          <label className="f"><span>{t('noteL')}</span><input value={f.note} onChange={set('note')} /></label>
        </div>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12, fontWeight: 600 }}>
          <input type="checkbox" checked={f.actif} onChange={set('actif')} style={{ width: 'auto' }} /> {t('actifL')}
        </label>
        {err && <p className="warn">{err}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14 }}>
          <Btn onClick={() => onDone()}>{t('cancel')}</Btn><Btn p onClick={save}>{t('saveL')}</Btn>
        </div>
      </div>
    </div>
  );
}

export default function Clients() {
  const force = useForce();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState('');
  const [form, setForm] = useState(null); // null | 'new' | client
  const [into, setInto] = useState('');
  const clients = E.getClients();
  const rows = clients.map((c) => ({ c, s: E.cliSummary(c) }));
  const k = E.ck(q), qd = q.replace(/\s/g, '');
  const shown = rows.filter(({ c }) => !k || E.ck(c.nom).includes(k) || E.cliCode(c).toLowerCase().replace(/-/g, '').includes(k.replace(/[-\s]/g, '')) || (qd && (c.tel || '').replace(/\s/g, '').includes(qd)) || (c.alias || []).some((a) => E.ck(a).includes(k)))
    .sort((a, b) => b.s.solde - a.s.solde || a.c.nom.localeCompare(b.c.nom));
  const tot = rows.reduce((a, { s }) => ({ deb: a.deb + (s.solde > 0.009 ? s.solde : 0), nd: a.nd + (s.solde > 0.009 ? 1 : 0), vd: a.vd + Math.max(0, s.vtot) }), { deb: 0, nd: 0, vd: 0 });
  const cur = E.cliById(sel);
  const cs = cur && E.cliSummary(cur);
  const H = cur ? E.cliHistory(cur) : [];
  const ty = (i) => E.typL(E.TYPES[i]);
  const merge = () => {
    const b = E.cliById(into);
    if (!b || !cur) return;
    if (!window.confirm(t('mergeConf').replace('{a}', cur.nom).replace('{b}', b.nom).replace('{id}', b.id))) return;
    E.mergeClients(cur.id, b.id); setSel(b.id); setInto(''); E.toast(t('mergeDone')); force();
  };

  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <label className="f" style={{ flex: '3 1 260px' }}><span>{t('client')}</span>
            <input type="search" placeholder={t('searchCli')} value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <Btn p onClick={() => setForm('new')}>{t('addCli')}</Btn>
          <Btn onClick={() => { const n = E.applyPrefixes(); if (n) E.updateClient(clients[0].id, {}); E.toast(t('prefDone') + ' : ' + n); force(); }}>{t('applyPref')}</Btn>
        </div>
        <p className="note">{t('regNote')}</p>
      </section>

      <div className="kpis">
        <Kpi label={t('tabCl')} value={clients.length} small={clients.filter((c) => c.actif !== false).length + ' ' + t('actifL').toLowerCase()} />
        <Kpi label={t('vKE')} value={tot.vd} />
        <Kpi dark label={t('kE')} value={fm(tot.deb) + ' DH'} small={<><Num>{tot.nd}</Num> {t('debs')}</>} />
      </div>

      {cur && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ margin: 0 }}><span className="idb">{E.cliCode(cur)}</span> {cur.nom} {cur.actif === false && <Pill cls="po">{t('inactifL')}</Pill>}</h2>
              <div className="note" style={{ margin: '6px 0 0' }}>
                {t('telL')} : {cur.tel || '—'} · {t('adrL')} : {cur.adr || '—'}{cur.note ? ' · ' + cur.note : ''}
                {(cur.alias || []).length > 0 && <> · {t('aliasL')} : {cur.alias.join(', ')}</>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Btn s onClick={() => setForm(cur)}>{t('editL')}</Btn>
              <Btn s onClick={() => E.openCr({ scope: 'client', cli: cur.nom })}>{t('printCli')}</Btn>
              <Btn s onClick={() => E.openRp('vides', { scope: 'client', cli: cur.nom })}>{t('vpBtn')}</Btn>
              <Btn s onClick={() => setSel('')}>{t('close')}</Btn>
            </div>
          </div>
          <div className="kpis" style={{ marginTop: 14 }}>
            <Kpi label={t('soldeCr')} value={fm(cs.solde) + ' DH'} color={cs.solde > 0.009 ? 'var(--redt)' : 'var(--green)'} small={<>{t('accorde')} <Num>{fm(cs.a)}</Num> · {t('recouvre')} <Num>{fm(cs.r)}</Num></>} />
            <Kpi label={t('videsChez')} value={cs.vtot} small={E.VTY.filter((i) => cs.vt[i]).map((i) => cs.vt[i] + ' × ' + ty(i)).join(' · ') || '—'} />
            <Kpi label={t('f9Tot')} value={fm(cs.f9) + ' DH'} small={<><Num>{cs.f9n}</Num> {t('mvt')}</>} />
            <Kpi label={t('amTot')} value={fm(cs.amm) + ' DH'} small={<><Num>{cs.amq}</Num> {t('qte').toLowerCase()}</>} />
          </div>
          <div className="fbar" style={{ marginTop: 14 }}>
            <label className="f" style={{ flex: '2 1 260px' }}><span>{t('mergeInto')}</span>
              <select value={into} onChange={(e) => setInto(e.target.value)}>
                <option value="">—</option>
                {clients.filter((c) => c.id !== cur.id).sort((a, b) => a.nom.localeCompare(b.nom)).map((c) => <option key={c.id} value={c.id}>{E.cliCode(c)} · {c.nom}</option>)}
              </select></label>
            <Btn onClick={merge} disabled={!into}>{t('mergeL')}</Btn>
          </div>
          <h3 style={{ margin: '16px 0 8px' }}>{t('histo')} <Count n={H.length} /></h3>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('date')}</th><th className="l">{t('nature')}</th><th className="l">{t('livreur')}</th><th className="l">{t('detail')}</th><th>{t('montant')}</th></tr></thead>
            <tbody>
              {H.length ? H.map((h, i) => (
                <tr key={i}>
                  <td className="l">{h.date ? <Num>{E.dfr(h.date)}</Num> : '—'}</td>
                  <td className="l"><Pill cls={KCLS[h.kind] || 'po'}>{t(h.kind)}</Pill></td>
                  <td className="l">{h.livreur || '—'}</td>
                  <td className="l"><Num>{h.detail}</Num></td>
                  <td>{h.m == null ? '' : <b style={{ color: h.kind === 'crA' ? 'var(--redt)' : h.kind === 'crR' ? 'var(--green)' : 'inherit' }}><Num>{fm(h.m)}</Num></b>}</td>
                </tr>
              )) : <EmptyRow cols={5} text={t('noM')} />}
            </tbody>
          </table></div>
        </section>
      )}

      <section className="card"><h2><span>{t('tabCl')}</span> <Count n={shown.length} /></h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('idL')}</th><th className="l">{t('nomL')}</th><th className="l">{t('telL')}</th><th>{t('soldeCr')}</th><th>{t('videsChez')}</th><th>{t('f9Tot')}</th><th>{t('amTot')}</th><th>{t('lastAct')}</th><th>{t('statut')}</th></tr></thead>
          <tbody>
            {shown.length ? shown.slice(0, 400).map(({ c, s }) => (
              <tr key={c.id}>
                <td className="l"><span className="idb">{E.cliCode(c)}</span></td>
                <td className="l"><Lk onClick={() => { setSel(c.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{c.nom}</Lk></td>
                <td className="l">{c.tel || ''}</td>
                <td><b style={{ color: s.solde > 0.009 ? 'var(--redt)' : 'inherit' }}><Num>{fm(s.solde)}</Num></b></td>
                <td>{s.vtot ? <Num>{s.vtot}</Num> : ''}</td>
                <td>{s.f9 ? <Num>{fm(s.f9)}</Num> : ''}</td>
                <td>{s.amm ? <Num>{fm(s.amm)}</Num> : ''}</td>
                <td>{s.last ? <Num>{E.dfr(s.last)}</Num> : '—'}</td>
                <td>{c.actif === false ? <Pill cls="po">{t('inactifL')}</Pill> : <Pill cls="pr2">{t('actifL')}</Pill>}</td>
              </tr>
            )) : <EmptyRow cols={9} text={t('noC')} />}
          </tbody>
        </table></div>
      </section>

      {form && <ClientForm c={form === 'new' ? null : form} onDone={(id) => { setForm(null); if (id) setSel(id); force(); }} />}
    </div>
  );
}
