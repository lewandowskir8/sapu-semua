# Lepak Lah — development instructions

## Start here
- Read this file, then only relevant sections of GAME_RULES.md and README.md.
- Confirm the current main branch and file revisions before editing. Do not rely on old chat versions.
- Work on the requested change only; preserve existing artwork, rules, multiplayer and analytics unless asked.
- Prefer small patches and existing helpers. Avoid sweeping rewrites, duplicate utilities, unused abstractions or large generated assets. Keep tool output focused on relevant matches and diffs.
- Batch related changes; use deterministic regression tests appropriate to the change. Do not repeat full audits for wording or cosmetic edits.

## Where to look
- `index.html`: static hub and Sapu screen markup, early theme and release marker. Do not put game logic back here.
- `shared/hub.mjs`: routes, theme controls and game loading; `shared/platform.mjs`: profile, local storage and DOM helpers; `shared/network.mjs`: MQTT/Nostr transport. Shared CSS and illustration helpers live in `shared/`.
- `sapu/engine.mjs`: rules, bot moves, scoring, replay and private state; `sapu/game.mjs`: screens, host state, lobby, chat and tutorial; `sapu/artwork.mjs` and `sapu/style.css`: presentation. Import rules directly in tests.
- `sus-v7-analytics.js`: active Siapa Sus implementation. Older `sus-v7.js` remains for compatibility; do not edit it by accident.
- `img/`: existing WebP card artwork and profile avatars. Keep original internal card IDs stable (including `kellie` for Gua Tempurung).
- `GAME_RULES.md`: agreed current rules and important edge cases.

## Quality and releases
- Bright, cheerful Malaysian mamak-table visual language, original comic art, clear typography, distinct light/dark modes; no decorative dots, gold luxury styling or poker-table look. Keep mobile layout legible, taps clear, chat readable, no clipping or jumps. Check iOS/Android-sized viewports when changing layout.
- Host owns game state. Protect hidden hands, roles and clues. Validate moves at host; verify replay, bot moves, payment previews and reconnection when relevant.
- Preserve existing active games and saved state. Only bump Sapu Semua `VER` or Siapa Sus network packet version for genuinely incompatible protocol changes; bump `BUILD` for runtime releases with `node scripts/build.mjs NEW_BUILD`; run `node scripts/build.mjs --check`. Keep Harga’s compatible `roomBuild` separate from the shell release. Refresh checks apply before opening new rooms. Do not force reload an active match.
- Test syntax for modified JS, relevant rules scenarios, and card conservation for engine changes (`node tests/sapu-engine.test.mjs`); run `tests/sapu-browser.test.cjs` with Playwright/Chromium for Sapu integration changes. Test multiplayer and mobile only to the extent relevant; never claim tests not performed.
- Check remote head before committing, keep commits focused, update CHANGELOG.md for feature/fix releases, and verify deployed Pages contents for runtime releases. Documentation-only changes need no build bump.
- Analytics is opt-in. No names, room codes, secret words, chat content or player identifiers in custom tracking. Keep analytics non-blocking and never make consent a gameplay requirement.
- Keep final status concise: change, test result, deployment status, limitations. Avoid printing entire files unless necessary.

## Harga Berapa?
- `harga/game.mjs` owns UI and room state. Keep decks and unrevealed guesses out of guest snapshots. Version the core import when changing it.
- Use `node harga/test.mjs` and `node harga/audit.mjs`. For connection changes, run `node tests/harga-join.test.mjs` and `node tests/relay.test.cjs`; use `tests/harga-browser.test.cjs` for local two-tab checks. Require Malaysian regular price evidence and photo rights before inclusion.
