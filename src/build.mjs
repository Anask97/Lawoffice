// Generates the static site: Hebrew at /, other languages at /ar/ /en/ /de/ /tr/. Run: node src/build.mjs
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OFFICE, UI, AREAS, CHILD, CLIENT, PHOTOS, LANGS } from './site.mjs';
import { GUIDES, GUIDE_UI } from './articles.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Inlined so a page can never load without its design, whatever path it is served from.
const CSS = readFileSync(join(ROOT, 'assets/style.css'), 'utf8');
const JS = readFileSync(join(ROOT, 'assets/app.js'), 'utf8');
const PORTAL = readFileSync(join(ROOT, 'assets/portal.js'), 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const base = (lang) => (lang === 'he' ? '' : lang + '/');
const up = (lang) => (lang === 'he' ? '' : '../');
const href = (lang, file) => (lang === 'he' ? '' : '../' + base(lang)) + file;
const dirOf = (lang) => (lang === 'he' || lang === 'ar' ? 'rtl' : 'ltr');
const wa = (text) => `https://wa.me/${OFFICE.wa}${text ? '?text=' + encodeURIComponent(text) : ''}`;
const hasPage = (lang, file) => file === 'index.html' || (!!GUIDE_UI[lang] && (file === 'guides.html' || GUIDES.some((g) => g.slug + '.html' === file)))
  || (file === 'child-savings.html' && !!CHILD[lang]) || (file === 'client-area.html' && !!CLIENT[lang])
  || AREAS.some((a) => a.slug + '.html' === file && a[lang].body);
const area = (slug) => AREAS.find((a) => a.slug === slug);
const list = (items) => `<ul class="ticks">${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const faq = (items) => `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;

function photo(lang, key, cls = '', eager = false) {
  const p = PHOTOS[key];
  if (!p || !existsSync(join(ROOT, 'assets/img', p.file))) return `<div class="photo blank ${cls}"></div>`;
  return `<img class="photo ${cls}" src="${up(lang)}assets/img/${p.file}" alt="${esc(p.alt[lang] || p.alt.en)}"${eager ? '' : ' loading="lazy"'}${p.pos ? ` style="object-position:${p.pos}"` : ''}>`;
}

const LOGO = { he: ['מוניר כבהא', 'עורכי דין ונוטריון'], ar: ['منير كبها', 'محامون وكاتب عدل'], en: ['Munir Kabaha', 'Law office and notary'], de: ['Munir Kabaha', 'Anwälte und Notar'], tr: ['Munir Kabaha', 'Avukatlık ve noter'] };
// The mark: a pen nib inside an arched doorway.
const mark = `<svg class="mark" viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#A32642"/><stop offset="1" stop-color="#4E0B1B"/></linearGradient></defs><path fill="url(#lg)" d="M2 56V24a22 22 0 0 1 44 0v32z"/><path fill="#fff" d="M17.5 11h13c.4 6.500 5.500 11 5.500 18 0 8-8.500 13-12 22-3.500-9-12-14-12-22 0-7 5.100-11.500 5.500-18z"/><path fill="none" stroke="#7A1128" stroke-width="1.800" d="M24 32v17"/><circle cx="24" cy="29" r="3.200" fill="#7A1128"/></svg>`;

function head(lang, { title, desc, file }) {
  const alts = LANGS.filter((l) => hasPage(l, file));
  const abs = (l) => `${OFFICE.domain}/${base(l)}${file === 'index.html' ? '' : file}`;
  const seo = OFFICE.domain ? `<link rel="canonical" href="${abs(lang)}">\n${alts.map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(l)}">`).join('\n')}` : '';
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dirOf(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="claude:search" content="Website of a law and notary office in five languages: Hebrew, Arabic, English, German and Turkish. Practice-area pages, notary services, rental contracts, business disputes and import, and a short questionnaire that opens a prepared WhatsApp message. The Hebrew home page includes a client portal: service forms, AI-prepared drafts, lawyer review and case tracking. Guides in Hebrew and Arabic explain common questions with sources. Deep burgundy with photographs.">
<meta name="description" content="${esc(desc)}">
${seo}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="#6B1025">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800&family=Assistant:wght@400;600;700;800&display=swap">
<style>${CSS}</style>
</head>
<body>
<a class="skip" href="#main">${UI[lang].skip}</a>`;
}

function header(lang, file) {
  const u = UI[lang];
  const navHref = (h) => (h.startsWith('#') ? (file === 'index.html' ? h : href(lang, 'index.html') + h) : href(lang, h));
  const langs = LANGS.map((l) => `<a href="${href2(lang, l, hasPage(l, file) ? file : 'index.html')}" lang="${l}" hreflang="${l}"${l === lang ? ' aria-current="true"' : ''}>${UI[l].self}</a>`).join('');
  return `
<div class="strip"><div class="wrap"><nav class="langs" aria-label="${u.langLabel}">${langs}</nav><a class="tel" href="tel:${OFFICE.phoneIntl}"><bdi dir="ltr">${OFFICE.phone}</bdi></a></div></div>
<header class="site"><div class="wrap">
  <a class="logo" href="${href(lang, 'index.html')}">${mark}<span><b>${LOGO[lang][0]}</b><small>${LOGO[lang][1]}</small></span></a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">${u.menu}</button>
  <nav class="main" id="nav" aria-label="${u.menu}">${[...u.nav.slice(0, -1), ...(GUIDE_UI[lang] ? [['guides.html', GUIDE_UI[lang].nav]] : []), u.nav.at(-1)].map(([h, t]) => `<a href="${navHref(h)}"${h === file ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <a class="btn red portal-link" href="${href2(lang, 'he', 'index.html')}#my">${{ he: 'האזור האישי', ar: 'المنطقة الشخصية (بالعبرية)', en: 'Client portal (Hebrew)', de: 'Kundenportal (Hebräisch)', tr: 'Müşteri portalı (İbranice)' }[lang]}</a>
</div></header>`;
}
const href2 = (from, to, file) => up(from) + base(to) + file;

function intakeData(lang) {
  const areas = {};
  for (const a of AREAS) areas[a.slug] = { label: a[lang].label, questions: a[lang].questions || [] };
  return `<script type="application/json" id="intake-data">${json({ wa: OFFICE.wa, t: UI[lang].intake, areas })}</script>`;
}

function footer(lang) {
  const u = UI[lang];
  const areas = AREAS.map((a) => `<li>${a[lang].body ? `<a href="${href(lang, a.slug + '.html')}">${a[lang].label}</a>` : a[lang].label}</li>`).join('');
  return `
<footer class="site"><div class="wrap">
  <div class="cols">
    <div><h2>${u.ctaBandH}</h2><p>${u.ctaBandP}</p>
      <div class="actions"><a class="btn light" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">${u.ctaWa}</a><a class="btn line" href="tel:${OFFICE.phoneIntl}"><bdi dir="ltr">${OFFICE.phone}</bdi></a></div></div>
    <div><h3>${u.footAreas}</h3><ul class="two">${areas}</ul></div>
    <div><h3>${u.footContact}</h3><ul><li>${OFFICE.address[lang]}</li><li>${u.footHours}: ${OFFICE.hours[lang]}</li></ul></div>
  </div>
  <p class="legal">© ${new Date().getFullYear()} ${OFFICE.name[lang]}. ${u.legal}</p>
</div></footer>
<div class="mobile-bar"><a class="call" href="tel:${OFFICE.phoneIntl}">${u.call}</a><a class="wa" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">WhatsApp</a></div>
<script>${JS}</script>
</body></html>
`;
}

function home(lang) {
  const u = UI[lang];
  const row = (slug) => {
    const a = area(slug), inner = `<h4>${a[lang].label}</h4><p>${a[lang].short}</p>`;
    return a[lang].body ? `<li><a href="${href(lang, slug + '.html')}">${inner}</a></li>` : `<li><div>${inner}</div></li>`;
  };
  const groups = u.groups.map((g, i) => `
  <div class="group${i % 2 ? ' flip' : ''}">${photo(lang, g.photo)}<div><h3>${g.h}</h3><ul class="rows">${g.slugs.map(row).join('')}</ul></div></div>`).join('');
  const finder = u.finder.map(([t, slug]) => `<a href="${hasPage(lang, slug + '.html') ? href(lang, slug + '.html') : '#check'}">${t}</a>`).join('');
  const ld = { '@context': 'https://schema.org', '@type': 'LegalService', name: OFFICE.name[lang], telephone: OFFICE.phoneIntl,
    address: { '@type': 'PostalAddress', addressLocality: OFFICE.address[lang], addressCountry: 'IL' }, areaServed: 'IL',
    knowsLanguage: LANGS, ...(OFFICE.domain ? { url: OFFICE.domain } : {}) };
  return head(lang, { title: ({ he: 'עורך דין ונוטריון בברטעה ובוואדי ערה | ', ar: 'محامٍ وكاتب عدل في برطعة ووادي عارة | ' }[lang] || '') + OFFICE.name[lang], desc: u.lead, file: 'index.html' }) + header(lang, 'index.html') + `
<main id="main">${lang === 'he' ? '<div id="app" class="app" hidden></div><div id="home">' : ''}
${lang === 'he' ? portalTop : `<section class="hero"><div class="wrap"><div class="panel"><h1>${u.h1}</h1><p>${u.lead}</p>
    <div class="actions"><a class="btn red" href="#check">${u.ctaCheck}</a><a class="btn ghost" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">${u.ctaWa}</a></div></div>${photo(lang, 'hero', '', true)}</div>
</section>
<section class="finder"><div class="wrap"><h2>${u.finderH}</h2><div class="find">${finder}</div></div></section>`}

<section id="areas"><div class="wrap"><div class="sec-head"><h2>${u.areasH}</h2><p>${u.areasP}</p></div>${groups}</div></section>

${CHILD[lang] ? `<section class="child"><div class="wrap split">${photo(lang, 'child')}<div><h2>${CHILD[lang].h1}</h2><p>${CHILD[lang].lead}</p>
  <div class="actions"><a class="btn red" href="${lang === 'he' ? '#new-child' : href(lang, 'child-savings.html')}">${lang === 'he' ? 'בדיקה אישית לילד' : u.childCta}</a></div></div></div></section>` : ''}

${GUIDE_UI[lang] ? `<section class="guides"><div class="wrap"><div class="sec-head"><h2>${GUIDE_UI[lang].h1}</h2><p>${GUIDE_UI[lang].lead}</p></div>${guideCards(lang, GUIDES.slice(0, 3))}<p class="actions"><a class="btn ghost" href="${href(lang, 'guides.html')}">${GUIDE_UI[lang].all}</a></p></div></section>` : ''}

${lang === 'he' ? '' : `<section id="remote"><div class="wrap"><div class="sec-head"><h2>${u.remoteH}</h2><p>${u.remoteP}</p></div>
  <ol class="steps">${u.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>`}

<section id="about" class="stone"><div class="wrap split">
  <div><h2>${u.aboutH}</h2><p>${u.aboutP}</p><p class="quote">${u.approach}</p>${list(u.aboutTicks)}</div>
  ${photo(lang, 'about')}
</div>
<div class="wrap team">${OFFICE.team.map((m) => `<div><h3>${m.name[lang]}</h3><p class="role">${m.role[lang]}</p><p>${m.bio[lang]}</p></div>`).join('')}</div></section>

${lang === 'he' ? '' : `<section id="check"><div class="wrap intake">
  <div><h2>${u.checkH}</h2><p>${u.checkP}</p>${list(u.checkTicks)}</div>
  <div class="box" id="intake" aria-live="polite"></div>
</div></section>`}

<section id="faq" class="stone"><div class="wrap"><div class="sec-head"><h2>${u.faqH}</h2></div>${faq(u.faq)}</div></section>
${lang === 'he' ? '</div>' : ''}</main>
${intakeData(lang)}
<script type="application/ld+json">${json(ld)}</script>` + footer(lang).replace('</body>', lang === 'he' ? () => `<script>${PORTAL}</script></body>` : '</body>');
}

const BIG = [['rent', 'keys', 'חוזה שכירות', 'תשובה על הביטחונות והאופציה, ואז חוזה.'], ['trans', 'notary', 'תרגום ואישור נוטריוני', 'למשרד הפנים, לאוניברסיטה או לחו״ל.'], ['will', 'about', 'צוואה', 'טיוטה מסודרת לפני הפגישה.'], ['child', 'child', 'חיסכון לכל ילד בגיל 18', 'מתי מושכים, ומה עושים כשנתקעים.']];
const SMALL = [['sale', 'חוזה מכר ומקרקעין'], ['heir', 'צו ירושה'], ['debt', 'חובות והסדרים'], ['biz', 'מנוי חוזים לעסקים'], ['check', 'בדיקת חוזה לפני חתימה'], ['letter', 'מכתב דרישה'], ['work', 'זומנתי לשימוע'], ['company', 'פתיחת חברה'], ['ask', 'משהו אחר']];
const fake = (n) => `<i style="width:${n}%"></i>`;
const portalTop = `<section class="start">${photo('he', 'about', '', true)}<div class="wrap"><div><h1>רואים את המסמך, ואז מחליטים</h1><p>ממלאים טופס קצר ומקבלים תצוגה מקדימה. רוצים אותו מלא? עורך דין בודק, מתקן ומאשר.</p><div class="actions"><a class="btn light" href="#services">כל השירותים</a><a class="btn line" href="${wa('שלום, אשמח לדבר עם עורך דין.')}" target="_blank" rel="noopener">וואטסאפ למשרד</a></div></div>
  <form id="ask-form" class="ask"><label for="ask-text">מה צריך לטפל?</label><div><input id="ask-text" required maxlength="200" placeholder="למשל: פיטרו אותי" autocomplete="off"><button class="btn red">חיפוש</button></div><div id="ask-out" class="ask-out" aria-live="polite" hidden></div><details><summary>פרטיות</summary><p>כשאין התאמה מיידית, מה שכתבתם נשלח ל־AI של Claude. אין צורך בשמות או בפרטים רפואיים.</p></details></form></div></section>
<section class="board"><div class="wrap"><div class="board-text"><h2>זימנו אתכם לוועדה רפואית? אל תגיעו בלי הכנה</h2><p>מעלים את המסמכים הרפואיים, וחותמים על ויתור סודיות. אנחנו מסדרים אותם לתיק אחד, ועורך דין אומר לכם אם להגיע לבד או איתו.</p>
  <form id="board-form"><label for="board-date">מתי הוועדה?</label><div><input id="board-date" type="date" required><button class="btn red">להתחיל הכנה</button></div></form><p><a href="#new-board">עוד אין תאריך, או שכבר קיבלתם החלטה? התחילו כאן</a></p></div>
  <div class="file"><small>תיק לדוגמה</small><h3>תיק הכנה לוועדה רפואית</h3><dl><dt>ממה אני סובל היום</dt><dd>כאבי גב תחתון שמקרינים לרגל, אחרי נפילה בעבודה</dd><dt>מה קשה לי</dt><dd>לשבת יותר מ־20 דקות, להרים קניות, לישון לילה רצוף</dd></dl><div class="lines" aria-hidden="true"><b>ציר זמן רפואי</b>${fake(92)}${fake(78)}${fake(85)}<b>שאלות להתכונן אליהן</b>${fake(88)}${fake(64)}</div>
  <div class="verdict"><small>ההמלצה של עורך הדין</small><b>להגיע יחד עם עורך דין</b><span>חסר סיכום אשפוז. נשלים אותו לפני הוועדה.</span></div></div></div></section>
<section class="owed"><div class="wrap"><div><h2>עזבתם עבודה? בדקו כמה כסף מגיע לכם</h2><p>פיצויים, חופשה, הבראה, שעות נוספות ופנסיה. מצלמים תלוש, עונים על כמה שאלות ורואים סכום. עורך דין בודק לפני שדורשים.</p></div>
  <form id="pay-form"><label for="q-years">כמה שנים עבדתם?</label><input id="q-years" type="number" min="0" max="60" step="any" inputmode="decimal"><label for="q-pay">שכר ברוטו לחודש</label><input id="q-pay" type="number" min="0" step="any" inputmode="decimal"><div id="pay-out" aria-live="polite" hidden></div><button class="btn red">לבדיקה המלאה</button></form></div></section>
<section class="ready"><div class="wrap"><div class="sec-head"><h2>מתחילים כאן, בלי להגיע למשרד</h2></div>
  <div class="big">${BIG.map(([id, ph, t, d]) => `<a href="#new-${id}">${photo('he', ph)}<span><b>${t}</b>${d}</span></a>`).join('')}</div>
  <div class="small">${SMALL.map(([id, t]) => `<a href="#new-${id}">${t}</a>`).join('')}</div></div></section>
<section class="follow"><div class="wrap split"><div><h2>תמיד יודעים איפה התיק עומד</h2><p>כל טופס פותח תיק באזור האישי. שם רואים את התשובה, משלימים פרטים, כותבים לעורך הדין ומורידים את המסמך אחרי האישור.</p><div class="actions"><a class="btn light" href="#my">לאזור האישי</a></div></div>
  <div class="sample"><small>תיק לדוגמה</small><h3>חוזה שכירות, דירה בערערה</h3><ol><li class="past">הטופס התקבל</li><li class="past">ראיתם תצוגה מקדימה</li><li class="past">התשלום התקבל</li><li class="now">עורך דין בודק את סעיף הביטחונות</li><li>המסמך מוכן להורדה</li></ol></div></div></section>`;

const guideCards = (lang, gs) => `<div class="gcards">${gs.map((g) => `<a href="${href(lang, g.slug + '.html')}">${photo(lang, g.photo)}<b>${g[lang].title}</b><span>${g[lang].desc}</span></a>`).join('')}</div>`;
function guidePage(lang, g) {
  const c = g[lang], t = GUIDE_UI[lang], file = g.slug + '.html';
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: c.title, description: c.desc, inLanguage: lang, datePublished: '2026-12-29', author: { '@type': 'Organization', name: OFFICE.name[lang] } };
  const link = lang === 'he' ? `index.html#new-${g.form}` : wa('مرحبًا، قرأت الدليل: ' + c.title);
  return head(lang, { title: `${c.title} | ${LOGO[lang][0]}`, desc: c.desc, file }) + header(lang, file) + `
<main id="main">` + subHero(lang, g.photo, c.title, c.desc, `<a class="btn red" href="${link}">${c.cta}</a>`) + `
<section><div class="wrap narrow"><article class="prose">${c.body.map(([h, p]) => `<h2>${h}</h2>` + (Array.isArray(p) ? list(p) : `<p>${p}</p>`)).join('')}
  <div class="next"><p>${t.checked}</p><p>${t.src}: ${g.src.map((x) => `<a href="${encodeURI(x[2])}" target="_blank" rel="noopener">${x[lang === 'he' ? 0 : 1]}</a>`).join(', ')}</p><a class="btn red" href="${link}">${c.cta}</a></div></article></div></section>
<section class="stone"><div class="wrap"><div class="sec-head"><h2>${t.more}</h2></div>${guideCards(lang, GUIDES.filter((x) => x !== g).slice(0, 3))}</div></section>
</main><script type="application/ld+json">${json(ld)}</script>` + footer(lang);
}
const guidesPage = (lang) => head(lang, { title: `${GUIDE_UI[lang].h1} | ${OFFICE.name[lang]}`, desc: GUIDE_UI[lang].lead, file: 'guides.html' }) + header(lang, 'guides.html') + `
<main id="main"><section><div class="wrap"><div class="sec-head"><h1>${GUIDE_UI[lang].h1}</h1><p>${GUIDE_UI[lang].lead}</p></div>${guideCards(lang, GUIDES)}</div></section></main>` + footer(lang);

const subHero = (lang, key, h1, lead, actions) => `
<section class="hero sub"><div class="wrap"><div class="panel"><h1>${h1}</h1><p>${lead}</p>${actions ? `<div class="actions">${actions}</div>` : ''}</div>${photo(lang, key, '', true)}</div></section>`;

const FORM = { notary: 'trans', 'rental-contracts': 'rent', 'inheritance-land': 'heir', business: 'biz', 'company-disputes': 'ask', 'import-trade': 'ask', 'work-accidents': 'ask', 'road-accidents': 'ask', 'national-insurance': 'board', 'labor-law': 'pay', 'insurance-claims': 'ask' };
function areaPage(lang, a) {
  const u = UI[lang], c = a[lang], file = a.slug + '.html';
  const body = c.body.map(([h, p]) => `<h2>${h}</h2>` + (Array.isArray(p) ? list(p) : `<p>${p}</p>`)).join('');
  const related = AREAS.filter((x) => x.slug !== a.slug && x[lang].body).map((x) => `<a href="${href(lang, x.slug + '.html')}">${x[lang].label}</a>`).join('');
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) };
  return head(lang, { title: `${c.label} | ${OFFICE.name[lang]}`, desc: c.short, file }) + header(lang, file) + `
<main id="main">` + subHero(lang, a.photo, c.title, c.short,
    `<a class="btn red" href="${lang === 'he' && FORM[a.slug] ? 'index.html#new-' + FORM[a.slug] : '#intake'}">${lang === 'he' && FORM[a.slug] ? 'למילוי הטופס' : u.ctaCheck}</a><a class="btn ghost" href="${wa(u.intake.hello + ' ' + c.label)}" target="_blank" rel="noopener">${u.ctaWa}</a>`) + `
<section><div class="wrap page-grid">
  <article class="prose"><p class="intro">${c.intro}</p>${body}
    <p class="warn">${c.warn}</p>
    <h2>${u.faqH2}</h2>${faq(c.faq)}
    <h2>${u.relatedH}</h2><div class="related">${related}</div>
  </article>
  <aside><div class="box"><h3>${u.asideH}</h3><p>${u.asideP}</p><div id="intake" data-area="${a.slug}" aria-live="polite"></div></div></aside>
</div></section>
</main>
${intakeData(lang)}
<script type="application/ld+json">${json(ld)}</script>` + footer(lang);
}

function childPage(lang) {
  const c = CHILD[lang], file = 'child-savings.html';
  return head(lang, { title: c.title, desc: c.lead, file }) + header(lang, file) + `
<main id="main">` + subHero(lang, 'child', c.h1, c.lead, `${lang === 'he' ? '<a class="btn red" href="index.html#new-child">בדיקה אישית לילד</a>' : ''}<a class="btn ${lang === 'he' ? 'ghost' : 'red'}" href="${wa(c.waText)}" target="_blank" rel="noopener">${c.cta}</a>`) + `
<section><div class="wrap team">${c.cards.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></section>
<section class="stone"><div class="wrap"><div class="sec-head"><h2>${c.familyH}</h2><p>${c.familyP}</p></div>
  <div class="related">${AREAS.slice(0, 5).map((x) => `<a href="${href(lang, x.slug + '.html')}">${x[lang].label}</a>`).join('')}</div></div></section>
</main>` + footer(lang);
}

function clientPage(lang) {
  const c = CLIENT[lang], file = 'client-area.html';
  return head(lang, { title: c.title + OFFICE.name[lang], desc: c.lead, file }) + header(lang, file) + `
<main id="main">` + subHero(lang, 'about', c.h1, c.lead, `${lang === 'he' ? '<a class="btn red" href="index.html#my">כניסה לאזור האישי</a>' : ''}<a class="btn ghost" href="${wa(c.statusWa)}" target="_blank" rel="noopener">${c.statusCta}</a>`) + `
<section><div class="wrap split top"><div><h2>${c.docsH}</h2><p>${c.docsP}</p></div>${list(c.docsList)}</div></section>
<section class="stone"><div class="wrap"><div class="sec-head"><h2>${c.timelineH}</h2></div>
  <ol class="steps five">${c.timeline.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>
</main>` + footer(lang);
}

let n = 0;
function out(rel, html) { const p = join(ROOT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, html); n++; }
for (const lang of LANGS) {
  out(base(lang) + 'index.html', home(lang));
  for (const a of AREAS) if (a[lang].body) out(base(lang) + a.slug + '.html', areaPage(lang, a));
  if (CHILD[lang]) out(base(lang) + 'child-savings.html', childPage(lang));
  if (GUIDE_UI[lang]) { out(base(lang) + 'guides.html', guidesPage(lang)); for (const g of GUIDES) out(base(lang) + g.slug + '.html', guidePage(lang, g)); }
  if (CLIENT[lang]) out(base(lang) + 'client-area.html', clientPage(lang));
}
if (OFFICE.domain) {
  const files = ['index.html', 'guides.html', 'child-savings.html', ...GUIDES.map((g) => g.slug + '.html'), ...AREAS.map((a) => a.slug + '.html')];
  const urls = LANGS.flatMap((l) => files.filter((f) => hasPage(l, f)).map((f) => `<url><loc>${OFFICE.domain}/${base(l)}${f === 'index.html' ? '' : f}</loc></url>`));
  writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${OFFICE.domain}/sitemap.xml\n`);
}
console.log('built', n, 'pages');
