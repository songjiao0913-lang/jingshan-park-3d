import {qrcode} from 'qrcode-generator'
import {formatDistance,timeText} from './trails.js'

const ink='#20392f',paper='#f7efd9',gold='#f4d194',red='#ad3825',sage='#5e705b'
const song='"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif'
const sans='"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif'
const width=1080

// The entire itinerary stays on the device. The code holds the same public URL
// as Copy Route. A phone scanning the local preview needs a non-loopback host.
function drawCode(c,url){
  const target=new URL(url)
  if(['localhost','127.0.0.1','[::1]'].includes(target.hostname)){
    target.href='https://songjiao0913-lang.github.io/jingshan-park-3d/'+target.search
  }
  const code=qrcode(0,'M')
  code.addData(target.href);code.make()
  const n=code.getModuleCount()
  const scale=Math.floor(270/(n+8))
  const side=scale*(n+8)
  const x=895-Math.floor(side/2),y=143-Math.floor(side/2)
  c.fillStyle='#fff';c.fillRect(x,y,side,side)
  c.fillStyle='#0c2119'
  for(let r=0;r<n;r++)for(let i=0;i<n;i++){
    if(code.isDark(r,i))c.fillRect(x+(i+4)*scale,y+(r+4)*scale,scale,scale)
  }
}

export function routeCard({map,route,plan,date,url}){
  const canvas=document.createElement('canvas')
  const chart=document.createElement('canvas')
  // Render the whole walk, without a misleading live location or selected stop.
  map.expanded(chart,route,null,null)
  const rows=route.visits
  const warnings=[...(plan?.notices??[])]
  if(plan?.wait)warnings.unshift('在万春亭等到约 '+plan.sunset+' 日落，后续到达时间已计入等候。')
  if(!plan&&route.outside)warnings.push('如遇寿皇殿闭院，可在牌楼前转往'+route.exit+'门。')
  if(route.id==='garden')warnings.push('山脚路线仍可能有台阶和门槛，未核实全程无障碍。')
  const mapTop=338,legend=mapTop+chart.height+25,first=legend+166
  const footer=first+rows.length*120-34
  const timed=!!plan?.intervals
  canvas.width=width;canvas.height=footer+164+warnings.length*47
  const c=canvas.getContext('2d')
  const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function write(text,x,y,px,color=ink,weight=500,align='left',max=width,font=sans){
    c.font=weight+' '+px+'px '+font
    c.textBaseline='middle';c.textAlign=align;c.fillStyle=color
    c.fillText(text,x,y,max)
  }
  box(0,0,width,canvas.height,paper)
  box(0,0,width,321,ink)
  box(0,319,width,6,'#c3975b')
  write('景 山 公 园    /    游 览 路 线',52,54,32,gold,600)
  write(route.title,47,146,80,'#fffaeb',700,'left',335,song)
  write(route.entry+'门 → '+route.exit+'门',428,146,43,'#fffaeb',500,'left',300)
  write('约 '+formatDistance(route.distance)+'    ·    '+timeText(route)+'    ·    '+route.grade,54,228,35,gold,500,'left',662)
  const label=[route.skipCourt?'只看院外':'',plan?.wait?'游览用时另加等日落时间':'用时含短暂停留，未计排队'].filter(Boolean).join('  ·  ')
  write(label,54,278,28,'#ccd7cb',400,'left',660)
  drawCode(c,url)
  write('扫码打开路线',895,295,24,'#fffaeb',500,'center')
  c.drawImage(chart,(width-chart.width)/2,mapTop)
  box(59,legend-3,72,6,red);write('地图道路',150,legend,30)
  for(let i=0;i<4;i++)box(322+21*i,legend-3,13,6,red)
  write('推定连接',420,legend,30)
  write('openstreetmap.org/copyright',1024,legend,24,sage,500,'right',428)
  box(52,legend+42,976,2,'#cdbfa3')
  write('沿途 '+rows.length+' 站',56,legend+93,39,ink,700,'left',260,song)
  const caption=plan?date+'  ·  北京时间'+(timed?'  ·  预计到达':'  ·  请调整入园时间'):'各站为累计里程'
  write(caption,1024,legend+93,29,sage,500,'right',705)
  for(const [i,pt] of rows.entries()){
    const y=first+i*120,last=i===rows.length-1
    if(!last)box(82,y,4,121,'#cab696')
    c.fillStyle=i===0||last?ink:red
    c.beginPath();c.arc(84,y,26,0,2*Math.PI);c.fill()
    write(i+1,84,y+1,31,'#fffcef',600,'center')
    write(pt.name,136,y,40,ink,600,'left',352)
    write(i===0?'起点':(last?'终点 · ':'')+formatDistance(pt.d),timed?720:1024,y,31,sage,500,'right',230)
    if(timed)write(plan.intervals[i],1024,y,35,red,600,'right',278)
    let tip=pt.tip
    if(pt.spot===1)tip='南望故宫，西望北海白塔，向北顺中轴线找钟鼓楼。'
    if(pt.spot===14&&route.skipCourt)tip='在北广场看牌楼，沿山脚往'+route.exit+'门走。'
    write(tip,136,y+51,30,'#435745',400,'left',886)
  }
  box(0,footer,width,canvas.height-footer,'#e9dfc5')
  warnings.forEach((line,i)=>write(line,55,footer+48+i*47,30,red,600,'left',965))
  write('路线、里程与时间为估算。开放及通行以现场公告和标识为准。',55,canvas.height-102,29,ink,500,'left',970)
  write('景山公园  ·  三维游览与行前选路',55,canvas.height-48,26,sage)
  write('独立制作  ·  非实时导航',1024,canvas.height-48,26,sage,500,'right')
  return canvas.toDataURL('image/png')
}
