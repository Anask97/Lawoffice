// Joins the content files into what build.mjs renders.
import { OFFICE as O, UI as U, AREAS as A, CHILD, CLIENT } from './content.mjs';
import { OFFICE_INTL, UI_INTL, SHORT, TRADE } from './intl.mjs';
import { DOCS } from './documents.mjs';
import { AVIATION } from './aviation.mjs';

export { CHILD, CLIENT };
export const LANGS = ['he', 'ar', 'en', 'de', 'tr'];
const mix = (a, b) => ({ ...a, ...b });
export const OFFICE = { ...O, name: OFFICE_INTL.name, town: mix(O.town, OFFICE_INTL.town), address: mix(O.address, OFFICE_INTL.address), hours: mix(O.hours, OFFICE_INTL.hours),
  team: O.team.map((m, i) => ({ name: mix(m.name, OFFICE_INTL.team[i].name), role: mix(m.role, OFFICE_INTL.team[i].role), bio: mix(m.bio, OFFICE_INTL.team[i].bio), initial: mix(Object.fromEntries(LANGS.map((l) => [l, m.lat])), m.initial), file: m.file })) };
export const UI = Object.fromEntries(LANGS.map((l) => [l, mix(U[l], UI_INTL[l])]));

const AREA_PHOTO = { 'work-accidents': 'work', 'road-accidents': 'road', 'national-insurance': 'papers', 'labor-law': 'work', 'insurance-claims': 'papers', 'inheritance-land': 'land', business: 'business' };
const old = A.map((a) => ({ ...a, photo: AREA_PHOTO[a.slug], ...Object.fromEntries(Object.entries(SHORT[a.slug]).map(([l, [label, short]]) => [l, { label, short }])) }));
export const AREAS = [...old.slice(0, 5), ...DOCS, old[5], old[6], ...TRADE, ...AVIATION];

const alt = (he, ar, en, de, tr) => ({ he, ar, en, de, tr });
export const PHOTOS = {
  hero: { file: 'hero.jpg', alt: alt('חתימה על מסמך', 'توقيع على مستند', 'Signing a document', 'Unterzeichnung eines Dokuments', 'Belge imzalama') },
  work: { file: 'work.jpg', alt: alt('עובדים באתר בנייה', 'عمّال في ورشة بناء', 'Workers on a construction site', 'Arbeiter auf einer Baustelle', 'İnşaat alanında işçiler') },
  road: { file: 'road.jpg', alt: alt('כביש', 'شارع', 'A road', 'Eine Straße', 'Bir yol') },
  notary: { file: 'hero.jpg', alt: alt('חתימה על מסמך', 'توقيع على مستند', 'Signing a document', 'Unterzeichnung eines Dokuments', 'Belge imzalama') },
  keys: { file: 'keys.jpg', alt: alt('מפתחות לדירה', 'مفاتيح بيت', 'House keys', 'Hausschlüssel', 'Ev anahtarları') },
  business: { file: 'business.jpg', alt: alt('לחיצת יד', 'مصافحة', 'A handshake', 'Ein Handschlag', 'El sıkışma') },
  port: { file: 'port.jpg', alt: alt('מכולות בנמל', 'حاويات في ميناء', 'Containers in a port', 'Container im Hafen', 'Limanda konteynerler') },
  plane: { file: 'plane.jpg', alt: alt('כנף מטוס מעל העננים', 'جناح طائرة فوق الغيوم', 'An aircraft wing above the clouds', 'Flugzeugflügel über den Wolken', 'Bulutların üzerinde uçak kanadı') },
  papers: { file: 'medical.jpg', alt: alt('סטטוסקופ', 'سماعة طبيب', 'A stethoscope', 'Ein Stethoskop', 'Stetoskop') },
  land: { file: 'land.jpg', alt: alt('שדה בשקיעה', 'حقل عند الغروب', 'A field at sunset', 'Ein Feld bei Sonnenuntergang', 'Gün batımında tarla') },
  child: { file: 'child.jpg', alt: alt('צעירים', 'شباب', 'Young people', 'Junge Menschen', 'Gençler') },
  tower: { file: 'tower.jpg', alt: alt('בנייני משרדים', 'أبراج مكاتب', 'Office towers', 'Bürotürme', 'Ofis kuleleri') },
  room: { file: 'room.jpg', alt: alt('ישיבת עבודה', 'اجتماع عمل', 'A meeting', 'Eine Besprechung', 'Bir toplantı') },
  talk: { file: 'talk.jpg', alt: alt('שיחה סביב שולחן', 'حديث حول طاولة', 'A talk around a table', 'Ein Gespräch am Tisch', 'Masada görüşme') },
  bills: { file: 'bills.jpg', alt: alt('מסמכים ומחשבון', 'مستندات وآلة حاسبة', 'Papers and a calculator', 'Papiere und Taschenrechner', 'Belgeler ve hesap makinesi') },
  lawyer: { file: 'lawyer.jpg', alt: alt('אדם בחליפה', 'شخص ببدلة', 'A person in a suit', 'Eine Person im Anzug', 'Takım elbiseli biri') },
  grow: { file: 'grow.jpg', alt: alt('נבט על מטבעות', 'نبتة على نقود', 'A seedling on coins', 'Ein Keimling auf Münzen', 'Paraların üzerinde fidan') },
  family: { file: 'family.jpg', alt: alt('משפחה בחוף בשקיעה', 'عائلة على الشاطئ عند الغروب', 'A family on a beach at sunset', 'Familie am Strand bei Sonnenuntergang', 'Gün batımında sahilde aile') },
  // A design rendering of the planned office, so it is always shown with its note.
  office: { file: 'office.jpg', note: alt('הדמיה של המשרד המתחדש', 'تصوّر تصميمي للمكتب المتجدد', 'Design rendering of the renewed office', 'Entwurfsvisualisierung der neuen Kanzlei', 'Yenilenen ofisin tasarım görseli'), alt: alt('עמדת הקבלה במשרד, הדמיה', 'استقبال المكتب، تصوّر', 'Office reception, rendering', 'Empfang der Kanzlei, Visualisierung', 'Ofis resepsiyonu, görsel') },
  about: { file: 'about.jpg', alt: alt('ארון ספרים', 'خزانة كتب', 'Bookshelves', 'Bücherregale', 'Kitaplık') },
};
