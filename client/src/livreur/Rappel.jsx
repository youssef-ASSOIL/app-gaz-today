import { useEffect, useState } from 'react';
import { api } from '../api.js';

/* Rappel du soir :
   1) bouton pour activer la notification de 19:00 sur le téléphone (Web Push) ;
   2) dans l'application, après 19:00, un bandeau si la feuille du jour n'est pas encore envoyée. */
const b64ToU8 = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && location.protocol === 'https:';

export default function Rappel({ hist, today, onOpen }) {
  const [st, setSt] = useState('?'); // ? | on | off | non (pas possible) | bloque
  const [h, setH] = useState(19);
  useEffect(() => {
    api('/api/push/key').then((k) => setH(k.h || 19)).catch(() => {});
    if (!pushOk()) { setSt('non'); return; }
    if (Notification.permission === 'denied') { setSt('bloque'); return; }
    navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => setSt(s && Notification.permission === 'granted' ? 'on' : 'off')).catch(() => setSt('off'));
  }, []);
  const activer = async () => {
    try {
      const p = await Notification.requestPermission();
      if (p !== 'granted') { setSt(p === 'denied' ? 'bloque' : 'off'); return; }
      const { key } = await api('/api/push/key');
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(key) }));
      await api('/api/liv/push', { method: 'POST', body: { sub: sub.toJSON() } });
      setSt('on');
    } catch (e) { setSt('off'); }
  };
  const now = new Date();
  const envoyee = (hist || []).some((x) => x.date === today);
  const tard = now.getHours() >= h && !envoyee;
  return (
    <>
      {tard && (
        <div className="rap-late" role="alert">
          <span aria-hidden="true">⏰</span>
          <div><b>ما صيفطتيش الورقة ديال اليوم</b><small>عمرها وصيفطها للجيرون قبل ما تمشي</small></div>
          <button type="button" onClick={onOpen}>عمر دابا</button>
        </div>
      )}
      {st === 'off' && (
        <button type="button" className="rap-on" onClick={activer}>🔔 شعل التذكير ديال {h}:00 العشية فـ التليفون</button>
      )}
      {st === 'bloque' && <div className="rap-info">🔕 الإشعارات مسدودة فـ التليفون. حلها من إعدادات المتصفح باش يجيك التذكير.</div>}
    </>
  );
}
