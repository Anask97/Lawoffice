// The launch version: what it says differently from the full site. Used only with: node src/build.mjs --launch
// Every text below must still exist in the site; the build stops when one no longer matches.
export const LAUNCH = process.argv.includes('--launch');
export const DOMAIN = (process.argv.find((a) => a.startsWith('--domain=')) || '').slice(9).replace(/\/+$/, '');
if (DOMAIN && !/^https:\/\/[a-z0-9.-]+$/.test(DOMAIN)) throw new Error('--domain must look like https://www.example.co.il');

const TEXT = [
  // home page
  ['<a href="#my">', '<a href="client-area.html">'], ['<span>התיקים שלי</span>', '<span>יש לי תיק</span>'],
  ['כשאין התאמה מיידית, מה שכתבתם נשלח ל־AI של Claude. אין צורך בשמות או בפרטים רפואיים.', 'החיפוש נעשה בדפדפן שלכם. מה שכתבתם לא נשלח לאף אחד.'],
  ['إذا لم نجد تطابقًا فوريًا، يُرسل ما كتبته إلى الذكاء الاصطناعي Claude. لا حاجة إلى أسماء أو تفاصيل طبية.', 'يجري البحث في متصفحك. ما كتبته لا يُرسل إلى أحد.'],
  ['If there is no immediate match, what you wrote is sent to the AI Claude. Names and medical details are not needed.', 'The search runs in your browser. What you wrote is not sent to anyone.'],
  ['Ohne direkten Treffer wird Ihr Text an die KI Claude gesendet. Namen und medizinische Angaben sind nicht nötig.', 'Die Suche läuft in Ihrem Browser. Ihr Text wird an niemanden gesendet.'],
  ['Hemen bir eşleşme bulunmazsa yazdıklarınız yapay zekâ Claude’a gönderilir. İsim ve sağlık bilgisi gerekmez.', 'Arama tarayıcınızda yapılır. Yazdıklarınız kimseye gönderilmez.'],
  ['מעלים מסמכים רפואיים, ואנחנו מסדרים אותם לתיק אחד. עורך דין אומר לכם אם להגיע לבד או איתו.', 'עונים על כמה שאלות, ועורך דין אומר לכם אם להגיע לבד או איתו. את המסמכים שולחים אחר כך.'],
  ['window.claude && claude.use ? await', 'false ? await'],
  // links to the client area
  ['<a href="index.html#my">האזור האישי</a>', '<a href="client-area.html">ללקוחות המשרד</a>'],
  // opening a company
  ['שמות, כתובת, מניות, בעלי מניות ודירקטורים. רואים מיד איך ייראה התקנון.', 'שמות, כתובת, מניות, בעלי מניות ודירקטורים. התשובות נשלחות למשרד בוואטסאפ.'],
  ['תעודת התאגדות, זכויות חתימה, בנק ורואה חשבון. הכול מסומן בתיק שלכם.', 'תעודת התאגדות, זכויות חתימה, בנק ורואה חשבון. אנחנו מעדכנים אתכם בכל שלב.'],
  ['אלה השדות שבטופס שלנו, באותו סדר.', 'את רוב הפרטים ממלאים בטופס. מספרי זהות מוסרים למשרד אחר כך.'],
  // careers and partners
  ['<a class="btn ghost" href="index.html#pro">לאזור השותפים</a>', ''], ['מעלים מסמך בלי פרטים מזהים ומקבלים הערות מעורך דין ותיק.', 'שולחים מסמך בלי פרטים מזהים ומקבלים הערות מעורך דין ותיק.'],
  // accessibility: features that this version does not have
  ['<li>הצילום המונחה מסתמך על ראייה. במקומו אפשר לבחור קובץ מהמכשיר, לשלוח לנו או להביא למשרד.</li>', ''], ['<li>חתימה בציור דורשת עכבר או אצבע. אפשר לסמן במקום זה חתימה בהקלדת השם.</li>', ''],
  ['<li>التصوير الموجَّه يعتمد على البصر. بدلًا منه يمكن اختيار ملف من الجهاز أو إرساله إلينا أو إحضاره إلى المكتب.</li>', ''], ['<li>التوقيع بالرسم يحتاج فأرة أو إصبعًا. يمكن بدلًا منه اختيار التوقيع بكتابة الاسم.</li>', ''],
  ['Guided photo capture relies on sight. You can choose a file, send it to us or bring it to the office instead.', 'Scanned documents from authorities cannot always be read by a screen reader. Ask us, and we will read or type them for you.'], ['<li>Drawing a signature needs a mouse or finger. You can choose to sign by typing your name.</li>', ''],
];
const hit = new Set();
export const launchText = (html) => TEXT.reduce((t, [a, b]) => { if (!t.includes(a)) return t; hit.add(a); return t.replaceAll(a, () => b); }, html);
export const unused = () => TEXT.map(([a]) => a).filter((a) => !hit.has(a));

// What this version really does with details. A lawyer at the office has to approve the wording before the site goes live.
export const LEGAL_LAUNCH = { 'privacy.html': {
  he: { d: 'מה קורה עם מה שאתם כותבים באתר, ואיך מבקשים לראות, לתקן או למחוק אותו.', b: [
    ['מי אחראי על המידע', 'משרד עו״ד מוניר כבהא, ברטעה. טלפון 04-6254104, דוא״ל Office@munirlegal.com. לכל בקשה בנושא פרטיות פונים לשם.'],
    ['האם חייבים למסור פרטים', 'לא. אין חובה בחוק למסור לנו פרטים, ואפשר לפנות גם בטלפון או במשרד. בלי טלפון לא נוכל לחזור אליכם, ובלי שאר הפרטים התשובה יכולה להיות חלקית.'],
    ['איך הפרטים מגיעים אלינו', 'האתר לא שולח ולא שומר אצלו את מה שמילאתם. בסוף הטופס נפתחת הודעה מוכנה בוואטסאפ. היא מגיעה למשרד רק אם לחצתם שם ״שליחה״. אפשר למחוק ממנה כל שורה לפני השליחה.'],
    ['מה לא לשלוח', 'בפנייה הראשונה אל תכתבו מספר זהות, סיסמאות, קודים או פרטי אשראי. מסמכים רפואיים ותעודות שולחים רק אחרי שהמשרד מבקש.'],
    ['למה אנחנו משתמשים בפרטים', 'כדי לבדוק את הפנייה, לחזור אליכם, ולטפל בעניין אם נסכם על כך. אנחנו לא מוכרים את המידע ולא משתמשים בו לפרסום.'],
    ['למי המידע עובר', ['ל־WhatsApp של חברת Meta, שדרכו עוברת ההודעה, לפי התנאים שלה.', 'לרשות או לגוף שאליו מוגש מסמך, אם ביקשתם שנטפל בעניין.', 'לחברה שמאחסנת את האתר ול־Google, שממנה נטענים הגופנים. הן מקבלות את כתובת הרשת של המכשיר, ולא את מה שכתבתם.']],
    ['מה נשמר במכשיר שלכם', 'התשובות בטפסים ובחישוב השכר נשמרות בדפדפן שלכם, כדי שלא תאבדו אותן. אפשר למחוק אותן בכפתור ״מחיקת התשובות מהמכשיר הזה״ שמופיע אחרי השליחה, או בהגדרות הדפדפן. במחשב משותף מחקו אותן בסיום. אין באתר עוגיות פרסום.'],
    ['כמה זמן', 'כל עוד המידע נדרש לטיפול ולחובות שחלות על המשרד בחוק. אפשר לבקש מחיקה, ונבדוק מה מותר לנו למחוק.'],
    ['הזכויות שלכם', 'אפשר לבקש לראות את המידע שעליכם, לתקן אותו או לבקש למחוק אותו. שלחו בקשה בדוא״ל או בטלפון, ונזהה אתכם לפני שנשיב. אפשר גם לפנות לרשות להגנת הפרטיות.']] },
  ar: { d: 'ماذا يحدث لما تكتبونه في الموقع، وكيف تطلبون رؤيته أو تصحيحه أو حذفه.', b: [
    ['من المسؤول عن المعلومات', 'مكتب المحامي منير كبها، برطعة. هاتف 04-6254104، بريد إلكتروني Office@munirlegal.com. كل طلب بخصوص الخصوصية يُوجَّه إلى هناك.'],
    ['هل يجب تسليم التفاصيل', 'لا. لا يوجد واجب قانوني لتسليمنا تفاصيل، ويمكن التوجّه أيضًا بالهاتف أو في المكتب. بدون هاتف لا نستطيع الرد عليكم، وبدون باقي التفاصيل قد يكون الجواب جزئيًا.'],
    ['كيف تصل إلينا التفاصيل', 'الموقع لا يرسل ولا يحفظ لديه ما عبّأتموه. في نهاية النموذج تُفتح رسالة جاهزة في واتساب. تصل إلى المكتب فقط إذا ضغطتم هناك «إرسال». يمكن حذف أي سطر منها قبل الإرسال.'],
    ['ما الذي لا ترسلونه', 'في التوجّه الأول لا تكتبوا رقم هوية أو كلمات مرور أو رموزًا أو تفاصيل بطاقة ائتمان. المستندات الطبية والهويات تُرسل فقط بعد أن يطلبها المكتب.'],
    ['لماذا نستعمل التفاصيل', 'لفحص توجّهكم والرد عليكم ومعالجة الموضوع إذا اتفقنا على ذلك. لا نبيع المعلومات ولا نستعملها للإعلانات.'],
    ['إلى من تنتقل المعلومات', ['إلى WhatsApp التابع لشركة Meta، الذي تمر عبره الرسالة بحسب شروطه.', 'إلى السلطة أو الجهة التي يُقدَّم إليها مستند، إذا طلبتم أن نعالج الموضوع.', 'إلى الشركة التي تستضيف الموقع وإلى Google التي تُحمَّل منها الخطوط. تستلمان عنوان الشبكة الخاص بالجهاز، وليس ما كتبتموه.']],
    ['ماذا يُحفظ في جهازكم', 'الأجوبة في النماذج وفي حساب الراتب تُحفظ في متصفحكم كي لا تفقدوها. يمكن حذفها بزر «حذف الأجوبة من هذا الجهاز» الذي يظهر بعد الإرسال، أو من إعدادات المتصفح. في حاسوب مشترك احذفوها عند الانتهاء. لا توجد في الموقع ملفات تعريف إعلانية.'],
    ['كم من الوقت', 'ما دامت المعلومات لازمة للمعالجة وللواجبات القانونية على المكتب. يمكن طلب الحذف، وسنفحص ما يُسمح لنا بحذفه.'],
    ['حقوقكم', 'يمكن أن تطلبوا رؤية المعلومات عنكم أو تصحيحها أو حذفها. أرسلوا طلبًا بالبريد أو بالهاتف، وسنتحقق من هويتكم قبل الرد. يمكن أيضًا التوجّه إلى سلطة حماية الخصوصية.']] },
  en: { d: 'What happens to what you write on this site, and how to see, correct or delete it.', b: [
    ['Who is responsible', 'Adv. Munir Kabha Law Office, Barta’a. Phone 04-6254104, email Office@munirlegal.com. Send any privacy request there.'],
    ['Do you have to give details', 'No. The law does not require you to give us details, and you can also call or visit. Without a phone number we cannot get back to you.'],
    ['How your details reach us', 'The site does not send or store what you entered. At the end of the questions a prepared WhatsApp message opens. It reaches the office only if you press send there, and you can delete any line first.'],
    ['What not to send', 'In your first message, do not include identity numbers, passwords, codes or card details. Send medical papers and identity documents only after the office asks.'],
    ['Why we use them', 'To look at your enquiry, get back to you, and handle the matter if we agree on it. We do not sell the information or use it for advertising.'],
    ['Who receives it', ['WhatsApp, a Meta service that carries the message under its own terms.', 'The authority or body a document is filed with, if you ask us to handle the matter.', 'The company that hosts the site, and Google, which supplies the fonts. They receive your device’s network address, not what you wrote.']],
    ['On your device', 'Some answers stay in your browser so you do not lose them. You can delete them in your browser settings. There are no advertising cookies.'],
    ['How long', 'As long as it is needed for the work and for the office’s legal duties. You can ask us to delete it, and we will check what we may delete.'],
    ['Your rights', 'You can ask to see, correct or delete information about you. We will verify who you are before we answer. You can also contact the Israeli Privacy Protection Authority.']] } } };
