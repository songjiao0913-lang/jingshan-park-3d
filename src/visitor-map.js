import {clamp,TAU,rng} from './math.js'
import {stops} from './stops.js'

const left=-256, top=-404, W=512,H=612
const ink='#243c31',vermilion='#b83722',paper='#f7efd9'
const names={1:'万春亭',5:'观德门',9:'南门',13:'明思宗殉国处',14:'寿皇殿牌楼'}
const positions={
  0:[0,0,0,-32],1:[0,0,0,-32],2:[-80,17,-3,-32],3:[-150,36,-7,36],
  4:[-2,-330,0,-27],5:[151,-155,0,32],6:[148,32,-9,39],7:[78,19,0,-32],
  8:[-4,100,-54,4],9:[-4,160,-55,6],11:[204,-91,-46,10],12:[-211,-88,39,12],
  13:[193,39,-3,71],14:[-4,-167,-70,3]
}
const order=[4,14,5,12,11,0,2,3,7,6,13,8,9]
function dot(ctx,x,z,r,fill,stroke,w=1){
  ctx.beginPath();ctx.arc(x,z,r,0,TAU);ctx.fillStyle=fill;ctx.fill()
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
}
function stroke(ctx,coords,color,width,fill){
  ctx.beginPath()
  for(const p of coords)ctx.lineTo(p[0],p[1])
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function type(ctx,txt,x,y,size=16,color=ink,halo=paper){
  ctx.font='600 '+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  if(halo){ctx.lineWidth=4;ctx.strokeStyle=halo;ctx.strokeText(txt,x,y)}
  ctx.fillStyle=color;ctx.fillText(txt,x,y)
}
function paperMap(park){
  const el=document.createElement('canvas')
  el.width=W*2;el.height=H*2
  const c=el.getContext('2d')
  c.fillStyle=paper;c.fillRect(0,0,el.width,el.height)
  c.scale(2,2);c.translate(-left,-top)
  c.lineCap=c.lineJoin='round'
  const line=(p,s,w,f)=>stroke(c,p,s,w,f)
  c.save()
  line(park.data.bounds,'#dbcba5',9,'#d7dfc3')
  c.clip()
  const random=rng(6991)
  // One metre samples are used for hillshade. The source DEM itself is coarser.
  const shade=document.createElement('canvas')
  shade.width=442;shade.height=229
  const g=shade.getContext('2d'), im=g.createImageData(442,229)
  const h=park.ground
  for(let x=-221;x<221;x++)for(let z=-102;z<127;z++){
    const a=h(x,z),i=((z+102)*442+x+221)*4
    if(a<.2)continue
    const dx=h(x+1,z)-h(x-1,z),dz=h(x,z+1)-h(x,z-1)
    const f=clamp(.55+a/125-.17*dx-.23*dz,.02,1)
    const l=8*random()-(a%5<.47?26:0)
    im.data[i]=Math.round(75+107*f+l)
    im.data[i+1]=Math.round(122+70*f+l)
    im.data[i+2]=Math.round(92+50*f+l)
    im.data[i+3]=Math.round(255*clamp(a/3))
  }
  g.putImageData(im,0,0);c.drawImage(shade,-221,-102)
  for(let i=0;i<1530;i++){
    const x=random()*421-215,z=random()*518-356
    if(park.inCourt(x,z)||park.nearest(x,z).dist<3||h(x,z)>4)continue
    dot(c,x,z,1.5+random()*4,random()<.5?'#647f4627':'#94a55a36')
  }
  for(const {p} of park.data.yards)line(p,'#b4b197',1,'#e3dbc7')
  for(const {p} of park.data.walls)line(p,'#ad7e5b',2.3)
  for(const {p,w,type} of park.paths)line(p,'#7d87696b',w+1.45)
  for(const {p,w,type} of park.paths){
    line(p,'#fffae9',w)
    if(type==='steps'){
      c.setLineDash([.9,2.8]);line(p,'#8e785999',w+.26);c.setLineDash([])
    }
  }
  for(const {p} of park.data.buildings){
    line(p.map(([x,z])=>[x+2,z+2]),'#5e573740',2,'#5e573742')
    line(p,'#875531',1.4,'#d49546')
  }
  c.restore()
  line(park.data.bounds,'#ae7752',2.45)
  c.fillStyle=ink
  c.fillRect(-211,179,100,2);c.fillRect(-211,176,2,8);c.fillRect(-112,176,2,8)
  type(c,'100 m',-161,193,12,ink,null)
  type(c,'北',211,-386,14)
  line([[211,-376],[204,-358],[211,-362],[218,-358],[211,-376]],ink,1,ink)
  type(c,'故宫 · 神武门 ↓',4,192,15,'#86613c')
  type(c,'← 北海',-209,-117,14,'#86613c')
  type(c,'景 山 公 园',-159,-384,15,'#816849')
  type(c,'© OpenStreetMap contributors',158,193,9,'#736f58',null)
  return el
}
function path(c,route){
  const p=route.points.map(q=>[q.x,q.z])
  stroke(c,p,'#fffcf0',8.2)
  // Join adjacent inferred legs into a continuous dash pattern. Short segments
  // with round caps can otherwise look like a solid, surveyed road on a phone.
  c.save()
  c.lineCap='butt'
  let mapped=route.legs[0].way!=null,line=[p[0]]
  const finish=()=>{
    c.setLineDash(mapped?[]:[5,4])
    stroke(c,line,vermilion,4.5)
  }
  for(const [i,seg] of route.legs.entries()){
    if((seg.way!=null)!==mapped){
      finish();line=[p[i]];mapped=!mapped
    }
    line.push(p[i+1])
  }
  finish()
  c.restore()
  for(let d=48;d<route.distance-20;d+=79){
    const a=route.sample(d),b=route.sample(d+4)
    if(route.visits.some(pt=>Math.hypot(pt.x-a.x,pt.z-a.z)<20))continue
    if(route.legs.some(seg=>seg.way==null&&seg.d<=d+5&&seg.d+seg.len>=d-5))continue
    c.save();c.translate(a.x,a.z);c.rotate(Math.atan2(b.z-a.z,b.x-a.x))
    const arrow=[[-3,-4.5],[2,0],[-3,4.5]]
    stroke(c,arrow,'#fff9e5',5.4);stroke(c,arrow,vermilion,2.7)
    c.restore()
  }
}

export function visitorMap(park){
  let map
  return (canvas,route,focus,onSelect,here=null)=>{
    map??=paperMap(park)
    canvas.width=W*2;canvas.height=H*2
    const ctx=canvas.getContext('2d')
    ctx.drawImage(map,0,0)
    ctx.scale(2,2);ctx.translate(-left,-top)
    ctx.lineCap=ctx.lineJoin='round'
    if(route)path(ctx,route)
    const hits=[]
    const marked=route?.visits.map(v=>v.spot)??[]
    for(const spot of order){
      const number=spot===0&&marked.includes(1)?1:spot
      const k=marked.indexOf(number)
      const visit=route?.visits[k]
      const active=route?focus===k:focus===spot||spot===0&&[1,15,16,17].includes(focus)
      const [a,b,dx,dz]=positions[spot]
      const major=!route||!!visit
      if(!major&&[13,14].includes(spot))continue
      const x=visit?.x??a,z=visit?.z??b
      const label=visit?.name??names[spot]??stops[spot].name
      const size=major?17:13.5
      const lx=spot===13?166:x+dx,lz=spot===13?114:z+dz
      if(!major){
        dot(ctx,x,z,4.5,'#605737','#fcf3e0',1.5)
        type(ctx,label,lx,lz,size,'#4c5d47','#f1eed8')
        continue
      }
      if(!route&&spot===0&&active&&focus!==0){
        // The four photographs share one summit. Indicate which way to look
        // with the azimuth of the corresponding 3D view in park coordinates.
        const {eye,aim}=stops[focus]
        ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2(aim[2]-eye[2],aim[0]-eye[0]))
        stroke(ctx,[[15,0],[55,-18],[55,18],[15,0]],'#af401b44',1,'#dd782637')
        const arrow=[[21,-9],[42,0],[21,9],[26,0],[21,-9]]
        stroke(ctx,arrow,paper,2.5,vermilion)
        ctx.restore()
      }
      if(active)dot(ctx,x,z,19,'#e6492336',vermilion,1.5)
      dot(ctx,x,z,route?13:active?11:8.5,active?ink:vermilion,paper,2)
      if(route)type(ctx,k+1,x,z+.3,15,'#fff9e9',null)
      if(spot===13)stroke(ctx,[[x,z+15],[192,97]],'#7f6748',1.2)
      const labelZ=!route&&spot===0&&focus===15?z+32:lz
      type(ctx,label,lx,labelZ,size,active?vermilion:ink)
      hits.push({x,z,lx,lz:labelZ,w:label.length*size/2,value:route?k:spot})
    }
    if(here!=null&&route){
      const p=route.sample(here)
      dot(ctx,p.x,p.z,7,'#245a79','#fffced',2.6)
    }
    if(!onSelect)return
    canvas.onclick=e=>{
      const rect=canvas.getBoundingClientRect()
      const x=left+W*(e.clientX-rect.x)/rect.width,z=top+H*(e.clientY-rect.y)/rect.height
      const label=hits.find(h=>Math.abs(x-h.lx)<h.w+5&&Math.abs(z-h.lz)<14)
      const point=hits.map(h=>({...h,d:Math.hypot(x-h.x,z-h.z)})).sort((a,b)=>a.d-b.d)[0]
      if(point.d<21)onSelect(point.value)
      else if(label)onSelect(label.value)
    }
  }
}

export function elevation(route){
  const width=360, bottom=49
  const y=p=>bottom-clamp(p.y/46)*40
  const x=p=>Math.round(100*width*p.d/route.distance)/100
  const trace=route.profile.map(p=>x(p)+','+y(p).toFixed(1)).join(' ')
  const nodes=route.visits.map(p=>'<circle r="2.65" cx="'+x(p)+'" cy="'+y(route.sample(p.d))+'"/>').join('')
  return '<svg class="profile" viewBox="-3 0 366 53" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16H360 M0 32H360 M0 48H360" stroke="#ffffff21" stroke-dasharray="3 3"/>'+
    '<polygon points="0,49 '+trace+' 360,49" fill="#dfbc7529"/><polyline points="'+trace+'" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linejoin="round"/><g fill="currentColor">'+nodes+'</g></svg>'
}
