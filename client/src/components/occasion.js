// Fêtes et occasions (Maroc) : religieuses (calendrier hégire, Intl « islamic-umalqura » — au Maroc la date peut varier d'un jour
// selon l'observation du croissant) et nationales (calendrier grégorien).
const FIXES = {
  '01-01': { k: 'an', fr: 'Bonne année !', ar: 'سنة سعيدة', em: '🎉', th: 'nat' },
  '01-11': { k: 'manif', fr: 'Anniversaire du Manifeste de l’Indépendance', ar: 'ذكرى تقديم وثيقة الاستقلال', em: '🇲🇦', th: 'nat' },
  '01-14': { k: 'amazigh', fr: 'Assegas Amaynou — Nouvel an amazigh', ar: 'ⴰⵙⵙⴻⴳⴳⴰⵙ ⴰⵎⴰⵢⵏⵓ — رأس السنة الأمازيغية', em: '✨', th: 'nat' },
  '05-01': { k: 'travail', fr: 'Bonne fête du Travail', ar: 'عيد الشغل', em: '💪', th: 'nat' },
  '07-30': { k: 'trone', fr: 'Fête du Trône', ar: 'عيد العرش المجيد', em: '👑', th: 'nat' },
  '08-14': { k: 'dahab', fr: 'Allégeance de Oued Eddahab', ar: 'ذكرى استرجاع وادي الذهب', em: '🇲🇦', th: 'nat' },
  '08-20': { k: 'revol', fr: 'Révolution du Roi et du Peuple', ar: 'ذكرى ثورة الملك والشعب', em: '🇲🇦', th: 'nat' },
  '08-21': { k: 'jeun', fr: 'Fête de la Jeunesse', ar: 'عيد الشباب', em: '🇲🇦', th: 'nat' },
  '11-06': { k: 'marche', fr: 'Anniversaire de la Marche Verte', ar: 'ذكرى المسيرة الخضراء', em: '🇲🇦', th: 'nat' },
  '11-18': { k: 'indep', fr: 'Fête de l’Indépendance', ar: 'عيد الاستقلال', em: '🇲🇦', th: 'nat' },
};

export function hijri(d) {
  try {
    const p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d);
    const g = (k) => parseInt((p.find((x) => x.type === k) || {}).value, 10);
    return { d: g('day'), m: g('month'), y: g('year') };
  } catch (e) { return null; }
}

export function occasion(now = new Date()) {
  const h = hijri(now);
  if (h) {
    if (h.m === 10 && h.d <= 3) return { k: 'fitr', fr: 'Aïd Moubarak — Bonne fête de l’Aïd al-Fitr', ar: 'عيد فطر مبارك سعيد', em: '🌙', th: 'aid' };
    if (h.m === 12 && h.d >= 9 && h.d <= 13) return { k: 'adha', fr: 'Aïd Moubarak — Bonne fête de l’Aïd al-Adha', ar: 'عيد أضحى مبارك سعيد', em: '🐑', th: 'aid' };
    if (h.m === 9) return { k: 'ramadan', fr: 'Ramadan Moubarak — jour ' + h.d, ar: 'رمضان مبارك كريم — اليوم ' + h.d, em: '🌙', th: 'ramadan' };
    if (h.m === 3 && (h.d === 12 || h.d === 13)) return { k: 'mawlid', fr: 'Aïd Al Mawlid Annabawi', ar: 'ذكرى المولد النبوي الشريف', em: '✨', th: 'aid' };
    if (h.m === 1 && h.d === 1) return { k: 'hijra', fr: 'Bonne année de l’Hégire ' + h.y, ar: 'سنة هجرية سعيدة ' + h.y, em: '🌙', th: 'aid' };
    if (h.m === 8 && h.d >= 25) return { k: 'pre', fr: 'Ramadan approche', ar: 'رمضان على الأبواب', em: '🌙', th: '' };
  }
  const k = String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  return FIXES[k] || null;
}
