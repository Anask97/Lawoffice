// What search engines read: page titles in the words people search with, sharing tags and breadcrumbs.
// Titles state the field and the place. No "expert", no promises and no fees (Bar advertising rules).
const T = {
  he: { 'index.html': 'עורך דין ונוטריון בברטעה ובוואדי ערה | מוניר כבהא', 'office.html': 'משרד עורכי דין ונוטריון בברטעה, מאז 1997 | מוניר כבהא',
    'work-accidents.html': 'עורך דין תאונות עבודה ובנייה | מוניר כבהא, ברטעה', 'road-accidents.html': 'עורך דין תאונות דרכים | מוניר כבהא, ברטעה', 'national-insurance.html': 'עורך דין ביטוח לאומי וועדות רפואיות | מוניר כבהא, ברטעה',
    'labor-law.html': 'עורך דין דיני עבודה: פיצויים, שימוע ושכר | מוניר כבהא', 'insurance-claims.html': 'עורך דין ביטוח ואובדן כושר עבודה | מוניר כבהא, ברטעה', 'notary.html': 'נוטריון בברטעה: תרגום, אימות וייפוי כוח | מוניר כבהא',
    'rental-contracts.html': 'חוזה שכירות: עריכה, בדיקה ואימות | עו״ד מוניר כבהא', 'inheritance-land.html': 'עורך דין ירושות, צוואות ומקרקעין | מוניר כבהא, ברטעה', 'business.html': 'עורך דין לעסקים ולקבלנים | מוניר כבהא, ברטעה',
    'company-disputes.html': 'עורך דין סכסוכי חברות ושותפים | מוניר כבהא, ברטעה', 'import-trade.html': 'עורך דין יבוא וסחר בינלאומי | מוניר כבהא, ברטעה', 'aviation.html': 'עורך דין טיסות: ביטול, עיכוב ומזוודות | מוניר כבהא',
    'torts.html': 'עורך דין נזיקין ונזקי גוף | מוניר כבהא, ברטעה', 'medical-malpractice.html': 'עורך דין רשלנות רפואית | מוניר כבהא, ברטעה', 'insolvency.html': 'עורך דין חובות וחדלות פירעון | מוניר כבהא, ברטעה' },
  ar: { 'index.html': 'محامٍ وكاتب عدل في برطعة ووادي عارة | منير كبها', 'office.html': 'مكتب محاماة وكاتب عدل في برطعة منذ 1997 | منير كبها',
    'work-accidents.html': 'محامي حوادث العمل والبناء | منير كبها، برطعة', 'road-accidents.html': 'محامي حوادث طرق | منير كبها، برطعة', 'national-insurance.html': 'محامي تأمين وطني ولجان طبية | منير كبها، برطعة',
    'labor-law.html': 'محامي قانون العمل: تعويضات واستماع وأجور | منير كبها', 'insurance-claims.html': 'محامي تأمين وفقدان القدرة على العمل | منير كبها', 'notary.html': 'كاتب عدل في برطعة: ترجمة وتصديق وتوكيل | منير كبها',
    'rental-contracts.html': 'عقد إيجار: صياغة وفحص وتصديق | المحامي منير كبها', 'inheritance-land.html': 'محامي ميراث ووصايا وأراضٍ | منير كبها، برطعة', 'business.html': 'محامي شركات ومقاولين | منير كبها، برطعة',
    'company-disputes.html': 'محامي خلافات شركات وشركاء | منير كبها، برطعة', 'import-trade.html': 'محامي استيراد وتجارة دولية | منير كبها، برطعة', 'aviation.html': 'محامي طيران: إلغاء وتأخير وأمتعة | منير كبها',
    'torts.html': 'محامي أضرار جسدية وحوادث | منير كبها، برطعة', 'medical-malpractice.html': 'محامي إهمال طبي | منير كبها، برطعة', 'insolvency.html': 'محامي ديون وإعسار | منير كبها، برطعة' },
};
export const titleOf = (lang, file, title) => T[lang]?.[file] || title;

// These need the site's real address, so they appear only after the domain is set.
const HOME = { he: 'דף הבית', ar: 'الصفحة الرئيسية', en: 'Home', de: 'Startseite', tr: 'Ana sayfa' };
export function seoTags({ domain, lang, langs, file, title, abs, esc, json }) {
  if (!domain) return '';
  const crumbs = file === 'index.html' ? '' : `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[HOME[lang], abs(lang, 'index.html')], [title.split(' | ')[0], abs(lang, file)]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) })}</script>`;
  return `<link rel="canonical" href="${abs(lang, file)}">
${langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(l, file)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${abs(langs[0], file)}">
<meta property="og:url" content="${abs(lang, file)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${esc(domain)}/assets/img/office-hall.jpg">
<meta name="twitter:card" content="summary_large_image">
${crumbs}`;
}
export const notFound = `<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>הדף לא נמצא</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:1rem;padding:2rem;font:1.05rem/1.6 Assistant,Arial,sans-serif;color:#241419;background:#FBF8F8;text-align:center}h1{margin:0;font-size:1.8rem;color:#6B1025}a{color:#6B1025;font-weight:700}p{margin:0}</style></head>
<body><h1>הדף לא נמצא</h1><p>ייתכן שהכתובת השתנתה. <a href="/">לדף הבית</a>, או בטלפון <a href="tel:+97246254104" dir="ltr">04-6254104</a></p><p lang="ar">الصفحة غير موجودة. <a href="/ar/">إلى الصفحة الرئيسية</a></p></body></html>
`;
