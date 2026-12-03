import { useState } from 'react';
import * as E from '../engine/engine.js';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, Count, Lk, useForce } from '../components/ui.jsx';
import { activityMap, inactifs, daysSince, waLink } from '../components/cliActivity.js';

Object.assign(E.I18N.fr, {
  inT: 'Clients qui n’achètent plus', inSub: 'Clients actifs sans aucune opération depuis', inJ: 'jours', inNone: 'Aucun client inactif sur cette durée. 👍',
  inLast: 'Dernière opération', inIl: 'il y a {n} j', inZone: 'Zone', inAppel: 'Appeler', inWa: 'WhatsApp',
  inNote: 'Basé sur les opérations où le client est nommé (crédits, vides, dépôt, ventes de bouteilles, fer9). Le gaz vendu en tournée sans nom de client n’est pas compté.',
  inWaMsg: 'Salam {n}, c’est GazToday. Vous avez besoin de gaz ? On vous livre aujourd’hui. Merci 🙏',
  acLast: 'Dernière opération', acN30: 'Opérations (30 j)', acJamais: 'jamais',
});
Object.assign(E.I18N.ar, {
  inT: 'الكليان اللي غبرو', inSub: 'كليان نشيطين ما دارو حتى عملية من', inJ: 'يوم', inNone: 'ما كاين حتى كليان غابر فـ هاد المدة. 👍',
  inLast: 'آخر عملية', inIl: 'هادي {n} يوم', inZone: 'الحومة', inAppel: 'عيط', inWa: 'واتساب',
  inNote: 'محسوب من العمليات اللي فيها سمية الكليان (الكريدي، الخاوي، الديبو، بيع البوطات، الفرق). الغاز المبيوع فـ الجولة بلا سمية ما كيتحسبش.',
  inWaMsg: 'السلام {n}، معاك GazToday. واش محتاج الغاز؟ نوصلوه ليك اليوم. شكرا 🙏',
  acLast: 'آخر عملية', acN30: 'العمليات (30 يوم)', acJamais: 'عمرو',
});

function Inactifs({ onOpen }) {
  const [j, setJ] = useState(21);
  const L = inactifs(j);
  return (
    <section className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>{t('inT')} <Count n={L.length} /></h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="note" style={{ margin: 0 }}>{t('inSub')}</span>
          <div className="seg">{[14, 21, 30, 60].map((n) => <button type="button" key={n} aria-pressed={j === n} onClick={() => setJ(n)}>{n} {t('inJ')}</button>)}</div>
        </div>
      </div>
      {L.length ? (
        <div className="scroll" style={{ marginTop: 12 }}><table>
          <thead><tr><th className="l">{t('idL')}</th><th className="l">{t('nomL')}</th><th className="l">{t('inLast')}</th><th>{t('soldeCr')}</th><th className="l">{t('telL')}</th></tr></thead>
          <tbody>
            {L.slice(0, 200).map(({ c, a, j: n }) => {
              const s = E.cliSummary(c), wa = waLink(c.tel, t('inWaMsg').replace('{n}', c.nom));
              return (
                <tr key={c.id}>
                  <td className="l"><span className="idb">{E.cliCode(c)}</span></td>
                  <td className="l"><Lk onClick={() => onOpen(c.id)}>{c.nom}</Lk></td>
                  <td className="l"><b style={{ color: n >= 45 ? 'var(--redt)' : n >= 30 ? 'light-dark(#B45F06,#FFB85C)' : 'inherit' }}>{t('inIl').replace('{n}', n)}</b> <small style={{ color: 'var(--mute)' }}><Num>{E.dfr(a.last)}</Num></small></td>
                  <td><Num>{fm(s.solde)}</Num></td>
                  <td className="l" style={{ whiteSpace: 'nowrap' }}>
                    {c.tel ? <><a className="cta tel" href={'tel:' + c.tel.replace(/\s/g, '')}>📞 {t('inAppel')}</a> {wa && <a className="cta wa" href={wa} target="_blank" rel="noopener noreferrer">💬 {t('inWa')}</a>}</> : <span style={{ color: 'var(--mute)' }}>—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      ) : <p className="note">{t('inNone')}</p>}
      <p className="note" style={{ marginBottom: 0 }}>{t('inNote')}</p>
    </section>
  );
}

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
  const [sel, setSel] = useState(() => { const v = sessionStorage.getItem('gt_open_client'); if (v) sessionStorage.removeItem('gt_open_client'); return v || ''; });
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
  const AM = activityMap(), ac = cur ? AM.get(cur.id) : null;
  const n30 = ac ? ac.dates.filter((d) => daysSince(d) <= 30).length : 0;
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
                {t('telL')} : {cur.tel ? <><a href={'tel:' + cur.tel.replace(/\s/g, '')}>{cur.tel}</a> {waLink(cur.tel) && <a className="cta wa" href={waLink(cur.tel)} target="_blank" rel="noopener noreferrer">💬 {t('inWa')}</a>}</> : '—'} · {t('adrL')} : {cur.adr || '—'}{cur.note ? ' · ' + cur.note : ''}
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
            {cs.amm > 0 && <Kpi label={t('amTot')} value={fm(cs.amm) + ' DH'} small={<><Num>{cs.amq}</Num> {t('qte').toLowerCase()}</>} />}
            <Kpi label={t('acLast')} value={ac && ac.last ? t('inIl').replace('{n}', daysSince(ac.last)) : t('acJamais')} small={ac && ac.last ? E.dfr(ac.last) : ''} color={ac && daysSince(ac.last) >= 21 ? 'var(--redt)' : undefined} />
            <Kpi label={t('acN30')} value={n30} />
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

      <Inactifs onOpen={(id) => { setSel(id); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />

      <section className="card"><h2><span>{t('tabCl')}</span> <Count n={shown.length} /></h2>
        <div className="scroll"><table className="cards-sm">
          <thead><tr><th className="l">{t('idL')}</th><th className="l">{t('nomL')}</th><th className="l">{t('telL')}</th><th>{t('soldeCr')}</th><th>{t('videsChez')}</th><th>{t('f9Tot')}</th><th>{t('amTot')}</th><th>{t('lastAct')}</th><th>{t('statut')}</th></tr></thead>
          <tbody>
            {shown.length ? shown.slice(0, 400).map(({ c, s }) => (
              <tr key={c.id} className={s.solde > 0.009 ? 'has-cr' : ''}>
                <td className="l c-id"><span className="idb">{E.cliCode(c)}</span></td>
                <td className="l c-nom"><Lk onClick={() => { setSel(c.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{c.nom}</Lk></td>
                <td className="l c-tel" data-l={t('telL')}>{c.tel ? <a href={'tel:' + c.tel.replace(/\s/g, '')} className="tel-l">{c.tel}</a> : ''}</td>
                <td data-l={t('soldeCr')}>{s.solde > 0.009 ? <span className="bdg r"><Num>{fm(s.solde)}</Num></span> : <Num>{fm(s.solde)}</Num>}</td>
                <td data-l={t('videsChez')}>{s.vtot ? <span className="bdg o"><Num>{s.vtot}</Num></span> : ''}</td>
                <td data-l={t('f9Tot')}>{s.f9 ? <Num>{fm(s.f9)}</Num> : ''}</td>
                <td data-l={t('amTot')}>{s.amm ? <Num>{fm(s.amm)}</Num> : ''}</td>
                <td data-l={t('lastAct')}>{s.last ? <Num>{E.dfr(s.last)}</Num> : '—'}</td>
                <td className="c-st">{c.actif === false ? <Pill cls="po">{t('inactifL')}</Pill> : <Pill cls="pr2">{t('actifL')}</Pill>}</td>
              </tr>
            )) : <EmptyRow cols={9} text={t('noC')} />}
          </tbody>
        </table></div>
      </section>

      {form && <ClientForm c={form === 'new' ? null : form} onDone={(id) => { setForm(null); if (id) setSel(id); force(); }} />}
    </div>
  );
}
