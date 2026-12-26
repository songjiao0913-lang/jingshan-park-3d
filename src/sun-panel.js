import {icon} from './icons.js'
import {visitWindow,sunPosition} from './visit-time.js'
import {clamp} from './math.js'
import {validDate,validArrival} from './schedule.js'

const $=id=>document.getElementById(id)
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(-2))
const pad=n=>String(n).padStart(2,'0')
const clock=n=>pad(Math.floor(n/60))+':'+pad(n%60)

export function sunSettings(day,at){
  const w=visitWindow(day)
  const start=Math.max(minute(w.sunrise),minute(w.park[0])),end=Math.min(minute(w.sunset),minute(w.park[2]))
  const morning=start+60,noon=minute(w.noon),evening=minute(w.golden)
  const time=validArrival(at)?clamp(minute(at),start,end):evening
  return {start,end,morning,noon,evening,time}
}

export function solarPanel({light,nav,map,visitor,refresh}){
  const panel=$('sun-window')
  panel.innerHTML=`
    <div class="solar-head">
      <label for="sun-day">日照模拟</label>
      <input type="date" id="sun-day" aria-label="模拟日期" min="2000-01-01" max="2100-12-31" required>
      <button id="sun-fold" aria-label="收起日照模拟">${icon('close')}</button>
    </div>
    <div class="solar-status"><output for="sun-time" id="sun-clock"></output><span id="sun-direction"></span></div>
    <input type="range" id="sun-time" step="1" aria-label="模拟时刻，北京时间">
    <div class="solar-hours">
      <button data-hour="morning">早晨</button><button data-hour="noon">正午</button><button data-hour="evening">日落前</button>
      <button id="sun-vista" title="在万春亭向太阳方向眺望"></button>
    </div>
    <small id="sun-note">北京时间 · 模拟晴天，树木与远山会挡住太阳</small>`
  const date=$('sun-day'),slider=$('sun-time'),direction=$('sun-direction'),clockLabel=$('sun-clock')
  let settings,previousPlan=''
  const fold=()=>{panel.hidden=true}
  function render(){
    const time=clock(+slider.value)
    const pos=sunPosition(date.value,time)
    clockLabel.textContent=time
    direction.textContent='太阳在'+pos.bearing+' '+Math.round(pos.azimuth)+'° · 高度 '+Math.max(0,Math.round(pos.altitude))+'°'
    slider.setAttribute('aria-valuetext',time+'，'+direction.textContent)
    const fill=100*(slider.value-settings.start)/(settings.end-settings.start)
    slider.style.setProperty('--sun',fill+'%')
    for(const b of panel.querySelectorAll('[data-hour]'))
      b.setAttribute('aria-pressed',+slider.value===settings[b.dataset.hour])
    $('sun-vista').textContent='山顶望'+pos.bearing
    $('sun-note').textContent='北京时间 '+clock(settings.start)+'–'+clock(settings.end)+' · '+pos.season+'季晴天示意，受遮挡影响'
    light.simulate(pos);map.setSun(pos)
    if(nav.state().sunView)nav.lookAtSun(pos)
    else nav.invalidate()
    refresh()
  }
  function configure(at){
    const valid=date.validity.valid&&validDate(date.value)
    slider.disabled=!valid
    for(const b of panel.querySelectorAll('.solar-hours button'))b.disabled=!valid
    if(!valid){
      clockLabel.textContent='—';direction.textContent='请填写完整日期'
      return
    }
    settings=sunSettings(date.value,at)
    slider.min=settings.start;slider.max=settings.end
    slider.value=settings.time
    render()
  }
  function open(sunsetDate=null,instant=false){
    nav.stop()
    const {day,at}=visitor.lightingTime()
    const keep=!sunsetDate&&light.position&&previousPlan===day+at
    previousPlan=day+at
    date.value=sunsetDate||(keep?light.position.date:day)
    panel.hidden=false
    configure(sunsetDate?visitWindow(sunsetDate).golden:keep?light.position.time:at)
    if(sunsetDate&&!nav.state().sunView)nav.lookAtSun(light.position,instant)
  }
  date.onchange=()=>configure(clock(+slider.value))
  slider.oninput=render
  for(const b of panel.querySelectorAll('[data-hour]')){
    b.onclick=()=>{slider.value=settings[b.dataset.hour];render()}
  }
  $('sun-fold').onclick=fold
  $('sun-vista').onclick=()=>nav.lookAtSun(light.position)
  return {open,fold}
}
