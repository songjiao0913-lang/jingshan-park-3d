import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// One pass over the resolved depth buffer. Short, symmetric pairs distinguish
// contacts along the eaves from an uninterrupted tilted plane such as a roof.
export function finishingPass(renderer){
  if(!renderer.extensions.has('EXT_color_buffer_float')||renderer.capabilities.maxSamples<2)
    return (scene,camera)=>renderer.render(scene,camera)
  const rt=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    samples:2
  })
  const size=new T.Vector2()
  const uniforms={
    frame:{value:rt.texture},depthBuffer:{value:rt.depthTexture},resolution:{value:size},
    cameraRange:{value:new T.Vector2()},scale:{value:1}
  }
  const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 vUv;
    void main(){
      vUv=uv;
      gl_Position=vec4(position.xy,0.,1.);
    }`,
    fragmentShader:`varying vec2 vUv;
    uniform sampler2D frame, depthBuffer;
    uniform vec2 resolution, cameraRange;
    uniform float scale;
    float viewDepth(vec2 uv){
      float z=texture2D(depthBuffer,uv).r;
      return cameraRange.x*cameraRange.y/mix(cameraRange.y,cameraRange.x,z);
    }
    float nearSide(float diff,float len){
      return smoothstep(.025*len,.55*len,diff)*(1.-smoothstep(len*1.1,len*3.2,diff));
    }
    void main(){
      vec3 c=texture2D(frame,vUv).rgb;
      float z=viewDepth(vUv);
      float g=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float a=g*3.14159;
      vec2 dir=vec2(cos(a),sin(a));
      if(z<165.){
        float occ=0.;
        float px=clamp(scale/max(1.,z)*.6,2.6,31.);
        for(int i=0;i<7;i++){
          float k=.16+.155*float(i);
          vec2 offset=dir*(k*px)/resolution;
          float rad=k*px*z/scale+.003;
          float s=z-viewDepth(vUv+offset),t=z-viewDepth(vUv-offset);
          float w=smoothstep(.02,.78,(s+t)/rad);
          occ+=(nearSide(s,rad)+nearSide(t,rad))*w;
          dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
        }
        c*=1.-min(.43,occ*.073)*(1.-smoothstep(85.,165.,z));
      }
      float l=dot(c,vec3(.299,.587,.114));
      c=mix(vec3(l),c,.969);
      c+=vec3(.004,.008,.012)*(1.-smoothstep(.01,.25,l));
      c*=1.-.26*dot(vUv-.5,vUv-.5);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(g-.5)*.016;
    }`
  })
  const quad=new FullScreenQuad(mat)
  return (scene,camera)=>{
    renderer.getDrawingBufferSize(size)
    rt.setSize(size.x,size.y)
    uniforms.scale.value=camera.projectionMatrix.elements[5]*size.y*.5
    uniforms.cameraRange.value.set(camera.near,camera.far)
    renderer.setRenderTarget(rt)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    quad.render(renderer)
  }
}
