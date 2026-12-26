import assert from 'node:assert/strict'
import test from 'node:test'
import {landmarks,looks} from '../src/landmarks.js'
import {stops} from '../src/stops.js'

test('every summit and compass plate carries identified details in full-image coordinates',()=>{
  assert.deepEqual([...looks.keys()],['south','west','north','east','peak'])
  for(const i of [...looks.values(),8]){
    for(const id of stops[i].photos){
      const marks=landmarks[id]
      assert.ok(marks?.length>=2,'missing keys on '+id)
      assert.equal(new Set(marks.map(m=>m.name)).size,marks.length)
      for(const {name,x,y,note} of marks){
        assert.ok(x>0&&x<1&&y>0&&y<1,id+' '+name)
        assert.ok(note?.length>=10,id+' '+name)
      }
    }
  }
  for(const key of Object.keys(landmarks)){
    assert.ok(stops.some(s=>s.photos.includes(+key)),'unreachable '+key)
  }
})

test('landmarks follow the direction of each photograph and the date of the skyline',()=>{
  const names=key=>landmarks[stops[looks.get(key)].photos[0]].map(m=>m.name)
  assert.ok(names('south').includes('神武门'))
  assert.ok(names('north').includes('鼓楼'))
  assert.ok(names('west').includes('北海白塔'))
  assert.ok(names('peak').includes('万春亭匾额'))
  assert.deepEqual(names('east'),['国贸大厦A座','央视总部大楼'])
  assert.match(landmarks[152097010][0].note,/2015/)
  const y=(id,key)=>landmarks[id].find(m=>m.name===key).y
  assert.ok(y(163212345,'宫城中轴')<y(163212345,'神武门'))
  assert.ok(y(136100905,'鼓楼')<y(136100905,'寿皇殿'))
  assert.ok(y(136100905,'寿皇殿')<y(136100905,'寿皇门'))
  assert.ok(y(52509836,'万春亭')<y(52509836,'绮望楼'))
})
