import { useState } from 'react';
import { login } from '../api.js';
import { InstallBtn } from './Install.jsx';
import '../livreur/livreur.css';

const TXT = {
  fr: { t: 'Connexion', u: 'Identifiant', p: 'Mot de passe', b: 'Se connecter', e: 'Identifiant ou mot de passe incorrect', s: 'Comptabilité GazToday' },
  ar: { t: 'الدخول', u: 'اسم المستخدم', p: 'كلمة السر', b: 'دخول', e: 'اسم المستخدم أو كلمة السر غير صحيحة', s: 'محاسبة GazToday' },
};

export default function Login({ onLogged }) {
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('gt_login_lang') || 'ar'; } catch (e) { return 'ar'; } });
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const T = TXT[lang];
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const user = await login(u, p); onLogged(user); } catch (x) { setErr(x.message === 'Failed to fetch' ? 'Serveur injoignable / الخادم غير متاح' : T.e); }
    setBusy(false);
  };
  const sw = (l) => { setLang(l); try { localStorage.setItem('gt_login_lang', l); } catch (e) { /* */ } };
  return (
    <div className="login-bg">
      <form className="login" onSubmit={go}>
        <img src="/logo.webp" alt="GazToday" />
        <div className="note" style={{ margin: '0 0 18px', textAlign: 'center' }}>{T.s}</div>
        <h1>{T.t}</h1>
        <label className="f"><span>{T.u}</span><input autoComplete="username" autoCapitalize="none" value={u} onChange={(e) => setU(e.target.value)} autoFocus /></label>
        <label className="f"><span>{T.p}</span>
          <span style={{ display: 'flex', gap: 6 }}>
            <input type={show ? 'text' : 'password'} autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} style={{ flex: 1 }} />
            <button type="button" className="btn s" onClick={() => setShow(!show)} aria-label="👁">{show ? '•••' : 'Abc'}</button>
          </span></label>
        {err && <p className="warn">{err}</p>}
        <button className="btn p" type="submit" disabled={busy || !u || !p} style={{ width: '100%', marginTop: 14, minHeight: 52, fontSize: 18 }}>{T.b}</button>
        <div className="lang" role="group" style={{ marginTop: 18, display: 'flex' }}>
          <button type="button" aria-pressed={lang === 'fr'} onClick={() => sw('fr')} style={{ flex: 1 }}>Français</button>
          <button type="button" aria-pressed={lang === 'ar'} onClick={() => sw('ar')} style={{ flex: 1 }}>العربية</button>
        </div>
        <InstallBtn lang={lang} style={{ width: '100%', marginTop: 12 }} />
        <div className="credit">Conçu &amp; développé par <a href="https://youssef-assoil.github.io/portfolio-youssef/" target="_blank" rel="noopener noreferrer">Youssef Assoil</a></div>
      </form>
    </div>
  );
}
