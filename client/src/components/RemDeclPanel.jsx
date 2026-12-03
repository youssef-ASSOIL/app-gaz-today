import { useEffect, useState } from 'react';
import * as E from '../engine/engine.js';
import { api } from '../api.js';
import { play } from './sound.js';
import { t, fm, Btn, Pill, Num } from './ui.jsx';
import { Photo } from './PayForm.jsx';

const num = E.num;
const sm = (a) => (a || []).reduce((x, v) => x + num(v), 0);

/* feuilles des chauffeurs de la remorque : validation du départ puis du retour (contrôle du chèque) */
export default function RemDeclPanel() {
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const load = () => api('/api/decl').then((L) => setList(L.filter((d) => d.kind === 'rem'))).catch(() => {});
  useEffect(() => { load(); const h = setInterval(load, 60000); return () => clearInterval(h); }, []);
  const rows = list.filter((d) => d.status === 'envoyee' || d.status === 'depart');
  if (!list.length) return null;
  const ty = (i) => E.typL(E.TYPES[i]);
  const det = (a) => E.T5.filter((i) => num((a || [])[i])).map((i) => num(a[i]) + ' × ' + ty(i)).join(' · ') || '—';
  const go = async (d, withRet) => {
    setErr('');
    let dd = d;
    const x = d.data || {};
    if (withRet && x.blDoc) {
      try {
        const b = await api('/api/bl', { method: 'POST', body: { ...x.blDoc, src: 'remorque', declId: d.id, chauffeur: d.livreur, rid: d.rid || '' } });
        dd = { ...d, data: { ...x, blId: b.id } };
      } catch (er) { setErr(er.message); return; }
    }
    const e = E.remDeclApply(dd, withRet);
    const fini = e.status === 'recu';
    await api('/api/decl/' + d.id, { method: 'PUT', body: { status: fini ? 'traitee' : 'depart', rid: e.id } });
    play('done');
    E.toast(t(fini ? 'rdOkRet' : 'rdOkDep')); load();
  };
  const rej = async (d) => { if (window.confirm(t('declRej') + ' ?')) { await api('/api/decl/' + d.id, { method: 'PUT', body: { status: 'rejetee' } }); load(); } };
  return (
    <section className="card" style={{ borderInlineStart: '5px solid #2BA8E0' }}>
      <h2 style={{ marginTop: 0 }}>{t('rdT')} <Pill cls="po">{rows.length}</Pill></h2>
      {rows.length ? (
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('dateDep')}</th><th className="l">{t('chauffeurL')}</th><th className="l">{t('rdEnv')}</th><th className="l">{t('rdPl')}</th><th>{t('rdChq')}</th><th>{t('rdCout')}</th><th>{t('rdEcart')}</th><th>{t('statut')}</th><th></th></tr></thead>
          <tbody>{rows.map((d) => {
            const x = d.data || {};
            const env = E.T5.map((i) => num((x.vi || [])[i]) + num((x.df || [])[i]));
            const pl = sm(x.pl), cout = E.T5.reduce((a, i) => a + num((x.pl || [])[i]) * E.pAch(i), 0), chq = num(x.chqM);
            const ec = chq - cout;
            return (
              <tr key={d.id}>
                <td className="l"><Num>{E.dfr(x.dateDep || d.date)}</Num>{x.rem ? <div className="note" style={{ margin: 0 }}>{x.rem}</div> : null}</td>
                <td className="l"><b>{d.livreur}</b></td>
                <td className="l" style={{ whiteSpace: 'normal' }}><b><Num>{sm(env)}</Num></b> — {det(env)}{sm(x.df) ? <div className="note" style={{ margin: 0 }}>{t('stDf')} : {det(x.df)}</div> : null}</td>
                <td className="l" style={{ whiteSpace: 'normal' }}>{pl ? <><b><Num>{pl}</Num></b> — {det(x.pl)}{pl !== sm(env) - sm(x.ret) ? <div style={{ color: 'var(--redt)', fontWeight: 700 }}>{t('ecartRem')} <Num>{pl - (sm(env) - sm(x.ret))}</Num></div> : null}{x.bl ? <div className="note" style={{ margin: 0 }}>{t('bl')} {x.bl}{x.blDoc ? ' ✓' : ''}</div> : null}{sm(x.ret) ? <div className="note" style={{ margin: 0 }}>{t('blRet')} : {det(x.ret)}</div> : null}{x.blDoc && x.blDoc.photo ? <Photo src={x.blDoc.photo} size={40} /> : null}</> : <span className="note">{t('rdAttRet')}</span>}</td>
                <td>{chq ? <><Num>{fm(chq)}</Num>{x.chqN ? <div className="note" style={{ margin: 0 }}>N° {x.chqN}</div> : null}{x.chqPhoto ? <Photo src={x.chqPhoto} size={40} /> : null}</> : '—'}</td>
                <td>{pl ? <Num>{fm(cout)}</Num> : '—'}</td>
                <td>{pl && chq ? <b style={{ color: Math.abs(ec) < 1 ? 'var(--greent, #17663A)' : 'var(--redt)' }}><Num>{fm(ec)}</Num></b> : '—'}</td>
                <td><Pill cls={d.status === 'depart' ? 'pr2' : 'po'}>{t('ds_' + d.status)}</Pill></td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  {d.status === 'envoyee' && <Btn s p={!pl} onClick={() => go(d, false)}>{t('rdValDep')}</Btn>}{' '}
                  {pl > 0 && <Btn s p onClick={() => go(d, true)}>{t(d.status === 'envoyee' ? 'rdValAll' : 'rdValRet')}</Btn>}{' '}
                  {d.status === 'envoyee' && <Btn s onClick={() => rej(d)}>{t('declRej')}</Btn>}
                  {x.note ? <div className="note" style={{ margin: 0, whiteSpace: 'normal' }}>« {x.note} »</div> : null}{x.noteRet ? <div className="note" style={{ margin: 0, whiteSpace: 'normal' }}>{t('dateRet')} : « {x.noteRet} »</div> : null}
                </td>
              </tr>
            );
          })}</tbody>
        </table></div>
      ) : <p className="note">{t('rdNone')}</p>}
      {err && <p className="warn">{err}</p>}
      <p className="note">{t('rdNote')}</p>
    </section>
  );
}
