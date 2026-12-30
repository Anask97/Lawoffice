// Generates the static site: Hebrew at /, other languages at /ar/ /en/ /de/ /tr/. Run: node src/build.mjs
// node src/build.mjs --launch [--domain=https://...] writes the launch version to launch/: forms end in a WhatsApp message,
// with no client area, payment or AI. Its wording is in src/launch.mjs and its form screens in assets/lite.js.
import { writeFileSync, mkdirSync, readFileSync, existsSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OFFICE, UI, AREAS, CHILD, CLIENT, PHOTOS, LANGS } from './site.mjs';
import { GUIDES, GUIDE_UI } from './articles.mjs';
import { ASK, ASK_WORDS, askBox } from './ask.mjs';
import { LEGAL, LEGAL_NAV, updated } from './legal.mjs';
import { homeTop, homeTools, childCalc, childMore, pages, footLinks } from './pages.mjs';
import { GROUPS, CHILD_LABEL, TILES, LEADS, T, GALLERY, ONLINE, ONLINE_AR, GREET, sayChips, caseDemo, motionBtn, helper } from './shell.mjs';
import { BENEFITS } from './practice.mjs';
import { WINS, POSTS, PREVIEW } from './wins.mjs';
import { FACTS, DATA, factTable, factBox } from './facts.mjs';
import { titleOf, seoTags, notFound } from './seo.mjs';
import { LAUNCH, DOMAIN, LEGAL_LAUNCH, launchText, unused } from './launch.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Inlined so a page can never load without its design, whatever path it is served from.
const CSS = readFileSync(join(ROOT, 'assets/style.css'), 'utf8');
const JS = LAUNCH ? launchText(readFileSync(join(ROOT, 'assets/app.js'), 'utf8')) : readFileSync(join(ROOT, 'assets/app.js'), 'utf8');
if (DOMAIN) OFFICE.domain = DOMAIN;
if (LAUNCH) for (const [f, langs] of Object.entries(LEGAL_LAUNCH)) for (const [l, c] of Object.entries(langs)) LEGAL[f][l] = { ...LEGAL[f][l], ...c };
const part = (f) => readFileSync(join(ROOT, 'assets', f), 'utf8');
const PORTAL = part('portal.js').replace('/*PLANS*/', () => part('plans.js')).replace('/*FLOW*/', () => part('flow.js')).replace('/*VIEWS*/', () => (LAUNCH ? part('views.js') + part('slip.js') + part('lite.js').replace('/*WA*/', OFFICE.wa) : part('scan.js') + part('views.js') + part('slip.js') + part('desk.js')))
  .replace('/*SERVER*/', () => (LAUNCH ? '' : part('server.js'))).replace('/*LITE*/', `const LITE = ${LAUNCH ? 1 : 0};`);
// The Arabic home runs the same client area, shown through the dictionary in assets/ar.json.
const PORTAL_AR = PORTAL.replace('/*ARABIC*/', () => part('arabic.js').replace('/*DICT*/', () => JSON.stringify(JSON.parse(part('ar.json'))))).replaceAll('assets/img/', '../assets/img/').replaceAll("PDFDIR = 'assets/pdf/'", "PDFDIR = '../assets/pdf/'");
const PORTAL_IN = { he: PORTAL.replace('/*ARABIC*/', ''), ar: PORTAL_AR };
const HE_ONLY = ['open-company.html', 'careers.html', 'successes.html', 'blog.html', 'faq.html', ...POSTS.map((p) => p.slug + '.html')];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const base = (lang) => (lang === 'he' ? '' : lang + '/');
const up = (lang) => (lang === 'he' ? '' : '../');
const href = (lang, file) => (lang === 'he' ? '' : '../' + base(lang)) + file;
const dirOf = (lang) => (lang === 'he' || lang === 'ar' ? 'rtl' : 'ltr');
const wa = (text) => `https://wa.me/${OFFICE.wa}${text ? '?text=' + encodeURIComponent(text) : ''}`;
const hasPage = (lang, file) => (file === 'data.html' && !!DATA[lang]) || !!LEGAL[file]?.[lang] || ['index.html', 'office.html'].includes(file) || (lang === 'he' && HE_ONLY.includes(file)) || (!!GUIDE_UI[lang] && (file === 'guides.html' || GUIDES.some((g) => g.slug + '.html' === file)))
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
  title = titleOf(lang, file, title);
  const abs = (l, f) => `${OFFICE.domain}/${base(l)}${f === 'index.html' ? '' : f}`;
  const seo = seoTags({ domain: OFFICE.domain, lang, langs: alts, file, title, abs, esc, json });
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dirOf(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${LAUNCH ? '' : `<meta name="claude:search" content="Website of a law and notary office in five languages: Hebrew, Arabic, English, German and Turkish. Practice-area pages, notary services, rental contracts, business disputes and import, and a short questionnaire that opens a prepared WhatsApp message. The Hebrew home page includes a client portal: service forms, AI-prepared drafts, lawyer review and case tracking. Guides in Hebrew and Arabic explain common questions with sources. Deep burgundy with photographs.">\n`}<meta name="description" content="${esc(desc)}">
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

const areaLabel = (lang, slug) => (slug === 'child-savings' ? CHILD_LABEL[lang] : area(slug)[lang].label);
// An area without its own page in this language leads to the short questionnaire.
const areaHref = (lang, file, slug) => (hasPage(lang, slug + '.html') ? href(lang, slug + '.html') : (file === 'index.html' ? '' : href(lang, 'index.html')) + '#check');
const areaGroups = (lang) => GROUPS.map((g) => ({ h: g.h[lang], slugs: g.slugs.filter((x) => x !== 'child-savings' || CHILD[lang]) }));
const GLOBE = '<svg class="globe" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c3.500 3 3.500 15 0 18M12 3c-3.500 3-3.500 15 0 18"/></svg>';
function header(lang, file) {
  const u = UI[lang], home = file === 'index.html' ? '' : href(lang, 'index.html');
  const link = (h, t, attr = '') => `<li><a href="${h}"${attr}>${t}</a></li>`, here = (f) => (f === file ? ' aria-current="page"' : '');
  const drop = (cls, label, body) => `<details class="drop ${cls}"><summary>${label}</summary><div class="menu">${body}</div></details>`;
  const areas = drop('mega', T.areas[lang], areaGroups(lang).map((g) => `<div><b>${g.h}</b><ul>${g.slugs.map((x) => link(areaHref(lang, file, x), areaLabel(lang, x), here(x + '.html'))).join('')}</ul></div>`).join(''));
  const online = T.online[lang] ? drop('', T.online[lang], `<ul>${(lang === 'ar' ? ONLINE_AR : ONLINE).map(([h, t]) => link(`${home}#${h}`, t)).join('')}</ul>`) : '';
  const guides = lang === 'he' && WINS.length ? drop('', 'הצלחות ומאמרים', `<ul>${[['successes.html', 'הצלחות המשרד'], ['blog.html', 'בלוג משפטי'], ['faq.html', 'שאלות ותשובות'], ['data.html', 'נתונים ומועדים'], ['guides.html', 'מדריכים']].map(([h, t]) => link(h, t, here(h))).join('')}</ul>`) : GUIDE_UI[lang] ? `<a href="${href(lang, 'guides.html')}"${here('guides.html')}>${GUIDE_UI[lang].nav}</a>` : '';
  const office = lang === 'he' ? drop('', T.office.he, `<ul>${[['office.html', 'מי אנחנו'], ['office.html#faq', 'שאלות נפוצות'], ['careers.html', 'קריירה ושותפויות'], ['client-area.html', 'איך עובדים איתנו'], ['office.html#contact', 'יצירת קשר']].map(([h, t]) => link(h, t, here(h))).join('')}</ul>`) : `<a href="${href(lang, 'office.html')}"${here('office.html')}>${T.office[lang]}</a>`;
  const langs = drop('lang', `${GLOBE}<span class="sr">${u.langLabel}: </span>${u.self}`, `<ul>${LANGS.map((l) => `<li><a href="${href2(lang, l, hasPage(l, file) ? file : 'index.html')}" lang="${l}" hreflang="${l}"${l === lang ? ' aria-current="true"' : ''}>${UI[l].self}</a></li>`).join('')}</ul>`);
  return `
<header class="site"><div class="wrap">
  <a class="logo" href="${href(lang, 'index.html')}">${mark}<span><b>${LOGO[lang][0]}</b><small>${LOGO[lang][1]}</small></span></a>
  <nav class="main" id="nav" aria-label="${u.menu}">${areas}${online}${guides}${office}${LAUNCH ? '' : `<a class="only-m" href="${lang === 'ar' ? href(lang, 'index.html') : href2(lang, 'he', 'index.html')}#my">${T.portal[lang]}</a>`}</nav>
  ${langs}
  <a class="tel" href="tel:${OFFICE.phoneIntl}"><bdi dir="ltr">${OFFICE.phone}</bdi></a>
  ${LAUNCH ? `<a class="btn red portal-link" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">WhatsApp</a>` : `<a class="btn red portal-link" href="${lang === 'ar' ? href(lang, 'index.html') : href2(lang, 'he', 'index.html')}#my">${T.portal[lang]}</a>`}
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">${u.menu}</button>
</div></header>`;
}
const href2 = (from, to, file) => up(from) + base(to) + file;

function intakeData(lang, home) {
  const areas = {};
  for (const a of AREAS) areas[a.slug] = { label: a[lang].label, questions: a[lang].questions || [] };
  return `<script type="application/json" id="intake-data">${json({ wa: OFFICE.wa, t: UI[lang].intake, areas, ...(home ? { ask: ASK[lang], words: ASK_WORDS[lang] } : {}) })}</script>`;
}

const CONTACT = { he: ['טלפון ופקס', 'דוא״ל'], ar: ['هاتف وفاكس', 'البريد الإلكتروني'], en: ['Phone and fax', 'Email'], de: ['Telefon und Fax', 'E-Mail'], tr: ['Telefon ve faks', 'E-posta'] };
// The real portrait once assets/img/team-*.jpg exists; the initial until then.
const portrait = (lang, m) => !m.file ? '' : existsSync(`assets/img/${m.file}`) ? `<img class="face" src="${up(lang)}assets/img/${m.file}" alt="${m.name[lang]}" loading="lazy">` : `<span class="face" aria-hidden="true">${m.initial[lang]}</span>`;
function footer(lang) {
  const u = UI[lang];
  const areas = areaGroups(lang).flatMap((g) => g.slugs).map((x) => `<li><a href="${areaHref(lang, '', x)}">${areaLabel(lang, x)}</a></li>`).join('');
  return `
<footer class="site"><div class="wrap">
  <div class="cols${lang === 'he' ? ' four' : ''}">
    <div><h2>${u.ctaBandH}</h2><p>${u.ctaBandP}</p>
      <div class="actions"><a class="btn light" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">${u.ctaWa}</a><a class="btn line" href="tel:${OFFICE.phoneIntl}"><bdi dir="ltr">${OFFICE.phone}</bdi></a></div></div>
    <div><h3>${u.footAreas}</h3><ul class="two">${areas}</ul></div>
    ${lang === 'he' ? footLinks : ''}<div><h3>${u.footContact}</h3>${contactList(lang)}</div>
  </div>
  <img class="lockup" src="${up(lang)}assets/img/logo-white.svg" alt="MK Kabha Law Firm" loading="lazy"><p class="legal">© ${new Date().getFullYear()} ${OFFICE.name[lang]}. ${u.legal}</p><p class="legal links">${Object.keys(LEGAL).map((f, i) => `<a href="${LEGAL[f][lang] ? href(lang, f) : '../en/' + f}">${LEGAL_NAV[lang][i]}</a>`).join(' ')}</p>
</div></footer>
${helper(lang, lang === 'he' ? 'index.html#services' : href(lang, 'index.html') + '#check', wa(u.intake.hello), 'tel:' + OFFICE.phoneIntl)}
<div class="mobile-bar"><a class="call" href="tel:${OFFICE.phoneIntl}">${u.call}</a><a class="wa" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">WhatsApp</a></div>
<script>${JS}</script>
</body></html>
`;
}

const contactList = (lang) => `<ul><li>${OFFICE.address[lang]}</li><li>${CONTACT[lang][0]}: <a href="tel:${OFFICE.phoneIntl}"><bdi dir="ltr">${OFFICE.phone}</bdi></a></li><li>WhatsApp: <a href="${wa()}" target="_blank" rel="noopener"><bdi dir="ltr">${OFFICE.mobile}</bdi></a></li><li>${CONTACT[lang][1]}: <a href="mailto:${OFFICE.email}"><bdi dir="ltr">${OFFICE.email}</bdi></a></li><li>${UI[lang].footHours}: ${OFFICE.hours[lang]}</li></ul>`;
const gallery = (lang) => `<div class="gallery" tabindex="0" role="group" aria-label="${T.photos[lang]}">${GALLERY.map(([k, t]) => `<figure>${photo(lang, k)}<figcaption>${t[lang]}</figcaption></figure>`).join('')}</div>`;
// The trade department's page introduces its manager; his picture appears only there.
const DEPT = 'import-trade.html', manager = (lang) => `<section class="stone" id="manager"><div class="wrap"><div class="team one">${person(lang, OFFICE.team[1])}</div></div></section>`;
const person = (lang, m, more = '') => `<div${m.file ? ' class="lead"' : ''}>${portrait(lang, m)}<h3>${m.name[lang]}</h3><p class="role">${m.role[lang]}</p><p>${m.bio[lang]}</p>${more || ''}</div>`;
const intake = (lang) => `<section id="check"><div class="wrap intake">
  <div><h2>${UI[lang].checkH}</h2><p>${UI[lang].checkP}</p>${list(UI[lang].checkTicks)}</div>
  <div class="box" id="intake" aria-live="polite"></div>
</div></section>`;
const mosaic = (lang) => `<div class="mosaic">${TILES.map(([x, p]) => (x === 'child-savings' && !CHILD[lang] ? ['company-disputes', 'business'] : [x, p])).map(([x, p]) => `<a href="${areaHref(lang, 'index.html', x)}">${photo(lang, p)}<span><b>${areaLabel(lang, x)}</b>${LEADS[x] ? `<small>${LEADS[x][lang]}</small>` : ''}</span></a>`).join('')}</div>`;

function home(lang) {
  const u = UI[lang], he = lang === 'he';
  const ld = { '@context': 'https://schema.org', '@type': 'LegalService', name: OFFICE.name[lang], telephone: OFFICE.phoneIntl, faxNumber: OFFICE.phoneIntl, email: OFFICE.email,
    address: { '@type': 'PostalAddress', addressLocality: OFFICE.address[lang], addressCountry: 'IL' }, areaServed: 'IL', foundingDate: '1997', founder: { '@type': 'Person', name: OFFICE.team[0].name[lang] }, ...(OFFICE.domain ? { image: `${OFFICE.domain}/assets/img/office-hall.jpg` } : {}),
    knowsLanguage: LANGS, ...(OFFICE.domain ? { url: OFFICE.domain } : {}) };
  return head(lang, { title: OFFICE.name[lang], desc: u.lead, file: 'index.html' }) + header(lang, 'index.html') + `
<main id="main">${PORTAL_IN[lang] ? '<div id="app" class="app" hidden></div><div id="home">' : ''}
${he ? homeTop({ photo, founder: caseDemo('he', 'assets/img/munir-wide.jpg', OFFICE.team[0]) }) : `<section class="start">${photo(lang, 'office-hall', '', true)}<div class="wrap"><div class="lead"><h1>${GREET[lang][0]}</h1><p>${GREET[lang][1]}</p>
  ${askBox(lang)}${sayChips(lang, () => '#check')}</div>${caseDemo(lang, up(lang) + 'assets/img/munir-wide.jpg', OFFICE.team[0])}<p class="cap">${motionBtn(lang)}</p></div></section>`}
<section id="areas"><div class="wrap"><h2>${T.help[lang]}</h2>${mosaic(lang)}</div></section>
${he ? homeTools(photo) : ''}
<section id="about"${he ? '' : ' class="stone"'}><div class="wrap"><div class="row-head"><h2>${u.aboutH}</h2><a class="btn ghost" href="${href(lang, 'office.html')}">${T.more[lang]}</a></div>
  ${gallery(lang)}<div class="team one">${person(lang, OFFICE.team[0])}</div></div></section>
${he ? '' : intake(lang)}${PORTAL_IN[lang] ? '</div>' : ''}</main>
${he ? '' : intakeData(lang, true)}
<script type="application/ld+json">${json(ld)}</script>` + footer(lang).replace('</body>', he ? () => `<script>${PORTAL_IN.he}</script></body>` : lang === 'ar' ? () => `<script>${PORTAL_IN.ar}</script></body>` : '</body>');
}

const PRIVACY = { he: 'פרטיות', ar: 'الخصوصية', en: 'Privacy', de: 'Datenschutz', tr: 'Gizlilik' };
function officePage(lang) {
  const u = UI[lang];
  return head(lang, { title: `${T.office[lang]} | ${OFFICE.name[lang]}`, desc: u.aboutP, file: 'office.html' }) + header(lang, 'office.html') + `
<main id="main"><section><div class="wrap"><div class="split top"><div><h1>${u.aboutH}</h1><p>${u.aboutP}</p><p>${u.approach}</p></div>${list(u.aboutTicks)}</div>${gallery(lang)}</div></section>
<section class="stone" id="team"><div class="wrap"><h2>${u.teamH || T.team[lang]}</h2><div class="team one">${person(lang, OFFICE.team[0])}</div><div class="team rest">${OFFICE.team.slice(1).map((m) => person(lang, { ...m, file: '' }, m.file && `<p><a href="${href(lang, DEPT)}#manager">${areaLabel(lang, 'import-trade')}</a></p>`)).join('')}</div></div></section>
<section><div class="wrap"><div class="sec-head"><h2>${u.remoteH}</h2><p>${u.remoteP}</p></div><ol class="steps">${u.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>
<section id="faq" class="stone"><div class="wrap split top"><div><h2>${u.faqH}</h2>${faq(u.faq)}</div><div class="box contact" id="contact"><h2>${u.footContact}</h2>${contactList(lang)}<h3>${PRIVACY[lang]}</h3><p class="mute">${u.intake.fine}</p></div></div></section>
</main>` + footer(lang);
}

const guideCards = (lang, gs) => `<div class="gcards">${gs.map((g) => `<a href="${href(lang, g.slug + '.html')}">${photo(lang, g.photo)}<b>${g[lang].title}</b><span>${g[lang].desc}</span></a>`).join('')}</div>`;
function guidePage(lang, g) {
  const c = g[lang], t = GUIDE_UI[lang], file = g.slug + '.html';
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: c.title, description: c.desc, inLanguage: lang, datePublished: '2026-12-29', author: { '@type': 'Organization', name: OFFICE.name[lang] } };
  const link = `index.html#new-${g.form}`;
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

const FORM = { notary: 'trans', 'rental-contracts': 'rent', 'inheritance-land': 'heir', business: 'company', 'company-disputes': 'ask', 'import-trade': 'ask', aviation: 'ask', 'work-accidents': 'injury', 'road-accidents': 'injury', torts: 'injury', 'medical-malpractice': 'injury', 'national-insurance': 'nii', insolvency: 'insol', 'labor-law': 'pay', 'insurance-claims': 'ask' };
const benefits = (lang, form) => { const b = BENEFITS[lang]; return `<section class="stone benefits"><div class="wrap"><div class="sec-head"><h2>${b.h}</h2><p>${b.p}</p></div><div class="bgrid">${b.groups.map(([h, items]) => `<div><h3>${h}</h3>${items.map(([n, t]) => `<details><summary>${n}</summary><p>${t}</p></details>`).join('')}</div>`).join('')}</div><p class="actions"><a class="btn red" href="${form}">${b.cta}</a></p><p class="mute"><a href="${BENEFITS.src}" target="_blank" rel="noopener">${b.src}</a></p></div></section>`; };
function areaPage(lang, a) {
  const u = UI[lang], c = a[lang], file = a.slug + '.html';
  // The benefits section already lists what this area covers.
  const body = (a.slug === 'national-insurance' && BENEFITS[lang] ? c.body.slice(1) : c.body).map(([h, p]) => `<h2>${h}</h2>` + (Array.isArray(p) ? list(p) : `<p>${p}</p>`)).join('');
  const mates = GROUPS.find((g) => g.slugs.includes(a.slug)).slugs.filter((x) => x !== a.slug && hasPage(lang, x + '.html'));
  const related = mates.map((x) => `<a href="${href(lang, x + '.html')}">${areaLabel(lang, x)}</a>`).join('');
  const form = PORTAL_IN[lang] && FORM[a.slug], start = form ? 'index.html#new-' + form : '#intake';
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) };
  return head(lang, { title: `${c.label} | ${OFFICE.name[lang]}`, desc: c.short, file }) + header(lang, file) + `
<main id="main">` + subHero(lang, a.photo, c.title, c.short,
    `<a class="btn red" href="${start}">${form ? (lang === 'ar' ? 'تعبئة النموذج' : 'למילוי הטופס') : u.ctaCheck}</a><a class="btn ghost" href="${wa(u.intake.hello + ' ' + c.label)}" target="_blank" rel="noopener">${u.ctaWa}</a>`) + (a.slug === 'national-insurance' && BENEFITS[lang] ? benefits(lang, start) : '') + (file === DEPT ? manager(lang) : '') + `
<section><div class="wrap page-grid">
  <article class="prose"><p class="intro">${c.intro}</p>${body}
    ${factBox(lang, a.slug)}
    <p class="warn">${c.warn}</p>
    <h2>${u.faqH2}</h2>${faq(c.faq)}
    ${related ? `<h2>${u.relatedH}</h2><div class="related">${related}</div>` : ''}
  </article>
  <aside><div class="box"><h3>${u.asideH}</h3><p>${u.asideP}</p><div id="intake" data-area="${a.slug}" aria-live="polite"></div></div></aside>
</div></section>
</main>
${intakeData(lang)}
<script type="application/ld+json">${json(ld)}</script>` + footer(lang);
}

function dataPage(lang) {
  const d = DATA[lang], file = 'data.html';
  return head(lang, { title: `${d.title} | ${OFFICE.name[lang]}`, desc: d.desc, file }) + header(lang, file) + `
<main id="main">` + subHero(lang, 'write', d.title, d.lead, `<a class="btn red" href="index.html#new-ask">${d.cta}</a>`) + `
<section><div class="wrap narrow facts">${FACTS.map((f, i) => `<details${i ? '' : ' open'}><summary>${photo(lang, f.photo || area(f.slug).photo)}<span><b>${f.h[lang === 'ar' ? 1 : 0]}</b><small>${f.from[lang === 'ar' ? 1 : 0]}</small></span></summary><div id="${f.id}">${factTable(lang, f, false)}<p><a href="${f.slug}.html">${lang === 'ar' ? 'إلى صفحة' : 'לעמוד'} ${areaLabel(lang, f.slug)}</a></p></div></details>`).join('')}<p class="mute">${d.note}</p></div></section></main>` + footer(lang);
}

function childPage(lang) {
  const c = CHILD[lang], file = 'child-savings.html';
  return head(lang, { title: c.title, desc: c.lead, file }) + header(lang, file) + `
<main id="main">` + subHero(lang, 'family', c.h1, c.lead, `<a class="btn red" href="index.html#new-child">${lang === 'he' ? 'בדיקה אישית לילד' : 'فحص شخصي للولد'}</a><a class="btn ghost" href="${wa(c.waText)}" target="_blank" rel="noopener">${c.cta}</a>`) + `
<section class="child"><div class="wrap split"><div><h2>${lang === 'he' ? 'מתי הכסף נפתח, וכמה הופקד?' : 'متى يُفتح التوفير، وكم أُودع؟'}</h2><p>${lang === 'he' ? 'כתבו תאריך לידה. החישוב נעשה בדפדפן שלכם ולא נשמר.' : 'اكتبوا تاريخ الولادة. الحساب يجري في متصفحكم ولا يُحفظ.'}</p>${childCalc(lang)}</div>${photo(lang, 'grow')}</div></section>${lang === 'he' ? childMore({ faq }) : ''}
${lang === 'he' ? '' : `<section><div class="wrap team">${c.cards.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></section>`}
<section class="stone"><div class="wrap"><div class="sec-head"><h2>${c.familyH}</h2><p>${c.familyP}</p></div>
  <div class="related">${AREAS.slice(0, 5).map((x) => `<a href="${href(lang, x.slug + '.html')}">${x[lang].label}</a>`).join('')}</div></div></section>
</main>` + footer(lang);
}

function clientPage(lang) {
  const c = CLIENT[lang], file = 'client-area.html';
  return head(lang, { title: c.title + OFFICE.name[lang], desc: c.lead, file }) + header(lang, file) + `
<main id="main">` + subHero(lang, 'about', c.h1, c.lead, `${LAUNCH ? '' : `<a class="btn red" href="index.html#my">${T.portal[lang]}</a>`}<a class="btn ${LAUNCH ? 'red' : 'ghost'}" href="${wa(c.statusWa)}" target="_blank" rel="noopener">${c.statusCta}</a>`) + `
<section><div class="wrap split top"><div><h2>${c.docsH}</h2><p>${c.docsP}</p></div>${list(c.docsList)}</div></section>
<section class="stone"><div class="wrap"><div class="sec-head"><h2>${c.timelineH}</h2></div>
  <ol class="steps five">${c.timeline.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>
</main>` + footer(lang);
}

const HE_PAGES = pages({ head, header, footer, subHero, list, faq, wa, photo });
// A preview holds unapproved case texts, so it goes to a folder that git ignores.
const OUT = PREVIEW ? join(ROOT, 'preview') : LAUNCH ? join(ROOT, 'launch') : ROOT;
if (LAUNCH) rmSync(OUT, { recursive: true, force: true }); // generated files only, so nothing old stays behind
if (OUT !== ROOT) cpSync(join(ROOT, 'assets/img'), join(OUT, 'assets/img'), { recursive: true });
let n = 0;
function out(rel, html) { const p = join(OUT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, LAUNCH ? launchText(html) : html); n++; }
const linked = (t) => t.replace('Office@munirlegal.com', `<a href="mailto:Office@munirlegal.com"><bdi dir="ltr">Office@munirlegal.com</bdi></a>`).replace('04-6254104', `<a href="tel:${OFFICE.phoneIntl}"><bdi dir="ltr">04-6254104</bdi></a>`);
const legalPage = (lang, file) => { const c = LEGAL[file][lang]; return head(lang, { title: `${c.h} | ${OFFICE.name[lang]}`, desc: c.d, file }) + header(lang, file) + `
<main id="main"><section class="page-head"><div class="wrap narrow"><h1>${c.h}</h1><p>${c.d}</p></div></section>
<section><div class="wrap narrow"><article class="prose">${c.b.map(([h, p]) => `<h2>${h}</h2>` + (Array.isArray(p) ? list(p) : `<p>${linked(p)}</p>`)).join('')}<p><small>${updated(lang)}</small></p></article></div></section></main>` + footer(lang); };
for (const [f, h] of HE_PAGES) out(f, h);
for (const f of Object.keys(LEGAL)) for (const lang of Object.keys(LEGAL[f])) out(base(lang) + f, legalPage(lang, f));
for (const lang of LANGS) {
  out(base(lang) + 'index.html', home(lang));
  out(base(lang) + 'office.html', officePage(lang));
  for (const a of AREAS) if (a[lang].body) out(base(lang) + a.slug + '.html', areaPage(lang, a));
  if (CHILD[lang]) out(base(lang) + 'child-savings.html', childPage(lang));
  if (GUIDE_UI[lang]) { out(base(lang) + 'guides.html', guidesPage(lang)); for (const g of GUIDES) out(base(lang) + g.slug + '.html', guidePage(lang, g)); }
  if (DATA[lang]) out(base(lang) + 'data.html', dataPage(lang));
  if (CLIENT[lang]) out(base(lang) + 'client-area.html', clientPage(lang));
}
if (LAUNCH) writeFileSync(join(OUT, '404.html'), notFound);
if (OFFICE.domain && !PREVIEW) {
  const files = ['index.html', 'office.html', 'guides.html', 'child-savings.html', 'open-company.html', 'careers.html', 'data.html', 'client-area.html', ...(WINS.length ? ['successes.html', 'blog.html', 'faq.html', ...POSTS.map((p) => p.slug + '.html')] : []), ...GUIDES.map((g) => g.slug + '.html'), ...AREAS.map((a) => a.slug + '.html')];
  const urls = LANGS.flatMap((l) => files.filter((f) => hasPage(l, f)).map((f) => `<url><loc>${OFFICE.domain}/${base(l)}${f === 'index.html' ? '' : f}</loc></url>`));
  writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${OFFICE.domain}/sitemap.xml\n`);
}
if (LAUNCH && unused().length) throw new Error('src/launch.mjs has texts that no page uses any more:\n' + unused().join('\n'));
console.log('built', n, 'pages', LAUNCH ? 'for launch' : '');
