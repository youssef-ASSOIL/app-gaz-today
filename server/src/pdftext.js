// Extraction exacte du texte d'un PDF généré (wkhtmltopdf / Odoo), sans dépendance.
// Lit les flux de contenu, les polices CID et leurs tables ToUnicode, puis reconstitue les lignes par position.
import zlib from 'node:zlib';

const latin = (b) => b.toString('latin1');

function objects(buf) {
  const s = latin(buf), O = new Map();
  const re = /(\d+)\s+0\s+obj\b/g;
  let m;
  const starts = [];
  while ((m = re.exec(s))) starts.push([+m[1], m.index + m[0].length]);
  starts.forEach(([n, i], k) => {
    const end = s.indexOf('endobj', i);
    const body = s.slice(i, end < 0 ? (starts[k + 1] ? starts[k + 1][1] : s.length) : end);
    O.set(n, body);
  });
  return { s, O };
}

function streamOf(body, O) {
  const i = body.indexOf('stream');
  if (i < 0) return null;
  let a = i + 6;
  if (body[a] === '\r') a++;
  if (body[a] === '\n') a++;
  const dict = body.slice(0, i);
  let len = (dict.match(/\/Length\s+(\d+)(\s+0\s+R)?/) || [])[0];
  let L = -1;
  if (len) {
    const m = len.match(/\/Length\s+(\d+)(\s+0\s+R)?/);
    L = m[2] ? parseInt((O.get(+m[1]) || '').trim(), 10) : +m[1];
  }
  const raw = Buffer.from(L > 0 ? body.slice(a, a + L) : body.slice(a, body.lastIndexOf('endstream')), 'latin1');
  if (/\/FlateDecode/.test(dict)) { try { return zlib.inflateSync(raw); } catch (e) { try { return zlib.inflateRawSync(raw.slice(2)); } catch (x) { return Buffer.alloc(0); } } }
  return raw;
}

function cmap(txt) {
  const M = new Map();
  const hex = (h) => parseInt(h, 16);
  const uni = (h) => { let o = ''; for (let i = 0; i < h.length; i += 4) o += String.fromCharCode(hex(h.slice(i, i + 4))); return o; };
  for (const b of txt.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const m of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) M.set(hex(m[1]), uni(m[2]));
  for (const b of txt.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const m of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<([0-9a-fA-F]+)>|\[([^\]]*)\])/g)) {
      const lo = hex(m[1]), hi = hex(m[2]);
      if (m[4]) { const base = hex(m[4]); for (let c = lo; c <= hi; c++) M.set(c, String.fromCharCode(base + c - lo)); } else {
        const arr = [...m[5].matchAll(/<([0-9a-fA-F]+)>/g)].map((x) => uni(x[1])); for (let c = lo; c <= hi; c++) M.set(c, arr[c - lo] || '');
      }
    }
  }
  return M;
}

function fonts(O) {
  const F = new Map(); // nom ressource → {map, w}
  for (const body of O.values()) {
    const fm = body.match(/\/Font\s*<<([^>]*)>>/);
    if (!fm) continue;
    for (const m of fm[1].matchAll(/\/(\w+)\s+(\d+)\s+0\s+R/g)) {
      const fb = O.get(+m[2]) || '';
      const tu = fb.match(/\/ToUnicode\s+(\d+)\s+0\s+R/);
      const two = /\/Type0/.test(fb);
      let map = new Map();
      if (tu) { const st = streamOf(O.get(+tu[1]) || '', O); if (st) map = cmap(latin(st)); }
      F.set(m[1], { map, two });
    }
  }
  return F;
}

function decode(str, f) {
  // str : octets bruts d'une chaîne PDF
  if (!f) return str;
  let o = '';
  if (f.two) { for (let i = 0; i + 1 < str.length; i += 2) { const c = (str.charCodeAt(i) << 8) | str.charCodeAt(i + 1); o += f.map.has(c) ? f.map.get(c) : ''; } return o; }
  for (const ch of str) { const c = ch.charCodeAt(0); o += f.map.size ? (f.map.get(c) ?? ch) : ch; }
  return o;
}

function lit(s, i) { // chaîne (...) à partir de s[i]='('
  let d = 1, o = '';
  i++;
  while (i < s.length && d > 0) {
    const c = s[i];
    if (c === '\\') {
      const n = s[i + 1];
      const E = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', '(': '(', ')': ')', '\\': '\\' };
      if (E[n] !== undefined) { o += E[n]; i += 2; continue; }
      if (/[0-7]/.test(n)) { const m = s.slice(i + 1, i + 4).match(/^[0-7]{1,3}/)[0]; o += String.fromCharCode(parseInt(m, 8)); i += 1 + m.length; continue; }
      i += 2; continue;
    }
    if (c === '(') d++;
    if (c === ')') { d--; if (!d) break; }
    o += c; i++;
  }
  return [o, i + 1];
}

export function pdfLines(buf) {
  const { O } = objects(buf);
  const F = fonts(O);
  const items = [];
  for (const body of O.values()) {
    if (/\/Subtype\s*\/(Image|Type1C|CIDFontType0C)|\/Length1/.test(body) || !body.includes('stream')) continue;
    const st = streamOf(body, O);
    if (!st) continue;
    const s = latin(st);
    if (!/\bBT\b/.test(s)) continue;
    // matrice courante simplifiée : cm (pile q/Q) × Tm
    let ctm = [1, 0, 0, 1, 0, 0];
    const stack = [];
    let tm = [1, 0, 0, 1, 0, 0], lm = [1, 0, 0, 1, 0, 0], font = null, size = 1, lead = 0;
    const ops = [];
    let i = 0;
    const tok = [];
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '%') { while (i < s.length && s[i] !== '\n') i++; continue; }
      if (c === '(') { const [v, j] = lit(s, i); tok.push({ str: v }); i = j; continue; }
      if (c === '<' && s[i + 1] !== '<') { const j = s.indexOf('>', i); const h = s.slice(i + 1, j).replace(/\s/g, ''); let v = ''; for (let k = 0; k < h.length; k += 2) v += String.fromCharCode(parseInt(h.slice(k, k + 2).padEnd(2, '0'), 16)); tok.push({ str: v }); i = j + 1; continue; }
      if (c === '[') { tok.push({ open: 1 }); i++; continue; }
      if (c === ']') { const arr = []; while (tok.length && !tok[tok.length - 1].open) arr.unshift(tok.pop()); tok.pop(); tok.push({ arr }); i++; continue; }
      if (c === '<' && s[i + 1] === '<') { const j = s.indexOf('>>', i); i = j + 2; continue; }
      if (c === '/') { let j = i + 1; while (j < s.length && !/[\s/\[\]()<>]/.test(s[j])) j++; tok.push({ name: s.slice(i + 1, j) }); i = j; continue; }
      let j = i; while (j < s.length && !/[\s/\[\]()<>%]/.test(s[j])) j++;
      const w = s.slice(i, j); i = j;
      if (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(w)) { tok.push({ num: parseFloat(w) }); continue; }
      ops.push([w, tok.splice(0)]);
    }
    const mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
    const N = (a) => a.filter((t) => t.num !== undefined).map((t) => t.num);
    const show = (txt) => { const m = mul(tm, ctm); items.push({ x: m[4], y: m[5], h: Math.abs(size * m[3]) || 1, t: txt }); };
    for (const [op, a] of ops) {
      const n = N(a);
      if (op === 'q') stack.push(ctm.slice());
      else if (op === 'Q') ctm = stack.pop() || [1, 0, 0, 1, 0, 0];
      else if (op === 'cm' && n.length === 6) ctm = mul(n, ctm);
      else if (op === 'BT') { tm = [1, 0, 0, 1, 0, 0]; lm = tm.slice(); }
      else if (op === 'Tf') { const nm = a.find((t) => t.name); font = nm ? F.get(nm.name) : null; size = n[0] || size; }
      else if (op === 'Tm' && n.length === 6) { tm = n.slice(); lm = tm.slice(); }
      else if (op === 'Td' || op === 'TD') { lm = mul([1, 0, 0, 1, n[0], n[1]], lm); tm = lm.slice(); if (op === 'TD') lead = -n[1]; }
      else if (op === 'TL') lead = n[0];
      else if (op === 'T*') { lm = mul([1, 0, 0, 1, 0, -lead], lm); tm = lm.slice(); }
      else if (op === 'Tj' || op === "'" || op === '"') { const st2 = a.find((t) => t.str !== undefined); if (st2) show(decode(st2.str, font)); }
      else if (op === 'TJ') { const arr = (a.find((t) => t.arr) || { arr: [] }).arr; show(arr.map((t) => (t.str !== undefined ? decode(t.str, font) : (t.num < -200 ? ' ' : ''))).join('')); }
    }
  }
  // regroupe par ligne (y proche), trie par x
  items.sort((p, q) => Math.abs(p.y - q.y) > Math.min(p.h, q.h) * 0.45 ? q.y - p.y : p.x - q.x);
  const lines = [];
  for (const it of items) {
    const L = lines[lines.length - 1];
    if (L && Math.abs(L.y - it.y) <= Math.min(L.h, it.h) * 0.45) L.parts.push(it); else lines.push({ y: it.y, h: it.h, parts: [it] });
  }
  // les sorties wkhtmltopdf ont souvent y inversé : on garde l'ordre de lecture haut → bas
  // espaces : déduits de l'écart horizontal entre deux morceaux (largeur moyenne d'un caractère ≈ 0,5 × taille)
  return lines.map((l) => {
    const P = l.parts.sort((p, q) => p.x - q.x);
    let o = '';
    P.forEach((p, k) => {
      if (k) { const q = P[k - 1]; const gap = p.x - (q.x + q.t.length * q.h * 0.5); if (gap > q.h * 0.18) o += gap > q.h * 2.5 ? '\t' : ' '; }
      o += p.t;
    });
    return o.replace(/ +/g, ' ').replace(/ *\t[\t ]*/g, '\t').trim();
  }).filter(Boolean);
}
