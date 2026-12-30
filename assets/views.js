/* Case files, forms, client area, office desk and partner lawyers. build.mjs places this inside portal.js. */

/* files: the artifact's asset store when present, otherwise this browser */
const idb = (mode, fn) => new Promise((ok, no) => { const r = indexedDB.open('kabaha-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onerror = no; r.onsuccess = () => { const t = r.result.transaction('f', mode), q = fn(t.objectStore('f')); t.onerror = no; t.oncomplete = () => { ok(q.result); r.result.close(); }; }; });
let assetP; const assets = () => (assetP ||= window.claude?.use ? claude.use('assets').catch(() => null) : Promise.resolve(null));
const urls = {}, OTHER = 'מסמך אחר', DROP = { board: 'בדיקות וצילומים', check: 'החוזה והנספחים', trans: 'צילום המסמך' };
async function shrink(file) {
  if (!file.type.startsWith('image/')) return file;
  try { const b = await createImageBitmap(file), k = Math.min(1, 1800 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); return (await new Promise((r) => c.toBlob(r, 'image/jpeg', .82))) || file; } catch { return file; }
}
async function putFile(id, file, need, by) {
  const no = okFile(file); if (no) throw { say: no };
  const blob = await shrink(file);
  if (SRV) return void put((await api(`cases/${id}/files?need=${encodeURIComponent(need)}&name=${encodeURIComponent(file.name.slice(0, 80))}`, { raw: blob })).case);
  const x = { k: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: file.name.slice(0, 80), need, by, at: Date.now(), type: blob.type, st: 'new' }, a = await assets();
  if (a) x.id = (await a.upload(blob)).id; else await idb('readwrite', (s) => s.put(blob, x.k));
  const c = cases.find((q) => q.id === id); if (!c) return; (c.files ||= []).push(x); await save(c);
}
const fileUrl = async (x) => (urls[x.k] ||= SRV ? '/api/files/' + encodeURIComponent(x.k) : x.id ? '/_blob/' + encodeURIComponent(x.id) : URL.createObjectURL(await idb('readonly', (s) => s.get(x.k))));
async function hydrate() { const c = cur(); if (!c?.files) return; for (const el of app.querySelectorAll('[data-file]')) { const x = c.files.find((f) => f.k === el.dataset.file); if (!x) continue; try { const u = await fileUrl(x); if (el.tagName === 'IMG') el.src = u; else el.href = u; } catch { el.closest('.fcard')?.classList.add('lostfile'); } } }
const needs = (c) => [...(NEED[c.service] || []), ...(c.need || []).map((n) => [n, 1])];
const lack = (c) => (['done', 'closed'].includes(c.status) ? [] : needs(c).filter(([n, req]) => req && !(c.files || []).some((f) => f.need === n && f.st !== 'again')));
const MANY = 20, ACCEPT = 'image/png,image/jpeg,image/webp,application/pdf';
const okFile = (f) => (!/^(image\/(png|jpeg|webp)|application\/pdf)$/.test(f.type) ? 'אפשר להעלות תמונה או PDF' : f.size > 15e6 ? 'הקובץ גדול מ־15 מגה' : '');
const scanBtn = (need, main) => `<button type="button" class="btn ${main ? 'red' : 'ghost'} cam" data-act="scan" data-need="${esc(need)}">${isId(need) ? 'צילום מונחה' : 'צילום'}</button>`;
const up = (need, label, cls = 'ghost') => `<label class="btn ${cls} up">${label}<input type="file" data-up="${esc(need)}" accept="image/png,image/jpeg,image/webp,application/pdf" multiple></label>`;
function docs(c, by) {
  const all = c.files || [], names = needs(c), desk = by === 'office';
  const more = desk || isPro(c) ? [] : IDS.filter((_, i) => !names.some(([n]) => idKind(n) === i)).map((n) => [n]);
  const card = (f) => `<div class="fcard">${f.type === 'application/pdf' ? '<span class="pdf">PDF</span>' : `<img data-file="${f.k}" alt="">`}<div><b>${esc(f.n)}</b><small>${fmt(f.at)}</small><span class="fst f-${f.st}">${f.by === 'office' ? 'מהמשרד' : { new: 'התקבל, מחכה לבדיקה', ok: 'נבדק ומתאים', again: 'צריך צילום חדש' }[f.st]}</span></div><div class="fbtn"><a data-file="${f.k}" target="_blank" rel="noopener">פתיחה</a>${desk && f.by !== 'office' ? `<button data-act="fok" data-k="${f.k}">מתאים</button><button data-act="fno" data-k="${f.k}">לבקש שוב</button>` : f.by === by && f.st !== 'ok' ? `<button data-act="fdel" data-k="${f.k}">מחיקה</button>` : ''}</div></div>`;
  const line = ([n, req]) => { const fs = all.filter((f) => f.need === n && f.by !== 'office'), good = fs.some((f) => f.st !== 'again'); return `<li class="${good ? 'has' : req ? 'miss' : ''}"><div class="nh">${isId(n) ? IDART[idKind(n)] : ''}<div><b>${esc(n)}</b><small>${good ? 'יש בתיק' : fs.length ? 'צריך צילום חדש' : req ? 'חסר' : isId(n) ? 'רק אם המשרד ביקש' : 'רק אם יש'}</small></div>${desk ? '' : `<div class="two">${scanBtn(n, isId(n) && !good)}${up(n, fs.length ? 'הוספת קבצים' : 'העלאת קבצים', good || !req || isId(n) ? 'ghost' : 'red')}</div>`}</div>${fs.map(card).join('')}</li>`; };
  const rest = all.filter((f) => f.by !== 'office' && !names.some(([n]) => n === f.need) && !more.some(([n]) => n === f.need)), idRest = rest.filter((f) => isId(f.need)), other = rest.filter((f) => !isId(f.need)), ids = [...names.filter(([n]) => isId(n)), ...more], mine = all.filter((f) => f.by === 'office');
  return `<section class="docs"><h2>${desk ? 'מסמכי הלקוח' : 'המסמכים שלכם'}</h2><p class="mute">אפשר לבחור כמה קבצים יחד או לגרור אותם לכאן. תמונה או PDF, עד 15 מגה לקובץ.${SRV ? '' : ' בפיילוט העלו רק מסמכים לדוגמה.'}</p>${ids.length || idRest.length ? `<h3>מסמכים מזהים</h3><p class="mute">תעודת זהות, דרכון ורישיון נהיגה, כל אחד במקום שלו. הם לא נשלחים ל־AI.</p><ul class="needs idl">${ids.map(line).join('')}${idRest.length ? `<li class="has">${idRest.map(card).join('')}</li>` : ''}</ul><h3>קבצים אחרים</h3><p class="mute">תלושים, חוזים, מכתבים ומסמכים רפואיים.</p>` : ''}<ul class="needs">${names.filter(([n]) => !isId(n)).map(line).join('')}<li class="${other.length ? 'has' : ''}"><div class="nh"><div><b>${OTHER}</b><small>כל דבר שיכול לעזור</small></div>${desk ? '' : `<div class="two">${scanBtn(OTHER)}${up(OTHER, 'העלאת קבצים')}</div>`}</div>${other.map(card).join('')}</li></ul>
  ${mine.length || desk ? `<h3>מסמכים מהמשרד</h3>${mine.map(card).join('')}${desk ? `<div class="row">${up('מהמשרד', 'העלאת מסמך ללקוח', 'dark')}</div><form data-act="need" class="inline"><label for="need">לבקש מהלקוח מסמך נוסף</label><input id="need" required placeholder="למשל: אישור ניהול חשבון"><button class="btn ghost">שליחת הבקשה</button></form>` : ''}` : ''}<p class="err" role="alert"></p></section>`;
}

/* shared pieces */
const app = $('#app'), homeEl = $('#home');
const SHOT = { pay: 'calc', work: 'talk', letter: 'write', board: 'medical', ask: 'laptop', company: 'tower', biz: 'business', check: 'room', rent: 'keys', sale: 'house', aff: 'hero', child: 'grow', will: 'pen', heir: 'land', trans: 'about', debt: 'calc', nii: 'clinic', injury: 'road', insol: 'bills', job: 'careers', lawyer: 'lawyer', review: 'room', refer: 'business' };
const fmt = (t) => new Date(t).toLocaleDateString('he-IL', { day: 'numeric', month: 'long' }) + ', ' + new Date(t).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
const isPro = (c) => svc(c.service).pro;
const stText = (c) => (c.service === 'job' ? { sent: 'המשרד קורא את הפנייה', done: 'נתקשר לקבוע שיחה', closed: 'הפנייה נסגרה' }[c.status] : isPro(c) ? { sent: c.service === 'lawyer' ? 'המשרד בודק את הרישיון' : 'אצל עורך הדין המנוסה', done: c.service === 'lawyer' ? 'הצטרפתם' : 'ההערות מוכנות' }[c.status] : c.status === 'sent' && svc(c.service).call ? 'המשרד יתקשר אליכם' : '') || ST[c.status][1];
const PROST = ['נשלח', 'אצל המשרד', 'מוכן'];
const track = (c) => { const p = isPro(c), at = p ? (['done', 'closed'].includes(c.status) ? 2 : 1) : ST[c.status][0]; return `<ol class="track t${(p ? PROST : STEPS).length}">${(p ? PROST : STEPS).map((s, i) => `<li class="${i < at || c.status === 'done' ? 'past' : i === at ? 'now' : ''}">${s}</li>`).join('')}</ol>`; };
const tile = (s) => `<a class="tile" href="#new-${s.id}"><img src="assets/img/${SHOT[s.id]}.jpg" alt="" loading="lazy"><b>${s.t}</b><span>${s.d}</span></a>`;
// [what happens now, one sentence, true when the client has to act, button label, tab]
function now(c) {
  const s = svc(c.service), n = lack(c).length;
  if (c.status === 'info') return ['המשרד שאל אתכם שאלה', 'ענו בהודעה, ועורך הדין ימשיך.', 1, 'למענה', 'msgs'];
  if (c.status === 'preview') return ['התצוגה המקדימה מוכנה', 'בדקו שהפרטים נכונים, ושלחו לעורך דין.', 1, 'לתצוגה המקדימה', 'now'];
  if (c.status === 'pay') return ['נשאר לשלם', 'אחרי התשלום עורך הדין מתחיל לעבוד.', 1, 'לתשלום', 'now'];
  if (c.status === 'done' && s.id === 'job') return ['המשרד רוצה לדבר איתכם', 'נתקשר לטלפון שמסרתם.'];
  if (c.status === 'done') return s.id === 'lawyer' ? ['הצטרפתם לשותפי המשרד', 'עכשיו אפשר לשלוח עבודה לבדיקה או להביא תיק.', 1, 'לאזור השותפים', 'now'] : ['המסמך מוכן', 'עורך הדין אישר אותו. אפשר להוריד.', 1, 'למסמך', 'now'];
  if (n) return [n === 1 ? 'חסר מסמך אחד' : `חסרים ${n} מסמכים`, 'צלמו והעלו אותם, כדי שלא נתעכב.', 1, 'להעלאה', 'docs'];
  return { drafting: c.ai ? ['ה־AI עובד על התיק שלכם', 'אפשר לעקוב כאן אחרי כל שלב.'] : ['מכינים את המסמך', 'זה לוקח רגע. אפשר להשאיר את הדף פתוח.'], sent: s.call ? ['המשרד יתקשר אליכם', 'נעבור יחד על הפרטים ונסגור את התשלום.'] : s.pro ? ['המשרד בודק', 'התשובה תופיע כאן.'] : ['המשרד מכין הצעת מחיר', 'אין חיוב לפני שתאשרו.'], closed: ['התיק נסגר', 'אפשר לכתוב למשרד בכל שאלה.'] }[c.status] || ['עורך הדין עובד על התיק', 'אין מה לעשות עכשיו. נעדכן כאן.'];
}
const caseCard = (c) => { const x = now(c), done = isPro(c) ? 0 : ST[c.status][0]; return `<a class="ccard" href="#case-${c.id}"><img src="assets/img/${SHOT[c.service]}.jpg" alt=""><div><b>${esc(svc(c.service).t)}</b><small>נפתח ב־${fmt(c.created)}</small>${isPro(c) ? '' : `<div class="mini" aria-hidden="true">${STEPS.map((_, i) => `<i class="${i <= done ? 'on' : ''}"></i>`).join('')}</div>`}<p>${x[0]}</p></div><mark class="${x[2] ? 'you' : 'us'}">${x[2] ? 'התור שלכם' : 'אצל המשרד'}</mark></a>`; };
const bar = (on) => (SRV ? (me ? `<div class="tabs">${SRV === 'desk' ? '<a href="#desk" aria-current="page">עמדת המשרד</a>' : `<a href="#my"${on === 'my' ? ' aria-current="page"' : ''}>האזור האישי</a>${on === 'pro' || cases.some(isPro) ? `<a href="#pro"${on === 'pro' ? ' aria-current="page"' : ''}>עורכי דין שותפים</a>` : ''}`}<small>${me.name ? esc(me.name) + '. ' : ''}<button type="button" class="link" data-act="logout">יציאה</button></small></div>` : '')
  : `<div class="tabs">${[['my', 'אזור הלקוח'], ['desk', 'עמדת המשרד'], ['pro', 'עורכי דין שותפים']].map(([k, t]) => `<a href="#${k}"${on === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<small>פיילוט: אל תזינו פרטים של אנשים אמיתיים. ${mode}.</small></div>`);
const msgs = (c, by) => `<section class="msgs"><h2>הודעות</h2>${c.msgs.length ? c.msgs.map((m) => `<p class="m ${m.by}"><b>${m.by === 'client' ? 'לקוח' : 'המשרד'}</b>${esc(m.t)}<small>${fmt(m.at)}</small></p>`).join('') : '<p class="mute">אין עדיין הודעות.</p>'}<form data-act="msg" data-by="${by}"><label for="msg">הודעה חדשה</label><textarea id="msg" required rows="2"></textarea><button class="btn dark">שליחת הודעה</button></form></section>`;

// Steps of the draft being written. Shows the same opening the preview shows, never more.
function liveView(c) {
  const w = work[c.id] || c.prog || {}, L = [['הפרטים שלכם התקבלו', 1], ['בודק אילו פרטים חסרים', w.chk, w.miss ? (w.miss === 1 ? 'נמצא פרט אחד שכדאי להשלים' : `נמצאו ${w.miss} פרטים שכדאי להשלים`) : 'לא נמצא פרט חסר'], ['כותב את הטיוטה', w.doc, '', w.words && `${w.words} מילים`], ['בודק את הטיוטה מול מה שמסרתם', w.test], ['עורך דין בודק ומאשר', 0, '', 'אחרי שתראו את הטיוטה ותשלחו']];
  return `<section class="live"><h2>מה ה־AI עושה עכשיו</h2><p class="mute"><time>${w.at ? `עברו ${Math.max(0, Math.round((Date.now() - w.at) / 1000))} שניות` : ''}</time></p><ol>${L.map(([t, ok, res, more], i) => `<li class="${ok ? 'ok' : i === 4 || i === 3 && !w.doc ? 'wait' : 'now'}">${t}${ok && res || more ? `<small>${more || res}</small>` : ''}</li>`).join('')}</ol>${w.open ? `<pre>${esc(w.open)}</pre>` : ''}</section>`;
}
const chain = (c) => { if (!c.byAi || !c.aiAt || isPro(c)) return ''; const L = [[1, `ה־AI הכין טיוטה תוך ${Math.max(1, Math.round(c.took / 1000))} שניות`, c.aiAt], ...(typeof c.checked === 'number' ? [[1, c.checked ? (c.checked === 1 ? 'ה־AI בדק אותה מול הפרטים וסימן לעורך הדין נקודה אחת' : `ה־AI בדק אותה מול הפרטים וסימן לעורך הדין ${c.checked} נקודות`) : 'ה־AI בדק אותה מול הפרטים ולא מצא סתירה']] : []), ...(c.sentAt ? [[1, 'שלחתם לעורך דין', c.sentAt]] : []), c.status === 'done' ? [1, 'עורך דין בדק ואישר', c.approved] : [0, 'עורך דין בודק, מתקן ומאשר']]; return `<section class="chain"><h2>מה כבר נעשה</h2><ol>${L.map(([ok, t, d]) => `<li class="${ok ? 'ok' : 'wait'}">${t}${d ? `<small>${fmt(d)}</small>` : ''}</li>`).join('')}</ol></section>`; };
const askBack = (c) => (c.status === 'preview' && c.ai && c.missing?.length && (c.round || 0) < 3 ? `<form data-act="answer" class="askback"><h2>ה־AI שואל אתכם</h2><p>ענו על מה שאתם יודעים, והטיוטה תתעדכן מיד. אפשר גם לדלג ולשלוח.</p>${c.missing.map((q, i) => `<label for="ab-${i}">${esc(q)}</label><input id="ab-${i}" maxlength="500" data-q="${esc(q)}">`).join('')}<button class="btn dark">עדכון הטיוטה</button></form>` : '');
const tellBox = (id) => (!canAi() || svc(id).pro || form.edit || form.step ? '' : form.ai ? `<p class="filled" role="status">${form.ai.length === 1 ? 'ה־AI מילא פרט אחד.' : `ה־AI מילא ${form.ai.length} פרטים.`} ${form.left ? (form.left === 1 ? 'נשארה שאלה אחת שחובה לענות עליה.' : `נשארו ${form.left} שאלות שחובה לענות עליהן.`) : 'אפשר לעבור ישר לבדיקה.'} בדקו כל פרט מסומן.</p>` : `<details class="tell"${Object.keys(form.v).length ? '' : ' open'}><summary>במקום למלא לבד, ספרו מה קרה</summary><textarea rows="3" maxlength="3000" aria-label="ספרו מה קרה" placeholder="כתבו במילים שלכם, בכל שפה. ה־AI ימלא את הטופס, ואתם תבדקו.">${esc(form.tell || form.v.more || form.v.deal || '')}</textarea><label class="agree"><input type="checkbox"><span>${TELLOK}</span></label><button type="button" class="btn dark" data-act="tell">מילוי הטופס</button><p class="tellmsg" role="status"></p></details>`);
/* forms */
const REST = ['name', 'phone', 'sign'];
function stepsOf(s) {
  const by = (k) => s.fields.find((f) => f.k === k), plan = (PLAN[s.id] || []).map(([t, hint, keys]) => ({ t, hint, fields: keys.split(' ').map(by).filter(Boolean) })), used = plan.flatMap((p) => p.fields);
  plan.at(-1).fields.push(...s.fields.filter((f) => !used.includes(f) && !REST.includes(f.k)));
  const P = [...plan, { t: 'פרטי קשר', hint: 'לטלפון הזה נחזור אליכם.', fields: s.fields.filter((f) => REST.includes(f.k)) }];
  return LITE ? liteSteps(P) : P;
}
const details = (c, edit) => stepsOf(svc(c.service)).map((p, i) => { const fs = p.fields.filter((f) => !['sign', 'slip', 'file'].includes(f.type) && text(f, c.data[f.k])); return fs.length || edit ? `<div class="group-d"><h3>${p.t}${edit ? ` <button type="button" class="link" data-act="goto" data-i="${i}">תיקון</button>` : ''}</h3><dl>${fs.map((f) => `<dt>${f.l}</dt><dd>${esc(text(f, c.data[f.k]))}</dd>`).join('')}</dl></div>` : ''; }).join('');
function rowsHtml(f, v) {
  const L = v[f.k]?.length ? v[f.k] : [{}];
  return `<fieldset class="rowset"><legend>${f.l}${f.req ? '' : ' <small>(לא חובה)</small>'}</legend>${f.k === 'dirs' && v.holders?.some((h) => h.n) ? '<button type="button" class="btn ghost" data-act="copy">בעלי המניות הם גם הדירקטורים</button>' : ''}${L.map((r, i) => `<div class="rowcard"><div class="rowtop"><b>${i + 1}</b>${L.length > 1 ? `<button type="button" class="link" data-act="del" data-k="${f.k}" data-i="${i}">הסרה</button>` : ''}</div>${f.cols.map(([k, l, type, req]) => { const id = `f-${f.k}-${i}-${k}`, a = `id="${id}" data-row="${f.k}" data-i="${i}" data-c="${k}"${f.req && (req || f.cols.length === 1) ? ' required' : ''}`; return `<div><label for="${id}">${l}</label>${Array.isArray(type) ? `<select ${a}>${type.map((o) => `<option${r[k] === o ? ' selected' : ''}>${o}</option>`).join('')}</select>` : type === 'area' ? `<textarea ${a} rows="2">${esc(r[k])}</textarea>` : `<input ${a} type="${type}" value="${esc(r[k])}"${type === 'number' ? ' min="0" step="any" inputmode="decimal"' : ''}>`}</div>`; }).join('')}</div>`).join('')}<button type="button" class="btn ghost" data-act="add" data-k="${f.k}">${f.add}</button></fieldset>`;
}
function fieldHtml(f, v) {
  const id = 'f-' + f.k, val = esc(v[f.k] || ''), r = f.req ? ' required' : '', h = HINT[form.id + '.' + f.k], hint = h ? `<p class="hint" id="${id}-h">${h}</p>` : '', d = h ? ` aria-describedby="${id}-h"` : '';
  if (f.type === 'rows') return rowsHtml(f, v);
  if (f.type === 'pick') return `<fieldset${d}><legend>${f.l}</legend>${hint}<div class="picks">${f.opts.map((o, i) => `<label><input type="radio" id="${id}-${i}" name="${f.k}" value="${esc(o)}"${v[f.k] === o ? ' checked' : ''} required><span>${o}</span></label>`).join('')}</div></fieldset>`;
  if (f.type === 'multi') return `<fieldset><legend>${f.l}</legend>${hint}<div class="picks">${f.opts.map((o) => `<label><input type="checkbox" data-multi="${f.k}" value="${esc(o)}"${v[f.k]?.includes(o) ? ' checked' : ''}><span>${o}</span></label>`).join('')}</div></fieldset>`;
  const lab = `<label for="${id}">${f.l}${f.req ? '' : ' <small>(לא חובה)</small>'}</label>${hint}`;
  if (f.type === 'area') return `<div>${lab}<textarea id="${id}" name="${f.k}" rows="4"${r}${d}>${val}</textarea></div>`;
  if (f.type === 'sign') return `<div class="sign"><h2>${f.l}</h2><p>אני מאשר למשרד לקרוא את המסמכים הרפואיים שמסרתי, רק כדי להכין אותי לוועדה ולייעץ לי. אפשר לבטל את האישור בכל עת, בהודעה למשרד.</p><canvas width="640" height="200" aria-label="מקום לחתימה"></canvas><div class="row"><button type="button" class="btn ghost" data-act="wipe">ניקוי</button><label class="agree"><input type="checkbox" id="typed"><span>נוח לי יותר לחתום בשם שהקלדתי למעלה</span></label></div><p class="mute">כדי לבקש מסמכים מקופת חולים או מבית חולים, המשרד יחתים אתכם על הטופס שלהם.</p></div>`;
  if (f.type === 'slip') return slipBox();
  if (f.type === 'file') return `<div>${lab}<div class="two">${scanBtn(DROP[form.id] || OTHER)}${pickFiles(id, DROP[form.id] || OTHER)}</div><div class="flist" role="status">${fileList()}</div><p class="mute">אפשר לבחור כמה קבצים יחד ולהוסיף עוד, עד ${MANY}. הם נשמרים בתיק אחרי השליחה. ל־AI נשלחות רק חמש התמונות הראשונות, ורק אם תאשרו בסוף.</p>${form.id === 'trans' ? '' : idPick()}</div>`;
  return `<div>${lab}<input id="${id}" name="${f.k}" type="${f.type}" value="${val}"${r}${d}${f.type === 'number' ? ` min="${f.min ?? 1}"${f.max ? ` max="${f.max}"` : ''} step="any" inputmode="decimal"` : ''}${f.auto ? ` autocomplete="${f.auto}"` : ''}></div>`;
}
const pickFiles = (id, need) => `<label class="btn ghost up">בחירת קבצים<input id="${id}" type="file" data-pick="${need}" accept="${ACCEPT}" multiple></label>`;
const fileList = () => { const item = (x, i) => `<li><span>${isId(x.need) ? `<b>${esc(x.need)}</b> ` : ''}${esc(x.file.name)}</span><button type="button" class="link" data-act="unfile" data-i="${i}" aria-label="הסרת ${esc(x.file.name)}">הסרה</button></li>`, part = (t, ok) => { const L = form.files.map((x, i) => [x, i]).filter(([x]) => isId(x.need) === ok); return L.length ? `<b>${t}</b><ul>${L.map(([x, i]) => item(x, i)).join('')}</ul>` : ''; }, n = form.files.filter((x) => !isId(x.need)).length; return part(n === 1 ? 'קובץ אחד מצורף' : `${n} קבצים מצורפים`, false) + part('מסמכים מזהים', true); };
const showFiles = () => { const e = app.querySelector('.flist'); if (e) e.innerHTML = fileList(); };
// Files add up over several choices. Unsuitable ones are named, and the rest stay.
function addFiles(list, need) { const bad = []; for (const file of list) { const no = okFile(file); if (no) bad.push(`${file.name}: ${no}`); else if (form.files.length >= MANY) { bad.push(`אפשר לצרף עד ${MANY} קבצים. את השאר אפשר להעלות בתיק`); break; } else if (!form.files.some((x) => x.file.name === file.name && x.file.size === file.size && x.file.lastModified === file.lastModified)) form.files.push({ file, need }); } showFiles(); fail(bad.join('. ')); }
async function sendFiles(id, list, need, by, tell) {
  const bad = [], L = [...list]; let n = 0; if (L.length > MANY) bad.push(`אפשר ${MANY} קבצים בכל פעם. העלו את השאר עכשיו`);
  for (const x of L.slice(0, MANY)) { tell?.(`מעלה ${++n} מתוך ${Math.min(L.length, MANY)}`); try { await putFile(id, x, need, by); } catch (e) { bad.push(`${x.name}: ${e?.say || 'ההעלאה נכשלה, נסו שוב'}`); } }
  const now = cases.find((c) => c.id === id); if (now?.fileErr && !bad.length) { delete now.fileErr; if (!SRV) await save(now).catch(fail); }
  if (cur()?.id === id) { route(true); if (bad.length) fail(bad.join('. ')); }
}
let form = null;
const dkey = (id) => 'kabaha-form-' + id;
const keep = () => { if (form && !form.edit) try { localStorage.setItem(dkey(form.id), JSON.stringify(form.v)); } catch {} };
const PRIVACY = '<details class="priv"><summary>מה קורה עם הפרטים שלי?</summary><p>אין חובה בחוק למסור את הפרטים. בלי שם וטלפון לא נוכל לחזור אליכם, ובלי שאר הפרטים המסמך עלול להיות חלקי. הפרטים והקבצים מיועדים להכנת המסמך, לייעוץ ולקשר איתכם. אחראי עליהם: משרד עו״ד מוניר כבהא, 04-6254104. הם עוברים לשירות האחסון של האתר, ורק אם סימנתם אישור גם לשירות ה־AI של Claude מחברת Anthropic. אם תשלמו באתר, גם לחברת הסליקה. אפשר לבקש מהמשרד לראות את המידע ולתקן אותו. הפירוט המלא ב<a href="privacy.html">דף הפרטיות</a>.</p></details>';
const attached = () => [...form.files, ...(form.id === 'pay' ? slipFiles() : [])];
const verified = () => cases.some((c) => c.service === 'lawyer' && c.status === 'done');
function vNew(id) {
  const s = svc(id); if (!s) return LITE ? vServices() : vMissing();
  if (LITE && s.pro && !['lawyer', 'job'].includes(id)) return vServices();
  if (!LITE && s.pro && id !== 'lawyer' && id !== 'job' && !verified()) return vPro();
  if (!form || form.id !== id) { let v = {}; try { v = JSON.parse(localStorage.getItem(dkey(id))) || {}; } catch {} form = { id, step: 0, top: 0, v, files: [] }; }
  if (form.sent) return liteSent();
  const P = stepsOf(s), n = P.length, last = form.step >= n, p = P[form.step], need = NEED[id] || [];
  form.top = Math.max(form.top || 0, form.step);
  const names = [...P.map((x) => x.t), 'בדיקה ושליחה'];
  return `<a class="backlink" href="${id === 'job' ? 'careers.html' : s.pro ? (LITE ? 'careers.html#partners' : '#pro') : form.edit ? '#case-' + form.edit : '#services'}">${id === 'job' ? 'קריירה' : s.pro ? 'עורכי דין שותפים' : form.edit ? 'חזרה לתיק' : 'כל השירותים'}</a><div class="fill"><aside class="path"><h1>${s.t}</h1><p>${s.d}</p>
  <div class="prog" role="img" aria-label="שלב ${form.step + 1} מתוך ${n + 1}">${names.map((_, i) => `<i class="${i <= form.step ? 'on' : ''}"></i>`).join('')}</div>
  <ol>${names.map((t, i) => `<li class="${i < form.step ? 'past' : i === form.step ? 'now' : ''}">${i !== form.step && i <= form.top ? `<button type="button" data-act="goto" data-i="${i}">${t}</button>` : `<span${i === form.step ? ' aria-current="step"' : ''}>${t}</span>`}</li>`).join('')}</ol>
  ${need.length ? `<details class="prep"${innerWidth > 1020 ? ' open' : ''}><summary>מה כדאי להכין</summary><ul>${need.map(([t, r]) => `<li>${t}${r ? '' : ', אם יש'}</li>`).join('')}</ul><p>${LITE ? 'אל תשלחו עדיין. המשרד יגיד לכם מה צריך.' : 'אפשר להעלות גם אחר כך, בתיק.'}</p></details>` : ''}</aside>
  <form class="form card" data-act="step"><div class="stephead"><small>שלב ${form.step + 1} מתוך ${n + 1}</small><h2>${last ? 'בדיקה ושליחה' : p.t}</h2><p>${last ? (LITE ? 'עברו על הפרטים. בלחיצה הבאה נפתח וואטסאפ עם הודעה מוכנה.' : 'עברו על הפרטים. אפשר לתקן כל חלק.') : p.hint}</p></div>
  ${last ? `<div class="review">${details({ service: id, data: form.v }, 1)}</div>${LITE ? liteLast(s) : `${attached().length ? `<p>${attached().length === 1 ? 'יצורף לתיק קובץ אחד.' : `יצורפו לתיק ${attached().length} קבצים.`}</p>` : ''}${id === 'lawyer' ? '<label class="agree"><input type="checkbox" id="agree" required><span>אני עורך דין עם רישיון בתוקף, ומאשר למשרד לבדוק זאת מול לשכת עורכי הדין.</span></label>' : id === 'job' ? '<label class="agree"><input type="checkbox" id="agree" required><span>אני מאשר למשרד לשמור את הפרטים כדי לטפל במועמדות שלי.</span></label>' : `<label class="agree"><input type="checkbox" id="agree" required><span>ברור לי שאין למסמך תוקף לפני בדיקה ואישור של עורך דין.</span></label>${SRV && !info.ai ? '' : '<label class="agree"><input type="checkbox" id="useai"><span>אני מסכים שהפרטים שמסרתי כאן, כולל צילומים ומידע רפואי, יישלחו ל־AI של Claude (חברת Anthropic, ארצות הברית) כדי להכין טיוטה. ההסכמה היא לטופס הזה בלבד. אפשר לבטל אותה בהודעה למשרד, אבל מה שכבר נשלח אי אפשר להחזיר. בלי סימון, עורך דין יכין את הטיוטה בעצמו.</span></label>'}`}${PRIVACY}`}` : tellBox(id) + (id === 'pay' && form.step && form.step < 4 ? slipSide() : '') + p.fields.map((f) => (form.ai?.includes(f.k) && text(f, form.v[f.k]) ? `<div class="byai">${fieldHtml(f, form.v)}<small>ה־AI מילא. בדקו.</small></div>` : fieldHtml(f, form.v))).join('')}
  <p class="err" role="alert"></p><div class="row"><button class="btn red">${last ? (LITE ? 'פתיחת ההודעה בוואטסאפ' : s.pro ? 'שליחה למשרד' : form.edit ? 'שמירה ועדכון התיק' : 'פתיחת התיק ותצוגה מקדימה') : 'המשך'}</button>${form.step ? '<button type="button" class="btn ghost" data-act="prev">חזרה</button>' : ''}<small class="saved">${form.edit ? '' : 'נשמר בדפדפן הזה. אפשר לעצור ולחזור.'}</small></div></form></div>`;
}
function collect(f, final) {
  for (const el of f.elements) {
    if (el.dataset.row) { const L = (form.v[el.dataset.row] ||= []); (L[el.dataset.i] ||= {})[el.dataset.c] = el.value.trim(); }
    else if (el.dataset.multi) { const k = el.dataset.multi, L = new Set(form.v[k] || []); L[el.checked ? 'add' : 'delete'](el.value); form.v[k] = [...L]; }
    else if (el.name && (el.type !== 'radio' || el.checked)) form.v[el.name] = el.value.trim();
  }
  if (final) for (const x of svc(form.id).fields) if (x.type === 'rows' && form.v[x.k]) form.v[x.k] = form.v[x.k].filter((r) => r && x.cols.some(([k, , t]) => !Array.isArray(t) && r[k]));
  keep();
}
async function start(c, files) {
  if (SRV) { let bad = 0; for (const x of files) try { await putFile(c.id, x.file, x.need, 'client'); } catch { bad = 1; } const n = put((await api(`cases/${c.id}/start`, { body: {} })).case); if (bad) n.fileErr = 1; watch(); return refresh(); }
  for (const x of files) try { await putFile(c.id, x.file, x.need, 'client'); } catch { const q = cases.find((y) => y.id === c.id); if (q) q.fileErr = 1; }
  c = cases.find((y) => y.id === c.id) || c;
  return c.ai ? makeDraft(c, await aiPics(files), '', isPro(c) ? 'sent' : 'preview') : manual(c);
}

/* client */
const vMissing = () => `<div class="narrow"><h1>${ready ? 'לא מצאנו את הדף הזה' : 'טוען'}</h1>${ready ? '<p class="sub">ייתכן שהתיק נמחק או שהקישור לא שלם.</p><p><a class="btn red" href="#my">לאזור האישי</a></p>' : ''}</div>`;
const HOWTO = '<ol class="howto"><li><b>ממלאים טופס</b><span>כל טופס פותח תיק משלו.</span></li><li><b>רואים תצוגה מקדימה</b><span>עם הפרטים שלכם.</span></li><li><b>שולחים ומשלמים</b><span>המחיר מופיע לפני התשלום.</span></li><li><b>מורידים</b><span>אחרי שעורך דין בדק ואישר.</span></li></ol>';
function vMy() {
  if (SRV && ready && !me) return vEnter();
  const mine = cases.filter((c) => !isPro(c)), todo = mine.filter((c) => now(c)[2] && c.status !== 'closed');
  return `${bar('my')}<div class="mytop"><div><h1>האזור האישי</h1><p class="sub">${mine.length ? 'כל התיקים, המסמכים וההודעות שלכם במקום אחד.' : 'כאן יופיעו התיקים שלכם. עוד לא פתחתם תיק.'}</p></div><a class="btn red" href="#services">פתיחת תיק חדש</a></div>
  ${!ready ? '<p>טוען</p>' : ''}${todo.length ? `<section class="todo"><h2>מה צריך מכם עכשיו</h2>${todo.map((c) => { const x = now(c); return `<div><p><b>${x[0]}</b><span>${esc(svc(c.service).t)}. ${x[1]}</span></p><a class="btn red" href="#case-${c.id}" data-tab="${x[4]}">${x[3]}</a></div>`; }).join('')}</section>` : ''}
  ${mine.length ? `<section><h2>התיקים שלי</h2><div class="ccards">${mine.map(caseCard).join('')}</div></section><details class="priv"><summary>איך זה עובד?</summary>${HOWTO}</details>` : ready ? `<section><h2>איך זה עובד</h2>${HOWTO}<div class="row">${SRV ? '' : '<button class="btn ghost" data-act="demo">להראות לי תיק לדוגמה</button>'}</div></section>` : ''}`;
}
// The page never receives more than the opening. The blurred lines are filler, not the draft.
const FILL = 'הטקסט המלא ייפתח אחרי שעורך דין יבדוק ויאשר אותו. ';
const veil = (heads) => `<div class="veil" aria-hidden="true">${heads.map((h, i) => `<h3>${esc(h)}</h3><p>${FILL.repeat(2 + (i * 2) % 3)}</p>`).join('')}</div>`;
const HEADER = '<header><img src="assets/img/logo-burgundy.svg" alt="MK Kabha Law Firm"><div><b>משרד עו״ד מוניר כבהא</b><small>עריכת דין ונוטריון, ברטעה</small><small>טלפון ופקס <bdi dir="ltr">04-6254104</bdi>, <bdi dir="ltr">Office@munirlegal.com</bdi></small></div></header>';
function preview(c, s) {
  const [h, p] = s.call ? ['שנגיש בשבילכם?', 'המשרד יתקשר, יעבור איתכם על הפרטים, ותשלמו הכול יחד עם התיק. אחרי הרישום נכין גם את הטפסים לבנק ולרואה החשבון.'] : s.id === 'board' ? ['רוצים להגיע לוועדה מוכנים?', 'עורך דין יעבור על התיק, ישלים אותו ויגיד לכם אם להגיע לבד או איתו.'] : s.id === 'pay' ? ['רוצים שנדרוש את הכסף?', 'עורך דין יבדוק את החישוב ואת המכתב, יתקן ויאשר.'] : ['רוצים את המסמך המלא?', 'עורך דין בודק, מתקן ומאשר. אחרי האישור אפשר להוריד.'];
  const f = fixed(s.id), t = TPL[s.id]?.(c.data);
  const send = `<div class="unlock"><h2>${h}</h2><p>${p}</p><button class="btn red" data-act="send">${s.call ? 'שליחה למשרד' : f ? 'שליחה לעורך דין והמשך לתשלום' : 'שליחה לעורך דין וקבלת הצעת מחיר'}</button><p class="mute">${f && !s.call ? 'הסכום יופיע לפני התשלום.' : 'השליחה לא מחייבת בתשלום.'}</p></div>`;
  if (t) return `<div class="sheet">${HEADER}<p class="stampline">תצוגה מקדימה. עורך דין עוד לא בדק אותה, ואין לה תוקף.</p><h2>${esc(t[0])}</h2><pre>${esc(t[1]).replaceAll(gap, '<i class="gap">להשלמה</i>')}</pre>${veil(t[2])}${send}</div>`;
  if (!c.draft) return `<div class="sheet plain"><p>${c.ai ? esc(c.aiError) : 'לא ביקשתם שימוש ב־AI, ולכן אין תצוגה מקדימה. עורך דין יכין את המסמך בעצמו.'}</p>${send}</div>`;
  return `<div class="sheet">${HEADER}<p class="stampline">טיוטת AI שלא נבדקה. אין לה תוקף.</p><h2>${s.out}</h2><pre>${esc(SRV ? c.draft : opening(c.draft))}</pre>${veil(c.outline?.length ? c.outline : ['המשך המסמך', 'פרטים ותנאים', 'חתימות'])}${send}</div>`;
}
const recView = (c) => (c.rec ? `<div class="rec"><small>ההמלצה של עורך הדין</small><h2>${esc(c.rec.t)}</h2>${c.rec.note ? `<p>${esc(c.rec.note)}</p>` : ''}${c.rec.call ? `<p><b>שיחת ייעוץ: ${fmt(new Date(c.rec.call))}</b></p>` : ''}</div>` : '');
// Representation at National Insurance: https://www.btl.gov.il/Pages/MeyatzegGimlaot.aspx (lawyer's smart card, client's consent)
const intl = (t) => String(t || '').replace(/\D/g, '').replace(/^0/, '972');
const niiText = (c) => `שלום ${c.data.name}, כאן משרד עו״ד מוניר כבהא. כדי שנוכל לבדוק את התיק שלכם בביטוח הלאומי צריך ייפוי כוח וויתור סודיות. הטופס מצורף כאן. קראו אותו, חתמו בעט ליד כל סימון, ושלחו צילום ברור. אפשר גם לחתום במשרד. אל תשלחו לנו סיסמה או קוד כניסה, אנחנו לא צריכים אותם.`;
const niiDesk = (c) => (!NII.includes(c.service) || ['drafting', 'done', 'closed'].includes(c.status) ? '' : `<section class="nii"><h2>הרשאה לביטוח הלאומי</h2><p><b>${NII_ST[c.nii || 0]}</b></p>${[
  `<p>נכנסים עם הכרטיס החכם, מוסיפים את הלקוח, ומדפיסים את ייפוי הכוח שהמערכת מכינה. מצרפים אותו להודעה.</p><div class="row"><a class="btn ghost" href="https://mygimla.btl.gov.il/" target="_blank" rel="noopener">מערכת המייצגים</a><a class="btn dark" href="https://wa.me/${intl(c.data.phone)}?text=${encodeURIComponent(niiText(c))}" target="_blank" rel="noopener">הודעה בוואטסאפ ללקוח</a></div><button class="btn ghost" data-act="nii">שלחתי ללקוח</button>`,
  '<p>בודקים שיש תאריך, ושהלקוח חתם ליד כל נושא.</p><button class="btn ghost" data-act="nii">קיבלתי טופס חתום</button>',
  '<p>סורקים את הטופס ומשדרים אותו במערכת המייצגים.</p><button class="btn ghost" data-act="nii">שידרתי</button>',
  '<p>כשהסמל של האזור האישי במערכת הופך לכחול, אפשר להיכנס.</p><button class="btn ghost" data-act="nii">ההרשאה אושרה</button>',
  '<p>נכנסים לאזור האישי של הלקוח דרך מערכת המייצגים, ומעדכנים כאן בהודעה מה מצאתם.</p>'][c.nii || 0]}</section>`);
const day = (d) => new Date(d + 'T00:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' });
const btlDesk = (c) => (c.nii >= 4 && !['done', 'closed'].includes(c.status) ? `<form data-act="btl" class="inline"><h2>עדכון ללקוח מהביטוח הלאומי</h2><label for="b-st">מה המצב?</label><select id="b-st">${BTL_ST.map((x) => `<option${c.btl?.[0]?.st === x ? ' selected' : ''}>${x}</option>`).join('')}</select><label for="b-d">התאריך הבא <small>(ועדה או מועד אחרון)</small></label><input id="b-d" type="date"><label for="b-n">מה הלקוח צריך לדעת או לעשות?</label><textarea id="b-n" rows="2"></textarea><button class="btn dark">עדכון הלקוח</button></form>` : '');
const btlClient = (c) => (c.btl?.length ? `<section class="btl"><h2>התיק שלכם בביטוח הלאומי</h2><p class="big-st">${esc(c.btl[0].st)}</p>${c.btl[0].d ? `<p><b>${day(c.btl[0].d)}</b>${left(c.btl[0].d) > 0 ? `, בעוד ${left(c.btl[0].d)} ימים` : ''}</p>` : ''}${c.btl[0].n ? `<p>${esc(c.btl[0].n)}</p>` : ''}${c.btl.length > 1 ? `<details class="priv"><summary>עדכונים קודמים</summary>${c.btl.slice(1).map((x) => `<p>${fmt(x.at)}: ${esc(x.st)}${x.n ? '. ' + esc(x.n) : ''}</p>`).join('')}</details>` : ''}<p class="mute">עודכן על ידי המשרד ב־${fmt(c.btl[0].at)}. את התיק המלא רואים ב<a href="https://ps.btl.gov.il/" target="_blank" rel="noopener">אתר האישי של הביטוח הלאומי</a>, בכניסה שלכם.</p></section>` : '');
const niiClient = (c) => c.btl?.length ? btlClient(c) : (c.nii ? `<div class="paybox"><h2>ההרשאה לביטוח הלאומי</h2><p>${['', 'שלחנו לכם בוואטסאפ ייפוי כוח וויתור סודיות. חתמו בעט ושלחו צילום.', 'הטופס החתום הגיע. אנחנו משדרים אותו לביטוח הלאומי.', 'הטופס שודר. האישור מגיע בדרך כלל עד 48 שעות.', 'ההרשאה אושרה. עורך הדין יכול לראות את התיק שלכם בביטוח הלאומי.'][c.nii]}</p></div>` : '');
function payRows(c) {
  const q = price(c.quote), cap = CAP[c.service], vat = cap ? 0 : Math.round(q.fee * VAT * 100) / 100;
  return `<dl class="sum"><dt>${cap ? 'דמי פתיחת תיק' : 'שכר טרחה'}</dt><dd>${nis(q.fee)}</dd>${cap ? '' : `<dt>מע״מ ${VAT * 100}%</dt><dd>${nis(vat)}</dd>`}${+q.exp ? `<dt>הוצאות${q.what ? ' (' + esc(q.what) + ')' : ''}</dt><dd>${nis(q.exp)}</dd>` : ''}<dt>סך הכול</dt><dd>${nis(+q.fee + vat + +(q.exp || 0))}</dd></dl>`;
}
const DONE = { aff: 'הנוסח אושר, ועוד צריך לחתום עליו מול עורך דין. קבעו מועד במשרד, או שאלו אם מתאים לחתום בשיחת וידאו עם אימות דיגיטלי. בלי החתימה זה לא תצהיר.', will: 'הנוסח אושר, ועוד צריך לחתום עליו לפי החוק. קבעו פגישה במשרד, ובואו בלי היורשים.', trans: 'התרגום אושר. את האישור הנוטריוני המקורי מקבלים במשרד, מול המסמך המקורי.', company: 'התקנון וההצהרות מוכנים. חותמים עליהם, והמשרד ממשיך לפי הרשימה למטה.' };
const taskView = (c, desk) => (TASKS[c.service] && ['paid', 'review', 'info', 'done'].includes(c.status) ? `<section class="tasks"><h2>${desk ? 'מה כבר עשיתם' : 'מה המשרד עושה בשבילכם'}</h2><ul>${TASKS[c.service].map((t, i) => `<li class="${c.tasks?.[i] ? 'ok' : ''}">${desk ? `<button data-act="task" data-i="${i}" aria-pressed="${!!c.tasks?.[i]}">${t}</button>` : `<span>${t}</span>`}<small>${c.tasks?.[i] ? 'בוצע ב־' + fmt(c.tasks[i]) : ''}</small></li>`).join('')}</ul></section>` : '');
let tab = 'now', tabFor = '';
function vCase(id) {
  const c = cases.find((x) => x.id === id); if (!c) return vMissing();
  if (tabFor !== id) { tabFor = id; tab = 'now'; }
  const s = svc(c.service), x = now(c), n = lack(c).length;
  const main = c.status === 'drafting' && c.ai ? liveView(c) : c.status === 'preview' ? askBack(c) + preview(c, s)
    : c.status === 'sent' && !s.pro ? `<div class="paybox"><h2>${s.call ? 'הבקשה אצל המשרד' : 'הבקשה אצל עורך הדין'}</h2><p>${s.call ? 'נתקשר לטלפון שמסרתם, נעבור על הפרטים, ונשלם יחד את האגרה בזמן ההגשה.' : 'המשרד קורא את הפרטים ושולח לכאן הצעת מחיר. אין חיוב לפני שתאשרו.'}</p>${c.quote ? payRows(c) + '<p class="mute">זה הסכום הצפוי. הוא סופי רק אחרי השיחה.</p>' : ''}</div>`
    : c.status === 'done' && s.id === 'lawyer' ? '<div class="row"><a class="btn red" href="#pro">לאזור השותפים</a></div>'
    : c.status === 'done' && s.id === 'job' ? ''
    : c.status === 'done' ? `${c.remark ? `<div class="rec"><small>הערות עורך הדין</small><p>${esc(c.remark)}</p></div>` : ''}${DONE[c.service] ? `<p class="warn">${DONE[c.service]}</p>` : ''}<div class="doc">${HEADER}<p class="ok">${c.approver ? esc(c.approver) + ' בדק ואישר' : 'עורך הדין בדק ואישר'} ב־${fmt(c.approved)}</p><pre>${esc(c.draft)}</pre></div><div class="row"><button class="btn red" data-act="dl">הורדת המסמך</button></div>`
    : c.status === 'pay' ? `<div class="paybox"><h2>אחרי התשלום עורך דין מתחיל לעבוד</h2>${payRows(c)}${CAP[c.service] ? '<p>בתביעות נכות החוק מגביל את שכר הטרחה. עכשיו משלמים רק פתיחת תיק, והיתרה תלויה בקצבה שתאושר. ההכנה והליווי לוועדה כלולים. אפשר גם לקבל הכנה בחינם במרכזי ״יד מכוונת״ של הביטוח הלאומי, 2496*.</p>' : ''}${!SRV ? '<button class="btn red" data-act="paid">תשלום בהדגמה</button><p class="mute">הסליקה עוד לא מחוברת. הכפתור לא מחייב כסף.</p>' : c.link ? `<a class="btn red" href="${esc(c.link)}" target="_blank" rel="noopener">לתשלום המאובטח</a><p class="mute">התשלום נעשה באתר של חברת הסליקה. כשהוא יאושר, המצב כאן יתעדכן.</p>` : '<p>המשרד ישלח לכאן קישור לתשלום מאובטח. אפשר גם לשלם במשרד.</p>'}</div>` : '';
  const T = [['now', 'מצב התיק', ''], ['docs', 'מסמכים', n ? (n === 1 ? 'חסר אחד' : `${n} חסרים`) : (c.files || []).length || ''], ['msgs', 'הודעות', c.status === 'info' ? 'חדש' : c.msgs.length || ''], ['info', 'הפרטים שמסרתי', '']];
  const can = ['preview', 'sent'].includes(c.status);
  return `${bar(s.pro ? 'pro' : 'my')}<a class="backlink" href="#${s.pro ? 'pro' : 'my'}">${s.id === 'job' ? 'הפניות שלי' : s.pro ? 'אזור השותפים' : 'כל התיקים'}</a><h1>${s.t}</h1><p class="sub">${stText(c)}</p>${track(c)}
  <div class="nowbox ${x[2] ? 'you' : ''}"><small>${x[2] ? 'התור שלכם' : c.status === 'drafting' && c.ai ? 'ה־AI עובד' : 'אצל המשרד'}</small><b>${x[0]}</b><p>${x[1]}</p>${x[2] && x[4] !== 'now' ? `<button class="btn red" data-act="tab" data-t="${x[4]}">${x[3]}</button>` : ''}</div>
  <div class="casetabs">${T.map(([k, t, b]) => `<button data-act="tab" data-t="${k}" aria-pressed="${tab === k}">${t}${b ? ` <i>${b}</i>` : ''}</button>`).join('')}</div>
  <div data-pane="now"${tab === 'now' ? '' : ' hidden'}>${moneyView(c)}${c.money && can ? '<div class="row"><button class="btn ghost" data-act="edit">הוספת נתונים ועדכון החישוב</button></div>' : ''}${main}${chain(c)}${taskView(c)}${recView(c)}${niiClient(c)}
  <section><h2>מה חשוב לדעת</h2><ul class="ticks">${c.instant.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></section>${c.money ? FIND : ''}
  ${c.status !== 'done' && c.missing?.length && !s.pro && !askBack(c) ? `<section><h2>כדאי להשלים</h2><ul class="ticks">${c.missing.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></section>` : ''}</div>
  <div data-pane="docs"${tab === 'docs' ? '' : ' hidden'}>${c.fileErr ? '<p class="warn">קובץ אחד או יותר לא נשמר. העלו אותו כאן שוב.</p>' : ''}${docs(c, 'client')}</div><div data-pane="msgs"${tab === 'msgs' ? '' : ' hidden'}>${msgs(c, 'client')}</div>
  <div data-pane="info"${tab === 'info' ? '' : ' hidden'}><section><h2>הפרטים שמסרתי</h2>${details(c)}${can ? '<div class="row"><button class="btn ghost" data-act="edit">תיקון הפרטים</button></div>' : '<p class="mute">כדי לשנות פרט עכשיו, כתבו הודעה למשרד.</p>'}</section></div>`;
}

/* partner lawyers */
function vPro() {
  const mine = cases.filter(isPro), ok = verified(), wait = mine.some((c) => c.service === 'lawyer' && c.status !== 'done' && c.status !== 'closed');
  return `${bar('pro')}<div class="mytop"><div><h1>עורכי דין שותפים</h1><p class="sub">${ok ? 'שלחו עבודה לבדיקה, או הביאו תיק ונטפל בו יחד.' : wait ? 'הבקשה התקבלה. המשרד בודק את מספר הרישיון, ואז האזור נפתח.' : 'לעורכי דין שרוצים עין מנוסה על העבודה, או שותף לתיק גדול.'}</p></div>${ok || wait ? '' : '<a class="btn red" href="#new-lawyer">הצטרפות עם מספר רישיון</a>'}</div>
  <div class="tiles">${ok ? ['review', 'refer'].map((i) => tile(svc(i))).join('') : [['review', 'בדיקה והערות', 'מעלים מסמך בלי פרטים מזהים, ומקבלים הערות בכתב.'], ['refer', 'להביא תיק', 'קובעים בכתב מי עושה מה ואיך מתחלקים בשכר הטרחה.'], ['lawyer', 'לקבל תיקים', 'המשרד מציע תיקים לפי התחומים שסימנתם.']].map(([i, t, d]) => `<div class="tile"><img src="assets/img/${SHOT[i]}.jpg" alt=""><b>${t}</b><span>${d}</span></div>`).join('')}</div>
  ${mine.length ? `<section><h2>הבקשות שלי</h2><div class="ccards">${mine.map(caseCard).join('')}</div></section>` : ''}<p class="row"><a class="btn ghost" href="careers.html#partners">המדריך לעורכי דין</a></p>`;
}

/* office */
function vDeskCase(id) {
  const c = cases.find((x) => x.id === id); if (!c) return vMissing();
  const s = svc(c.service), busy = c.status === 'drafting', open = !['done', 'closed'].includes(c.status), q = c.quote || priceOf(s.id) || {};
  const head = `${bar('desk')}<a class="backlink" href="#desk">כל התיקים</a><h1>${esc(c.data.name)}: ${s.t}</h1>${track(c)}`;
  if (s.id === 'job') return `${head}<div class="desk"><div>${details(c)}${docs(c, 'office')}</div><aside class="side">${deskTools(c)}${open ? '<button class="btn red" data-act="verify">מתאים, להזמין לשיחה</button><button class="btn ghost" data-act="close">לא מתאים</button>' : ''}</aside></div>${msgs(c, 'office')}`;
  if (s.id === 'lawyer') return `${head}<div class="desk"><div>${details(c)}${docs(c, 'office')}</div><aside class="side">${deskTools(c)}<section><h2>אימות הרישיון</h2><p>חפשו את השם ומספר הרישיון באתר לשכת עורכי הדין, והתקשרו למספר שמופיע שם ולא למספר שבטופס.</p><a class="btn ghost" href="https://www.israelbar.org.il/" target="_blank" rel="noopener">אתר לשכת עורכי הדין</a></section>${open ? '<button class="btn red" data-act="verify">הרישיון נבדק, לאשר הצטרפות</button><button class="btn ghost" data-act="close">דחייה</button>' : ''}</aside></div>${msgs(c, 'office')}`;
  return `${head}<div class="desk"><div>
    ${c.aiError ? `<p class="warn">${esc(c.aiError)}</p>` : ''}
    <form data-act="draft"><label for="draft">${s.id === 'review' ? 'ההערות לעורך הדין' : 'המסמך'} <small>${busy ? '(ה־AI עובד עליו עכשיו)' : '(אפשר לערוך)'}</small></label><textarea id="draft" rows="20"${open && !busy ? '' : ' readonly'}>${esc(c.draft || '')}</textarea>
    ${open ? '<div class="row"><button class="btn dark">שמירת העריכה</button></div>' : ''}</form>
    ${open && c.ai ? `<form data-act="redo" class="inline"><label for="redo">בקשו מה־AI תיקון או טיוטה חדשה</label><input id="redo" placeholder="למשל: להוסיף סעיף על שיפוצים"><button class="btn ghost">הכנת טיוטה מחדש</button></form>` : ''}
    ${taskView(c, 1)}${docs(c, 'office')}
    <section><h2>${s.id === 'company' ? 'הפרטים, לפי הסדר בטופס של רשם החברות' : 'מה הלקוח מסר'}</h2>${details(c)}${c.sign ? `<h3>ויתור סודיות</h3>${c.sign.startsWith('data:image/png') ? `<img class="sig" src="${esc(c.sign)}" alt="חתימת הלקוח">` : `<p>נחתם בהקלדת השם: ${esc(c.data.name)}</p>`}<p class="mute">${fmt(c.created)}</p>` : ''}</section>
  </div><aside class="side">${deskTools(c)}
    ${SRV ? `<section><h2>כניסה ללקוח</h2><p class="mute">קישור חד־פעמי לאזור האישי, בתוקף 48 שעות. שלחו אותו רק לטלפון שבדקתם.</p><button class="btn ghost" data-act="invite">יצירת קישור</button><p id="invite"></p></section>` : ''}
    ${c.status === 'pay' ? `<section class="nii"><h2>תשלום</h2>${payRows(c)}${SRV ? `<form data-act="link" class="mini-f"><label for="link">קישור לתשלום מחברת הסליקה</label><input id="link" type="url" required value="${esc(c.link || '')}" placeholder="https://"><button class="btn ghost">שליחה ללקוח</button></form>` : ''}<form data-act="got" class="mini-f"><label for="got">איך התקבל התשלום?</label><select id="got"><option>אשראי</option><option>העברה בנקאית</option><option>מזומן</option><option>המחאה</option></select><button class="btn dark">התשלום התקבל</button></form></section>` : c.paid ? `<section><h2>תשלום</h2><p>${nis(c.paid.sum)}, ${esc(c.paid.how)}, ${fmt(c.paid.at)}</p></section>` : ''}
    ${s.call && c.status === 'sent' ? `<section class="nii"><h2>להתקשר ללקוח</h2><p>עוברים על הפרטים, ואז שולחים לתשלום או משלמים יחד בטלפון.</p><a class="btn dark" href="tel:${esc(c.data.phone)}"><bdi dir="ltr">${esc(c.data.phone)}</bdi></a></section>` : ''}${niiDesk(c)}${btlDesk(c)}${moneyView(c, 1)}
    ${c.summary ? `<section><h2>סיכום</h2><p>${esc(c.summary)}</p></section>` : ''}
    ${c.flags?.length ? `<section><h2>לבדוק לפני אישור</h2><ul class="ticks">${c.flags.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
    ${s.id === 'aff' ? '<section><h2>לפני החתמה</h2><p>מזהים את המצהיר, מזהירים אותו לפי סעיף 15 לפקודת הראיות, והוא חותם מולכם. באישור רושמים שם, מספר רישיון ותאריך.</p><p>בווידאו: <a href="https://www.gov.il/he/service/online-authentication-adam" target="_blank" rel="noopener">שירות האימות של המדינה (אדמ)</a>. בדקו קודם את הנחיות הלשכה.</p></section>' : ''}
    ${c.service === 'board' && ['paid', 'review', 'info'].includes(c.status) ? `<form data-act="rec" class="inline"><h2>ההמלצה שלכם ללקוח</h2><label for="rec-t">מה לעשות?</label><select id="rec-t">${RECS.map((x) => `<option${c.rec?.t === x ? ' selected' : ''}>${x}</option>`).join('')}</select><label for="rec-n">הסבר קצר</label><textarea id="rec-n" rows="3">${esc(c.rec?.note || '')}</textarea><label for="rec-c">שיחת ייעוץ <small>(לא חובה)</small></label><input id="rec-c" type="datetime-local" value="${esc(c.rec?.call || '')}"><button class="btn dark">שליחת ההמלצה</button></form>` : ''}
    ${['preview', 'sent'].includes(c.status) ? `<form data-act="quote" class="inline"><h2>הצעת מחיר</h2><label for="quote">${CAP[c.service] ? `דמי פתיחת תיק, עד ${CAP[c.service]} ש״ח לפי החוק` : 'שכר טרחה בש״ח, לפני מע״מ'}</label><input id="quote" type="number" min="1"${CAP[c.service] ? ` max="${CAP[c.service]}"` : ''} value="${esc(q.fee || '')}" required>${CAP[c.service] ? '' : `<label for="q-exp">הוצאות בש״ח <small>(לא חובה)</small></label><input id="q-exp" type="number" min="0" value="${esc(q.exp || '')}"><label for="q-what">פירוט ההוצאות</label><input id="q-what" value="${esc(q.what || '')}" placeholder="למשל: אגרה, נסח טאבו">`}<button class="btn dark">שליחה לתשלום</button></form><button class="btn ghost" data-act="free">${s.call ? 'שולם בטלפון, להתחיל' : 'להתחיל בלי תשלום'}</button>` : ''}
    ${['paid', 'review', 'info'].includes(c.status) ? `<form data-act="approve" class="inline"><label for="remark">הערות ללקוח <small>(לא חובה)</small></label><textarea id="remark" rows="3" placeholder="למשל: תיקנתי את סעיף הפיצוי, ולפני החתימה צריך לצרף נסח."></textarea><label class="agree"><input type="checkbox" id="read" required><span>קראתי, תיקנתי ואני מאשר את המסמך כעורך הדין המטפל.</span></label><button class="btn red">אישור ומסירה ${s.pro ? 'לעורך הדין' : 'ללקוח'}</button></form>` : ''}${open && !busy ? '<button class="btn ghost" data-act="close">סגירה בלי מסמך</button>' : ''}
  </aside></div>${msgs(c, 'office')}`;
}
const vServices = () => `<h1>במה נתחיל?</h1><p class="sub">${LITE ? 'עונים על כמה שאלות, ושולחים את התשובות למשרד בוואטסאפ. עורך דין קורא וחוזר אליכם.' : 'ממלאים, רואים תצוגה מקדימה, ורק אז מחליטים אם לשלוח לעורך דין.'}</p>${canAi() ? `<form data-act="tell" class="tellbox"><label for="tell">ספרו מה קרה, וה־AI ימלא את הטופס</label><textarea id="tell" rows="3" required maxlength="3000" placeholder="למשל: עבדתי ארבע שנים בחנות, הרווחתי 7,000 ש״ח בחודש, ולפני חודש פיטרו אותי בלי מכתב."></textarea><label class="agree"><input type="checkbox" required><span>${TELLOK}</span></label><button class="btn red">מילוי הטופס</button><p class="tellmsg" role="status"></p></form><h2>או בחרו לבד</h2>` : ''}${`<div class="tiles">${CATS.map(([t, ids]) => `<section class="scat"><img src="assets/img/${SHOT[ids[0]]}.jpg" alt="" loading="lazy"><h2>${t}</h2><ul>${ids.map((i) => `<li><a href="#new-${i}">${svc(i).t}</a></li>`).join('')}${ids[0] === 'pay' ? '<li><a href="#salary">חישוב שכר ובדיקת תלוש</a></li>' : ''}</ul></section>`).join('')}</div>`}`;

let last = '';
function route(keep) {
  const h = location.hash.slice(1), [v, ...r] = h.split('-'), id = r.join('-');
  if (SRV === 'desk' && !h) return void location.replace('#desk');
  if (LITE && ['my', 'case', 'pro', 'desk'].includes(v)) return void location.replace(v === 'pro' && !document.documentElement.lang.startsWith('ar') ? 'careers.html#partners' : 'client-area.html');
  const map = SRV === 'desk' ? { desk: () => (!me ? (ready ? vOffice() : vMissing()) : id ? vDeskCase(id) : vDesk()) } : LITE ? { services: vServices, salary: vSalary, new: () => vNew(id) } : { services: vServices, salary: vSalary, new: () => vNew(id), my: vMy, case: () => (SRV && ready && !me ? vEnter() : vCase(id)), pro: vPro, ...(SRV ? { in: () => vInvite(id) } : { desk: () => (id ? vDeskCase(id) : vDesk()) }) };
  const fn = map[v]; homeEl.hidden = !!fn; app.hidden = !fn;
  if (fn) { app.innerHTML = `<div class="wrap">${fn()}</div>`; hydrate(); if (!keep && h !== last) { window.enter?.(app); scrollTo(0, 0); } }
  else if (!keep && h) document.getElementById(h)?.scrollIntoView();
  last = h; window.closeMenus?.();
}
// Another update must not wipe what someone is typing.
function refresh() {
  if (/^#(new-|salary)/.test(location.hash)) return;
  const typed = [...app.querySelectorAll('textarea:not([readonly]),input:not([type=checkbox]):not([type=file]):not([type=search])')].some((e) => e.value !== e.defaultValue);
  if (typed || app.contains(document.activeElement) && /TEXTAREA|INPUT/.test(document.activeElement.tagName) && document.activeElement.type !== 'file') return;
  route(true);
}
const cur = () => cases.find((c) => c.id === location.hash.split('-').slice(1).join('-'));
const fail = (t) => { const e = [...app.querySelectorAll('.err')].find((x) => x.offsetParent) || app.querySelector('.err') || app.querySelector('.wrap').appendChild(Object.assign(document.createElement('p'), { className: 'err' })); e.textContent = typeof t === 'string' ? t : t?.say ? t.say : 'השמירה נכשלה. בדקו את החיבור ונסו שוב.'; };
const done = (n) => { if (!form.edit) try { localStorage.removeItem(dkey(form.id)); } catch {} if (form.id === 'pay') SL = SL0(); form = null; tabFor = ''; location.hash = 'case-' + n.id; };
const step = (i) => { form.step = i; route(); window.enter?.(app); scrollTo(0, 0); app.querySelector('.stephead h2')?.setAttribute('tabindex', '-1'); app.querySelector('.stephead h2')?.focus({ preventScroll: true }); };

app.addEventListener('submit', async (ev) => {
  ev.preventDefault(); const f = ev.target, op = f.dataset.act, c = cur(); document.activeElement?.blur();
  try {
    if (op === 'step') {
      const s = svc(form.id), P = stepsOf(s), p = P[form.step]; collect(f, 1);
      if (p) {
        const un = p.fields.find((x) => x.type === 'multi' && x.req && !form.v[x.k]?.length); if (un) return fail(`סמנו לפחות תשובה אחת: ${un.l}`);
        const pad = f.querySelector('canvas'); if (pad) { if (!pad.dataset.ink && !f.querySelector('#typed').checked) return fail('חתמו במסגרת, או סמנו שנוח לכם לחתום בשם.'); form.sign = pad.dataset.ink ? pad.toDataURL('image/png') : 'typed'; }
        return step(form.step + 1);
      }
      const hole = P.findIndex((q) => q.fields.some((x) => x.req && !text(x, form.v[x.k]) || x.type === 'sign' && !form.sign && !form.edit)); if (hole >= 0) { step(hole); return fail('חסר כאן פרט אחד. מלאו אותו והמשיכו.'); }
      const old = form.edit && cases.find((x) => x.id === form.edit), bad = s.check?.({ ...form.v, _img: LITE || form.files.length || old?.files?.length }); if (bad) return fail(bad);
      if (LITE) return liteSend();
      const data = form.v, files = attached(), calc = { data, instant: s.instant(data), ...(s.money ? { money: s.money(data) } : {}), ai: !!f.querySelector('#useai')?.checked, status: 'drafting', draft: '', missing: [], flags: [], outline: [], summary: '', aiError: '' };
      if (SRV) {
        if (!me && info.sms && !(await signIn(data.phone))) return;
        const body = { service: s.id, data, ai: calc.ai, sign: form.sign, files: files.length }; f.querySelector('.btn').disabled = true;
        const n = put((await api(old ? `cases/${old.id}/data` : 'cases', { body })).case); if (!me) await who(); done(n); start(n, files).catch(fail); return;
      }
      const n = old ? Object.assign(old, calc) : { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), service: s.id, created: Date.now(), msgs: [], files: [], ...calc };
      if (form.sign) n.sign = form.sign;
      f.querySelector('.btn').disabled = true; await save(n); done(n); start(n, files).catch(fail); return;
    }
    if (op === 'prices') { const p = {}; for (const el of f.elements) if (el.name) p[el.name] = { ...(DEFAULTS[el.name] || { exp: 0 }), fee: Math.min(+el.value || 0, CAP[el.name] || Infinity) }; await savePrices(p); route(true); return; }
    if (op === 'tell') return void tellAi(f.querySelector('.btn'), f);
    if (await gate(op, f)) return;
    if (!c) return;
    const val = (q) => $(q)?.value, go = async (a, p) => { await act(c, a, p); route(true); };
    if (op === 'msg') return await go('msg', { t: f.querySelector('textarea').value });
    if (op === 'answer') { const list = [...f.querySelectorAll('[data-q]')].map((e) => ({ q: e.dataset.q, a: e.value })), n = await act(c, 'answer', { list }); if (SRV) { watch(); return route(true); } f.reset(); return void makeDraft(n, [], 'עדכן את הטיוטה הקיימת לפי ההשלמות של הלקוח.\nהטיוטה הקיימת:\n' + n.draft); }
    if (op === 'need') return await go('need', { n: val('#need') });
    if (op === 'draft') return await go('draft', { draft: val('#draft') });
    if (op === 'redo') { const x = val('#redo'), d = val('#draft'); if (SRV) { put((await api(`cases/${c.id}/redo`, { body: { x, draft: d } })).case); watch(); return route(true); } c.draft = d; await makeDraft(c, [], x + (d ? '\nהטיוטה הקיימת:\n' + d : ''), c.status); return route(true); }
    if (op === 'quote') return await go('quote', { draft: val('#draft'), fee: val('#quote'), exp: val('#q-exp'), what: val('#q-what') });
    if (op === 'btl') return await go('btl', { st: val('#b-st'), d: val('#b-d'), n: val('#b-n') });
    if (op === 'rec') return await go('rec', { draft: val('#draft'), r: val('#rec-t'), note: val('#rec-n'), call: val('#rec-c') });
    if (op === 'approve') return await go('approve', { draft: val('#draft'), remark: val('#remark') });
    if (op === 'due') return await go('due', { d: val('#due-d'), t: val('#due-t') });
    if (op === 'note') return await go('note', { t: val('#note') });
    if (op === 'link') return await go('link', { url: val('#link') });
    if (op === 'got') return await go('paid', { how: val('#got') });
  } catch (e) { f.querySelector('.btn')?.removeAttribute('disabled'); fail(e); }
});
app.addEventListener('input', (ev) => { if (ev.target.dataset.sal) return salIn(ev.target); const f = ev.target.closest('form[data-act=step]'); if (f && form && ev.target.type !== 'file') { collect(f); } });
app.addEventListener('change', async (ev) => {
  const el = ev.target; if ('slip' in el.dataset) { const L = [...el.files]; el.value = ''; return void addSlips(L); } if (el.dataset.pick) { addFiles(el.files, el.dataset.pick); el.value = ''; return; }
  if (!el.dataset.up) return; const c = cur(), by = location.hash.startsWith('#desk') ? 'office' : 'client', box = el.closest('.up'); if (!c || !el.files.length) return;
  box.classList.add('busy'); sendFiles(c.id, el.files, el.dataset.up, by, (t) => { box.firstChild.textContent = t; });
});
/* dropping files on a line of the list, or on the form */
const dropOn = (e) => e.dataTransfer?.types.includes('Files') && e.target.closest?.('.needs > li, .form')?.querySelector('[data-slip],[data-up],[data-pick]');
app.addEventListener('dragover', (e) => { if (dropOn(e)) e.preventDefault(); });
app.addEventListener('drop', (e) => { const i = dropOn(e); if (!i) return; e.preventDefault(); const L = e.dataTransfer.files, c = cur(); if ('slip' in i.dataset) addSlips(L); else if (i.dataset.pick) addFiles(L, i.dataset.pick); else if (c) { const b = i.closest('.up'); b.classList.add('busy'); sendFiles(c.id, L, i.dataset.up, 'client', (t) => { b.firstChild.textContent = t; }); } });
app.addEventListener('click', async (ev) => {
  const go = ev.target.closest('a[data-tab]'); if (go) { tabFor = go.hash.slice(6); tab = go.dataset.tab; return; }
  const b = ev.target.closest('button[data-act]'); if (!b) return; const c = cur(), a = b.dataset.act, k = b.dataset.k, i = +b.dataset.i;
  if (a === 'unfile') { form.files.splice(i, 1); return showFiles(); }
  if (slipAct(a, b) || salAct(a, b)) return;
  if (LITE && ['copymsg', 'unsend', 'wipeform'].includes(a)) return void liteAct(a);
  if (a === 'scan') return openScan(b.dataset.need, (L) => { if (b.closest('.slip')) return addSlips(L); if (form && b.closest('.form')) addFiles(L, b.dataset.need); else if (c) sendFiles(c.id, L, b.dataset.need, 'client'); });
  if (['prev', 'goto', 'add', 'del', 'copy'].includes(a)) {
    const f = app.querySelector('form[data-act=step]'); collect(f);
    if (a === 'prev') return step(form.step - 1); if (a === 'goto') return step(i);
    if (a === 'add') (form.v[k] = form.v[k]?.length ? form.v[k] : [{}]).push({}); if (a === 'del') form.v[k].splice(i, 1);
    if (a === 'copy') form.v.dirs = form.v.holders.filter((h) => h.n && h.k !== 'חברה').map((h) => ({ n: h.n, i: h.i, a: h.a }));
    keep(); route(true); if (a === 'add') app.querySelector(`[data-row="${k}"][data-i="${form.v[k].length - 1}"]`)?.focus(); return;
  }
  if (a === 'slip') { readSlip(b); return; }
  if (a === 'tell') return void tellAi(b, b.closest('.tell'), form.id);
  if (a === 'wipe') { const q = app.querySelector('canvas'); q.getContext('2d').clearRect(0, 0, q.width, q.height); delete q.dataset.ink; return; }
  if (a === 'tab') { tab = b.dataset.t; app.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== tab; }); app.querySelectorAll('.casetabs button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.t === tab)); return; }
  if (a === 'demo') { const data = { side: 'בעל הנכס', kind: 'דירה או בית', addr: 'רחוב לדוגמה 1', other: 'שוכר לדוגמה', rent: '3200', start: today(), months: '12', option: 'שנה נוספת', sec: 'ערבים', reg: 'כן', name: 'לקוח לדוגמה', phone: '0500000000' }, n = { id: 'demo' + Date.now().toString(36), service: 'rent', data, instant: svc('rent').instant(data), created: Date.now(), msgs: [], files: [], status: 'preview', ai: false, draft: '' }; n.draft = skeleton(n); await save(n).catch(fail); route(true); return; }
  if (a === 'logout') return logout();
  if (!c) return;
  if (a === 'edit') { form = { id: c.service, step: 0, top: 99, v: JSON.parse(JSON.stringify(c.data)), files: [], edit: c.id }; location.hash = 'new-' + c.service; return; }
  try {
    const go = async (n, p) => { await act(c, n, p); route(true); };
    if (a === 'send') { await go('send'); scrollTo(0, 0); }
    if (a === 'paid') await go('paid', { how: 'הדגמה' });
    if (a === 'free') await go('free', { draft: $('#draft')?.value, phone: svc(c.service).call });
    if (a === 'task') await go('task', { i, draft: $('#draft') && !$('#draft').readOnly ? $('#draft').value : undefined });
    if (['nii', 'verify', 'close'].includes(a)) await go(a); if (['fok', 'fno', 'duedel'].includes(a)) await go(a, { k });
    if (a === 'fdel') { const x = c.files.find((y) => y.k === k); if (!SRV) { if (x.id) await (await assets())?.delete(x.id); else await idb('readwrite', (s) => s.delete(k)); } await go('fdel', { k }); }
    if (a === 'invite') { const u = (await api(`cases/${c.id}/invite`, { body: {} })).url; $('#invite').innerHTML = `<a class="btn dark" href="https://wa.me/${intl(c.data.phone)}?text=${encodeURIComponent(`שלום ${c.data.name}, זה הקישור לאזור האישי שלכם במשרד עו״ד מוניר כבהא. הוא בתוקף 48 שעות: ${u}`)}" target="_blank" rel="noopener">שליחה בוואטסאפ</a><input readonly aria-label="קישור הכניסה" value="${esc(u)}">`; }
    if (a === 'dl') {
      const html = `<html dir="rtl"><meta charset="utf-8"><body style="font:12pt David,Arial;white-space:pre-wrap">${SRV ? '' : '<p>מסמך מפיילוט, לא לשימוש.</p>'}${esc(c.draft)}</body></html>`, name = svc(c.service).id + '-' + c.id + '.doc';
      const blob = new Blob(['\ufeff', html], { type: 'application/msword' }), d = window.claude?.use ? await claude.use('downloads') : null;
      if (d) await d.save({ filename: name, data: blob }); else { const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = name; l.click(); }
    }
  } catch (e) { if (a !== 'dl') fail(e); }
});
