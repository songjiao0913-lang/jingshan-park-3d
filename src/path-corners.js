// Meeting edges of two related flights are cut on the same angle bisector.
// T-junctions and very tight switchbacks keep a shared ground landing.
export function pathCorners(segments){
  const nodes=new Map(),joins=new Map()
  for(const s of segments){
    joins.set(s,[])
    for(const end of [0,1]){
      const key=[s.x+end*s.dx,s.z+end*s.dz].map(v=>Math.round(v*100)).join('/')
      if(!nodes.has(key))nodes.set(key,[])
      const sign=end?-1:1
      nodes.get(key).push({s,end,sign,x:sign*s.dx/s.L,z:sign*s.dz/s.L})
    }
  }
  for(const node of nodes.values()){
    if(node.length!==2)continue
    const [a,b]=node
    const dot=a.x*b.x+a.z*b.z
    if(dot>.47)continue
    const w=.25*(a.s.w+b.s.w)
    const shift=w*Math.sqrt(Math.max(0,(1+dot)/(1-dot)))
    if(shift>.38*Math.min(a.s.L,b.s.L))continue
    for(const [p,q] of [[a,b],[b,a]]){
      const scale=p.sign*w/(1-dot)
      joins.get(p.s)[p.end]={
        x:(p.z-q.z)*scale,z:(q.x-p.x)*scale,
        reach:Math.min(.5*p.s.L,2.15+shift),other:q.s
      }
    }
  }
  return joins
}
