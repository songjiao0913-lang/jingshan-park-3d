import * as T from 'three'
import {clamp, mix, smooth} from './mesh.js'
import {enRoute,speeds} from './trails.js'
export {speeds} from './trails.js'

const look = {
  9:[180,5],8:[180,14],1:[-.7,-5.8],2:[180,22],3:[180,23],7:[180,22],
  6:[180,23],13:[-109,5],14:[181,9],4:[179,9],5:[177,6]
}
const rad=Math.PI/180
function turn(a,b,t){
  const d=b-a
  return a+Math.atan2(Math.sin(d),Math.cos(d))*t
}

// A distance-based player. Stops are hard events even if a slow frame or a
// speed change would have jumped across one. The viewer can look around while
// paused, then return to the same path coordinate.
export class Journey{
  constructor(route,index=0,playing=false){
    this.route=route
    this.playing=playing
    this.speed=1
    this.visit(index)
  }
  get current(){return this.route.visits[this.index]}
  get next(){return this.route.visits[this.index+1]}
  get done(){return !this.next}
  get movingBetween(){return !this.done&&this.distance-this.current.d>7}
  get subject(){return this.movingBetween?this.next:this.current}
  get hint(){
    return this.movingBetween?enRoute(this.current,this.next,this.distance):this.current.tip
  }
  visit(index){
    this.index=clamp(index,0,this.route.visits.length-1)
    this.distance=this.current.d
    this.hold=this.index===0?1.8:4
    this.offsetX=this.offsetY=0
    if(this.done)this.playing=false
  }
  seek(distance){
    this.distance=clamp(distance,0,this.route.distance)
    this.index=this.route.visits.findLastIndex(p=>p.d<=this.distance+.001)
    this.hold=0;this.playing=false
    this.offsetX=this.offsetY=0
  }
  toggle(){
    if(this.done)this.visit(0)
    this.playing=!this.playing
    if(this.playing)this.hold=Math.min(this.hold,1)
  }
  step(dt){
    if(!this.playing||this.done)return
    this.offsetX*=Math.exp(-dt*3)
    this.offsetY*=Math.exp(-dt*3)
    if(this.hold>0){this.hold-=dt;return}
    const remaining=this.next.d-this.distance
    const ease=.46+.54*smooth(0,8,Math.min(remaining,this.distance-this.current.d))
    this.distance+=dt*speeds[this.speed]*ease
    if(this.distance>=this.next.d)this.visit(this.index+1)
  }
  pose(){
    const {sample}=this.route,d=this.distance
    // At a gate the next leg may double back along the exact same path.
    // Look along the active leg, not through the turnaround and back again.
    const p=sample(d),ahead=sample(Math.min(d+6,this.next?.d??d))
    const back=sample(Math.max(d-2,this.current.d))
    const heading=Math.atan2(ahead.x-back.x,ahead.z-back.z)
    const slope=Math.atan2(ahead.y-back.y,Math.max(2,Math.hypot(ahead.x-back.x,ahead.z-back.z)))
    const anchor=this.next&&this.next.d-d<d-this.current.d?this.next:this.current
    const gaze=look[anchor.spot]??(anchor.d===0?[anchor.spot===11?-90:90,4]:[anchor.spot===11?119:-93,11])
    const t=1-smooth(0,Math.min(11,(this.next?.d-this.current.d||24)*.44),Math.abs(d-anchor.d))
    const yaw=turn(heading,gaze[0]*rad,t)+this.offsetX
    const pitch=clamp(mix(clamp(slope*.6-.085,-.49,.35),gaze[1]*rad,t)+this.offsetY,-1.25,1.25)
    const y=(2*p.y+sample(d-.65).y+sample(d+.65).y)*.25+1.63
    return {x:p.x,y,z:p.z,yaw,pitch,focus:anchor.spot===1?t:0,
      widen:[2,3,6,7,13].includes(anchor.spot)?t:0}
  }
}

// A thin trail confined to the visible path, with distance in metres as UV.y.
// Terrain, architecture and vegetation still occlude it.
export function trailRibbon(route){
  const points=[],uv=[],idx=[]
  const n=Math.ceil(route.distance/.36)
  for(let i=0;i<=n;i++){
    const d=route.distance*i/n,p=route.sample(d)
    const a=route.sample(d-.6),b=route.sample(d+.6)
    const len=Math.hypot(b.x-a.x,b.z-a.z)||1
    for(const side of [-1,1]){
      points.push(p.x+side*(b.z-a.z)*.245/len,p.y+.126,p.z-side*(b.x-a.x)*.245/len)
      uv.push(side,d)
    }
    if(i){const k=i*2;idx.push(k-2,k-1,k,k,k-1,k+1)}
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    uniforms:{progress:{value:0}},
    vertexShader:`varying vec2 coord;
      void main(){coord=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 coord; uniform float progress;
      void main(){
        float s=coord.y-progress;
        float edge=abs(coord.x);
        float chevron=abs(mod(coord.y+.23*edge,4.0)-2.);
        float arrow=(1.-smoothstep(.075,.106,chevron))*(1.-smoothstep(.77,.85,edge));
        float alpha=(1.-smoothstep(.85,1.,edge))*smoothstep(.5,1.8,s)*(1.-smoothstep(14.,30.,s));
        if(alpha<.01)discard;
        vec3 c=mix(vec3(1.,.46,.072),vec3(1.8,1.68,1.16),max(arrow,1.-smoothstep(.055,.15,edge)));
        gl_FragColor=vec4(c,alpha*(.41+arrow*.57));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.name='游线标记'
  return mesh
}
