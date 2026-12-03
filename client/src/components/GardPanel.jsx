import { useEffect, useState } from 'react';
import * as E from '../engine/engine.js';
import { api } from '../api.js';
import { play } from './sound.js';
import { t, fm, Num, Btn, Pill } from './ui.jsx';

// Demandes envoyées par le gardien du dépôt : rien ne change (stock, caisse, crédits) avant la validation du gérant.
Object.assign(E.I18N.fr, {
  gdT: 'Demandes du gardien', gdNone: 'Aucune demande du gardien en attente.', gdInv: 'Stock compté', gdVente: 'Vente au dépôt', gdCredit: 'Crédit donné',
  gdVal: 'Valider', gdRej: 'Refuser', gdOk: 'Validé : ajouté à la comptabilité', gdDebut: 'début de journée', gdFin: 'fin de journée',
  gdRech: 'Recharge (vide rendu)', gdComp: 'Pleine avec emballage', gdCash: 'à remettre en caisse', gdOut: 'sorti de la caisse',
  gdPl: 'Pleines', gdVi: 'Vides', gdDf: 'Défectueuses', gdEtr: 'Étrangères', gdEch: 'Échange étrangères', gdRecu: 'nos bouteilles reçues', gdDonne: 'étrangères données', gdPaye: 'payé',
  gdMom: 'Compté', gdMomD: 'avant le départ des camions', gdMomF: 'après le retour des camions', gdAt: 'envoyé à',
});
Object.assign(E.I18N.ar, {
  gdT: 'طلبات العساس', gdNone: 'ما كاين حتى طلب ديال العساس.', gdInv: 'حساب الستوك', gdVente: 'بيع فـ الديبو', gdCredit: 'كريدي',
  gdVal: 'قبول', gdRej: 'رفض', gdOk: 'تقبلات: تزادت للحسابات', gdDebut: 'بداية النهار', gdFin: 'آخر النهار',
  gdRech: 'تعمار (رجع الخاوي)', gdComp: 'عامرة بالبوطة', gdCash: 'خاصو يدخل للكاشة', gdOut: 'خرج من الكاشة',
  gdPl: 'العامرين', gdVi: 'الخاويين', gdDf: 'الخاسرين', gdEtr: 'البرانيين', gdEch: 'تبدال البرانيين', gdRecu: 'البوطات ديالنا اللي جاب', gdDonne: 'البرانيين اللي عطيناه', gdPaye: 'خلص',
  gdMom: 'تحسب', gdMomD: 'قبل ما يخرجو الكاميوات', gdMomF: 'من بعد ما رجعو الكاميوات', gdAt: 'تصيفط فـ',
});

const ty = (i) => E.typL(E.TYPES[i]);
const etrL = (o) => Object.entries(o || {}).filter(([, v]) => v !== '' && v != null).map(([k, v]) => { const [br, sz] = k.split('|').map(Number); return E.brL(br) + ' ' + E.szL(sz) + ' ' + v; }).join(' · ');
const sizes = (a) => [0, 1, 2, 3, 4].filter((i) => a && a[i] !== '' && a[i] != null).map((i) => ty(i) + ' ' + a[i]).join(' · ');

export default function GardPanel({ only }) {
  const [list, setList] = useState([]);
  const [busy, setBusy] = useState('');
  const [mom, setMom] = useState({});
  // moment du comptage : choisi par le gérant ; par défaut selon l'heure d'envoi (avant midi = avant le départ des camions)
  const momOf = (d) => mom[d.id] || (d.data && d.data.m) || ((d.data && d.data.h != null ? d.data.h : new Date(d.cree).getHours()) < 12 ? 'debut' : 'fin');
  const load = () => api('/api/decl').then((L) => setList(L.filter((d) => d.kind === 'gard' && d.status === 'envoyee' && (!only || only.includes(d.type))))).catch(() => {});
  useEffect(() => { load(); const iv = setInterval(load, 60000); return () => clearInterval(iv); }, []);
  if (!list.length) return null;

  const valider = async (d) => {
    setBusy(d.id);
    try {
      const x = d.data || {};
      if (d.type === 'inv') {
        ['pl', 'vi', 'df'].forEach((st) => E.addInv(d.date, momOf(d), st, x[st], 'gardien'));
        const ent = Object.entries(x.etr || {}).filter(([, v]) => v !== '' && v != null);
        if (ent.length) {
          const S = E.eStock(), L = E.getEtr(), op = 'inv' + Date.now();
          ent.forEach(([k, v]) => {
            const [br, sz] = k.split('|').map(Number), q = Math.max(0, Math.round(E.num(v))), o = S.find((s) => s.br === br && s.sz === sz);
            L.push({ id: op + '-' + br + '-' + sz, op, k: 'inventaire', date: d.date, part: '', br, sz, compte: q, q: q - (o ? o.stock : 0), src: 'gardien' });
          });
          E.store.set('gt_etr', L); E.refresh();
        }
      } else if (d.type === 'vente') {
        E.addDep({ date: d.date, k: x.k === 'complete' ? 'complete' : 'recharge', ty: x.ty, q: x.q, pu: x.pu, m: x.m, client: x.cl || '', cid: x.cid || '', mode: 'esp', note: 'Gardien', par: d.livreur });
      } else if (d.type === 'ech') {
        E.addEtrOp({ part: x.part, date: d.date, recu: x.recu || [], lignes: (x.lignes || []).map((l) => ({ ...l, prix: E.pPrix(x.part, +l.br, +l.sz) })), regl: 'bout', paye: x.paye, note: (x.note ? x.note + ' — ' : '') + 'Gardien ' + d.livreur });
      } else if (d.type === 'credit') {
        E.addCredit({ date: d.date, livreur: d.livreur, client: x.cl, cid: x.cid, ty: x.ty, q: x.q, dh: x.dh, lib: x.note || 'Crédit donné par le gardien', src: 'gardien' });
        if (E.num(x.q)) E.addDep({ date: d.date, k: 'recharge', ty: x.ty, q: x.q, pu: 0, m: 0, client: x.cl || '', cid: x.cid || '', mode: 'esp', note: 'Crédit (gardien)', par: d.livreur });
        if (E.num(x.dh)) E.addChg({ date: d.date, cat: 'autre', veh: 'Dépôt', benef: x.cl || '', lib: 'Crédit en espèces donné par le gardien' + (x.note ? ' — ' + x.note : ''), m: x.dh, mode: 'esp', src: 'gardien' });
      }
      await api('/api/decl/' + d.id, { method: 'PUT', body: { status: 'traitee' } });
      play('done');
      E.toast(t('gdOk'));
      load();
    } catch (e) { E.toast(e.message); }
    setBusy('');
  };
  const refuser = async (d) => { if (!window.confirm(t('gdRej') + ' ?')) return; await api('/api/decl/' + d.id, { method: 'PUT', body: { status: 'rejetee' } }); load(); };

  const detail = (d) => {
    const x = d.data || {};
    if (d.type === 'inv') return (
      <div>{[['pl', 'gdPl'], ['vi', 'gdVi'], ['df', 'gdDf']].filter(([k]) => sizes(x[k])).map(([k, l]) => <div key={k}><b>{t(l)} :</b> {sizes(x[k])}</div>)}
        {etrL(x.etr) && <div><b>{t('gdEtr')} :</b> {etrL(x.etr)}</div>}
        <div style={{ marginTop: 6, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <small style={{ color: 'var(--mute)' }}>{t('gdAt')} {new Date(d.cree).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · {t('gdMom')} :</small>
          <select value={momOf(d)} onChange={(e) => setMom({ ...mom, [d.id]: e.target.value })} style={{ width: 'auto' }}>
            <option value="debut">{t('gdMomD')}</option><option value="fin">{t('gdMomF')}</option></select></div></div>
    );
    if (d.type === 'ech') return (
      <div><b>{x.pnom || E.pName(x.part)}</b>
        {(x.recu || []).some((v) => E.num(v)) && <div>{t('gdRecu')} : {(x.recu || []).map((v, s) => (E.num(v) ? E.szL(s) + ' ' + v : '')).filter(Boolean).join(' · ')}</div>}
        {(x.lignes || []).length > 0 && <div>{t('gdDonne')} : {x.lignes.map((l) => E.brL(l.br) + ' ' + E.szL(l.sz) + ' ' + l.q).join(' · ')}</div>}
        {E.num(x.paye) ? <div>{t('gdPaye')} : <b><Num>{fm(x.paye)}</Num> DH</b></div> : null}
        {x.note ? <div><small>{x.note}</small></div> : null}</div>
    );
    if (d.type === 'vente') return (
      <div>{x.q} × {ty(x.ty)} · {t(x.k === 'complete' ? 'gdComp' : 'gdRech')} · {fm(x.pu)} DH{x.cl ? ' · ' + x.cl : ''}
        <div><b><Num>{fm(x.m)}</Num> DH</b> <small style={{ color: 'var(--mute)' }}>{t('gdCash')}</small></div></div>
    );
    return (
      <div><b>{x.cl}</b>{E.num(x.q) ? ' · ' + x.q + ' × ' + ty(x.ty) : ''}{E.num(x.dh) ? <> · <b><Num>{fm(x.dh)}</Num> DH</b> <small style={{ color: 'var(--mute)' }}>{t('gdOut')}</small></> : null}
        {x.note ? <div><small>{x.note}</small></div> : null}</div>
    );
  };

  return (
    <section className="card" style={{ borderInlineStart: '4px solid #F08A12' }}>
      <h2 style={{ marginTop: 0 }}>{t('gdT')} <Pill cls="po">{list.length}</Pill></h2>
      <div className="scroll"><table>
        <tbody>
          {list.map((d) => (
            <tr key={d.id}>
              <td className="l" style={{ whiteSpace: 'nowrap' }}><b><Num>{E.dfr(d.date)}</Num></b><div><small>{d.livreur}</small></div></td>
              <td className="l"><Pill cls={d.type === 'credit' ? 'pr2' : d.type === 'vente' ? 'pa' : 'po'}>{t({ inv: 'gdInv', vente: 'gdVente', ech: 'gdEch' }[d.type] || 'gdCredit')}</Pill></td>
              <td className="l">{detail(d)}</td>
              <td style={{ whiteSpace: 'nowrap' }}>
                <Btn s p disabled={busy === d.id} onClick={() => valider(d)}>{t('gdVal')}</Btn>{' '}
                <Btn s disabled={busy === d.id} onClick={() => refuser(d)}>{t('gdRej')}</Btn>
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </section>
  );
}
