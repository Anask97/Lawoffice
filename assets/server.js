/* Browser side of the office's server: sign-in, loading and updates. Idle in the pilot. build.mjs places this inside portal.js. */
async function api(path, o = {}) {
  const body = o.raw || (o.body && JSON.stringify(o.body));
  let r; try { r = await fetch('/api/' + path, { method: o.m || (body ? 'POST' : 'GET'), headers: { 'X-Kabaha': SRV, ...(body ? { 'Content-Type': o.raw ? o.raw.type : 'application/json' } : {}) }, body, credentials: 'same-origin' }); } catch { throw { say: 'אין חיבור. בדקו את האינטרנט ונסו שוב.' }; }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && me) { me = null; cases = []; route(); }
  if (!r.ok) throw { say: j.error || 'השרת לא ענה. נסו שוב בעוד רגע.', code: r.status };
  return j;
}
const put = (c) => { const i = cases.findIndex((x) => x.id === c.id); if (i < 0) cases.unshift(c); else cases[i] = c; return c; };
let since = 0, timer;
async function who() { info = await api('me'); me = info.me; if (info.staff) STAFF = info.staff; if (info.prices) prices = info.prices; if (me && SRV === 'desk') info.stats = await api('stats').catch(() => null); }
async function sync() { if (!me) return; const r = await api('cases?since=' + since); since = r.now; if (r.gone.length) cases = cases.filter((c) => !r.gone.includes(c.id)); r.cases.forEach(put); cases.sort((a, b) => b.created - a.created); return r.cases.length + r.gone.length; }
// Often while a document is being prepared, otherwise twice a minute, and only when the page is visible.
function watch() { clearTimeout(timer); timer = setTimeout(async () => { if (!document.hidden && me) try { if (await sync()) refresh(); } catch {} watch(); }, cases.some((c) => c.status === 'drafting') ? 2500 : 30000); }
async function bootServer() {
  try { await who(); await sync(); } catch (e) { mode = e?.say || ''; }
  ready = true; route(true); watch();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && me) sync().then((n) => n && refresh(), () => {}); });
}
async function entered() { since = 0; cases = []; await who(); await sync(); watch(); }
async function logout() { await api('logout', { body: {} }).catch(() => {}); me = null; cases = []; since = 0; try { for (const k of Object.keys(localStorage)) if (k.startsWith('kabaha-form-')) localStorage.removeItem(k); } catch {} location.hash = SRV === 'desk' ? 'desk' : 'my'; route(); }

let phoneFor = '';
const codeForm = (dialog) => (phoneFor ? `<form data-act="code" class="inline"><label for="l-code">הקוד שקיבלתם בהודעה אל <bdi dir="ltr">${esc(phoneFor)}</bdi></label><input id="l-code" required inputmode="numeric" autocomplete="one-time-code" pattern="\\d{6}" maxlength="6"><button class="btn red">כניסה</button><button type="button" class="link" data-act="other">מספר אחר או קוד חדש</button></form>` : `<form data-act="phone" class="inline"><label for="l-phone">מספר הטלפון שלכם</label><input id="l-phone" type="tel" required autocomplete="tel" value="${esc(dialog || '')}"><button class="btn red">שליחת קוד</button></form>`);
const vEnter = () => `<div class="narrow enterbox"><h1>האזור האישי</h1>${info.sms ? `<p class="sub">נשלח קוד בהודעה לטלפון. אין סיסמה לזכור.</p>${codeForm()}` : `<p class="sub">האזור נפתח במכשיר שבו פתחתם את התיק. כדי להיכנס ממכשיר אחר, בקשו מהמשרד קישור כניסה.</p><p class="row"><a class="btn red" href="https://wa.me/${intl('0505669505')}?text=${encodeURIComponent('שלום, אני צריך קישור כניסה לאזור האישי שלי.')}" target="_blank" rel="noopener">בקשת קישור בוואטסאפ</a><a class="btn ghost" href="#services">פתיחת תיק חדש</a></p>`}<p class="err" role="alert"></p></div>`;
const vInvite = () => `<div class="narrow enterbox"><h1>כניסה לאזור האישי</h1><p class="sub">הקישור מיועד רק למי שקיבל אותו מהמשרד, ועובד פעם אחת.</p><form data-act="invite-in"><button class="btn red">כניסה</button></form><p class="err" role="alert"></p></div>`;
const vOffice = () => `<div class="narrow enterbox"><h1>כניסת המשרד</h1><p class="sub">לצוות המשרד בלבד.</p><form data-act="office" class="inline"><label for="o-user">שם משתמש</label><input id="o-user" required autocomplete="username"><label for="o-pass">סיסמה</label><input id="o-pass" type="password" required autocomplete="current-password"><label for="o-code">הקוד מאפליקציית האימות</label><input id="o-code" required inputmode="numeric" autocomplete="one-time-code" pattern="\\d{6}" maxlength="6"><button class="btn red">כניסה</button></form><p class="err" role="alert"></p></div>`;
// Forms that belong to signing in. True means the form was handled here.
async function gate(op, f) {
  const v = (q) => f.querySelector(q).value.trim();
  if (op === 'phone') { await api('login/start', { body: { phone: v('#l-phone') } }); phoneFor = v('#l-phone'); route(true); $('#l-code').focus(); return true; }
  if (op === 'code') { await api('login/check', { body: { phone: phoneFor, code: v('#l-code') } }); phoneFor = ''; await entered(); route(true); return true; }
  if (op === 'office') { await api('office/login', { body: { user: v('#o-user'), pass: f.querySelector('#o-pass').value, code: v('#o-code') } }); await entered(); route(true); return true; }
  if (op === 'invite-in') { await api('login/invite', { body: { token: location.hash.slice(4) } }); await entered(); location.replace('#my'); return true; }
  return false;
}
app.addEventListener('click', (e) => { if (e.target.closest?.('[data-act=other]')) { phoneFor = ''; route(true); } });
// Proves the phone before a new case is stored under it. Resolves true once signed in.
function signIn(phone) {
  return new Promise((ok) => {
    const d = document.body.appendChild(Object.assign(document.createElement('dialog'), { className: 'signin' }));
    const show = (err = '') => { d.innerHTML = `<h2>${phoneFor ? 'עוד רגע מסיימים' : 'אימות הטלפון'}</h2><p>כך רק אתם תראו את התיק.</p>${codeForm(phone)}<p class="err" role="alert">${esc(err)}</p><button type="button" class="link" data-x>ביטול</button>`; d.querySelector('input').focus(); };
    const end = (v) => { phoneFor = ''; d.close(); d.remove(); ok(v); };
    d.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) end(false); if (e.target.closest('[data-act=other]')) { phoneFor = ''; show(); } });
    d.addEventListener('cancel', (e) => { e.preventDefault(); end(false); });
    d.addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target;
      try {
        if (f.dataset.act === 'phone') { const n = f.querySelector('input').value.trim(); await api('login/start', { body: { phone: n } }); phoneFor = n; return show(); }
        await api('login/check', { body: { phone: phoneFor, code: f.querySelector('input').value.trim() } }); await entered(); end(true);
      } catch (x) { show(x?.say || 'הכניסה נכשלה. נסו שוב.'); }
    });
    phoneFor = ''; show(); d.showModal();
  });
}
async function askSlip(imgs) {
  if (!me && info.sms && !(await signIn(form?.v.phone))) throw 0;
  const L = []; for (const f of imgs) { const b = await shrink(f), u = await new Promise((r) => { const x = new FileReader(); x.onload = () => r(x.result); x.readAsDataURL(b); }); L.push({ type: b.type, data: u.slice(u.indexOf(',') + 1) }); }
  return api('slip', { body: { imgs: L } });
}
