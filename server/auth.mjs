// Office sign-in: a password (scrypt) and a six-digit code from an authenticator app (RFC 6238).
import { scrypt, randomBytes, timingSafeEqual, createHmac } from 'node:crypto';
import { promisify } from 'node:util';
const kdf = promisify(scrypt), OPT = { N: 32768, r: 8, p: 1, maxmem: 96 * 1024 * 1024 };
export async function hash(pass) { const s = randomBytes(16); return s.toString('hex') + ':' + (await kdf(pass.normalize('NFKC'), s, 32, OPT)).toString('hex'); }
export async function verify(pass, saved) { const [s, h] = (saved || '00'.repeat(16) + ':' + '00'.repeat(32)).split(':'), x = await kdf(String(pass).normalize('NFKC'), Buffer.from(s, 'hex'), 32, OPT); return timingSafeEqual(x, Buffer.from(h, 'hex')) && !!saved; }
export function totp(secret, step) { const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(step)); const h = createHmac('sha1', secret).update(b).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0'); }
// Returns the time step that matched, so the same code cannot be used twice.
export function match(secret, code, last) { const now = Math.floor(Date.now() / 30000); for (const s of [now, now - 1, now + 1]) if (s > last && /^\d{6}$/.test(code) && timingSafeEqual(Buffer.from(totp(secret, s)), Buffer.from(code))) return s; return 0; }
export const base32 = (b) => { let bits = '', o = ''; for (const x of b) bits += x.toString(2).padStart(8, '0'); for (let i = 0; i < bits.length; i += 5) o += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]; return o; };
