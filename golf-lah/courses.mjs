// Units are logical course units (not screen pixels). Rectangles use top-left x/y.
export const WIDTH = 360;
export const HEIGHT = 540;
export const RADIUS = 7;

export const COURSES = [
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

export const SURFACES = Object.freeze({
  grass: { drag: 315 }, sand: { drag: 720 }, mud: { drag: 920 }, ice: { drag: 95 }, slope: { drag: 315 }, boost: { drag: 260 },
});
