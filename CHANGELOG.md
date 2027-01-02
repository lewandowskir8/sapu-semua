## Sapu Semua: closer rules, note colours, one connection rule set (2027010214)
- Money cards take the colour of the matching banknote: RM1 blue, RM2 purple, RM5 green, RM10 red. RM3 has no real note and uses the RM20 orange.
- New cards: Duit Raya x3 (every rival gives RM2), Mall Besar x2 (+RM4 on top of a Pasar Malam), Tol Berganda x2 (doubles the next toll this turn). Teh Tarik 6 to 10, Tak Nak! 5 to 4. Deck is now 107 cards.
- Tak Nak! can cancel a Tak Nak!. Moving a Wildcard on your own turn is free and never resets the clock.
- With 3 to 5 players the starting player draws 1 card on the first turn, not 2. This removes most of the edge of going first.
- Sapu Semua room version is 8. Old and new versions cannot share a room.
- All seven room games now share one set of connection timings (`ROOM_TIMES` in `shared/rooms-ui.mjs`).
- Tai Ti!: a player who drops out is played for after 45 seconds, or at once if they leave. Before, a game without a timer could wait forever.
- Siapa Sus?: the host can continue without a player who has gone silent at the card check or the vote.
- Siapa Sus? and Betul Ke?: leaving a lobby frees the seat straight away.

## Sapu Semua: text cards (2027010213)
- Place cards show just the name in its region colour, with the toll numbers centred. Action cards show the name and one short line explaining them. Money and Wildcards match.
- Collected cards stack like tucked tickets, so every place name shows. The header counts how many of the region you have, and the toll row shows what 1, 2 or a full set earns. Rivals' tables show each region's name and count.
- Place pictures no longer load, so the game opens faster. Rules and deck are unchanged.

## Golf Lah! Fairer courses (2027010212)
- Pulau Kecil and Pasar Malam Finale: ramps start at the tee and stay out of the dry route. Parking beside the ramp no longer beats jumping, and no aim clears the gap for free.
- Longkang Crossing: wider bridge. It was the only way across and cost almost a penalty a round.
- New rare hole-in-one lines on Roti Corner, Roti Terbang, Jambatan Kayu, Longkang Crossing, Rooftop Rush and Neon Pinball. Apam Balik Dash is no longer a coin-flip ace.
- Pars now match how the holes play, 63 over 18 holes instead of 74. Course revision 9 starts fresh best scores.

## Golf Lah! Daring ramps (2027010211)
- Remove every pipe. Players could park beside one and tap in, so there was no risk.
- Sawah Bend, Pulau Kecil and Pasar Malam Finale now have a ramp jump. Landing it saves strokes. Missing it costs two extra strokes and sends you back.
- Sawah Bend: a jump that clears the gap now has a fair landing area and a short putt. Course revision 8.

## Golf Lah! Fairer shortcuts (2027010210)
- Pipe exits move about three times further from the cup. Roughly 1 in 3 attempts still gets through, but only about 1 in 10 drops straight in; the rest leave a putt. Where the ball enters the pipe decides where it comes out, never a random roll.
- Sawah Bend: the cup moves to the right side and a small pond waits behind the landing area, giving the ramp the same odds.
- Hard bots no longer get stuck repeating a shot that goes nowhere. Course revision 7.

## Room security and accessibility (2027010209)
- Seal every room message between one player and the host with per-seat keys. Knowing the room code no longer lets someone read another player's hand or role, or act in their name. Keys survive a refresh. Older builds cannot join newer rooms; everyone refreshes once.
- GOLF LAH!: the score sheet is a proper dialog with focus and Escape. Putt by keyboard: arrows aim and set power, Enter putts.
- Menus and lobbies use text of at least 14px. Long words and enlarged text no longer push menus sideways.

## Golf Lah! Sawah Bend launch ramp (2027010208)
- Replace the Sawah Bend pipe with a real launch ramp that flies the ball over the gap to the cup side. Soft launches fall in the gap. Course revision 6.
- Remove the gold flags, so the only flag on a course is the cup.

## Golf Lah! Risky pipe shortcuts (2027010207)
- Nine courses get a gold-flag ramp and pipe in a formerly empty corner. Too soft rolls back, too hard lands in the water behind it. Seven drop the ball in the cup; the two par 5s leave a tap-in.
- Mouth size and entry speed are tuned so a decent attempt gets through about 1 in 3. Outcome depends only on aim and power, never a random roll.
- Distant ramps no longer draw cracks across walls. Course revision 5.

## Golf Lah! More obstacles (2027010206)
- Add guards, posts, side walls and blocks to 14 of 18 courses so no hole is only a straight line and gate timing. Paddy Putt is now par 3 and Rooftop Rush par 4. Course revision 4: older rooms and personal bests stay separate.
- Regression check: aiming straight at the cup never aces any hole at any sampled power or gate timing.

## Harga Berapa? wording (2027010205)
- How to play now says to guess the regular price, not the sale price.

## Harga Berapa? Jaya Grocer price corrections (2027010204)
- Recheck all 322 Jaya Grocer products against the store and correct 85 to the current regular single-unit price. Four drinks and ice creams were stored at their multipack price. Other retailers unchanged.

## Golf Lah course redesign and quiz corrections (2027010203)
- GOLF LAH!: rebuild all 18 original courses around distinct shot routes, including shaped fairways, banks, slalom, water crossings, raised greens, a supported covered passage and a ramp shortcut. Course revision 3 separates new geometry from older rooms and bests.
- Move the Skybridge cup off the straight tee line, align the Apam Balik jump pad with its ramp, and correct the Paddy Putt slope hint. Scenery towers, stalls and roofs now stand upright in every camera view.
- Fix Chaos line-ups of 6 to 8 players starting over a cutout on three courses.
- Repair the outdated Golf browser suites and add live 10% and 20% putt, Chaos start and Skybridge checks.
- BETUL KE?: curated rival answers for about 340 film, music, gaming, founder and technology questions. Correct four wrong facts, remove nine distractors that could also be right, and mark self-answering founder questions as Easy.
- HARGA BERAPA?: label four LED tube listings as packs of 20. Prices unchanged.

## Lepak Lah catalogue and course refresh (2027010202)
- HARGA BERAPA?: 1,000 products, including 270 additional Malaysian retailer listings and local official retailer photos, 150 sports items and 55 running shoes. Add sports quick theme. Photo reuse permission remains unverified at owner direction. Keep price evidence and photo source links; legacy saved rooms use the original pool.
- BETUL KE?: 2,000 questions across 18 categories, 250 Sports questions, and 105 legacy distractor/difficulty/clarity reviews. Add new source-linked packs and family-diverse rotation while retaining stable IDs.
- GOLF LAH!: refresh all 18 original 2.5D layouts with angled banks, staggered pegs, narrower passages and an additional terrain wave. Short-putt calibration strengthens 10–20% power; cup entry is directional and speed-sensitive, not auto-aim. Original tee and cup positions retained except safe Pulau Kecil tee adjustment; friends need matching course revision. Archive legacy course bests, preserve lifetime records.
- Preserve the public JUTAWAN beta and existing unrelated game rules. Browser/device integration remains pending on working Chromium.

## JUTAWAN! public beta (2027010201)
- Add the tested JUTAWAN! board game to the Lepak Lah game shelf with local routes, the shared profile, theme and room UI, and a Beta label. Includes property-only trading, strategic bots, synchronized pawn hops and readable rent receipts.
- Release the game from feature/jutawan at b8f9ab1 without merging its branch or changing any other game rules.

## Lepak Lah platform refresh (2027010102)
- Release Phases 1–3: shared brand typography, profile, navigation, theme, lobby and room UI for all six active multiplayer games; lighter Sapu lobby and redesigned Golf lobby.
- Integrate Golf beta physics (resting-ball barrier contact, elevated wall geometry and short putts), synced release timing and visual prediction with the public random course order, default drag control, power HUD and wall locator/POV cutaway.
- Cached legacy Golf guests use receipt-time validation without lag compensation. Existing profiles, records and non-Golf protocols are retained. No public matchmaking added.
- Node regression and cache checks completed; browser/device verification remains separate.

## Unreleased: design system Phase 3
- Standardized lobby branding, navigation, profiles, play choices, settings and real player state across Tai Ti, Betul Ke, Siapa Sus and Harga Berapa; aligned Sapu lobby and result presentation.
- Reused existing room codes, invitations, chat and timers. Kept engines and wire formats compatible; no publication. Browser regression verification is pending because Chromium is unavailable.

## Unreleased: Lepak Lah design system (Phases 1 and 2)
- Centralize the existing homepage title typography and shared header, profile, theme and lobby styles; declutter Sapu Semua without changing rules or networking.
- Add focused component tests, browser test harness and design-system handover. Browser checks require a working Chromium executable. No release.

## Platform room standardization (review branch)

- Shared private room entry, 4-letter code, copy/share invites, lobby player count and wait states across Sapu Semua, Siapa Sus, Betul Ke, Harga Berapa, Tai Ti and Golf Lah. Existing room formats remain supported.
- Sapu uses the common responsive chat dialog with its original host-ordered packet protocol. Siapa Sus guest joins now time out and can be cancelled.
- Lazy-load Sapu markup from its own folder and move active Siapa Sus code into `sus/`; retain old root scripts solely for cached clients. Add a task-to-file map and consistent build keys.
- Private rooms only; no new public matchmaking or changes to game rules.

## Player-facing copy cleanup (2026123102)
- Use plain punctuation in game titles, player ranges, prompts, scorecards and quiz text. Golf Lah! (Beta) replaces the long-dash title.
- Normalize visible Harga product names without changing catalogue IDs, evidence or price data. No rules, physics, artwork, multiplayer protocols or game state changed.

## Golf Lah! · Ball depth and golfer camera (2026123101)

- Across all 18 holes, use projected wall and rail face depth to show a dotted ball locator when a fixed or moving barrier hides the ball. The ball no longer appears to sit on top of that barrier.
- Golfer POV cuts away nearby walls entirely behind the addressed ball, preserves walls ahead, and places a smaller putter below the ball at rest.
- No course layout, collision, aim prediction, scoring, room protocol or mode changes. Release cache keys updated.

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


