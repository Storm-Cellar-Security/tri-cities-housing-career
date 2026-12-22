# Putting the app in the cloud

This guide takes you from zero to a live app with sign-in, DOROTHY chat, support tickets and team email alerts. Plan on about an hour the first time. You run every command on your own computer, in a terminal (the text window where you type commands).

## How the pieces fit

```
Phone or computer ──► Cloudflare Worker (one web address)
                        ├─ the app pages (public/)
                        ├─ /api/auth     accounts and sign-in
                        ├─ /api/chat     DOROTHY ──► Anthropic (Claude AI)
                        ├─ /api/tickets  support tickets ──► Resend (email alerts)
                        └─ D1 database   accounts, sessions, tickets
```

Why one Worker for everything: the app and the server share one address, so the sign-in cookie can use the strictest browser protection (SameSite=Strict). Other websites can't use someone's login.

## What you need (accounts)

| Service | What it does | Cost |
|---|---|---|
| [Cloudflare](https://dash.cloudflare.com/sign-up) | Hosts the app, the server and the database | **Workers Paid plan, $5/month (needed).** Secure password checks take about 13 ms of computing time, over the free plan's 10 ms limit, so sign-ins could fail on the free plan. |
| [Anthropic Console](https://console.anthropic.com) | DOROTHY's AI (Claude Opus 5.5) | Pay as you go: $4 per million input tokens and $20 per million output tokens. A typical chat reply costs a few cents. Set a monthly spend limit in the Console. |
| [Resend](https://resend.com) | Sends the email alerts | Has a free tier. You'll need a domain you own (like stormcellarsecurity.com) to send to anyone other than yourself. |
| A domain (optional but recommended) | A friendly address like `help.stormcellarsecurity.com` | Whatever your registrar charges |

## Step 1. Get the code onto your computer

Install [Node.js](https://nodejs.org) (the LTS version), then:

```bash
git clone https://github.com/godand1809/tri-cities-housing-career.git
```

```bash
cd tri-cities-housing-career
```

```bash
npm install
```

## Step 2. Connect to Cloudflare

```bash
npx wrangler login
```

A browser window opens. Approve it.

## Step 3. Create the database

```bash
npx wrangler d1 create tri-cities-assistant
```

It prints a `database_id`. Open `wrangler.toml` and paste that id in place of the zeros. Then create the tables:

```bash
npm run db:migrate
```

## Step 4. Fill in your settings

In `wrangler.toml`, under `[vars]`:

- `APP_URL`: the address people will use, such as `https://help.stormcellarsecurity.com`. Leave it empty until you know it. The app uses its own address until then.
- `MAIL_FROM`: the sender, such as `DOROTHY <dorothy@stormcellarsecurity.com>`. It must use a domain you verified in Resend.
- `ALERT_EMAILS`: the Storm Cellar Security team's addresses, separated by commas.
- `CHAT_DAILY_LIMIT_PER_USER` and `CHAT_DAILY_LIMIT_TOTAL`: spending guards for DOROTHY. The defaults are 40 messages per person per day and 1,500 per day for the whole app.

## Step 5. Add your secret keys

Secrets are stored encrypted by Cloudflare. They never go in the code or on GitHub.

```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

Paste the key from the Anthropic Console (API Keys) when asked.

```bash
npx wrangler secret put RESEND_API_KEY
```

Paste the key from Resend (API Keys). In Resend, also verify your domain (Domains → Add domain) and add the DNS records it shows you.

## Step 6. Go live

```bash
npm run deploy
```

It prints your address, like `https://tri-cities-assistant.<your-name>.workers.dev`. Open it on your phone.

To use your own domain instead: Cloudflare dashboard → Workers & Pages → tri-cities-assistant → Settings → Domains & Routes → Add a custom domain. Then put that address in `APP_URL` and deploy again.

## Step 7. Add the Storm Cellar Security team

Team members sign up in the app like anyone else. Then you promote each one:

```bash
npx wrangler d1 execute tri-cities-assistant --remote --command "UPDATE users SET role='staff' WHERE email='name@stormcellarsecurity.com'"
```

They sign out, sign back in, and open `/staff.html` (also linked from the Me tab). Team sessions end after 12 hours.

To remove someone from the team, run the same command with `role='user'`. Then end their sessions:

```bash
npx wrangler d1 execute tri-cities-assistant --remote --command "DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE email='name@stormcellarsecurity.com')"
```

**Recommended extra lock:** put Cloudflare Access (Cloudflare's free login gate for up to 50 people) in front of the team inbox. Then a stolen team password alone isn't enough. In the Cloudflare dashboard, go to Zero Trust → Access → Applications. Protect `/staff.html` and `/api/staff/*` on your custom domain, and allow only your team's emails. Path-based rules need a custom domain.

## Step 8. Check it works

1. Open the app and create an account in the Me tab.
2. Tap **Ask DOROTHY** and send a question. A real answer means the AI key works.
3. Tap **Ask the team** and send a test ticket. Your team inbox should get an email within a minute.
4. Open `/staff.html` as a team member, reply, and confirm the person sees it.
5. Try **Forgot your password?**. The reset email should arrive.

## Running it on your computer first (optional)

Create a file named `.dev.vars` (it's ignored by git) with:

```
ANTHROPIC_API_KEY=your-key-here
```

Then:

```bash
npm run db:migrate:local
```

```bash
npm run dev
```

Open http://localhost:8787. In a second terminal, run the automated checks:

```bash
npm test
```

Without a key, everything works except DOROTHY's answers, which politely say she isn't connected yet.

## Updating later

```bash
git pull
```

```bash
npm run db:migrate
```

```bash
npm run deploy
```

## Watching costs and problems

- **Anthropic Console → Usage:** what DOROTHY is costing. Set a monthly limit under Limits.
- **Cloudflare → Workers → tri-cities-assistant → Logs:** errors, and a "mail skipped" note if email isn't set up yet.
- **Audit trail:** sign-ins, lockouts, ticket views and staff replies are recorded in the `audit_log` table. Message contents are not.

## The old GitHub Pages copy

The workflow in `.github/workflows/pages.yml` can still publish the app to GitHub Pages as an offline-only copy (no sign-in, no chat). To keep it, go to GitHub → Settings → Pages and set Source to **GitHub Actions**. Once the Cloudflare version is live, you can turn Pages off and point people to the new address.
