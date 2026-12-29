# אתר משרד עו״ד מוניר כבהא

אתר סטטי בחמש שפות: עברית בשורש (`/`), ואז `/ar/` `/en/` `/de/` `/tr/`.

- הטקסט נמצא ב־`src/content.mjs`, `src/intl.mjs` (ממשק, חברות ויבוא) ו־`src/documents.mjs` (נוטריון ושכירות) (שורות עם `TODO` דורשות פרט אמיתי מהמשרד).
- בנייה: `node src/build.mjs` — מייצר את כל קבצי ה־HTML.
- עיצוב: `assets/style.css`, שאלון ווואטסאפ: `assets/app.js`.
- טפסים לא שומרים מידע באתר; הכול נשלח כהודעת וואטסאפ מוכנה ל־050-566-9505.
- תמונות: `assets/img/`, מקורות ורישיונות ב־`assets/img/CREDITS.md`. ה־CSS מוטמע בכל דף בזמן הבנייה.
- אחסון: אפשר לגרור את התיקייה ל־Netlify Drop או לחבר את המאגר ל־Cloudflare Pages.

## Client portal (pilot)

`assets/portal.js` is inlined into the Hebrew home page: nine service forms, an instant rule-based answer, an AI draft, a lawyer desk (edit, request details, set an amount, approve) and case tracking.
In the Claude preview, cases live in the preview database and drafts come from Claude. On any other host, cases stay in the visitor's browser and no AI draft is made.
Not for real clients yet: there is no login separating clients from the office, and payment is a demonstration button. Production needs a server with accounts, storage, an AI key and a clearing provider.

## Guides

`src/articles.mjs` holds the Hebrew and Arabic guides, each with its source link and the date it was checked. When `OFFICE.domain` is set, the build also writes canonical and hreflang links, `sitemap.xml` and `robots.txt`.
