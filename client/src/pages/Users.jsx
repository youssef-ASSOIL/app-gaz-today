import { useEffect, useState } from 'react';
import * as E from '../engine/engine.js';
import { api } from '../api.js';
import { t, Btn, Pill, EmptyRow, Count } from '../components/ui.jsx';

const blank = { username: '', nom: '', role: 'livreur', sid: '', camion: '', password: '', actif: true };

function UserForm({ u, onDone }) {
  const [f, setF] = useState(u ? { ...u, password: '' } : blank);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: k === 'actif' ? e.target.checked : e.target.value });
  const pickStaff = (e) => { const s = E.stById(e.target.value); setF({ ...f, sid: e.target.value, nom: s ? s.nom : f.nom, camion: s && s.camion ? s.camion : f.camion, username: f.username || (s ? s.nom.toLowerCase().replace(/\s+/g, '') : '') }); };
  const save = async () => {
    try {
      const body = { ...f }; if (u && !body.password) delete body.password;
      if (u) await api('/api/users/' + u.id, { method: 'PUT', body }); else await api('/api/users', { method: 'POST', body });
      E.toast(t('saved')); onDone(true);
    } catch (e) { setErr(e.message); }
  };
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onDone(); }}>
      <div className="modal" role="dialog" aria-modal="true">
        <h2>{u ? t('editL') + ' — ' + u.username : t('addUser')}</h2>
        <div className="seg" role="group" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
          {['livreur', 'remorque', 'gardien', 'gerant', 'admin'].map((r) => <button key={r} type="button" aria-pressed={f.role === r} onClick={() => setF({ ...f, role: r })}>{t('ro2_' + r)}</button>)}
        </div>
        <div className="frm">
          {(f.role === 'livreur' || f.role === 'remorque' || f.role === 'gardien') && (
            <label className="f"><span>{t('linkStaff')}</span>
              <select value={f.sid} onChange={pickStaff}><option value="">—</option>{E.getStaff().map((s) => <option key={s.id} value={s.id}>{s.id} · {s.nom}{s.camion ? ' · ' + s.camion : ''}</option>)}</select></label>
          )}
          <label className="f"><span>{t('nomL')}</span><input value={f.nom} onChange={set('nom')} /></label>
          <label className="f"><span>{t('userL')}</span><input value={f.username} onChange={set('username')} autoCapitalize="none" /></label>
          {f.role === 'livreur' && (
            <label className="f"><span>{t('camAttr')}</span>
              <select value={f.camion} onChange={set('camion')}><option value="">—</option>{E.CAMIONS.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          )}
          <label className="f" style={{ gridColumn: '1/-1' }}><span>{u ? t('resetPwd') : t('pwdL')}</span><input value={f.password} onChange={set('password')} autoComplete="new-password" /></label>
        </div>
        {u && <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12, fontWeight: 600 }}>
          <input type="checkbox" checked={f.actif} onChange={set('actif')} style={{ width: 'auto' }} /> {t('actifL')}</label>}
        {err && <p className="warn">{err}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14 }}><Btn onClick={() => onDone()}>{t('cancel')}</Btn><Btn p onClick={save}>{t('saveL')}</Btn></div>
      </div>
    </div>
  );
}

export default function Users() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState('');
  const load = () => api('/api/users').then(setList).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const RC = { admin: 'pa', gerant: 'po', livreur: 'pr2', remorque: 'pr2', gardien: 'pr2' };
  return (
    <div className="wrap2">
      <section className="card">
        <div className="fbar"><Btn p onClick={() => setForm('new')}>{t('addUser')}</Btn></div>
        <p className="note">{t('usersNote')}</p>
        {err && <p className="warn">{err}</p>}
      </section>
      <section className="card"><h2><span>{t('tabUsers')}</span> <Count n={list.length} /></h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('userL')}</th><th className="l">{t('nomL')}</th><th className="l">{t('roleL')}</th><th className="l">{t('linkStaff')}</th><th className="l">{t('camion')}</th><th>{t('statut')}</th><th></th></tr></thead>
          <tbody>
            {list.length ? list.map((u) => (
              <tr key={u.id}>
                <td className="l"><b>{u.username}</b></td><td className="l">{u.nom}</td>
                <td className="l"><Pill cls={RC[u.role]}>{t('ro2_' + u.role)}</Pill></td>
                <td className="l">{u.sid ? <span className="idb">{u.sid}</span> : '—'}</td><td className="l">{u.camion || '—'}</td>
                <td>{u.actif ? <Pill cls="pr2">{t('actifL')}</Pill> : <Pill cls="pa">{t('inactifL')}</Pill>}</td>
                <td><button className="lk" type="button" onClick={() => setForm(u)}>{t('editL')}</button></td>
              </tr>
            )) : <EmptyRow cols={7} />}
          </tbody>
        </table></div>
      </section>
      <AiKey />
      {form && <UserForm u={form === 'new' ? null : form} onDone={(ok) => { setForm(null); if (ok) load(); }} />}
    </div>
  );
}

/* clé API pour la lecture automatique des bons de livraison Afriquia */
function AiKey() {
  const [st, setSt] = useState(null);
  const [k, setK] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => { api('/api/ai').then(setSt).catch(() => {}); }, []);
  const save = async (key) => { setMsg(''); try { setSt(await api('/api/ai', { method: 'PUT', body: { key } })); setK(''); setMsg('OK'); } catch (e) { setMsg(e.message); } };
  return (
    <section className="card"><h2>Lecture automatique des BL Afriquia</h2>
      <p className="note">État : {st ? (st.configured ? <b style={{ color: '#17663A' }}>activée ✓</b> : <b style={{ color: 'var(--redt)' }}>non activée</b>) : '…'}
        {st && st.modeles ? ' · lecture double : ' + st.modeles.join(' + ') : ''}</p>
      <p className="note">Créez une clé sur console.anthropic.com (API Keys), collez-la ici. Elle reste sur le serveur (fichier data/anthropic.key) et n’est jamais envoyée aux téléphones. Coût : quelques centimes de dirham par BL.</p>
      <div className="fbar">
        <label className="f" style={{ flex: '3 1 260px' }}><span>Clé API (sk-ant-…)</span><input type="password" value={k} onChange={(e) => setK(e.target.value)} autoComplete="off" /></label>
        <Btn p onClick={() => save(k)}>{t('saveL')}</Btn>
        {st && st.configured && <Btn onClick={() => { if (window.confirm('Retirer la clé ?')) save(''); }}>Retirer</Btn>}
      </div>
      {msg && <p className={msg === 'OK' ? 'note' : 'warn'}>{msg === 'OK' ? 'Enregistré ✓' : msg}</p>}
    </section>
  );
}
