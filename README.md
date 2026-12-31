# Lepak Lah!

Free Malaysian party games for friends. [Play now](https://lewandowskir8.github.io/sapu-semua/).

- **Sapu Semua!** — 2–5 players; collect Malaysian places, charge tolls and play action cards. Friends or bots.
- **Siapa Sus?** — 3–20 players; one-word clues, discussion and private voting to catch impostors.

- **Betul Ke?** — Phase 1 preview; 2–12 players or solo, timed Malaysian general-knowledge Classic quiz.
- **Harga Berapa?** — Malaysian retail price guessing; solo, friends, bots, survival and daily challenge.
- **Tai Ti!** — Big Two for 3–4 seats, solo against bots or multiplayer; manual card arrangement, optional triples and finishing positions.
- **Siapa Punya Kerja?** — under development. Stay tuned for updates.

No account required. Host a room, share the invite, and keep the host tab open.

## Repository map

| Path | Purpose |
|---|---|
| `index.html` | Static hub and release marker |
| `docs/CODE_MAP.md` | Fast task-to-file lookup and feature branch workflow |
| `shared/rooms-ui.mjs`, `shared/rooms-ui.css` | Common room entry, wait screen, invite and lobby controls |
| `shared/chat.mjs`, `shared/chat.css` | Common chat UI and host-controlled channel |
| `sapu/shell.html` | Sapu screen markup, loaded only on the Sapu route |
| `shared/` | Hub router, profile/storage, assets and shared relay; base and hub styles |
| `sapu/engine.mjs` | Rules, scoring, bots, replay and state projection |
| `sapu/game.mjs` | Sapu screens, host state, lobby, chat and tutorials |
| `sapu/artwork.mjs`, `sapu/style.css` | Card artwork and table design |
| `scripts/build.mjs` | Update shell and module cache keys for releases |
| `tests/sapu-*.test.*` | Seeded engine and local browser integration tests |
| `sus/game.js` | Active Siapa Sus engine and UI |
| `sus-v7-analytics.js` | Frozen legacy entry, retained for cached clients |
| `sus-v7.js` | Prior compatible entry point, retained for cached clients |
| `betul/` | Isolated quiz engine, UI, CSS and source-backed question bank |
| `harga/` | Price guessing engine, UI, catalogue, images and checks |
| `tai-ti/` | Isolated Tai Ti rules, bot play, rooms, responsive table and tests |
| `golf-lah/` | Golf Lah 2.5D game; 3D prototype lives in `golf-lah/3d/` |
| `kes/` | Siapa Punya Kerja? · solo Manglish mystery, case data, art, validator, offline cache |
| `tests/betul-*.test.cjs` | Quiz engine and browser integration tests |
| `img/` | Local WebP artwork and avatars |
| `AGENTS.md` | Development workflow and guardrails |
| `GAME_RULES.md` | Current agreed rules |
| `CHANGELOG.md` | Release history from the handover baseline |

## Run and deploy

Serve the repository root with a local static HTTP server (for example `python -m http.server 8000`); visit the local URL. GitHub Pages serves the main branch. The root URL opens the hub; `?game=sapu` opens Sapu Semua; `?game=sus` opens Siapa Sus; `?game=betul` opens the Betul Ke? preview; `?game=harga` opens Harga Berapa?; `tai-ti/` opens Tai Ti!; `golf-lah/` opens Golf Lah! (beta).

The host owns game state. Room networking uses encrypted messages over public MQTT relays via MQTT.js, with Nostr relays as fallback; no dedicated Firebase backend. Room hosting needs network access, a live host and available relays. Local bot play doesn't need a relay.

Optional Google Analytics counts consenting visits and host-started/completed matches. It uses sanitized page URLs and game events, without sending names, chat or secret cards in custom payloads. Dashboard is separate from the game. Keep Enhanced measurement off to avoid unintended collection/duplicates.

Sapu markup, styles, rules and UI load only when entering Sapu Semua. Existing room URLs and game protocols are preserved. All six multiplayer games share room-panel and chat presentation; the detective game and Golf 3D practice remain solo. No bundler or additional runtime service is needed. Use `node scripts/build.mjs NEW_BUILD` to bump a release, and `node scripts/build.mjs --check` to verify cache keys. The Sapu protocol version (VER) and Harga compatible room build are independent of the shell build.

### Sapu Semua checks
Run `node tests/sapu-engine.test.mjs` for seeded bot matches, card conservation and hidden-hand validation. Run `node tests/sapu-browser.test.cjs` with Playwright and Chromium (set CHROMIUM if needed) for hub lazy loading, theme, saved solo matches and two-tab room recovery. The browser transport is a local stand-in, not a public relay.

For development, read AGENTS.md first and only inspect the code relevant to a requested change. Verify the actual Pages release after publishing runtime changes.

### Betul Ke? preview checks

Run `node tests/betul-engine.test.cjs` (no dependencies). Browser integration: `node tests/betul-browser.test.cjs` with Playwright and installed Chromium; optionally set `CHROMIUM` to its executable. The browser test uses a local BroadcastChannel stand-in for relays; real MQTT/Nostr testing still required. The curated bank contains 560 questions across 15 categories, including 200 Malaysian-related questions (250 easy, 175 medium and 75 hard). No server or new runtime dependency.

### Siapa Punya Kerja?

Serve the root over HTTP. Open `kes/` for the game. Run `node tests/kes.test.mjs` with Node 22+ for exhaustive case checks. For browser checks install Playwright, set CHROMIUM to a Chrome executable and run `node tests/kes-browser.test.cjs`. Test screenshots go to `shots/` locally.

The case uses one-to-one assignments, an independent tasting order and a sample index. The engine renders English facts and checks their constraints. The validator enumerates every world without relying on the intended solution and checks the result against the authored ending. Interview claims and players’ notes never become evidence. Keep future shared case state separate from private notes and the existing games’ network protocols. The scoped service worker caches only the case. Bump its cache identifier with updates. Local Oswald and Caveat subsets are distributed with their OFL licenses.

## [Harga Berapa?](https://lewandowskir8.github.io/sapu-semua/?game=harga)
Guess the price in RM. Quick Play, friends (2–12), Survival, bots and the daily five use the same catalogue. Scores, daily attempts, rotation and room recovery are local to this browser. Keep the host online. Rooms use the platform relay under a separate Harga prefix. Public catalogue data makes this a casual game, not a secure contest.

### Catalogue maintenance
Append verified records to `harga/products.json`, preserving existing IDs and family keys. Update sen, region, basis, direct product link and verification date together. Set retired to true to remove a product from play. Use a relative WebP path with permission details or null for text cards. Listed prices are snapshots from the named retailer, not a nationwide promise. Exclusion counts describe screened candidate listings, including repeated listings across collections.

Run `node harga/audit.mjs > harga/audit.json`, `node harga/test.mjs` and `node tests/harga-join.test.mjs`. The last check uses a controlled transport, not live relays. Run `node tests/relay.test.cjs` for the shared relay and `node tests/harga-browser.test.cjs` with Playwright and Chromium for local two-tab integration. The audit checks local structure, URL formats, dates and assets. Recheck prices and live links manually. Review food and restaurant prices after 90 days, others after 180. Bump BUILD on release.
