/* Arabic view of the client area. The screens are written once, in Hebrew; here their text is shown in Arabic.
   Stored answers and the documents themselves stay in Hebrew, because the office and the authorities work with them. */
const AR = /*DICT*/, KEEP = 'pre, textarea, script';
const squash = (s) => s.replace(/\s+/g, ' ').trim(), HEB = /[\u05d0-\u05ea]/, seenAr = new Map();
const TPLS = Object.entries(AR).filter(([k]) => k.includes('{}') && k.replace(/[^\u05d0-\u05ea]/g, '').length > 1).sort((a, b) => b[0].length - a[0].length)
  .map(([k, v]) => [new RegExp('^' + k.split('{}').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.*?)') + '$'), v]);
const STARTS = TPLS.filter(([r]) => /[.?!]\$$/.test(r.source)).map(([r, v]) => [new RegExp(r.source.slice(0, -1) + ' (.+)$'), v]);
const MONTHS = { ינואר: 'كانون الثاني', פברואר: 'شباط', מרץ: 'آذار', אפריל: 'نيسان', מאי: 'أيار', יוני: 'حزيران', יולי: 'تموز', אוגוסט: 'آب', ספטמבר: 'أيلول', אוקטובר: 'تشرين الأول', נובמבר: 'تشرين الثاني', דצמבר: 'كانون الأول' };
const fill = (v, m) => { let i = 1; return v.replace(/\{\}/g, () => toAr(m[i++])); };
// Joins neighbouring pieces back together when the dictionary knows them as one text.
function pieces(s, sep, glue, joined) {
  const p = s.split(sep), q = []; if (p.length < 2) return null;
  for (let i = 0; i < p.length;) {
    let n = Math.min(4, p.length - i), x = '';
    for (; n > 1; n--) { const y = p.slice(i, i + n).join(glue), l = y.match(/^(.+?, .+?): (.*)$/); if (AR[y]) { x = AR[y]; break; } if (l && AR[l[1]]) { x = AR[l[1]] + ': ' + toAr(l[2]); break; } }
    q.push(x || toAr(p[i])); i += n;
  }
  return q.length < p.length || q.some((x, i) => x !== p[i]) ? q.join(joined) : null;
}
function toAr(raw) {
  const s = squash(raw); if (!HEB.test(s)) return s; if (AR[s]) return AR[s]; if (seenAr.has(s)) return seenAr.get(s);
  const find = () => {
    if (/^\(.*\)$/.test(s)) return ' (' + toAr(s.slice(1, -1)) + ')';
    if (/[.:]$/.test(s) && AR[s.slice(0, -1)]) return AR[s.slice(0, -1)] + s.slice(-1);
    const day = s.match(/^(.*\d) ב([\u05d0-\u05ea]+)(.*)$/); if (day && MONTHS[day[2]]) return toAr(day[1]) + ' ' + MONTHS[day[2]] + day[3];
    for (const [re, v] of TPLS) { const m = s.match(re); if (m) return fill(v, m); }
    for (const [re, v] of STARTS) { const m = s.match(re); if (m) return fill(v, m) + ' ' + toAr(m[m.length - 1]); }
    return pieces(s, /(?<=[.?!]) /, ' ', ' ') ?? pieces(s, ', ', ', ', '، ') ?? pieces(s, ': ', ': ', ': ') ?? pieces(s, / (?=\()/, ' ', ' ') ?? s;
  };
  const out = find(); if (seenAr.size > 3000) seenAr.clear(); seenAr.set(s, out); return out;
}
const swap = (n) => { const t = n.data; if (!HEB.test(t) || n.parentElement?.closest(KEEP)) return; const x = toAr(t); if (x !== squash(t)) n.data = t.match(/^\s*/)[0] + x + t.match(/\s*$/)[0]; };
function showAr(el) {
  if (el.nodeType === 3) return swap(el); if (el.nodeType !== 1) return;
  for (const o of el.matches('option') ? [el] : el.querySelectorAll('option')) if (!o.hasAttribute('value')) o.setAttribute('value', o.value);
  for (const e of [el, ...el.querySelectorAll('[placeholder],[aria-label],[title],[alt]')]) for (const a of ['placeholder', 'aria-label', 'title', 'alt']) { const v = e.getAttribute(a); if (v && HEB.test(v)) e.setAttribute(a, toAr(v)); }
  const w = document.createTreeWalker(el, 4); while (w.nextNode()) swap(w.currentNode);
}
new MutationObserver((L) => { for (const m of L) if ((m.target.nodeType === 1 ? m.target : m.target.parentElement)?.closest('#app, dialog') || m.target === document.body) { if (m.type === 'characterData') swap(m.target); for (const n of m.addedNodes) if (m.target !== document.body || n.nodeName === 'DIALOG') showAr(n); } }).observe(document.body, { subtree: true, childList: true, characterData: true });
const ask0 = window.confirm; window.confirm = (t) => ask0.call(window, toAr(t));
// The office's own screens and the area for lawyers are in Hebrew only.
const hebrewOnly = () => { if (/^#(desk|pro|new-(job|lawyer|review|refer))/.test(location.hash)) location.replace('../index.html' + location.hash); };
addEventListener('hashchange', hebrewOnly); hebrewOnly(); showAr(app);
