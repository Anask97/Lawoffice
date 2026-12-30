# Office server

Serves the site, signs clients and staff in, and keeps every case private. Node 22.13 or later, one dependency.

## Try it on a computer

```
cd server && npm install && npm run dev      # http://localhost:8080, office at /desk, codes are printed in the window
DATA_DIR=../data DATA_KEY=$(cat ../data/dev.key) node user.mjs add anas staff "Anas Kabha"
```

## Go live

Host: any service that runs a Docker image with a **persistent disk** mounted at `/data` and https in front. One instance only (SQLite).

| Setting | Needed | What it is |
|---|---|---|
| `PUBLIC_URL` | yes | `https://` address of the site |
| `DATA_KEY` | yes | `openssl rand -hex 32`. **Without it all cases are lost.** Keep a copy in a password manager, never beside the data |
| `TRUST_PROXY=1` | usually | when one reverse proxy stands in front, so limits count real visitors |
| `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` | for codes by text message | or `NOTIFY_URL` and `NOTIFY_KEY`: any service that accepts `{to, text}` |
| `OFFICE_PHONE` | no | gets a short text about new cases, `+972...` |
| `ANTHROPIC_API_KEY` | for drafts | without it a lawyer writes every document. The model keeps requests for 30 days |
| `PAY_HOOK_SECRET` | for automatic payment | see below |
| `AI_DAILY`, `SMS_DAILY` | no | daily ceilings, 200 and 300 |

Then, inside the container: `node server/user.mjs add munir lawyer "..."`. The password and the authenticator key are shown once. Only `lawyer` can approve documents or delete a closed case; `staff` can do the rest. Also: `reset`, `off`, `list`, `log`.

Set the domain in `OFFICE.domain` (`src/content.mjs`) and run `node src/build.mjs` for the sitemap and robots file.

## Ways a client signs in

With a message service: phone and a six-digit code. Without one: the case stays open on the device that created it, and the office creates a one-time link (48 hours) for another device. Check the phone number before sending a link.

## Payment

The office pastes a secure link from the clearing company into the case and marks the payment when it arrives. To automate it, POST `/api/pay/hook` with `{case, sum, ref, at}` (`at` in milliseconds) and the header `X-Signature`: HMAC-SHA256 of the body in hex. The sum must match to the agora, and each `ref` counts once.

## Backup

A copy of the database is made daily in `data/backup` (seven kept). Uploaded files are in `data/files`. Copy the whole `data` directory to another place every day and try a restore before opening to clients.

## Tests

`node --test server/test.mjs`

## Numbers on the home page

`GET /api/pulse` returns two totals counted from the cases: open now, and completed in the last 30 days. A total under 10 is returned as 0 and the page hides it. The pages without a server never show these numbers.
