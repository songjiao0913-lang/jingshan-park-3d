import * as T from 'three'
import {TAU} from './math.js'
export {TAU,clamp,smooth,mix,rng} from './math.js'
const colors=new Map()
export function rgb(c){
  if(c.isColor) return c
  if(!colors.has(c))colors.set(c,new T.Color(c))
  return colors.get(c)
}
export const tint=(c,v)=>rgb(c).clone().multiplyScalar(v)
export const tauPoint=(x,z,r,a)=>[x+Math.sin(a)*r,z+Math.cos(a)*r]

// Use a single indexed surface per material and district. Coordinates stay in metres.
export class Batch{
  constructor(){
    this.pos=[];this.cols=[];this.uv=[];this.idx=[]
    this.coatings=[]
    this.x=0;this.z=0;this.y=0;this.a=0;this.s=0;this.c=1
  }
  get count(){return this.pos.length/3}
  // Three bytes per vertex on buildings only. Pattern 1 is a ceramic tile
  // surface, 2 brickwork, 3 paving, 4 distant urban windows.
  coat(from,roughness,opening=1,pattern=0){
    this.coatings.push([from,this.count,Math.round(roughness*255),Math.round(opening*255),pattern])
  }
  place(x,y,z,a,draw){
    const state=[this.x,this.y,this.z,this.a,this.s,this.c]
    this.x+=x*this.c+z*this.s;this.z+=z*this.c-x*this.s;this.y+=y
    this.a+=a; this.s=Math.sin(this.a); this.c=Math.cos(this.a)
    draw()
    ;[this.x,this.y,this.z,this.a,this.s,this.c]=state
  }
  vertex(x,y,z,col,f=1,u=0,v=0){
    this.pos.push(this.x+x*this.c+z*this.s,this.y+y,this.z+z*this.c-x*this.s)
    const t=rgb(col)
    this.cols.push(t.r*f,t.g*f,t.b*f); this.uv.push(u,v)
  }
  sheet(w,h,col,fn,shade=1,us=1,vs=1,reverse=false,uvFn){
    const start=this.pos.length/3
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const u=i/w,v=j/h,[x,y,z]=fn(u,v)
      const [a,b]=uvFn?uvFn(u,v):[u*us,v*vs]
      this.vertex(x,y,z,typeof col==='function'?col(u,v):col,typeof shade==='function'?shade(u,v):shade,a,b)
      if(!i||!j)continue
      const r=start+j*(w+1)+i,p=r-w-2
      if(reverse)this.idx.push(p,r,p+1, p,r-1,r)
      else this.idx.push(p,p+1,r, p,r,r-1)
    }
  }
  quad(a,b,c,d,col,u=1,v=1,f=1){
    const k=this.pos.length/3
    this.vertex(...a,col,f,0,0);this.vertex(...b,col,f,u,0)
    this.vertex(...c,col,f,u,v);this.vertex(...d,col,f,0,v)
    this.idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  box(x,y,z,w,h,d,col,bottom=true){
    const l=x-w/2,r=x+w/2,u=y+h/2,v=y-h/2,n=z-d/2,m=z+d/2
    this.quad([l,v,m],[r,v,m],[r,u,m],[l,u,m],col,w,h)
    this.quad([r,v,n],[l,v,n],[l,u,n],[r,u,n],col,w,h)
    this.quad([l,v,n],[l,v,m],[l,u,m],[l,u,n],col,d,h)
    this.quad([r,v,m],[r,v,n],[r,u,n],[r,u,m],col,d,h)
    this.quad([l,u,m],[r,u,m],[r,u,n],[l,u,n],col,w,d)
    if(bottom)this.quad([l,v,n],[r,v,n],[r,v,m],[l,v,m],col,w,d,.6)
  }
  // Radii can change abruptly, for stone mouldings, column bases and finials.
  turn(x,z,profile,n=12,angle=0){
    let i=this.pos.length/3
    for(let j=0;j<profile.length;j++){
      const [y,r,col,v=1]=profile[j]
      for(let k=0;k<n;k++){
        const a=angle+TAU*k/n
        this.vertex(x+Math.sin(a)*r,y,z+Math.cos(a)*r,col,v,k/n,y)
        if(j){const a=i+k,b=i+(k+1)%n;this.idx.push(a-n,b-n,b,a-n,b,a)}
      }
      i+=n
    }
  }
  post(x,y,z,r,h,col,n=10,top=r){
    this.turn(x,z,[[y,r,col,.72],[y+h,top,col],[y+h,0,col]],n)
  }
  beam(a,b,r,col,sides=6,r2=r){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)
    if(l<.0001)return
    const q=Math.hypot(dx,dz),cx=q>.00001?dz/q:1,cz=q>.00001?-dx/q:0
    const vx=dy*cz/l,vy=(dz*cx-dx*cz)/l,vz=-dy*cx/l
    const base=this.pos.length/3
    for(let j=0;j<sides;j++){
      const angle=j*TAU/sides+Math.PI/4,t=Math.cos(angle),k=Math.sin(angle)
      const x=cx*t+vx*k,y=vy*k,z=cz*t+vz*k
      this.vertex(a[0]+r*x,a[1]+r*y,a[2]+r*z,col)
      this.vertex(b[0]+r2*x,b[1]+r2*y,b[2]+r2*z,col)
      const p=base+2*j,o=base+2*((j+1)%sides)
      this.idx.push(p,o,o+1,p,o+1,p+1)
    }
  }
  pipe(points,r,col,n=6){
    for(let i=1;i<points.length;i++)this.beam(points[i-1],points[i],r,col,n)
  }
  finish(parent,mat,cast=true,receive=true){
    if(!this.pos.length)return
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.cols,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    if(mat.userData.surface){
      const bytes=new Uint8Array(3*this.count)
      for(let i=0;i<bytes.length;i+=3){bytes[i]=211;bytes[i+1]=238}
      for(const [from,to,rough,sky,pattern] of this.coatings){
        for(let i=from*3;i<to*3;i+=3){bytes[i]=rough;bytes[i+1]=sky;bytes[i+2]=pattern}
      }
      geo.setAttribute('surface',new T.BufferAttribute(bytes,3,true))
    }
    geo.setIndex(this.idx);geo.computeVertexNormals();geo.computeBoundingSphere()
    const mesh=new T.Mesh(geo,mat)
    mesh.castShadow=cast;mesh.receiveShadow=receive
    parent.add(mesh)
    this.pos=[];this.cols=[];this.uv=[];this.idx=[];this.coatings=[]
    return mesh
  }
}
