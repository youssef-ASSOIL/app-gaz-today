import { useEffect, useState, useReducer } from 'react';
import * as E from './engine/engine.js';
import { translateDialogs, bindDialogEvents } from './engine/dialogs.js';
import { t, Btn } from './components/ui.jsx';
import Tarifs from './components/Tarifs.jsx';
import Icon from './components/Icon.jsx';
import Tournee, { clone } from './pages/Tournee.jsx';
import Credits from './pages/Credits.jsx';
import Vides from './pages/Vides.jsx';
import Etrangers from './pages/Etrangers.jsx';
import Fer9 from './pages/Fer9.jsx';
import L3amer from './pages/L3amer.jsx';
import AchatsVentes from './pages/AchatsVentes.jsx';
import Stock from './pages/Stock.jsx';
import Clients from './pages/Clients.jsx';
import Personnel from './pages/Personnel.jsx';
import Encaissements from './pages/Encaissements.jsx';
import Depot from './pages/Depot.jsx';
import Charges from './pages/Charges.jsx';
import Fournisseurs from './pages/Fournisseurs.jsx';
import Users from './pages/Users.jsx';
import BonsAfriquia from './pages/BonsAfriquia.jsx';
import Paie from './pages/Paie.jsx';
import Factures from './pages/Factures.jsx';
import Benefices from './pages/Benefices.jsx';
import { logout, api } from './api.js';

// textes ajoutés pour la version React
Object.assign(E.I18N.fr, { confDel: 'Supprimer définitivement cette tournée ?', syncOk: 'Serveur : enregistré', syncKo: 'Hors ligne — sera envoyé au serveur', syncWait: 'Enregistrement…' });
Object.assign(E.I18N.ar, { confDel: 'حذف هذه الجولة نهائياً؟', syncOk: 'الخادم: تم الحفظ', syncKo: 'غير متصل — سيتم الإرسال للخادم', syncWait: 'جارٍ الحفظ…' });

const TABS = [
  ['tournee', 'tabT', Tournee, 'cloture'], ['depot', 'tabDep', Depot, 'depot'], ['encaissements', 'tabEnc', Encaissements, 'encaissements'], ['charges', 'tabChg', Charges, 'charges'],
  ['clients', 'tabCl', Clients, 'clients'], ['credits', 'tabC', Credits, 'credits'], ['vides', 'tabV', Vides, 'vides'], ['fer9', 'tabF', Fer9, 'fer9'], ['l3amer', 'tabAM', L3amer, 'l3amer'],
  ['stock', 'tabSt', Stock, 'stock'], ['bls', 'tabBL', BonsAfriquia, 'bl'], ['achats', 'tabAV', AchatsVentes, 'achats'], ['etrangers', 'tabE', Etrangers, 'etrangers'],
  ['fournisseurs', 'tabFour', Fournisseurs, 'fournisseurs'], ['personnel', 'tabPe', Personnel, 'personnel'], ['paie', 'tabPaie', Paie, 'paie'], ['factures', 'tabFact', Factures, 'facture'], ['benefices', 'tabBenef', Benefices, 'benef'],
  ['users', 'tabUsers', Users, 'settings'],
];
const GROUPS = [
  ['grpOps', ['tournee', 'depot', 'factures', 'encaissements', 'charges', 'benefices']],
  ['grpCli', ['clients', 'credits', 'vides', 'fer9']],
  ['grpBout', ['stock', 'bls', 'achats', 'etrangers']],
  ['grpTiers', ['fournisseurs', 'personnel', 'paie']],
  ['grpAdm', ['users'], 'admin'],
];
Object.assign(E.I18N.fr, { grpOps: 'Opérations du jour', grpCli: 'Clients', grpBout: 'Bouteilles', grpTiers: 'Fournisseurs et personnel', menuL: 'Menu' });
Object.assign(E.I18N.ar, { grpOps: 'عمليات اليوم', grpCli: 'الزبناء', grpBout: 'القنينات', grpTiers: 'المورّدون والمستخدمون', menuL: 'القائمة' });
const curTab = () => { const h = (location.hash || '#tournee').slice(1); return TABS.some((x) => x[0] === h) ? h : 'tournee'; };

export default function App({ online, user = { role: 'admin', nom: '' } }) {
  const [tab, setTab] = useState(curTab);
  const [lang, setLangState] = useState(E.getLang());
  const [, bump] = useReducer((x) => x + 1, 0);
  const [tarOpen, setTarOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [cur, setCur] = useState(() => clone(E.getJournal()[0] || E.blank()));
  const newTour = () => { setCur((c) => { const n = E.blank(); n.date = c.date; return n; }); E.toast(t('tNew')); };
  const [sync, setSync] = useState({ ok: online, pending: 0 });

  useEffect(() => {
    const onHash = () => { setTab(curTab()); setMenu(false); window.scrollTo(0, 0); };
    const onRefresh = () => bump();
    const onSync = (e) => setSync(e.detail);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('gt:refresh', onRefresh);
    window.addEventListener('gt:sync', onSync);
    bindDialogEvents();
    E.fillClients();
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('gt:refresh', onRefresh);
      window.removeEventListener('gt:sync', onSync);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    translateDialogs();
    const k = (TABS.find((x) => x[0] === tab) || TABS[0])[1];
    document.title = 'GazToday — ' + t(k);
  }, [lang, tab]);

  const changeLang = (l) => { E.setLang(l); setLangState(l); };
  const okTab = tab !== 'users' || user.role === 'admin';
  const [, titleKey, Page] = (okTab && TABS.find((x) => x[0] === tab)) || TABS[0];

  const byId = Object.fromEntries(TABS.map((x) => [x[0], x]));
  return (
    <div className={'app' + (menu ? ' menu-open' : '')}>
      <aside className="side" aria-label={t('secs')}>
        <div className="side-top">
          <img src="/logo.webp" alt="GazToday" />
          <button type="button" className="side-x" aria-label="×" onClick={() => setMenu(false)}><Icon name="close" size={18} /></button>
        </div>
        <nav>
          {GROUPS.filter(([, , role]) => !role || role === user.role).map(([g, ids]) => (
            <div className="side-grp" key={g}>
              <div className="side-h">{t(g)}</div>
              {ids.map((id) => (
                <a key={id} href={'#' + id} aria-current={id === tab ? 'page' : undefined}>
                  <Icon name={byId[id][3]} size={19} className="ic" /><span>{t(byId[id][1])}</span>
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-foot">
          <div className="me"><b>{user.nom || user.username}</b><small>{t('ro2_' + user.role)}</small></div>
          <div style={{ display: 'flex', gap: 6 }}>
            <Btn s style={{ flex: 1 }} onClick={async () => { const p = window.prompt(t('pwdNew')); if (p) { try { await api('/api/me/password', { method: 'PUT', body: { password: p } }); E.toast(t('pwdDone')); } catch (e) { E.toast(e.message); } } }}>{t('pwdChg')}</Btn>
            <Btn s style={{ flex: 1 }} onClick={logout}>{t('logoutL')}</Btn>
          </div>
          <span className={'sync ' + (sync.ok ? 'ok' : 'ko')} title={sync.msg || ''}>{sync.ok ? (sync.pending ? t('syncWait') : t('syncOk')) : t('syncKo')}</span>
          <div className="lang" role="group" aria-label="Langue / اللغة">
            <button type="button" lang="fr" aria-pressed={lang === 'fr'} onClick={() => changeLang('fr')}>Français</button>
            <button type="button" lang="ar" aria-pressed={lang === 'ar'} onClick={() => changeLang('ar')}>العربية</button>
          </div>
          <Btn s onClick={() => { setTarOpen(true); setMenu(false); }} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Icon name="settings" size={17} /> {t('tarifs')}</Btn>
        </div>
      </aside>
      <div className="side-bg" onClick={() => setMenu(false)} aria-hidden="true" />
      <div className="main">
        <header className="topbar">
          <button type="button" className="burger" aria-label={t('menuL')} aria-expanded={menu} onClick={() => setMenu(true)}><Icon name="menu" size={22} /></button>
          <div className="tb-title"><h1 className="tb-h">{byId[tab] && <span className="tb-ic"><Icon name={byId[tab][3]} size={20} /></span>}{t(titleKey)}</h1><div className="tb-sub">{t('sub')}</div></div>
          {tab === 'tournee' && <Btn s onClick={newTour}>{t('newT')}</Btn>}
        </header>
        <Page key={tab} cur={cur} setCur={setCur} user={user} />
      </div>
      {tarOpen && <Tarifs onClose={() => setTarOpen(false)} />}
    </div>
  );
}
