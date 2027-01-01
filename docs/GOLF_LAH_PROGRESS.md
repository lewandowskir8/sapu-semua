## Platform release (1 Jan 2027, build 2027010102)
- Integrated the dedicated Golf beta at e377e094 with the public renderer and input improvements. Keep the feature branch as the beta development baseline. Default drag and release, shuffled course modes, power HUD, wall occlusion adapted to tessellated terrain and compact putter all retained.
- Shared visual lobby, player profile, room entry and chat. The 2.5D game remains the default, standalone solo 3D lab remains separate.
- Cached guest fallback uses receipt-time validation and legacy hosts skip unshared motion prediction. Timed peers retain sequence, host-clock and lie validation. Browser and mixed-version live relay tests remain pending.

## Ball depth and golfer camera — public beta (31 Dec 2026, build 2026123101)
- Wide view compares projected wall/rail face depth against ball centre; hidden balls use a dotted locator, not a solid sphere or misplaced shadow. Includes moving barriers at the render tick. Partial occlusion is approximated by centre depth rather than full per-pixel depth.
- Golfer POV uses camera-only cutaway for nearby walls entirely behind the addressed ball, with smaller putter head below the ball at rest. Ahead obstacles, actual physics, courses, aim prediction and multiplayer unchanged.
- 55 Node tests passed (including 18-hole bot tests), 144 native Canvas frames across all 18 courses and four headings in both renderers; inspected montage. Three known-hole scoring test fixtures now pin the random course draw so the prior randomized course feature does not invalidate them. Build update and check passed. Browser suite attempted but Chromium executable missing behind its launcher; actual phone testing pending.
- Next: verify actual phone camera cutaway and low-angle wall locator during play.

## Premium 2.5D terrain pass — experimental branch (30 Dec 2026)
- Branch `feature/golf-lah-3d` only, based on `09569090d2b902d54114655c718a754c16046cbe`. Main stays at its existing release. Local preview: `http://localhost:8000/golf-lah/` (not the standalone `/3d/` lab).
- Default camera is a lower isometric orbit. Iso, Top and Side presets blend over 300 ms (instant with reduced motion); locked shot vectors survive camera-only changes. Existing slow joystick and separate precision power unchanged. Slope toggle controls the downhill chevrons and cup elevation/lie grade readout; contour cues remain subtle. Height differences are fictional game metres.
- Terrain geometry follows the existing physics height planes, including exposed perimeter/void faces, continuous ramp seams, exact hazard/surface boundaries, real raised rails, crest and valley. No physics, course definitions, scoring, room packet or Three.js lab changes. Six existing elevation courses benefit directly; flat courses remain flat. Painter ordering is approximate, with deliberately readable balls/guide over terrain. No new curved terrain physics.
- Existing original thematic palettes/scenery retained. Genting has layered silhouettes, cliff strata and slow moving gondolas. Cached static terrain layer for non-moving/dry courses; ambient frames scheduled at ~30 Hz when no ball or camera motion; hidden tab rendering paused. Branch-local module query revision `terrain1`; public build/cache version intentionally unchanged for unreleased branch.
- Tests: all 45 existing/new Node tests passed (including 18-hole bot matches and local relay); 72 native Canvas renders across all 18 holes at iso/top/side/rotated angles, five elevation-hole montages visually inspected. Native renderer benchmark observed ~11.7 ms average, 50.9 ms max (cold frames); not a browser/mobile performance result. Syntax checks passed. Browser suite attempted, all cases blocked before navigation by missing Chromium binary. Real Safari/Android and actual browser cache/UI/relay validation pending. No deployment, no release build bump/check.
- Next: Kir tests the branch locally, especially Cable Car Drop, Bukit Climb, Highland Switchback and Skybridge. Tune visual depth and mobile performance following device feedback before asking for merge approval.

## 3D Lab — separate experimental branch (30 Dec 2026)
- Branch `feature/golf-lah-3d`, base `942ab19a5cb0a32e5adf5ab3c04c21c262756074`. No main merge or publication authorized. Standalone path `golf-lah/3d/`.
- Pinned Three.js r180 MIT vendor, depth-tested terrain, three existing courses, camera follow and overview, pinch/zoom, fine short-putt slider, single-degree adjustment and explicit PUTT. Uses existing course definitions, physics and match scoring; no stable runtime/network edits. Solo-only lab, no rooms or shared records yet.
- 17 Node tests passed (5 new model tests + 12 existing physics tests, including the seeded stress run). Syntax passed. Browser smoke test attempted but Playwright Chromium binary missing; no WebGL visual or phone compatibility claim. Public Pages still serves main; only branch-local preview available.
- Resume: read golf-lah/3d/README.md, run browser gate and inspect all 3 holes (including short shots and actual Safari), then tune graphics and consider opt-in integration after approval.

# Golf Lah! — progress / handoff

## Golfer POV and larger screen (30 Dec 2026, build 2026123009)
- Full-width portrait board, larger desktop height-fit. Optional perspective camera behind ball, near-plane clipped geometry, height mesh, raised walls, guide, animated putter, power confirmation. Wide and Top modes retained. POV heading controls use existing slow joystick or drag; no physics or protocol edits. Genting mountain scenery, visible cliff base and Cable Car Drop gondolas.
- 40 automated Node tests passed, including perspective projection, near clipping, mesh height/cutouts and prior physics/bot/room tests. Native Canvas rendered 72 views across all 18 holes (not browser tests). Actual mobile testing pending.

## Slower camera joystick (30 Dec 2026, build 2026123008)
- User requested prior joystick camera default; restore Precision drag-to-aim with power confirmation, 0.60 rad/s yaw, 0.38 rad/s pitch, dead zone and quadratic speed response. Keep optional Aim controller swipe-camera mode and classic drag-release. Public homepage remains unchanged. No physics or network changes. 37 Node tests passed; build and syntax checks passed. Physical mobile testing pending.

## Public beta and controller controls (30 Dec 2026, build 2026123007)
- User approved homepage publication with beta label. Original illustrated game tile added. Default controller: slow direct board swipe camera, aim stick sets world direction, release locks, power slider and explicit PUTT. Retain prior drag aim + power and classic drag-release in settings; preserve locked aim during camera-only changes. No physics or network protocol changes.
- 36 Node tests passed; build and module syntax checks passed. Playwright launch blocked before tests by missing Chromium binary; real phone testing remains pending.

## Camera and precision beta (30 Dec 2026, build 2026123006)
- Local adjustable orthographic orbit, virtual right stick, right-mouse/Look drag, overhead, reset; projection and inverse input follow yaw/pitch. All 18 holes fit across tested angles. Camera state never affects host physics or room packets.
- Default Precision controls lock direction on release; explicit PUTT confirms independent power (2–100%, 1% increments), estimated flat-grass roll and straight-line cup distance (40 world units per game metre). No cup-outcome prediction. Classic drag-release persists as a local preference, now with softer low-power curve and 12 CSS pixel return-to-origin cancel circle.
- No new courses or obstacle mechanics in this feedback pass. 35 Node tests passed, including 2,700 random shots, 54 bot-hole rounds, camera inversion and input lock/cancel. Build and syntax checks passed. Playwright could not start Chromium; six browser cases did not run. Physical phone testing remains pending.

## Elevation/challenge beta (30 Dec 2026, build 2026123005)
- User rejected the shallow visual tilt and direction-only aim. Original 18 layouts enlarged to 480×720 (78% larger coordinate area); same RADIUS and max shot speed. More walls, cutouts, bottlenecks, ramp/bridge routes and actual z coordinate, velocity, gravity, rollbacks, launches, landings, elevation-aware contacts, cup and flight interpolation. Genting hills, KL Skybridge, Pasar ramp jump. Orthographic 2.5D Canvas, not a full 3D camera or copyrighted game recreation.
- Limited power-dependent guide uses same deterministic physics, at most one bank and short continuation; does not show final stop/cup capture. Moving obstacle prediction uses phase sampled at 12-tick intervals. Dry cutouts reset with a stroke penalty.
- Isolated golf v2 room namespace and session key to avoid incompatible geometry/flight traces with old clients. Old records retained under old key; new course PBs/cosmetics restart in v2.
- Automated regression suite includes 2,700 random shots, full 54 bot-hole match, terrain, ramp, airborne/landing, cup elevation, guide, height trace and out-of-bounds. 30 tests passed; Hard 51 strokes and Normal 53, both holed all 18; Easy 107 strokes and reached seven caps. All 18 courses rendered in native Canvas. Full Playwright suite still blocked by missing Chromium executable. Previous live desktop smoke tested putting on beta 2 only. Next: phone and real relay checks, tune courses from user feedback.

## Expanded beta (30 Dec 2026; build 2026123004)
Implementation commit: 15a4a6e1d8d2d402607f3ee6ee55ed26d7990417. Direct-link scope retained, no homepage tile. 
- 18 handcrafted holes across six themes, original procedural scenery, raised walls, wood bridges, slopes, boost, ice, sand, mud, water, moving barriers and rotating obstacles. Shallow 2.5D projection with inverse pointer transform; direction-only aiming and power retained.
- Host state machine: Quick 3, Classic 9, Full 18, Speed Golf, office, chaos, sudden death, daily, practice. Independent simultaneous shots normally, turn-based office and chaos; authoritative fixed-step shot traces, three-second scorecard and automatic progression, stroke limits, timer choices, final standings and ties.
- Private 2–8 seats with bots, four-letter code, share link, chat, retry/rejoin, local records, cosmetic unlocks, shot feedback, spectate/replay. No global leaderboard or host migration. Office suppresses gameplay cues; shared volume settings available.
- 25 automated Node tests passed (0 failed): physics incl. 2,700 seeded stress shots and route search across 18 holes, input inverse projection and cancellation, host scoring/timers/duplicate shots, collision mode, records deduplication, local room transport and 54 bot-hole rounds. Hard 37 strokes/18 holed; Normal 41/18; Easy 62/15, remaining 3 capped. All 18 physically rendered using native Canvas; not an actual browser. Node syntax checks passed. Browser suite attempted, blocked before navigation: /usr/lib/chromium/chromium missing; no device/browser cases passed. Real public relay, Safari, Android and two-device game still need testing.
- Known limits: no 3D airborne physics, portals/fans/moving platforms/one-way gates; rectangular base layouts, individual obstacles vary. Guest reconnect uses saved seat; original host availability required. Current release remains beta. No unrelated runtime logic changes; shared cache keys bumped.
- Next: actual phone and multi-device beta feedback, tune harder holes and visual variety, verify relay/reconnect, then consider homepage promotion only with approval.

## Beta feedback (30 Dec 2026)
Direction-only arrow replaces full prediction; drag anywhere on the board. Power meter retained, physics unchanged. Tap without a drag cancels; controls outside board are not aiming targets. Updated input regression and browser suite.

## Beta publication (30 Dec 2026)
Kir approved a direct-link-only phone-test beta. BETA label and solo-only scope are visible; no homepage tile. Shared cache build 2026123002 includes Golf Lah modules. The browser/device gate is still pending. Live URL: https://lewandowskir8.github.io/sapu-semua/golf-lah/

## Phase 1 — physics prototype (30 Dec 2026)
Status: implementation and automated physics gate passed; actual browser/input gate pending (environment blocker). Do not start multiplayer or claim device compatibility until the browser gate is rerun.

Base: main `e9090f7e797b9149739428691a2143e766fc6d77` (build 2026122913). Feature branch `feature/golf-lah`. Commit message: `Golf Lah: build isolated deterministic putting prototype`.

### Completed
- Desk research and architecture review in GOLF_LAH_PLAN.md.
- Standalone static Canvas prototype with three original holes: Paddy Putt (par 2), Roti Corner (par 3), Longkang Crossing (par 4).
- Fixed 120 Hz simulation, radius-aware rectangular collisions, adaptive substeps bounded by relative mover/ball speed, rolling resistance, grass/sand/mud/ice, speed-limited cup, water recovery, finite-state and timeout safeguards, simple triangular-wave moving gate.
- Pointer capture, pull-to-aim, inverse release, dead zone, clamped power, single active pointer, cancel on Escape/lost capture/blur/hidden tab. Prediction and actual motion use identical simulation; preview shows first bounce, stops dots before second.
- Procedural themed board, full-course view, power meter, ball trail, reduced-motion support, portrait/landscape CSS, ssTheme preference reuse, manual hole select/retry. Render on demand; rolling simulation pauses if hidden in this local prototype.
- Runtime files total ~28 KB raw, no assets or third-party runtime dependencies.
- No edits to hub, shared modules, existing games, build/cache marker or existing docs. No publication/merge.

### Tests performed
- `node --test golf-lah/physics.test.mjs`: 13 passed, 0 failed. Includes 450 seeded stress shots, three bounded-search finishing routes, distinct surfaces, wall tunnelling (one-unit wall), corner collision, speed-aware cup, hazard/invalid/timeout recovery, moving obstacle, exact repeated preview/live state and event equality, invalid shot and drag power handling.
- `node --check` on all new .mjs and .cjs: passed.
- Downloaded the relevant exact main revision source into a temporary isolated checkout, added Golf Lah prototype, ran `node scripts/build.mjs --check`: passed (2026122913).
- Existing Sapu engine (100 seeded matches, 13,177 moves) and wildcard relocation regressions passed; existing Tai Ti engine (300 matches, 14,078 turns) and no-finish-with-2 rules (120 matches, 5,793 turns) passed. Other existing game runtime/browser regressions were not run.
- `node --test golf-lah/browser.test.cjs`: attempted; blocked before any page loaded because installed Chromium wrapper points to a missing binary. No browser cases passed. Suite covers desktop mouse, iPhone/Android-sized Chromium touch emulation, landscape, cancellation, hole-in-one, selector/reset, theme and overflow. Not physical iPhone Safari/Android testing.

### Known limitations / design decisions
- Only rectangular collision shapes and rectangular surface/hazard zones; slope acceleration hook exists but full elevation/slopes/ramps, portals, fans, rotating obstacles, ball-to-ball and other mechanics are Phase 4/6 work. Gate uses simulation time (frozen at rest), so aim remains repeatable; no idle timing challenge yet. Water entry uses ball centre. Recovery restores prior lie, or tee if no longer safe. No penalty scoring beyond counting putts in this prototype.
- Deterministic within a tested JS runtime with fixed ticks; cross-engine floating-point equality, human feel, touch reliability, layout and real-device performance are not yet verified. Host will own result rather than trusting client float state.
- No bots, scoring rounds, Quick Match, Classic, networking, chat, records, final artwork or SFX. No homepage tile and no new network protocol. Shared BUILD intentionally untouched.
- Browser suite uses emulated Chromium device profiles; actual Safari/physical Android remain a separate real-device check. Prototype not keyboard-playable beyond cancel, to address in UX polish.

### Resume
1. From repo root on feature/golf-lah: `node --test golf-lah/physics.test.mjs`. Serve locally with `python -m http.server 8000`, open `http://localhost:8000/golf-lah/`.
2. Install Playwright Chromium in a permitted development environment or supply `CHROMIUM=/path/to/chromium node --test golf-lah/browser.test.cjs`. Test physical Safari and Android if possible; tune drag/feel, viewport, gate and cup if needed. Do not publish to test without approval.
3. Phase 2: add pure scoring/rules, round progression, caps and penalties, deterministic bots with bounded shot search, Solo Practice and 3-hole Quick Match. Keep protocol independent, update this document and commit separately.



## Barrier visibility and moving-obstacle aim preview (feature/golf-lah-3d)
- Base: `01be3d4fd584d4e97b8f86619e93e293298b7b72`. Scope: original premium 2.5D course renderer and shared aim preview; no change to course data, authoritative physics, room protocol or stable publication.
- Replaced the single terrain/obstacle centre-depth queue with terrain, ground-shadow and solid-barrier passes. Rails and barriers retain camera-depth order relative to one another. At steep terrain overlaps, barrier readability takes priority over physically exact terrain occlusion in the orthographic renderer.
- Guide simulation uses the existing physics against a shallow course copy without moving obstacles; still banks off fixed walls and responds to terrain, water and surface friction. Real shots continue using the complete course, including moving and spinning obstacles. Both Wide and Golfer POV share the preview calculation; the latter retains its perspective depth occlusion. Guide cache no longer invalidates on mover timing.
- Branch-only runtime import revision `terrain2`; shared BUILD unchanged because this is not a public release.
- Tests: `node --test golf-lah/*.test.mjs`: 50 passed, 0 failed, including guide phase/real collision regression and 1,152 recorded Canvas paint-order frames spanning all 18 holes, twelve yaw angles (30-degree increments), three pitches and three mover phases on moving-obstacle holes. Syntax checks passed for all changed JS.
- Additional local native Canvas raster audit: 648 rendered frames (all 18 holes × 12 yaw angles × 3 pitches); sampled 1,872 fixed barrier instances and 252 moving barrier instances. All 2,124 had visible opaque top or side pixels; seven low-angle/overlap cases were side-only at the sampled points. Inspected Genting side views visually. Native Canvas is not a browser/device test; actual iPhone Safari and Android verification remains pending.
- Next: pull the feature branch and inspect the affected holes on a real device; keep the experimental renderer out of main until approved.

## Comprehensive visual and short-putt audit (feature/golf-lah-3d)
- Base: `0921f1ecccc81be3bd3b7d8bd351c48fffa4fbbf`. Audited all 18 original course layouts with pre/post contact sheets (default iso, rotated low view and overhead) and close-cup renders. No edits to level definitions, actual ball dynamics/collision heights, scores or network protocol.
- Root causes: the previous guide intentionally clipped at cup proximity/short stopped shots, then omitted its arrow when fewer than two points survived. Projected strokes also shrank under low pitch. A shared screen-space gold heading marker now renders after cup/flag/balls and retains a 26 CSS pixel length; dotted simulated roll remains independent. The marker follows the selected world-plane heading, not a guaranteed stopping point. The near-cup flag fades while aiming. Golfer POV shares marker painting, while its path retains perspective occlusion.
- Orthographic default now yaw −0.24 rad, pitch 0.77 rad (about 44°); side preset pitch 0.42 rad (about 24°). Render-only 1.28× vertical factor consistently applies to terrain, obstacle heights, cups, ball, camera fit and depth ordering. Top is still true overhead. Wall face light is fixed to world orientation; darker side/edge shading and stronger slope contour contrast improve depth cues. Existing ground-shadow-before-solids ordering retained; duplicate ball shadow removed. Malaysian backdrop scenery is behind all playing geometry, including when orbiting.
- Camera control buttons and stick are now outside canvas in normal controls layout, retaining the existing pointer capture and precision slider. Small portrait screens can still scroll; no forced tiny course. Added an explicit browser layout/2% power regression case and adjusted controller test for the relocated joystick. Branch-local runtime cache revision `terrain3`; no shared BUILD bump (unreleased).
- `node --test golf-lah/*.test.mjs`: 52 passed, 0 failed, including 1,152 paint-order frames, 10,368 near-cup marker direction/length cases (18 courses × 4 logical viewport widths × 3 pitches × 12 yaw angles × 4 shot vectors), a render-order assertion beside every cup, and golfer-view reticle checks. Syntax checks passed.
- Native Canvas raster checks on final code: 648 frames spanning all 18 holes × 12 yaw angles × 3 pitches. All 1,872 fixed + 252 moving obstacle instances sampled visible; 3 side-only at sampled locations. Another 216 near-cup 2% power renders (18 × 4 widths: 280/320/390/520 × 3 views) all contained the gold arrow shaft at the expected point. Visually reviewed the default, low-angle, overhead and close-cup contact sheets. Extremely shallow angled views can still foreshorten terrain due to orthographic perspective; no exact 3D depth buffer.
- `node --test golf-lah/browser.test.cjs` attempted: all 10 cases blocked in browser startup by missing Chromium executable; no page was loaded and no real-device/touch-performance test passed. Native render checks and existing pointer simulations are not DOM/browser testing. Next: pull the branch and test actual Safari/Android and desktop controls, especially short portrait screens. No main merge or deployment.
