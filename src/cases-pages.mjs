// Hebrew pages for real cases: successes, the case blog, and a short strip on the home page.
import { WINS, POSTS, WIN_AREAS, UPDATED } from './wins.mjs';

const TRUST = ['לכל תיק כאן יש מסמך במשרד: פסק דין, הסכם או מכתב מהמבטחת. פתחו תיק כדי לראות איזה.', 'שמות ומספרי תיקים לא מופיעים, כי דרך מספר תיק אפשר להגיע לשם הלקוח. כך נשמור גם עליכם.', 'הסכום הוא הסכום הכולל שבמסמך, ולא הסכום נטו שקיבל הלקוח.', 'כל תיק שונה, ותוצאה בעבר לא מבטיחה תוצאה בתיק אחר.'];
const row = (w) => `<details><summary><b>${w.sum}</b><span>${w.title}<small>${meta(w)}</small></span></summary><div>${w.story.map((t) => `<p>${t}</p>`).join('')}<p class="mute">${w.fine ? w.fine + ' ' : ''}המסמך: ${w.proof}.</p>${w.post && POSTS.some((p) => p.slug === w.post) ? `<p><a href="${w.post}.html">לכתבה המלאה</a></p>` : ''}</div></details>`;
const meta = (w) => [w.status, w.court, w.year].filter(Boolean).join(', ');
const top = WINS.find((w) => w.top);

// The board on the home page. Every number is counted from the cases themselves. On the office's server,
// app.js adds how many cases are open right now (GET /api/pulse); a page without a server never shows such a number.
const AREA = { road: 'תאונת דרכים', work: 'נזקי גוף', nii: 'ביטוח לאומי', debt: 'ערבות לחוב' };
const courts = new Set(WINS.map((w) => w.court).filter(Boolean)).size, yrs = WINS.map((w) => w.year);
// One case from each area in turn, so neighbours do not look alike.
const rest = WIN_AREAS.map(([k]) => WINS.filter((w) => w.area === k && w !== top)), deck = [top, ...Array.from({ length: Math.max(...rest.map((L) => L.length)) }, (_, i) => rest.map((L) => L[i])).flat()].filter(Boolean);
export const caseStrip = (photo) => !WINS.length ? '' : `
<section class="wstrip" id="board"><div class="wrap"><div class="row-head"><div><h2>לוח ההחלטות וההסדרים</h2><p>עודכן ב־${new Date(UPDATED + 'T12:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div><a class="btn line" href="successes.html">לכל התיקים</a></div>
  <dl class="counts"><div><dt>תיקים בלוח</dt><dd>${WINS.length}</dd></div><div><dt>בתי משפט ובתי דין</dt><dd>${courts}</dd></div><div><dt>שנים</dt><dd><bdi dir="ltr">${Math.min(...yrs)}–${Math.max(...yrs)}</bdi></dd></div><div class="on" hidden><dt>פתוחים עכשיו במשרד</dt><dd id="pulse-open"></dd></div><div class="on" hidden><dt>הושלמו ב־30 הימים האחרונים</dt><dd id="pulse-done"></dd></div></dl>
  <div class="reel" tabindex="0" role="group" aria-label="לוח ההחלטות וההסדרים, אפשר לגלול לצדדים">${deck.map((w) => `<a href="successes.html#${w === top ? 'top' : w.area}">${photo('he', w === top ? 'family' : WIN_AREAS.find((x) => x[0] === w.area)[2])}<em>${AREA[w.area]}</em><b>${w.sum}</b><span>${w.title}</span><small>${meta(w)}</small></a>`).join('')}</div>
  <div class="reelbar"><p>כל תיק שונה, ותוצאה בעבר לא מבטיחה תוצאה בתיק אחר.</p><div hidden><button type="button" data-reel="-1" aria-label="התיק הקודם">‹</button><button type="button" data-reel="0">עצירה</button><button type="button" data-reel="1" aria-label="התיק הבא">›</button></div></div></div></section>`;

export const postCards = (photo, posts) => `<div class="gcards">${posts.map((p) => `<a href="${p.slug}.html">${photo('he', p.photo)}<b>${p.title}</b><span>${p.desc}</span></a>`).join('')}</div>`;

export const casePages = ({ page, subHero, list, photo }) => !WINS.length ? [] : [
  page('successes.html', 'הצלחות המשרד | מוניר כבהא', 'תיקים שמשרד עורך הדין מוניר כבהא טיפל בהם: תאונות, ביטוח לאומי, ערבויות.',
    subHero('he', 'about', 'הצלחות המשרד', 'תיקים אמיתיים, ומה בדיוק הושג בכל אחד מהם.', '<a class="btn red" href="index.html#services">לפתוח תיק</a><a class="btn ghost" href="blog.html">לבלוג המשפטי</a>') + `
<section><div class="wrap">${top ? `<article class="topwin" id="top">${photo('he', 'family')}<div><b>${top.sum}</b><h2>${top.title}</h2><small>${meta(top)}</small>${top.story.map((t) => `<p>${t}</p>`).join('')}<p class="mute">${top.fine} המסמך: ${top.proof}.</p></div></article>` : ''}
${WIN_AREAS.map(([k, h, ph]) => [k, h, ph, WINS.filter((w) => w.area === k && w !== top)]).filter((g) => g[3].length).map(([k, h, ph, ws]) => `<div class="wgroup" id="${k}"><div class="whead">${photo('he', ph)}<h2>${h}</h2></div><div class="wrows">${ws.map(row).join('')}</div></div>`).join('')}
<div class="next"><h3>איך לקרוא את העמוד הזה</h3>${list(TRUST)}</div></div></section>`),
  page('blog.html', 'בלוג משפטי | מוניר כבהא', 'מה אפשר ללמוד מתיקים ומהחלטות אמיתיות: ביטוח לאומי, ועדות רפואיות, תאונות ודיני עבודה.',
    `<section><div class="wrap"><div class="sec-head"><h1>בלוג משפטי</h1><p>מה אפשר ללמוד מתיקים ומהחלטות אמיתיות, ומה כדאי לבדוק אצלכם.</p></div>${postCards(photo, POSTS)}</div></section>`),
  ...POSTS.map((p) => page(p.slug + '.html', `${p.title} | מוניר כבהא`, p.desc,
    subHero('he', p.photo, p.title, p.desc, '') + `
<section><div class="wrap narrow"><article class="prose"><p class="mute">${p.area}. ${p.court ? p.court + ', ' : ''}${p.year}. ${p.ours ? 'תיק שבו המשרד ייצג.' : 'ניתוח של מסמך.'}</p>${p.body.map(([h, t]) => (h ? `<h2>${h}</h2>` : '') + t).join('')}
  <div class="next"><h3>${p.keepH || 'מה כדאי לעשות במקרה דומה'}</h3>${list(p.keep)}<a class="btn red" href="index.html#new-${p.form}">לבדיקה של המקרה שלי</a><p class="mute">זה מידע כללי ולא ייעוץ משפטי. פרטים מזהים הושמטו.</p></div></article></div></section>
<section class="stone"><div class="wrap"><div class="sec-head"><h2>עוד בבלוג</h2></div>${postCards(photo, [...POSTS.filter((x) => x !== p && x.area === p.area), ...POSTS.filter((x) => x !== p && x.area !== p.area)].slice(0, 3))}</div></section>`)),
];
