import { useEffect, useState } from 'react';
import { api, logout, uploadImage } from '../api.js';
import './livreur.css';
import Icon from '../components/Icon.jsx';

/* Espace livreur — tout en darija, gros boutons, peu de texte.
   Le livreur remplit « ورقة النهار » ; le gérant la reçoit dans la clôture de tournée et la vérifie. */

const SIZES = [ // index = type de bouteille dans la comptabilité
  { i: 2, ar: 'كبيرة', kg: '12', h: 46 },
  { i: 1, ar: 'متوسطة', kg: '6', h: 38 },
  { i: 0, ar: 'صغيرة', kg: '3', h: 30 },
  { i: 3, ar: 'بلاستيك', kg: 'BNG', h: 40 },
  { i: 4, ar: 'بروبان', kg: '34', h: 52 },
];
const SMALL3 = SIZES.slice(0, 3);
// marques étrangères (index = E.BRANDS : 1 Fleur … 5 Buta Frique, 6 Autre)
const MARQ = [[2, 'زيز غاز'], [4, 'بوتاغاز'], [1, 'فلور غاز'], [3, 'طوطال'], [5, 'بوطا فريك'], [6, 'أخرى']];
 // كبيرة / متوسطة / صغيرة (index tableau 0,1,2 = 12,6,3 kg)
const DEP = [
  { cat: 'Remises', ar: 'طيوح' },
  { cat: 'Jondarm', ar: 'جوندارم' },
  { cat: 'Main d’œuvre', ar: 'خدامة' },
  { cat: 'Chariot', ar: 'كروصة' },
  { cat: 'Frais mécanique', ar: 'اصلاح' },
  { cat: 'Gasoil', ar: 'غازوال' },
  { cat: 'Dons aux mosquées', ar: 'جامع' },
  { cat: 'Autre', ar: 'حاجة خرى' },
];
const today = () => new Date().toISOString().slice(0, 10);
const z = (n) => Array.from({ length: n }, () => '');
const blank = () => ({ s: z(5), r: z(5), d: z(5), etr: z(3), etrM: z(3), el: [], cr: [], rec: [], dep: [], f9: [], am: [], ech: [], esp: '', pie: '', chq: '', vir: [], note: '' });
const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const fm = (v) => num(v).toLocaleString('fr-MA', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const DRAFT = 'gt_liv_draft';
const DEF_T = { gaz: [12.1, 24.5, 49, 49, 400] };

/* calcul de ce que le livreur doit remettre (même règle que la clôture du gérant) */
export function livCalc(d, T) {
  const P = (i) => num((T.gaz || [])[i]);
  const gaz = [0, 1, 2, 3, 4].reduce((a, i) => a + (num(d.s[i]) - num(d.r[i]) - num(d.d[i])) * P(i), 0);
  const tyOf = (c) => (c.ty === undefined || c.ty === '' ? 2 : +c.ty);
  const cred = d.cr.reduce((a, c) => a + num(c.q) * P(tyOf(c)) + num(c.dh), 0);
  const rec = d.rec.reduce((a, c) => a + num(c.q) * P(tyOf(c)) + num(c.dh), 0);
  const dep = d.dep.reduce((a, x) => a + num(x.m) + num(x.q) * P(2), 0);
  const f9 = d.f9.reduce((a, x) => a + num(x.m), 0);
  const ven = d.am.reduce((a, x) => a + (x.cr ? Math.min(num(x.av), num(x.q) * num(x.pu)) : num(x.q) * num(x.pu)), 0);
  const ech = d.ech.reduce((a, x) => a + num(x.p), 0);
  const etrM = (d.etrM || []).reduce((a, v) => a + num(v), 0) + (d.el || []).reduce((a, x) => a + num(x.m), 0);
  const net = gaz - cred + rec - dep + f9 + ven + ech + etrM;
  const vir = (d.vir || []).reduce((a, v) => a + num(v.m), 0);
  const donne = num(d.esp) + num(d.pie) + num(d.chq) + vir;
  return { gaz, cred, rec, dep, f9, ven, ech, etrM, net, donne, reste: net - donne };
}

function Compte({ d, tarifs }) {
  const c = livCalc(d, tarifs);
  const L = [
    ['truck', 'بيع الغاز', c.gaz, '+'], ['credits', 'الكريدي', c.cred, '−'], ['encaissements', 'خلاص الكريدي', c.rec, '+'],
    ['charges', 'المصاريف', c.dep, '−'], ['fer9', 'الفرق', c.f9, '+'], ['tag', 'بيع البوطات', c.ven, '+'], ['achats', 'زيادة التبدال', c.ech, '+'], ['etrangers', 'فرق الطرونجي', c.etrM, '+'],
  ].filter((x) => x[2]);
  const ok = Math.abs(c.reste) < 0.01;
  return (
    <div className="compte">
      <div className="cp-h"><Icon name="hand" size={26} /><div><small>خاصك تعطي للجيرون</small><b dir="ltr">{fm(c.net)} <span>درهم</span></b></div></div>
      <div className="cp-l">
        {L.map(([ic, t, v, sg]) => (
          <div key={t} className={sg === '−' ? 'neg' : 'pos'}><span className="ci"><Icon name={ic} size={18} /></span><span className="ct">{t}</span><b dir="ltr">{sg} {fm(v)}</b></div>
        ))}
        {!L.length && <div><span className="ct">عمر الورقة باش يبان الحساب</span></div>}
      </div>
      <div className="cp-f">
        <div><span className="ci"><Icon name="coins" size={18} /></span><span className="ct">عطيتي{[d.pie, d.chq, ...(d.vir || []).map((v) => v.m)].some((v) => num(v)) ? <small className="cp-s"> ({[['كاش', d.esp], ['صرف', d.pie], ['شيك', d.chq], ['فيرمو', (d.vir || []).reduce((a, v) => a + num(v.m), 0)]].filter((p) => num(p[1])).map((p) => p[0] + ' ' + fm(p[1])).join(' · ')})</small> : ''}</span><b dir="ltr">{fm(c.donne)}</b></div>
        <div className={'cp-r ' + (ok ? 'ok' : c.reste > 0 ? 'ko' : 'plus')}>
          <span className="ci"><Icon name={ok ? 'check' : 'alert'} size={18} /></span>
          <span className="ct">{ok ? 'الحساب مقاد' : c.reste > 0 ? 'باقي عليك' : 'عطيتي زايد'}</span>
          <b dir="ltr">{ok ? '0' : fm(Math.abs(c.reste))}</b>
        </div>
      </div>
      <small className="cp-n">هاد الحساب تقريبي، الجيرون هو لي كيأكد</small>
    </div>
  );
}

/* ---------- petits éléments ---------- */
function Bottle({ h = 40, label }) {
  return (
    <svg width="30" height={h + 10} viewBox={`0 0 30 ${h + 10}`} aria-hidden="true">
      <rect x="11" y="1" width="8" height="6" rx="2" fill="#1B1D22" />
      <rect x="3" y="7" width="24" height={h} rx="9" fill="#2BA8E0" />
      <rect x="3" y={7 + h * 0.45} width="24" height="5" fill="#1B6FA8" />
      {label && <text x="15" y={7 + h * 0.3} textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff">{label}</text>}
    </svg>
  );
}

function Counter({ value, onChange, big }) {
  const v = num(value);
  return (
    <div className={'cnt' + (big ? ' big' : '')}>
      <button type="button" aria-label="ناقص" onClick={() => onChange(String(Math.max(0, v - 1)))}>−</button>
      <input inputMode="numeric" value={value} placeholder="0" onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ''))} />
      <button type="button" aria-label="زايد" onClick={() => onChange(String(v + 1))}>+</button>
    </div>
  );
}

function Money({ value, onChange, ph = 'درهم' }) {
  return (
    <div className="money">
      <input inputMode="decimal" value={value} placeholder="0" onChange={(e) => onChange(e.target.value.replace(/[^0-9.,]/g, ''))} />
      <span>{ph}</span>
    </div>
  );
}

function SizeRow({ arr, onSet, sizes = SIZES, idx = (s) => s.i }) {
  return (
    <div className="sizes">
      {sizes.map((s) => (
        <div className="size" key={s.kg}>
          <div className="sz-h"><Bottle h={s.h * 0.7} label={s.kg} /><b>{s.ar}</b></div>
          <Counter value={arr[idx(s)]} onChange={(v) => onSet(idx(s), v)} />
        </div>
      ))}
    </div>
  );
}

function ClientInput({ row, clients, onPick }) {
  const val = row.cl || '';
  const known = clients.find((c) => c.nom === val || c.code.toUpperCase() === val.trim().toUpperCase());
  return (
    <div className="cli">
      <input list="livClients" placeholder="سمية الكليان ولا الرقم ديالو" value={val}
        onChange={(e) => { const v = e.target.value; const c = clients.find((x) => x.nom === v || x.code.toUpperCase() === v.trim().toUpperCase()); onPick(c ? c.nom : v, c ? c.id : ''); }} />
      {known ? <small className="ok">✓ {known.code}</small> : val ? <small className="ko">ماشي مسجل — غادي يشوفو الجيرون</small> : null}
    </div>
  );
}

function Section({ n, icon, title, sub, color, open, onToggle, count, children }) {
  return (
    <section className={'sec' + (open ? ' open' : '')} style={{ '--c': color }}>
      <button type="button" className="sec-h" onClick={onToggle} aria-expanded={open}>
        <span className="sec-n"><Icon name={icon} size={20} stroke={2} /><i>{n}</i></span>
        <span className="sec-t"><b>{title}</b>{sub && <small>{sub}</small>}</span>
        {count ? <span className="sec-c">{count}</span> : null}
        <span className="sec-a">{open ? '▲' : '▼'}</span>
      </button>
      {open && <div className="sec-b">{children}</div>}
    </section>
  );
}

const Del = ({ onClick }) => <button type="button" className="del" aria-label="حيد" onClick={onClick}>×</button>;
const AddBtn = ({ children, onClick }) => <button type="button" className="add" onClick={onClick}>+ {children}</button>;

/* montant d'un crédit : bouteilles (taille + nombre) ET/OU dirhams */
function CrAmount({ x, set }) {
  const ty = x.ty === undefined || x.ty === '' ? 2 : +x.ty;
  return (
    <>
      <small className="cr-lb">البوطات</small>
      <div className="cr-ty">
        {SIZES.map((sz) => <button key={sz.i} type="button" aria-pressed={ty === sz.i} onClick={() => set((r) => { r.ty = sz.i; })}><Bottle h={Math.round(sz.h * 0.55)} label={sz.kg} />{sz.ar}</button>)}
      </div>
      <Counter value={x.q} onChange={(v) => set((r) => { r.q = v; })} />
      <small className="cr-lb">و الفلوس (إلا كاين)</small>
      <Money value={x.dh} onChange={(v) => set((r) => { r.dh = v; })} />
    </>
  );
}

/* ---------- الكريدي : قراءة فقط ---------- */
const dmy = (s) => (s ? String(s).split('-').reverse().join('/') : '—');
function Credits() {
  const [L, setL] = useState(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [op, setOp] = useState('');
  const load = () => { setErr(''); api('/api/liv/credits').then(setL).catch((e) => setErr(e.message)); };
  useEffect(load, []);
  if (err) return <div className="flash ko">ما قدرناش نجيبو الكريدي: {err} <button type="button" className="add" onClick={load}>عاود</button></div>;
  if (!L) return <div className="cr-empty">كنجيبو الكريدي...</div>;
  const k = q.trim().toLowerCase();
  const list = L.clients.filter((c) => !k || c.nom.toLowerCase().includes(k) || c.code.toLowerCase().includes(k) || c.tel.includes(k));
  return (
    <div className="cred">
      <div className="cr-tot">
        <span className="ci"><Icon name="credits" size={24} /></span>
        <div><small>الكريدي لي باقي عند الكليان ديالك</small><b dir="ltr">{fm(L.total)} <span>درهم</span></b><em>{L.clients.length} كليان · خاصهم يخلصو</em></div>
        <button type="button" className="cr-re" onClick={load} aria-label="تحديث"><Icon name="undo" size={20} /></button>
      </div>
      <div className="cr-lock"><Icon name="alert" size={16} /> هادي غير للقراية — الكريدي كيتبدل غير فورقة النهار، والجيرون هو لي كيأكدو</div>
      <input className="cr-q" placeholder="قلب على كليان (سمية، كود، تيليفون)" value={q} onChange={(e) => setQ(e.target.value)} />
      {!list.length && <div className="cr-empty">ما كاين حتى كريدي {k ? 'بهاد السمية' : '✓'}</div>}
      {list.map((c) => {
        const key = c.id || c.nom;
        const o = op === key;
        return (
          <div className={'cr-row' + (o ? ' open' : '')} key={key}>
            <button type="button" className="cr-h" onClick={() => setOp(o ? '' : key)}>
              <span className="cr-av">{c.nom.trim().charAt(0).toUpperCase()}</span>
              <span className="cr-n"><b>{c.nom}</b><small><bdi dir="ltr">{c.code}</bdi>{c.lastPay ? <> · آخر خلاص {dmy(c.lastPay)}</> : <> · ما خلص والو</>}</small></span>
              <b className="cr-s" dir="ltr">{fm(c.solde)}</b>
            </button>
            {o && (
              <div className="cr-d">
                <div className="cr-sum">
                  <div><small>تعطى كريدي</small><b dir="ltr">{fm(c.accorde)}</b></div>
                  <div><small>خلص</small><b dir="ltr">{fm(c.recouvre)}</b></div>
                  <div className="r"><small>باقي</small><b dir="ltr">{fm(c.solde)}</b></div>
                </div>
                {c.tel && <a className="cr-tel" href={'tel:' + c.tel}><Icon name="phone" size={18} /> عيط <bdi dir="ltr">{c.tel}</bdi></a>}
                <div className="cr-mv">
                  {c.mov.map((m, i) => (
                    <div key={i} className={m.k === 'a' ? 'a' : 'r'}>
                      <span dir="ltr">{dmy(m.date)}</span>
                      <span>{m.k === 'a' ? 'خدا كريدي' : 'خلص'}{m.q ? ` · ${m.q} كبيرة` : ''}</span>
                      <b dir="ltr">{m.k === 'a' ? '+' : '−'} {fm(m.m)}</b>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- application ---------- */
export default function LivreurApp({ user }) {
  const [ctx, setCtx] = useState(null);
  const [date, setDate] = useState(today);
  const [d, setD] = useState(() => { try { return JSON.parse(localStorage.getItem(DRAFT) || 'null') || blank(); } catch (e) { return blank(); } });
  const [editId, setEditId] = useState(() => { try { return localStorage.getItem(DRAFT + '_id') || ''; } catch (e) { return ''; } });
  const [open, setOpen] = useState('s');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hist, setHist] = useState([]);
  const [view, setView] = useState('form');

  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'ar';

  const loadHist = () => api('/api/liv/decl').then(setHist).catch(() => {});
  useEffect(() => { api('/api/liv/context').then(setCtx).catch((e) => setMsg({ ko: true, t: 'ما قدرناش نتصلو بالسيرفور: ' + e.message })); loadHist(); }, []);
  useEffect(() => { try { localStorage.setItem(DRAFT, JSON.stringify(d)); localStorage.setItem(DRAFT + '_id', editId); } catch (e) { /* */ } }, [d, editId]);

  const clients = (ctx && ctx.clients) || [];
  const up = (fn) => setD((x) => { const n = JSON.parse(JSON.stringify(x)); fn(n); return n; });
  const setArr = (k) => (i, v) => up((n) => { n[k][i] = v; });
  const tog = (k) => setOpen(open === k ? '' : k);
  const camion = (ctx && ctx.staff && ctx.staff.camion) || user.camion || '';
  const nom = (ctx && ctx.staff && ctx.staff.nom) || user.nom;

  const vendu = SIZES.map((s) => num(d.s[s.i]) - num(d.r[s.i]));
  const send = async () => {
    if (d.am.some((x) => x.cr && !String(x.cl || '').trim())) { setOpen('am'); setMsg({ ko: true, t: 'بيع بالكريدي: كتب سمية الكليان' }); return; }
    if ((d.el || []).some((x) => num(x.q) && !x.br)) { setOpen('etr'); setMsg({ ko: true, t: 'طرونجي: ختار النوع ديال كل بوطة (زيز، بوتاغاز…)' }); return; }
    setBusy(true); setMsg(null);
    try {
      const r = await api('/api/liv/decl', { method: 'POST', body: { id: editId || undefined, date, camion, data: d } });
      setMsg({ t: 'تصيفطات الورقة للجيرون ✓ (' + r.id + ')' });
      setD(blank()); setEditId(''); setOpen('s'); loadHist(); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setMsg({ ko: true, t: 'ما تصيفطاتش: ' + e.message + ' — الورقة باقة محفوظة فالتيليفون، عاود جرب' }); }
    setBusy(false);
  };
  const edit = (h) => { setD({ ...blank(), ...h.data }); setDate(h.date); setEditId(h.id); setView('form'); setOpen('s'); window.scrollTo({ top: 0 }); };

  const cnt = (a) => a.reduce((s, v) => s + num(v), 0);
  const ST = { envoyee: ['تصيفطات', 'st-w'], traitee: ['تحسبات ✓', 'st-ok'], rejetee: ['ترفضات', 'st-ko'] };

  return (
    <div className="liv">
      <header className="liv-top">
        <img src="/logo.webp" alt="GazToday" />
        <div className="who"><b>{nom}</b><small>{camion ? <>الكاميو <bdi dir="ltr">{camion}</bdi></> : ''}</small></div>
        <button type="button" className="out" onClick={logout}>خروج</button>
      </header>

      <nav className="liv-tabs">
        <button type="button" aria-pressed={view === 'form'} onClick={() => setView('form')}>ورقة النهار</button>
        <button type="button" aria-pressed={view === 'cred'} onClick={() => setView('cred')}>الكريدي</button>
        <button type="button" aria-pressed={view === 'hist'} onClick={() => { setView('hist'); loadHist(); }}>الأوراق ديالي</button>
      </nav>

      {msg && <div className={'flash' + (msg.ko ? ' ko' : '')}>{msg.t}</div>}

      {view === 'cred' ? <Credits /> : view === 'hist' ? (
        <div className="hist">
          {hist.length ? hist.map((h) => (
            <div className="hrow" key={h.id}>
              <div><b dir="ltr">{h.date.split('-').reverse().join('/')}</b><small><bdi dir="ltr">{h.camion}</bdi></small></div>
              <span className={'st ' + (ST[h.status] || ST.envoyee)[1]}>{(ST[h.status] || ST.envoyee)[0]}</span>
              {h.status === 'envoyee' && <button type="button" className="add" onClick={() => edit(h)}>بدل</button>}
            </div>
          )) : <p className="empty">مازال ما صيفطتي حتى ورقة</p>}
        </div>
      ) : (
        <>
          <div className="date-card">
            <span>النهار</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            {editId && <small>كتبدل الورقة {editId}</small>}
          </div>

          <Section n="1" icon="truck" title="الخروج" sub="شحال خرجتي فالكاميو" color="#2BA8E0" open={open === 's'} onToggle={() => tog('s')} count={cnt(d.s)}>
            <SizeRow arr={d.s} onSet={setArr('s')} />
          </Section>

          <Section n="2" icon="undo" title="روتور" sub="شحال رجعتي عامرين" color="#17663A" open={open === 'r'} onToggle={() => tog('r')} count={cnt(d.r)}>
            <SizeRow arr={d.r} onSet={setArr('r')} />
            <div className="hint">بعتي: {SIZES.map((s, k) => (vendu[k] ? `${s.ar} ${vendu[k]}` : '')).filter(Boolean).join(' · ') || '0'}</div>
          </Section>

          <Section n="3" icon="alert" title="خاسر" sub="البوطات لي فيهم مشكل" color="#C8321F" open={open === 'd'} onToggle={() => tog('d')} count={cnt(d.d)}>
            <SizeRow arr={d.d} onSet={setArr('d')} />
          </Section>

          <Section n="4" icon="etrangers" title="طرونجي" sub="البوطات ديال الشركات لخرين لي خديتي" color="#6B4FBB" open={open === 'etr'} onToggle={() => tog('etr')} count={cnt(d.etr) + (d.el || []).reduce((a, x) => a + num(x.q), 0)}>
            {(d.el || []).map((x, i) => (
              <div className="card2" key={'el' + i}>
                <small>النوع</small>
                <div className="pick">{MARQ.map(([b, l]) => <button type="button" key={b} aria-pressed={+x.br === b} onClick={() => up((n) => { n.el[i].br = b; })}>{l}</button>)}</div>
                <small>الحجم</small>
                <div className="pick">{SMALL3.map((sz, k) => <button type="button" key={k} aria-pressed={+x.sz === k} onClick={() => up((n) => { n.el[i].sz = k; })}>{sz.ar}</button>)}</div>
                <div className="two"><div><small>شحال من بوطة</small><Counter value={x.q} onChange={(v) => up((n) => { n.el[i].q = v; })} /></div><div><small>الفرق لي خلص (درهم)</small><Money value={x.m} onChange={(v) => up((n) => { n.el[i].m = v; })} /></div></div>
                <Del onClick={() => up((n) => { n.el.splice(i, 1); })} />
              </div>
            ))}
            {SMALL3.some((_, k) => num(d.etr[k]) || num((d.etrM || [])[k])) && (
              <div className="hint">ورقة قديمة: {SMALL3.map((sz, k) => (num(d.etr[k]) ? sz.ar + ' ' + num(d.etr[k]) : '')).filter(Boolean).join(' · ')} (بلا نوع)</div>
            )}
            <AddBtn onClick={() => up((n) => { n.el = n.el || []; n.el.push({ br: '', sz: 0, q: '1', m: '' }); })}>طرونجي جديد</AddBtn>
          </Section>

          <Section n="5" icon="credits" title="الكريدي" sub="لي خدا وما خلصش · ولي خلص الكريدي" color="#E63B2E" open={open === 'cr'} onToggle={() => tog('cr')} count={d.cr.length + d.rec.length}>
            <div className="lbl">خدا بالكريدي</div>
            {d.cr.map((x, i) => (
              <div className="card2" key={'c' + i}>
                <ClientInput row={x} clients={clients} onPick={(cl, cid) => up((n) => { n.cr[i].cl = cl; n.cr[i].cid = cid; })} />
                <CrAmount x={x} set={(fn) => up((n) => { fn(n.cr[i]); })} />
                <Del onClick={() => up((n) => { n.cr.splice(i, 1); })} />
              </div>
            ))}
            <AddBtn onClick={() => up((n) => { n.cr.push({ cl: '', cid: '', mode: 'b', ty: 2, q: '', dh: '' }); })}>كريدي جديد</AddBtn>
            <div className="lbl" style={{ marginTop: 16 }}>خلص الكريدي</div>
            {d.rec.map((x, i) => (
              <div className="card2" key={'r' + i}>
                <ClientInput row={x} clients={clients} onPick={(cl, cid) => up((n) => { n.rec[i].cl = cl; n.rec[i].cid = cid; })} />
                <CrAmount x={x} set={(fn) => up((n) => { fn(n.rec[i]); })} />
                <Del onClick={() => up((n) => { n.rec.splice(i, 1); })} />
              </div>
            ))}
            <AddBtn onClick={() => up((n) => { n.rec.push({ cl: '', cid: '', mode: 'dh', ty: 2, q: '', dh: '' }); })}>خلاص كريدي</AddBtn>
          </Section>

          <Section n="6" icon="charges" title="المصاريف" sub="طيوح · جوندارم · خدامة · كروصة · اصلاح · جامع" color="#1B1D22" open={open === 'dep'} onToggle={() => tog('dep')} count={d.dep.length}>
            <div className="tiles">
              {DEP.map((x) => <button type="button" key={x.cat} onClick={() => up((n) => { n.dep.push({ cat: x.cat, ar: x.ar, m: '', q: '' }); })}>+ {x.ar}</button>)}
            </div>
            {d.dep.map((x, i) => (
              <div className="card2" key={i}>
                <b className="tag">{x.ar}</b>
                <div className="two"><div><small>فلوس</small><Money value={x.m} onChange={(v) => up((n) => { n.dep[i].m = v; })} /></div><div><small>ولا بوطات كبار</small><Counter value={x.q} onChange={(v) => up((n) => { n.dep[i].q = v; })} /></div></div>
                <input className="txt" placeholder="شنو هي؟ (ماشي ضروري)" value={x.lib || ''} onChange={(e) => { const v = e.target.value; up((n) => { n.dep[i].lib = v; }); }} />
                <Del onClick={() => up((n) => { n.dep.splice(i, 1); })} />
              </div>
            ))}
          </Section>

          <Section n="7" icon="fer9" title="الفرق" sub="الزيادة لي خديتي على الثمن" color="#F7931E" open={open === 'f9'} onToggle={() => tog('f9')} count={d.f9.length}>
            {d.f9.map((x, i) => (
              <div className="card2" key={i}>
                <ClientInput row={x} clients={clients} onPick={(cl, cid) => up((n) => { n.f9[i].cl = cl; n.f9[i].cid = cid; })} />
                <Money value={x.m} onChange={(v) => up((n) => { n.f9[i].m = v; })} />
                <Del onClick={() => up((n) => { n.f9.splice(i, 1); })} />
              </div>
            ))}
            <AddBtn onClick={() => up((n) => { n.f9.push({ cl: '', cid: '', m: '' }); })}>فرق جديد</AddBtn>
          </Section>

          <Section n="8" icon="tag" title="بيع ب تمن مختلف" sub="بعتي بوطة (الحديد) بثمن آخر" color="#8A4B00" open={open === 'am'} onToggle={() => tog('am')} count={d.am.length}>
            {d.am.map((x, i) => (
              <div className="card2" key={i}>
                <ClientInput row={x} clients={clients} onPick={(cl, cid) => up((n) => { n.am[i].cl = cl; n.am[i].cid = cid; })} />
                <div className="pick">{SIZES.slice(0, 3).map((s) => <button type="button" key={s.i} aria-pressed={+x.ty === s.i} onClick={() => up((n) => { n.am[i].ty = s.i; })}>{s.ar}</button>)}</div>
                <div className="two"><div><small>شحال من وحدة</small><Counter value={x.q} onChange={(v) => up((n) => { n.am[i].q = v; })} /></div><div><small>الثمن ديال وحدة</small><Money value={x.pu} onChange={(v) => up((n) => { n.am[i].pu = v; })} /></div></div>
                <div className="pick"><button type="button" aria-pressed={!x.cr} onClick={() => up((n) => { n.am[i].cr = 0; })}>خلص كولشي</button><button type="button" aria-pressed={!!x.cr} onClick={() => up((n) => { n.am[i].cr = 1; })}>بالكريدي</button></div>
                {x.cr ? <><small>شحال عطاك دابا (تسبيق)</small><Money value={x.av || ''} onChange={(v) => up((n) => { n.am[i].av = v; })} /><div className="hint">الباقي كريدي على الكليان: <b>{fm(Math.max(0, num(x.q) * num(x.pu) - num(x.av)))}</b> درهم</div></> : null}
                <Del onClick={() => up((n) => { n.am.splice(i, 1); })} />
              </div>
            ))}
            <AddBtn onClick={() => up((n) => { n.am.push({ cl: '', cid: '', ty: 2, q: '1', pu: '' }); })}>بيع جديد</AddBtn>
          </Section>

          <Section n="9" icon="achats" title="التبدال" sub="عطيتي بوطات وخديتي بوطات" color="#2BA8E0" open={open === 'ech'} onToggle={() => tog('ech')} count={d.ech.length}>
            {d.ech.map((x, i) => (
              <div className="card2" key={i}>
                <div className="lbl">عطيت للكليان</div>
                <SizeRow arr={x.o} onSet={(k, v) => up((n) => { n.ech[i].o[k] = v; })} sizes={SMALL3} />
                <div className="lbl">خديت من الكليان</div>
                <SizeRow arr={x.n} onSet={(k, v) => up((n) => { n.ech[i].n[k] = v; })} sizes={SMALL3} />
                <small>زيادة ديال الفلوس (إلا كاينة)</small>
                <Money value={x.p} onChange={(v) => up((n) => { n.ech[i].p = v; })} />
                <Del onClick={() => up((n) => { n.ech.splice(i, 1); })} />
              </div>
            ))}
            <AddBtn onClick={() => up((n) => { n.ech.push({ o: z(3), n: z(3), p: '' }); })}>تبدال جديد</AddBtn>
          </Section>

          <Section n="10" icon="coins" title="الفلوس" sub="شحال غادي تعطي" color="#17663A" open={open === 'cash'} onToggle={() => tog('cash')} count={(num(d.esp) + num(d.pie) + num(d.chq) ? 1 : 0) + (d.vir || []).length}>
            <small>الفلوس (كاش) — الورق</small>
            <Money value={d.esp} onChange={(v) => up((n) => { n.esp = v; })} />
            <small style={{ marginTop: 10, display: 'block' }}>الصرف (البياسات)</small>
            <Money value={d.pie} onChange={(v) => up((n) => { n.pie = v; })} />
            <small style={{ marginTop: 10, display: 'block' }}>شيك (إلا كاين)</small>
            <Money value={d.chq} onChange={(v) => up((n) => { n.chq = v; })} />
            <div className="lbl" style={{ marginTop: 16 }}>الفيرمات</div>
            {(d.vir || []).map((x, i) => (
              <div className={'card2 vir ' + x.vt} key={'v' + i}>
                <div className="vir-h"><Icon name={x.vt === 'gz' ? 'truck' : 'clients'} size={18} />{x.vt === 'gz' ? 'فيرمو داخلي — صيفطتو نتا لـ GazToday' : 'فيرمو خارجي — الكليان صيفط لـ GazToday'}</div>
                {x.vt === 'gz'
                  ? <input className="txt1" list="livModes" placeholder="كيفاش صيفطتيه؟ (وفاكاش، كاش بلوس، بنكة...)" value={x.mode || ''} onChange={(e) => { const v = e.target.value; up((n) => { n.vir[i].mode = v; }); }} />
                  : <ClientInput row={x} clients={clients} onPick={(cl, cid) => up((n) => { n.vir[i].cl = cl; n.vir[i].cid = cid; })} />}
                <Money value={x.m} onChange={(v) => up((n) => { n.vir[i].m = v; })} />
                <input className="txt1" placeholder="رقم العملية / المرجع (إلا كاين)" value={x.ref || ''} onChange={(e) => { const v = e.target.value; up((n) => { n.vir[i].ref = v; }); }} />
                <label className="vir-ph">
                  <Icon name="camera" size={18} /> {x.photo ? 'بدل التصويرة' : 'صور الوصل'}
                  <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={async (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; const r = await uploadImage(f); up((n) => { n.vir[i].photo = r.url; }); }} />
                  {x.photo && <img src={x.photo} alt="" />}
                </label>
                <Del onClick={() => up((n) => { n.vir.splice(i, 1); })} />
              </div>
            ))}
            <div className="vir-add">
              <AddBtn onClick={() => up((n) => { (n.vir = n.vir || []).push({ vt: 'cli', cl: '', cid: '', m: '', ref: '', photo: '' }); })}>فيرمو خارجي (كليان)</AddBtn>
              <AddBtn onClick={() => up((n) => { (n.vir = n.vir || []).push({ vt: 'gz', mode: '', m: '', ref: '', photo: '' }); })}>فيرمو داخلي (GazToday)</AddBtn>
            </div>
            <datalist id="livModes">{['فيرمو بنكي', 'وفاكاش', 'كاش بلوس', 'باريد كاش', 'دفع فالبنكة'].map((m) => <option key={m} value={m} />)}</datalist>
            <textarea className="txt" rows={2} placeholder="ملاحظة للجيرون (ماشي ضروري)" value={d.note} onChange={(e) => { const v = e.target.value; up((n) => { n.note = v; }); }} />
          </Section>

          <Compte d={d} tarifs={(ctx && ctx.tarifs) || DEF_T} />
          <button type="button" className="send" disabled={busy} onClick={send}>{busy ? '...' : editId ? 'صيفط التبديل' : 'صيفط الورقة للجيرون'}</button>
          <button type="button" className="clear" onClick={() => { if (window.confirm('تمسح كلشي؟')) { setD(blank()); setEditId(''); } }}>مسح الورقة</button>
        </>
      )}
      <datalist id="livClients">{clients.map((c) => <option key={c.id} value={c.nom}>{c.code}</option>)}</datalist>
    </div>
  );
}

export { SIZES, Bottle, Counter, Money, SizeRow, Section, Del, num, fm, today };
