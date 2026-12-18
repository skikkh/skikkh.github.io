// 風の広場。a は広場側から建物へ、b は通りを南西へ進む向き。単位は m。
import * as T from './lib/three.module.min.js'
const cx=.83082827,sz=.55652887,ox=-579.94689,oz=-680.955632
export const site=(a,b,h)=>[ox+cx*a-sz*b,h,oz+sz*a+cx*b]
export const along=(x,z)=>[(x-ox)*cx+(z-oz)*sz,(z-oz)*cx-(x-ox)*sz]
export const mix=([x,y],[u,v],t)=>[x+(u-x)*t,y+(v-y)*t]
export const at=([x,y],r,angle)=>[x+r*Math.cos(angle),y+r*Math.sin(angle)]
export const rad=d=>d*Math.PI/180
export const length=([x,y],[u,v])=>Math.hypot(x-u,y-v)
export function side(a,b){
 const r=length(a,b),c=(b[0]-a[0])/r,s=(b[1]-a[1])/r
 return (u,v=0)=>[a[0]+c*u-s*v,a[1]+s*u+c*v]
}
export function within(x,z,A,B,w){
 const u=B[0]-A[0],v=B[1]-A[1],a=x-A[0],b=z-A[1]
 const t=Math.min(1,Math.max(0,(u*a+v*b)/(u*u+v*v)))
 return (a-u*t)**2+(b-v*t)**2<w*w
}
export function inside(x,z,loop,w=.115){
 let hit=false
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  const a=loop[j],b=loop[i]
  if(within(x,z,a,b,w))return true
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit
 }
 return hit
}
export function buildPart(){
 const xyz=[],idx=[],rgb=[],tex=[]
 function polygon(v,col,k=0,d=0,offset=0){
  const start=xyz.length/3
  for(let i=0;i<v.length;i++){
   const [a,b,h]=v[i];xyz.push(...site(a,b,h))
   const c=typeof col==='number'?col:col[i]
   rgb.push((c>>16)/255,(c>>8&255)/255,(c&255)/255)
   const u=i===1||i===2?d:0
   if(k===5)tex.push(offset+u,h)
   else tex.push(-2-u,k)
   if(i>=2)idx.push(start,start+i-1,start+i)
  }
 }
 function wall(a,b,y,h,col,k=0,end=h,low=y,offset=0){
  polygon([[...a,y],[...b,low],[...b,end],[...a,h]],col,k,length(a,b),offset)
 }
 function lid(a,b,w,h,col,k=0,slope=h,down=false){
  const s=side(a,b),l=length(a,b),e=w*(down?.5:-.5)
  polygon([[...s(0,-e),h],[...s(l,-e),slope],[...s(l,e),slope],[...s(0,e),h]],col,k,l)
 }
 function bar(a,b,y,h,w,col,k=0,dy=0){
  const s=side(a,b),l=length(a,b),e=w*.5
  const v=[s(0,-e),s(l,-e),s(l,e),s(0,e)]
  for(let i=0;i<4;i++){
   const j=(i+1)%4,a=i===1||i===2?dy:0,b=j===1||j===2?dy:0
   wall(v[j],v[i],y+b,h+b,col,k,h+a,y+a)
  }
  lid(a,b,w,h,col,k,h+dy)
  if(y>.012||dy>0)lid(a,b,w,y,col,k,y+dy,true)
 }
 function pole(p,y,h,w,c,t=0){
  const v=at(p,w/2,t);bar(mix(v,p,2),v,y,h,w,c)
 }
 function round(p,y,h,bottom,top,col,n=12){
  const vs=[]
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n
   const v=[...at(p,top,a),h];vs.push(v)
   polygon([v,[...at(p,top,b),h],[...at(p,bottom,b),y],[...at(p,bottom,a),y]],col)
  }
  polygon(vs.reverse(),col)
 }
 function mesh(mat,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,mat)
  m.name=name;return m
 }
 return {polygon,wall,lid,bar,pole,round,mesh}
}
