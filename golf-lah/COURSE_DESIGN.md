# Golf Lah! mini-golf challenge update

The 18 existing Malaysian-themed courses retain their IDs, with original obstacle layouts informed by real miniature golf. The aim is variety and decision-making, not a replica of any course.

References:
- [World Minigolf Sport Federation system-specific miniature golf rules (hosted by the Croatian federation)](https://www.gsp.hr/images/stories/Menu-items-pics/Minigolf/PDF/Miniature_golf_spec_polja.pdf): miniature golf features include ramps, angled obstacles, passages, sticks, double waves and bridges.
- [UrbanCrazy, Wellington Country Park](https://urbancrazy.com/case-studies/wellington-country-park/): example of a real course using chutes, banked turns, tunnels, changes in height and bridges.
- [Adventure Golf & Sports, RailShot](https://www.agsgolfandsports.com/railshot/): bank-shot routes and maze-style alternative routes.

Revision 3 replaces the entire previous obstacle arrangement with 18 authored routes: stepped hourglass and dogleg fairways, a paddy S-bend, dry bridges, alternating slalom banks, rotating windmill-style paddles, a sand shortcut, a raised icy skybridge, a valley descent, two terrain waves, a supported covered passage and a ramp-jump shortcut with a dry bypass. Each obstacle has a purpose and a non-overlapping footprint; the renderer follows the shaped ground rather than casting a rectangular board shadow. The covered passage has physical side piers and an overhead lintel above rolling-ball clearance. There are no literal course replicas or loop-the-loop mechanics. The same terrain and rotated wall footprint feed rendering, contact, host simulation, prediction and bot navigation.

## Close putt calibration
On level grass the old 10% power travelled approximately 16 units (0.4 m) and 20% travelled about 35 units (0.875 m). Even fully centred 20% shots started 50 or 60 units from the cup stopped short. The new monotonic low-power curve travels approximately 27 and 68 units respectively; 2% and 40–100% are unchanged. A calibrated capture rule considers ball speed, distance from the cup centre and projected chord over the opening. It preserves fast overshoots, missed aim, barrier contacts, gravity and friction rather than magnetizing the ball.

Course revision 4 (extra guards and posts on 14 courses, no direct ace) requires matching peers in new online rooms. Existing open old tabs can complete their old matches, but reopening an old room in the updated client is blocked to avoid mismatched geometry. Older personal bests are archived separately; cumulative statistics and unlocked cosmetics are preserved.

## Risky pipes
Revision 5 adds `pipe` to nine holes through `risky()` in courses.mjs: ramp, platform, mouth and water pit as one unit. `physics.mjs` owns entry, hidden travel and exit, so prediction, hosts, guests, Chaos and bots share it. "One in three" means 1 degree of aim and 2.5% of power error around the best line; course-challenge.test.mjs measures it. Retune with the mouth radius and maximum entry speed.

Revision 7 moves every pipe exit at least 100 units from the cup. `sweet` is where on the mouth (-1 left, 1 right) a ball must enter to be sent straight at the cup; `fan` is how far the exit turns per unit away from it. Together they set the roughly one in ten drop-in rate. Sawah Bend's pond, far bank and cup give its jump the same odds.
