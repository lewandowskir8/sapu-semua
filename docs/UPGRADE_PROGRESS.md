# Lepak Lah upgrade progress

29 Dec 2026 · Phase 1 implemented on `feature/room-codes` from main `1427936`. Unpublished. Phase 2 implemented on `feature/shared-chat` based on `feature/room-codes` at `7e381fa`. Phase 3 implemented on `feature/shared-audio` based on `feature/shared-chat` at `017895d`. Phase 4 implemented on `feature/shared-timers` based on `feature/shared-audio` at `bff1df8`. Phases 5–10 pending approval.

Read AGENTS.md and docs/LEPAK_LAH_UPGRADE_PLAN.md first. Continue from `feature/shared-timers` while main lacks these changes.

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
- Next, run the updated two-tab suites with Chromium and test mobile keyboards on iOS and Android. Keep both branches unpublished. Await approval before publishing.

## Phase 3

- Added shared/audio.mjs and shared/audio.css. Reused Sapu's original Web Audio oscillator and filtered-noise sound effects with a single master gain. Short original effects for UI, card selection, shuffle/deal/place/pass, turn, chat, countdown, answers and results. No audio asset downloads or libraries. Default volume 55%, migration of Sapu mute, persistent global preference, cross-tab storage sync and trusted-gesture activation with suspended-context recovery.
- Integrated controls and cues into index.html, shared/hub.mjs, shared/chat.mjs, sapu/game.mjs, tai-ti/{game.mjs,index.html}, betul/game.js, harga/game.mjs, sus-v7-analytics.js. Countdown cues use existing timers only. Tai Ti's new timer is Phase 4. Added cache key 2026122903 and CHANGELOG entry. No engine or network protocol changes.
- Tests: tests/audio.test.mjs exercises mock Web Audio activation, gain, mute, storage, noise reuse, throttling and duplicate countdown prevention. Passed JS syntax, build --check, diff check, audio, chat, relay, Harga join, Betul engine, Sapu 100 matches, Tai Ti 300 matches and Harga 10,000 matches. Added browser test for sound settings and persistence. Four Playwright browser suites could not launch due to missing Chromium executable.
- Remaining verification: real audio playback, mobile Safari/Android audio resume, volume comfort, mobile layout and browser regressions with full assets. No publishing performed. Phase 4 requires approval.

## Phase 4

- Added shared/timers.mjs and shared/timers.css: common 15/30/60-second choices, optional unlimited, host timestamps and non-extending countdown estimates per decision, final-five-second warning style. Retained existing legacy options. Default 30 seconds for new multiplayer rooms, including quiz questions and Sus clues; existing saved preferences preserved.
- Tai Ti: lobby and solo timer settings (solo defaults to unlimited), untimed arrangement until all players ready, versioned and persisted deadlines, legal pass or lowest legal single on timeout. Bot scheduling is not restarted on repeated state requests. Sapu: persist decision ID/deadline and animation grace, reject stale timed actions and expire overdue moves after resume; retain legal engine timeUp fallbacks and simultaneous-response windows. Cap card flights and deal effects to the remaining animation allowance. Sus: reject late clues, host skips expired clues/defences; discussion and voting remain untimed. Betul and Harga: add 60-second option, reuse their authoritative question/guess deadlines; fixed challenge modes retain their existing duration.
- Passed tests/timers.test.mjs (shared clock, Tai Ti expiry and serialization, Sapu overdue resume/reconnect and stale actions, Sus expiry, quiz and price answer boundaries), Betul engine tests, Sapu 100 matches, Tai Ti 300 matches, Harga 10,000 matches, relay/chat/audio tests, Harga join lifecycle, JS syntax, build --check and diff check.
- Four browser suites could not launch Chromium (launcher binary absent). Visual warnings, animation timing, public relay latency and real-device reconnection remain unverified. Client countdown is an estimate, not authority; transport latency can cause host to reject a last-second move. Host tab must be active or restored before it can process actions. Older clients may not display new timer fields; use the new build on all devices. No publishing or merge. Phase 5 requires approval.
