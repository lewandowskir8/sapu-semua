// Units are logical course units (not screen pixels). Rectangles use top-left x/y.
export const WIDTH = 360;
export const HEIGHT = 540;
export const RADIUS = 7;

export const COURSES = [
  {
    id: 'paddy-putt', name: 'Paddy Putt', theme: 'Kampung Classic', par: 2,
    hint: 'Pull back from the ball, then let go. Try a gentle first putt.',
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
    hint: 'Stay on the bridge. The gate moves while your ball rolls.',
    bounds: { x: 35, y: 38, w: 290, h: 464 },
    tee: { x: 180, y: 419 }, cup: { x: 180, y: 91, r: 11 },
    walls: [{ x: 35, y: 172, w: 96, h: 13 }, { x: 229, y: 172, w: 96, h: 13 }],
    surfaces: [{ x: 35, y: 365, w: 80, h: 137, type: 'sand' },
      { x: 229, y: 185, w: 96, h: 45, type: 'ice' }],
    water: [{ x: 35, y: 238, w: 96, h: 74 }, { x: 229, y: 238, w: 96, h: 74 }],
    movers: [{ x: 136, y: 196, w: 32, h: 15, axis: 'x', travel: 56, period: 240 }],
  },
];

export const SURFACES = Object.freeze({
  grass: { drag: 315 }, sand: { drag: 720 }, mud: { drag: 920 }, ice: { drag: 95 },
});
