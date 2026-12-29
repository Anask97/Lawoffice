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
  portal: L('האזור האישי', 'المنطقة الشخصية (بالعبرية)', 'Client portal (Hebrew)', 'Kundenportal (Hebräisch)', 'Müşteri portalı (İbranice)'),
  render: L('הדמיה', 'تصوّر', 'Rendering', 'Visualisierung', 'Görsel'),
  renderNote: L('התמונות הן הדמיות של המשרד המתחדש.', 'الصور هي تصوّرات للمكتب المتجدد.', 'The pictures are design renderings of the renewed office.', 'Die Bilder sind Visualisierungen der neuen Kanzlei.', 'Görseller yenilenen ofisin tasarımlarıdır.'),
};
export const GALLERY = [
  ['office', L('עמדת הקבלה', 'الاستقبال', 'Reception', 'Empfang', 'Resepsiyon')], ['office-main', L('חדר המנהל', 'غرفة المدير', 'Main office', 'Hauptbüro', 'Ana oda')],
  ['office-lounge', L('פינת ההמתנה', 'ركن الانتظار', 'Waiting area', 'Wartebereich', 'Bekleme alanı')], ['office-hall', L('החלל המרכזי', 'القاعة المركزية', 'Main hall', 'Zentraler Bereich', 'Ana salon')],
  ['office-second', L('משרד נוסף', 'مكتب إضافي', 'Second office', 'Zweites Büro', 'İkinci oda')],
];
// Hebrew only: the services people start with most often.
export const ONLINE = [['new-nii', 'קצבה מהביטוח הלאומי'], ['new-board', 'הכנה לוועדה רפואית'], ['new-injury', 'תאונה או רשלנות רפואית'], ['new-pay', 'כמה כסף מגיע לי מהעבודה'], ['new-company', 'פתיחת חברה'], ['new-rent', 'חוזה שכירות'], ['new-trans', 'תרגום ונוטריון'], ['new-insol', 'חובות ושיקום כלכלי'], ['services', 'כל השירותים']];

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
export const sayChips = (lang, link) => `<ul class="says">${says(lang).map((x) => `<li><a href="${link(x)}">${x[0]}</a></li>`).join('')}</ul>`;
export const caseDemo = (lang) => { const [h, ex, steps] = CASE[lang]; return `<div class="glass"><p><b>${h}</b><small>${ex}</small></p><ol>${steps.map((t) => `<li><span>${t}</span></li>`).join('')}</ol></div>`; };
export const motionBtn = (lang) => `<button type="button" class="motion" hidden data-stop="${CASE[lang][3]}" data-play="${CASE[lang][4]}">${CASE[lang][3]}</button>`;
