import { useEffect, useRef, useState } from 'react';
import * as E from '../engine/engine.js';
import { t } from './ui.jsx';
import { play } from './sound.js';

// Alertes urgentes : stock de bouteilles PLEINES sous le seuil. Bandeau rouge sur toutes les pages du gérant
// + notification du navigateur (si autorisée) une fois par session et par taille.
export const SEUILS = [
  { ty: 1, min: 340 },  // 6 kg
  { ty: 2, min: 1200 }, // 12 kg
  { ty: 0, min: 900 },  // 3 kg
];
Object.assign(E.I18N.fr, {
  alT: 'Urgent — stock de pleines bas', alLine: '{t} : {n} pleines (minimum {m})', alNotif: 'Activer les notifications', alGo: 'Voir le stock',
  alNotifT: 'GazToday — stock bas', alNotifOn: 'Notifications activées',
});
Object.assign(E.I18N.ar, {
  alT: 'مستعجل — الستوك ديال العامرين ناقص', alLine: '{t} : {n} عامرة (الحد الأدنى {m})', alNotif: 'تفعيل الإشعارات', alGo: 'شوف الستوك',
  alNotifT: 'GazToday — الستوك ناقص', alNotifOn: 'الإشعارات مفعلة',
});

export function lowStock() {
  const R = E.stockAll();
  return SEUILS.map((s) => ({ ...s, n: R.pl[s.ty] })).filter((s) => s.n < s.min);
}

export default function StockAlerts() {
  const [, tick] = useState(0);
  const sent = useRef(new Set());
  useEffect(() => { const iv = setInterval(() => tick((x) => x + 1), 30000); return () => clearInterval(iv); }, []);
  const low = lowStock();
  const canNotif = typeof Notification !== 'undefined';
  const perm = canNotif ? Notification.permission : 'denied';

  useEffect(() => {
    if (!canNotif || Notification.permission !== 'granted') return;
    low.forEach((s) => {
      const k = 'gt_al_' + s.ty + '_' + new Date().toISOString().slice(0, 10);
      if (sent.current.has(k) || sessionStorage.getItem(k)) return;
      sent.current.add(k); try { sessionStorage.setItem(k, '1'); } catch (e) { /* */ }
      play('notif');
      try { new Notification(t('alNotifT'), { body: t('alLine').replace('{t}', E.typL(E.TYPES[s.ty])).replace('{n}', s.n).replace('{m}', s.min), icon: '/logo.webp', tag: k }); } catch (e) { /* */ }
    });
  });

  if (!low.length) return null;
  return (
    <div role="alert" className="stal" style={{ margin: '0 0 14px', padding: '12px 16px', borderRadius: 14, background: 'light-dark(#FDECEA,#3A1512)', border: '1px solid light-dark(#F3B4AC,#7A2A22)', color: 'light-dark(#8A1F14,#FFB4A8)', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
      <span aria-hidden="true" style={{ fontSize: 22 }}>⚠️</span>
      <div style={{ flex: '1 1 260px' }}>
        <b>{t('alT')}</b>
        {low.map((s) => <div key={s.ty}>{t('alLine').replace('{t}', E.typL(E.TYPES[s.ty])).replace('{n}', s.n).replace('{m}', s.min)}</div>)}
      </div>
      {location.hash !== '#stock' && <a className="btn s" href="#stock">{t('alGo')}</a>}
      {canNotif && perm === 'default' && <button type="button" className="btn s" onClick={() => Notification.requestPermission().then(() => tick((x) => x + 1))}>{t('alNotif')}</button>}
    </div>
  );
}
