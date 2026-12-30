// Office successes and case articles. The texts live in src/cases.mjs once a lawyer has approved them.
// Until then they stay in src/cases.draft.mjs, which git ignores, and are seen only with: node src/build.mjs --preview
import { existsSync } from 'node:fs';
export const PREVIEW = process.argv.includes('--preview');
const file = new URL(PREVIEW ? './cases.draft.mjs' : './cases.mjs', import.meta.url);
const cases = existsSync(file) ? await import(file) : { WINS: [], POSTS: [] };
export const WINS = cases.WINS.filter((w) => !w.hold);
export const UPDATED = cases.UPDATED || '';
export const STATS = cases.STATS;
export const POSTS = cases.POSTS.filter((p) => !p.hold);
export const WIN_AREAS = [['road', 'תאונות דרכים', 'road'], ['work', 'תאונות עבודה ונזקי גוף', 'work'], ['nii', 'ביטוח לאומי', 'clinic'], ['job', 'דיני עבודה', 'about'], ['debt', 'ערבויות וחובות', 'bills']];
