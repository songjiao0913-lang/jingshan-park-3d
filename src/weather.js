import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {TAU} from './mesh.js'
import {asset} from './asset.js'
import {daylight,diffuseSky,heritageMaterial,lakeMaterial} from './daylight.js'
import {moatReflection} from './moat.js'
import {solarLight,sunDome,toSun,ridges,horizon} from './solar-sky.js'
export const weathers=[
  {name:'夕照',key:'sunset',brightness:.33,azimuth:-.634,elevation:.307,haze:0xf5c996,fog:.00103,sky:0xfff1db,earth:0xc7d2ef,ambient:1.4,sun:0xffcf83,power:4.5},
  {name:'晴昼',key:'afternoon',brightness:2.14,azimuth:1.75,elevation:.83,haze:0xd4e0df,fog:.00071,sky:0xcfe1ff,earth:0xf2cfb7,ambient:1.91,sun:0xffedcc,power:2.7},
  {name:'暮色',key:'dusk_2',brightness:.46,azimuth:-1.52,elevation:.24,haze:0xbaa3ac,fog:.00108,sky:0xb1bde5,earth:0x8e7172,ambient:1.4,sun:0xf89961,power:1.7}
]
export function lighting(scene,renderer,mobile){
  T.ShaderChunk.fog_fragment=`
    #ifdef USE_FOG
      float scaledDistance = fogDensity * max(0.0,vFogDepth-9.);
      float strength = 1.0-exp(-.255*scaledDistance-.397*scaledDistance*scaledDistance);
      vec3 nearHaze=mix(vec3(.238,.283,.35),fogColor,smoothstep(.34,2.37,scaledDistance));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,nearHaze,strength);
    #endif
  `
  const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight()
  scene.add(hemi,sun,sun.target)
  sun.castShadow=true
  const shadow=sun.shadow,cam=shadow.camera
  shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize,mobile?2048:4096))
  shadow.bias=-.00021;shadow.normalBias=.041;shadow.radius=2.17
  const radius=mobile?112:134
  Object.assign(cam,{left:-radius,right:radius,top:radius,bottom:-radius,near:5,far:670})
  cam.updateProjectionMatrix()
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const loader=new HDRLoader(),maps=new Map()
  const supported=renderer.extensions.has('EXT_color_buffer_float')
  let natural=supported&&!new URLSearchParams(location.search).has('classic')
  const realistic={value:natural?1:0}
  const uniforms={skyTex:{value:null},yaw:{value:0},intensity:{value:1},fogCol:{value:new T.Color()},sunset:{value:1},warm:{value:1},realistic,sunU:{value:.6}}
  const sky=new T.Mesh(new T.SphereGeometry(5500,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 vDir;
      void main(){
        vDir=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:`varying vec3 vDir;
      uniform sampler2D skyTex;
      uniform float yaw,intensity,sunset,realistic,sunU,warm;
      uniform vec3 fogCol;
      ${ridges}
      float noise2(vec2 p){
        vec2 v=fract(p); v=v*v*(3.-2.*v);
        float q=dot(floor(p),vec2(1.,317.));
        return mix(mix(hash(q),hash(q+1.),v.x),mix(hash(q+317.),hash(q+318.),v.x),v.y);
      }
      float cloud(vec2 uv){
        float s=0.,amp=.54;
        for(int i=0;i<5;i++){
          s+=amp*noise2(uv);
          uv=mat2(1.72,-1.01,1.01,1.72)*uv+17.1;
          amp*=.51;
        }
        return s;
      }
      void main(){
        vec3 d=normalize(vDir);
        float a=atan(d.x,d.z);
        float x=(a-yaw)/6.28318530718;
        vec2 uv=vec2(fract(sunU+x*(1.-2.*realistic)),.50+asin(clamp(d.y,-1.,1.))/3.14159265);
        vec3 c=texture2D(skyTex,uv).rgb*intensity;
        float glow=pow(max(0.,cos(a-yaw)),5.);
        if(warm>.01){
          float altitude=smoothstep(.018,.239,d.y);
          float air=smoothstep(.016,.078,d.y)*(1.-smoothstep(.078,.24,d.y));
          vec3 horizon=vec3(1.24,.63,.31)*(1.+.68*glow);
          vec3 blue=vec3(.43,.68,1.16);
          c*=mix(vec3(1.),mix(horizon,blue,altitude),warm);
          c+=warm*air*vec3(.32,.071,.015);
        }
        c*=mix(vec3(1.),vec3(1.26,.82,.55),sunset*(1.-smoothstep(.0,.34,d.y)));
        c=mix(c,c*vec3(.42,.75,1.23),sunset*(1.-glow)*smoothstep(.035,.21,d.y));
        c+=sunset*vec3(.69,.39,.07)*glow*exp(-abs(d.y-.1)*5.);
        if(d.y>.004 && realistic<.5){
          vec2 q=d.xz/(d.y+.09);
          float clouds=cloud(q*vec2(.97,1.39)+vec2(2.5,1.1));
          vec3 cloudLight=mix(vec3(1.25,1.35,1.55),vec3(2.5,1.1,.52),sunset);
          c=mix(c,cloudLight,smoothstep(.53,.74,clouds)*smoothstep(.01,.08,d.y)*.57);
        }
        vec3 solar=vec3(sin(yaw)*.994,.109,cos(yaw)*.994);
        float r=length(solar-d);
        c+=sunset*vec3(1.5,.66,.14)*(.0013/(.00031+r*r)+.5*exp(-r*14.));
        c+=sunset*vec3(9.,6.,3.)*(1.-smoothstep(.012,.014,r));
        c=mix(fogCol,c,smoothstep(-.004,.08,d.y));
      ${horizon}
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  sky.renderOrder=10;sky.frustumCulled=false;sky.layers.enable(3);scene.add(sky)
  const water=supported?moatReflection(scene,mobile):null
  let weather,token=0,current=-1,materials=null,calculated=null,dome
  // Preserve the camera and the selected time of day when comparing lighting.
  let setSeason
  function bind(mat,foliage){
    if(foliage)setSeason=foliage
    materials=mat
    scene.traverse(obj=>{
      if(!obj.isMesh)return
      if(obj.material===mat.built||obj.material===mat.heritage)obj.material=natural?mat.heritage:mat.built
      if(obj.material===mat.water||obj.material===mat.lake)obj.material=natural?mat.lake:mat.water
    })
  }
  function center(x,y,z){
    const dir=toSun(weather)
    sun.target.position.set(x,y,z);sun.position.copy(sun.target.position).addScaledVector(dir,330)
    renderer.shadowMap.needsUpdate=true
  }
  function apply(index){
    current=index
    const w=calculated?solarLight(calculated,daylight[index]):natural?daylight[index]:weathers[index]
    sky.visible=!calculated
    setSeason?.(calculated?.season??'秋')
    if(dome){
      dome.visible=!!calculated
      if(calculated)dome.material.uniforms.sunPosition.value.copy(toSun(w)).multiplyScalar(450000)
    }
    const source=maps.get(index)
    weather=w
    uniforms.skyTex.value=source.sky
    uniforms.intensity.value=w.brightness;uniforms.yaw.value=w.azimuth
    uniforms.sunU.value=w.u??.6
    uniforms.sunset.value=!natural&&index===0?1:0;uniforms.fogCol.value.set(w.haze)
    uniforms.warm.value=natural&&index===0?1:0
    realistic.value=natural?1:0
    if(natural){
      // WebGLRenderer r182 builds and caches the PMREM for equirectangular maps.
      source.probe??=diffuseSky(source.sky,mobile)
      scene.environment=source.probe
      scene.environmentRotation.y=w.azimuth+(w.u-.75)*TAU
      scene.environmentIntensity=w.ibl
    }else scene.environment=null
    renderer.toneMappingExposure=w.exposure??1.05
    shadow.bias=natural?-.000064:-.00021
    shadow.normalBias=natural?.026:.041
    shadow.radius=natural?1.65:2.17
    hemi.color.set(w.sky);hemi.groundColor.set(w.earth);hemi.intensity=w.ambient
    sun.color.set(w.sun);sun.intensity=w.power
    if(!scene.fog)scene.fog=new T.FogExp2(w.haze,w.fog)
    else{scene.fog.color.set(w.haze);scene.fog.density=w.fog}
    center(...sun.target.position.toArray())
  }
  async function change(index){
    const rev=++token
    if(!maps.has(index)){
      const key=weathers[index].key
      const sky=await loader.loadAsync(asset('/assets/qwantani_'+key+'_puresky_2k.hdr'))
      if(rev!==token){sky.dispose();return false}
      sky.wrapS=T.RepeatWrapping
      maps.set(index,{sky})
    }
    calculated=null
    apply(index)
    // Avoid retaining all of the decoded HDRs and PMREMs on phones.
    if(mobile){
      for(const [idx,entry] of maps){
        if(idx===current)continue
        entry.sky.dispose();entry.probe?.dispose();maps.delete(idx)
      }
    }
    return true
  }
  function simulate(position){
    ++token
    if(!dome){dome=sunDome(uniforms.fogCol);scene.add(dome)}
    calculated=position
    apply(current)
  }
  function toggle(){
    if(!supported||current<0)return
    natural=!natural
    if(materials)bind(materials)
    apply(current)
  }
  function reflect(camera){
    if(!water)return
    const eye=camera.position
    water.visible=natural&&(eye.y>12||eye.z>145)&&camera.getWorldDirection(new T.Vector3()).z>-.1
  }
  return {change,center,bind,toggle,simulate,supported,realistic,reflect,
    get natural(){return natural},get position(){return calculated}}
}
export async function palette(){
  const loader=new T.TextureLoader()
  const textures=await Promise.all(['brown_mud_leaves_01','grey_stone_path','stone_floor','mossy_rock'].map(async key=>{
    const t=await loader.loadAsync(asset('/assets/'+key+'_diff_1k.jpg'))
    t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
  }))
  const textured=(i)=>new T.MeshLambertMaterial({map:textures[i],vertexColors:true,side:T.DoubleSide})
  const paved=(i)=>{
    const m=textured(i)
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 albedo=texture2D(map,vMapUv).rgb;
        float sat=dot(albedo,vec3(.29,.56,.15));
        vec2 uv=vMapUv*vec2(4.,8.);
        uv.x+=.5*mod(floor(uv.y),2.);
        float id=fract(sin(dot(floor(uv),vec2(6.299,97.223)))*42616.01);
        vec2 edge=min(fract(uv),1.-fract(uv))/max(.0005+fwidth(vMapUv)*vec2(4.,8.),vec2(.009,.018));
        float groove=1.-smoothstep(.03,1.02,min(edge.x,edge.y));
        float damp=texture2D(map,vMapUv*.33).g;
        vec3 stone=vec3(.887,.93,1.)*(.148+id*.094+sqrt(sat)*.36+.114*damp);
        diffuseColor.rgb*=stone*(1.-.48*groove);
      `)
    }
    return m
  }
  const built=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:30,specular:0x211c17})
  built.userData.surface=true
  built.onBeforeCompile=shader=>{
    shader.uniforms.weathering={value:textures[3]}
    shader.vertexShader='varying vec3 pWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n pWorld=position;')
    shader.fragmentShader='uniform sampler2D weathering; varying vec3 pWorld;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 plane=vec2(pWorld.x+.73*pWorld.z,pWorld.y+.67*pWorld.z-.42*pWorld.x);
      float t=texture2D(weathering,plane*.27).r;
      float u=texture2D(weathering,plane*1.53).b;
      diffuseColor.rgb*=.79+.49*sqrt(t)+.35*sqrt(u);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.37,.47,.16))),.061);
      // Reduce the value of shadowed roof undersides and courtyard skirting.
      diffuseColor.rgb*=.75+.25*smoothstep(-.5,1.8,pWorld.y);
    `)
  }
  return {built,heritage:heritageMaterial(textures[3]),lake:lakeMaterial(),
    earth:textured(0),path:paved(1),tile:paved(2),rock:textured(3),
    water:new T.MeshPhongMaterial({color:0x52818a,shininess:62,specular:0xdce9ed,side:T.DoubleSide}),
    isle:new T.MeshLambertMaterial({color:0x717448,side:T.DoubleSide})}
}
