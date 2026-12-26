import {getTimes} from 'suncalc'

const offset=8*60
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
  const times=getTimes(noon,39.92352285,116.39049335,0,offset)
  return {
    peak,weekday:noon.getUTCDay(),
    park:peak?['06:00','20:30','21:00']:['06:30','19:30','20:00'],
    court:peak?['08:00','17:30','18:00']:['08:30','16:30','17:00'],
    golden:localClock(times.goldenHour),sunset:localClock(times.sunset)
  }
}
