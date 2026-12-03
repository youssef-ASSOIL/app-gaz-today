import { useState } from 'react';
import * as E from '../engine/engine.js';
import { t } from './ui.jsx';
import { soundOn, setSound, play } from './sound.js';

Object.assign(E.I18N.fr, { snOn: 'Sons activés', snOff: 'Sons coupés', thAuto: 'Auto', thLight: 'Clair', thDark: 'Sombre', thL: 'Apparence' });
Object.assign(E.I18N.ar, { snOn: 'الأصوات خدامة', snOff: 'الأصوات مقطوعة', thAuto: 'تلقائي', thLight: 'فاتح', thDark: 'داكن', thL: 'المظهر' });

/* Choix clair / sombre / automatique (suit le téléphone) — gardé sur cet appareil */
export function ThemeToggle() {
  const [th, setTh] = useState(() => { try { return localStorage.getItem('gt_theme') || 'auto'; } catch (e) { return 'auto'; } });
  const pick = (v) => {
    setTh(v);
    try { if (v === 'auto') localStorage.removeItem('gt_theme'); else localStorage.setItem('gt_theme', v); } catch (e) { /* */ }
    if (v === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', v);
  };
  return (
    <div className="lang thm" role="group" aria-label={t('thL')}>
      {[['auto', '◐', 'thAuto'], ['light', '☀', 'thLight'], ['dark', '☾', 'thDark']].map(([v, ic, k]) => (
        <button type="button" key={v} aria-pressed={th === v} onClick={() => pick(v)}><span aria-hidden="true">{ic}</span> {t(k)}</button>
      ))}
    </div>
  );
}

export { InstallBtn } from './Install.jsx';

export function SoundToggle() {
  const [on, setOn] = useState(soundOn);
  return (
    <button type="button" className="btn s snd" aria-pressed={on} onClick={() => { setSound(!on); setOn(!on); if (!on) setTimeout(() => play('ok'), 50); }}>
      {on ? '🔔 ' + t('snOn') : '🔕 ' + t('snOff')}
    </button>
  );
}
