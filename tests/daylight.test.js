import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {daylight,diffuseSky,heritageMaterial,lakeMaterial} from '../src/daylight.js'
import {Batch} from '../src/mesh.js'

test('HDR lighting probe caps the solar disc without clipping the sky or tint',()=>{
  const pixels=new Uint16Array([20,8,2,1,.3,.56,1.3,1].map(T.DataUtils.toHalfFloat))
  const source=new T.DataTexture(pixels,2,1,T.RGBAFormat,T.HalfFloatType)
  source.flipY=true
  const probe=diffuseSky(source,false)
  const hdr=Array.from(probe.image.data,T.DataUtils.fromHalfFloat)
  assert.deepEqual(hdr.slice(0,4),[5,2,.5,1])
  assert.deepEqual(hdr.slice(4),Array.from(pixels.slice(4),T.DataUtils.fromHalfFloat))
  assert.equal(T.DataUtils.fromHalfFloat(pixels[0]),20)
  assert.equal(probe.mapping,T.EquirectangularReflectionMapping)
  assert.equal(probe.colorSpace,T.LinearSRGBColorSpace)
  assert.ok(probe.flipY)
  probe.dispose()
  source.dispose()
})
test('coatings preserve different reflectance and ambient visibility in a single draw',()=>{
  const b=new Batch(),mat=new T.MeshBasicMaterial()
  mat.userData.surface=true
  b.box(0,0,0,1,1,1,0xb3aca0)
  const split=b.count
  b.box(2,0,0,1,1,1,0x6583ad)
  b.coat(split,.28,.83)
  const geo=b.finish(new T.Scene(),mat).geometry
  const attribute=geo.getAttribute('surface')
  assert.ok(attribute.normalized)
  assert.equal(attribute.count,geo.getAttribute('position').count)
  assert.ok(attribute.getX(0)>.8)
  assert.ok(Math.abs(attribute.getX(split)-.28)<.003)
  assert.ok(Math.abs(attribute.getY(split)-.83)<.003)
  assert.equal(b.count,0)
  geo.dispose();mat.dispose()
})
test('the three sky presets and non-metallic finishes use finite lighting parameters',()=>{
  assert.equal(daylight.length,3)
  for(const w of daylight){
    assert.ok(Object.values(w).every(Number.isFinite))
    assert.ok(w.ibl>0&&w.power>0&&w.fog>0&&w.brightness>0&&w.u>0&&w.u<1)
  }
  for(const mat of [heritageMaterial(null),lakeMaterial()]){
    assert.ok(mat.isMeshStandardMaterial)
    assert.equal(mat.metalness,0)
    mat.dispose()
  }
})
