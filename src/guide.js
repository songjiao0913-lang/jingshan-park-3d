import {stops} from './stops.js'
import {photos} from './photo-index.js'
import {formatDistance,timeText,sources,enRoute} from './trails.js'
import {elevation} from './visitor-map.js'
import {routeCard} from './route-card.js'
import {asset} from './asset.js'
import {icon} from './icons.js'
import {beijingDate,visitWindow} from './visit-time.js'
import {schedule,sunsetStart,validDate,validArrival} from './schedule.js'

const $=id=>document.getElementById(id)
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const external=(url,label)=>`<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`
export const credit=id=>{
  const p=photos[id]
  return `${external(p.url,p.by)} · ${p.year} · ${external(p.terms,p.license)}`
}
const captions={
  52509233:'景山门入口',52509234:'隔街看南门',52509836:'从楼前看绮望楼与万春亭',
  136100890:'从石阶仰望万春亭',136100906:'檐角与琉璃栏墙',136100952:'彩画细部',
  144863053:'古槐与碑刻',110706653:'两通纪念碑',127710703:'观德门外',
  200420056:'寿皇殿牌楼',200420058:'院门',200420060:'寿皇门',200420960:'寿皇殿正殿',
  200420958:'正殿门窗与彩画',184847972:'山右里门匾额',184847993:'山左里门匾额',
  52793512:'雪后门楼',108885057:'北海琼华岛白塔',108888813:'早年的北中轴线',
  52508288:'东侧城市天际线',32808318:'越过寿皇殿北望',108885234:'从树间看白塔',
  52793400:'神武门回望景山',47515929:'园内林荫草地',163212345:'沿中轴线看故宫',
  85662464:'雪后故宫',53513267:'南望故宫长卷',32854918:'从中峰看神武门与宫城',100995264:'故宫屋脊',
  52508200:'林间石阶上的辑芳亭',52508203:'通往富览亭的林间小径',52508222:'通往万春亭的石阶',
  52508295:'观妙亭前的石阶',52508300:'从山路望周赏亭',136100886:'景山公园南门正面',
  62206948:'山间石阶与扶手',62206945:'树荫下的园路',52509227:'园内的林荫路',
  2949978:'山脚园路',4653473:'秋日园景',53375811:'雪后山道与护墙',19989908:'冬日的故宫',52508236:'万春亭向西眺望北海白塔',
  136100905:'山北的寿皇殿院落',152097010:'东侧天际线',96070565:'旧影 · 琼华岛和北海'
}
const pathPhotos={
  climb:{name:'登山路况',photos:[62206948,52508300,52508295,53375811,62206945],
    text:'登山段会遇到连续石阶、折返和较窄的路面。下雪或雨后要留心湿滑。照片来自园内不同路段和年份，仅作路况参考。'},
  level:{name:'山脚园路',photos:[52509227,2949978,62206945,4653473],
    text:'山脚有较宽的林荫路，进入院落仍可能遇到门槛与台阶。照片来自园内不同路段和年份，尚未核实全程无障碍。'}
}
const compass=[0,1,16,15,17]
const direction={0:'万春亭',1:'南望',16:'西望',15:'北眺',17:'东望'}
const txt=(name,number)=>name+String(number).padStart(2,'0')
function timing(plan){
  if(!plan)return ''
  const summary=plan.blocked?'':[
    plan.peak?'登顶 '+plan.peak:'',
    plan.wait?'山顶等到 '+plan.sunset+' 日落':'',
    plan.court?'到牌楼 '+plan.court:'',
    '离园 '+plan.exit
  ].filter(Boolean)
  return (summary?'<div class="arrivals">'+summary.map(item=>'<span>'+item+'</span>').join('')+'</div>':'')+
    plan.notices.map(s=>'<small class="time-warning">'+s+'</small>').join('')
}

export function guide({panel,dialog,map,routes,lite=false}){
  const params=new URLSearchParams(location.search)
  let selected=routes[0],stamp=0,nav,queued,openSun
  let visitDate=validDate(params.get('date'))?params.get('date'):beijingDate()
  let arrival=validArrival(params.get('at'))?params.get('at'):''
  let sunset=params.get('sunset')==='1'&&!!arrival
  const close=()=>panel.close()
  // Keep an early click tied to this exact button and station. A second tap,
  // changing the selection or moving to a new panel cancels the pending play.
  function defer(button){
    if(nav)return false
    if(queued?.button===button){
      button.innerHTML=queued.label
      queued=null
    }else{
      queued={button,label:button.innerHTML}
      button.innerHTML=icon('close')+'载入中，取消'
    }
    return true
  }
  function connect(n,photoMode,evening){
    nav=n;lite=photoMode;openSun=evening
    const button=queued?.button
    queued=null
    if(!panel.open)return
    if($('preview-evening'))$('preview-evening').hidden=lite
    if(lite){
      if($('go-plan'))$('go-plan').innerHTML=icon('play')+'逐站看实拍'
      if($('photo-trip-go'))$('photo-trip-go').hidden=true
    }
    if(button?.isConnected&&!button.hidden)button.click()
  }
  function fly(i,walk=false){close();(nav.explore??nav.go)(i,walk)}
  function routePlan(route=selected,station,scroll=0){
    selected=route
    const full=routes.find(t=>t.id===route.id)
    const journey=nav?.state().journey??nav?.state().excursion
    const active=journey?.route===route
    let chosen=station??(active?journey.index:0)
    const plan=schedule(route,visitDate,arrival,sunset)
    const title=active?(journey.done?'重新预览':'继续预览'):'开始预览'
    const q=++stamp
    dialog('游览路线',`
      <div class="itinerary-tabs" role="group" aria-label="选择游览路线">
        ${routes.map(t=>`<button data-trail="${t.id}" aria-pressed="${route.id===t.id}">${t.title}<span>${(t.id===route.id?route:t).mins.join('–')} 分</span></button>`).join('')}
      </div>
      <div class="itinerary">
        <div class="map-block">
          <canvas id="plan-map" aria-label="${route.title}路线示意图，点数字或地名选择站点"></canvas>
          <div class="stop-photos"><button id="stop-photo"></button><button id="path-photo">${icon('walk')}看路况</button></div>
          <small>实线为地图道路，虚线为推定连接。路线仅供行前参考。</small>
        </div>
        <div class="plan-detail">
          <div class="route-picture">
            <img src="${photos[route.photo].thumb}" alt="${route.title}沿途实拍">
            <h3>${route.entry}门 ${icon('arrow')} ${route.exit}门</h3>
            <small>${credit(route.photo)}</small>
          </div>
          <div class="plan-meta">
            <span class="gates">${route.entry}门 ${icon('arrow')} ${route.exit}门</span>
            <span>${icon('route')}约 ${formatDistance(route.distance)}</span><span>${icon('clock')}${timeText(route)}</span>
          </div>
          <p class="plan-summary">${route.summary}${route.detail}</p>
          <div class="visit-estimate">
            <button id="plan-time">${icon('clock')}${plan?visitDate+'　'+arrival+' 入园 · 修改':'设置入园时间，估算各站到达时间'}${icon('right')}</button>
            ${timing(plan)}
          </div>
          ${full.outside?`<div class="court-option"><label><input type="checkbox" id="outside" ${route.skipCourt?'checked':''}> 只看院外</label><span>${visitWindow(visitDate).weekday===1?'周一通常闭院，节假日除外':'寿皇殿闭院时可选'}</span></div>`:''}
          <div class="elevation">
            <small>${route.grade}</small><small>${route.top>5?'最高处约 43 米':'山脚缓行'} · 相对高度</small>
            ${elevation(route)}
          </div>
          <ol class="plan-stops" aria-label="沿途停靠点">${route.visits.map((s,i)=>`<li>
            <button data-visit="${i}"><em>${i+1}</em>${s.name}<span>${i===0?'起点':i===route.visits.length-1?'终点':formatDistance(s.d)}</span></button>
            <button data-plate="${i}" title="看${s.name}实拍" aria-label="看${s.name}实拍">${icon('camera')}</button>
            <small>${plan?.intervals?'预计 '+plan.intervals[i]+'。':''}${i?'上一站到这里约 '+formatDistance(s.d-route.visits[i-1].d)+'。':''}${s.tip}</small>
          </li>`).join('')}</ol>
          <small class="journey-note">路程按模型平面估算，时长含短暂停留，不含排队或等日落。${route.id==='garden'?'未核实全程无障碍。':''}${external(sources[route.source],'参考线路')}</small>
        </div>
      </div>
      <div class="plan-actions">
        <button id="copy-plan" class="plain">${icon('link')}复制路线</button>
        <button id="save-plan" class="plain" aria-label="保存路线图">${icon('save')}存图</button>
        <button id="go-plan" class="primary">${icon('play')}${title}</button>
      </div>`,'planner')
    const canvas=$('plan-map')
    function choose(i){
      queued=null
      chosen=i
      const live=active&&i===journey.index
      map.expanded(canvas,route,i,choose,live?journey.distance:null)
      panel.querySelectorAll('[data-visit]').forEach((b,k)=>b.setAttribute('aria-current',String(i===k)))
      const station=route.visits[i]
      $('stop-photo').innerHTML=icon('camera')+'第 '+(i+1)+' 站 · '+station.name+'实拍'+icon('right')
      $('go-plan').innerHTML=icon('play')+(lite?'逐站看实拍':live?title:i===0?'开始预览':i===route.visits.length-1?'查看终点':'从第 '+(i+1)+' 站预览')
    }
    choose(chosen)
    const article=panel.querySelector('article')
    article.scrollTop=scroll
    function openPhoto(index){
      const previous=article.scrollTop
      photoTrip(route,index,previous)
    }
    $('stop-photo').onclick=()=>openPhoto(chosen)
    $('plan-time').onclick=()=>{
      const scroll=article.scrollTop
      tips(()=>routePlan(route,chosen,scroll))
    }
    $('path-photo').onclick=()=>{
      const previous=article.scrollTop
      gallery(route.id==='garden'?'level':'climb',0,()=>routePlan(route,chosen,previous))
    }
    if(full.outside)$('outside').onchange=()=>{
      const other=$('outside').checked?full.outside:full
      const corresponding=other.visits.findIndex(v=>v.spot===route.visits[chosen].spot)
      routePlan(other,corresponding<0?other.visits.findIndex(v=>v.spot===14):corresponding,article.scrollTop)
    }
    for(const b of panel.querySelectorAll('[data-trail]'))b.onclick=()=>routePlan(routes.find(t=>t.id===b.dataset.trail))
    for(const b of panel.querySelectorAll('[data-visit]'))b.onclick=()=>choose(+b.dataset.visit)
    for(const b of panel.querySelectorAll('[data-plate]'))b.onclick=()=>openPhoto(+b.dataset.plate)
    $('go-plan').onclick=e=>{
      if(lite){photoTrip(route,chosen);return}
      if(defer(e.currentTarget))return
      close()
      if(active&&chosen===journey.index){
        nav.rejoin()
        if(!journey.playing)nav.play()
      }else nav.follow(route,chosen,!matchMedia('(prefers-reduced-motion: reduce)').matches)
    }
    function link(){
      const url=new URL(location.pathname,location.origin)
      url.searchParams.set('route',route.id)
      if(route.skipCourt)url.searchParams.set('court','outside')
      if(lite)url.searchParams.set('lite','1')
      if(arrival||visitDate!==beijingDate())url.searchParams.set('date',visitDate)
      if(arrival)url.searchParams.set('at',arrival)
      if(plan?.wait)url.searchParams.set('sunset','1')
      return url
    }
    $('save-plan').onclick=()=>{
      const y=article.scrollTop
      let png
      try{
        png=routeCard({map,route,plan,date:visitDate,url:link()})
        if(!png.startsWith('data:image/png'))throw new Error('PNG not supported')
      }catch{
        $('save-plan').textContent='存图失败'
        $('save-plan').title='设备未能生成长图，请复制路线或截屏'
        return
      }
      dialog('保存路线图',`<small>手机可长按图片保存，或点下方下载。图中二维码可打开这条路线。${plan?'选定的日期和入园时间也会随图分享。':''}</small>
        <img id="route-card" alt="${route.title} · ${route.visits.map(v=>v.name).join(' → ')}">
        <div class="plan-actions"><button id="back-card" class="plain">${icon('left')}返回路线</button>
          <a id="download-plan" class="primary">${icon('save')}下载图片</a>
        </div>`,'card-preview')
      $('route-card').src=png
      $('download-plan').href=png
      $('download-plan').download='景山公园-'+route.title+(route.skipCourt?'-只看院外':'')+(plan?'-'+visitDate:'')+'.png'
      $('back-card').onclick=()=>routePlan(route,chosen,y)
    }
    $('copy-plan').onclick=async()=>{
      const url=link()
      const hourly=plan?'\n'+visitDate+' '+arrival+' 入园'+(plan.wait?'，在万春亭等到 '+plan.sunset+' 日落':'')+
        (plan.exit?'，预计 '+plan.exit+' 离园':'')+plan.notices.map(s=>'\n'+s).join(''):''
      const text=`景山公园 · ${route.title}${route.skipCourt?'（只看院外）':''}  约${formatDistance(route.distance)}，${plan?.wait?'不含等日落约':'预计'}${timeText(route)}${hourly}\n${route.visits.map(s=>s.name).join(' → ')}\n${url.href}`
      try{
        await navigator.clipboard.writeText(text)
        if(stamp===q&&$('copy-plan'))$('copy-plan').innerHTML=icon('check')+'已复制'
      }catch{
        if(stamp!==q||!$('copy-plan'))return
        const a=document.createElement('textarea')
        a.value=text;a.readOnly=true;a.className='copy-fallback';a.setAttribute('aria-label','选择并复制路线')
        $('copy-plan').replaceWith(a);a.select()
      }
    }
  }
  function photoTrip(route,index,scroll=0){
    gallery(route.visits[index].spot,0,()=>routePlan(route,index,scroll),{route,index})
  }
  function summit(){
    dialog('山顶四望',`<div class="lookout-grid">
      ${[1,16,15,17].map(i=>{
        const s=stops[i],id=s.photos[0]
        return `<div><button data-vista="${i}" class="vista"><img alt="" src="${photos[id].thumb}"><span>${s.name}${icon('arrow')}</span></button>
          <button data-picture="${i}" aria-label="看${s.name}实拍">${icon('camera')} 实拍</button>
          <small>${credit(id)}</small></div>`
      }).join('')}
    </div><small class="lookout-note">在万春亭四周换个方向。点画面${lite?'打开实拍':'转到三维视角，点相机放大实拍'}。实拍年份和天气不同。</small>
    <button id="to-peak" class="start">${icon('mountain')}回到万春亭</button>`,'lookout')
    for(const b of panel.querySelectorAll('[data-vista]'))b.onclick=()=>lite?gallery(+b.dataset.vista,0,summit):fly(+b.dataset.vista)
    for(const b of panel.querySelectorAll('[data-picture]'))b.onclick=()=>gallery(+b.dataset.picture,0,summit)
    $('to-peak').onclick=()=>fly(0)
  }

  function gallery(spot=nav.state().idx,page=0,back=null,trip=null){
    ++stamp
    const road=pathPhotos[spot]
    const s=road??stops[spot],list=s.photos
    const id=list[page],p=photos[id]
    const rotate=()=>list.length>1?`<div class="photo-siblings">
        <button id="shot-prev" aria-label="上一张">${icon('left')}</button>
        <span>${page+1} / ${list.length}</span>
        <button id="shot-next" aria-label="下一张">${icon('right')}</button>
      </div>`:''
    const controls=compass.includes(spot)||spot===0?
      `<div class="compass-tabs">${compass.map(i=>`<button data-look="${i}" aria-pressed="${i===spot}">${direction[i]}</button>`).join('')}</div>`:''
    const bottom=trip?
      `<div class="trip-photos">
        <button id="back-plan">${icon('route')}路线</button>
        <button id="trip-back" ${trip.index?'':'disabled'}>上一站</button>
        <span>${trip.index+1} / ${trip.route.visits.length}</span>
        <button id="trip-next">${trip.index===trip.route.visits.length-1?'回到路线':'下一站'}${icon('right')}</button>
       </div>`:
      `<div class="photo-actions">
        <button id="photo-back">${icon(back?'left':'route')}${back===summit?'山顶四望':back?'返回路线':'选条路线'}</button>
        ${road?'':`<button id="photo-go" class="primary">${icon(lite?'map':'orbit')}${lite?'查看地图':'到这里看三维'}</button>`}
      </div>`
    const station=trip?.route.visits[trip.index],next=trip?.route.visits[trip.index+1]
    const tip=next?enRoute(station,next,station.d):station?.tip
    const title=spot===5?'观德门外':s.name
    const description=spot===5?'实拍取自观德门外，预览路线沿院外小路走。里面是观德殿院落，入内参观请先核对当天开放安排。':s.text
    dialog(title+' · 实拍',`${controls}
      <div class="lightbox">
        <div class="photo-scroll" id="photo-scroll" tabindex="0"><img width="${p.w}" height="${p.h}" src="${asset('/visits/'+id+'.jpg')}" alt="${captions[id]??s.name}"></div>
        ${p.w/p.h>2?'<span class="photo-pan">左右拖动 · 轻点看全图</span>':''}
        <button id="photo-zoom" aria-label="放大查看" aria-pressed="false">${icon('plus')}</button>
      </div>
      <div class="photo-caption"><div><strong>${captions[id]??s.name}</strong>
        <small>${credit(id)} · Wikimedia Commons</small></div>${rotate()}</div>
      <p>${description}</p>${trip?`<div class="photo-guide"><div><b>${next?'去'+next.name+' · 约 '+formatDistance(next.d-station.d):'终点 · '+station.name}</b><small>${tip}</small></div>
        ${lite?'':`<button id="photo-trip-go" class="plain">${icon('orbit')}看三维</button>`}</div>`:''}${bottom}`,'photographs')
    const frame=$('photo-scroll'),img=frame.firstElementChild
    img.onerror=()=>{
      img.onerror=null;img.src=p.thumb
    }
    let drag=null
    function zoom(){
      const on=frame.classList.toggle('magnify')
      $('photo-zoom').setAttribute('aria-pressed',String(on))
      $('photo-zoom').setAttribute('aria-label',on?'缩小查看':'放大查看')
      $('photo-zoom').innerHTML=icon(on?'minus':'plus')
      if(on){
        img.style.width=Math.min(p.w,Math.max(frame.clientWidth*1.66,frame.clientHeight*p.w/p.h))+'px'
        frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2
        frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2
      }else img.style.width=''
    }
    function step(n){gallery(spot,(page+n+list.length)%list.length,back,trip)}
    if($('shot-prev')){$('shot-prev').onclick=()=>step(-1);$('shot-next').onclick=()=>step(1)}
    $('photo-zoom').onclick=zoom
    if(p.w/p.h>2&&frame.clientWidth*p.h/p.w<frame.clientHeight*.83)zoom()
    img.draggable=false
    frame.onpointerdown=e=>{
      drag={x:e.clientX,y:e.clientY,left:frame.scrollLeft,top:frame.scrollTop}
      frame.setPointerCapture(e.pointerId)
    }
    frame.onpointermove=e=>{
      if(!drag||!frame.classList.contains('magnify'))return
      frame.scrollLeft=drag.left+drag.x-e.clientX;frame.scrollTop=drag.top+drag.y-e.clientY
    }
    frame.onpointerup=e=>{
      if(!drag)return
      const dx=drag.x-e.clientX,dy=drag.y-e.clientY
      if(Math.abs(dx)+Math.abs(dy)<7)zoom()
      else if(!frame.classList.contains('magnify')&&list.length>1&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))step(dx>0?1:-1)
      drag=null
    }
    frame.onpointercancel=()=>{drag=null}
    frame.onkeydown=e=>{
      if(!frame.classList.contains('magnify')&&list.length>1&&/^Arrow(Left|Right)$/.test(e.code)){
        e.preventDefault();step(e.code==='ArrowRight'?1:-1);$('photo-scroll').focus()
      }
    }
    for(const b of panel.querySelectorAll('[data-look]'))b.onclick=()=>gallery(+b.dataset.look,0,back,trip)
    if(trip){
      const {route,index,scroll}=trip
      $('back-plan').onclick=back
      $('trip-back').onclick=()=>photoTrip(route,index-1,scroll)
      $('trip-next').onclick=()=>index===route.visits.length-1?back():photoTrip(route,index+1,scroll)
      if(!lite)$('photo-trip-go').onclick=e=>{
        if(lite||defer(e.currentTarget))return
        close()
        if(station.spot===spot)nav.follow(route,index,false)
        else nav.explore(spot)
      }
    }else{
      $('photo-back').onclick=back??(()=>routePlan())
      if(!road)$('photo-go').onclick=()=>lite?openMap():fly(spot)
    }
  }

  function openMap(){
    const {idx,journey}=nav.state()
    if(journey){routePlan(journey.route);return}
    dialog('游览地图',`<div class="atlas">
      <canvas aria-label="景山全园地图，选择地标" id="map-view"></canvas>
      <div id="locations">${stops.map((s,i)=>`<button class="${idx===i?'current':''}"><small>${txt('',i+1)}</small>${s.name}</button>`).join('')}</div>
      </div><div class="map-finish"><small>点地图或地名选景 · 仅供行前参考</small><button class="plain" id="pick-route">${icon('route')}游览路线</button></div>`,'map-panel')
    const jump=i=>lite?gallery(i):fly(i)
    map.expanded($('map-view'),null,idx,jump)
    Array.from($('locations').children).forEach((b,i)=>b.onclick=()=>jump(i))
    $('pick-route').onclick=()=>routePlan()
  }
  function about(){
    const {idx,journey}=nav.state()
    const s=stops[idx]
    const related=routes.filter(t=>t.visits.some(v=>v.spot===([0,15,16,17].includes(idx)?1:idx)))
    dialog(s.name,`<small>${s.region}　·　${s.en}</small><p>${s.text}</p>
      <button id="real-view" class="spot-real"><img src="${photos[s.photos[0]].thumb}" alt="">
        <span>${icon('camera')}看实拍 · ${s.photos.length} 张</span></button><small>${credit(s.photos[0])}</small>
      ${related.length?'<hr><small>途经这里的路线</small><div class="nearby">'+related.map(t=>`<button data-trail="${t.id}">${t.title}${icon('right')}</button>`).join('')+'</div>':''}
      ${lite?'':`<button id="visit" class="start">${icon('walk')}从这里步行</button>`}`,'place-info')
    if(!lite)$('visit').onclick=()=>fly(idx,true)
    $('real-view').onclick=()=>gallery(idx)
    for(const b of panel.querySelectorAll('[data-trail]'))b.onclick=()=>routePlan(routes.find(t=>t.id===b.dataset.trail))
  }
  function tips(back){
    const route=selected
    const hasPeak=route.visits.some(v=>v.spot===1)
    dialog('行前指南',`
      <label class="date-label">游览日期<input type="date" id="trip-date" min="2000-01-01" max="2100-12-31" value="${visitDate}"></label>
      <label class="date-label">计划入园 · 北京时间<input type="time" id="trip-time" value="${arrival}"></label>
      <div class="time-box">
        <div class="time-box-head"><b>${route.title}${route.skipCourt?' · 院外':''}</b>
          ${hasPeak?'<button id="sunset-plan">'+icon('sunset')+'按日落安排</button>':''}
        </div>
        <div id="time-results" aria-live="polite"></div>
        <div class="time-buttons"><button id="clear-time">清除时间</button>
          <button id="apply-time" class="primary">查看这条路线${icon('right')}</button></div>
      </div>
      <div id="opening" aria-live="polite"></div>
      <hr><h3>从哪扇门进</h3>
      <div class="gate-links">${[
        ['南门','从故宫神武门过来，登顶看中轴线。',0],
        ['西门','从北海东门过来，沿山脊看五亭。',1],
        ['东门','山脚看古建，避开连续登山石阶。',2]
      ].map(([name,hint,i])=>`<button data-recommend="${i}"><b>${name}</b>${hint}${icon('right')}</button>`).join('')}</div>
      <p class="caution">游线、路程与时长为估算，山路有连续台阶。限流、单向通行、预约与院落开放请以当日公告和现场标识为准。</p>
      <small>${external(sources.official,'景山公园官网')}　<a href="tel:+861064038098">游客中心 010-64038098</a>　${external(sources.city,'游览指南')}</small>`,'visit-info')
    function update(recalculate=false){
      const valid=$('trip-date').validity.valid&&validDate($('trip-date').value)&&$('trip-time').validity.valid
      $('apply-time').disabled=!valid
      if(hasPeak)$('sunset-plan').disabled=!valid
      if(!valid){
        $('time-results').innerHTML='<small>请填写有效的日期和时间。</small>'
        $('opening').replaceChildren()
        return
      }
      visitDate=$('trip-date').value
      if(recalculate&&sunset&&hasPeak)$('trip-time').value=sunsetStart(route,visitDate)??''
      arrival=$('trip-time').value
      $('clear-time').hidden=!arrival
      const plan=schedule(route,visitDate,arrival,sunset)
      $('time-results').innerHTML=timing(plan)+'<small>'+
        (plan?(plan.blocked?'调整入园时间后可查看各站预计到达时间。':
          (plan.wait?'按傍晚柔光前登顶、等到日落再下山估算。':'')+'按路程、爬坡与短暂停留估算，未计排队。'):
        '填入时间，预估'+(hasPeak?'登顶和':'')+'离园时段。')+'</small>'
      const w=visitWindow(visitDate),day='日一二三四五六'[w.weekday]
      const hours=w.peak?sources.hours:'https://gygl.beijing.gov.cn/xxgk/xxgk_gyxx/202311/t20231115_3301944.html'
      $('opening').innerHTML=`<div class="opening-line">周${day} · ${w.peak?'旺季':'淡季'} ${external(hours,'常规开放时间')}</div>
        <table><thead><tr><th>区域</th><th>开门</th><th>停入</th><th>关闭</th></tr></thead>
        <tbody>${[['公园',w.park],['院落',w.court]].map(([s,r])=>`<tr><td>${s}</td>${r.map(t=>'<td>'+t+'</td>').join('')}</tr>`).join('')}</tbody></table>
        <small class="${w.weekday===1?'monday':''}">${w.weekday===1?'所选日期是周一。':''}寿皇殿、观德殿等院落通常逢周一关闭，法定节假日及特别安排除外。</small>
        <div class="evening">${icon('sunset')}<div><b>日落约 ${w.sunset}</b><small>约 ${w.golden} 起为傍晚柔光时段。北京时间，按山顶经纬度估算，天气和遮挡会影响实际观感。</small>
          <button id="preview-evening" ${openSun?'':'hidden'}>从万春亭看这天的夕照${icon('right')}</button></div></div>`
      $('preview-evening').onclick=()=>{close();openSun?.(visitDate)}
    }
    update();$('trip-date').onchange=()=>update(true)
    $('trip-time').onchange=()=>{sunset=false;update()}
    $('clear-time').onclick=()=>{$('trip-time').value='';sunset=false;update()}
    if(hasPeak)$('sunset-plan').onclick=()=>{sunset=true;update(true)}
    $('apply-time').onclick=typeof back==='function'?back:()=>routePlan(route)
    for(const b of panel.querySelectorAll('[data-recommend]'))b.onclick=()=>routePlan(routes[+b.dataset.recommend])
  }
  function lightingTime(){
    // Walking through a date in the light study never rewrites the itinerary.
    const plan=schedule(selected,visitDate,arrival,sunset)
    const at=plan?.wait?visitWindow(visitDate).golden:plan?.peak?.slice(0,5)??arrival
    return {day:visitDate,at}
  }
  return {connect,routePlan,openMap,about,gallery,tips,summit,lightingTime}
}
