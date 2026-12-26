import {clamp, mix} from './math.js'
import {stops} from './stops.js'

// Ordered itineraries, not a shortest-path service. Keep OSM way ids, including
// partial ways and direction. The gaps at pavilion aprons have no surveyed line.
const way=(id,start=0,end=-1)=>({id,start,end})
const join=(...points)=>({points})
const at=(spot,point,tip,name)=>({spot,point,tip,name})
const reverse=parts=>parts.slice().reverse().map(p=>p.points?
  join(...p.points.slice().reverse()):{...p,start:p.end,end:p.start})

const south=at(9,[-4.3,164],'从故宫神武门一侧入园，穿过景山门。','南门')
const west=at(12,[-197,-87.47],'前方是西门，出门后可前往北海公园东门。','西门')
const east=at(11,[192.16,-87.36],'前方是东门，从山左里门出园到景山东街。','东门')
const monument=at(13,[197,40],'看古槐旁的两通纪念碑。原槐已不存。')
const peak=at(1,[-.8,11.85],'站在南侧石栏前看故宫。点实拍可看四个方向。','万春亭')
const court=at(14,[-3.5,-148],'向北看牌楼和寿皇殿院落。')
const hall=at(4,[-2,-293],'过寿皇门看正殿。院落关闭时，从牌楼前折返。')
const eastFromGate=[join([199,-91.56],[191.12,-86.63])]
const westFromGate=[way(131567862,11,10)]
const westFoot=[way(59168032,0,1),way(59167910,0,1),way(584742940,6,0),
  way(190017486,1,0),way(190017485,4,0)]
const eastFoot=[way(727014065,4,1),join([195,30])]
const fromWest=[way(131567862,10,5)]
const fromEast=[way(59167910,21,24),way(131567862,3,5)]
// Use a side opening in the first wall, as in the courtyard reference. This
// short detour is drawn dashed. Public access may change with the date.
const upToHall=[way(59167914,2,5),join([-8.8,-209],[-8.8,-215],[-3,-223]),way(59167914,7,7),way(654420564,0,1)]
const toCourt=[way(59167914,1,1)]
const westCenter=[way(584742939,1,3),way(584742945,3,1),join([-11.8,-.2],[-11.6,9.9])]
const eastCenter=[join([11.6,9.9],[11.8,0]),way(190017482,1,2)]
const outerWest=[join([-156,39])]
const innerWest=[join([-144,38]),way(584742941),join([-87,20],[-84,23])]
const outerEast=[join([153,36],[154.96,27.74]),way(1559094386,2,0)]
const innerEast=[join([84,23]),way(59167924,3,0),way(727014064),join([141.5,33],[144,37])]
const mountWest=[join([-74,21],[-74,11]),...westCenter]
const mountEast=[...eastCenter,way(727014069),way(727014068,3,0),join([71.5,21],[74.5,24])]
const mainSpine=[
  at(3,[-150.4,45.6],'西端的蓝瓦圆亭，留意两层圆形檐口。'),
  innerWest,
  at(2,[-80.4,27.6],'八角绿瓦亭，台阶前可拍到上翘的檐角。'),
  mountWest,peak,mountEast,
  at(7,[78.2,28.6],'从石阶抬头看八角亭的黄瓦剪边。'),
  innerEast,
  at(6,[147.6,41.1],'东端的圆亭，蓝瓦下是层叠的彩画。')
]
const spine=mainSpine.flat()
const otherWay=mainSpine.slice().reverse().flatMap(e=>Array.isArray(e)?reverse(e):e)
const eastToMonument=[way(59167910,21,17)]
const axis=[
  south,way(59167983,1,0),at(8,[-4.41,134.94],'在楼前抬头看万春亭，再向右绕到楼东登山。'),
  way(59167910,8,10),way(584742944),way(584742943),way(1559094384),
  way(727014069,1,0),...reverse(eastCenter),peak,
  ...reverse(westCenter.slice(2)),way(584742945,1,2),way(1559094382,1,0),
  way(727014070,13,0),way(59167914,0,1),court,...toCourt,...reverse(fromWest),west
]
const ridge=[
  {...west,point:[-210,-87.5],tip:'从山右里门进园，右转往西侧山脚走。'},...westFromGate,...westFoot,...outerWest,
  ...spine,...outerEast,...eastFoot,monument,...reverse(eastToMonument),east
]
const garden=[
  {...east,point:[206.4,-91.56],tip:'进东门后向右，沿山脚往北走。'},...eastFromGate,way(584628584,0,3),
  at(5,[150.31,-137.46],'回头看观德门前的红墙与门楼。再沿院外小路向南，转往西侧。','观德门'),
  way(584628580,1),way(59167910,22,24),way(131567862,3,5),court,
  ...upToHall,hall,...reverse(upToHall),...toCourt,...reverse(fromWest),west
]
const whole=[
  south,way(59167983,1,0),way(59167910,8,16),monument,way(59167910,17,19),
  way(1561969374,4,0),way(1561969375,2,0),way(59167910,28,36),
  join([154.96,27.74],[153,36]),...otherWay,...reverse(outerWest),...reverse(westFoot),
  ...fromWest,court,...upToHall,hall,...reverse(upToHall),...toCourt,...reverse(fromEast),east
]

// Turn hints follow the preview geometry. Each leg is divided into short cues
// so a visitor on the way up doesn't read the destination description too soon.
const directions={
  '9/8':['穿过景山门，正前方是绮望楼。'],
  '8/1':['在楼前向右，沿大路往东。','左转离开大路，沿绮望楼东侧往北。','在石阶平台转向左侧，横过山坡。','沿石阶折向东北，继续上山。','往西到万春亭东侧，再向南到石栏前。'],
  '1/14':['沿亭西侧绕到后山下山口。','顺后山石阶折返下行。','下到山脚后向北，前方是牌楼。'],
  '14/12':['背向牌楼，往右转进入山北环路。','沿山脚向西，前方是山右里门。'],
  '12/3':['进西门向右，沿西侧山脚向南。','随路往东转，找西侧登山石阶。','沿石阶折向东北，到蓝瓦圆亭。'],
  '3/2':['向东沿山脊上行，辑芳亭在下一座山峰。'],
  '2/1':['从亭东侧继续登高。','留意正中的黄瓦亭，由西侧转往南侧石栏。'],
  '1/7':['沿南侧石栏向东，绕到亭东的下山口。','沿山脊下行到东边第一座八角亭。'],
  '7/6':['沿山脊继续向东下行，前方又是一座圆亭。'],
  '6/13':['从东端石阶下山。','在山脚往南转，古槐在靠山的一侧。'],
  '13/11':['沿东侧山脚往北走。','前方路口右转，从山左里门出园。'],
  '11/5':['进东门向右，顺山脚向北。','沿红墙向西，到观德门前。'],
  '5/14':['从门前往南回到山脚路。','向西到北广场，再朝北看牌楼。'],
  '14/4':['穿过牌楼，到院门前查看开放信息。','预览从左侧门进院，现场请按指示通行。','回到中路向北，穿过寿皇门看正殿。'],
  '4/12':['沿来路穿过寿皇门，出院回北广场。','回到山脚路，转向西门。'],
  '9/13':['到绮望楼前右转，沿前山大路向东。','绕过东侧山脚，靠山一侧是古槐和石碑。'],
  '13/6':['沿山脚向北，往西转到山后。','从山后登石阶，折向东峰。','沿山路转到周赏亭前。'],
  '6/7':['由圆亭向西上山，沿山脊走向观妙亭。'],
  '7/1':['从八角亭向西拾级而上。','从万春亭东侧绕到南侧石栏。'],
  '1/2':['从万春亭西侧沿石阶下行，循山脊向西。'],
  '2/3':['往西下行，留意树间的蓝色圆顶。'],
  '3/14':['由西侧石阶下山，回到山脚大路。','沿大路向北，到西门附近转向东。','沿山北环路走到北广场，向北看牌楼。'],
  '4/11':['沿来路出院，经牌楼回北广场。','在山脚路向东，沿路走到东门。'],
  '14/11':['背向牌楼，向左转上山北环路。','沿山脚向东，从山左里门出园。']
}
// Cue changes in metres after the last stop. In particular the first fork is
// only 40 m from Qiwang Tower, well before a quarter of the summit climb.
const cues={
  '8/1':[34,80,140,204],'1/14':[30,163],'14/12':[20],'14/11':[20],
  '12/3':[143,194],'2/1':[69],'1/7':[24],'6/13':[57],'13/11':[110],
  '11/5':[79],'5/14':[37],'14/4':[43,79],'4/12':[158],'4/11':[158],
  '9/13':[211],'13/6':[143,174],'7/1':[70],'3/14':[76,244]
}
export function enRoute(from,to,d){
  const key=from.spot+'/'+to.spot
  const hints=directions[key]
  if(!hints)return '前往'+to.name+'。'
  if(cues[key])return hints[cues[key].filter(offset=>d>=from.d+offset).length]
  return hints[Math.min(hints.length-1,Math.floor(clamp((d-from.d)/(to.d-from.d))*hints.length))]
}
export const sources={
  city:'https://english.beijing.gov.cn/specials/parktours/guidevisitors/jingshanpark/',
  tourism:'https://www.visitbeijing.com.cn/article/47cOfuh40kQ',
  official:'https://www.bjjspark.cn/',
  hours:'https://gygl.beijing.gov.cn/xxgk/xxgk_gyxx/202403/t20240329_3605792.html'
}

export const itineraries=[
  {id:'axis',title:'中轴登高',mins:[30,50],photo:163212345,grade:'登顶 · 多台阶',entry:'南',exit:'西',
    summary:'刚逛完故宫，想尽快上山看全景。',detail:'从绮望楼东侧上山。万春亭南望故宫，再沿后山石阶下到北广场，由西门接北海。',source:'tourism',parts:axis},
  {id:'ridge',title:'山脊五亭',mins:[45,75],photo:136100892,grade:'穿山 · 多台阶',entry:'西',exit:'东',
    summary:'从北海过来，一次走完五座亭子。',detail:'由西向东穿过蓝瓦圆亭、绿瓦八角亭和黄瓦方亭。东侧石阶下到古槐旁，向北出东门。',source:'tourism',parts:ridge},
  {id:'garden',title:'山下古建',mins:[35,60],photo:200420056,grade:'不登山 · 有门槛',entry:'东',exit:'西',
    summary:'想少爬坡，沿山脚看红墙与院落。',detail:'从观德门外沿山北走到牌楼，院落开放时可入内看寿皇殿。遇闭院直接折返西门。沿线仍有门槛和台阶。',source:'city',parts:garden},
  {id:'grand',title:'全园串游',mins:[80,120],photo:52509836,grade:'长线 · 多台阶',entry:'南',exit:'东',
    summary:'时间充裕，想把五亭和寿皇殿串起来。',detail:'南门入园，先到东麓古槐，从山后转上东峰，沿山脊向西。下山经北广场到寿皇殿，返回东门。',source:'city',parts:whole}
]

function trace(spec,park,roads){
  const points=[],legs=[],visits=[]
  let distance=0
  function add(p,way=null){
    const [x,z]=p
    const a=points.at(-1)
    if(a){
      const len=Math.hypot(x-a.x,z-a.z)
      if(len<.01)return
      // An arrival can fall partway along a source way. Keep the way if both
      // endpoints are on the same mapped line rather than inventing a gap.
      if(!way){
        const s=park.nearest((a.x+x)/2,(a.z+z)/2).seg
        if(s&&s.type!=='inferred'){
          const onLine=(x,z)=>{
            const t=clamp(((x-s.x)*s.dx+(z-s.z)*s.dz)/(s.L*s.L))
            return Math.hypot(x-s.x-t*s.dx,z-s.z-t*s.dz)<1
          }
          if(onLine(x,z)&&onLine(a.x,a.z))way=s
        }
      }
      legs.push({a,b:{x,z},len,d:distance,way:way?.id??null,steps:way?.type==='steps'})
      distance+=len
    }
    points.push({x,z,d:distance})
  }
  for(const part of spec.parts){
    if(part.spot!==undefined){
      add(part.point)
      visits.push({...points.at(-1),spot:part.spot,tip:part.tip,name:part.name??stops[part.spot].name})
    }else if(part.points){
      for(const p of part.points)add(p)
    }else{
      const r=roads.get(part.id)
      if(!r)throw new Error('Missing trail way '+part.id)
      const last=part.end<0?r.p.length+part.end:part.end
      const start=part.start<0?r.p.length+part.start:part.start
      const sign=last>=start?1:-1
      for(let i=start;;i+=sign){
        add(r.p[i],i===start?null:r)
        if(i===last)break
      }
    }
  }
  function sample(at){
    const d=clamp(at,0,distance)
    let i=0,j=legs.length
    while(j-i>1){
      const k=(i+j)>>1
      if(legs[k].d>d)j=k
      else i=k
    }
    const seg=legs[i],t=clamp((d-seg.d)/seg.len)
    const x=mix(seg.a.x,seg.b.x,t),z=mix(seg.a.z,seg.b.z,t)
    return {x,z,y:park.walkHeight(x,z),d,steps:seg.steps}
  }
  const profile=Array.from({length:Math.ceil(distance/2)+1},(_,i)=>sample(i*2))
  const top=Math.max(...profile.map(p=>p.y))
  const estimated=legs.reduce((n,s)=>n+(s.way===null?s.len:0),0)
  return {...spec,distance,top,profile,points,legs,visits,sample,estimated}
}

export function makeTrails(park){
  const roads=new Map(park.data.roads.map(r=>[r.id,r]))
  return itineraries.map(t=>{
    const original=trace(t,park,roads)
    if(t.parts.includes(hall)){
      const parts=[...t.parts.slice(0,t.parts.indexOf(court)+1),...t.parts.slice(t.parts.indexOf(hall)+1+upToHall.length)]
      const short=t.id==='garden'
      original.outside=trace({...t,parts,skipCourt:true,mins:short?[20,35]:[65,95],
        detail:short?'沿观德门外红墙走到山北广场。在牌楼前向西转，沿山脚从西门出园。':
          '从南门经古槐上东峰，沿山脊向西看五亭。下山到牌楼前折返，往东出园。'
      },park,roads)
    }
    return original
  })
}
export const formatDistance=meters=>meters>=1000?(meters/1000).toFixed(1)+' 公里':Math.max(0,Math.round(meters/10)*10)+' 米'
export const timeText=t=>t.mins.join('–')+' 分钟'

export const speeds=[2,4,8] // metres of route per second, for preview only
