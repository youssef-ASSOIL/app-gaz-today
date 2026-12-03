// Notifications « push » sur le téléphone (Web Push + VAPID), sans dépendance npm.
// On envoie une notification SANS contenu (le service worker affiche un texte fixe) :
// pas besoin de chiffrer de message, seulement de signer la demande (VAPID, ES256).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import http from 'node:http';

const b64u = (buf) => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export function loadVapid(dir) {
  const f = path.join(dir, 'vapid.json');
  if (fs.existsSync(f)) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { /* on refait */ } }
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const jwk = publicKey.export({ format: 'jwk' });
  const raw = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')]);
  const v = { publicKey: b64u(raw), privatePem: privateKey.export({ format: 'pem', type: 'pkcs8' }), subject: 'mailto:contact@gaztoday.com' };
  fs.writeFileSync(f, JSON.stringify(v), { mode: 0o600 });
  return v;
}

function vapidJwt(v, aud) {
  const h = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const p = b64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: v.subject }));
  const sig = crypto.sign('sha256', Buffer.from(h + '.' + p), { key: v.privatePem, dsaEncoding: 'ieee-p1363' });
  return h + '.' + p + '.' + b64u(sig);
}

// envoie une notification vide → résout le code HTTP (201 = OK, 404/410 = abonnement expiré)
export function sendPush(v, sub, { ttl = 3 * 3600, request } = {}) {
  return new Promise((resolve) => {
    let u;
    try { u = new URL(sub.endpoint); } catch (e) { return resolve(400); }
    if (u.protocol !== 'https:' && !(u.hostname === '127.0.0.1' || u.hostname === 'localhost')) return resolve(400);
    if (!request) request = u.protocol === 'http:' ? http.request : https.request; // http seulement pour les essais en local
    const headers = { TTL: String(ttl), Urgency: 'high', 'Content-Length': '0', Authorization: `vapid t=${vapidJwt(v, u.origin)}, k=${v.publicKey}` };
    const req = request(u, { method: 'POST', headers, timeout: 15000 }, (res) => { res.resume(); resolve(res.statusCode); });
    req.on('timeout', () => { req.destroy(); resolve(0); });
    req.on('error', () => resolve(0));
    req.end();
  });
}

// heure et date au Maroc (quel que soit le fuseau du serveur)
export function nowMa() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, h: +p.hour, m: +p.minute };
}
