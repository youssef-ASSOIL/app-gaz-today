import { useState } from 'react';
import * as E from '../engine/engine.js';
import { t, Btn, Num, useForce } from '../components/ui.jsx';

// Papiers et entretien des camions : assurance, visite technique, vignette, extincteur, vidange.
// Alerte 15 jours avant l'échéance (et vidange selon le kilométrage relevé à la pompe, page Gasoil).
Object.assign(E.I18N.fr, {
  tabCam: 'Camions — papiers', caT: 'Papiers et entretien des camions', caAss: 'Assurance', caVis: 'Visite technique', caVig: 'Vignette', caExt: 'Extincteur',
  caVid: 'Vidange', caVidD: 'Dernière vidange (date)', caVidK: 'Km à la dernière vidange', caVidI: 'Vidange tous les (km)', caKm: 'Km actuel', caKmG: 'dernier km noté au gasoil',
  caFin: 'Valable jusqu’au', caEdit: 'Modifier', caSave: 'Enregistrer', caSaved: 'Enregistré', caChauf: 'Chauffeur', caNote: 'Remarque',
  caExp: 'expiré depuis {n} j', caJ: 'dans {n} j', caOk: 'OK', caNone: 'à saisir', caVidDue: 'vidange dépassée de {n} km', caVidSoon: 'vidange dans {n} km',
  caHelp: 'Saisissez la date de fin de chaque papier. L’alerte apparaît sur l’accueil 15 jours avant. Le kilométrage se met à jour tout seul avec les pleins de gasoil (si le km est noté).',
  caAlert: '{c} — {d} : {s}',
});
Object.assign(E.I18N.ar, {
  tabCam: 'الكاميوات — الأوراق', caT: 'الأوراق والصيانة ديال الكاميوات', caAss: 'التأمين', caVis: 'الفيزيت التقنية', caVig: 'الفينييط', caExt: 'الطفاية',
  caVid: 'الفيدانج', caVidD: 'آخر فيدانج (التاريخ)', caVidK: 'الكيلومترات فـ آخر فيدانج', caVidI: 'الفيدانج كل (كلم)', caKm: 'الكيلومترات دابا', caKmG: 'آخر كلم مكتوب فـ الغازوال',
  caFin: 'صالح حتى', caEdit: 'تعديل', caSave: 'سجل', caSaved: 'تسجل', caChauf: 'الشيفور', caNote: 'ملاحظة',
  caExp: 'سالا هادي {n} يوم', caJ: 'باقي {n} يوم', caOk: 'مزيان', caNone: 'خاصو يتكتب', caVidDue: 'الفيدانج فات بـ {n} كلم', caVidSoon: 'الفيدانج باقي {n} كلم',
  caHelp: 'كتب تاريخ النهاية ديال كل ورقة. التنبيه كيبان فـ الرئيسية 15 يوم قبل. الكيلومترات كتتحدّث بوحدها من الغازوال (إلا تكتب الكلم).',
  caAlert: '{c} — {d} : {s}',
});

const DOCS = [['ass', 'caAss'], ['vis', 'caVis'], ['vig', 'caVig'], ['ext', 'caExt']];
const SOON = 15;
const todayD = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const daysTo = (iso) => Math.round((new Date(iso + 'T00:00:00') - todayD()) / 864e5);
const fill = (s, o) => Object.entries(o).reduce((a, [k, v]) => a.replace('{' + k + '}', v), t(s));

export const getCamDocs = () => E.store.get('gt_camdocs', {}) || {};
const kmGasoil = (cam) => (E.store.get('gt_gasoil', []) || []).filter((g) => g.camion === cam && E.num(g.km)).reduce((m, g) => Math.max(m, E.num(g.km)), 0);
const camions = () => [...new Set([...E.CAMIONS, ...Object.keys(getCamDocs())])].filter(Boolean);

function etat(iso) {
  if (!iso) return { lv: 'none', tx: t('caNone') };
  const n = daysTo(iso);
  if (n < 0) return { lv: 'crit', tx: fill('caExp', { n: -n }), n };
  if (n <= SOON) return { lv: 'warn', tx: fill('caJ', { n }), n };
  return { lv: 'ok', tx: fill('caJ', { n }), n };
}
function vidange(cam, c) {
  const km = Math.max(E.num(c.km), kmGasoil(cam)), last = E.num(c.vidK), every = E.num(c.vidI) || 10000;
  if (!km || !last) return { lv: 'none', tx: t('caNone'), km };
  const rest = last + every - km;
  if (rest < 0) return { lv: 'crit', tx: fill('caVidDue', { n: (-rest).toLocaleString('fr-FR') }), km };
  if (rest <= 1000) return { lv: 'warn', tx: fill('caVidSoon', { n: rest.toLocaleString('fr-FR') }), km };
  return { lv: 'ok', tx: fill('caVidSoon', { n: rest.toLocaleString('fr-FR') }), km };
}

// alertes pour la page d'accueil
export function camAlerts() {
  const D = getCamDocs(), out = [];
  camions().forEach((cam) => {
    const c = D[cam] || {};
    DOCS.forEach(([k, l]) => { const e = etat(c[k]); if (e.lv === 'crit' || e.lv === 'warn') out.push({ lv: e.lv, tx: fill('caAlert', { c: cam, d: t(l), s: e.tx }) }); });
    const v = vidange(cam, c); if (v.lv === 'crit' || v.lv === 'warn') out.push({ lv: v.lv, tx: fill('caAlert', { c: cam, d: t('caVid'), s: v.tx }) });
  });
  return out.sort((a, b) => (a.lv === 'crit' ? 0 : 1) - (b.lv === 'crit' ? 0 : 1));
}

function Edit({ cam, onClose }) {
  const [f, setF] = useState(() => ({ ass: '', vis: '', vig: '', ext: '', vidD: '', vidK: '', vidI: '10000', km: '', note: '', ...(getCamDocs()[cam] || {}) }));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = () => { E.store.set('gt_camdocs', { ...getCamDocs(), [cam]: { ...f, maj: new Date().toISOString().slice(0, 10) } }); E.toast(t('caSaved')); onClose(); };
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" style={{ maxWidth: 620 }}>
        <h2 style={{ marginTop: 0 }}>{cam}</h2>
        <div className="frm" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
          {DOCS.map(([k, l]) => <label className="f" key={k}><span>{t(l)} — {t('caFin')}</span><input type="date" value={f[k]} onChange={set(k)} /></label>)}
          <label className="f"><span>{t('caVidD')}</span><input type="date" value={f.vidD} onChange={set('vidD')} /></label>
          <label className="f"><span>{t('caVidK')}</span><input type="number" min="0" inputMode="numeric" value={f.vidK} onChange={set('vidK')} /></label>
          <label className="f"><span>{t('caVidI')}</span><input type="number" min="0" inputMode="numeric" value={f.vidI} onChange={set('vidI')} /></label>
          <label className="f"><span>{t('caKm')}</span><input type="number" min="0" inputMode="numeric" value={f.km} onChange={set('km')} placeholder={kmGasoil(cam) ? String(kmGasoil(cam)) : ''} /></label>
          <label className="f" style={{ gridColumn: '1/-1' }}><span>{t('caNote')}</span><input value={f.note} onChange={set('note')} /></label>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}><Btn onClick={onClose}>{t('cancel')}</Btn><Btn p onClick={save}>{t('caSave')}</Btn></div>
      </div>
    </div>
  );
}

export default function Camions() {
  const force = useForce();
  const [ed, setEd] = useState('');
  const D = getCamDocs();
  const chauf = (cam) => E.getStaff().filter((s) => s.actif !== false && s.camion === cam).map((s) => s.nom).join(', ');
  const Cell = ({ e, sub }) => <td className={'ca-c l cl-' + e.lv}><b>{e.tx}</b>{sub && <small>{sub}</small>}</td>;
  return (
    <div className="wrap2">
      <section className="card">
        <h2 style={{ marginTop: 0 }}>{t('caT')}</h2>
        <p className="note" style={{ marginTop: 0 }}>{t('caHelp')}</p>
        <div className="scroll"><table className="ca-t">
          <thead><tr><th className="l">{t('camion')}</th>{DOCS.map(([k, l]) => <th key={k} className="l">{t(l)}</th>)}<th className="l">{t('caVid')}</th><th></th></tr></thead>
          <tbody>
            {camions().map((cam) => {
              const c = D[cam] || {}, v = vidange(cam, c);
              return (
                <tr key={cam}>
                  <td className="l"><b>{cam}</b><small style={{ display: 'block', color: 'var(--mute)' }}>{chauf(cam) || '—'}</small></td>
                  {DOCS.map(([k]) => <Cell key={k} e={etat(c[k])} sub={c[k] ? E.dfr(c[k]) : ''} />)}
                  <Cell e={v} sub={v.km ? <><Num>{v.km.toLocaleString('fr-FR')}</Num> km</> : ''} />
                  <td><Btn s onClick={() => setEd(cam)}>{t('caEdit')}</Btn></td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      </section>
      {ed && <Edit cam={ed} onClose={() => { setEd(''); force(); }} />}
    </div>
  );
}
