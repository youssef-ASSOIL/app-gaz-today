import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { play } from '../components/sound.js';

// Messages du gérant : s'affichent en haut de l'application du livreur / remorque / gardien jusqu'à « مفهوم ».
export default function MsgBanner() {
  const [L, setL] = useState([]);
  const seen = useRef(new Set());
  useEffect(() => {
    const load = () => api('/api/liv/msgs').then((m) => {
      const nv = m.filter((x) => !x.vu);
      if (nv.some((x) => !seen.current.has(x.id))) play('notif');
      nv.forEach((x) => seen.current.add(x.id));
      setL(nv);
    }).catch(() => {});
    load(); const iv = setInterval(load, 120000); return () => clearInterval(iv);
  }, []);
  if (!L.length) return null;
  const ok = (id) => { setL((o) => o.filter((x) => x.id !== id)); api('/api/liv/msgs/vu', { method: 'POST', body: { id } }).catch(() => {}); };
  return (
    <div className="msgs">
      {L.map((m) => (
        <div className="msg" key={m.id}>
          <div className="msg-h"><span aria-hidden="true">📢</span> <b>ميساج من الجيرون</b><small dir="ltr">{m.date.split('-').reverse().slice(0, 2).join('/')} {String(m.at || '').slice(11, 16)}</small></div>
          <p>{m.text}</p>
          <button type="button" onClick={() => ok(m.id)}>مفهوم ✓</button>
        </div>
      ))}
    </div>
  );
}
