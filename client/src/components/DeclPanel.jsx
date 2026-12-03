import { useEffect, useState } from 'react';
import * as E from '../engine/engine.js';
import { api } from '../api.js';
import { t, fm, Btn, Pill } from './ui.jsx';

const num = E.num;
/* feuille du livreur → tournée à vérifier */
export function declToTour(d) {
  const x = d.data || {}, T = E.blank();
  T.date = d.date || T.date;
  if (d.camion) T.camion = d.camion;
  T.livreur = d.livreur || '—';
  T.gaz = E.TYPES.map((_, i) => ({ s: num((x.s || [])[i]) || 0, r: num((x.r || [])[i]) || 0, d: num((x.d || [])[i]) || 0 }));
  T.etr = [
    ...(x.el || []).filter((e) => num(e.q) || num(e.m)).map((e) => ({ br: e.br === '' || e.br === undefined ? 6 : +e.br, sz: +e.sz || 0, q: num(e.q), m: num(e.m) })),
    ...[0, 1, 2].filter((sz) => num((x.etr || [])[sz]) || num((x.etrM || [])[sz])).map((sz) => ({ br: 6, sz, q: num((x.etr || [])[sz]), m: num((x.etrM || [])[sz]) })),
  ];
  T.credits = [
    ...(x.cr || []).filter((c) => c.cl || num(c.q) || num(c.dh)).map((c) => ({ k: 'accordé', cl: c.cl, cid: c.cid || '', ty: c.ty === undefined ? 2 : +c.ty, q: num(c.q), dh: num(c.dh) })),
    ...(x.rec || []).filter((c) => c.cl || num(c.q) || num(c.dh)).map((c) => ({ k: 'recouvré', cl: c.cl, cid: c.cid || '', ty: c.ty === undefined ? 2 : +c.ty, q: num(c.q), dh: num(c.dh), ...(c.other ? { other: 1, pour: c.pour || '' } : {}) })),
  ];
  T.vides = [
    ...(x.vl || []).filter((v) => num(v.q)).map((v) => ({ k: 'laisse', cl: v.cl || '', cid: v.cid || '', ty: v.ty === undefined ? 2 : +v.ty, q: num(v.q) })),
    ...(x.vr || []).filter((v) => num(v.q)).map((v) => ({ k: 'recup', cl: v.cl || '', cid: v.cid || '', ty: v.ty === undefined ? 2 : +v.ty, q: num(v.q) })),
  ];
  T.depenses = (x.dep || []).filter((e) => num(e.m) || num(e.q)).map((e) => ({ cat: e.cat, lib: e.lib || '', m: num(e.m), q: num(e.q) || '', ty: 2 }));
  T.fer9 = (x.f9 || []).filter((f) => num(f.m)).map((f) => ({ cl: f.cl, cid: f.cid || '', mo: '', m: num(f.m) }));
  // « بيع ب تمن مختلف » = vente de bouteilles (section Achats / ventes / échanges), pas l3amer
  T.bt2 = [...(x.dc || []).filter((a) => num(a.q)).map((a) => ({ k: 'vente', don: 1, ty: +a.ty || 0, q: num(a.q), m: 0, cl: a.cl || '', cid: a.cid || '', note: a.note || '' })), ...(x.am || []).filter((a) => num(a.q)).map((a) => ({ k: 'vente', ty: a.ty === undefined ? 2 : +a.ty, q: num(a.q), m: Math.round(num(a.q) * num(a.pu) * 100) / 100, ...(a.cr ? { cr: 1, av: num(a.av), cl: a.cl || '', cid: a.cid || '' } : {}) })), ...(x.ech || []).filter((e) => [...(e.o || []), ...(e.n || [])].some((v) => num(v))).map((e) => ({ k: 'echange', o: [...(e.o || []).map(num), 0], n: [...(e.n || []).map(num), 0], p: num(e.p) || '' }))];
  T.virs = (x.vir || []).filter((v) => num(v.m) > 0).map((v) => (v.vt === 'gz'
    ? { vt: 'gz', sid: d.sid || '', de: d.livreur || '', cid: '', mode: v.mode || '', banque: '', num: '', compte: '', ech: '', dv: d.date || '', ref: v.ref || '', m: num(v.m), photo: v.photo || '' }
    : { vt: 'cli', sid: '', de: v.cl || '', cid: v.cid || '', mode: '', banque: v.banque || '', num: '', compte: '', ech: '', dv: d.date || '', ref: v.ref || '', m: num(v.m), photo: v.photo || '' }));
  T.vVir = T.virs.reduce((a, v) => a + v.m, 0) || '';
  T.vEsp = num(x.esp) || ''; T.vPie = num(x.pie) || ''; T.vChq = num(x.chq) || '';
  T.declId = d.id;
  return T;
}
export const markDecl = (id, status, tid) => api('/api/decl/' + id, { method: 'PUT', body: { status, tid } });

export default function DeclPanel({ setCur }) {
  const [list, setList] = useState([]);
  const [all, setAll] = useState(false);
  const load = () => api('/api/decl').then((L) => setList(L.filter((d) => d.kind !== 'rem' && d.kind !== 'gard'))).catch(() => {});
  useEffect(() => { load(); const h = setInterval(load, 60000); window.addEventListener('gt:decl', load); return () => { clearInterval(h); window.removeEventListener('gt:decl', load); }; }, []);
  const rows = list.filter((d) => all || d.status === 'envoyee');
  if (!list.length) return null;
  const SC = { envoyee: 'po', traitee: 'pr2', rejetee: 'pa' };
  const sum = (d) => {
    const x = d.data || {}, s = (x.s || []).reduce((a, v) => a + num(v), 0), r = (x.r || []).reduce((a, v) => a + num(v), 0);
    return `${t('sortie')} ${s} · ${t('retour')} ${r} · ${t('s4')} ${(x.cr || []).length} · ${t('vEsp')} ${fm(num(x.esp) + num(x.pie) + num(x.chq) + (x.vir || []).reduce((a, v) => a + num(v.m), 0))}`;
  };
  return (
    <section className="card" style={{ gridColumn: '1/-1', borderInlineStart: '5px solid var(--orange, #F7931E)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>{t('declT')} <Pill cls="po">{list.filter((d) => d.status === 'envoyee').length}</Pill></h2>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13 }}><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} style={{ width: 'auto' }} /> {t('voirTout')}</label>
      </div>
      {rows.length ? (
        <div className="scroll" style={{ marginTop: 10 }}><table>
          <thead><tr><th className="l">{t('date')}</th><th className="l">{t('livreur')}</th><th className="l">{t('camion')}</th><th className="l">{t('detail')}</th><th>{t('statut')}</th><th></th></tr></thead>
          <tbody>{rows.map((d) => (
            <tr key={d.id}>
              <td className="l">{E.dfr(d.date)}</td><td className="l"><b>{d.livreur}</b></td><td className="l">{d.camion || '—'}</td>
              <td className="l" style={{ whiteSpace: 'normal' }}>{sum(d)}{d.data && d.data.note ? <div className="note" style={{ margin: 0 }}>« {d.data.note} »</div> : null}</td>
              <td><Pill cls={SC[d.status]}>{t('ds_' + d.status)}</Pill></td>
              <td style={{ whiteSpace: 'nowrap' }}>
                <Btn s p onClick={() => { setCur(declToTour(d)); E.toast(t('declLoaded')); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t('declLoad')}</Btn>{' '}
                {d.status === 'envoyee' && <Btn s onClick={async () => { if (window.confirm(t('declRej') + ' ?')) { await markDecl(d.id, 'rejetee'); load(); } }}>{t('declRej')}</Btn>}
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <p className="note">{t('declNone')}</p>}
      <p className="note">{t('declNote')}</p>
    </section>
  );
}
