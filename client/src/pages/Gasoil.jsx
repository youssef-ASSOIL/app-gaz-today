import { useState } from 'react';
import * as E from '../engine/engine.js';
import { WithAv } from '../components/Visual.jsx';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, PeriodFilter, DelBtn, useForce } from '../components/ui.jsx';

// Gasoil : chaque plein saisi par le gérant (litres + montant), + le gasoil déclaré dans les tournées.
// Consommation par employé / camion, par jour, mois, année ; et le jour : qui a mis du gasoil et qui n'en a pas mis.
Object.assign(E.I18N.fr, {
  tabGaz: 'Gasoil', gzNew: 'Nouveau plein de gasoil', gzEmp: 'Employé', gzCam: 'Camion', gzL: 'Litres', gzDh: 'Montant (DH)', gzKm: 'Kilométrage (facultatif)',
  gzPrix: 'Prix / litre', gzCaisse: 'Payé avec la caisse (ajouté aux charges du jour)', gzSave: 'Enregistrer le plein', gzSaved: 'Plein enregistré',
  gzTotL: 'Litres', gzTotDh: 'Montant total', gzMoyP: 'Prix moyen / litre', gzPleins: 'Pleins', gzParEmp: 'Consommation par employé', gzDetail: 'Tous les pleins',
  gzOui: 'Ont mis du gasoil', gzNon: 'N’ont pas mis de gasoil', gzJourT: 'Ce jour-là', gzTour: 'tournée', gzMan: 'saisi', gzSrc: 'Source',
  gzNote: 'Les pleins saisis ici vont dans « Gasoil du mois » de la page Bénéfices. Le gasoil déclaré dans une tournée est déjà déduit du résultat du camion : il est affiché ici pour le suivi, sans être compté deux fois.',
  gzErr: 'Choisissez l’employé et le montant', gzRem: 'Remarque', gzMoyJ: 'Moyenne / jour',
});
Object.assign(E.I18N.ar, {
  tabGaz: 'الغازوال', gzNew: 'تعبئة غازوال جديدة', gzEmp: 'المستخدم', gzCam: 'الشاحنة', gzL: 'اللترات', gzDh: 'المبلغ (درهم)', gzKm: 'الكيلومترات (اختياري)',
  gzPrix: 'ثمن اللتر', gzCaisse: 'تخلص من الصندوق (يتزاد لمصاريف النهار)', gzSave: 'سجل التعبئة', gzSaved: 'تسجلات التعبئة',
  gzTotL: 'اللترات', gzTotDh: 'المبلغ الإجمالي', gzMoyP: 'معدل ثمن اللتر', gzPleins: 'التعبئات', gzParEmp: 'الاستهلاك حسب المستخدم', gzDetail: 'جميع التعبئات',
  gzOui: 'عمرو الغازوال', gzNon: 'ما عمروش الغازوال', gzJourT: 'فـ هاد النهار', gzTour: 'جولة', gzMan: 'مدخل', gzSrc: 'المصدر',
  gzNote: 'التعبئات المدخلة هنا كتمشي لـ «غازوال الشهر» فـ صفحة الأرباح. الغازوال المصرح به فـ الجولة ديجا منقوص من نتيجة الشاحنة: كيبان هنا للتتبع بلا ما يتحسب جوج مرات.',
  gzErr: 'ختار المستخدم والمبلغ', gzRem: 'ملاحظة', gzMoyJ: 'المعدل فـ النهار',
});

const today = () => new Date().toISOString().slice(0, 10);
const P = { per: 'mois', jour: today(), mois: today().slice(0, 7), annee: today().slice(0, 4), emp: 'Tous' };
const inP = (d) => P.per === 'tout' || (P.per === 'jour' ? d === P.jour : P.per === 'mois' ? String(d).startsWith(P.mois) : String(d).startsWith(P.annee));
const isGaz = (d) => /gas?oil|carbu|mazout/i.test(String(d.cat || '') + ' ' + String(d.lib || ''));

export const getGasoil = () => E.store.get('gt_gasoil', []) || [];
// total DH des pleins saisis pour un mois (utilisé par la page Bénéfices)
export const gasoilMois = (m) => getGasoil().filter((g) => String(g.date).startsWith(m)).reduce((a, g) => a + E.num(g.dh), 0);

function allRows() {
  const L = getGasoil().map((g) => ({ ...g, src: 'man' }));
  E.getJournal().forEach((tr) => (tr.depenses || []).filter(isGaz).forEach((d, i) => {
    const s = E.getStaff().find((x) => x.nom === tr.livreur);
    L.push({ id: tr.id + '-g' + i, date: tr.date, sid: s ? s.id : '', nom: tr.livreur || '—', camion: tr.camion || '', l: 0, dh: E.depVal(d), src: 'tour' });
  }));
  return L;
}

function GazForm({ onSaved }) {
  const staff = E.getStaff().filter((s) => s.actif !== false);
  const blank = () => ({ date: today(), sid: '', camion: '', l: '', dh: '', km: '', note: '', caisse: true });
  const [f, setF] = useState(blank);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const prix = E.num(f.l) ? E.num(f.dh) / E.num(f.l) : 0;
  const save = () => {
    const s = staff.find((x) => x.id === f.sid);
    if (!s || !E.num(f.dh)) { setErr(t('gzErr')); return; }
    const id = 'gz' + Date.now();
    const x = { id, date: f.date || today(), sid: s.id, nom: s.nom, camion: f.camion || s.camion || '', l: E.num(f.l), dh: E.num(f.dh), km: E.num(f.km), note: f.note.trim(), caisse: !!f.caisse, chg: '' };
    if (x.caisse) { const c = E.addChg({ date: x.date, cat: 'carbu', veh: x.camion || 'Dépôt', sid: s.id, lib: 'Gasoil' + (x.l ? ' ' + x.l + ' L' : '') + (x.note ? ' — ' + x.note : ''), m: x.dh, mode: 'esp', src: 'gasoil', rid: id }); x.chg = c.id; }
    E.store.set('gt_gasoil', [...getGasoil(), x]);
    E.toast(t('gzSaved')); setF({ ...blank(), date: f.date }); setErr(''); onSaved();
  };
  return (
    <section className="card">
      <h2>{t('gzNew')}</h2>
      <div className="fbar">
        <label className="f"><span>{t('date')}</span><input type="date" value={f.date} onChange={set('date')} /></label>
        <label className="f" style={{ flex: '2 1 200px' }}><span>{t('gzEmp')}</span>
          <select value={f.sid} onChange={(e) => { const s = staff.find((x) => x.id === e.target.value); setF({ ...f, sid: e.target.value, camion: s ? s.camion || '' : '' }); }}>
            <option value="">—</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.nom}{s.camion ? ' · ' + s.camion : ''}</option>)}</select></label>
        <label className="f"><span>{t('gzCam')}</span>
          <select value={f.camion} onChange={set('camion')}><option value="">—</option>{E.CAMIONS.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
        <label className="f"><span>{t('gzL')}</span><input type="number" min="0" step="0.01" value={f.l} onChange={set('l')} /></label>
        <label className="f"><span>{t('gzDh')}</span><input type="number" min="0" step="0.01" value={f.dh} onChange={set('dh')} /></label>
        <label className="f"><span>{t('gzKm')}</span><input type="number" min="0" step="1" value={f.km} onChange={set('km')} /></label>
      </div>
      <div className="fbar" style={{ marginTop: 10, alignItems: 'center' }}>
        <label className="f" style={{ flex: '2 1 260px' }}><span>{t('gzRem')}</span><input value={f.note} onChange={set('note')} /></label>
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 600 }}><input type="checkbox" checked={f.caisse} onChange={set('caisse')} style={{ width: 20, height: 20 }} />{t('gzCaisse')}</label>
        {prix > 0 && <span className="note" style={{ margin: 0 }}>{t('gzPrix')} : <b><Num>{fm(prix)}</Num></b> DH</span>}
        <Btn p onClick={save}>{t('gzSave')}</Btn>
      </div>
      {err && <p className="warn">{err}</p>}
    </section>
  );
}

export default function Gasoil() {
  const force = useForce();
  const [, setX] = useState(0);
  const all = allRows();
  const rows = all.filter((g) => inP(g.date) && (P.emp === 'Tous' || g.nom === P.emp)).sort((a, b) => b.date.localeCompare(a.date));
  const totL = rows.reduce((a, g) => a + E.num(g.l), 0), totDh = rows.reduce((a, g) => a + E.num(g.dh), 0);
  const lPaid = rows.filter((g) => E.num(g.l)).reduce((a, g) => a + E.num(g.dh), 0);
  const jours = new Set(rows.map((g) => g.date)).size || 1;
  const G = new Map();
  rows.forEach((g) => { const k = g.nom || '—'; const o = G.get(k) || { nom: k, cams: new Set(), n: 0, l: 0, dh: 0, jours: new Set(), last: '' }; o.n++; o.l += E.num(g.l); o.dh += E.num(g.dh); if (g.camion) o.cams.add(g.camion); o.jours.add(g.date); if (g.date > o.last) o.last = g.date; G.set(k, o); });
  const parEmp = [...G.values()].sort((a, b) => b.dh - a.dh);
  const emps = [...new Set(all.map((g) => g.nom).filter(Boolean))].sort();
  // le jour choisi : qui a mis du gasoil / qui n'en a pas mis (livreurs et chauffeurs de remorque actifs)
  const roulants = E.getStaff().filter((s) => s.actif !== false && ['livreur', 'remorque', 'chauffeur'].includes(s.role));
  const oui = new Set(all.filter((g) => g.date === P.jour).map((g) => g.nom));
  const del = (g) => {
    if (!window.confirm(t('confDel'))) return;
    if (g.chg) E.delChg(g.chg);
    E.store.set('gt_gasoil', getGasoil().filter((x) => x.id !== g.id)); force();
  };

  return (
    <div className="wrap2">
      <GazForm onSaved={force} />
      <section className="card">
        <div className="fbar">
          <PeriodFilter P={P} onChange={() => setX((n) => n + 1)} />
          <label className="f"><span>{t('gzEmp')}</span>
            <select value={P.emp} onChange={(e) => { P.emp = e.target.value; force(); }}>
              <option value="Tous">{t('tous')}</option>{emps.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        </div>
      </section>

      <div className="kpis">
        <Kpi dark label={t('gzTotDh')} value={fm(totDh)} small={rows.length + ' ' + t('gzPleins').toLowerCase()} />
        <Kpi label={t('gzTotL')} value={(Math.round(totL * 100) / 100).toLocaleString('fr-FR') + ' L'} small={t('gzMoyJ') + ' : ' + (Math.round((totL / jours) * 10) / 10).toLocaleString('fr-FR') + ' L'} />
        <Kpi label={t('gzMoyP')} value={totL ? fm(lPaid / totL) : '—'} />
      </div>

      {P.per === 'jour' && (
        <section className="card">
          <h2>{t('gzJourT')} — {E.dfr(P.jour)}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 16 }}>
            <div><b style={{ color: 'var(--green)' }}>✓ {t('gzOui')}</b>
              <ul>{roulants.filter((s) => oui.has(s.nom)).map((s) => <li key={s.id}>{s.nom}{s.camion ? ' · ' + s.camion : ''}</li>)}{[...oui].filter((n) => !roulants.some((s) => s.nom === n)).map((n) => <li key={n}>{n}</li>)}</ul></div>
            <div><b style={{ color: 'var(--redt)' }}>✗ {t('gzNon')}</b>
              <ul>{roulants.filter((s) => !oui.has(s.nom)).map((s) => <li key={s.id}>{s.nom}{s.camion ? ' · ' + s.camion : ''}</li>)}</ul></div>
          </div>
        </section>
      )}

      <section className="card">
        <h2>{t('gzParEmp')}</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('gzEmp')}</th><th className="l">{t('gzCam')}</th><th>{t('gzPleins')}</th><th>{t('gzTotL')}</th><th>{t('gzTotDh')}</th><th>{t('gzMoyJ')} (L)</th><th className="l">{t('date')}</th></tr></thead>
          <tbody>
            {parEmp.length ? parEmp.map((o) => (
              <tr key={o.nom}><td className="l"><b><WithAv nom={o.nom} size={26} /></b></td><td className="l">{[...o.cams].join(', ') || '—'}</td><td><Num>{o.n}</Num></td>
                <td><Num>{(Math.round(o.l * 100) / 100).toLocaleString('fr-FR')}</Num></td><td><b><Num>{fm(o.dh)}</Num></b></td>
                <td><Num>{(Math.round((o.l / (o.jours.size || 1)) * 10) / 10).toLocaleString('fr-FR')}</Num></td><td className="l"><Num>{E.dfr(o.last)}</Num></td></tr>
            )) : <EmptyRow cols={7} />}
          </tbody>
          {parEmp.length > 0 && <tfoot><tr><td className="l" colSpan={2}>{t('total')}</td><td><Num>{rows.length}</Num></td><td><Num>{(Math.round(totL * 100) / 100).toLocaleString('fr-FR')}</Num></td><td><Num>{fm(totDh)}</Num></td><td></td><td></td></tr></tfoot>}
        </table></div>
      </section>

      <section className="card">
        <h2>{t('gzDetail')}</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('date')}</th><th className="l">{t('gzEmp')}</th><th className="l">{t('gzCam')}</th><th>{t('gzL')}</th><th>{t('gzDh')}</th><th>{t('gzPrix')}</th><th>km</th><th className="l">{t('gzSrc')}</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.map((g) => (
              <tr key={g.id}><td className="l"><Num>{E.dfr(g.date)}</Num></td><td className="l">{g.nom}</td><td className="l">{g.camion || '—'}</td>
                <td>{g.l ? <Num>{g.l}</Num> : ''}</td><td><b><Num>{fm(g.dh)}</Num></b></td><td>{g.l ? <Num>{fm(g.dh / g.l)}</Num> : ''}</td><td>{g.km ? <Num>{g.km}</Num> : ''}</td>
                <td className="l"><Pill cls={g.src === 'tour' ? 'po' : 'pa'}>{t(g.src === 'tour' ? 'gzTour' : 'gzMan')}</Pill>{g.note ? <small style={{ display: 'block', color: 'var(--mute)' }}>{g.note}</small> : null}</td>
                <td>{g.src === 'man' && <DelBtn onClick={() => del(g)} />}</td></tr>
            )) : <EmptyRow cols={9} />}
          </tbody>
        </table></div>
        <p className="note">{t('gzNote')}</p>
      </section>
    </div>
  );
}
