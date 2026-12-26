import {clamp,mix,smooth} from './math.js'

// The DEM is much coarser than a flight of steps. Fit a common grade to the
// centre lines before sampling the ground. The small cross-street links keep
// T-junctions at the same height without levelling neighbouring switchbacks.
export function gradePaths(segments,near,rough,peaks){
  const edges=[],cells=new Map()
  const endpoints=new Map()
  for(const s of segments){
    s.pads=[0,0]
    for(let k=0;k<=1;k++){
      const name=[s.x+k*s.dx,s.z+k*s.dz].map(v=>Math.round(v*100)).join('/')
      if(!endpoints.has(name))endpoints.set(name,[])
      endpoints.get(name).push([s,k])
    }
  }
  // Reserve a landing where several flights meet. Include it in the grade
  // solver so that flattening the junction never just moves a cliff uphill.
  for(const approaches of endpoints.values()){
    if(approaches.length<3)continue
    const span=Math.min(...approaches.map(([s])=>s.L))
    const width=Math.max(...approaches.map(([s])=>s.w))
    const radius=Math.min(width*.795,.41*span)
    for(const [s,k] of approaches)s.pads[k]=radius
  }
  const key=(x,z)=>Math.floor(x/2)*1000+Math.floor(z/2)
  function link(a,b,distance){
    edges.push([a,b,Math.max(.001,.56*distance)])
  }
  for(const s of segments){
    const n=Math.ceil(s.L)
    s.levels=[]
    for(let i=0;i<=n;i++){
      const x=s.x+s.dx*i/n,z=s.z+s.dz*i/n,h=rough(x,z)
      const fixed=peaks.some(([,a,b,,r,n])=>(n===4?Math.max(Math.abs(x),Math.abs(z)):Math.hypot(x-a,z-b))<r)
        ||z< -101||z>107||x< -205||x>199
      const p={x,z,h,base:h,fixed,s}
      const k=key(x,z)
      if(i){
        const a=Math.max(s.pads[0],(i-1)*s.L/n)
        const b=Math.min(s.L-s.pads[1],i*s.L/n)
        link(p,s.levels[i-1],Math.max(0,b-a))
      }
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
        const group=cells.get(k+a*1000+b)
        if(!group)continue
        for(const q of group){
          if(q.s===s)continue
          const d=Math.hypot(q.x-x,q.z-z)
          if(d<1.98)link(p,q,d)
        }
      }
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(p);s.levels.push(p)
    }
  }
  for(let sweep=0;sweep<118;sweep++){
    if(sweep<16){
      for(const s of segments){
        const a=s.levels
        for(let i=1;i+1<a.length;i++){
          const p=a[i]
          if(!p.fixed)p.h=.29*p.h+.04*p.base+.335*(a[i-1].h+a[i+1].h)
        }
      }
    }
    for(const [a,b,limit] of edges){
      const difference=a.h-b.h
      if(Math.abs(difference)<=limit)continue
      const correction=difference-Math.sign(difference)*limit
      if(!a.fixed)a.h-=correction*(b.fixed?1:.5)
      if(!b.fixed)b.h+=correction*(a.fixed?1:.5)
    }
  }
  for(const s of segments)s.levels=Float32Array.from(s.levels,p=>p.h)
  return function leveled(x,z,y){
    let w=0,v=0,edge=Infinity
    for(const s of near(x,z)){
      const t=clamp(((x-s.x)*s.dx+(z-s.z)*s.dz)/(s.L*s.L))
      const d=Math.hypot(x-s.x-t*s.dx,z-s.z-t*s.dz),gap=d-s.w*.5
      if(gap>=3.25)continue
      const pos=t*(s.levels.length-1),i=Math.min(pos|0,s.levels.length-2)
      const h=mix(s.levels[i],s.levels[i+1],pos-i)
      const weight=(1-smooth(.1,3.25,gap))/(.4+d*d)
      v+=weight*h;w+=weight;edge=Math.min(edge,gap)
    }
    return w?mix(v/w,y,smooth(.48,3.25,edge)):y
  }
}
