# Golf Lah! — progress / handoff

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
