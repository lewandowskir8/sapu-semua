# Tai Ti! — feature preview

Open `tai-ti/` from a static server at the repository root. Create a room, share its code, and keep the host open. Multiplayer requires two human players; a third bot is added if exactly two join. Solo mode runs offline with one human and a choice of two or three bots. Four humans or three humans can play without bots. Add `?local=1` for a same-browser two-tab preview without external relays. Do not use duplicate tab (it may copy the session identity); open a fresh tab.

- Every deal starts with the 3♦ holder, who must include it in the first move. Three-seat deals distribute 17 each and the extra to that holder (if it is 3♦ itself, a random seat receives it). Four-seat deals distribute 13 each.
- Rank 3–2, suit ♦ ♣ ♥ ♠. Optional triples; otherwise single, pair or five-card set. Five-card order straight, flush, full house, four + extra, straight flush. Straight order: 3–7 through 10–A, then 2–6 then A–5. Flush tie breaks by highest card and then next highest. No bombs across sizes. Passing does not permanently remove a player from a trick.
- Players arrange manually with pointer drag or Alt+arrow keys; no automatic sort. Tap or drag up to five cards into the combo builder to check their validity and whether they beat the table. Return cards to their original hand order. Played combinations display in sequence with their deciding card or rank highlighted. No timer in arrange phase. Ready starts only after all humans are ready.
- Host checks turn, version, private ownership, combinations and opening. Guests receive their own cards only. Bots choose legal moves from their own cards and public table. Host and guest resume from the same tab's session storage; no automatic host migration. Public relay transport is casual-game protection, not adversarial anti-cheat.
- One deal ends when a player empties their hand. Rematch starts a new deal.

Run `node tests/tai-ti-engine.test.mjs`; browser test: `node tests/tai-ti-browser.test.cjs` with Playwright and a working Chromium (set CHROMIUM). Live relay testing on different devices is still required before release. Standalone route is deliberately not linked in the live hub.
