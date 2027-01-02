// Original mini-golf layouts in logical world units, not screen pixels.
// Every course is authored around one primary shot problem. No random obstacles.
export const WIDTH=480, HEIGHT=720, RADIUS=7;
export const COURSE_REVISION=7;
const rect=(x,y,w,h)=>({x,y,w,h});
const rail=(cx,cy,w,angle=0,h=16,height=24)=>({x:cx-w/2,y:cy-h/2,w,h,angle,height});
// Diamond-set post: scatters a straight ball instead of returning it.
const post=(cx,cy,size=28,height=26)=>rail(cx,cy,size,Math.PI/4,size,height);
const surface=(x,y,w,h,type,ax=0,ay=0)=>({...rect(x,y,w,h),type,ax,ay});
const ramp=(x,y,w,h,from,to,axis='y')=>({...rect(x,y,w,h),from,to,axis});
const slider=(x,y,w,h,travel,period)=>({...rect(x,y,w,h),axis:'x',travel,period});
const spinner=(cx,cy,w,period)=>({...rect(cx-w/2,cy-7,w,14),spin:true,period});
const standard=rect(47,51,387,619);
// Optional gamble in an otherwise empty corner: a ramp up to a pipe mouth with
// water behind it. Too soft rolls back, too hard flies into the water. Mouth
// size and entry speed are tuned so a decent attempt succeeds about 1 in 3.
// Par 5 pipes leave a tap-in; the others drop the ball.
const PLATFORM=26,PIT=40;
const risky=(x,y,w,h,height,r,max,exit,fan,sweet)=>({x,y,w,h,height,r,max,exit:{x:exit[0],y:exit[1]},fan,sweet});
function pipeParts(g,cup){
  const p=g.pipe,d=Math.hypot(cup.x-p.exit.x,cup.y-p.exit.y);
  return {
    terrain:[...(g.terrain||[]),ramp(p.x,p.y,p.w,p.h,p.height,0),ramp(p.x,p.y-PLATFORM,p.w,PLATFORM,p.height,p.height)],
    water:[...(g.water||[]),rect(p.x,p.y-PLATFORM-PIT,p.w,PIT)],
    pipe:{x:p.x+p.w/2,y:p.y-PLATFORM/2,r:p.r,max:p.max,exit:p.exit,fan:p.fan,sweet:p.sweet,speed:Math.sqrt(630*(d+20))},
  };
}
const hole=(id,name,theme,par,tee,cup,hint,geometry={})=>({
  id,name,theme,par,tee:{x:tee[0],y:tee[1]},cup:{x:cup[0],y:cup[1],r:10.5},hint,
  bounds:{...standard},walls:[],surfaces:[],terrain:[],water:[],voids:[],movers:[],arches:[],...geometry,
  ...(geometry.pipe?pipeParts(geometry,{x:cup[0],y:cup[1]}):{}),
});

export const COURSES=[
  // 01: the learner's hourglass, a gentle uphill green with generous approach.
  hole('paddy-putt','Paddy Putt','Kampung Classic',3,[210,574],[260,127],
    'Pick a side around the centre block, then climb to the raised green. Soft shots roll back down.',{
    bounds:rect(85,51,310,619),
    voids:[rect(85,51,36,130),rect(359,51,36,130),rect(85,481,55,189),rect(340,481,55,189)],
    walls:[rail(229,418,64)],
    terrain:[ramp(85,51,310,129,42,42),ramp(85,180,310,150,42,0)]
  }),
  // 02: a diagonal bank at the elbow of a real dogleg, with a broad playing line.
  hole('bank-shot','Roti Corner','Mamak Madness',3,[132,570],[349,133],
    'Bank off the diagonal, then go around the counter. Risky: the gold pipe on the left skips both.',{
    pipe:risky(47,395,44,62,15,9.5,110,[228,90],0.42,-0.7),
    voids:[rect(47,51,150,220),rect(287,446,147,224)],
    walls:[rail(245,346,110,-.62),rect(330,212,104,18)]
  }),
  // 03: the only dry crossing is the central bridge; a moving gate guards its entrance.
  hole('longkang-crossing','Longkang Crossing','Langkawi Escape',4,[240,580],[240,120],
    'Time the gate and cross the bridge, then play around the angled bank before the cup.',{
    voids:[rect(47,51,55,117),rect(379,51,55,117),rect(47,498,65,172),rect(369,498,65,172)],
    water:[rect(47,260,143,101),rect(290,260,144,101)],
    walls:[rail(246,200,92,.42)],
    movers:[slider(193,408,38,18,57,240)]
  }),
  // 04: cutouts define a broad S-shaped fairway rather than loose blocks.
  hole('padi-bank','Sawah Bend','Kampung Classic',4,[135,585],[390,160],
    'Follow the S-shaped paddy banks. Set up each corner.',{
// Launch ramp over the cutout. The far bank turns a clean landing
// towards the cup; a wild one runs on into the pond.
    terrain:[ramp(109,435,49,94,18,0)],
    water:[rect(152,106,50,35)],
    voids:[rect(47,51,105,158),rect(47,277,164,109),rect(281,452,153,218)],
    walls:[rail(300,238,91,.37),rail(200,497,70,.62),rail(230,164,77,-.69)]
  }),
  // 05: symmetrical funnel leads to a wooden crossing and a wider receiving green.
  hole('kampung-bridge','Jambatan Kayu','Kampung Classic',4,[240,585],[240,119],
    'Go around the post and bank off the funnel onto the bridge. Watch the gate on the far side.',{
    voids:[rect(47,51,68,139),rect(366,51,68,139)],
    water:[rect(47,268,139,100),rect(295,268,139,100)],
    walls:[rail(152,445,110,-.72),rail(328,445,110,.72),post(240,505,34)],
    movers:[slider(197,220,34,15,53,252)]
  }),
  // 06: a slow windmill in a dedicated circular-sweep zone. No colliding scenery.
  hole('mamak-spin','Roti Terbang','Mamak Madness',4,[240,575],[240,125],
    'Time the paddle and slip around the cup guard. Risky: the gold pipe on the left skips both.',{
    pipe:risky(96,355,47,47,17,8,95,[334,84],0.26,-0.2),
    bounds:rect(96,51,288,619),
    voids:[rect(96,51,40,147),rect(344,51,40,147),rect(96,483,40,187),rect(344,483,40,187)],
    walls:[rect(96,236,84,18),rect(300,236,84,18),rail(240,186,58)],
    movers:[spinner(240,342,132,310)]
  }),
  // 07: attached alternating banks form a clean three-turn slalom.
  hole('mamak-zigzag','Meja Pusing','Mamak Madness',4,[290,581],[166,123],
    'Weave through the three gates. Risky: the gold pipe on the right skips them all.',{
    pipe:risky(331,436,55,47,23,9.5,120,[290,110],0.28,0.45),
    bounds:rect(94,51,292,619),
    walls:[rail(174,478,160),rail(305,350,162),rail(161,222,134)]
  }),
  // 08: sand-side shortcut vs a clean longer outside line around the separator.
  hole('island-sand','Pantai Pasir','Langkawi Escape',4,[132,574],[332,125],
    'Sand on the left, a side wall on the right. Risky: the gold pipe hugs the left edge.',{
    pipe:risky(47,304,52,46,24,8,110,[212,90],0.3,0),
    voids:[rect(47,51,50,122),rect(384,51,50,122),rect(47,530,28,140),rect(406,530,28,140)],
    walls:[rail(246,333,180,Math.PI/2,20),rect(330,318,104,18),rail(262,178,78,.83)],
    surfaces:[surface(122,239,104,212,'sand')]
  }),
  // 09: staggered islands leave a continuous but winding dry route.
  hole('island-hop','Pulau Kecil','Langkawi Escape',5,[335,579],[141,123],
    'Cross the islands on the dry zigzag. Risky: the gold pipe on the right crosses for you.',{
    pipe:risky(388,362,46,53,22,9.5,110,[262,110],0.4,0.55),
    voids:[rect(47,51,48,132),rect(386,51,48,132),rect(47,512,58,158),rect(376,512,58,158)],
    walls:[rail(150,180,62,-.3)],
    water:[rect(47,388,237,76),rect(191,218,243,76)]
  }),
  // 10: one wide timing chamber, then a narrower raised-feeling exit.
  hole('kl-roof','Rooftop Rush','KL After Dark',4,[240,580],[240,120],
    'Time the barrier, then squeeze past the rooftop unit. Risky: the gold pipe in the left corner.',{
    pipe:risky(47,290,50,49,20,8,110,[296,228],0.24,-0.25),
    voids:[rect(47,51,116,172),rect(318,51,116,172),rect(47,488,69,182),rect(365,488,69,182)],
    walls:[{...rect(203,240,74,40),height:30},rect(316,420,118,18)],
    movers:[slider(151,340,58,18,120,220)]
  }),
  // 11: a genuine raised narrow bridge with continuous ramps on both approaches.
  // The offset cup means a straight tee-to-cup putt clips the bridge edge.
  hole('kl-sky','Skybridge','KL After Dark',4,[240,584],[322,112],
    'Cross the icy bridge on a true line, then turn for the cup. The direct line finds water.',{
    voids:[rect(47,51,74,146),rect(360,51,74,146),rect(47,495,74,175),rect(360,495,74,175)],
    water:[rect(47,286,158,122),rect(275,286,159,122)],
    terrain:[ramp(126,408,228,90,34,0),ramp(205,286,70,122,34,34),ramp(126,200,228,86,0,34)],
    walls:[rail(309,166,58,-.4)],
    surfaces:[surface(205,286,70,122,'ice')]
  }),
  // 12: two planned offset rebounds separated by a generous central channel.
  hole('kl-neon','Neon Pinball','KL After Dark',4,[124,571],[349,123],
    'Bounce between the banks and bumper posts. Risky: the gold pipe on the left beats them all.',{
    pipe:risky(47,293,44,63,19,8,110,[228,112],0.38,-0.45),
    voids:[rect(47,51,72,144),rect(361,520,73,150)],
    walls:[rail(170,432,132,-.6),rail(312,249,132,-.6),post(262,352),post(388,352),post(210,205)]
  }),
  // 13: raised summit green and a bank on the climb, with an exposed plateau silhouette.
  hole('genting-rise','Bukit Climb','Genting Adventure',4,[118,575],[345,122],
    'Build enough speed to climb to the raised summit. Leave the ball on the level green.',{
    voids:[rect(47,51,64,119),rect(370,51,64,119),rect(339,520,95,150)],
    terrain:[ramp(47,51,387,175,74,74),ramp(47,226,387,185,74,0)],
    walls:[rect(47,438,145,24),rect(276,265,158,24)]
  }),
  // 14: a true descent into the valley, followed by an opposing elevated green.
  hole('genting-down','Cable Car Drop','Genting Adventure',5,[355,595],[120,120],
    'Control the downhill roll, bank through the valley and climb the opposite ramp.',{
    voids:[rect(47,555,95,115),rect(339,51,95,125)],
    terrain:[ramp(47,435,387,120,0,70),ramp(47,555,387,115,70,70),ramp(47,51,387,125,42,42),ramp(47,176,387,120,42,0)],
    walls:[rect(211,323,223,27),rect(47,220,145,24)]
  }),
  // 15: two physical waves, then a switchback bank at the upper crest.
  hole('genting-switch','Highland Switchback','Genting Adventure',5,[120,574],[351,122],
    'Cross the two waves and use the switchback to reach the level green.',{
    voids:[rect(47,570,45,100),rect(385,570,49,100)],
    terrain:[ramp(47,300,387,120,60,0),ramp(47,250,387,50,60,60),ramp(47,135,387,115,0,60),ramp(47,505,387,24,0,10),ramp(47,529,387,26,10,0)],
    walls:[rect(47,413,227,24),rect(207,280,227,24)]
  }),
  // 16: covered passage (side walls determine the opening; lintel is above ball clearance).
  hole('pasar-lane','Lorong Satay','Pasar Malam',4,[240,580],[240,116],
    'The covered passage is the only way through. Time the gate, then glance off the post behind it.',{
    bounds:rect(95,51,290,619),
    voids:[rect(95,51,38,124),rect(347,51,38,124),rect(95,527,38,143),rect(347,527,38,143)],
    walls:[{...rect(169,270,32,92),height:38},{...rect(279,270,32,92),height:38},
      rect(95,308,74,18),rect(311,308,74,18),post(240,206,34)],
    arches:[{...rect(169,282,142,58),clearance:38,thickness:12}],
    movers:[slider(159,430,40,16,112,228)]
  }),
  // 17: ramp shortcut across the ditch, with a broad safe bypass on the right.
  hole('pasar-booster','Apam Balik Dash','Pasar Malam',4,[107,573],[360,128],
    'Jump the ditch or go around on the right. A wall shields the cup from the landing side.',{
    voids:[rect(47,51,38,141),rect(355,510,79,160)],
    terrain:[ramp(47,375,123,105,55,0)],
    surfaces:[surface(47,460,123,100,'boost',0,-420)],
    water:[rect(47,333,158,42)],
    walls:[rail(238,233,107,-.58),rail(292,122,84,Math.PI/2),rect(322,292,112,18)]
  }),
  // 18: a final two-stage timing challenge, then a narrow bridge and uncluttered green.
  hole('pasar-final','Pasar Malam Finale','Pasar Malam',5,[240,584],[240,118],
    'Time the gate and spinner, then cross the bridge. Risky: the gold pipe on the left skips them all.',{
    pipe:risky(47,347,49,45,22,8,110,[352,130],0.36,-0.2),
    voids:[rect(47,51,64,131),rect(370,51,64,131),rect(47,516,76,154),rect(358,516,76,154)],
    water:[rect(47,204,141,76),rect(292,204,142,76)],
    walls:[rail(240,174,54)],
    movers:[slider(158,471,43,16,113,260),spinner(240,350,126,335)]
  }),
];
export const SURFACES=Object.freeze({
  grass:{drag:315},sand:{drag:720},mud:{drag:920},ice:{drag:95},slope:{drag:315},boost:{drag:260},
});
