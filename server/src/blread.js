// Lecture automatique des bons de livraison Afriquia Gaz (photo → données).
// Deux lectures indépendantes par l'IA (deux modèles) ; tout désaccord est signalé pour vérification humaine.
import fs from 'node:fs';
import path from 'node:path';

// code produit Afriquia → type de bouteille de l'application (0=3 kg, 1=6 kg, 2=12 kg, 3=12 kg BNG, 4=34 kg propane)
export const PRODUITS = { '26101034': 0, '26101062': 1, '26101122': 2, '26108122': 3, '26201341': 4 };
const tyFromLabel = (s) => {
  const u = String(s || '').toUpperCase();
  if (u.includes('PROPANE') || u.includes('34')) return 4;
  if (u.includes('BNG')) return 3;
  if (/\b12\b/.test(u)) return 2;
  if (/\b6\b/.test(u)) return 1;
  if (/\b3\b/.test(u)) return 0;
  return -1;
};

const TOOL = {
  name: 'bon_de_livraison',
  description: 'Enregistre exactement les données imprimées sur le bon de livraison Afriquia Gaz.',
  input_schema: {
    type: 'object',
    properties: {
      lisible: { type: 'boolean', description: 'false si le document est flou, coupé, ou si ce n’est pas un bon de livraison Afriquia' },
      numero: { type: 'string', description: 'NUMÉRO du BL, ex. BL50459225 (aussi écrit après « GED: »)' },
      date: { type: 'string', description: 'DATE du BL, format JJ/MM/AAAA' },
      commande: { type: 'string', description: 'Votre Commande N°, ex. BC50969000' },
      date_commande: { type: 'string', description: 'date après « du », JJ/MM/AAAA' },
      vehicule: { type: 'string', description: 'texte après « Véhicule: », tel quel' },
      lignes: {
        type: 'array',
        description: 'UNE entrée par ligne de produit du tableau, dans l’ordre, sans en oublier ni en inventer',
        items: {
          type: 'object',
          properties: {
            code: { type: 'string', description: 'les 8 chiffres entre crochets, ex. 26101122' },
            produit: { type: 'string', description: 'libellé, ex. BUTANE COND 12 KG-TISSIR' },
            bt_peinte: { type: 'number' },
            qty_defec: { type: 'number' },
            retenue: { type: 'number' },
            qte_livree: { type: 'number' },
          },
          required: ['code', 'produit', 'bt_peinte', 'qty_defec', 'retenue', 'qte_livree'],
        },
      },
      remarques: { type: 'string', description: 'tout ce qui est douteux, raturé, ou difficile à lire' },
    },
    required: ['lisible', 'numero', 'date', 'lignes'],
  },
};

const PROMPT = `Tu lis la photo d'un BON DE LIVRAISON d'Afriquia Gaz livré à STE GAZ TODAY.
Recopie EXACTEMENT ce qui est imprimé, sans rien deviner ni corriger.
- Le tableau a les colonnes : Produit | BT Peinte | Qty Défec | Retenue | Qté Livrée | Unité.
- Les nombres sont écrits avec 5 décimales : « 482,00000 » = 482 ; « 0,00000 » = 0. La colonne Retenue est un entier (ex. 148).
- Lis chaque ligne de gauche à droite en suivant bien la même ligne (les lignes sont alternativement grisées).
- Ne confonds pas BT Peinte et Qté Livrée. Vérifie chaque chiffre deux fois.
- Si un chiffre est illisible, mets ta meilleure lecture ET signale-le dans « remarques ».
Réponds uniquement avec l'outil bon_de_livraison.`;

export function apiKey(dir) {
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY.trim();
  try { return fs.readFileSync(path.join(dir, 'anthropic.key'), 'utf8').trim(); } catch (e) { return ''; }
}
export const MODELS = () => [process.env.BL_MODEL_1 || 'claude-opus-5-5', process.env.BL_MODEL_2 || 'claude-sonnet-5-5'];

async function lire(key, model, img, mime) {
  const r = await fetch((process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com') + '/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model, max_tokens: 2000, temperature: 0,
      tools: [TOOL], tool_choice: { type: 'tool', name: TOOL.name },
      messages: [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type: mime, data: img.toString('base64') } },
        { type: 'text', text: PROMPT },
      ] }],
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && j.error.message) || 'HTTP ' + r.status);
  const t = (j.content || []).find((c) => c.type === 'tool_use');
  if (!t) throw new Error('Réponse sans données');
  return t.input;
}

const n = (v) => { const x = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(x) ? Math.round(x * 1000) / 1000 : 0; };
const dIso = (s) => { const m = String(s || '').match(/(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4})/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
const up = (s) => String(s || '').toUpperCase().replace(/\s+/g, '');

// format commun de l'application
export function normalise(x) {
  const lignes = (x.lignes || []).map((l) => {
    const code = String(l.code || '').replace(/\D/g, '');
    const ty = PRODUITS[code] !== undefined ? PRODUITS[code] : tyFromLabel(l.produit);
    return { code, produit: String(l.produit || '').trim(), ty, peinte: n(l.bt_peinte), defec: n(l.qty_defec), retenue: n(l.retenue), livree: n(l.qte_livree) };
  });
  return {
    lisible: x.lisible !== false, numero: up(x.numero), date: dIso(x.date), commande: up(x.commande), dateCommande: dIso(x.date_commande),
    vehicule: String(x.vehicule || '').trim(), lignes, remarques: String(x.remarques || '').trim(),
  };
}

// contrôles automatiques
export function controles(b) {
  const P = [];
  if (!b.lisible) P.push('photo_illisible');
  if (!/^BL\d{8}$/.test(b.numero)) P.push('numero');
  if (!b.date) P.push('date');
  if (!b.lignes.length) P.push('lignes');
  b.lignes.forEach((l, i) => {
    if (l.ty < 0 || PRODUITS[l.code] === undefined) P.push('l' + i + '.code');
    ['peinte', 'defec', 'retenue', 'livree'].forEach((k) => { if (l[k] < 0 || !Number.isInteger(l[k]) || l[k] > 5000) P.push('l' + i + '.' + k); });
  });
  const tys = b.lignes.map((l) => l.code);
  if (new Set(tys).size !== tys.length) P.push('lignes_double');
  return P;
}

// compare deux lectures → liste des champs en désaccord
export function compare(a, b) {
  if (!b) return ['lecture2'];
  const D = [];
  ['numero', 'date', 'commande', 'dateCommande', 'vehicule'].forEach((k) => { if (up(a[k]) !== up(b[k])) D.push(k); });
  a.lignes.forEach((l, i) => {
    const m = b.lignes.find((x) => x.code === l.code);
    if (!m) { D.push('l' + i + '.code'); return; }
    ['peinte', 'defec', 'retenue', 'livree'].forEach((k) => { if (l[k] !== m[k]) D.push('l' + i + '.' + k); });
  });
  if (b.lignes.length !== a.lignes.length) D.push('lignes_nombre');
  return D;
}

export async function lireBL(dir, file) {
  const key = apiKey(dir);
  if (!key) { const e = new Error('no_key'); e.code = 'no_key'; throw e; }
  const img = await fs.promises.readFile(file);
  const mime = file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
  const [m1, m2] = MODELS();
  const [r1, r2] = await Promise.allSettled([lire(key, m1, img, mime), lire(key, m2, img, mime)]);
  if (r1.status !== 'fulfilled' && r2.status !== 'fulfilled') throw new Error(r1.reason.message);
  const A = normalise(r1.status === 'fulfilled' ? r1.value : r2.value);
  const B = r1.status === 'fulfilled' && r2.status === 'fulfilled' ? normalise(r2.value) : null;
  const doutes = [...new Set([...compare(A, B), ...controles(A)])];
  return { data: A, autre: B, doutes, modeles: [m1, m2] };
}
