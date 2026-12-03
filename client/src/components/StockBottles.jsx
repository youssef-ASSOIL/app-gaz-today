import * as E from '../engine/engine.js';
import { t } from './ui.jsx';
import { SEUILS } from './StockAlerts.jsx';
import { CountUp } from './Visual.jsx';

// Stock du dépôt en images : une bouteille par taille, remplie selon la part de pleines (pleines / total au dépôt).
Object.assign(E.I18N.fr, { sbT: 'Le dépôt en un coup d’œil', sbPl: 'pleines', sbVi: 'vides', sbDf: 'défect.', sbLow: 'stock bas', sbNote: 'Le niveau montre la part de bouteilles pleines parmi toutes celles du dépôt (pleines + vides + défectueuses).' });
Object.assign(E.I18N.ar, { sbT: 'المستودع بنظرة وحدة', sbPl: 'عامرين', sbVi: 'خاويين', sbDf: 'خاسرين', sbLow: 'الستوك ناقص', sbNote: 'المستوى كيبين شحال من عامرة بين جميع البوطات اللي فـ المستودع (عامرين + خاويين + خاسرين).' });

function Bottle({ pct, low, big }) {
  const H = 120, top = 30, bot = 112, h = (bot - top) * Math.max(0, Math.min(1, pct));
  const id = 'bc' + Math.random().toString(36).slice(2, 8);
  return (
    <svg viewBox="0 0 80 124" className={'sb-svg' + (big ? ' big' : '')} aria-hidden="true">
      <defs><clipPath id={id}><path d="M14 40c0-9 7-14 16-14h20c9 0 16 5 16 14v62c0 7-5 12-12 12H26c-7 0-12-5-12-12z" /></clipPath></defs>
      <rect x="29" y="4" width="22" height="9" rx="3" className="sb-cap" />
      <path d="M33 13h14v8c0 3-2 5-5 5h-4c-3 0-5-2-5-5z" className="sb-cap" />
      <path d="M14 40c0-9 7-14 16-14h20c9 0 16 5 16 14v62c0 7-5 12-12 12H26c-7 0-12-5-12-12z" className="sb-body" />
      <g clipPath={`url(#${id})`}>
        <rect x="0" y={bot - h} width="80" height={H} className={'sb-gas' + (low ? ' low' : '')} />
        <path d={`M0 ${bot - h} q10 -4 20 0 t20 0 t20 0 t20 0 v6 h-80z`} className={'sb-wave' + (low ? ' low' : '')} />
      </g>
      <path d="M14 40c0-9 7-14 16-14h20c9 0 16 5 16 14v62c0 7-5 12-12 12H26c-7 0-12-5-12-12z" className="sb-line" />
      <rect x="20" y="62" width="40" height="16" rx="4" className="sb-lab" />
      <path d="M22 44c0-4 3-7 7-7" className="sb-shine" />
    </svg>
  );
}

export default function StockBottles({ R }) {
  const S = Object.fromEntries(SEUILS.map((s) => [s.ty, s.min]));
  const L = [2, 1, 0, 3, 4].map((i) => ({ i, pl: R.pl[i] || 0, vi: R.vi[i] || 0, df: R.df[i] || 0 })).filter((x) => x.pl || x.vi || x.df || S[x.i] != null);
  return (
    <section className="card">
      <h2 style={{ marginTop: 0 }}>{t('sbT')}</h2>
      <div className="sb-grid">
        {L.map((x) => {
          const tot = Math.max(0, x.pl) + Math.max(0, x.vi) + Math.max(0, x.df), pct = tot ? Math.max(0, x.pl) / tot : 0, low = S[x.i] != null && x.pl < S[x.i];
          return (
            <div className={'sb-c' + (low ? ' low' : '')} key={x.i}>
              <Bottle pct={pct} low={low} big={x.i === 2 || x.i === 4} />
              <div className="sb-t">{E.typL(E.TYPES[x.i])}</div>
              <div className="sb-n"><CountUp value={x.pl} /> <small>{t('sbPl')}</small></div>
              <div className="sb-s"><span>{x.vi.toLocaleString('fr-FR')} {t('sbVi')}</span>{x.df ? <span>· {x.df} {t('sbDf')}</span> : null}</div>
              {low && <span className="bdg r">⚠ {t('sbLow')}</span>}
              <div className="sb-p">{Math.round(pct * 100)}%</div>
            </div>
          );
        })}
      </div>
      <p className="note" style={{ marginBottom: 0 }}>{t('sbNote')}</p>
    </section>
  );
}
