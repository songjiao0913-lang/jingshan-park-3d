export const TAU = 2*Math.PI
export const mix = (a,b,t)=>a+(b-a)*t
export const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const smooth = (a,b,x)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t) }
export const rng = seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
