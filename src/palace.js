import * as T from 'three'
import {Batch,rng} from './mesh.js'
import {roof,plaque} from './architecture.js'
import {paintPanel,finishPaint} from './paintwork.js'

// Looking south from Wanchun: the outer bank, brick parapet and the gate
// house have different depths. Keep all three, even from a high orbit.
const wallRed=0xb44935,stone=0xd6cfc0,roofGrey=0x565654
const goldTile={body:0xbb7128,cap:0xe59631,end:0xffcb67,border:0xcf9233}
const greyTile={body:0x454446,cap:0x6c6a63,end:0x919186,border:0x41413e}

// Palace Museum descriptions constrain the roof families and bay counts.
// Height is a silhouette fit where the source does not supply a total.
// The interface intentionally omits ceremonial interiors.
export const axisProfiles={
  '钦安殿':{bays:5,top:15.7,base:1.1,roof:'flat-hip'},
  '坤宁门':{bays:3,top:10.4,base:.7,roof:'single-gable'},
  '坤宁宫':{bays:9,top:21.8,base:1.7,roof:'double-hip'},
  '交泰殿':{bays:3,top:20.1,base:1.7,roof:'pyramid'},
  '乾清宫':{bays:9,top:25.1,base:2.3,roof:'double-hip'},
  '乾清门':{bays:5,top:16,base:1.5,roof:'single-gable'},
  '保和殿':{bays:9,top:29.5,base:7.1,roof:'double-gable'},
  '中和殿':{bays:3,top:26.6,base:8.1,roof:'pyramid'},
  '太和殿':{bays:11,top:35.05,base:8.13,roof:'double-hip'},
  '太和门':{bays:9,top:23.2,base:2,roof:'double-gable'}
}

export function axialHall(b,name,width,depth){
  const {bays,top,base,roof:kind}=axisProfiles[name]
  const w=name==='太和门'?54:width
  const d=name==='太和门'?26:name==='乾清门'?18:depth
  const double=kind.startsWith('double')||kind==='flat-hip'
  const ht=top-base
  const eave=base+ht*(double?.435:.535)
  const glaze={...goldTile,body:bays<5?0xb7742d:0xb87825}
  const under=b.count
  for(let j=0;j<(base>6?3:1);j++){
    const h=base>6?base/3:base
    b.box(0,(j+.5)*h,0,w+4-2*j,h,d+4-2*j,0xbbaf9f)
    b.box(0,(j+1)*h,0,w+4.4-2*j,.36,d+4.4-2*j,stone)
  }
  b.box(0,(base+eave)*.5,0,w*.87,eave-base,d*.81,0x9e3b24)
  const span=w*.855/bays
  for(let j=0;j<=bays;j++){
    const x=(j-bays/2)*span
    b.box(x,(base+eave)*.5,-d*.455,.59,eave-base,.59,0xaf3926)
    if(j<bays)b.box(x+.5*span,base+(eave-base)*.48,-d*.409,span*.79,(eave-base)*.66,.25,0x432d25)
  }
  const cornice=(y,W,D)=>{
    b.box(0,y-.52,0,W,1.08,D,0x253b38)
    b.box(0,y-.97,0,W+.33,.31,D+.33,0x345665)
    b.box(0,y-.16,0,W+.27,.13,D+.27,0xd49b54)
  }
  cornice(eave,w*.945,d*.908)
  b.coat(under,.64,.72)
  if(!double){
    const sides=kind==='pyramid'?Math.min(w,d)+1.1:0
    const crest=kind==='pyramid'?1.18:.255
    roof(b,sides||w+1.9,sides||d+1.68,eave,top-eave-crest,glaze,-1,4,0,kind==='single-gable')
    return
  }
  const upper=base+ht*.628
  roof(b,w+2.91,d+2.1,eave,ht*.354,glaze,-1,4,.626)
  b.box(0,(upper+eave)*.5,0,w*.78,upper-eave,d*.72,0x753020)
  cornice(upper,w*.824,d*.745)
  if(kind==='flat-hip'){
    roof(b,w*.91,d*.87,upper,(top-upper)/.598,glaze,-1,4,.362)
    b.box(0,top-.08,0,w*.91-.707*d*.87,.22,d*.87*.293,glaze.cap)
  }else{
    roof(b,w*.89+.7,d*.856,upper,top-upper-.25,glaze,-1,4,0,kind==='double-gable')
    if(name==='太和殿')for(const sign of [-1,1]){
      const x=sign*((w*.89+.7)-d*.856)*.47
      b.beam([x-.3*sign,top-.25,0],[x+sign,top+2.79,0],.85,glaze.cap,7,.34)
      b.beam([x,top+.17,0],[x-1.12*sign,top+.62,0],.73,glaze.body,6,.09)
    }
  }
}


function galleryRoof(b,span,h,y,depth){
  b.box(0,y,0,span,h,depth,0x402c26)
  for(const sign of [-1,1]){
    b.place(0,0,0,sign<0?Math.PI:0,()=>{
      b.box(0,y,depth/2+.12,span,h*.94,.31,0x165048)
      for(let i=0;i<5;i++){
        paintPanel(b,'beam',span*((i+.5)/5-.5),y,depth/2+.289,span/5,h*.75)
      }
      b.box(0,y+h*.41,depth/2+.25,span,.18,.41,0x9e5b29)
      b.box(0,y-h*.41,depth/2+.25,span,.18,.41,0x193452)
    })
  }
}

function northGate(b,group){
  const x=-4.3
  b.place(x,0,288.5,Math.PI,()=>{
    b.box(0,4.7,0,44.5,10.6,25.9,0xc04b32)
    b.box(0,9.96,0,45.2,.68,26.1,0x948976)
    // Broad plinth, stone coping, small piers and the three deep shadows.
    for(let k=0;k<4;k++)b.box(0,9.6+k*.22,13.16,45.53,.15,.32,stone)
    for(let k=0;k<3;k++)b.box(0,.11+k*.27,13.13,44.84,.28,.89-k*.16,0xbcb3a6)
    for(const gate of [-10.06,0,10.06]){
      const door=0x241a18
      b.box(gate,2.23,13.08,5.35,5,.33,door)
      b.box(gate,1.68,13.265,4.88,3.4,.04,0x46201a)
      for(const side of [-1,1]){
        for(let k=0;k<6;k++)b.box(gate+side*(.29+k*.378),1.72,13.29,.326,3.38,.045,0x602119)
      }
      b.sheet(18,1,door,(u,v)=>[gate+2.67*Math.cos(Math.PI*u),4.63+2.43*Math.sin(Math.PI*u)*v,13.25])
      for(const side of [-1,1]){
        b.box(gate+side*2.78,2.24,13.1,.18,4.82,.29,0x813322)
        b.box(gate+side*2.86,.37,13.1,.41,.79,.53,stone)
      }
      b.pipe(Array.from({length:19},(_,i)=>[gate+2.75*Math.cos(Math.PI*i/18),4.6+2.51*Math.sin(Math.PI*i/18),13.17]),.134,0xa96f48,5)
    }
    b.box(0,8.19,13.15,8.62,1.79,.21,0xeadac0)
    for(let i=-12;i<=12;i++){
      b.box(i*1.804,10.81,12.89,.34,1.26,.4,stone)
      b.post(i*1.804,11.44,12.89,.244,.19,stone,6,.09)
    }
    b.box(0,11.07,12.85,43.38,.19,.22,stone)
    b.box(0,10.61,12.75,43.38,.49,.27,stone)
    for(let j=0;j<3;j++)b.box(0,10.54+j*.25,0,39-j*.75,.29,16-j*.54,stone)
    b.box(0,13.68,0,34.5,5.37,13.37,0x993324)
    for(const sign of [-1,1])b.place(0,0,0,sign===1?0:Math.PI,()=>{
      for(let i=-2;i<=2;i++){
        const x=i*6.86
        b.box(x,13.78,6.81,6.55,4.46,.19,Math.abs(i)>1?0x492a20:0x652319)
        for(let k=0;k<8;k++){
          const px=x+(k-3.5)*.784
          b.box(px+.37,13.61,6.94,.099,4.33,.09,0xb73921)
          paintPanel(b,'window',px,14.25,7.02,.66,2.55)
        }
        for(let k=0;k<2;k++)b.box(x,12.63+k*2.94,6.98,6.72,.14,.117,0xb43724)
        b.box(x,15.95,7.05,6.84,.46,.42,0x245153)
      }
      for(let i=0;i<=5;i++){
        const px=(i/5-.5)*35.8
        b.post(px,11.1,7.82,.39,5.33,0xc1472b,10,.31)
        b.post(px,11,7.82,.474,.36,stone,8)
        for(let k=0;k<3;k++)b.box(px,15.87+k*.27,8+k*.23,.94+k*.44,.28,.82,k===1?0x284d65:0x30756e)
      }
    })
    galleryRoof(b,36.5,1.19,16.56,16.13)
    roof(b,45.2,20.9,17.19,5.91,goldTile,-1,4,.62)
    b.box(0,19.34,0,31.8,4.35,12.36,0x672820)
    galleryRoof(b,32.25,2.21,21.13,12.76)
    for(let i=-14;i<=14;i++){
      b.box(i*1.09,21.96,6.97,.47,.52,1.37,0x1f5545)
      b.box(i*1.09,22.23,7.5,.83,.21,1.29,0x264476)
    }
    roof(b,38.9,17.94,22.47,7.7,goldTile,-1)
  })
  plaque(group,'神武門',x,20.75,280.33,Math.PI,1.65,2.56,true)
  plaque(group,'故宫博物院',x,8.19,275.19,Math.PI,7.14,1.54)
}

export function palaceNorth(scene,mat){
  const b=new Batch(),rand=rng(1755)
  const group=new T.Group()
  group.name='神武门、北城墙与筒子河'
  scene.add(group)
  b.box(-4,-.35,226.2,45.8,1.29,74.92,0xb7ac9b)
  const bridge=b.count
  b.box(-4,.251,227.6,45.5,.192,73.1,0xa8a39c)
  b.box(-4,-.17,268,795,.35,27.4,0x969081)
  b.coat(bridge,.752,.92,3)
  b.box(-4,.01,253.65,794,1.83,1.56,0xb1ad9b)
  b.box(-4,.09,202.85,835,1.56,1.46,0xb4aa93)
  b.box(-4,-.43,197,871,.64,10.65,0x92968e)
  for(const side of [-1,1]){
    const x=-4+side*22.43
    b.box(x,.6,228.47,.68,.53,52.31,stone)
    b.box(x,1.27,228.47,.46,.15,52.48,stone)
    for(let k=0;k<25;k++){
      const z=202.73+k*2.14
      b.box(x,.92,z,.53,1.38,.55,stone)
      b.post(x,1.61,z,.32,.21,stone,6,.16)
    }
    for(let k=0;k<3;k++)b.box(x-side*(3.3+k*5),.36,228,.091,.049,53.27,0xcac4ad)
    const edge=-4+side*208.8
    b.box(edge,4.32,284,373.6,10.1,12.97,0x817d70)
    b.box(edge,9.49,284,373.7,.395,13.14,0xc3b79f)
    for(let i=0;i<10;i++){
      const wx=-4+side*(40.4+i*36.5)
      const brick=b.count
      b.box(wx,4.19,277.424,36.54,9.17,.29,[0x857f76,0x948677,0x807b70,0x8d8377][i%4])
      for(let j=0;j<25;j++){
        b.box(wx+(rand()-.5)*35,.6+rand()*7.8,277.21,.45+rand()*2,.1+rand()*.35,.13,0x77756b)
      }
      for(let j=0;j<22;j++)b.box(wx+(j-10.5)*1.67,9.81,277.68,1.47,.47,.77,0x776d5d)
    }
    // Long, low grey-tiled ranges along the inside bank.
    const cx=-4+side*210.8
    b.box(cx,1.57,261.42,351.88,3.21,6.32,0xa93d2c)
    b.box(cx,.23,261.35,351.94,.57,6.82,0x938676)
    b.place(cx,0,261.42,0,()=>{
      roof(b,352.97,8.09,3.24,2.54,greyTile,-1)
    })
    const lodge=-4+side*28.58
    b.place(lodge,0,261.75,Math.PI*.5,()=>{
      b.box(0,1.91,0,10.54,3.81,7.56,wallRed)
      b.box(0,.52,0,10.86,1.13,7.87,0x89847a)
      roof(b,12.12,9.08,3.9,3.17,greyTile,-1,4,0,true)
    })
    const wallX=-4+side*191
    b.box(wallX,5.85,304.4,368.1,11.52,3.1,wallRed)
    b.box(wallX,11.67,304.3,368.7,.38,4.83,0xd18834)
    b.box(wallX,12.16,304.3,368.7,.79,2.06,0xb46523)
    b.box(wallX,12.71,304.4,368.7,.44,.46,0xd98c34)
  }
  northGate(b,group)
  b.finish(group,mat.built,false,false)
  finishPaint(b,group)
  group.traverse(o=>o.layers.enable(3))
}
