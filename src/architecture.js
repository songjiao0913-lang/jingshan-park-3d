import * as T from 'three'
import {Batch,TAU,mix,tint,rng} from './mesh.js'
import {peaks} from './park.js'
import {coverRoof} from './vendor/tiles.js'
import {paintPanel,finishPaint} from './paintwork.js'

const cinnabar=0x9b3d2c,red=0x85372c,oxide=0x682d23,wood=0x42251f
const blue=0x305478, jade=0x357773, lapis=0x286091, gold=0xf4bd53, stone=0xcbd0c8
const yellow={body:0xae6c25,cap:0xe6a843,end:0xe7b84e,border:0x317963}
const green={body:0x1f5347,cap:0x3c8774,end:0xf1bb52,border:0xd99326}
const turquoise={body:0x13677e,cap:0x269fba,end:0xa78d56,border:0x624061}
const grey={body:0x4c5355,cap:0x747677,end:0x687071,border:0x373e41}
const profile=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const signMaps=new Map()
export function plaque(group,name,x,y,z,angle,width,height,vertical=false){
  if(!signMaps.has(name)){
    const c=document.createElement('canvas')
    c.width=vertical?256:768;c.height=vertical?768:256
    const g=c.getContext('2d')
    const museum=name==='故宫博物院'
    g.fillStyle=museum?'#e7dec8':'#10254b';g.fillRect(0,0,c.width,c.height)
    for(const i of [6,16,27]){
      g.strokeStyle=i===16?'#a6512d':'#ecb95b';g.lineWidth=i===6?11:4
      g.strokeRect(i,i,c.width-i*2,c.height-i*2)
    }
    g.textAlign='center';g.textBaseline='middle'
    g.fillStyle=museum?'#231d17':'#ffe399';g.font='bold '+Math.min(154,Math.floor(612/name.length))+'px STKaiti, KaiTi, "Songti SC", serif'
    for(let i=0;i<name.length;i++){
      const t=(i+.5)/name.length
      g.fillText(name[i],vertical?128:70+t*628,vertical?55+t*660:138)
    }
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    signMaps.set(name,new T.MeshBasicMaterial({map}))
  }
  const face=new T.Mesh(new T.PlaneGeometry(width,height),signMaps.get(name))
  face.position.set(x,y,z);face.rotation.y=angle;group.add(face)
}

// A roof is a family of sections from the eave to the ridge. Match neighbouring
// hips, then run the Vitrine tile courses over the same surface.
export function roof(b,w,d,y,rise,glaze=yellow,detail=1,n=4,top=0,hipGable=false){
  const circle=n===0,faces=circle?40:n, half=d*.5
  const ridge=n===4?(w-d)*.47:0
  const flare=(circle?0:n===8?.065:.053)*d
  const lip=detail===2?.122:detail?.14:.24
  for(let f=0;f<faces;f++)b.place(0,0,0,f*TAU/faces,()=>{
    const side=f%2===1&&n===4
    const span=n===4?(side?d:w):d*Math.tan(Math.PI/faces)
    const reach=side?w*.5:half
    const endR=side?0:ridge
    const endZ=side?ridge:0
    const U=circle?1:detail===2?20:detail?8:2
    const V=detail===2?9:detail?5:2
    const pt=(u,v)=>{
      const h=top? v*(1-top+.069):v
      const k=2*u-1
      const lift=flare*Math.abs(k)**(circle?1:4.2)*(1-h)**3
      const shrink=hipGable?Math.min(1,h/.78):h
      const x=k*mix(span/2,endR,side?h:shrink)
      const z=mix(reach,endZ,side?shrink:h)
      return [x,y+lift+rise*(.42*h+.58*h*h),z]
    }
    const border=glaze.border
    const courseStart=b.count
    if(detail===2&&!circle){
      // The lower two tiers are truncated pyramids. Keep the tile courses
      // parallel and stop at their actual upper edge, not a fictitious ridge.
      const ridgeAtTop=pt(1,1)[0]
      coverRoof(b,glaze,pt,span,ridgeAtTop,U,V,true,.235)
    }else{
      // The local eave coordinate stays parallel to the rafters. It avoids
      // squeezing the ceramic rolls together near the ridge of a hipped roof.
      b.sheet(U,V,glaze.body,pt,(u,t)=>1.12-.23*t,1,1,false,
        detail<=0?(u,t)=>[pt(u,t)[0],t*Math.hypot(rise,half)*(top?1-top+.069:1)]:undefined)
      if(detail<=0)b.coat(courseStart,.334,1,1)
      if(detail>0){
        const N=Math.max(2,Math.round(span/(detail===2?.225:.34)))
        for(let k=0;k<N;k++){
          const u=(k+.5)/N
          const t=circle?1:Math.min(1,(1-Math.abs(2*u-1))/(1-endR*2/span)/(1-top))
          const line=profile(detail===2?5:3,v=>{
            const h=t*v*(1-top)
            const width=mix(span*.5,endR,h)
            const s=circle?u:.5+(u-.5)*span*.5/Math.max(.001,width)
            return pt(s,t*v)
          })
          b.pipe(line,detail===2?.054:.065,glaze.cap,4)
        }
      }
    }
    const p=(u,v,delta=0)=>{const a=pt(u,v);a[1]+=delta;return a}
    const rim=b.count
    b.sheet(U,1,border,(u,v)=>p(u,0,-lip*(1-v)))
    b.coat(detail<=0?rim:courseStart,glaze===grey?.56:.307)
    const underside=b.count
    b.sheet(U,2,wood,(u,v)=>{
      const [x,h,z]=pt(u,0)
      return [x*(1-.36*v),mix(h-lip,y-.38,v),z*(1-.36*v)]
    },(u,v)=>1-.6*v,1,1,true)
    b.coat(underside,.76,.44)
    if(detail){
      const ridgeStart=b.count
      const eave=profile(U,u=>p(u,0,-lip-.025))
      b.pipe(eave,.045,glaze===grey?grey.cap:gold,5)
      b.pipe(profile(U,u=>p(u,.053,.046)),.078,border,5)
      if(!circle){
        const path=profile(V+2,v=>p(0,v,.12))
        b.pipe(path,.128,glaze.cap,7)
        b.pipe(profile(V+1,v=>p(0,v,.253)),.057,glaze.end,5)
        const [x,h,z]=pt(0,0)
        b.beam([x,h+.04,z],[x-.22,h+.52,z+.22],.17,glaze.cap,6,.055)
        if(detail===2){
          for(let i=0;i<5;i++){
            const [a,c,q]=pt(0,(i+1)*.047)
            b.turn(a,q,[[c+.18,.103,glaze.body],[c+.36,.102,glaze.cap],[c+.43,.058,glaze.cap],[c+.48,.1,glaze.end],[c+.57,.019,glaze.cap]],6)
          }
          b.post(x,h-.51,z,.018,.55,gold,5)
          b.turn(x,z,[[h-.59,.012,wood],[h-.52,.14,gold],[h-.39,.07,glaze.body],[h-.35,.01,gold]],9)
        }
      }
      b.coat(ridgeStart,.285)
      if(detail===2){
        const rafters=b.count
        const count=Math.max(2,Math.round(span/.24))
        for(let k=0;k<count;k++){
          const u=(k+.5)/count,[x,h,z]=p(u,0,-.195)
          b.beam([x*.72,y-.43,z*.72],[x,h,z+.018],.067,k%2?0x336460:0x844039,6)
          b.beam([x,h,z],[x,h,z+.043],.056,0xe8e2b7,7)
          b.beam([x,h,z+.044],[x,h,z+.048],.028,blue,6)
        }
        b.coat(rafters,.59,.72)
      }
    }
  })
  if(top)return
  const finial=b.count
  if(ridge>.2){
    b.box(0,y+rise+.1,0,ridge*2+.32,.31,.35,glaze.cap)
    if(detail)for(const s of [-1,1]){
      const x=s*ridge
      b.beam([x,y+rise,0],[x+.26*s,y+rise+.78,0],.3,glaze.cap,7,.052)
      b.beam([x+.13*s,y+rise+.34,0],[x-.31*s,y+rise+.23,0],.16,glaze.end)
    }
  }else if(detail){
    b.turn(0,0,[[y+rise-.2,.46,glaze.body],[y+rise+.08,.53,glaze.cap],[y+rise+.17,.37,gold],
      [y+rise+.32,.26,glaze.body],[y+rise+.48,.38,gold],[y+rise+.84,.31,gold],
      [y+rise+1,.11,glaze.cap],[y+rise+1.18,.016,gold]],16)
  }
  b.coat(finial,.32)
}

function beamwork(b,x,y,z,len,bays,rich){
  const start=b.count
  b.box(x,y,z,len,.56,.42,blue)
  for(const [offset,col] of [[.295,jade],[.205,gold],[-.205,0x56a589],[-.297,gold]])b.box(x,y+offset,z,len+.04,.047,.465,col)
  for(let i=0;i<bays;i++){
    const a=x-len/2+(i+.5)*len/bays
    if(rich){
      const w=len/bays
      b.box(a,y,z+.224,w*.992,.46,.056,lapis)
      paintPanel(b,'beam',a,y,z+.254,w*.99,.461)
      b.box(a,y+.375,z+.021,w,.155,.55,lapis)
      paintPanel(b,'clouds',a,y+.375,z+.302,w,.15)
      for(const sign of [-1,1]){
        const px=a+sign*(w*.5-.31)
        b.box(px,y-.412,z,.61,.243,.396,blue)
        paintPanel(b,'bracket',px,y-.411,z+.202,.594,.235)
      }
    }else{
      b.box(a,y,z+.22,len/bays*.68,.29,.052,lapis)
      b.box(a,y,z+.25,len/bays*.41,.176,.03,jade)
    }
  }
  for(let i=0;i<=bays*2;i++){
    const px=x-len/2+i*len/(bays*2)
    b.box(px,y+.43,z+.1,.31,.24,.55,lapis)
    b.box(px,y+.61,z+.17,.69,.15,.42,jade)
    b.box(px,y+.75,z+.24,.23,.14,.93,blue)
    if(rich){
      paintPanel(b,'crest',px,y+.43,z+.381,.308,.228)
      paintPanel(b,'bracket',px,y+.61,z+.387,.65,.146)
      paintPanel(b,'crest',px,y+.75,z+.711,.23,.139)
    }
    if(rich)for(const sign of [-1,1]){
      b.box(px+.25*sign,y+.705,z+.25,.12,.18,.5,lapis)
      b.box(px+.285*sign,y+.49,z+.365,.09,.125,.12,gold)
      b.box(px+.21*sign,y+.835,z+.45,.53,.075,.26,0x548c7c)
    }
  }
  b.coat(start,.54,.70)
}
function column(b,x,y,z,h,r=.23,detail=true){
  const start=b.count
  b.turn(x,z,[[y,.34,stone],[y+.16,.34,stone],[y+.235,.29,0x827965],[y+.3,r*1.13,stone],[y+.39,r,cinnabar],[y+h-.56,r*.87,cinnabar],[y+h,r*.88,oxide]],detail?14:8)
  b.coat(start,.45,.79)
  if(detail){
    const capital=b.count
    b.box(x,y+h-.15,z,.6,.46,.64,jade)
    b.box(x,y+h-.35,z,.54,.054,.58,gold)
    paintPanel(b,'crest',x,y+h-.15,z+.326,.59,.44)
    b.coat(capital,.5,.63)
  }
}
function screens(b,width,y,h,z,bays,rich){
  const start=b.count
  b.box(0,y+h*.5,z-.13,width,h,.24,oxide)
  const step=width/bays
  for(let i=0;i<bays;i++){
    const x=(i+.5)*step-width/2
    b.box(x,y+h*.55,z,step*.87,h*.72,.1,0x311c19)
    b.box(x,y+h*.12,z,step*.84,h*.22,.17,red)
    for(const k of [-.44,0,.44])b.box(x+step*k,y+h/2,z+.09,.077,h,.12,red)
    for(const k of [.24,.79,.86,.98])b.box(x,y+h*k,z+.102,step,.065,.096,cinnabar)
    if(rich){
      const leaves=Math.max(2,2*Math.round(step/.98))
      for(let j=0;j<leaves;j++){
        const w=step*.835/leaves,px=x+w*(j-(leaves-1)/2)
        b.box(px,y+h*.517,z+.075,w*.982,h*.546,.046,red)
        paintPanel(b,'door',px,y+h*.517,z+.102,w*.968,h*.543)
        paintPanel(b,'panel',px,y+h*.148,z+.091,w*.84,h*.083)
        paintPanel(b,'window',px,y+h*.921,z+.09,w*.917,h*.102)
      }
      for(const sign of [-1,1])b.box(x+sign*.077,y+h*.222,z+.176,.069,.089,.045,gold)
    }
  }
  b.coat(start,.537,.58)
}
// The railing follows the real openwork amber/green parapet below the upper gallery.
function terrace(b,r,h,n,main){
  const l=r*Math.tan(Math.PI/n)
  for(let i=0;i<n;i++)b.place(0,0,0,i*TAU/n,()=>{
    if(!main&&i%(n/4)!==0)return
    const gap=main?(i%2?2.1:2.9):1.3
    if(main){
      for(const s of [-1,1]){
        const cx=(l+gap)*s/2,width=l-gap
        b.box(cx,h+.18,r,width,.36,.43,stone)
        const coping=b.count
        for(let j=0;j<4;j++){
          const count=Math.ceil(width/.31)
          for(let k=0;k<count;k++)if((j+k)%3!==0)b.box(cx-width/2+(k+.5)*width/count,h+.43+j*.141,r,width/count,.14,.26,(k+j)%2?0x256156:0xca7c21)
        }
        b.box(cx,h+.982,r,width,.155,.36,0xf59423)
        b.coat(coping,.325)
      }
    }
    const steps=main?6:3
    for(let i=0;i<steps;i++){
      const a=steps-i
      b.box(0,h-.15*i-.09,r+.16+i*.34,gap*2,a*.15+.06,.37,stone)
    }
  })
}
export function railing(b,start,end,y,height=.92,col=stone){
  const [x,z]=start,[a,c]=end
  const L=Math.hypot(a-x,c-z),q=Math.ceil(L/1.65)
  if(L<.15)return
  b.place((x+a)/2,y,(z+c)/2,-Math.atan2(c-z,a-x),()=>{
    b.box(0,.14,0,L,.21,.24,col)
    b.box(0,height*.8,0,L,.14,.165,col)
    for(let i=0;i<=q;i++){
      const x=(i/q-.5)*L
      b.box(x,height*.53,0,.19,height*1.07,.19,col)
      b.turn(x,0,[[height,.14,col],[height+.1,.077,col],[height+.24,.123,col],[height+.32,.01,col]],7)
      if(i<q){
        b.box(x+L/q*.5,height*.49,0,L/q*.8,height*.36,.09,tint(col,.83))
        b.box(x+L/q*.5,height*.64,0,L/q*.87,.062,.14,col)
      }
    }
  })
}
function pavilion(b,group,[name,x,z,H,R,n],detail){
  const main=n===4,circle=n===0,facets=n||12
  const y=main?1.12:.72, radius=main?6.38:circle?3.77:4.18, core=main?4.09:2.65
  const rich=detail===2
  b.place(x,H,z,0,()=>{
    const r=(main?7.15:radius+.56)/Math.cos(Math.PI/facets)
    b.turn(0,0,[[-.45,r,0x918574],[y-.13,r,stone],[y-.09,r+.11,stone],[y,r+.11,stone],[y,0,0xd3c5ad]],facets,Math.PI/facets)
    terrace(b,main?7.15:radius+.56,y,facets,main)
    const first=main?5.98:4.47
    const eaves=main?[[18.95,first,3.8,.635],[15.45,first+2.89,3.85,.609],[11.86,first+5.57,4.67,0]]:
      [[circle?10.23:10.72,first,3.36,.61],[circle?7.47:7.82,first+2.82,circle?3.28:3.58,0]]
    const glaze=main?yellow:circle?turquoise:green
    for(let i=0;i<facets;i++)b.place(0,0,0,i*TAU/facets,()=>{
      const k=Math.tan(Math.PI/facets),bays=main?5:1,m=radius*k
      for(let j=0;j<bays;j++)column(b,-m+2*m*j/bays,y,radius,first-y-.84,main?.258:.198,rich)
      screens(b,2*core*k,y,first-y-.6,core,main?5:1,rich)
      if(main)for(let j=0;j<3;j++)column(b,(2*j/3-1)*core,y,core,first-y-.83,.218,rich)
      for(const [index,[d,ey]] of eaves.entries()){
        const depth=index===0?radius:d*.355,L=depth*k*2
        if(index>0)b.box(0,ey-1.52,depth-.25,L,2.66,.6,0x432521)
        beamwork(b,0,ey-1.07,depth,L,main?5-index:1,rich)
        b.box(0,ey-.34,depth,L+.11,.18,.78,oxide)
      }
    })
    b.turn(0,0,[[first-.42,radius/Math.cos(Math.PI/facets),wood],[first-.42,0,wood]],facets,Math.PI/facets)
    for(const [size,ey,rise,top] of eaves)roof(b,size,size,ey,rise,glaze,detail,n,top)
  })
  if(rich){
    const sy=H+(main?10.31:6.144)
    const reach=main?4.98:circle?3.31:3.5
    const traditional={'周赏亭':'周賞亭','观妙亭':'觀妙亭','万春亭':'萬春亭','辑芳亭':'輯芳亭','富览亭':'富覽亭'}
    for(const a of [0,2])plaque(group,traditional[name]??name,x+Math.sin(a*Math.PI/2)*reach,sy,z+Math.cos(a*Math.PI/2)*reach,a*Math.PI/2,main?.83:.555,main?1.51:1.03,true)
  }
}
export function wall(b,a,c,h=3.6,w=.62,base=0,col=0xa13928){
  const [x,z]=a,[u,v]=c,L=Math.hypot(u-x,v-z)
  if(L<.05)return
  b.place((x+u)/2,base,(z+v)/2,-Math.atan2(v-z,u-x),()=>{
    b.box(0,h/2,0,L+.07,h,w,col)
    b.box(0,.32,0,L+.09,.64,w+.16,0x777268)
    b.box(0,h,0,L+.17,.15,w+.37,0xe0a53f)
    b.box(0,h+.158,0,L+.15,.21,w+.1,0xbe741d)
    b.box(0,h+.31,0,L+.13,.122,w*.62,0xf0ad40)
  })
}
function hall(b,group,x,z,y,w,d,height,levels,bays,name='',angle=0,gate=false,rich=true){
  const plinth=gate?0:name==='寿皇殿'?1.81:1.07
  const rise=d*.32
  b.place(x,y,z,angle,()=>{
    if(!gate){
      b.box(0,plinth*.5-.18,0,w+2.7,plinth+.38,d+2.6,0xa29a89)
      b.box(0,plinth-.126,0,w+3.25,.25,d+3.18,stone)
      const steps=Math.round(plinth/.15)
      for(let i=0;i<steps;i++)b.box(0,plinth-(i+.5)*plinth/steps,d*.5+1.77+i*.354,w*.66,.18,.36,stone)
      if(name==='寿皇殿'){
        for(const side of [-1,1]){
          for(let i=0;i<steps;i++)b.box(side*(w*.5+1.78+i*.354),plinth-(i+.5)*plinth/steps,0,.36,.18,5.8,stone)
          b.beam([side*1.82,.1,d*.5+5.98],[side*1.82,plinth+.13,d*.5+1.55],.149,stone,4)
        }
        b.quad([-1.7,.21,d*.5+5.93],[1.7,.21,d*.5+5.93],[1.7,plinth+.22,d*.5+1.53],[-1.7,plinth+.22,d*.5+1.53],0xf1e6c7)
      }
      if(levels>1||name==='寿皇殿')for(const s of [-1,1]){
        const fx=s*(w*.5+1.4)
        if(name==='寿皇殿'){
          railing(b,[fx,-d/2-1],[fx,-3],plinth)
          railing(b,[fx,3],[fx,d/2+1.46],plinth)
        }else railing(b,[fx,-d/2-1],[fx,d/2+1.46],plinth)
        railing(b,[s*w*.34,d/2+1.46],[s*(w*.5+1.4),d/2+1.46],plinth)
      }
    }
    for(let l=0;l<levels;l++){
      const W=w-l*2.22,D=d-l*1.9,H=height+l*(height*.76),base=l?height+.68:plinth
      if(gate)b.box(0,H-.48,0,W+.5,.34,D+.32,wood)
      if(!gate)b.box(0,(H+base)/2-.2,0,W-1.1,H-base-.4,D-2.15,red)
      else for(const s of [-1,1])b.box(s*W*.405,H*.46,0,W*.19,H*.92,D-1.7,cinnabar)
      for(const dir of [0,Math.PI])b.place(0,0,0,dir,()=>{
        if(!gate)screens(b,W-1.25,base,H-base-1.04,D/2-1.044,bays*2,rich)
        for(let j=0;j<=bays;j++)column(b,W*(j/bays-.5),base,D*.5,H-base-.75,.244,rich)
        beamwork(b,0,H-1.15,D*.5,W,bays,rich)
        if(l)railing(b,[-W*.5,D*.5+.29],[W*.5,D*.5+.29],base,.76,cinnabar)
      })
      for(const s of [-1,1])for(let j=1;j<3;j++)column(b,s*W/2,base,D*(j/3-.5),H-base-.92)
      if(name==='寿皇殿'){
        roof(b,W+4.2,D+4.2,H,6.15,yellow,1,4,.60)
        b.box(0,H+.95,0,W-5.25,3.05,D-5.25,oxide)
        for(const dir of [0,Math.PI])b.place(0,0,0,dir,()=>beamwork(b,0,H+2.32,D/2-2.4,W-5,9,true))
        roof(b,W-1.36,D-1.36,H+3.56,6.98,yellow,1)
      }else roof(b,W+3.66,D+3.66,H,rise,yellow,rich&&W<38?2:1,4,l<levels-1?.59:0,l===levels-1&&name==='绮望楼')
    }
  })
  if(name&&rich){
    const dep=d*.5-(levels-1)*.95+.54
    for(const s of [-1,1])plaque(group,name,x+Math.sin(angle)*dep*s,y+height*(1+(levels-1)*.76)-1.15,z+Math.cos(angle)*dep*s,angle+(s<0?Math.PI:0),3,.99)
  }
}
function arch(b,x,z,angle){
  b.place(x,0,z,angle,()=>{
    for(const i of [-7,-3,3,7]){
      column(b,i,0,0,8.02,.315)
      b.box(i,.6,0,.96,1.2,1.36,stone)
      for(const s of [-1,1])b.beam([i,0,s*1.52],[i,4.3,0],.11,red)
    }
    for(const i of [-5,0,5]){
      const h=i===0?8.35:6.97,w=i===0?6:4
      beamwork(b,i,h-1.49,0,w,2,true)
      b.box(i,h-.9,0,w,1.26,.53,jade)
      b.box(i,h-2.2,0,w,.24,.4,blue)
      b.place(i,0,0,0,()=>roof(b,w+1.47,2.84,h,1.1,yellow,1))
    }
    for(const i of [-7,-3,3,7])b.place(i,0,0,0,()=>roof(b,2.6,2.3,7.98,.6,yellow,1))
  })
}
// Northern courtyard. A solid red centre leaf is flanked by two vaulted
// passages. The spans are estimates; see the entrance image in the guide.
function courtGates(b){
  const w=16.2,h=7.34,redWall=0xb14431
  b.place(-3.2,0,-211.76,0,()=>{
    for(const side of [-1,1]){
      for(const [l,r] of [[1.43,4.33],[6.87,w]]){
        const x=side*(l+r)/2
        b.box(x,h/2,0,r-l,h,1.4,redWall)
        b.box(x,.38,0,r-l,.76,1.64,stone)
        b.box(x,.83,0,r-l,.14,1.77,stone)
      }
    }
    for(const x of [-5.6,0,5.6]){
      const r=x?1.27:1.43,base=x?2.06:2.33,top=x?5.12:5.65
      const arc=(u,z)=>[x+r*Math.cos(u*Math.PI),base+r*Math.sin(u*Math.PI),z]
      for(const sign of [-1,1]){
        b.sheet(24,1,redWall,(u,v)=>{
          const [a,y,z]=arc(u,sign*.7)
          return [a,mix(y,h,v),z]
        })
        b.pipe(profile(22,u=>arc(u,.705*sign)),.066,0xa63e2a)
        b.box(x,top-1.17,sign*.81,3.82,.24,.24,jade)
        b.place(x,0,.75*sign,sign<0?Math.PI:0,()=>{
          beamwork(b,0,top-.71,0,3.78,2,true)
          roof(b,4.62,1.62,top,.69,yellow,1)
        })
      }
      b.sheet(24,1,0x8b3929,(u,v)=>arc(u,v*1.4-.7))
    }
    for(const s of [-1,1]){
      b.box(s*.715,1.97,0,1.423,3.95,.28,0x9e3426)
      for(let j=0;j<8;j++)for(let i=0;i<5;i++){
        const x=s*(.158+.274*i),y=.52+.37*j
        if(y<2.33+Math.sqrt(1.43**2-x*x))b.beam([x,y,.14],[x,y,.21],.058,gold,6,.042)
      }
      b.box(s*.716,.18,.148,1.39,.21,.07,0xb49259)
    }
    b.box(0,h,0,w*2,.21,1.82,0x5d7758)
    roof(b,w*2+.32,2.06,h+.22,.69,yellow,1)
    // Low carved stone drums at the edges of the forecourt.
    for(const x of [-10.6,10.6])for(const z of [3.7,-3.7]){
      b.box(x,.31,z,1.52,.62,1.49,0xb4ad9d)
      b.box(x,.67,z,1.62,.18,1.57,stone)
      b.turn(x,z,[[.72,.57,stone],[.88,.56,stone],[.97,.39,stone],[1.19,.48,stone],[1.31,.23,stone],[1.41,0,stone]],12)
    }
  })
}

function memorial(b){
  const random=rng(1611)
  b.place(192.1,1.54,38.1,1.18,()=>{
    const granite=0xaca99c
    for(let i=0;i<17;i++){
      const x=(random()-.5)*7,z=-.63-random()*1.24
      const y=random()**2*1.41+.35
      const radius=.64+random()*1.02
      const shape=Array.from({length:10},()=>radius*(.74+random()*.41))
      b.sheet(10,5,0x928a7b,(u,v)=>{
        const r=shape[Math.round(u*10)%10]*[1.13,.88,1.1,.88,.96,0][Math.round(v*5)]
        return [x+r*Math.sin(TAU*u),y+v*.98-1.14+u*(1-u)*.46,z+.65*r*Math.cos(TAU*u)]
      },(u,v)=>.29+.67*v)
    }
    // Foreground stele and weathered relief, backed by the taller rock shelf.
    b.box(-1.18,-.14,.61,1.53,.71,.99,granite)
    b.box(-1.18,.25,.61,1.64,.153,1.07,stone)
    b.box(-1.18,1.36,.61,1.03,2.1,.53,granite)
    b.box(-1.18,2.84,.61,1.084,.91,.606,stone)
    b.box(-1.18,3.31,.61,.996,.09,.54,stone)
    paintPanel(b,'stele',-1.18,1.36,.883,1.002,2.02)
    paintPanel(b,'relief',-1.18,2.838,.921,1.036,.897)
    b.box(1.04,.36,.05,1.27,1.49,.97,0x79776b)
    b.box(1.04,1.12,.05,1.16,.13,.89,granite)
    b.box(1.04,1.42,.05,.95,.52,.69,stone)
    paintPanel(b,'pedestal',1.04,1.417,.399,.93,.48)
    b.box(1.04,2.48,.05,.77,1.71,.4,stone)
    b.box(1.04,3.356,.05,.724,.087,.39,stone)
    paintPanel(b,'tablet',1.04,2.52,.256,.737,1.65)
    // The leaning locust. The crown and smaller branches are added by the forest.
    const bark=0x4c4131
    const trunk=[[-2.16,.02,-1.03],[-2.44,1.44,-1.26],[-2.27,2.57,-1.3],[-2.15,3.66,-1.33],[-2.44,4.48,-1.37],[-1.41,5.74,-1.53],[-.28,6.55,-1.6]]
    for(let i=0;i<trunk.length-1;i++)
      b.beam(trunk[i],trunk[i+1],.43-.041*i,bark,11,.4-.041*i)
    b.beam(trunk[4],[-4.1,5.46,-1.1],.2,bark,8,.07)
    b.beam(trunk[5],[1.85,6.77,-.25],.129,bark,7,.056)
    for(let i=0;i<7;i++){
      const a=i*TAU/7
      b.beam(trunk[0],[-2.12+Math.sin(a)*1.83,-.23,-1.17+Math.cos(a)*1.83],.23,bark,7,.056)
    }
  })
}
export function architecture(scene,park,materials){
  const groups=[]
  const b=new Batch()
  const makeGroup=(x,z,build)=>{
    const region=new T.Group();region.name='建筑 '+x+', '+z;scene.add(region)
    build(region)
    b.finish(region,materials.built)
    finishPaint(b,region)
    return region
  }
  for(const peak of peaks){
    const [,x,z]=peak
    const hi=makeGroup(x,z,g=>pavilion(b,g,peak,2))
    const lo=makeGroup(x,z,g=>pavilion(b,g,peak,1))
    groups.push({x,z,hi,lo})
  }
  const skip=new Set([26390116,26390117,26390175,26390235,26390236,26390237,26390246,189309369,189309372,189309373,189309374,584628614,26390170,654418861,26390169,984073435])
  makeGroup(0,0,g=>{
    for(const {id,p} of park.data.walls)for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],[u,v]=p[i]
      if(id===29201967&&((Math.abs(x+4)<14&&Math.abs(u+4)<14&&z>155)||(z> -102.5&&z< -78&&v> -102.5&&v< -78)))continue
      if(id!==29201967&&((Math.abs(x)<18&&Math.abs(u)<18)||(Math.abs(x-151)<4&&Math.abs(u-151)<4)))continue
      if(id===654420571&&Math.abs(z+212)<1&&Math.abs(v+212)<1&&Math.min(Math.abs(x),Math.abs(u))<5)continue
      wall(b,[x,z],[u,v],id===29201967?4.13:3.35)
    }
    for(const {id,x,z,w,d} of park.data.buildings){
      if(skip.has(id))continue
      const h=Math.min(6.21,3.4+Math.min(w,d)*.179),y=park.ground(x,z),W=Math.max(w,d)*.925,D=Math.min(w,d)*.904
      const glaze=z< -170&&x> -76&&x<178?yellow:grey
      b.place(x,y,z,w<d?Math.PI/2:0,()=>{
        b.box(0,h/2-.17,0,W,h+.38,D,glaze===grey?0xa19482:0xa33723)
        b.box(0,.29,0,W+.6,.6,D+.6,stone)
        for(let i=-W/2+1.34;i<W/2;i+=3){
          for(const s of [-1,1])b.box(i,h*.53,s*D*.5,1.42,h*.57,.14,wood)
        }
        roof(b,W+1.38,D+1.38,h,D*.296,glaze,0)
      })
    }
  })
  makeGroup(-4,160,g=>{
    hall(b,g,-4.14,160.55,0,23.25,7.88,7.1,1,5,'景山门',0,true)
    for(const [name,x,z] of [['山左裏門',204.08,-91.56],['山右裏門',-211.6,-88.29]]){
      hall(b,g,x,z,0,16.7,7.68,6.37,1,3,'',Math.PI/2,true,true)
      for(const sign of [-1,1]){
        b.place(x,0,z,Math.PI/2*sign,()=>{
          b.box(0,4.93,4.43,1.04,1.76,.19,cinnabar)
          for(const s of [-1,1])for(const t of [-1,1]){
            const a=[s*.33,4.93+t*.69,4.43],c=[s*.77,4.93+t*.98,4.43]
            b.beam(a,c,.123,cinnabar,8);b.beam(c,[c[0],c[1],4.51],.099,gold,8)
          }
        })
        plaque(g,name,x+sign*4.535,4.93,z,Math.PI/2*sign,.81,1.49,true)
      }
    }
  })
  makeGroup(-4,100,g=>{
    hall(b,g,-4.17,99.78,0,20.5,10.63,6.83,2,5,'绮望楼')
    for(const s of [-1,1])wall(b,[s*10-4,99.8],[s*23-4,99.8],3.02)
  })
  makeGroup(-1,-260,g=>{
    arch(b,-4,-167,0);arch(b,-26.3,-188,Math.PI/2);arch(b,16,-188,Math.PI/2)
    courtGates(b)
    wall(b,[-26.44,-212.06],[-19.39,-211.76],7.35,1.36)
    wall(b,[12.99,-211.76],[16.21,-211.52],7.35,1.36)
    hall(b,g,-1.8,-262,0,24.8,12.95,8.5,1,5,'寿皇门',0,true,false)
    hall(b,g,-1.22,-332,0,52,21.1,10.62,1,9,'寿皇殿')
    for(const s of [-1,1])hall(b,g,-1.22+s*36,-332,0,15.4,15,7.7,1,3,'',0,false,false)
  })
  makeGroup(151,-210,g=>{
    hall(b,g,151.25,-156.26,0,5.2,3.46,4.8,1,1,'',0,true,true)
    // The courtyard preview stops outside. Open door leaves keep the
    // clearance between the jambs visible without assuming a closing date.
    b.place(151.25,0,-156.26,0,()=>{
      for(const side of [-1,1]){
        b.box(side*2.15,.44,1.05,1.1,.88,.54,stone)
        b.box(side*1.53,1.7,1.04,.17,3.29,.31,red)
        b.box(side*1.415,1.59,.19,.126,3.1,1.55,0x922e23)
        b.box(side*1.339,1.46,-.33,.032,.153,.22,0x875b22)
        b.box(side*2.09,2.09,1.21,.81,2.43,.26,cinnabar)
        paintPanel(b,'beam',side*2.09,3.09,1.35,.82,.51)
      }
      b.box(0,3.19,1.03,3.2,.28,.37,oxide)
      b.box(0,3.13,1.24,3.09,.064,.11,gold)
      b.box(0,.14,1.04,3.08,.28,.55,stone)
    })
    hall(b,g,152.1,-178.75,0,19.6,8.62,6.2,1,3,'',0,true,false)
    hall(b,g,151,-209,0,23.42,12.76,7.35,1,5,'观德殿')
    hall(b,g,152,-229,0,22.38,8.7,6.2,1,5,'',0,false,false)
  })
  makeGroup(192,38,()=>memorial(b))
  makeGroup(0,0,()=>{
    for(const s of [-1,1]){
      railing(b,[-11.4,12.9*s],[11.4,12.9*s],42.82,1,stone)
      for(const t of [-1,1])railing(b,[14*s,12*t],[14*s,3.3*t],42.82,.94)
    }
  })
  return (cam)=>{
    for(const {x,z,hi,lo} of groups){
      hi.visible=Math.hypot(cam.x-x,cam.z-z,cam.y-35)<75
      lo.visible=!hi.visible
    }
  }
}
