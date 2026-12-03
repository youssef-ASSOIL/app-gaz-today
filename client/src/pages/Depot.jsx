import { useState } from 'react';
import * as E from '../engine/engine.js';
import GardPanel from '../components/GardPanel.jsx';
import { t, fm, Num, Kpi, Btn, Pill, EmptyRow, Count, PeriodFilter, useForce, signed } from '../components/ui.jsx';
import ClientPicker from '../components/ClientPicker.jsx';
import { FactureDialog, factOfDep, isFacturable, printFacture, pdfFacture, createFacture, clientInfo, factClients } from '../components/Facture.jsx';

const today = () => new Date().toISOString().slice(0, 10);
const P = { per: 'jour', jour: today(), mois: today().slice(0, 7), annee: today().slice(0, 4), k: 'Tous' };
const inP = (d) => P.per === 'tout' || (P.per === 'jour' ? d === P.jour : P.per === 'mois' ? String(d).startsWith(P.mois) : String(d).startsWith(P.annee));
const KCLS = { recharge: 'pr2', complete: 'pr2', achatVi: 'pa', achatPl: 'pa', echange: 'po' };
const blankOp = () => ({ k: 'recharge', ty: 2, q: '1', pu: '', m: '', o: ['', '', ''], n: ['', '', ''], client: '', cid: '', mode: 'esp', par: '', note: '', date: today() });

function OpForm({ onSaved, onFacture }) {
  const [f, setF] = useState(blankOp);
  const [mkFac, setMkFac] = useState(false);
  const [fc, setFc] = useState({ nom: '', ice: '', adr: '', tel: '', tvaP: '10' });
  const setFcNom = (v) => { const k = clientInfo(v); setFc(k ? { nom: v, ice: k.ice || '', adr: k.adr || '', tel: k.tel || '', tvaP: k.tvaP !== undefined ? String(k.tvaP) : '10' } : { ...fc, nom: v }); };
  const [err, setErr] = useState('');
  const ech = f.k === 'echange';
  const pu = f.pu !== '' ? E.num(f.pu) : E.depDefPU(f.k, +f.ty);
  const montant = ech ? E.num(f.m) : (f.m !== '' ? E.num(f.m) : Math.round(pu * E.num(f.q) * 100) / 100);
  const fx = E.depEffect({ ...f, m: montant });
  const ty = (i) => E.typL(E.TYPES[i]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value, ...(k === 'q' || k === 'pu' || k === 'ty' || k === 'k' ? { m: '' } : {}) });
  const save = () => {
    if (!ech && !(E.num(f.q) > 0)) { setErr(t('qteReq')); return; }
    if (ech && ![...f.o, ...f.n].some((v) => E.num(v) > 0)) { setErr(t('qteReq')); return; }
    if (mkFac && !fc.nom.trim()) { setErr('Facture : nom du client / société obligatoire'); return; }
    const x = E.addDep({ ...f, pu, m: montant, client: mkFac && !f.client ? fc.nom.trim() : f.client });
    if (mkFac && isFacturable(x)) {
      const r = createFacture([x], { date: x.date, mode: x.mode, client: { nom: fc.nom, ice: fc.ice, adr: fc.adr, tel: fc.tel }, tvaP: fc.tvaP });
      if (typeof r === 'string') { setErr(r); onFacture([x]); } else E.toast('Facture ' + r.num + ' créée');
    }
    E.toast(t('opSaved'));
    setF({ ...blankOp(), k: f.k, ty: f.ty, mode: f.mode, par: f.par, date: f.date });
    setErr(''); onSaved();
  };
  const effect = E.T5.filter((i) => fx.pl[i] || fx.vi[i]).map((i) => ty(i) + ' : ' + [fx.pl[i] ? t('stPl') + ' ' + signed(fx.pl[i]).replace(',00', '') : '', fx.vi[i] ? t('stVi') + ' ' + signed(fx.vi[i]).replace(',00', '') : ''].filter(Boolean).join(' · ')).join(' — ') || '—';

  return (
    <section className="card">
      <h2>{t('depNew')}</h2>
      <div className="seg" role="group" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
        {E.DEPK.map((k) => <button key={k} type="button" aria-pressed={f.k === k} onClick={() => setF({ ...f, k, m: '', pu: '' })}>{t('dk_' + k)}</button>)}
      </div>
      <div className="frm">
        <label className="f"><span>{t('date')}</span><input type="date" value={f.date} onChange={set('date')} /></label>
        {!ech && <>
          <label className="f"><span>{t('taille')}</span>
            <select value={f.ty} onChange={set('ty')}>{E.GORD.map((i) => <option key={i} value={i}>{ty(i)}</option>)}</select></label>
          <label className="f"><span>{t('qte')}</span><input type="number" min="0" step="1" inputMode="numeric" value={f.q} onChange={set('q')} /></label>
          <label className="f"><span>{t('puL')}</span><input type="number" min="0" step="0.01" inputMode="decimal" value={f.pu} placeholder={fm(E.depDefPU(f.k, +f.ty))} onChange={set('pu')} /></label>
        </>}
        <label className="f"><span>{ech ? t('suppCli') : t('montant') + ' (DH)'}</span>
          <input type="number" min="0" step="0.01" inputMode="decimal" value={f.m} placeholder={ech ? '0' : fm(montant)} onChange={(e) => setF({ ...f, m: e.target.value.replace(/-/g, '') })} /></label>
        <label className="f"><span>{t('modePay')}</span>
          <select value={f.mode} onChange={set('mode')}>{E.DEP_MODES.map((m) => <option key={m} value={m}>{t('mp_' + m)}</option>)}</select></label>
        <div className="f" style={{ gridColumn: 'span 2' }}><span>{t('client')}</span>
          <ClientPicker row={{ cl: f.client, cid: f.cid }} onPick={(cl, cid) => setF((x) => ({ ...x, client: cl, cid }))} /></div>
        <label className="f"><span>{t('parL')}</span>
          <select value={f.par} onChange={set('par')}><option value="">—</option>{E.getStaff().filter((s) => s.actif !== false).map((s) => <option key={s.id} value={s.nom}>{s.id} · {s.nom}</option>)}</select></label>
        <label className="f"><span>{t('noteL2')}</span><input value={f.note} onChange={set('note')} /></label>
      </div>
      {ech && (
        <div className="cols2" style={{ marginTop: 12 }}>
          {[['o', 'recuCli'], ['n', 'donneCli']].map(([key, lab]) => (
            <div key={key}><div className="note" style={{ margin: '0 0 6px', fontWeight: 700 }}>{t(lab)}</div>
              <div className="frm" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }}>{E.BS.map((s, i) => (
                <label className="f" key={s}><span>{ty(s)}</span>
                  <input type="number" min="0" step="1" inputMode="numeric" value={f[key][i]} onChange={(e) => { const a = f[key].slice(); a[i] = e.target.value; setF({ ...f, [key]: a }); }} /></label>
              ))}</div>
            </div>
          ))}
        </div>
      )}
      <div className="depsum">
        <span>{t('depStock')} : <b>{effect}</b></span>
        <span>{t(fx.cash < 0 ? 'decDep' : 'encDep')} : <b className="num" style={{ color: fx.cash < 0 ? 'var(--redt)' : 'var(--green)' }}>{fm(Math.abs(fx.cash))} DH</b></span>
      </div>
      {err && <p className="warn">{err}</p>}
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', marginTop: 12 }}>
        <Btn p onClick={save} style={{ minWidth: 220 }}>{t('addOp')}</Btn>
        {(f.k === 'recharge' || f.k === 'complete' || f.k === 'echange') && <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}><input type="checkbox" checked={mkFac} onChange={(e) => setMkFac(e.target.checked)} style={{ width: 'auto' }} /> Faire une facture pour ce client</label>}
      </div>
      {mkFac && (f.k === 'recharge' || f.k === 'complete' || f.k === 'echange') && (
        <div className="frm" style={{ marginTop: 12, background: '#F4F8FC', border: '1px solid #cfe0ef', borderRadius: 12, padding: 12 }}>
          <label className="f" style={{ gridColumn: '1/-1' }}><span>Facture — client / société (raison sociale)</span><input value={fc.nom} onChange={(e) => setFcNom(e.target.value)} list="depFactCli" placeholder="ex. STE BELFRERE" />
            <datalist id="depFactCli">{factClients().map((n) => <option key={n} value={n} />)}</datalist></label>
          <label className="f"><span>ICE du client</span><input value={fc.ice} onChange={(e) => setFc({ ...fc, ice: e.target.value })} inputMode="numeric" placeholder="000519971000078" /></label>
          <label className="f"><span>TVA (%)</span><input type="number" min="0" max="30" step="0.01" value={fc.tvaP} onChange={(e) => setFc({ ...fc, tvaP: e.target.value })} /></label>
          <label className="f"><span>Téléphone</span><input value={fc.tel} onChange={(e) => setFc({ ...fc, tel: e.target.value })} /></label>
          <label className="f" style={{ gridColumn: '1/-1' }}><span>Adresse</span><input value={fc.adr} onChange={(e) => setFc({ ...fc, adr: e.target.value })} /></label>
          <p className="note" style={{ gridColumn: '1/-1', margin: 0 }}>En cliquant « Enregistrer l’opération », la facture est créée (numéro automatique) et le PDF est téléchargé, prêt à envoyer au client.</p>
        </div>
      )}
      <p className="note">{t('depNote')}</p>
    </section>
  );
}

export default function Depot() {
  const force = useForce();
  const [, setX] = useState(0);
  const [sel, setSel] = useState([]);
  const [facOps, setFacOps] = useState(null);
  const rows = E.getDeps().filter((e) => inP(e.date) && (P.k === 'Tous' || e.k === P.k))
    .sort((a, b) => (b.date + (b.heure || '')).localeCompare(a.date + (a.heure || '')));
  const S = rows.reduce((a, e) => {
    const x = E.depEffect(e);
    if (x.cash >= 0) a.enc += x.cash; else a.dec += -x.cash;
    a.mode[e.mode] = (a.mode[e.mode] || 0) + x.cash;
    E.T5.forEach((i) => { if (x.pl[i] < 0) a.plOut += -x.pl[i]; if (x.vi[i] > 0) a.viIn += x.vi[i]; });
    return a;
  }, { enc: 0, dec: 0, plOut: 0, viIn: 0, mode: {} });

  return (
    <div className="wrap2">
      <GardPanel only={['vente', 'credit']} />
      <OpForm onSaved={force} onFacture={setFacOps} />
      {facOps && <FactureDialog ops={facOps} onClose={() => setFacOps(null)} onDone={() => { setFacOps(null); setSel([]); force(); }} />}
      <section className="card">
        <div className="fbar">
          <PeriodFilter P={P} onChange={() => setX((x) => x + 1)} />
          <label className="f"><span>{t('nature')}</span>
            <select value={P.k} onChange={(e) => { P.k = e.target.value; force(); }}>
              <option value="Tous">{t('tous')}</option>{E.DEPK.map((k) => <option key={k} value={k}>{t('dk_' + k)}</option>)}
            </select></label>
        </div>
      </section>
      <div className="kpis">
        <Kpi label={t('encDep') + ' · ' + E.perLab(P)} value={fm(S.enc) + ' DH'} color="var(--green)"
          small={E.DEP_MODES.filter((m) => S.mode[m]).map((m) => t('mp_' + m) + ' ' + fm(S.mode[m])).join(' · ')} />
        <Kpi label={t('decDep')} value={fm(S.dec) + ' DH'} color="var(--redt)" />
        <Kpi label={t('sortiesPl') + ' / ' + t('entreesVi')} value={S.plOut + ' / ' + S.viIn} />
        <Kpi dark label={t('netDep')} value={fm(S.enc - S.dec) + ' DH'} />
      </div>
      <section className="card"><h2 style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><span>{t('opsDep')}</span> <Count n={rows.length} />
          {sel.length > 0 && <Btn s p onClick={() => setFacOps(E.getDeps().filter((e) => sel.includes(e.id)))}>Facture pour la sélection ({sel.length})</Btn>}</h2>
        <div className="scroll"><table>
          <thead><tr><th></th><th className="l">{t('date')}</th><th className="l">{t('heureL')}</th><th className="l">{t('nature')}</th><th className="l">{t('detail')}</th><th className="l">{t('client')}</th><th className="l">{t('modePay')}</th><th className="l">{t('parL')}</th><th>{t('montant')}</th><th></th></tr></thead>
          <tbody>
            {rows.length ? rows.map((e) => {
              const x = E.depEffect(e);
              return (
                <tr key={e.id}>
                  <td>{isFacturable(e) && !factOfDep(e.id) ? <input type="checkbox" style={{ width: 'auto' }} checked={sel.includes(e.id)} onChange={(ev) => setSel(ev.target.checked ? [...sel, e.id] : sel.filter((x) => x !== e.id))} aria-label="Sélectionner pour la facture" /> : null}</td>
                  <td className="l"><Num>{E.dfr(e.date)}</Num></td><td className="l"><Num>{e.heure || ''}</Num></td>
                  <td className="l"><Pill cls={KCLS[e.k]}>{t('dk_' + e.k)}</Pill></td>
                  <td className="l"><Num>{E.depDetail(e)}</Num>{e.note ? <div className="note" style={{ margin: 0 }}>{e.note}</div> : null}</td>
                  <td className="l">{e.client || '—'}</td><td className="l">{t('mp_' + e.mode)}</td><td className="l">{e.par || '—'}</td>
                  <td><b style={{ color: x.cash < 0 ? 'var(--redt)' : 'inherit' }}><Num>{signed(x.cash)}</Num></b></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{factOfDep(e.id) ? <button type="button" className="btn s" title="Télécharger la facture en PDF" onClick={() => pdfFacture(factOfDep(e.id))}>Facture {factOfDep(e.id).num}</button>
                    : isFacturable(e) ? <button type="button" className="btn s p" onClick={() => setFacOps([e])}>Facture</button> : null}{' '}
                    <button className="x" type="button" aria-label={t('delMv')} onClick={() => { if (factOfDep(e.id)) { window.alert('Cette opération a une facture (' + factOfDep(e.id).num + ') : elle ne peut pas être supprimée.'); return; } if (window.confirm(t('delMv') + ' ?')) { E.delDep(e.id); force(); } }}>×</button></td>
                </tr>
              );
            }) : <EmptyRow cols={10} text={t('noM')} />}
          </tbody>
          <tfoot><tr><td className="l" colSpan={8}>{t('netDep')}</td><td><Num>{signed(S.enc - S.dec)}</Num></td><td></td></tr></tfoot>
        </table></div>
      </section>
    </div>
  );
}
