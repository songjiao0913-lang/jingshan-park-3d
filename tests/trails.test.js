import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {makePark} from '../src/park.js'
import {makeTrails,timeText,formatDistance} from '../src/trails.js'
import {Journey,trailRibbon} from '../src/journey.js'
import {beijingDate,visitWindow} from '../src/visit-time.js'
import {stops} from '../src/stops.js'

const park=makePark(JSON.parse(fs.readFileSync('public/data/park.json')))
const routes=makeTrails(park)
const variants=routes.flatMap(t=>t.outside?[t,t.outside]:[t])
const readings=[
  ['axis',[9,8,1,14,12],740,'30–50'],
  ['ridge',[12,3,2,1,7,6,13,11],880,'45–75'],
  ['garden',[11,5,14,4,12],870,'35–60'],
  ['garden',[11,5,14,12],570,'20–35'],
  ['grand',[9,13,6,7,1,2,3,14,4,11],1910,'80–120'],
  ['grand',[9,13,6,7,1,2,3,14,11],1620,'65–95']
]
test('route cards, stops, lengths, gates and closed-court alternatives agree',()=>{
  assert.equal(variants.length,readings.length)
  variants.forEach((route,k)=>{
    const [id,order,distance,time]=readings[k]
    assert.equal(route.id,id)
    assert.deepEqual(route.visits.map(v=>v.spot),order)
    assert.equal(route.visits[0].name,route.entry+'门')
    assert.equal(route.visits.at(-1).name,route.exit+'门')
    assert.equal(timeText(route),time+' 分钟')
    assert.ok(Math.abs(route.distance-distance)<5)
    assert.equal(route.visits[0].d,0)
    assert.equal(route.visits.at(-1).d,route.distance)
    assert.ok(route.estimated>0&&route.estimated<.26*route.distance)
    assert.ok(route.legs.every(seg=>!seg.way||park.data.roads.some(r=>r.id===seg.way)))
    if(route.skipCourt){
      assert.equal(route.points.some(p=>p.z < -166),false)
      assert.equal(route.visits.some(s=>s.spot===4),false)
    }
    for(const v of route.visits){
      const p=route.sample(v.d)
      assert.ok(Math.hypot(v.x-p.x,v.z-p.z)<1e-5)
      assert.ok(v.tip.length>5)
    }
    if(route.id==='garden'){
      assert.ok(route.top<1)
      assert.equal(route.legs.some(s=>s.steps),false)
    }else{
      assert.ok(route.legs.some(s=>s.steps))
      assert.ok(Math.abs(route.top-42.6)<.6)
    }
    assert.equal(formatDistance(route.distance),distance<1000?distance+' 米':(distance/1000).toFixed(1)+' 公里')
  })
})
test('terrain and ribbon follow the walking network and stay within grade limits',()=>{
  for(const route of variants){
    for(let at=0;at<route.distance;at+=.25){
      const s=route.sample(at)
      assert.ok(park.canWalk(s.x,s.z),route.id+' '+at)
      assert.ok(park.nearest(s.x,s.z).dist<=1)
      assert.ok(Math.abs(route.sample(at+1).y-s.y)<.95)
    }
    const ribbon=trailRibbon(route)
    for(const a of Object.values(ribbon.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
    const uv=ribbon.geometry.attributes.uv
    assert.ok(Math.abs(uv.getY(uv.count-1)-route.distance)<.001)
    ribbon.geometry.dispose()
    ribbon.material.dispose()
  }
})
test('camera heading stays continuous at bends and double-backs',()=>{
  for(const route of variants){
    const j=new Journey(route)
    let last=j.pose()
    for(let d=0;d<=route.distance+.1;d+=.1){
      j.seek(d)
      const p=j.pose(),delta=p.yaw-last.yaw
      assert.ok(Object.values(p).every(Number.isFinite))
      assert.ok(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<.085,route.id+' '+d)
      assert.ok(Math.abs(p.pitch-last.pitch)<.065)
      assert.ok(Math.abs(p.y-last.y)<.125)
      last=p
    }
  }
})
test('player holds, pauses, seeks and replays without skipping a stop on a long frame',()=>{
  for(const route of variants){
    const j=new Journey(route)
    j.toggle()
    j.step(.5)
    assert.equal(j.distance,0)
    j.step(3)
    j.speed=2
    j.step(.1)
    assert.ok(j.distance>0&&j.distance<=.81)
    j.toggle()
    const d=j.distance
    j.step(9);assert.equal(j.distance,d)
    j.seek(8)
    assert.equal(j.subject,j.next)
    assert.ok(j.hint.length>3)
    assert.equal(j.playing,false)
    j.seek(-1);assert.equal(j.distance,0)
    j.toggle()
    for(let i=1;i<route.visits.length;i++){
      j.step(300)
      assert.equal(j.index,i)
      assert.equal(j.distance,route.visits[i].d)
      j.step(10)
      assert.equal(j.index,i)
    }
    assert.ok(j.done&&!j.playing)
    j.toggle()
    assert.ok(j.playing&&!j.done)
    assert.equal(j.distance,0)
    j.seek(99999)
    assert.ok(j.done&&!j.playing)
    assert.equal(j.distance,route.distance)
  }
})
test('Beijing dates, seasonal changes, Monday warnings and local evening estimates',()=>{
  assert.equal(beijingDate(new Date('2026-03-31T15:59:59Z')),'2026-03-31')
  assert.equal(beijingDate(new Date('2026-03-31T16:00:00Z')),'2026-04-01')
  assert.equal(visitWindow('2026-03-31').peak,false)
  assert.deepEqual(visitWindow('2026-04-01').park,['06:00','20:30','21:00'])
  assert.deepEqual(visitWindow('2026-10-31').court,['08:00','17:30','18:00'])
  assert.deepEqual(visitWindow('2026-11-01').court,['08:30','16:30','17:00'])
  const winter=visitWindow('2026-12-21'),summer=visitWindow('2026-06-21')
  assert.equal(winter.weekday,1)
  assert.ok(winter.golden<winter.sunset&&winter.sunset>'16:45'&&winter.sunset<'17:00')
  assert.ok(summer.golden<summer.sunset&&summer.sunset>'19:40'&&summer.sunset<'19:55')
  for(const invalid of ['','2025-02-29','2026-09-31','2026-13-01'])assert.throws(()=>visitWindow(invalid),RangeError)
})
test('all visitor photos have both local resolutions and author, license and source links',()=>{
  const src=fs.readFileSync('src/photo-index.js','utf8')
  const ids=new Set()
  for(const [,id,info] of src.matchAll(/^\s+(\d+):\{thumb:t\d+, (.+)\},?$/gm)){
    const p=JSON.parse('{'+info+'}')
    ids.add(+id)
    assert.ok(p.license&&p.by&&p.w>=1000&&p.h>0,id)
    assert.match(p.url,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    assert.match(p.terms,/^https:\/\//)
    for(const folder of ['public/visits','research/photos']){
      const file=fs.readFileSync(folder+'/'+id+'.jpg')
      assert.equal(file.readUInt16BE(0),0xffd8)
      assert.equal(file.readUInt16BE(file.length-2),0xffd9)
    }
  }
  assert.equal(ids.size,50)
  assert.equal(fs.readdirSync('public/visits').filter(f=>f.endsWith('.jpg')).length,ids.size)
  assert.equal(stops.length,18)
  for(const s of stops)assert.ok(s.photos.length&&s.photos.every(id=>ids.has(id)),s.name)
  for(const t of routes)assert.ok(ids.has(t.photo))
})
