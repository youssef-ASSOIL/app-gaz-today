// PostgreSQL pour GazToday, sans dépendance npm : on parle à la base avec le client officiel « psql »
// (installé avec PostgreSQL sur le serveur). Connexion par les variables PGHOST / PGPORT / PGUSER /
// PGPASSWORD / PGDATABASE (fichier /etc/gaztoday.env, lisible seulement par root et le service).
//
// Tables :
//   gt_kv          : une ligne par donnée (clé → valeur JSON), la version actuelle
//   gt_kv_history  : copies anciennes (au plus une toutes les 30 min par clé, gardées 14 jours)
//                    → on peut revenir en arrière sur une donnée (deploy/pg-restaurer.sh)
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';

export const pgEnabled = () => !!process.env.PGDATABASE && process.env.GT_PG !== '0';

const FS = '\x1f', RS = '\x1e';
function psql(sql, timeout = 60000) {
  return new Promise((resolve, reject) => {
    const p = spawn('psql', ['-X', '-q', '-v', 'ON_ERROR_STOP=1', '-A', '-t', '-F', FS, '-R', RS], { env: process.env, stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [], err = [];
    const timer = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('psql : délai dépassé')); }, timeout);
    p.stdout.on('data', (d) => out.push(d));
    p.stderr.on('data', (d) => err.push(d));
    p.on('error', (e) => { clearTimeout(timer); reject(e); });
    p.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(Buffer.concat(out).toString('utf8'));
      else reject(new Error(Buffer.concat(err).toString('utf8').trim() || 'psql code ' + code));
    });
    p.stdin.end(sql);
  });
}

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
// texte JSON entre « dollar quotes » avec une étiquette aléatoire (aucun échappement nécessaire)
function dq(text) {
  let tag;
  do { tag = '$gt' + crypto.randomBytes(6).toString('hex') + '$'; } while (text.includes(tag));
  return tag + text + tag;
}

export async function pgInit() {
  await psql(`
    CREATE TABLE IF NOT EXISTS gt_kv (key text PRIMARY KEY, value json NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
    CREATE TABLE IF NOT EXISTS gt_kv_history (id bigserial PRIMARY KEY, key text NOT NULL, value json NOT NULL, at timestamptz NOT NULL DEFAULT now());
    CREATE INDEX IF NOT EXISTS gt_kv_history_key_at ON gt_kv_history (key, at DESC);
    DELETE FROM gt_kv_history WHERE at < now() - interval '14 days';
  `);
}

export async function pgLoad() {
  const txt = await psql('SELECT key, value::text FROM gt_kv;');
  const m = new Map();
  txt.split(RS).forEach((row) => {
    if (!row.trim()) return;
    const i = row.indexOf(FS);
    if (i < 0) return;
    m.set(row.slice(0, i).replace(/^\n/, ''), JSON.parse(row.slice(i + 1)));
  });
  return m;
}

// pairs : [[clé, texteJSON], …] — tout dans une seule transaction
export async function pgWrite(pairs) {
  if (!pairs.length) return;
  const sql = ['BEGIN;'];
  pairs.forEach(([k, json]) => {
    sql.push(`INSERT INTO gt_kv (key, value, updated_at) VALUES (${lit(k)}, ${dq(json)}::json, now())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();`);
    sql.push(`INSERT INTO gt_kv_history (key, value) SELECT key, value FROM gt_kv WHERE key = ${lit(k)}
      AND NOT EXISTS (SELECT 1 FROM gt_kv_history WHERE key = ${lit(k)} AND at > now() - interval '30 minutes');`);
  });
  sql.push('COMMIT;');
  await psql(sql.join('\n'), 120000);
}

export const pgPrune = () => psql("DELETE FROM gt_kv_history WHERE at < now() - interval '14 days';");

// après une restauration complète : on enlève les clés qui n'existent plus
export async function pgKeepOnly(keys) {
  if (!keys.length) return;
  await psql(`DELETE FROM gt_kv WHERE key NOT IN (${keys.map(lit).join(', ')});`);
}
