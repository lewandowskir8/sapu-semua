# JUTAWAN!

Beli. Sewa. Kaya. Open `jutawan/` from the feature branch or the owner-only preview. Quick Play fills seats with bots. Friends can host a room, share its four-letter code and add bots. Keep the host tab open; same-tab reconnect is supported.

## Original Malaysia board

24 spaces: 16 city deeds, eight two-city regions, three public transport deeds, START, two Lucky Card spaces, Auction and Jail. No tax or standalone bonus/penalty tiles. Each city has an original landmark-inspired miniature. The historic JUTAWAN skyline, avatar pieces, board grid and shared Lepak Lah styles remain.

- Quick: 12-minute cap. Standard: 15-minute cap. Last player standing or highest net worth among surviving players at deadline wins; cash then starting order break exact ties. RM1,400 starting cash, RM35 per later starting seat; RM145 per lap.
- One die; a six grants another roll unless jailed or eliminated. Develop in your pre-roll phase only, with a complete region. Repeat affordable upgrades on any such deed without consuming the turn. Once you roll, even a bonus roll does not reopen development.
- City base rent rises by 50% with the complete region; building multipliers 1, 2.6, 4.6 and 7.5 apply to each level. Public properties cannot be developed and rent scales with number held.
- Sell to the bank before rolling for 80% of invested cost. Unaffordable bills liquidate cheapest loose holdings first; an unpaid balance or zero net worth causes elimination and remaining deeds return to the bank. Bankrupt players cannot act.
- Auction randomly selects an unsold deed, starting at 80% of list value rounded up to RM10. All live seats can bid in RM10 steps or pass; valid high bid wins. Late valid bids can extend the deadline within the 18s auction cap and overall match cap. Pre-roll fair swaps remain available, including cash top-ups, pinned to deed generations. Jail costs two skipped turns or RM100 bail. Lucky Cards use an original small payout/expense deck.
- The host validates actor, phase, match, revision, deed generation and absolute deadlines. V2 room namespace separates incompatible old matches; shared chat and transport retained. Browser host is trusted, not an external referee. No host migration.

## Evidence and calibration

Official Plato Bankroll help (https://platoapp.com/en/games/bankroll) was reviewed for broad real-estate game mechanics, including a bonus roll on six, region-gated buildings, public-property portfolios, resale, jail and bankruptcy. The public documentation does not publish a verified complete per-property price/rent/upgrade table. JUTAWAN uses its own board, prices, rent curve, auction, artwork and elimination rules; do not interpret any JUTAWAN number as a Bankroll statistic.

Market proxy: NAPIC Property Market Report 2025, provisional **all-house average prices by state**, regional house price index charts (https://rehdainstitute.com/wp-content/uploads/2026/04/NAPIC-PMR-2025.pdf). City/state mapping and game price formula live in `economy.mjs`. Prices compress the range of state averages to keep entry regions affordable; rents are calibrated by simulation, not actual monthly market rents. Public properties have game-design pricing.

## Validation

`node --test jutawan/tests/*.test.mjs`: 14 tests. `node jutawan/tests/sim.mjs 2000`: 12,000 independent seeded matches, 2,000 per mode/seat combination, rotating balanced, aggressive, cautious and collector strategies. Results are modeled using 2.2s roll decisions, 2.6s other decisions, animation delays and auction bid delays. No voluntary swaps in economy simulations; trades tested separately. No real-human timing or latency claim.

| Mode | Seats | Mean minutes | Median | Max | Last-standing finish | Complete region |
|---|---:|---:|---:|---:|---:|---:|
| Quick | 2 | 8.61 | 8.58 | 12 | 79.80% | 99.90% |
| Quick | 3 | 10.24 | 11.02 | 12 | 59.55% | 98.80% |
| Quick | 4 | 11.43 | 12 | 12 | 27.20% | 96.35% |
| Standard | 2 | 8.97 | 8.68 | 15 | 90.90% | 99.95% |
| Standard | 3 | 11.40 | 11.46 | 15 | 75.90% | 98.95% |
| Standard | 4 | 13.19 | 14.98 | 15 | 50.30% | 96.65% |

Across configurations, observed max rent RM1,294, no stalls or invalid negative cash, no stale bid or double-debit in rule tests. Regional rent / held asset exposure per roll is about 1.12%–1.93%, depending on format and region; narrower within each format. First mover win shares range from 29.45% (4-seat Standard) to 52.35% (2-seat Quick). Two-seat matches often finish below 10 minutes; 3–4 seat modeled means meet target. Collector intentionally skips development and performs worse.

Browser verification: `jutawan/tests/browser.html` on localhost with BroadcastChannel relay. Passed 2/3/4-seat join, synchronized host roll/buy and guest rent, host reload and guest reconnect; 18 viewport checks at 320×568, 375×667, 390×844, 412×915, 844×390 and 1366×768, and sound mute styling. Real public relay networking, physical devices and human timing require playtesting.

