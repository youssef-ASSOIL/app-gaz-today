import { useState } from 'react';
import * as E from '../engine/engine.js';
import GardPanel from '../components/GardPanel.jsx';
import { play } from '../components/sound.js';
import ClientPicker from '../components/ClientPicker.jsx';
import PayForm from '../components/PayForm.jsx';
import DeclPanel, { markDecl } from '../components/DeclPanel.jsx';
import Icon from '../components/Icon.jsx';
import { t, fm, Num, Btn, DelBtn, Pill, EmptyRow, signed, gainColor } from '../components/ui.jsx';

export const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
const sum5 = (a) => a.reduce((x, y) => x + y, 0);
const BKL = E.BKL, VKL = E.VKL;

const sumM = (L) => (L || []).reduce((a, x) => a + E.num(x.m), 0);

function Billetage({ cur, upd }) {
  const q = cur.bil || [];
  const setQ = (i, v) => upd((n) => {
    n.bil = (n.bil || []).slice();
    while (n.bil.length < E.DEN.length) n.bil.push('');
    n.bil[i] = v.replace(/[^0-9]/g, '');
    n.vEsp = E.bilTot(n.bil, 'b') || '';
    n.vPie = E.bilTot(n.bil, 'p') || '';
  });
  const [pf, setPf] = useState(null);
  const tb = E.bilTot(q, 'b'), tp = E.bilTot(q, 'p');
  const tot = E.num(cur.vEsp) + E.num(cur.vPie) + E.num(cur.vChq) + E.num(cur.vVir);
  return (
    <div className="bil">
      <small>{t('bilNote')}</small>
      {[['b', 'billetsL'], ['p', 'piecesL']].map(([k, lab]) => (
        <div key={k}>
          <div className="bilh">{t(lab)}</div>
          {E.DEN.map(([v, kk], i) => kk === k && (
            <div className="bilr" key={i}>
              <span className="num">{fm(v)}</span><span>×</span>
              <input type="number" min="0" step="1" inputMode="numeric" aria-label={fm(v) + ' DH'} value={q[i] || ''} onChange={(e) => setQ(i, e.target.value)} />
              <b className="num">{fm(v * E.num(q[i]))}</b>
            </div>
          ))}
          <div className="bilr tot"><span>{t('total')}</span><span></span><span></span><b className="num">{fm(k === 'b' ? tb : tp)}</b></div>
        </div>
      ))}
      {[['chqs', 'vChq', 'chequesL', 'addChq', 'chq'], ['virs', 'vVir', 'virementsL', 'addVir', 'vir']].map(([key, field, lab, add, kind]) => {
        const rows = cur[key] || [];
        return (
          <div key={key}>
            <div className="bilh">{t(lab)}</div>
            {rows.map((x, i) => (
              <button type="button" className="payl" key={i} onClick={() => setPf({ key, field, kind, i })}>
                <span>{E.payLab(x) || '—'}</span>
                {x.photo ? <Icon name="camera" size={16} /> : <span />}
                <b className="num">{fm(E.num(x.m))}</b>
              </button>
            ))}
            <div className="bilr tot"><button className="lk" type="button" onClick={() => setPf({ key, field, kind, i: -1 })} style={{ gridColumn: '1 / 4', justifySelf: 'start', color: '#8FD3FF' }}>{t(add)}</button><b className="num">{fm(sumM(rows) || E.num(cur[field]))}</b></div>
          </div>
        );
      })}
      {pf && (
        <PayForm kind={pf.kind} line={pf.i >= 0 ? (cur[pf.key] || [])[pf.i] : null}
          onClose={() => setPf(null)}
          onDelete={() => { upd((n) => { n[pf.key] = (n[pf.key] || []).filter((_, j) => j !== pf.i); n[pf.field] = sumM(n[pf.key]) || ''; }); setPf(null); }}
          onSave={(line) => { upd((n) => { const L = (n[pf.key] || []).slice(); if (pf.i >= 0) L[pf.i] = line; else L.push(line); n[pf.key] = L; n[pf.field] = sumM(L) || ''; }); setPf(null); }} />
      )}
      <div className="bilr tot big"><span style={{ gridColumn: '1 / 4' }}>{t('bilTot')}</span><b className="num">{fm(tot)} DH</b></div>
      <button className="btn s" type="button" style={{ width: '100%', marginTop: 8 }} onClick={() => upd((n) => { n.bil = []; n.chqs = []; n.virs = []; n.vEsp = ''; n.vPie = ''; n.vChq = ''; n.vVir = ''; })}>{t('bilClear')}</button>
    </div>
  );
}

export default function Tournee({ cur, setCur }) {
  const [bil, setBil] = useState(false);
  const upd = (fn) => setCur((c) => { const n = clone(c); fn(n); return n; });

  ['bt2', 'vides', 'etr', 'amer', 'fer9'].forEach((k) => { if (!cur[k]) cur[k] = []; });
  const c = E.calc(cur);
  const num = E.num;
  const ty = (i) => E.typL(E.TYPES[i]);
  const sumG = (f) => cur.gaz.reduce((a, x) => a + num(x[f]), 0);
  const bad = c.g.map((x, i) => (x.v < 0 ? ty(i) + ' : ' + t('chk1') : num(cur.gaz[i].d) > 0 && num(cur.gaz[i].d) > x.v ? ty(i) + ' : ' + t('chk2') : '')).filter(Boolean);
  const ok = Math.abs(c.ecart) < 0.01;
  const ts = E.tourStock(cur);
  const vo = cur.vides.filter((v) => v.k !== 'recup').reduce((a, v) => a + num(v.q), 0);
  const vr = cur.vides.filter((v) => v.k === 'recup').reduce((a, v) => a + num(v.q), 0);
  const en = cur.etr.reduce((a, x) => a + num(x.q), 0);
  const bv2 = c.B2.filter((x) => x.k === 'vente'), be2 = c.B2.filter((x) => x.k === 'echange');

  const badCli = E.checkTour(clone(cur));
  const save = () => {
    const r = E.saveTour(cur);
    if (r.err) { E.toast(t('saveBlocked') + r.err.join(', ')); return; }
    setCur(clone(r.tour)); E.toast(t('tSaved'));
    if (r.tour.declId) markDecl(r.tour.declId, 'traitee', r.tour.id).then(() => { E.toast(t('declDone')); play('done'); window.dispatchEvent(new Event('gt:decl')); }).catch(() => {});
  };
  const day = E.getJournal().filter((x) => x.date === cur.date);
  const J = { g: 0, d: 0, c: 0, n: 0, v: 0, e: 0 };

  const field = (list, i, f) => ({
    value: cur[list][i][f] ?? '',
    onChange: (e) => { const v = e.target.value; upd((n) => { n[list][i][f] = v; }); },
  });
  const posField = (i, f) => ({
    value: cur.bt2[i][f] ?? '',
    onChange: (e) => { const v = e.target.value.replace(/-/g, ''); upd((n) => { n.bt2[i][f] = v; }); },
  });

  return (
    <div className="wrap">
      <DeclPanel setCur={setCur} />
      <GardPanel />
      {cur.declId && <div className="card" style={{ gridColumn: '1/-1', padding: '10px 16px' }}><b>{t('declFrom')}</b> · {cur.livreur} · {E.dfr(cur.date)} — {t('declLoaded')}</div>}
      <div className="col">
        {/* 1. Tournée */}
        <section className="card">
          <h2><span className="n">1</span><span>{t('s1')}</span></h2>
          <div className="grid5">
            <label className="f"><span>{t('date')}</span><input type="date" value={cur.date} onChange={(e) => { const v = e.target.value; upd((n) => { n.date = v; }); }} /></label>
            <label className="f"><span>{t('camion')}</span>
              <select value={cur.camion} onChange={(e) => { const v = e.target.value; const st = E.stByCamion(v); upd((n) => { n.camion = v; if (st && (!n.livreur || n.livreur === '—')) n.livreur = st.nom; }); }}>
                {E.CAMIONS.map((x) => <option key={x}>{x}</option>)}
              </select></label>
            <label className="f"><span>{t('livreur')}</span>
              <select value={cur.livreur} onChange={(e) => { const v = e.target.value; const st = E.stResolve(v); upd((n) => { n.livreur = v; if (st && st.camion) n.camion = st.camion; }); }}>
                {[...new Set([...E.LIVREURS, cur.livreur])].map((x) => { const st = E.stResolve(x); return <option key={x} value={x}>{x === '—' ? x : (st ? st.id + ' · ' : '') + x}</option>; })}
              </select></label>
            <label className="f"><span>{t('voyages')}</span><input type="number" min="0" step="1" value={cur.voyages} onChange={(e) => { const v = e.target.value; upd((n) => { n.voyages = v; }); }} /></label>
            <label className="f"><span>{t('doublages')}</span><input type="number" min="0" step="1" value={cur.doublages} onChange={(e) => { const v = e.target.value; upd((n) => { n.doublages = v; }); }} /></label>
          </div>
        </section>

        {/* 2. Ventes de gaz */}
        <section className="card">
          <h2><span className="n">2</span><span>{t('s2')}</span></h2>
          <div className="scroll"><table className="gz">
            <thead><tr><th>{t('type')}</th><th>{t('sortie')}</th><th>{t('retour')}</th><th>{t('vendu')}</th><th>{t('defect')}</th><th>{t('prix')}</th><th>{t('montant')}</th></tr></thead>
            <tbody>
              {E.GORD.map((i) => [E.TYPES[i], i]).map(([tp, i]) => (
                <tr key={tp}>
                  <td className="gzt">{ty(i)}</td>
                  {['s', 'r'].map((f) => (
                    <td key={f} data-l={t(f === 's' ? 'sortie' : 'retour')}><input type="number" min="0" aria-label={t(f === 's' ? 'sortie' : 'retour') + ' ' + tp}
                      value={cur.gaz[i][f] || ''} onChange={(e) => { const v = e.target.value; upd((n) => { n.gaz[i][f] = v; }); }} /></td>
                  ))}
                  <td className="auto" data-l={t('vendu')}><Num>{c.g[i].v}</Num></td>
                  <td data-l={t('defect')}><input type="number" min="0" aria-label={t('defect') + ' ' + tp} value={cur.gaz[i].d || ''} onChange={(e) => { const v = e.target.value; upd((n) => { n.gaz[i].d = v; }); }} /></td>
                  <td data-l={t('prix')}><Num>{fm(E.tarifs.gaz[i])}</Num></td>
                  <td className="auto" data-l={t('montant')}><Num>{fm(c.g[i].m)}</Num></td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td className="gzt">{t('total')}</td><td data-l={t('sortie')}><Num>{sumG('s')}</Num></td><td data-l={t('retour')}><Num>{sumG('r')}</Num></td><td data-l={t('vendu')}><Num>{c.g.reduce((a, x) => a + x.v, 0)}</Num></td><td data-l={t('defect')}><Num>{sumG('d')}</Num></td><td></td><td data-l={t('montant')}><Num>{fm(c.gaz)}</Num></td></tr></tfoot>
          </table></div>
          {bad.length > 0 && <p className="warn">{t('verif') + bad.join(' · ')}</p>}
        </section>

        {/* 3. Achats / ventes / échanges de bouteilles */}
        <section className="card">
          <h2><span className="n">3</span><span>{t('s3n')}</span></h2>
          <div className="rows">
            {cur.bt2.length ? cur.bt2.map((x, i) => {
              const r = c.B2[i];
              const pill = <span className={'pill ' + (x.don ? 'pr2' : x.k === 'achat' ? 'pr2' : x.k === 'vente' ? 'pa' : 'po')} style={{ justifySelf: 'start' }}>{t(x.don ? 'bkDon' : x.cr ? 'bkVC' : BKL[x.k])}</span>;
              const g = <b style={{ color: gainColor(r.gain) }}><Num>{signed(r.gain)}</Num></b>;
              if (x.k === 'echange') {
                const cell = (f, s) => (
                  <input key={f + s} type="number" min="0" step="1" placeholder={ty(s)} title={t(f === 'o' ? 'donne' : 'recu') + ' ' + ty(s)}
                    aria-label={t(f === 'o' ? 'donne' : 'recu') + ' ' + ty(s)} value={(x[f] || [])[s] || ''}
                    onChange={(e) => { const v = e.target.value; upd((n) => { n.bt2[i][f] = n.bt2[i][f] || [0, 0, 0, 0]; n.bt2[i][f][s] = v; }); }} />
                );
                return (
                  <div key={i}>
                    <div className="bte">
                      {pill}{E.BS.map((s) => cell('o', s))}<span aria-hidden="true" style={{ textAlign: 'center' }}>→</span>{E.BS.map((s) => cell('n', s))}
                      <input type="number" min="0" step="0.01" placeholder="+ DH" aria-label={t('suppEL')} title={t('suppEL')} {...posField(i, 'p')} />
                      <span className="note" style={{ margin: 0 }}>{t('gainPerte')} {g}{r.net ? <> · {t('effetNet')} <Num>{'+' + fm(r.net)}</Num></> : null}</span>
                      <DelBtn onClick={() => upd((n) => { n.bt2.splice(i, 1); })} />
                    </div>
                    <div className="note" style={{ margin: '-4px 0 4px' }}>{t('donne')} : 12 / 6 / 3 kg → {t('recu')} : 12 / 6 / 3 kg · {t('suppEL')}</div>
                  </div>
                );
              }
              if (x.don) return (
                <div key={i} className="vcr">
                  <div className="row btr">
                    {pill}
                    <select aria-label={t('taille')} {...field('bt2', i, 'ty')}>{E.BS.map((s) => <option key={s} value={s}>{ty(s)}</option>)}</select>
                    <input type="number" min="0" step="1" placeholder={t('qte')} aria-label={t('qte')} {...field('bt2', i, 'q')} />
                    <span />
                    <span className="note" style={{ margin: 0 }}>{t('donGaz')} <Num>{fm(r.gv)}</Num> · {t('donEmb')} <Num>{fm(r.val)}</Num></span>
                    <DelBtn onClick={() => upd((n) => { n.bt2.splice(i, 1); })} />
                  </div>
                  <div className="vcr2">
                    <ClientPicker row={cur.bt2[i]} onPick={(cl, cid) => upd((n) => { n.bt2[i].cl = cl; n.bt2[i].cid = cid; })} />
                    <span className="note" style={{ margin: 0, gridColumn: 'span 2' }}>{t('donA')} : <b>{r.cl || '—'}</b> · {t('donNote')}</span>
                  </div>
                </div>
              );
              const mL = t(x.cr ? 'prixTot' : x.k === 'achat' ? 'mPaye' : 'mRecu');
              const main = (
                <div className="row btr" key={i}>
                  {pill}
                  <select aria-label={t('taille')} {...field('bt2', i, 'ty')}>{E.BS.map((s) => <option key={s} value={s}>{ty(s)}</option>)}</select>
                  <input type="number" min="0" step="1" placeholder={t('qte')} aria-label={t('qte')} {...field('bt2', i, 'q')} />
                  <input type="number" min="0" step="0.01" placeholder={x.cr ? mL : undefined} aria-label={mL} title={mL} {...field('bt2', i, 'm')} />
                  <span className="note" style={{ margin: 0 }}>{t('valFixe')} <Num>{fm(r.val)}</Num> · {g} · {t('effetNet')} <Num>{r.net ? fm(r.net) : '0'}</Num></span>
                  <DelBtn onClick={() => upd((n) => { n.bt2.splice(i, 1); })} />
                </div>
              );
              if (!x.cr) return main;
              return (
                <div key={i} className="vcr">
                  {main}
                  <div className="vcr2">
                    <ClientPicker row={cur.bt2[i]} onPick={(cl, cid) => upd((n) => { n.bt2[i].cl = cl; n.bt2[i].cid = cid; })} />
                    <input type="number" min="0" step="0.01" placeholder={t('avRecu')} aria-label={t('avRecu')} title={t('avRecu')} {...posField(i, 'av')} />
                    <span className="note" style={{ margin: 0 }}>{t('resteCr')} : <b style={{ color: '#C0392B' }}><Num>{fm(r.reste)}</Num></b>{!r.cl && r.reste > 0 ? <> · <span style={{ color: '#C0392B' }}>{t('client')} ?</span></> : null}</span>
                  </div>
                </div>
              );
            }) : <div className="empty">{t('noBt')}</div>}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            {[['achat', 'addBA'], ['vente', 'addBV'], ['venteCr', 'addBVC'], ['don', 'addBDon'], ['echange', 'addBE']].map(([k, l]) => (
              <Btn s key={k} onClick={() => upd((n) => { n.bt2.push(k === 'echange' ? { k: 'echange', o: [0, 0, 0, 0], n: [0, 0, 0, 0] } : k === 'venteCr' ? { k: 'vente', cr: 1, ty: 2, q: '', m: '', av: '', cl: '', cid: '' } : k === 'don' ? { k: 'vente', don: 1, ty: 2, q: '', m: 0, cl: '', cid: '' } : { k, ty: 2, q: '', m: '' }); })}>{t(l)}</Btn>
            ))}
          </div>
          <p className="note">{t('btNote')}</p>
        </section>

        {/* 4. Crédits */}
        <section className="card">
          <h2><span className="n">4</span><span>{t('s4')}</span></h2>
          <div className="rows">
            {cur.credits.length ? cur.credits.map((cr, i) => (
              <div className="row cr" key={i}>
                <ClientPicker row={cur.credits[i]} onPick={(cl, cid) => upd((n) => { n.credits[i].cl = cl; n.credits[i].cid = cid; })} />
                <span className={'pill ' + (cr.k === 'accordé' ? 'pa' : 'pr2')} style={{ justifySelf: 'start' }}>{t(cr.k === 'accordé' ? 'accA' : 'accR')}{E.soldeHint(cr.cl)}</span>
                <select aria-label={t('taille')} value={cr.ty === undefined || cr.ty === '' ? 2 : cr.ty} onChange={(e) => { const v = +e.target.value; upd((n) => { n.credits[i].ty = v; }); }}>{[2, 1, 0, 3, 4].map((j) => <option key={j} value={j}>{E.typL(E.TYPES[j])}</option>)}</select>
                <input type="number" min="0" placeholder={t('qte')} aria-label={t('qte')} value={cr.q || ''} onChange={(e) => { const v = e.target.value; upd((n) => { n.credits[i].q = v; }); }} />
                <input type="number" min="0" step="0.01" placeholder={t('dh')} aria-label={t('dh')} value={cr.dh || ''} onChange={(e) => { const v = e.target.value; upd((n) => { n.credits[i].dh = v; }); }} />
                {cr.k === 'recouvré' && cr.other && (
                  <select aria-label={t('crPour')} title={t('crPour')} value={cr.pour || ''} onChange={(e) => { const v = e.target.value; upd((n) => { n.credits[i].pour = v; }); }} style={{ gridColumn: '1 / -2', justifySelf: 'start', minWidth: 220 }}>
                    <option value="">{t('crPour')} : —</option>
                    {E.getStaff().filter((s) => s.role === 'livreur' && s.actif !== false && s.nom !== cur.livreur).map((s) => <option key={s.id} value={s.nom}>{t('crPour')} : {s.nom}</option>)}
                  </select>
                )}
                <DelBtn onClick={() => upd((n) => { n.credits.splice(i, 1); })} />
              </div>
            )) : <div className="empty">{t('noCr')}</div>}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            <Btn s onClick={() => upd((n) => { n.credits.push({ k: 'accordé', cl: '', q: 0, dh: 0 }); })}>{t('addA')}</Btn>
            <Btn s onClick={() => upd((n) => { n.credits.push({ k: 'recouvré', cl: '', q: 0, dh: 0 }); })}>{t('addR')}</Btn>
            <Btn s onClick={() => upd((n) => { n.credits.push({ k: 'recouvré', cl: '', q: 0, dh: 0, other: 1, pour: '' }); })}>{t('addRO')}</Btn>
            <Btn s onClick={() => upd((n) => { n.vides.push({ k: 'pleine', cl: '', ty: 2, q: 0 }); })}>{t('addVP')}</Btn>
          </div>
        </section>

        {/* 5. Dépenses */}
        <section className="card">
          <h2><span className="n">5</span><span>{t('s5')}</span></h2>
          <div className="rows">
            {cur.depenses.length ? cur.depenses.map((d, i) => (
              <div className="row dpb" key={i}>
                <select aria-label={t('cat')} {...field('depenses', i, 'cat')}>{E.CATS.map((x) => <option key={x} value={x}>{E.catL(x)}</option>)}</select>
                <input placeholder={t('detPh')} aria-label={t('detail')} {...field('depenses', i, 'lib')} />
                <label className="f"><span>DH</span>
                  <input type="number" min="0" step="0.01" aria-label={t('montant')} value={d.m || ''} onChange={(e) => { const v = e.target.value; upd((n) => { n.depenses[i].m = v; }); }} /></label>
                <label className="f"><span>{t('boutL')}</span>
                  <span style={{ display: 'flex', gap: 6 }}>
                    <input type="number" min="0" step="1" aria-label={t('boutL')} value={d.q || ''} style={{ minWidth: 0 }} onChange={(e) => { const v = e.target.value; upd((n) => { n.depenses[i].q = v; }); }} />
                    <select aria-label={t('taille')} value={d.ty ?? 2} style={{ minWidth: 0 }} onChange={(e) => { const v = +e.target.value; upd((n) => { n.depenses[i].ty = v; }); }}>{E.GORD.map((j) => <option key={j} value={j}>{ty(j)}</option>)}</select>
                  </span></label>
                <span className="note dpv" style={{ margin: 0 }}>= <b className="num">{fm(E.depVal(d))}</b>{E.num(d.q) ? <> ({E.num(d.q)} × {fm(E.tarifs.gaz[+d.ty || 0])})</> : null}</span>
                <DelBtn onClick={() => upd((n) => { n.depenses.splice(i, 1); })} />
              </div>
            )) : <div className="empty">{t('noDp')}</div>}
          </div>
          <div style={{ marginTop: 12 }}><Btn s onClick={() => upd((n) => { n.depenses.push({ cat: 'Remises', lib: '', m: 0, q: '', ty: 2 }); })}>{t('addD')}</Btn></div>
          <p className="note">{t('depBNote')}</p>
        </section>

        {/* 6. Vides chez clients */}
        <section className="card">
          <h2><span className="n">6</span><span>{t('s6')}</span></h2>
          <div className="rows">
            {cur.vides.length ? cur.vides.map((v, i) => (
              <div className="row vr" key={i}>
                <ClientPicker row={cur.vides[i]} onPick={(cl, cid) => upd((n) => { n.vides[i].cl = cl; n.vides[i].cid = cid; })} />
                <span className={'pill ' + (v.k === 'recup' ? 'pr2' : v.k === 'pleine' ? 'po' : 'pa')} style={{ justifySelf: 'start' }}>{t(VKL[v.k])}{E.vHint(v.cl)}</span>
                <select aria-label={t('taille')} {...field('vides', i, 'ty')}>{E.VTY.map((j) => <option key={j} value={j}>{ty(j)}</option>)}</select>
                <input type="number" min="0" step="1" placeholder={t('qte')} aria-label={t('qte')} value={v.q || ''} onChange={(e) => { const x = e.target.value; upd((n) => { n.vides[i].q = x; }); }} />
                <DelBtn onClick={() => upd((n) => { n.vides.splice(i, 1); })} />
              </div>
            )) : <div className="empty">{t('noV')}</div>}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            {[['laisse', 'addVL'], ['recup', 'addVR'], ['pleine', 'addVP']].map(([k, l]) => (
              <Btn s key={k} onClick={() => upd((n) => { n.vides.push({ k, cl: '', ty: 2, q: 0 }); })}>{t(l)}</Btn>
            ))}
          </div>
          <p className="note">{t('infoNote')}</p>
        </section>

        {/* 7. Étrangers */}
        <section className="card">
          <h2><span className="n">7</span><span>{t('s7')}</span></h2>
          <div className="rows">
            {cur.etr.length ? cur.etr.map((x, i) => (
              <div className="row er" key={i}>
                <select aria-label={t('marque')} {...field('etr', i, 'br')}>{E.BRANDS.map((b, j) => <option key={j} value={j}>{E.brL(j)}</option>)}</select>
                <select aria-label={t('taille')} {...field('etr', i, 'sz')}>{E.ESZ.map((z, j) => <option key={j} value={j}>{E.szL(j)}</option>)}</select>
                <input type="number" min="0" step="1" placeholder={t('qte')} aria-label={t('qte')} value={x.q || ''} onChange={(e) => { const v = e.target.value; upd((n) => { n.etr[i].q = v; }); }} />
                <input type="number" min="0" step="0.01" placeholder={t('montRecu')} aria-label={t('montRecu')} title={t('montRecu')} value={x.m || ''} onChange={(e) => { const v = e.target.value; upd((n) => { n.etr[i].m = v; }); }} />
                <DelBtn onClick={() => upd((n) => { n.etr.splice(i, 1); })} />
              </div>
            )) : <div className="empty">{t('noE')}</div>}
          </div>
          <div style={{ marginTop: 12 }}><Btn s onClick={() => upd((n) => { n.etr.push({ br: 1, sz: 0, q: 0, m: 0 }); })}>{t('addE')}</Btn></div>
          <p className="note">{t('etrMNote')}</p>
        </section>

        {/* 8. Fer9 */}
        <section className="card">
          <h2><span className="n">8</span><span>{t('s8')}</span></h2>
          <div className="rows">
            {cur.fer9.length ? cur.fer9.map((x, i) => (
              <div className="row fr" key={i}>
                <ClientPicker row={cur.fer9[i]} onPick={(cl, cid) => upd((n) => { n.fer9[i].cl = cl; n.fer9[i].cid = cid; })} />
                <input placeholder={t('motif')} aria-label={t('motif')} {...field('fer9', i, 'mo')} />
                <input type="number" min="0" step="0.01" placeholder={t('montF9')} aria-label={t('montF9')} title={t('montF9')}
                  value={x.m !== undefined && x.m !== null ? x.m : (E.f9m(x) || '')}
                  onChange={(e) => { const v = e.target.value; upd((n) => { n.fer9[i].m = v; }); }} />
                <DelBtn onClick={() => upd((n) => { n.fer9.splice(i, 1); })} />
              </div>
            )) : <div className="empty">{t('noF9')}</div>}
          </div>
          <div style={{ marginTop: 12 }}><Btn s onClick={() => upd((n) => { n.fer9.push({ cl: '', mo: '', m: '' }); })}>{t('addF9')}</Btn></div>
          <p className="note">{t('f9Note')}</p>
        </section>

        {/* 9. L3amer : caché (remplacé par les ventes de bouteilles) ; visible seulement pour une ancienne tournée qui en contient */}
        {cur.amer.length > 0 && (<section className="card">
          <h2><span className="n">9</span><span>{t('s9')}</span></h2>
          <div className="rows">
            {cur.amer.length ? cur.amer.map((x, i) => {
              const m = num(x.q) * num(x.pu), g = num(x.q) * (E.tarifs.gaz[+x.ty] || 0);
              return (
                <div className="row amr" key={i}>
                  <ClientPicker row={cur.amer[i]} onPick={(cl, cid) => upd((n) => { n.amer[i].cl = cl; n.amer[i].cid = cid; })} />
                  <select aria-label={t('taille')} {...field('amer', i, 'ty')}>{E.TYPES.map((tp, j) => <option key={j} value={j}>{ty(j)}</option>)}</select>
                  <input type="number" min="0" step="1" placeholder={t('qte')} aria-label={t('qte')} value={x.q || ''} onChange={(e) => { const v = e.target.value; upd((n) => { n.amer[i].q = v; }); }} />
                  <input type="number" min="0" step="0.01" placeholder={t('prixAM')} aria-label={t('prixAM')} title={t('prixAM')} value={x.pu || ''} onChange={(e) => { const v = e.target.value; upd((n) => { n.amer[i].pu = v; }); }} />
                  <span className="note" style={{ margin: 0 }}><b><Num>{fm(m)}</Num></b> · {t('dontGaz')} <Num>{fm(g)}</Num> · {t('ajoute')} <b style={{ color: gainColor(m - g) }}><Num>{fm(m - g)}</Num></b></span>
                  <DelBtn onClick={() => upd((n) => { n.amer.splice(i, 1); })} />
                </div>
              );
            }) : <div className="empty">{t('noAM')}</div>}
          </div>
          <div style={{ marginTop: 12 }}><Btn s onClick={() => upd((n) => { n.amer.push({ cl: '', ty: 2, q: 1, pu: 0 }); })}>{t('addAM')}</Btn></div>
          <p className="note">{t('amNote')}</p>
        </section>)}
      </div>

      {/* Récapitulatif */}
      <aside className="rec" aria-label={t('recap')}>
        <div className="ring" aria-hidden="true"></div>
        <small>{t('net')}</small>
        <div className="big num" id="net">{fm(c.net)} DH</div>
        <small style={{ display: 'block', marginBottom: 14 }}>{cur.camion} · {cur.livreur === '—' ? t('noLiv') : cur.livreur} · {E.dfr(cur.date)}</small>
        <div>{E.RLs(c).map((l) => <div className="li" key={l[1]}><span>{t(l[0])}</span><b><Num>{fm(c[l[1]])}</Num></b></div>)}</div>
        <div style={{ marginTop: 8, fontSize: 13, opacity: 0.85 }}>
          <div className="li"><span>{t('rStock')}</span><b><Num>{t('stPl') + ' ' + sum5(ts.pl) + ' · ' + t('stVi') + ' ' + (sum5(ts.vi) > 0 ? '+' : '') + sum5(ts.vi) + ' · ' + t('stDf') + ' +' + sum5(ts.df)}</Num></b></div>
          {bv2.length > 0 && <div className="li"><span>{t('rInfoBt')}</span><b><Num>{bv2.reduce((a, x) => a + x.q, 0) + ' · ' + fm(bv2.reduce((a, x) => a + x.m, 0)) + ' / ' + fm(bv2.reduce((a, x) => a + x.val, 0))}</Num></b></div>}
          {be2.length > 0 && <div className="li"><span>{t('rInfoBe')}</span><b><Num>{fm(be2.reduce((a, x) => a + x.gain, 0))}</Num></b></div>}
          <div className="li"><span>{t('rInfoV')}</span><b><Num>{vo + ' / ' + vr}</Num></b></div>
          <div className="li"><span>{t('rInfoE')}</span><b><Num>{en}</Num></b></div>
          <small>{t('infoNote')}</small>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 16, alignItems: 'end' }}>
          {['vEsp', 'vPie', 'vChq', 'vVir'].map((k) => {
            const locked = (k === 'vChq' && (cur.chqs || []).length > 0) || (k === 'vVir' && (cur.virs || []).length > 0);
            return (
              <label className="f" key={k}><span>{t(k)}</span>
                <input type="number" min="0" step="0.01" value={cur[k] || ''} readOnly={locked} title={locked ? t('bilT') : undefined}
                  onChange={(e) => { const v = e.target.value; upd((n) => { n[k] = v; }); }} /></label>
            );
          })}
        </div>
        <div className="li enc"><span>{t('totEncF')}</span><b className="num">{fm(c.verse)} DH</b></div>
        <button className="btn s" type="button" style={{ width: '100%', marginTop: 10 }} onClick={() => setBil(!bil)}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>{!bil && <Icon name="calc" size={17} />}{bil ? t('fermer') : t('bilT')}</span></button>
        {bil && <Billetage cur={cur} upd={upd} />}
        <div className={'ecart ' + (ok ? 'ok' : 'ko')} id="ecart">
          {ok ? <><span>{t('okC')}</span><Num>0,00</Num></> : <><span>{t(c.ecart < 0 ? 'manque' : 'exces')}</span><Num>{fm(Math.abs(c.ecart)) + ' DH'}</Num></>}
        </div>
        {badCli.length > 0 && <p className="warn" style={{ marginTop: 12 }}>{t('saveBlocked') + badCli.join(', ')}</p>}
        <button className="btn p" type="button" id="bSave" style={{ width: '100%', marginTop: 14 }} onClick={save} disabled={badCli.length > 0}>{t('save')}</button>
        <button className="btn o" type="button" id="bPrint" style={{ width: '100%', marginTop: 10 }} onClick={() => E.openBon(cur)}>{t('print')}</button>
      </aside>

      {/* barre fixe sur téléphone */}
      <div className="mbar" role="region" aria-label={t('net')}>
        <div><small>{t('net')}</small><b className="num">{fm(c.net)}</b></div>
        <div className={ok ? 'okc' : 'koc'}><small>{ok ? t('okC') : t(c.ecart < 0 ? 'manque' : 'exces')}</small><b className="num">{fm(Math.abs(c.ecart))}</b></div>
        <button className="btn p" type="button" onClick={save} disabled={badCli.length > 0}>{t('saveL')}</button>
      </div>

      {/* Journal du jour */}
      <section className="card" style={{ gridColumn: '1/-1' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
          <h2><span>{t('journal')}</span> <span className="num">{E.dfr(cur.date)}</span></h2>
          <span style={{ color: 'var(--mute)', fontSize: 13 }}>{t('jHint')}</span>
        </div>
        <div className="scroll"><table className="jr">
          <thead><tr><th>{t('camion')}</th><th className="l">{t('livreur')}</th><th>{t('ventes')}</th><th>{t('depenses')}</th><th>{t('soldeCr')}</th><th>{t('net')}</th><th>{t('verse')}</th><th>{t('ecart')}</th><th></th></tr></thead>
          <tbody>
            {day.length ? day.map((x) => {
              const cc = E.calc(x);
              J.g += cc.gaz; J.d += cc.dep; J.c += cc.cr - cc.ca; J.n += cc.net; J.v += cc.verse; J.e += cc.ecart;
              return (
                <tr key={x.id} onClick={() => { setCur(clone(x)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                  <td>{x.camion}</td><td className="l">{x.livreur}</td><td><Num>{fm(cc.gaz)}</Num></td><td><Num>{fm(cc.dep)}</Num></td>
                  <td><Num>{fm(cc.cr - cc.ca)}</Num></td><td><b><Num>{fm(cc.net)}</Num></b></td><td><Num>{fm(cc.verse)}</Num></td>
                  <td style={{ color: Math.abs(cc.ecart) < 0.01 ? 'var(--green)' : 'var(--redt)' }}><Num>{fm(cc.ecart)}</Num></td>
                  <td>
                    <button className="pr" type="button" aria-label={t('print')} onClick={(e) => { e.stopPropagation(); E.openBon(x); }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z" /></svg>
                    </button>
                    <DelBtn onClick={(e) => { e.stopPropagation(); if (window.confirm(t('confDel'))) { E.deleteTour(x.id); E.toast(t('tDel')); } }} />
                  </td>
                </tr>
              );
            }) : <EmptyRow cols={9} text={t('noJ')} />}
          </tbody>
          <tfoot><tr><td>{t('totEnc')}</td><td></td><td><Num>{fm(J.g)}</Num></td><td><Num>{fm(J.d)}</Num></td><td><Num>{fm(J.c)}</Num></td><td><Num>{fm(J.n)}</Num></td><td><Num>{fm(J.v)}</Num></td><td><Num>{fm(J.e)}</Num></td><td></td></tr></tfoot>
        </table></div>
        <p className="note">{t('exNote')}</p>
      </section>
    </div>
  );
}
