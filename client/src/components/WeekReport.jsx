import { useEffect, useRef, useState } from 'react';
import * as E from '../engine/engine.js';
import { t } from './ui.jsx';

// Rapport de la semaine en image (1080 × 1350) : à envoyer au directeur sur WhatsApp.
Object.assign(E.I18N.fr, {
  wrT: 'Rapport de la semaine (image)', wrSub: 'Les 7 derniers jours en une image, prête à envoyer sur WhatsApp.', wrShare: 'Envoyer / enregistrer l’image', wrDl: 'Télécharger',
  wrTitle: 'Rapport de la semaine', wrEnc: 'Encaissé', wrBout: 'Bouteilles vendues', wrTon: 'Tonnage', wrCrA: 'Crédits accordés', wrCrR: 'Crédits recouvrés', wrChg: 'Charges', wrMan: 'Manques',
  wrTop: 'Meilleurs livreurs', wrDays: 'Bouteilles vendues par jour', wrVs: 'vs semaine d’avant', wrSun: 'C’est dimanche : le rapport de la semaine est prêt 📊',
});
Object.assign(E.I18N.ar, {
  wrT: 'تقرير السيمانة (صورة)', wrSub: 'آخر 7 أيام فـ صورة وحدة، جاهزة تتصيفط فـ الواتساب.', wrShare: 'صيفط / حفظ الصورة', wrDl: 'تحميل',
  wrTitle: 'تقرير السيمانة', wrEnc: 'المداخيل', wrBout: 'البوطات المبيوعة', wrTon: 'الطوناج', wrCrA: 'الكريدي المعطى', wrCrR: 'الكريدي المخلص', wrChg: 'المصاريف', wrMan: 'النقص',
  wrTop: 'أحسن الموزعين', wrDays: 'البوطات المبيوعة فـ كل نهار', wrVs: 'مقارنة مع السيمانة اللي فاتت', wrSun: 'اليوم الحد: تقرير السيمانة واجد 📊',
});

const KG = [3, 6, 12, 12, 34];
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const f0 = (v) => Math.round(v).toLocaleString('fr-FR');
const f2 = (v) => (Math.round(v * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function weekData(now) {
  const days = [...Array(14)].map((_, k) => { const d = new Date(now); d.setDate(d.getDate() - 13 + k); return iso(d); });
  const cur = days.slice(7), prev = days.slice(0, 7);
  const calc = (D) => {
    const S = new Set(D), byDay = Object.fromEntries(D.map((d) => [d, 0]));
    let enc = 0, b = 0, kg = 0, crA = 0, crR = 0, ch = 0, man = 0; const L = new Map();
    E.getJournal().filter((tr) => S.has(tr.date)).forEach((tr) => {
      const c = E.calc(tr); enc += c.verse; if (c.ecart < -0.5) man += -c.ecart;
      const o = L.get(tr.livreur) || { nom: tr.livreur, kg: 0, b: 0 };
      (tr.gaz || []).forEach((g, i) => { const q = Math.max(0, E.num(g.s) - E.num(g.r) - E.num(g.d)); b += q; kg += q * KG[i]; byDay[tr.date] += q; o.kg += q * KG[i]; o.b += q; });
      if (tr.livreur && tr.livreur !== '—') L.set(tr.livreur, o);
    });
    E.getDeps().filter((e) => S.has(e.date)).forEach((e) => { enc += Math.max(0, E.depEffect(e).cash); if (e.k === 'recharge' || e.k === 'complete') { const q = E.num(e.q); b += q; kg += q * KG[+e.ty || 0]; byDay[e.date] += q; } });
    E.getLedger().filter((e) => S.has(e.date)).forEach((e) => { if (e.k === 'accordé') crA += E.num(e.m); else crR += E.num(e.m); });
    E.getChgs().filter((e) => S.has(e.date)).forEach((e) => { ch += E.num(e.m); });
    return { enc, b, t: kg / 1000, crA, crR, ch, man, byDay, top: [...L.values()].sort((a, c) => c.kg - a.kg).slice(0, 3) };
  };
  return { from: cur[0], to: cur[6], A: calc(cur), B: calc(prev) };
}

function loadImg(src) { return new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }

async function draw(W) {
  const ar = E.getLang() === 'ar', T = (k) => t(k);
  try { await document.fonts.ready; } catch (e) { /* */ }
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
  const x = cv.getContext('2d');
  const F = (w, s) => `${w} ${s}px ${ar ? "'Tajawal','IBM Plex Sans Arabic'," : ''}'Plus Jakarta Sans','IBM Plex Sans Arabic',system-ui,sans-serif`;
  const g = x.createLinearGradient(0, 0, 1080, 420); g.addColorStop(0, '#0B3F63'); g.addColorStop(0.55, '#0F5E8C'); g.addColorStop(1, '#12305A');
  x.fillStyle = '#F4F6F9'; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, 1080, 400, [0, 0, 48, 48]); x.fill();
  // motif léger
  x.save(); x.globalAlpha = 0.08; x.strokeStyle = '#fff'; x.lineWidth = 2;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const cx = 60 + i * 130, cy = 50 + j * 110; x.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, r = k % 2 ? 22 : 40; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.stroke(); }
  x.restore();
  const logo = await loadImg('/logo.webp');
  if (logo) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(60, 56, 300, 84, 20); x.fill(); const h = 56, w = (logo.width / logo.height) * h; x.drawImage(logo, 60 + (300 - w) / 2, 70, w, h); }
  x.fillStyle = '#fff'; x.textAlign = 'left'; x.direction = 'ltr';
  x.font = F(800, 62); x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = ar ? 'right' : 'left';
  const X0 = ar ? 1020 : 60;
  x.fillText(T('wrTitle'), X0, 230);
  x.font = F(600, 32); x.fillStyle = 'rgba(255,255,255,.85)';
  x.direction = 'ltr'; x.textAlign = ar ? 'right' : 'left';
  x.fillText(`${E.dfr(W.from)} → ${E.dfr(W.to)}`, X0, 285);
  x.font = F(700, 26); x.fillStyle = '#F5D58A'; x.fillText('ABDELKADER ASSOIL', X0, 340);
  // tuiles
  const tiles = [['wrEnc', W.A.enc, W.B.enc, (v) => f2(v) + ' DH', 1], ['wrBout', W.A.b, W.B.b, f0, 1], ['wrTon', W.A.t, W.B.t, (v) => f2(v) + ' t', 1],
    ['wrCrA', W.A.crA, W.B.crA, (v) => f2(v) + ' DH', -1], ['wrCrR', W.A.crR, W.B.crR, (v) => f2(v) + ' DH', 1], ['wrChg', W.A.ch, W.B.ch, (v) => f2(v) + ' DH', -1]];
  tiles.forEach(([k, a, b, fmt, good], i) => {
    const cx = 60 + (i % 3) * 330, cy = 440 + Math.floor(i / 3) * 190;
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(cx, cy, 300, 166, 24); x.fill();
    x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = ar ? 'right' : 'left'; const tx = ar ? cx + 276 : cx + 24;
    x.font = F(600, 24); x.fillStyle = '#5E616A'; x.fillText(T(k), tx, cy + 44);
    x.direction = 'ltr'; x.font = F(800, 38); x.fillStyle = '#1B1D22'; x.fillText(fmt(a), tx, cy + 96);
    if (b) {
      const p = Math.round(((a - b) / b) * 100), up = a >= b, ok = up ? good > 0 : good < 0;
      x.font = F(800, 24); x.fillStyle = ok ? '#17803F' : '#C8321F'; x.fillText(`${up ? '▲ +' : '▼ '}${p}%`, tx, cy + 140);
    }
  });
  x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = ar ? 'right' : 'left'; x.font = F(600, 20); x.fillStyle = '#8A9099';
  if (tiles.some((r) => r[2])) x.fillText('% ' + T('wrVs'), ar ? 1020 : 60, 830);
  // graphique 7 jours
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(60, 860, 600, 420, 28); x.fill();
  x.font = F(800, 28); x.fillStyle = '#1B1D22'; x.fillText(T('wrDays'), ar ? 636 : 84, 910);
  const vals = Object.entries(W.A.byDay), mx = Math.max(1, ...vals.map((v) => v[1]));
  vals.forEach(([d, v], i) => {
    const bw = 52, gx = 96 + i * 78, h = (v / mx) * 250, by = 1210;
    x.fillStyle = i === 6 ? '#E63B2E' : '#2BA8E0'; x.beginPath(); x.roundRect(gx, by - h, bw, Math.max(h, 2), [8, 8, 0, 0]); x.fill();
    x.direction = 'ltr'; x.textAlign = 'center'; x.font = F(700, 20); x.fillStyle = '#1B1D22'; if (v) x.fillText(f0(v), gx + bw / 2, by - h - 10);
    x.font = F(600, 18); x.fillStyle = '#8A9099'; x.fillText(d.slice(8) + '/' + d.slice(5, 7), gx + bw / 2, by + 30);
  });
  // classement
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(690, 860, 330, 420, 28); x.fill();
  x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = ar ? 'right' : 'left'; x.font = F(800, 28); x.fillStyle = '#1B1D22'; x.fillText(T('wrTop'), ar ? 996 : 714, 910);
  const MED = ['🥇', '🥈', '🥉'];
  W.A.top.forEach((o, i) => {
    const yy = 990 + i * 95;
    x.direction = 'ltr'; x.textAlign = 'left'; x.font = F(400, 44); x.fillText(MED[i], 712, yy + 8);
    x.font = F(800, 30); x.fillStyle = '#1B1D22'; x.fillText(o.nom, 774, yy - 6);
    x.font = F(600, 22); x.fillStyle = '#5E616A'; x.fillText(f2(o.kg / 1000) + ' t · ' + f0(o.b), 774, yy + 26);
  });
  if (W.A.man > 0.5) { x.font = F(700, 22); x.fillStyle = '#C8321F'; x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = ar ? 'right' : 'left'; x.fillText(T('wrMan') + ' : ' + f2(W.A.man) + ' DH', ar ? 996 : 714, 1250); }
  x.direction = 'ltr'; x.textAlign = 'center'; x.font = F(600, 22); x.fillStyle = '#8A9099'; x.fillText('GazToday · gaztoday.com', 540, 1322);
  return cv;
}

export default function WeekReport({ now }) {
  const [url, setUrl] = useState('');
  const blob = useRef(null);
  const W = weekData(now);
  const key = W.to + ':' + W.A.b + ':' + Math.round(W.A.enc) + ':' + E.getLang();
  useEffect(() => {
    let ok = true;
    draw(W).then((cv) => cv.toBlob((b) => { if (!ok || !b) return; blob.current = b; setUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(b); }); }, 'image/png'));
    return () => { ok = false; };
  }, [key]);
  const name = `gaztoday-semaine-${W.to}.png`;
  const share = async () => {
    const b = blob.current; if (!b) return;
    const file = new File([b], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text: t('wrTitle') + ' — GazToday' }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  };
  return (
    <section className={'card wr' + (now.getDay() === 0 ? ' sun' : '')}>
      <div className="wr-h">
        <div><h2 style={{ margin: 0 }}>📊 {t('wrT')}</h2><p className="note" style={{ margin: '4px 0 0' }}>{now.getDay() === 0 ? t('wrSun') : t('wrSub')}</p></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn p" onClick={share} disabled={!url}>📤 {t('wrShare')}</button>
          {url && <a className="btn" href={url} download={name}>⬇ {t('wrDl')}</a>}
        </div>
      </div>
      {url ? <img className="wr-img" src={url} alt={t('wrTitle')} /> : <div className="skel" style={{ height: 300, borderRadius: 16 }} />}
    </section>
  );
}
