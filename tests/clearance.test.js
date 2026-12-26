import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {makePark} from '../src/park.js'
import {makeTrails} from '../src/trails.js'
import {Journey} from '../src/journey.js'
import {architecture} from '../src/architecture.js'
import {terrain} from '../src/landscape.js'
import {forest} from '../src/forest.js'

// Check the actual indexed scene triangles as well as the 2D collision mask.
// Only opaque geometry is included. This is a camera clearance test in the
// model; it cannot verify the physical accessibility of a path.
test('guided cameras clear opaque architecture, kerbs, slopes, handrails and tree trunks',()=>{
  const park=makePark(JSON.parse(fs.readFileSync('public/data/park.json')))
  const grid=new Map(),r=.225,r2=r*r
  const id=(x,z)=>x*10000+z
  for(const route of makeTrails(park).flatMap(t=>t.outside?[t,t.outside]:[t])){
    const player=new Journey(route)
    for(let d=0;d<route.distance+.25;d+=.25){
      player.seek(d)
      const {x,y,z}=player.pose()
      const point=new T.Vector3(x,y,z)
      point.label=route.id+' '+Math.round(d)+'m '+[x,y,z].map(v=>v.toFixed(1)).join(',')
      const k=id(Math.floor(x),Math.floor(z))
      if(!grid.has(k))grid.set(k,[])
      const lower=new T.Vector3(x,y-.83,z)
      lower.label=point.label+' torso'
      grid.get(k).push(point,lower)
    }
  }
  const scene=new T.Scene(),material=new T.MeshBasicMaterial()
  const materials={built:material,rock:material,path:material,tile:material,earth:material}
  const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(target,k)=>target[k]??(()=>{})})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  try{
    terrain(scene,park,materials)
    architecture(scene,park,materials)
    forest(scene,park,materials)
  }finally{delete globalThis.document}
  const collisions=new Set(),ab=new T.Triangle(),closest=new T.Vector3(),box=new T.Box3()
  const {a,b,c}=ab
  let count=0
  scene.updateMatrixWorld()
  scene.traverse(obj=>{
    if(!obj.isMesh||obj.isInstancedMesh||obj.material.transparent)return
    const label=obj.parent.name||obj.name||'batch '+scene.children.indexOf(obj)
    const pos=obj.geometry.attributes.position,idx=obj.geometry.index?.array
    const read=(p,j)=>p.fromBufferAttribute(pos,idx?idx[j]:j).applyMatrix4(obj.matrixWorld)
    for(let i=0;i<(idx?.length??pos.count);i+=3){
      read(a,i);read(b,i+1);read(c,i+2);count++
      if(Math.max(a.y,b.y,c.y)<.42)continue
      box.setFromPoints([a,b,c]).expandByScalar(r)
      for(let x=Math.floor(box.min.x);x<=box.max.x;x++)for(let z=Math.floor(box.min.z);z<=box.max.z;z++){
        const cell=grid.get(id(x,z))
        if(!cell)continue
        for(const p of cell)if(box.containsPoint(p)&&ab.closestPointToPoint(p,closest).distanceToSquared(p)<r2)
          collisions.add(label+' · '+p.label)
      }
    }
  })
  assert.ok(count>300000)
  assert.equal(collisions.size,0,[...collisions].slice(0,35).join('\n'))
})
