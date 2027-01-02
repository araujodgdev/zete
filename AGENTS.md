# zete

A native study app for the Enem. There is no website, account or server: do not add one. The only web page is `landing/`, which presents the app and explains how to install it.

## Layout

- `mobile/` — The app, in ReactLynx and TypeScript. Read `mobile/AGENTS.md` before changing it.
  - `src/core/` — Logic with no interface: questions, TRI score, exam records, study plan, filters.
  - `src/` — Screens and components. `src/__tests__/` — Tests.
  - `art/` — Originals that `generate_assets.py` turns into `src/assets/`.
- `ios/` — A smaller SwiftUI app with offline practice. `generate_bank.py` writes `Bank.swift` from `data/`.
- `data/` — Questions, figures, exams and reference scores shared by both apps.
- `landing/` — Static HTML page, no build step.
- `tests/` — Data and score checks.

## Commands

- Score check: `node tests/score.mjs`
- App tests: `cd mobile && npm test`
- App types: `cd mobile && npx tsc -p src --noEmit`
- App build: `cd mobile && npm run build`
- Publish app, figures and landing page: `sh publish.sh` (only when asked)
- The SwiftUI app builds and is tested on GitHub Actions when `ios/` changes.

## Conventions

- Interface text is Brazilian Portuguese. Code and commit messages are English.
- Match the files around the one you change: 2-space indentation, single quotes, lines up to 120 columns.
- Write direct code without speculative abstractions. Comment only a non-obvious *why*.
- The Lynx engine has no `String.normalize` and no Portuguese `Intl` formats.
- Figures load from GitHub Pages, so a new figure must be published before the app that uses it.
- Never commit `.env` or credentials.
