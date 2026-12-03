import { useEffect, useState } from 'react';
import { api, logout, uploadImage } from '../api.js';
import './livreur.css';
import { play, celebrate } from '../components/sound.js';
import MsgBanner from './MsgBanner.jsx';
import { colorOf } from '../components/Visual.jsx';
import { UnitToggle } from './unit.js';
import Icon from '../components/Icon.jsx';
import { SIZES, SizeRow, Section, Money, num, today } from './LivreurApp.jsx';
import BlScan from '../components/BlScan.jsx';

/* Espace remorque (chauffeurs vers Jorf El Melha) — darija.
   Deux feuilles séparées : « ورقة الخروج » envoyée au départ (vides + خاسرين chargés),
   puis « ورقة الرجوع » envoyée à l'arrivée (BL Afriquia lu + chèque), rattachée au départ. */

const z5 = () => ['', '', '', '', ''];
const tot = (a) => (a || []).reduce((s, v) => s + num(v), 0);
const detail = (a) => SIZES.filter((s) => num((a || [])[s.i])).map((s) => num(a[s.i]) + ' ' + s.ar).join(' · ') || '—';
const dmy = (s) => String(s || '').split('-').reverse().join('/');
const D1 = 'gt_rem_dep', D2 = 'gt_rem_ret';
const blankDep = () => ({ dateDep: today(), rem: '', vi: z5(), df: z5(), note: '' });
const blankRet = () => ({ blDoc: null, pl: z5(), ret: z5(), bl: '', dateRet: '', chqM: '', chqN: '', chqPhoto: '', noteRet: '' });
const load = (k, b) => { try { return { ...b(), ...(JSON.parse(localStorage.getItem(k) || 'null') || {}) }; } catch (e) { return b(); } };

export default function RemorqueApp({ user }) {
  const [view, setView] = useState('dep');
  const [dep, setDep] = useState(() => load(D1, blankDep));
  const [depId, setDepId] = useState(() => localStorage.getItem(D1 + '_id') || '');
  const [ret, setRet] = useState(() => load(D2, blankRet));
  const [retFor, setRetFor] = useState(() => localStorage.getItem(D2 + '_for') || '');
  const [open, setOpen] = useState('vi');
  const [msg, setMsg] = useState(null);
  useEffect(() => { if (!msg) return; if (msg.ko) play('err'); else if (msg.t.includes('✓')) { play('ok'); celebrate('✓ ' + (msg.t.includes('الجيرون') ? 'وصلات للجيرون' : '')); } }, [msg]);
  const [busy, setBusy] = useState(false);
  const [hist, setHist] = useState([]);
  const [ctx, setCtx] = useState(null);
  const [scan, setScan] = useState(false);

  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'ar';
  const loadHist = () => api('/api/liv/decl').then(setHist).catch(() => {});
  useEffect(() => { api('/api/liv/context').then(setCtx).catch((e) => setMsg({ ko: true, t: 'ما قدرناش نتصلو بالسيرفور: ' + e.message })); loadHist(); }, []);
  useEffect(() => { try { localStorage.setItem(D1, JSON.stringify(dep)); localStorage.setItem(D1 + '_id', depId); localStorage.setItem(D2, JSON.stringify(ret)); localStorage.setItem(D2 + '_for', retFor); } catch (e) { /* */ } }, [dep, depId, ret, retFor]);

  const upD = (fn) => setDep((x) => { const n = JSON.parse(JSON.stringify(x)); fn(n); return n; });
  const upR = (fn) => setRet((x) => { const n = JSON.parse(JSON.stringify(x)); fn(n); return n; });
  const tog = (k) => setOpen(open === k ? '' : k);
  const nom = (ctx && ctx.staff && ctx.staff.nom) || user.nom;
  const go = (v) => { setView(v); setMsg(null); setOpen(v === 'ret' ? 'bl' : 'vi'); if (v !== 'dep') loadHist(); window.scrollTo({ top: 0 }); };

  // voyages partis sans retour encore envoyé
  const ouverts = hist.filter((h) => (h.status === 'envoyee' || h.status === 'depart') && !(h.data && h.data.retour));
  const voyage = hist.find((h) => h.id === retFor) || null;
  const sent = voyage ? [0, 1, 2, 3, 4].map((i) => num(voyage.data.vi[i]) + num(voyage.data.df[i])) : z5().map(() => 0);

  const sendDep = async () => {
    if (!tot(dep.vi) && !tot(dep.df)) { setMsg({ ko: true, t: 'كتب شحال من بوطة خرجتو' }); return; }
    setBusy(true); setMsg(null);
    try {
      await api('/api/liv/decl', { method: 'POST', body: { id: depId || undefined, kind: 'rem', date: dep.dateDep, camion: dep.rem, data: dep } });
      setMsg({ t: 'تصيفطات ورقة الخروج للجيرون ✓ — ملي ترجع، عمر «ورقة الرجوع»' });
      setDep(blankDep()); setDepId(''); loadHist(); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setMsg({ ko: true, t: 'ما تصيفطاتش: ' + e.message + ' — الورقة باقة محفوظة فالتيليفون' }); }
    setBusy(false);
  };
  const sendRet = async () => {
    if (!voyage) { setMsg({ ko: true, t: 'ختار الفواياج لي رجعتي منو' }); return; }
    if (!ret.blDoc) { setMsg({ ko: true, t: 'صور البون ديال أفريقيا قبل ما تصيفط' }); setOpen('bl'); return; }
    setBusy(true); setMsg(null);
    try {
      await api('/api/liv/rem-ret', { method: 'POST', body: { id: voyage.id, data: ret } });
      setMsg({ t: 'تصيفطات ورقة الرجوع للجيرون ✓' });
      setRet(blankRet()); setRetFor(''); loadHist(); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setMsg({ ko: true, t: 'ما تصيفطاتش: ' + e.message + ' — الورقة باقة محفوظة فالتيليفون' }); }
    setBusy(false);
  };
  const applyBl = (b) => upR((n) => {
    n.blDoc = b; n.bl = b.numero; n.dateRet = b.date; n.pl = z5(); n.ret = z5();
    b.lignes.forEach((l) => { if (l.ty >= 0) { n.pl[l.ty] = String(num(n.pl[l.ty]) + num(l.livree)); n.ret[l.ty] = String(num(n.ret[l.ty]) + num(l.retenue)); } });
  });

  const ST = (h) => (h.status === 'traitee' ? ['تحسبات ✓', 'st-ok'] : h.status === 'rejetee' ? ['ترفضات', 'st-ko'] : h.data && h.data.retour ? ['الرجوع تصيفط', 'st-w'] : h.status === 'depart' ? ['الخروج تأكد — باقي الرجوع', 'st-w'] : ['الخروج تصيفط', 'st-w']);

  return (
    <div className="liv" style={{ '--me': colorOf(nom) }}>
      <header className="liv-top">
        <img src="/logo.webp" alt="GazToday" />
        <div className="who"><b>{nom}</b><small>الريموك — الجرف الملحة</small></div>
        <button type="button" className="out" onClick={logout}>خروج</button>
      </header>
      <MsgBanner />
      <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '0 2px 8px' }}><UnitToggle /></div>

      <nav className="liv-tabs">
        <button type="button" aria-pressed={view === 'dep'} onClick={() => go('dep')}>ورقة الخروج</button>
        <button type="button" aria-pressed={view === 'ret'} onClick={() => go('ret')}>ورقة الرجوع</button>
        <button type="button" aria-pressed={view === 'hist'} onClick={() => go('hist')}>الأوراق ديالي</button>
      </nav>

      {msg && <div className={'flash' + (msg.ko ? ' ko' : '')}>{msg.t}</div>}

      {view === 'hist' && (
        <div className="hist">
          {hist.length ? hist.map((h) => (
            <div className="hrow" key={h.id}>
              <div><b dir="ltr">{dmy(h.date)}</b><small>{tot(h.data.vi) + tot(h.data.df)} بوطة خرجات{tot(h.data.pl) ? ' · ' + tot(h.data.pl) + ' رجعات عامرة' : ''}</small></div>
              <span className={'st ' + ST(h)[1]}>{ST(h)[0]}</span>
              {h.status === 'envoyee' && !h.data.retour && <button type="button" className="add" onClick={() => { setDep({ ...blankDep(), ...h.data }); setDepId(h.id); go('dep'); }}>بدل</button>}
              {(h.status === 'envoyee' || h.status === 'depart') && <button type="button" className="add" onClick={() => { setRetFor(h.id); if (h.data.retour) setRet({ ...blankRet(), ...h.data }); go('ret'); }}>{h.data.retour ? 'بدل الرجوع' : 'الرجوع'}</button>}
            </div>
          )) : <div className="cr-empty">ما كاين حتى ورقة</div>}
        </div>
      )}

      {view === 'dep' && (
        <>
          <div className="rem-hd dep"><Icon name="truck" size={26} /><div><b>ورقة الخروج</b><small>عمرها وصيفطها ملي تكون خارج للجرف</small></div></div>
          {depId && <div className="flash">كتبدل ورقة الخروج لي صيفطتي</div>}
          <div className="card2 rem-top">
            <label className="row2"><span>نهار الخروج</span><input type="date" value={dep.dateDep} onChange={(e) => { const v = e.target.value; upD((n) => { n.dateDep = v; }); }} /></label>
            <label className="row2"><span>الريموك (الماتريكول)</span><input className="txt1" value={dep.rem} placeholder="ماشي ضروري" onChange={(e) => { const v = e.target.value; upD((n) => { n.rem = v; }); }} /></label>
          </div>
          <Section n="1" icon="truck" title="خاويين خرجو" sub="البوطات الخاويين لي شارجيتو" color="#2BA8E0" open={open === 'vi'} onToggle={() => tog('vi')} count={tot(dep.vi)}>
            <SizeRow arr={dep.vi} onSet={(i, v) => upD((n) => { n.vi[i] = v; })} />
          </Section>
          <Section n="2" icon="alert" title="خاسرين خرجو" sub="البوطات لي فيهم مشكل" color="#C0392B" open={open === 'df'} onToggle={() => tog('df')} count={tot(dep.df)}>
            <SizeRow arr={dep.df} onSet={(i, v) => upD((n) => { n.df[i] = v; })} />
          </Section>
          <div className="rem-sum"><Icon name="truck" size={22} /><span>خرجو فالمجموع</span><b dir="ltr">{tot(dep.vi) + tot(dep.df)}</b><small>{detail([0, 1, 2, 3, 4].map((i) => num(dep.vi[i]) + num(dep.df[i])))}</small></div>
          <textarea className="txt" rows={2} placeholder="ملاحظة للجيرون (ماشي ضروري)" value={dep.note} onChange={(e) => { const v = e.target.value; upD((n) => { n.note = v; }); }} />
          <button type="button" className="send" disabled={busy} onClick={sendDep}>{busy ? '...' : depId ? 'صيفط التبديل' : 'صيفط ورقة الخروج'}</button>
          <button type="button" className="clear" onClick={() => { if (window.confirm('تمسح كلشي؟')) { setDep(blankDep()); setDepId(''); } }}>مسح الورقة</button>
        </>
      )}

      {view === 'ret' && (
        <>
          <div className="rem-hd ret"><Icon name="undo" size={26} /><div><b>ورقة الرجوع</b><small>عمرها ملي توصل للدبو</small></div></div>
          <div className="card2">
            <div className="lbl">منين راجع؟ (الفواياج)</div>
            {ouverts.length || voyage ? (
              <div className="rem-trips">
                {[...(voyage && !ouverts.includes(voyage) ? [voyage] : []), ...ouverts].map((h) => (
                  <button type="button" key={h.id} className={'rem-trip' + (retFor === h.id ? ' on' : '')} onClick={() => setRetFor(h.id)}>
                    <b dir="ltr">{dmy(h.data.dateDep || h.date)}</b><span>{tot(h.data.vi) + tot(h.data.df)} بوطة خرجات</span><small>{detail([0, 1, 2, 3, 4].map((i) => num(h.data.vi[i]) + num(h.data.df[i])))}</small>
                  </button>
                ))}
              </div>
            ) : <p className="rem-lk">ما كاين حتى خروج مفتوح — صيفط ورقة الخروج الأول</p>}
          </div>
          {voyage && (
            <>
              <Section n="1" icon="bl" title="البون ديال أفريقيا" sub="صورو، التيليفون كيقراه بوحدو" color="#1B6FA8" open={open === 'bl'} onToggle={() => tog('bl')} count={ret.blDoc ? 1 : 0}>
                {scan || !ret.blDoc ? (
                  <BlScan ar initial={scan ? ret.blDoc : null} onCancel={scan ? () => setScan(false) : undefined} onDone={(b) => { applyBl(b); setScan(false); }} />
                ) : (
                  <div className="bl-card">
                    {ret.blDoc.photo && !/\.pdf$/i.test(ret.blDoc.photo) && <img src={ret.blDoc.photo} alt="" />}
                    <div><b dir="ltr">{ret.blDoc.numero}</b><small dir="ltr">{dmy(ret.blDoc.date)} · {ret.blDoc.vehicule}</small><span className="ok">✓ البون تقرا وتأكد</span></div>
                    <button type="button" className="add" onClick={() => setScan(true)}>بدل</button>
                  </div>
                )}
                {ret.blDoc && (
                  <>
                    <div className="lbl" style={{ marginTop: 10 }}>عامرين جاو</div>
                    <p className="rem-lk">{detail(ret.pl)} — المجموع {tot(ret.pl)}</p>
                    {tot(ret.ret) > 0 && <p className="rem-w"><Icon name="undo" size={16} /> رجعو ليكم {tot(ret.ret)} بوطة محتجزة (غريبة): {detail(ret.ret)} — غادي ترجع للخاوي</p>}
                    {tot(ret.pl) !== tot(sent) - tot(ret.ret) && <p className="rem-w"><Icon name="alert" size={16} /> خرجو {tot(sent)}{tot(ret.ret) ? ' − محتجزة ' + tot(ret.ret) : ''} ورجعو {tot(ret.pl)} — الفرق {tot(ret.pl) - (tot(sent) - tot(ret.ret))}</p>}
                  </>
                )}
              </Section>
              <Section n="2" icon="coins" title="الشيك" sub="الشيك لي خلصتو بيه أفريقيا" color="#8A4B00" open={open === 'chq'} onToggle={() => tog('chq')} count={num(ret.chqM) ? 1 : 0}>
                <small>المبلغ ديال الشيك</small>
                <Money value={ret.chqM} onChange={(v) => upR((n) => { n.chqM = v; })} />
                <input className="txt1" style={{ marginTop: 8 }} placeholder="رقم الشيك" inputMode="numeric" value={ret.chqN} onChange={(e) => { const v = e.target.value; upR((n) => { n.chqN = v; }); }} />
                <label className="vir-ph" style={{ marginTop: 8 }}>
                  <Icon name="camera" size={18} /> {ret.chqPhoto ? 'بدل التصويرة' : 'صور الشيك'}
                  <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={async (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; const r = await uploadImage(f); upR((n) => { n.chqPhoto = r.url; }); }} />
                  {ret.chqPhoto && <img src={ret.chqPhoto} alt="" />}
                </label>
              </Section>
              <textarea className="txt" rows={2} placeholder="ملاحظة للجيرون (ماشي ضروري)" value={ret.noteRet} onChange={(e) => { const v = e.target.value; upR((n) => { n.noteRet = v; }); }} />
              <button type="button" className="send" disabled={busy} onClick={sendRet}>{busy ? '...' : 'صيفط ورقة الرجوع'}</button>
              <button type="button" className="clear" onClick={() => { if (window.confirm('تمسح كلشي؟')) setRet(blankRet()); }}>مسح الورقة</button>
            </>
          )}
        </>
      )}
    </div>
  );
}
