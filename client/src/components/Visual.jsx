import { useEffect, useRef, useState } from 'react';

/* Pastille avec les initiales d'une personne, couleur stable selon le nom */
const PAL = ['#2BA8E0', '#E63B2E', '#17803F', '#8A5CF6', '#F7931E', '#0F5E8C', '#C2185B', '#00897B', '#6D4C41', '#5C6BC0'];
const hash = (s) => [...String(s || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const colorOf = (nom) => PAL[hash(String(nom || '?').trim()) % PAL.length];
export function Avatar({ nom, size = 28 }) {
  const n = String(nom || '?').trim();
  const ini = n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  return <span className="av" aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.4, background: PAL[hash(n) % PAL.length] }}>{ini}</span>;
}
export const WithAv = ({ nom, size, children }) => <span className="wav"><Avatar nom={nom} size={size} />{children || nom}</span>;

/* Nombre qui « compte » de 0 jusqu'à sa valeur à l'affichage */
export function CountUp({ value, fmt = (x) => Math.round(x).toLocaleString('fr-FR'), ms = 800 }) {
  const v = Number(value) || 0;
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [x, setX] = useState(reduce ? v : 0);
  const from = useRef(0);
  useEffect(() => {
    if (reduce) { setX(v); return undefined; }
    const a = from.current, t0 = performance.now(); let raf;
    const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); setX(a + (v - a) * e); if (k < 1) raf = requestAnimationFrame(step); else from.current = v; };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [v]);
  return <>{fmt(x)}</>;
}
