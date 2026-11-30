import { useState } from 'react';
import * as E from '../engine/engine.js';
import { uploadFile } from '../api.js';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, Count, Lk, useForce } from '../components/ui.jsx';
import { Photo } from '../components/PayForm.jsx';
import Icon from '../components/Icon.jsx';

const today = () => new Date().toISOString().slice(0, 10);
const SCLS = { payee: 'pr2', partielle: 'po', due: 'pa' };

function Modal({ title, children, onClose }) {
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" style={{ maxWidth: 820 }}><h2>{title}</h2>{children}</div>
    </div>
  );
}

function Files({ files, setFiles }) {
  const [busy, setBusy] = useState('');
  const pick = async (e) => {
    const list = [...(e.target.files || [])]; e.target.value = '';
    for (const file of list) {
      setBusy(t('photoUp'));
      const r = await uploadFile(file);
      setBusy(r.local ? t('photoErr') : '');
      setFiles((fs) => [...fs, r.url]);
    }
  };
  return (
    <div className="files" style={{ marginTop: 12 }}>
      <label className="btn s" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }}><Icon name="clip" size={16} /> {t('addFile')}
        <input type="file" accept="image/*,application/pdf" multiple onChange={pick} style={{ display: 'none' }} /></label>
      {files.map((u, i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Photo src={u} size={52} />
          <button type="button" className="x" aria-label={t('delPhoto')} onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))}>×</button>
        </span>
      ))}
      {busy && <span className="note" style={{ margin: 0 }}>{busy}</span>}
    </div>
  );
}

function FourForm({ f0, onDone }) {
  const [f, setF] = useState({ nom: '', act: 'pieces', tel: '', adr: '', ice: '', code: '', note: '', ...(f0 || {}) });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = () => { const r = f0 ? E.updFour(f0.id, f) : E.addFour(f); if (r.err) return setErr(r.err); E.toast(t('saved') + ' : ' + r.f.id); onDone(r.f.id); };
  return (
    <Modal title={f0 ? t('editL') + ' — ' + f0.id : t('addFour')} onClose={() => onDone()}>
      <div className="frm">
        <label className="f"><span>{t('nomL')}</span><input value={f.nom} onChange={set('nom')} autoFocus /></label>
        <label className="f"><span>{t('actL')}</span><select value={f.act} onChange={set('act')}>{E.FOUR_ACT.map((a) => <option key={a} value={a}>{t('fa_' + a)}</option>)}</select></label>
        <label className="f"><span>{t('telL')}</span><input type="tel" value={f.tel} onChange={set('tel')} /></label>
        <label className="f"><span>{t('adrL')}</span><input value={f.adr} onChange={set('adr')} /></label>
        <label className="f"><span>{t('iceL')}</span><input value={f.ice} onChange={set('ice')} inputMode="numeric" /></label>
        <label className="f"><span>{t('codeChez')}</span><input value={f.code} onChange={set('code')} /></label>
        <label className="f" style={{ gridColumn: '1/-1' }}><span>{t('noteL')}</span><input value={f.note} onChange={set('note')} /></label>
      </div>
      {err && <p className="warn">{err}</p>}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14 }}><Btn onClick={() => onDone()}>{t('cancel')}</Btn><Btn p onClick={save}>{t('saveL')}</Btn></div>
    </Modal>
  );
}

function FacForm({ fid, fac, onDone }) {
  const [f, setF] = useState(() => fac ? { ...fac, lignes: fac.lignes.map((l) => ({ ...l })), tvaP: String(fac.tvaP), frais: fac.frais ? String(fac.frais) : '', ttc: '' }
    : { fid, date: today(), num: '', bl: '', veh: '', lignes: [{ code: '', des: '', q: '1', pu: '' }], tvaP: '20', ttcMode: false, frais: '', fraisLib: '', ttc: '', ech: '', note: '' });
  const [files, setFiles] = useState(fac ? fac.files || [] : []);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: k === 'ttcMode' ? e.target.checked : e.target.value });
  const setL = (i, k, v) => setF({ ...f, lignes: f.lignes.map((l, j) => (j === i ? { ...l, [k]: v } : l)) });
  const C = E.facCalc(f);
  const save = () => {
    const net = f.ttc !== '' ? E.num(f.ttc) : C.net;
    if (!(net > 0)) return setErr(t('montReq'));
    const x = E.saveFac({ ...f, files, ttc: net });
    if (!fac && E.num(f.payNow) > 0) E.savePay({ fid: x.fid, date: x.date, m: E.num(f.payNow), mode: f.payMode || 'esp', fac: x.id, caisse: (f.payMode || 'esp') === 'esp' ? f.payCaisse !== false : !!f.payCaisse, ref: '', banque: '', note: '' });
    E.toast(t('facSaved')); onDone();
  };
  return (
    <Modal title={t('facturesL') + (f.num ? ' N° ' + f.num : '')} onClose={() => onDone()}>
      <div className="frm">
        <label className="f"><span>{t('date')}</span><input type="date" value={f.date} onChange={set('date')} /></label>
        <label className="f"><span>{t('numFac')}</span><input value={f.num} onChange={set('num')} /></label>
        <label className="f"><span>{t('blL')}</span><input value={f.bl} onChange={set('bl')} /></label>
        <label className="f"><span>{t('vehL')}</span><input list="vehList" value={f.veh} onChange={set('veh')} placeholder="Dépôt, 10194-A-18…" />
          <datalist id="vehList">{E.chgVehicules().map((v) => <option key={v} value={v} />)}</datalist></label>
        <label className="f"><span>{t('echL')}</span><input type="date" value={f.ech} onChange={set('ech')} /></label>
      </div>
      <div className="scroll" style={{ marginTop: 12 }}><table>
        <thead><tr><th className="l">{t('codeL')}</th><th className="l">{t('desL')}</th><th>{t('qte')}</th><th>{t('puL')}{f.ttcMode ? ' TTC' : ' HT'}</th><th>{t('montant')}</th><th></th></tr></thead>
        <tbody>{f.lignes.map((l, i) => (
          <tr key={i}>
            <td><input value={l.code} onChange={(e) => setL(i, 'code', e.target.value)} style={{ minWidth: 90 }} /></td>
            <td><input value={l.des} onChange={(e) => setL(i, 'des', e.target.value)} style={{ minWidth: 220 }} /></td>
            <td><input type="number" min="0" step="0.0001" value={l.q} onChange={(e) => setL(i, 'q', e.target.value)} style={{ width: 90 }} /></td>
            <td><input type="number" min="0" step="0.001" value={l.pu} onChange={(e) => setL(i, 'pu', e.target.value)} style={{ width: 100 }} /></td>
            <td><Num>{fm(E.num(l.q) * E.num(l.pu))}</Num></td>
            <td><button type="button" className="x" aria-label="×" onClick={() => setF({ ...f, lignes: f.lignes.filter((_, j) => j !== i) })}>×</button></td>
          </tr>
        ))}</tbody>
      </table></div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
        <Btn s onClick={() => setF({ ...f, lignes: [...f.lignes, { code: '', des: '', q: '1', pu: '' }] })}>{t('addLigne')}</Btn>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 600 }}>
          <input type="checkbox" checked={!!f.ttcMode} onChange={set('ttcMode')} style={{ width: 'auto' }} /> {t('prixTTCq')}</label>
      </div>
      <div className="frm" style={{ marginTop: 12 }}>
        <label className="f"><span>{t('tvaL')}</span><input type="number" min="0" step="0.01" value={f.tvaP} onChange={set('tvaP')} /></label>
        <label className="f"><span>{t('fraisL')}</span><input type="number" min="0" step="0.01" value={f.frais} onChange={set('frais')} /></label>
        <label className="f"><span>{t('fraisLibL')}</span><input value={f.fraisLib} onChange={set('fraisLib')} placeholder="Taxe, droits, timbre…" /></label>
      </div>
      <div className="depsum">
        <span>{t('htL')} : <b className="num">{fm(C.ht)}</b></span>
        <span>{t('tvaMt')} : <b className="num">{fm(C.tvaM)}</b></span>
        <span>{t('ttcAvant')} : <b className="num">{fm(C.ttc0)}</b></span>
        {C.frais > 0 && <span>+ {t('fraisL').replace(' (DH)', '')} : <b className="num">{fm(C.frais)}</b></span>}
      </div>
      <label className="f" style={{ marginTop: 12, maxWidth: 320 }}><span>{t('netPayer')} (DH)</span>
        <input type="number" min="0" step="0.01" value={f.ttc} placeholder={fm(C.net) + ' — ' + t('netAuto')} onChange={set('ttc')} /></label>
      {!fac && (
        <div className="frm" style={{ marginTop: 12, background: '#E6F5EC', borderRadius: 12, padding: 10 }}>
          <label className="f"><span>{t('payNowL')}</span><input type="number" min="0" step="0.01" value={f.payNow || ''} onChange={set('payNow')} placeholder="0" /></label>
          <label className="f"><span>{t('modePay')}</span><select value={f.payMode || 'esp'} onChange={(e) => setF({ ...f, payMode: e.target.value, payCaisse: e.target.value === 'esp' })}>{['esp', 'chq', 'vir', 'eff'].map((m) => <option key={m} value={m}>{t('mp_' + m)}</option>)}</select></label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 600, gridColumn: '1/-1' }}><input type="checkbox" checked={f.payCaisse !== undefined ? !!f.payCaisse : (f.payMode || 'esp') === 'esp'} onChange={(e) => setF({ ...f, payCaisse: e.target.checked })} style={{ width: 'auto' }} /> {t('caisseL')}</label>
        </div>
      )}
      <div className="note" style={{ margin: '12px 0 0', fontWeight: 700 }}>{t('fichiersL')}</div>
      <Files files={files} setFiles={setFiles} />
      <label className="f" style={{ marginTop: 12 }}><span>{t('noteL')}</span><input value={f.note} onChange={set('note')} /></label>
      {err && <p className="warn">{err}</p>}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', marginTop: 16, flexWrap: 'wrap' }}>
        <div>{fac && <Btn onClick={() => { if (window.confirm(t('delMv') + ' ?')) { E.delFac(fac.id); onDone(); } }}>{t('delMv')}</Btn>}</div>
        <div style={{ display: 'flex', gap: 10 }}><Btn onClick={() => onDone()}>{t('cancel')}</Btn><Btn p onClick={save}>{t('saveL')}</Btn></div>
      </div>
    </Modal>
  );
}

function PayFormF({ fid, pay, facs, init, onDone }) {
  const [f, setF] = useState(() => pay ? { ...pay } : { fid, date: today(), m: '', mode: 'esp', ref: '', banque: '', fac: '', caisse: true, note: '', ...(init || {}) });
  const [files, setFiles] = useState(pay ? pay.files || [] : []);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: k === 'caisse' ? e.target.checked : k === 'm' ? e.target.value.replace(/-/g, '') : e.target.value, ...(k === 'mode' && !pay ? { caisse: e.target.value === 'esp' } : {}) });
  const save = () => { if (!(E.num(f.m) > 0)) return setErr(t('montReq')); E.savePay({ ...f, files }); E.toast(t('paySaved')); onDone(); };
  return (
    <Modal title={t('paiementsL')} onClose={() => onDone()}>
      <div className="frm">
        <label className="f"><span>{t('date')}</span><input type="date" value={f.date} onChange={set('date')} /></label>
        <label className="f"><span>{t('montant')} (DH)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={f.m} onChange={set('m')} autoFocus /></label>
        <label className="f"><span>{t('modePay')}</span><select value={f.mode} onChange={set('mode')}>{['esp', 'chq', 'vir', 'eff'].map((m) => <option key={m} value={m}>{t('mp_' + m)}</option>)}</select></label>
        <label className="f"><span>{t('banqueL')}</span><input value={f.banque} onChange={set('banque')} /></label>
        <label className="f"><span>{t('refPay')}</span><input value={f.ref} onChange={set('ref')} /></label>
        <label className="f"><span>{t('facLiee')}</span>
          <select value={f.fac} onChange={set('fac')}><option value="">—</option>{facs.map((x) => <option key={x.id} value={x.id}>{E.dfr(x.date)} · N° {x.num || '—'} · {fm(x.ttc)}</option>)}</select></label>
      </div>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12, fontWeight: 600 }}>
        <input type="checkbox" checked={f.caisse} onChange={set('caisse')} style={{ width: 'auto' }} /> {t('caisseL')}
      </label>
      <Files files={files} setFiles={setFiles} />
      {err && <p className="warn">{err}</p>}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', marginTop: 16, flexWrap: 'wrap' }}>
        <div>{pay && <Btn onClick={() => { if (window.confirm(t('delMv') + ' ?')) { E.delPay(pay.id); onDone(); } }}>{t('delMv')}</Btn>}</div>
        <div style={{ display: 'flex', gap: 10 }}><Btn onClick={() => onDone()}>{t('cancel')}</Btn><Btn p onClick={save}>{t('saveL')}</Btn></div>
      </div>
    </Modal>
  );
}

Object.assign(E.I18N.fr, { payNowL: 'Payé maintenant (DH)', payerL: 'Payer' });
Object.assign(E.I18N.ar, { payNowL: 'المؤدى الآن (درهم)', payerL: 'أداء' });

export default function Fournisseurs() {
  const force = useForce();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState('');
  const [modal, setModal] = useState(null);
  const fours = E.getFours();
  const rows = fours.map((f) => ({ f, a: E.fourAcc(f.id) }));
  const k = E.ck(q);
  const shown = rows.filter(({ f }) => !k || E.ck(f.nom).includes(k) || f.id.toLowerCase().includes(k) || (f.tel || '').includes(q.trim())).sort((x, y) => y.a.solde - x.a.solde);
  const dette = rows.reduce((s, { a }) => s + Math.max(0, a.solde), 0);
  const cur = E.fById(sel), A = cur && E.fourAcc(cur.id);
  const done = (id) => { setModal(null); if (typeof id === 'string') setSel(id); force(); };
  const byVeh = new Map();
  if (A) A.facs.forEach((x) => { const o = byVeh.get(x.veh) || { veh: x.veh || '—', n: 0, m: 0, des: [] }; o.n++; o.m += x.ttc; x.lignes.forEach((l) => l.des && o.des.push(l.des)); byVeh.set(x.veh, o); });

  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar">
          <label className="f" style={{ flex: '3 1 260px' }}><span>{t('tabFour')}</span><input type="search" placeholder={t('searchCli')} value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <Btn p onClick={() => setModal({ k: 'four' })}>{t('addFour')}</Btn>
        </div>
        <p className="note">{t('fourNote')}</p>
      </section>
      <div className="kpis">
        <Kpi label={t('tabFour')} value={fours.length} />
        <Kpi label={t('facturesL')} value={fm(rows.reduce((s, { a }) => s + a.tot, 0)) + ' DH'} small={<><Num>{E.getFfacs().length}</Num> {t('facturesL').toLowerCase()}</>} />
        <Kpi label={t('dejaPaye')} value={fm(rows.reduce((s, { a }) => s + a.pay, 0)) + ' DH'} color="var(--green)" />
        <Kpi dark label={t('fourDette')} value={fm(dette) + ' DH'} />
      </div>

      {cur && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ margin: 0 }}><span className="idb">{cur.id}</span> {cur.nom} <Pill cls="po">{t('fa_' + cur.act)}</Pill></h2>
              <div className="note" style={{ margin: '6px 0 0' }}>
                {t('telL')} : {cur.tel || '—'} · {t('adrL')} : {cur.adr || '—'}{cur.ice ? ' · ICE ' + cur.ice : ''}{cur.code ? ' · ' + t('codeChez') + ' : ' + cur.code : ''}{cur.note ? ' · ' + cur.note : ''}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Btn p onClick={() => setModal({ k: 'fac' })}>{t('addFac')}</Btn>
              <Btn p onClick={() => setModal({ k: 'pay' })}>{t('addPay')}</Btn>
              <Btn s onClick={() => setModal({ k: 'four', f: cur })}>{t('editL')}</Btn>
              <Btn s onClick={() => setSel('')}>{t('close')}</Btn>
            </div>
          </div>
          <div className="kpis" style={{ marginTop: 14 }}>
            <Kpi label={t('facturesL')} value={fm(A.tot) + ' DH'} small={<><Num>{A.facs.length}</Num></>} />
            <Kpi label={t('dejaPaye')} value={fm(A.pay) + ' DH'} color="var(--green)" small={<><Num>{A.pays.length}</Num> {t('paiementsL').toLowerCase()}</>} />
            <Kpi label={A.solde < 0 ? t('avanceF') : t('resteDu')} value={fm(Math.abs(A.solde)) + ' DH'} color={A.solde > 0.009 ? 'var(--redt)' : 'var(--green)'} />
            <Kpi label={t('lastAct')} value={A.last ? E.dfr(A.last) : '—'} />
          </div>
          <h3 style={{ margin: '16px 0 8px' }}>{t('facturesL')} <Count n={A.facs.length} /></h3>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('date')}</th><th className="l">{t('numFac')}</th><th className="l">{t('vehL')}</th><th className="l">{t('desL')}</th><th>{t('ttcL')}</th><th>{t('dejaPaye')}</th><th>{t('resteDu')}</th><th>{t('statut')}</th><th>{t('fichiersL')}</th><th></th></tr></thead>
            <tbody>
              {A.facs.length ? A.facs.map((x) => (
                <tr key={x.id}>
                  <td className="l"><Num>{E.dfr(x.date)}</Num></td><td className="l"><Num>{x.num || '—'}</Num>{x.bl ? <div className="note" style={{ margin: 0 }}>BL {x.bl}</div> : null}</td><td className="l">{x.veh || '—'}</td>
                  <td className="l" style={{ maxWidth: 320, minWidth: 200, whiteSpace: 'normal' }}>{x.lignes.map((l) => (l.q && l.q !== 1 ? l.q + ' × ' : '') + l.des).filter(Boolean).join(' · ') || x.note || '—'}</td>
                  <td><b><Num>{fm(x.ttc)}</Num></b></td><td><Num>{fm(x.paye)}</Num></td>
                  <td><b style={{ color: x.reste > 0.009 ? 'var(--redt)' : 'inherit' }}><Num>{fm(x.reste)}</Num></b></td>
                  <td><Pill cls={SCLS[x.st]}>{t('fs_' + x.st)}</Pill></td>
                  <td><div className="files">{(x.files || []).map((u, i) => <Photo key={i} src={u} size={36} />)}</div></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{x.reste > 0.009 && <><Btn s p onClick={() => setModal({ k: 'pay', init: { fac: x.id, m: String(Math.round(x.reste * 100) / 100) } })}>{t('payerL')}</Btn>{' '}</>}<Lk onClick={() => setModal({ k: 'fac', fac: x })}>{t('editL')}</Lk></td>
                </tr>
              )) : <EmptyRow cols={10} text={t('noM')} />}
            </tbody>
          </table></div>
          <div className="cols2" style={{ marginTop: 16 }}>
            <div>
              <h3 style={{ margin: '0 0 8px' }}>{t('paiementsL')} <Count n={A.pays.length} /></h3>
              <div className="scroll"><table>
                <thead><tr><th className="l">{t('date')}</th><th className="l">{t('modePay')}</th><th className="l">{t('refPay')}</th><th>{t('montant')}</th><th></th><th></th></tr></thead>
                <tbody>
                  {A.pays.length ? A.pays.map((p) => (
                    <tr key={p.id}>
                      <td className="l"><Num>{E.dfr(p.date)}</Num></td><td className="l">{t('mp_' + p.mode)}{p.caisse ? ' · ' + t('tabChg') : ''}</td>
                      <td className="l">{[p.banque, p.ref].filter(Boolean).join(' · ')}</td>
                      <td><b><Num>{fm(p.m)}</Num></b></td>
                      <td><div className="files">{(p.files || []).map((u, i) => <Photo key={i} src={u} size={32} />)}</div></td>
                      <td><Lk onClick={() => setModal({ k: 'pay', pay: p })}>{t('editL')}</Lk></td>
                    </tr>
                  )) : <EmptyRow cols={6} text={t('noM')} />}
                </tbody>
              </table></div>
            </div>
            <div>
              <h3 style={{ margin: '0 0 8px' }}>{t('piecesVeh')}</h3>
              <div className="scroll"><table>
                <thead><tr><th className="l">{t('vehL')}</th><th>{t('facturesL')}</th><th>{t('montant')}</th><th className="l">{t('desL')}</th></tr></thead>
                <tbody>
                  {byVeh.size ? [...byVeh.values()].sort((a, b) => b.m - a.m).map((o) => (
                    <tr key={o.veh}><td className="l">{o.veh}</td><td><Num>{o.n}</Num></td><td><b><Num>{fm(o.m)}</Num></b></td><td className="l" style={{ maxWidth: 260, minWidth: 160, whiteSpace: 'normal' }}>{[...new Set(o.des)].join(' · ')}</td></tr>
                  )) : <EmptyRow cols={4} />}
                </tbody>
              </table></div>
            </div>
          </div>
        </section>
      )}

      <section className="card"><h2><span>{t('tabFour')}</span> <Count n={shown.length} /></h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('idL')}</th><th className="l">{t('nomL')}</th><th className="l">{t('actL')}</th><th className="l">{t('telL')}</th><th>{t('facturesL')}</th><th>{t('dejaPaye')}</th><th>{t('resteDu')}</th><th>{t('lastAct')}</th></tr></thead>
          <tbody>
            {shown.length ? shown.map(({ f, a }) => (
              <tr key={f.id}>
                <td className="l"><span className="idb">{f.id}</span></td>
                <td className="l"><Lk onClick={() => { setSel(f.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{f.nom}</Lk></td>
                <td className="l">{t('fa_' + f.act)}</td><td className="l">{f.tel || ''}</td>
                <td><Num>{fm(a.tot)}</Num></td><td><Num>{fm(a.pay)}</Num></td>
                <td><b style={{ color: a.solde > 0.009 ? 'var(--redt)' : 'inherit' }}><Num>{fm(a.solde)}</Num></b></td>
                <td>{a.last ? <Num>{E.dfr(a.last)}</Num> : '—'}</td>
              </tr>
            )) : <EmptyRow cols={8} text={t('noC')} />}
          </tbody>
        </table></div>
      </section>

      {modal && modal.k === 'four' && <FourForm f0={modal.f} onDone={done} />}
      {modal && modal.k === 'fac' && cur && <FacForm fid={cur.id} fac={modal.fac} onDone={done} />}
      {modal && modal.k === 'pay' && cur && <PayFormF fid={cur.id} pay={modal.pay} init={modal.init} facs={A.facs} onDone={done} />}
    </div>
  );
}
