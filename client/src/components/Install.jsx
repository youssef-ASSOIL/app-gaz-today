import { useEffect, useState } from 'react';

// Bouton « Installer l'application » (Android / ordinateur) ; astuce pour iPhone. Sans le moteur (utilisable sur la page de connexion).
const TX = {
  fr: { b: 'Installer l’application', ios: 'Sur iPhone : bouton Partager ⎋ puis « Sur l’écran d’accueil »' },
  ar: { b: 'ثبّت التطبيق فـ التليفون', ios: 'فـ الآيفون: بوطونة المشاركة ⎋ ومن بعد « إضافة إلى الشاشة الرئيسية »' },
};
export function InstallBtn({ style, lang }) {
  const [ev, setEv] = useState(() => window.__gtInstall || null);
  useEffect(() => { const f = () => setEv(window.__gtInstall); window.addEventListener('gt:installable', f); return () => window.removeEventListener('gt:installable', f); }, []);
  const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone;
  if (standalone) return null;
  const T = TX[lang || (document.documentElement.lang === 'ar' ? 'ar' : 'fr')];
  if (!ev) return /iphone|ipad|ipod/i.test(navigator.userAgent) ? <small className="ins-ios" style={style}>{T.ios}</small> : null;
  return (
    <button type="button" className="btn s ins" style={style} onClick={async () => { ev.prompt(); await ev.userChoice.catch(() => null); window.__gtInstall = null; setEv(null); }}>⬇ {T.b}</button>
  );
}
export default InstallBtn;
