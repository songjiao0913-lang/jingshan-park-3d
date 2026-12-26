import {stops} from './stops.js'
import {TAU,clamp} from './mesh.js'

const pin=(s,i)=>i===1?[0,54]:i===10?[-165,-277]:[s.aim[0],s.aim[2]]
export function atlas(park,radar){
  const n=radar.width,c=radar.getContext('2d')
  function draw(ctx,mini){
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
    for(const {p} of park.data.walls)line(p,'#ba9472',mini?2.6:1.5)
    for(const {p} of park.paths)line(p,mini?'#eee1be88':'#ede1bba6',mini?2.5:1.75)
    for(const {p} of park.data.buildings)line(p,'#e1b270',1,'#b98957')
    if(!mini)stops.forEach((s,i)=>{
      const [x,z]=pin(s,i)
      ctx.fillStyle=i===active?'#ffe4a4':'#953a27'
      ctx.strokeStyle='#fceaca';ctx.lineWidth=1.35
      ctx.beginPath();ctx.arc(x,z,13,0,TAU);ctx.fill();ctx.stroke()
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 15px Georgia'
      ctx.fillStyle=i===active?'#5d301d':'white'
      ctx.fillText(i+1,x,z+1)
    })
  }
  const base=document.createElement('canvas')
  base.width=1000;base.height=1200
  const bc=base.getContext('2d')
  bc.scale(2,2);bc.translate(250,401)
  draw(bc,true)
  let active=0,px=0,pz=0,heading=0
  function refresh(i,x,z,angle){
    active=i;px=x;pz=z;heading=angle
    c.clearRect(0,0,n,n);c.save()
    c.translate(n/2,n/2)
    c.beginPath();c.arc(0,0,166,0,TAU);c.clip()
    c.fillStyle='#25342b';c.fillRect(-175,-175,350,350)
    const cx=clamp(x,-69,69),cz=clamp(z,-214,30),scale=i===10?.52:.78
    c.drawImage(base,(-250-cx)*scale,(-401-cz)*scale,500*scale,600*scale)
    c.scale(scale,scale);c.translate(-cx,-cz)
    for(const [k,s] of stops.entries()){
      if(k===10||k===1)continue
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
    c.restore()
  }
  function expanded(el,goto){
    const ctx=el.getContext('2d');ctx.scale(1.5,1.5);ctx.translate(250,401)
    draw(ctx,false)
    ctx.fillStyle='#f3d8a0';ctx.font='16px Georgia';ctx.fillText('N ↑',204,-383)
    ctx.textAlign='left';ctx.font='14px Georgia';ctx.fillText('0',-227,185);ctx.fillText('100 m',-100,185)
    ctx.fillStyle='#f3d8a0';ctx.fillRect(-210,179,100,2)
    el.onclick=e=>{
      const {left,top,width,height}=el.getBoundingClientRect()
      const x=(e.clientX-left)/width*500-250,z=(e.clientY-top)/height*600-401
      const distances=stops.map((s,i)=>Math.hypot(pin(s,i)[0]-x,pin(s,i)[1]-z))
      goto(distances.indexOf(Math.min(...distances)))
    }
  }
  return {refresh,expanded}
}
