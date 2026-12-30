/* Guided scanner: an identity card (front, and the back only when needed) or the pages of a document.
   Everything here runs in the browser. Pictures are cropped to the frame and are never sent to the AI from here.
   Front only, hiding details, and saying why: Privacy Protection Authority, opinion of 17 March 2024 on collecting ID numbers and photos. */
const SW = 240, SEE = { dark: 'חשוך מדי. עברו למקום מואר', glare: 'יש השתקפות. הטו קצת את המצלמה', fit: 'קרבו, עד שהקצוות נוגעים במסגרת', blur: 'לא חד. החזיקו יציב', move: 'כמעט. אל תזוזו', ok: 'מצוין. מצלמים' };
// Judges one frame (grayscale, w by h). A side counts when one straight line next to it changes brightness the same way along most of its length.
function judge(g, w, h, prev, id) {
  let sum = 0, hot = 0, lap = 0, lap2 = 0, diff = 0; const n = w * h;
  for (let i = 0; i < n; i++) { sum += g[i]; if (g[i] > 251) hot++; if (prev) diff += Math.abs(g[i] - prev[i]); }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, l = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]; lap += l; lap2 += l * l; }
  const band = Math.round(h * .13), line = (len, at) => { let best = 0; for (let k = 1; k < band; k++) { let a = 0, b = 0; for (let j = 0; j < len; j++) { const v = at(j, k); if (v > 9) a++; else if (v < -9) b++; } best = Math.max(best, a / len, b / len); } return best; };
  const px = (x, y) => g[y * w + x], sides = [line(w, (x, k) => px(x, k + 1) - px(x, k - 1)), line(w, (x, k) => px(x, h - k - 2) - px(x, h - k)), line(h, (y, k) => px(k + 1, y) - px(k - 1, y)), line(h, (y, k) => px(w - k - 2, y) - px(w - k, y))].filter((v) => v > .6).length;
  const m = lap / n;
  if (sum / n < 55) return 'dark'; if (id && hot / n > .07) return 'glare'; if (sides < 3) return 'fit'; if (lap2 / n - m * m < 60) return 'blur'; if (!prev || diff / n > 9) return 'move'; return 'ok';
}
const gray = (src, sx, sy, sw, sh, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, sx, sy, sw, sh, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h); for (let i = 0; i < g.length; i++) g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; return g; };

let scanner = null;
function openScan(need, done, pic) {
  scanner?.end(); const id = isId(need), kind = idKind(need), what = IDS[kind] || '', pass = kind === 1, dlg = document.createElement('dialog'), back = document.activeElement; dlg.className = 'scan'; document.body.append(dlg);
  let shots = [], side = 0, who = '', stream = null, timer = 0, dead = false;
  const stop = () => { clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); stream = null; };
  const end = () => { if (dead) return; dead = true; stop(); scanner = null; if (dlg.open) dlg.close(); dlg.remove(); back?.isConnected && back.focus(); };
  scanner = { end };
  const name = () => (id ? `${what}${who ? ' של ' + who : ''}, ${pass ? 'עמוד התמונה' : side ? 'צד אחורי' : 'צד קדמי'}.jpg` : `${need}, עמוד ${shots.length + 1}.jpg`);
  const show = (html) => { stop(); dlg.innerHTML = `<div class="sbox"><button type="button" class="sx" data-s="x" aria-label="סגירה">×</button>${html}</div>`; dlg.querySelector('h2')?.focus(); };
  const pickBtn = (label, cls) => `<label class="btn ${cls} up">${label}<input type="file" accept="image/*"></label>`;
  const intro = () => show(`<h2 tabindex="-1">${id ? 'צילום ' + what : 'צילום מסמך'}</h2>${id ? `<div class="flip" aria-hidden="true"><i></i></div><ol class="guide">${pass ? '<li>פותחים את הדרכון ב<b>עמוד עם התמונה</b>.</li><li>מניחים אותו פתוח וישר.</li>' : '<li>מצלמים את <b>הצד הקדמי</b>, עם התמונה.</li><li>אם המשרד ביקש, הופכים ומצלמים את <b>הצד האחורי</b>.</li>'}<li>מסתירים פרטים שלא צריך, ושולחים.</li></ol>${kind ? '' : '<p>את הספח אין צורך לצלם.</p>'}<label for="swho">של מי המסמך? <small>(לא חובה)</small></label><input id="swho" value="${esc(who)}" autocomplete="off">${SRV ? '' : '<p class="warn">האתר עדיין בפיילוט. צלמו רק מסמך לדוגמה, ולא מסמך אמיתי.</p>'}<details class="priv"><summary>למה צריך את המסמך?</summary><p>כדי לזהות את מי שרשום במסמך. אין חובה בחוק למסור אותה דרך האתר, ואפשר להציג אותה במשרד. הצילום נשמר בתיק, והמשרד רואה אותו. מכאן הוא לא נשלח ל־AI. אפשר למחוק אותו בתיק עד שהמשרד מאשר אותו, ואחר כך לבקש מהמשרד.</p></details>` : '<ol class="guide"><li>מניחים את הדף על משטח כהה.</li><li>ממלאים את המסגרת בדף.</li><li>מוסיפים עמודים, כמה שצריך.</li></ol>'}<div class="row"><button type="button" class="btn red" data-s="cam">פתיחת המצלמה</button>${pickBtn('תמונה מהמכשיר', 'ghost')}</div><p class="err" role="alert"></p>`);
  async function camera() {
    who = dlg.querySelector('#swho')?.value.trim() ?? who;
    show(`<h2 tabindex="-1">${id ? (pass ? 'עמוד התמונה בדרכון' : side ? 'עכשיו הצד האחורי' : 'הצד הקדמי, עם התמונה') : `עמוד ${shots.length + 1}`}</h2><div class="view ${pass ? 'card pass' : id ? 'card' : 'page'}"><video playsinline muted></video><div class="frame"><i></i><i></i><i></i><i></i></div></div><p class="say" role="status">מפעילים את המצלמה</p><div class="row"><button type="button" class="btn red" data-s="shoot" disabled>צילום</button>${pickBtn('תמונה מהמכשיר', 'ghost')}</div><p class="mute">כשהתמונה ברורה, הצילום קורה לבד.</p><p class="err" role="alert"></p>`);
    const v = dlg.querySelector('video'), say = dlg.querySelector('.say'); let s;
    try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); } catch { if (dead || !v.isConnected) return; intro(); dlg.querySelector('.err').textContent = 'אין גישה למצלמה בתוך הדף. לחצו על ״תמונה מהמכשיר״. בטלפון אפשר גם לצלם משם.'; dlg.querySelector('[data-s=cam]').hidden = true; return; }
    if (dead || !v.isConnected) return s.getTracks().forEach((t) => t.stop());
    stream = s; v.srcObject = s; try { await v.play(); } catch {}
    if (stream !== s) return; dlg.querySelector('[data-s=shoot]').disabled = false;
    let prev = null, good = 0; const h = Math.round(SW / (pass ? 1.42 : id ? 1.586 : .707));
    timer = setInterval(() => { if (!v.videoWidth) return; const a = area(v), g = gray(v, a.x, a.y, a.w, a.h, SW, h), r = judge(g, SW, h, prev, id); prev = g; good = r === 'ok' ? good + 1 : 0; const t = SEE[r]; if (say.textContent !== t) say.textContent = t; dlg.querySelector('.view').classList.toggle('good', r === 'ok' || r === 'move'); if (good >= 4) shoot(); }, 250);
  }
  // the part of the video that is behind the frame (the video covers its box)
  const area = (v) => { const b = v.getBoundingClientRect(), f = dlg.querySelector('.frame').getBoundingClientRect(), k = Math.max(b.width / v.videoWidth, b.height / v.videoHeight), ox = (v.videoWidth * k - b.width) / 2, oy = (v.videoHeight * k - b.height) / 2; return { x: (f.left - b.left + ox) / k, y: (f.top - b.top + oy) / k, w: f.width / k, h: f.height / k }; };
  function shoot() { const v = dlg.querySelector('video'); if (!v?.videoWidth) return; const a = area(v), p = .03, x = Math.max(0, a.x - a.w * p), y = Math.max(0, a.y - a.h * p); review(v, x, y, Math.min(v.videoWidth - x, a.w * (1 + 2 * p)), Math.min(v.videoHeight - y, a.h * (1 + 2 * p))); }
  function review(src, x, y, w, h, note = '') {
    const k = Math.min(1, 1800 / Math.max(w, h)), base = document.createElement('canvas'); base.width = w * k; base.height = h * k; base.getContext('2d').drawImage(src, x, y, w, h, 0, 0, base.width, base.height);
    show(`<h2 tabindex="-1">הכול קריא?</h2><p>בדקו שרואים את כל הפינות ושאפשר לקרוא כל מילה.</p><canvas class="shot" width="${base.width}" height="${base.height}" aria-label="הצילום. אפשר לגרור כדי להשחיר פרט"></canvas><p class="mute">כדי להסתיר פרט, גררו עליו אצבע או עכבר. <button type="button" class="link" data-s="undo" hidden>ביטול ההשחרה האחרונה</button></p><p class="err" role="alert"></p><div class="row"><button type="button" class="btn red" data-s="keep">הצילום טוב</button><button type="button" class="btn ghost" data-s="again">${pic ? 'ביטול' : 'לצלם שוב'}</button></div>`);
    dlg.querySelector('.err').textContent = note;
    const c = dlg.querySelector('.shot'), g = c.getContext('2d'), R = []; let d = null;
    const paint = () => { g.drawImage(base, 0, 0); g.fillStyle = '#000'; for (const r of R) g.fillRect(...r); if (d) g.fillRect(...d); dlg.querySelector('[data-s=undo]').hidden = !R.length; }; paint();
    const at = (e) => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * c.width / b.width, (e.clientY - b.top) * c.height / b.height]; };
    c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); d = [...at(e), 0, 0]; }; c.onpointermove = (e) => { if (!d) return; const [X, Y] = at(e); d[2] = X - d[0]; d[3] = Y - d[1]; paint(); }; c.onpointerup = c.onpointercancel = () => { if (d && Math.abs(d[2] * d[3]) > 60) R.push(d); d = null; paint(); };
    dlg.undo = () => { R.pop(); paint(); }; dlg.shot = c;
  }
  const next = () => (id ? show(side || pass ? `<h2 tabindex="-1">${pass ? 'הדרכון מוכן' : 'שני הצדדים מוכנים'}</h2>${thumbs()}<div class="row"><button type="button" class="btn red" data-s="done">צירוף לתיק</button></div>` : `<h2 tabindex="-1">הצד הקדמי מוכן</h2><div class="flip turn" aria-hidden="true"><i></i></div><p>המשרד ביקש גם את הצד האחורי? הפכו את התעודה. אם לא ביקש, הצד הקדמי מספיק.</p><div class="row"><button type="button" class="btn red" data-s="done">סיום, רק הצד הקדמי</button><button type="button" class="btn ghost" data-s="back">צילום הצד האחורי</button></div>`)
    : show(`<h2 tabindex="-1">${shots.length === 1 ? 'עמוד אחד מוכן' : `${shots.length} עמודים מוכנים`}</h2>${thumbs()}<div class="row"><button type="button" class="btn red" data-s="done">צירוף לתיק</button>${shots.length < MANY ? '<button type="button" class="btn ghost" data-s="cam">עמוד נוסף</button>' : ''}</div>`));
  const thumbs = () => `<div class="thumbs">${shots.map((s) => `<img src="${s.u}" alt="${esc(s.file.name)}">`).join('')}</div>`;
  dlg.addEventListener('close', end); dlg.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-s]')?.dataset.s; if (!a) return;
    if (a === 'x') return end(); if (a === 'cam' || a === 'again' && !pic) return camera(); if (a === 'shoot') return shoot(); if (a === 'undo') return dlg.undo();
    if (a === 'back') { side = 1; return camera(); }
    if (a === 'keep' && pic) { const blob = await new Promise((r) => dlg.shot.toBlob(r, 'image/jpeg', .9)); if (dead) return; end(); return done([new File([blob], 'page.jpg', { type: 'image/jpeg' })]); }
    if (a === 'again' && pic) return end(); if (a === 'keep') { e.target.disabled = true; const blob = await new Promise((r) => dlg.shot.toBlob(r, 'image/jpeg', .88)); if (dead) return; const n = name(); shots.push({ file: new File([blob], n, { type: 'image/jpeg' }), u: dlg.shot.toDataURL('image/jpeg', .4) }); return next(); }
    if (a === 'done') { const f = shots.map((s) => s.file); end(); done(f); }
  });
  dlg.addEventListener('change', async (e) => {
    const f = e.target.type === 'file' && e.target.files[0]; if (!f) return; who = dlg.querySelector('#swho')?.value.trim() ?? who;
    try { const b = await createImageBitmap(f), h = Math.round(SW * b.height / b.width), r = judge(gray(b, 0, 0, b.width, b.height, SW, h), SW, h, null, id); if (!dead) review(b, 0, 0, b.width, b.height, { dark: 'התמונה חשוכה. כדאי לצלם שוב במקום מואר.', glare: 'יש אולי השתקפות. בדקו שהכול קריא.', blur: 'התמונה נראית מטושטשת. כדאי לצלם שוב.' }[r]); } catch { dlg.querySelector('.err').textContent = 'לא הצלחנו לפתוח את התמונה. נסו קובץ JPG או PNG.'; }
  });
  dlg.showModal(); if (pic) createImageBitmap(pic).then((b) => { if (!dead) review(b, 0, 0, b.width, b.height); }, intro); else intro();
}
addEventListener('hashchange', () => scanner?.end());
