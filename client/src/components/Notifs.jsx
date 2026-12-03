import { useEffect, useMemo, useRef, useState } from 'react';
import * as E from '../engine/engine.js';
import { api } from '../api.js';
import { t, fm } from './ui.jsx';
import Icon from './Icon.jsx';
import { Avatar } from './Visual.jsx';
import { lowStock } from './StockAlerts.jsx';
import { camAlerts } from '../pages/Camions.jsx';
import { inactifs } from './cliActivity.js';
import { play } from './sound.js';

/* Centre de notifications du gérant (cloche en haut) + petites alertes dans le coin.
   Priorités : crit (rouge, reste jusqu'au clic) · warn (orange, 8 s) · info (bleu, 5 s). */
Object.assign(E.I18N.fr, {
  ntT: 'Notifications', ntAll: 'Tout marquer comme lu', ntNone: 'Aucune notification. Tout est en ordre ✓', ntToday: 'Aujourd’hui', ntYest: 'Hier', ntWeek: 'Cette semaine', ntOld: 'Plus ancien',
  ntOpen: 'Ouvrir', ntLow: 'Stock bas : {t}', ntLowS: '{n} pleines (minimum {m})', ntDecl: '{n} a envoyé sa feuille', ntDeclS: 'Tournée du {d}{c} — à clôturer', ntRem: '{n} : feuille de remorque',
  ntGard: '{n} : {x}', ntGardS: 'Demande du gardien à valider', ntEc: 'Manque de {m} DH — {n}', ntEcS: 'Tournée du {d} · {c}', ntCr: '{n} crédit(s) non réglé(s) depuis plus de 30 jours', ntCrS: 'Total {m} DH',
  ntIna: '{n} client(s) n’ont rien pris depuis 3 semaines', ntInaS: 'À relancer par téléphone ou WhatsApp', ntPush: 'Recevoir les notifications sur cet appareil', ntPushOn: 'Notifications activées sur cet appareil ✓',
  ntPushNo: 'Ce navigateur ne permet pas les notifications (sur iPhone : installez d’abord l’application).', ntPushBlk: 'Notifications bloquées dans le navigateur', ntTest: 'Tester',
  ntAgo: 'il y a {x}', ntMin: '{n} min', ntH: '{n} h', ntJ: '{n} j', ntNow: 'à l’instant',
  gInv: 'stock compté', gVente: 'vente au dépôt', gCredit: 'crédit donné', gEch: 'échange étrangères',
});
Object.assign(E.I18N.ar, {
  ntT: 'الإشعارات', ntAll: 'علم الكل مقروء', ntNone: 'ما كاين حتى إشعار. كلشي مزيان ✓', ntToday: 'اليوم', ntYest: 'البارح', ntWeek: 'هاد السيمانة', ntOld: 'قبل',
  ntOpen: 'فتح', ntLow: 'الستوك ناقص: {t}', ntLowS: '{n} عامرة (الحد الأدنى {m})', ntDecl: '{n} صيفط الورقة ديالو', ntDeclS: 'جولة {d}{c} — خاصها الإقفال', ntRem: '{n}: ورقة الرموركة',
  ntGard: '{n}: {x}', ntGardS: 'طلب ديال العساس خاصو الموافقة', ntEc: 'نقص {m} درهم — {n}', ntEcS: 'جولة {d} · {c}', ntCr: '{n} كريدي ما تخلصش هادي أكثر من 30 يوم', ntCrS: 'المجموع {m} درهم',
  ntIna: '{n} كليان ما خداو والو هادي 3 سيمانات', ntInaS: 'عيط ليهم ولا صيفط واتساب', ntPush: 'توصلني الإشعارات فـ هاد الجهاز', ntPushOn: 'الإشعارات خدامة فـ هاد الجهاز ✓',
  ntPushNo: 'هاد المتصفح ما كيقبلش الإشعارات (فـ الآيفون: ثبت التطبيق قبل).', ntPushBlk: 'الإشعارات مسدودة فـ المتصفح', ntTest: 'جرب',
  ntAgo: 'هادي {x}', ntMin: '{n} دقيقة', ntH: '{n} ساعة', ntJ: '{n} يوم', ntNow: 'دابا',
  gInv: 'حساب الستوك', gVente: 'بيع فـ المستودع', gCredit: 'كريدي', gEch: 'تبدال البرانيين',
});

const f = (k, o) => Object.entries(o).reduce((a, [x, v]) => a.split('{' + x + '}').join(v), t(k));
const isoDay = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const RK = 'gt_nread';
const getRead = () => { try { return JSON.parse(localStorage.getItem(RK) || '{}'); } catch (e) { return {}; } };
const setRead = (o) => { try { localStorage.setItem(RK, JSON.stringify(o)); } catch (e) { /* */ } };
const ago = (at) => {
  const s = Math.max(0, (Date.now() - new Date(at).getTime()) / 1000);
  if (s < 60) return t('ntNow');
  if (s < 3600) return f('ntAgo', { x: f('ntMin', { n: Math.floor(s / 60) }) });
  if (s < 86400) return f('ntAgo', { x: f('ntH', { n: Math.floor(s / 3600) }) });
  return f('ntAgo', { x: f('ntJ', { n: Math.floor(s / 86400) }) });
};

function build(decl) {
  const now = new Date(), today = isoDay(now), L = [];
  const startToday = new Date(today + 'T08:00:00').toISOString();
  lowStock().forEach((s) => L.push({ k: 'stock-' + s.ty + '-' + today, lv: 'crit', ic: 'alert', title: f('ntLow', { t: E.typL(E.TYPES[s.ty]) }), sub: f('ntLowS', { n: s.n, m: s.min }), at: startToday, url: 'stock' }));
  camAlerts().forEach((a) => L.push({ k: 'cam-' + a.tx + '-' + today, lv: a.lv, ic: 'truck', title: a.tx, sub: '', at: startToday, url: 'camions' }));
  const GT = { inv: 'gInv', vente: 'gVente', credit: 'gCredit', ech: 'gEch' }, GU = { inv: 'stock', vente: 'depot', credit: 'depot', ech: 'etrangers' };
  decl.forEach((d) => {
    const dd = String(d.date || '').split('-').reverse().slice(0, 2).join('/');
    if (d.kind === 'gard') L.push({ k: 'decl-' + d.id, lv: 'warn', av: d.livreur, title: f('ntGard', { n: d.livreur, x: t(GT[d.type] || 'gInv') }), sub: t('ntGardS'), at: d.maj || d.cree, url: GU[d.type] || 'stock' });
    else L.push({ k: 'decl-' + d.id, lv: 'warn', av: d.livreur, title: d.kind === 'rem' ? f('ntRem', { n: d.livreur }) : f('ntDecl', { n: d.livreur }), sub: f('ntDeclS', { d: dd, c: d.camion ? ' · ' + d.camion : '' }), at: d.maj || d.cree, url: d.kind === 'rem' ? 'stock' : 'tournee' });
  });
  const d7 = new Date(now); d7.setDate(d7.getDate() - 6); const s7 = isoDay(d7);
  E.getJournal().filter((tr) => tr.date >= s7).forEach((tr) => {
    const e = E.calc(tr).ecart;
    if (e < -0.5) L.push({ k: 'ec-' + tr.id, lv: 'warn', ic: 'coins', av: tr.livreur, title: f('ntEc', { m: fm(-e), n: tr.livreur || '—' }), sub: f('ntEcS', { d: E.dfr(tr.date), c: tr.camion || '' }), at: tr.date + 'T20:00:00', url: 'clotures' });
  });
  try {
    const A = E.alloc(), d30 = new Date(now); d30.setDate(d30.getDate() - 30); const s30 = isoDay(d30);
    const old = E.getLedger().filter((e) => e.k === 'accordé' && e.date < s30 && A[e.id] && A[e.id].reste > 0.009);
    if (old.length) L.push({ k: 'cr30-' + today, lv: 'info', ic: 'credits', title: f('ntCr', { n: old.length }), sub: f('ntCrS', { m: fm(old.reduce((a, e) => a + A[e.id].reste, 0)) }), at: startToday, url: 'credits' });
  } catch (e) { /* */ }
  const ina = inactifs(21).length;
  if (ina) L.push({ k: 'ina-' + today, lv: 'info', ic: 'clients', title: f('ntIna', { n: ina }), sub: t('ntInaS'), at: startToday, url: 'clients' });
  const P = { crit: 0, warn: 1, info: 2 };
  return L.sort((a, b) => String(b.at).localeCompare(String(a.at)) || P[a.lv] - P[b.lv]);
}

/* ---- abonnement « push » de cet appareil ---- */
const b64ToU8 = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && location.protocol === 'https:';
function PushRow() {
  const [st, setSt] = useState('?');
  useEffect(() => {
    if (!pushOk()) { setSt('non'); return; }
    if (Notification.permission === 'denied') { setSt('bloque'); return; }
    navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => setSt(s && Notification.permission === 'granted' ? 'on' : 'off')).catch(() => setSt('off'));
  }, []);
  const on = async () => {
    try {
      if ((await Notification.requestPermission()) !== 'granted') { setSt(Notification.permission === 'denied' ? 'bloque' : 'off'); return; }
      const { key } = await api('/api/push/key'); const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(key) }));
      await api('/api/push/sub', { method: 'POST', body: { sub: sub.toJSON() } }); setSt('on');
      api('/api/push/test', { method: 'POST', body: {} }).catch(() => {});
    } catch (e) { setSt('off'); }
  };
  if (st === '?') return null;
  return (
    <div className="nt-push">
      {st === 'on' ? <><span>🔔 {t('ntPushOn')}</span><button type="button" onClick={() => api('/api/push/test', { method: 'POST', body: {} }).catch(() => {})}>{t('ntTest')}</button></>
        : st === 'off' ? <button type="button" className="nt-push-on" onClick={on}>🔔 {t('ntPush')}</button>
          : <span>{t(st === 'bloque' ? 'ntPushBlk' : 'ntPushNo')}</span>}
    </div>
  );
}

export default function Notifs() {
  const [decl, setDecl] = useState([]);
  const [open, setOpen] = useState(false);
  const [read, setR] = useState(getRead);
  const [toasts, setToasts] = useState([]);
  const [tick, setTick] = useState(0);
  const first = useRef(true);
  const shown = useRef(new Set((() => { try { return JSON.parse(sessionStorage.getItem('gt_toasted') || '[]'); } catch (e) { return []; } })()));
  useEffect(() => {
    const load = () => api('/api/decl').then((L) => setDecl(L.filter((d) => d.status === 'envoyee'))).catch(() => {});
    load(); const iv = setInterval(() => { load(); setTick((x) => x + 1); }, 60000);
    const ev = () => load(); window.addEventListener('gt:decl', ev);
    return () => { clearInterval(iv); window.removeEventListener('gt:decl', ev); };
  }, []);
  const L = useMemo(() => build(decl), [decl, tick, open]);
  const unread = L.filter((n) => !read[n.k]);
  const hasCrit = unread.some((n) => n.lv === 'crit');

  // nouvelles notifications → petites alertes dans le coin (au premier chargement : seulement les rouges)
  useEffect(() => {
    const nv = L.filter((n) => !shown.current.has(n.k) && !read[n.k] && (!first.current || n.lv === 'crit'));
    L.forEach((n) => shown.current.add(n.k));
    try { sessionStorage.setItem('gt_toasted', JSON.stringify([...shown.current].slice(-300))); } catch (e) { /* */ }
    if (nv.length) {
      setToasts((o) => [...o, ...nv.slice(0, 4).map((n) => ({ ...n, tid: n.k + Date.now() }))].slice(-4));
      if (nv.some((n) => n.lv !== 'info')) play('notif');
    }
    first.current = false;
    // alertes envoyées au serveur (résumé du matin + notification rouge sur le téléphone)
    const items = L.filter((n) => n.k.startsWith('stock-') || n.k.startsWith('cam-')).map((n) => ({ k: n.k.replace(/-\d{4}-\d{2}-\d{2}$/, ''), lv: n.lv, tx: n.title + (n.sub ? ' — ' + n.sub : ''), url: '/#' + n.url }));
    const sig = JSON.stringify(items);
    if (sig !== sessionStorage.getItem('gt_alsig')) { sessionStorage.setItem('gt_alsig', sig); api('/api/push/alertes', { method: 'POST', body: { items } }).catch(() => {}); }
  }, [L]);
  const closeToast = (tid) => setToasts((o) => o.filter((x) => x.tid !== tid));
  useEffect(() => {
    const timers = toasts.filter((x) => x.lv !== 'crit').map((x) => setTimeout(() => closeToast(x.tid), x.lv === 'warn' ? 8000 : 5000));
    return () => timers.forEach(clearTimeout);
  }, [toasts]);

  const mark = (k) => { const r = { ...read, [k]: Date.now() }; setR(r); setRead(r); };
  const markAll = () => { const r = { ...read }; L.forEach((n) => { r[n.k] = Date.now(); }); setR(r); setRead(r); };
  const go = (n) => { mark(n.k); setOpen(false); location.hash = n.url; };

  const today = isoDay(new Date()), y = new Date(); y.setDate(y.getDate() - 1); const yest = isoDay(y); const w = new Date(); w.setDate(w.getDate() - 6); const wk = isoDay(w);
  const grp = (n) => { const d = isoDay(new Date(n.at)); return d >= today ? 'ntToday' : d >= yest ? 'ntYest' : d >= wk ? 'ntWeek' : 'ntOld'; };
  let last = '';
  const Item = ({ n, toast }) => (
    <div className={'nt-it p-' + n.lv + (read[n.k] && !toast ? ' rd' : '')} role="button" tabIndex={0} onClick={() => go(n)} onKeyDown={(e) => { if (e.key === 'Enter') go(n); }}>
      {n.av ? <Avatar nom={n.av} size={34} /> : <span className="nt-ic"><Icon name={n.ic || 'alert'} size={18} duo /></span>}
      <span className="nt-tx"><b>{n.title}</b>{n.sub && <small>{n.sub}</small>}<em>{ago(n.at)}</em></span>
      {!read[n.k] && !toast && <i className="nt-dot" />}
    </div>
  );
  return (
    <>
      <button type="button" className={'nt-bell' + (unread.length ? ' has' : '') + (hasCrit ? ' crit' : '')} onClick={() => setOpen((o) => !o)} aria-label={t('ntT') + (unread.length ? ' (' + unread.length + ')' : '')} aria-expanded={open}>
        <Icon name="bell" size={20} />{unread.length > 0 && <span className="nt-badge">{unread.length > 99 ? '99+' : unread.length}</span>}
      </button>
      {open && (
        <div className="nt-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="nt-panel" role="dialog" aria-label={t('ntT')}>
            <div className="nt-h"><b>{t('ntT')}</b>{unread.length > 0 && <button type="button" onClick={markAll}>{t('ntAll')}</button>}<button type="button" className="x" onClick={() => setOpen(false)} aria-label="×">×</button></div>
            <div className="nt-list">
              {!L.length ? <p className="nt-none">{t('ntNone')}</p> : L.map((n) => {
                const g = grp(n), head = g !== last ? <div className="nt-g" key={'g' + n.k}>{t(g)}</div> : null; last = g;
                return [head, <Item key={n.k} n={n} />];
              })}
            </div>
            <PushRow />
          </div>
        </div>
      )}
      <div className="nt-toasts" aria-live="polite">
        {toasts.map((n) => (
          <div className="nt-toast" key={n.tid}>
            <Item n={n} toast />
            <button type="button" className="nt-tx-x" onClick={() => closeToast(n.tid)} aria-label="×">×</button>
            {n.lv !== 'crit' && <span className={'nt-bar nt-bar-' + n.lv} />}
          </div>
        ))}
      </div>
    </>
  );
}
