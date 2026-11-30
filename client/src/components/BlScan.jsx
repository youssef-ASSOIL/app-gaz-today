import { useState } from 'react';
import { api, uploadImage } from '../api.js';
import './bl.css';

/* Photo d'un bon de livraison Afriquia → lecture automatique (2 lectures IA) → vérification obligatoire.
   Utilisé par le chauffeur de la remorque (darija) et par le gérant (français). */
const TY = [
  { fr: '3 kg (camping)', ar: 'صغيرة 3' }, { fr: '6 kg', ar: 'متوسطة 6' }, { fr: '12 kg', ar: 'كبيرة 12' },
  { fr: '12 kg BNG', ar: 'بلاستيك BNG' }, { fr: 'Propane 34 kg', ar: 'بروبان 34' },
];
const CODE = ['26101034', '26101062', '26101122', '26108122', '26201341'];
const COLS = ['peinte', 'defec', 'retenue', 'livree'];
const L = {
  fr: { take: 'Photographier le BL', retake: 'Reprendre la photo', reading: 'Lecture du BL… (≈ 20 s)', up: 'Envoi de la photo…', numero: 'N° BL', date: 'Date BL', vehicule: 'Véhicule', commande: 'N° commande', produit: 'Produit',
    peinte: 'BT Peinte', defec: 'Qty Défec', retenue: 'Retenue', livree: 'Qté Livrée', add: '+ Ligne', ok: 'Valider le BL', cancel: 'Annuler',
    check: 'J’ai comparé chaque chiffre avec la photo : tout est identique au papier.', doubt: 'À vérifier — les deux lectures ne sont pas d’accord ou la valeur semble anormale. Comparez avec la photo puis touchez ✓.',
    other: '2e lecture', allOk: 'Les deux lectures sont identiques ✓ — vérifiez quand même avant de valider.', noKey: 'Lecture automatique non configurée (clé API manquante, voir Comptes). Saisissez les chiffres en regardant la photo.',
    err: 'Lecture impossible', dup: 'Ce BL est déjà enregistré !', left: 'champ(s) à confirmer', zoom: 'Toucher la photo pour l’agrandir', tot: 'Total livré', manual: 'Saisie manuelle' },
  ar: { take: 'صور البون ديال أفريقيا', retake: 'عاود التصويرة', reading: 'كنقراو البون… (تقريبا 20 ثانية)', up: 'كنصيفطو التصويرة…', numero: 'رقم البون', date: 'تاريخ البون', vehicule: 'الكاميو', commande: 'رقم الكوموند', produit: 'البوطة',
    peinte: 'مصبوغة', defec: 'خاسرة', retenue: 'محتجزة (رجعوها)', livree: 'عامرة جات', add: '+ سطر', ok: 'أكد البون', cancel: 'رجوع',
    check: 'قارنت كل رقم مع التصويرة: كلشي بحال الورقة.', doubt: 'شوف هاد الرقم مزيان فالتصويرة ومن بعد ضغط ✓',
    other: 'القراية 2', allOk: 'القرايتين متفقين ✓ — ولكن شوف قبل ما تأكد', noKey: 'القراية الأوتوماتيكية ما مفعلاش. عمر الأرقام بيدك وانت كتشوف فالتصويرة.',
    err: 'ما قدرناش نقراو', dup: 'هاد البون تسجل من قبل!', left: 'باقي خاصك تأكد', zoom: 'ضغط على التصويرة باش تكبر', tot: 'المجموع لي جا', manual: 'عمر بيدك' },
};

export default function BlScan({ ar = false, initial = null, onDone, onCancel }) {
  const T = L[ar ? 'ar' : 'fr'];
  const [st, setSt] = useState(initial ? 'verify' : 'pick');
  const [b, setB] = useState(initial || null);
  const [other, setOther] = useState(null);
  const [doutes, setDoutes] = useState(initial ? [] : []);
  const [vu, setVu] = useState({});
  const [ok, setOk] = useState(false);
  const [msg, setMsg] = useState('');
  const [dup, setDup] = useState(false);

  const vide = (photo) => ({ numero: '', date: '', commande: '', dateCommande: '', vehicule: '', lignes: [{ code: CODE[2], ty: 2, peinte: 0, defec: 0, retenue: 0, livree: 0 }], photo, remarques: '' });
  const checkDup = (num) => { if (/^BL\d{8}$/.test(num)) api('/api/bl/check/' + num).then((r) => setDup(r.existe && (!b || r.id !== b.id))).catch(() => {}); else setDup(false); };

  const pick = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    setMsg(''); setSt('up');
    const r = await uploadImage(f, { max: 2400, q: 0.9 });
    if (r.local) { setMsg(T.err + ' (serveur)'); setSt('pick'); return; }
    setSt('reading');
    try {
      const x = await api('/api/bl/read', { method: 'POST', body: { photo: r.url.replace(/^https?:\/\/[^/]+/, '') } });
      const d = { ...x.data, photo: r.url, lecture: { auto: true, modeles: x.modeles, doutes: x.doutes } };
      if (!d.lignes.length) d.lignes = vide().lignes;
      setB(d); setOther(x.autre); setDoutes(x.doutes); setVu({}); setOk(false); setSt('verify'); checkDup(d.numero);
    } catch (er) {
      setB({ ...vide(r.url), lecture: { auto: false } }); setOther(null); setDoutes([]); setVu({}); setOk(false);
      setMsg(String(er.message).includes('no_key') ? T.noKey : T.err + ' : ' + er.message + ' — ' + T.manual);
      setSt('verify');
    }
  };

  const set = (k, v) => { setB((x) => ({ ...x, [k]: v })); setOk(false); if (k === 'numero') checkDup(String(v).toUpperCase().replace(/\s+/g, '')); };
  const setL = (i, k, v) => { setB((x) => { const ls = x.lignes.map((l, j) => (j === i ? { ...l, [k]: v } : l)); return { ...x, lignes: ls }; }); setOk(false); };
  const dt = (k) => doutes.includes(k) && !vu[k];
  const Ack = ({ k }) => (doutes.includes(k) ? <button type="button" className={'bl-ack' + (vu[k] ? ' on' : '')} onClick={() => setVu((v) => ({ ...v, [k]: !v[k] }))}>✓</button> : null);
  const hint = (k, v) => (doutes.includes(k) && other && v !== undefined && v !== '' ? <small className="bl-hint">{T.other} : <bdi dir="ltr">{String(v)}</bdi></small> : null);
  const left = doutes.filter((k) => !vu[k] && !/^(lecture2|lignes_nombre|lignes_double|photo_illisible)$/.test(k)).length;
  const numOk = /^BL\d{8}$/.test(String(b && b.numero).toUpperCase().replace(/\s+/g, ''));
  const can = b && ok && left === 0 && numOk && b.date && !dup && b.lignes.length;

  const done = () => {
    const out = {
      ...b, numero: b.numero.toUpperCase().replace(/\s+/g, ''),
      lignes: b.lignes.map((l) => ({ ...l, code: CODE[+l.ty] || l.code, ty: +l.ty, produit: l.produit || TY[+l.ty].fr, peinte: +l.peinte || 0, defec: +l.defec || 0, retenue: +l.retenue || 0, livree: +l.livree || 0 })),
      verifie: true, verifieLe: new Date().toISOString(),
    };
    onDone(out);
  };

  if (st === 'pick' || st === 'up' || st === 'reading') {
    return (
      <div className="bl-box">
        {msg && <p className="bl-err">{msg}</p>}
        {st === 'pick' ? (
          <>
            <label className="bl-take">📷 {T.take}<input type="file" accept="image/*" capture="environment" onChange={pick} hidden /></label>
            <button type="button" className="bl-lnk" onClick={() => { setB(vide('')); setSt('verify'); }}>{T.manual}</button>
            {onCancel && <button type="button" className="bl-lnk" onClick={onCancel}>{T.cancel}</button>}
          </>
        ) : <div className="bl-wait"><span className="bl-spin" />{st === 'up' ? T.up : T.reading}</div>}
      </div>
    );
  }

  const tot = b.lignes.reduce((a, l) => a + (+l.livree || 0), 0);
  return (
    <div className={'bl-box' + (ar ? ' ar' : '')} dir={ar ? 'rtl' : 'ltr'}>
      {msg && <p className="bl-err">{msg}</p>}
      {b.photo ? (/\.pdf$/i.test(b.photo)
        ? <a href={b.photo} target="_blank" rel="noreferrer" className="bl-take sm">PDF — {b.numero}</a>
        : <a href={b.photo} target="_blank" rel="noreferrer" className="bl-photo" title={T.zoom}><img src={b.photo} alt="BL" /><small>{T.zoom}</small></a>
      ) : null}
      <label className="bl-take sm">📷 {b.photo ? T.retake : T.take}<input type="file" accept="image/*" capture="environment" onChange={pick} hidden /></label>
      {b.lecture && b.lecture.auto && (doutes.length ? <p className="bl-warn">⚠ {T.doubt}</p> : <p className="bl-good">{T.allOk}</p>)}
      {b.remarques ? <p className="bl-warn">« {b.remarques} »</p> : null}
      <div className="bl-grid">
        {[['numero', 'text'], ['date', 'date'], ['vehicule', 'text'], ['commande', 'text']].map(([k, type]) => (
          <label key={k} className={'bl-f' + (dt(k) ? ' dt' : '')}>
            <span>{T[k]} <Ack k={k} /></span>
            <input type={type} dir="ltr" value={b[k] || ''} onChange={(e) => set(k, e.target.value)} />
            {hint(k, other && other[k])}
            {k === 'numero' && dup && <small className="bl-err">{T.dup}</small>}
          </label>
        ))}
      </div>
      <div className="bl-tab">
        <div className="bl-row h"><span>{T.produit}</span>{COLS.map((c) => <span key={c}>{T[c]}</span>)}<span /></div>
        {b.lignes.map((l, i) => {
          const o = other && other.lignes.find((x) => x.code === l.code);
          return (
            <div className="bl-row" key={i}>
              <span className={dt('l' + i + '.code') ? 'dt' : ''}>
                <select value={l.ty} onChange={(e) => setL(i, 'ty', +e.target.value)}>{TY.map((x, j) => <option key={j} value={j}>{ar ? x.ar : x.fr}</option>)}</select>
                <small dir="ltr">[{CODE[+l.ty]}]</small><Ack k={'l' + i + '.code'} />
              </span>
              {COLS.map((c) => (
                <span key={c} className={dt('l' + i + '.' + c) ? 'dt' : ''}>
                  <em className="bl-cl">{T[c]}</em>
                  <input inputMode="numeric" dir="ltr" value={l[c]} onChange={(e) => setL(i, c, e.target.value.replace(/[^0-9]/g, ''))} />
                  <Ack k={'l' + i + '.' + c} />{hint('l' + i + '.' + c, o && o[c])}
                </span>
              ))}
              <span><button type="button" className="bl-x" onClick={() => setB((x) => ({ ...x, lignes: x.lignes.filter((_, j) => j !== i) }))}>×</button></span>
            </div>
          );
        })}
        <div className="bl-row f"><button type="button" className="bl-lnk" onClick={() => setB((x) => ({ ...x, lignes: [...x.lignes, { code: CODE[2], ty: 2, peinte: 0, defec: 0, retenue: 0, livree: 0 }] }))}>{T.add}</button><b>{T.tot} : {tot}</b></div>
      </div>
      <label className="bl-conf"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> {T.check}</label>
      {left > 0 && <p className="bl-warn">{left} {T.left}</p>}
      <div className="bl-act">
        {onCancel && <button type="button" className="bl-btn" onClick={onCancel}>{T.cancel}</button>}
        <button type="button" className="bl-btn p" disabled={!can} onClick={done}>{T.ok}</button>
      </div>
    </div>
  );
}
