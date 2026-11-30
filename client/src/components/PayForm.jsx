import { useState } from 'react';
import * as E from '../engine/engine.js';
import Icon from './Icon.jsx';
import { uploadImage } from '../api.js';
import { t, Btn } from './ui.jsx';
import ClientPicker from './ClientPicker.jsx';

/** Photo cliquable (agrandie en plein écran). */
export function Photo({ src, size = 44 }) {
  const [big, setBig] = useState(false);
  if (!src) return null;
  if (/\.pdf($|\?)/i.test(src) || src.startsWith('data:application/pdf')) {
    return <a className="pdfb" href={src} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} style={{ width: size, height: size }}>PDF</a>;
  }
  return (
    <>
      <button type="button" className="thumb" onClick={(e) => { e.stopPropagation(); setBig(true); }} aria-label={t('photoL')}>
        <img src={src} alt={t('photoL')} style={{ width: size, height: size }} />
      </button>
      {big && (
        <div className="lightbox" onClick={() => setBig(false)} role="dialog" aria-modal="true">
          <img src={src} alt={t('photoL')} />
          <a href={src} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="btn s">{t('vue')} ↗</a>
        </div>
      )}
    </>
  );
}

/**
 * Fiche d'un chèque ou d'un virement.
 * kind = 'chq' | 'vir' ; line = ligne existante ou null ; onSave(line) ; onDelete()
 */
export default function PayForm({ kind, line, onSave, onDelete, onClose }) {
  const [f, setF] = useState(() => ({ vt: 'cli', sid: '', mode: '', de: '', cid: '', banque: '', num: '', compte: '', ech: '', dv: '', ref: '', m: '', photo: '', ...(line || {}) }));
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: k === 'm' ? e.target.value.replace(/-/g, '') : e.target.value });
  const pick = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(t('photoUp'));
    const r = await uploadImage(file);
    setBusy(r.local ? t('photoErr') : '');
    setF((x) => ({ ...x, photo: r.url }));
  };
  const save = () => {
    if (!(E.num(f.m) > 0)) { setErr(t('payeurReq')); return; }
    if (f.vt === 'gz' && !f.sid) { setErr(t('empReq')); return; }
    onSave({ ...f });
  };
  const chq = kind === 'chq';
  const gz = !chq && f.vt === 'gz';
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true">
        <h2>{t(chq ? 'chqT' : gz ? 'vtGzS' : 'virT')}</h2>
        {!chq && (
          <div className="seg" role="group" aria-label={t('vtL')} style={{ marginBottom: 12, flexWrap: 'wrap' }}>
            <button type="button" aria-pressed={f.vt !== 'gz'} onClick={() => setF({ ...f, vt: 'cli', sid: '', de: '', cid: '' })}>{t('vtCli')}</button>
            <button type="button" aria-pressed={f.vt === 'gz'} onClick={() => setF({ ...f, vt: 'gz', de: '', cid: '' })}>{t('vtGz')}</button>
          </div>
        )}
        {gz && <p className="note" style={{ marginTop: 0 }}>{t('virGzNote')}</p>}
        <div className="frm">
          {gz ? (
            <>
              <label className="f"><span>{t('employeL')}</span>
                <select value={f.sid} onChange={(e) => { const s = E.stById(e.target.value); setF({ ...f, sid: e.target.value, de: s ? s.nom : '' }); }}>
                  <option value="">—</option>
                  {E.getStaff().filter((s) => s.actif !== false || s.id === f.sid).map((s) => <option key={s.id} value={s.id}>{s.id} · {s.nom}</option>)}
                </select></label>
              <label className="f"><span>{t('modeL')}</span>
                <input list="modesVir" value={f.mode} onChange={set('mode')} placeholder="Virement, Wafacash, CashPlus…" /></label>
              <datalist id="modesVir">{['Virement bancaire', 'Virement instantané', 'Wafacash', 'CashPlus', 'Barid Cash', 'Western Union', 'Versement en agence'].map((m) => <option key={m} value={m} />)}</datalist>
            </>
          ) : (
            <div className="f" style={{ gridColumn: '1/-1' }}><span>{t('deL')}</span>
              <ClientPicker row={{ cl: f.de, cid: f.cid }} onPick={(cl, cid) => setF((x) => ({ ...x, de: cl, cid }))} />
            </div>
          )}
          <label className="f"><span>{t('montant')} (DH)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={f.m} onChange={set('m')} autoFocus /></label>
          <label className="f"><span>{t('banqueL')}</span><input value={f.banque} onChange={set('banque')} placeholder="CIH, Attijari, BP…" /></label>
          {chq && <label className="f"><span>{t('numChq')}</span><input value={f.num} onChange={set('num')} inputMode="numeric" /></label>}
          <label className="f"><span>{gz ? t('compteGz') : t('compteL')}</span><input value={f.compte} onChange={set('compte')} inputMode="numeric" /></label>
          {chq
            ? <label className="f"><span>{t('echL')}</span><input type="date" value={f.ech} onChange={set('ech')} /></label>
            : <>
                <label className="f"><span>{t('dateVir')}</span><input type="date" value={f.dv} onChange={set('dv')} /></label>
                <label className="f"><span>{t('refVir')}</span><input value={f.ref} onChange={set('ref')} /></label>
              </>}
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginTop: 14 }}>
          <label className="btn s" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Icon name="camera" size={16} /> {f.photo ? t('chgPhoto') : t('addPhoto')}
            <input type="file" accept="image/*" capture="environment" onChange={pick} style={{ display: 'none' }} />
          </label>
          {f.photo && <><Photo src={f.photo} size={64} /><button type="button" className="lk" onClick={() => setF({ ...f, photo: '' })}>{t('delPhoto')}</button></>}
          {busy && <span className="note" style={{ margin: 0 }}>{busy}</span>}
        </div>
        {err && <p className="warn">{err}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', marginTop: 16, flexWrap: 'wrap' }}>
          <div>{line && onDelete && <Btn onClick={onDelete}>{t('delMv')}</Btn>}</div>
          <div style={{ display: 'flex', gap: 10 }}><Btn onClick={onClose}>{t('cancel')}</Btn><Btn p onClick={save}>{t('saveL')}</Btn></div>
        </div>
      </div>
    </div>
  );
}
