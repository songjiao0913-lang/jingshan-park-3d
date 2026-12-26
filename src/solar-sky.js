import {Color,Vector3} from 'three'
import {Sky} from 'three/addons/objects/Sky.js'
import {mix,smooth} from './math.js'

// Reuse the same western ridges at infinity with the HDR and analytical skies.
export const ridges=`
      float hash(float k){return fract(sin(k*35.511)*7742.64);}
      float ridge(float k){float u=fract(k);return mix(hash(floor(k)),hash(floor(k)+1.),smoothstep(0.,1.,u));}`
export const horizon=`
        float angle=sin(a*.5)*sin(a*.5)+.25*sin(2.*a);
        float west=.27+.73*smoothstep(.0,1.,-d.x-.6*d.z);
        for(int i=0;i<3;i++){
          float f=float(i);
          float v=angle*49.+f*48.;
          float h=(.022*ridge(v)+.049*ridge(v*.27)+.009*ridge(v*4.)+.003*ridge(v*12.))*west-.010*f;
          c=mix(c,mix(fogCol,vec3(.27,.32,.43),.26+f*.13),(1.0-smoothstep(h-.002,h+.002,d.y))*.82);
        }
        c=mix(fogCol,c,smoothstep(-.028,.022,d.y));`

// Sky and the shadow-casting light use the very same vector. The remaining
// colour / haze response is an artistic clear-day approximation, not weather.
export function toSun(w){
  const r=Math.cos(w.elevation)
  return new Vector3(r*Math.sin(w.azimuth),Math.sin(w.elevation),r*Math.cos(w.azimuth))
}
export function solarLight(position,probe){
  const altitude=position.altitude
  const clear=smooth(2,29,altitude),rise=smooth(-.25,5,altitude)
  const bright=smooth(-.5,9,altitude)
  const gradient=(a,b,c)=>new Color(a).lerp(new Color(b),bright).lerp(new Color(c),clear)
  return {
    azimuth:position.yaw,elevation:position.elevation,
    sky:gradient(0xa7c1f4,0xc9dcff,0xc1ddff),earth:gradient(0xae7b75,0xffd0aa,0xffdfc2),
    ambient:mix(.84,1.38,bright),sun:gradient(0xff743b,0xffce8e,0xfff2df),
    power:rise*mix(5.46,3.95,clear),haze:gradient(0xf4b19c,0xffd6ac,0xcde1f5),
    fog:mix(.00093,.00059,bright),exposure:mix(1.19,1.03,bright),
    ibl:probe.ibl*mix(.59,1.05,bright),u:probe.u
  }
}

export function sunDome(fog){
  const sky=new Sky()
  sky.name='北京 · 日照模拟'
  sky.scale.setScalar(10400)
  sky.layers.enable(3)
  sky.renderOrder=10;sky.frustumCulled=false
  const m=sky.material
  m.uniforms.fogCol=fog
  m.uniforms.turbidity.value=3.65
  m.uniforms.rayleigh.value=1.85
  m.uniforms.mieCoefficient.value=.0042
  m.uniforms.mieDirectionalG.value=.845
  m.fragmentShader='uniform vec3 fogCol;\n'+ridges+'\n'+m.fragmentShader.replace(
    'gl_FragColor = vec4( retColor, 1.0 );',`
      vec3 d=direction;
      float a=atan(d.x,d.z);
      // Keep the in-scattered sky within the exposure of the landscape.
      // Restore the solar disc separately so it remains distinct in the haze.
      float low=1.-smoothstep(.025,.395,vSunDirection.y);
      float air=1.-smoothstep(.025,.38,d.y);
      float r=length(direction-vSunDirection);
      vec3 c=retColor*retColor*vec3(.38,.49,.81);
      float warmth=low*pow(air,.57);
      vec3 peak=mix(vec3(1.75,2.03,2.9),vec3(1.52,.48,.19),warmth);
      c=c/(1.+c/peak);
      c*=1.-warmth*vec3(0.,.27,.62);
      c+=low*air*vec3(.15,.031,.012);
      c=mix(fogCol,c,smoothstep(-.009,.083,d.y));
      vec3 tint=mix(vec3(1.,.97,.89),vec3(1.,.55,.157),low);
      float radius=.00465;
      float aa=clamp(fwidth(r),.00025,.0026);
      float disk=1.-smoothstep(radius-aa,radius+aa,r);
      c+=tint*(disk*27.+.62*exp(-r*32.)+.42*exp(-r*105.));
      ${horizon}
      gl_FragColor=vec4(c,1.);
    `)
  sky.visible=false
  return sky
}
