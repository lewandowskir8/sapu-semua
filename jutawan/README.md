# JUTAWAN!

Buy properties. Collect rent. Open `jutawan/` from the feature branch or the owner-only preview. Solo play fills seats with bots. Friends can host a room, share its four-letter code and add bots. Keep the host tab open; same-tab reconnect is supported.

## Original Malaysia board

28 spaces: 19 city deeds in seven regions with 2/3/3/3/3/3/2 cities, three public transport deeds, START, three Lucky Card spaces, Trade and Jail. Northern (brown), Perak (light blue), East Coast (pink), Southern (orange), Penang (red), Borneo (green), Klang Valley (dark blue). The original skyline, avatar pieces, landmark miniature style and shared Lepak Lah components remain.

- Unlimited by default. Optional Quick (10 minutes) and Standard (15 minutes); last player standing wins, or highest surviving net worth at a timed deadline. RM1,100 starting cash, RM35 per later starting seat, RM110 per lap. Turn clock remains 10 seconds.
- Roll a six for another roll unless jailed or eliminated. Develop only before the first roll of a turn, with a complete region; repeat affordable upgrades without consuming the turn. Full-set rent multiplier 1.5; development multipliers 1, 2.8, 5.2 and 8.5. Public rent scales with number held.
- The host applies rent exactly once and synchronizes a four-second receipt after movement. The receipt shows payer, payee, property, payment and both cash balances. Sale to the bank is 80% of invested value; unaffordable bills liquidate loose holdings first, then bankrupt the player if still unable to pay.
- Trade opens a 30-second round centered on the landing player. Tap or swipe exactly one property on each side, then send and accept or decline. No money, cash-only offers or forced value spread. Buildings remain attached. Host validates ownership, deed generations, mutual consent and deadlines. Bots compare region completion, rent potential, affordable development, public property bonuses and rival strength; they propose at most once per round and reject poor swaps. Human participants receive the full trade window if a bot can trade. Jail costs two skipped turns or RM100 bail.
- Miss three consecutive pre-roll turns without genuine action and the player is eliminated; their cash and upgraded deeds return to the bank, with buildings cleared. Warning at two misses. Jail skips and post-roll decision timeouts do not count. Eliminated seats can spectate; the host still must remain connected.
- The host validates actors, phase, match, revision, deed generation and absolute deadlines. V4 room namespace separates the new property-only swaps from legacy cash-trading rooms; shared chat and transport retained. A browser host is trusted, not an external referee. No host migration.

## Evidence and calibration

Official Plato Bankroll help (https://platoapp.com/en/games/bankroll) was reviewed for broad real-estate game mechanics, including a bonus roll on six, region-gated buildings, public-property portfolios, resale, jail and bankruptcy. The public documentation does not publish a verified complete per-property price/rent/upgrade table. JUTAWAN uses its own board, prices, rent curve, trade-round design, artwork and elimination rules; do not interpret any JUTAWAN number as a Bankroll statistic.

Market proxy: NAPIC Property Market Report 2025, provisional **all-house average prices by state**, regional house price index charts (https://rehdainstitute.com/wp-content/uploads/2026/04/NAPIC-PMR-2025.pdf). City/state mapping and game price formula live in `economy.mjs`. Prices compress the range of state averages to keep entry regions affordable; rents are calibrated by simulation, not actual monthly market rents. Public properties have game-design pricing.

## Validation

`node --test jutawan/tests/*.test.mjs`: 22 rule, strategic bot and animation tests. `node jutawan/tests/sim.mjs 1200`: 10,800 seeded matches, 1,200 per mode/seat combination, rotating balanced, aggressive, cautious and collector purchase/development strategies. Simulated 2.2s roll decisions, 2.6s other decisions, pawn animation, rent receipts and automated swap decisions. The 14,767 accepted bot-selected swaps transferred no cash. All-bot proposals target mutually viable swaps; separate deterministic tests cover rejections and dangerous rival sets. Unlimited games observed up to 60 minutes for simulation only; censored games have no assigned winner.

| Mode | Seats | Mean min | Median min | Last-standing finish | Complete set | Accepted swaps | Censored |
|---|---:|---:|---:|---:|---:|---:|---:|
| Unlimited | 2 | 15.18 | 14.23 | 99.92% | 100% | 975 | 1 |
| Unlimited | 3 | 19.2 | 17.96 | 99.75% | 100% | 2432 | 3 |
| Unlimited | 4 | 26.73 | 24.56 | 97.83% | 99.92% | 3271 | 26 |
| Quick | 2 | 9.66 | 10 | 17.08% | 94.33% | 635 | 0 |
| Quick | 3 | 9.93 | 10 | 4.75% | 89.17% | 1412 | 0 |
| Quick | 4 | 9.98 | 10 | 1.42% | 74.67% | 1198 | 0 |
| Standard | 2 | 12.87 | 14.5 | 54.42% | 99.58% | 869 | 0 |
| Standard | 3 | 14.15 | 15 | 29.83% | 98.75% | 1954 | 0 |
| Standard | 4 | 14.75 | 15 | 10.92% | 91.75% | 2021 | 0 |

Full current run: `tests/swap-results.jsonl`. The previous cash-trade baseline remains in `tests/economy-results.jsonl`. Human negotiation, individual decision time and real-network conditions may differ.

Browser fixture: `jutawan/tests/browser.html` on localhost using BroadcastChannel for 2/3/4-seat joins, host-authoritative buy and rent, synchronized four-second receipt, property-only tap/swipe, decline and confirmation, synchronized AFK removal/deed release, host reload/guest reconnect and mute UI. Six viewport sizes per seat count in normal play and during swaps (36 total). Physical devices and live public relay still require playtesting.
