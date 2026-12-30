// Oblique orthographic projection with real elevation, not a rotated rectangle.
// The x/y plane is compressed in depth; z is a vertical screen displacement.
export const VIEW=Object.freeze({a:.77,b:-.14,c:.15,d:.78,e:8,f:114});
export const Z_SCALE=.83;
export function viewPoint(p){const {a,b,c,d,e,f}=VIEW;return {x:a*p.x+c*p.y+e,y:b*p.x+d*p.y+f-(p.z||0)*Z_SCALE};}
export function worldPoint(p){const {a,b,c,d,e,f}=VIEW,det=a*d-b*c;const x=p.x-e,y=p.y-f;return {x:(d*x-c*y)/det,y:(a*y-b*x)/det};}
// Convert a 3D point into the plane where the Canvas affine is active.
export function lift(p,z=p.z||0){return worldPoint(viewPoint({...p,z}));}
