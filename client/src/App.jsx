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
import Clotures from './pages/Clotures.jsx';
import Tonnage from './pages/Tonnage.jsx';
import Gasoil from './pages/Gasoil.jsx';
import Accueil from './pages/Accueil.jsx';
import Camions from './pages/Camions.jsx';
import { ThemeToggle, InstallBtn, SoundToggle } from './components/Prefs.jsx';
import AutoCards from './components/AutoCards.jsx';
import Search from './components/Search.jsx';
import Notifs from './components/Notifs.jsx';
import StockAlerts from './components/StockAlerts.jsx';
import { logout, api } from './api.js';

// textes ajoutés pour la version React
Object.assign(E.I18N.fr, { confDel: 'Supprimer définitivement cette tournée ?', syncOk: 'Serveur : enregistré', syncKo: 'Hors ligne — sera envoyé au serveur', syncWait: 'Enregistrement…' });
Object.assign(E.I18N.ar, { confDel: 'حذف هذه الجولة نهائياً؟', syncOk: 'الخادم: تم الحفظ', syncKo: 'غير متصل — سيتم الإرسال للخادم', syncWait: 'جارٍ الحفظ…' });

const TABS = [
  ['accueil', 'tabHome', Accueil, 'home'],
  ['tournee', 'tabT', Tournee, 'cloture'], ['clotures', 'tabClo', Clotures, 'cloture'], ['depot', 'tabDep', Depot, 'depot'], ['encaissements', 'tabEnc', Encaissements, 'encaissements'], ['charges', 'tabChg', Charges, 'charges'], ['gasoil', 'tabGaz', Gasoil, 'truck'],
  ['clients', 'tabCl', Clients, 'clients'], ['credits', 'tabC', Credits, 'credits'], ['vides', 'tabV', Vides, 'vides'], ['fer9', 'tabF', Fer9, 'fer9'], ['l3amer', 'tabAM', L3amer, 'l3amer'],
  ['stock', 'tabSt', Stock, 'stock'], ['bls', 'tabBL', BonsAfriquia, 'bl'], ['achats', 'tabAV', AchatsVentes, 'achats'], ['etrangers', 'tabE', Etrangers, 'etrangers'],
  ['fournisseurs', 'tabFour', Fournisseurs, 'fournisseurs'], ['personnel', 'tabPe', Personnel, 'personnel'], ['camions', 'tabCam', Camions, 'truck'], ['paie', 'tabPaie', Paie, 'paie'], ['factures', 'tabFact', Factures, 'facture'], ['benefices', 'tabBenef', Benefices, 'benef'], ['tonnage', 'tabTon', Tonnage, 'benef'],
  ['users', 'tabUsers', Users, 'settings'],
];
const GROUPS = [
  ['grpHome', ['accueil']],
  ['grpOps', ['tournee', 'clotures', 'depot', 'factures', 'encaissements', 'charges', 'gasoil', 'benefices', 'tonnage']],
  ['grpCli', ['clients', 'credits', 'vides', 'fer9']],
  ['grpBout', ['stock', 'bls', 'achats', 'etrangers']],
  ['grpTiers', ['fournisseurs', 'personnel', 'paie', 'camions']],
  ['grpAdm', ['users'], 'admin'],
];
Object.assign(E.I18N.fr, { grpOps: 'Opérations du jour', grpCli: 'Clients', grpBout: 'Bouteilles', grpTiers: 'Fournisseurs et personnel', menuL: 'Menu', grpHome: 'GazToday', bnTour: 'Tournée', bnDep: 'Dépôt', bnCr: 'Crédits' });
Object.assign(E.I18N.ar, { grpOps: 'عمليات اليوم', grpCli: 'الزبناء', grpBout: 'القنينات', grpTiers: 'المورّدون والمستخدمون', menuL: 'القائمة', grpHome: 'GazToday', bnTour: 'الجولة', bnDep: 'المستودع', bnCr: 'الكريدي' });
const GRP_C = { grpHome: '#0F5E8C', grpOps: '#2BA8E0', grpCli: '#17803F', grpBout: '#8A5CF6', grpTiers: '#F7931E', grpAdm: '#6B7280' };
const grpOf = (id) => (GROUPS.find(([, ids]) => ids.includes(id)) || ['grpHome'])[0];
// sous-titre de chaque page (une ligne : à quoi elle sert)
const PSUB = {
  fr: { accueil: 'Vue d’ensemble de la journée : chiffres, alertes, météo et classement', tournee: 'Saisir et clôturer la tournée d’un camion', clotures: 'Retrouver, revoir et corriger les tournées déjà clôturées', depot: 'Ventes et mouvements au dépôt', factures: 'Factures clients', encaissements: 'Tout l’argent encaissé : tournées et dépôt', charges: 'Dépenses de la société', gasoil: 'Pleins de gasoil par employé et par camion', benefices: 'Résultat du mois par camion et pour la société', tonnage: 'Tonnes de gaz vendues par mois et par année',
    clients: 'Fiches clients, activité et clients à relancer', credits: 'Crédits accordés et recouvrés', vides: 'Bouteilles vides laissées chez les clients', fer9: 'Suppléments payés par les clients',
    stock: 'Pleines, vides et défectueuses au dépôt', bls: 'Bons de livraison Afriquia', achats: 'Achats, ventes et échanges d’emballages', etrangers: 'Bouteilles des autres marques et partenaires',
    fournisseurs: 'Fournisseurs et paiements', personnel: 'Employés, rôles et camions', paie: 'Salaires, avances et main d’œuvre', camions: 'Assurance, visite, vignette, extincteur et vidange', users: 'Comptes de connexion et rôles' },
  ar: { accueil: 'نظرة عامة على النهار: الأرقام، التنبيهات، الطقس والترتيب', tournee: 'تعمير وإقفال الجولة ديال الكاميو', clotures: 'الجولات المقفلة: تشوفها وتصححها', depot: 'البيع والحركة فـ المستودع', factures: 'فواتير الزبناء', encaissements: 'جميع الفلوس اللي دخلات: الجولات والمستودع', charges: 'مصاريف الشركة', gasoil: 'الغازوال حسب كل مستخدم وكل كاميو', benefices: 'نتيجة الشهر حسب الكاميو وللشركة', tonnage: 'الطونات المبيوعة فـ الشهر والعام',
    clients: 'بطاقات الزبناء، النشاط واللي خاصهم تذكير', credits: 'الكريدي المعطى والمخلص', vides: 'الخاويين اللي عند الزبناء', fer9: 'الفرق اللي خلصو الزبناء',
    stock: 'العامرين، الخاويين والخاسرين فـ المستودع', bls: 'وصولات إفريقيا', achats: 'شراء، بيع وتبدال الحديد', etrangers: 'البوطات ديال الشركات الأخرى والشركاء',
    fournisseurs: 'الموردين والخلاص', personnel: 'المستخدمين، الأدوار والكاميوات', paie: 'الأجور، التسبيقات واليد العاملة', camions: 'التأمين، الفيزيت، الفينييط، الطفاية والفيدانج', users: 'حسابات الدخول والأدوار' },
};
const curTab = () => { const h = (location.hash || '#accueil').slice(1); return TABS.some((x) => x[0] === h) ? h : 'accueil'; };

export default function App({ online, user = { role: 'admin', nom: '' } }) {
  const [tab, setTab] = useState(curTab);
  const [lang, setLangState] = useState(E.getLang());
  const [, bump] = useReducer((x) => x + 1, 0);
  const [tarOpen, setTarOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [cur, setCur] = useState(() => clone(E.getJournal()[0] || E.blank()));
  const [nav, setNav] = useState(0);
  // lien d'un QR code imprimé : #v=t:<id tournée> ou #v=c:<id client> → ouvre le document
  useEffect(() => {
    const open = () => {
      const m = /^#v=([tc]):(.+)$/.exec(decodeURIComponent(location.hash || ''));
      if (!m) return;
      if (m[1] === 't') { const tr = E.getJournal().find((x) => x.id === m[2]); if (tr) setCur(clone(tr)); location.hash = 'tournee'; }
      else { sessionStorage.setItem('gt_open_client', m[2]); setNav((n) => n + 1); location.hash = 'clients'; }
    };
    open(); window.addEventListener('hashchange', open); return () => window.removeEventListener('hashchange', open);
  }, []);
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
            <div className="side-grp" key={g} style={{ '--gc': GRP_C[g] || '#2BA8E0' }}>
              <div className="side-h">{t(g)}</div>
              {ids.map((id) => (
                <a key={id} href={'#' + id} aria-current={id === tab ? 'page' : undefined}>
                  <Icon name={byId[id][3]} size={19} className="ic" duo /><span>{t(byId[id][1])}</span>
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
          <ThemeToggle />
          <SoundToggle />
          <InstallBtn />
          <Btn s onClick={() => { setTarOpen(true); setMenu(false); }} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Icon name="settings" size={17} /> {t('tarifs')}</Btn>
          <div className="credit">Conçu &amp; développé par <a href="https://youssef-assoil.github.io/portfolio-youssef/" target="_blank" rel="noopener noreferrer">Youssef Assoil</a></div>
        </div>
      </aside>
      <div className="side-bg" onClick={() => setMenu(false)} aria-hidden="true" />
      <div className="main">
        <header className="topbar">
          <button type="button" className="burger" aria-label={t('menuL')} aria-expanded={menu} onClick={() => setMenu(true)}><Icon name="menu" size={22} /></button>
          <div className="tb-title" style={{ '--gc': GRP_C[grpOf(tab)] }}><h1 className="tb-h">{byId[tab] && <span className="tb-ic"><Icon name={byId[tab][3]} size={22} duo /></span>}<span>{t(titleKey)}<small className="tb-sub2">{(PSUB[lang] || PSUB.fr)[tab] || ''}</small></span></h1></div>
          <Notifs />
          <button type="button" className="sr-btn" onClick={() => window.dispatchEvent(new Event('gt:search'))} aria-label={t('srBtn')} title={t('srBtn') + ' (Ctrl+K)'}><Icon name="search" size={20} /><span>{t('srBtn')}</span><kbd>Ctrl K</kbd></button>
          {tab === 'tournee' && <Btn s onClick={newTour}>{t('newT')}</Btn>}
        </header>
        <StockAlerts />
        <Page key={tab + ':' + nav} cur={cur} setCur={setCur} user={user} />
        <Search tabs={TABS.filter((x) => !(x[0] === 'users' && user.role !== 'admin') && GROUPS.some(([, ids]) => ids.includes(x[0])))} setCur={setCur} go={(id) => { setNav((n) => n + 1); if (location.hash !== '#' + id) location.hash = id; window.scrollTo({ top: 0 }); }} />
        <AutoCards />
      </div>
      {/* barre du bas sur téléphone : les pages les plus utilisées + le menu */}
      <nav className="bnav" aria-label={t('menuL')}>
        {[['accueil', 'home', 'tabHome'], ['tournee', 'cloture', 'bnTour'], ['depot', 'depot', 'bnDep'], ['stock', 'stock', 'tabSt'], ['credits', 'credits', 'bnCr']].map(([id, ic, k]) => (
          <a key={id} href={'#' + id} aria-current={tab === id ? 'page' : undefined} style={{ '--gc': GRP_C[grpOf(id)] }}><Icon name={ic} size={22} duo /><span>{t(k)}</span></a>
        ))}
        <button type="button" onClick={() => setMenu(true)} aria-expanded={menu}><Icon name="menu" size={22} /><span>{t('menuL')}</span></button>
      </nav>
      {tarOpen && <Tarifs onClose={() => setTarOpen(false)} />}
    </div>
  );
}
