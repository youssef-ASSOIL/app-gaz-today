import { useEffect, useState } from 'react';
import * as E from '../engine/engine.js';
import { t } from './ui.jsx';

// Météo de Fès, Sefrou et Imouzzer Kandar (Open-Meteo, gratuit, sans clé). Mise en cache 30 min dans le navigateur.
Object.assign(E.I18N.fr, {
  meT: 'Météo', meMaj: 'mis à jour à', meErr: 'Météo indisponible pour le moment (pas de connexion).', meVent: 'Vent', meHum: 'Humidité', mePluie: 'Pluie',
  meFroid: 'Froid : la demande de gaz augmente — prévoir plus de pleines.', meDemain: 'Demain', meApres: 'Après-demain', meAuj: 'Aujourd’hui',
});
Object.assign(E.I18N.ar, {
  meT: 'الطقس', meMaj: 'تحدّث فـ', meErr: 'الطقس ما متوفرش دابا (ما كاينش الاتصال).', meVent: 'الريح', meHum: 'الرطوبة', mePluie: 'الشتا',
  meFroid: 'البرد: الطلب على الغاز كيزيد — وجد عامرين كثر.', meDemain: 'غدا', meApres: 'بعد غدا', meAuj: 'اليوم',
});

const VILLES = [
  { fr: 'Fès', ar: 'فاس', lat: 34.0331, lon: -5.0003 },
  { fr: 'Sefrou', ar: 'صفرو', lat: 33.8305, lon: -4.8372 },
  { fr: 'Imouzzer Kandar', ar: 'إموزار كندر', lat: 33.7308, lon: -5.0094 },
];
// codes WMO → icône + libellé
const WMO = (c) => {
  if (c === 0) return ['☀️', 'Ensoleillé', 'مشمس'];
  if (c <= 2) return ['🌤️', 'Peu nuageux', 'غيوم قليلة'];
  if (c === 3) return ['☁️', 'Couvert', 'مغيم'];
  if (c === 45 || c === 48) return ['🌫️', 'Brouillard', 'ضباب'];
  if (c >= 51 && c <= 57) return ['🌦️', 'Bruine', 'رذاذ'];
  if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return ['🌧️', 'Pluie', 'شتا'];
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['❄️', 'Neige', 'ثلج'];
  if (c >= 95) return ['⛈️', 'Orage', 'عاصفة رعدية'];
  return ['🌡️', '—', '—'];
};
const URL = 'https://api.open-meteo.com/v1/forecast?latitude=' + VILLES.map((v) => v.lat).join(',') + '&longitude=' + VILLES.map((v) => v.lon).join(',') +
  '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Africa%2FCasablanca&forecast_days=3';
const KEY = 'gt_meteo';

export default function Meteo() {
  const [d, setD] = useState(() => { try { const c = JSON.parse(sessionStorage.getItem(KEY) || 'null'); return c && Date.now() - c.at < 30 * 6e4 ? c : null; } catch (e) { return null; } });
  const [err, setErr] = useState(false);
  useEffect(() => {
    let stop = false;
    const load = () => fetch(URL).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => {
      if (stop) return;
      const c = { at: Date.now(), list: Array.isArray(j) ? j : [j] };
      setD(c); setErr(false); try { sessionStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* */ }
    }).catch(() => { if (!stop) setErr(true); });
    if (!d) load();
    const iv = setInterval(load, 30 * 6e4);
    return () => { stop = true; clearInterval(iv); };
  }, []);
  const ar = E.getLang() === 'ar';
  const r0 = (x) => Math.round(Number(x));

  if (!d) return (
    <section className="card"><h2>{t('meT')}</h2>{err ? <p className="note">{t('meErr')}</p> : <div className="me-load" aria-busy="true" />}</section>
  );
  const froid = d.list.some((x) => x.daily && Math.min(...x.daily.temperature_2m_min) <= 5);
  return (
    <section className="card me-card">
      <h2>{t('meT')} <small className="me-maj">{t('meMaj')} {new Date(d.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small></h2>
      <div className="me-grid">
        {d.list.map((x, i) => {
          const v = VILLES[i] || {}, c = x.current || {}, dl = x.daily || {}, w = WMO(c.weather_code);
          return (
            <div className="me-c" key={i}>
              <div className="me-top">
                <div><b className="me-v">{ar ? v.ar : v.fr}</b><small>{ar ? w[2] : w[1]}</small></div>
                <span className="me-ic" aria-hidden="true">{w[0]}</span>
              </div>
              <div className="me-t"><span dir="ltr">{r0(c.temperature_2m)}°</span>
                <small dir="ltr">↑ {r0(dl.temperature_2m_max?.[0])}° · ↓ {r0(dl.temperature_2m_min?.[0])}°</small></div>
              <div className="me-x"><span>{t('meVent')} <b dir="ltr">{r0(c.wind_speed_10m)} km/h</b></span><span>{t('meHum')} <b dir="ltr">{r0(c.relative_humidity_2m)}%</b></span><span>{t('mePluie')} <b dir="ltr">{r0(dl.precipitation_probability_max?.[0] ?? 0)}%</b></span></div>
              <div className="me-days">
                {[1, 2].map((k) => dl.time && dl.time[k] && (
                  <div key={k}><small>{t(k === 1 ? 'meDemain' : 'meApres')}</small><span aria-hidden="true">{WMO(dl.weather_code[k])[0]}</span>
                    <b dir="ltr">{r0(dl.temperature_2m_max[k])}° / {r0(dl.temperature_2m_min[k])}°</b></div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {froid && <p className="me-froid">🧣 {t('meFroid')}</p>}
    </section>
  );
}
