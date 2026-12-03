import { useState } from 'react';
import * as E from '../engine/engine.js';
import GardPanel from '../components/GardPanel.jsx';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, Count, useForce, gainColor } from '../components/ui.jsx';

const today = () => new Date().toISOString().slice(0, 10);
const blankOp = () => ({ date: today(), recu: ['', '', ''], lignes: [], regl: 'bout', paye: '', nousPayons: '', note: '' });
const SZ = [0, 1, 2];

/* phrase du solde : « il nous doit… » / « nous lui devons… » */
const phB = (b) => (b.some((v) => v) ? b.map((v, i) => (v ? `${v > 0 ? t('bOweHim') : t('bOweUs')} ${Math.abs(v)} × ${E.szL(i)}` : '')).filter(Boolean).join(' · ') : t('bQuit'));
const phM = (m) => (Math.abs(m) < 0.01 ? t('bQuit') : `${m > 0 ? t('bOweHim') : t('bOweUs')} ${fm(Math.abs(m))} DH`);
const colB = (v) => ({ color: v > 0 ? 'var(--redt)' : v < 0 ? 'var(--green)' : 'inherit' });

function OpForm({ part, onSaved }) {
  const [f, setF] = useState(blankOp);
  const [err, setErr] = useState('');
  const vente = f.regl === 'arg';
  const prixOf = (l) => (l.prix !== '' ? E.num(l.prix) : E.pPrix(part, +l.br, +l.sz));
  const eff = { b: [0, 0, 0], m: 0 };
  f.recu.forEach((q, i) => { eff.b[i] -= E.num(q); });
  f.lignes.forEach((l) => { const q = E.num(l.q); if (!vente) { eff.b[+l.sz] += q; eff.m -= q * prixOf(l); } else eff.m += q * prixOf(l); });
  eff.m += -E.num(f.paye) + E.num(f.nousPayons);
  const setL = (i, k, v) => setF({ ...f, lignes: f.lignes.map((l, j) => (j === i ? { ...l, [k]: v } : l)) });
  const save = () => {
    const n = E.addEtrOp({ ...f, part, lignes: f.lignes.map((l) => ({ ...l, prix: prixOf(l) })) });
    if (!n) return setErr(t('noOp'));
    E.toast(t('opSavedE')); setF({ ...blankOp(), date: f.date }); setErr(''); onSaved();
  };
  return (
    <section className="card">
      <h2>{t('opVisite')} — {E.pName(part)}</h2>
      <label className="f" style={{ maxWidth: 220 }}><span>{t('date')}</span><input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>

      <div className="note" style={{ margin: '14px 0 6px', fontWeight: 700 }}>1. {t('recuNos')}</div>
      <div className="frm" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))', maxWidth: 520 }}>
        {SZ.map((i) => (
          <label className="f" key={i}><span>{E.szL(i)}</span>
            <input type="number" min="0" step="1" inputMode="numeric" value={f.recu[i]} onChange={(e) => { const r = f.recu.slice(); r[i] = e.target.value; setF({ ...f, recu: r }); }} /></label>
        ))}
      </div>

      <div className="note" style={{ margin: '16px 0 6px', fontWeight: 700 }}>2. {t('donEtr')}</div>
      {f.lignes.map((l, i) => {
        const st = E.stockOf(+l.br, +l.sz), over = E.num(l.q) > st;
        return (
          <div className="frm" key={i} style={{ gridTemplateColumns: 'minmax(0,2fr) repeat(3,minmax(0,1fr)) 36px', alignItems: 'end', marginBottom: 6 }}>
            <label className="f"><span>{t('marque')}</span>
              <select value={l.br} onChange={(e) => setL(i, 'br', e.target.value)}>{E.BRANDS.map((b, j) => j > 0 && <option key={j} value={j}>{E.brL(j)}</option>)}</select></label>
            <label className="f"><span>{t('taille')}</span>
              <select value={l.sz} onChange={(e) => setL(i, 'sz', e.target.value)}>{SZ.map((j) => <option key={j} value={j}>{E.szL(j)}</option>)}</select></label>
            <label className="f"><span>{t('qte')} <small style={{ color: over ? 'var(--redt)' : 'var(--mute)' }}>({t('stock')} {st})</small></span>
              <input type="number" min="0" step="1" inputMode="numeric" value={l.q} onChange={(e) => setL(i, 'q', e.target.value)} aria-invalid={over} /></label>
            <label className="f"><span>{t('prixU')}</span>
              <input type="number" min="0" step="0.01" value={l.prix} placeholder={fm(E.pPrix(part, +l.br, +l.sz))} onChange={(e) => setL(i, 'prix', e.target.value)} /></label>
            <button type="button" className="x" aria-label="×" onClick={() => setF({ ...f, lignes: f.lignes.filter((_, j) => j !== i) })}>×</button>
            {over && <span className="warn" style={{ gridColumn: '1/-1', margin: 0 }}>{t('stockWarn').replace('{n}', st)}</span>}
          </div>
        );
      })}
      <Btn s onClick={() => setF({ ...f, lignes: [...f.lignes, { br: 1, sz: 0, q: '', prix: '' }] })}>{t('addLigneE')}</Btn>
      {f.lignes.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <span className="note" style={{ margin: '0 0 6px', display: 'block' }}>{t('enEchDe')} :</span>
          <div className="seg" role="group">
            <button type="button" aria-pressed={!vente} onClick={() => setF({ ...f, regl: 'bout' })}>{t('regBout')}</button>
            <button type="button" aria-pressed={vente} onClick={() => setF({ ...f, regl: 'arg' })}>{t('regArg')}</button>
          </div>
        </div>
      )}

      <div className="note" style={{ margin: '16px 0 6px', fontWeight: 700 }}>3. {t('argentL')}</div>
      <div className="frm" style={{ maxWidth: 520 }}>
        <label className="f"><span>{t('ilPaieDH')}</span><input type="number" min="0" step="0.01" value={f.paye} onChange={(e) => setF({ ...f, paye: e.target.value.replace(/-/g, '') })} /></label>
        <label className="f"><span>{t('nousPayDH')}</span><input type="number" min="0" step="0.01" value={f.nousPayons} onChange={(e) => setF({ ...f, nousPayons: e.target.value.replace(/-/g, '') })} /></label>
      </div>
      <label className="f" style={{ marginTop: 10 }}><span>{t('noteL')}</span><input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>

      <div className="depsum">
        <span>{t('apercuOp')} — {t('soldeBout')} : <b>{SZ.map((i) => (eff.b[i] ? `${eff.b[i] > 0 ? '+' : ''}${eff.b[i]} × ${E.szL(i)}` : '')).filter(Boolean).join(' · ') || '0'}</b></span>
        <span>{t('soldeArg')} : <b className="num">{phM(eff.m)}</b></span>
      </div>
      {err && <p className="warn">{err}</p>}
      <Btn p onClick={save} style={{ marginTop: 12, minWidth: 220 }}>{t('saveL')}</Btn>
    </section>
  );
}

function ReglForm({ part, bal, onSaved }) {
  const [f, setF] = useState({ date: today(), sz: 0, q: '', prix: '' });
  const save = () => {
    const q = Math.trunc(E.num(f.q));
    if (!q) return;
    E.addEtrOp({ part, date: f.date, regls: [{ sz: f.sz, q, prix: f.prix !== '' ? E.num(f.prix) : E.pPrix(part, 1, +f.sz) }] });
    E.toast(t('opSavedE')); setF({ ...f, q: '', prix: '' }); onSaved();
  };
  return (
    <section className="card">
      <h2>{t('reglT')}</h2>
      <div className="frm" style={{ alignItems: 'end' }}>
        <label className="f"><span>{t('date')}</span><input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        <label className="f"><span>{t('taille')}</span>
          <select value={f.sz} onChange={(e) => setF({ ...f, sz: +e.target.value })}>{SZ.map((j) => <option key={j} value={j}>{E.szL(j)} ({phB(SZ.map((k) => (k === j ? bal[j] : 0)))})</option>)}</select></label>
        <label className="f"><span>{t('qte')} (±)</span><input type="number" step="1" value={f.q} placeholder={String(bal[f.sz] || 0)} onChange={(e) => setF({ ...f, q: e.target.value })} /></label>
        <label className="f"><span>{t('prixU')}</span><input type="number" min="0" step="0.01" value={f.prix} placeholder={fm(E.pPrix(part, 1, +f.sz))} onChange={(e) => setF({ ...f, prix: e.target.value })} /></label>
        <Btn p onClick={save}>{t('saveL')}</Btn>
      </div>
      <p className="note">{t('reglNote')}</p>
    </section>
  );
}

export default function Etrangers() {
  const force = useForce();
  const [newP, setNewP] = useState('');
  const EF = E.EF;
  const partners = E.getPartners();
  if (!partners.some((p) => p.id === EF.part)) EF.part = (partners[0] || {}).id || '';
  const set = (k, v) => { if (v !== '') { EF[k] = v; force(); } };
  const R = E.pAcc(EF.part, EF), all = E.pAcc(EF.part), pl = E.perLab(EF);
  const p = partners.find((x) => x.id === EF.part) || { prix: {} };
  const Rr = E.eRent(EF, EF.part);
  const rt = Rr.reduce((a, o) => ({ q: a.q + o.q, m: a.m + o.m, c: a.c + o.cout, g: a.g + o.gain }), { q: 0, m: 0, c: 0, g: 0 });
  const S = E.eStock();
  const opL = (e) => (e.k === 'sortie' ? t(E.eIsVente(e) ? 'eVenS' : 'eEchS') : e.k === 'avance' ? (E.eNous(e) ? (e.src === 'excel' && !e.date ? t('stA') : t('eNousPay')) : t('eIlPaie')) : e.k === 'entree' ? t('recuNosS') : t(E.EKL[e.k]));
  const det = (e) => (e.k === 'avance' ? (e.note || '') : e.k === 'entree' ? `${e.q} × ${E.szL(e.sz)} · ${E.brL(0)}` : e.k === 'regl' ? `${e.q} × ${E.szL(e.sz)} · ${fm(e.prix)}` : `${e.q} × ${E.brL(e.br)} ${E.szL(e.sz)}${E.num(e.prix) ? ' · ' + fm(e.prix) : ''}`);
  const sg = (v) => (v ? (v > 0 ? '+' : '') + v : '');
  const P = { per: EF.per, jour: EF.jour, mois: EF.mois, annee: EF.annee };

  return (
    <div className="wrap2">
      <GardPanel only={['ech']} />
      <section className="card">
        <div className="fbar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13, color: 'var(--mute)', fontWeight: 600, flex: '2 1 300px' }}>
            <span>{t('partenaires')}</span>
            <div className="seg" role="group" style={{ flexWrap: 'wrap' }}>
              {partners.map((x) => <button key={x.id} type="button" aria-pressed={x.id === EF.part} onClick={() => set('part', x.id)}>{x.id.toUpperCase()} · {x.name}</button>)}
            </div>
          </div>
          <label className="f"><span>{t('newP')}</span><input autoComplete="off" value={newP} onChange={(e) => setNewP(e.target.value)} /></label>
          <Btn onClick={() => { if (E.addPartner(newP)) { setNewP(''); const L = E.getPartners(); EF.part = L[L.length - 1].id; force(); } }}>{t('addP')}</Btn>
        </div>
        <p className="note">{t('etNote2')}</p>
      </section>

      <div className="kpis">
        <Kpi label={t('partID')} value={String(EF.part).toUpperCase()} small={E.pName(EF.part)} />
        <Kpi label={t('soldeBout')} value={phB(all.bal)} size={17} color={all.bal.some((v) => v > 0) ? 'var(--redt)' : 'var(--green)'} />
        <Kpi label={t('soldeArg')} value={phM(all.reste)} size={19} color={all.reste > 0.009 ? 'var(--redt)' : 'var(--green)'} />
        <Kpi dark label={t('eVenS') + ' + ' + t('eEchS') + ' · ' + pl} value={fm(R.mont) + ' DH'} small={<>{t('eIlPaie')} <Num>{fm(R.av)}</Num> · {t('eNousPay')} <Num>{fm(R.paye)}</Num></>} />
      </div>

      {EF.part && <OpForm key={EF.part} part={EF.part} onSaved={force} />}
      {EF.part && <ReglForm key={'r' + EF.part} part={EF.part} bal={all.bal} onSaved={force} />}

      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'end' }}>
          <h2 style={{ margin: 0 }}><span>{t('releveP')}</span> <Count n={R.rows.length} /></h2>
          <div className="fbar" style={{ margin: 0 }}>
            <label className="f"><span>{t('periode')}</span>
              <select value={EF.per} onChange={(e) => { if (e.target.value === 'jour' && !EF.jourSet) { EF.jour = today(); EF.jourSet = 1; } set('per', e.target.value); }}>
                <option value="tout">{t('tout')}</option><option value="jour">{t('jour')}</option><option value="mois">{t('mois')}</option><option value="annee">{t('annee')}</option>
              </select></label>
            {EF.per === 'jour' && <label className="f"><span>{t('jour')}</span><input type="date" value={EF.jour} onChange={(e) => set('jour', e.target.value)} /></label>}
            {EF.per === 'mois' && <label className="f"><span>{t('mois')}</span><input type="month" value={EF.mois} onChange={(e) => set('mois', e.target.value)} /></label>}
            {EF.per === 'annee' && <label className="f"><span>{t('annee')}</span><input type="number" min="2000" max="2100" step="1" value={EF.annee} onChange={(e) => set('annee', e.target.value)} /></label>}
            <Btn p onClick={() => E.openRp('etr', { type: 'part', part: EF.part, ...P })}>{t('epBtn')}</Btn>
            <Btn onClick={() => E.exportECsv()}>{t('csv')}</Btn>
          </div>
        </div>
        <div className="scroll" style={{ marginTop: 12 }}><table>
          <thead>
            <tr><th className="l" rowSpan={2}>{t('date')}</th><th className="l" rowSpan={2}>{t('opL')}</th><th className="l" rowSpan={2}>{t('detail')}</th>
              <th colSpan={3}>{t('soldeBout')} (±)</th><th rowSpan={2}>{t('argentL')}</th><th colSpan={3}>{t('apres')}</th><th rowSpan={2}>{t('apres')} DH</th><th rowSpan={2}></th></tr>
            <tr>{SZ.map((i) => <th key={'a' + i}>{E.szL(i)}</th>)}{SZ.map((i) => <th key={'b' + i}>{E.szL(i)}</th>)}</tr>
          </thead>
          <tbody>
            {EF.per !== 'tout' && (
              <tr><td></td><td className="l"><i>{t('soldeAvant')}</i></td><td></td><td></td><td></td><td></td><td></td>
                {SZ.map((i) => <td key={i}><b style={colB(R.open.b[i])}><Num>{R.open.b[i]}</Num></b></td>)}<td><b><Num>{fm(R.open.m)}</Num></b></td><td></td></tr>
            )}
            {R.rows.length ? R.rows.slice(0, 500).map((e) => (
              <tr key={e.id}>
                <td className="l">{e.date ? <Num>{E.dfr(e.date)}</Num> : '—'}</td>
                <td className="l"><Pill cls={e.k === 'entree' ? 'pr2' : e.k === 'sortie' ? 'pa' : 'po'}>{opL(e)}</Pill></td>
                <td className="l">{det(e)}</td>
                {SZ.map((i) => <td key={i}><Num>{sg(e.eb[i])}</Num></td>)}
                <td><Num>{e.em ? (e.em > 0 ? '+' : '') + fm(e.em) : ''}</Num></td>
                {SZ.map((i) => <td key={'r' + i}><b style={colB(e.rb[i])}><Num>{e.rb[i]}</Num></b></td>)}
                <td><b style={{ color: e.rm > 0.009 ? 'var(--redt)' : e.rm < -0.009 ? 'var(--green)' : 'inherit' }}><Num>{fm(e.rm)}</Num></b></td>
                <td>{e.src !== 'tournee' && <button className="x" type="button" aria-label={t('delMv')} onClick={() => { if (window.confirm(t('delMv') + ' ?')) { E.delEt(e.id); force(); } }}>×</button>}</td>
              </tr>
            )) : <EmptyRow cols={12} text={t('noEMv')} />}
          </tbody>
        </table></div>
        <p className="note">{t('eBalNote2')}</p>
      </section>

      <div className="cols2">
        <section className="card"><h2>{t('stockT')}</h2>
          <div className="scroll"><table>
            <thead><tr><th>{t('marque')}</th><th>{t('taille')}</th><th>{t('recuT')}</th><th>{t('donneT')}</th><th>{t('invAdj')}</th><th>{t('stock')}</th></tr></thead>
            <tbody>
              {S.length ? S.map((o) => (
                <tr key={o.br + '|' + o.sz}><td>{E.brL(o.br)}</td><td>{E.szL(o.sz)}</td><td><Num>{o.rec}</Num></td><td><Num>{o.don}</Num></td><td><Num>{o.inv}</Num></td>
                  <td><b style={{ color: o.stock < 0 ? 'var(--redt)' : 'inherit' }}><Num>{o.stock}</Num></b></td></tr>
              )) : <EmptyRow cols={6} />}
            </tbody>
          </table></div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            <Btn s onClick={() => E.openEt('inventaire')}>{t('eInv')}</Btn>
            <Btn s onClick={() => E.openRp('etr', { type: 'stock', part: EF.part, ...P })}>{t('epBtn')}</Btn>
          </div>
          <p className="note">{t('stockNote')}</p>
        </section>
        <section className="card"><h2>{t('prixGrid')} — {E.pName(EF.part)}</h2>
          <div className="scroll"><table>
            <thead><tr><th>{t('marque')}</th>{E.ESZ.map((z) => <th key={z}>{z}</th>)}</tr></thead>
            <tbody>
              {E.BRANDS.map((b, i) => (
                <tr key={i}><td>{E.brL(i)}</td>
                  {E.ESZ.map((z, j) => (
                    <td key={j}><input type="number" min="0" step="0.01" aria-label={E.brL(i) + ' ' + z} key={EF.part + i + j}
                      defaultValue={p.prix[i + '|' + j] ?? ''}
                      onChange={(e) => { const n = E.num(e.target.value); if (e.target.value === '' || n <= 0) delete p.prix[i + '|' + j]; else p.prix[i + '|' + j] = n; E.savePartners(); }} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table></div>
        </section>
      </div>

      <section className="card"><h2>{t('rentT')}</h2>
        <div className="scroll"><table>
          <thead><tr><th>{t('marque')}</th><th>{t('taille')}</th><th>{t('qte')}</th><th>{t('encaisse')}</th><th>{t('moyB')}</th><th>{t('prixU')} ({E.pName(EF.part)})</th><th>{t('coutP')}</th><th>{t('marge')}</th></tr></thead>
          <tbody>
            {Rr.length ? Rr.map((o) => (
              <tr key={o.br + '|' + o.sz}>
                <td>{E.brL(o.br)}</td><td>{E.szL(o.sz)}</td><td><Num>{o.q}</Num></td><td><Num>{fm(o.m)}</Num></td><td><Num>{fm(o.moy)}</Num></td>
                <td>{o.pu ? <Num>{fm(o.pu)}</Num> : <Pill cls="po">{t('sansPrix')}</Pill>}</td>
                <td><Num>{fm(o.cout)}</Num></td><td><b style={{ color: gainColor(o.gain) }}><Num>{(o.gain >= 0 ? '+' : '') + fm(o.gain)}</Num></b></td>
              </tr>
            )) : <EmptyRow cols={8} />}
            <tr><td><b>{t('total')}</b></td><td></td><td><b><Num>{rt.q}</Num></b></td><td><b><Num>{fm(rt.m)}</Num></b></td><td></td><td></td><td><b><Num>{fm(rt.c)}</Num></b></td><td><b style={{ color: gainColor(rt.g) }}><Num>{(rt.g >= 0 ? '+' : '') + fm(rt.g)}</Num></b></td></tr>
          </tbody>
        </table></div>
        <div style={{ marginTop: 10 }}><Btn s onClick={() => E.openRp('etr', { type: 'rent', part: EF.part, ...P })}>{t('repRent')}</Btn></div>
        <p className="note">{t('rentNote')}</p>
      </section>
    </div>
  );
}
