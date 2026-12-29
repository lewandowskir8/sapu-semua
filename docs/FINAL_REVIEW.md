# Lepak Lah · release candidate review (29 Dec 2026)

**Candidate:** feature/final-review, build 2026122909. Phases 1–9 are cumulative. Phase 10 review complete for available automated checks; publication and manual acceptance remain pending. Production main is unchanged.

| Phase | Result |
| --- | --- |
| 1 | Four-letter room codes, legacy invites and collision probing |
| 2 | Shared room chat, timestamps, reactions, rate limits and recovery |
| 3 | Shared original action sounds, volume and mute |
| 4 | Host-authoritative configurable timers and legal expiry |
| 5 | Tai Ti portrait-oriented mamak tabletop, relative seats and manual hand arrangement |
| 6 | Shared avatar art, lightweight character rigs and public-action reactions |
| 7 | Card shuffle/deal/play/clear effects, shared flight calculation and motion preference |
| 8 | Concurrent Ready, stale/duplicate actions, old-round snapshots and request timeout fixes |
| 9 | Concise Manglish/English, winner/plural labels, focus/tap/dark-mode polish |
| 10 | Regression review and release checklist; **not published** |

## Verification

Final cumulative build: **12/12 automated suites passed**.

- Tai Ti engine: 300 seeded full matches covering three/four seats, bot play, legal combinations, conservation, opening, finishing order and private views.
- Sapu engine: 100 seeded matches, card conservation, private hands and legal actions.
- Harga: 10,000 simulated scoring rounds; connection lifecycle passed.
- Betul engine: question pool, answer secrecy, scoring, timeout and resume.
- Relay, chat and audio mocks: collision behavior, encrypted relay simulation, isolation, spam control, gesture gating and duplicate prevention.
- Timer and session guards: expired/reloaded turns, duplicate moves, simultaneous readiness, previous-round snapshots.
- Tabletop and card motion unit/render smoke: relative seats, 1–18-card fan, preset avatars, private face-up markup, public cues, deal order and bounded trajectories. **Not real rendering.**
- All changed JS syntax, diff check and build cache key check passed. No new third-party packages, no new downloaded asset dependencies. Tai Ti controller/style are approximately 31/35 KB uncompressed; new motion/tabletop/guard modules about 7 KB total.
- Existing host-only state and private views retained; Sapu's Bawang peek and end-game replay are intentional. Bot moves use only their own hand and public table. No host migration; host stays open or same session storage can restore state.
- PWA scope: the standalone mystery's existing case-only network-first service worker is unchanged; no root service worker/manifest found in the branch. Cache-key checks passed; actual installed-home-screen refresh behavior remains untested.

## Release blockers / manual acceptance

- Four Playwright suites attempted at Phase 8 but browser executables are missing. No actual screenshots, real-device sessions, live relay performance measurements or browser geometry claims. Run them on a machine with Chromium and Playwright, then check iOS Safari/home-screen shortcut and Android Chrome at portrait/landscape and desktop widths.
- Harga catalogue audit: 730 active records, zero invalid records, duplicate entries or missing source fields. All 730 binary-image reads failed in this partial checkout (photo packs absent); verify the full repository with `node harga/audit.mjs` before publishing. This does not establish that live images are broken.
- Test same-room refresh/reconnect after host sleep, repeated Ready, timeout; verify chat isolation, audio comfort/mute, motion off and reduced motion, visual card overlap, touch gestures, centre readability and timer under real relay delay.
- Custom uploaded photos remain Sapu-only; Tai Ti uses preset catalogue avatars. Very short viewports/expanded help can need scrolling. No physical-device results or playable hosted preview yet.

## Local preview (full checkout)

```sh
git switch feature/final-review
python -m http.server 8000
```

Open `http://localhost:8000/` for the hub, `http://localhost:8000/tai-ti/` for solo, or `http://localhost:8000/tai-ti/?local=1` in multiple browser tabs for local-relay testing. This is a local preview, not a public deployment.

After browser and asset acceptance, request explicit approval, merge the cumulative candidate to main, verify Pages build and live contents, and check direct links and cache refresh. Do not publish automatically.
