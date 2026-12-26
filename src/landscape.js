import * as T from 'three'
import {Batch,TAU,mix,clamp,tint,rng,smooth,rgb} from './mesh.js'
import {peaks} from './park.js'
import {roof,wall,plaque} from './architecture.js'

const stone=0xc6b499
export function terrain(scene,park,mat){
  const {ground,segments}=park,b=new Batch()
  const rand=rng(938)
  // Texture and height field share coordinates with navigation, in metres.
  const groundColor=(u,v)=>{
    const x=u*450-225,z=130-v*240
    return tint(0xb7c27b,.74+.13*Math.sin(x/6+z/2)+.12*Math.cos(z/9-x/5)+.1*rand())
  }
  b.sheet(450,240,groundColor,(u,v)=>[u*450-225,ground(u*450-225,130-v*240),130-v*240],1,75,40)
  b.quad([-225,0,-110],[225,0,-110],[225,0,-366],[-225,0,-366],0x9ead6b,75,43)
  b.quad([-225,0,170],[225,0,170],[225,0,130],[-225,0,130],0xa7b37b,75,7)
  b.finish(scene,mat.earth,false)
  for(const [x,z,w,d,y] of [[-4,142,46,57,.035],[-4,174,49,8,.044],[-4,-187,44,45,.048],[-2,-286,127,142,.038],[151,-208,49,98,.055],[102,-299,44,71,.047]]){
    b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],0xf6e7d9,w/3,d/3)
  }
  for(const [,x,z,h,r,n] of peaks){
    const main=n===4
    const rad=main?20:r
    const N=main?4:32
    b.turn(x,z,[[h-2,rad,0x91897f],[h+.12,rad,0xd4cabc],[h+.22,rad,0xe8dcc1]],N,Math.PI/N)
    if(main){
      b.quad([-14.17,h+.22,14.17],[14.17,h+.22,14.17],[14.17,h+.22,-14.17],[-14.17,h+.22,-14.17],0xfff5e8,9,9)
    }else b.sheet(32,1,0xffecd7,(u,t)=>[x+Math.sin(u*TAU)*r*(1-t),h+.22,z+Math.cos(u*TAU)*r*(1-t)],1,1,1,false,(u,t)=>[Math.sin(u*TAU)*r*(1-t)/3,Math.cos(u*TAU)*r*(1-t)/3])
  }
  b.finish(scene,mat.tile,false)
  const rails=new Batch(),stoneSides=new Batch()
  let run=0
  for(const s of segments){
    const {x,z,dx,dz,L,w}=s,X=dx/L,Z=dz/L
    const sample=k=>ground(x+k*dx,z+k*dz)
    const slope=Math.abs(sample(1)-sample(0))/L
    const steps=s.type==='steps'||slope>.21
    const count=Math.max(1,Math.ceil(L/(steps?.37:1.15)))
    const hasRail=steps&&L>4&&Math.abs(sample(.5)-sample(0))>.43
    const P=(k,d,h)=>[x+dx*k+Z*d,h,z+dz*k-X*d]
    let previous,prevEdge
    for(let i=0;i<count;i++){
      const u=i/count,v=(i+1)/count
      const h=sample(u)+.146,H=sample(v)+.146
      const d=w*.5
      const f=steps?Math.max(h,H):h,g=steps?f:H
      const a=P(u,-d,f),c=P(u,d,f),l=P(v,-d,g),r=P(v,d,g)
      const lo=run/2.7,hi=lo+L/count/2.7
      const base=b.pos.length/3
      const shade=steps?.97+.13*rand():1
      for(const [p,i,j] of [[a,0,lo],[l,0,hi],[r,w/2.7,hi],[c,w/2.7,lo]])b.vertex(...p,0xffefd8,shade,i,j)
      b.idx.push(base,base+1,base+2,base,base+2,base+3)
      run+=L/count
      if(steps){
        const low=Math.min(h,H,previous??h)-.09
        stoneSides.quad(P(u,-d,low),P(u,d,low),c,a,0xab9984)
        if(i===count-1||f>H)stoneSides.quad(P(v,d,H-.1),P(v,-d,H-.1),l,r,0xaca293)
        rails.beam(a,c,.026,0xe5d6bb,4)
      }
      previous=g
      for(const dir of [-1,1]){
        const end=P(v,d*dir,g),start=P(u,d*dir,f)
        stoneSides.quad(start,end,P(v,d*dir,g-.9),P(u,d*dir,f-.9),0x9c8b78)
        if(!steps)rails.beam(start,end,.068,0xcbbb9f,4)
      }
      if(hasRail){
        if(i%5===0||i===count-1){
          const k=i===count-1?1:u
          const y=sample(k)+.22
          const pts=[-1,1].map(dir=>P(k,dir*(d-.12),y+.86))
          for(const [j,[px,py,pz]] of pts.entries()){
            rails.post(px,py-1,pz,.046,1.02,0x254336,6)
            if(prevEdge){
              rails.beam(prevEdge[j],pts[j],.047,0x345347,6)
              rails.beam([prevEdge[j][0],prevEdge[j][1]-.43,prevEdge[j][2]],[px,py-.43,pz],.027,0x29483a,5)
            }
          }
          prevEdge=pts
        }
      }
    }
    if(!steps)for(const u of [0,1]){
      const y=sample(u)+.125
      b.sheet(12,1,0xede1d2,(t,v)=>P(u+Math.cos(t*TAU)*w*.5*(1-v)/L,Math.sin(t*TAU)*w*.5*(1-v),y),1,1,1,false,(t,v)=>[Math.cos(t*TAU)*(1-v)*w/5.4,Math.sin(t*TAU)*(1-v)*w/5.4])
    }
  }
  b.finish(scene,mat.path,false)
  stoneSides.finish(scene,mat.built,false)
  rails.finish(scene,mat.built)
}
function waterShape(scene,p,y,material){
  const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
  const geo=new T.ShapeGeometry(shape);geo.rotateX(-Math.PI/2)
  const surface=new T.Mesh(geo,material)
  surface.position.y=y;scene.add(surface)
}
function island(x,z){
  return 30*Math.pow(clamp(1-((x+636)/125)**2-((z+120)/160)**2),1.5)
}
export function surroundings(scene,park,mat){
  const b=new Batch(), rand=rng(7916)
  b.quad([-5200,-1.6,5200],[5200,-1.6,5200],[5200,-1.6,-5200],[-5200,-1.6,-5200],0x948877)
  for(const {p,w} of park.data.streets)for(let j=1;j<p.length;j++){
    const [x,z]=p[j-1],[u,v]=p[j],L=Math.hypot(u-x,v-z)
    b.place((x+u)*.5,0,(z+v)*.5,-Math.atan2(v-z,u-x),()=>b.box(0,-.5,0,L+1,.65,w,0x777879,false))
  }
  for(const {p,id} of park.data.water)waterShape(scene,p,id===9487828?-.17:-.8,id===9487828?mat.isle:mat.water)
  b.sheet(45,45,0x515739,(u,v)=>{const x=-760+247*u,z=42-320*v;return[x,island(x,z)-.43,z]})
  b.box(-4,.04,222,19,.58,69,0xb7aa98)
  for(const s of [-1,1])for(let j=0;j<7;j++){
    const x=-4+s*(47+j*50)
    b.box(x,3.38,270,49.8,7.5,12,0x622d27)
    b.place(x,0,270,0,()=>quickRoof(b,51,15,7,3.9,0x52535a))
    for(let i=0;i<10;i++)b.box(x-22+i*4.9,4.15,263.86,3.86,4.65,.33,0x301f1c)
  }
  for(const i of [-1,1])b.box(-4+i*9,.82,222,.5,.98,69,0xecdbc3)
  b.box(-4,-.57,764,790,1,1007,0xba9c79,false)
  for(const z of [284,1230])wall(b,[-378,z],[371,z],10.5,9)
  for(const x of [-375,369])wall(b,[x,281],[x,1232],10.5,9)
  // North facade of the Gate of Divine Prowess, as seen from the south lookout.
  for(const x of [-14.4,-4.3,5.8]){
    const dark=0x321e1b
    b.box(x,2.3,275.46,5.2,5,.31,dark)
    b.sheet(14,1,dark,(u,v)=>[x+2.59*Math.cos(Math.PI*u),4.68+2.5*Math.sin(Math.PI*u)*v,275.29])
    b.pipe(Array.from({length:15},(_,i)=>[x+2.66*Math.cos(Math.PI*i/14),4.67+2.56*Math.sin(Math.PI*i/14),275.15]),.18,stone,6)
  }
  b.box(-4.3,9.1,275.25,40,2.8,.24,0xeee1cd)
  b.box(-4.3,10.82,275.37,48,.95,.42,stone)
  plaque(scene,'故宫博物院',-4.3,8.9,275.06,Math.PI,12.6,2.47)
  for(let j=-9;j<=9;j++){
    b.box(-4.3+j*2.23,11,275,.23,1.77,.26,stone)
    b.box(-4.3+j*2.23,14.78,278.24,.38,6.32,.54,0xb5432b)
  }
  for(const x of [-370,363])for(const z of [287,1227]){
    b.place(x,10,z,0,()=>{
      for(let i=0;i<3;i++){
        b.box(0,3+i*4,0,17-i*4,6.6,17-i*4,0x962d1a)
        roof(b,23-i*5,23-i*5,6+i*4,5,undefined,0)
      }
    })
  }
  // Distant roof silhouettes follow OSM building extents. Skip large bounding boxes
  // for terraces with individual halls already mapped within their outlines.
  for(const [x,z,w,d,name,id] of park.data.outside){
    const palace=x> -375&&x<370&&z>270&&z<1240
    const hero=palace&&Math.abs(x)<14&&name
    if(id===561193504||z>255&&z<270&&Math.abs(x)<113||d*w>4200&&!hero||palace&&!name&&((Math.abs(x)<19&&d>21)||(Math.min(d,w)>37)))continue
    const traditional=palace||x< -465&&z<120||name
    const W=Math.max(w,d),D=Math.min(w,d)
    const h=hero?(name==='神武门'?18:11+Math.min(8,d*.17)):traditional?clamp(3.3+D*.265,4,10):4.5+rand()*5
    b.place(x,island(x,z),z,d>w&&!hero?Math.PI/2:0,()=>{
      const scale=name==='神武门'?.36:.9
      if(hero){
        b.box(0,h*.27,0,W,h*.54,D,0xb1442c)
        b.box(0,h*.54,0,W+.62,.6,D+.6,stone)
        b.box(0,h*.71,0,W*scale,h*.55,D*.77,0x9c3120)
        for(let j=-4;j<=4;j++)b.box(W*scale*.10*j,h*.8,-D*.391,W*.055*scale,h*.3,.42,0x392b25)
        roof(b,W*scale+5,D*.94,h-.5,6,undefined,1,4,.61)
        roof(b,W*scale+1,D*.78,h+3.4,Math.min(9,D*.28),undefined,1)
      }else{
        b.box(0,h*.5-.4,0,W*.9,h+1,D*.89,traditional?0x642d29:0xb8a99a,false)
        const r=D*.267
        const slope=traditional?[0x9e632d,0xb67735,0xbf8744,0xca8d37][id%4]:[0x555459,0x544d48,0x71695e][Math.floor(rand()*3)]
        quickRoof(b,W+.42,D+.48,h,r,slope)
      }
    })
  }
  // Hutong-scale infill beyond the mapped compounds.
  for(let i=0;i<2100;i++){
    const x=rand()*1270-580,z=-rand()*850-396
    if(Math.abs(x)<24)continue
    const w=11+rand()*17,d=6+rand()*5,h=3.6+rand()*4.6
    b.place(x,0,z,0,()=>{
      b.box(0,h/2-.4,0,w,h+1,d,0x837466,false)
      quickRoof(b,w+1,d+1,h,2,rand()<.55?0x51555b:0x6a665e)
    })
  }
  b.finish(scene,mat.built,false,false)
  b.place(-634,29.8,-124,0,()=>{
    const snow=0xf8efe1
    b.box(0,1,0,23,2.5,23,snow)
    b.turn(0,0,[[2,10,snow],[4,9,snow],[5,8,snow],[6,8.2,snow],[12,6.45,snow],[14,5.35,snow],[15,6.3,snow],[16,4.1,snow],[28,2,snow],[29,4,0xb78b32],[30,4.3,0xa16a2c],[31,2.77,0xd6a041],[32,1.34,snow],[35,.08,0xe6bf61]],28)
    for(let i=0;i<12;i++)b.post(0,16+i,0,4.31-i*.168,.24,0xe1d7c7,20)
  })
  // Low-rise urban fabric and a few skyline masses outside the survey extracts.
  for(let i=0;i<4650;i++){
    const x=rand()*4700-2350,z=rand()*4600-2140
    if(x> -1110&&x<656&&z> -628&&z<1430)continue
    if(Math.abs(x)<24&&z<0)continue
    const r=Math.hypot(x,z)
    const h=r>1700?8+rand()**4*32:r>1040?7+rand()**3*14:5+rand()**4*9
    const c=[0x96887b,0x999589,0x908176,0x847f76,0xb1a18a][i%5]
    b.box(x,h/2-1,z,12+rand()*26,h,13+rand()*20,c,false)
  }
  for(let j=0;j<2;j++)b.place(-8,0,-1650-j*136,0,()=>{
    b.box(0,10,0,47,20,36,0xaf4834);roof(b,56,46,20,10,undefined,0)
    b.box(0,29,0,38,18,30,0x8e4030);roof(b,45,37,39,9,undefined,0)
  })
  b.finish(scene,mat.built,false,false)
}
function quickRoof(b,w,d,h,r,col){
  const u=w/2,v=d/2,q=Math.max(.02,u-v)
  const top=[-q,h+r,0],other=[q,h+r,0]
  b.quad([-u,h,v],[u,h,v],other,top,col)
  b.quad([u,h,-v],[-u,h,-v],top,other,col)
  b.quad([u,h,v],[u,h,-v],other,other,col)
  b.quad([-u,h,-v],[-u,h,v],top,top,col)
}
