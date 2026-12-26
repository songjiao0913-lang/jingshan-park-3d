import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {makePark} from '../src/park.js'
import {makeTrails} from '../src/trails.js'
import {schedule,sunsetStart,validDate,validArrival} from '../src/schedule.js'
const [axis,ridge,garden,grand]=makeTrails(makePark(JSON.parse(fs.readFileSync('public/data/park.json'))))
const winter='2026-12-27',summer='2026-06-21'

test('invalid link data and out-of-hours arrivals never produce an itinerary',()=>{
  for(const s of [null,'<b>7:00</b>','9:05','24:00','10:60','23:00:00'])assert.ok(!validArrival(s))
  for(const s of [null,'2026-02-29','2200-03-04','<b>2026-01-01</b>'])assert.ok(!validDate(s))
  assert.ok(validDate('2028-02-29')&&validArrival('09:15'))
  assert.equal(schedule(axis,winter,''),null)
  for(const [date,start] of [[winter,'06:29'],[winter,'19:30'],[summer,'05:59'],[summer,'20:30']]){
    const plan=schedule(axis,date,start)
    assert.equal(plan.blocked,true)
    assert.equal(plan.exit,undefined)
  }
  assert.equal(schedule(axis,winter,'06:30').exit,'07:00–07:20')
  assert.equal(schedule(grand,summer,'20:29').exit,'21:49–22:29')
  assert.match(schedule(grand,summer,'20:29').notices.join(),/闭园/)
})
test('waiting for sunset delays every leg after the summit, even on a shortened route',()=>{
  for(const date of [winter,summer]){
    for(const route of [axis,ridge,grand,grand.outside]){
      const start=sunsetStart(route,date)
      const a=schedule(route,date,start),b=schedule(route,date,start,true)
      assert.ok(a.peak.split('–')[1]<a.golden)
      assert.equal(a.peak,b.peak)
      assert.equal(a.wait,false)
      assert.equal(b.wait,true)
      assert.ok(b.exit>a.exit&&b.exit>b.sunset)
      assert.equal(b.intervals.length,route.visits.length)
      assert.equal(b.intervals[0],start)
      assert.equal(b.intervals.at(-1),b.exit)
      assert.equal(b.notices.some(s=>s.includes('寿皇殿')),route===grand)
    }
  }
  assert.equal(sunsetStart(garden,winter),null)
  assert.ok(!schedule(garden,winter,'14:00',true).wait)
  assert.match(schedule(axis,winter,'18:00').notices.join(),/日落/)
})
test('court notices follow time, weekday and the chosen itinerary',()=>{
  assert.match(schedule(garden,winter,'06:30').notices.join(),/尚未开放/)
  assert.match(schedule(garden,winter,'16:25').notices.join(),/只看院外/)
  assert.match(schedule(garden,'2026-12-21','10:00').notices.join(),/周一/)
  assert.deepEqual(schedule(garden,winter,'10:00').notices,[])
  const outside=schedule(garden.outside,'2026-12-21','16:25')
  assert.deepEqual(outside.notices,[])
  assert.equal(outside.court,null)
  assert.equal(outside.exit,'16:45–17:00')
})
