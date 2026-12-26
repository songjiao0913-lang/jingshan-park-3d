import test from 'node:test'
import assert from 'node:assert/strict'
import {Color} from 'three'
import {sunPosition,visitWindow} from '../src/visit-time.js'
import {sunSettings} from '../src/sun-panel.js'
import {daylight} from '../src/daylight.js'
import {toSun,sunDome,solarLight} from '../src/solar-sky.js'

const winter='2026-12-21',summer='2026-06-21'
test('Beijing time aligns the noon shadow with the rotated geographic meridian',()=>{
  for(const [day,alt] of [[winter,26.65],[summer,73.52]]){
    const p=sunPosition(day,visitWindow(day).noon)
    assert.ok(Math.abs(p.azimuth-180)<.5)
    assert.ok(Math.abs(p.altitude-alt)<.25)
    const dir=toSun(solarLight(p,daylight[0]))
    assert.ok(Math.abs(dir.length()-1)<1e-7)
    assert.ok(Math.abs(dir.x/dir.z+.0387/.99925)<.01)
    assert.ok(dir.z>0&&dir.y>0)
  }
  assert.throws(()=>sunPosition('2026-02-29','10:15'),RangeError)
  assert.throws(()=>sunPosition(winter,'25:00'),RangeError)
  assert.throws(()=>sunPosition(winter,'10:30Z'),RangeError)
})
test('solar slider observes park opening, sunrise, sunset and seasonal changes in Beijing',()=>{
  const summerTimes=sunSettings(summer,'04:30'),winterTimes=sunSettings(winter,'20:34')
  assert.equal(summerTimes.start,360)
  assert.equal(summerTimes.start,summerTimes.time)
  assert.ok(winterTimes.start>7*60)
  assert.equal(winterTimes.end,winterTimes.time)
  assert.equal(sunSettings(winter,'').time,winterTimes.evening)
  assert.equal(sunSettings(winter,'12:34').time,754)
  for(const [day,season,heading] of [[winter,'冬','西南'],['2026-04-02','春','西'],[summer,'夏','西北'],['2026-10-03','秋','西']]){
    const w=visitWindow(day)
    const p=sunPosition(day,w.golden)
    assert.equal(p.season,season)
    assert.equal(p.bearing,heading)
    assert.ok(Math.abs(p.altitude-6)<.4)
    assert.ok(toSun(solarLight(p,daylight[0])).x<0)
    const early=sunPosition(day,'08:00')
    assert.equal(early.season,season)
    assert.ok(toSun(solarLight(early,daylight[0])).x>0)
  }
})
test('clear sky and directional light retain finite values from dawn to sunset',()=>{
  const shared={value:new Color(0xffffff)}
  const sky=sunDome(shared)
  assert.ok(sky.isSky)
  assert.equal(sky.material.uniforms.fogCol,shared)
  assert.match(sky.material.fragmentShader,/float disk=/)
  assert.match(sky.material.fragmentShader,/float ridge\(/)
  for(const day of [winter,summer]){
    const w=visitWindow(day)
    for(const time of [w.sunrise,'09:12',w.noon,w.golden,w.sunset]){
      for(const preset of daylight){
        const light=solarLight(sunPosition(day,time),preset)
        assert.ok(light.power>=0&&light.ambient>0&&light.ibl>0)
        assert.ok(Object.values(light).every(n=>n.isColor?n.toArray().every(Number.isFinite):Number.isFinite(n)))
      }
    }
  }
  sky.geometry.dispose();sky.material.dispose()
})
