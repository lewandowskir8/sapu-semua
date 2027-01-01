# JUTAWAN!

Buy properties. Collect rent. Open `jutawan/` from the feature branch or the owner-only preview. Solo play fills seats with bots. Friends can host a room, share its four-letter code and add bots. Keep the host tab open; same-tab reconnect is supported.

## Original Malaysia board

28 spaces: 19 city deeds in seven regions with 2/3/3/3/3/3/2 cities, three public transport deeds, START, three Lucky Card spaces, Trade and Jail. Northern (brown), Perak (light blue), East Coast (pink), Southern (orange), Penang (red), Borneo (green), Klang Valley (dark blue). The original skyline, avatar pieces, landmark miniature style and shared Lepak Lah components remain.

- Unlimited by default. Optional Quick (10 minutes) and Standard (15 minutes); last player standing wins, or highest surviving net worth at a timed deadline. RM1,100 starting cash, RM35 per later starting seat, RM110 per lap. Turn clock remains 10 seconds.
- Roll a six for another roll unless jailed or eliminated. Develop only before the first roll of a turn, with a complete region; repeat affordable upgrades without consuming the turn. Full-set rent multiplier 1.5; development multipliers 1, 2.8, 5.2 and 8.5. Public rent scales with number held.
- The host applies rent exactly once and synchronizes a four-second receipt after movement. The receipt shows payer, payee, property, payment and both cash balances. Sale to the bank is 80% of invested value; unaffordable bills liquidate loose holdings first, then bankrupt the player if still unable to pay.
- Trade opens a 30-second round, centered on the landing player. Cash/deed offers, counteroffers, rejection, withdrawal and acceptance are validated against current ownership, cash, deed generations and deadlines. No trades outside the round. Both sides must confirm via proposal and acceptance. A closable round and limited value spread discourage griefing; bots make at most one proposal per round and can respond. Jail costs two skipped turns or RM100 bail.
- Miss three consecutive pre-roll turns without genuine action and the player is eliminated; their cash and upgraded deeds return to the bank, with buildings cleared. Warning at two misses. Jail skips and post-roll decision timeouts do not count. Eliminated seats can spectate; the host still must remain connected.
- The host validates actors, phase, match, revision, deed generation and absolute deadlines. V3 room namespace separates incompatible prior boards; shared chat and transport retained. A browser host is trusted, not an external referee. No host migration.

## Evidence and calibration

Official Plato Bankroll help (https://platoapp.com/en/games/bankroll) was reviewed for broad real-estate game mechanics, including a bonus roll on six, region-gated buildings, public-property portfolios, resale, jail and bankruptcy. The public documentation does not publish a verified complete per-property price/rent/upgrade table. JUTAWAN uses its own board, prices, rent curve, trade-round design, artwork and elimination rules; do not interpret any JUTAWAN number as a Bankroll statistic.

Market proxy: NAPIC Property Market Report 2025, provisional **all-house average prices by state**, regional house price index charts (https://rehdainstitute.com/wp-content/uploads/2026/04/NAPIC-PMR-2025.pdf). City/state mapping and game price formula live in `economy.mjs`. Prices compress the range of state averages to keep entry regions affordable; rents are calibrated by simulation, not actual monthly market rents. Public properties have game-design pricing.

## Validation

`node --test jutawan/tests/*.test.mjs`: 17 rule and animation tests. `node jutawan/tests/sim.mjs 1500`: 13,500 independent seeded matches, 1,500 per mode/seat combination, rotating balanced, aggressive, cautious and collector strategies. Simulated 2.2s roll decisions, 2.6s other decisions, pawn animation, rent receipt delays and automated trading proposals. Unlimited games observed up to 60 minutes for simulation only (not a game limit). Censored games have no assigned winner.

| Mode | Seats | Mean min | Median min | Last-standing finish | Complete set | Accepted trades | Censored |
|---|---:|---:|---:|---:|---:|---:|---:|
| Unlimited | 2 | 14.43 | 13.61 | 100% | 100% | 3529 | 0 |
| Unlimited | 3 | 17.53 | 16.42 | 99.8% | 100% | 6838 | 3 |
| Unlimited | 4 | 20.89 | 19.69 | 99.87% | 100% | 10171 | 2 |
| Quick | 2 | 9.51 | 10 | 23.27% | 96.53% | 2530 | 0 |
| Quick | 3 | 9.88 | 10 | 8.4% | 94.67% | 4892 | 0 |
| Quick | 4 | 9.98 | 10 | 2% | 93.4% | 6265 | 0 |
| Standard | 2 | 12.37 | 13.39 | 60.8% | 99.93% | 3085 | 0 |
| Standard | 3 | 13.85 | 15 | 37.2% | 99.07% | 5968 | 0 |
| Standard | 4 | 14.5 | 15 | 21.07% | 99% | 8079 | 0 |

Region rent per held asset exposure per roll varies across configurations (see `tests/economy-results.jsonl`). Lower-priced regions are easier to complete, while expensive regions have higher individual rent. Collector deliberately skips development. Actual human negotiation, individual decision time and real-network conditions may differ.

Browser fixture: `jutawan/tests/browser.html` on localhost using BroadcastChannel for 2/3/4-seat joins, host-authoritative buy and rent, synchronized four-second receipt, trade confirmation, synchronized AFK removal/deed release, host reload/guest reconnect and mute UI. Six viewport sizes per seat count (18 total). Physical devices and live public relay still require playtesting.
