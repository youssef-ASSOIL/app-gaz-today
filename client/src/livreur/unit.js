import { createElement, useEffect, useState } from 'react';

/* Dirham ou ryal (1 درهم = 20 ريال). Réglage gardé sur le téléphone de chaque personne.
   Les montants sont TOUJOURS enregistrés en dirhams ; le ryal ne sert qu'à l'affichage et à la saisie. */
const K = 'gt_unit';
export const RY = 20;
export const getUnit = () => { try { return localStorage.getItem(K) === 'ry' ? 'ry' : 'dh'; } catch (e) { return 'dh'; } };
export const setUnit = (u) => { try { localStorage.setItem(K, u); } catch (e) { /* */ } window.dispatchEvent(new Event('gt:unit')); };
export function useUnit() {
  const [u, setU] = useState(getUnit);
  useEffect(() => { const f = () => setU(getUnit()); window.addEventListener('gt:unit', f); return () => window.removeEventListener('gt:unit', f); }, []);
  return u;
}
const n0 = (v) => { const x = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(x) ? x : 0; };
const f = (v, d = 2) => n0(v).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: d });
export const UN = { dh: 'درهم', ry: 'ريال' };
// montant en DH → texte dans l'unité choisie, et dans l'autre unité
export const inU = (dh, u) => (u === 'ry' ? f(n0(dh) * RY, 1) : f(dh));
export const other = (dh, u) => (u === 'ry' ? f(dh) + ' درهم' : f(n0(dh) * RY, 1) + ' ريال');

/* montant affiché : grand dans l'unité choisie + petit dans l'autre
   (écrit sans JSX : ce fichier est en .js, que Vite ne transforme pas) */
const h = createElement;
export function Amt({ v, big, sign = '' }) {
  const u = useUnit();
  const val = Math.abs(n0(v)) * (sign ? 1 : Math.sign(n0(v)) || 1);
  return h('span', { className: 'amt' + (big ? ' big' : ''), dir: 'ltr' },
    h('span', { className: 'amt-m' }, sign, inU(val, u), ' ', h('em', null, UN[u])),
    h('span', { className: 'amt-o' }, '= ', sign, other(val, u)));
}

/* bouton درهم / ريال */
export function UnitToggle() {
  const u = useUnit();
  return h('div', { className: 'unit-t', role: 'group', 'aria-label': 'الوحدة' },
    h('button', { type: 'button', 'aria-pressed': u === 'dh', onClick: () => setUnit('dh') }, 'درهم'),
    h('button', { type: 'button', 'aria-pressed': u === 'ry', onClick: () => setUnit('ry') }, 'ريال'));
}
