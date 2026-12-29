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
