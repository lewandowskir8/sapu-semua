# Lepak Lah upgrade progress

29 Dec 2026 · Phase 1 implemented on `feature/room-codes` from main `1427936`. Unpublished. Phases 2–10 pending approval.

Read AGENTS.md and docs/LEPAK_LAH_UPGRADE_PLAN.md first. Continue from this branch while main lacks these changes.

## Phase 1

- shared/network.mjs generates four uniform A–Z letters, normalises lowercase and accepts previous per-game formats. Hosts probe their game topic three times over 1.2 seconds, retry up to five candidates and break simultaneous ties by random token. Saved hosts retain their codes. No new backend or protocol bump.
- shared/hub.mjs, index.html, sapu/game.mjs, betul/game.js, sus-v7-analytics.js, harga/game.mjs and tai-ti/{index.html,game.mjs} handle creation, joins and invites. Tai Ti keeps solo sessions separate from a valid SOLO invite. Cache keys updated in shared/platform.mjs and sapu/{engine,artwork}.mjs. Also changed GAME_RULES.md, CHANGELOG.md, tests/{relay.test.cjs,harga-join.test.mjs} and both upgrade docs.
- Passed JS syntax, build --check, diff check, Sapu (100 matches), Tai Ti (300), Harga (10,000), Harga join lifecycle and encrypted mock MQTT tests (five namespaces, lowercase URL formats, invalid and legacy codes, active and simultaneous collisions).
- Limits include delayed or partitioned relays and stale resumed hosts. No global uniqueness guarantee. Public relays and physical devices untested. Chromium binary missing, local preview unreachable. Harga audit flagged images because this partial checkout lacks photo packs.
- Next, run the four browser suites in tests/ with Chromium, check Siapa Sus in two tabs, test real-device invites and rerun node harga/audit.mjs with all assets. Await explicit approval before Phase 2 or publishing.
