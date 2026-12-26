import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {TAU} from './mesh.js'
import {asset} from './asset.js'
export const weathers=[
  {name:'夕照',key:'sunset',brightness:.33,azimuth:-.634,elevation:.307,haze:0xf5c996,fog:.00103,sky:0xfff1db,earth:0xc7d2ef,ambient:1.4,sun:0xffcf83,power:4.5},
  {name:'晴昼',key:'afternoon',brightness:2.14,azimuth:1.75,elevation:.83,haze:0xd4e0df,fog:.00071,sky:0xcfe1ff,earth:0xf2cfb7,ambient:1.91,sun:0xffedcc,power:2.7},
  {name:'暮色',key:'dusk_2',brightness:.46,azimuth:-1.52,elevation:.24,haze:0xbaa3ac,fog:.00108,sky:0xb1bde5,earth:0x8e7172,ambient:1.4,sun:0xf89961,power:1.7}
]
export function lighting(scene,renderer,mobile){
  T.ShaderChunk.fog_fragment=`
    #ifdef USE_FOG
      float scaledDistance = fogDensity * max(0.0,vFogDepth-9.);
      float strength = 1.0-exp(-.74*scaledDistance-.42*scaledDistance*scaledDistance);
      vec3 nearHaze=mix(vec3(.46,.46,.51),fogColor,smoothstep(.24,1.9,scaledDistance));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,nearHaze,strength);
    #endif
  `
  const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight()
  scene.add(hemi,sun,sun.target)
  sun.castShadow=true
  const shadow=sun.shadow,cam=shadow.camera
  shadow.mapSize.setScalar(mobile?2048:4096)
  shadow.bias=-.00021;shadow.normalBias=.041;shadow.radius=2.17
  const radius=mobile?112:134
  Object.assign(cam,{left:-radius,right:radius,top:radius,bottom:-radius,near:5,far:670})
  cam.updateProjectionMatrix()
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const loader=new HDRLoader(),maps=new Map()
  const uniforms={skyTex:{value:null},yaw:{value:0},intensity:{value:1},fogCol:{value:new T.Color()},sunset:{value:1}}
  const sky=new T.Mesh(new T.SphereGeometry(5500,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 vDir;
      void main(){
        vDir=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      }`,
    fragmentShader:`varying vec3 vDir;
      uniform sampler2D skyTex;
      uniform float yaw,intensity,sunset;
      uniform vec3 fogCol;
      float hash(float k){return fract(sin(k*35.511)*7742.64);}
      float ridge(float k){float u=fract(k);return mix(hash(floor(k)),hash(floor(k)+1.),smoothstep(0.,1.,u));}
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
        vec2 uv=vec2(fract(0.60+x),.50+asin(d.y)/3.14159265);
        vec3 c=texture2D(skyTex,uv).rgb*intensity;
        float glow=pow(max(0.,cos(a-yaw)),5.);
        c*=mix(vec3(1.),vec3(1.26,.82,.55),sunset*(1.-smoothstep(.0,.34,d.y)));
        c=mix(c,c*vec3(.42,.75,1.23),sunset*(1.-glow)*smoothstep(.035,.21,d.y));
        c+=sunset*vec3(.69,.39,.07)*glow*exp(-abs(d.y-.1)*5.);
        if(d.y>.004){
          vec2 q=d.xz/(d.y+.09);
          float clouds=cloud(q*vec2(.97,1.39)+vec2(2.5,1.1));
          vec3 cloudLight=mix(vec3(1.25,1.35,1.55),vec3(2.5,1.1,.52),sunset);
          c=mix(c,cloudLight,smoothstep(.53,.74,clouds)*smoothstep(.01,.08,d.y)*.57);
        }
        vec3 solar=vec3(sin(yaw)*.994,.109,cos(yaw)*.994);
        float r=length(solar-d);
        c+=sunset*vec3(1.5,.66,.14)*(.0013/(.00031+r*r)+.5*exp(-r*14.));
        c+=sunset*vec3(9.,6.,3.)*(1.-smoothstep(.012,.014,r));
        c=mix(fogCol,c,smoothstep(-.036,.036,d.y));
        float angle=sin(a*.5)*sin(a*.5)+.25*sin(2.*a);
        float west=.27+.73*smoothstep(.0,1.,-d.x-.6*d.z);
        for(int i=0;i<3;i++){
          float f=float(i);
          float v=angle*49.+f*48.;
          float h=(.022*ridge(v)+.049*ridge(v*.27)+.009*ridge(v*4.)+.003*ridge(v*12.))*west-.010*f;
          c=mix(c,mix(fogCol,vec3(.32,.33,.4),.19+f*.08),(1.0-smoothstep(h-.001,h+.001,d.y))*.74);
        }
        c=mix(fogCol,c,smoothstep(-.028,.022,d.y));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  sky.renderOrder=10;sky.frustumCulled=false;scene.add(sky)
  let weather,token=0
  function center(x,y,z){
    const w=weather,dir=new T.Vector3(Math.sin(w.azimuth),Math.tan(w.elevation),Math.cos(w.azimuth)).normalize()
    sun.target.position.set(x,y,z);sun.position.copy(sun.target.position).addScaledVector(dir,330)
    renderer.shadowMap.needsUpdate=true
  }
  async function change(index){
    const rev=++token, w=weathers[index]
    if(!maps.has(w.key)){
      const tex=await loader.loadAsync(asset('/assets/qwantani_'+w.key+'_puresky_2k.hdr'))
      tex.wrapS=T.RepeatWrapping;maps.set(w.key,tex)
    }
    if(rev!==token)return false
    weather=w
    Object.assign(uniforms.skyTex,{value:maps.get(w.key)})
    uniforms.intensity.value=w.brightness;uniforms.yaw.value=w.azimuth
    uniforms.sunset.value=index===0?1:0;uniforms.fogCol.value.set(w.haze)
    hemi.color.set(w.sky);hemi.groundColor.set(w.earth);hemi.intensity=w.ambient
    sun.color.set(w.sun);sun.intensity=w.power
    scene.fog=new T.FogExp2(w.haze,w.fog)
    center(...sun.target.position.toArray())
    return true
  }
  return {change,center}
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
        vec3 stone=vec3(.89,.94,1.)*(.245+id*.081+sqrt(sat)*.33);
        diffuseColor.rgb*=stone*(1.-.36*groove);
      `)
    }
    return m
  }
  const built=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:30,specular:0x211c17})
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
  return {built,
    earth:textured(0),path:paved(1),tile:paved(2),rock:textured(3),
    water:new T.MeshPhongMaterial({color:0x52818a,shininess:62,specular:0xdce9ed,side:T.DoubleSide}),
    isle:new T.MeshLambertMaterial({color:0x717448,side:T.DoubleSide})}
}
