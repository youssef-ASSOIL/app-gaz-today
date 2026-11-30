import './styles.css';
import { StrictMode, Component } from 'react';
import { createRoot } from 'react-dom/client';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { loadDB, me, logout } from './api.js';
import Login from './components/Login.jsx';

// bibliothèques PDF utilisées par le moteur d'impression
window.jspdf = { jsPDF };
window.html2canvas = html2canvas;

const root = createRoot(document.getElementById('root'));

/* écran d'erreur lisible (au lieu d'une page blanche) : on peut l'envoyer en capture */
function Oops({ err }) {
  const msg = String((err && (err.stack || err.message)) || err || '?').slice(0, 900);
  return (
    <div style={{ maxWidth: 560, margin: '40px auto', padding: 20, fontFamily: 'system-ui', direction: 'rtl', textAlign: 'right' }}>
      <h2 style={{ color: '#C8321F' }}>وقع مشكل — Erreur</h2>
      <p>صور هاد الصفحة وصيفطها للمسؤول · Faites une capture de cet écran.</p>
      <pre dir="ltr" style={{ whiteSpace: 'pre-wrap', background: '#f4f1ec', padding: 12, borderRadius: 10, fontSize: 12, textAlign: 'left' }}>{msg}{'\n\n'}{navigator.userAgent}</pre>
      <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
        <button type="button" style={{ flex: 1, padding: 14, fontSize: 17, borderRadius: 12, border: 0, background: '#E63B2E', color: '#fff' }} onClick={() => window.location.reload()}>عاود · Recharger</button>
        <button type="button" style={{ flex: 1, padding: 14, fontSize: 17, borderRadius: 12, border: 0, background: '#1B1D22', color: '#fff' }} onClick={logout}>خروج · Déconnexion</button>
      </div>
    </div>
  );
}
class Guard extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() { return this.state.err ? <Oops err={this.state.err} /> : this.props.children; }
}
const render = (el) => root.render(<StrictMode><Guard>{el}</Guard></StrictMode>);

window.addEventListener('gt:logout', () => window.location.reload());

/* après une nouvelle version (npm run build), un téléphone peut garder l'ancienne page :
   les morceaux de l'application ne se trouvent plus → on recharge une fois. */
async function load(fn) {
  try { return await fn(); } catch (e) {
    const k = 'gt_reload_once';
    if (/dynamically imported module|Importing a module script failed|Failed to fetch/i.test(String(e && e.message)) && !sessionStorage.getItem(k)) {
      sessionStorage.setItem(k, '1'); window.location.reload(); return new Promise(() => {});
    }
    throw e;
  }
}

async function start(user) {
  if (!user) {
    try { user = await me(); } catch (e) {
      // serveur injoignable : on garde le dernier compte connecté (mode hors ligne)
      try { user = JSON.parse(localStorage.getItem('gt_user') || 'null'); } catch (x) { user = null; }
    }
  }
  try { if (user) localStorage.setItem('gt_user', JSON.stringify(user)); else localStorage.removeItem('gt_user'); } catch (e) { /* */ }
  if (!user) return render(<Login onLogged={(u) => start(u).catch((e) => render(<Oops err={e} />))} />);
  if (user.role === 'remorque') {
    const { default: RemorqueApp } = await load(() => import('./livreur/RemorqueApp.jsx'));
    sessionStorage.removeItem('gt_reload_once');
    return render(<RemorqueApp user={user} />);
  }
  if (user.role === 'livreur') {
    // espace livreur : simple, en darija, sans les finances de la société
    const { default: LivreurApp } = await load(() => import('./livreur/LivreurApp.jsx'));
    sessionStorage.removeItem('gt_reload_once');
    return render(<LivreurApp user={user} />);
  }
  const st = await loadDB(); // charge la base du serveur AVANT le moteur de calcul
  const { default: App } = await load(() => import('./App.jsx'));
  sessionStorage.removeItem('gt_reload_once');
  render(<App online={st.online} user={user} />);
}
start().catch((e) => render(<Oops err={e} />));
