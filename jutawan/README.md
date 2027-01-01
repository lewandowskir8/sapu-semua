# JUTAWAN!

Beli. Sewa. Kaya. Open `jutawan/` from the branch hub over HTTPS or localhost. Quick Play fills the selected seats with bots immediately. For friends, choose a mode and capacity, host a room, share its four-letter invite and optionally add bots. Keep the host tab open. Rejoin from the same tab after reloading.

## Rules

Roll once, then buy, upgrade or pass when offered. Rent, events and tax settle automatically. Tap any tile for details and a player for the wealth breakdown. An owned property shows rent, with average rent for utilities. The numbered badge is the owner. The round tokens are the players.

- The winner is the first to reach the target after a transaction. Net worth is cash plus property and building cost. There is no borrowing. A free upgrade counts as a grant.
- Quick starts at RM1,000 and pays RM200 per lap. Standard pays RM220 and Long RM165. Presets grant RM70 per later seat in the randomized starting order. Custom uses equal starting cash. Falling RM600 behind gives RM55 extra on crossing START.
- The bank resells deeds for 80% of invested value. If short on a bill, sell automatically from cheapest loose holdings before breaking sets. Pay only the funds recovered. No elimination or missed turn.
- Upgrade on landing up to three times. A full three-lot district pays 1.45 times rent. A transport or utility pair pays 1.35 times rent.
- Offer one property per side with one cash adjustment, or buy a property for cash. The value gap cannot exceed 25% of the smaller side. Offers expire after 30 seconds. No exchange subsidy. Bots evaluate incoming offers but do not initiate trades.

## Code

`economy.mjs` owns tile order, rules and modes. `engine.mjs`, `bots.mjs` and `trades.mjs` are independent of the DOM. `rooms.mjs` uses the platform relay, seat credentials, monotonic snapshots and session storage. The host alone resolves dice, deadlines and transactions. Concurrent intents must match the current match and revision. Each deed also has a generation counter. The browser host remains trusted. There is no server referee, automatic host migration or public matchmaking.

## Checks from the repository root

Run `node --test jutawan/tests/*.test.mjs`. Serve locally, then open `jutawan/tests/browser.html` and repeat with `?seats=3` and `?seats=4`. The fixture uses real page frames and BroadcastChannel, with a fixed opening roll for repeatability. Use a fresh browser context as it creates local test profiles and session seats.

Run `node jutawan/tests/sim.mjs 2000 Quick`, then repeat with `400 Standard`, `200 Long` and `800 Quick skip`. The last run makes seat index 0 pass on paid upgrades. Seed 1701 per command. Simulations use the real rule engine and bot choices with no voluntary trades. A stall means reaching turn 1,200 without a winner.

| Seats | Quick rolls | Bot pace min | Quick model min | Standard model min | Long model min | Quick first mover wins | Quick full district | Quick comeback |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 93.15 | 4.01 | 7.98 | 13.31 | 27.91 | 47.2% | 48.0% | 24.3% |
| 3 | 118.26 | 4.87 | 9.27 | 16.09 | 34.51 | 35.25% | 20.7% | 31.9% |
| 4 | 136.67 | 5.50 | 10.22 | 17.41 | 38.55 | 27.8% | 10.05% | 36.8% |

No stalls in 7,800 baseline or 2,400 strategy matches. Times are modeled, excluding relay and scheduling delays. The human model assumes 2.5 seconds to roll, 1.15 seconds for animation and 3.5 seconds per decision. Bot pace uses 1.05 and 0.9 seconds for those choices. A comeback means the eventual winner trailed when someone first reached halfway from starting cash to the target.

Quick averaged 17.9 to 19.6 upgrades across the table. Skipping all paid upgrades cut seat 0 wins to 36.4%, 19.6% and 13.0%. Average rent per RM of held asset value per board roll ranged from 0.48% to 0.59% at two seats and 0.72% to 0.81% at four. Four-player districts remain rare without trades. Check with human groups before tuning again.

The prototype passed 12 engine tests, three chip and movement tests, six browser viewport checks and local 2/3/4-seat chat, exchange, host reload, upgrade and guest rejoin scenarios. A separate two-client public relay smoke test covered join, chat and a synchronized roll in one browser. Shared room, relay, chat, audio, timer and Sapu engine regression suites passed. Full games on physical Safari, Android, installed PWA, real network changes, the six older games end-to-end and actual human durations remain release checks. Update release build keys and changelog only when approved for release.

## Board animation

The lobby previews your selected character. Each playing piece uses that same shared avatar on a coloured base. The dice and hop path, coin transfers, level changes and district highlights are local visual feedback for confirmed host state. They do not affect turn time. The hop tests cover every starting tile and die result, including wraparound. Reduced motion and missed snapshots settle directly at the confirmed position.
