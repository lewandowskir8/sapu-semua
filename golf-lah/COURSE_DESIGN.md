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

## Jumps
Revision 8 removes the pipes and keeps three ramp jumps through `jumpRamp()`: Sawah Bend, Pulau Kecil and Pasar Malam Finale. A ball that leaves the ramp and ends in a hazard costs `JUMP_PENALTY` (2) instead of 1 and goes back to where it was hit. Jumps are tuned on expected strokes, not landing odds: for a decent player (1 degree, 2.5% power error) the jump must cost slightly less than the long way, and laying up beside the ramp first must not be better. Full power should usually overshoot into the back hazard. course-challenge.test.mjs measures this.

Revision 9: keep a jump ramp out of the dry route and close to the tee. A ramp with open ground in front of it lets players stop at its foot and jump without risk.

Fairness targets: a visible but rare hole-in-one line (about 5 to 25% for a decent player), a safe route that is rarely punished, and heavy penalties only where the player chose the gamble. Set par from simulated averages, not from length.
