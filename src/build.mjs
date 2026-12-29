// Generates the static site: Hebrew at /, other languages at /ar/ /en/ /de/ /tr/. Run: node src/build.mjs
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OFFICE, UI, AREAS, CHILD, CLIENT, PHOTOS, LANGS } from './site.mjs';
import { GUIDES, GUIDE_UI } from './articles.mjs';
import { homeTop, homeFollow, childCalc, childMore, pages, footLinks, audiences } from './pages.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Inlined so a page can never load without its design, whatever path it is served from.
const CSS = readFileSync(join(ROOT, 'assets/style.css'), 'utf8');
const JS = readFileSync(join(ROOT, 'assets/app.js'), 'utf8');
const part = (f) => readFileSync(join(ROOT, 'assets', f), 'utf8');
const PORTAL = part('portal.js').replace('/*PLANS*/', () => part('plans.js')).replace('/*VIEWS*/', () => part('views.js'));
const HE_ONLY = ['open-company.html', 'lawyers.html', 'successes.html'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const base = (lang) => (lang === 'he' ? '' : lang + '/');
const up = (lang) => (lang === 'he' ? '' : '../');
const href = (lang, file) => (lang === 'he' ? '' : '../' + base(lang)) + file;
const dirOf = (lang) => (lang === 'he' || lang === 'ar' ? 'rtl' : 'ltr');
const wa = (text) => `https://wa.me/${OFFICE.wa}${text ? '?text=' + encodeURIComponent(text) : ''}`;
const hasPage = (lang, file) => file === 'index.html' || (lang === 'he' && HE_ONLY.includes(file)) || (!!GUIDE_UI[lang] && (file === 'guides.html' || GUIDES.some((g) => g.slug + '.html' === file)))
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

const LOGO = { he: ['מוניר כבהא', 'עורכי דין ונוטריון'], ar: ['منير كبها', 'محامون وكاتب عدل'], en: ['Munir Kabha', 'Law office and notary'], de: ['Munir Kabha', 'Anwälte und Notar'], tr: ['Munir Kabha', 'Avukatlık ve noter'] };
// The office's MK mark, redrawn as vectors from its logo image, on the site's burgundy.
const mark = `<svg class="mark" viewBox="1032 166 320 320" aria-hidden="true"><rect x="1032" y="166" width="320" height="320" rx="72" fill="#6B1025"/><path fill="#fff" d="M1076.500 249h42.500l24.500 42.500 24.500-42.500h40.500l-58 101.500q-6.500 9-13 0l-26.500-45.500v99.500h-34.500zM1180 332l34.500-59.500v36q1 9 8.500 9 5.500 0 8.500-5l36.500-63.500h39.500l-46.500 80.500q-14.500 23-39.500 23l-7-.6v52.600h-34.500zM1245.500 364.500q16-5.500 27.500-21l34.500 61h-39.500z"/></svg>`;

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
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%271032 166 320 320%27%3E%3Crect x=%271032%27 y=%27166%27 width=%27320%27 height=%27320%27 rx=%2772%27 fill=%27%236B1025%27/%3E%3Cpath fill=%27%23fff%27 d=%27M1076.500 249h42.500l24.500 42.500 24.500-42.500h40.500l-58 101.500q-6.500 9-13 0l-26.500-45.500v99.500h-34.500zM1180 332l34.500-59.500v36q1 9 8.500 9 5.500 0 8.500-5l36.500-63.500h39.500l-46.500 80.500q-14.500 23-39.500 23l-7-.6v52.600h-34.500zM1245.500 364.500q16-5.500 27.500-21l34.500 61h-39.500z%27/%3E%3C/svg%3E">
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
<div class="strip"><div class="wrap">${lang === 'he' ? audiences(file) : ''}<nav class="langs" aria-label="${u.langLabel}">${langs}</nav><a class="tel" href="tel:${OFFICE.phoneIntl}"><bdi dir="ltr">${OFFICE.phone}</bdi></a></div></div>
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

const CONTACT = { he: ['טלפון ופקס', 'דוא״ל'], ar: ['هاتف وفاكس', 'البريد الإلكتروني'], en: ['Phone and fax', 'Email'], de: ['Telefon und Fax', 'E-Mail'], tr: ['Telefon ve faks', 'E-posta'] };
// The real portrait once assets/img/team-*.jpg exists; the initial until then.
const portrait = (lang, m) => !m.file ? '' : existsSync(`assets/img/${m.file}`) ? `<img class="face" src="${up(lang)}assets/img/${m.file}" alt="${m.name[lang]}" loading="lazy">` : `<span class="face" aria-hidden="true">${m.initial[lang]}</span>`;
function footer(lang) {
  const u = UI[lang];
  const areas = AREAS.map((a) => `<li>${a[lang].body ? `<a href="${href(lang, a.slug + '.html')}">${a[lang].label}</a>` : a[lang].label}</li>`).join('');
  return `
<footer class="site"><div class="wrap">
  <div class="cols${lang === 'he' ? ' four' : ''}">
    <div><h2>${u.ctaBandH}</h2><p>${u.ctaBandP}</p>
      <div class="actions"><a class="btn light" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">${u.ctaWa}</a><a class="btn line" href="tel:${OFFICE.phoneIntl}"><bdi dir="ltr">${OFFICE.phone}</bdi></a></div></div>
    <div><h3>${u.footAreas}</h3><ul class="two">${areas}</ul></div>
    ${lang === 'he' ? footLinks : ''}<div><h3>${u.footContact}</h3><ul><li>${OFFICE.address[lang]}</li><li>${CONTACT[lang][0]}: <a href="tel:${OFFICE.phoneIntl}"><bdi dir="ltr">${OFFICE.phone}</bdi></a></li><li>WhatsApp: <a href="${wa()}" target="_blank" rel="noopener"><bdi dir="ltr">${OFFICE.mobile}</bdi></a></li><li>${CONTACT[lang][1]}: <a href="mailto:${OFFICE.email}"><bdi dir="ltr">${OFFICE.email}</bdi></a></li><li>${u.footHours}: ${OFFICE.hours[lang]}</li></ul></div>
  </div>
  <img class="lockup" src="${up(lang)}assets/img/logo-white.svg" alt="MK Kabha Law Firm" loading="lazy"><p class="legal">© ${new Date().getFullYear()} ${OFFICE.name[lang]}. ${u.legal}</p>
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
  const ld = { '@context': 'https://schema.org', '@type': 'LegalService', name: OFFICE.name[lang], telephone: OFFICE.phoneIntl, faxNumber: OFFICE.phoneIntl, email: OFFICE.email,
    address: { '@type': 'PostalAddress', addressLocality: OFFICE.address[lang], addressCountry: 'IL' }, areaServed: 'IL',
    knowsLanguage: LANGS, ...(OFFICE.domain ? { url: OFFICE.domain } : {}) };
  return head(lang, { title: ({ he: 'עורך דין ונוטריון בברטעה ובוואדי ערה | ', ar: 'محامٍ وكاتب عدل في برطعة ووادي عارة | ' }[lang] || '') + OFFICE.name[lang], desc: u.lead, file: 'index.html' }) + header(lang, 'index.html') + `
<main id="main">${lang === 'he' ? '<div id="app" class="app" hidden></div><div id="home">' : ''}
${lang === 'he' ? homeTop({ photo, wa }) : `<section class="hero"><div class="wrap"><div class="panel"><h1>${u.h1}</h1><p>${u.lead}</p>
    <div class="actions"><a class="btn red" href="#check">${u.ctaCheck}</a><a class="btn ghost" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">${u.ctaWa}</a></div></div>${photo(lang, 'hero', '', true)}</div>
</section>
<section class="finder"><div class="wrap"><h2>${u.finderH}</h2><div class="find">${finder}</div></div></section>`}

<section id="areas"><div class="wrap"><div class="sec-head"><h2>${u.areasH}</h2><p>${u.areasP}</p></div>${groups}</div></section>

${CHILD[lang] ? `<section class="child"><div class="wrap split">${photo(lang, 'family')}<div><h2>${lang === 'he' ? 'כמה מחכה לילד בגיל 18?' : CHILD[lang].h1}</h2><p>${lang === 'he' ? 'המדינה מפקידה לכל ילד כסף בכל חודש. בדקו מתי אפשר למשוך וכמה הופקד.' : CHILD[lang].lead}</p>
  ${childCalc(lang)}<p class="mute"><a href="${href(lang, 'child-savings.html')}">${lang === 'he' ? 'כל מה שצריך לדעת על החיסכון' : u.childCta}</a></p></div></div></section>` : ''}
${lang === 'he' ? homeFollow : ''}

${GUIDE_UI[lang] ? `<section class="guides"><div class="wrap"><div class="sec-head"><h2>${GUIDE_UI[lang].h1}</h2><p>${GUIDE_UI[lang].lead}</p></div>${guideCards(lang, GUIDES.slice(0, 3))}<p class="actions"><a class="btn ghost" href="${href(lang, 'guides.html')}">${GUIDE_UI[lang].all}</a></p></div></section>` : ''}

${lang === 'he' ? '' : `<section id="remote"><div class="wrap"><div class="sec-head"><h2>${u.remoteH}</h2><p>${u.remoteP}</p></div>
  <ol class="steps">${u.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>`}

<section id="about" class="stone"><div class="wrap split">
  <div><h2>${u.aboutH}</h2><p>${u.aboutP}</p><p class="quote">${u.approach}</p>${list(u.aboutTicks)}</div>
  <figure>${photo(lang, 'office')}<figcaption>${PHOTOS.office.note[lang]}</figcaption></figure>
</div>
<div class="wrap team">${OFFICE.team.map((m) => `<div${m.file ? ' class="lead"' : ''}>${portrait(lang, m)}<h3>${m.name[lang]}</h3><p class="role">${m.role[lang]}</p><p>${m.bio[lang]}</p></div>`).join('')}</div></section>

${lang === 'he' ? '' : `<section id="check"><div class="wrap intake">
  <div><h2>${u.checkH}</h2><p>${u.checkP}</p>${list(u.checkTicks)}</div>
  <div class="box" id="intake" aria-live="polite"></div>
</div></section>`}

<section id="faq" class="stone"><div class="wrap"><div class="sec-head"><h2>${u.faqH}</h2></div>${faq(u.faq)}</div></section>
${lang === 'he' ? '</div>' : ''}</main>
${intakeData(lang)}
<script type="application/ld+json">${json(ld)}</script>` + footer(lang).replace('</body>', lang === 'he' ? () => `<script>${PORTAL}</script></body>` : '</body>');
}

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

const FORM = { notary: 'trans', 'rental-contracts': 'rent', 'inheritance-land': 'heir', business: 'company', 'company-disputes': 'ask', 'import-trade': 'ask', aviation: 'ask', 'work-accidents': 'ask', 'road-accidents': 'ask', 'national-insurance': 'board', 'labor-law': 'pay', 'insurance-claims': 'ask' };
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
<main id="main">` + subHero(lang, 'family', c.h1, c.lead, `${lang === 'he' ? '<a class="btn red" href="index.html#new-child">בדיקה אישית לילד</a>' : ''}<a class="btn ${lang === 'he' ? 'ghost' : 'red'}" href="${wa(c.waText)}" target="_blank" rel="noopener">${c.cta}</a>`) + `
<section class="child"><div class="wrap split"><div><h2>${lang === 'he' ? 'מתי הכסף נפתח, וכמה הופקד?' : 'متى يُفتح التوفير، وكم أُودع؟'}</h2><p>${lang === 'he' ? 'כתבו תאריך לידה. החישוב נעשה בדפדפן שלכם ולא נשמר.' : 'اكتبوا تاريخ الولادة. الحساب يجري في متصفحكم ولا يُحفظ.'}</p>${childCalc(lang)}</div>${photo(lang, 'grow')}</div></section>${lang === 'he' ? childMore({ faq }) : ''}
${lang === 'he' ? '' : `<section><div class="wrap team">${c.cards.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></section>`}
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

const HE_PAGES = pages({ head, header, footer, subHero, list, faq, wa, photo });
let n = 0;
function out(rel, html) { const p = join(ROOT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, html); n++; }
for (const [f, h] of HE_PAGES) out(f, h);
for (const lang of LANGS) {
  out(base(lang) + 'index.html', home(lang));
  for (const a of AREAS) if (a[lang].body) out(base(lang) + a.slug + '.html', areaPage(lang, a));
  if (CHILD[lang]) out(base(lang) + 'child-savings.html', childPage(lang));
  if (GUIDE_UI[lang]) { out(base(lang) + 'guides.html', guidesPage(lang)); for (const g of GUIDES) out(base(lang) + g.slug + '.html', guidePage(lang, g)); }
  if (CLIENT[lang]) out(base(lang) + 'client-area.html', clientPage(lang));
}
if (OFFICE.domain) {
  const files = ['index.html', 'guides.html', 'child-savings.html', 'open-company.html', 'lawyers.html', ...GUIDES.map((g) => g.slug + '.html'), ...AREAS.map((a) => a.slug + '.html')];
  const urls = LANGS.flatMap((l) => files.filter((f) => hasPage(l, f)).map((f) => `<url><loc>${OFFICE.domain}/${base(l)}${f === 'index.html' ? '' : f}</loc></url>`));
  writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${OFFICE.domain}/sitemap.xml\n`);
}
console.log('built', n, 'pages');
