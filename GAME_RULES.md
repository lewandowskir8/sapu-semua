# Current game rules

Baseline: Sapu Semua build 2026122508 (25 Dec 2026). Source code is authoritative; update this document when rules change.

## Sapu Semua!
2–5 players (friends or bots). Default victory: first to 3 finished regions. Host can choose 2–4 finished regions or 4–12 stars. Everyone starts with five cards, then draws two at the start of their turn, except that in 1v1 the starting player skips the opening draw and keeps all three moves. Empty hand draws five instead. Up to three moves per turn; discard down to seven at turn end. Play a property, bank an action/cash card, or play an action. The used pile is reshuffled when the draw pile empties. Up to 20 rounds; at sunset, highest score wins, then stars, then asset value.

### Properties
| Region | Main set size | Toll RM for 1, 2, ... main cards |
|---|---:|---|
| Kuala Lumpur | 4 | 1, 2, 4, 7 |
| Penang | 3 | 1, 3, 5 |
| Kelantan | 3 | 1, 3, 5 |
| Perak | 3 | 1, 2, 5 |
| Islands | 3 | 1, 3, 6 |
| Sabah | 3 | 1, 3, 6 |
| Sarawak | 2 | 2, 4 |
| Highlands | 2 | 2, 4 |

- A full set earns its set size in stars. Only one scoring set per region; extra cards are spares, not extra stars or toll.
- Wildcards can be played for one move even without a real place in the region. Two-region wildcards only fit the indicated regions; universal wildcards fit any. Wildcard-only regions can charge normal tolls based on their main cards, but need a real place before they can count as a finished set or earn stars. Each wildcard on the table is worth RM2 for payments. Moving an existing wildcard to an eligible region or repairing a broken set with a spare costs one move on your turn. No relocation is allowed with zero moves left.
- Gajah removes ONE card from the main set, not from spares. A full 3-card region with a spare becomes an incomplete 2-card main set plus the spare; the spare does not auto-fill. Repair manually on your turn.
- Property transfers go straight to the receiver's table. Properties and wildcards cannot be banked.
- Payments use bank and property assets (not hand cards); no change. If unable to cover the debt, pay all assets. Show opponents' boards and warn players if proposed payments/swap complete an opponent's set or win.

### Actions
| Card | Effect |
|---|---|
| Tol! | All rivals pay toll for one indicated region you own |
| Tol Kau! | One rival pays toll for your highest eligible region |
| Saman | One rival pays RM5 |
| Sapu Semua! | Take a rival's completed region |
| Teh Tarik | Draw two |
| Rompak | Steal one place from an unfinished region |
| Makcik Bawang | Look at a rival's hand and take one card |
| Kelentong | Swap unfinished-region properties |
| Monyet | Take largest card in rival bank |
| Gajah | Break a full set by removing one main card |
| Pasar Malam | Add RM3 toll to a full set; closes if set breaks |
| Tak Nak! | Cancel an attack against you; consumes hand card |

Optional round events: school holidays (+RM2 toll), flood (no toll), durian season (draw three with non-empty hand), jam (no Rompak/Kelentong), payday (+RM2 Saman). First round has clear skies. Timer can be off; timeout loses a move or chooses a default reply without spending Tak Nak!. Replay retains the previous complete round and final round.

## Siapa Sus?
3–20 players; one to five impostors (count limited to fewer than half the players, per host setting). Every player sees only their own secret card. Detectives have the same word; impostors know their role, shown in red, and receive either no word or a similar word in Confusion mode. Built-in packs have easy/medium/hard difficulty; custom pairs are two different single words.

- Check card privately and ready up. Take turns giving one-word clues; speak in person or type online. Online clue input enforces one word.
- Discuss after each clue pass, with online chat and clue reactions. Ready to advance; host can continue early. Host chooses 1–4 clue passes before voting.
- Vote privately. A tie gives tied suspects a defence and one runoff; a second tie eliminates nobody. Caught players spectate.
- Detectives win when all impostors are caught. Impostors win when their remaining number matches/exceeds detectives. No last-chance guess.
- Full-screen team victory, revealed word/roles, awards and session scoreboard. The host can start another case.

## Betul Ke? — Phase 1 preview (Classic)
2–12 players; host creates a room, shares the four-letter code, and starts after guests are ready. Solo Practice and Quick Play run locally without a relay. Quick Play starts a default solo match (not public matchmaking). Classic settings: 10/15/20/30 questions, 10/15/20/30 seconds, mixed/easy/medium/hard, category filter, speed bonus toggle. Insufficient question pools must be expanded before starting.

- Host chooses a unique randomized sequence and shuffles options; matches target about 40% Malaysian questions when available. Replay prioritizes unused questions. There is a short get-ready countdown before opening answers.
- Lock one answer per question. Host determines deadline and receipt time. Only answer count and your own selection are visible before reveal. Correct score = 500 + rounded speed bonus up to 500; speed disabled = 1,000. Incorrect/timeout = zero and resets streak. At 3/5/10 consecutive correct, add 100/250/500 once per streak.
- Reveal explanation, individual answers/points and standings; advance automatically after 6.5 seconds or by host action. Highest score wins; tied scores share rank and victory. Personalized end-game headlines: 10 winner, 10 loser, 2 close-defeat (within 10% of the lead) and 3 draw messages, stable per player and match. Only sole winners receive confetti and victory animation; tied leaders receive draw headlines; solo practice receives a neutral completion message. Everyone sees the final leaderboard. Final stats include accuracy, best streak and mean submitted-answer response time. Review missed questions and replay. Local personal bests are grouped by settings.
- Host authority and relay encryption are casual-game protections, not anti-cheat guarantees. Question answers exist in downloadable client files; do not use for high-stakes competition. Refresh resume is scoped to the same tab/session for six hours. An unavailable host pauses clients; automatic host migration is not supported by the current relay design.
- Preview: 560 questions (226 Malaysian; 278 easy, 199 medium, 83 hard), all 15 categories represented; source/calc references are in the bank. Selected category combinations can have limited depth. Bots, Survival, power-ups, awards, Speedrun, Team Battle, Daily Challenge and additional question types remain pending.

## Siapa Punya Kerja? · Teh Tarik Terakhir
Solo, in Manglish, at `kes/`. Assign each of three entrants one distinct station and one distinct jug. The tasting order is independent of seating. Only verified evidence constrains a solution. An interview can lead to evidence, and a lie alone proves no crime.

The board and interviews are optional for submitting an accusation. The three-part verdict is checked together. A failed attempt allows a spoiler-free retry or an explicit reveal. Santai offers four hints, Detektif two, Otai none and a conflicting pair of statements. No timer penalty. Local notes, checked evidence, interviews, marks and outcomes stay in this browser until the player confirms a restart.

## Harga Berapa?
- Guess the shown retailer’s regular price in positive integer sen. Enter RM with up to two decimal places. No speed bonus.
- Absolute error divided by actual price determines points. Exact, then up to 1%, 3%, 5%, 10%, 15%, 20%, 30%, 40% and 50% earn 1000, 950, 900, 850, 750, 650, 550, 400, 250 and 100. Otherwise zero. Every tied closest positive scorer gets 100 extra in group games.
- Rank by total points, exact hits, then lower mean percentage error. Missing guesses count as 100% error. Remaining ties share victory.
- Survival starts with three lives, loses one above 20% error or on timeout and restores one for exact, capped at three. Recycle after exhausting the catalogue. Daily uses the Malaysian calendar date and one local attempt.

## Tai Ti!
- 3–4 seats; solo with two or three bots, or multiplayer with at least two humans (one bot fills the third seat if exactly two join). Rank 3 to 2, suits ♦ ♣ ♥ ♠. Three seats receive 17 cards, with the extra card given to the 3♦ holder; four seats receive 13. Each opening must include 3♦.
- Singles, pairs, optional triples, and five-card sets. Same size only; five-card order straight, flush, full house, four-of-a-kind plus kicker, straight flush. Straight order 3–7 through 10–A, then 2–6, then A–5. Flushes compare highest cards first. Passes do not permanently remove a player from a trick.
- Players finish when their hands are empty. The first finisher wins and may spectate while play continues. When a finished leader's play is not beaten, the next active seat clockwise leads. The final player holding cards is ranked last automatically. Show finishing places and round history.
- Optional No finishing with 2 house rule (default on in new rooms and solo): a final single, pair or triple of 2s is prohibited; a valid five-card combination containing 2s is allowed. A player left with only 2s is eliminated, filling bottom places in elimination order (first out is last). If no one has finished and only one eligible player remains, they win by default. Bots and timeouts prefer not to strand 2s. Existing active rounds keep their original rule. Older saved rooms with no explicit setting adopt the default on their next round; explicitly disabled rooms stay disabled. The current rule is shown at the table.
- Private hand order is manual by default, with optional rank/suit sort, undo, group movement, and a combo-building tray. No automatic hints or forced sorting. All human players ready before the opening. Host validates moves; bots only use their own cards and public table.

## Move timers
- New multiplayer rooms default to 30 seconds per decision or question; 15 and 60 seconds are also available. Unlimited is optional for Sapu Semua, Tai Ti, Harga Berapa and Siapa Sus. Quiz time contributes to scoring and timed challenge modes retain their fixed settings. Sus discussion and voting are untimed. The host validates expiry; reconnecting does not restore elapsed time.
- Tai Ti card arrangement is untimed. When the turn timer expires, pass if legal; otherwise play the lowest legal single (3♦ on opening). Bots use their existing move policy.
- Sapu timeout consumes one move or supplies a legal pending response. Animations have a separate host allowance. Harga and Betul record unanswered guesses/questions as timeouts. Sus skips an expired clue or defence.


## Golf Lah! (beta)
- Experimental terrain branch: Iso is the default view; Top and Side allow inspecting the physical height field. Orthographic height is visually exaggerated consistently for terrain, walls, ball and cup, without changing physics; Slope toggles downhill indicators and terrain readout. Camera-only movement keeps a locked world aim; no extra strokes or changes to multiplayer rules.
- Optional Golfer POV: low perspective from behind your ball. Use the AIM stick or drag to turn, set power, and press PUTT. Wide view returns to the overhead/2.5D camera. The putter animation and all camera movement are visual only; physical rules and scoring are unchanged.
- Precision (optional): use the slow VIEW joystick to rotate the course, drag backwards to lock shot direction, adjust power with the slider or +/- buttons, then press PUTT. Optional Aim controller: swipe the board to look around, drag the aim stick towards the shot and release to lock direction, then set power and PUTT. Classic (default): drag backwards anywhere inside the course and release to shoot. Return the stick to its centre, or the drag to its starting circle, to cancel before releasing; Cancel aim also clears a locked aim. VIEW joystick, board swipe (Aim controller mode), Look, Top and Reset control the local view, never the ball. Cup distance and flat roll estimate use a fictional course scale; hazards, slopes and walls alter the actual result. The gold arrow shows initial aim direction at a constant readable screen length, even beside the cup. The separate dotted path changes with power, previews at most the first bank and part of the next leg, and never marks the full stopping or cup capture point. Camera buttons and joystick sit outside the playing field. The aim guide ignores moving obstacles (including their predicted banks) so players can plan timing shots through them; fixed walls, terrain and hazards still affect the preview. Moving obstacles retain their full collision behavior in real shots and while a ball is resting. A sliding or spinning obstacle can push an idle ball without consuming a stroke or a turn. The host pauses the remaining decision time during the push; a ball pushed into the cup is holed, while a ball pushed into a hazard is recovered without a penalty stroke. Tapping alone does not putt. Each accepted shot counts one stroke; water/out-of-bounds resets to the previous safe lie and adds one penalty stroke up to the cap. A fast ball can pass the cup. Uphill ramps resist shots, downhill ramps accelerate rolling balls and a ball can launch, clear low obstacles or water, and land. Dry cutouts are out of bounds.
- Quick: three random holes; Classic: nine random holes; Full: eighteen shuffled holes. Lowest total strokes wins; ties share rank. Sudden Death adds tie-break holes for tied leaders up to three extra holes. Speed Golf awards finish-order round points (ties share points); points then total strokes break final ties. All normal matches use independent balls and simultaneous play.
- Chaos is separately turn-based, with ball-to-ball impacts. Office is turn-based, quiet gameplay cues and unlimited timer by default. Solo Practice selects a hole, no ordinary stroke cap/timer. Daily uses the Malaysia calendar date and local records.
- The host validates shot power, seat, sequence, round and readiness, simulates motion and validates shot timer (15/30/60 seconds or unlimited). Timers pause during motion. Online guests use synchronized release timestamps, with at most 750 ms of late arrival permitted; the host still verifies the current lie, turn, hole, sequence and power, and rejects stale or invalid requests. Cached untimed guests are validated at host receipt time without lag compensation. Predicted motion is visual only; only the host can change scores. Once all players finish or reach the cap, show a three-second scorecard and advance automatically. A timed-out decision costs a stroke.
- Four-letter private rooms have 2–8 seats including bots; existing shared relays and chat. Rejoin saved seat after temporary disconnect; a missing guest is marked withdrawn after 90 seconds. The original host must remain available; there is no automatic host migration. Rewards are cosmetic only, and records are local.



## JUTAWAN! (private feature beta)
- Original 28-tile Malaysian board: 19 city deeds, seven regions (2/3/3/3/3/3/2 cities), 3 public transport deeds, START, three Lucky Cards, Trade and Jail.
- Roll 6 for another roll. Develop a complete region before the first roll of a turn; affordable upgrades do not consume the turn and remain unavailable after rolling.
- Buy on landing; public portfolio rent scales with owned public deeds. Landing on Trade opens a 30-second trading round with the landing player. Trade swaps exactly one owned deed for another, including any existing developments. No cash or price cap; both players must accept. Bots evaluate region completion, current/projected rent, public portfolio bonuses, affordability and opponent strength before proposing or accepting a swap.
- Rent receipts are synchronized and held for four seconds after pawn movement. Unaffordable rent triggers liquidation and bankruptcy elimination.
- Three consecutive inactive pre-roll turns eliminate a human player, clear their cash and return their undeveloped deeds to the bank. Genuine action resets the count; jailed skips and post-roll timeouts do not increment it.
- Default Unlimited has no match deadline, but still uses a 10-second turn clock to detect AFK. Optional Quick and Standard modes have 10- and 15-minute caps; highest surviving net worth wins on timeout.
