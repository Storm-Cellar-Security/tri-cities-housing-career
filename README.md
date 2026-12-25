# Tri-Cities Housing & Career Assistant

> A [Via-Protege](https://github.com/Via-Protege) project. **Status:** in development.

A free, phone-first app for people in Benton & Franklin Counties (Kennewick, Pasco, Richland and nearby) who are looking for housing, work or both. Built by Via-Protege, with **DOROTHY**, Via-Protege's AI guardian, to help.

## What it does

- **Home**: a personal greeting, progress rings, your next moves, quick-dial numbers and small celebrations as you make progress.
- **Housing tracker**: local agencies with status, follow-up dates and notes.
- **Job tracker**: Tri-Cities employers and WorkSource.
- **Resume**: upload your resume (stored only on your phone), or build one step by step with examples and tap-to-add skills, then print or save it as a PDF.
- **Document checklist** and a **zero-income statement** maker.
- **Ask DOROTHY**: an AI helper for housing steps, job searching, resumes and spotting scams. Shows crisis resources right away when someone may be in danger.
- **Ask the team**: support tickets read by the Via-Protege team. DOROTHY sorts each one and drafts a reply for the team to review, and the team gets an email alert.
- **Accounts** for users and for the Via-Protege team, with a team inbox at `/staff.html`.
- Works offline for everything except sign-in, chat and tickets. Light and dark mode.

## Privacy, in plain words

| Where | What |
|---|---|
| Only on your phone | Profile, trackers, checklist, resume builder and the uploaded resume file |
| Via-Protege's server | Your account (name, email, hashed password) and your support tickets |
| Anthropic (DOROTHY's AI) | What you type to DOROTHY, to get an answer. The server keeps no chat log unless you attach the chat to a ticket. |

What stays on your phone is kept in the browser's storage (localStorage and IndexedDB) and is **not encrypted**. Anyone who can open the browser on that phone can read it. On a shared or borrowed phone, use **Erase** in the app, or say yes to erasing when you sign out.

Alert emails to the team carry no personal details, only a ticket number, category, urgency and a link. People can delete their own account and tickets at any time.

## Security highlights

- Passwords are hashed with PBKDF2-SHA256 (100,000 rounds, random salt). Accounts lock for 15 minutes after 5 wrong tries, and each connection has its own attempt limit.
- Sign-in uses HttpOnly, Secure, SameSite=Strict cookies. The database stores only hashes of session and reset tokens.
- A strict Content Security Policy is set (no inline scripts), and the server checks that requests come from the app's own address.
- All text is escaped before display, links are limited to http(s), and imported backups are rebuilt field by field.
- The AI key lives only on the server, with per-person and whole-app daily caps.

## Project layout

```
public/       the app (HTML, CSS, JS, service worker, team inbox)
worker/       the Cloudflare Worker: auth, tickets, DOROTHY, email
migrations/   database tables
tests/        end-to-end API checks (npm test)
docs/         DEPLOY.md: step-by-step cloud setup
brand-kit/    reusable Via-Protege / DOROTHY look, chat widget and voice guide
```

## Get it running

See **[docs/DEPLOY.md](docs/DEPLOY.md)**.

## Disclaimer

Phone numbers, hours and program status change. Always **call to confirm** waitlists, intake and forms. This is a personal organizer, not legal advice or an official government service.

Crisis: **911** · **988** · **2-1-1** · Domestic violence line: **509-582-9841**

## License

MIT. See [LICENSE](LICENSE).

---

**Via-Protege** · We Are The Path.
