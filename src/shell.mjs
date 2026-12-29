// The site frame in five languages: menu groups, home page tiles, and the office gallery.
const L = (he, ar, en, de, tr) => ({ he, ar, en, de, tr });

export const GROUPS = [
  { h: L('פגיעה וביטוח לאומי', 'الإصابات والتأمين الوطني', 'Injury and benefits', 'Unfall und Leistungen', 'Kaza ve sosyal haklar'), slugs: ['national-insurance', 'torts', 'medical-malpractice', 'work-accidents', 'road-accidents', 'insurance-claims'] },
  { h: L('עבודה וחובות', 'العمل والديون', 'Work and debt', 'Arbeit und Schulden', 'İş ve borçlar'), slugs: ['labor-law', 'insolvency'] },
  { h: L('בית, משפחה ומסמכים', 'البيت والعائلة والمستندات', 'Home, family and documents', 'Haus, Familie und Dokumente', 'Ev, aile ve belgeler'), slugs: ['notary', 'rental-contracts', 'inheritance-land', 'child-savings'] },
  { h: L('עסקים וסחר', 'الأعمال والتجارة', 'Business and trade', 'Unternehmen und Handel', 'Şirket ve ticaret'), slugs: ['business', 'company-disputes', 'import-trade', 'aviation'] },
];
export const CHILD_LABEL = L('חיסכון לכל ילד', 'توفير لكل ولد');

// Home tiles, in order. The first two are the office's strongest fields and get more room.
export const TILES = [['national-insurance', 'clinic'], ['torts', 'road'], ['medical-malpractice', 'surgery'], ['labor-law', 'work'], ['insolvency', 'bills'], ['notary', 'hero'], ['business', 'tower'], ['rental-contracts', 'keys'], ['inheritance-land', 'land'], ['import-trade', 'port'], ['aviation', 'plane'], ['child-savings', 'family']];
export const LEADS = {
  'national-insurance': L('הבטחת הכנסה, נכות, נפגעי עבודה, סיעוד, ניידות וערעורים', 'ضمان الدخل، العجز، إصابات العمل، التمريض، التنقّل والاعتراضات', 'Income support, disability, work injury, long-term care and appeals', 'Einkommenshilfe, Invalidität, Arbeitsunfall, Pflege und Einsprüche', 'Gelir desteği, engellilik, iş kazası, bakım ve itirazlar'),
  torts: L('דרכים, עבודה, נפילות ונזקי גוף', 'حوادث طرق وعمل وسقوط وأضرار جسدية', 'Road, work, falls and personal injury', 'Verkehr, Arbeit, Stürze und Personenschäden', 'Trafik, iş, düşme ve bedensel zararlar'),
};

export const T = {
  areas: L('תחומי עיסוק', 'مجالات العمل', 'Practice areas', 'Leistungen', 'Çalışma alanları'),
  online: L('שירותים אונליין', 'خدمات أونلاين'),
  office: L('המשרד', 'المكتب', 'The office', 'Kanzlei', 'Ofis'),
  team: L('הצוות', 'الفريق', 'The team', 'Das Team', 'Ekip'),
  help: L('במה אפשר לעזור לכם?', 'كيف يمكننا مساعدتك؟', 'How can we help?', 'Wie können wir helfen?', 'Nasıl yardımcı olabiliriz?'),
  more: L('עוד על המשרד', 'المزيد عن المكتب', 'More about the office', 'Mehr über die Kanzlei', 'Ofis hakkında daha fazla'),
  portal: L('האזור האישי', 'المنطقة الشخصية', 'Client portal (Hebrew)', 'Kundenportal (Hebräisch)', 'Müşteri portalı (İbranice)'),
  render: L('הדמיה', 'تصوّر', 'Rendering', 'Visualisierung', 'Görsel'),
  renderNote: L('תמונות המשרד הן הדמיות של העיצוב החדש.', 'صور المكتب هي تصوّرات للتصميم الجديد.', 'The office pictures are renderings of the new design.', 'Die Bilder der neuen Kanzlei sind Visualisierungen.', 'Ofis görselleri yeni tasarımın çizimleridir.'),
};
export const GALLERY = [
  ['office', L('עמדת הקבלה', 'الاستقبال', 'Reception', 'Empfang', 'Resepsiyon')], ['office-main', L('חדר המנהל', 'غرفة المدير', 'Main office', 'Hauptbüro', 'Ana oda')],
  ['office-lounge', L('פינת ההמתנה', 'ركن الانتظار', 'Waiting area', 'Wartebereich', 'Bekleme alanı')], ['office-hall', L('החלל המרכזי', 'القاعة المركزية', 'Main hall', 'Zentraler Bereich', 'Ana salon')],
  ['office-second', L('משרד נוסף', 'مكتب إضافي', 'Second office', 'Zweites Büro', 'İkinci oda')],
];
// Hebrew only: the services people start with most often.
export const ONLINE = [['new-nii', 'קצבה מהביטוח הלאומי'], ['new-board', 'הכנה לוועדה רפואית'], ['new-injury', 'תאונה או רשלנות רפואית'], ['new-pay', 'כמה כסף מגיע לי מהעבודה'], ['new-company', 'פתיחת חברה'], ['new-rent', 'חוזה שכירות'], ['new-trans', 'תרגום ונוטריון'], ['new-insol', 'חובות ושיקום כלכלי'], ['services', 'כל השירותים']];
export const ONLINE_AR = [['new-nii', 'مخصّصات التأمين الوطني'], ['new-board', 'تحضير للجنة طبية'], ['new-injury', 'حادث أو إهمال طبي'], ['new-pay', 'كم أستحق من العمل'], ['new-company', 'فتح شركة'], ['new-rent', 'عقد إيجار'], ['new-trans', 'ترجمة وكاتب عدل'], ['new-insol', 'ديون وإعسار'], ['services', 'كل الخدمات']];

// What visitors say, in their own words. Each line opens the right form (Hebrew) or page. [text, form, area]
const S = [['new-pay', 'labor-law'], ['new-injury', 'torts'], ['new-nii', 'national-insurance'], ['new-trans', 'notary'], ['new-insol', 'insolvency']];
const SAID = {
  he: ['פיטרו אותי', 'נפצעתי בתאונה', 'דחו לי את הקצבה', 'צריך תרגום נוטריוני', 'יש לי חובות'],
  ar: ['فصلوني من العمل', 'أُصبت في حادث', 'رفضوا طلب المخصّص', 'أحتاج ترجمة مصدّقة', 'لديّ ديون'],
  en: ['I lost my job', 'I was injured', 'My benefit was refused', 'I need a certified translation', 'I am in debt'],
  de: ['Mir wurde gekündigt', 'Ich hatte einen Unfall', 'Mein Antrag wurde abgelehnt', 'Ich brauche eine beglaubigte Übersetzung', 'Ich habe Schulden'],
  tr: ['İşten çıkarıldım', 'Kazada yaralandım', 'Ödeneğim reddedildi', 'Noter onaylı çeviri gerekiyor', 'Borçlarım var'],
};
export const says = (lang) => SAID[lang].map((t, i) => [t, ...S[i]]);
export const GREET = {
  he: ['קרה משהו? ספרו לנו במילים שלכם', 'עורכי דין ונוטריון בברטעה מאז 1997. עורך דין קורא וחוזר אליכם.'],
  ar: ['حدث لك شيء؟ أخبرنا بكلماتك', 'محامون وكاتب عدل في برطعة منذ عام 1997. محامٍ يقرأ ويعود إليك.'],
  en: ['Something happened? Tell us in your own words', 'Lawyers and notary in Barta’a since 1997. A lawyer reads it and gets back to you.'],
  de: ['Etwas ist passiert? Erzählen Sie es uns', 'Rechtsanwälte und Notar in Barta’a seit 1997. Ein Anwalt liest es und meldet sich bei Ihnen.'],
  tr: ['Bir şey mi oldu? Bize kendi sözlerinizle anlatın', '1997’den beri Barta’a’da avukat ve noter. Bir avukat okur ve size döner.'],
};
// The example case that moves forward in the hero.
export const CASE = {
  he: ['כך זה מתקדם אצלנו', 'דוגמה', ['סיפרתם לנו מה קרה', 'צילמתם את המסמכים', 'עורך דין עובר על התיק', 'חוזרים אליכם עם תשובה'], 'עצירת התנועה', 'הפעלת התנועה'],
  ar: ['هكذا يتقدّم الأمر لدينا', 'مثال', ['أخبرتنا بما حدث', 'صوّرت المستندات', 'محامٍ يراجع الملف', 'نعود إليك بجواب'], 'إيقاف الحركة', 'تشغيل الحركة'],
  en: ['How it moves forward', 'Example', ['You tell us what happened', 'You photograph the documents', 'A lawyer goes through the file', 'We come back with an answer'], 'Stop motion', 'Play motion'],
  de: ['So geht es voran', 'Beispiel', ['Sie erzählen, was passiert ist', 'Sie fotografieren die Unterlagen', 'Ein Anwalt prüft die Akte', 'Wir melden uns mit einer Antwort'], 'Bewegung anhalten', 'Bewegung abspielen'],
  tr: ['Süreç nasıl ilerler', 'Örnek', ['Ne olduğunu anlatırsınız', 'Belgelerin fotoğrafını çekersiniz', 'Bir avukat dosyayı inceler', 'Size bir yanıtla döneriz'], 'Hareketi durdur', 'Hareketi oynat'],
};
export const sayChips = (lang, link) => `<ul class="says">${says(lang).map((x) => `<li><a href="${link(x)}" data-area="${x[2]}">${x[0]}</a></li>`).join('')}</ul>`;
// The founder greets visitors, with his own photo, above the example case.
export const caseDemo = (lang, src, m) => { const [h, ex, steps] = CASE[lang]; return `<div class="glass"><figure><img src="${src}" alt="${m.name[lang]}"><figcaption><b>${m.name[lang]}</b><small>${m.role[lang]}</small></figcaption></figure><div><p><b>${h}</b><small>${ex}</small></p><ol>${steps.map((t) => `<li><span>${t}</span></li>`).join('')}</ol></div></div>`; };
export const motionBtn = (lang) => `<button type="button" class="motion" hidden data-stop="${CASE[lang][3]}" data-play="${CASE[lang][4]}">${CASE[lang][3]}</button>`;

// The floating helper on wide screens. Phones already have the call and WhatsApp bar. [question, form, WhatsApp, phone]
const HELP = {
  he: ['איך אפשר לעזור?', 'למלא טופס קצר', 'לכתוב בוואטסאפ', 'להתקשר'], ar: ['كيف نساعدك؟', 'أسئلة قصيرة', 'اكتب في واتساب', 'اتصل بنا'],
  en: ['Can we help?', 'Answer a few questions', 'Write on WhatsApp', 'Call us'], de: ['Können wir helfen?', 'Kurze Fragen beantworten', 'Per WhatsApp schreiben', 'Anrufen'], tr: ['Yardımcı olalım mı?', 'Kısa soruları yanıtlayın', 'WhatsApp’tan yazın', 'Bizi arayın'],
};
export const helper = (lang, form, wa, tel) => { const [q, a, b, c] = HELP[lang]; return `<details class="help"><summary><svg viewBox="0 0 48 44" aria-hidden="true"><path class="bub" d="M8 4h32a5 5 0 0 1 5 5v19a5 5 0 0 1-5 5H23l-10 8v-8H8a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z"/><circle cx="14" cy="18.500" r="3"/><circle cx="24" cy="18.500" r="3"/><circle cx="34" cy="18.500" r="3"/></svg><span>${q}</span></summary><div><a href="${form}">${a}</a><a href="${wa}" target="_blank" rel="noopener">${b}</a><a href="${tel}">${c}</a></div></details>`; };

// Small moving pictures for the quick checks.
const art = (k, d) => `<svg class="art art-${k}" viewBox="0 0 200 130" aria-hidden="true">${d}</svg>`;
const coin = (x, y, i) => `<g class="up" style="--n:${i}"><ellipse class="r" cx="${x}" cy="${y + 5}" rx="22" ry="8"/><ellipse class="w" cx="${x}" cy="${y}" rx="22" ry="8"/></g>`;
export const ART = {
  pay: art('pay', `<path class="s" d="M10 118h180"/>${[0, 1].map((i) => coin(48, 108 - i * 13, i)).join('')}${[0, 1, 2, 3].map((i) => coin(100, 108 - i * 13, i + 1)).join('')}${[0, 1, 2, 3, 4, 5].map((i) => coin(152, 108 - i * 13, i + 2)).join('')}`),
  board: art('board', `<rect class="s" x="42" y="12" width="92" height="110" rx="9"/><rect class="r" x="68" y="4" width="40" height="17" rx="6"/>${[42, 66, 90].map((y, i) => `<g><rect class="w" x="54" y="${y - 8}" width="16" height="16" rx="4"/><path class="l tick" style="--n:${i * 3 + 1}" pathLength="1" d="M58 ${y}l3 4 6-8"/><path class="g" d="M80 ${y}h40"/></g>`).join('')}<g class="up" style="--n:10"><circle class="r" cx="146" cy="98" r="20"/><path class="wl" d="M146 88v20M136 98h20"/></g>`),
  company: art('company', `<path class="s" d="M10 118h180"/><g class="grow" style="--n:0"><rect class="s" x="36" y="62" width="42" height="56"/></g><g class="grow" style="--n:2"><rect class="r" x="82" y="18" width="50" height="100"/></g><g class="grow" style="--n:4"><rect class="s" x="136" y="46" width="38" height="72"/></g>${[32, 50, 68, 86].flatMap((y, a) => [92, 111].map((x, b) => `<rect class="w win" style="--n:${8 + a * 2 + b}" x="${x}" y="${y}" width="11" height="10" rx="1.500"/>`)).join('')}`),
  child: art('child', `<ellipse class="s" cx="100" cy="112" rx="62" ry="12"/><path class="l draw" pathLength="1" d="M100 110V42"/><g class="leaf" style="--n:6"><path class="r" d="M100 74C68 74 58 58 56 42c26 0 42 10 44 32z"/></g><g class="leaf" style="--n:9"><path class="r" d="M100 56c30 0 42-16 44-36-28 0-42 14-44 36z"/></g>`),
};
