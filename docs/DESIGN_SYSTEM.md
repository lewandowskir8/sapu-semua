# Lepak Lah design system: Phases 1 and 2

## Branches and boundaries

- Sapu and hub: focused `feature/platform-design-system`, based on existing `feature/platform-standardization` (the modular Sapu shell and room UI were already present).
- Golf: `feature/golf-lah-3d` based on the latest short-putt/contact beta. The same shared files are copied verbatim; no older Golf physics has been merged.
- `main` and the public deployment are not changed. No release/build version bump until explicit publish approval.

## Component map

| Change | Start in |
|---|---|
| Official title and home logo | `shared/styles/typography.css`: existing homepage Lilita One 400, -.025em, -3° rotation, cream fill, 1.5px outline, 4px shadow. Small wordmark scales outline/shadow. Existing Google Fonts URL retained; no generated artwork. |
| Shared theme tokens | `shared/styles/theme.css`: use `.ll-design`, override accent and panel tokens per game. |
| Header and common lobby UI | `shared/styles/components.css`, `shared/components/header.mjs`: `.ll-header`, `.ll-brand`, `.ll-header-tools`, `.ll-beta`, `.ll-panel`, `.ll-settings`; bind existing audio rather than constructing another system. |
| Player identity | `shared/components/profile.mjs`, `shared/platform.mjs`, `shared/illustrations.mjs`: same six avatars/custom photo, name field and persisted `jk-me`; Golf keeps its old `golf-name` fallback and 18-character limit. Avatar stays local in Golf until room protocol/UI work is separately approved. |
| Rooms | Existing `shared/rooms-ui.css` / `rooms-ui.mjs` on platform branch; Golf uses only same entry styles in Phase 2. Game controllers retain room IDs, transports and validation. |
| Sapu lobby | `sapu/shell.html`, `sapu/lobby.css`, `shared/hub.mjs` lazy route, `sapu/game.mjs` profile adapter. |
| Golf lobby | `golf-lah/index.html`, `golf-lah/lobby.css`, `golf-lah/prototype.mjs` (profile adapter and existing setup handlers). |
| Gameplay and network | Sapu `sapu/engine.mjs`, `sapu/game.mjs`; Golf `golf-lah/physics.mjs`, `match.mjs`, `renderer.mjs`, `courses.mjs`, `rooms.mjs`, `latency.mjs`. Shared `network.mjs`, `audio.mjs`, `chat.mjs`, `timers.mjs`. Do not change these just to restyle. |
| Other games (Phase 3 only) | Platform `docs/CODE_MAP.md` lists routes and test entry points. |

## Integration contract

Keep existing IDs for game controllers. Use `ll-wordmark` for titles, `ll-game-title` for responsive sizing, `ll-brand` on a link to the homepage, `data-ll-theme` and `data-ll-sound` for bindings, `ll-profile` and `mountProfile` for an existing profile adapter, `ll-panel` and native `details.ll-settings` for settings. Keep game-specific CSS in each lobby file. Theme uses existing `ssTheme`; sound uses existing `ll-audio-v1`. Do not copy/rewrite shared audio or networking.

## Verification and next session

- Unit checks: `node tests/design-system.test.mjs` on both branches. Platform: `node tests/sapu-engine.test.mjs`, `node tests/sapu-wildcard-move.test.mjs`, `node tests/rooms-ui.test.mjs`, `node tests/audio.test.mjs`. Golf: `node --test golf-lah/*.test.mjs`.
- Browser: `CHROMIUM=/path/to/chromium node tests/design-system-browser.test.cjs sapu` or `... golf` on the corresponding branch. This covers viewport widths 320, 375, 932 and 1280, light/dark, avatar/name/audio persistence, settings, navigation, solo and two-player room. Sapu also has `tests/sapu-browser.test.cjs`. A working Chromium binary is required; this session's installed launcher reported that its executable was missing. These browser tests must be executed before release.
- Phase 3: first confirm the two branches and run browser checks. Use this guide and `docs/CODE_MAP.md`; extend the same shared components to Tai Ti, Betul Ke, Siapa Sus and Harga Berapa one game at a time. Preserve game-specific restrictions (no unsupported modes, no global queue invented). Review existing room UI, invitations, chat, timers and results, then only adapt remaining presentation. Do not merge the older Golf branch over the current beta; cherry-pick shared UI changes or reconcile them explicitly. Review visual/functional tests and run the release build process only when Kir approves publishing.
