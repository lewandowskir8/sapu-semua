# Start here for game changes

Lepak Lah is a static HTML/CSS/JS platform with separate engines. Read this map before searching. Open the relevant folder/module, not the entire repository or the large question/product/asset banks.

| Task | Start in | Tests |
|---|---|---|
| Platform home, routing, theme | `index.html`, `shared/hub.mjs` | `tests/sapu-browser.test.cjs` |
| Room lobby, invitation, join UI, wait state | `shared/rooms-ui.mjs`, `shared/rooms-ui.css`; then the specific game controller below | `tests/rooms-ui.test.mjs` |
| Network problems, room code validation and generation | `shared/network.mjs`; game controller owns handshake and membership | `tests/relay.test.cjs`, game join tests |
| Chat UI or host message order | `shared/chat.mjs`, `shared/chat.css`; Sapu legacy packet adapter in `sapu/game.mjs` | `tests/chat.test.mjs`, `tests/chat-browser.cjs` |
| Profile, storage, audio, timers | `shared/components/profile.mjs`, `shared/platform.mjs`, `shared/audio.mjs`, `shared/timers.mjs` | `tests/audio.test.mjs`, `tests/timers.test.mjs` |
| Sapu Semua | `sapu/shell.html` (markup), `sapu/game.mjs` (UI/rooms), `sapu/engine.mjs` (rules), `sapu/style.css` | `tests/sapu-*.test.*` |
| Siapa Sus | `sus/game.js` (active UI/room/rules), common hub styles | `tests/betul-browser.test.cjs`, `tests/timers.test.mjs` |
| Betul Ke | `betul/game.js`, `betul/engine.js`, `betul/style.css` | `tests/betul-*.test.cjs` |
| Harga Berapa | `harga/game.mjs`, `harga/core.mjs`, `harga/style.css` | `harga/test.mjs`, `tests/harga-*.test.*` |
| Tai Ti | `tai-ti/game.mjs`, `tai-ti/engine.mjs`, `tai-ti/style.css`, `tai-ti/lobby.css` | `tests/tai-ti-*.test.*` |
| Golf Lah | `golf-lah/prototype.mjs` (UI), `rooms.mjs` (relay adapter), `match.mjs` (rounds), `physics.mjs` (ball), `renderer.mjs` (terrain), `courses.mjs` (holes) | `golf-lah/*.test.*` |
| Golf Lah 3D practice | `golf-lah/3d/` | `golf-lah/3d/*.test.*` |
| JUTAWAN! | `jutawan/economy.mjs`, `jutawan/engine.mjs`, `jutawan/game.mjs`, `jutawan/rooms.mjs` | `node --test jutawan/tests/*.test.mjs`, `node jutawan/tests/sim.mjs 2000`, `jutawan/tests/browser.html` |
| Siapa Punya Kerja (solo, hidden) | `kes/game.mjs`, `kes/engine.mjs`, `kes/case.mjs`, `kes/style.css` | `tests/kes*.test.*` |

## Design system

See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for shared wordmark, header, profile, theme, lobby and status components, branch boundaries and pending release verification. Other active games use those components; their rules and packet formats stay game-specific.

## Multiplayer UI contract

- Entry: Host a room + 4-letter room code (legacy invites accepted), Join room, accessible status.
- Lobby: shared room code, count/capacity, Copy invite and Share invite, waiting/ready status, then game-specific players and settings.
- Room chat: one responsive dialog, quick replies, unread count and host-approved messages. Sapu's original chat packet format remains compatible. Sus discussion stays restricted to permitted phases.
- Cancel or leave closes the room connection or abandons the pending attempt. Hosts must still remain online. The existing private-room flows are not a global matchmaking queue.
- Don't force-refresh, rename saved-state keys, change game namespaces or bump packet versions for visual-only changes.
- Solo modes have no room or invite and no room chat. Do not manufacture a multiplayer mode for the detective mystery or 3D practice.

## Branch workflow

1. `main` is the stable public deployment. Do not work directly there.
2. For cross-game work create `feature/platform-<change>` from main. For game-specific work create `feature/<game>-<change>` from the correct stable or beta base. Existing `feature/golf-lah-3d` remains the Golf beta line.
3. Change shared components once, wire each game with a thin adapter, and keep rules/gameplay isolated.
4. Inspect scoped diffs and run relevant tests. Open a review PR; publish only after Kir explicitly approves. No automatic merge, no forced reset or deletion of other branches.
5. Retain old root `sus*.js` entry points as frozen compatibility copies. Do not scan or modify them for present-day work.
6. Exclude large catalogues (`harga/products.json`, `betul/questions.js`), images, fonts, old Sus copies and vendored 3D libraries from routine searches unless the task specifically needs them.

Example searches:
```sh
rg -n 'roomHeader|roomEntry|waitingRoom' shared sapu sus betul harga tai-ti golf-lah --glob '!products.json' --glob '!questions.js' --glob '!**/vendor/**'
rg -n 'canShoot|takeShot' golf-lah/match.mjs golf-lah/prototype.mjs
node tests/rooms-ui.test.mjs
node scripts/build.mjs --check
```

