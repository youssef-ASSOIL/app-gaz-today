import { useReducer } from 'react';
import * as E from '../engine/engine.js';

export const t = (k, l) => E.tr(k, l);
Object.assign(E.I18N.fr, { emptyTxt: 'Rien pour le moment' });
Object.assign(E.I18N.ar, { emptyTxt: 'ما كاين والو دابا' });
export const fm = E.fm;
export const Num = ({ children }) => <span className="num">{children}</span>;
export const useForce = () => useReducer((x) => x + 1, 0)[1];
export const signed = (v) => (v > 0 ? '+' : '') + fm(v);
export const gainColor = (v) => (v >= 0 ? 'var(--green)' : 'var(--redt)');
export const negStyle = (v) => ({ color: v < 0 ? 'var(--redt)' : 'inherit' });

export function Kpi({ label, value, small, dark, color, size }) {
  return (
    <div className={'kpi' + (dark ? ' dark' : '')}>
      <span>{label}</span>
      <b style={{ color, fontSize: size }}><Num>{value}</Num></b>
      {small != null && <small>{small}</small>}
    </div>
  );
}

export const Pill = ({ cls, children }) => <span className={'pill ' + cls}>{children}</span>;

export const EmptyRow = ({ cols, text = '—' }) => (
  <tr><td colSpan={cols} className="empty empty-ill"><EmptyArt /><span>{text === '—' ? t('emptyTxt') : text}</span></td></tr>
);
// petite illustration : une bouteille de gaz et une loupe
export const EmptyArt = () => (
  <svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true" className="eart">
    <ellipse cx="60" cy="82" rx="40" ry="5" className="e-sh" />
    <rect x="47" y="10" width="16" height="7" rx="2" className="e-cap" />
    <path d="M40 30c0-6 5-10 11-10h8c6 0 11 4 11 10v42c0 5-4 8-8 8H48c-4 0-8-3-8-8z" className="e-body" />
    <rect x="44" y="44" width="22" height="10" rx="3" className="e-lab" />
    <circle cx="86" cy="50" r="13" className="e-lens" /><path d="M95 59l9 9" className="e-hd" />
    <path d="M22 30l3 3M25 30l-3 3M98 18l2 2M100 18l-2 2" className="e-st" />
  </svg>
);

export const DelBtn = ({ onClick, label = '×', title }) => (
  <button className="x" type="button" aria-label={label} title={title} onClick={onClick}>×</button>
);

export const Count = ({ n }) => (
  <span style={{ color: 'var(--mute)', fontWeight: 500, fontSize: 13 }}>· {n}</span>
);

/** Barre de période (jour / mois / année / tout) qui modifie un objet filtre du moteur. */
export function PeriodFilter({ P, onChange, yearSelect, years }) {
  const set = (k, v) => { if (v !== '' && v != null) { P[k] = v; onChange(); } };
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13, color: 'var(--mute)', fontWeight: 600 }}>
        <span>{t('periode')}</span>
        <div className="seg" role="group">
          {['jour', 'mois', 'annee', 'tout'].map((p) => (
            <button key={p} type="button" aria-pressed={P.per === p} onClick={() => set('per', p)}>{t(p)}</button>
          ))}
        </div>
      </div>
      {P.per === 'jour' && (
        <label className="f"><span>{t('jour')}</span><input type="date" value={P.jour} onChange={(e) => set('jour', e.target.value)} /></label>
      )}
      {P.per === 'mois' && (
        <label className="f"><span>{t('mois')}</span><input type="month" value={P.mois} onChange={(e) => set('mois', e.target.value)} /></label>
      )}
      {P.per === 'annee' && (
        <label className="f"><span>{t('annee')}</span>
          {yearSelect ? (
            <select value={P.annee} onChange={(e) => set('annee', e.target.value)}>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          ) : (
            <input type="number" min="2000" max="2100" step="1" value={P.annee} onChange={(e) => set('annee', e.target.value)} />
          )}
        </label>
      )}
    </>
  );
}

export function LivSelect({ value, list, onChange }) {
  return (
    <label className="f"><span>{t('livreur')}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {['Tous', ...list].map((x) => <option key={x} value={x}>{x === 'Tous' ? t('tous') : x}</option>)}
      </select>
    </label>
  );
}

export function ClientSearch({ value, onChange, ph = 'cliPh2' }) {
  return (
    <label className="f" style={{ flex: '2 1 200px' }}><span>{t('client')}</span>
      <input type="search" list="clientsList" placeholder={t(ph)} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export const Btn = ({ p, s, o, children, ...r }) => (
  <button className={'btn' + (p ? ' p' : '') + (s ? ' s' : '') + (o ? ' o' : '')} type="button" {...r}>{children}</button>
);

export const Lk = ({ children, onClick }) => <button className="lk" type="button" onClick={onClick}>{children}</button>;
