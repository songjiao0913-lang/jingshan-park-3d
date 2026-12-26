import * as T from 'three'
import {Batch,rng,mix} from './mesh.js'

// Position and height use the Guomao OSM snapshot. The waisted tower and the
// bent loop are silhouettes for identifying bearings, not facade surveys.
export function skyline(scene,data){
  if(!data.length)return
  const group=new Batch(),rand=rng(472)
  // The detailed map stops before the CBD. Low, deliberately anonymous
  // massing fills the intermediate distance below the named silhouettes.
  for(let i=0;i<1250;i++){
    const x=2150+rand()*3560,z=(rand()-.35)*x
    const h=16+rand()**2*(x/66)
    const w=24+rand()*64,d=17+rand()*45
    group.box(x,h*.5-6,z,w,h+12,d,rand()<.5?0x90908b:0x887f75,false)
  }
  for(const [id,x,z,w,d,height,levels] of data){
    const h=height??levels*3.5
    const color=[0x697c87,0x958c82,0x556878,0x867c72][Math.floor(rand()*4)]
    group.place(x,0,z,0,()=>{
      if(id===599547918){
        const radius=t=>w*.67*(1-.29*Math.sin(t*Math.PI*.876))
        const points=Array.from({length:25},(_,i)=>[h*i/24,radius(i/24),0x778e99])
        group.turn(0,0,[...points,[h,0,0xb3b6b2]],4,Math.PI/4)
        for(let j=1;j<12;j++){
          const y=h*j/12,r=radius(y/h)
          group.turn(0,0,[[y,r+.72,0x647c8b],[y+3,r+.72,0x647c8b]],4,Math.PI/4)
        }
        return
      }
      if(id===-7820447){
        for(const side of [-1,1]){
          group.beam([side*w*.249,0,side*d*.39],[side*w*.34,h*.89,side*d*.22],41,0x4f606e,4)
          group.beam([side*w*.34,h*.89,side*d*.22],[-w*.3,h*.89,d*.245],41,0x728086,4)
        }
        group.box(0,21,0,w,42,d,0x85929a)
        return
      }
      group.box(0,h*.49,0,w*.92,h,d*.92,color,false)
      group.box(0,h-.8,0,w*.78,5,d*.76,0x8e99a0)
      for(let i=0;i<6;i++)group.box(-w*.463,h*.55,mix(-.42,.42,i/5)*d,.67,h*.82,1.14,0x96a1a4)
    })
  }
  // The close-range haze used for the hillside saturates at six kilometres.
  // Attenuate distant silhouettes separately so their contrast changes with
  // the selected atmosphere but they remain visible on a clear afternoon.
  const glass=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  glass.onBeforeCompile=shader=>{
    shader.vertexShader='varying float skyHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n skyHeight=position.y;')
    shader.fragmentShader='varying float skyHeight;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
      #ifdef USE_FOG
        float clearAir=smoothstep(3.,min(224.,vFogDepth*.029),skyHeight);
        float extinction=mix(.92,.38,clearAir);
        vec3 skylineHaze=mix(fogColor,mix(vec3(.29,.365,.46),fogColor,.28),.10+clearAir*.9);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,skylineHaze,extinction);
      #endif`)
  }
  const m=group.finish(scene,glass,false,false)
  m.name='东望国贸'
}
