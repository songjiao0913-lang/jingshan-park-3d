import * as T from 'three'
import {clamp,mix} from './mesh.js'
import {stops} from './stops.js'
import {finishingPass} from './finish.js'
import {Journey,trailRibbon,speeds} from './journey.js'
const rad=Math.PI/180
const V=T.Vector3
export function navigation(renderer,scene,camera,park,light,update,map,ui){
  const canvas=renderer.domElement,aim=new V(),dir=new V()
  const draw=finishingPass(renderer)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  let mode='orbit',idx=0,phase=0,yaw=0,pitch=0,dist=0,fov=46,frame,dirty=true,last=0
  let flight=null,tour=false,keys=new Set(),panDX=0,panDY=0
  let journey=null,ribbon=null,lastReport=-1,excursion=null,sunView=false
  const lastShadow=new V(0,25,0),contacts=new Map(),stick={x:0,y:0}
  const mobile=()=>innerWidth<740
  function invalidate(){
    dirty=true
    if(!frame)frame=requestAnimationFrame(render)
  }
  function resize(){
    const dpr=Math.min(window.devicePixelRatio,1.8,Math.sqrt(2460000/(innerWidth*innerHeight)))
    renderer.setPixelRatio(dpr);renderer.setSize(innerWidth,innerHeight,false)
    camera.aspect=innerWidth/innerHeight
    camera.updateProjectionMatrix();invalidate()
  }
  function state(){return {idx,mode,tour,journey,excursion,sunView}}
  function clearRoute(){
    if(!journey)return
    scene.remove(ribbon)
    ribbon.geometry.dispose();ribbon.material.dispose()
    journey=ribbon=null
    map.setRoute?.(null)
  }
  function syncRoute(){
    idx=journey.subject.spot
    ui.change(state())
    ui.progress?.(journey)
    invalidate()
  }
  function follow(route,index=0,playing=false,saved=null){
    clearRoute();tour=false;flight=null;keys.clear();sunView=false
    panDX=panDY=stick.x=stick.y=0
    mode='path';dist=0;fov=mobile()?79:69
    journey=saved??new Journey(route,index,playing)
    excursion=null
    ribbon=trailRibbon(route);scene.add(ribbon)
    map.setRoute?.(route)
    lastShadow.set(1000,0,1000);last=performance.now()
    syncRoute()
  }
  function explore(i,walking=false){
    stop()
    if(journey)excursion=journey
    select(i,walking)
  }
  function lookAtSun(position,instant=false){
    const side=position.yaw< -Math.PI/4?16:position.yaw>Math.PI/4?17:1
    if(instant&&!journey)select(side,false,true)
    else if(!sunView||idx!==side)explore(side)
    sunView=true
    // Move along the parapet, keeping the city in frame even when the sun
    // is overhead. The button is a bearing, not a promise of a clear view.
    const x=side===16?-12.2:side===17?12.2:-.8
    const z=side===16?-6.2:side===17?-10.2:11.85
    aim.set(x,park.walkHeight(x,z)+1.76,z)
    yaw=position.yaw
    pitch=clamp(position.elevation*.41-.034,-.035,.068)
    fov=clamp(37+position.altitude*.51,37,54)
    ui.change(state());invalidate()
  }
  function releaseSun(){
    if(!sunView)return
    sunView=false;ui.change(state())
  }
  function rejoin(){
    if(excursion)follow(excursion.route,excursion.index,false,excursion)
  }
  function dismiss(){excursion=null;ui.change(state())}
  function visit(index){
    if(!journey)return
    journey.playing=false
    journey.visit(index);fov=mobile()?79:69;syncRoute()
  }
  function seek(d){
    if(!journey)return
    journey.seek(d);syncRoute()
  }
  function play(){
    if(!journey)return
    journey.toggle();last=performance.now();syncRoute()
  }
  function pace(){
    if(!journey)return
    journey.speed=(journey.speed+1)%speeds.length;syncRoute()
  }
  function select(index,walking=false,instant=false){
    clearRoute()
    idx=(index+stops.length)%stops.length
    const s=stops[idx]
    mode=walking?'walk':'orbit';phase=0;sunView=false
    keys.clear();stick.x=stick.y=0
    if(walking){
      const [x,z,h,p]=s.walk
      yaw=h*rad;pitch=p*rad;dist=0;fov=mobile()?77:65
      aim.set(x,park.walkHeight(x,z)+1.63,z)
    }else{
      const portrait=camera.aspect<.86
      const eye=new V(...(portrait&&s.portrait?s.portrait:s.eye))
      aim.set(...s.aim)
      if(portrait&&idx===0){aim.x=1.4;aim.y=47.4}
      const d=aim.clone().sub(eye)
      yaw=Math.atan2(d.x,d.z);pitch=Math.asin(d.y/d.length());dist=d.length()
      fov=s.fov||46
      if(s.pin){
        // These are actual lookouts. Turning rotates the camera in place.
        aim.copy(eye);dist=0
        if(portrait)fov+=5
      }else if(portrait&&s.portrait){
        // Pulling back over a garden wall or behind trees can hide the gate.
        // Keep an authored viewpoint and adjust the lens for narrow screens.
        fov=clamp(28/camera.aspect,48,69)
      }else if(portrait)dist*=clamp((idx===0?.76:1.01)/camera.aspect,1,2.04)
    }
    flight=!instant&&!reduce?{eye:camera.position.clone(),dir:camera.getWorldDirection(new V()),fov:camera.fov,t:0}:null
    const [sx,sz]=s.pin??[aim.x,aim.z]
    lastShadow.set(sx,park.ground(sx,sz),sz)
    light.center(...lastShadow.toArray())
    ui.change(state());invalidate()
  }
  function stop(){
    if(tour){tour=false;ui.change(state())}
    if(journey?.playing){journey.playing=false;syncRoute()}
  }
  function toggleTour(){
    if(journey){play();return}
    if(tour){stop();return}
    tour=true;sunView=false
    if(mode==='walk')select(idx)
    phase=0;ui.change(state());invalidate()
  }
  function go(i,walking=false){
    stop();select(i,walking)
  }
  function reset(){
    if(journey){
      journey.offsetX=journey.offsetY=0;fov=mobile()?79:69
      invalidate()
    }else go(idx,mode==='walk')
  }
  function toggleWalk(){
    go(idx,mode!=='walk')
    if(mode==='walk')ui.notify(mobile()||matchMedia('(pointer:coarse)').matches?'左侧摇杆行走 · 拖动画面转身':'W A S D 行走 · 拖动转身 · Shift 加速 · Esc 返回')
  }
  function zoom(amount){
    stop();releaseSun();flight=null
    if(mode!=='orbit'||stops[idx].pin)fov=clamp(fov+amount*29,18,89)
    else dist=clamp(dist*Math.exp(amount),idx===10?80:idx===0?16:10,710)
    invalidate()
  }
  function move(dt){
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    const forward=axis('KeyW','KeyS')+axis('ArrowUp','ArrowDown')-stick.y
    const side=axis('KeyD','KeyA')+axis('ArrowRight','ArrowLeft')+stick.x
    if(!forward&&!side)return
    const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')?12:stick.y||stick.x?5.6:4.4)*dt/Math.max(1,Math.hypot(forward,side))
    const steps=Math.max(1,Math.ceil(Math.abs(speed)*Math.hypot(forward,side)/.25))
    for(let i=0;i<steps;i++){
      const x=aim.x+(forward*Math.sin(yaw)-side*Math.cos(yaw))*speed/steps
      const z=aim.z+(forward*Math.cos(yaw)+side*Math.sin(yaw))*speed/steps
      if(park.canWalk(x,aim.z))aim.x=x
      if(park.canWalk(aim.x,z))aim.z=z
    }
    aim.y=park.walkHeight(aim.x,aim.z)+1.63
    if(aim.distanceTo(lastShadow)>56){lastShadow.copy(aim);light.center(...aim.toArray())}
  }
  function render(t){
    frame=null
    const dt=Math.min(.16,(t-last)/1000);last=t
    if(tour&&!flight){
      phase+=dt
      if(phase>8.2)select(idx+1)
      else if(!reduce)yaw+=dt*(idx===1?.014:.031)
    }
    if(mode==='walk'&&!flight)move(dt)
    let focus=0,widen=0
    if(journey){
      const old=journey.index
      journey.step(Math.max(0,dt))
      if(old!==journey.index||idx!==journey.subject.spot)syncRoute()
      const pose=journey.pose()
      yaw=pose.yaw;pitch=pose.pitch;aim.set(pose.x,pose.y,pose.z);focus=pose.focus;widen=pose.widen
      ribbon.material.uniforms.progress.value=journey.distance
      if(aim.distanceTo(lastShadow)>46){
        lastShadow.copy(aim)
        light.center(...lastShadow.toArray())
      }
      if(t-lastReport>100){ui.progress?.(journey);lastReport=t}
    }
    if(mode==='orbit'&&(panDX||panDY)){
      const k=Math.min(dist,180)*.00142
      aim.x=clamp(aim.x+k*(Math.cos(yaw)*panDX+Math.sin(yaw)*panDY),-240,238)
      aim.z=clamp(aim.z+k*(-Math.sin(yaw)*panDX+Math.cos(yaw)*panDY),-385,400)
      panDX=panDY=0
    }
    dir.set(Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw))
    camera.position.copy(aim).addScaledVector(dir,-dist)
    camera.position.y=Math.max(camera.position.y,park.ground(camera.position.x,camera.position.z)+1.74)
    let lens=clamp(fov*mix(1,.46,focus)+widen*(camera.aspect<.78?7:0),16,93)
    if(flight){
      flight.t+=dt
      const long=flight.eye.distanceTo(camera.position)
      const u=clamp(flight.t/(.64+Math.min(long/200,.86))),k=u*u*(3-2*u)
      camera.position.lerp(flight.eye,1-k)
      camera.position.y+=Math.sin(Math.PI*k)*Math.min(125,long*.37)
      const startYaw=Math.atan2(flight.dir.x,flight.dir.z)
      const delta=Math.atan2(Math.sin(yaw-startYaw),Math.cos(yaw-startYaw))
      const h=startYaw+delta*k,p=mix(Math.asin(flight.dir.y),pitch,k)-Math.sin(Math.PI*k)*Math.min(.72,long/300)
      dir.set(Math.sin(h)*Math.cos(p),Math.sin(p),Math.cos(h)*Math.cos(p))
      lens=mix(flight.fov,fov,k)
      if(u===1)flight=null
    }
    camera.fov=lens;camera.updateProjectionMatrix()
    if(!flight&&mode==='orbit'&&dist>0)camera.lookAt(aim)
    else camera.lookAt(dir.clone().add(camera.position))
    update(camera.position)
    light.reflect?.(camera)
    // The long overview lens must see the whole park, even on a narrow display.
    const normalFog=scene.fog.density
    scene.fog.density*=clamp(110/Math.max(110,camera.position.y),.17,1)
    draw(scene,camera)
    scene.fog.density=normalFog
    const pin=mode!=='orbit'||sunView?aim:idx===10?new V(0,0,-95):stops[idx].pin?new V(stops[idx].pin[0],0,stops[idx].pin[1]):aim
    map.refresh(idx,pin.x,pin.z,yaw,journey?.distance)
    if(dirty){dirty=false;document.body.dataset.ready='true'}
    if(tour||flight||keys.size||stick.x||stick.y||journey?.playing)invalidate()
  }
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(clamp(e.deltaY*.0015,-.45,.45))},{passive:false})
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
    stop()
  }
  canvas.onpointermove=e=>{
    const old=contacts.get(e.pointerId)
    if(!old)return
    const x=e.clientX,y=e.clientY,dx=x-old.x,dy=y-old.y
    if(dx||dy)releaseSun()
    if(contacts.size===2){
      const p=Array.from(contacts.values()).find(p=>p!==old)
      zoom(Math.log(Math.max(1,Math.hypot(p.x-old.x,p.y-old.y))/Math.max(1,Math.hypot(p.x-x,p.y-y))))
    }else if(e.buttons===2&&mode==='orbit'&&dist>0){
      panDX+=dx;panDY+=dy
    }else if(journey){
      journey.offsetX+=dx*.004
      journey.offsetY=clamp(journey.offsetY+dy*.004,-1.28,1.28)
    }else{
      yaw+=dx*.004
      pitch=mode==='walk'||dist===0?clamp(pitch+dy*.004,-1.36,1.36):clamp(pitch-dy*.004,-1.51,.18)
    }
    flight=null;contacts.set(e.pointerId,{x,y});invalidate()
  }
  canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>contacts.delete(e.pointerId)
  const joystick=document.querySelector('#stick')
  function axis(e){
    const r=joystick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
    const factor=Math.max(32,Math.hypot(x,y));stick.x=x/factor;stick.y=y/factor
    joystick.firstChild.style.transform='translate('+stick.x*30+'px,'+stick.y*30+'px)'
    invalidate()
  }
  joystick.onpointerdown=e=>{joystick.setPointerCapture(e.pointerId);axis(e)}
  joystick.onpointermove=e=>{if(joystick.hasPointerCapture(e.pointerId))axis(e)}
  joystick.onpointerup=joystick.onlostpointercapture=joystick.onpointercancel=()=>{
    stick.x=stick.y=0;joystick.firstChild.style.transform=''
  }
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return
    if(e.code==='Escape'&&document.querySelector('#sun-window:not([hidden]),#lights:not([hidden])'))return
    if(e.target?.tagName==='INPUT'&&e.code!=='Escape')return
    if(e.code==='KeyH'&&!e.repeat){ui.clean();return}
    if(e.code==='Escape'&&document.body.classList.contains('clean')){ui.clean();return}
    if(journey){
      if(e.code==='Escape')go(idx)
      else if(e.code==='ArrowLeft')visit(journey.index-(journey.movingBetween?0:1))
      else if(e.code==='ArrowRight')visit(journey.index+1)
      else if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){e.preventDefault();play()}
      else if(e.code==='KeyM'&&!e.repeat)ui.openMap()
      else if(e.code==='KeyR'&&!e.repeat)reset()
      return
    }
    if(e.code==='Escape'&&mode==='walk'){go(idx);return}
    if(e.code==='Escape'){stop();return}
    if(e.code==='KeyR'&&!e.repeat)reset()
    if(e.code==='KeyM'&&!e.repeat)ui.openMap()
    if(mode==='orbit'&&e.code==='ArrowLeft')go(idx-1)
    else if(mode==='orbit'&&e.code==='ArrowRight')go(idx+1)
    else if(/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code)){
      if(mode==='orbit'&&e.shiftKey&&e.code.startsWith('Shift'))return
      if(mode==='orbit'){stop();select(idx,true,true)}
      keys.add(e.code);e.preventDefault();invalidate()
    }
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',()=>{keys.clear();contacts.clear();joystick.onpointerup()})
  window.addEventListener('resize',resize)
  resize();select(0,false,true)
  return {go,state,toggleWalk,toggleTour,stop,reset,invalidate,follow,visit,seek,play,pace,explore,rejoin,dismiss,lookAtSun,releaseSun}
}
