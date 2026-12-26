import * as T from 'three'
import {Batch,rng,TAU,mix,clamp} from './mesh.js'
import {peaks} from './park.js'

// A deterministic cluster of twigs and leaves. Only used as a cut-out at branch
// tips. The trunk, branches and orientation of every spray are in 3D.
function branchMap(pine){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const g=canvas.getContext('2d'),r=rng(pine?517:257)
  g.translate(256,498)
  function branch(x,y,a,len,depth){
    const u=x+len*Math.sin(a),v=y-len*Math.cos(a)
    g.lineWidth=.6+depth*depth*.41
    g.strokeStyle=depth>1?'#504537':'#78745a'
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
    if(depth>0){
      branch(u,v,a+(r()-.5)*.59,len*(.53+r()*.22),depth-1)
      for(let j=0;j<3;j++){
        const t=.18+j*.25+r()*.22
        branch(mix(x,u,t),mix(y,v,t),a+(j%2?1:-1)*(.56+r()*.68),len*(.46+.27*r()),depth-1)
      }
    }else{
      const light=.78-y/1100
      for(let j=0;j<(pine?35:13);j++){
        const t=r()*1.55-.24,w=2+r()*4,f=Math.floor(clamp(light*(.47+r()*.64))*255)
        g.save()
        g.translate(mix(x,u,t)+16*r()-8,mix(y,v,t)+17*r()-8)
        g.rotate(a+Math.PI*(r()-.5))
        g.fillStyle='rgb('+[f,f,f].join(',')+')'
        g.beginPath();g.ellipse(0,-w,pine?1.8:w*.89,pine?13:w*1.86,0,0,TAU);g.fill()
        g.restore()
      }
    }
  }
  branch(0,0,-.07,pine?143:154,4)
  branch(0,-35,.64,138,3)
  branch(0,-56,-.79,121,3)
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2
  return t
}

export function forest(scene,park,mat){
  const rand=rng(95339),oak=branchMap(false),pine=branchMap(true)
  const bark=new Batch(),rocks=new Batch()
  const positions=[[],[]],shadows=[]
  const deciduous=[0xc6a741,0xefad51,0xb16943,0xe7ac42,0xc57232,0x9eab4d,0xb8a83f,0x98492e,0xe8ba44]
  const greens=[0x4e7254,0x67804e,0x5a754b,0x4b6750,0x88944f,0x586945]
  const tmp=new T.Object3D(),clr=new T.Color()
  function spray(list,x,y,z,a,pitch,roll,w,h,col,light){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,1)
    tmp.rotation.set(pitch,a,roll,'YXZ')
    tmp.updateMatrix()
    list.push([tmp.matrix.clone(),clr.set(col).multiplyScalar(light).clone()])
  }
  function tree(x,y,z,h,remote=false,forcePine=false){
    if(!remote){
      for(const [,cx,cz,alt,,shape] of peaks){
        const distance=Math.hypot(x-cx,z-cz)
        if(distance>40)continue
        if(shape===4&&z<-12&&x>-5&&x<23)h=Math.min(h,Math.max(3.6,alt+3-y))
        if(shape!==4&&z>cz-3){
          // Preserve the sightline up the steps, also on the narrower portrait view.
          h=Math.min(h,Math.max(3.4,alt+2.5-y+.21*(distance-13)))
        }
      }
    }
    const evergreen=forcePine||rand()<.45,treeColor=evergreen?greens[Math.floor(rand()*greens.length)]:deciduous[Math.floor(rand()*deciduous.length)]
    const w=h*(evergreen?.24:.324)*(.81+rand()*.41),lean=(rand()-.5)*h*.15
    const trunkColor=rand()<.5?0x564232:0x48372c
    const list=positions[evergreen?1:0]
    if(!remote){
      bark.beam([x,y-.45,z],[x+lean,y+h*.73,z],.026*h,trunkColor,7,h*.008)
      shadows.push([x,y+.086,z,w*1.65])
    }
    const count=remote?5:evergreen?14:12
    const start=rand()*TAU
    for(let j=0;j<count;j++){
      const t=j/count,angle=j*2.399+start
      const radius=w*(.7+rand()*.37)*(evergreen?1-.67*t:Math.sqrt(1-((t-.25)*1.23)**2))
      const bx=x+lean+radius*Math.sin(angle),bz=z+radius*Math.cos(angle)
      const base=y+h*((evergreen?.26:.395)+t*(evergreen?.59:.41)+.13*rand())
      const size=w*(remote?2.2:evergreen?1.47:1.29)*(.77+.46*rand())*(evergreen?1-t*.5:1)
      if(!remote&&j%2===0){
        bark.beam([x+lean*t,y+h*(.19+.42*t),z],[bx,base,bz],h*.01,trunkColor,4,.019)
      }
      const light=(.57+t*.64)*(.82+.4*rand())
      spray(list,bx,base-.22*size,bz,angle,1.02-rand()*.69,rand()-.5,size*1.31,size,treeColor,light)
      if(!remote)spray(list,bx,base-.18*size,bz,angle+1.34,.38+rand()*.89,rand()-.5,size,size,treeColor,light*.91)
    }
  }
  const occupied=new Set()
  for(let i=0;i<6300;i++){
    const x=rand()*414-212,z=rand()*508-351
    const key=Math.floor(x/6.1)*1000+Math.floor(z/6.1)
    if(occupied.has(key)||park.inCourt(x,z)||!park.clear(x,z,3.2)||park.nearest(x,z).dist<1.65)continue
    if(peaks.some(([,a,b,,,n])=>n===4?Math.max(Math.abs(x),Math.abs(z))<16.4:Math.hypot(x-a,z-b)<11.7))continue
    if(Math.abs(x+3)<9&&z< -90||z>86&&Math.abs(x+4)<25)continue
    const y=park.ground(x,z)
    let h=5.3+rand()**.7*8.1
    if(Math.abs(x)<28&&Math.abs(z)>10)h*=.81
    if(Math.abs(x)<12&&z>12)h*=.33
    if(z< -130&&rand()<.21)continue
    tree(x,y,z,h)
    occupied.add(key)
  }
  for(let i=0;i<34;i++){
    for(let s of [-1,1]){
      const z=-118-rand()*40,x=s*(8+rand()*27)-3
      if(park.nearest(x,z).dist>1.2)tree(x,0,z,10+rand()*5,false,true)
    }
  }
  tree(191,park.ground(191,35),35,8.93)
  for(let i=0;i<128;i++){
    const t=TAU*i/128, r=16+rand()*19, x=r*Math.sin(t),z=r*Math.cos(t)
    if((Math.abs(z)<15&&Math.abs(x)<15)||park.nearest(x,z).dist<1.2||z>0&&Math.abs(x)<10)continue
    tree(x,park.ground(x,z),z,4+rand()*6,false,i%3===1)
  }
  for(let i=0;i<250;i++){
    const x=rand()*400-202,z=rand()*22+137
    if(Math.abs(x+4)>18)tree(x,0,z,9+rand()*8,false,i%3===1)
  }
  for(let i=0;i<2400;i++){
    const x=rand()*860-435,z=rand()*1040+261
    if(Math.abs(x+4)>46&&!(Math.abs(x)<365&&z<306))tree(x,-.5,z,8+rand()*12,true,i%5!==0)
  }
  for(let i=0;i<1800;i++){
    const x=rand()*979-423,z=-rand()*582-368
    if(Math.abs(x)>18)tree(x,-1,z,9+rand()*14,true,i%3!==0)
  }
  for(let i=0;i<2400;i++){
    let x=rand()*1350-700,z=rand()*1250-410
    if(x< -415||Math.abs(x)<225&&z<195&&z> -380||z>196&&z<277||z>270&&Math.abs(x)<49||z>270&&rand()<.78)continue
    tree(x,-.94,z,7+rand()*10,true)
  }
  for(let i=0;i<310;i++){
    const x=-641+(rand()-.5)*190,z=-110+(rand()-.5)*237
    const v=clamp(1-((x+636)/125)**2-((z+120)/160)**2)
    if(v>.1)tree(x,v**1.5*30-.7,z,7+rand()*9,true)
  }
  // A broken rocky apron at the edges of cut slopes, with low shrubs.
  for(let j=0;j<2350;j++){
    const x=rand()*396-201,z=rand()*153-69,y=park.ground(x,z)
    if(y<.8||park.nearest(x,z).dist<.38||!park.clear(x,z,3.8)||Math.max(Math.abs(x),Math.abs(z))<15)continue
    const R=.31+rand()**3*1.5
    if(rand()<.57){
      for(let i=0;i<4;i++)spray(positions[0],x,y-.21,z,rand()*TAU,.76,rand()-.5,R*1.87,1.61*R,rand()<.82?0x738237:0xb65c19,.86)
    }else{
      const n=6
      const radii=Array.from({length:n},()=>R*(.74+rand()*.68))
      rocks.sheet(n,3,0xebe0c5,(u,v)=>{
        const r=radii[Math.round(n*u)%n]*(v===1?0:1-.34*v)
        return [x+r*Math.sin(u*TAU),y+(v-.42)*R*1.63,z+r*Math.cos(u*TAU)]
      },(u,v)=>.5+.57*v,R*2,R)
    }
  }
  for(const i of [0,1]){
    const geom=new T.PlaneGeometry(1,1,2,1)
    geom.translate(0,.5,0)
    // Diffuse directions bend upward like the surface of a crown.
    const ns=geom.attributes.normal
    for(let j=0;j<6;j++){
      geom.attributes.position.setZ(j,j%3===1?.15:0)
      ns.setXYZ(j,(j%3-1)*.34,.65,.54)
    }
    const leaves=new T.MeshLambertMaterial({map:i?pine:oak,alphaTest:.373,side:T.DoubleSide,shadowSide:T.DoubleSide})
    leaves.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')
    }
    const mesh=new T.InstancedMesh(geom,leaves,positions[i].length)
    positions[i].forEach(([m,c],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,c)})
    mesh.castShadow=true;mesh.receiveShadow=true;mesh.name=i?'松柏':'秋林';scene.add(mesh)
  }
  rocks.finish(scene,mat.rock,true);bark.finish(scene,mat.built,true)
  const g=document.createElement('canvas');g.width=g.height=128
  const ctx=g.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'rgba(32,20,14,.66)');grad.addColorStop(1,'rgba(30,23,15,0)')
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
  const plane=new T.PlaneGeometry(2,2);plane.rotateX(-Math.PI/2)
  const mesh=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map:new T.CanvasTexture(g),transparent:true,depthWrite:false}),shadows.length)
  tmp.rotation.set(0,0,0)
  shadows.forEach(([x,y,z,r],i)=>{
    tmp.position.set(x,y,z);tmp.scale.set(r,1,r);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix)
  })
  scene.add(mesh)
}
