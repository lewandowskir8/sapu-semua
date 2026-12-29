# Lepak Lah upgrade progress

29 Dec 2026 · Phase 1 implemented on `feature/room-codes` from main `1427936`. Unpublished. Phase 2 implemented on `feature/shared-chat` based on `feature/room-codes` at `7e381fa`. Phases 3–10 pending approval.

Read AGENTS.md and docs/LEPAK_LAH_UPGRADE_PLAN.md first. Continue from `feature/shared-chat` while main lacks these changes.

## Phase 1

- shared/network.mjs generates four uniform A–Z letters, normalises lowercase and accepts previous per-game formats. Hosts probe their game topic three times over 1.2 seconds, retry up to five candidates and break simultaneous ties by random token. Saved hosts retain their codes. No new backend or protocol bump.
- shared/hub.mjs, index.html, sapu/game.mjs, betul/game.js, sus-v7-analytics.js, harga/game.mjs and tai-ti/{index.html,game.mjs} handle creation, joins and invites. Tai Ti keeps solo sessions separate from a valid SOLO invite. Cache keys updated in shared/platform.mjs and sapu/{engine,artwork}.mjs. Also changed GAME_RULES.md, CHANGELOG.md, tests/{relay.test.cjs,harga-join.test.mjs} and both upgrade docs.
- Passed JS syntax, build --check, diff check, Sapu (100 matches), Tai Ti (300), Harga (10,000), Harga join lifecycle and encrypted mock MQTT tests (five namespaces, lowercase URL formats, invalid and legacy codes, active and simultaneous collisions).
- Limits include delayed or partitioned relays and stale resumed hosts. No global uniqueness guarantee. Public relays and physical devices untested. Chromium binary missing, local preview unreachable. Harga audit flagged images because this partial checkout lacks photo packs.
- Next, run the four browser suites in tests/ with Chromium, check Siapa Sus in two tabs, test real-device invites and rerun node harga/audit.mjs with all assets.

## Phase 2

- New shared/chat.mjs and shared/chat.css. Host checks membership, stamps names, avatars and time, limits each sender to eight messages per eight seconds, and retains 40 messages. Guest heartbeats request missed entries. Host reload recovery uses session storage scoped to the game and code. No new service, gameplay version or analytics changes.
- Updated shared/hub.mjs, index.html, betul/game.js, harga/game.mjs, tai-ti/{game.mjs,index.html}, sus-v7-analytics.js and sapu/game.mjs. Sapu keeps its UI, resend and protocol with shared reactions, time formatting and limits. Tai Ti and Harga use the existing Lepak profile avatar. Siapa Sus keeps online discussion and voting on its original case channel with spectator restrictions. General chat only in lobby and after case.
- Updated GAME_RULES.md, CHANGELOG.md, cache keys in shared/platform.mjs and sapu/{artwork,engine}.mjs, tests/harga-join.test.mjs, tests/chat.test.mjs, tests/chat-browser.cjs and four game browser suites.
- Passed syntax, build --check, diff check, chat and relay simulations, Harga join lifecycle and 10,000 matches, Betul engine, Sapu 100 matches and Tai Ti 300. Simulated DOM smoke check passed. Chat tests cover duplicate, reordered and dropped messages, refresh, membership, isolation and spam.
- Pending verification in full checkout. Four Playwright suites could not launch due to missing Chromium. Harga audit lacked binary photo packs. Public relays, physical keyboards, viewport and scroll behaviour unverified. All players need the updated build for shared chat. Browser session history cannot recover a lost host tab.
- Next, run the updated two-tab suites with Chromium and test mobile keyboards on iOS and Android. Keep both branches unpublished. Only begin Phase 3 or publish with explicit approval.
