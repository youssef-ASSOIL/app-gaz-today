import { useEffect, useState } from 'react';
import * as E from '../engine/engine.js';
import { api, importAfq } from '../api.js';
import { t, fm, Num, Kpi, Btn, EmptyRow } from '../components/ui.jsx';
import BlScan from '../components/BlScan.jsx';
import { Photo } from '../components/PayForm.jsx';

const TYL = ['3 kg', '6 kg', '12 kg', 'BNG', '34 kg'];
const sumBy = (L, k) => { const a = [0, 0, 0, 0, 0]; L.forEach((b) => (b.lignes || []).forEach((l) => { if (l.ty >= 0) a[l.ty] += +l[k] || 0; })); return a; };
const s5 = (a) => a.reduce((x, y) => x + y, 0);

Object.assign(E.I18N.fr, { blT: 'Bons de livraison Afriquia', blScan: '+ Scanner un BL', blNone: 'Aucun bon enregistré.', blPer: 'Mois', blLiv: 'Livrées', blDef: 'Défec.', blPei: 'Peintes', blNb: 'Bons',
  blVoy: 'Voyage remorque en attente à clôturer avec ce BL', blNoVoy: '— aucun (BL seul) —', blSaved: 'BL enregistré', blSrc: 'Source', blAuto: 'lu auto + vérifié', blMan: 'saisi à la main', blVer: 'Vérifié par',
  blNote: 'Chaque BL est photographié, lu automatiquement deux fois (deux modèles d’IA indépendants), puis vérifié chiffre par chiffre par une personne avant d’être enregistré. La photo reste attachée au bon. Retenue = bouteilles (étrangères) envoyées par erreur et rendues : elles reviennent dans le stock des vides.',
  blKey: 'Lecture automatique des BL', blKeyOk: 'Activée', blKeyNo: 'Non activée — collez une clé API Anthropic (console.anthropic.com) dans la page Comptes.', blDel: 'Supprimer ce BL ?' });
Object.assign(E.I18N.ar, { blT: 'وصولات التسليم أفريقيا', blScan: '+ تصوير وصل', blNone: 'لا توجد وصولات.', blPer: 'الشهر', blLiv: 'المسلمة', blDef: 'المعيبة', blPei: 'المصبوغة', blNb: 'الوصولات',
  blVoy: 'رحلة المقطورة في الانتظار', blNoVoy: '— بدون —', blSaved: 'تم حفظ الوصل', blSrc: 'المصدر', blAuto: 'قراءة آلية + مراجعة', blMan: 'إدخال يدوي', blVer: 'راجعه',
  blNote: 'كل وصل يُصوَّر ويُقرأ آلياً مرتين ثم يراجعه شخص رقماً برقم قبل الحفظ. المحتجزة = قنينات أجنبية أُرسلت خطأً وأُرجعت: تعود لمخزون الفارغ.',
  blKey: 'القراءة الآلية', blKeyOk: 'مفعلة', blKeyNo: 'غير مفعلة — أضف مفتاح API في صفحة الحسابات.', blDel: 'حذف هذا الوصل؟' });

function Livraisons({ user, preset, clearPreset }) {
  const [L, setL] = useState([]);
  const [mois, setMois] = useState(new Date().toISOString().slice(0, 7));
  const [scan, setScan] = useState(preset || null); // null | {} | record
  useEffect(() => { if (preset) { setScan(preset); clearPreset(); } }, [preset]);
  const [voy, setVoy] = useState('');
  const [ai, setAi] = useState(null);
  const [err, setErr] = useState('');
  const load = () => api('/api/bl').then(setL).catch((e) => setErr(e.message));
  useEffect(() => { load(); api('/api/ai').then(setAi).catch(() => {}); }, []);
  const rows = L.filter((b) => !mois || String(b.date).startsWith(mois));
  const liv = sumBy(rows, 'livree'), ret = sumBy(rows, 'retenue'), def = sumBy(rows, 'defec'), pei = sumBy(rows, 'peinte');
  const attente = E.getStk().filter((e) => e.k === 'rem' && e.status === 'route');

  const save = async (rec) => {
    setErr('');
    try {
      const r = await api('/api/bl', { method: 'POST', body: { ...rec, src: rec.src || 'gerant', rid: voy || rec.rid || '' } });
      if (voy) E.remApplyBL(voy, r);
      E.toast(t('blSaved')); setScan(null); setVoy(''); load();
    } catch (e) { setErr(e.message); }
  };

  return (
    <>
      <section className="card">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'end', justifyContent: 'space-between' }}>
          <label className="f"><span>{t('blPer')}</span><input type="month" value={mois} onChange={(e) => setMois(e.target.value)} /></label>
          <div className="note" style={{ margin: 0 }}>{t('blKey')} : {ai ? (ai.configured ? <b style={{ color: '#17663A' }}>{t('blKeyOk')}</b> : <b style={{ color: 'var(--redt)' }}>{t('blKeyNo')}</b>) : '…'}</div>
          <Btn p onClick={() => { setScan({}); setVoy(''); }}>{t('blScan')}</Btn>
        </div>
      </section>
      {scan && (
        <section className="card" style={{ borderInlineStart: '5px solid #1B6FA8' }}>
          <h2 style={{ marginTop: 0 }}>{t('blScan').replace('+ ', '')}</h2>
          {attente.length > 0 && (
            <label className="f" style={{ marginBottom: 10 }}><span>{t('blVoy')}</span>
              <select value={voy} onChange={(e) => setVoy(e.target.value)}>
                <option value="">{t('blNoVoy')}</option>
                {attente.map((e) => <option key={e.id} value={e.id}>{E.dfr(e.dateDep)} · {e.rem || '—'} · {e.chauffeur || ''} · {s5(E.remSent(e))}</option>)}
              </select></label>
          )}
          <BlScan initial={scan.id ? scan : null} onDone={save} onCancel={() => setScan(null)} />
          {err && <p className="warn">{err}</p>}
        </section>
      )}
      {!scan && err && <p className="warn">{err}</p>}
      <div className="kpis">
        <Kpi label={t('blNb')} value={rows.length} />
        <Kpi label={t('blLiv')} value={s5(liv)} small={TYL.map((x, i) => (liv[i] ? x + ' ' + liv[i] : '')).filter(Boolean).join(' · ')} />
        <Kpi label="Retenue" value={s5(ret)} small={TYL.map((x, i) => (ret[i] ? x + ' ' + ret[i] : '')).filter(Boolean).join(' · ')} />
        <Kpi dark label={t('blDef') + ' / ' + t('blPei')} value={s5(def) + ' / ' + s5(pei)} />
      </div>
      <section className="card"><h2>{t('blT')}</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('date')}</th><th className="l">N° BL</th><th className="l">Véhicule</th>{TYL.map((x) => <th key={x}>{x}</th>)}<th>Retenue</th><th>{t('blDef')}</th><th>{t('blPei')}</th><th className="l">{t('blSrc')}</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.map((b) => {
              const l = sumBy([b], 'livree');
              return (
                <tr key={b.id}>
                  <td className="l"><Num>{E.dfr(b.date)}</Num></td>
                  <td className="l"><b>{b.numero}</b>{b.commande ? <div className="note" style={{ margin: 0 }}>{b.commande}</div> : null}</td>
                  <td className="l">{b.vehicule || '—'}{b.chauffeur ? <div className="note" style={{ margin: 0 }}>{b.chauffeur}</div> : null}</td>
                  {l.map((v, i) => <td key={i}>{v ? <Num>{v}</Num> : ''}</td>)}
                  <td>{s5(sumBy([b], 'retenue')) || ''}</td><td>{s5(sumBy([b], 'defec')) || ''}</td><td>{s5(sumBy([b], 'peinte')) || ''}</td>
                  <td className="l"><small>{b.lecture && b.lecture.auto ? t('blAuto') : t('blMan')}<br />{t('blVer')} {b.par}</small></td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {b.photo ? <Photo src={b.photo} size={44} /> : null}{' '}
                    <button className="btn s" type="button" onClick={() => { setScan(b); setVoy(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t('editL')}</button>{' '}
                    {user && user.role === 'admin' && <button className="x" type="button" aria-label="×" onClick={async () => { if (window.confirm(t('blDel'))) { await api('/api/bl/' + b.id, { method: 'DELETE' }); load(); } }}>×</button>}
                  </td>
                </tr>
              );
            }) : <EmptyRow cols={14} text={t('blNone')} />}
          </tbody>
        </table></div>
        <p className="note">{t('blNote')}</p>
      </section>
    </>
  );
}

/* ---------- commandes (BC) importées du portail Afriquia ---------- */
Object.assign(E.I18N.fr, { bcT: 'Bons de commande Afriquia', bcTab: 'Commandes (BC)', blTab: 'Livraisons (BL)', bcImp: 'Importer depuis le portail Afriquia', bcPdf: 'PDF du portail (BC ou BL) — vous pouvez en choisir plusieurs',
  bcPaste: 'Ou collez ici le texte d’une page du portail (liste des commandes, une commande, un BL)', bcPasteBtn: 'Lire le texte collé', bcCalc: 'Calcul', bcOk: 'exact ✓', bcKo: 'incohérent', bcNoPdf: 'PDF à importer', bcCmd: 'Commandé', bcLiv: 'Livré (BL)', bcChq: 'Chèque remorque',
  bcEc: 'Écart', bcPrix: 'Les prix d’achat Afriquia ont changé', bcMaj: 'Mettre à jour les prix d’achat', bcPrixOk: 'Prix d’achat mis à jour', bcRes: 'Résultat', bcMiss: 'commandes du portail sans PDF importé',
  bcNote: 'Le PDF du portail est lu exactement (texte numérique, pas de photo) et se vérifie lui-même : quantité × prix = total de chaque ligne, somme des lignes = Total TTC, HT + TVA = Total. Les prix du portail sont TTC. Le texte copié du portail ajoute les défectueuses, les retenues, le véhicule et les numéros de BL.' });
Object.assign(E.I18N.ar, { bcT: 'طلبيات أفريقيا', bcTab: 'الطلبيات', blTab: 'وصولات التسليم', bcImp: 'استيراد من بوابة أفريقيا', bcPdf: 'ملفات PDF من البوابة', bcPaste: 'أو الصق نص صفحة من البوابة', bcPasteBtn: 'قراءة النص', bcCalc: 'الحساب', bcOk: 'مضبوط ✓', bcKo: 'غير متطابق', bcNoPdf: 'PDF ناقص', bcCmd: 'المطلوب', bcLiv: 'المسلَّم', bcChq: 'شيك المقطورة', bcEc: 'الفرق', bcPrix: 'تغيرت أثمنة الشراء', bcMaj: 'تحديث أثمنة الشراء', bcPrixOk: 'تم التحديث', bcRes: 'النتيجة', bcMiss: 'طلبيات بدون PDF', bcNote: 'ملف PDF يُقرأ بدقة ويتحقق من نفسه.' });

function Commandes({ user, onBL }) {
  const [L, setL] = useState([]);
  const [BL, setBL] = useState([]);
  const [mois, setMois] = useState(new Date().toISOString().slice(0, 7));
  const [txt, setTxt] = useState('');
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const load = () => { api('/api/bc').then(setL).catch(() => {}); api('/api/bl').then(setBL).catch(() => {}); };
  useEffect(load, []);
  const rows = L.filter((b) => !mois || String(b.date).startsWith(mois)).filter((b) => !b.consignation);
  const trips = E.getStk().filter((e) => e.k === 'rem');
  const blsOf = (c) => BL.filter((b) => b.commande === c.numero);
  const q5 = (lignes, k) => { const a = [0, 0, 0, 0, 0]; (lignes || []).forEach((l) => { if (l.ty >= 0) a[l.ty] += +l[k] || 0; }); return a; };
  // derniers prix du portail (PDF le plus récent qui a des prix)
  const lastP = [...L].filter((c) => c.pdf && c.controle && c.controle.ok).sort((a, b) => String(b.date + b.heure).localeCompare(String(a.date + a.heure)))[0];
  const diffP = lastP ? lastP.lignes.filter((l) => l.ty >= 0 && Math.abs(l.pu - E.pAch(l.ty)) > 0.001) : [];
  const majPrix = () => { if (!E.tarifs.achat) E.tarifs.achat = [...E.DEF_ACH]; diffP.forEach((l) => { E.tarifs.achat[l.ty] = l.pu; }); E.saveTarifs(); E.toast(t('bcPrixOk')); load(); };

  const pdfs = async (e) => {
    const F = [...(e.target.files || [])]; e.target.value = '';
    if (!F.length) return;
    setBusy(true);
    const out = [];
    for (const f of F) {
      try {
        const r = await importAfq(f);
        if (r.type === 'BC') out.push([f.name, `${r.bc.numero} · ${fm(r.bc.ttc)} DH · ${r.bc.controle && r.bc.controle.ok ? t('bcOk') : '⚠ ' + ((r.bc.controle && r.bc.controle.erreurs) || []).join(' ; ')}`, r.bc.controle && r.bc.controle.ok]);
        else { out.push([f.name, `${r.bl.numero} → ${t('blTab')}`, true]); onBL(r.bl); }
      } catch (er) { out.push([f.name, er.message, false]); }
    }
    setLog(out); setBusy(false); load();
  };
  const paste = async () => {
    setBusy(true);
    try { const r = await api('/api/afq/text', { method: 'POST', body: { text: txt } }); setLog([['texte', `${r.liste} commandes listées (${r.nouveaux} nouvelles) · ${r.commandes} commande(s) détaillée(s) · ${r.bls} BL`, true]]); setTxt(''); load(); } catch (er) { setLog([['texte', er.message, false]]); }
    setBusy(false);
  };
  const miss = rows.filter((c) => !c.pdf).length;
  const tot = rows.reduce((a, c) => a + (+c.ttc || 0), 0);
  const cmd = rows.reduce((a, c) => { q5(c.lignes, 'qte').forEach((v, i) => { a[i] += v; }); return a; }, [0, 0, 0, 0, 0]);
  return (
    <>
      <section className="card" style={{ borderInlineStart: '5px solid #1B6FA8' }}>
        <h2 style={{ marginTop: 0 }}>{t('bcImp')}</h2>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(min(320px,100%),1fr))' }}>
          <label className="f" style={{ cursor: 'pointer' }}><span>{t('bcPdf')}</span>
            <span className="btn p" style={{ textAlign: 'center' }}>{busy ? '…' : '📄 Choisir des PDF (BC / BL)'}</span>
            <input type="file" accept="application/pdf" multiple onChange={pdfs} style={{ display: 'none' }} /></label>
          <label className="f"><span>{t('bcPaste')}</span>
            <textarea rows={3} value={txt} onChange={(e) => setTxt(e.target.value)} style={{ font: 'inherit', fontSize: 13 }} />
            <Btn s onClick={paste}>{t('bcPasteBtn')}</Btn></label>
        </div>
        {log.length > 0 && <div style={{ marginTop: 10 }}>{log.map(([n, m, ok], i) => <div key={i} className="note" style={{ margin: 0, color: ok ? '#17663A' : 'var(--redt)', fontWeight: 700 }}>{n} — {m}</div>)}</div>}
        {diffP.length > 0 && (
          <p className="warn" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>{t('bcPrix')} ({lastP.numero}) : {diffP.map((l) => `${TYL[l.ty]} ${fm(E.pAch(l.ty))} → ${fm(l.pu)}`).join(' · ')}
            <Btn s p onClick={majPrix}>{t('bcMaj')}</Btn></p>
        )}
        <p className="note">{t('bcNote')}</p>
      </section>
      <section className="card"><div className="fbar"><label className="f"><span>{t('blPer')}</span><input type="month" value={mois} onChange={(e) => setMois(e.target.value)} /></label></div></section>
      <div className="kpis">
        <Kpi label={t('bcT')} value={rows.length} small={miss ? miss + ' ' + t('bcMiss') : ''} />
        <Kpi label="Total TTC" value={fm(tot)} />
        <Kpi dark label={t('bcCmd')} value={s5(cmd)} small={TYL.map((x, i) => (cmd[i] ? x + ' ' + cmd[i] : '')).filter(Boolean).join(' · ')} />
      </div>
      <section className="card"><h2>{t('bcT')}</h2>
        <div className="scroll"><table>
          <thead><tr><th className="l">{t('date')}</th><th className="l">N° BC</th><th className="l">Véhicule</th>{TYL.map((x) => <th key={x}>{x}</th>)}<th>Total TTC</th><th>{t('bcCalc')}</th><th className="l">{t('bcLiv')}</th><th>{t('bcChq')}</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.map((c) => {
              const q = q5(c.lignes, 'qte'), bls = blsOf(c);
              const liv = bls.reduce((a, b) => a + s5(q5(b.lignes, 'livree')), 0);
              const trip = trips.find((e) => bls.some((b) => e.blId === b.id || e.bl === b.numero));
              const chq = trip && trip.chq ? +trip.chq.m : 0;
              return (
                <tr key={c.id}>
                  <td className="l"><Num>{E.dfr(c.date)}</Num>{c.heure ? <div className="note" style={{ margin: 0 }}>{c.heure.slice(0, 5)}</div> : null}</td>
                  <td className="l"><b>{c.numero}</b>{c.etat ? <div className="note" style={{ margin: 0 }}>{c.etat}</div> : null}</td>
                  <td className="l">{c.vehicule || '—'}</td>
                  {q.map((v, i) => <td key={i}>{v ? <Num>{v}</Num> : ''}{c.lignes && c.lignes.find((l) => l.ty === i && (l.defec || l.retenue)) ? <div className="note" style={{ margin: 0 }}>{(() => { const l = c.lignes.find((x) => x.ty === i); return (l.defec ? 'déf ' + l.defec : '') + (l.retenue ? ' ret ' + l.retenue : ''); })()}</div> : null}</td>)}
                  <td>{c.ttc ? <b><Num>{fm(c.ttc)}</Num></b> : '—'}</td>
                  <td>{!c.pdf && c.ttc && c.lignes && c.lignes.length ? (Math.abs(c.lignes.reduce((x, l) => x + (l.ty >= 0 ? l.qte * E.pAch(l.ty) : 0), 0) - c.ttc) < 0.011 ? <span style={{ color: '#17663A', fontWeight: 700 }} title="quantités × prix d’achat de l’application = Total">{t('bcOk')}</span> : <span style={{ color: 'var(--redt)', fontWeight: 700 }}>⚠ prix ?</span>) : c.pdf ? (c.controle && c.controle.ok ? <span style={{ color: '#17663A', fontWeight: 700 }}>{t('bcOk')}</span> : <span style={{ color: 'var(--redt)', fontWeight: 700 }} title={(c.controle && c.controle.erreurs || []).join('\n')}>⚠ {t('bcKo')}</span>) : <span className="note">{t('bcNoPdf')}</span>}</td>
                  <td className="l" style={{ whiteSpace: 'normal' }}>{bls.length ? bls.map((b) => <div key={b.id}>{b.numero} · <Num>{s5(q5(b.lignes, 'livree'))}</Num></div>) : (c.bls || []).map((b) => <div key={b.numero} className="note" style={{ margin: 0 }}>{b.numero} ({b.etat})</div>)}
                    {bls.length && s5(q) && liv !== s5(q) ? <div style={{ color: 'var(--redt)', fontWeight: 700 }}>{t('bcEc')} <Num>{liv - s5(q)}</Num></div> : null}</td>
                  <td>{chq ? <><Num>{fm(chq)}</Num>{c.ttc ? <div style={{ fontWeight: 700, color: Math.abs(chq - c.ttc) < 0.01 ? '#17663A' : 'var(--redt)' }}>{Math.abs(chq - c.ttc) < 0.01 ? '= ✓' : <Num>{fm(chq - c.ttc)}</Num>}</div> : null}</> : '—'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{c.pdf ? <a className="btn s" href={c.pdf} target="_blank" rel="noreferrer">PDF</a> : null}{' '}
                    {user && user.role === 'admin' && <button className="x" type="button" aria-label="×" onClick={async () => { if (window.confirm('Supprimer ' + c.numero + ' ?')) { await api('/api/bc/' + c.id, { method: 'DELETE' }); load(); } }}>×</button>}</td>
                </tr>
              );
            }) : <EmptyRow cols={14} />}
          </tbody>
        </table></div>
      </section>
    </>
  );
}

export default function BonsAfriquia({ user }) {
  const [tab, setTab] = useState('bc');
  const [preset, setPreset] = useState(null);
  return (
    <div className="wrap2">
      <section className="card">
        <div className="seg" role="group">
          <button type="button" aria-pressed={tab === 'bc'} onClick={() => setTab('bc')}>{t('bcTab')}</button>
          <button type="button" aria-pressed={tab === 'bl'} onClick={() => setTab('bl')}>{t('blTab')}</button>
        </div>
      </section>
      {tab === 'bc' ? <Commandes user={user} onBL={(b) => { setPreset(b); setTab('bl'); }} /> : <Livraisons user={user} preset={preset} clearPreset={() => setPreset(null)} />}
    </div>
  );
}
