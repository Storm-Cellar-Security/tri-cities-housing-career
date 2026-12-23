# Via-Protege: project rules

This repo is a free housing and job-search app for Benton and Franklin Counties (Cloudflare Worker). It belongs to Via-Protege (formerly Storm Cellar Security, and before that Via Protego), a defensive cybersecurity business in the Tri-Cities, Washington.

## Brand
- Write the name as "Via-Protege", without "LLC".
- Use `via-protege` for file and package names. No domain has been chosen yet, so don't invent one.
- Tagline: "We Are The Path."
- The AI guide keeps the name DOROTHY. She never pretends to be human.
- Monogram: VP.
- Brand colors: gold `#D4AF37`, deep purple `#4B1D78`, night `#0D0814`, off-white `#F5F2EA`. This app keeps its own calm teal theme.
- Tone: calm and plain-spoken. No fear tactics and no "military-grade" clichés.

## Rules
- Defensive work only. Never scan or test a system without its owner's documented permission.
- Never commit passwords, API keys, `.env` files or personal data.
- Never invent clients, prices, reviews, certifications or statistics.
- The GitHub organization is `github.com/Storm-Cellar-Security`.
- This app is not a security product. Keep it simple and kind for people under stress.
- Never promise housing, jobs, money or outcomes. Keep crisis resources easy to find.

## Tests
Run `npm test`, with `npm run db:migrate:local && npm run dev` running in another terminal. Needs Node 22.19 or newer. Report failures honestly.
