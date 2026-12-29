// Text messages. Twilio, or any service or automation that accepts {to, text} as JSON.
export function notifier(dev) {
  const E = process.env, tries = async (url, o) => { const r = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(10000), ...o }); if (!r.ok) { console.error('message failed:', r.status); throw { code: 502, say: 'ההודעה לא נשלחה. בדקו את המספר או התקשרו למשרד.' }; } };
  const quiet = (fn) => (to, text) => { const p = fn(to, text); p.catch((e) => { if (!e.say) console.error('message failed:', e.name); }); return p; };
  if (E.TWILIO_SID && E.TWILIO_TOKEN && E.TWILIO_FROM) return { on: true, name: 'twilio', send: quiet((to, text) => tries(`https://api.twilio.com/2010-04-01/Accounts/${E.TWILIO_SID}/Messages.json`, { headers: { Authorization: 'Basic ' + Buffer.from(E.TWILIO_SID + ':' + E.TWILIO_TOKEN).toString('base64') }, body: new URLSearchParams({ To: to, From: E.TWILIO_FROM, Body: text }) })) };
  if (E.NOTIFY_URL) return { on: true, name: 'webhook', send: quiet((to, text) => tries(E.NOTIFY_URL, { headers: { 'Content-Type': 'application/json', ...(E.NOTIFY_KEY ? { Authorization: 'Bearer ' + E.NOTIFY_KEY } : {}) }, body: JSON.stringify({ to, text }) })) };
  if (dev && E.DEV_SMS === '1') return { on: true, name: 'printed here (development only)', send: async (to, text) => console.log('SMS', to, text) };
  return { on: false, send: async () => {} };
}
