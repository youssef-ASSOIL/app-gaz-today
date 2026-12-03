import { useEffect, useState } from 'react';
import * as E from '../engine/engine.js';
import { api } from '../api.js';
import { t, Btn } from './ui.jsx';
import { play } from './sound.js';

// Le gérant écrit un message aux livreurs / remorques / gardien ; il s'affiche dans leur application jusqu'à « vu ».
Object.assign(E.I18N.fr, {
  msT: 'Message aux livreurs', msTo: 'À qui ?', msAll: 'Tout le monde', msLiv: 'Tous les livreurs', msRem: 'Les remorques', msGard: 'Le gardien',
  msPh: 'Écrivez votre message (en darija de préférence)…', msSend: 'Envoyer', msSent: 'Message envoyé', msLast: 'Derniers messages', msVu: 'Vu par', msPas: 'pas encore vu',
  rpOn: 'Rappel de {h}:00 activé sur le téléphone de', rpNone: 'Aucun livreur n’a encore activé le rappel de {h}:00 (bouton « 🔔 » dans leur application).',
  msHelp: 'Le message apparaît en haut de leur application jusqu’à ce qu’ils appuient sur « مفهوم ». Il reste 14 jours.',
});
Object.assign(E.I18N.ar, {
  msT: 'ميساج للموزعين', msTo: 'لمن؟', msAll: 'الجميع', msLiv: 'جميع الموزعين', msRem: 'الرموركات', msGard: 'العساس',
  msPh: 'كتب الميساج ديالك (بالدارجة أحسن)…', msSend: 'صيفط', msSent: 'تصيفط الميساج', msLast: 'آخر الميساجات', msVu: 'شافوه', msPas: 'مازال ما شافوه',
  rpOn: 'التذكير ديال {h}:00 مشعول فـ التليفون ديال', rpNone: 'حتى موزع ما شعل التذكير ديال {h}:00 (البوطونة « 🔔 » فـ التطبيق ديالهم).',
  msHelp: 'الميساج كيبان فـ الفوق ديال التطبيق ديالهم حتى يكليكيو على « مفهوم ». كيبقى 14 يوم.',
});
const MODELES = ['غدا خرجو بكري مع 7 ديال الصباح', 'مبروك! نتا الأول هاد الشهر 🏆', 'ردو البال: جمعو الكريدي ديال الكليان قبل آخر الشهر', 'ما تنساوش تصورو الشيكات والوصولات', 'الله يعاونكم، شكرا على الخدمة 🙏'];

export default function MsgPanel({ user }) {
  const [to, setTo] = useState('all');
  const [txt, setTxt] = useState('');
  const [vu, setVu] = useState({ vu: {}, users: [] });
  const [rp, setRp] = useState(null);
  useEffect(() => { api('/api/push/etat').then(setRp).catch(() => {}); }, []);
  const [, bump] = useState(0);
  const loadVu = () => api('/api/msgs/vu').then(setVu).catch(() => {});
  useEffect(() => { loadVu(); const iv = setInterval(loadVu, 60000); return () => clearInterval(iv); }, []);
  const staff = E.getStaff().filter((s) => s.actif !== false && ['livreur', 'remorque', 'gardien'].includes(s.role));
  const lbl = (x) => ({ all: t('msAll'), 'role:livreur': t('msLiv'), 'role:remorque': t('msRem'), 'role:gardien': t('msGard') }[x] || (E.getStaff().find((s) => s.id === x) || {}).nom || x);
  const msgs = (E.store.get('gt_msgs', []) || []).slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const send = () => {
    const text = txt.trim(); if (!text) return;
    const now = new Date();
    const m = { id: 'm' + now.getTime(), date: now.toISOString().slice(0, 10), at: now.toISOString(), to, text, from: (user && (user.nom || user.username)) || '' };
    E.store.set('gt_msgs', [...(E.store.get('gt_msgs', []) || []), m].slice(-100));
    setTxt(''); E.toast(t('msSent')); play('ok'); bump((n) => n + 1);
  };
  const del = (id) => { if (!window.confirm(t('confDel').replace(/tournée/, 'message'))) return; E.store.set('gt_msgs', (E.store.get('gt_msgs', []) || []).filter((m) => m.id !== id)); bump((n) => n + 1); };
  // destinataires d'un message (comptes concernés) → qui l'a vu
  const cibles = (m) => vu.users.filter((u) => u.actif !== false && ['livreur', 'remorque', 'gardien'].includes(u.role) && (m.to === 'all' || m.to === u.sid || m.to === 'role:' + u.role));
  return (
    <section className="card">
      <h2 style={{ marginTop: 0 }}>📢 {t('msT')}</h2>
      <div className="fbar" style={{ alignItems: 'flex-end' }}>
        <label className="f" style={{ flex: '0 1 220px' }}><span>{t('msTo')}</span>
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            <option value="all">{t('msAll')}</option><option value="role:livreur">{t('msLiv')}</option><option value="role:remorque">{t('msRem')}</option><option value="role:gardien">{t('msGard')}</option>
            <optgroup label="—">{staff.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}</optgroup>
          </select></label>
        <label className="f" style={{ flex: '3 1 320px' }}><span>&nbsp;</span>
          <textarea rows={2} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={t('msPh')} dir="auto" style={{ resize: 'vertical', minHeight: 46 }} /></label>
        <Btn p onClick={send} disabled={!txt.trim()}>{t('msSend')}</Btn>
      </div>
      <div className="ms-mod">{MODELES.map((x) => <button type="button" key={x} onClick={() => setTxt(x)} dir="rtl">{x}</button>)}</div>
      <p className="note" style={{ margin: '8px 0 0' }}>{t('msHelp')}</p>
      {rp && <p className="note" style={{ margin: '6px 0 0' }}>🔔 {rp.users.length ? <>{t('rpOn').replace('{h}', rp.h)} <b>{rp.users.map((u) => u.nom).join(', ')}</b></> : t('rpNone').replace(/\{h\}/g, rp.h)}</p>}
      {msgs.length > 0 && (
        <>
          <h3 style={{ margin: '16px 0 8px', fontSize: 15 }}>{t('msLast')}</h3>
          <div className="ms-list">
            {msgs.slice(0, 6).map((m) => {
              const C = cibles(m), V = C.filter((u) => vu.vu[m.id] && vu.vu[m.id][u.id]);
              return (
                <div className="ms-it" key={m.id}>
                  <div className="ms-top"><b>{lbl(m.to)}</b><small>{E.dfr(m.date)} {String(m.at).slice(11, 16)}</small><button type="button" className="x" aria-label="×" onClick={() => del(m.id)}>×</button></div>
                  <p dir="auto">{m.text}</p>
                  <small className={V.length && V.length === C.length ? 'ok2' : ''}>{V.length ? <>✓ {t('msVu')} {V.length}/{C.length} : {V.map((u) => u.nom).join(', ')}</> : t('msPas')}</small>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
