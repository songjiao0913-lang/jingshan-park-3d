import {stops} from './stops.js'
import {TAU,clamp} from './math.js'
import {visitorMap} from './visitor-map.js'

const pin=s=>s.pin??[s.aim[0],s.aim[2]]
export function atlas(park,radar){
  const n=radar.width,c=radar.getContext('2d')
  const expanded=visitorMap(park)
  function draw(ctx){
    ctx.fillStyle='#27392f';ctx.fillRect(-250,-401,500,600)
    for(let z=-100;z<=113;z+=4)for(let x=-220;x<212;x+=4){
      const h=park.ground(x,z)
      if(h>.5){
        ctx.fillStyle='rgba(229,193,117,'+(.05+Math.floor(h/5)*.047)+')'
        ctx.fillRect(x,z,4.2,4.2)
      }
    }
    function line(points,stroke,width,fill){
      ctx.beginPath()
      for(const [x,z] of points)ctx.lineTo(x,z)
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()
    }
    ctx.lineJoin='round';ctx.lineCap='round'
    for(const {p} of park.data.walls)line(p,'#ba9472',2.6)
    for(const {p} of park.paths)line(p,'#eee1be88',2.5)
    for(const {p} of park.data.buildings)line(p,'#e1b270',1,'#b98957')
  }
  const base=document.createElement('canvas')
  base.width=1000;base.height=1200
  const bc=base.getContext('2d')
  bc.scale(2,2);bc.translate(250,401)
  draw(bc)
  let route=null,sun=null
  function refresh(i,x,z,angle,distance){
    c.clearRect(0,0,n,n);c.save()
    c.translate(n/2,n/2)
    c.beginPath();c.arc(0,0,166,0,TAU);c.clip()
    c.fillStyle='#25342b';c.fillRect(-175,-175,350,350)
    const cx=route?x:clamp(x,-69,69),cz=route?z:clamp(z,-214,30),scale=route?1.45:i===10?.52:.78
    c.drawImage(base,(-250-cx)*scale,(-401-cz)*scale,500*scale,600*scale)
    c.scale(scale,scale);c.translate(-cx,-cz)
    if(route){
      c.lineJoin=c.lineCap='round'
      c.beginPath()
      for(const p of route.points)c.lineTo(p.x,p.z)
      c.strokeStyle='#2f2e20';c.lineWidth=6.5;c.stroke()
      c.strokeStyle='#ffdb86';c.lineWidth=3.8;c.stroke()
      c.beginPath()
      for(const p of route.points)if(p.d<distance)c.lineTo(p.x,p.z)
      c.lineTo(x,z)
      c.strokeStyle='#ce674a';c.stroke()
    }
    for(const [k,s] of stops.entries()){
      if(k===10||s.pin)continue
      const [a,b]=pin(s,k)
      c.beginPath();c.arc(a,b,6.6,0,TAU)
      c.fillStyle='#f7d28e';c.fill()
    }
    c.translate(x,z);c.scale(1/scale,1/scale);c.rotate(-angle+Math.PI)
    const cone=c.createLinearGradient(0,-15,0,-110)
    cone.addColorStop(0,'#ffd2916b');cone.addColorStop(1,'#ffd29100')
    c.fillStyle=cone;c.beginPath();c.moveTo(0,0);c.lineTo(59,-114);c.lineTo(-59,-114);c.fill()
    c.beginPath();c.moveTo(0,-27);c.lineTo(17,18);c.lineTo(0,10);c.lineTo(-17,18);c.closePath()
    c.fillStyle='#d74e2e';c.fill();c.lineWidth=4;c.strokeStyle='#fffce4';c.stroke()
    c.restore();c.save();c.translate(200,200)
    c.beginPath();c.strokeStyle='#ffeec778';c.lineWidth=1.8;c.arc(0,0,166,0,TAU);c.stroke()
    for(let j=0;j<72;j++){
      if(j>1&&j<71){
        c.strokeStyle=j%6===0?'#ffeec7':'#ffeec772'
        c.beginPath();c.moveTo(0,-175);c.lineTo(0,j%6===0?-193:-183);c.stroke()
      }
      c.rotate(TAU/72)
    }
    if(sun){
      c.save();c.rotate(-sun.yaw);c.translate(0,148)
      c.beginPath();c.arc(0,0,20,0,TAU);c.fillStyle='#1a312c';c.fill()
      c.beginPath();c.arc(0,0,8.5,0,TAU);c.fillStyle='#ffcf6e';c.fill()
      for(let i=0;i<8;i++){
        c.beginPath();c.moveTo(0,-11.5);c.lineTo(0,-16);c.strokeStyle='#ffcf6e';c.lineWidth=2.5;c.stroke();c.rotate(TAU/8)
      }
      c.restore()
    }
    c.restore()
  }
  return {refresh,expanded,setRoute(r){route=r},setSun(p){sun=p}}
}
