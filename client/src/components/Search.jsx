import { useEffect, useMemo, useRef, useState } from 'react';
import * as E from '../engine/engine.js';
import { t, fm } from './ui.jsx';
import Icon from './Icon.jsx';
import { Avatar } from './Visual.jsx';

// Recherche dans toute l'application : pages, clients, personnel, tournées, crédits, fournisseurs.
// Ouverture : bouton 🔍 en haut, ou Ctrl+K / ⌘K.
Object.assign(E.I18N.fr, {
  srPh: 'Chercher un client, un livreur, un camion, une tournée, une page…', srPages: 'Pages', srCli: 'Clients', srStaff: 'Personnel', srTours: 'Tournées',
  srCr: 'Crédits', srFour: 'Fournisseurs', srNone: 'Aucun résultat pour « {q} »', srHint: 'Tapez au moins 2 lettres. ↑ ↓ pour choisir, Entrée pour ouvrir.', srBtn: 'Rechercher',
  srSolde: 'crédit', srEcart: 'écart',
});
Object.assign(E.I18N.ar, {
  srPh: 'قلب على كليان، موزع، كاميو، جولة، صفحة…', srPages: 'الصفحات', srCli: 'الكليان', srStaff: 'المستخدمين', srTours: 'الجولات',
  srCr: 'الكريدي', srFour: 'الموردين', srNone: 'ما كاين والو على « {q} »', srHint: 'كتب جوج حروف على الأقل. ↑ ↓ باش تختار، Entrée باش تحل.', srBtn: 'البحث',
  srSolde: 'كريدي', srEcart: 'الفرق',
});

const nk = (v) => String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const score = (hay, q) => { const h = nk(hay); if (!q) return 0; if (h.startsWith(q)) return 3; if (h.split(/[\s\-·/]/).some((w) => w.startsWith(q))) return 2; return h.includes(q) ? 1 : 0; };

export default function Search({ tabs, go, setCur }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const inp = useRef(null);
  useEffect(() => {
    const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(true); } if (e.key === 'Escape') setOpen(false); };
    const o = () => setOpen(true);
    window.addEventListener('keydown', k); window.addEventListener('gt:search', o);
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('gt:search', o); };
  }, []);
  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => inp.current && inp.current.focus(), 30); } }, [open]);

  const R = useMemo(() => {
    const s = nk(q);
    if (s.length < 2) return [];
    const out = [];
    const take = (grp, L, n = 6) => { L.filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, n).forEach((x) => out.push({ ...x, grp })); };
    take('srPages', tabs.map(([id, k, , ic]) => ({ s: Math.max(score(t(k), s), score(t(k, 'fr'), s), score(t(k, 'ar'), s)), ic, title: t(k), act: () => go(id) })));
    take('srCli', E.getClients().map((c) => {
      const sm = E.cliSummary(c);
      return { s: Math.max(score(c.nom, s), ...(c.alias || []).map((a) => score(a, s)), score(E.cliCode(c), s) ? 2 : 0, c.tel && nk(c.tel).replace(/\s/g, '').includes(s.replace(/\s/g, '')) ? 2 : 0),
        ic: 'clients', title: c.nom, sub: E.cliCode(c) + (c.tel ? ' · ' + c.tel : '') + (sm.solde > 0.009 ? ' · ' + t('srSolde') + ' ' + fm(sm.solde) : ''), red: sm.solde > 0.009,
        act: () => { sessionStorage.setItem('gt_open_client', c.id); go('clients'); } };
    }));
    take('srStaff', E.getStaff().map((p) => ({ s: Math.max(score(p.nom, s), score(p.id, s), score(p.camion, s)), av: p.nom, title: p.nom, sub: [p.id, p.camion, t('ro_' + p.role)].filter(Boolean).join(' · '),
      act: () => { sessionStorage.setItem('gt_open_staff', p.id); go('personnel'); } })));
    take('srTours', E.getJournal().map((tr) => {
      const c = E.calc(tr);
      return { s: Math.max(score(tr.livreur, s), score(tr.camion, s), score(E.dfr(tr.date), s), score(tr.date, s), score(tr.id, s)), ic: 'cloture',
        title: E.dfr(tr.date) + ' · ' + (tr.livreur || '—'), sub: (tr.camion || '') + ' · ' + fm(c.net) + ' DH' + (Math.abs(c.ecart) > 0.01 ? ' · ' + t('srEcart') + ' ' + fm(c.ecart) : ''), red: c.ecart < -0.01,
        act: () => { setCur(JSON.parse(JSON.stringify(tr))); go('tournee'); } };
    }), 8);
    take('srFour', E.getFours().map((f) => ({ s: Math.max(score(f.nom, s), score(f.id, s)), ic: 'fournisseurs', title: f.nom, sub: f.id, act: () => go('fournisseurs') })));
    return out;
  }, [q, open]);

  const pick = (r) => { if (!r) return; setOpen(false); r.act(); };
  if (!open) return null;
  let last = '';
  return (
    <div className="sr-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="sr" role="dialog" aria-modal="true" aria-label={t('srBtn')}>
        <div className="sr-in">
          <Icon name="search" size={20} />
          <input ref={inp} autoFocus value={q} placeholder={t('srPh')} onChange={(e) => { setQ(e.target.value); setI(0); }}
            onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(R.length - 1, x + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)); } else if (e.key === 'Enter') pick(R[i]); }} />
          <kbd onClick={() => setOpen(false)}>Esc</kbd>
        </div>
        <div className="sr-res">
          {nk(q).length < 2 ? <p className="sr-h">{t('srHint')}</p> : !R.length ? <p className="sr-h">{t('srNone').replace('{q}', q)}</p> : R.map((r, k) => {
            const head = r.grp !== last ? <div className="sr-g" key={'g' + k}>{t(r.grp)}</div> : null; last = r.grp;
            return [head, (
              <button type="button" key={k} className={'sr-it' + (k === i ? ' on' : '')} onMouseEnter={() => setI(k)} onClick={() => pick(r)}>
                {r.av ? <Avatar nom={r.av} size={30} /> : <span className="sr-ic"><Icon name={r.ic} size={18} duo /></span>}
                <span className="sr-t"><b>{r.title}</b>{r.sub && <small className={r.red ? 'red' : ''}>{r.sub}</small>}</span>
                <span className="sr-go" aria-hidden="true">↵</span>
              </button>
            )];
          })}
        </div>
      </div>
    </div>
  );
}
