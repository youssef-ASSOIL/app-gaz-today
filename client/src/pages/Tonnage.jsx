import { useState } from 'react';
import * as E from '../engine/engine.js';
import { t, Num, Kpi } from '../components/ui.jsx';

// Tonnage de gaz vendu, par mois (d'une année) ou par année : tournées (sortie − retour − défectueuses) + ventes au dépôt.
Object.assign(E.I18N.fr, {
  tabTon: 'Tonnage vendu', tonT: 'Tonnage de gaz vendu', tonMois: 'Par mois', tonAn: 'Par année', tonAnnee: 'Année', tonTot: 'Total',
  tonMoy: 'Moyenne / mois', tonMax: 'Meilleur mois', tonUnit: 't', tonSrc: 'Tournées (sortie − retour − défectueuses) + ventes au dépôt. 3 kg, 6 kg, 12 kg, BNG = 12 kg, propane = 34 kg.',
  tonBouts: 'Bouteilles', tonPer: 'Période',
});
Object.assign(E.I18N.ar, {
  tabTon: 'الطوناج المبيوع', tonT: 'طوناج الغاز المبيوع', tonMois: 'بالشهر', tonAn: 'بالعام', tonAnnee: 'العام', tonTot: 'المجموع',
  tonMoy: 'المعدل فـ الشهر', tonMax: 'أحسن شهر', tonUnit: 'طن', tonSrc: 'الجولات (الخروج − الرجوع − الخاسرين) + البيع فـ الديبو. 3، 6، 12 كلغ، BNG = 12 كلغ، البروبان = 34 كلغ.',
  tonBouts: 'القنينات', tonPer: 'الفترة',
});

const KG = [3, 6, 12, 12, 34];
const MOIS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MOIS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'ماي', 'يونيو', 'يوليوز', 'غشت', 'شتنبر', 'أكتوبر', 'نونبر', 'دجنبر'];

function ventes() { // [{date, q:[5]}]
  const out = [];
  E.getJournal().forEach((tr) => out.push({ date: tr.date, q: (tr.gaz || []).map((g) => Math.max(0, E.num(g.s) - E.num(g.r) - E.num(g.d))) }));
  E.getDeps().forEach((d) => { if (d.k === 'recharge' || d.k === 'complete') { const q = [0, 0, 0, 0, 0]; q[+d.ty || 0] = E.num(d.q); out.push({ date: d.date, q }); } });
  return out;
}

export default function Tonnage() {
  const [mode, setMode] = useState('mois');
  const V = ventes();
  const years = [...new Set(V.map((v) => String(v.date).slice(0, 4)).concat(String(new Date().getFullYear())))].sort();
  const [an, setAn] = useState(years[years.length - 1]);
  const [hov, setHov] = useState(-1);
  const ar = E.getLang() === 'ar';

  const buckets = mode === 'mois'
    ? MOIS_FR.map((_, i) => ({ key: an + '-' + String(i + 1).padStart(2, '0'), label: (ar ? MOIS_AR : MOIS_FR)[i] }))
    : years.map((y) => ({ key: y, label: y }));
  const B = buckets.map((b) => {
    const q = [0, 0, 0, 0, 0];
    V.forEach((v) => { if (String(v.date).startsWith(b.key)) v.q.forEach((x, i) => { q[i] += x; }); });
    const kg = q.reduce((a, x, i) => a + x * KG[i], 0);
    return { ...b, q, t: kg / 1000 };
  });
  const tot = B.reduce((a, b) => a + b.t, 0);
  const max = Math.max(1, ...B.map((b) => b.t));
  const best = B.reduce((a, b) => (b.t > a.t ? b : a), { t: 0, label: '—' });
  const nMois = mode === 'mois' ? B.filter((b) => b.t > 0).length || 1 : 1;
  const f1 = (x) => (Math.round(x * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // géométrie du graphique
  const W = 900, H = 300, padL = 48, padB = 34, padT = 16, plotH = H - padB - padT, plotW = W - padL - 10;
  const step = plotW / B.length, bw = Math.min(46, step * 0.62);
  const nice = (() => { const raw = max / 4, p = Math.pow(10, Math.floor(Math.log10(raw))); const m = [1, 2, 2.5, 5, 10].find((k) => k * p >= raw) * p; return m; })();
  const ticks = [0, 1, 2, 3, 4].map((k) => k * nice).filter((v) => v <= nice * 4);
  const top = nice * 4;
  const y = (v) => padT + plotH - (v / top) * plotH;

  return (
    <div className="wrap2">
      <section className="card">
        <h2>{t('tonT')}</h2>
        <div className="fbar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13, color: 'var(--mute)', fontWeight: 600 }}>
            <span>{t('tonPer')}</span>
            <div className="seg" role="group">
              <button type="button" aria-pressed={mode === 'mois'} onClick={() => setMode('mois')}>{t('tonMois')}</button>
              <button type="button" aria-pressed={mode === 'an'} onClick={() => setMode('an')}>{t('tonAn')}</button>
            </div>
          </div>
          {mode === 'mois' && (
            <label className="f"><span>{t('tonAnnee')}</span>
              <select value={an} onChange={(e) => setAn(e.target.value)}>{years.map((y2) => <option key={y2} value={y2}>{y2}</option>)}</select></label>
          )}
        </div>
      </section>

      <div className="kpis">
        <Kpi dark label={t('tonTot') + (mode === 'mois' ? ' ' + an : '')} value={f1(tot) + ' ' + t('tonUnit')} />
        {mode === 'mois' && <Kpi label={t('tonMoy')} value={f1(tot / nMois) + ' ' + t('tonUnit')} />}
        <Kpi label={t('tonMax')} value={best.t ? best.label : '—'} small={best.t ? f1(best.t) + ' ' + t('tonUnit') : ''} />
      </div>

      <section className="card">
        <div style={{ position: 'relative' }}>
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={t('tonT')} style={{ display: 'block', overflow: 'visible' }}>
            {ticks.map((v) => (
              <g key={v}>
                <line x1={padL} x2={W - 10} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth="1" />
                <text x={padL - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="var(--mute)">{f1(v).replace(/,00$/, '')}</text>
              </g>
            ))}
            {B.map((b, i) => {
              const cx = padL + step * i + step / 2, h = (b.t / top) * plotH, r = Math.min(4, h / 2);
              const x0 = cx - bw / 2, y0 = padT + plotH - h;
              const path = h > 0 ? `M${x0},${padT + plotH} V${y0 + r} Q${x0},${y0} ${x0 + r},${y0} H${x0 + bw - r} Q${x0 + bw},${y0} ${x0 + bw},${y0 + r} V${padT + plotH} Z` : '';
              return (
                <g key={b.key} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(-1)} style={{ cursor: 'default' }}>
                  <rect x={padL + step * i} y={padT} width={step} height={plotH + padB} fill="transparent" />
                  {path && <path d={path} fill={hov === i ? 'light-dark(#0F4C7A,#8CCBF0)' : 'light-dark(#1F7FC0,#4FB0E8)'} />}
                  <text x={cx} y={H - 12} textAnchor="middle" fontSize="12" fill="var(--mute)">{b.label}</text>
                  {b.t === best.t && b.t > 0 && <text x={cx} y={y0 - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">{f1(b.t)}</text>}
                </g>
              );
            })}
            <line x1={padL} x2={W - 10} y1={padT + plotH} y2={padT + plotH} stroke="var(--mute)" strokeWidth="1" />
          </svg>
          {hov >= 0 && B[hov] && (
            <div style={{ position: 'absolute', top: 0, insetInlineStart: `calc(${((padL + step * hov + step / 2) / W) * 100}% - 90px)`, width: 180, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10, padding: '8px 10px', boxShadow: '0 6px 18px rgba(0,0,0,.12)', fontSize: 13, pointerEvents: 'none' }}>
              <b>{B[hov].label}{mode === 'mois' ? ' ' + an : ''}</b>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{f1(B[hov].t)} {t('tonUnit')}</div>
              {B[hov].q.map((q, i) => (q ? <div key={i} style={{ color: 'var(--mute)' }}>{E.typL(E.TYPES[i])} : <Num>{q}</Num></div> : null))}
            </div>
          )}
        </div>

        <div className="scroll" style={{ marginTop: 14 }}><table>
          <thead><tr><th className="l">{mode === 'mois' ? t('mois') : t('tonAnnee')}</th>{[0, 1, 2, 3, 4].map((i) => <th key={i}>{E.typL(E.TYPES[i])}</th>)}<th>{t('tonT')} ({t('tonUnit')})</th></tr></thead>
          <tbody>
            {B.map((b) => (
              <tr key={b.key}><td className="l">{b.label}</td>{b.q.map((q, i) => <td key={i}>{q ? <Num>{q}</Num> : ''}</td>)}<td><b><Num>{f1(b.t)}</Num></b></td></tr>
            ))}
          </tbody>
          <tfoot><tr><td className="l">{t('tonTot')}</td>{[0, 1, 2, 3, 4].map((i) => <td key={i}><Num>{B.reduce((a, b) => a + b.q[i], 0)}</Num></td>)}<td><b><Num>{f1(tot)}</Num></b></td></tr></tfoot>
        </table></div>
        <p className="note">{t('tonSrc')}</p>
      </section>
    </div>
  );
}
