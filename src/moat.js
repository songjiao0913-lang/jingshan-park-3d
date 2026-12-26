import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// A small single-sample reflection for the strip of water visible from the hill.
// Layer 3 contains only the north bank buildings, nearby trees and the HDR sky.
export function moatReflection(scene,small){
  const reflection=new Reflector(new T.PlaneGeometry(790,48),{
    textureWidth:small?320:704,textureHeight:small?320:424,multisample:0,clipBias:.00008,
    shader:{
      name:'Moat reflection',
      uniforms:Reflector.ReflectorShader.uniforms,
      vertexShader:`uniform mat4 textureMatrix;
        varying vec4 mirror;
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          mirror=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`uniform sampler2D tDiffuse;
        varying vec4 mirror;
        varying vec3 world;
        float randomAt(vec2 p){
          vec3 f=fract(p.xyx*vec3(.1031,.1030,.0973));
          f+=dot(f,f.yzx+19.19);
          return fract((f.x+f.y)*f.z);
        }
        float noise(vec2 p){
          vec2 u=floor(p),f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(randomAt(u),randomAt(u+vec2(1,0)),f.x),
            mix(randomAt(u+vec2(0,1)),randomAt(u+vec2(1)),f.x),f.y)-.5;
        }
        void main(){
          vec2 p=world.xz;
          vec2 uv=mirror.xy/mirror.w;
          vec3 view=normalize(cameraPosition-world);
          float fresnel=pow(1.-abs(view.y),3.6);
          float detail=1.-smoothstep(1.6,7.,length(fwidth(p)));
          float a=noise(p*vec2(.44,1.93)),b=noise(p*vec2(.83,4.36));
          float c=noise(p*.128+49.);
          vec2 offset=vec2(.004*(c-b),.039*a+.022*b+.016*c)*(.3+.7*detail);
          vec2 q=clamp(uv+offset,.002,.998);
          vec3 reflected=texture2D(tDiffuse,q).rgb*.56;
          reflected+=.22*texture2D(tDiffuse,clamp(q+vec2(.002,.012),.002,.998)).rgb;
          reflected+=.22*texture2D(tDiffuse,clamp(q-vec2(.002,.012),.002,.998)).rgb;
          reflected=min(reflected,vec3(2.));
          vec3 base=vec3(.055,.115,.127)*(.86+.24*c+.12*b);
          vec3 result=mix(base,reflected*vec3(.68,.83,.86),.29+.45*fresnel);
          result+=vec3(.034,.043,.055)*(.76+detail*(a+b));
          gl_FragColor=vec4(result,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }
  })
  reflection.rotation.x=-Math.PI/2
  reflection.position.set(-4,-.756,228.5)
  reflection.camera.layers.set(3)
  reflection.name='筒子河倒影'
  scene.add(reflection)
  return reflection
}
