# Lepak Lah — development instructions

## Start here
- Read this file and docs/CODE_MAP.md first. Open only the row for the requested game or feature; read the relevant GAME_RULES.md section only when rules change.
- Confirm the current main branch and file revisions before editing. Do not rely on old chat versions.
- Create a focused feature branch from the correct verified base for every task. Keep main deployable; never merge or publish unless asked. Do not rebase or overwrite the separate Golf Lah beta branch.
- Work on the requested change only; preserve existing artwork, rules, multiplayer and analytics unless asked.
- Prefer small patches and existing helpers. Avoid sweeping rewrites, duplicate utilities, unused abstractions or large generated assets. Keep tool output focused on relevant matches and diffs.
- Batch related changes; use deterministic regression tests appropriate to the change. Do not repeat full audits for wording or cosmetic edits.

## Where to look
- `index.html`: static hub, early theme and release marker only. Sapu markup lives in `sapu/shell.html`; load it only on the Sapu route.
- `shared/hub.mjs`: routes, theme controls and lazy game loading; `shared/rooms-ui.mjs` / `shared/rooms-ui.css`: room entry, invite links, waiting and lobby UI; `shared/chat.mjs` / `shared/chat.css`: chat panel and host-controlled channel; `shared/platform.mjs`: profile/storage; `shared/network.mjs`: MQTT/Nostr transport. Keep each game’s protocol and rules independent.
- `sapu/engine.mjs`: rules, bot moves, scoring, replay and private state; `sapu/game.mjs`: screens, host state, lobby, chat and tutorial; `sapu/artwork.mjs` and `sapu/style.css`: presentation. Import rules directly in tests.
- `sus/game.js`: active Siapa Sus implementation. Root `sus*.js` files are frozen compatibility snapshots. Never edit/search those for new changes.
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
