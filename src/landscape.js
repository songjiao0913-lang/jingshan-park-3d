import * as T from 'three'
import {Batch,TAU,mix,clamp,tint,rng,smooth,rgb} from './mesh.js'
import {peaks} from './park.js'
import {roof,wall} from './architecture.js'
import {palaceNorth,axialHall,axisProfiles} from './palace.js'
import {skyline} from './skyline.js'
import {pathCorners} from './path-corners.js'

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
  const corners=pathCorners(segments)
  let run=0
  for(const s of segments){
    const {x,z,dx,dz,L,w}=s,X=dx/L,Z=dz/L,d=w*.5
    const sample=k=>ground(x+k*X,z+k*Z)
    const join=corners.get(s)
    const pos=(k,offset,h)=>{
      const bend=join[k<=L/2?0:1]
      const t=bend?clamp(1-Math.min(k,L-k)/bend.reach):0
      const U=t?mix(Z,bend.x/d,t):Z,V=t?mix(-X,bend.z/d,t):-X
      return [x+X*k+U*offset,h,z+Z*k+V*offset]
    }
    const grade=k=>Math.abs(sample(Math.min(k+1.7,L))-sample(Math.max(k-1.7,0)))/Math.min(L,Math.min(1.7,L-k)+Math.min(1.7,k))
    const incline=s.type==='steps'||Array.from({length:Math.ceil(L)+1},(_,i)=>grade(Math.min(L,i))).some(v=>v>.19)
    const count=Math.ceil(L/(incline?.309:1.095))
    let previous,prevEdge=null
    const contactAt=p=>{
      const q=park.nearest(p[0],p[2],s)
      return q.seg&&join.some(j=>j.other===q.seg)?Infinity:q.dist
    }
    const crossing=(p,margin)=>contactAt(p)<margin
    const pave=(p,u,v,shade)=>b.vertex(...p,0xe5daca,shade,u/2.7,v/2.7)
    const stoneCol=0x887e70
    for(let i=0;i<count;i++){
      const u=i*L/count,v=(i+1)*L/count,mid=(u+v)*.5
      const slope=grade(mid)
      const steps=incline&&slope>(s.type==='steps'?.07:.186)
      const h=sample(u)+.146,H=sample(v)+.146
      const f=steps?Math.max(h,H):h,g=steps?f:H
      const edge=(k,offset,y)=>{
        const p=pos(k,offset,y)
        // Sink the exposed corner into a junction so a T turn has no
        // free-standing kerb across the continuing footpath.
        const contact=contactAt(p)
        if(contact<.48)p[1]=mix(ground(p[0],p[2])+.128,y,smooth(-.45,.48,contact))
        return p
      }
      const a=edge(u,-d,f),c=edge(u,d,f),l=edge(v,-d,g),r=edge(v,d,g)
      const shade=steps?.78+.154*rand():1
      const base=b.count
      for(const [p,across,along] of [[a,0,run],[l,0,run+v-u],[pos(v,0,g),d,run+v-u],[pos(u,0,f),d,run],[r,w,run+v-u],[c,w,run]])pave(p,across,along,shade)
      b.idx.push(base,base+1,base+2, base,base+2,base+3, base+3,base+2,base+4, base+3,base+4,base+5)
      run+=v-u
      if(steps||Math.abs((previous??h)-f)>.03){
        const riser=(p,q)=>{
          const lower=([x,y,z])=>[x,y-.33,z]
          const k=stoneSides.count
          stoneSides.quad(lower(p),lower(q),q,p,tint(stoneCol,shade))
          stoneSides.coat(k,.88,.69)
        }
        riser(a,pos(u,0,f));riser(pos(u,0,f),c)
        if(i===count-1||f>H){riser(r,pos(v,0,g));riser(pos(v,0,g),l)}
        if(steps&&!crossing(pos(u,0,f),.35)){
          rails.beam(a,pos(u,0,f),.014,0xb1a189,4)
          rails.beam(pos(u,0,f),c,.014,0xb1a189,4)
        }
      }
      previous=g
      for(const side of [-1,1]){
        const [p,q]=side<0?[a,l]:[c,r]
        if(crossing(pos(mid,d*side,0),.03))continue
        stoneSides.quad(p,q,pos(v,d*side,g-.84),pos(u,d*side,f-.84),0x958d7d)
        if(incline&&slope>.081){
          const foot=pos(u,(d-.13)*side,h+.16)
          const head=pos(v,(d-.13)*side,H+.16)
          const outerA=pos(u,(d+.07)*side,h+.16)
          const outerB=pos(v,(d+.07)*side,H+.16)
          const low=([x,y,z])=>[x,y-.41,z]
          const top=tint(0xa89b89,.88+.12*Math.sin(Math.floor(mid/1.55)))
          stoneSides.quad(foot,head,outerB,outerA,top)
          stoneSides.quad(low(foot),low(head),head,foot,0x746a5e)
          stoneSides.quad(outerA,outerB,low(outerB),low(outerA),0x897a6a)
        }else if(!park.inCourt(p[0],p[2]))rails.beam(p,q,.047,0x918a7e,4)
      }
      if(!incline||L<3.4)continue
      if(i%5===0||i===count-1){
        const k=i===count-1?L:u,y=sample(k)+1.105
        const pts=[-1,1].map(dir=>{
          const p=pos(k,dir*(d-.14),y)
          return crossing(p,.06)||slope<.085?null:p
        })
        for(const [j,p] of pts.entries()){
          if(!p)continue
          const [px,py,pz]=p
          rails.post(px,py-1.21,pz,.041,1.22,0x244a3a,7)
          if(prevEdge?.[j]){
            rails.beam(prevEdge[j],p,.044,0x3f5d4e,8)
            rails.beam([prevEdge[j][0],prevEdge[j][1]-.43,prevEdge[j][2]],[px,py-.43,pz],.024,0x394e45,5)
          }
        }
        prevEdge=pts
      }
    }
    for(const k of [0,L]){
      if(join[k===0?0:1])continue
      b.sheet(16,2,0xede1d2,(t,v)=>{
        const p=pos(k+Math.cos(t*TAU)*d*(1-v),Math.sin(t*TAU)*d*(1-v),0)
        p[1]=ground(p[0],p[2])+.111
        return p
      },1,1,1,false,(t,v)=>[Math.cos(t*TAU)*(1-v)*w/5.4,Math.sin(t*TAU)*(1-v)*w/5.4])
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
  skyline(scene,park.data.skyline??[])
  b.quad([-5200,-1.6,5200],[5200,-1.6,5200],[5200,-1.6,-5200],[-5200,-1.6,-5200],0x948877)
  for(const {p,w} of park.data.streets)for(let j=1;j<p.length;j++){
    const [x,z]=p[j-1],[u,v]=p[j],L=Math.hypot(u-x,v-z)
    b.place((x+u)*.5,0,(z+v)*.5,-Math.atan2(v-z,u-x),()=>b.box(0,-.5,0,L+1,.65,w,0x777879,false))
  }
  for(const {p,id} of park.data.water)waterShape(scene,p,id===9487828?-.17:-.8,id===9487828?mat.isle:mat.water)
  b.sheet(45,45,0x515739,(u,v)=>{const x=-760+247*u,z=42-320*v;return[x,island(x,z)-.43,z]})
  palaceNorth(scene,mat)
  b.box(-4,-.57,764,790,1,1007,0xba9c79,false)
  wall(b,[-378,1230],[371,1230],10.5,9)
  for(const x of [-375,369])wall(b,[x,281],[x,1232],10.5,9)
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
  const wallIds=new Set()
  for(const [id,height,points] of park.data.palaceWalls){
    wallIds.add(id)
    // The two stretches beside Shenwu Gate and both corner platforms are
    // already built in detail by palaceNorth and the watchtowers above.
    if([156145604,156146621,156148328,156148390].includes(id))continue
    const h=clamp(height??(id===639108975||id===639108976?7.8:4.72),2.8,10.6)
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i]
      const length=Math.hypot(u-x,v-z)
      if(length<.94)continue
      b.place((x+u)/2,0,(z+v)/2,-Math.atan2(v-z,u-x),()=>{
        b.box(0,(h-1)*.5,0,length+.42,h,.98,0xa33c27,false)
        b.box(0,h-.51,0,length+.61,.48,1.69,0xc48431,false)
        b.box(0,h-.12,0,length+.59,.39,.57,0xdf9432,false)
      })
    }
  }
  for(const [x,z,w,d,name,id] of park.data.outside){
    if(wallIds.has(id))continue
    const palace=x> -375&&x<370&&z>270&&z<1240
    const hero=palace&&Math.abs(x)<14&&Object.hasOwn(axisProfiles,name)
    if(id===561193504||id===638741722||z>255&&z<270&&Math.abs(x)<375||d*w>4200&&!hero||palace&&!name&&((Math.abs(x)<19&&d>21)||(Math.min(d,w)>37)))continue
    const traditional=palace||x< -465&&z<120||name
    const W=Math.max(w,d),D=Math.min(w,d)
    const [recorded,rise,style,floors,isWall]=park.data.profiles?.[id]??[]
    const roofHeight=rise??D*.267
    const h=recorded?Math.max(1.6,recorded-roofHeight):
      floors?floors*3.2:traditional?clamp(3.3+D*.265,4,10):4.5+rand()*5
    b.place(x,island(x,z),z,d>w&&!hero?Math.PI/2:0,()=>{
      if(hero){
        axialHall(b,name,w,d)
      }else{
        b.box(0,h*.5-.4,0,W*.9,h+1,D*.89,traditional?isWall?0xad4331:0x812f25:0x988d80,false)
        const r=traditional?roofHeight:Math.min(3.25,roofHeight)
        const slope=traditional?[0x9e632d,0xb67735,0xbf8744,0xca8d37][id%4]:[0x555459,0x544d48,0x71695e][Math.floor(rand()*3)]
        if(style==='gabled'){
          const u=W*.5+.29,v=D*.52
          for(const s of [-1,1])b.quad([-u,h,s*v],[u,h,s*v],[u,h+r,0],[-u,h+r,0],slope)
          b.box(0,h+r,0,W+.54,.21,.29,0xd9823b)
        }else if(palace&&D>5.2&&Math.abs(x)<274&&z<783){
          const glaze={body:slope,cap:0xe7a351,end:0xc78941,border:0x994c2b}
          roof(b,W+1.44,D+1.48,h,r*1.17,glaze,0)
          const upper=h+r*1.17
          const width=Math.max(.31,W-D)
          b.box(0,upper,0,width,.36,.39,glaze.cap)
          b.box(0,h-.23,0,W+1.1,.52,D+1.02,0x34352e)
          b.box(0,h-.59,0,W+.27,.28,D+.42,0x22545b)
          if(W>10&&z<616){
            const bays=2*Math.floor(W/10)+1
            for(let k=0;k<bays;k++){
              const x=(k-(bays-1)*.5)*W*.86/bays
              b.box(x,h*.55,-D*.45,W*.71/bays,h*.47,.17,0x3c2e24,false)
            }
            for(const s of [-1,1]){
              b.beam([s*(width*.5-.28),upper,0],[s*(width*.5+.24),upper+.84,0],.36,0xd6983a,5,.115)
              const X=W*.5+.72,Z=D*.5+.74,e=Z*.106
              b.pipe([[s*X,h+e,-Z],[s*(X+width*.47)/2,h+.355*r*1.17+e*.125,-.5*Z],
                [s*width*.47,upper,0]],.106,0xd79733,4)
            }
          }
        }else if(!traditional&&D>15&&W>24){
          b.box(0,h,0,W*.93,.54,D*.91,0x5c6060)
          b.box(0,h+.68,0,W*.34,.92,D*.32,0x7a7975)
          for(const side of [-1,1])for(let k=1;k<h-1;k+=3.4){
            b.box(0,k,side*D*.445,W*.845,1.6,.19,0x56585a)
            b.box(side*W*.45,k,0,.19,1.6,D*.825,0x5e5d59)
          }
        }else quickRoof(b,W+.42,D+.48,h,r,slope)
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
    const start=b.count
    b.box(x,h/2-1,z,12+rand()*26,h,13+rand()*20,c,false)
    b.coat(start,.71,.94,4)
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
