import { useEffect } from 'react';

/* Sur téléphone, chaque tableau de liste devient une pile de cartes lisibles :
   on recopie le titre de chaque colonne dans ses cases (data-l) et le CSS fait le reste.
   Les tableaux de saisie (avec des champs) et les feuilles à imprimer ne changent pas. */
function label(root) {
  root.querySelectorAll('table').forEach((tb) => {
    if (tb.classList.contains('cards-sm') || tb.classList.contains('no-cards') || tb.closest('.paper, .ho-chart, .liv')) return;
    if (tb.querySelector('tbody input, tbody select, tbody textarea')) { tb.classList.remove('auto-cards'); return; }
    const ths = [...tb.querySelectorAll('thead tr:last-child th')];
    if (!ths.length) return;
    const labels = [];
    ths.forEach((th) => { const n = th.colSpan || 1; for (let i = 0; i < n; i++) labels.push(n > 1 ? '' : th.textContent.trim()); });
    tb.querySelectorAll('tbody tr, tfoot tr').forEach((tr) => {
      let c = 0;
      [...tr.children].forEach((td) => {
        const n = td.colSpan || 1;
        if (n > 1) td.classList.add('ac-span');
        else if (labels[c] && td.getAttribute('data-l') !== labels[c]) td.setAttribute('data-l', labels[c]);
        c += n;
      });
    });
    tb.classList.add('auto-cards');
  });
}

export default function AutoCards() {
  useEffect(() => {
    const root = document.querySelector('.main') || document.body;
    let raf = 0;
    const run = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => label(root)); };
    run();
    const mo = new MutationObserver(run);
    mo.observe(root, { childList: true, subtree: true, characterData: true });
    return () => { mo.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
