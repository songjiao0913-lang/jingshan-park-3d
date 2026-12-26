import * as T from 'three'
import {terrain,surroundings} from './landscape.js'
import {forest} from './forest.js'
import {architecture} from './architecture.js'
import {palette,lighting,weathers} from './weather.js'
import {navigation} from './navigation.js'

export async function loadWorld(canvas,park,map,ui){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,innerWidth/innerHeight,.12,7000)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
  const light=lighting(scene,renderer,innerWidth<680)
  const [mat]=await Promise.all([palette(),light.change(0)])
  terrain(scene,park,mat)
  surroundings(scene,park,mat)
  const update=architecture(scene,park,mat)
  const setSeason=forest(scene,park,mat,light.realistic)
  light.bind(mat,setSeason)
  const nav=navigation(renderer,scene,camera,park,light,update,map,ui)
  canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;nav.invalidate()})
  return {renderer,scene,camera,nav,light,weathers}
}
