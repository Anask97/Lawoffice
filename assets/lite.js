/* The launch version: the same questions, but the answers leave only as a WhatsApp message that the client sends.
   Nothing is stored outside this browser, no file is uploaded, and there is no client area, payment or AI.
   Built with: node src/build.mjs --launch */
const WA = '/*WA*/', WAMAX = 6000; // longer links fail on some phones, so long answers are shortened and the full text can be copied
// Identity numbers, files and signatures are never asked for here.
const liteFields = (fs) => fs.filter((f) => f && !['file', 'sign'].includes(f.type)).map((f) => (f.cols ? { ...f, cols: f.cols.filter(([k]) => k !== 'i') } : f));
const HINTS = {
  'צלמו כל מסמך ישר ובאור טוב. אפשר להוסיף עוד אחר כך, בתיק.': 'המשרד יגיד לכם אילו מסמכים לשלוח.',
  'צלמו את כל העמודים, כולל נספחים.': 'אפשר להדביק את החוזה, או לכתוב בקצרה במה מדובר. המשרד יבקש את המסמך.',
  'כל הפינות בתוך התמונה, בלי צל ובלי הבזק.': 'כתבו איזה מסמך זה. המשרד יבקש צילום.',
  'לפעמים לגוף שמבקש יש נוסח משלו. אם קיבלתם אותו, תוכלו להעלות אותו לתיק.': 'לפעמים לגוף שמבקש יש נוסח משלו. אם קיבלתם אותו, ספרו לנו.',
  'השם צריך להיות בדיוק כמו בתעודת הזהות. מחלקים מניות שלמות בלבד. בפיילוט השאירו את מספר הזהות ריק.': 'השם צריך להיות בדיוק כמו בתעודת הזהות. מחלקים מניות שלמות בלבד. מספרי זהות מוסרים למשרד אחר כך.',
  'בחרו איך למלא: מתלוש, או לבד עם מדריך.': 'קחו תלוש אחרון ביד. המדריך מראה איפה כתוב כל פרט.',
  'כמה שורות מספיקות. קורות חיים מצרפים אחרי השליחה.': 'כמה שורות מספיקות. את קורות החיים מצרפים בוואטסאפ, אחרי ההודעה.',
};
const liteSteps = (P) => P.map((p) => ({ ...p, hint: HINTS[p.hint] || p.hint, fields: liteFields(p.fields) })).filter((p) => p.fields.length);
Object.entries({
  pay: 'פיצויים, חופשה, הבראה, שעות נוספות ופנסיה. עונים ורואים סכום משוער.', board: 'עונים על כמה שאלות. עורך דין אומר לכם אם להגיע לבד או איתו.', check: 'עורך דין קורא את החוזה ומסמן מה צריך לתקן.', aff: 'כותבים מה קרה, וחותמים מול עורך דין.',
  trans: 'מספרים איזה מסמך ולאן, והנוטריון חוזר אליכם.', rent: 'עונים על שאלות על הנכס, ועורך דין מכין את החוזה.', will: 'מתארים מה חשוב לכם, ומגיעים לעורך הדין מוכנים.', heir: 'בודקים אם מתאים צו ירושה או קיום צוואה, ומה צריך להביא.', job: 'כמה פרטים, והמשרד קורא כל פנייה.', biz: 'חוזים שוטפים לעסק. עורך דין מנסח ומאשר כל מסמך.',
}).forEach(([k, d]) => { svc(k).d = d; });
// The message goes out in the client's own language; the Arabic page translates the questions and the fixed answers.
const inLang = (s) => (typeof toAr === 'function' ? String(s).split('\n').map((l) => (HEB.test(l) ? toAr(l) : l)).join('\n') : String(s));
function liteText(max) {
  const s = svc(form.id), v = form.v, L = [inLang('שלום, מילאתי טופס באתר:') + ' *' + inLang(s.t) + '*'];
  for (const p of stepsOf(s)) { const fs = p.fields.filter((f) => f.type !== 'slip' && text(f, v[f.k])); if (fs.length) L.push('', '*' + inLang(p.t) + '*', ...fs.map((f) => { let t = inLang(text(f, v[f.k])); if (max && t.length > max) t = t.slice(0, max).trim() + '…'; const l = inLang(f.l); return `${l}${/[?؟]$/.test(l) ? '' : ':'} ${t}`; })); }
  const m = s.money?.(v); if (m?.total) L.push('', inLang('ההערכה שהאתר הציג, לפני בדיקה:') + ' ' + inLang(nis(m.total)));
  return L.join('\n');
}
function liteUrl() { let t = liteText(), cut = false; for (const n of [400, 200, 100, 50]) { if (encodeURIComponent(t).length <= WAMAX) break; t = liteText(n); cut = true; } while (encodeURIComponent(t).length > WAMAX) t = t.slice(0, -40); return { url: `https://wa.me/${WA}?text=${encodeURIComponent(t)}`, cut }; }
const litePrivacy = '<details class="priv"><summary>מה קורה עם הפרטים שלי?</summary><p>אין חובה בחוק למסור את הפרטים, ובלעדיהם התשובה יכולה להיות חלקית. האתר לא שומר אותם אצלו. הם נשמרים בדפדפן שלכם, ומגיעים למשרד רק אם תשלחו את ההודעה בוואטסאפ. המשרד משתמש בהם כדי לבדוק את הפנייה ולחזור אליכם. אפשר לבקש לראות אותם, לתקן או למחוק: 04-6254104. הפירוט המלא ב<a href="privacy.html">דף הפרטיות</a>.</p></details>';
// Tips written for the case page of the full version.
const TIPS = [['העלו אותו לתיק.', 'שמרו אותו.'], ['הטיוטה אינה צוואה בתוקף. לתוקף נדרשות דרישות חתימה בחוק, למשל עדים או נוטריון.', 'צוואה צריכה לעמוד בדרישות חתימה בחוק, למשל עדים או נוטריון.'], ['עורך דין יבדוק את הטיוטה לפני שתוכלו להשתמש בה.', 'עורך דין מנסח את החוזה ועובר עליו איתכם.'], [/^קיבלנו: /, 'לפי מה שכתבתם: '], [' עד אז האזור נעול.', ' אחר כך נתקשר אליכם.']];
const know = (s) => { const L = s.instant(form.v).map((x) => TIPS.reduce((t, [a, b]) => t.replace(a, b), x)); return L.length ? `<section><h2>מה חשוב לדעת</h2><ul class="ticks">${L.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></section>` : ''; };
const liteLast = (s) => `<p class="warn">אל תוסיפו מספר זהות, סיסמה או פרטי אשראי. ההודעה עוברת דרך WhatsApp, ואפשר למחוק ממנה כל שורה לפני השליחה.</p>
  <label class="agree"><input type="checkbox" id="agree" required><span>${s.id === 'lawyer' ? 'אני עורך דין עם רישיון בתוקף, ומאשר למשרד לבדוק זאת מול לשכת עורכי הדין.' : s.id === 'job' ? 'אני מאשר למשרד לשמור את הפרטים כדי לטפל במועמדות שלי.' : 'ברור לי שזו פנייה ראשונה. המשרד מתחיל לטפל בעניין רק אחרי שסיכמנו על כך.'}</span></label>${litePrivacy}`;
// After WhatsApp opened. The page cannot know whether the client pressed send, so it says what is left to do.
function liteSent() {
  const s = svc(form.id), u = liteUrl(), m = s.money?.(form.v);
  return `<div class="narrow sent"><h1>ההודעה מוכנה בוואטסאפ</h1><p class="sub">נשאר רק ללחוץ שם ״שליחה״. בלי זה המשרד לא מקבל כלום.</p>${u.cut ? '<p class="warn">התשובות ארוכות, ולכן קיצרנו אותן בהודעה. כדי לשלוח הכול, העתיקו את הנוסח המלא והדביקו אותו בוואטסאפ.</p>' : ''}
  <div class="row"><a class="btn red" href="${esc(u.url)}" target="_blank" rel="noopener">פתיחת וואטסאפ שוב</a><button type="button" class="btn ghost" data-act="copymsg">העתקת הנוסח המלא</button></div><p class="err" role="alert"></p><p role="status" id="copied"></p>
  <ol class="howto"><li><b>שולחים</b><span>לוחצים ״שליחה״ בוואטסאפ.</span></li><li><b>המשרד קורא</b><span>וחוזר אליכם בשעות הפעילות.</span></li><li><b>שולחים מסמכים</b><span>רק אחרי שהמשרד מבקש.</span></li></ol>
  <p>דחוף, או אין לכם וואטסאפ? התקשרו: <a href="tel:+97246254104"><bdi dir="ltr">04-6254104</bdi></a></p>
  ${m ? moneyView({ money: m }) : ''}${know(s)}${m ? FIND : ''}
  <div class="row"><button type="button" class="btn ghost" data-act="unsend">חזרה לתיקון</button><button type="button" class="link" data-act="wipeform">מחיקת התשובות מהמכשיר הזה</button></div></div>`;
}
function liteSend() { const u = liteUrl().url; form.sent = 1; window.open(u, '_blank', 'noopener'); route(true); scrollTo(0, 0); const h = app.querySelector('h1'); h?.setAttribute('tabindex', '-1'); h?.focus({ preventScroll: true }); }
async function liteAct(a) {
  if (a === 'unsend') { form.sent = 0; return step(form.step); }
  if (a === 'wipeform') { try { localStorage.removeItem(dkey(form.id)); if (form.id === 'pay') localStorage.removeItem(dkey('salary')); } catch {} form = null; location.hash = 'services'; return; }
  const t = liteText(); try { await navigator.clipboard.writeText(t); $('#copied').textContent = inLang('הנוסח הועתק. הדביקו אותו בוואטסאפ.'); } catch { $('#copied').innerHTML = `<label for="fullmsg">סמנו את הטקסט והעתיקו אותו</label><textarea id="fullmsg" rows="8" readonly>${esc(t)}</textarea>`; $('#fullmsg').select(); }
}
