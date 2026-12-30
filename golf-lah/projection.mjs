// A shallow oblique projection for a tabletop look. Physics remains in the
// original orthogonal course plane. The inverse is used for every drag.
export const VIEW=Object.freeze({a:.86,b:-.035,c:.055,d:.94,e:10,f:20});
export function viewPoint(p){const {a,b,c,d,e,f}=VIEW;return {x:a*p.x+c*p.y+e,y:b*p.x+d*p.y+f};}
export function worldPoint(p){const {a,b,c,d,e,f}=VIEW,det=a*d-b*c;const x=p.x-e,y=p.y-f;return {x:(d*x-c*y)/det,y:(a*y-b*x)/det};}
