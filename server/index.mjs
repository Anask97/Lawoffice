// The office's server: serves the site, signs people in, and keeps cases apart. See server/README.md.
process.env.TZ = 'Asia/Jerusalem';
import { createServer } from 'node:http';
import { createHash, createHmac, randomInt, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, extname } from 'node:path';
import { core, clean, compute, cleanPrices, forClient, ROOT } from './core.mjs';
import { open, sha, token } from './store.mjs';
import { verify, match } from './auth.mjs';
import { notifier } from './notify.mjs';
import { assistant } from './ai.mjs';

const E = process.env, DEV = E.DEV === '1', DIR = E.DATA_DIR || join(ROOT, 'data'), DAY = 864e5, MIN = 6e4;
const URL_ = (E.PUBLIC_URL || (DEV ? `http://localhost:${E.PORT || 8080}` : '')).replace(/\/$/, '');
if (!URL_ || (!DEV && !URL_.startsWith('https://'))) throw new Error('PUBLIC_URL must be the https address of the site, for example https://www.example.co.il');
if (DEV && !E.DATA_KEY) { mkdirSync(DIR, { recursive: true }); const f = join(DIR, 'dev.key'); if (!existsSync(f)) writeFileSync(f, randomBytes(32).toString('hex'), { mode: 0o600 }); E.DATA_KEY = readFileSync(f, 'utf8'); }
const SEC = URL_.startsWith('https://'), S = open(DIR, E.DATA_KEY), sms = notifier(DEV), ai = await assistant();
const stop = (code, say) => { throw { code, say }; };
const loadPrices = () => { const p = JSON.parse(S.meta('prices') || '{}'); core.setPrices(p); return p; }; let prices = loadPrices();

/* limits */
const seen = new Map();
function limit(key, max, ms, say = 'יותר מדי ניסיונות. חכו קצת ונסו שוב.') { const n = Date.now(), L = (seen.get(key) || []).filter((t) => t > n - ms); if (L.length >= max) stop(429, say); L.push(n); seen.set(key, L); }
setInterval(() => { const n = Date.now(); for (const [k, L] of seen) if (L.at(-1) < n - DAY) seen.delete(k); S.tidy(); }, 60 * MIN).unref();
const backup = () => { try { S.backup(); } catch (e) { console.error('backup failed:', e.message); } }; if (!DEV) { backup(); setInterval(backup, DAY).unref(); }

/* site files: only pages and assets, read once */
const site = new Map(), TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2' };
const csp = (html) => `default-src 'none'; script-src 'self' ${[...html.matchAll(/<script(?![^>]*type="application)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`).join(' ')}; worker-src 'self'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`;
function add(url, file, change = (x) => x) {
  let body = readFileSync(join(ROOT, file)); const ext = extname(file), h = { 'Content-Type': TYPES[ext] };
  if (ext === '.html') { const t = change(body.toString()); body = Buffer.from(t); h['Content-Security-Policy'] = csp(t); h['Cache-Control'] = 'no-cache'; } else h['Cache-Control'] = 'public, max-age=86400';
  h.ETag = '"' + sha(body).slice(0, 20) + '"'; site.set(url, { h, body, gz: /text|svg|xml|javascript/.test(h['Content-Type']) ? gzipSync(body) : null });
}
const mark = (m) => (t) => t.replace('<html ', `<html data-server="${m}" `);
for (const d of ['', 'ar/', 'en/', 'de/', 'tr/']) for (const f of readdirSync(join(ROOT, d))) if (f.endsWith('.html')) { add('/' + d + f, d + f, mark('client')); if (f === 'index.html') add('/' + d, d + f, mark('client')); }
add('/desk', 'index.html', (t) => mark('desk')(t).replace('<head>', '<head>\n<meta name="robots" content="noindex">'));
(function walk(d) { for (const f of readdirSync(join(ROOT, d))) { const p = d + '/' + f; if (statSync(join(ROOT, p)).isDirectory()) walk(p); else if (TYPES[extname(f)] && (d === 'assets/pdf' || !['.js', '.css'].includes(extname(f)))) add('/' + p, p); } })('assets');
for (const f of ['robots.txt', 'sitemap.xml']) if (existsSync(join(ROOT, f))) add('/' + f, f);

/* requests */
const ip = (q) => (E.TRUST_PROXY === '1' && String(q.headers['x-forwarded-for'] || '').split(',').at(-1).trim()) || q.socket.remoteAddress;
const cookie = (q, n) => (q.headers.cookie || '').split(/; */).find((x) => x.startsWith(n + '='))?.slice(n.length + 1);
const NAME = { client: (SEC ? '__Host-' : '') + 'kc', desk: (SEC ? '__Host-' : '') + 'kd' };
const setCookie = (r, kind, v, ms) => r.setHeader('Set-Cookie', `${NAME[kind]}=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${ms / 1000}${SEC ? '; Secure' : ''}`);
const userOf = (q) => { const w = S.who('desk', cookie(q, NAME.desk)); return w ? S.get('SELECT login, name, role FROM users WHERE login=? AND off=0', w) : null; };
const clientOf = (q) => S.who('client', cookie(q, NAME.client));
async function read(q, max) { const L = []; let n = 0; for await (const c of q) { n += c.length; if (n > max) stop(413, 'הקובץ גדול מדי.'); L.push(c); } return Buffer.concat(L); }
const json = async (q, max = 5e5) => { try { const x = JSON.parse(await read(q, max)); if (x && typeof x === 'object') return x; } catch (e) { if (e.code) throw e; } stop(400, 'הבקשה לא תקינה.'); };
const normal = (p) => { const d = String(p || '').replace(/[^\d+]/g, ''), n = d.startsWith('+') ? d : d.startsWith('972') ? '+' + d : d.startsWith('0') && !d.startsWith('00') ? '+972' + d.slice(1) : ''; return /^\+\d{9,15}$/.test(n) ? n : stop(400, 'כתבו מספר טלפון מלא, למשל 050-1234567.'); };
const kindOf = (b) => (b.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'image/jpeg' : b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'image/png' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : b.subarray(0, 5).toString() === '%PDF-' ? 'application/pdf' : null);
// One line with a link and no details: a text message is not a private place.
const TELL = { pay: 'הצעת המחיר מוכנה', info: 'המשרד שאל אתכם שאלה', done: 'התשובה של המשרד מוכנה', need: 'המשרד ביקש מסמך נוסף', btl: 'יש עדכון בתיק' };
const tell = (c, k) => { if (sms.on && TELL[k]) try { limit('tell:' + c.id, 4, DAY); sms.send(normal(c.data.phone), `משרד עו״ד מוניר כבהא: ${TELL[k]}. ${URL_}/#my`); } catch {} };
const tellOffice = (t) => { if (sms.on && E.OFFICE_PHONE) try { limit('office', 60, DAY); sms.send(E.OFFICE_PHONE, `${t} ${URL_}/desk`); } catch {} };

/* drafting in the background; the case shows "drafting" until it ends */
const busy = new Set();
// Never identity documents, payslips or a locked PDF; at most five files and 20 MB.
const images = (c) => { let sum = 0; return c.files.filter((f) => f.by === 'client' && !core.isId(f.need || '') && f.need !== 'תלושי שכר' && /^(image\/|application\/pdf$)/.test(f.type)).map((f) => ({ type: f.type, b: S.readFile(f.k) })).filter((x) => (x.type !== 'application/pdf' || !x.b.includes('/Encrypt')) && (sum += x.b.length) < 2e7).slice(0, 5).map((x) => ({ type: x.type, data: x.b.toString('base64') })); };
function finish(id, r) { const c = S.case(id); if (!c || c.status !== 'drafting') return; Object.assign(c, r); c.status = c.back || 'preview'; delete c.back; delete c.prog; c.draft ||= core.skeleton(c); S.save(c); }
function draft(c, extra) {
  if (!ai || !c.ai) return finish(c.id, {});
  try { limit('ai', +E.AI_DAILY || 200, DAY); limit('ai:' + c._client, 15, DAY); } catch { return finish(c.id, { aiError: 'ה־AI עמוס כרגע. עורך דין יכין את המסמך.' }); }
  busy.add(c.id); const t0 = Date.now(), first = (c.back || 'preview') === 'preview', step = (o) => { const n = S.case(c.id); if (n?.status === 'drafting') { n.prog = { at: t0, ...n.prog, ...o }; S.save(n); } }; step({});
  ai.draft(c, images(c), extra, step).then((r) => { const L = (x) => (x || []).map(String).slice(0, 6); finish(c.id, { byAi: 1, aiError: '', summary: String(r.summary), missing: L(r.missing), ...(first ? { aiAt: Date.now(), took: Date.now() - t0, checked: r.test ? r.test.length : null } : {}), flags: [...(r.cut ? ['הטיוטה נקטעה. יש להשלים את סופה.'] : []), ...(r.test ? r.test.map((x) => 'בבדיקה מול הפרטים: ' + x) : ['הבדיקה מול הפרטים לא הושלמה.']), ...L(r.flags)], outline: L(r.outline), draft: r.draft }); },
    (e) => { console.error('draft failed:', e.name, e.status || ''); finish(c.id, { aiError: 'ה־AI לא הצליח להכין טיוטה. עורך דין יכין אותה.' }); }).finally(() => busy.delete(c.id));
}
// A restart or a closed page must not leave a case stuck.
const heal = (c) => { if (c.status === 'drafting' && !busy.has(c.id) && Date.now() - c.updated > 10 * MIN) { finish(c.id, {}); return S.case(c.id); } return c; };

let pulse;
const api = {
  async 'GET me'({ desk, user, client }) {
    const base = { ai: !!ai };
    if (desk) return user ? { ...base, me: { name: user.name, role: user.role }, fixed: [], prices, staff: S.all('SELECT name FROM users WHERE off=0 ORDER BY role, name').map((u) => u.name) } : { ...base, me: null, fixed: [] };
    return { ...base, sms: sms.on, me: client ? { name: '' } : null, fixed: core.SERVICES.filter((s) => core.fixed(s.id)).map((s) => s.id) };
  },
  async 'POST login/start'({ q, from }) {
    if (!sms.on) stop(503, 'הכניסה עם קוד עוד לא זמינה. בקשו מהמשרד קישור.');
    const p = normal((await json(q)).phone), h = S.look(p); limit('sms-ip:' + from, 8, 60 * MIN); limit('sms:' + h, 3, 15 * MIN); limit('sms-all', +E.SMS_DAILY || 300, DAY);
    const code = String(randomInt(1e6)).padStart(6, '0'); S.run('INSERT INTO codes VALUES(?,?,?,0) ON CONFLICT(phone) DO UPDATE SET h=excluded.h, exp=excluded.exp, tries=0', h, sha(h + code), Date.now() + 10 * MIN);
    await sms.send(p, `הקוד לאזור האישי במשרד עו״ד מוניר כבהא: ${code}. אל תמסרו אותו לאף אחד.`); return {};
  },
  async 'POST login/check'({ q, r, from, client }) {
    const b = await json(q), p = normal(b.phone), h = S.look(p); limit('code-ip:' + from, 30, 60 * MIN);
    const row = S.get('UPDATE codes SET tries=tries+1 WHERE phone=? AND exp>? RETURNING h, tries', h, Date.now());
    if (!row || row.tries > 5 || row.h !== sha(h + String(b.code))) stop(400, 'הקוד לא נכון או שפג תוקפו.');
    S.run('DELETE FROM codes WHERE phone=?', h); const id = S.client(p);
    // Cases opened on this device before the phone was proven move to the proven client.
    if (client && client !== id && !S.get('SELECT phone FROM clients WHERE id=?', client)?.phone) for (const x of S.all('SELECT id FROM cases WHERE client=?', client)) { S.run('UPDATE cases SET client=? WHERE id=?', id, x.id); }
    setCookie(r, 'client', S.session('client', id, 30 * DAY), 30 * DAY); S.audit('client:' + id, 'login'); return {};
  },
  async 'POST login/invite'({ q, r, from }) {
    limit('inv-ip:' + from, 20, 60 * MIN); const h = sha(String((await json(q)).token)), row = S.get('DELETE FROM invites WHERE h=? AND exp>? RETURNING client', h, Date.now());
    if (!row) stop(400, 'הקישור כבר שומש או שפג תוקפו. בקשו מהמשרד קישור חדש.');
    setCookie(r, 'client', S.session('client', row.client, 30 * DAY), 30 * DAY); S.audit('client:' + row.client, 'login by link'); return {};
  },
  async 'POST office/login'({ q, r, from }) {
    const b = await json(q), login = String(b.user || '').toLowerCase().slice(0, 40); limit('desk-ip:' + from, 15, 15 * MIN);
    const u = S.get('SELECT * FROM users WHERE login=? AND off=0', login), good = await verify(b.pass, u?.pass), bad = () => { if (u) { S.run('UPDATE users SET fails=fails+1, lock=CASE WHEN fails>=5 THEN ? ELSE lock END WHERE login=?', Date.now() + 15 * MIN, login); S.audit(login, 'login failed'); } stop(400, 'הפרטים לא נכונים. בדקו שם, סיסמה וקוד.'); };
    if (u && u.lock > Date.now()) stop(429, 'יותר מדי ניסיונות. נסו שוב בעוד רבע שעה.');
    const step = good && match(Buffer.from(S.unseal(u.totp, 'user:' + login), 'hex'), String(b.code), S.get('SELECT step FROM users WHERE login=?', login).step); if (!step) bad();
    S.run('UPDATE users SET step=?, fails=0, lock=0 WHERE login=?', step, login); setCookie(r, 'desk', S.session('desk', login, 12 * 60 * MIN), 12 * 60 * MIN); S.audit(login, 'login'); return {};
  },
  async 'POST logout'({ q, r, desk }) { const k = desk ? 'desk' : 'client', t = cookie(q, NAME[k]); if (t) S.run('DELETE FROM sessions WHERE h=?', sha(t)); setCookie(r, k, '', 0); return {}; },
  async 'GET cases'({ url, who, client, show }) { if (!who) stop(401, 'צריך להיכנס מחדש.'); const x = S.changed(Math.max(0, +url.searchParams.get('since') || 0), client); return { ...x, cases: x.cases.map((c) => show(heal(c))) }; },
  async 'POST cases'({ q, r, desk, client, from, show }) {
    if (desk) stop(403, 'תיק חדש נפתח מצד הלקוח.'); const b = await json(q), s = core.svc(b.service); if (!s) stop(400, 'השירות לא נמצא.');
    if (!client && sms.on) stop(401, 'צריך לאמת את הטלפון.');
    if (s.pro && !['lawyer', 'job'].includes(s.id) && !(client && S.changed(0, client).cases.some((c) => c.service === 'lawyer' && c.status === 'done'))) stop(403, 'האזור נפתח אחרי שהמשרד בודק את הרישיון.');
    limit('new-ip:' + from, 20, DAY); const data = clean(s.id, b.data), extra = compute(s.id, data, +b.files || 0);
    if (s.fields.some((f) => f.type === 'sign') && !(b.sign === 'typed' || /^data:image\/png;base64,[A-Za-z0-9+/=]{100,300000}$/.test(b.sign || ''))) stop(400, 'חסרה חתימה.');
    if (!client) { client = S.client(null); setCookie(r, 'client', S.session('client', client, 30 * DAY), 30 * DAY); }
    if (S.get('SELECT count(*) n FROM cases WHERE client=?', client).n >= 40) stop(429, 'פתחתם הרבה תיקים. התקשרו למשרד.');
    const c = S.save({ id: token(9).replace(/[-_]/g, 'x'), service: s.id, created: Date.now(), msgs: [], files: [], data, ...extra, ...(b.sign && s.fields.some((f) => f.type === 'sign') ? { sign: b.sign } : {}), ai: !!b.ai && !!ai, status: 'drafting', back: s.pro ? 'sent' : 'preview', draft: '', missing: [], flags: [], outline: [], summary: '', aiError: '' }, client);
    S.audit('client:' + client, 'case opened', c.id); return { case: show(c) };
  },
  async 'POST cases/:id/data'({ q, c, desk, show }) {
    if (desk) stop(403, 'רק הלקוח מתקן את הפרטים שלו.');
    const b = await json(q), data = clean(c.service, b.data); c = S.case(c.id); if (!c || !['preview', 'sent'].includes(c.status)) stop(409, 'אי אפשר לשנות עכשיו. כתבו הודעה למשרד.'); delete c.money; Object.assign(c, { data, ...compute(c.service, data, c.files.length + (+b.files || 0)), ai: !!b.ai && !!ai, status: 'drafting', back: core.svc(c.service).pro ? 'sent' : 'preview', draft: '', byAi: 0, missing: [], flags: [], outline: [], summary: '', aiError: '' });
    if (b.sign && c.sign) c.sign = b.sign === 'typed' || /^data:image\/png;base64,[A-Za-z0-9+/=]{100,300000}$/.test(b.sign) ? b.sign : c.sign; return { case: show(S.save(c)) };
  },
  async 'POST cases/:id/start'({ c, desk, show }) { if (desk || c.status !== 'drafting') stop(409, 'התיק כבר בטיפול.'); if (!busy.has(c.id)) { draft(c); if (c.back === 'sent') tellOffice('בקשה חדשה באתר.'); } return { case: show(S.case(c.id)) }; },
  async 'POST cases/:id/redo'({ q, c, user, show }) { if (!user) stop(403, 'הפעולה הזו לא מותרת.'); const b = await json(q); c = S.case(c.id); if (!c || !core.OPEN(c) || c.status === 'drafting' || !c.ai || !ai) stop(409, 'אי אפשר להכין טיוטה עכשיו.'); Object.assign(c, { draft: String(b.draft ?? c.draft).slice(0, 2e5), back: c.status, status: 'drafting' }); c = S.save(c); draft(c, String(b.x || '').slice(0, 2000) + (c.draft ? '\nהטיוטה הקיימת:\n' + c.draft : '')); S.audit(user.login, 'redo', c.id); return { case: show(S.case(c.id)) }; },
  async 'POST cases/:id/do'({ q, id, user, client, show }) {
    const b = await json(q, 1e6), c = S.case(id) || stop(404, 'התיק לא נמצא.'), before = c.status, a = String(b.a), p = { ...(b.p && typeof b.p === 'object' ? b.p : {}), by: user?.name };
    if (a === 'answer' && !ai) stop(409, 'ה־AI לא זמין כרגע. כתבו את התשובות בהודעה.'); core.move(c, user ? user.role : 'client', a, p); if (a === 'answer') Object.assign(c, { status: 'drafting', back: 'preview' }); if (a === 'fdel') S.dropFile(String(p.k)); const n = S.save(c); S.audit(user ? user.login : 'client:' + client, a, id);
    if (user) { if (n.status !== before) tell(n, n.status); else if (['need', 'btl'].includes(a)) tell(n, a); } else if (a === 'send') tellOffice('לקוח שלח תיק לבדיקה.'); else if (a === 'msg') tellOffice('הודעה חדשה מלקוח.');
    if (a === 'answer') { draft(n, 'עדכן את הטיוטה הקיימת לפי ההשלמות של הלקוח.\nהטיוטה הקיימת:\n' + n.draft); return { case: show(S.case(id)) }; }
    return { case: show(n) };
  },
  async 'POST cases/:id/files'({ q, id, url, user, client, show }) {
    limit('up:' + (user?.login || client), 200, DAY); const b = await read(q, 15e6), type = kindOf(b); if (!type) stop(400, 'אפשר להעלות תמונה או PDF');
    const c = S.case(id); if (!c || c.files.length >= 80) stop(409, 'יש כבר יותר מדי קבצים בתיק.'); if (!core.OPEN(c) && !user) stop(409, 'התיק כבר נסגר.');
    const k = token(18), x = { k, n: (url.searchParams.get('name') || 'קובץ').replace(/[\u0000-\u001f]/g, '').slice(0, 80), need: (url.searchParams.get('need') || '').slice(0, 80), by: user ? 'office' : 'client', at: Date.now(), type, st: 'new' };
    S.putFile(k, id, type, b); c.files.push(x); S.save(c); S.audit(user ? user.login : 'client:' + client, 'file added', id); return { case: show(S.case(id)) };
  },
  async 'POST cases/:id/invite'({ c, user }) { if (!user) stop(403, 'הפעולה הזו לא מותרת.'); const t = token(); S.run('INSERT INTO invites VALUES(?,?,?)', sha(t), c._client, Date.now() + 2 * DAY); S.audit(user.login, 'invite', c.id); return { url: `${URL_}/#in-${t}` }; },
  async 'DELETE cases/:id'({ c, user }) { if (user?.role !== 'lawyer') stop(403, 'רק עורך דין יכול למחוק תיק.'); if (core.OPEN(c)) stop(409, 'קודם סוגרים את התיק.'); S.remove(c); S.audit(user.login, 'case deleted', c.id); return {}; },
  async 'POST prices'({ q, user }) { if (!user) stop(403, 'הפעולה הזו לא מותרת.'); S.meta('prices', JSON.stringify(cleanPrices((await json(q)).prices))); S.audit(user.login, 'prices'); prices = loadPrices(); return { prices }; },
  async 'POST hit'({ q, from }) { const b = await json(q, 500); if (!site.get(b.page)?.h['Content-Security-Policy'] || !['view', 'tel', 'wa', 'form'].includes(b.what)) return {}; try { limit('hit:' + from, 300, 60 * MIN); } catch { return {}; } S.run('INSERT INTO hits VALUES(?,?,?,1) ON CONFLICT(day, page, what) DO UPDATE SET n=n+1', new Date().toISOString().slice(0, 10), b.page, b.what); return {}; },
  async 'GET stats'({ user }) { if (!user) stop(403, 'הפעולה הזו לא מותרת.'); const d = new Date(Date.now() - 30 * DAY).toISOString().slice(0, 10); return { all: Object.fromEntries(S.all('SELECT what, sum(n) n FROM hits WHERE day>=? GROUP BY what', d).map((r) => [r.what, r.n])), pages: S.all("SELECT page, sum(n) n FROM hits WHERE day>=? AND what='view' GROUP BY page ORDER BY n DESC LIMIT 8", d) }; },
  // Two totals for the board on the home page. Small numbers are not shown: they say little, and could point to a person.
  async 'GET pulse'() { if (!pulse || Date.now() - pulse.at > 5 * MIN) { const L = S.changed(0).cases.filter((c) => !core.svc(c.service).pro), big = (n) => (n >= 10 ? n : 0); pulse = { at: Date.now(), open: big(L.filter((c) => core.OPEN(c) && c.status !== 'preview').length), done: big(L.filter((c) => c.status === 'done' && c.approved > Date.now() - 30 * DAY).length) }; } return { open: pulse.open, done: pulse.done }; },
  async 'POST tell'({ q, from }) { if (!ai) stop(503, 'ה־AI לא זמין כרגע. אפשר למלא את הטופס לבד.'); const b = await json(q, 2e4), s = core.svc(b.id); if (!s || s.pro) stop(400, 'השירות לא נמצא.'); limit('tell-ip:' + from, 15, DAY); limit('ai', +E.AI_DAILY || 200, DAY); return ai.tell(s.id, String(b.text || '').slice(0, 3000)); },
  async 'POST ask'({ q, from }) { if (!ai) stop(503, ''); limit('ask:' + from, 10, 60 * MIN); limit('ai', +E.AI_DAILY || 200, DAY); return ai.route(String((await json(q)).text || '').slice(0, 1500)); },
  async 'POST slip'({ q, from, client }) {
    if (!ai) stop(503, ''); if (!client && sms.on) stop(401, 'צריך לאמת את הטלפון.'); limit('slip:' + from, 8, DAY); limit('ai', +E.AI_DAILY || 200, DAY);
    const L = ((await json(q, 16e6)).imgs || []).slice(0, 3).map((x) => { const b = Buffer.from(String(x.data), 'base64'), type = kindOf(b); if (!type?.startsWith('image/')) stop(400, 'צריך צילום של תלוש.'); return { type, data: b.toString('base64') }; }); if (!L.length) stop(400, 'צריך צילום של תלוש.'); return ai.slip(L);
  },
  // From the payment provider, or an automation that listens to it: {case, sum, ref, at}, signed with PAY_HOOK_SECRET.
  async 'POST pay/hook'({ q }) {
    if (!E.PAY_HOOK_SECRET) stop(404, ''); const raw = await read(q, 2e4), sig = String(q.headers['x-signature'] || ''), want = createHmac('sha256', E.PAY_HOOK_SECRET).update(raw).digest('hex');
    if (sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want))) stop(403, 'bad signature');
    let b; try { b = JSON.parse(raw); } catch { stop(400, 'bad json'); } if (!(Math.abs(Date.now() - +b.at) < 10 * MIN)) stop(400, 'stale'); if (!b.ref) stop(400, 'ref missing');
    if (S.get('SELECT 1 FROM refs WHERE ref=?', String(b.ref))) return { ok: true, again: true };
    const c = S.case(b.case); if (!c) stop(404, 'no case'); if (Math.abs(core.sumOf(c) - +b.sum) > .009) { S.audit('payment', 'wrong sum ' + (+b.sum), c.id); stop(409, 'wrong sum'); }
    core.move(c, 'system', 'paid', { how: 'אשראי באתר', ref: String(b.ref) }); S.save(c); S.run('INSERT INTO refs VALUES(?,?)', String(b.ref), Date.now()); S.audit('payment', 'paid', c.id); tellOffice('התקבל תשלום.'); return { ok: true };
  },
};
const routes = Object.entries(api).map(([k, fn]) => { const [m, p] = k.split(' '); return [m, new RegExp('^' + p.replace(':id', '([\\w-]{1,40})') + '$'), fn]; });

async function handle(q, r) {
  const url = new URL(q.url, URL_), p = url.pathname;
  r.setHeader('X-Content-Type-Options', 'nosniff'); r.setHeader('Referrer-Policy', 'same-origin'); r.setHeader('X-Frame-Options', 'DENY'); r.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()'); if (SEC) r.setHeader('Strict-Transport-Security', 'max-age=31536000');
  if (!p.startsWith('/api/')) {
    if (!['GET', 'HEAD'].includes(q.method)) stop(405, ''); if (p === '/health') return r.end('ok');
    const f = site.get(p); if (!f) { r.statusCode = 404; r.setHeader('Content-Type', 'text/html; charset=utf-8'); return r.end('<!DOCTYPE html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>הדף לא נמצא</title><body style="font:18px sans-serif;padding:3rem"><h1>הדף לא נמצא</h1><p><a href="/">לדף הבית</a></p>'); }
    for (const [k, v] of Object.entries(f.h)) r.setHeader(k, v); if (q.headers['if-none-match'] === f.h.ETag) { r.statusCode = 304; return r.end(); }
    if (f.gz) r.setHeader('Vary', 'Accept-Encoding'); const gz = f.gz && /\bgzip\b/.test(q.headers['accept-encoding'] || ''); if (gz) r.setHeader('Content-Encoding', 'gzip'); return r.end(q.method === 'HEAD' ? '' : gz ? f.gz : f.body);
  }
  r.setHeader('Cache-Control', 'no-store'); const path = p.slice(5), from = ip(q);
  const file = path.match(/^files\/([\w-]{10,40})$/);
  if (file && q.method === 'GET') {
    const row = S.get('SELECT * FROM files WHERE k=?', file[1]), u = userOf(q), cl = clientOf(q), c = row && S.case(row.kase); if (!row || !(u || cl && c._client === cl)) stop(404, 'הקובץ לא נמצא.');
    if (u) S.audit(u.login, 'file opened', row.kase); r.setHeader('Content-Type', row.type); r.setHeader('Content-Security-Policy', "default-src 'none'"); r.setHeader('Content-Disposition', row.type === 'application/pdf' ? 'attachment; filename="document.pdf"' : 'inline'); return r.end(S.readFile(file[1]));
  }
  // Another site can neither add this header nor share our origin.
  if (path !== 'pay/hook' && (!['client', 'desk'].includes(q.headers['x-kabaha']) || (q.headers.origin && q.headers.origin !== URL_))) stop(403, 'הבקשה נדחתה.');
  const desk = q.headers['x-kabaha'] === 'desk', user = desk ? userOf(q) : null, client = desk ? undefined : clientOf(q) || undefined, who = user || client;
  for (const [m, re, fn] of routes) {
    const x = m === q.method && path.match(re); if (!x) continue; const o = { q, r, url, from, desk, user, client, who, id: x[1], show: (c) => { const { _client, ...y } = c; return user ? y : forClient(y); } };
    if (x[1]) { if (!who) stop(401, 'צריך להיכנס מחדש.'); o.c = S.case(x[1]); if (!o.c || !user && o.c._client !== client) stop(404, 'התיק לא נמצא.'); }
    const out = JSON.stringify(await fn(o)); r.setHeader('Content-Type', 'application/json; charset=utf-8'); return r.end(out);
  }
  stop(404, 'לא נמצא.');
}
export const server = createServer((q, r) => handle(q, r).catch((e) => {
  const known = e && typeof e === 'object' && 'say' in e; if (!known) console.error(q.method, q.url.split('?')[0].replace(/[\w-]{12,}/g, ':id'), e?.name, e?.message);
  if (r.headersSent) return r.destroy(); r.statusCode = known ? e.code || 400 : 500; r.setHeader('Content-Type', 'application/json; charset=utf-8'); if (!q.complete) r.setHeader('Connection', 'close'); r.end(JSON.stringify({ error: known ? e.say : 'משהו השתבש אצלנו. נסו שוב.' }));
}));
server.requestTimeout = 120000; server.headersTimeout = 15000;
server.listen(+E.PORT || 8080, () => console.log(`Ready on port ${server.address().port}. Messages: ${sms.on ? sms.name : 'off'}. Assistant: ${ai ? 'on' : 'off'}.`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { server.close(() => { S.close(); process.exit(0); }); setTimeout(() => process.exit(0), 5000).unref(); });
