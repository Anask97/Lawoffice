// Runs the real server against fake message and assistant services. Usage: node --test server/test.mjs
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createHmac } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { totp } from './auth.mjs';

const here = import.meta.dirname, dir = mkdtempSync(join(tmpdir(), 'kabaha-')), KEY = 'ab'.repeat(32), HOOK = 'hook-secret', kids = [], sms = [], asked = [];
const free = () => new Promise((ok) => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
let fake, U, U2, admin = {}, staff = {};
const un32 = (s) => { let b = ''; for (const c of s) b += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0'); return Buffer.from(b.match(/.{8}/g).map((x) => parseInt(x, 2))); };
async function up(data, extra) {
  const port = await free(), url = `http://localhost:${port}`, k = spawn(process.execPath, [join(here, 'index.mjs')], { env: { PATH: process.env.PATH, DEV: '1', PORT: port, PUBLIC_URL: url, DATA_DIR: data, DATA_KEY: KEY, ...extra }, stdio: ['ignore', 'ignore', 'inherit'] });
  kids.push(k); for (let i = 0; i < 100; i++) { try { if ((await fetch(url + '/health')).ok) return url; } catch {} await new Promise((r) => setTimeout(r, 100)); } throw new Error('server did not start');
}
const sse = (text) => [['message_start', { message: { id: 'm', type: 'message', role: 'assistant', model: 'x', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } }], ['content_block_start', { index: 0, content_block: { type: 'text', text: '' } }], ['content_block_delta', { index: 0, delta: { type: 'text_delta', text } }], ['content_block_stop', { index: 0 }], ['message_delta', { delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 5 } }], ['message_stop', {}]].map(([type, d]) => `event: ${type}\ndata: ${JSON.stringify({ type, ...d })}\n\n`).join('');
class Browser {
  constructor(url, kind = 'client') { this.u = url; this.kind = kind; this.jar = ''; }
  async go(m, path, body, h = {}) { const raw = Buffer.isBuffer(body), r = await fetch(this.u + '/api/' + path, { method: m, headers: { 'x-kabaha': this.kind, cookie: this.jar, ...h }, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) }); for (const c of r.headers.getSetCookie()) this.jar = c.split(';')[0]; const t = await r.text(); let j; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t, h: r.headers }; }
}
const RENT = { side: 'בעל הנכס', kind: 'דירה או בית', addr: 'רחוב 1', other: 'שוכר', rent: '3000', start: '2027-01-01', months: '12', option: 'שנה נוספת', sec: 'ערבים', reg: 'כן', name: 'דנה', phone: '050-1234567' };
const DEBT = { side: 'אני חייב כסף', sum: '9000', who: 'אדם פרטי', stage: 'קיבלתי מכתב', file: 'אין אזהרה', more: 'סיפור סודי', name: 'סאמי', phone: '0521111111' };
const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.from('PRIVATE-PICTURE')]);
async function login(b, phone) { assert.equal((await b.go('POST', 'login/start', { phone })).s, 200); const code = sms.at(-1).text.match(/\d{6}/)[0]; const r = await b.go('POST', 'login/check', { phone, code }); assert.equal(r.s, 200, r.t); return code; }
let ahead = 0;
async function office(url, u) { const b = new Browser(url, 'desk'), r = await b.go('POST', 'office/login', { user: u.login, pass: u.pass, code: totp(u.key, Math.floor(Date.now() / 30000) + (ahead++ % 2)) }); assert.equal(r.s, 200, r.t); return b; }

before(async () => {
  fake = createServer(async (q, r) => { let b = ''; for await (const c of q) b += c; if (q.url === '/sms') { sms.push(JSON.parse(b)); return r.end('{}'); } const x = JSON.parse(b); asked.push({ x, h: q.headers }); r.writeHead(200, { 'content-type': 'text/event-stream' }); r.end(sse(x.output_config.format ? JSON.stringify({ summary: 'פנימי', missing: ['חסר'], flags: ['סודי למשרד'], outline: ['פרק'], issues: ['סכום לא תואם'], fields: [{ k: 'side', v: 'אני חייב כסף' }] }) : 'מכתב מלא. '.repeat(200) + 'סוף סודי')); }).listen(0);
  const f = `http://localhost:${fake.address().port}`, A = join(dir, 'a'), cli = (...a) => execFileSync(process.execPath, ['--disable-warning=ExperimentalWarning', join(here, 'user.mjs'), ...a], { env: { PATH: process.env.PATH, DATA_DIR: A, DATA_KEY: KEY } }).toString();
  for (const [o, l, role] of [[admin, 'munir', 'lawyer'], [staff, 'anas', 'staff']]) { const t = cli('add', l, role, 'שם ' + l); Object.assign(o, { login: l, pass: t.match(/Password:\s+(\S+)/)[1], key: un32(t.match(/App key:\s+(\S+)/)[1]) }); }
  U = await up(A, { NOTIFY_URL: f + '/sms', PAY_HOOK_SECRET: HOOK, ANTHROPIC_API_KEY: 'test', ANTHROPIC_BASE_URL: f, OFFICE_PHONE: '+972500000000' });
  U2 = await up(join(dir, 'b'), {});
});
after(() => { kids.forEach((k) => k.kill()); fake.close(); });

test('case life: open, pay, approve; the client cannot skip a step', async () => {
  const a = new Browser(U), b = new Browser(U);
  assert.equal((await a.go('POST', 'cases', { service: 'rent', data: RENT })).s, 401, 'phone must be proven first');
  const code = await login(a, '050-1234567'); await login(b, '0529999999');
  assert.equal((await b.go('POST', 'login/check', { phone: '0501234567', code })).s, 400, 'a code works once');
  let r = await a.go('POST', 'cases', { service: 'rent', data: { ...RENT, evil: 'x' }, ai: false, status: 'done' }); assert.equal(r.s, 200, r.t); const id = r.j.case.id; assert.equal(r.j.case.status, 'drafting'); assert.ok(!('evil' in r.j.case.data));
  assert.equal((await a.go('POST', `cases/${id}/start`, {})).j.case.status, 'preview');
  const act = (x, y, p) => x.go('POST', `cases/${id}/do`, { a: y, p });
  for (const [m, p, body] of [['POST', `cases/${id}/do`, { a: 'msg', p: { t: 'x' } }], ['POST', `cases/${id}/data`, { data: RENT }], ['POST', `cases/${id}/start`, {}], ['POST', `cases/${id}/files`, PNG]]) assert.equal((await b.go(m, p, body)).s, 404, 'stranger ' + p);
  assert.equal((await b.go('GET', 'cases?since=0')).j.cases.length, 0);
  for (const x of ['paid', 'free', 'approve', 'quote', 'draft', 'close', 'verify', 'link', 'toString', '__proto__', 'constructor']) assert.equal((await act(a, x, { fee: 1, draft: 'x' })).s, 400, 'client may not ' + x);
  assert.equal((await a.go('POST', `cases/${id}/redo`, {})).s, 403); assert.equal((await a.go('POST', `cases/${id}/invite`, {})).s, 403); assert.equal((await a.go('DELETE', `cases/${id}`)).s, 403); assert.equal((await a.go('POST', 'prices', { prices: {} })).s, 403);
  r = await act(a, 'send'); assert.equal(r.j.case.status, 'pay'); assert.equal(r.j.case.quote.fee, 150);
  const hook = (body, sig) => fetch(U + '/api/pay/hook', { method: 'POST', body, headers: { 'x-signature': sig ?? createHmac('sha256', HOOK).update(body).digest('hex') } }), pay = (x) => JSON.stringify({ case: id, sum: 177, ref: 'r1', at: Date.now(), ...x });
  assert.equal((await hook(pay(), '0'.repeat(64))).status, 403); assert.equal((await hook(pay({ sum: 1 }))).status, 409); assert.equal((await hook(pay({ at: 1 }))).status, 400); assert.equal((await hook(pay())).status, 200); assert.equal((await (await hook(pay())).json()).again, true);
  const s = await office(U, staff), l = await office(U, admin);
  assert.equal((await act(s, 'draft', { draft: 'נוסח סודי' })).s, 200); await act(s, 'note', { t: 'הערה פנימית' });
  const seen = await a.go('GET', 'cases?since=0'); assert.ok(!/נוסח סודי|הערה פנימית/.test(seen.t), 'draft and notes stay in the office'); assert.equal(seen.j.cases[0].status, 'review');
  assert.equal((await act(s, 'approve', { draft: 'x' })).s, 400, 'office staff cannot approve'); assert.equal((await act(l, 'approve', { draft: '[להשלמה: שם]' })).s, 400);
  r = await act(l, 'approve', { draft: 'חוזה סופי' }); assert.equal(r.j.case.status, 'done'); assert.equal(r.j.case.approver, 'שם munir');
  assert.equal((await a.go('GET', 'cases?since=0')).j.cases[0].draft, 'חוזה סופי'); assert.ok(sms.some((m) => m.to === '+972501234567' && m.text.includes('/#my') && !m.text.includes('חוזה')));
  assert.equal((await s.go('DELETE', `cases/${id}`)).s, 403); const from = (await a.go('GET', 'cases?since=0')).j.now; assert.equal((await l.go('DELETE', `cases/${id}`)).s, 200); assert.equal((await a.go('GET', 'cases?since=' + from)).s, 401, 'last case gone, access gone');
});
test('files: private, checked, encrypted on disk', async () => {
  const a = new Browser(U), b = new Browser(U); await login(a, '0533333333'); await login(b, '0544444444'); const id = (await a.go('POST', 'cases', { service: 'debt', data: DEBT, ai: true })).j.case.id;
  assert.equal((await a.go('POST', `cases/${id}/files?name=x.png&need=x`, Buffer.from('<svg onload=1>'))).s, 400); const r = await a.go('POST', `cases/${id}/files?name=${encodeURIComponent('<b>.png')}&need=x`, PNG), k = r.j.case.files[0].k;
  assert.equal((await b.go('GET', 'files/' + k)).s, 404); assert.equal((await new Browser(U).go('GET', 'files/' + k)).s, 404); const ok = await a.go('GET', 'files/' + k); assert.equal(ok.s, 200); assert.equal(ok.h.get('content-type'), 'image/png'); assert.ok(ok.t.includes('PRIVATE-PICTURE')); assert.equal((await a.go('GET', 'files/..%2foffice.db')).s, 404);
  for (const f of ['office.db', 'office.db-wal', ...readdirSync(join(dir, 'a/files')).map((x) => 'files/' + x)]) if (existsSync(join(dir, 'a', f))) { const x = readFileSync(join(dir, 'a', f)); for (const s of ['PRIVATE-PICTURE', 'סיפור סודי', '0521111111', '+972533333333']) assert.ok(!x.includes(Buffer.from(s)), s + ' readable in ' + f); }
  // The assistant gets the picture and cleaned data; the client gets only the opening of its draft.
  await a.go('POST', `cases/${id}/start`, {}); let c; for (let i = 0; i < 50; i++) { c = (await a.go('GET', 'cases?since=0')).j.cases[0]; if (c.status !== 'drafting') break; await new Promise((x) => setTimeout(x, 50)); }
  assert.equal(c.status, 'preview'); assert.ok(c.draft.startsWith('מכתב מלא') && c.draft.length < 400 && !c.draft.includes('סוף סודי')); assert.ok(!('flags' in c) && !('summary' in c)); assert.deepEqual(c.missing, ['חסר']);
  const m = asked.at(-1); assert.equal(m.x.messages[0].content[0].type, 'image'); assert.ok(!JSON.stringify(asked).includes('0521111111'), 'phone is not sent to the assistant'); assert.equal(m.x.fallbacks, 'default');
  await a.go('POST', `cases/${id}/do`, { a: 'fdel', p: { k } }); assert.ok(!existsSync(join(dir, 'a/files', k)));
});
test('the assistant asks back, checks itself, and never tells the client what it found', async () => {
  const a = new Browser(U); await login(a, '0566666666'); const id = (await a.go('POST', 'cases', { service: 'debt', data: DEBT, ai: true })).j.case.id, mine = async () => (await a.go('GET', 'cases?since=0')).j.cases[0], settle = async () => { for (let i = 0; i < 60; i++) { const c = await mine(); if (c.status !== 'drafting') return c; await new Promise((x) => setTimeout(x, 50)); } };
  await a.go('POST', `cases/${id}/start`, {}); let c = await settle(); assert.equal(c.checked, 1); assert.ok(c.aiAt && c.took >= 0 && !c.prog); assert.ok(!JSON.stringify(c).includes('סכום לא תואם'));
  const say = (l) => a.go('POST', `cases/${id}/do`, { a: 'answer', p: { list: l } }); assert.equal((await say([{ q: 'חסר', a: ' ' }])).s, 400);
  for (let i = 0; i < 3; i++) { const r = await say([{ q: 'חסר', a: 'תשובה ' + i }]); assert.equal(r.s, 200, r.t); assert.equal(r.j.case.status, 'drafting'); c = await settle(); assert.equal(c.status, 'preview'); }
  assert.ok(JSON.stringify(asked.at(-2).x.messages).includes('תשובה 2')); assert.equal((await say([{ q: 'חסר', a: 'עוד' }])).s, 400, 'three rounds at most');
  await a.go('POST', `cases/${id}/do`, { a: 'send' }); assert.ok((await mine()).sentAt); const nu = execFileSync(process.execPath, ['--disable-warning=ExperimentalWarning', join(here, 'user.mjs'), 'add', 'second', 'lawyer', 'עו״ד שני'], { env: { PATH: process.env.PATH, DATA_DIR: join(dir, 'a'), DATA_KEY: KEY } }).toString(), l = await office(U, { login: 'second', pass: nu.match(/Password:\s+(\S+)/)[1], key: un32(nu.match(/App key:\s+(\S+)/)[1]) }), full = (await l.go('GET', 'cases?since=0')).j.cases.find((x) => x.id === id); assert.ok(full.flags[0].includes('סכום לא תואם'));
  assert.equal((await l.go('POST', `cases/${id}/do`, { a: 'answer', p: { list: [{ q: 'א', a: 'ב' }] } })).s, 400); await l.go('POST', `cases/${id}/do`, { a: 'free' }); await l.go('POST', `cases/${id}/do`, { a: 'approve', p: { draft: 'סופי', remark: 'תיקנתי סעיף' } }); assert.equal((await mine()).remark, 'תיקנתי סעיף');
  const t = await new Browser(U).go('POST', 'tell', { id: 'debt', text: 'אני חייב כסף לשכן' }); assert.deepEqual(t.j.fields, [{ k: 'side', v: 'אני חייב כסף' }]); assert.equal((await new Browser(U).go('POST', 'tell', { id: 'review', text: 'x' })).s, 400); assert.equal((await new Browser(U2).go('POST', 'tell', { id: 'debt', text: 'x' })).s, 503);
  assert.deepEqual((await new Browser(U).go('GET', 'pulse')).j, { open: 0, done: 0 }, 'small numbers stay hidden');
});
test('sign-in resists guessing', async () => {
  const a = new Browser(U); await a.go('POST', 'login/start', { phone: '0555555555' }); const code = sms.at(-1).text.match(/\d{6}/)[0]; for (let i = 0; i < 5; i++) assert.equal((await a.go('POST', 'login/check', { phone: '0555555555', code: code === '000000' ? '111111' : '000000' })).s, 400);
  assert.equal((await a.go('POST', 'login/check', { phone: '0555555555', code })).s, 400, 'five wrong codes burn the right one'); await a.go('POST', 'login/start', { phone: '0555555555' }); await a.go('POST', 'login/start', { phone: '0555555555' }); assert.equal((await a.go('POST', 'login/start', { phone: '0555555555' })).s, 429);
  const d = new Browser(U, 'desk'); assert.equal((await d.go('GET', 'cases?since=0')).s, 401); assert.equal((await d.go('POST', 'office/login', { user: 'munir', pass: admin.pass, code: '000000' })).s, 400); assert.equal((await d.go('POST', 'office/login', { user: 'nobody', pass: 'x', code: '000000' })).s, 400);
  const step = Math.floor(Date.now() / 30000); await d.go('POST', 'office/login', { user: 'munir', pass: admin.pass, code: totp(admin.key, step + 1) }); assert.equal((await new Browser(U, 'desk').go('POST', 'office/login', { user: 'munir', pass: admin.pass, code: totp(admin.key, step + 1) })).s, 400, 'an app code works once');
  assert.equal((await fetch(U + '/api/login/start', { method: 'POST', body: '{}' })).status, 403); assert.equal((await a.go('POST', 'login/start', { phone: '0555555555' }, { origin: 'https://evil.example' })).s, 403);
});
test('without a message service: works on the device, link for another one', async () => {
  const a = new Browser(U2); assert.equal((await a.go('POST', 'login/start', { phone: '0500000000' })).s, 503); assert.equal((await a.go('POST', 'cases', { service: 'debt', data: { ...DEBT, sum: '-5' } })).s, 400); assert.equal((await a.go('POST', 'cases', { service: 'debt', data: { ...DEBT, side: 'x' } })).s, 400); assert.equal((await a.go('POST', 'cases', { service: 'review', data: {} })).s, 403);
  const r = await a.go('POST', 'cases', { service: 'debt', data: DEBT, ai: true }); assert.equal(r.s, 200, r.t); assert.equal((await a.go('POST', `cases/${r.j.case.id}/start`, {})).j.case.status, 'preview'); assert.equal((await a.go('GET', 'cases?since=0')).j.cases.length, 1);
  const t = execFileSync(process.execPath, ['--disable-warning=ExperimentalWarning', join(here, 'user.mjs'), 'add', 'mk', 'lawyer', 'עו״ד'], { env: { PATH: process.env.PATH, DATA_DIR: join(dir, 'b'), DATA_KEY: KEY } }).toString(), d = await office(U2, { login: 'mk', pass: t.match(/Password:\s+(\S+)/)[1], key: un32(t.match(/App key:\s+(\S+)/)[1]) });
  const url = (await d.go('POST', `cases/${r.j.case.id}/invite`, {})).j.url, token = url.split('#in-')[1], b = new Browser(U2); assert.equal((await b.go('POST', 'login/invite', { token })).s, 200); assert.equal((await b.go('GET', 'cases?since=0')).j.cases.length, 1); assert.equal((await new Browser(U2).go('POST', 'login/invite', { token })).s, 400);
});
test('the payslip reader is served under the page rules', async () => { for (const p of ['pdf.js', 'pdf.worker.js']) { const r = await fetch(U + '/assets/pdf/' + p); assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'text/javascript'); } const c = (await fetch(U + '/')).headers.get('content-security-policy'); assert.match(c, /script-src 'self' 'sha256-/); assert.match(c, /worker-src 'self'/); });
test('pages: nothing private is served', async () => { for (const p of ['/server/index.mjs', '/data/office.db', '/src/build.mjs', '/README.md', '/.git/config', '/assets/portal.js', '/assets/../server/index.mjs', '/archive/']) assert.equal((await fetch(U + p)).status, 404, p); const r = await fetch(U + '/'); assert.ok(!r.headers.get('content-security-policy').includes("script-src 'unsafe")); assert.ok((await r.text()).includes('data-server="client"')); assert.ok((await (await fetch(U + '/desk')).text()).includes('noindex')); });
