// Privacy and accessibility pages. A lawyer at the office has to approve the wording before the site goes live.
// The facts here follow the code: change both together (server/ai.mjs, server/notify.mjs, server/store.mjs, assets/scan.js).
const DATE = { he: '30 בדצמבר 2026', ar: '30 كانون الأول 2026', en: '30 December 2026' };
export const LEGAL_NAV = { he: ['פרטיות', 'נגישות'], ar: ['الخصوصية', 'إتاحة الوصول'], en: ['Privacy', 'Accessibility'], de: ['Datenschutz (Englisch)', 'Barrierefreiheit (Englisch)'], tr: ['Gizlilik (İngilizce)', 'Erişilebilirlik (İngilizce)'] };
export const LEGAL = {
  'privacy.html': {
    he: { h: 'פרטיות', d: 'אילו פרטים האתר אוסף, למי הם עוברים ואיך מבקשים לראות, לתקן או למחוק אותם.', b: [
      ['מי אחראי על המידע', 'משרד עו״ד מוניר כבהא, ברטעה. טלפון 04-6254104, דוא״ל Office@munirlegal.com. לכל בקשה בנושא פרטיות פונים לשם.'],
      ['האם חייבים למסור פרטים', 'לא. אין חובה בחוק למסור לנו פרטים דרך האתר, ואפשר לפנות גם בטלפון או במשרד. בלי שם וטלפון לא נוכל לחזור אליכם, ובלי שאר הפרטים המסמך עלול להיות חלקי.'],
      ['מה אנחנו אוספים', ['מה שאתם ממלאים בטפסים וכותבים בהודעות.', 'קבצים וצילומים שאתם מעלים, כולל מסמכים רפואיים אם בחרתם לצרף אותם.', 'מועדים, מצב התיק ותשלומים.', 'ספירה כללית של כניסות לדפים ולחיצות על כפתורים, בלי שם ובלי מזהה.']],
      ['למה', 'כדי להכין את המסמך, לייעץ, לנהל את התיק ולחזור אליכם. אנחנו לא מוכרים את המידע ולא משתמשים בו לפרסום.'],
      ['למי המידע עובר', ['לחברה שמאחסנת את האתר.', 'ל־AI של Claude מחברת Anthropic בארצות הברית, רק אם סימנתם בטופס שאתם מסכימים. נשלחים הפרטים שמילאתם וכמה צילומים, בלי מספר הטלפון. Anthropic שומרת אותם עד 30 ימים, ובמקרים חריגים לפי תנאיה גם יותר.', 'לשירות ההודעות: מספר הטלפון ומשפט קצר, בלי פרטי התיק.', 'לחברת הסליקה, אם שילמתם בקישור.', 'לרשות או לגוף שאליו מוגש המסמך, כחלק מהטיפול שביקשתם.', 'ל־Google, שממנה נטענים גופני האתר. היא מקבלת את כתובת הרשת של המכשיר.']],
      ['חיפוש באתר', 'כשאין התאמה מיידית למה שכתבתם בתיבת החיפוש, הטקסט יכול להישלח ל־AI של Claude כדי למצוא שירות מתאים. אל תכתבו שם שמות או פרטים רפואיים. במקום שבו כתוב ״ספרו מה קרה״, הטקסט נשלח ל־AI רק אחרי שסימנתם הסכמה, כדי למלא את הטופס.'],
      ['תעודת זהות, דרכון ורישיון נהיגה', 'לכל אחד יש מקום משלו, בנפרד משאר הקבצים, ומה שמצורף שם לא נשלח ל־AI. מצרפים רק אם המשרד ביקש, ובלי הספח. אפשר להשחיר פרטים לפני השליחה, ואפשר להציג את התעודה במשרד. אל תצרפו תעודה כקובץ רגיל: קובץ רגיל יכול להישלח ל־AI אם הסכמתם.'],
      ['תלושי שכר', 'התלוש נפתח במכשיר שלכם. ב־PDF מספרים ארוכים, כמו תעודת זהות וחשבון בנק, מוסתרים לפני הקריאה. בתמונה מסתירים ידנית. רק אם סימנתם הסכמה, התמונה שמוצגת לכם נשלחת ל־AI. סיסמה של קובץ נעול לא נשמרת ולא נשלחת. אם פתחתם תיק, הקובץ המקורי נשמר בו.'],
      ['איך שומרים', 'התיקים והקבצים שנשלחו למשרד נשמרים מוצפנים. צוות המשרד נכנס עם סיסמה וקוד נוסף, וכל לקוח רואה רק את התיקים שלו. אין מערכת שמוגנת לגמרי, ולכן אל תשלחו סיסמאות או קודים.'],
      ['כמה זמן', 'כל עוד המידע נדרש לטיפול ולחובות שחלות על המשרד בחוק. אחרי שהתיק נסגר אפשר לבקש מחיקה, ונבדוק מה מותר לנו למחוק.'],
      ['מה נשמר במכשיר שלכם', 'טופס שהתחלתם למלא נשמר בדפדפן שלכם עד השליחה, כדי שלא תאבדו אותו. אחרי כניסה נשמרת עוגייה אחת שמזהה אתכם עד 30 ימים. אין באתר עוגיות פרסום. במחשב משותף לחצו ״יציאה״ בסיום.'],
      ['הזכויות שלכם', 'אפשר לבקש לראות את המידע שעליכם, לתקן אותו או לבקש למחוק אותו. שלחו בקשה בדוא״ל או בטלפון, ונזהה אתכם לפני שנשיב. אפשר גם לפנות לרשות להגנת הפרטיות.']] },
    ar: { h: 'الخصوصية', d: 'أي تفاصيل يجمعها الموقع، إلى من تنتقل، وكيف تطلبون رؤيتها أو تصحيحها أو حذفها.', b: [
      ['من المسؤول عن المعلومات', 'مكتب المحامي منير كبها، برطعة. هاتف 04-6254104، بريد إلكتروني Office@munirlegal.com. كل طلب بخصوص الخصوصية يُوجَّه إلى هناك.'],
      ['هل يجب تسليم التفاصيل', 'لا. لا يوجد واجب قانوني لتسليمنا تفاصيل عبر الموقع، ويمكن التوجّه أيضًا بالهاتف أو في المكتب. بدون اسم وهاتف لا نستطيع الرد عليكم، وبدون باقي التفاصيل قد يكون المستند جزئيًا.'],
      ['ماذا نجمع', ['ما تعبّئونه في النماذج وتكتبونه في الرسائل.', 'ملفات وصور ترفعونها، بما فيها مستندات طبية إذا اخترتم إرفاقها.', 'مواعيد وحالة الملف والدفعات.', 'عدًّا عامًا لزيارات الصفحات والضغط على الأزرار، بدون اسم وبدون معرّف.']],
      ['لماذا', 'لتحضير المستند وتقديم المشورة وإدارة الملف والرد عليكم. لا نبيع المعلومات ولا نستعملها للإعلانات.'],
      ['إلى من تنتقل المعلومات', ['إلى الشركة التي تستضيف الموقع.', 'إلى الـAI المسمى Claude من شركة Anthropic في الولايات المتحدة، فقط إذا وافقتم في النموذج. تُرسل التفاصيل التي عبّأتموها وبعض الصور، بدون رقم الهاتف. تحفظها Anthropic حتى 30 يومًا، وفي حالات استثنائية بحسب شروطها لمدة أطول.', 'إلى خدمة الرسائل: رقم الهاتف وجملة قصيرة، بدون تفاصيل الملف.', 'إلى شركة المقاصّة، إذا دفعتم عبر رابط.', 'إلى السلطة أو الجهة التي يُقدَّم إليها المستند، ضمن المعالجة التي طلبتموها.', 'إلى Google التي تُحمَّل منها خطوط الموقع. تستلم عنوان الشبكة الخاص بالجهاز.']],
      ['البحث في الموقع', 'في الصفحة العبرية، عندما لا يوجد تطابق فوري لما كتبتموه في خانة البحث، قد يُرسل النص إلى Claude لإيجاد خدمة مناسبة. لا تكتبوا هناك أسماء أو تفاصيل طبية. في المكان الذي كُتب فيه «احكوا ماذا حدث»، يُرسل النص إلى الـAI فقط بعد أن أشرتم إلى موافقتكم، لتعبئة النموذج.'],
      ['بطاقة الهوية وجواز السفر ورخصة القيادة', 'لكل وثيقة مكانها الخاص، منفصلة عن باقي الملفات، وما يُرفق هناك لا يُرسل إلى الـAI. ترفقونها فقط إذا طلب المكتب، وبدون الملحق. يمكن تظليل تفاصيل قبل الإرسال، ويمكن إبراز البطاقة في المكتب. لا ترفقوا بطاقة كملف عادي: الملف العادي قد يُرسل إلى الـAI إذا وافقتم.'],
      ['قسائم الراتب', 'تُفتح القسيمة على جهازكم. في ملف PDF تُغطّى الأرقام الطويلة، مثل رقم الهوية والحساب البنكي، قبل القراءة. في الصورة تغطّونها بأنفسكم. فقط إذا وافقتم، تُرسل الصورة المعروضة أمامكم إلى الـAI. كلمة سر الملف المقفل لا تُحفظ ولا تُرسل. إذا فتحتم ملفًا، تُحفظ فيه القسيمة الأصلية.'],
      ['كيف نحفظ', 'الملفات التي أُرسلت إلى المكتب تُحفظ مشفّرة. يدخل طاقم المكتب بكلمة مرور ورمز إضافي، وكل زبون يرى ملفاته فقط. لا يوجد نظام محمي تمامًا، لذلك لا ترسلوا كلمات مرور أو رموزًا.'],
      ['كم من الوقت', 'ما دامت المعلومات لازمة للمعالجة وللواجبات القانونية على المكتب. بعد إغلاق الملف يمكن طلب الحذف، وسنفحص ما يُسمح لنا بحذفه.'],
      ['ماذا يُحفظ في جهازكم', 'النموذج الذي بدأتم تعبئته يُحفظ في متصفحكم حتى الإرسال، كي لا تفقدوه. بعد الدخول يُحفظ ملف تعريف واحد يعرّفكم حتى 30 يومًا. لا توجد في الموقع ملفات تعريف إعلانية. في حاسوب مشترك اضغطوا «خروج» عند الانتهاء.'],
      ['حقوقكم', 'يمكن أن تطلبوا رؤية المعلومات عنكم أو تصحيحها أو حذفها. أرسلوا طلبًا بالبريد أو بالهاتف، وسنتحقق من هويتكم قبل الرد. يمكن أيضًا التوجّه إلى سلطة حماية الخصوصية.']] },
    en: { h: 'Privacy', d: 'What this site collects, who receives it, and how to see, correct or delete it.', b: [
      ['Who is responsible', 'Adv. Munir Kabha Law Office, Barta’a. Phone 04-6254104, email Office@munirlegal.com. Send any privacy request there.'],
      ['Do you have to give details', 'No. The law does not require you to give us details through this site, and you can also call or visit. Without a name and phone number we cannot get back to you.'],
      ['What we collect', ['What you enter in forms and messages.', 'Files and photos you upload.', 'Dates, case status and payments.', 'A general count of page visits and button clicks, with no name or identifier.']],
      ['Why', 'To prepare your document, advise you, manage your case and get back to you. We do not sell the information or use it for advertising.'],
      ['Who receives it', ['The company that hosts the site.', 'Claude, an AI service by Anthropic in the United States, only if you agreed in the form. Your answers and some photos are sent, without your phone number. Anthropic keeps them for up to 30 days, and in exceptional cases longer under its terms.', 'The text message service: your phone number and one short sentence, with no case details.', 'The payment company, if you pay through a link.', 'The authority or body the document is filed with, as part of the work you asked for.', 'Google, which supplies the site’s fonts and receives your device’s network address.']],
      ['How it is kept', 'Cases and files sent to the office are stored encrypted. Staff sign in with a password and a second code, and each client sees only their own cases.'],
      ['How long', 'As long as it is needed for the work and for the office’s legal duties. After a case closes you can ask us to delete it, and we will check what we may delete.'],
      ['On your device', 'A form you started stays in your browser until you send it. After you sign in, one cookie identifies you for up to 30 days. There are no advertising cookies.'],
      ['Your rights', 'You can ask to see, correct or delete information about you. We will verify who you are before we answer. You can also contact the Israeli Privacy Protection Authority.']] } },
  'accessibility.html': {
    he: { h: 'הצהרת נגישות', d: 'מה עשינו כדי שכולם יוכלו להשתמש באתר, מה עוד חסר ואיך מבקשים עזרה.', b: [
      ['מה עשינו', ['אפשר להשתמש באתר במקלדת בלבד, והמקום שבו אתם נמצאים מסומן.', 'לדפים יש כותרות, תוויות לשדות ותיאורים לתמונות, עבור קוראי מסך.', 'אפשר להגדיל את הטקסט, והאתר מתאים לטלפון.', 'הודעות שגיאה כתובות במילים ולא רק בצבע.', 'אפשר לעצור את התנועה בדף הבית. מי שביקש במכשיר פחות תנועה לא יראה אותה.']],
      ['לפי איזה תקן', 'בנינו את האתר במטרה לעמוד בתקן הישראלי 5568, ברמה AA. עוד לא נערכה בדיקה של מורשה נגישות, ולכן ייתכן שיש דברים שלא מצאנו.'],
      ['מה עוד לא נגיש', ['הצילום המונחה מסתמך על ראייה. במקומו אפשר לבחור קובץ מהמכשיר, לשלוח לנו או להביא למשרד.', 'חתימה בציור דורשת עכבר או אצבע. אפשר לסמן במקום זה חתימה בהקלדת השם.', 'מסמכים סרוקים שמגיעים מרשויות לא תמיד נקראים בקורא מסך. בקשו, ונקריא או נקליד אותם.']],
      ['הגעה למשרד', 'התקשרו לפני הפגישה וספרו מה נוח לכם. נתאם איתכם הגעה, או פגישה בטלפון או בווידאו.'],
      ['נתקלתם בבעיה?', 'כתבו באיזה דף ומה קרה: Office@munirlegal.com, טלפון 04-6254104 או וואטסאפ 050-5669505. אפשר גם למלא איתנו כל טופס בטלפון.']] },
    ar: { h: 'تصريح إتاحة الوصول', d: 'ماذا فعلنا ليستطيع الجميع استعمال الموقع، وما الذي ينقص، وكيف تطلبون المساعدة.', b: [
      ['ماذا فعلنا', ['يمكن استعمال الموقع بلوحة المفاتيح فقط، والمكان الذي أنتم فيه مُعلَّم.', 'في الصفحات عناوين وتسميات للحقول وأوصاف للصور، لقارئات الشاشة.', 'يمكن تكبير النص، والموقع مناسب للهاتف.', 'رسائل الخطأ مكتوبة بالكلمات وليس باللون فقط.', 'يمكن إيقاف الحركة في الصفحة الرئيسية. من طلب في جهازه حركة أقل لن يراها.']],
      ['بحسب أي معيار', 'بنينا الموقع بهدف استيفاء المعيار الإسرائيلي 5568 بمستوى AA. لم يُجرَ بعد فحص من قبل مختص مرخّص، لذلك قد توجد أمور لم نكتشفها.'],
      ['ما الذي ليس متاحًا بعد', ['التصوير الموجَّه يعتمد على البصر. بدلًا منه يمكن اختيار ملف من الجهاز أو إرساله إلينا أو إحضاره إلى المكتب.', 'التوقيع بالرسم يحتاج فأرة أو إصبعًا. يمكن بدلًا منه اختيار التوقيع بكتابة الاسم.', 'المستندات الممسوحة من السلطات لا تُقرأ دائمًا بقارئ الشاشة. اطلبوا، ونقرؤها لكم أو نطبعها.']],
      ['الوصول إلى المكتب', 'اتصلوا قبل اللقاء وأخبرونا بما يناسبكم. ننسّق معكم الوصول، أو لقاءً بالهاتف أو بالفيديو.'],
      ['واجهتم مشكلة؟', 'اكتبوا في أي صفحة وماذا حدث: Office@munirlegal.com، هاتف 04-6254104 أو واتساب 050-5669505. يمكن أيضًا تعبئة كل نموذج معنا بالهاتف.']] },
    en: { h: 'Accessibility', d: 'What we did so everyone can use this site, what is still missing, and how to get help.', b: [
      ['What we did', ['The site works with a keyboard alone, and your position is marked.', 'Pages have headings, field labels and image descriptions for screen readers.', 'Text can be enlarged, and the site fits a phone.', 'Errors are written in words, not only in colour.', 'Movement on the home page can be stopped, and is off if your device asks for less motion.']],
      ['Standard', 'We built the site aiming for Israeli Standard 5568, level AA. It has not yet been checked by a licensed accessibility expert, so there may be problems we have not found.'],
      ['Still missing', ['Guided photo capture relies on sight. You can choose a file, send it to us or bring it to the office instead.', 'Drawing a signature needs a mouse or finger. You can choose to sign by typing your name.']],
      ['Visiting', 'Call before the meeting and tell us what you need. We can also meet by phone or video.'],
      ['Found a problem?', 'Tell us which page and what happened: Office@munirlegal.com, phone 04-6254104 or WhatsApp 050-5669505.']] } },
};
export const updated = (lang) => ({ he: 'עודכן ב־', ar: 'حُدّث في ', en: 'Updated ' })[lang] + DATE[lang];
