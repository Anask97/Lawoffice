// Generates the static site: Arabic at /, Hebrew at /he/. Run: node src/build.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OFFICE, UI, AREAS, CHILD, CLIENT, icon } from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const base = (lang) => (lang === 'ar' ? '' : 'he/');
const up = (lang) => (lang === 'ar' ? '' : '../');           // path from a page back to site root
const href = (lang, file) => up(lang) + base(lang) + file;    // link to a page in the same language
const other = (lang, file) => up(lang) + base(UI[lang].other) + file;
const wa = (text) => `https://wa.me/${OFFICE.wa}${text ? '?text=' + encodeURIComponent(text) : ''}`;
const WA_ICON = '<svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>';

function head(lang, { title, desc, file, noindex }) {
  const alt = UI[lang].other;
  const canon = OFFICE.domain ? `<link rel="canonical" href="${OFFICE.domain}/${base(lang)}${file === 'index.html' ? '' : file}">` : '';
  return `<!DOCTYPE html>
<html lang="${lang}" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="claude:search" content="Bilingual Arabic and Hebrew website for a law office: practice-area pages for work and road accidents, National Insurance, labor law, insurance claims, inheritance and business, with a short questionnaire that opens a prepared WhatsApp message. Teal and amber design.">
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
${canon}
<link rel="alternate" hreflang="${alt}" href="${other(lang, file)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="#0A3D3F">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;700&family=Rubik:wght@400;500;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=IBM+Plex+Sans+Hebrew:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${up(lang)}assets/style.css">
</head>
<body>
<a class="skip" href="#main">${UI[lang].skip}</a>`;
}

function header(lang, file, onHome) {
  const u = UI[lang];
  const navHref = (h) => h.startsWith('#') ? (onHome ? h : href(lang, 'index.html') + h) : href(lang, h);
  return `
<div class="strip"><div class="wrap"><span class="hide-sm">${u.stripLeft} · ${OFFICE.town[lang]}</span><span>${u.call}: <a href="tel:${OFFICE.phoneIntl}" dir="ltr">${OFFICE.phone}</a></span></div></div>
<header class="site"><div class="wrap">
  <a class="logo" href="${href(lang, 'index.html')}"><span class="seal">${lang === 'ar' ? 'م ك' : 'מ כ'}</span><span><b>${OFFICE.name[lang]}</b><small>${OFFICE.town[lang]}</small></span></a>
  <nav class="main" aria-label="main">${u.nav.map(([h, t]) => `<a href="${navHref(h)}">${t}</a>`).join('')}</nav>
  <a class="lang" href="${other(lang, file)}" hreflang="${u.other}" lang="${u.other}">${u.otherLabel}</a>
  <button class="menu-btn" type="button" aria-expanded="false">${u.menu}</button>
</div></header>`;
}

function intakeData(lang) {
  const areas = {};
  for (const a of AREAS) areas[a.slug] = { label: a[lang].label, questions: a[lang].questions };
  return `<script type="application/json" id="intake-data">${JSON.stringify({ wa: OFFICE.wa, t: UI[lang].intake, areas }).replace(/</g, '\\u003c')}</script>`;
}

function footer(lang) {
  const u = UI[lang];
  return `
<section class="cta-band"><div class="wrap"><div><h2>${u.ctaBandH}</h2><p>${u.ctaBandP}</p></div>
  <div class="actions" style="margin:0"><a class="btn primary" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">${u.ctaWa}</a><a class="btn outline" href="tel:${OFFICE.phoneIntl}" dir="ltr">${OFFICE.phone}</a></div></div></section>
<footer class="site"><div class="wrap">
  <div class="cols">
    <div><h3>${OFFICE.name[lang]}</h3><p>${u.eyebrow}.</p></div>
    <div><h3>${u.footAreas}</h3><ul>${AREAS.map((a) => `<li><a href="${href(lang, a.slug + '.html')}">${a[lang].label}</a></li>`).join('')}</ul></div>
    <div><h3>${u.footContact}</h3><ul>
      <li><a href="tel:${OFFICE.phoneIntl}" dir="ltr">${OFFICE.phone}</a></li>
      <li><a href="${wa()}" target="_blank" rel="noopener">WhatsApp</a></li>
      <li>${OFFICE.address[lang]}</li>
      <li>${u.footHours}: ${OFFICE.hours[lang]}</li></ul></div>
  </div>
  <p class="legal">© ${new Date().getFullYear()} ${OFFICE.name[lang]} · ${u.legal}</p>
</div></footer>
<a class="wa-fab" href="${wa(u.intake.hello)}" target="_blank" rel="noopener" aria-label="WhatsApp">${WA_ICON}</a>
<div class="mobile-bar"><a class="call" href="tel:${OFFICE.phoneIntl}">${u.call}</a><a class="wa" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">WhatsApp</a></div>
<script src="${up(lang)}assets/app.js" defer></script>
</body></html>
`;
}

function home(lang) {
  const u = UI[lang];
  const cards = AREAS.map((a) => `
    <a class="card${a.feature ? ' feature' : ''}" href="${href(lang, a.slug + '.html')}"><span class="ico">${icon(a.icon)}</span><h3>${a[lang].label}</h3><p>${a[lang].short}</p><span class="more">${u.more} ←</span></a>`).join('');
  const ld = { '@context': 'https://schema.org', '@type': 'LegalService', name: OFFICE.name[lang], telephone: OFFICE.phoneIntl,
    address: { '@type': 'PostalAddress', addressLocality: OFFICE.address[lang], addressCountry: 'IL' }, areaServed: 'IL',
    knowsLanguage: ['ar', 'he'], ...(OFFICE.domain ? { url: OFFICE.domain } : {}) };
  return head(lang, { title: `${OFFICE.name[lang]} | ${AREAS.slice(0, 4).map((a) => a[lang].label).join(' · ')}`, desc: u.lead, file: 'index.html' })
    + header(lang, 'index.html', true) + `
<main id="main">
<section class="hero"><div class="wrap">
  <p class="eyebrow">${u.eyebrow}</p>
  <h1>${u.h1}</h1>
  <p class="lead">${u.lead}</p>
  <div class="actions"><a class="btn primary" href="#check">${u.ctaCheck}</a><a class="btn outline" href="${wa(u.intake.hello)}" target="_blank" rel="noopener">${u.ctaWa}</a></div>
  <div class="facts">${u.facts.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>
</div></section>

<section id="areas"><div class="wrap">
  <div class="sec-head"><span class="kicker">${u.areasK}</span><h2>${u.areasH}</h2><p>${u.areasP}</p></div>
  <div class="areas">${cards}</div>
</div></section>

<section id="remote" class="alt"><div class="wrap">
  <div class="sec-head"><span class="kicker">${u.remoteK}</span><h2>${u.remoteH}</h2><p>${u.remoteP}</p></div>
  <ol class="steps">${u.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
</div></section>

<section id="about"><div class="wrap split">
  <div class="portrait" role="img" aria-label="${OFFICE.team[0].name[lang]}">${lang === 'ar' ? 'م ك' : 'מ כ'}<small>${OFFICE.team[0].name[lang]}</small></div>
  <div><span class="kicker">${u.aboutK}</span><h2 style="font-size:clamp(1.7rem,3.2vw,2.3rem)">${u.aboutH}</h2>
    <p style="color:var(--muted);margin-top:1rem">${u.aboutP}</p>
    <p class="quote">${u.approach}</p>
    <ul class="ticks">${u.aboutTicks.map((t) => `<li>${t}</li>`).join('')}</ul></div>
</div></section>

<section class="alt"><div class="wrap">
  <div class="sec-head"><span class="kicker">${u.teamK}</span><h2>${u.teamH}</h2></div>
  <div class="team">${OFFICE.team.map((m) => `<div class="member"><div class="av">${m.initial[lang]}</div><h3>${m.name[lang]}</h3><p style="color:var(--copper);font-weight:600">${m.role[lang]}</p><p>${m.bio[lang]}</p></div>`).join('')}</div>
</div></section>

<section id="check"><div class="wrap intake">
  <div><span class="kicker">${u.checkK}</span><h2 style="font-size:clamp(1.7rem,3.2vw,2.3rem)">${u.checkH}</h2><p style="color:var(--muted);margin-top:.8rem">${u.checkP}</p>
    <ul class="ticks">${u.checkTicks.map((t, i) => `<li>${t}${i === 2 ? `<a href="tel:${OFFICE.phoneIntl}" dir="ltr">${OFFICE.phone}</a>` : ''}</li>`).join('')}</ul></div>
  <div class="box" id="intake" aria-live="polite"></div>
</div></section>

<section id="faq" class="alt"><div class="wrap">
  <div class="sec-head"><span class="kicker">${u.faqK}</span><h2>${u.faqH}</h2></div>
  <div class="faq">${u.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
</div></section>
</main>
${intakeData(lang)}
<script type="application/ld+json">${JSON.stringify(ld)}</script>` + footer(lang);
}

function areaPage(lang, a) {
  const u = UI[lang], c = a[lang], file = a.slug + '.html';
  const body = c.body.map(([h, p]) => `<h2>${h}</h2>` + (Array.isArray(p) ? `<ul class="ticks">${p.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${p}</p>`)).join('');
  const related = AREAS.filter((x) => x.slug !== a.slug).map((x) => `<a href="${href(lang, x.slug + '.html')}">${x[lang].label}</a>`).join('');
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) };
  return head(lang, { title: `${c.label} | ${OFFICE.name[lang]}`, desc: c.short, file }) + header(lang, file, false) + `
<main id="main">
<section class="hero" style="padding-block:3.5rem 3.8rem"><div class="wrap">
  <p class="crumb"><a href="${href(lang, 'index.html')}">${u.pageCrumb}</a> / ${c.label}</p>
  <h1 style="margin-top:1rem">${c.title}</h1>
  <p class="lead">${c.short}</p>
  <div class="actions"><a class="btn primary" href="#intake">${u.ctaCheck}</a><a class="btn outline" href="${wa(u.intake.hello + ' ' + c.label)}" target="_blank" rel="noopener">${u.ctaWa}</a></div>
</div></section>
<section><div class="wrap page-grid">
  <article class="prose"><p style="font-size:1.1rem">${c.intro}</p>${body}
    <p class="warn" style="margin-top:2rem">${c.warn}</p>
    <h2>${u.pageFaqH}</h2><div class="faq">${c.faq.map(([q, ans]) => `<details><summary>${q}</summary><p>${ans}</p></details>`).join('')}</div>
    <h2>${u.relatedH}</h2><div class="related">${related}</div>
  </article>
  <aside class="aside"><div class="box"><h3>${u.asideH}</h3><p style="margin-bottom:1rem">${u.asideP}</p><div id="intake" data-area="${a.slug}" aria-live="polite"></div></div></aside>
</div></section>
</main>
${intakeData(lang)}
<script type="application/ld+json">${JSON.stringify(ld)}</script>` + footer(lang);
}

function childPage(lang) {
  const c = CHILD[lang], u = UI[lang], file = 'child-savings.html';
  return head(lang, { title: c.title, desc: c.lead, file }) + header(lang, file, false) + `
<main id="main">
<section class="hero"><div class="wrap"><h1>${c.h1}</h1><p class="lead">${c.lead}</p>
  <div class="actions"><a class="btn primary" href="${wa(c.waText)}" target="_blank" rel="noopener">${c.cta}</a><a class="btn outline" href="tel:${OFFICE.phoneIntl}" dir="ltr">${OFFICE.phone}</a></div></div></section>
<section><div class="wrap"><div class="areas">${c.cards.map(([h, p]) => `<div class="card"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>
<section class="alt"><div class="wrap"><div class="sec-head"><h2>${c.familyH}</h2><p>${c.familyP}</p></div>
  <div class="related">${AREAS.slice(0, 5).map((x) => `<a href="${href(lang, x.slug + '.html')}">${x[lang].label}</a>`).join('')}</div>
  <div class="actions"><a class="btn dark" href="${href(lang, 'index.html')}">${c.back}</a></div></div></section>
</main>` + footer(lang);
}

function clientAreaPage(lang) {
  const c = CLIENT[lang], u = UI[lang], file = 'client-area.html';
  return head(lang, { title: c.title + OFFICE.name[lang], desc: c.lead, file }) + header(lang, file, false) + `
<main id="main">
<section class="hero" style="padding-block:3.2rem 3.5rem"><div class="wrap">
  <h1>${c.h1}</h1>
  <p class="lead">${c.lead}</p>
</div></section>

<section><div class="wrap">
  <div class="client-grid">
    <div class="client-card accent">
      <div class="client-icon">${icon('shield')}</div>
      <h2>${c.statusH}</h2>
      <p>${c.statusP}</p>
      <a class="btn primary" href="${wa(c.statusWa)}" target="_blank" rel="noopener">${c.statusCta}</a>
    </div>
    <div class="client-card">
      <div class="client-icon">${icon('file')}</div>
      <h2>${c.docsH}</h2>
      <p>${c.docsP}</p>
      <ul class="ticks">${c.docsList.map((d) => `<li>${d}</li>`).join('')}</ul>
    </div>
  </div>
</div></section>

<section class="alt"><div class="wrap">
  <div class="sec-head"><h2>${c.timelineH}</h2></div>
  <ol class="steps timeline-steps">${c.timeline.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
</div></section>

<section><div class="wrap" style="text-align:center;max-width:36em">
  <h2>${c.newH}</h2>
  <p style="color:var(--muted);margin:.6rem 0 1.2rem">${c.newP}</p>
  <a class="btn primary" href="${href(lang, 'index.html')}#check">${c.newCta}</a>
</div></section>
</main>` + footer(lang);
}

function out(rel, html) {
  const p = join(ROOT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, html);
}
for (const lang of ['ar', 'he']) {
  out(base(lang) + 'index.html', home(lang));
  for (const a of AREAS) out(base(lang) + a.slug + '.html', areaPage(lang, a));
  out(base(lang) + 'child-savings.html', childPage(lang));
  out(base(lang) + 'client-area.html', clientAreaPage(lang));
}
console.log('built', 2 * (AREAS.length + 3), 'pages');
