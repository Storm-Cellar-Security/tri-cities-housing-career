# Via-Protege brand kit (with DOROTHY)

Everything a new Via-Protege app needs to look, sound and feel like Via-Protege, with DOROTHY ready to help.

| File | What it's for |
|---|---|
| `via-protege.css` | Colors, light and dark themes, and ready-made pieces: cards, buttons, chips, tips, progress bars, bottom nav, chat bubbles, toasts, confetti |
| `dorothy.svg` | DOROTHY's avatar, also good as a favicon |
| `dorothy-widget.js` | Drop-in "Ask DOROTHY" button and chat panel |
| `dorothy-voice.md` | How DOROTHY talks, the seven pillars, safety rules, and a system prompt starter |
| `starter.html` | A working example page; open it in a browser |
| `SKILL.md` | Lets Claude apply this kit for you automatically |

## Use it with Claude (the easy way)

Install the kit as a Claude skill once. After that, just say "build this with the Via-Protege look" or "add DOROTHY to this app".

- **Claude Code:** copy this folder to `~/.claude/skills/via-protege-brand/`.
- **Claude.ai or the desktop app:** zip this folder and upload it in Claude's settings, in the Skills section (the menu name can change between versions).

## Use it by hand

1. Copy `via-protege.css`, `dorothy.svg` and `dorothy-widget.js` into your project.
2. Start from `starter.html`.
3. For DOROTHY's server side, copy `worker/dorothy.js` from this repository and change the app description in its system prompt.

**Tip:** this kit lives inside the Tri-Cities app repository for now. Once you start a second app, move it to its own repository (for example `via-protege-brand-kit`) so every app pulls from one place.
