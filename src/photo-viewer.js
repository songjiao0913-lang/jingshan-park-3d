import {icon} from './icons.js'
import {asset} from './asset.js'
import {landmarks} from './landmarks.js'

export function lightbox(id,p,caption){
  return `<div class="lightbox">
    <div class="photo-scroll" id="photo-scroll" tabindex="0" aria-label="实拍，可轻点缩放或放大后拖动">
      <div class="photo-plate" style="aspect-ratio:${p.w}/${p.h}">
        <img draggable="false" width="${p.w}" height="${p.h}" src="${asset('/visits/'+id+'.jpg')}" alt="${caption}">
        <div id="photo-pin" aria-hidden="true" hidden><span></span></div>
      </div>
    </div>
    ${p.w/p.h>2?'<span class="photo-pan">左右拖动 · 轻点看全图</span>':''}
    ${landmarks[id]?'<button id="identify" aria-controls="landmark-key" aria-pressed="false"></button>':''}
    <button id="photo-zoom" aria-label="放大查看" aria-pressed="false">${icon('plus')}</button>
  </div>`
}

export function photoKey(id,description){
  const marks=landmarks[id]
  return `${marks?`<div id="landmark-key" role="group" aria-label="选择照片中的看点" hidden>
    ${marks.map((m,i)=>`<button data-mark="${i}" aria-pressed="false">${m.name}</button>`).join('')}
  </div>`:''}
  <p id="photo-description" aria-live="polite">${description}</p>`
}

// The plate is the exact uncropped image box in both modes. Its children
// scroll and scale together, including when only the thumbnail loads.
export function viewPhoto({id,p,step,identifying}){
  const $=key=>document.getElementById(key)
  const frame=$('photo-scroll'),plate=frame.firstElementChild,img=plate.firstElementChild
  const zoomButton=$('photo-zoom'),pin=$('photo-pin'),toggle=$('identify'),key=$('landmark-key')
  const note=$('photo-description'),description=note.textContent
  const marks=landmarks[id]
  let active=0,drag=null,width,height
  let zoomed=p.w/p.h>2&&frame.clientWidth*p.h/p.w<frame.clientHeight*.83
  img.onerror=()=>{img.onerror=null;img.src=p.thumb}

  function layout(){
    width=frame.clientWidth;height=frame.clientHeight
    const ratio=p.w/p.h,mark=identifying&&marks?.[active]
    const full=Math.min(width,height*ratio)
    const close=mark?Math.max(width*2.55,height*ratio*1.52):Math.max(width*1.66,height*ratio)
    const pixels=zoomed?Math.min(p.w,close):full
    plate.style.width=pixels+'px'
    frame.classList.toggle('magnify',zoomed)
    frame.classList.toggle('marked',!!mark)
    zoomButton.setAttribute('aria-pressed',String(zoomed))
    zoomButton.setAttribute('aria-label',zoomed?'缩小查看':'放大查看')
    zoomButton.innerHTML=icon(zoomed?'minus':'plus')
    // Scroll only the picture, without moving the surrounding route dialog.
    const offset=(size,visible,f)=>Math.max(0,Math.min(size-visible,size*f-visible*.5))
    frame.scrollLeft=offset(pixels,width,mark?mark.x:.5)
    frame.scrollTop=offset(pixels/ratio,height,mark?mark.y:.5)
    if(mark){
      pin.style.left=100*mark.x+'%'
      pin.style.top=100*mark.y+'%'
      const x=Math.max(0,(width-pixels)*.5)+pixels*mark.x-frame.scrollLeft
      const y=Math.max(0,(height-pixels/ratio)*.5)+pixels/ratio*mark.y-frame.scrollTop
      const label=pin.firstElementChild,pad=label.offsetWidth*.5+4
      label.style.left=(Math.max(pad,Math.min(width-pad,x))-x)+'px'
      const room=label.offsetHeight+(height<258?26:40)
      pin.classList.toggle('below',y<room||(y<room+48&&x<112+pad))
    }
  }
  function select(index){
    active=index
    pin.hidden=key.hidden=!identifying
    toggle.setAttribute('aria-pressed',String(identifying))
    toggle.innerHTML=icon(identifying?'check':'compass')+(identifying?'隐藏标注':'认地标')
    for(const button of key.children)button.setAttribute('aria-pressed',String(+button.dataset.mark===active))
    pin.firstElementChild.textContent=marks[active].name
    note.textContent=identifying?marks[active].note:description
    // Hiding a pin leaves the exact zoom and crop in place for comparison.
    if(identifying){zoomed=true;layout()}
    else if(!width)layout()
    else frame.classList.remove('marked')
  }
  if(toggle){
    toggle.onclick=()=>{identifying=!identifying;select(active)}
    for(const b of key.children)b.onclick=()=>select(+b.dataset.mark)
    select(0)
  }else layout()

  const resize=new ResizeObserver(()=>{
    if(!frame.isConnected||!frame.clientWidth)resize.disconnect()
    else if(width!==frame.clientWidth||height!==frame.clientHeight)layout()
  })
  resize.observe(frame)
  function zoom(){zoomed=!zoomed;layout()}
  zoomButton.onclick=zoom
  frame.onpointerdown=e=>{
    drag={x:e.clientX,y:e.clientY,left:frame.scrollLeft,top:frame.scrollTop}
    frame.setPointerCapture(e.pointerId)
  }
  frame.onpointermove=e=>{
    if(!drag||!zoomed)return
    frame.scrollLeft=drag.left+drag.x-e.clientX;frame.scrollTop=drag.top+drag.y-e.clientY
  }
  frame.onpointerup=e=>{
    if(!drag)return
    const dx=drag.x-e.clientX,dy=drag.y-e.clientY
    if(Math.abs(dx)+Math.abs(dy)<7)zoom()
    else if(!zoomed&&step&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))step(dx>0?1:-1)
    drag=null
  }
  frame.onpointercancel=()=>{drag=null}
  frame.onkeydown=e=>{
    if(!zoomed&&step&&/^Arrow(Left|Right)$/.test(e.code)){
      e.preventDefault();step(e.code==='ArrowRight'?1:-1);$('photo-scroll').focus()
    }
  }
  return ()=>identifying
}
