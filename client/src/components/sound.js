// Petits sons générés (pas de fichier) : réussite, erreur, notification. Coupables (réglage gardé sur l'appareil).
let ctx = null;
export const soundOn = () => { try { return localStorage.getItem('gt_sound') !== 'off'; } catch (e) { return true; } };
export const setSound = (on) => { try { localStorage.setItem('gt_sound', on ? 'on' : 'off'); } catch (e) { /* */ } };
const NOTES = {
  ok: [[659.25, 0, 0.12], [880, 0.1, 0.22]],          // mi → la, joyeux
  done: [[523.25, 0, 0.1], [659.25, 0.09, 0.1], [783.99, 0.18, 0.26]], // do-mi-sol (validation)
  err: [[220, 0, 0.18], [196, 0.16, 0.24]],            // grave, descendant
  notif: [[987.77, 0, 0.09], [1318.5, 0.1, 0.16]],     // ding-ding
};
export function play(kind = 'ok') {
  if (!soundOn()) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + 0.01;
    (NOTES[kind] || NOTES.ok).forEach(([f, at, dur]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = kind === 'err' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(0.18, t0 + at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
      o.connect(g).connect(ctx.destination); o.start(t0 + at); o.stop(t0 + at + dur + 0.02);
    });
  } catch (e) { /* pas de son sur cet appareil */ }
  if (kind === 'err' && navigator.vibrate) try { navigator.vibrate([60, 40, 60]); } catch (e) { /* */ }
  if ((kind === 'ok' || kind === 'done') && navigator.vibrate) try { navigator.vibrate(30); } catch (e) { /* */ }
}

// grande coche animée au centre de l'écran (après un envoi réussi)
export function celebrate(text) {
  try {
    const el = document.createElement('div');
    el.className = 'gt-done';
    el.innerHTML = '<div class="b"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg>' + (text ? '<p></p>' : '') + '</div>';
    if (text) el.querySelector('p').textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('out'), 1300);
    setTimeout(() => el.remove(), 1700);
  } catch (e) { /* */ }
}
