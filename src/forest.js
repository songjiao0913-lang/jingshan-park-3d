import * as T from 'three'
import {Batch,rng,TAU,mix,clamp} from './mesh.js'
import {peaks} from './park.js'

// A deterministic cluster of twigs and leaves. Only used as a cut-out at branch
// tips. The trunk, branches and orientation of every spray are in 3D.
function branchMap(pine,bare=false){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const g=canvas.getContext('2d'),r=rng(pine?517:257)
  g.translate(256,498)
  g.scale(.84,.92)
  function branch(x,y,a,len,depth){
    const u=x+len*Math.sin(a),v=y-len*Math.cos(a)
    g.lineWidth=bare?1.55+depth*depth*.49:.6+depth*depth*.41
    g.strokeStyle=bare?'#b3a693':depth>1?'#504537':'#78745a'
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
    if(depth>0){
      branch(u,v,a+(r()-.5)*.59,len*(.53+r()*.22),depth-1)
      for(let j=0;j<3;j++){
        const t=.18+j*.25+r()*.22
        branch(mix(x,u,t),mix(y,v,t),a+(j%2?1:-1)*(.56+r()*.68),len*(.46+.27*r()),depth-1)
      }
    }else if(!bare){
      const light=.86-y/1200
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

// Beyond the park individual twig cards disappear in their lower mip levels.
// Use two intersecting crowns with a continuous centre, a visible trunk, and
// successively smaller lobes around their edges.
function distantMap(conifer){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const g=canvas.getContext('2d'),random=rng(conifer?1431:733)
  g.fillStyle='#776e65'
  g.beginPath();g.moveTo(122,256);g.lineTo(128,54);g.lineTo(133,256);g.fill()
  function lobe(x,y,r,l){
    const v=Math.round(clamp(l)*255)
    g.fillStyle='rgb('+[v,v,v].join(',')+')'
    g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
  }
  const circles=[]
  for(let i=0;i<86;i++){
    const theta=TAU*random(),level=random()
    const w=conifer?16+Math.sin(level*2.65)*46:64*Math.sin(Math.PI*level)
    const r=conifer?8+random()*13+level*7:13+random()*21
    const x=128+Math.sin(theta)*w+12*Math.sin(level*14)
    const y=(conifer?28:47)+level*(conifer?145:121)+Math.cos(theta)*18
    circles.push([x,y,r])
  }
  circles.sort((a,b)=>b[1]-a[1])
  for(const [x,y,r] of circles){
    const v=.95-y/420+random()*.14
    lobe(x,y,r,v*.77)
    for(let i=0;i<23;i++){
      const a=i*TAU/23,s=r*(.78+random()*.285)
      const u=x+s*Math.sin(a),z=y+s*Math.cos(a)
      lobe(u,z,r*(.14+random()*.21),v*(.74+random()*.33))
      for(let k=0;k<4;k++)lobe(u+(random()-.5)*18,z+(random()-.5)*18,1+random()*3,v)
    }
    lobe(x,y,r*.77,v*.92)
  }
  g.globalCompositeOperation='source-atop'
  for(let i=0;i<8300;i++){
    const x=random()*256,y=random()*256
    g.fillStyle=random()<.58?'#171b1f42':'#faffd838'
    g.fillRect(x,y,1.2+random()*4,1+random()*4)
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  return texture
}
export function forest(scene,park,mat,realistic={value:0}){
  const rand=rng(95339),oak=branchMap(false),pine=branchMap(true)
  const bark=new Batch(),rocks=new Batch()
  const positions=[[],[],[],[]],shadows=[]
  const deciduous=[0xccac43,0xf7ba61,0xa57349,0xe7ac42,0xbc6a26,0x9eab4d,0xbbad44,0x98492e,0xe8ba44,0x909345,0x89994a]
  const greens=[0x426842,0x637648,0x4b6638,0x4b6750,0x727f37,0x526240]
  const tmp=new T.Object3D(),clr=new T.Color()
  function spray(list,x,y,z,a,pitch,roll,w,h,col,light){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,1)
    tmp.rotation.set(pitch,a,roll,'YXZ')
    tmp.updateMatrix()
    list.push([tmp.matrix.clone(),clr.set(col).multiplyScalar(light).clone()])
  }
  function tree(x,y,z,h,remote=false,forcePine=false){
    const rand=rng(Math.round(19441*x+397741*z))
    if(!remote){
      // Clear the two historic sightlines and the memorial forecourt.
      if(z>12&&z<180&&Math.abs(x+1)<5.2+.125*z)h=Math.min(h,Math.max(1.16,43-y-.22*(z-12)))
      if(Math.abs(x-195)<8&&Math.abs(z-40)<6&&x>189.5)return
      if(Math.abs(x+4)<13.2&&z> -183&&z< -100)return
      // The approaches run diagonally from the gates towards the north path.
      // Leave their centre lines and forecourts visible through the crowns.
      if(x>153&&x<211&&Math.abs(z+91.56-.065*(204-x))<10.8)return
      if(x< -158&&x> -215&&Math.abs(z+88.29+.123*(x+211.6))<10.7)return
      // Bound the entire crown, including the outward facing sprays. A
      // point test on the trunk alone can leave a leaf at the camera lens.
      for(const [distance,lateral,rate,width] of [
        [-z-12,x,.145,.46],[-x-13,z+3-.195*(x+13),.065,.26],
        [x-13,z+5-.266*(x-13),.066,.32],[z-12,x+.012*(z-12),.175,.28]
      ]){
        if(distance< -3||distance>122||Math.abs(lateral)>6+width*distance)continue
        const clearance=43.5-rate*distance-y
        if(clearance<4.74)return
        h=Math.min(h,clearance*.65)
      }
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
    if(remote){
      const far=positions[evergreen?3:2]
      spray(far,x,y,z,0,0,0,w*(evergreen?4.15:3.71)*(.78+.54*rand()),h,treeColor,.92+rand()*.54)
      return
    }
    if(!remote){
      bark.beam([x,y-.45,z],[x+lean,y+h*.76,z],.023*h,trunkColor,7,h*.006)
      const gradient=Math.hypot(park.ground(x+1,z)-y,park.ground(x,z+1)-y)
      if(gradient<.12)shadows.push([x,y+.048,z,w*1.39])
    }
    const count=evergreen?14:12
    const start=rand()*TAU
    for(let j=0;j<count;j++){
      const t=j/count,angle=j*2.399+start
      const radius=w*(.7+rand()*.37)*(evergreen?1-.67*t:Math.sqrt(1-((t-.25)*1.23)**2))
      const bx=x+lean+radius*Math.sin(angle),bz=z+radius*Math.cos(angle)
      const base=y+h*((evergreen?.26:.395)+t*(evergreen?.59:.41)+.13*rand())
      const size=w*(evergreen?1.47:1.29)*(.77+.46*rand())*(evergreen?1-t*.5:1)
      let anchor=base-.16*size
      if(!remote){
        const path=park.nearest(bx,bz)
        if(path.dist<size*.76)anchor=Math.max(anchor,park.ground(bx,bz)+2.86+size*.18)
        const attach=Math.min(.706,.257+.414*t)
        const k=(h*attach+.45)/(h*.76+.45)
        const from=[x+lean*k,y+h*attach,z]
        const end=[bx,anchor+.096*size,bz]
        if(j%2===0){
          const elbow=[mix(from[0],bx,.38),mix(from[1],end[1],.63),mix(from[2],bz,.38)]
          bark.beam(from,elbow,h*.008,trunkColor,5,h*.0047)
          bark.beam(elbow,end,h*.0049,trunkColor,4,.014)
        }else if(!evergreen)bark.beam(from,end,h*.0042,trunkColor,4,.011)
      }
      const light=(.57+t*.64)*(.82+.4*rand())
      spray(list,bx,anchor,bz,angle,.96-rand()*.76,rand()-.5,size*1.52,size*1.21,treeColor,light)
      if(!remote)spray(list,bx,anchor,bz,angle+1.34,.32+rand()*.86,rand()-.5,size*1.34,size*1.12,treeColor,light*.91)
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
  tree(189.26,park.ground(189.26,34.14),34.14,8.93)
  for(let i=0;i<128;i++){
    const t=TAU*i/128, r=16+rand()*19, x=r*Math.sin(t),z=r*Math.cos(t)
    if((Math.abs(z)<15&&Math.abs(x)<15)||park.nearest(x,z).dist<1.2||z>0&&Math.abs(x)<10)continue
    tree(x,park.ground(x,z),z,4+rand()*6,false,i%3===1)
  }
  for(let i=0;i<250;i++){
    const x=rand()*400-202,z=rand()*22+137
    if(Math.abs(x+4)>18)tree(x,0,z,9+rand()*8,false,i%3===1)
  }
  for(const side of [-1,1])for(let i=0;i<9;i++){
    const x=-4+side*(19.75+rand()*.45),z=209+i*5.9
    tree(x,.36,z,8.8+rand()*3.6,false,true)
  }
  const crowns=rng(34518)
  const courts=park.data.outside.filter(([x,z])=>Math.abs(x)<388&&z>270&&z<1240)
  for(let i=0;i<2400;i++){
    const x=rand()*860-435,z=rand()*1040+261
    if(Math.abs(x+4)<44||Math.abs(x)<365&&z<306)continue
    const h=8+rand()*12
    if(Math.abs(x)<375&&z<1240){
      if(courts.some(([u,v,w,d])=>Math.abs(u-x)<w*.47+1.3&&Math.abs(v-z)<d*.47+1.3))continue
      tree(x,-.5,z,h*(z<410?.84:.656),true,crowns()<.39)
    }else tree(x,-.5,z,h,true,i%5!==0)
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
  for(let i=0;i<960;i++){
    const x=-636+(rand()-.5)*250,z=-120+(rand()-.5)*320
    const v=clamp(1-((x+636)/125)**2-((z+120)/160)**2)
    if(v>.026)tree(x,v**1.5*30-.7,z,8+rand()*10,true,i%3!==0)
  }
  for(let i=0;i<1400;i++){
    const side=rand()<.44?-1:1
    const x=side*(228+rand()*(side===-1?187:360)),z=rand()*573-372
    tree(x,-.45,z,8+rand()*10,true,i%3!==0)
  }
  // A broken rocky apron at the edges of cut slopes, with low shrubs.
  for(let j=0;j<2350;j++){
    const x=rand()*396-201,z=rand()*153-69,y=park.ground(x,z)
    if(y<.8||!park.clear(x,z,3.8)||Math.max(Math.abs(x),Math.abs(z))<15)continue
    if(Math.abs(x)<9&&z>12||x>186&&z>30&&z<48||Math.max(Math.abs(x),Math.abs(z))<22)continue
    const R=.31+rand()**3*1.5
    if(park.nearest(x,z).dist<Math.max(.44,1.41*R))continue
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
  // Clumps of low foliage break up the slope along the walking paths. Leave
  // the paving and bends free even where a second path approaches from behind.
  const shrubs=rng(4167)
  for(const s of park.segments){
    if(s.z>130||s.z< -168)continue
    for(let k=rand();k<s.L;k+=.33+rand()*1.19){
      const side=(s.w*.5+.51+rand()*1.33)*(rand()<.5?1:-1)
      const x=s.x+(k*s.dx+side*s.dz)/s.L,z=s.z+(k*s.dz-side*s.dx)/s.L
      if(park.inCourt(x,z)||park.nearest(x,z).dist<.5||!park.clear(x,z,2.4))continue
      if(Math.abs(x+4)<12&&z< -91||Math.max(Math.abs(x),Math.abs(z))<16||rand()<.21)continue
      const y=park.ground(x,z)
      const grove=.82+.24*Math.sin(x*1.1+z*.19)+.16*Math.sin(z*.45)
      const size=Math.min(.38+park.nearest(x,z).dist*.92,(.49+rand()**1.13*(y>3?1.58:.78))*grove)
      const col=rand()<.12?0xc9882f:rand()<.37?0x85943d:0x708641
      for(let n=0;n<5;n++)spray(positions[0],x,y-.074,z,n*1.257+rand(),.25+rand()*.67,rand()-.5,size*1.24,size,col,1.14+rand()*.53)
      if(size>.75&&shrubs()<.5)
        spray(positions[1],x,y-.08,z,TAU*shrubs(),.1,shrubs()-.5,size*1.52,size*1.08,0x587138,1.38)
    }
  }
  // Clipped hedges in the approach photograph stop before the cross path.
  for(const side of [-1,1]){
    const x=150.45+side*2.48,z=-140.54
    bark.place(x,0,z,-.039,()=>{
      bark.box(0,.12,0,1.18,.24,15.48,0x807666)
      bark.box(0,.48,0,.944,.62,15.33,0x485128)
    })
    for(let i=0;i<92;i++){
      const u=shrubs()*15.15-7.57
      spray(positions[0],x-.039*u+(shrubs()-.5)*.8,.36,z+u,shrubs()*TAU,.59,shrubs()-.5,.83,.68,0x788a3a,1.31+shrubs()*.59)
    }
    const tx=151+side*5.73
    tree(tx,0,-154.32,6.97,false,true)
  }
  const maps=[oak,pine,distantMap(false),distantMap(true)],seasonal=[]
  for(const i of [0,1,2,3]){
    const geom=new T.PlaneGeometry(1,1,2,1)
    geom.translate(0,.5,0)
    // Diffuse directions bend upward like the surface of a crown.
    const ns=geom.attributes.normal
    for(let j=0;j<6;j++){
      geom.attributes.position.setZ(j,j%3===1&&j<3?.11:0)
      ns.setXYZ(j,(j%3-1)*.34,.65,.54)
    }
    const leaves=new T.MeshLambertMaterial({map:maps[i],alphaTest:i<2?.33:.32,side:T.DoubleSide,shadowSide:T.DoubleSide})
    leaves.customProgramCacheKey=()=>i<2?'leaf-cluster-v2':'distant-crown-v2'
    leaves.onBeforeCompile=shader=>{
      if(i>=2){
        // Face each distant tree to the viewer. Bend its lighting normals
        // across the crown, avoiding a dark seam down its middle.
        shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
          vec4 mvPosition=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
          mvPosition.xy+=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
          gl_Position=projectionMatrix*mvPosition;
        `)
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
          #include <normal_fragment_begin>
          vec2 curved=(vMapUv-.5)*vec2(1.62,1.71)+vec2(0.,.22);
          normal=normalize(vec3(curved,.82));
        `)
        return
      }
      // Use the shadowed directional irradiance. A leaf receives some light on
      // its reverse as well. Limit forward scattering to open branch tips.
      shader.uniforms.realistic=realistic
      shader.fragmentShader='uniform float realistic;\n'+shader.fragmentShader
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')
        .replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          #if NUM_DIR_LIGHTS > 0
            float reverseLight=max(0.,-dot(normal,directLight.direction));
            float forwardGlow=pow(max(0.,-dot(geometryViewDir,directLight.direction)),4.);
            float transmission=realistic*(.13+.56*forwardGlow)*reverseLight;
            reflectedLight.directDiffuse+=transmission*directLight.color*BRDF_Lambert(material.diffuseColor)
              *mix(.33,1.,smoothstep(.1,.86,vMapUv.y))*vec3(1.,.93,.77);
          #endif
        `)
    }
    // Cull whole groves from both the viewer and the local shadow camera.
    const areas=new Map()
    for(const item of positions[i]){
      const m=item[0].elements,x=m[12],z=m[14]
      const near=Math.abs(x)<222&&z> -363&&z<170
      const size=near?92:288
      const key=(near?10000:0)+Math.floor(x/size)*100+Math.floor(z/size)
      if(!areas.has(key))areas.set(key,{near,items:[]})
      areas.get(key).items.push(item)
    }
    for(const {near,items} of areas.values()){
      const mesh=new T.InstancedMesh(geom,leaves,items.length)
      items.forEach(([m,c],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,c)})
      mesh.castShadow=mesh.receiveShadow=near;mesh.name=i%2?'松柏':'落叶林';scene.add(mesh)
      if(i%2===0)seasonal.push({mesh,index:i,original:mesh.instanceColor.array.slice()})
      if(items.some(([m])=>m.elements[14]>205&&m.elements[14]<268&&Math.abs(m.elements[12])<39))mesh.layers.enable(3)
    }
  }
  rocks.finish(scene,mat.rock,true);bark.finish(scene,mat.built,true)
  const g=document.createElement('canvas');g.width=g.height=128
  const ctx=g.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'rgba(32,20,14,.42)');grad.addColorStop(1,'rgba(30,23,15,0)')
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
  const plane=new T.PlaneGeometry(2,2);plane.rotateX(-Math.PI/2)
  const mesh=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map:new T.CanvasTexture(g),transparent:true,depthWrite:false}),shadows.length)
  tmp.rotation.set(0,0,0)
  shadows.forEach(([x,y,z,r],i)=>{
    tmp.position.set(x,y,z);tmp.scale.set(r,1,r);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix)
  })
  scene.add(mesh)

  // Reuse the actual tree and branch locations in every season. Derive colours
  // from the original values, never from the previous date's modified buffer.
  let current='秋',twigs
  return function setSeason(season){
    if(current===season)return
    current=season
    const bare=season==='冬'
    if(bare)twigs??=branchMap(false,true)
    for(const {mesh,index,original} of seasonal){
      mesh.material.map=bare?twigs:maps[index]
      mesh.material.alphaTest=bare?.145:index===0?.33:.32
      const colors=mesh.instanceColor
      if(season==='秋')colors.array.set(original)
      else for(let i=0;i<colors.count;i++){
        const r=original[3*i],g=original[3*i+1],b=original[3*i+2]
        if(bare)colors.setXYZ(i,.26+.28*g,.23+.21*g,.21+.14*g)
        else if(season==='春')colors.setXYZ(i,.19*r+.178*g,.27*r+.67*g,.082*g+.31*b)
        else colors.setXYZ(i,.066*r+.15*g,.191*r+.447*g,.086*g+.36*b)
      }
      colors.needsUpdate=true
    }
  }
}
