import {visitWindow} from './visit-time.js'

// A planning range, not a measured walking speed. Distribute each itinerary's
// existing time budget over distance, climbing and brief stops at the sights.
// Additional waits, queues and long photography breaks are not included.
const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(-2))
const pad=n=>String(n).padStart(2,'0')
function clock(t){
  return (t>=1440?'次日 ':'')+pad(Math.floor(t/60)%24)+':'+pad(t%60)
}
export function validArrival(t){
  return typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)
}
export function validDate(t){
  if(typeof t!=='string'||!/^(20\d\d|2100)-\d\d-\d\d$/.test(t))return false
  try{visitWindow(t);return true}catch{return false}
}
function offsets(route){
  // These weights affect where time is spent, not total duration.
  let cost=0
  const weights=route.visits.map((pt,i)=>{
    if(!i)return 0
    const prev=route.visits[i-1]
    if(i>1)cost+=prev.spot===1?210:prev.spot===4?150:75
    let p=route.sample(prev.d)
    for(let d=prev.d;d<pt.d;d+=2){
      const q=route.sample(Math.min(pt.d,d+2)),dy=q.y-p.y
      cost+=q.d-p.d+Math.max(0,dy)*8+Math.max(0,-dy)*3
      p=q
    }
    return cost
  })
  return weights.map((w,i)=>{
    if(!i)return [0,0]
    if(i===weights.length-1)return route.mins
    // Round the estimate outward to a five-minute interval.
    return [Math.floor(w/cost*route.mins[0]/5)*5,Math.ceil(w/cost*route.mins[1]/5)*5]
  })
}
export function sunsetStart(route,date){
  const index=route.visits.findIndex(v=>v.spot===1)
  if(index<0)return null
  const w=visitWindow(date)
  const time=Math.floor((minute(w.golden)-offsets(route)[index][1]-5)/5)*5
  if(time<minute(w.park[0])||time>=minute(w.park[1]))return null
  return clock(time)
}
export function schedule(route,date,at,watchSunset=false){
  const w=visitWindow(date)
  if(!validArrival(at))return null
  const start=minute(at)
  const [open,stop,close]=w.park.map(minute)
  const [courtOpen,courtStop,courtClose]=w.court.map(minute)
  if(start<open||start>=stop)return {blocked:true,notices:[
    start<open?'公园常规开门时间为 '+w.park[0]+'，请推迟入园。':'公园常规停入时间为 '+w.park[1]+'，请提早入园。'
  ]}
  const times=offsets(route).map(([a,b])=>[start+a,start+b])
  const where=spot=>route.visits.findIndex(v=>v.spot===spot)
  const peak=where(1),court=where(14),hall=where(4)
  const wait=watchSunset&&peak>=0&&times[peak][0]<minute(w.sunset)
  if(wait){
    // Shift the early and late itineraries separately. A planned wait on the
    // summit must delay the courtyard and exit estimates as well.
    const gaps=times[peak].map(t=>Math.max(0,minute(w.sunset)-t))
    for(const row of times.slice(peak+1)){
      row[0]+=gaps[0];row[1]+=gaps[1]
      if(row[1]<row[0])row.reverse()
    }
  }
  const intervals=times.map(([a,b])=>a===b?clock(a):clock(a)+'–'+clock(b))
  const notices=[]
  if(times.at(-1)[1]>=close)notices.push('可能赶不上 '+w.park[2]+' 闭园，建议提前或换短线。')
  if(peak>=0&&times[peak][1]>=minute(w.sunset))notices.push(
    times[peak][0]>=minute(w.sunset)?'预计抵达山顶时已日落。':'预计登顶时段跨过日落，想看日落请提早。')
  if(hall>=0){
    if(w.weekday===1)notices.push('周一通常闭院，节假日除外。可选「只看院外」。')
    else if(times[court][1]>=courtStop||times[hall][1]>=courtClose)
      notices.push('寿皇殿常规 '+w.court[1]+' 停入、'+w.court[2]+' 闭院，建议选「只看院外」。')
    else if(times[court][0]<courtOpen)notices.push('到牌楼时院落可能尚未开放，常规 '+w.court[0]+' 开门。')
  }
  return {intervals,notices,wait,peak:intervals[peak],court:hall>=0?intervals[court]:null,
    exit:intervals.at(-1),golden:w.golden,sunset:w.sunset}
}
