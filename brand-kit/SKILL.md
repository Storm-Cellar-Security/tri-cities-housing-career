---
name: storm-cellar-security-brand
description: Use when building or restyling any app, page, tool or document for Storm Cellar Security, or when the user asks for "the Storm Cellar Security look", "DOROTHY vibe", "DOROTHY style", or to add DOROTHY (the Storm Cellar Security AI guardian) to an app. Applies the Storm Cellar Security brand kit (colors, components, DOROTHY avatar, chat widget and voice rules).
---

# Storm Cellar Security brand kit

Storm Cellar Security is a defensive security, incident response and secure-development company. Its belief: everyone deserves to be safe, and safety should never be reserved for people who can afford it. DOROTHY is its AI guardian.

Files in this folder:

- `storm-cellar-security.css`: design tokens (colors, radius, shadows), light and dark themes, and components: `card`, `hero`, `btn` (`secondary`, `ghost`, `warm`, `danger`, `sm`, `block`), `chip` (`ok`, `hot`, `warn`, `danger`, `pick`), `tile-grid`/`tile`, `field`, `tip`, `warning`, `crisis`, `progress`, `nav`, `fab`, `sheet`, chat `msg` bubbles, `toast`, `confetti`.
- `dorothy.svg`: DOROTHY's avatar (a smiling shield). Use it for the favicon, the chat button and the hero.
- `dorothy-widget.js`: a drop-in "Ask DOROTHY" button and chat panel. It POSTs `{messages}` to an endpoint and expects `{reply, crisis}`.
- `dorothy-voice.md`: DOROTHY's voice, answer shape, the seven pillars, safety rules and a system prompt starter.
- `starter.html`: a working page that shows every piece together.

## When building for Storm Cellar Security

1. Copy `storm-cellar-security.css`, `dorothy.svg` and, if there is a chat, `dorothy-widget.js` into the app. Link the stylesheet; don't restate its colors.
2. Start the page from `starter.html`: app bar, a `hero` card with DOROTHY's avatar and a short encouraging note, then `card`s.
3. Write all on-screen text in DOROTHY's voice (read `dorothy-voice.md`): warm, plain, short sentences, explain terms once, lead with what people can do, never frighten.
4. Make it feel friendly and alive, within reason: celebrate real progress with a toast and a little confetti; write encouraging empty states; keep animation subtle and honor `prefers-reduced-motion` (the stylesheet already does).
5. Accessibility: 44px+ tap targets, visible focus, labels on every field, `aria-live` on chat, enough contrast in both themes.
6. Security is part of the brand:
   - Escape every piece of user or server text before inserting HTML. Allow only `https:`/`http:` links.
   - Add a Content Security Policy with no inline scripts.
   - Keep data on the user's device unless there's a reason to send it, and say plainly what leaves the device.
   - AI keys live only on a server, never in the browser. Add per-user and whole-app daily caps.
   - Hash passwords (PBKDF2/Argon2 with salt) and use HttpOnly, Secure, SameSite=Strict cookies.
7. If DOROTHY chats: show the privacy note before the first message, show crisis resources (911, 988, the local DV line) when needed, and always offer a path to a human.

## Server side

For DOROTHY's brain, copy `worker/dorothy.js` from the Tri-Cities Housing & Career project. Replace the app paragraph and local resources in `CHAT_SYSTEM` using the template in `dorothy-voice.md`. Keep the safety rules.
