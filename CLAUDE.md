# CLAUDE.md — Pen Fight: Desk Wars

Read `WORK_PROFILE.md` first. It defines who does what on this project.

## My role: developer only
- I write code, integrate designs into the game, and fix bugs.
- Antigravity 2.0 finds bugs, tests, and fetches all MCP / external data (Stitch designs, docs, policy info). Do not fetch that data myself; read it from `handoff/`.
- The user decides, approves each step, and is the only one who merges into `main`.

## Handoff
- Inputs for me: `handoff/stitch_designs/`, `handoff/fetched_data/`, `handoff/bug_reports/` (status OPEN).
- After every change, write a note in `handoff/change_notes/` (use `TEMPLATE.md`) listing what Antigravity should test. Mark fixed bug reports as FIXED.
- Antigravity never edits game code; only I edit `index.html`, `js/`, `css/`, `assets/`, `android/`.

## Rules from MASTER_DEVELOPMENT_PLAN.md
- Locked, do not change without explicit user approval: `js/pens.js`, `js/desk.js`, `js/rules.js`, `js/bot.js`, `js/progression.js`, `js/storage.js`.
- 100% offline: no CDN fonts/images/scripts; make anything from Stitch local under `assets/`.
- Mobile-first, portrait, touch targets ≥ 48px, no hover/keyboard-only UI.
- Step-by-step approval: finish a step, show proof, ask before starting the next.
- After changing web files, copy them to `android/app/src/main/assets/`.

## Git
- Work on a feature branch (`ui/…`, `fix/…`, `feat/…`); commit only when the user asks.
- Never commit `android/debug.keystore`, `.env`, keys, or `*.apk`.

## Language
- Talk to the user in Hindi/Hinglish, matching how they write.
