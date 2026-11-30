import { Fragment, useMemo, useState } from 'react';
import * as E from '../engine/engine.js';
import { t, fm, Num, Kpi, Btn, EmptyRow, useForce } from '../components/ui.jsx';

/* Paie et présence des employés : pointage jour par jour (travaillé / à la maison / congé / repos),
   salaire au jour ou au mois, avances, primes, retenues, paiements, et ce qui reste à payer (avec report). */
Object.assign(E.I18N.fr, { tabPaie: 'Paie', khT: 'Khdama des camions (aides des livreurs)', khTot: 'Khdama des camions', khLiv: 'Livreur', khCam: 'Camion', khN: 'Tournées', khM: 'Payé aux khdama', paJT: 'Jours (tournées)', khNote: 'Total de la dépense « Main d’œuvre » (خدامة) déclarée dans les tournées, par livreur. Les aides changent souvent : ils ne sont pas suivis par nom. Cliquez une ligne pour le détail par jour.', paPres: 'Présence', paPaie: 'Paie', paMois: 'Mois', paPay: '+ Paiement / avance',
  st_P: 'Travaillé', st_A: 'À la maison (absent)', st_C: 'Congé payé', st_R: 'Repos / férié', paAuto: 'auto (tournée ou remorque ce jour-là)',
  paAll: 'Tous présents ce jour', paDay: 'Jour', paMode: 'Salaire', pa_jour: 'par jour', pa_mois: 'par mois', paTaux: 'Montant (DH)', paRegl: 'Régler',
  paJ: 'Jours', paDu: 'Dû du mois', paAv: 'Avances', paPr: 'Primes', paRt: 'Retenues', paPaye: 'Payé', paRep: 'Report', paReste: 'Reste à payer', paTrop: 'Trop payé',
  pk_salaire: 'Salaire payé', pk_avance: 'Avance', pk_prime: 'Prime', pk_retenue: 'Retenue', pk_primeRem: 'Prime remorque payée', paPrR: 'Primes remorque', paVoy: 'voyage(s)', paPayPr: 'Payer les primes', paPrAtt: 'payée au retour validé', paChgNote: 'Chaque paiement est ajouté aux Charges du jour où il est donné.', paCaisse: 'Sorti de la caisse du dépôt (ajouté aux Charges)', paModeP: 'Paiement',
  pm_esp: 'Espèces', pm_vir: 'Virement', pm_chq: 'Chèque', paEmp: 'Employé', paNoSal: 'salaire non réglé', paAvT: 'avance prise dans une tournée', paPrV: 'primes voyage remorque (déjà payées)',
  paNote: 'Salaire au mois : le montant fixe du mois. Salaire au jour ou à la semaine : compté sur les jours où l’employé a fait une tournée ou un voyage de remorque. Chaque paiement ou avance est ajouté aux Charges du jour où il est donné.',
  paSaved: 'Enregistré', paSem: 'Semaine', paSemDu: 'Semaine du (lundi)', pa_semaine: 'par semaine', paDel: 'Supprimer ce mouvement ?', paTot: 'Total à payer aux employés' });
Object.assign(E.I18N.ar, { tabPaie: 'الأجور', khT: 'الخدامة ديال الكاميوات', khTot: 'الخدامة ديال الكاميوات', khLiv: 'الموزع', khCam: 'الكاميو', khN: 'الجولات', khM: 'لي تخلص للخدامة', paJT: 'الأيام (جولات)', khNote: 'مجموع مصاريف «خدامة» المصرح بها في الجولات، حسب كل موزع. الخدامة كيتبدلو، داكشي علاش ما كيتبعوش بالسمية.', paPres: 'الحضور', paPaie: 'الأجور', paMois: 'الشهر', paPay: '+ أداء / تسبيق',
  st_P: 'خدام', st_A: 'فالدار (غائب)', st_C: 'عطلة مؤدى عنها', st_R: 'راحة / عيد', paAuto: 'تلقائي (جولة أو مقطورة)', paAll: 'الكل حاضر هاد النهار', paDay: 'النهار',
  paMode: 'الأجرة', pa_jour: 'باليوم', pa_mois: 'بالشهر', paTaux: 'المبلغ (درهم)', paRegl: 'ضبط', paJ: 'الأيام', paDu: 'المستحق', paAv: 'التسبيقات', paPr: 'المنح', paRt: 'الاقتطاعات',
  paPaye: 'المؤدى', paRep: 'المرحّل', paReste: 'الباقي للأداء', paTrop: 'مؤدى زائد', pk_salaire: 'أجرة مؤداة', pk_avance: 'تسبيق', pk_prime: 'منحة', pk_retenue: 'اقتطاع', pk_primeRem: 'منحة المقطورة مؤداة', paPrR: 'منح المقطورة', paVoy: 'رحلة', paPayPr: 'أداء المنح', paPrAtt: 'تؤدى عند تأكيد الرجوع', paChgNote: 'كل أداء يُسجل في مصاريف اليوم.',
  paCaisse: 'خرجت من صندوق الدبو (تزاد للمصاريف)', paModeP: 'طريقة الأداء', pm_esp: 'نقدا', pm_vir: 'تحويل', pm_chq: 'شيك', paEmp: 'المستخدم', paNoSal: 'الأجرة غير مضبوطة',
  paAvT: 'تسبيق من جولة', paPrV: 'منح المقطورة (مؤداة)', paNote: 'الأجرة بالشهر: المبلغ الثابت. باليوم أو بالأسبوع: كتحسب على الأيام لي دار فيها جولة أو سفر بالمقطورة. كل أداء أو تسبيق كيتزاد للمصاريف ديال داك النهار.', paSaved: 'تم الحفظ', paSem: 'الأسبوع', paSemDu: 'أسبوع (من الإثنين)', pa_semaine: 'بالأسبوع', paDel: 'حذف؟', paTot: 'مجموع الباقي للمستخدمين' });

const ST = ['', 'P', 'A', 'C', 'R'];
const COL = { P: '#17663A', A: '#C0392B', C: '#1B6FA8', R: '#8A8F98' };
const KINDS = ['salaire', 'avance'];
const nDays = (m) => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
const iso = (m, d) => `${m}-${String(d).padStart(2, '0')}`;
const prevM = (m) => { const d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 2, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };

function useData() {
  const force = useForce();
  const pt = E.store.get('gt_pointage', []) || [];
  const pa = E.store.get('gt_paie', []) || [];
  const savePt = (L) => { E.store.set('gt_pointage', L); force(); };
  const savePa = (L) => { E.store.set('gt_paie', L); force(); };
  return { pt, pa, savePt, savePa };
}

// jours travaillés « automatiques » : tournée enregistrée ou voyage de remorque
function autoDays(s) {
  const S = new Set();
  E.getJournal().forEach((tr) => { if (tr.lid === s.id || (tr.livreur && E.ck(tr.livreur) === E.ck(s.nom))) S.add(tr.date); });
  E.getStk().forEach((e) => { if (e.k === 'rem' && e.sid === s.id) { S.add(e.dateDep); if (e.dateRet) S.add(e.dateRet); } });
  return S;
}

// khdama des camions (aides du livreur) : on ne les suit pas par nom (ils changent), seulement par livreur / camion,
// à partir des dépenses « Main d’œuvre » (خدامة) des tournées
const isMO = (d) => /main d.?(œ|oe)uvre/i.test(String(d.cat || ''));
export function khdama(from, to) {
  const G = new Map();
  E.getJournal().filter((tr) => tr.date >= from && tr.date <= to).forEach((tr) => {
    const m = (tr.depenses || []).filter(isMO).reduce((a, d) => a + E.depVal(d), 0);
    if (!m) return;
    const liv = tr.livreur && tr.livreur !== '—' ? tr.livreur : '—';
    const g = G.get(liv) || { liv, cam: new Set(), m: 0, n: 0, det: [] };
    g.m += m; g.n++; if (tr.camion) g.cam.add(tr.camion); g.det.push({ date: tr.date, m, cam: tr.camion });
    G.set(liv, g);
  });
  return [...G.values()].map((g) => ({ ...g, m: Math.round(g.m * 100) / 100, cam: [...g.cam].join(', ') })).sort((a, b) => b.m - a.m);
}
function KhdamaCard({ kh, perLab }) {
  const [op, setOp] = useState('');
  const tot = kh.reduce((a, x) => a + x.m, 0);
  return (
    <section className="card"><h2>{t('khT')} — {perLab}</h2>
      <div className="scroll"><table>
        <thead><tr><th className="l">{t('khLiv')}</th><th className="l">{t('khCam')}</th><th>{t('khN')}</th><th>{t('khM')}</th></tr></thead>
        <tbody>
          {kh.length ? kh.map((x) => (
            <Fragment key={x.liv}>
              <tr style={{ cursor: 'pointer' }} onClick={() => setOp(op === x.liv ? '' : x.liv)}>
                <td className="l"><b>{x.liv}</b></td><td className="l">{x.cam || '—'}</td><td>{x.n}</td><td><b><Num>{fm(x.m)}</Num></b></td>
              </tr>
              {op === x.liv && <tr><td colSpan={4} className="l" style={{ background: 'var(--soft)' }}>{x.det.sort((a, b) => a.date.localeCompare(b.date)).map((d, i) => <span key={i} style={{ marginInlineEnd: 14, whiteSpace: 'nowrap' }}><Num>{E.dfr(d.date)}</Num> · <b><Num>{fm(d.m)}</Num></b>{d.cam ? ' · ' + d.cam : ''}</span>)}</td></tr>}
            </Fragment>
          )) : <EmptyRow cols={4} />}
        </tbody>
        {kh.length > 0 && <tfoot><tr><td className="l" colSpan={3}><b>Total</b></td><td><b><Num>{fm(tot)}</Num></b></td></tr></tfoot>}
      </table></div>
      <p className="note">{t('khNote')}</p>
    </section>
  );
}

const addD = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const monday = (d) => { const x = new Date(d + 'T12:00:00'); const w = (x.getDay() + 6) % 7; return addD(d, -w); };
const cfgOf = (s, pa) => [...pa].reverse().find((x) => x.k === 'cfg' && x.sid === s.id) || null;
// salaire « au jour » : par jour ; « à la semaine » : 1/6 par jour travaillé (6 jours = la semaine) ; « au mois » : fixe − 1/26 par absence
const dayRate = (cfg) => (!cfg ? 0 : cfg.mode === 'jour' ? E.num(cfg.taux) : cfg.mode === 'semaine' ? E.num(cfg.taux) / 6 : 0);

// calcul sur une période [from, to] (dates incluses)
export function calcRange(s, from, to, pt, pa, auto, cfg = cfgOf(s, pa)) {
  // plus de pointage : au mois = salaire fixe ; au jour / à la semaine = jours avec une tournée ou un voyage de remorque
  const c = { P: [...auto].filter((d) => d >= from && d <= to).length, A: 0, C: 0, R: 0 };
  let du = 0;
  if (cfg) {
    if (cfg.mode === 'mois') { const full = from.endsWith('-01') && addD(to, 1).endsWith('-01') && from.slice(0, 7) === to.slice(0, 7); du = full ? E.num(cfg.taux) : 0; }
    else du = dayRate(cfg) * c.P;
  }
  du = Math.round(du * 100) / 100;
  const mv = pa.filter((x) => x.sid === s.id && x.k !== 'cfg' && x.date >= from && x.date <= to);
  const sum = (k) => mv.filter((x) => x.k === k).reduce((a, x) => a + E.num(x.m), 0);
  const avT = E.getJournal().filter((tr) => tr.date >= from && tr.date <= to).reduce((a, tr) => a + tr.depenses.filter((d) => d.cat === 'Avance salaire' && E.ck(d.lib) && E.ck(d.lib) === E.ck(s.nom)).reduce((b, d) => b + E.depVal(d), 0), 0);
  // primes remorque : dues pour chaque voyage parti dans la période ; payées = paiements « prime remorque » (+ anciennes charges automatiques)
  const voy = E.getStk().filter((e) => e.k === 'rem' && e.sid === s.id && String(e.dateDep) >= from && String(e.dateDep) <= to);
  const prR = voy.reduce((a, e) => a + E.num(e.prime), 0);
  // payée automatiquement quand le gérant valide le retour (charge « remorque » liée au voyage)
  const ids = new Set(voy.map((e) => e.id));
  const prOld = E.getChgs().filter((e) => e.src === 'remorque' && ids.has(e.rid)).reduce((a, e) => a + e.m, 0);
  const r = { cfg, c, du, av: sum('avance') + avT, avT, pr: sum('prime'), rt: sum('retenue'), paye: sum('salaire'), prR, nVoy: voy.length, prP: sum('primeRem') + prOld, mv };
  r.solde = r.du + r.prR + r.pr - r.rt - r.av - r.paye - r.prP;
  return r;
}
const monthRange = (m) => [m + '-01', iso(m, nDays(m))];
export const calcMois = (s, m, pt, pa, auto) => calcRange(s, ...monthRange(m), pt, pa, auto);

// ce qui restait dû avant « from » (report)
function report(s, from, pt, pa, auto) {
  const ds = [...pt.filter((x) => x.sid === s.id).map((x) => x.d), ...pa.filter((x) => x.sid === s.id && x.k !== 'cfg').map((x) => x.date), ...[...auto]].filter(Boolean).sort();
  if (!ds.length || ds[0] >= from) return 0;
  const cfg = cfgOf(s, pa);
  if (cfg && cfg.mode === 'mois') {
    // mois complets avant le mois de « from », puis les mouvements du mois en cours avant « from »
    let mm = ds[0].slice(0, 7), tot = 0, guard = 0;
    while (mm < from.slice(0, 7) && guard++ < 240) { tot += calcMois(s, mm, pt, pa, auto).solde; const d = new Date(+mm.slice(0, 4), +mm.slice(5, 7), 1); mm = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
    if (!from.endsWith('-01')) tot += calcRange(s, from.slice(0, 7) + '-01', addD(from, -1), pt, pa, auto, null).solde;
    return Math.round(tot * 100) / 100;
  }
  return Math.round(calcRange(s, ds[0], addD(from, -1), pt, pa, auto).solde * 100) / 100;
}

function PayForm({ staff, init, onSave, onClose }) {
  const [f, setF] = useState({ sid: '', k: 'salaire', date: new Date().toISOString().slice(0, 10), m: '', mode: 'esp', caisse: true, lib: '', ...init });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true">
        <h2>{t('paPay').replace('+ ', '')}</h2>
        <div className="seg" role="group" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
          {KINDS.map((k) => <button key={k} type="button" aria-pressed={f.k === k} onClick={() => setF({ ...f, k })}>{t('pk_' + k)}</button>)}
        </div>
        <div className="frm">
          <label className="f"><span>{t('paEmp')}</span><select value={f.sid} onChange={set('sid')}><option value="">—</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.id} · {s.nom}</option>)}</select></label>
          <label className="f"><span>{t('date')}</span><input type="date" value={f.date} onChange={set('date')} /></label>
          <label className="f"><span>{t('montant')} (DH)</span><input type="number" min="0" step="0.01" inputMode="decimal" value={f.m} onChange={set('m')} autoFocus /></label>
          {(f.k === 'salaire' || f.k === 'avance') && <label className="f"><span>{t('paModeP')}</span><select value={f.mode} onChange={set('mode')}>{['esp', 'vir', 'chq'].map((m) => <option key={m} value={m}>{t('pm_' + m)}</option>)}</select></label>}
          <label className="f" style={{ gridColumn: '1/-1' }}><span>{t('detail')}</span><input value={f.lib} onChange={set('lib')} /></label>
        </div>
        {(f.k === 'salaire' || f.k === 'avance') && f.mode === 'esp' && (
          <p className="note">{t('paChgNote')}</p>
        )}
        {err && <p className="warn">{err}</p>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
          <Btn onClick={onClose}>{t('cancel')}</Btn>
          <Btn p onClick={() => { if (!f.sid) return setErr(t('paEmp') + ' ?'); if (!(E.num(f.m) > 0)) return setErr(t('montReq')); onSave(f); }}>{t('saveL')}</Btn>
        </div>
      </div>
    </div>
  );
}

export default function Paie() {
  const { pt, pa, savePt, savePa } = useData();
  const [m, setM] = useState(new Date().toISOString().slice(0, 7));
  const [vue, setVue] = useState('mois'); // mois | semaine
  const [wk, setWk] = useState(monday(new Date().toISOString().slice(0, 10)));
  const [tab, setTab] = useState('paie');
  const [form, setForm] = useState(null);
  const [cfgFor, setCfgFor] = useState(null);
  const [open, setOpen] = useState('');
  const [day, setDay] = useState(new Date().getDate());
  const staff = E.getStaff().filter((s) => s.actif !== false);
  const autos = useMemo(() => new Map(staff.map((s) => [s.id, autoDays(s)])), [staff.length, E.getJournal().length, E.getStk().length]);
  const N = nDays(m);
  const ptMap = new Map(pt.filter((x) => x.d.startsWith(m)).map((x) => [x.sid + '|' + x.d, x.st]));

  const cycle = (sid, d) => {
    const k = iso(m, d), cur = ptMap.get(sid + '|' + k) || '';
    const nx = ST[(ST.indexOf(cur) + 1) % ST.length];
    const L = pt.filter((x) => !(x.sid === sid && x.d === k));
    if (nx) L.push({ sid, d: k, st: nx });
    savePt(L);
  };
  const allDay = () => { const k = iso(m, day); const L = pt.filter((x) => !(x.d === k && staff.some((s) => s.id === x.sid))); staff.forEach((s) => L.push({ sid: s.id, d: k, st: 'P' })); savePt(L); };

  const savePay = (f) => {
    const id = 'p' + Date.now();
    const rec = { id, sid: f.sid, k: f.k, date: f.date, m: E.num(f.m), mode: f.mode, lib: f.lib, caisse: true };
    // tout paiement donné au personnel = charge du jour où il est donné
    E.setPaieChg(id, { date: f.date, cat: f.k === 'primeRem' ? 'primeRem' : 'salaire', sid: f.sid, veh: f.k === 'primeRem' ? 'Remorque' : '', lib: t('pk_' + f.k) + (f.lib ? ' — ' + f.lib : ''), m: rec.m, mode: f.mode });
    savePa([...pa, rec]); setForm(null); E.toast(t('paSaved'));
  };
  const delPay = (x) => { if (!window.confirm(t('paDel'))) return; if (x.caisse) E.setPaieChg(x.id, null); savePa(pa.filter((y) => y.id !== x.id)); };
  const saveCfg = (sid, mode, taux) => { savePa([...pa, { id: 'cfg' + Date.now(), k: 'cfg', sid, mode, taux: E.num(taux), date: new Date().toISOString().slice(0, 10) }]); setCfgFor(null); };

  const [from, to] = vue === 'semaine' ? [wk, addD(wk, 6)] : monthRange(m);
  const perLab = vue === 'semaine' ? E.dfr(from) + ' → ' + E.dfr(to) : m;
  const rows = staff.map((s) => { const a = autos.get(s.id) || new Set(); const r = calcRange(s, from, to, pt, pa, a); r.rep = report(s, from, pt, pa, a); r.reste = Math.round((r.rep + r.solde) * 100) / 100; return [s, r]; })
    .filter(([, r]) => vue === 'mois' || !r.cfg || r.cfg.mode !== 'mois');
  const totReste = rows.reduce((a, [, r]) => a + Math.max(0, r.reste), 0);
  const kh = khdama(from, to);

  return (
    <div className="wrap2">
      <section className="card">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'end', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'end', flexWrap: 'wrap' }}>
            <div className="seg" role="group">
              <button type="button" aria-pressed={vue === 'mois'} onClick={() => setVue('mois')}>{t('mois')}</button>
              <button type="button" aria-pressed={vue === 'semaine'} onClick={() => { setVue('semaine'); setTab('paie'); }}>{t('paSem')}</button>
            </div>
            {vue === 'mois'
              ? <label className="f"><span>{t('paMois')}</span><input type="month" value={m} onChange={(e) => setM(e.target.value || m)} /></label>
              : <label className="f"><span>{t('paSemDu')}</span><span style={{ display: 'flex', gap: 4 }}><button type="button" className="btn s" onClick={() => setWk(addD(wk, -7))}>‹</button><input type="date" value={wk} onChange={(e) => e.target.value && setWk(monday(e.target.value))} /><button type="button" className="btn s" onClick={() => setWk(addD(wk, 7))}>›</button></span></label>}
          </div>
          <Btn p onClick={() => setForm({})}>{t('paPay')}</Btn>
        </div>
      </section>
      <div className="kpis">
        <Kpi label={t('paTot')} value={fm(totReste)} color={totReste > 0 ? 'var(--redt)' : undefined} />
        <Kpi label={t('paPaye') + ' (' + perLab + ')'} value={fm(rows.reduce((a, [, r]) => a + r.paye, 0))} />
        <Kpi label={t('paAv')} value={fm(rows.reduce((a, [, r]) => a + r.av, 0))} />
        <Kpi dark label={t('khTot')} value={fm(kh.reduce((a, x) => a + x.m, 0))} small={kh.map((x) => x.liv + ' ' + fm(x.m)).join(' · ')} />
      </div>

      {false ? (
        <section className="card"><h2>{t('paPres')} — {m}</h2>
          <div className="fbar" style={{ marginBottom: 10 }}>
            <label className="f"><span>{t('paDay')}</span><input type="number" min="1" max={N} value={day} onChange={(e) => setDay(Math.min(N, Math.max(1, +e.target.value || 1)))} style={{ width: 80 }} /></label>
            <Btn s onClick={allDay}>{t('paAll')} ({day})</Btn>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', fontSize: 13 }}>
              {['P', 'A', 'C', 'R'].map((k) => <span key={k}><b style={{ background: COL[k], color: '#fff', borderRadius: 5, padding: '1px 6px' }}>{k}</b> {t('st_' + k)}</span>)}
              <span><b style={{ background: '#DCEFE3', color: '#17663A', borderRadius: 5, padding: '1px 6px' }}>P</b> {t('paAuto')}</span>
            </div>
          </div>
          <div className="scroll"><table className="pres">
            <thead><tr><th className="l">{t('paEmp')}</th>{Array.from({ length: N }, (_, i) => { const wd = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, i + 1).getDay(); return <th key={i} style={{ padding: '4px 2px', color: wd === 0 ? 'var(--redt)' : undefined }}>{i + 1}</th>; })}<th>P</th><th>A</th><th>C</th></tr></thead>
            <tbody>
              {rows.length ? rows.map(([s, r]) => (
                <tr key={s.id}>
                  <td className="l" style={{ whiteSpace: 'nowrap' }}><b>{s.nom}</b> <small className="idb">{s.id}</small></td>
                  {Array.from({ length: N }, (_, i) => {
                    const k = iso(m, i + 1), v = ptMap.get(s.id + '|' + k) || '', au = !v && (autos.get(s.id) || new Set()).has(k);
                    return (
                      <td key={i} style={{ padding: 1 }}>
                        <button type="button" onClick={() => cycle(s.id, i + 1)} title={k + (au ? ' · ' + t('paAuto') : v ? ' · ' + t('st_' + v) : '')}
                          style={{ width: 24, height: 26, border: '1px solid #E5E1D8', borderRadius: 5, cursor: 'pointer', fontWeight: 800, fontSize: 12, padding: 0,
                            background: v ? COL[v] : au ? '#DCEFE3' : '#fff', color: v ? '#fff' : au ? '#17663A' : '#bbb' }}>{v || (au ? 'P' : '·')}</button>
                      </td>
                    );
                  })}
                  <td><b>{r.c.P}</b></td><td style={{ color: r.c.A ? 'var(--redt)' : undefined }}><b>{r.c.A}</b></td><td>{r.c.C}</td>
                </tr>
              )) : <EmptyRow cols={N + 4} />}
            </tbody>
          </table></div>
          <p className="note">{t('paNote')}</p>
        </section>
      ) : (
        <section className="card"><h2>{t('paPaie')} — {perLab}</h2>
          <div className="scroll"><table>
            <thead><tr><th className="l">{t('paEmp')}</th><th className="l">{t('paMode')}</th><th>{t('paJT')}</th><th>{t('paDu')}</th><th>{t('paPrR')}</th><th>{t('paAv')}</th><th>{t('paPaye')}</th><th>{t('paRep')}</th><th>{t('paReste')}</th><th></th></tr></thead>
            <tbody>
              {rows.map(([s, r]) => (
                <Fragment key={s.id}>
                  <tr style={{ cursor: 'pointer' }} onClick={() => setOpen(open === s.id ? '' : s.id)}>
                    <td className="l"><b>{s.nom}</b> <small className="idb">{s.id}</small></td>
                    <td className="l" onClick={(e) => e.stopPropagation()}>
                      {cfgFor === s.id ? <CfgEdit cfg={r.cfg} onSave={(mo, tx) => saveCfg(s.id, mo, tx)} onCancel={() => setCfgFor(null)} />
                        : <button type="button" className="lk" onClick={() => setCfgFor(s.id)}>{r.cfg ? fm(r.cfg.taux) + ' DH ' + t('pa_' + r.cfg.mode) : <span style={{ color: 'var(--redt)' }}>{t('paNoSal')}</span>}</button>}
                    </td>
                    <td>{r.cfg && r.cfg.mode !== 'mois' ? r.c.P : ''}</td>
                    <td><Num>{fm(r.du)}</Num></td>
                    <td>{r.prR ? <><Num>{fm(r.prR)}</Num><div className="note" style={{ margin: 0 }}>{r.nVoy} {t('paVoy')}{r.prR - r.prP > 0.009 ? ' · ' + t('paPrAtt') : ' ✓'}</div></> : ''}</td>
                    <td>{r.av ? <Num>−{fm(r.av)}</Num> : ''}{r.avT ? <div className="note" style={{ margin: 0 }} title={t('paAvT')}>{t('paAvT')} {fm(r.avT)}</div> : null}</td>
                    <td>{r.paye + r.prP ? <Num>−{fm(r.paye + r.prP)}</Num> : ''}</td>
                    <td>{r.rep ? <Num>{fm(r.rep)}</Num> : ''}</td>
                    <td><b style={{ color: r.reste > 0.009 ? 'var(--redt)' : r.reste < -0.009 ? '#8A4B00' : 'var(--green)' }}><Num>{fm(Math.abs(r.reste))}</Num></b>{r.reste < -0.009 ? <div className="note" style={{ margin: 0 }}>{t('paTrop')}</div> : null}</td>
                    <td onClick={(e) => e.stopPropagation()} style={{ whiteSpace: 'nowrap' }}><Btn s p onClick={() => setForm({ sid: s.id, k: 'salaire', m: r.reste > 0 ? String(Math.round((r.reste - Math.max(0, r.prR - r.prP)) * 100) / 100 || '') : '' })}>{t('pk_salaire')}</Btn></td>
                  </tr>
                  {open === s.id && (
                    <tr key={s.id + 'd'}><td colSpan={11} className="l" style={{ background: '#FAF8F3' }}>
                      {r.mv.length ? r.mv.sort((a, b) => a.date.localeCompare(b.date)).map((x) => (
                        <div key={x.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '3px 0' }}>
                          <Num>{E.dfr(x.date)}</Num><b>{t('pk_' + x.k)}</b><Num>{fm(x.m)}</Num><span className="note" style={{ margin: 0 }}>{x.mode ? t('pm_' + x.mode) : ''}{x.caisse ? ' · caisse' : ''}{x.lib ? ' · ' + x.lib : ''}</span>
                          <button type="button" className="x" onClick={() => delPay(x)}>×</button>
                        </div>
                      )) : <span className="note">—</span>}
                    </td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table></div>
          <p className="note">{t('paNote')}</p>
        </section>
      )}
      <KhdamaCard kh={kh} perLab={perLab} />
      {form && <PayForm staff={staff} init={form} onSave={savePay} onClose={() => setForm(null)} />}
    </div>
  );
}

function CfgEdit({ cfg, onSave, onCancel }) {
  const [mo, setMo] = useState(cfg ? cfg.mode : 'mois');
  const [tx, setTx] = useState(cfg ? String(cfg.taux) : '');
  return (
    <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
      <input type="number" min="0" value={tx} onChange={(e) => setTx(e.target.value)} style={{ width: 80 }} autoFocus />
      <select value={mo} onChange={(e) => setMo(e.target.value)}><option value="mois">{t('pa_mois')}</option><option value="semaine">{t('pa_semaine')}</option><option value="jour">{t('pa_jour')}</option></select>
      <Btn s p onClick={() => onSave(mo, tx)}>✓</Btn><button type="button" className="x" onClick={onCancel}>×</button>
    </span>
  );
}
