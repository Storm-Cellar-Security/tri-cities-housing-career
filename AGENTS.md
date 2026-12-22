# Storm Cellar Security: project rules

This repo is a free housing and job-search app for Benton and Franklin Counties (Cloudflare Worker). It belongs to Storm Cellar Security (formerly Via Protego), a defensive cybersecurity business in the Tri-Cities, Washington.

## Brand
- Write the name as "Storm Cellar Security", without "LLC".
- Use `storm-cellar-security` for file and package names, and `stormcellarsecurity.com` for the domain.
- Tagline: "A safe place when things get stormy."
- The AI guide keeps the name DOROTHY. She never pretends to be human.
- Colors: charcoal `#1C1C1E`, steel `#8E9BAE`, gold `#D4AF37`, off-white `#F5F2EA`.
- Tone: calm and plain-spoken. No fear tactics and no "military-grade" clichés.

## Rules
- Defensive work only. Never scan or test a system without its owner's documented permission.
- Never commit passwords, API keys, `.env` files or personal data.
- Never invent clients, prices, reviews, certifications or statistics.
- Don't change `github.com/Via-Protego` links until the organization is renamed.
- This app is not a security product. Keep it simple and kind for people under stress.
- Never promise housing, jobs, money or outcomes. Keep crisis resources easy to find.

## Tests
Run `npm test`, with `npm run db:migrate:local && npm run dev` running in another terminal. Needs Node 22.19 or newer. Report failures honestly.
