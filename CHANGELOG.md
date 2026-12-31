## Unreleased: design system Phase 3, Golf Lah beta
- Reuse the shared room header, copy/share invitations, joining state, player badges and chat placement. Optional numeric avatars are accepted with legacy fallback; custom photos remain local.
- All 75 Golf gameplay tests pass. No changes to physics, match rules, timing or the public branch. Browser tests remain pending because the Chromium executable is missing.

## Unreleased: Golf Lah design system (Phases 1 and 2)
- Redesign Golf clubhouse using shared title, header, avatars, room entry, theme/sound and collapsible settings; retain records, cosmetics and game modes.
- Existing 75 Golf gameplay tests pass. Browser checks require a working Chromium executable. Physics, latency, scoring, room protocol and main remain unchanged.

## Golf Lah! short putts and slope-wall settling (feature beta)
- Recalibrate launch speed between 2% and 40% so short putts travel a useful distance; keep full-power behavior and very delicate taps unchanged. Update the displayed flat-roll estimate and allow clean low-speed cup entry without requiring almost-perfect power.
- Absorb gentle static-wall impacts and cancel inward slope acceleration against supporting walls. Preserve tangential motion, hard bounces, moving-barrier impulses, hazards and authoritative shot/turn accounting.
- 75 automated tests passed, including 1,296 near-cup timed-shot cases across all modes and 18 courses. Local rendered QA: a 10% and 20% clean putt on every course, both reported slope-wall lies, and all seven moving barriers; two-client short-putt checks at 50/100/200/300 ms one-way delay passed at stable latency (a sudden jump to 300 ms initially rejected one request, then succeeded after clock samples stabilized). No changes to main or other games.

## Golf Lah! live barrier contact (unreleased feature branch)
- Predict idle contact on the identical course tick in solo, host and guest rendering, including after a flight ends; avoid reconciliation through live obstacle geometry.
- Preserve precise samples around mover contact and use tick-anchored trajectories; keep timed shot validation, scoring and turn rules unchanged. Accept approaching mover contact at the numerical touching tolerance.
- Added fast/repeated impact and delayed-snapshot coverage for seven movers, nine modes and four delays, plus a two-client browser regression. Browser execution remains blocked by an unavailable Chromium binary and unreachable local preview; public Pages still points to main. Not a verified gameplay release.

## Golf Lah! multiplayer shot timing (unreleased feature branch)
- Synchronize the guest to the host with two-way clock samples. Start a local predicted roll instantly, then reconcile against the host's deterministic result and smooth late remote paths.
- Validate each release against the host clock, current lie, turn, hole, shot sequence and power. A maximum 750 ms late-arrival window, tightened using host-observed round trip time, covers jitter and an initial retry; stale requests are rejected and retransmissions are idempotent. Host idle contacts and timeout decisions reserve the same window for remote players, with local idle prediction for presentation.
- Isolate the updated online protocol in Golf room v3, without changing public games, old saved seat keys or other games' network protocols.

## Golf Lah! moving barriers (unreleased feature branch)
- Sliding and rotating gates also collide with stationary balls using the host's course clock. Resolve close contacts locally, transfer momentum, and publish a short path so all players see the same push.
- A passive push does not charge a stroke or consume a turn. Pause and resume the remaining decision timer; cup capture and hazard recovery still apply.
- Check all 18 courses, with dedicated moving-gate, wall-pinch, cup and host state regression tests.
- Remove long dashes from player-facing copy and simplify wording across the hub and games. No merge into the public branch.

## Golf Lah! · Wall contact and grounded rendering (unreleased feature branch)
- Resting against a barrier or perimeter rail no longer incurs an out-of-bounds penalty; contact normals support a stopped ball against a slope, and numerical pinches settle without charging an extra stroke. Real water and cutout penalties are unchanged.
- Resample elevation after collision correction; align barrier geometry to terrain seams, place perimeter rails outside the collision boundary, and center terrain-following contact shadows in Iso and POV. Add all-hole wall-contact and maximum-power regression coverage.
- Feature-only cache keys; no public deployment or stable shell build change.

## Golf Lah! · 18-hole visual and putting audit (unreleased feature branch)
- Default to the improved isometric camera with consistently exaggerated visual elevation, stronger lit/shaded wall faces, clearer ramp contours, a refined side inspection angle and thematic scenery behind the playable geometry.
- Keep a high-contrast, power-independent gold direction arrow above the ball/cup/flag; retain the simulated dotted path for power and fixed-wall bank prediction. The perspective view also gets an independent heading marker.
- Move the camera toolbar and joystick outside the playable canvas, keeping precision power and pointer capture behavior intact. No course, actual physics, scoring or room protocol changes.

## Golf Lah! · Barrier visibility and aiming (unreleased feature branch)
- Paint terrain, obstacle shadows and solid rails/barriers in separate passes, keeping fixed and moving obstacles legible during camera rotation.
- Aim preview ignores moving barriers only; static banks, actual collisions, hole layouts and room protocol are unchanged.

## Golf Lah! · Premium 2.5D terrain (unreleased feature branch)
- Solid height-field terrain with exposed profiles, ramp shading, downhill markers, cup height/lie information, lower isometric default, animated Top/Side/Iso transitions and local-only camera controls preserving locked aim. Original 18 layouts, physics, scoring and room protocol unchanged.
- Genting layered scenery and moving gondolas, static terrain cache and reduced ambient rendering. No public publication or build change.

## Golf Lah! · 3D Lab (unreleased feature branch)
- Standalone WebGL solo prototype using Three.js r180 and existing match/physics for three original holes. Camera follow, overview, precision angle and short putt power, mobile safe-area layout. No main or public deployment, no stable room/cache changes.

## Golf Lah! · Golfer perspective and larger course (2026123009)

- Optional Golfer POV renders a true low behind-ball perspective with original animated putter. Turn the view to aim, adjust power, and press PUTT; Wide view restores the normal controls. Local-only camera, same authoritative physics, no new room protocol.
- Phone uses the full available width while preserving course aspect ratio; desktop course grows when height permits. Short screens may scroll to reach the controls.
- Genting terrain presentation includes mountain ridges, cliff side faces and Cable Car Drop gondolas; continuous terrain joins no longer draw false cliffs. No changes to hole geometry.

## Golf Lah! · Slower camera controller (2026123008)

- Restore Precision drag-to-aim and the camera joystick as the default. Cap yaw at 0.60 rad/s (67% slower than the original), pitch at 0.38 rad/s, with a 16% dead zone and quadratic stick response. Direct look drag is also slower.
- Keep Aim controller (swipe-to-look) and classic drag-release selectable. No physics, course or network changes.

## Golf Lah! · Public beta and controller controls (2026123007)

- Publish Golf Lah! on the Lepak Lah homepage with an original illustrated tile and BETA label.
- Default Controller mode: swipe the board to orbit more slowly, use a separate aim stick to set the world direction, choose power and press PUTT. Camera drag never shoots; locked aim survives camera movement. Previous drag aim + power and drag-release remain selectable.
- No network, physics or course changes.

## Golf Lah! · Camera and precision putting beta (2026123006)

- Local orbit camera with a virtual right stick, look-drag mode, overhead and reset controls. Aim direction remains aligned with the rotated course.
- Precision mode by default: drag to set direction, choose 2–100% power in 1% increments, then confirm PUTT. Display straight-line cup distance and approximate flat-grass roll in game metres, not the final resting point or cup outcome.
- Classic drag and release remains selectable, with gentler low-power response and return-to-origin cancellation. No physics, room protocol or course changes; direct-link beta only.

## Golf Lah! · Elevation and course challenge beta (2026123005)

- Enlarge the playable coordinate world by 78% (480×720 vs 360×540), retain ball size and maximum speed, and rebalance all 18 original holes with additional banks, bottlenecks, hazard cutouts and turns.
- Restore a power-sensitive, limited simulated aim guide and first-bank marker; keep drag-anywhere input. Guide does not mark the cup or full stopping point.
- Real elevation fields, gravity, slope rollbacks, airborne ramp launches, landing, elevated greens and height-aware wall/ball contacts; render with an oblique orthographic camera and extruded walls/terrain.
- Height included in authoritative shot traces, replays and Chaos. New room namespace isolates incompatible old beta games; revised-course records start fresh rather than mixing different layouts.
- Remains a direct-link beta; physical mobile and real relay tests still pending.

## Golf Lah! · Expanded beta (2026123004)

- Expand to 18 original Malaysian-themed holes, with shallow 2.5D projection, surface effects, moving and rotating hazards, and direction-only drag-anywhere aiming.
- Add Quick, Classic, Full, Speed Golf, Chaos, Office, Sudden Death, Daily Challenge and hole practice; automatic next hole after a three-second scorecard.
- Add private four-letter rooms, 2–8 seats including bots, shared chat/sound, reconnectable seats, host-validated strokes, timers and standings; add three bot difficulties, local records, cosmetic unlocks, reactions, spectating and replay.
- Direct-link-only beta remains hidden from the homepage. Browser/device and public-relay integration testing are pending; no host migration.

## Golf Lah! · Beta aiming (2026123003)

- Aim with a drag originating anywhere on the course. A short directional arrow replaces the predictive trajectory and bounce markers; power and distance now require judgment. Taps alone never putt.

## Golf Lah! · Beta preview (2026123002)

- Publish an isolated, direct-link-only solo physics preview with a prominent BETA label, three original practice holes and no multiplayer yet. Existing homepage tiles and game protocols are unchanged.

## Tai Ti · Responsive table spacing

- Reserve separate layout rows for opponents and the turn indicator/played cards; prevent overlap and clipped cards on short desktop and mobile viewports.

- Tai Ti: explicitly hide undealt cards and disable Ready during dealing, including Safari.

## Tai Ti dealing fix

- Match Sapu's 130 ms dealing cadence; reveal each local card on arrival and lock hand controls until dealing completes.

## Tai Ti and Sapu · Pace and defaults
- Slow Tai Ti shuffle, deal, card flights, trick clear, reactions and bot turns; skip-motion stays responsive.
- Default new Sapu games to three finished regions, retaining explicit custom rules and existing rooms.

## Sapu Semua · Wildcard relocation
- Moving an existing wildcard now costs one move, enforced by the host for humans and bots. Disable relocation when out of moves, and record the movement in the live history.

## Tai Ti · Saved-room rule migration
- Legacy rooms now default to no finishing with 2 on their next round rather than incorrectly retaining standard rules. Show the active rule and whether it changes next round; explicit Off and in-progress rounds are preserved.

## Tai Ti · No finishing with 2
- New optional Malaysian house rule, enabled by default for solo and new rooms. Prevents all-2 finishes, handles stranded 2s without deadlock, and applies to bots and timeouts. Existing rounds retain their rules.

# Cosmetic action colours

- Shared green confirm/play/ready, red pass/leave/end-turn and blue payment/copy controls across the five games. Disabled controls retain their existing styling with muted opacity; keyboard focus and tap feedback improved. No gameplay or protocol changes.

## Unreleased · 2026122909
- Polish player-facing game copy, Tai Ti winner/plural labels, tap targets and dark mode; refresh runtime cache keys.

## Unreleased · Phase 8
- Harden Tai Ti concurrent readiness, duplicate moves, stale snapshots and pending actions.

## Unreleased · Phase 7
- Shared card flight helpers, Tai Ti shuffle/deal/play/trick-clear effects, and an optional skip-motion setting in both card games.

## Unreleased · Phase 6
- Animate Tai Ti avatar rigs and card-holding poses using public state only.

## Unreleased · 2026122905
- Redesign Tai Ti around an original 2.5D mamak table: relative seats, shared avatar choices, centre play, portrait fanned hands and thumb-reachable controls. Keep all rules, timers and manual arrangement.

## Unreleased · 2026122904
- Add configurable move timers across all five games, including untimed Tai Ti card arrangement, legal timeout actions, shared countdown warnings and persisted host deadlines.

## Unreleased · 2026122903
- Share Sapu’s original synthesized sound effects across all games. Add persisted global mute and volume, action and result cues, and countdown warnings.

## Unreleased · 2026122902
- Share room chat across Tai Ti, Betul Ke, Harga Berapa and Siapa Sus. Keep case discussion and spectator restrictions. Add timestamps and shared reactions to Sapu.

## Unreleased · 2026122901
- New rooms in all five games use four uppercase letters. Keep legacy invites and retry conflicting host claims over the existing relays.

## 2026-12-28 — Tai Ti! · 2026122803
- Add a standalone Tai Ti card game to the hub: solo with bots, multiplayer rooms, optional triples, manual card arrangement with rank/suit sorting and a combo builder.
- Continue until all finishing positions are decided; spectate after finishing, view round history, and keep the current play visible on narrow screens.
- Existing games and room protocols remain unchanged.

## 2026-12-28 — Hub artwork · 2026122802
- Replace the Sapu Semua and Harga Berapa homepage covers with simple illustrated card and price-tag icons. Keep in-game artwork and other game covers unchanged.

## 2026-12-28 — Harga Berapa? · 2026122801
- Refresh after-answer reactions in natural Malaysian English; retain existing accuracy tiers, scoring and direction-specific roasts below 20%.

## 2026-12-26 — Modular platform · 2026122607
- Extract shared CSS, theme/router, profile storage, illustrations and relay; separate Sapu engine, artwork, styles and gameplay wiring. Load Sapu logic only when entering its route.
- Keep existing direct links, storage keys, network protocols and artwork; keep Harga room build compatible with 2026122606 while updating the shell.
- Add seeded engine and two-tab Sapu tests, update relay/browser tests for modules, and add a cache-key release helper.

## 2026-12-26 — Maintenance · 2026122606
- Bound library and Harga room connection waits; close cancelled transports and ignore stale callbacks. Preserve the entered room code on join failure.
- Clean up relay timer and route bookkeeping, quiz selection and Harga scoring edge cases. Handle unavailable price/photo responses and insufficient question pools.

## 2026-12-26 — Harga Berapa? · 2026122605
- Match reaction wording to displayed accuracy. Reserve roasts for guesses below 20%, celebrate near-exact guesses and keep 100% for exact prices.

## 2026-12-26 — Harga Berapa? · 2026122604
- Animate the Raja Harga crown and confetti, share tied wins and show personal result reactions. Add 44 product images and 11 labelled illustrations.

## 2026-12-26 — Harga Berapa? · 2026122603
- Add 239 questions and 197 product photos. New solo themes cover tech and gaming, cars, school supplies, TGV movie passes and a Gen Z mix. Vehicle prices use Peninsular private OTR without insurance. TGV passes use corporate voucher prices.

## 2026-12-26 — Harga Berapa? · 2026122602
- Add 478 local retailer WebP photos, responsive cards, on-demand loading and byte-range validation. Reuse permissions unverified. Keep text cards for the 13 items without matching photos.

## 2026-12-26 — Harga Berapa? · 2026122601
- Add five price-guessing modes, separate rooms, local history, audit and simulations. Launch with 491 text questions and an original supermarket cover.

## 2026-12-25 — Sapu Semua · 2026122510
- Increase dark-mode contrast for warnings, timers, attack labels and player scores.

## 2026-12-25 — Betul Ke? · 2026122509
- Added four questions per category and browser-local question rotation across solo and hosted matches. Recycle oldest eligible questions after exhausting fresh ones.

## 2026-12-25 — 1v1 opening balance · 2026122508
- In two-player games the starter plays five cards in hand with three moves available, skipping only the opening draw. Larger games and ongoing turns are unchanged.

## 2026-12-25 — Wildcard tolls · 2026122507
- Wildcard-only regions can collect normal Tol! and Tol Kau! charges, with toll amounts and board counts reflected in previews. A real place is still required for completed-set stars and Pasar Malam. Updated the in-game rule list to include Tol Kau!. Network protocol unchanged.

## 2026-12-25 — Playable wildcards · 2026122506
- Wildcards can be placed without a matching real place and used as RM2 payment assets immediately. Wildcard-only regions remain inactive until anchored; bots can play otherwise unusable wildcards. Existing card IDs, scoring and network protocol remain unchanged.

## 2026-12-25 — Hub refresh · 2026122505
- Refresh requests a new hub URL on every tap to avoid stale shortcut pages. Hide it in games.

## 2026-12-25 — Hub refresh control · 2026122504
- Added a visible Refresh button to the Lepak Lah hub for Safari home screen shortcuts, reloading the page to fetch the latest hub version.

## 2026-12-25 — Siapa Punya Kerja? · under development
- Removed the playable hub link and marked the mystery game as under development while it is reworked. The public card now uses a vague “Something new is brewing. Stay tuned!” message. The standalone files remain in `kes/`; other games are unchanged.

## 2026-12-25 — Siapa Punya Kerja? · 2026122503
- Refined the mystery into English-first, teen-friendly Manglish across interviews, case briefing, hints, notes and ending. Preserved clue rules, solution, saves, artwork and other games; refreshed the scoped offline cache.

## 2026-12-25 — Siapa Punya Kerja? · 2026122502
- Switched the solo mystery to conversational Manglish with clear English clues. Existing saves, answers, artwork and network protocols stay unchanged.

## 2026-12-25 — Siapa Punya Kerja? · 2026122501
- Added a SOLO hub card and the first illustrated Malay case, Teh Tarik Terakhir, under `kes/`. Includes evidence comparisons, interviews, three guidance levels, deduction tools, autosave, offline support and spoiler-free sharing.
- Added exhaustive logic checks and browser scenarios. Existing game and network versions are unchanged.

## 2026-12-25 — Hide Siapa Buat? side project
- Removed the Siapa Buat? card from the Lepak Lah hub while the standalone project is in development. Build 2026122439. Existing games and protocols unchanged.

## 2026-12-25 — Siapa Buat? playable beta
- Enabled the existing Siapa Buat? card to open the standalone GitHub Pages game. Build 2026122438. No changes to existing games or network protocol.

## 2026-12-25 — Siapa Buat? teaser
- Added a non-playable coming-soon card to the Lepak Lah hub for the standalone 3D detective game. Build 2026122437.

# Changelog

## 24 Dec 2026 — Betul Ke? tagline
- **2026122436** — Updated the quiz menu and shared results tagline to “Pandai ke pandai hentam? Cuba jawab.” No gameplay changes.

## 24 Dec 2026 — Betul Ke? party-trivia refinement
- **2026122435** — Refined 81 questions to reduce literal translations, giveaway prompts, implausible alternatives and repetitive basic calculations/device definitions. Preserved question IDs, 500 total, category allocations and difficulty/Malaysian balance. Clarified Sapu Semua and Betul Ke? homepage labels as solo or multiplayer. No gameplay or room protocol changes.

## 24 Dec 2026 — Betul Ke? 500-question release
- **2026122434** — Expanded the Classic quiz from 91 to 500 questions across all 15 approved categories (200 Malaysian, 300 international; 250 easy, 175 medium, 75 hard). Replaced 33 specialist or overly niche questions with more approachable trivia; added source/calc references, familiar Malaysian culture and pop culture. Preserved room protocol, replay, scoring and other games. Added bank count/balance and shuffled-answer regression checks.

## 24 Dec 2026 — Betul Ke? personalized results
- **2026122433** — Rotate 25 user-selected Malaysian end-game jokes across winner, defeat, close-defeat and draw states. Only sole winners get confetti and victory animation; solo practice has neutral results. Retain leaderboard/review and replay. Ten engine scenarios and guest join regression pass; no question or networking changes.

## 24 Dec 2026 — Betul Ke? join fix
- **2026122432** — Wait for relay subscription readiness before starting the guest room timeout; retry hello after readiness, preserve room code on timeout, clear stale resume data, and gate host/guest ticks during connection. Regression test reproduces the old premature closure and passes after the fix. Question bank and other games unchanged.

## 24 Dec 2026 — Betul Ke? Phase 1 public testing preview
- **2026122431 (public testing preview)** — Isolated Classic quiz, lobby and join link, 91-question starter bank, timed answers, scoring/streaks, results/replay, local solo settings and bests. Eight engine scenarios passed including 100 randomized matches. Browser integration test prepared but could not run because Chromium is unavailable; live relay, refresh/reconnection and mobile/desktop smoke tests remain pending. Approved for Pages deployment for testing; Phase 2/3 remain pending.

## 24 Dec 2026
- **2026122430** — Equal opening deal: all players receive five cards; first player also draws two. Updated tutorial/rules. Tested 400 simulated games and 69,174 actions with card conservation.
- **2026122429** — Optional Google Analytics for website visits and host-started/completed Sapu Semua / Siapa Sus matches; sanitized custom event fields and opt-out.
- **2026122428** — Replaced Kellie's Castle with Gua Tempurung; updated artwork and Penang/Perak wildcard while retaining the original card key and RM2 value.
- **2026122427** — Siapa Sus discussion after clue passes, online chat/reactions, tie-break flow, victory screen and session awards/scoreboard.

Earlier changes (summarized; not a complete commit history): Lepak Lah hub, original Malaysian comic card art and meme avatars, light/dark modes, mamak table layout, simplified tutorials, payment and opponent board previews, grouped money, rewind, wildcard anchors, Gajah/spare rules, clearer chat and mobile improvements.

The actual Git history remains the detailed record. This file is the concise handover history; add entries for future runtime releases.


