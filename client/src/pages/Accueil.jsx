import { useEffect, useState } from 'react';
import * as E from '../engine/engine.js';
import { api } from '../api.js';
import { t, fm, Num } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';
import Meteo from '../components/Meteo.jsx';
import { play } from '../components/sound.js';
import MsgPanel from '../components/MsgPanel.jsx';
import WeekReport from '../components/WeekReport.jsx';
import { CountUp, WithAv } from '../components/Visual.jsx';
import { occasion } from '../components/occasion.js';
import { camAlerts } from './Camions.jsx';
import { inactifs } from '../components/cliActivity.js';
import { SEUILS, lowStock } from '../components/StockAlerts.jsx';

// Page d'accueil du gérant : bienvenue, chiffres du jour, notifications, graphiques.
Object.assign(E.I18N.fr, {
  tabHome: 'Accueil', hoBonjour: 'Bonjour', hoBonsoir: 'Bonsoir', hoWelcome: 'Bienvenue sur GazToday', hoDir: 'Directeur', hoSub: 'Distribution de gaz butane — Sefrou',
  hoEnc: 'Encaissé aujourd’hui', hoEncS: 'tournées + dépôt', hoTours: 'Tournées clôturées', hoToursS: 'sur {n} livreurs actifs', hoVendu: 'Bouteilles vendues aujourd’hui',
  hoTonM: 'Tonnage du mois', hoNotifs: 'Notifications', hoOk: 'Tout est en ordre. Aucune alerte.', hoLow: 'Stock bas : {t} — {n} pleines (minimum {m})',
  hoDecl: '{n} feuille(s) de livreur en attente de clôture', hoGard: '{n} demande(s) du gardien à valider', hoEcart: '{n} tournée(s) avec manque cette semaine : {m} DH',
  hoPasClo: '{n} livreur(s) sans tournée clôturée aujourd’hui : {l}', hoVentes: 'Bouteilles vendues — 14 derniers jours', hoStock: 'Stock de pleines au dépôt',
  hoMin: 'minimum', hoBas: 'bas', hoRac: 'Accès rapide', hoVoir: 'Ouvrir', hoBout: 'bouteilles',
  hoCmp: 'Ce mois comparé au mois dernier', hoCmpS: 'du 1er au {d} — même période', hoVs: 'mois dernier', hoNew: 'nouveau', hoCredA: 'Crédits accordés', hoBoutV: 'Bouteilles vendues', hoChg: 'Charges', hoInact: '{n} client(s) n’ont rien pris depuis 3 semaines',
  hoRank: 'Classement des livreurs', hoCeMois: 'Ce mois', hoMoisP: 'Mois dernier', hoLiv: 'Livreur', hoNT: 'Tournées', hoTon: 'Tonnage', hoManque: 'Manques', hoNoData: 'Pas encore de tournée sur cette période.',
});
Object.assign(E.I18N.ar, {
  tabHome: 'الرئيسية', hoBonjour: 'صباح الخير', hoBonsoir: 'مساء الخير', hoWelcome: 'مرحبا بكم في GazToday', hoDir: 'المدير', hoSub: 'توزيع غاز البوطان — صفرو',
  hoEnc: 'المداخيل اليوم', hoEncS: 'الجولات + المستودع', hoTours: 'الجولات المقفلة', hoToursS: 'من أصل {n} موزعين', hoVendu: 'القنينات المبيوعة اليوم',
  hoTonM: 'طوناج الشهر', hoNotifs: 'الإشعارات', hoOk: 'كلشي مزيان. ما كاين حتى تنبيه.', hoLow: 'الستوك ناقص: {t} — {n} عامرة (الحد الأدنى {m})',
  hoDecl: '{n} ورقة ديال الموزعين كتسنا الإقفال', hoGard: '{n} طلب ديال العساس خاصو الموافقة', hoEcart: '{n} جولة فيها نقص هاد السيمانة: {m} درهم',
  hoPasClo: '{n} موزع ما تقفلاتش ليه الجولة اليوم: {l}', hoVentes: 'القنينات المبيوعة — آخر 14 يوم', hoStock: 'ستوك العامرين فـ المستودع',
  hoMin: 'الحد الأدنى', hoBas: 'ناقص', hoRac: 'وصول سريع', hoVoir: 'فتح', hoBout: 'قنينة',
  hoCmp: 'هاد الشهر مقارنة مع الشهر اللي فات', hoCmpS: 'من 1 حتى {d} — نفس المدة', hoVs: 'الشهر اللي فات', hoNew: 'جديد', hoCredA: 'الكريدي المعطى', hoBoutV: 'البوطات المبيوعة', hoChg: 'المصاريف', hoInact: '{n} كليان ما خداو والو هادي 3 سيمانات',
  hoRank: 'ترتيب الموزعين', hoCeMois: 'هاد الشهر', hoMoisP: 'الشهر اللي فات', hoLiv: 'الموزع', hoNT: 'الجولات', hoTon: 'الطوناج', hoManque: 'النقص', hoNoData: 'مازال ما كاين حتى جولة فـ هاد الفترة.',
});

const KG = [3, 6, 12, 12, 34];
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const fill = (s, o) => Object.entries(o).reduce((a, [k, v]) => a.replace('{' + k + '}', v), t(s));

function ventesParJour() {
  const M = new Map();
  const add = (d, i, q) => { if (!q) return; const a = M.get(d) || [0, 0, 0, 0, 0]; a[i] += q; M.set(d, a); };
  E.getJournal().forEach((tr) => (tr.gaz || []).forEach((g, i) => add(tr.date, i, Math.max(0, E.num(g.s) - E.num(g.r) - E.num(g.d)))));
  E.getDeps().forEach((d) => { if (d.k === 'recharge' || d.k === 'complete') add(d.date, +d.ty || 0, E.num(d.q)); });
  return M;
}

function VentesChart({ days }) {
  const [hov, setHov] = useState(-1);
  const W = 720, H = 240, pl = 40, pb = 30, pt = 12, ph = H - pb - pt, pw = W - pl - 8;
  const max = Math.max(1, ...days.map((d) => d.n));
  const nice = (() => { const raw = max / 4, p = Math.pow(10, Math.floor(Math.log10(raw || 1))); return [1, 2, 2.5, 5, 10].find((k) => k * p >= raw) * p; })();
  const top = nice * 4, y = (v) => pt + ph - (v / top) * ph, step = pw / days.length, bw = Math.min(30, step * 0.6);
  const ar = E.getLang() === 'ar';
  const h = days[hov];
  return (
    <div className="ho-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('hoVentes')} onMouseLeave={() => setHov(-1)}>
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k}><line x1={pl} x2={W - 8} y1={y(k * nice)} y2={y(k * nice)} className="grid" />
            <text x={pl - 6} y={y(k * nice) + 4} textAnchor="end" className="tick">{(k * nice).toLocaleString('fr-FR')}</text></g>
        ))}
        {days.map((d, i) => {
          const x = pl + i * step + (step - bw) / 2, hh = Math.max(0, y(0) - y(d.n));
          return (
            <g key={d.date} onMouseEnter={() => setHov(i)} onFocus={() => setHov(i)} tabIndex={0}>
              <rect x={pl + i * step} y={pt} width={step} height={ph} fill="transparent" />
              {d.n > 0 && <path className={'bar' + (i === days.length - 1 ? ' today' : '') + (hov === i ? ' on' : '')}
                d={`M${x},${y(0)} V${y(0) - hh + Math.min(4, hh)} Q${x},${y(0) - hh} ${x + Math.min(4, hh)},${y(0) - hh} H${x + bw - Math.min(4, hh)} Q${x + bw},${y(0) - hh} ${x + bw},${y(0) - hh + Math.min(4, hh)} V${y(0)} Z`} />}
              <text x={pl + i * step + step / 2} y={H - 10} textAnchor="middle" className="tick">{d.date.slice(8)}/{d.date.slice(5, 7)}</text>
            </g>
          );
        })}
        <line x1={pl} x2={W - 8} y1={y(0)} y2={y(0)} className="base" />
      </svg>
      {h && (
        <div className="ho-tip" style={{ [ar ? 'right' : 'left']: `clamp(0px, calc(${(((ar ? W - (pl + hov * step + step / 2) : pl + hov * step + step / 2)) / W) * 100}% - 80px), calc(100% - 160px))` }}>
          <b>{E.dfr(h.date)}</b>
          <div><Num>{h.n}</Num> {t('hoBout')} · <Num>{(Math.round(h.kg / 10) / 100).toLocaleString('fr-FR')}</Num> t</div>
          {[2, 1, 0, 3, 4].filter((i) => h.q[i]).map((i) => <div key={i} className="s">{E.typL(E.TYPES[i])} : <Num>{h.q[i]}</Num></div>)}
        </div>
      )}
    </div>
  );
}

function StockBars() {
  const R = E.stockAll();
  const L = [...SEUILS].sort((a, b) => b.min - a.min).map((s) => ({ ...s, n: R.pl[s.ty] }));
  const max = Math.max(...L.map((s) => Math.max(s.n, s.min))) * 1.15 || 1;
  return (
    <div className="ho-stock">
      {L.map((s) => {
        const low = s.n < s.min;
        return (
          <div className="ho-row" key={s.ty}>
            <div className="lab"><b>{E.typL(E.TYPES[s.ty])}</b>{low && <span className="bad"><Icon name="alert" size={14} /> {t('hoBas')}</span>}</div>
            <div className="track" title={t('hoMin') + ' ' + s.min}>
              <div className={'fillb' + (low ? ' low' : '')} style={{ width: (Math.max(0, s.n) / max) * 100 + '%' }} />
              <div className="mark" style={{ insetInlineStart: (s.min / max) * 100 + '%' }}><span>{t('hoMin')} {s.min.toLocaleString('fr-FR')}</span></div>
            </div>
            <div className="val"><Num>{s.n.toLocaleString('fr-FR')}</Num></div>
          </div>
        );
      })}
    </div>
  );
}

function Compare({ now, V }) {
  const d = now.getDate(), y = now.getFullYear(), mo = now.getMonth();
  const p0 = iso(new Date(y, mo - 1, 1));
  const range = (start) => { const s = new Date(start + 'T12:00:00'); const e = new Date(s.getFullYear(), s.getMonth(), Math.min(d, new Date(s.getFullYear(), s.getMonth() + 1, 0).getDate()), 12); return [start, iso(e)]; };
  const [a0, a1] = range(iso(new Date(y, mo, 1))), [b0, b1] = range(p0);
  const inR = (x, r0, r1) => x >= r0 && x <= r1;
  const calc = (r0, r1) => {
    let b = 0, kg = 0, enc = 0, cr = 0, ch = 0;
    V.forEach((q, dt) => { if (inR(dt, r0, r1)) q.forEach((x, i) => { b += x; kg += x * KG[i]; }); });
    E.getJournal().forEach((tr) => { if (inR(tr.date, r0, r1)) enc += E.calc(tr).verse; });
    E.getDeps().forEach((e) => { if (inR(e.date, r0, r1)) enc += Math.max(0, E.depEffect(e).cash); });
    E.getLedger().forEach((e) => { if (e.k === 'accordé' && inR(e.date, r0, r1)) cr += E.num(e.m); });
    E.getChgs().forEach((e) => { if (inR(e.date, r0, r1)) ch += E.num(e.m); });
    return { b, t: kg / 1000, enc, cr, ch };
  };
  const A = calc(a0, a1), B = calc(b0, b1);
  const f2 = (x) => (Math.round(x * 100) / 100).toLocaleString('fr-FR');
  const M = [['hoEnc', 'enc', (x) => fm(x) + ' DH', 1], ['tabTon', 't', (x) => f2(x) + ' t', 1], ['hoBoutV', 'b', (x) => x.toLocaleString('fr-FR'), 1], ['hoCredA', 'cr', (x) => fm(x) + ' DH', -1], ['hoChg', 'ch', (x) => fm(x) + ' DH', -1]];
  return (
    <section className="card">
      <h2 style={{ marginBottom: 2 }}>{t('hoCmp')}</h2>
      <p className="note" style={{ marginTop: 0 }}>{t('hoCmpS').replace('{d}', d)}</p>
      <div className="cmp">
        {M.map(([k, f, fmt, good]) => {
          const a = A[f], b = B[f], pct = b ? ((a - b) / b) * 100 : null, up = a >= b;
          const ok = a === b ? null : (up ? good > 0 : good < 0);
          return (
            <div className="cmp-c" key={f}>
              <span className="lab">{k === 'hoEnc' ? t('tabEnc') : t(k)}</span>
              <b className="val"><Num><CountUp value={a} fmt={fmt} /></Num></b>
              <div className={'dl ' + (ok == null ? 'eq' : ok ? 'good' : 'bad')}>
                {pct == null ? (a ? t('hoNew') : '—') : <>{up ? '▲' : '▼'} <Num>{(up ? '+' : '') + Math.round(pct)}</Num>%</>}
              </div>
              <small>{t('hoVs')} : <Num>{fmt(b)}</Num></small>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Classement({ now }) {
  const [prev, setPrev] = useState(false);
  const d = new Date(now.getFullYear(), now.getMonth() - (prev ? 1 : 0), 15);
  const m = iso(d).slice(0, 7);
  const M = new Map();
  E.getJournal().filter((tr) => String(tr.date).startsWith(m) && tr.livreur && tr.livreur !== '—').forEach((tr) => {
    const o = M.get(tr.livreur) || { nom: tr.livreur, n: 0, b: 0, kg: 0, man: 0 };
    (tr.gaz || []).forEach((g, i) => { const q = Math.max(0, E.num(g.s) - E.num(g.r) - E.num(g.d)); o.b += q; o.kg += q * KG[i]; });
    const e = E.calc(tr).ecart; if (e < -0.5) o.man += -e;
    o.n++; M.set(tr.livreur, o);
  });
  const L = [...M.values()].sort((a, b) => b.kg - a.kg);
  const max = Math.max(1, ...L.map((x) => x.kg));
  const MED = ['🥇', '🥈', '🥉'];
  return (
    <section className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>{t('hoRank')}</h2>
        <div className="seg">
          <button type="button" aria-pressed={!prev} onClick={() => setPrev(false)}>{t('hoCeMois')}</button>
          <button type="button" aria-pressed={prev} onClick={() => setPrev(true)}>{t('hoMoisP')}</button>
        </div>
      </div>
      {L.length ? (
        <div className="scroll" style={{ marginTop: 12 }}><table className="ho-rank">
          <thead><tr><th className="l">#</th><th className="l">{t('hoLiv')}</th><th className="l" style={{ minWidth: 160 }}>{t('hoTon')}</th><th>{t('hoBout')}</th><th>{t('hoNT')}</th><th>{t('hoManque')}</th></tr></thead>
          <tbody>
            {L.map((x, i) => (
              <tr key={x.nom}>
                <td className="l rk">{MED[i] || i + 1}</td>
                <td className="l"><b><WithAv nom={x.nom} size={30} /></b></td>
                <td className="l"><div className="rkbar"><i style={{ width: (x.kg / max) * 100 + '%' }} /><span><Num>{(Math.round(x.kg / 10) / 100).toLocaleString('fr-FR')}</Num> t</span></div></td>
                <td><Num>{x.b.toLocaleString('fr-FR')}</Num></td>
                <td><Num>{x.n}</Num></td>
                <td style={{ color: x.man ? 'var(--redt)' : 'var(--green)', fontWeight: 700 }}>{x.man ? <><Num>{fm(x.man)}</Num> DH</> : '✓'}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      ) : <p className="note">{t('hoNoData')}</p>}
    </section>
  );
}

export default function Accueil({ user }) {
  const [decl, setDecl] = useState([]);
  const [now, setNow] = useState(() => (window.__gtNow ? new Date(window.__gtNow) : new Date()));
  useEffect(() => {
    let prevN = -1;
    const load = () => api('/api/decl').then((L) => { const P = L.filter((d) => d.status === 'envoyee'); if (prevN >= 0 && P.length > prevN) play('notif'); prevN = P.length; setDecl(P); }).catch(() => {});
    load(); const iv = setInterval(() => { load(); if (!window.__gtNow) setNow(new Date()); }, 60000); return () => clearInterval(iv);
  }, []);
  const ar = E.getLang() === 'ar';
  const today = iso(now), mois = today.slice(0, 7);

  // chiffres du jour
  const toursJ = E.getJournal().filter((tr) => tr.date === today);
  const encT = toursJ.reduce((a, tr) => a + E.calc(tr).verse, 0);
  const encD = E.getDeps().filter((d) => d.date === today).reduce((a, d) => a + Math.max(0, E.depEffect(d).cash), 0);
  const V = ventesParJour();
  const ND = typeof window !== 'undefined' && window.innerWidth < 640 ? 7 : 14;
  const days = [...Array(ND)].map((_, k) => { const d = new Date(now); d.setDate(d.getDate() - (ND - 1) + k); const date = iso(d); const q = V.get(date) || [0, 0, 0, 0, 0]; return { date, q, n: q.reduce((a, x) => a + x, 0), kg: q.reduce((a, x, i) => a + x * KG[i], 0) }; });
  const venduJ = days[ND - 1].n;
  const tonM = [...V.entries()].filter(([d]) => d.startsWith(mois)).reduce((a, [, q]) => a + q.reduce((s, x, i) => s + x * KG[i], 0), 0) / 1000;
  const livs = E.getStaff().filter((s) => s.actif !== false && s.role === 'livreur');
  const clos = new Set(toursJ.map((tr) => tr.livreur));

  // notifications
  const N = [];
  lowStock().forEach((s) => N.push({ lv: 'crit', ic: 'alert', tx: fill('hoLow', { t: E.typL(E.TYPES[s.ty]), n: s.n, m: s.min }), go: 'stock' }));
  const dl = decl.filter((d) => d.kind !== 'gard').length, dg = decl.filter((d) => d.kind === 'gard').length;
  if (dl) N.push({ lv: 'warn', ic: 'cloture', tx: fill('hoDecl', { n: dl }), go: 'tournee' });
  camAlerts().forEach((a) => N.push({ lv: a.lv, ic: 'truck', tx: a.tx, go: 'camions' }));
  const ina = inactifs(21).length;
  if (ina) N.push({ lv: 'info', ic: 'clients', tx: fill('hoInact', { n: ina }), go: 'clients' });
  if (dg) N.push({ lv: 'warn', ic: 'stock', tx: fill('hoGard', { n: dg }), go: 'stock' });
  const d7 = new Date(now); d7.setDate(d7.getDate() - 6); const s7 = iso(d7);
  const manq = E.getJournal().filter((tr) => tr.date >= s7 && tr.date <= today).map((tr) => E.calc(tr).ecart).filter((e) => e < -0.5);
  if (manq.length) N.push({ lv: 'warn', ic: 'coins', tx: fill('hoEcart', { n: manq.length, m: fm(-manq.reduce((a, x) => a + x, 0)) }), go: 'clotures' });
  const pas = livs.filter((s) => !clos.has(s.nom));
  if (now.getHours() >= 17 && pas.length) N.push({ lv: 'info', ic: 'truck', tx: fill('hoPasClo', { n: pas.length, l: pas.map((s) => s.nom).join(', ') }), go: 'tournee' });

  const occ = occasion(now);
  const dateLong = now.toLocaleDateString(ar ? 'ar-MA' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const RAC = [['tournee', 'tabT', 'cloture'], ['depot', 'tabDep', 'depot'], ['stock', 'tabSt', 'stock'], ['credits', 'tabC', 'credits'], ['benefices', 'tabBenef', 'benef'], ['gasoil', 'tabGaz', 'truck'], ['camions', 'tabCam', 'truck']];

  return (
    <div className="wrap2 home">
      <section className={'ho-hero' + (occ && occ.th ? ' th-' + occ.th : '')}>
        <div className="ho-pat" aria-hidden="true" />
        {occ && occ.th === 'ramadan' && <div className="ho-stars" aria-hidden="true" />}
        <div className="ho-l">
          {occ && <div className="ho-occ"><span aria-hidden="true">{occ.em}</span> <b lang="ar" dir="rtl">{occ.ar}</b>{!ar && <> · {occ.fr}</>}</div>}
          <div className="ho-hi">{t(now.getHours() < 13 ? 'hoBonjour' : 'hoBonsoir')}{user && (user.nom || user.username) ? ', ' + (user.nom || user.username) : ''}</div>
          <h2 className="ho-w">{t('hoWelcome')}</h2>
          <div className="ho-dir"><span>{t('hoDir')}</span><b dir="ltr">ABDELKADER ASSOIL</b></div>
          <div className="ho-date"><span className="cap">{dateLong}</span> · {t('hoSub')}</div>
        </div>
        <div className="ho-shahada" lang="ar" dir="rtl" aria-label="لا إله إلا الله محمد رسول الله">
          <div className="l1">لَا إِلٰهَ إِلَّا ٱللّٰهُ</div>
          <div className="orn" aria-hidden="true"><span /><i>۞</i><span /></div>
          <div className="l2">مُحَمَّدٌ رَسُولُ ٱللّٰهِ</div>
        </div>
      </section>

      <div className="kpis ho-kpis">
        <div className="kpi dark"><span>{t('hoEnc')}</span><b><Num><CountUp value={encT + encD} fmt={fm} /></Num> <small style={{ display: 'inline', fontSize: 14 }}>DH</small></b><small>{t('hoEncS')}</small></div>
        <div className="kpi"><span>{t('hoTours')}</span><b><Num><CountUp value={toursJ.length} /></Num></b><small>{fill('hoToursS', { n: livs.length })}</small></div>
        <div className="kpi"><span>{t('hoVendu')}</span><b><Num><CountUp value={venduJ} /></Num></b><small><Num>{(Math.round(days[ND - 1].kg / 10) / 100).toLocaleString('fr-FR')}</Num> t</small></div>
        <div className="kpi"><span>{t('hoTonM')}</span><b><Num><CountUp value={tonM} fmt={(x) => (Math.round(x * 100) / 100).toLocaleString('fr-FR')} /></Num> t</b><small><a className="lk" href="#tonnage">{t('tabTon')} →</a></small></div>
      </div>

      <Meteo />

      <div className="ho-grid">
        <section className="card ho-notifs">
          <h2>{t('hoNotifs')} {N.length > 0 && <span className="ho-badge">{N.length}</span>}</h2>
          {N.length ? (
            <ul>
              {N.map((n, i) => (
                <li key={i} className={'n-' + n.lv}>
                  <span className="ic"><Icon name={n.ic} size={18} duo /></span>
                  <span className="tx">{n.tx}</span>
                  <a className="go" href={'#' + n.go}>{t('hoVoir')}</a>
                </li>
              ))}
            </ul>
          ) : <p className="ho-ok"><Icon name="check" size={18} /> {t('hoOk')}</p>}
        </section>
        <section className="card">
          <h2>{t('hoStock')}</h2>
          <StockBars />
        </section>
      </div>

      <section className="card">
        <h2>{t('hoVentes').replace('14', ND)}</h2>
        <VentesChart days={days} />
      </section>

      <MsgPanel user={user} />

      <Compare now={now} V={V} />

      <Classement now={now} />

      <WeekReport now={now} />

      <section className="card">
        <h2>{t('hoRac')}</h2>
        <div className="ho-rac">
          {RAC.map(([id, k, ic]) => <a key={id} href={'#' + id}><Icon name={ic} size={22} duo /><span>{t(k)}</span></a>)}
        </div>
      </section>
    </div>
  );
}
