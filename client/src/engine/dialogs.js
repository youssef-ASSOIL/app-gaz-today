// Fenêtres partagées avec le moteur (impression PDF, mouvements vides / étrangers / bouteilles, stock).
// Leur balisage est dans index.html (#gt-dialogs) ; ce fichier traduit les textes et branche les événements.
import * as E from './engine.js';

export function translateDialogs() {
  const root = document.getElementById('gt-dialogs');
  if (!root) return;
  root.querySelectorAll('[data-i]').forEach((el) => { el.textContent = E.tr(el.dataset.i); });
  root.querySelectorAll('[data-ia]').forEach((el) => el.setAttribute('aria-label', E.tr(el.dataset.ia)));
  root.querySelectorAll('[data-ip]').forEach((el) => { el.placeholder = E.tr(el.dataset.ip === 'cliPh' ? 'cliPh2' : el.dataset.ip); });
  const bl = document.getElementById('bonLang');
  if (bl) bl.value = E.getLang();
}

const inside = (el) => !!(el && el.closest && el.closest('#gt-dialogs'));

export function bindDialogEvents() {
  if (window.__gtDialogsBound) return;
  window.__gtDialogsBound = true;

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!inside(el)) return;
    if (/^skr\d$/.test(el.id)) E.skInfo();
    else if (/^bt(o|n|p)\d?$|^bt(Q|M)$/.test(el.id)) {
      if (el.id === 'btp' && el.value.includes('-')) el.value = el.value.replace(/-/g, '');
      E.btInfo();
    } else if (el.id === 'rp_cli') E.rpSync();
    else if (el.id === 'cpCli') E.showCr();
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (!inside(el)) return;
    if (el.id === 'btK') E.btToggle();
    else if (el.id === 'skSt') E.skInfo();
    else if (el.id === 'btTy') E.btInfo();
    else if (['etK', 'etPart', 'etBr', 'etSz'].includes(el.id)) E.etToggle(true);
    else if (el.id === 'rpLang' || (el.id && el.id.startsWith('rp_'))) E.rpSync();
    else if (el.id === 'bonLang') E.showPrev();
    else if (el.id && el.id.startsWith('cp')) { E.cpSync(); E.showCr(); }
  });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !inside(b)) return;
    const act = {
      btSave: E.saveBt, btCancel: () => document.getElementById('btDlg').close(),
      skSave: E.saveSk, skCancel: () => document.getElementById('skDlg').close(),
      vdSave: E.saveVd, vdCancel: () => document.getElementById('vdDlg').close(),
      etSave: E.saveEt, etCancel: () => document.getElementById('etDlg').close(),
      rpC: () => document.getElementById('rpDlg').close(), rpDl: E.downloadRp,
      bonC: () => document.getElementById('bonDlg').close(), bonDl: E.downloadBon,
      cpC: () => document.getElementById('crDlg').close(), cpDl: E.downloadCr,
      bonPr: E.printBon, cpPr: E.printCr, rpPr: E.printRp,
    }[b.id];
    if (act) act();
  });
}
