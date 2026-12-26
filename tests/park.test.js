import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {peaks,makePark,supplements} from '../src/park.js'
import {stops} from '../src/stops.js'
import {architecture} from '../src/architecture.js'
import {terrain,surroundings} from '../src/landscape.js'
import {navigation} from '../src/navigation.js'
import {makeTrails,enRoute} from '../src/trails.js'
import {pathCorners} from '../src/path-corners.js'
import {axisProfiles} from '../src/palace.js'
const json=path=>JSON.parse(fs.readFileSync(path))
const data=json('public/data/park.json')
const park=makePark(data)

test('projected park, five OSM centroids, published height anchor and five peak order',()=>{
  assert.equal(data.buildings.length,54)
  assert.equal(data.roads.length,68)
  assert.equal(data.yards.length,6)
  assert.equal(park.paths.length,68+supplements.length)
  const area=Math.abs(data.bounds.slice(1).reduce((sum,[x,z],i)=>sum+x*data.bounds[i][1]-z*data.bounds[i][0],0))/2
  assert.ok(area>215000&&area<235000)
  assert.deepEqual(peaks.map(p=>p[0]),['富览亭','辑芳亭','万春亭','观妙亭','周赏亭'])
  for(const [name,x,z,h] of peaks){
    const b=data.buildings.find(q=>q.name===name)
    assert.ok(Math.hypot(x-b.x,z-b.z)<.2)
    assert.ok(Math.abs(park.ground(x,z)-h)<.01)
  }
  assert.equal(park.ground(-4,160),0)
  assert.equal(park.ground(-2,-331),0)
  assert.ok(Math.abs(park.ground(0,0)-42.6)<.01)
})
test('path samples stay finite, all walk starts clear, no crossing the rail or halls',()=>{
  for(const s of park.segments){
    for(let i=0;i<=s.L;i++){
      const h=park.walkHeight(s.x+s.dx*i/s.L,s.z+s.dz*i/s.L)
      assert.ok(h>=0&&h<45,String(s.id))
    }
  }
  for(const s of stops){
    assert.ok(park.canWalk(...s.walk),s.name)
    const [x,z,h]=s.walk
    assert.ok(park.canWalk(x+.5*Math.sin(h*Math.PI/180),z+.5*Math.cos(h*Math.PI/180)),s.name)
  }
  for(const p of [[0,0],[-4,100],[-2,-332],[0,12.9],[151,-209],[900,-800]])assert.equal(park.canWalk(...p),false)
  for(const p of [[-4,161],[0,12],[14,0],[151,-178],[-2,-262]])assert.equal(park.canWalk(...p),true)
})
test('scene geometry and UVs are finite even at roof tips (CPU only)',()=>{
  const scene=new T.Scene(),mat=new T.MeshBasicMaterial()
  const materials={built:mat,path:mat,earth:mat,tile:mat,water:mat,isle:mat}
  const ctx=new Proxy({},{get:()=>()=>{}})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  terrain(scene,park,materials);surroundings(scene,park,materials)
  const update=architecture(scene,park,materials)
  let batches=0
  scene.traverse(obj=>{
    if(!obj.isMesh)return
    batches++
    const geometry=obj.geometry
    for(const attr of Object.values(geometry.attributes))assert.ok(attr.array.every(Number.isFinite),obj.parent.name)
    assert.ok(geometry.index.array.every(i=>i<geometry.attributes.position.count))
  })
  assert.ok(batches>30)
  for(const s of stops)update(new T.Vector3(...s.eye))
})
test('camera logic with simulated inputs, including south vista, map jump, orbit, walk, keyboard and automatic tour',()=>{
  // Use real Three.js camera transforms without a browser or a GPU.
  const events={},canvas={addEventListener:(k,f)=>events[k]=f,setPointerCapture:()=>{}}
  globalThis.window={devicePixelRatio:1,addEventListener:(k,f)=>events[k]=f}
  globalThis.innerWidth=1440;globalThis.innerHeight=900
  globalThis.matchMedia=()=>({matches:false})
  const stick={firstChild:{style:{}}}
  globalThis.document={body:{dataset:{},classList:new Set()},querySelector:s=>s==='#stick'?stick:null}
  let f,t=0,redraw=0
  globalThis.requestAnimationFrame=fn=>{f=fn;return 1}
  const ticks=n=>{while(n--&&f){const frame=f;f=undefined;frame(t+=40)}}
  const scene=new T.Scene(),cam=new T.PerspectiveCamera()
  scene.fog=new T.FogExp2(0xf9dfc6,.001)
  const renderer={domElement:canvas,setPixelRatio(){},setSize(){},extensions:{has:()=>false},render(){redraw++}}
  const nav=navigation(renderer,scene,cam,park,{center(){}},()=>{},{refresh(){}},{change(){},notify(){}})
  ticks(2)
  assert.ok(cam.position.distanceTo(new T.Vector3(...stops[0].eye))<.01)
  for(let i=1;i<stops.length;i++){
    nav.go(i);ticks(50)
    assert.ok(cam.position.distanceTo(new T.Vector3(...stops[i].eye))<.01,stops[i].name)
    if(i===1)assert.ok(cam.getWorldDirection(new T.Vector3()).z>.98)
  }
  nav.go(0);ticks(50)
  const orig=cam.position.clone()
  canvas.onpointerdown({pointerId:42,clientX:3,clientY:3})
  canvas.onpointermove({pointerId:42,clientX:120,clientY:0})
  ticks(1);assert.ok(orig.distanceTo(cam.position)>4)
  events.wheel({deltaY:-100,preventDefault(){}});ticks(1)
  nav.go(9,true);ticks(50)
  const z=cam.position.z
  events.keydown({code:'KeyW',preventDefault(){}});ticks(18);events.keyup({code:'KeyW'})
  assert.ok(cam.position.z<z-2&&cam.position.z>150)
  nav.toggleTour();ticks(280);assert.equal(nav.state().idx,10)
  nav.stop();assert.equal(nav.state().tour,false);assert.ok(redraw>300)
  nav.go(-1);ticks(50);assert.equal(nav.state().idx,stops.length-1)
  const [axis]=makeTrails(park)
  nav.follow(axis,2,false);nav.pace();ticks(1)
  const old=nav.state().journey
  nav.explore(16);ticks(50)
  assert.equal(nav.state().excursion,old)
  assert.equal(nav.state().idx,16)
  assert.ok(!nav.state().journey)
  nav.rejoin();ticks(1)
  assert.equal(nav.state().excursion,null)
  assert.equal(nav.state().journey,old)
  assert.equal(old.distance,axis.visits[2].d)
  assert.equal(old.speed,2)
  assert.equal(old.playing,false)
  nav.explore(15);nav.dismiss();nav.rejoin()
  assert.ok(!nav.state().journey&&!nav.state().excursion)
})
test('stair flights share corner cuts and a level four-way summit approach',()=>{
  const [axis]=makeTrails(park)
  const joins=pathCorners(park.segments)
  for(const [s,j] of joins)j.forEach(c=>{
    const q=joins.get(c.other).find(k=>k?.other===s)
    assert.ok(q)
    assert.ok(Math.abs(Math.hypot(c.x,c.z)-Math.hypot(q.x,q.z))<.001)
    assert.ok(c.reach<=s.L/2)
  })
  const heights=[244,245,246,247].map(d=>axis.sample(d).y)
  assert.ok(Math.max(...heights)-Math.min(...heights)<.1)
  assert.match(enRoute(axis.visits[1],axis.visits[2],66),/左转/)
  assert.match(enRoute(axis.visits[1],axis.visits[2],242),/万春亭东侧/)
})
test('all named axial hall profiles map to distinct positions south of Shenwu Gate',()=>{
  const names=data.outside.filter(([x,z])=>Math.abs(x)<14&&z>310&&z<1230).sort((a,b)=>a[1]-b[1]).map(m=>m[4])
  assert.deepEqual(names.filter(n=>Object.hasOwn(axisProfiles,n)),Object.keys(axisProfiles))
  assert.equal(data.skyline.length,37)
  assert.equal(data.palaceWalls.length,347)
  assert.ok(data.palaceWalls.some(([k])=>k===639108975))
})
