import {getPosition,getTimes} from 'suncalc'

const offset=8*60
const lat=39.92352285,lon=116.39049335
const radians=Math.PI/180,axisRotation=Math.atan2(.0387,.99925)
export function beijingDate(now=new Date()){
  return new Date(+now+offset*60000).toISOString().slice(0,10)
}
function localClock(t){
  return new Date(+t+offset*60000+30000).toISOString().slice(11,16)
}
export function visitWindow(date){
  const noon=new Date(date+'T12:00:00+08:00')
  if(!Number.isFinite(+noon)||beijingDate(noon)!==date)throw new RangeError('Invalid visit date')
  const month=noon.getUTCMonth()+1
  const peak=month>=4&&month<=10
  const times=getTimes(noon,lat,lon,0,offset)
  return {
    peak,weekday:noon.getUTCDay(),
    park:peak?['06:00','20:30','21:00']:['06:30','19:30','20:00'],
    court:peak?['08:00','17:30','18:00']:['08:30','16:30','17:00'],
    sunrise:localClock(times.sunrise),noon:localClock(times.solarNoon),
    golden:localClock(times.goldenHour),sunset:localClock(times.sunset)
  }
}

// SunCalc 2 provides degrees clockwise from geographic north. Apply exactly
// the same rotation as scripts/map.py. Scene yaw starts at +Z towards +X.
export function sunPosition(date,time){
  const t=new Date(date+'T'+time+':00+08:00')
  if(!Number.isFinite(+t)||beijingDate(t)!==date||localClock(t)!==time)
    throw new RangeError('Invalid Beijing date or time')
  const {azimuth,altitude}=getPosition(t,lat,lon)
  const bearing=['北','东北','东','东南','南','西南','西','西北'][Math.round(azimuth/45)%8]
  const yaw=Math.PI-azimuth*radians-axisRotation
  const month=Number(date.slice(5,7))
  const season=month<=3||month===12?'冬':month<=5?'春':month<=9?'夏':'秋'
  return {date,time,azimuth,altitude,bearing,yaw,season,elevation:altitude*radians}
}
