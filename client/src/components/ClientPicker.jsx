import * as E from '../engine/engine.js';
import { t } from './ui.jsx';

/**
 * Choix d'un client enregistré (par nom, ID ou téléphone).
 * row = { cl, cid } ; onPick(cl, cid) met à jour la ligne.
 * Un nom qui ne correspond à aucune fiche est signalé en rouge, avec un bouton pour créer la fiche.
 */
export default function ClientPicker({ row, onPick }) {
  const txt = row.cl || '';
  const c = E.cliById(row.cid) || E.cliResolve(txt);
  const known = !!c && (E.ck(c.nom) === E.ck(txt) || c.id === txt.trim().toUpperCase() || (c.alias || []).some((a) => E.ck(a) === E.ck(txt)));
  const unknown = txt.trim() !== '' && !known;

  const change = (v) => {
    const m = E.cliResolve(v);
    // un ID tapé (ex. C0012) ou un ancien nom est remplacé par le nom officiel de la fiche
    if (m && (m.id === v.trim().toUpperCase() || E.cliCode(m).toUpperCase() === v.trim().toUpperCase().replace(/\s/g, '') || (m.alias || []).some((a) => E.ck(a) === E.ck(v)))) onPick(m.nom, m.id);
    else onPick(v, m ? m.id : '');
  };
  const create = () => {
    const r = E.addClient({ nom: txt });
    if (r.err) { E.toast(r.err); return; }
    onPick(r.c.nom, r.c.id);
    E.toast(t('cliCreated') + ' : ' + E.cliCode(r.c));
  };

  return (
    <div className="cpick">
      <input
        placeholder={t('cliPh')} aria-label={t('cliPh')} list="clientsList" value={txt}
        aria-invalid={unknown} className={unknown ? 'bad' : ''}
        onChange={(e) => change(e.target.value)}
      />
      {known && <span className="cid">{E.cliCode(c)}{c.tel ? ' · ' + c.tel : ''}</span>}
      {unknown && (
        <span className="cwarn">
          {t('cliUnknown')} <button type="button" className="lk" onClick={create}>{t('createCli')}</button>
        </span>
      )}
    </div>
  );
}
