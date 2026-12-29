// Generates the static site: Hebrew at /, other languages at /ar/ /en/ /de/ /tr/. Run: node src/build.mjs
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OFFICE, UI, AREAS, CHILD, CLIENT, PHOTOS, LANGS } from './site.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Inlined so a page can never load without its design, whatever path it is served from.
const CSS = readFileSync(join(ROOT, 'assets/style.css'), 'utf8');
const JS = readFileSync(join(ROOT, 'assets/app.js'), 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const base = (lang) => (lang === 'he' ? '' : lang + '/');
const up = (lang) => (lang === 'he' ? '' : '../');
const href = (lang, file) => (lang === 'he' ? '' : '../' + base(lang)) + file;
const dirOf = (lang) => (lang === 'he' || lang === 'ar' ? 'rtl' : 'ltr');
const wa = (text) => `https://wa.me/${OFFICE.wa}${text ? '?text=' + encodeURIComponent(text) : ''}`;
const hasPage = (lang, file) => file === 'index.html'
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

const seal = (lang) => `<svg class="seal" viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="${sealPath()}"/><circle cx="32" cy="32" r="22" fill="none" stroke="#fff" stroke-width="1.2"/><text x="32" y="39" text-anchor="middle" fill="#fff" font-size="19" font-weight="800">${{ he: 'מכ', ar: 'مك' }[lang] || 'MK'}</text></svg>`;
function sealPath() {
  const n = 48, pts = [];
  for (let i = 0; i < n; i++) {
    const r = i % 2 ? 28.5 : 31.5, t = (i / n) * 2 * Math.PI;
    pts.push(`${(32 + r * Math.cos(t)).toFixed(1)} ${(32 + r * Math.sin(t)).toFixed(1)}`);
  }
  return 'M' + pts.join('L') + 'Z';
}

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
<meta name="claude:search" content="Website of a law and notary office in five languages: Hebrew, Arabic, English, German and Turkish. Practice-area pages, notary services, rental contracts, business disputes and import, and a short questionnaire that opens a prepared WhatsApp message. White pages, ribbon red and large photographs.">
<meta name="description" content="${esc(desc)}">
${seo}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="#A8142A">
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
  <a class="logo" href="${href(lang, 'index.html')}">${seal(lang)}<span><b>${OFFICE.name[lang]}</b><small>${OFFICE.town[lang]}</small></span></a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">${u.menu}</button>
  <nav class="main" id="nav" aria-label="${u.menu}">${u.nav.map(([h, t]) => `<a href="${navHref(h)}"${h === file ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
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
  return head(lang, { title: OFFICE.name[lang], desc: u.lead, file: 'index.html' }) + header(lang, 'index.html') + `
<main id="main">
<section class="hero">${photo(lang, 'hero', '', true)}
  <div class="wrap"><div class="panel"><h1>${u.h1}</h1><p>${u.lead}</p>
    <div class="actions"><a class="btn light" href="#check">${u.ctaCheck}</a><a class="btn line" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">${u.ctaWa}</a></div></div></div>
</section>
<section class="finder"><div class="wrap"><h2>${u.finderH}</h2><div class="find">${finder}</div></div></section>

<section id="areas"><div class="wrap"><div class="sec-head"><h2>${u.areasH}</h2><p>${u.areasP}</p></div>${groups}</div></section>

${CHILD[lang] ? `<section class="child"><div class="wrap split">${photo(lang, 'child')}<div><h2>${CHILD[lang].h1}</h2><p>${CHILD[lang].lead}</p>
  <div class="actions"><a class="btn red" href="${href(lang, 'child-savings.html')}">${u.childCta}</a></div></div></div></section>` : ''}

<section id="remote"><div class="wrap"><div class="sec-head"><h2>${u.remoteH}</h2><p>${u.remoteP}</p></div>
  <ol class="steps">${u.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></div></section>

<section id="about" class="stone"><div class="wrap split">
  <div><h2>${u.aboutH}</h2><p>${u.aboutP}</p><p class="quote">${u.approach}</p>${list(u.aboutTicks)}</div>
  ${photo(lang, 'about')}
</div>
<div class="wrap team">${OFFICE.team.map((m) => `<div><h3>${m.name[lang]}</h3><p class="role">${m.role[lang]}</p><p>${m.bio[lang]}</p></div>`).join('')}</div></section>

<section id="check"><div class="wrap intake">
  <div><h2>${u.checkH}</h2><p>${u.checkP}</p>${list(u.checkTicks)}</div>
  <div class="box" id="intake" aria-live="polite"></div>
</div></section>

<section id="faq" class="stone"><div class="wrap"><div class="sec-head"><h2>${u.faqH}</h2></div>${faq(u.faq)}</div></section>
</main>
${intakeData(lang)}
<script type="application/ld+json">${json(ld)}</script>` + footer(lang);
}

const subHero = (lang, key, h1, lead, actions) => `
<section class="hero sub">${photo(lang, key, '', true)}<div class="wrap"><div class="panel"><h1>${h1}</h1><p>${lead}</p>${actions ? `<div class="actions">${actions}</div>` : ''}</div></div></section>`;

function areaPage(lang, a) {
  const u = UI[lang], c = a[lang], file = a.slug + '.html';
  const body = c.body.map(([h, p]) => `<h2>${h}</h2>` + (Array.isArray(p) ? list(p) : `<p>${p}</p>`)).join('');
  const related = AREAS.filter((x) => x.slug !== a.slug && x[lang].body).map((x) => `<a href="${href(lang, x.slug + '.html')}">${x[lang].label}</a>`).join('');
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) };
  return head(lang, { title: `${c.label} | ${OFFICE.name[lang]}`, desc: c.short, file }) + header(lang, file) + `
<main id="main">` + subHero(lang, a.photo, c.title, c.short,
    `<a class="btn light" href="#intake">${u.ctaCheck}</a><a class="btn line" href="${wa(u.intake.hello + ' ' + c.label)}" target="_blank" rel="noopener">${u.ctaWa}</a>`) + `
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
<main id="main">` + subHero(lang, 'child', c.h1, c.lead, `<a class="btn light" href="${wa(c.waText)}" target="_blank" rel="noopener">${c.cta}</a>`) + `
<section><div class="wrap team">${c.cards.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></section>
<section class="stone"><div class="wrap"><div class="sec-head"><h2>${c.familyH}</h2><p>${c.familyP}</p></div>
  <div class="related">${AREAS.slice(0, 5).map((x) => `<a href="${href(lang, x.slug + '.html')}">${x[lang].label}</a>`).join('')}</div></div></section>
</main>` + footer(lang);
}

function clientPage(lang) {
  const c = CLIENT[lang], file = 'client-area.html';
  return head(lang, { title: c.title + OFFICE.name[lang], desc: c.lead, file }) + header(lang, file) + `
<main id="main">` + subHero(lang, 'about', c.h1, c.lead, `<a class="btn light" href="${wa(c.statusWa)}" target="_blank" rel="noopener">${c.statusCta}</a>`) + `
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
  if (CLIENT[lang]) out(base(lang) + 'client-area.html', clientPage(lang));
}
console.log('built', n, 'pages');
