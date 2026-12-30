/* Payslips and the salary estimate. A payslip is opened on this device, long numbers (identity, bank) are covered,
   and only then, after consent, its picture goes to the AI. The full file waits for the case.
   Reads PDF with Mozilla's PDF.js 4.10.38, kept in assets/pdf. */
const PDFDIR = 'assets/pdf/', SLIPN = 'תלושי שכר';
let pdfP;
const pdfLib = () => (pdfP ||= (async () => {
  const at = new URL(PDFDIR, document.baseURI).href, far = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/', get = async (lib, worker) => { const m = await import(lib); m.GlobalWorkerOptions.workerSrc = worker; return m; };
  try { return await get(at + 'pdf.js', at + 'pdf.worker.js'); } catch (e) { if (SRV) throw e; return get(far + 'pdf.min.mjs', far + 'pdf.worker.min.mjs'); }
})().catch((e) => { pdfP = null; throw e; }));
// Eight digits or more in a row are an identity, bank or tax file number. Dates and sums are not.
const isLong = (s) => s.split(/[^\d.,/-]+/).some((t) => { t = t.replace(/^[-.,/]+|[-.,/]+$/g, ''); return /^\d[\d-]{6,}\d$/.test(t) && t.replace(/-/g, '').length >= 8 && !/^(\d{1,2}-\d{1,2}-\d{4}|\d{4}-\d{1,2}-\d{1,2})$/.test(t); });
function longSpots(items, lib, view) {
  const L = items.filter((t) => t.str.trim()).map((t) => { const m = lib.Util.transform(view.transform, t.transform), h = Math.hypot(m[2], m[3]) || 10; return { s: t.str.trim(), x: m[4], y: m[5], w: t.width * view.scale, h }; });
  const hit = new Set(L.filter((t) => isLong(t.s))), d = L.filter((t) => /^[\d-]{1,7}$/.test(t.s)).sort((a, b) => (Math.abs(a.y - b.y) > a.h * .4 ? a.y - b.y : a.x - b.x));
  // digits written one by one, in boxes
  for (let i = 0, run = []; i <= d.length; i++) { const t = d[i], p = run.at(-1); if (t && (!p || Math.abs(t.y - p.y) < t.h * .4 && t.x - p.x - p.w < t.h * .9)) { run.push(t); continue; } if (run.length > 1 && run.length >= run.map((r) => r.s).join('').length / 2 && isLong(run.map((r) => r.s).join(''))) run.forEach((r) => hit.add(r)); run = t ? [t] : []; }
  return [...hit];
}
async function pdfPics(file, pass, max = 3) {
  let lib; try { lib = await pdfLib(); } catch { throw { say: 'הדפדפן לא הצליח לפתוח PDF. צלמו את התלוש או את המסך, והעלו תמונה.' }; }
  const task = lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), password: pass || undefined, isEvalSupported: false });
  try {
    const doc = await task.promise, pages = [];
    for (let i = 1; i <= Math.min(doc.numPages, max); i++) {
      const p = await doc.getPage(i), one = p.getViewport({ scale: 1 }), view = p.getViewport({ scale: Math.min(4, 1800 / Math.max(one.width, one.height)) }), c = document.createElement('canvas'); c.width = view.width; c.height = view.height;
      const g = c.getContext('2d'); await p.render({ canvasContext: g, viewport: view, background: '#fff' }).promise;
      const items = (await p.getTextContent()).items.filter((t) => t.str !== undefined), spots = longSpots(items, lib, view); g.fillStyle = '#000'; for (const s of spots) g.fillRect(s.x - 3, s.y - s.h * 1.05, s.w + 6, s.h * 1.4);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', .88)); pages.push({ file: new File([blob], `page-${i}.jpg`, { type: 'image/jpeg' }), hid: spots.length, text: items.some((t) => t.str.trim()) });
    }
    return { pages, more: doc.numPages - pages.length };
  } catch (e) { if (e?.name === 'PasswordException') throw { lock: 1, say: pass ? 'הסיסמה לא התאימה. נסו שוב.' : '' }; throw { say: 'לא הצלחנו לפתוח את הקובץ. נסו להוריד אותו שוב, או העלו צילום מסך.' }; } finally { task.destroy(); }
}
// Pictures for the AI: never an identity document, payslips only with their numbers covered, and PDF pages as pictures.
async function aiPics(files) {
  const L = []; for (const x of files) { if (isId(x.need) || L.length >= 5) continue; if (x.safe) L.push(...x.safe); else if (x.file.type.startsWith('image/')) L.push(x.file); else try { L.push(...(await pdfPics(x.file, '', 5 - L.length)).pages.map((p) => p.file)); } catch {} }
  return L.slice(0, 5);
}

/* the payslip box, shared by the claim form and the salary page */
const SL0 = () => ({ src: [], way: 'auto', ok: false, note: '', got: null });
let SL = SL0();
const slipPics = () => SL.src.flatMap((s) => s.pics || []), slipFiles = () => SL.src.map((s) => ({ file: s.file, need: SLIPN, safe: (s.pics || []).map((p) => p.file) }));
const peek = (p, n, tools) => `<details class="pic"><summary><img src="${p.url}" alt=""><span>${esc(n)}<small>לחצו להגדלה</small></span></summary><img src="${p.url}" alt="${esc(n)}"></details>${tools || ''}`;
function slipBox() {
  if (LITE) return slipSide();
  const pics = slipPics(), hid = pics.reduce((a, p) => a + p.hid, 0), way = (k, t) => `<button type="button" data-act="way" data-w="${k}" aria-pressed="${SL.way === k}">${t}</button>`;
  const line = (s, i) => `<li><div class="sline"><b>${esc(s.file.name)}</b><button type="button" class="link" data-act="slipdel" data-i="${i}" aria-label="הסרת ${esc(s.file.name)}">הסרה</button></div>${s.busy ? '<p class="tellmsg on" role="status">פותחים את הקובץ</p>' : ''}${s.lock ? `<div class="lock"><label for="lock-${i}">הקובץ נעול בסיסמה. לרוב זה מספר הזהות.</label><div class="two"><input id="lock-${i}" type="password" autocomplete="new-password" data-lock="${i}"><button type="button" class="btn dark" data-act="unlock" data-i="${i}">פתיחה</button></div><small>הסיסמה נשארת במכשיר שלכם. לא שומרים אותה ולא שולחים אותה.</small></div>` : ''}${s.err ? `<p class="err" role="alert">${esc(s.err)}</p>` : ''}${(s.pics || []).map((p, j) => peek(p, s.pics.length > 1 ? `עמוד ${j + 1}` : 'התלוש', `<button type="button" class="link" data-act="cover" data-i="${i}" data-j="${j}">הסתרת פרט</button>`)).join('')}${s.more ? `<small>מוצגים ${s.pics.length} העמודים הראשונים.</small>` : ''}</li>`;
  return `<div class="slip" id="slipbox"><h3>איך נוח לכם למלא?</h3><div class="ways" role="group" aria-label="איך נוח לכם למלא?">${way('auto', 'אוטומטי, מתלוש')}${way('hand', 'ידני, עם מדריך')}</div>
  ${SL.way === 'hand' ? slipMap() : `<p>מעלים תלוש ב־PDF או בתמונה. מספרים ארוכים, כמו תעודת זהות, מוסתרים כאן לפני שמשהו נשלח.</p><div class="two"><label class="btn ${pics.length ? 'ghost' : 'red'} up">${SL.src.length ? 'תלוש נוסף' : 'בחירת תלוש'}<input id="f-slip" type="file" data-slip accept="${ACCEPT}" multiple></label>${scanBtn(SLIPN)}</div>
  ${SL.src.length ? `<ul class="slips">${SL.src.map(line).join('')}</ul>` : ''}${pics.length ? `<p><b>${hid ? (hid === 1 ? 'הסתרנו מספר ארוך אחד.' : `הסתרנו ${hid} מספרים ארוכים.`) : 'לא הסתרנו כלום לבד.'}</b> בדקו את התמונה. אם נשאר פרט שלא צריך, לחצו ״הסתרת פרט״.</p>` : ''}
  ${pics.length && canAi() ? `<label class="agree"><input type="checkbox" id="slipok"${SL.ok ? ' checked' : ''}><span>אני מסכים שהתמונה שמוצגת כאן תישלח ל־AI של Claude כדי לקרוא את המספרים.</span></label><button type="button" class="btn ${SL.got ? "ghost" : "red"}" data-act="slip">${SL.got ? "קריאה חוזרת" : "קריאת התלוש ומילוי"}</button>` : pics.length ? '<p>הקריאה האוטומטית לא זמינה כאן כרגע. התלוש מוצג למעלה, ואפשר להעתיק ממנו.</p>' : ''}`}<p id="slipmsg" role="status">${esc(SL.note)}</p></div>`;
}
const drawSlip = () => { const b = $('#slipbox'); if (b) b.outerHTML = slipBox(); };
async function openSlip(s, pass) {
  s.busy = 1; s.err = ''; drawSlip();
  try {
    if (s.file.type === 'application/pdf') { const r = await pdfPics(s.file, pass); s.pics = r.pages; s.more = r.more > 0; } else s.pics = [{ file: await shrink(s.file), hid: 0 }];
    for (const p of s.pics) p.url = URL.createObjectURL(p.file); s.lock = 0;
  } catch (e) { s.lock = e?.lock; s.err = e?.say ?? 'לא הצלחנו לפתוח את הקובץ.'; }
  s.busy = 0; drawSlip(); if (s.lock) $(`#lock-${SL.src.indexOf(s)}`)?.focus();
}
async function addSlips(list) {
  SL.note = ''; for (const file of [...list]) { const no = okFile(file); if (no) { SL.note = `${file.name}: ${no}`; continue; } if (SL.src.length >= 6) { SL.note = 'אפשר לצרף כאן עד שישה תלושים. את השאר מעלים בתיק.'; break; } if (SL.src.some((s) => s.file.name === file.name && s.file.size === file.size)) continue; const s = { file }; SL.src.push(s); await openSlip(s); }
  drawSlip();
}
function slipAct(a, b) {
  const s = SL.src[b.dataset.i];
  if (a === 'way') { SL.way = b.dataset.w; SL.note = ''; drawSlip(); $(`[data-w=${SL.way}]`)?.focus(); }
  else if (a === 'slipdel') { SL.src.splice(b.dataset.i, 1); drawSlip(); }
  else if (a === 'unlock') openSlip(s, $(`#lock-${b.dataset.i}`).value);
  else if (a === 'cover') { const p = s.pics[b.dataset.j]; openScan(SLIPN, ([f]) => { if (f) Object.assign(p, { file: f, url: URL.createObjectURL(f), hid: p.hid + 1 }); drawSlip(); }, p.file); }
  else return false; return true;
}
app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.lock) { e.preventDefault(); openSlip(SL.src[e.target.dataset.lock], e.target.value); } });
app.addEventListener('change', (e) => { if (e.target.id === 'slipok') SL.ok = e.target.checked; });

// What the reader may return. Anything else is dropped.
function slipIn(r) { const v = {}; for (const [k, [, rx]] of Object.entries(SLIPQ)) { const x = r?.[k]; if (x == null || typeof x === 'object') continue; if (rx ? rx.test(x) : isFinite(x) && +x > 0 && +x < 1e7) v[k] = String(x); } return v; }
async function readSlip(b) {
  const say = (t, on) => { SL.note = on ? '' : t; const p = $('#slipmsg'); if (p) { p.textContent = t; p.className = on ? 'tellmsg on' : ''; } }, imgs = slipPics().slice(-3).map((p) => p.file);
  if (!imgs.length) return say('בחרו קודם תלוש.'); if (!SL.ok) { $('#slipok')?.focus(); return say('סמנו קודם שאתם מסכימים לשליחה ל־AI.'); }
  const here = location.hash, mine = form; b.disabled = true; say('ה־AI קורא את התלוש', 1);
  try {
    const s = SRV ? null : await ai(); if (!SRV && (!s || !(await s.limits()).images)) throw 0;
    const r = SRV ? await askSlip(imgs) : await s.json(SLIPP + '\nהחזר JSON בלבד: {' + Object.entries(SLIPQ).map(([k, [t]]) => `"${k}":"${t}"`).join(',') + '}', { images: imgs });
    if (location.hash !== here || (here !== '#salary' && form !== mine)) return;
    const v = SL.got = slipIn(r), keys = here === '#salary' ? salFrom(v) : Object.keys(v).filter((k) => ['start', 'base', 'gross', 'hours', 'vac'].includes(k));
    if (here !== '#salary') { for (const k of keys) form.v[k === 'gross' ? 'pay' : k] = v[k]; form.ai = [...new Set([...(form.ai || []), ...keys.map((k) => (k === 'gross' ? 'pay' : k))])]; form.left = svc('pay').fields.filter((f) => f.req && !['name', 'phone'].includes(f.k) && !text1(f, form.v)).length; keep(); }
    SL.note = keys.length ? `קראנו: ${keys.map((k) => SLIPQ[k][2]).join(', ')}. בדקו כל מספר מול התלוש.` : 'לא הצלחנו לקרוא מספרים. מלאו ידנית, או העלו תמונה חדה יותר.'; route(true);
  } catch { b.disabled = false; say('הקריאה האוטומטית לא הצליחה כרגע. אפשר לנסות שוב, או לבחור ״ידני, עם מדריך״ ולהעתיק מהתלוש.'); }
}

/* salary: gross to net, 2026. Review every January.
   Income tax steps, credit point and pension credit: Income Tax Ordinance ss. 121, 33a, 34, 36, 36a, 45a, 47 (Hebrew Wikisource, read 30 December 2026).
   National insurance and health: https://www.btl.gov.il/Insurance/Rates/Pages/לעובדים%20שכירים.aspx (read 30 December 2026). */
const TAX = { year: 2026, steps: [[7010, .1], [10060, .14], [19000, .2], [25100, .31], [46690, .35], [60130, .47], [Infinity, .5]], point: 242, low: 7703, top: 51910, ni: [.0104, .07], hl: [.0323, .0517], cap: 9700 };
function wages(v) {
  const n = (k) => Math.max(0, +v[k] || 0), hourly = v.base === 'לפי שעה', hrs = n('hours') || 182, rate = hourly ? n('rate') : n('pay') / hrs, base = hourly ? rate * n('hours') : n('pay');
  const extra = rate * (1.25 * n('h125') + 1.5 * n('h150')), gross = base + extra + n('travel') + n('other'), pension = base * n('pct') / 100, study = base * n('study') / 100;
  let tax = 0, from = 0; for (const [to, r] of TAX.steps) { tax += Math.max(0, Math.min(gross, to) - from) * r; from = to; }
  const credit = TAX.point * n('points') + .35 * Math.min(pension, .07 * Math.min(base, TAX.cap)), low = Math.min(gross, TAX.low), high = Math.max(0, Math.min(gross, TAX.top) - TAX.low), ni = low * TAX.ni[0] + high * TAX.ni[1], hl = low * TAX.hl[0] + high * TAX.hl[1];
  tax = Math.max(0, tax - credit); return { rate, base, extra, gross, tax, ni, hl, pension, study, net: gross - tax - ni - hl - pension - study, boss: base * .065, sev: base * .06 };
}
const SAL0 = { base: 'משכורת חודשית', pay: '', rate: '', hours: '182', h125: '', h150: '', travel: '', other: '', points: '2.25', pct: '6', study: '' };
let sal = null;
const salV = () => { if (!sal) { try { sal = { ...SAL0, ...JSON.parse(localStorage.getItem(dkey('salary'))) }; } catch { sal = { ...SAL0 }; } } return sal; };
// Puts a payslip into the salary form so that the parts always add up to the gross written on it.
function salFrom(r) {
  const v = salV(), used = [], put = (k, x, from) => { v[k] = String(Math.round(x * 100) / 100); if (from) used.push(from); }; if (!(+r.gross > 0) && !(+r.wage > 0)) return used;
  for (const k of ['h125', 'h150', 'travel', 'other', 'study', 's_tax', 's_ni', 's_pen', 's_net', 'month']) v[k] = '';
  if (r.base) { v.base = r.base; used.push('base'); } if (r.hours) put('hours', +r.hours, 'hours'); if (r.travel) put('travel', +r.travel, 'travel'); if (r.h125) put('h125', +r.h125, 'h125'); if (r.h150) put('h150', +r.h150, 'h150');
  const hourly = v.base === 'לפי שעה', g = +r.gross || 0, wage = +r.wage || (hourly && +r.rate ? +r.rate * (+r.hours || 0) : 0) || g - (+r.travel || 0);
  if (hourly) put('rate', +r.rate || wage / (+r.hours || 182), 'rate'); else put('pay', wage, r.wage ? 'wage' : 'gross');
  if (g) { const rest = g - wages(v).gross; if (rest > 1) put('other', rest); else if (rest < -1) { for (const k of ['h125', 'h150', 'travel']) v[k] = ''; if (hourly) { v.base = SAL0.base; v.rate = ''; } put('pay', g); } if (r.wage) used.push('gross'); }
  const b = wages(v).base; if (r.points) put('points', +r.points, 'points'); if (r.pension && b) { put('pct', r.pension / b * 100); put('s_pen', +r.pension, 'pension'); } if (r.study && b) put('study', r.study / b * 100, 'study');
  if (r.tax) put('s_tax', +r.tax, 'tax'); if (r.ni || r.health) put('s_ni', (+r.ni || 0) + (+r.health || 0), 'ni'); if (r.net) put('s_net', +r.net, 'net'); if (r.month) v.month = r.month;
  salKeep(); return [...new Set(used)];
}
const salKeep = () => { try { localStorage.setItem(dkey('salary'), JSON.stringify(sal)); } catch {} };
function salOut() {
  const v = salV(), w = wages(v); if (!(w.gross > 0)) return '<h2>הנטו שלכם</h2><p>כתבו שכר, והחישוב יופיע כאן מיד.</p>';
  const cmp = [v.s_tax, v.s_ni, v.s_pen, v.s_net].some((x) => +x > 0), row = (t, n, s, sign = '') => { const d = +s > 0 ? +s - n : null; return `<tr><th scope="row">${t}</th><td>${sign}${nis(Math.round(n))}</td>${cmp ? `<td>${+s > 0 ? nis(Math.round(+s)) : ''}</td><td class="${d !== null && Math.abs(d) > Math.max(30, n * .03) ? 'off' : ''}">${d === null ? '' : Math.abs(d) <= Math.max(30, n * .03) ? 'מתאים' : `הפרש ${nis(Math.abs(Math.round(d)))}`}</td>` : ''}</tr>`; };
  const L = [], bad = (t) => L.push(`<li class="bad">${t}</li>`), good = (t) => L.push(`<li>${t}</li>`), old = v.month && v.month < RATE.wageFrom.slice(0, 7);
  if (w.rate && !old) (w.rate < RATE.hour - .05 ? bad(`יוצא ${w.rate.toFixed(1)} ש״ח לשעה. שכר המינימום מגיל 18 הוא ${RATE.hour} ש״ח.`) : good(`יוצא ${w.rate.toFixed(1)} ש״ח לשעה, מעל שכר המינימום.`));
  if (+v.pct < 6) bad(+v.pct ? `לפנסיה מופרשים ${(+v.pct).toFixed(1)}% מהשכר. המינימום הרגיל לעובד הוא 6%.` : 'אין הפרשה לפנסיה. ברוב מקומות העבודה חייבים להפריש אחרי חצי שנת עבודה.');
  if (+v.hours > 182) bad('יותר מ־182 שעות בחודש. בדרך כלל חלק מהן צריך להיות שעות נוספות, בתוספת 25% ומעלה.');
  if (cmp && +v.s_tax > w.tax + Math.max(30, w.tax * .03)) bad('נוכה יותר מס מהחישוב. לפעמים חסר תיאום מס, חסרות נקודות זיכוי, או שיש הטבה ששווה כסף. שאלו את חשב השכר.');
  return `<h2>${cmp ? 'החישוב מול התלוש' : 'הנטו שלכם, בערך'}</h2><p class="total">${nis(Math.round(w.net))}</p><table><thead><tr><th></th><th scope="col">${cmp ? 'החישוב' : 'סכום'}</th>${cmp ? '<th scope="col">בתלוש</th><th scope="col">בדיקה</th>' : ''}</tr></thead><tbody>${row('ברוטו', w.gross)}${row('מס הכנסה', w.tax, v.s_tax, '−')}${row('ביטוח לאומי ובריאות', w.ni + w.hl, v.s_ni, '−')}${row('פנסיה, החלק שלכם', w.pension, v.s_pen, '−')}${w.study ? row('קרן השתלמות', w.study, 0, '−') : ''}${row('נטו', w.net, v.s_net)}</tbody></table>
  <h3>מה בדקנו</h3><ul class="chk">${L.join('')}</ul><p>המעסיק צריך להוסיף מעל הברוטו לפחות ${nis(Math.round(w.boss))} לפנסיה ו־${nis(Math.round(w.sev))} לפיצויים.</p><button type="button" class="btn red" data-act="topay">לבדוק אם חייבים לי כסף</button>
  <p class="mute">הערכה לפי נתוני ${TAX.year}, לתושב ישראל מגיל 18 עד גיל פרישה עם מקום עבודה אחד. התלוש מחשב מתחילת השנה, ולכן ייתכן הפרש קטן.${v.month && !v.month.startsWith(TAX.year) || today().slice(0, 4) !== String(TAX.year) ? ` התלוש או התאריך הם לא מ־${TAX.year}, והסכומים יכולים להיות שונים.` : ''}</p>`;
}
const salField = (k, l, hint = '', step = 'any') => `<div class="sf-${k}"><label for="s-${k}">${l}</label>${hint ? `<p class="hint" id="s-${k}-h">${hint}</p>` : ''}<input id="s-${k}" data-sal="${k}" type="number" min="0" step="${step}" inputmode="decimal" value="${esc(salV()[k] || '')}"${hint ? ` aria-describedby="s-${k}-h"` : ''}></div>`;
function vSalary() {
  const v = salV(), hourly = v.base === 'לפי שעה', cmp = ['s_tax', 's_ni', 's_pen', 's_net'].some((k) => +v[k] > 0), more = ['h125', 'h150', 'other', 'study'].some((k) => +v[k] > 0);
  return `<a class="backlink" href="#services">כל השירותים</a><h1>חישוב שכר ובדיקת תלוש</h1><p class="sub">מברוטו לנטו, לפי נתוני ${TAX.year}. החישוב נעשה במכשיר שלכם.</p><div class="salary"><form class="form card" data-act="sal">${slipBox()}
  <fieldset><legend>איך משלמים לכם?</legend><div class="picks">${['משכורת חודשית', 'לפי שעה'].map((o, i) => `<label><input type="radio" name="sbase" id="s-base-${i}" data-sal="base" value="${o}"${v.base === o ? ' checked' : ''}><span>${o}</span></label>`).join('')}</div></fieldset>
  <div class="sgrid">${hourly ? salField('rate', 'שכר לשעה, בש״ח') : salField('pay', 'שכר חודשי ברוטו, בש״ח', 'בלי נסיעות ובלי שעות נוספות.')}${salField('hours', 'שעות רגילות בחודש', hourly ? '' : 'משרה מלאה היא 182.')}${salField('travel', 'נסיעות בחודש, בש״ח')}${salField('pct', 'אחוז לפנסיה, החלק שלכם', 'בדרך כלל 6.')}</div>
  <div>${salField('points', 'נקודות זיכוי', 'המספר כתוב בתלוש. ילדים, לימודים ועלייה מוסיפים.')}<div class="two quickp"><button type="button" class="link" data-act="points" data-n="2.25">גבר, תושב: 2.25</button><button type="button" class="link" data-act="points" data-n="2.75">אישה, תושבת: 2.75</button></div></div>
  <details${more ? ' open' : ''}><summary>שעות נוספות ותוספות</summary><div class="sgrid">${salField('h125', 'שעות לפי 125%')}${salField('h150', 'שעות לפי 150%')}${salField('other', 'תוספות אחרות, בש״ח')}${salField('study', 'אחוז לקרן השתלמות')}</div></details>
  <details${cmp ? ' open' : ''}><summary>להשוות למה שכתוב בתלוש</summary><div class="sgrid">${salField('s_tax', 'מס הכנסה')}${salField('s_ni', 'ביטוח לאומי ובריאות יחד')}${salField('s_pen', 'ניכוי לפנסיה')}${salField('s_net', 'נטו')}</div></details><button type="button" class="link clr" data-act="salnew">ניקוי וחישוב חדש</button></form><section class="salout" id="sal-out" aria-live="polite">${salOut()}</section></div>`;
}
function salIn(el) { const v = salV(); if (el.type === 'radio' ? el.checked : true) v[el.dataset.sal] = el.value; if (/^(pay|rate|hours|travel|base)$/.test(el.dataset.sal)) v.month = ''; salKeep(); if (el.type === 'radio') { route(true); $(`#${el.id}`)?.focus(); } else $('#sal-out').innerHTML = salOut(); }
function salAct(a, b) {
  if (a === 'points') { salV().points = b.dataset.n; $('#s-points').value = b.dataset.n; salKeep(); $('#sal-out').innerHTML = salOut(); }
  else if (a === 'salnew') { sal = { ...SAL0 }; SL = SL0(); salKeep(); route(true); }
  else if (a === 'topay') { const s = salV(), w = wages(s); let v = {}; try { v = JSON.parse(localStorage.getItem(dkey('pay'))) || {}; } catch {} Object.assign(v, { base: s.base, pay: String(Math.round(w.gross - w.extra - (+s.travel || 0))), hours: s.hours }); for (const k of ['start', 'vac']) if (SL.got?.[k]) v[k] = SL.got[k]; form = { id: 'pay', step: 0, top: 0, v, files: [] }; keep(); location.hash = 'new-pay'; }
  else return false; return true;
}

/* where to look on a payslip. The sums are this page's own calculation of an invented salary. */
function slipMap() {
  const w = wages({ ...SAL0, pay: 10000, travel: 300 }), r = (n) => nis(Math.round(n)), i = (n) => `<i>${n}</i>`;
  return `<div class="smap"><div class="mock" aria-hidden="true"><header><b>תלוש לדוגמה</b><span>${i(1)} תחילת עבודה 01/03/2021</span><span>${i(2)} שעות בחודש 182</span></header><div><section><b>תשלומים</b><p>${i(3)} שכר יסוד <u>${r(10000)}</u></p><p>${i(4)} נסיעות <u>${r(300)}</u></p><p class="tot">${i(5)} סה״כ ברוטו <u>${r(w.gross)}</u></p></section><section><b>ניכויים</b><p>${i(6)} מס הכנסה <u>${r(w.tax)}</u></p><p>${i(6)} ביטוח לאומי <u>${r(w.ni)}</u></p><p>${i(6)} דמי בריאות <u>${r(w.hl)}</u></p><p>${i(7)} פנסיה <u>${r(w.pension)}</u></p></section></div><footer><span>${i(8)} נקודות זיכוי 2.25</span><span>${i(9)} יתרת חופשה 11.5</span><span class="tot">${i(10)} נטו ${r(w.net)}</span></footer></div>
  <ol><li><b>תחילת עבודה.</b> לפעמים כתוב ״ותק״ או ״ת. התחלה״.</li><li><b>שעות.</b> במשרה מלאה 182. בחלק מהתלושים מופיע אחוז משרה.</li><li><b>שכר יסוד.</b> או תעריף לשעה כפול שעות.</li><li><b>נסיעות.</b> שורה נפרדת.</li><li><b>ברוטו.</b> נקרא גם ״סה״כ תשלומים״.</li><li><b>ניכויי חובה.</b> מס הכנסה, ביטוח לאומי ובריאות.</li><li><b>פנסיה.</b> רק החלק שיורד מכם.</li><li><b>נקודות זיכוי.</b> בדרך כלל בפרטים האישיים.</li><li><b>יתרת חופשה.</b> בימים, ולפעמים בשעות.</li><li><b>נטו.</b> מה שנכנס לבנק.</li></ol></div>`;
}
const slipSide = () => { const p = slipPics(); return `<details class="tell"><summary>${p.length ? 'לראות את התלוש תוך כדי מילוי' : 'איפה זה כתוב בתלוש?'}</summary>${p.length ? p.map((x, i) => `<img class="big" src="${x.url}" alt="התלוש, עמוד ${i + 1}">`).join('') : slipMap()}</details>`; };

/* identity documents have their own place, apart from every other file */
const IDART = [['M3 5h18v14H3z M6 9h5v6H6z M14 10h4 M14 14h4'], ['M5 3h14v18H5z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M8 17h8'], ['M3 5h18v14H3z M6 15h3 M15 15h3 M6 12l1.500-3.500h9L18 12v3H6z']].map(([d]) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`);
const idPick = () => `<details class="idbox"><summary>תעודת זהות, דרכון או רישיון נהיגה</summary><p>מצרפים רק אם המשרד ביקש. כל מסמך במקום שלו, והוא לא נשלח ל־AI.</p><ul class="ids">${IDS.map((n, i) => `<li>${IDART[i]}<b>${n}</b>${scanBtn(n)}<label class="link up">העלאת קובץ<input type="file" data-pick="${n}" accept="${ACCEPT}" multiple></label></li>`).join('')}</ul></details>`;
