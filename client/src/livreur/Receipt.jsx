import { useEffect, useRef, useState } from 'react';
import { getUnit, RY } from './unit.js';

/* Le « وصل » du livreur après l'envoi : un ticket à garder en image ou à envoyer sur WhatsApp. */
const f2 = (v) => (Math.round((Number(v) || 0) * 100) / 100).toLocaleString('fr-FR', { maximumFractionDigits: 2 });
const SZ = ['3 كغ', '6 كغ', '12 كغ', 'بروبان', '34 كغ'];

function loadImg(src) { return new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }

export async function drawReceipt(R) {
  const u = getUnit(), U = u === 'ry' ? 'ريال' : 'درهم', k = u === 'ry' ? RY : 1;
  const money = (v) => f2(v * k) + ' ' + U;
  try { await document.fonts.ready; } catch (e) { /* */ }
  const W = 720, PAD = 48, LH = 46;
  const lines = R.lines.filter((l) => Math.abs(l[1]) > 0.004);
  const sizes = R.sizes.filter((s) => s.s || s.r || s.v);
  const H = 520 + lines.length * LH + sizes.length * 40 + (sizes.length ? 90 : 0) + 200;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const FONT = (w, s) => `${w} ${s}px 'IBM Plex Sans Arabic','Noto Sans Arabic','Tajawal',system-ui,sans-serif`;
  // fond + bords en zigzag
  x.fillStyle = '#EEF2F6'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(16, 20);
  for (let i = 16; i < W - 16; i += 24) { x.lineTo(i + 12, 8); x.lineTo(i + 24, 20); }
  x.lineTo(W - 16, H - 20);
  for (let i = W - 16; i > 16; i -= 24) { x.lineTo(i - 12, H - 8); x.lineTo(i - 24, H - 20); }
  x.closePath(); x.fill();
  // bande de couleur du livreur
  x.fillStyle = R.color || '#E63B2E'; x.fillRect(16, 22, W - 32, 10);
  const logo = await loadImg('/logo.webp');
  let y = 60;
  if (logo) { const h = 64, w = (logo.width / logo.height) * h; x.drawImage(logo, (W - w) / 2, y, w, h); }
  y += 110;
  x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#1B1D22';
  x.font = FONT(800, 38); x.fillText('وصل النهار', W / 2, y); y += 44;
  x.font = FONT(600, 24); x.fillStyle = '#5E616A';
  x.fillText(`${R.nom} · ${R.camion || ''}`, W / 2, y); y += 34;
  x.direction = 'ltr'; x.fillText(`${R.date.split('-').reverse().join('/')} · N° ${R.id}`, W / 2, y); y += 30;
  const dash = () => { x.save(); x.strokeStyle = '#C9CED6'; x.setLineDash([10, 8]); x.lineWidth = 2; x.beginPath(); x.moveTo(PAD, y); x.lineTo(W - PAD, y); x.stroke(); x.restore(); };
  dash(); y += 46;
  const row = (label, val, opt = {}) => {
    x.font = FONT(opt.b ? 800 : 600, opt.s || 26); x.fillStyle = opt.c || '#1B1D22';
    x.direction = 'rtl'; x.textAlign = 'right'; x.fillText(label, W - PAD, y);
    x.direction = 'ltr'; x.textAlign = 'left'; x.fillText(val, PAD, y);
    y += opt.lh || LH;
  };
  if (sizes.length) {
    x.direction = 'rtl'; x.textAlign = 'right'; x.font = FONT(800, 24); x.fillStyle = '#5E616A'; x.fillText('البوطات: خرج ← رجع = تباع', W - PAD, y); y += 40;
    sizes.forEach((s) => row(SZ[s.i] || '', `${s.s} - ${s.r} = ${s.v}`, { s: 24, lh: 40 }));
    y += 6; dash(); y += 46;
  }
  lines.forEach(([l, v]) => row(l, (v < 0 ? '− ' : '+ ') + money(Math.abs(v)), { c: v < 0 ? '#C8321F' : '#17663A' }));
  y += 4; dash(); y += 54;
  row('خاصك تعطي', money(R.net), { b: true, s: 32, lh: 52 });
  row('عطيتي', money(R.donne), { s: 28 });
  const ok = Math.abs(R.reste) < 0.01;
  // pastille résultat
  y += 10;
  x.fillStyle = ok ? '#E3F5EA' : R.reste > 0 ? '#FDECEA' : '#FFF4E0';
  x.beginPath(); x.roundRect(PAD, y - 40, W - 2 * PAD, 64, 16); x.fill();
  x.font = FONT(800, 30); x.fillStyle = ok ? '#17663A' : R.reste > 0 ? '#C8321F' : '#9A5200';
  x.direction = 'rtl'; x.textAlign = 'center';
  x.fillText(ok ? '✓ الحساب مقاد' : (R.reste > 0 ? 'باقي عليك ' : 'عطيتي زايد ') + money(Math.abs(R.reste)), W / 2, y + 2);
  y += 80;
  x.font = FONT(600, 20); x.fillStyle = '#8A9099';
  x.fillText('هاد الحساب تقريبي — الجيرون هو لي كيأكد', W / 2, y); y += 34;
  x.direction = 'ltr'; x.fillText('GazToday · gaztoday.com', W / 2, y);
  return cv;
}

export default function Receipt({ R, onClose }) {
  const [url, setUrl] = useState('');
  const blobRef = useRef(null);
  useEffect(() => {
    let alive = true;
    drawReceipt(R).then((cv) => cv.toBlob((b) => { if (!alive || !b) return; blobRef.current = b; setUrl(URL.createObjectURL(b)); }, 'image/png'));
    return () => { alive = false; };
  }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const name = `wasl-${R.date}-${R.id}.png`;
  const share = async () => {
    const b = blobRef.current; if (!b) return;
    const file = new File([b], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: 'وصل النهار — GazToday' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  };
  return (
    <div className="rc-bg" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="rc" role="dialog" aria-modal="true" aria-label="الوصل ديال النهار">
        {url ? <img src={url} alt="الوصل ديال النهار" /> : <div className="skel" style={{ height: 520, borderRadius: 16 }} />}
        <div className="rc-b">
          <button type="button" className="rc-share" onClick={share} disabled={!url}>📤 صيفط ولا حفظ الوصل</button>
          <a className="rc-dl" href={url || undefined} download={name}>⬇ حفظ الصورة</a>
          <button type="button" className="rc-x" onClick={onClose}>سد</button>
        </div>
      </div>
    </div>
  );
}
