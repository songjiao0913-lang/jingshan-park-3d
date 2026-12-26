import * as T from 'three'
import {makePark} from './park.js'
import {terrain,surroundings} from './landscape.js'
import {forest} from './forest.js'
import {architecture} from './architecture.js'
import {palette,lighting,weathers} from './weather.js'
import {atlas} from './atlas.js'
import {stops} from './stops.js'
import {icon} from './icons.js'
import {navigation} from './navigation.js'
import {asset} from './asset.js'

const $=id=>document.getElementById(id)
const panel=$('panel'),article=panel.querySelector('article')
const pad=i=>String(i).padStart(2,'0')
const all=stops.length
let nav,map,timer,weatherIndex=0
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
function notify(msg){
  clearTimeout(timer)
  $('toast').textContent=msg;$('toast').hidden=false
  timer=setTimeout(()=>$('toast').hidden=true,3600)
}
function change({idx,mode,tour}){
  const s=stops[idx],walking=mode==='walk'
  $('region').textContent=s.region
  $('about').querySelector('h1').textContent=s.name
  $('eng').textContent=s.en
  $('number').innerHTML=pad(idx+1)+'<i style="--progress:'+100*(idx+1)/all+'%"></i><span>'+pad(all)+'</span>'
  $('walk').innerHTML=walking?icon('orbit')+'返回环绕':icon('walk')+'步行漫游'
  $('walk').classList.toggle('active',walking)
  $('tour').innerHTML=tour?icon('pause')+'暂停巡游':icon('play')+'自动巡游'
  $('tour').classList.toggle('active',tour)
  document.body.classList.toggle('walking',walking)
}
function clean(){document.body.classList.toggle('clean')}
function dialog(title,content,wide=false){
  nav.stop();panel.classList.toggle('map-panel',wide)
  article.innerHTML='<h2>'+title+'</h2>'+content
  if(globalThis.jingshanFiles)for(const a of article.querySelectorAll('a[href^="/licenses/"]')){
    const path=a.getAttribute('href')
    a.href=asset(path);a.download=path.split('/').pop();a.removeAttribute('target')
  }
  panel.showModal()
}
function openMap(){
  const idx=nav.state().idx
  dialog('游览地图','<div class="atlas"><canvas width="750" height="900" aria-label="景山公园游览图" id="map-view"></canvas><div id="locations">'+
    stops.map((s,i)=>'<button class="'+(idx===i?'current':'')+'"><small>'+pad(i+1)+'</small>'+s.name+'</button>').join('')+
    '</div></div><small>点击地图或地名切换视角 · 路线仅供虚拟游览</small>',true)
  const fly=i=>{panel.close();nav.go(i)}
  map.expanded($('map-view'),fly)
  Array.from($('locations').children).forEach((b,i)=>b.onclick=()=>fly(i))
}
function manual(){
  dialog('漫游指南',`<dl>
    <dt>环绕观察</dt><dd>拖动旋转，滚轮或双指缩放。鼠标右键拖动平移。</dd>
    <dt>步行漫游</dt><dd>拖动转身，W A S D 或方向键行走，按住 Shift 加速。触屏使用左侧摇杆。</dd>
    <dt>切换景点</dt><dd>环绕时按 ← →，或按 M 选择地图上的景点。</dd>
    <dt>视角与界面</dt><dd>R 复位，H 隐藏或显示界面，Esc 退出步行或巡游。</dd>
  </dl><hr><small>本作再现当代景山的秋日风貌。道路与建筑参考 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap 贡献者</a>，山体结合 <a href="/licenses/geodata.txt" target="_blank">Mapzen 高程</a> 和公开资料拟合。树木、部分台阶和远景为推定，未作测绘或通行校验。<br>天空与材质来自 <a href="/licenses/assets.txt" target="_blank">Poly Haven</a>，瓦作改编自 <a href="/licenses/vitrine.txt" target="_blank">Felix Yang 的 Vitrine</a>，渲染采用 <a href="/licenses/three.txt" target="_blank">Three.js</a>。</small>`)
}
function weatherUI(){
  const {key,name}=weathers[weatherIndex]
  $('weather').innerHTML=icon(key)+name+icon('down')
  $('lights').innerHTML=weathers.map((w,i)=>'<button class="'+(i===weatherIndex?'selected':'')+'">'+icon(w.key)+w.name+(i===weatherIndex?icon('check'):'')+'</button>').join('')
}
function menu(open){
  $('weather').setAttribute('aria-expanded',String(open))
  $('lights').hidden=!open
}
function wire(light){
  $('home').onclick=()=>nav.go(0)
  $('prev').onclick=()=>nav.go(nav.state().idx-1)
  $('next').onclick=()=>nav.go(nav.state().idx+1)
  $('show').onclick=$('hide').onclick=clean
  $('full').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
      else clean()
    }catch{notify('当前窗口不支持全屏，可按 H 隐藏界面')}
  }
  document.onfullscreenchange=()=>{
    $('full').innerHTML=icon(document.fullscreenElement?'exit':'full')
    $('full').setAttribute('aria-label',document.fullscreenElement?'退出全屏':'全屏')
  }
  $('tour').onclick=nav.toggleTour
  $('walk').onclick=nav.toggleWalk
  $('reset').onclick=nav.reset
  $('manual').onclick=manual
  $('map').onclick=$('minimap').onclick=openMap
  $('close').onclick=()=>panel.close()
  panel.onclick=e=>{if(e.target===panel)panel.close()}
  $('about').onclick=()=>{
    const s=stops[nav.state().idx]
    dialog(s.name,'<small>'+s.region+'　·　'+s.en+'</small><p>'+s.text+'</p><button id="visit" class="start">'+icon('walk')+'从这里步行</button>')
    $('visit').onclick=()=>{panel.close();nav.go(nav.state().idx,true)}
  }
  $('weather').onclick=()=>menu($('lights').hidden)
  document.addEventListener('pointerdown',e=>{if(!$('weather-wrap').contains(e.target))menu(false)})
  window.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
  $('lights').onclick=async e=>{
    const i=Array.from($('lights').children).indexOf(e.target.closest('button'))
    if(i<0)return
    menu(false)
    try{if(await light.change(i)){weatherIndex=i;weatherUI();nav.invalidate()}}
    catch{notify('未能载入天空，已保留原光照')}
  }
  weatherUI()
}
async function boot(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,innerWidth/innerHeight,.12,7000)
  const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
  const light=lighting(scene,renderer,innerWidth<680)
  const [mat,data]=await Promise.all([palette(),fetch(asset('/data/park.json')).then(r=>r.json()),light.change(0)])
  const park=makePark(data)
  terrain(scene,park,mat)
  surroundings(scene,park,mat)
  const update=architecture(scene,park,mat)
  forest(scene,park,mat)
  map=atlas(park,$('radar'))
  nav=navigation(renderer,scene,camera,park,light,update,map,{clean,change,notify,openMap})
  wire(light)
  $('world').addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;nav.invalidate()})
  if(import.meta.env.DEV&&location.search.includes('inspect'))window.parkView={renderer,scene,camera,nav,light,park}
}
boot().catch(err=>{
  console.error(err)
  $('loading').querySelector('p').textContent='载入失败，请检查 WebGL 2 支持和本地服务后刷新。'
})
