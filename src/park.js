import {clamp,mix,smooth} from './math.js'
import {gradePaths} from './roadbed.js'

// Local +Z follows the imperial axis south. Heights relative to the park apron, not sea level.
// Only the centre has a published relative elevation. The other four values are estimates.
export const peaks=[
  ['富览亭',-150.44,36.12,21,8.7,0],['辑芳亭',-80.4,17.79,31.5,9,8],
  ['万春亭',0,0,42.6,15.2,4],['观妙亭',78.22,18.79,31.2,9,8],['周赏亭',147.65,31.63,20.5,8.6,0]
]
export const supplements=[
  [8,[-4,135],[-4,111]], [4,[-38,131],[-22,117],[-31,100],[-21,82],[3,76]],
  [4,[16,132],[12,115],[23,98],[16,76]], [4,[-22,117],[-4,117],[12,115]],
  [4,[-45,-302],[40,-302]], [3,[151,-150],[151,-199]],
  [3.4,[73,120],[65,91],[32,75]],
  [2.5,[188.45,17.85],[195,30],[197,40],[201.72,54.98]], [3,[-182,100],[-165,102],[-142,106]],
  [3,[-9,7],[-12,10],[-12,-7],[-9,-9]],[3,[9,7],[12,10],[12,-7],[9,-9]],
  [3,[-158.31,31.18],[-156,39],[-150.4,45.6],[-144,38],[-145.25,29.9]],
  [3,[-88.12,15.22],[-87,20],[-84,23],[-80.4,27.6],[-74,21],[-74,11],[-76.99,10.88]],
  [3,[70.46,15.87],[71.5,21],[74.5,24],[78.2,28.6],[84,23],[86.4,18.81]],
  [3,[141.81,25.73],[141.5,33],[144,37],[147.6,41.1],[153,36],[154.96,27.74]],
  [3,[191.12,-86.63],[199,-91.56],[207,-91.56]],
  [3,[197,40],[203.26,25.97]],
  [3,[-145.25,29.9],[-150,29],[-158.31,31.18]],
  [2.5,[-11.6,9.9],[-.8,11.85],[11.6,9.9]],
  [3,[-3.42,-202.39],[-8.8,-209],[-8.8,-215],[-3,-223]]
]
export function makePark(data){
  const paths=[...data.roads,...supplements.map(([w,...p],i)=>({id:'extra'+i,p,w,type:'inferred'}))]
  const segments=[]
  const buckets=new Map()
  const key=(x,z)=>Math.floor(x/10)*10000+Math.floor(z/10)
  for(const {p,w,id,type} of paths)for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[a,b]=p[i]
    const dx=a-x,dz=b-z,L=Math.hypot(dx,dz)
    if(L<.05)continue
    const seg={x,z,dx,dz,L,id,type,w:id===59167910&&i>=25?3.1:w}
    segments.push(seg)
    for(let u=Math.floor((Math.min(x,a)-10)/10);u<=Math.floor((Math.max(x,a)+10)/10);u++)
      for(let v=Math.floor((Math.min(z,b)-10)/10);v<=Math.floor((Math.max(z,b)+10)/10);v++){
        const idx=u*10000+v
        if(!buckets.has(idx))buckets.set(idx,[])
        buckets.get(idx).push(seg)
      }
  }
  const near=(x,z)=>buckets.get(key(x,z))??[]
  function nearest(x,z,except=null){
    let dist=Infinity,seg,t=0
    for(const s of near(x,z)){
      if(s===except)continue
      const k=clamp(((x-s.x)*s.dx+(z-s.z)*s.dz)/(s.L*s.L))
      const d=Math.hypot(x-s.x-k*s.dx,z-s.z-k*s.dz)-s.w/2
      if(d<dist){dist=d;seg=s;t=k}
    }
    return {dist,seg,t}
  }
  const dem=data.dem
  function grid(x,z){
    const u=clamp(18+x/15,0,35.99),v=clamp(10+z/15,0,19.99)
    const i=u|0,j=v|0
    return mix(mix(dem[j][i],dem[j][i+1],u-i),mix(dem[j+1][i],dem[j+1][i+1],u-i),v-j)
  }
  function rough(x,z){
    if(x< -211||x>204||z< -101||z>122)return 0
    const a=Math.abs(x)
    const spine=.218*a+1.8*Math.sin(x/34)
    const half=91-a*.195
    const r=(z-spine)/half
    const edge=1-smooth(.54,1.05,Math.abs(r))
    const stop=(1-smooth(158,205,a))*(1-smooth(72,94,z))*(1-smooth(76,98,-z))
    const crest=42.6-.138*a-3.6*Math.sin(Math.PI*a/78)**2
    const body=crest*(1-smooth(.035,1.1,Math.abs(r)))
    const sample=clamp((grid(x,z)-58)/28)*42.6
    const variation=(1.5*Math.sin(x*.092+z*.073)+.66*Math.sin(z*.27+x*.114)+.42*Math.cos(x*.33-z*.22))
    let y=(.7*body+.30*sample*edge+edge*variation)*stop
    for(const [,u,v,h,R,n] of peaks){
      const d=n===4?Math.max(Math.abs(x-u),Math.abs(z-v)*1.045):Math.hypot(x-u,z-v)
      if(d<R+14)y=mix(h,y,smooth(R-.35,R+14,d))
    }
    return Math.max(0,y)
  }
  // Resample a narrow strip beneath every path. Flatten the cross slope so a flight
  // traversing a hillside does not float at its outer edge or disappear at its inner edge.
  const stride=451,rowCount=241,heights=new Float32Array(stride*rowCount)
  const adjusted=gradePaths(segments,near,rough,peaks)
  for(let j=0;j<rowCount;j++)for(let i=0;i<stride;i++){
    const x=i-225,z=j-110
    let y=rough(x,z)
    if(y>0||Math.abs(z)<110)y=adjusted(x,z,y)
    heights[j*stride+i]=y
  }
  function ground(x,z){
    const u=x+225,v=z+110
    if(u<=0||u>=450||v<=0||v>=240)return 0
    const index=(v|0)*stride+(u|0),t=u%1
    return mix(mix(heights[index],heights[index+1],t),mix(heights[index+stride],heights[index+stride+1],t),v%1)
  }
  const inCourt=(x,z)=>x> -70&&x<68&&z< -169||x>125&&x<179&&z< -154&&z> -262||Math.abs(x+4)<25&&z>88
  const clear=(x,z,pad=0)=> !data.buildings.some(b=>Math.abs(x-b.x)<b.w*.5+pad&&Math.abs(z-b.z)<b.d*.5+pad)
  function canWalk(x,z){
    if(x< -215||x>206.75||z< -356||z>165)return false
    if(peaks.some(([,a,b,,,n])=>n===4?Math.max(Math.abs(x-a),Math.abs(z-b))<4.28:Math.hypot(x-a,z-b)<2.9))return false
    if(data.buildings.some(b=>!b.name.endsWith('门')&&!b.name.endsWith('亭')&&![584628614,26390169,984073435].includes(b.id)&&Math.abs(x-b.x)<b.w*.46+.45&&Math.abs(z-b.z)<b.d*.46+.45))return false
    if(Math.abs(z)<13.29&&Math.abs(z)>12.5&&Math.abs(x)<11.7)return false
    if(Math.abs(x)>13.62&&Math.abs(x)<14.42&&Math.abs(z)<12.4&&Math.abs(z)>3)return false
    if(Math.abs(x+4)<16.5&&Math.abs(x+4)>9.3&&Math.abs(z-160.6)<4.5)return false
    if(Math.abs(z-99.8)<.79&&Math.abs(x+4)<23)return false
    const gate=Math.abs(z+211.76)<1.2&&Math.abs(x+3.2)<19
    if(gate&&Math.abs(Math.abs(x+3.2)-5.6)>1.05)return false
    if(x>190.2&&x<193.7&&z>35.4&&z<40.6)return false
    if(x>199&&Math.abs(z+91.6)>5.15&&Math.abs(z+91.6)<10)return false
    if(x< -206&&Math.abs(z+88.3)>5.15&&Math.abs(z+88.3)<10)return false
    for(const {p,id} of data.walls){
      if(id===29201967||Math.abs(x+2)<4.2||Math.abs(x-151)<2.5||gate&&id===654420571)continue
      for(let i=1;i<p.length;i++){
        const [a,b]=p[i-1],[u,v]=p[i],k=clamp(((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2||1))
        if((x-mix(a,u,k))**2+(z-mix(b,v,k))**2<.72)return false
      }
    }
    return true
  }
  function walkHeight(x,z){
    let h=ground(x,z)+.2
    for(const [,a,b,H,R,n] of peaks){
      const d=n===4?Math.max(Math.abs(x-a),Math.abs(z-b)):Math.hypot(x-a,z-b)
      const terrace=n===4?14.17:R
      if(d<terrace+1.2){
        const deck=H+.26+(n===4?.85:.46)*(1-smooth(n===4?7:4.6,n===4?9:5.7,d))
        h=mix(Math.max(h,deck),h,smooth(terrace-.65,terrace+1.2,d))
      }
    }
    for(const [cx,cz,w,d,plinth] of [[-1.22,-332,52,21.1,1.81],[-4.17,99.78,20.5,10.63,1.07],[151,-209,23.42,12.76,1.07]]){
      const offset=z-cz-d*.5-1.59
      if(Math.abs(x-cx)<w*.33&&offset>=-2.6)h=Math.max(h,plinth*clamp(1-offset/(plinth*2.36)))
    }
    return h
  }
  return {data,paths,segments,nearest,ground,clear,canWalk,inCourt,walkHeight}
}
