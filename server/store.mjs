// SQLite storage. Case contents, phones and files are encrypted (AES-256-GCM) with DATA_KEY, which is never stored next to them.
import { DatabaseSync } from 'node:sqlite';
import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes, createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const sha = (x) => createHash('sha256').update(x).digest('hex');
export const token = (n = 32) => randomBytes(n).toString('base64url');
export function open(dir, keyHex) {
  if (!/^[0-9a-f]{64}$/i.test(keyHex || '')) throw new Error('DATA_KEY must be 64 hex characters. Create one with: openssl rand -hex 32');
  mkdirSync(join(dir, 'files'), { recursive: true, mode: 0o700 });
  const derive = (use) => Buffer.from(hkdfSync('sha256', Buffer.from(keyHex, 'hex'), 'kabaha', use, 32)), kData = derive('data'), kLook = derive('lookup');
  const seal = (buf, ad) => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', kData, iv); c.setAAD(Buffer.from(ad)); return Buffer.concat([iv, c.update(buf), c.final(), c.getAuthTag()]); };
  const unseal = (b, ad) => { b = Buffer.from(b); const d = createDecipheriv('aes-256-gcm', kData, b.subarray(0, 12)); d.setAAD(Buffer.from(ad)); d.setAuthTag(b.subarray(-16)); return Buffer.concat([d.update(b.subarray(12, -16)), d.final()]); };
  const look = (x) => createHmac('sha256', kLook).update(x).digest('hex');
  const db = new DatabaseSync(join(dir, 'office.db'));
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON; PRAGMA busy_timeout=4000;
    CREATE TABLE IF NOT EXISTS clients(id TEXT PRIMARY KEY, phone TEXT UNIQUE, body BLOB, created INTEGER);
    CREATE TABLE IF NOT EXISTS cases(id TEXT PRIMARY KEY, client TEXT NOT NULL REFERENCES clients(id), body BLOB NOT NULL, rev INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS cases_client ON cases(client); CREATE INDEX IF NOT EXISTS cases_rev ON cases(rev);
    CREATE TABLE IF NOT EXISTS files(k TEXT PRIMARY KEY, kase TEXT NOT NULL REFERENCES cases(id), type TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS gone(id TEXT PRIMARY KEY, client TEXT, rev INTEGER);
    CREATE TABLE IF NOT EXISTS sessions(h TEXT PRIMARY KEY, kind TEXT, who TEXT, exp INTEGER);
    CREATE TABLE IF NOT EXISTS codes(phone TEXT PRIMARY KEY, h TEXT, exp INTEGER, tries INTEGER);
    CREATE TABLE IF NOT EXISTS invites(h TEXT PRIMARY KEY, client TEXT, exp INTEGER);
    CREATE TABLE IF NOT EXISTS users(login TEXT PRIMARY KEY, name TEXT, role TEXT, pass TEXT, totp BLOB, step INTEGER DEFAULT 0, fails INTEGER DEFAULT 0, lock INTEGER DEFAULT 0, off INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS audit(at INTEGER, who TEXT, act TEXT, kase TEXT);
    CREATE TABLE IF NOT EXISTS refs(ref TEXT PRIMARY KEY, at INTEGER);
    CREATE TABLE IF NOT EXISTS hits(day TEXT, page TEXT, what TEXT, n INTEGER, PRIMARY KEY(day, page, what));
    CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT);`);
  const q = new Map(), sql = (s) => q.get(s) || q.set(s, db.prepare(s)).get(s);
  const get = (s, ...a) => sql(s).get(...a), all = (s, ...a) => sql(s).all(...a), run = (s, ...a) => sql(s).run(...a);
  // Revisions only grow, so a page can ask for what changed since its last look.
  const rev = () => Number(get("INSERT INTO meta VALUES('rev','1') ON CONFLICT(k) DO UPDATE SET v=CAST(v AS INTEGER)+1 RETURNING v").v);
  const S = {
    get, all, run, look,
    seal: (s, ad) => seal(Buffer.from(s), ad), unseal: (b, ad) => unseal(b, ad).toString(),
    case(id) { const r = get('SELECT * FROM cases WHERE id=?', String(id)); return r && Object.assign(JSON.parse(unseal(r.body, 'case:' + r.id)), { _client: r.client }); },
    save(c, client) { const { _client, ...x } = c; x.updated = Date.now(); c.updated = x.updated; run('INSERT INTO cases VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body, rev=excluded.rev', c.id, client || _client, seal(Buffer.from(JSON.stringify(x)), 'case:' + c.id), rev()); return S.case(c.id); },
    changed(since, client) { const now = Number(get("SELECT v FROM meta WHERE k='rev'")?.v || 0), w = client ? ' AND client=?' : '', a = client ? [since, client] : [since]; return { now, cases: all('SELECT id FROM cases WHERE rev>?' + w, ...a).map((r) => S.case(r.id)), gone: since ? all('SELECT id FROM gone WHERE rev>?' + w, ...a).map((r) => r.id) : [] }; },
    remove(c) { for (const f of all('SELECT k FROM files WHERE kase=?', c.id)) S.dropFile(f.k); run('DELETE FROM cases WHERE id=?', c.id); run('INSERT INTO gone VALUES(?,?,?)', c.id, c._client, rev()); if (!get('SELECT 1 FROM cases WHERE client=?', c._client)) { run("DELETE FROM sessions WHERE kind='client' AND who=?", c._client); run('DELETE FROM invites WHERE client=?', c._client); run('DELETE FROM clients WHERE id=?', c._client); } },
    putFile(k, kase, type, buf) { writeFileSync(join(dir, 'files', k), seal(buf, 'file:' + k), { mode: 0o600 }); run('INSERT INTO files VALUES(?,?,?)', k, kase, type); },
    readFile: (k) => unseal(readFileSync(join(dir, 'files', k)), 'file:' + k),
    dropFile(k) { rmSync(join(dir, 'files', k), { force: true }); run('DELETE FROM files WHERE k=?', k); },
    client(phone) { const h = phone && look(phone), r = h && get('SELECT id FROM clients WHERE phone=?', h); if (r) return r.id; const id = token(12); run('INSERT INTO clients VALUES(?,?,?,?)', id, h || null, phone ? seal(Buffer.from(phone), 'client:' + id) : null, Date.now()); return id; },
    session(kind, who, ms) { const t = token(); run('INSERT INTO sessions VALUES(?,?,?,?)', sha(t), kind, who, Date.now() + ms); return t; },
    who(kind, t) { return t ? get('SELECT who FROM sessions WHERE h=? AND kind=? AND exp>?', sha(t), kind, Date.now())?.who : null; },
    audit: (who, act, kase = '') => run('INSERT INTO audit VALUES(?,?,?,?)', Date.now(), who, act, kase),
    meta: (k, v) => (v === undefined ? get('SELECT v FROM meta WHERE k=?', k)?.v : run('INSERT INTO meta VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, v)),
    tidy() { const n = Date.now(); for (const t of ['sessions', 'codes', 'invites']) run(`DELETE FROM ${t} WHERE exp<?`, n); },
    // Seven daily copies of the database. The host has to copy data/ (without the key) somewhere else as well.
    backup() { const b = join(dir, 'backup'); mkdirSync(b, { recursive: true, mode: 0o700 }); const f = join(b, new Date().toISOString().slice(0, 10) + '.db'); rmSync(f, { force: true }); db.exec(`VACUUM INTO '${f.replaceAll("'", "''")}'`); for (const x of readdirSync(b).filter((x) => /^\d{4}-\d\d-\d\d\.db$/.test(x)).sort().slice(0, -7)) rmSync(join(b, x)); },
    close: () => db.close(),
  };
  return S;
}
