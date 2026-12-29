// Office accounts. Run on the server itself:
//   node server/user.mjs add <login> <lawyer|staff> "<full name>"     node server/user.mjs reset <login>
//   node server/user.mjs off <login>     node server/user.mjs list     node server/user.mjs log
import { randomBytes } from 'node:crypto';
import { open } from './store.mjs';
import { hash, base32 } from './auth.mjs';
const [cmd, login, role, ...rest] = process.argv.slice(2), S = open(process.env.DATA_DIR || 'data', process.env.DATA_KEY);
async function secrets() { const pass = randomBytes(12).toString('base64url'), key = randomBytes(20); return { pass, key, h: await hash(pass) }; }
const show = (x) => console.log(`Login:     ${login}\nPassword:  ${x.pass}\nApp key:   ${base32(x.key)}\nOr as a link: otpauth://totp/Kabha%20Office:${encodeURIComponent(login)}?secret=${base32(x.key)}&issuer=Kabha%20Office\n\nShown once. Add the key to an authenticator app and keep the password in a password manager.`);
if (cmd === 'add') {
  if (!/^[a-z0-9._-]{2,40}$/.test(login || '') || !['lawyer', 'staff'].includes(role) || !rest.join(' ')) throw new Error('Usage: add <login> <lawyer|staff> "<full name>"');
  const x = await secrets(); S.run('INSERT INTO users(login,name,role,pass,totp) VALUES(?,?,?,?,?)', login, rest.join(' '), role, x.h, S.seal(x.key.toString('hex'), 'user:' + login)); S.audit('cli', 'user add ' + login); show(x);
} else if (cmd === 'reset') {
  if (!S.get('SELECT 1 FROM users WHERE login=?', login || '')) throw new Error('No such user');
  const x = await secrets(); S.run('UPDATE users SET pass=?, totp=?, step=0, fails=0, lock=0, off=0 WHERE login=?', x.h, S.seal(x.key.toString('hex'), 'user:' + login), login); S.run("DELETE FROM sessions WHERE kind='desk' AND who=?", login); S.audit('cli', 'user reset ' + login); show(x);
} else if (cmd === 'off') { S.run('UPDATE users SET off=1 WHERE login=?', login || ''); S.run("DELETE FROM sessions WHERE kind='desk' AND who=?", login || ''); S.audit('cli', 'user off ' + login); console.log('Closed.'); }
else if (cmd === 'list') console.table(S.all('SELECT login, name, role, off FROM users'));
else if (cmd === 'log') for (const r of S.all('SELECT * FROM audit ORDER BY at DESC LIMIT 300')) console.log(new Date(r.at).toISOString(), r.who, r.act, r.kase);
else console.log('Commands: add, reset, off, list, log');
S.close();
