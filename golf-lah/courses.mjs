// Units are logical course units (not screen pixels). Rectangles use top-left x/y.
export const WIDTH = 480;
export const HEIGHT = 720;
export const RADIUS = 7;
// Course geometry generation. Peers must use identical physics and obstacles.
export const COURSE_REVISION = 2;

const layouts = [
  {
    id: 'paddy-putt', name: 'Paddy Putt', theme: 'Kampung Classic', par: 2,
    hint: 'Drag backwards anywhere on the course, then let go to putt.',
    bounds: { x: 64, y: 38, w: 232, h: 464 },
    tee: { x: 180, y: 419 }, cup: { x: 180, y: 106, r: 11 },
    walls: [], surfaces: [], water: [], movers: [],
  },
  {
    id: 'bank-shot', name: 'Roti Corner', theme: 'Mamak Madness', par: 3,
    hint: 'Bank off the side wall, or go around the table.',
    bounds: { x: 35, y: 38, w: 290, h: 464 },
    tee: { x: 105, y: 419 }, cup: { x: 257, y: 106, r: 11 },
    walls: [{ x: 110, y: 241, w: 142, h: 32 }],
    surfaces: [{ x: 35, y: 138, w: 75, h: 97, type: 'sand' },
      { x: 265, y: 321, w: 60, h: 80, type: 'mud' }],
    water: [], movers: [],
  },
  {
    id: 'longkang-crossing', name: 'Longkang Crossing', theme: 'Langkawi Escape', par: 4,
    hint: 'Stay on the bridge. Watch the moving gate.',
    bounds: { x: 35, y: 38, w: 290, h: 464 },
    tee: { x: 180, y: 419 }, cup: { x: 180, y: 91, r: 11 },
    walls: [{ x: 35, y: 172, w: 96, h: 13 }, { x: 229, y: 172, w: 96, h: 13 }],
    surfaces: [{ x: 35, y: 365, w: 80, h: 137, type: 'sand' },
      { x: 229, y: 185, w: 96, h: 45, type: 'ice' }],
    water: [{ x: 35, y: 238, w: 96, h: 74 }, { x: 229, y: 238, w: 96, h: 74 }],
    movers: [{ x: 136, y: 196, w: 32, h: 15, axis: 'x', travel: 56, period: 240 }],
  },
  ...[
    ['padi-bank','Sawah Bend','Kampung Classic',3,[78,432],[272,100],[[35,240,160,17],[202,160,123,18]],[],[],[], 'Two turns around the paddy banks.'],
    ['kampung-bridge','Jambatan Kayu','Kampung Classic',3,[180,432],[180,97],[],[],[[35,230,110,85],[215,230,110,85]],[], 'A narrow crossing rewards a straight shot.'],
    ['mamak-spin','Roti Terbang','Mamak Madness',4,[180,430],[180,96],[],[],[],[{x:114,y:250,w:132,h:15,spin:true,period:310}], 'Time the rotating roti paddle.'],
    ['mamak-zigzag','Meja Pusing','Mamak Madness',4,[265,430],[90,96],[[35,315,171,18],[155,204,170,18]],[[215,350,55,55,'mud']],[],[], 'Work around the tables instead of forcing it.'],
    ['island-sand','Pantai Pasir','Langkawi Escape',3,[92,430],[267,100],[[145,230,66,80]],[[42,315,119,70,'sand'],[205,111,112,95,'sand']],[],[], 'Sand eats power. Aim for the green.'],
    ['island-hop','Pulau Kecil','Langkawi Escape',4,[270,430],[90,95],[],[],[[35,265,185,65],[140,174,185,65]],[], 'Follow the dry zigzag between islands.'],
    ['kl-roof','Rooftop Rush','KL After Dark',3,[180,430],[180,96],[[35,300,85,16],[240,198,85,16]],[],[],[{x:116,y:245,w:38,h:17,axis:'x',travel:90,period:220}], 'Watch the neon gate.'],
    ['kl-sky','Skybridge','KL After Dark',4,[180,430],[180,95],[],[[158,216,44,90,'ice']],[[35,215,119,92],[206,215,119,92]],[], 'The icy bridge plays faster.'],
    ['kl-neon','Neon Pinball','KL After Dark',4,[80,430],[278,100],[[35,334,171,16],[147,225,178,16],[35,144,155,16]],[],[],[], 'Bank around the rooftop barriers.'],
    ['genting-rise','Bukit Climb','Genting Adventure',3,[180,430],[180,100],[],[[35,260,290,92,'slope',0,125]],[],[], 'Put a little extra into the uphill slope.'],
    ['genting-down','Cable Car Drop','Genting Adventure',3,[80,430],[272,96],[[125,186,45,112]],[[35,320,290,74,'slope',0,-180]],[],[], 'Downhill grass makes the ball travel farther.'],
    ['genting-switch','Highland Switchback','Genting Adventure',4,[90,430],[270,96],[[35,310,170,18],[155,210,170,18]],[[230,242,85,65,'ice']],[],[], 'A switchback with a slippery corner.'],
    ['pasar-lane','Lorong Satay','Pasar Malam',3,[180,430],[180,96],[[35,232,102,44],[223,232,102,44]],[],[],[{x:140,y:301,w:34,h:17,axis:'x',travel:45,period:180}], 'Find the gap between stalls.'],
    ['pasar-booster','Apam Balik Dash','Pasar Malam',3,[80,430],[270,96],[[135,235,90,15]],[[35,345,90,75,'boost',0,-420]],[],[], 'The marked pad gives extra speed.'],
    ['pasar-final','Pasar Malam Finale','Pasar Malam',4,[180,430],[180,96],[[35,340,75,15],[250,340,75,15]],[],[[35,200,102,59],[223,200,102,59]],[{x:132,y:285,w:96,h:14,spin:true,period:335}], 'A spinning gate, then a precision bridge.'],
  ].map(([id,name,theme,par,tee,cup,walls,surfaces,water,movers,hint]) => ({
    id,name,theme,par,hint,bounds:{x:35,y:38,w:290,h:464},
    tee:{x:tee[0],y:tee[1]},cup:{x:cup[0],y:cup[1],r:11},
    walls:walls.map(([x,y,w,h])=>({x,y,w,h})),
    surfaces:surfaces.map(([x,y,w,h,type,ax=0,ay=0])=>({x,y,w,h,type,ax,ay})),
    water:water.map(([x,y,w,h])=>({x,y,w,h})),movers,
  })),

];

// Larger playing world, same physical ball radius and shot speed. Routes have
// different widths, multiple banks, and elevated playable surfaces. No copied layouts.
const scale=4/3;
const point=p=>({x:Math.round(p.x*scale),y:Math.round(p.y*scale)});
const rect=r=>({...r,...point(r),w:Math.round(r.w*scale),h:Math.round(r.h*scale),...(r.travel?{travel:Math.round(r.travel*scale)}:{})});
const wall=(x,y,w,h)=>({x,y,w,h});
const terrain=(x,y,w,h,from,to,axis='y')=>({x,y,w,h,from,to,axis});
// Mini-golf-inspired angled banks, staggered pegs and precision channels.
// All dimensions/arrangements are original and use the same solid geometry
// for the renderer, trajectory preview, bots and host simulation.
const rail=(cx,cy,length,angle,height=24)=>({x:cx-length/2,y:cy-7,w:length,h:14,angle,height});
const peg=(x,y,size=18)=>({x:x-size/2,y:y-size/2,w:size,h:size});
const challenge=(c,i)=>{
  const add=(...w)=>c.walls.push(...w);
  switch(i){
    case 0: // Keep an inviting introductory line; a side bank offers an alternate approach.
      add(rail(137,440,68,.52));break;
    case 1: // Angled bank / return, two routes around the table.
      add(rail(315,346,85,-.62),rail(174,160,65,.45));c.hint='Use an angled bank to get around the table; the safe route takes another putt.';break;
    case 2: // Two offset passages over a narrow bridge with moving gates.
      c.water[0].w+=19;c.water[1].x-=19;c.water[1].w+=19;
      add(rail(208,442,46,-.45),peg(272,255,16));c.hint='Line up the narrower bridge, slip past the offset peg and time both gates.';break;
    case 3: // Staggered reeds make a genuine bank-shot bend.
      add(rail(195,274,64,-.58),peg(294,457));c.hint='Bank through the angled paddy bend; avoid the reed peg and dry cutouts.';break;
    case 4: // Approach funnel and offset exit on a bridge.
      add(rail(219,472,67,.49),rail(337,172,60,-.55));c.hint='Choose your angle into the bridge, time the gate, then find the diagonal exit.';break;
    case 5: // Pinwheel, then offset paddles. Avoid narrowing the spinner sweep.
      add(rail(236,469,75,-.62),peg(243,238,20));c.hint='Bank off the angled paddle, time the rotating roti blade, then avoid the peg.';break;
    case 6: // Slalom posts and a wedge near the final turn.
      add(peg(282,393),peg(112,270),rail(225,173,65,.52));c.hint='Weave the slalom pegs and turn around the last angled stall.';break;
    case 7: // Split bunker shot: a risky bank through a tight gap or slow outer route.
      add(rail(202,467,82,-.47),rail(293,314,64,.65));c.hint='Find the bank between the two angled bumpers, or play the longer sand-side route.';break;
    case 8: // Islands with a deflector controlling the dry zigzag.
      c.tee={x:286,y:573};add(rail(306,491,62,.68),peg(230,317,18));c.hint='Follow the dry zigzag and play around the deflector instead of hitting straight across water.';break;
    case 9: // Staggered sticks and time-sensitive gate.
      add(peg(200,465,20),peg(248,399,20),rail(296,240,64,-.6));c.hint='Slalom the rooftop pegs, then time the neon gate and bank toward the green.';break;
    case 10: // Bank into the elevated passage; keep the central ramp and bridge clear.
      add(rail(224,540,64,.66),rail(230,163,62,-.55));c.hint='Bank into the raised icy bridge, stay on the ramp and take the angled exit.';break;
    case 11: // Angled pinball rebound through the zigzag.
      add(rail(350,408,68,-.6),peg(115,237,18));c.hint='Use the diagonal pinball rail and thread the peg between the rooftop barriers.';break;
    case 12: // Long incline with wedge deflection; keep a clear plateau around the cup.
      add(rail(236,439,70,-.5),peg(216,182,18));c.hint='Climb the hill with enough pace, then use the angled bank and avoid the plateau peg.';break;
    case 13: // Downhill bank returns into the opposite ramp.
      add(rail(302,528,77,-.52),peg(255,196,20));c.hint='Control the downhill bank, turn through the valley, then climb the opposite ramp.';break;
    case 14: // Double-wave surface with a separate gentle entry hump.
      c.terrain.push(terrain(c.bounds.x,505,c.bounds.w,24,0,10),terrain(c.bounds.x,529,c.bounds.w,26,10,0));
      add(rail(268,465,65,.55));c.hint='Cross two waves and bank around the slanted switchback rail.';break;
    case 15: // Narrow gate and staggered sticks.
      add(peg(198,425,18),peg(262,385,18),rail(215,218,69,-.53));c.hint='Weave the satay pegs, time the slider and bank through the staggered exit.';break;
    case 16: // Original ramp jump remains; the dry route has an angled bank and peg.
      add(rail(300,355,73,-.57),peg(311,254));c.hint='Jump the ditch from the ramp or use the more technical bank-and-peg dry route.';break;
    case 17: // Finale: slanted entry, narrow channel, spinner and two exit posts.
      add(rail(223,499,74,-.51),peg(220,208,18),peg(277,146,18));c.hint='Bank through the entry, time the spinner, cross the channel and thread the final pegs.';break;
  }
};
export const COURSES=layouts.map((original,i)=>{
  const c={...original,bounds:rect(original.bounds),tee:point(original.tee),cup:{...point(original.cup),r:10.5},
    walls:original.walls.map(rect),surfaces:original.surfaces.map(rect),water:original.water.map(rect),movers:original.movers.map(rect),terrain:[],voids:[]};
  const b=c.bounds, right=b.x+b.w;
  switch(i){
    case 0: // Wide gentle first hole; longer distance, off-centre cup and a bank.
      c.tee={x:210,y:574};c.cup={x:260,y:127,r:10.5};c.walls=[wall(85,302,112,25),wall(291,187,103,25)];
      c.terrain=[terrain(b.x,b.y,b.w,129,42,42),terrain(b.x,b.y+129,b.w,150,42,0)];
      c.hint='Climb the raised green, using the banks. Power controls how far the guide extends.';c.par=3;break;
    case 1: c.walls.push(wall(275,445,158,25),wall(47,208,115,22));c.par=4;break;
    case 2: c.walls.push(wall(46,465,160,24),wall(300,125,133,25));c.movers.push({x:218,y:403,w:28,h:16,axis:'x',travel:48,period:270});c.par=5;break;
    case 3: c.walls.push(wall(47,476,157,22),wall(305,365,128,24));c.voids=[wall(47,51,105,116),wall(325,545,108,124)];c.par=4;break;
    case 4: // Staggered approach and exit, no direct line to cup.
      c.tee={x:115,y:571};c.cup={x:365,y:115,r:10.5};
      c.walls.push(wall(47,430,135,26),wall(298,222,135,24));c.movers.push({x:197,y:351,w:30,h:14,axis:'x',travel:52,period:260});c.par=5;break;
    case 5: c.walls.push(wall(47,457,150,25),wall(289,194,144,24));c.tee={x:118,y:570};c.cup={x:365,y:122,r:10.5};c.par=4;break;
    case 6: c.walls.push(wall(47,175,120,20));c.par=5;break;
    case 7: c.walls.push(wall(240,446,193,26),wall(47,165,130,24));c.par=4;break;
    case 8: c.walls.push(wall(47,470,120,25));c.voids=[wall(47,515,115,154),wall(333,51,100,135)];c.par=5;break;
    case 9: c.walls.push(wall(265,471,168,26),wall(47,175,130,25));c.par=4;break;
    case 10: c.tee={x:112,y:575};c.cup={x:365,y:122,r:10.5};c.walls.push(wall(47,425,140,24),wall(293,222,140,24));
      c.voids=[wall(330,525,103,144),wall(47,51,102,120)];
      c.terrain=[terrain(205,286,70,122,34,34),terrain(126,408,228,90,34,0),terrain(126,200,228,86,0,34)];
      c.par=5;c.hint='Line up with the raised icy bridge. Take the ramp, not the drop.';break;
    case 11: c.walls.push(wall(289,480,144,23));c.voids=[wall(47,51,115,90),wall(330,550,103,119)];c.par=6;break;
    case 12: // A real elevated green, approached by a long uphill ramp.
      c.surfaces=[];c.terrain=[terrain(b.x,b.y,b.w,175,74,74),terrain(b.x,b.y+175,b.w,185,74,0)];
      c.tee={x:118,y:575};c.cup={x:365,y:122,r:10.5};c.walls=[wall(47,438,145,24),wall(276,265,157,24)];c.par=4;c.hint='Climb the hill, bank around the raised wall; weak shots roll downhill.';break;
    case 13: // Elevated tee, descent, opposite bank. Both ramp transitions continuous.
      c.surfaces=[];c.terrain=[terrain(b.x,435,b.w,120,0,70),terrain(b.x,555,b.w,b.y+b.h-555,70,70),terrain(b.x,b.y,b.w,125,42,42),terrain(b.x,b.y+125,b.w,120,42,0)];
      c.walls=[wall(211,323,222,27),wall(47,220,145,24)];c.voids=[wall(47,351,96,72),wall(335,300,98,22)];c.tee={x:355,y:595};c.cup={x:120,y:120,r:10.5};c.par=5;c.hint='Putt downhill, then climb the opposite bank. Watch your speed.';break;
    case 14: // A hump with continuous rising and falling sections, not a flat boost.
      c.terrain=[terrain(b.x,300,b.w,120,60,0),terrain(b.x,250,b.w,50,60,60),terrain(b.x,135,b.w,115,0,60)];
      c.walls.push(wall(47,475,135,24));c.par=5;c.hint='Cross the crest and bank through the switchback.';break;
    case 15: c.walls.push(wall(47,465,155,24),wall(286,170,147,24));c.par=5;break;
    case 16: c.walls.push(wall(276,435,157,25),wall(47,193,142,24));
      c.terrain=[terrain(65,375,105,105,55,0)];c.water=[wall(47,333,158,42)];
      c.hint='Launch over the ditch from the ramp, or take the longer dry route on the right.';c.par=5;break;
    case 17: c.voids=[wall(47,51,105,105),wall(330,550,103,119)];c.tee={x:125,y:568};c.cup={x:350,y:123,r:10.5};c.walls.push(wall(47,177,140,24),wall(290,468,143,25));c.hint='Thread the stalls, time the spinning paddle and cross the narrow channel.';c.par=5;break;
  }
  challenge(c,i);
  // Intentional visual cliffs at the edge of the raised tee/green; no overlap
  // between terrain regions except a shared edge.
  return c;
});
export const SURFACES = Object.freeze({
  grass: { drag: 315 }, sand: { drag: 720 }, mud: { drag: 920 }, ice: { drag: 95 }, slope: { drag: 315 }, boost: { drag: 260 },
});
