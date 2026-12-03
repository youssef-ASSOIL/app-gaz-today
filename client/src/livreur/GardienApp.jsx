import { useEffect, useState } from 'react';
import { api, logout } from '../api.js';
import './livreur.css';
import { play, celebrate } from '../components/sound.js';
import MsgBanner from './MsgBanner.jsx';
import { colorOf } from '../components/Visual.jsx';
import { Amt, UnitToggle } from './unit.js';
import { SIZES, SizeRow, Section, Money, Counter, ClientInput, num, today } from './LivreurApp.jsx';

/* Espace gardien du dépôt (عساس) — en arabe dialectal, gros boutons.
   Tout ce qu'il envoie arrive chez le gérant « en attente » : rien ne change le stock, la caisse ou les crédits
   tant que le gérant n'a pas validé. */

const z5 = () => ['', '', '', '', ''];
const fm2 = (v) => (Math.round(num(v) * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const TYPE_AR = { inv: 'حساب الستوك', vente: 'بيع فـ الديبو', credit: 'كريدي', ech: 'تبدال مع مول البرانيين' };
// marques étrangères (index = E.BRANDS ; Tissir = la nôtre, pas comptée ici) et tailles 12 / 6 / 3 kg (index étrangers 0 / 1 / 2)
const MARQ = [[2, 'زيز غاز'], [4, 'بوتاغاز'], [1, 'فلور غاز'], [3, 'طوطال'], [5, 'بوطا فريك'], [6, 'أخرى']];
const ESZ = ['كبيرة', 'متوسطة', 'صغيرة'];
const blankEch = () => ({ part: '', recu: ['', '', ''], lignes: [{ br: 2, sz: 0, q: '' }], paye: '', note: '' });
const ST = { envoyee: ['كتسنا الجيرون', 'st-w'], traitee: ['تقبلات ✓', 'st-ok'], rejetee: ['ترفضات', 'st-ko'] };

function SizePick({ value, onPick }) {
  return <div className="pick">{SIZES.map((s) => <button type="button" key={s.i} aria-pressed={+value === s.i} onClick={() => onPick(s.i)}>{s.ar}</button>)}</div>;
}

export default function GardienApp({ user }) {
  const [ctx, setCtx] = useState(null);
  const [view, setView] = useState('inv');
  const [msg, setMsg] = useState(null);
  useEffect(() => { if (!msg) return; if (msg.ko) play('err'); else if (msg.t.includes('✓')) { play('ok'); celebrate('✓ ' + (msg.t.includes('الجيرون') ? 'وصلات للجيرون' : '')); } }, [msg]);
  const [busy, setBusy] = useState(false);
  const [hist, setHist] = useState([]);
  const [date, setDate] = useState(today());
  // حساب الستوك
  const blankInv = () => ({ pl: z5(), vi: z5(), df: z5(), etr: {}, open: 'pl' });
  const [inv, setInv] = useState(blankInv);
  // تبدال مع مول البرانيين
  const [ech, setEch] = useState(blankEch);
  // بيع
  const [v, setV] = useState({ k: 'recharge', ty: 2, q: '1', pu: '', cl: '', cid: '' });
  // كريدي
  const [c, setC] = useState({ cl: '', cid: '', ty: 2, q: '', dh: '', note: '' });

  const loadHist = () => api('/api/gard/ops').then(setHist).catch(() => {});
  useEffect(() => { api('/api/liv/context').then(setCtx).catch((e) => setMsg({ ko: true, t: 'ما قدرناش نتصلو بالسيرفور: ' + e.message })); loadHist(); }, []);
  const clients = (ctx && ctx.clients) || [];
  const T = (ctx && ctx.tarifs) || {};
  const prixDef = (k, ty) => num(k === 'complete' ? ((T.gaz || [])[ty] || 0) + ((T.cons || [])[ty] || 0) : (T.gaz || [])[ty]);
  const puV = v.pu === '' ? prixDef(v.k, v.ty) : num(v.pu);
  const nom = (ctx && ctx.staff && ctx.staff.nom) || user.nom || user.username;

  const send = async (type, data, reset) => {
    setBusy(true); setMsg(null);
    try {
      await api('/api/gard/op', { method: 'POST', body: { type, date, data } });
      setMsg({ t: '✓ تصيفط للجيرون. كيتسنا الموافقة ديالو.' }); reset(); loadHist(); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setMsg({ ko: true, t: 'ما تصيفطش: ' + e.message }); }
    setBusy(false);
  };

  const sendInv = () => {
    const etr = Object.fromEntries(Object.entries(inv.etr).filter(([, x]) => x !== ''));
    const has = ['pl', 'vi', 'df'].some((k) => inv[k].some((x) => x !== '')) || Object.keys(etr).length;
    if (!has) return setMsg({ ko: true, t: 'كتب شحال حسبتي على الأقل فـ وحدة' });
    send('inv', { pl: inv.pl, vi: inv.vi, df: inv.df, etr, h: new Date().getHours() }, () => setInv(blankInv()));
  };
  const sendVente = () => {
    if (!num(v.q)) return setMsg({ ko: true, t: 'كتب شحال من بوطة' });
    send('vente', { k: v.k, ty: v.ty, q: num(v.q), pu: puV, m: Math.round(num(v.q) * puV * 100) / 100, cl: v.cl, cid: v.cid }, () => setV({ k: 'recharge', ty: 2, q: '1', pu: '', cl: '', cid: '' }));
  };
  const sendCredit = () => {
    if (!String(c.cl).trim()) return setMsg({ ko: true, t: 'كتب سمية الكليان' });
    if (!num(c.q) && !num(c.dh)) return setMsg({ ko: true, t: 'كتب البوطات ولا الفلوس' });
    send('credit', { cl: c.cl, cid: c.cid, ty: c.ty, q: num(c.q), dh: num(c.dh), note: c.note }, () => setC({ cl: '', cid: '', ty: 2, q: '', dh: '', note: '' }));
  };

  const sendEch = () => {
    if (!ech.part) return setMsg({ ko: true, t: 'ختار مول البرانيين' });
    const lignes = ech.lignes.filter((l) => num(l.q) > 0).map((l) => ({ br: +l.br, sz: +l.sz, q: num(l.q) }));
    if (!ech.recu.some((x) => num(x)) && !lignes.length && !num(ech.paye)) return setMsg({ ko: true, t: 'كتب شنو جاب وشنو عطيتيه' });
    const p = ((ctx && ctx.partners) || []).find((x) => x.id === ech.part);
    send('ech', { part: ech.part, pnom: p ? p.name : '', recu: ech.recu.map(num), lignes, paye: num(ech.paye), note: ech.note }, () => setEch(blankEch()));
  };
  const upE = (f) => setEch((o) => { const n = JSON.parse(JSON.stringify(o)); f(n); return n; });
  const etrN = Object.values(inv.etr).reduce((a, x) => a + num(x), 0);

  return (
    <div className="liv" style={{ '--me': colorOf(nom) }}>
      <header className="liv-top">
        <img src="/logo.webp" alt="GazToday" />
        <div className="who"><b>{nom}</b><small>عساس الديبو</small></div>
        <button type="button" className="out" onClick={logout}>خروج</button>
      </header>
      <MsgBanner />
      <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '0 2px 8px' }}><UnitToggle /></div>

      <nav className="liv-tabs" style={{ gridTemplateColumns: 'repeat(5, 1fr)', display: 'grid' }}>
        <button type="button" aria-pressed={view === 'inv'} onClick={() => setView('inv')}>الستوك</button>
        <button type="button" aria-pressed={view === 'vente'} onClick={() => setView('vente')}>بيع</button>
        <button type="button" aria-pressed={view === 'ech'} onClick={() => setView('ech')}>تبدال</button>
        <button type="button" aria-pressed={view === 'credit'} onClick={() => setView('credit')}>كريدي</button>
        <button type="button" aria-pressed={view === 'hist'} onClick={() => { setView('hist'); loadHist(); }}>ديالي</button>
      </nav>

      {msg && <div className={'flash' + (msg.ko ? ' ko' : '')}>{msg.t}</div>}

      {view !== 'hist' && (
        <div className="date-card"><span>النهار</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
      )}

      {view === 'inv' && (
        <>
          {[['pl', 'العامرين', '#2BA8E0'], ['vi', 'الخاويين', '#5B6B7F'], ['df', 'الخاسرين', '#E63B2E']].map(([k, l, col], j) => (
            <Section key={k} n={String(j + 1)} icon="stock" title={l} sub="كتب شحال حسبتي من كل نوع" color={col} open={inv.open === k}
              onToggle={() => setInv({ ...inv, open: inv.open === k ? '' : k })} count={inv[k].reduce((a, x) => a + num(x), 0)}>
              <SizeRow arr={inv[k]} onSet={(i, val) => setInv((o) => { const a = [...o[k]]; a[i] = val; return { ...o, [k]: a }; })} />
            </Section>
          ))}
          <Section n="4" icon="stock" title="البرانيين" sub="البوطات ديال الشركات الأخرى اللي فـ الديبو" color="#8A5CF6" open={inv.open === 'etr'}
            onToggle={() => setInv({ ...inv, open: inv.open === 'etr' ? '' : 'etr' })} count={etrN}>
            {MARQ.map(([b, l]) => (
              <div key={b} style={{ marginBottom: 10 }}>
                <div className="lbl" style={{ margin: '4px 0' }}>{l}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {ESZ.map((z, s) => (
                    <label key={s} style={{ display: 'grid', gap: 4 }}><small>{z}</small>
                      <input className="txt" type="number" min="0" inputMode="numeric" dir="ltr" value={inv.etr[b + '|' + s] ?? ''}
                        onChange={(e) => { const val = e.target.value; setInv((o) => ({ ...o, etr: { ...o.etr, [b + '|' + s]: val } })); }} /></label>
                  ))}
                </div>
              </div>
            ))}
          </Section>
          <div className="hint" style={{ margin: '8px 14px' }}>حسب ملي تقدر، مرة وحدة. خلي خاوي النوع اللي ما حسبتيهش. الجيرون هو اللي كيقبل الحساب.</div>
          <button type="button" className="send" disabled={busy} onClick={sendInv}>{busy ? '...' : 'صيفط الحساب للجيرون'}</button>
        </>
      )}

      {view === 'vente' && (
        <>
          <div className="card2" style={{ paddingTop: 14 }}>
            <small>شنو بعتي؟</small>
            <div className="pick">
              <button type="button" aria-pressed={v.k === 'recharge'} onClick={() => setV({ ...v, k: 'recharge', pu: '' })}>عامرة (جاب الخاوي)</button>
              <button type="button" aria-pressed={v.k === 'complete'} onClick={() => setV({ ...v, k: 'complete', pu: '' })}>عامرة بالبوطة (بلا خاوي)</button>
            </div>
            <small>الحجم</small>
            <SizePick value={v.ty} onPick={(ty) => setV({ ...v, ty, pu: '' })} />
            <div className="two">
              <div><small>شحال من بوطة</small><Counter value={v.q} onChange={(q) => setV({ ...v, q })} /></div>
              <div><small>الثمن ديال وحدة</small><Money value={v.pu === '' ? String(prixDef(v.k, v.ty) || '') : v.pu} onChange={(pu) => setV({ ...v, pu })} /></div>
            </div>
            <small>الكليان (إلا عرفتيه)</small>
            <ClientInput row={v} clients={clients} onPick={(cl, cid) => setV({ ...v, cl, cid })} />
            <div className="hint">المجموع اللي خاصك تعطي للجيرون: <b><Amt v={num(v.q) * puV} /></b></div>
          </div>
          <button type="button" className="send" disabled={busy} onClick={sendVente}>{busy ? '...' : 'صيفط البيع للجيرون'}</button>
        </>
      )}

      {view === 'ech' && (
        <>
          <div className="card2" style={{ paddingTop: 14 }}>
            <div className="lbl" style={{ margin: '0 0 6px' }}>جا مول البرانيين وبدل</div>
            <small>شكون؟</small>
            <div className="pick">{((ctx && ctx.partners) || []).map((p) => <button type="button" key={p.id} aria-pressed={ech.part === p.id} onClick={() => setEch({ ...ech, part: p.id })}>{p.name}</button>)}</div>
            <small>1. جاب لينا البوطات ديالنا (الخاويين)</small>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {ESZ.map((z, s) => (
                <label key={s} style={{ display: 'grid', gap: 4 }}><small>{z}</small>
                  <input className="txt" type="number" min="0" inputMode="numeric" dir="ltr" value={ech.recu[s]} onChange={(e) => { const val = e.target.value; upE((n) => { n.recu[s] = val; }); }} /></label>
              ))}
            </div>
          </div>
          {ech.lignes.map((l, i) => (
            <div className="card2" key={i} style={{ paddingTop: 14 }}>
              <small>2. عطيناه البرانيين — الماركة</small>
              <div className="pick">{MARQ.map(([b, lb]) => <button type="button" key={b} aria-pressed={+l.br === b} onClick={() => upE((n) => { n.lignes[i].br = b; })}>{lb}</button>)}</div>
              <small>الحجم</small>
              <div className="pick">{ESZ.map((z, s) => <button type="button" key={s} aria-pressed={+l.sz === s} onClick={() => upE((n) => { n.lignes[i].sz = s; })}>{z}</button>)}</div>
              <small>شحال</small>
              <Counter value={l.q} onChange={(q) => upE((n) => { n.lignes[i].q = q; })} />
              {ech.lignes.length > 1 && <button type="button" className="out" style={{ marginTop: 8 }} onClick={() => upE((n) => { n.lignes.splice(i, 1); })}>حيد</button>}
            </div>
          ))}
          <button type="button" className="add" style={{ margin: '0 14px 10px', width: 'calc(100% - 28px)' }} onClick={() => upE((n) => { n.lignes.push({ br: 2, sz: 0, q: '' }); })}>+ زيد ماركة أخرى</button>
          <div className="card2" style={{ paddingTop: 14 }}>
            <small>3. خلصك شي فلوس؟ (إلا ما خلصش خليها خاوية)</small>
            <Money value={ech.paye} onChange={(paye) => setEch({ ...ech, paye })} />
            <small>ملاحظة</small>
            <input className="txt" value={ech.note} onChange={(e) => setEch({ ...ech, note: e.target.value })} />
            <div className="hint">الثمن ديال التبدال كيحسبو الجيرون. نتا غير كتب شحال جاب وشحال عطيتيه.</div>
          </div>
          <button type="button" className="send" disabled={busy} onClick={sendEch}>{busy ? '...' : 'صيفط التبدال للجيرون'}</button>
        </>
      )}

      {view === 'credit' && (
        <>
          <div className="card2" style={{ paddingTop: 14 }}>
            <div className="lbl" style={{ margin: '0 0 6px' }}>عطيت لشي واحد بالكريدي</div>
            <small>الكليان</small>
            <ClientInput row={c} clients={clients} onPick={(cl, cid) => setC({ ...c, cl, cid })} />
            <small>البوطات (إلا عطيتيه بوطات عامرين)</small>
            <SizePick value={c.ty} onPick={(ty) => setC({ ...c, ty })} />
            <Counter value={c.q} onChange={(q) => setC({ ...c, q })} />
            <small>ولا الفلوس (إلا سلفتيه فلوس من الكاشة)</small>
            <Money value={c.dh} onChange={(dh) => setC({ ...c, dh })} />
            <small>ملاحظة</small>
            <input className="txt" value={c.note} onChange={(e) => setC({ ...c, note: e.target.value })} placeholder="مثلا: غادي يخلص الجمعة" />
            <div className="hint">الفلوس اللي سلفتي كتنقص من الكاشة ديال النهار ملي يقبلها الجيرون.</div>
          </div>
          <button type="button" className="send" disabled={busy} onClick={sendCredit}>{busy ? '...' : 'صيفط الكريدي للجيرون'}</button>
        </>
      )}

      {view === 'hist' && (
        <div className="hist">
          {hist.length ? hist.map((h) => (
            <div className="hrow" key={h.id}>
              <div><b dir="ltr">{h.date.split('-').reverse().join('/')}</b><small>{TYPE_AR[h.type] || h.type}{h.type === 'vente' ? ' · ' + fm2(h.data.m) + ' درهم' : ''}</small></div>
              <span className={'st ' + (ST[h.status] || ST.envoyee)[1]}>{(ST[h.status] || ST.envoyee)[0]}</span>
            </div>
          )) : <p className="empty">مازال ما صيفطتي والو</p>}
        </div>
      )}
    </div>
  );
}
