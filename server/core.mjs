// The service catalogue and case rules, taken from the same files the page uses, so the two can never disagree.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const part = (f) => readFileSync(join(ROOT, 'assets', f), 'utf8');
const page = part('portal.js').replace('/*PLANS*/', () => part('plans.js')).replace('/*FLOW*/', () => part('flow.js'));
const src = page.slice(page.indexOf('{\n') + 2, page.indexOf('/* storage */'));
export const core = new Function(`"use strict"; const SRV = 'rules'; let prices = {};\n${src}\nreturn { svc, move, SERVICES, DEFAULTS, CAP, RULES, CHECK, TEST, TELLP, tellIn, TELLS, facts, isId, SLIPQ, SLIPP, skeleton, opening, sumOf, fixed, priceOf, OPEN, setPrices: (p) => { prices = p; } };`)();
const { svc, SERVICES, CAP } = core;

const no = (say) => { throw { say, code: 400 }; };
const str = (x, n) => String(x ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const real = (d) => /^(19|20)\d\d-\d\d-\d\d$/.test(d) && !isNaN(new Date(d + 'T12:00Z')) && new Date(d + 'T12:00Z').toISOString().slice(0, 10) === d;
function one(type, x, f = {}) {
  const s = str(x, type === 'area' ? 8000 : 300); if (!s) return '';
  if (Array.isArray(type)) return type.includes(s) ? s : no(`תשובה לא מוכרת: ${f.l}`);
  if (type === 'date') return real(s) ? s : no(`התאריך לא תקין: ${f.l}`);
  if (type === 'number') { const n = Number(s); return Number.isFinite(n) && Math.abs(n) < 1e12 && n >= (f.min ?? 0) && (!f.max || n <= f.max) ? s : no(`המספר לא תקין: ${f.l}`); }
  if (type === 'tel') return /^\+?[\d\s\-()]{8,20}$/.test(s) ? s : no('מספר הטלפון לא תקין.');
  return s;
}
// Only known fields, known answers and sane sizes ever reach storage or a prompt.
export function clean(id, raw = {}) {
  const s = SERVICES.find((x) => x.id === id); if (!s) no('השירות לא נמצא.');
  const v = {};
  for (const f of s.fields) {
    const x = raw[f.k];
    if (['file', 'slip', 'sign'].includes(f.type)) continue;
    if (f.type === 'pick') v[f.k] = one(f.opts, x, f);
    else if (f.type === 'multi') v[f.k] = [...new Set((Array.isArray(x) ? x : []).map(String))].filter((o) => f.opts.includes(o));
    else if (f.type === 'rows') v[f.k] = (Array.isArray(x) ? x : []).slice(0, 30).map((r) => Object.fromEntries(f.cols.map(([k, l, t]) => [k, one(t, r?.[k], { l })]))).filter((r) => f.cols.some(([k, , t]) => !Array.isArray(t) && r[k]));
    else v[f.k] = one(f.type, x, f);
    if (f.req && (Array.isArray(v[f.k]) ? !v[f.k].length : !v[f.k])) no(`חסר פרט: ${f.l}`);
    if (!v[f.k]) delete v[f.k];
  }
  return v;
}
export function compute(id, data, files) {
  const s = svc(id), bad = s.check?.({ ...data, _img: files }); if (bad) no(bad);
  return { instant: s.instant(data).map(String), ...(s.money ? { money: s.money(data) } : {}) };
}
export function cleanPrices(p = {}) {
  const r = {};
  for (const s of SERVICES) if (!s.pro && p[s.id]) { const fee = Number(p[s.id].fee) || 0, d = core.DEFAULTS[s.id] || {}; r[s.id] = { exp: d.exp || 0, ...(d.what ? { what: d.what } : {}), fee: Math.max(0, Math.min(fee, CAP[s.id] || 1e7)) }; }
  return r;
}
// A client never receives the full draft before a lawyer approved it, nor anything the office wrote for itself.
export function forClient(c) {
  const { draft, summary, flags, who, due, notes, back, paid, ...x } = c;
  if (c.status === 'done') x.draft = draft; else if (draft && !['sent', 'closed'].includes(c.status)) x.draft = c.byAi ? core.opening(draft) : '';
  if (paid) x.paid = { at: paid.at, sum: paid.sum };
  return x;
}
