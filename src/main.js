import {makePark} from './park.js'
import {atlas} from './atlas.js'
import {stops} from './stops.js'
import {icon} from './icons.js'
import {asset} from './asset.js'
import {solarPanel} from './sun-panel.js'
import {makeTrails,speeds} from './trails.js'
import {guide,credit} from './guide.js'
import {photos} from './photo-index.js'
import {looks} from './landmarks.js'
import './guide.css'

const $=id=>document.getElementById(id)
const panel=$('panel'),article=panel.querySelector('article')
const pad=i=>String(i).padStart(2,'0')
const all=stops.length
const params=new URLSearchParams(location.search)
function modeLink(lite){
  const url=new URL(location.href)
  if(lite)url.searchParams.set('lite','1')
  else url.searchParams.delete('lite')
  return url.href
}
$('quick-start').href=modeLink(true)
$('quick-start').hidden=params.has('lite')
let nav,map,timer,light,visitor,weathers,solar,weatherIndex=0
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
function notify(msg){
  clearTimeout(timer)
  $('toast').textContent=msg;$('toast').hidden=false
  timer=setTimeout(()=>$('toast').hidden=true,3600)
}
function change({idx,mode,tour,journey,excursion,sunView}){
  $('rejoin').hidden=!excursion
  if(excursion)$('back-trip').innerHTML=icon('left')+'回到'+excursion.route.title+' · '+Math.round(excursion.distance)+' 米'
  const s=stops[idx],walking=mode==='walk'
  const number=journey?journey.index+(journey.movingBetween?2:1):idx+1,total=journey?journey.route.visits.length:all
  $('region').textContent=journey?journey.route.title+' · '+(journey.movingBetween?'前往':'')+'第 '+number+' 站':s.region
  $('lookouts').hidden=![0,1,15,16,17].includes(idx)
  $('about').querySelector('h1').textContent=journey?journey.subject.name:s.name
  $('eng').textContent=s.en
  $('eng').hidden=!!journey||!!sunView
  if(sunView){
    $('region').textContent='日照模拟 · 朝'+light.position.bearing
    $('about').querySelector('h1').textContent=idx===1?'万春亭南侧':s.region
  }
  $('photos').querySelector('img').src=photos[s.photos[0]].thumb
  $('photos').setAttribute('aria-label','看'+s.name+'实拍')
  $('number').innerHTML=pad(number)+'<i style="--progress:'+100*number/total+'%"></i><span>'+pad(total)+'</span>'
  $('walk').innerHTML=walking?icon('orbit')+'环绕':icon('walk')+'步行'
  $('walk').classList.toggle('active',walking)
  $('tour').innerHTML=tour?icon('pause')+'暂停':icon('play')+'巡游'
  $('tour').classList.toggle('active',tour)
  document.body.classList.toggle('walking',walking)
  document.body.classList.toggle('on-trip',!!journey)
  $('dock').hidden=!!journey
  $('journey').hidden=$('trail-hint').hidden=!journey
  $('prev').disabled=!!journey&&number===1
  $('next').disabled=!!journey?.done
  if(journey){
    $('trip-position').max=journey.route.distance
    $('play-trip').innerHTML=icon(journey.playing?'pause':journey.done?'reset':'play')
    $('play-trip').setAttribute('aria-label',journey.playing?'暂停路线':journey.done?'重新预览':'播放路线')
    $('pace').textContent=speeds[journey.speed]+' m/s'
  }
}
function progress(j){
  const ratio=j.distance/j.route.distance
  $('trip-position').value=j.distance
  $('trip-position').style.setProperty('--filled',100*ratio+'%')
  $('trip-position').setAttribute('aria-valuetext','已走 '+Math.round(j.distance)+' 米')
  const next=j.next?'距'+j.next.name+' '+Math.max(1,Math.round(j.next.d-j.distance))+' 米':'已到终点'
  if($('trail-hint').textContent!==j.hint)$('trail-hint').textContent=j.hint
  $('trip-map').innerHTML=icon('route')+next+'<small>'+Math.round(ratio*100)+'%</small>'
}
function clean(){document.body.classList.toggle('clean')}
function dialog(title,content,kind=''){
  nav?.stop();panel.className=kind
  article.innerHTML='<h2 id="panel-title">'+title+'</h2>'+content
  for(const a of article.querySelectorAll('a[href^="/licenses/"]')){
    const path=a.getAttribute('href')
    a.href=asset(path)
  }
  if(!panel.open)panel.showModal()
  panel.scrollTop=article.scrollTop=0
}
function openMap(){visitor.openMap()}
function manual(){
  dialog('漫游指南',`<dl>
    <dt>提前选路</dt><dd>打开「游览路线」，比较入口与耗时，点地图站点看分段，点相机看实拍。</dd>
    ${light?`<dt>沿路预览</dt><dd>拖动进度条选位置，点速度切换快慢。拖动画面可暂停环顾，点播放继续。</dd>
    <dt>日照模拟</dt><dd>点右上角天光菜单，选「日照模拟」。改日期和时刻查看光影和季节。小地图上的太阳标出方位，点「山顶望…」跟随太阳方向。另选固定天光可退出模拟。</dd>
    <dt>环绕观察</dt><dd>拖动旋转，滚轮或双指缩放。鼠标右键拖动平移。</dd>
    <dt>步行漫游</dt><dd>拖动转身，W A S D 或方向键行走，按住 Shift 加速。触屏使用左侧摇杆。</dd>
    <dt>切换景点</dt><dd>环绕时按 ← →，或按 M 选择地图上的景点。</dd>
    <dt>视角与界面</dt><dd>R 复位，H 隐藏或显示界面，L 对比光影，Esc 退出步行或巡游。</dd>`:`<dt>图文游览</dt><dd>打开「逐站看实拍」，按路线切换站点。点照片放大，再次点击还原。点「山顶四望」比较万春亭四面的景色。</dd>`}
  </dl><hr><small>本作默认呈现当代景山的秋日风貌。道路与建筑参考 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap 贡献者</a>，山体结合 <a href="/licenses/geodata.txt" target="_blank">Mapzen 高程</a> 和公开资料拟合。树木、部分台阶和远景为推定，未作测绘或通行校验。<br>天空与材质来自 <a href="/licenses/assets.txt" target="_blank">Poly Haven</a>，瓦作改编自 <a href="/licenses/vitrine.txt" target="_blank">Felix Yang 的 Vitrine</a>，渲染采用 <a href="/licenses/three.txt" target="_blank">Three.js</a>，太阳位置与日落估时采用 <a href="/licenses/suncalc.txt" target="_blank">SunCalc</a>。<br>也可切换到<a id="switch-mode">${light?'轻量图文版':'三维版'}</a>。</small>`)
  $('switch-mode').href=modeLink(!!light)
}
function weatherUI(){
  const {key,name}=weathers[weatherIndex]
  const pos=light.position
  $('weather').innerHTML=(pos?icon('afternoon')+pos.time:icon(key)+name)+icon('down')
  $('weather').title=pos?pos.date+' '+pos.time+' 北京时间 · 日照模拟':'天光与日照模拟'
  $('lights').innerHTML=weathers.map((w,i)=>'<button class="'+(!pos&&i===weatherIndex?'selected':'')+'">'+icon(w.key)+w.name+(!pos&&i===weatherIndex?icon('check'):'')+'</button>').join('')+
    '<button id="solar-open" class="'+(pos?'selected':'')+'" aria-controls="sun-window">'+icon('clock')+'日照模拟'+icon('right')+'</button>'
  if(light.supported)$('lights').insertAdjacentHTML('beforeend',
    '<button class="realism" role="switch" aria-checked="'+light.natural+'">写实光影<i></i></button>')
}
function toggleLight(){
  if(!light.supported){notify('当前设备使用标准光影');return}
  light.toggle();weatherUI();nav.invalidate();menu(false)
  notify(light.natural?'写实光影':'标准光影')
}
function menu(open){
  if(open)solar.fold()
  $('weather').setAttribute('aria-expanded',String(open))
  $('lights').hidden=!open
}
function wire(light){
  $('home').onclick=()=>nav.go(0)
  function step(n){
    const {idx,journey}=nav.state()
    if(journey)nav.visit(journey.index+(n<0&&journey.movingBetween?0:n))
    else nav.go(idx+n)
  }
  $('prev').onclick=()=>step(-1)
  $('next').onclick=()=>step(1)
  $('tips').onclick=visitor.tips
  $('lookouts').onclick=visitor.summit
  $('routes').onclick=()=>visitor.routePlan()
  $('photos').onclick=()=>visitor.gallery()
  $('play-trip').onclick=nav.play
  $('trip-map').onclick=openMap
  $('pace').onclick=nav.pace
  $('end-trip').onclick=()=>nav.go(nav.state().idx)
  $('trip-position').oninput=e=>nav.seek(+e.target.value)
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
  $('about').onclick=visitor.about
  if(!light)return
  solar=solarPanel({light,nav,map,visitor,refresh:weatherUI})
  $('back-trip').onclick=nav.rejoin
  $('drop-trip').onclick=nav.dismiss
  $('weather').onclick=()=>menu($('lights').hidden)
  document.addEventListener('pointerdown',e=>{
    if($('weather-wrap').contains(e.target))return
    menu(false)
    if(e.target!==$('world'))solar.fold()
  })
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'){menu(false);solar.fold()}
    if(e.code==='KeyL'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!panel.open)toggleLight()
  })
  $('lights').onclick=async e=>{
    if(e.target.closest('.realism'))return toggleLight()
    if(e.target.closest('#solar-open')){menu(false);solar.open();return}
    const i=Array.from($('lights').children).indexOf(e.target.closest('button'))
    if(i<0)return
    menu(false)
    try{
      if(await light.change(i)){
        weatherIndex=i;map.setSun(null);nav.releaseSun();weatherUI();nav.invalidate()
      }
    }
    catch{notify('未能载入天空，已保留原光照')}
  }
  weatherUI()
}
function photoOnly(){
  light=null
  document.body.classList.add('lite')
  const label=document.createElement('div')
  label.className='photo-only'
  document.body.append(label)
  let idx=0
  const state=()=>({idx,mode:'photos',tour:false})
  function go(i){
    idx=(i+stops.length)%stops.length;change(state())
    const id=stops[idx].photos[0]
    document.body.style.backgroundImage='url("'+asset('/visits/'+id+'.jpg')+'")'
    label.innerHTML='实拍 · '+credit(id)+'　<a>三维版</a>'
    label.lastElementChild.href=modeLink(false)
    const s=stops[idx],[x,z]=s.pin??[s.aim[0],s.aim[2]]
    map.refresh(idx,x,z,0)
  }
  nav={go,state,stop(){}}
  go(0);document.body.dataset.ready='true'
}
async function boot(){
  const response=await fetch(asset('/data/park.json'))
  if(!response.ok)throw new Error('Park map '+response.status)
  const park=makePark(await response.json()),routes=makeTrails(park)
  map=atlas(park,$('radar'))
  // Route links open the map as soon as the road data arrives. Loading the
  // renderer, geometry and HDR sky must not gate the itinerary or photo guide.
  $('close').onclick=()=>panel.close()
  panel.onclick=e=>{if(e.target===panel)panel.close()}
  visitor=guide({panel,dialog,map,routes,lite:params.has('lite')})
  const shared=routes.find(r=>r.id===params.get('route'))
  if(shared)visitor.routePlan(params.get('court')==='outside'&&shared.outside?shared.outside:shared)
  if(params.has('lite'))photoOnly()
  else try{
    const {loadWorld}=await import('./world.js')
    const world=await loadWorld($('world'),park,map,{clean,change,notify,openMap,progress})
    nav=world.nav;light=world.light;weathers=world.weathers
    if(import.meta.env.DEV&&params.has('inspect'))window.parkView={...world,park,routes}
  }
  catch(e){
    console.warn('3D unavailable',e)
    photoOnly()
    notify('三维暂不可用，已切换到实拍和路线地图')
  }
  wire(light)
  visitor.connect(nav,!light,solar?.open)
  const look=looks.get(params.get('look'))
  if(!shared&&look!==undefined)visitor.gallery(look,0,visitor.summit,null,true)
  else if(!shared&&params.get('sun')==='evening'){
    if(light)solar.open(visitor.lightingTime().day,true)
    else visitor.gallery(16)
  }
}
boot().catch(err=>{
  console.error(err)
  $('loading').querySelector('p').innerHTML='地图未能载入。<a href="">重新加载</a>'
})
