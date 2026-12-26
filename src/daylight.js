import * as T from 'three'

// The high-energy points in the source HDRs are at (1228,477) and (1229,279)
// in 2048 × 1024. Yaw is measured from south toward east. The diffuser at dusk
// has no visible disc. These are art-directed times, not an astronomical clock.
export const daylight = [
  {u:.59985,azimuth:-1.055,elevation:.106,sky:0xd5e4ff,earth:0xf3cbab,ambient:1.04,
    sun:0xffbd73,power:5.82,haze:0xffc698,fog:.000748,brightness:.44,ibl:.263,exposure:1.13},
  {u:.60034,azimuth:-.53,elevation:.713,sky:0xc1ddff,earth:0xffdfc2,ambient:1.37,
    sun:0xfff2d7,power:3.9,haze:0xd2e2f2,fog:.00058,brightness:2.76,ibl:1.16,exposure:1.02},
  {u:.6062,azimuth:-1.48,elevation:.13,sky:0xbad1ff,earth:0xc39e91,ambient:1.08,
    sun:0xffac82,power:.84,haze:0xb4b6ca,fog:.00096,brightness:.44,ibl:.197,exposure:1.18}
]

// Keep the unmodified 2k sky for the camera. The PMREM input is smaller and
// excludes the extreme solar radiance already represented by the direct light.
// Limit luminance by scaling all three channels together to retain the hue.
export function diffuseSky(texture, small){
  const {width,height,data}=texture.image
  const step=Math.max(1,Math.floor(width/(small?512:1024)))
  const W=Math.floor(width/step),H=Math.floor(height/step)
  const pixels=new Uint16Array(W*H*4)
  const {fromHalfFloat:read,toHalfFloat:encode}=T.DataUtils
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const s=4*((y*step+(step>>1))*width+x*step+(step>>1)),i=4*(y*W+x)
    const r=read(data[s]),g=read(data[s+1]),b=read(data[s+2])
    const f=Math.min(1,5/Math.max(.0001,r,g,b))
    pixels[i]=encode(r*f);pixels[i+1]=encode(g*f);pixels[i+2]=encode(b*f)
    pixels[i+3]=0x3c00
  }
  const map=new T.DataTexture(pixels,W,H,T.RGBAFormat,T.HalfFloatType)
  map.flipY=texture.flipY
  map.mapping=T.EquirectangularReflectionMapping
  map.colorSpace=T.LinearSRGBColorSpace
  map.minFilter=map.magFilter=T.LinearFilter
  map.wrapS=T.RepeatWrapping
  map.needsUpdate=true
  return map
}

// The surface attributes allow a whole pavilion, including its metal-free glaze,
// timber and masonry, to remain a single indexed draw call.
export function heritageMaterial(patina){
  const material=new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,metalness:0,roughness:.8
  })
  material.onBeforeCompile = shader=>{
    shader.uniforms.patina={value:patina}
    shader.vertexShader='attribute vec3 surface; varying vec3 finishData; varying vec3 sitePosition; varying vec2 siteUV;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        finishData=vec3(surface.xy,surface.z*255.);
        siteUV=uv;
        sitePosition=position;
      `)
    shader.fragmentShader='uniform sampler2D patina; varying vec3 finishData; varying vec3 sitePosition; varying vec2 siteUV;\n'+
      shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        vec2 faceUV=sitePosition.xy+vec2(.78,.63)*sitePosition.z;
        faceUV.y-=.16*sitePosition.x;
        float glaze=1.-smoothstep(.35,.442,finishData.x);
        float mottling=texture2D(patina,faceUV*.22).g;
        float grain=texture2D(patina,faceUV*1.33).r;
        float weathering=clamp(.74+1.17*mottling+.68*grain,.78,1.25);
        diffuseColor.rgb*=mix(weathering,.69+.33*weathering,glaze);
        roughnessFactor=clamp(finishData.x+.12*(grain-.12)+.19*(mottling-.12),.19,.98);
        vec2 footprint=fwidth(siteUV);
        if(finishData.z>1.5){
          bool street=finishData.z>2.5;
          bool windows=finishData.z>3.5;
          vec2 cell=windows?vec2(2.8,3.45):street?vec2(1.17,.71):vec2(.57,.268);
          vec2 grid=siteUV/cell;
          if(!windows)grid.x+=.5*mod(floor(grid.y),2.);
          vec2 tile=floor(grid);
          vec3 seed=fract(vec3(tile.xyx)*vec3(.1031,.1030,.0973));
          seed+=dot(seed,seed.yzx+33.33);
          float shade=fract((seed.x+seed.y)*seed.z)-.5;
          vec2 px=max(footprint/cell,vec2(.001));
          float visibility=1.-smoothstep(.62,2.1,max(px.x,px.y));
          vec2 edge=abs(fract(grid)-.5);
          if(windows){
            vec2 win=1.-smoothstep(vec2(.327,.25)-px*.44,vec2(.327,.25)+px*.44,edge);
            diffuseColor.rgb*=mix(vec3(.86),vec3(1.)-win.x*win.y*vec3(.49,.4,.34)+.22*shade,visibility);
          }else{
            vec2 g=smoothstep(.475-px*.54,.495+px*.41,edge);
            float mortar=max(g.x,g.y);
            diffuseColor.rgb*=1.+visibility*((street?.19:.39)*shade-.39*mortar);
          }
        }
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 side=dFdx(vViewPosition)*dFdy(siteUV.y)-dFdy(vViewPosition)*dFdx(siteUV.y);
        if(finishData.z>.5&&finishData.z<1.5){
          float f=1.-smoothstep(.34,1.14,footprint.x/.276);
          float rib=6.2831853*siteUV.x/.276;
          float edge=cos(rib);
          float course=(1.-smoothstep(.35,.89,footprint.y/.33))*cos(siteUV.y*19.04);
          diffuseColor.rgb*=1.26+f*(.29*edge+.09*edge*edge)+.096*course;
          normal=normalize(normal+side*inversesqrt(max(1.e-12,dot(side,side)))*sin(rib)*f*.45);
          // Unresolved tile rolls act as a wider lobe in the distance.
          // Otherwise an entire palace roof facet can flash white at noon.
          roughnessFactor+=.048*(1.-f)+.198*smoothstep(138.,465.,length(vViewPosition));
        }
      `).replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        // The porch is open at the sides. Do not darken direct sun or multiply
        // a shadow into the reflected direct term a second time.
        // At grazing angles the tile facets are subpixel. Integrate the
        // narrow specular streak rather than painting a whole hip mirror-white.
        float unresolvable=glaze*smoothstep(108.,318.,length(vViewPosition));
        reflectedLight.directSpecular*=1.-.78*unresolvable;
        float opening=finishData.y;
        reflectedLight.indirectDiffuse*=opening;
        reflectedLight.indirectSpecular*=opening*mix(opening,1.,glaze);
      `)
  }
  return material
}

export function lakeMaterial(){
  const water=new T.MeshStandardMaterial({color:0x37565c,metalness:0,roughness:.245,side:T.DoubleSide})
  water.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 lakeUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n lakeUV=position.xz;')
    shader.fragmentShader='varying vec2 lakeUV;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 ripple=vec2(
        sin(lakeUV.x*.91+lakeUV.y*5.89+sin(lakeUV.x*4.3)),
        sin(lakeUV.y*7.2+sin(lakeUV.x*1.6+lakeUV.y)*1.75));
      float visibility=1.-smoothstep(.62,2.7,length(fwidth(lakeUV)));
      normal=normalize(normal+mat3(viewMatrix)*vec3(.006*ripple.x,0.,.009*ripple.y)*visibility);
    `)
  }
  return water
}
