# Golf Lah! — development plan

Branch: `feature/golf-lah`, based on main `e9090f7e797b9149739428691a2143e766fc6d77`.
Kir approved direct-link publication of the Phase 1 beta on 30 Dec 2026. Kir subsequently requested the expanded beta and all gameplay recommendations. Keep the homepage tile hidden; release remains direct-link-only and beta until device and live-relay tests pass.

## Research (public descriptions, 30 Dec 2026)
- [Plato Mini Golf](https://platoapp.com/ms/permainan/mini-golf): drag and release, few players, short rounds, hazards and round points. Adopt simple putting and minimal interface, not their layouts or race scoring for Classic.
- [Golf Battle](https://play.google.com/store/apps/details?id=games.onebutton.golfbattle): accessible controls, simultaneous play, trick shots, varied surfaces and obstacles. Adopt readable obstacles and quick restart; no gear advantage or progression gates.
- [Golf With Your Friends](https://www.team17.com/news/golfwithyourfriendsteam17): themed holes, modes, trails, modifiers and editable course concept. Keep competitive rules separate from chaos.
- [Walkabout Mini Golf](https://store.steampowered.com/app/1408230/Walkabout_Mini_Golf/): natural putting, handcrafted courses, practice and private 8-player rooms. Reward course mastery.
- These are desk research, not hands-on play or measured reverse engineering. Camera, detailed physics tuning, animations and sound are original design choices, not copied or claimed to match any game. Fixed overhead camera, short restrained feedback, original procedural artwork; sound design in Phase 5.

## Architecture
The repo has static ES modules, GitHub Pages on main, no bundler. Reviewed AGENTS, README, relevant rules/changelog, shared hub/platform/network and release helper.
Shared relay uses encrypted MQTT and Nostr fallback; existing `roomCode`, `hostRoom`, shared chat, sound, timers and profile are exposed by hub. Build shell and protocol versions are separate. Existing rooms rely on the original host (no automatic host migration); keep the host tab open. New golf protocol namespace and independent state; reuse shared APIs in Phase 3 without changing other games.
- `golf-lah/physics.mjs`: pure fixed-tick simulation, validated normalized shot, deterministic state, preview/replay.
- `courses.mjs`: declarative geometry, surface zones, hazards, moving obstacle definitions. Original holes only.
- `renderer.mjs`: side-effect-free board drawing; browser scaling separate from physics units.
- `input.mjs`: pointer gesture, touch cancellation, coordinate mapping, shot power.
- `prototype.mjs`: Phase 1 practice shell; later replace with rules/controller UI.
- Phase 2: rules and bots modules consume pure physics; scores/penalties/caps/turn progression are outside physics.
- Phase 3: host validates shot id, turn, round, bounded vector, start state/tick; host simulates authoritative outcome. Guests animate accepted shot; reconcile from host snapshots. Persist host/guest seats, version and revision; duplicate messages idempotent. Timers only during ready-to-act. Do not claim cross-device bitwise determinism or anti-cheat before verification.
- Phase 4: broaden geometry/mechanics and validate 18 handcrafted holes across six Malaysian settings.
- Phase 5: finishing visuals, audio (shared preferences), reduced motion, accessible mobile scorecards.
- Phase 6: Office, Race, Chaos, Full, Daily, local records; define ties, fair clocks, collisions explicitly.
- Phase 7: regressions, browser/mobile/relay/reconnect checks, docs, release build/cache update and explicit permission before merge/deployment.

## Gates
1. Three isolated prototype holes; fixed step, collision, friction, recovery, water, cup speed, guide accuracy; real browser input checks when possible. No multiplayer/scoring modes yet.
2. Solo and Quick Match with scoring, bots; simulation and rules tests.
3. Private 2–8 seats; reconnect/duplicate/host authority tests on local relay and real relays when available.
4. 18 playable holes, balance and bot simulations; Classic 9 holes.
5. Polish and responsive validation.
6. Extra modes only once baseline is stable.
7. Check build, regression, performance and approved release.

Keep commits phase-scoped. Update GOLF_LAH_PROGRESS.md after each phase. Resume from this plan and progress, not the previous chat.


## Expanded beta checkpoint (2026123004)
Implementation covers phases 2–6 in one cohesive feature update; core automated gates and course rendering passed. See GOLF_LAH_PROGRESS.md for results. Release gate remains partial: browser/actual mobile and public relay tests must be run before homepage visibility. Polish deliberately uses light Canvas 2.5D rather than full 3D. Actual airborne ramps, portals, fans, moving platforms and one-way gates are not implemented; add only if they improve gameplay after feedback. Next: test two real phones, tune course balance and add more distinctive course shapes after playtest.


## Elevation/challenge checkpoint
Replaced cosmetic tilt with fixed oblique height-aware rendering and deterministic elevation, ramp/launch/landing physics. Revised courses, first-bank guide and isolated golf v2 room protocol. Fixed camera and Canvas remain intentionally lightweight. Further art/layout polish and actual phone testing remain the next gate, not an exact reproduction of a commercial game.


## 3D experiment (separate branch)
Prototype renderer in `golf-lah/3d/`, shared physics/match modules unchanged. Gate: actual browser/mobile tests on Paddy Putt, Roti Terbang, Cable Car Drop; only then integrate with rooms and expand remaining 15 holes. Keep main and stable release intact until Kir explicitly approves merge.


## Revised priority: premium 2.5D
Keep the 18 original layouts and authoritative physics. Test the terrain mesh / camera presets in the original `/golf-lah/` interface on `feature/golf-lah-3d`, preserve the standalone three-hole Three.js experiment as optional development work. Real device tests and Kir's approval are mandatory before main merge.
