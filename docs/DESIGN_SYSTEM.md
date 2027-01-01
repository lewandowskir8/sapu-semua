# Lepak Lah design system: Phases 1–3

## Branches and boundaries

- Sapu and hub: focused `feature/platform-design-system`, based on existing `feature/platform-standardization` (the modular Sapu shell and room UI were already present).
- Golf: `feature/golf-lah-3d` based on the latest short-putt/contact beta. The same shared files are copied verbatim; no older Golf physics has been merged.
- Release build 2027010102 integrates both review branches after explicit publish approval.

## Component map

| Change | Start in |
|---|---|
| Official title and home logo | `shared/styles/typography.css`: existing homepage Lilita One 400, -.025em, -3° rotation, cream fill, 1.5px outline, 4px shadow. Small wordmark scales outline/shadow. Existing Google Fonts URL retained; no generated artwork. |
| Shared theme tokens | `shared/styles/theme.css`: use `.ll-design`, override accent and panel tokens per game. |
| Header and common lobby UI | `shared/styles/components.css`, `shared/components/header.mjs`: `.ll-header`, `.ll-brand`, `.ll-header-tools`, `.ll-beta`, `.ll-panel`, `.ll-settings`; bind existing audio rather than constructing another system. |
| Player identity | `shared/components/profile.mjs`, `shared/platform.mjs`, `shared/illustrations.mjs`: same six avatars/custom photo, name field and persisted `jk-me`; Golf keeps its old `golf-name` fallback and 18-character limit. Golf uses the existing shared numeric avatar index as an optional, backward-compatible room member field. Custom photos remain local in Golf and are only transmitted by Sapu where already supported. |
| Rooms | Existing `shared/rooms-ui.css` / `rooms-ui.mjs` on platform branch; Golf beta now uses the same room header, pending state, invite handlers and room chat placement. Game controllers retain room IDs, transports and validation. |
| Sapu lobby | `sapu/shell.html`, `sapu/lobby.css`, `shared/hub.mjs` lazy route, `sapu/game.mjs` profile adapter. |
| Golf lobby | `golf-lah/index.html`, `golf-lah/lobby.css`, `golf-lah/prototype.mjs` (profile adapter and existing setup handlers). |
| Gameplay and network | Sapu `sapu/engine.mjs`, `sapu/game.mjs`; Golf `golf-lah/physics.mjs`, `match.mjs`, `renderer.mjs`, `courses.mjs`, `rooms.mjs`, `latency.mjs`. Shared `network.mjs`, `audio.mjs`, `chat.mjs`, `timers.mjs`. Do not change these just to restyle. |
| Other active games | `betul/game.js`, `sus/game.js`, `harga/game.mjs` and `tai-ti/game.mjs` use the same header, typography, lobby/profile components and seat badges. Tai lobby styling lives in `tai-ti/lobby.css`; hub-route lobby skin in `shared/hub.css`. |

## Integration contract

Keep existing IDs for game controllers. Use `ll-wordmark` for titles, `ll-game-title` for responsive sizing, `ll-brand` on a link to the homepage, `data-ll-theme` and `data-ll-sound` for bindings, `ll-profile` and `mountProfile` for an existing profile adapter, `ll-panel` and native `details.ll-settings` for settings. Keep game-specific CSS in each lobby file. Theme uses existing `ssTheme`; sound uses existing `ll-audio-v1`. Do not copy/rewrite shared audio or networking.

## Verification and release readiness

- Unit checks: `node tests/design-system.test.mjs` on both branches. Platform: `node tests/sapu-engine.test.mjs`, `node tests/sapu-wildcard-move.test.mjs`, `node tests/rooms-ui.test.mjs`, `node tests/audio.test.mjs`. Golf: `node --test golf-lah/*.test.mjs`.
- Browser: `CHROMIUM=/path/to/chromium node tests/design-system-browser.test.cjs sapu` or `... golf` on the corresponding branch. This covers viewport widths 320, 375, 932 and 1280, light/dark, avatar/name/audio persistence, settings, navigation, solo and two-player room. Sapu also has `tests/sapu-browser.test.cjs`. A working Chromium binary is required; this session's installed launcher reported that its executable was missing. Browser QA is outstanding; the user approved publication and is advised of this limitation.
- Phase 3 was implemented on the review branches and integrated for this release. Keep their scopes separate: do not merge the older stable Golf implementation into the latest beta. The stable Golf files on the platform branch were intentionally not replaced.
- All active games use the same room entry, four-letter generation/legacy acceptance, invitations and host-owned lobby/chat helpers. No public matchmaking queue exists or was invented. Readiness badges reflect real game state; games without a separate Ready step show Joined/Host/Bot. Existing results animations, timers and game-specific validation remain.
- `node tests/platform-brand-browser.test.cjs` checks five platform routes, shared avatar/nickname/theme, clickable wordmark and portrait/landscape/desktop, light/dark. Existing `tests/betul-browser.test.cjs`, `tests/harga-browser.test.cjs` and `tests/tai-ti-browser.test.cjs` cover game-specific rooms. Run those plus the previous Sapu/Golf browser harnesses on a machine with Chromium. Do not claim successful visual or live-room QA before running them.
- Verification here: component tests, room/chat/audio/timer tests, seeded Sapu/Tai Ti engines, Betul scenarios, Harga scoring and join lifecycle, Tai Ti controller DOM stub. Real Chromium launch remains blocked by a missing browser executable.
- Future releases require explicit approval. Reconcile published release changes with the beta branch before new Golf development. Run browser suites and build cache checks.
