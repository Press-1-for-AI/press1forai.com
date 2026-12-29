# press1forai.com

Company website for **Press 1 for AI** — a small studio building tactile,
handheld-first software. Makers of
[The Button](https://github.com/Press-1-for-AI/TheButton).

## Stack

Next.js 15 (App Router) + React 19 + TypeScript. The homepage is the
**Neo-Brutalist Party Line** direction — bold chunky shapes, offset
shadows, neon pops on black, lowercase winking copy, with a five-app
showcase, a "your data, your rules" shield section, and a Formspree-backed
contact form with interest checkboxes.

## Local development

```sh
npm install
npm run dev      # http://localhost:3000
```

## Production build

```sh
npm run build
npm start        # serves .next/ via Node
```

## Smoke test

A click-through check of the home page (every button, keyboard focus, small
phones, and the form with Formspree intercepted so nothing is sent):

```sh
npm i --no-save playwright && npx playwright install chromium
npm run build && npm start        # terminal 1
npm run test:smoke                # terminal 2 (or: node scripts/smoke-test.mjs https://press1forai.com/ --no-form)
node scripts/smoke-test.mjs --firefox   # the same checks in Firefox (npx playwright install firefox)
```

CI (`.github/workflows/ci.yml`) runs the build on Node 20 and 22 and this
test in Chromium and Firefox on every pull request, and the live
click-through every Monday.

Deploy checks and rollback steps: see `RUNBOOK.md`.

## Hosting — Hostinger Node.js

Served from [Hostinger](https://hostinger.com) via their GitHub
integration — Hostinger pulls this repo's `main` branch on push.

In the Hostinger Node.js dashboard, set:

| Setting                  | Value                                  |
| ------------------------ | -------------------------------------- |
| Node.js version          | 20.x or newer                          |
| Application startup file | `server.js`                            |
| Install command          | `npm install`                          |
| Build command            | `npm run build`                        |
| Start command            | `npm start` (runs `node server.js`)    |

`server.js` is a thin wrapper around Next.js's request handler; it
respects `PORT` and `HOSTNAME` env vars that Hostinger injects.

## Design archive

Original HTML/JSX prototypes from the Claude Design handoff live under
`project/` — includes all three explored directions (Switchboard
Operator, Neo-Brutalist Party Line, Holographic Waveform) and the
side-by-side design canvas. Kept for reference.

## Files

| Path               | Purpose                                          |
| ------------------ | ------------------------------------------------ |
| `app/`             | Next.js App Router entry (`layout`, `page`, CSS) |
| `components/`      | `AudioToggle` + Party Line section components    |
| `lib/sounds.ts`    | Web Audio sound library (DTMF, chimes, etc.)     |
| `project/`         | Original HTML/JSX design prototypes              |

## Contact

drkim@mdentistry.com
