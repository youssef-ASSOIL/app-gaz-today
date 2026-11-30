import { useEffect } from 'react';
import * as E from '../engine/engine.js';
import { t, Btn, useForce } from './ui.jsx';

export default function Tarifs({ onClose }) {
  const force = useForce();
  const T = E.tarifs;
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const setV = (arr, i, v) => {
    if (arr === 'achat' && !T.achat) T.achat = [...E.DEF_ACH];
    T[arr][i] = E.num(v);
    E.saveTarifs();
    force();
  };
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="tarT">
        <h2 id="tarT">{t('tarifsT')}</h2>
        <div className="scroll"><table>
          <thead><tr><th>{t('type')}</th><th>{t('pvente')}</th><th>{t('pcons')}</th><th>{t('prixAch')}</th></tr></thead>
          <tbody>
            {E.TYPES.map((tp, i) => (
              <tr key={tp}>
                <td>{E.typL(tp)}</td>
                <td><input type="number" step="0.01" aria-label={t('pvente') + ' ' + tp} defaultValue={T.gaz[i]} onChange={(e) => setV('gaz', i, e.target.value)} /></td>
                <td><input type="number" step="0.01" aria-label={t('pcons') + ' ' + tp} defaultValue={T.cons[i]} onChange={(e) => setV('cons', i, e.target.value)} /></td>
                <td><input type="number" step="0.01" aria-label={t('prixAch') + ' ' + tp} defaultValue={E.pAch(i)} onChange={(e) => setV('achat', i, e.target.value)} /></td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <label className="f" style={{ marginTop: 14, maxWidth: 320 }}><span>{t('primeRemT')}</span>
          <input type="number" min="0" step="1" defaultValue={E.primeRemDef()} onChange={(e) => { T.primeRem = E.num(e.target.value); E.saveTarifs(); }} /></label>
        <p className="warn" style={{ margin: '12px 0' }}>{t('w34')}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><Btn onClick={onClose}>{t('close')}</Btn></div>
      </div>
    </div>
  );
}
