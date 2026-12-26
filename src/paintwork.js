import * as T from 'three'
import {Batch,TAU,rng} from './mesh.js'

// Painted surfaces share one mipmapped atlas. The ornament is an interpretation
// of the colour, rhythm and proportions in the references, not a tracing of a
// particular historic decorative scheme. In particular, the smaller inscription
// is suggested by marks rather than a fabricated transcription.
const rects={
  beam:[0,0,1024,192], clouds:[0,192,1024,144], bracket:[0,336,512,176],
  crest:[512,336,256,176], panel:[768,336,256,176],
  door:[0,512,128,512], window:[128,512,128,512], stele:[256,512,272,512],
  tablet:[528,512,176,512], relief:[704,512,320,320], pedestal:[704,832,320,192]
}
let material
function buildAtlas(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d'),rand=rng(1683)
  const yellow='#f0c16e',cream='#ffedb4',azure='#173c78',lapis='#25579b',jade='#25736a',ink='#0a2344',aqua='#99d2be',red='#792f25'
  g.lineJoin='round';g.lineCap='round'
  function line(points,fill,stroke,w=2,closed=true){
    g.beginPath()
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
    if(closed)g.closePath()
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
  }
  function box(x,y,w,h,fill,color,weight=2){
    if(fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}
    if(color){g.lineWidth=weight;g.strokeStyle=color;g.strokeRect(x,y,w,h)}
  }
  function oval(x,y,rx,ry,fill,stroke,weight=2){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU)
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.lineWidth=weight;g.strokeStyle=stroke;g.stroke()}
  }
  function turn(x,y,a,fn){
    g.save();g.translate(x,y);g.rotate(a);fn();g.restore()
  }
  function paint(name,fill,fn){
    const [x,y,w,h]=rects[name]
    g.save();g.translate(x,y)
    g.beginPath();g.rect(0,0,w,h);g.clip()
    box(0,0,w,h,fill)
    fn(w,h)
    g.restore()
  }
  function flower(x,y,r,n=8,petal=jade,edge=aqua,core=yellow){
    turn(x,y,0,()=>{
      for(let i=0;i<n;i++)turn(0,0,i*TAU/n,()=>{
        oval(0,-r*.55,r*.2,r*.38,petal,edge,Math.max(1,r*.04))
        oval(0,-r*.61,r*.058,r*.18,edge)
      })
      oval(0,0,r*.29,r*.29,core,edge,1.5)
      oval(-r*.04,-r*.04,r*.13,r*.13,edge)
    })
  }
  function curls(x,y,w,h,count,color,edge){
    const r=w/count
    for(let i=0;i<count;i++){
      turn(x+(i+.5)*r,y,i%2?Math.PI:0,()=>{
        const pts=Array.from({length:41},(_,j)=>{
          const t=j/40,a=t*Math.PI*2.38
          return [Math.cos(a)*(1-t)*.49*r,Math.sin(a)*(1-t)*h*.54]
        })
        line(pts,null,edge,h*.135,false)
        line(pts,null,color,h*.07,false)
        line([[-r*.42,-.17*h],[-r*.1,-.39*h],[r*.27,-.32*h]],null,edge,h*.042,false)
      })
    }
  }
  function field(x,y,w,h,c,fill,stroke,k){
    line([[x+c,y],[x+w-c,y],[x+w,y+h/2],[x+w-c,y+h],[x+c,y+h],[x,y+h/2]],fill,stroke,k)
  }
  paint('beam',ink,(w,h)=>{
    for(const x of [4,13,23])box(x,x,w-2*x,h-2*x,null,x===13?jade:yellow,x===13?13:3)
    for(const x of [0,809]){
      field(x+3,25,210,142,58,azure,aqua,6)
      field(x+17,32,182,128,57,jade,yellow,4)
      flower(x+108,96,58,12,lapis,cream)
    }
    field(162,22,700,148,62,lapis,cream,6)
    field(179,32,666,128,55,jade,aqua,5)
    field(196,41,632,110,50,ink,yellow,4)
    for(const x of [261,763])flower(x,96,45,10,lapis,aqua)
    field(305,51,414,90,36,azure,cream,4)
    field(315,58,394,76,30,lapis,yellow,2)
    curls(347,96,330,51,6,cream,yellow)
    for(const x of [22,w-22])for(const yy of [40,152])flower(x,yy,13,6)
  })
  paint('clouds',ink,(w,h)=>{
    box(0,7,w,h-14,azure,aqua,3)
    for(let i=0;i<8;i++){
      const x=64+i*128
      field(x-64,18,128,108,34,jade,cream,4)
      field(x-54,25,108,94,34,lapis,aqua,4)
      flower(x,72,44,8,i%2?azure:jade,yellow)
    }
  })
  paint('bracket',azure,(w,h)=>{
    box(6,6,w-12,h-12,jade,yellow,5)
    field(14,17,w-28,h-34,40,lapis,aqua,7)
    field(28,28,w-56,h-56,38,ink,yellow,5)
    for(const x of [108,404])flower(x,88,51,9,jade,aqua)
    curls(162,88,188,77,3,yellow,cream)
  })
  paint('crest',jade,(w,h)=>{
    field(4,5,w-8,h-10,49,azure,cream,6)
    field(15,13,w-30,h-26,46,lapis,yellow,5)
    flower(128,88,74,12,jade,aqua,red)
  })
  paint('panel',red,(w,h)=>{
    box(5,5,w-10,h-10,'#59251e',yellow,4)
    field(14,13,w-28,h-26,42,red,yellow,5)
    flower(128,88,62,8,red,yellow)
  })
  for(const key of ['window','door'])paint(key,'#6d2a21',(w,h)=>{
    box(1,2,w-2,h-4,null,'#ca8752',3)
    const rim=key==='door'?60:9
    box(10,rim,w-20,h-rim*2,'#251c1b',yellow,3)
    for(let i=rim+5;i<h-rim-12;i+=32){
      for(const x of [31,64,97]){
        const pts=[[x,i],[x+16,i+16],[x,i+32],[x-16,i+16]]
        line(pts,'#5d4130','#a74b37',5)
        line(pts,null,'#dda764',1.5)
        oval(x,i+15,5,9,'#e5d2ac')
        oval(x,i,3,3,yellow)
      }
    }
    if(key==='door')for(const y of [6,h-53]){
      box(7,y,w-14,47,'#5a211d','#cb8c52')
      field(20,y+6,88,36,13,red,yellow,2)
      curls(34,y+24,60,25,2,yellow,cream)
    }
  })
  function patina(w,h,n){
    for(let i=0;i<n;i++){
      const k=1+rand()**4*21
      box(rand()*w,rand()*h,k,k*(1+rand()*2),rand()<.61?'#28251e14':'#ffefda1b')
    }
  }
  paint('stele','#68645d',(w,h)=>{
    box(9,8,w-18,h-16,null,'#a09a87',9)
    for(let i=22;i<w-19;i+=11)for(let j=23;j<h-18;j+=13){
      if(rand()<.09)continue
      for(let k=0;k<7;k++)box(i+rand()*8,j+rand()*8,rand()*4+1,1.5,'#d4cbb597')
    }
    patina(w,h,2300)
  })
  paint('tablet','#bbb4a6',(w,h)=>{
    patina(w,h,1800)
    g.font='bold 66px STKaiti, KaiTi, "Songti SC", serif'
    g.textAlign='center';g.textBaseline='middle'
    Array.from('明思宗殉國處').forEach((char,i)=>{
      g.fillStyle='#efe6cf';g.fillText(char,w/2+2,70+i*75+3)
      g.fillStyle='#5c594e';g.fillText(char,w/2,70+i*75)
    })
  })
  for(const key of ['relief','pedestal'])paint(key,'#9a978e',(w,h)=>{
    for(const d of [8,19])box(d,d,w-2*d,h-2*d,null,d===8?'#6c6557':'#d8cbb4',5)
    if(key==='relief')flower(w/2,h/2,91,10,'#a59a86','#d9d1bd','#71695a')
    for(const y of [59,h-59])curls(29,y,w-58,81,4,'#e1d5bf','#716a5f')
    for(const x of [56,w-56])flower(x,h/2,42,8,'#71695a','#e1d5bf','#b9ab94')
    patina(w,h,1200)
  })
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.61,metalness:0})
}

export function paintPanel(b,key,x,y,z,w,h){
  const a=b.art??=new Batch()
  for(const k of ['x','y','z','s','c'])a[k]=b[k]
  const [left,top,width,height]=rects[key]
  const off=a.count
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    const U=(left+3+u*(width-6))/1024,V=1-(top+3+(1-v)*(height-6))/1024
    a.vertex(x+(u-.5)*w,y+(v-.5)*h,z,0xffffff,1,U,V)
  }
  a.idx.push(off,off+1,off+2,off,off+2,off+3)
}

export function finishPaint(b,group){
  if(!b.art?.count)return
  material??=buildAtlas()
  const mesh=b.art.finish(group,material,false,true)
  mesh.name='梁枋彩画与棂花'
}
