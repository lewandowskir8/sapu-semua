# Golf Lah! mini-golf challenge update

The 18 existing Malaysian-themed courses retain their IDs, with original obstacle layouts informed by real miniature golf. The aim is variety and decision-making, not a replica of any course.

References:
- [World Minigolf Sport Federation system-specific miniature golf rules (hosted by the Croatian federation)](https://www.gsp.hr/images/stories/Menu-items-pics/Minigolf/PDF/Miniature_golf_spec_polja.pdf): miniature golf features include ramps, angled obstacles, passages, sticks, double waves and bridges.
- [UrbanCrazy, Wellington Country Park](https://urbancrazy.com/case-studies/wellington-country-park/): example of a real course using chutes, banked turns, tunnels, changes in height and bridges.
- [Adventure Golf & Sports, RailShot](https://www.agsgolfandsports.com/railshot/): bank-shot routes and maze-style alternative routes.

The game uses original angled banks, offset pegs, a narrower bridge, slalom/wedge routes, moving paddles and a second real terrain wave. The same terrain and rotated wall footprint feed rendering, continuous contact, host simulation, prediction and bot navigation. These are not literal copies of the pictured courses; physical loops and covered tunnels are not implemented.

## Close putt calibration
On level grass the old 10% power travelled approximately 16 units (0.4 m) and 20% travelled about 35 units (0.875 m). Even fully centred 20% shots started 50 or 60 units from the cup stopped short. The new monotonic low-power curve travels approximately 27 and 68 units respectively; 2% and 40–100% are unchanged. A calibrated capture rule considers ball speed, distance from the cup centre and projected chord over the opening. It preserves fast overshoots, missed aim, barrier contacts, gravity and friction rather than magnetizing the ball.

Course revision 2 requires matching peers in new online rooms. Existing open old tabs can complete their old matches, but reopening an old room in the updated client is blocked to avoid mismatched geometry. Older personal bests are archived separately; cumulative statistics and unlocked cosmetics are preserved.
