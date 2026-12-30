# אתר משרד עו״ד מוניר כבהא

אתר סטטי בחמש שפות: עברית בשורש (`/`), ואז `/ar/` `/en/` `/de/` `/tr/`.

- הטקסט נמצא ב־`src/content.mjs`, `src/intl.mjs` (ממשק, חברות ויבוא) ו־`src/documents.mjs` (נוטריון ושכירות) (שורות עם `TODO` דורשות פרט אמיתי מהמשרד).
- בנייה: `node src/build.mjs` — מייצר את כל קבצי ה־HTML.
- עיצוב: `assets/style.css`, שאלון ווואטסאפ: `assets/app.js`.
- טפסים לא שומרים מידע באתר; הכול נשלח כהודעת וואטסאפ מוכנה ל־050-566-9505.
- תמונות: `assets/img/`, מקורות ורישיונות ב־`assets/img/CREDITS.md`. ה־CSS מוטמע בכל דף בזמן הבנייה.
- אחסון: אפשר לגרור את התיקייה ל־Netlify Drop או לחבר את המאגר ל־Cloudflare Pages.

## Launch version

`node src/build.mjs --launch --domain=https://www.example.com` writes a ready-to-upload site to `launch/` (ignored by git). Upload the contents of that folder to any static host.

- Same pages and forms, without the client area, payment, uploads and AI. A form ends in a prepared WhatsApp message to the office; nothing reaches the office until the visitor presses send there.
- `assets/lite.js` holds the form screens and the message, `src/launch.mjs` the wording that differs. The build stops if a replaced sentence no longer exists in the source.
- `--domain` adds canonical links, language alternates, sharing tags, breadcrumbs, `sitemap.xml` and `robots.txt` (`src/seo.mjs`). Without it the site works, but search engines get less.
- The full version is still built by `node src/build.mjs` and needs the server.

## Client portal (pilot)

`assets/portal.js` is inlined into the Hebrew home page: service forms, an instant rule-based answer, a partly blurred AI preview, demo payment, lawyer review and case tracking.
The page shows only the opening of a draft; the blurred lines are filler. The pilot has no server, so the stored case still holds the full draft. A production server must withhold it until a lawyer approves.
The lawyer desk edits drafts, sends a fee with itemised expenses, sets fixed prices (shown only inside a case, never on the public site), and records the recommendation for a medical committee.
Fees in disability claims are capped by law, so the committee service accepts only an opening fee, up to `CAP`. Check the amount every January.
In the Claude preview, cases live in the preview database and drafts come from Claude. On any other host, cases stay in the visitor's browser and no AI draft is made.
Not for real clients or real medical documents yet: there is no login separating clients from the office, and payment is a demonstration button. Production needs a server with accounts, storage, an AI key and a clearing provider.

National Insurance: cases for a medical committee or child savings carry a representation checklist. The lawyer works in the official representatives' system with a smart card; the site never asks for a client's password or code.
Translations: the notary certifies Hebrew, Arabic, English and German. Turkish goes to an outside translator who makes a declaration.

## Guides

`src/articles.mjs` holds the Hebrew and Arabic guides, each with its source link and the date it was checked. When `OFFICE.domain` is set, the build also writes canonical and hreflang links, `sitemap.xml` and `robots.txt`.

Money check (`RATE` and `money()` in `assets/portal.js`): estimates severance, notice, leave, convalescence, overtime, pension deposits and minimum wage. The figures are for 2026. Review `RATE` every January, and have the office confirm the figures marked there as coming from press sources. The site must not advise on withdrawing or keeping pension savings: that needs a pension adviser licence.

## Forms, documents, partners and successes

- `assets/plans.js`: the steps and guidance of every form, required documents, the visible opening of each document, office tasks after filing, and default prices before VAT (`DEFAULTS`). `assets/views.js`: files, forms, client area, office desk and partner area. The build places both inside `assets/portal.js`.
- The company form follows the screens of the Registrar's online form. Its registration fee in `DEFAULTS.company` and on `open-company.html` is for 2026; check it, and `VAT`, every January.
- Prices are shown only inside a case. The Bar's advertising rules do not allow a reference to fees in public text offering a service.
- Uploaded files are kept in the preview's asset store, or in the visitor's browser elsewhere. Sample files only: the pilot has no login that separates clients from each other.
- `src/pages.mjs`: Hebrew pages for opening a company, careers and partner lawyers (`ROLES`: the office confirms which roles are open), and successes. `src/wins.mjs`: the successes. While the list is empty the page is not linked publicly and is marked noindex. Add only real cases with the client's written consent.
- Partner lawyers: the office checks the licence by hand. Fees are shared only between lawyers and only by express agreement (Bar Association Law s. 58, ethics rule 30); the rules set no percentage.
- Team portraits: add `assets/img/team-munir.jpg` and `assets/img/team-anas.jpg` and rebuild; the initials are replaced. The office was founded in 1997, so texts say "since 1997" and need no yearly update.
- `src/aviation.mjs`: flights and aviation, in five languages. Passenger rights come from the 2012 Aviation Services Law; recheck when it changes.
- `src/shell.mjs`: menu groups, home page tiles and the office gallery. The office confirmed on 30 December 2026 that the renovation is finished and the office looks as in the pictures.
- `src/practice.mjs`: torts, medical malpractice, insolvency and the National Insurance benefits list, checked in December 2026. `INSOL` in `assets/plans.js` and the same figure in `src/practice.mjs` are the 2026 insolvency threshold; check them every January.
- Motion: CSS under "Motion" in `assets/style.css`, and the last block of `assets/app.js`. It is off when the visitor's device asks for less motion, and the home page has a stop button. What visitors say (`SAID`), the greeting and the example case are in `src/shell.mjs`.
- The founder's card in the hero, the floating helper and the moving pictures of the quick checks are also in `src/shell.mjs` (`caseDemo`, `helper`, `ART`).
- "Tell us" box: `src/ask.mjs` holds the texts and matching words for Arabic, English, German and Turkish; `assets/app.js` matches them and opens the questionnaire. Hebrew uses `WORDS` in `assets/portal.js`.
- Files: up to 20 per choice, in forms and in the case (`addFiles`, `sendFiles` in `assets/views.js`). The AI gets only the first five pictures of a form, with consent.
- Guided scanner: `assets/scan.js`. Identity card (front, back only if the office asked, never the appendix) or document pages, with checks for light, glare, position and sharpness, and hiding of details. In the artifact it needs the `camera` capability. Pilot: sample cards only.

## Client area, office and server

- `assets/flow.js`: the only place where a case changes state. The page (pilot) and the server run the same rules.
- `assets/desk.js`: the office dashboard. `assets/server.js`: the page's side of sign-in and storage when the real server runs.
- `assets/arabic.js`, `assets/ar.json`: the client area in Arabic. Screens are written in Hebrew and shown through the dictionary; stored answers and documents stay in Hebrew. Add a line to `ar.json` for every new client text.
- `src/legal.mjs`: privacy and accessibility pages. **A lawyer must approve them.** Change them together with the code they describe.
- `server/`: see `server/README.md`. Without it the site is a pilot and must not receive real client details.

## Successes and the case blog

Texts live in `src/cases.mjs` (`WINS`) and `src/posts.mjs` (`POSTS`) and are published only once that file exists. Before approval they stay in `src/cases.draft.mjs`, which git ignores because this repository is public. See them with `node src/build.mjs --preview`, which writes to `preview/`. After a lawyer approves: rename the file to `cases.mjs`, build and commit. No names, case numbers, exact dates or fees.

## Payslips, salary and identity documents

- `assets/slip.js`: opens payslips on the visitor's device with Mozilla PDF.js 4.10.38 (`assets/pdf/`, Apache 2.0), covers numbers of eight digits or more, asks for the password of a locked file without keeping it, and sends only the covered picture to the AI after consent. What the AI may return is listed once, in `SLIPQ` in `assets/flow.js`, for the page and the server.
- Salary page `#salary`: gross to net on the device. Review `TAX` in `assets/slip.js` every January (tax steps, credit point, National Insurance and health rates, pension cap).
- Identity card, passport and driving licence have their own places (`IDS`, `isId` in `assets/flow.js`) and are never passed to the AI, in the page or on the server.
- `src/questions.mjs`: questions and answers for `faq.html`, with the official source of each group (`SRC`). `STATS` in `src/cases.mjs`: totals from the office's case system; change them together with `UPDATED`.
- `src/posts.mjs`: the articles (`short` is the summary box, `T()` a table, `keep` the checklist). `src/posts-qa.mjs`: three questions under each article.

## Official figures and dates

`src/facts.mjs` is the register behind `data.html` (Hebrew and Arabic) and the figures box on ten practice pages. Every row was read at the linked official source on 30 December 2026. No estimates, and no figures taken only from other firms' sites.

Refresh calendar (check the official source, change the figure and its year together, rebuild):

- **1 January**: National Insurance amounts (`facts.mjs`, `CAP` in `portal.js`), insolvency threshold (`facts.mjs`, `INSOL` in `plans.js`, `practice.mjs`), flight compensation, notary tariff, company fee and `VAT` (`DEFAULTS` in `plans.js`, `pages.mjs`), `TAX` in `slip.js`, `RATE` in `portal.js`. The notary tariff here is already the one for 2027; the other amounts are for 2026.
- **16 January**: purchase tax steps (frozen until the end of 2027).
- **1 April**: minimum wage (`facts.mjs`, `RATE`) and the nursing income test.
- **July and August**: convalescence pay (`RATE`) and nursing cash amounts.

Left out until the office confirms them: the ceiling for pain and suffering in road accidents, contractor classification amounts, the October 2026 ruling on travel agency fees, and the Bar's updated opinion on AI (60/24), whose full text was not read.
