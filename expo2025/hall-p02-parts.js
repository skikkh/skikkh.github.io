// P02 の部材。右u・高さy・奥から手前v を並べ、色と仕上げの種別を頂点に持たせて一括で描く。
import * as T from './lib/three.module.min.js'
import {sheet} from './hall-p02-art.js'
// 仕上げの種別
export const PAINT=0,WOOD=1,LAMP=2,PRINT=3,SCREEN=4,FLOOR=5,PLASTER=7,METAL=8,BAMBOO=9,LEAF=10,CITY=11,GLASS=12,NET=13,LATTICE=14,WAVE=17,CLOTH=18,SKY=20,WEAVE=21
const tau=Math.PI*2
const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]}
export const V={add,sub,cross,unit}
// 印刷面の一部だけを使う。割合は左・上・幅・高さ。
export const crop=(name,x,y,w,h)=>{const [a,b,c,d]=sheet[name];return [a+x*c,b+y*d,w*c,h*d]}
const region=r=>typeof r==='string'?sheet[r]:r
export function builder(){
 const P=[],U=[],K=[],I=[]
 let base=0
 function point(a,c,k,s=0,t=0){
  P.push(a[0],a[1]+base,a[2]);K.push(c>>16,c>>8&255,c&255,k);U.push(s,t)
  return P.length/3-1
 }
 const place=(r,s,t)=>[(r[0]+1.5+s*(r[2]-3))/2048,1-(r[1]+1.5+(1-t)*(r[3]-3))/2048]
 function tri(a,b,c,col,k=0){const i=point(a,col,k);point(b,col,k);point(c,col,k);I.push(i,i+1,i+2)}
 function quad(a,b,c,d,col,k=0){const i=point(a,col,k);point(b,col,k);point(c,col,k);point(d,col,k);I.push(i,i+1,i+2,i,i+2,i+3)}
 // 正面から見て左下a・右下b・高さh。upを渡すと傾いた面にも貼れる。
 function sign(a,b,h,name,k=PRINT,col=0xffffff,up=[0,1,0]){
  const r=region(name),q=[a,b,add(b,up,h),add(a,up,h)],st=[[0,0],[1,0],[1,1],[0,1]],i=P.length/3
  q.forEach((p,j)=>point(p,col,k,...place(r,...st[j])))
  I.push(i,i+1,i+2,i,i+2,i+3)
 }
 // 平面上の折れ線に沿って連続する印刷面・壁
 function strip(line,y0,y1,name,k=SCREEN,col=0xffffff){
  const run=[0];for(let i=1;i<line.length;i++)run.push(run[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const r=name&&region(name),n=P.length/3,all=run[run.length-1]
  line.forEach(([u,v],i)=>{const s=run[i]/all;point([u,y0,v],col,k,...(r?place(r,s,0):[0,0]));point([u,y1,v],col,k,...(r?place(r,s,1):[0,0]))})
  for(let i=0;i<line.length-1;i++){const j=n+2*i;I.push(j,j+2,j+3,j,j+3,j+1)}
 }
 // 二つの折れ線の間を張る
 function loft(a,b,col,k=0){
  const n=P.length/3
  a.forEach((p,i)=>{point(p,col,k);point(b[i],col,k)})
  for(let i=0;i<a.length-1;i++){const j=n+2*i;I.push(j,j+2,j+3,j,j+3,j+1)}
 }
 function poly(line,holes,y,col,k=0,map){
  const vec=l=>l.map(([u,v])=>new T.Vector2(u,v)),outline=vec(line),inner=holes.map(vec)
  const faces=T.ShapeUtils.triangulateShape(outline,inner),n=P.length/3
  for(const p of [outline,...inner].flat())point(map?map(p.x,p.y):[p.x,y,p.y],col,k)
  for(const f of faces)I.push(n+f[0],n+f[1],n+f[2])
 }
 function prism(o,x,y,z,col,k=0,open=0){
  const n=P.length/3
  for(const i of [-.5,.5])for(const [j,l] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])point(add(add(add(o,x,i),y,j),z,l),col,k)
  if(!(open&1))I.push(n,n+1,n+2,n,n+2,n+3,n+4,n+5,n+6,n+4,n+6,n+7)
  for(let i=0;i<4;i++){if(open&2&&i===3)continue;const a=n+i,b=n+(i+1)%4;I.push(a,b,b+4,a,b+4,a+4)}
 }
 // 中心と寸法の箱。yは下端。
 const box=(u,y,v,w,h,d,col,k=0)=>prism([u,y+h/2,v],[w,0,0],[0,h,0],[0,0,d],col,k)
 const slab=(u0,v0,u1,v1,y0,y1,col,k=0)=>box((u0+u1)/2,y0,(v0+v1)/2,u1-u0,y1-y0,v1-v0,col,k)
 // 平面の線分に立つ壁
 function wall([a,b,c,d,lo,hi,t,col,k=0]){
  const l=Math.hypot(c-a,d-b);prism([(a+c)/2,(lo+hi)/2,(b+d)/2],[c-a,0,d-b],[0,hi-lo,0],[-(d-b)/l*t,0,(c-a)/l*t],col,k)
 }
 function frame(a,b){const x=unit(sub(b,a)),u=unit(cross(x,Math.abs(x[1])>.98?[0,0,1]:[0,1,0]));return [x,u,cross(x,u)]}
 function beam(a,b,w,h,col,k=0){const [,u,v]=frame(a,b);prism([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],sub(b,a),v.map(x=>x*h),u.map(x=>x*w),col,k)}
 function rod(a,b,r,col,k=0,n=6,s=r,cap=true){
  const [,u,v]=frame(a,b),j=P.length/3
  for(let i=0;i<n;i++){const t=tau*i/n,d=add(u.map(x=>x*Math.cos(t)),v,Math.sin(t));point(add(a,d,r),col,k);point(add(b,d,s),col,k)}
  for(let i=0;i<n;i++){const p=j+2*i,q=j+2*((i+1)%n);I.push(p,q,q+1,p,q+1,p+1)}
  if(cap)for(let i=2;i<n;i++){I.push(j,j+2*(i-1),j+2*i,j+1,j+2*i+1,j+2*i-1)}
 }
 // 折れ線に沿う丸棒。継目は同じ断面でつなぐ。
 function pipe(line,r,col,k=0,n=6){
  const j=P.length/3
  let u=null
  line.forEach((p,i)=>{
   const x=unit(sub(line[Math.min(i+1,line.length-1)],line[Math.max(0,i-1)]))
   if(!u)u=unit(cross(x,Math.abs(x[1])>.98?[0,0,1]:[0,1,0]));else u=unit(sub(u,x.map(q=>q*(u[0]*x[0]+u[1]*x[1]+u[2]*x[2]))))
   const v=cross(x,u)
   for(let m=0;m<n;m++){const t=tau*m/n;point(add(add(p,u,Math.cos(t)*(Array.isArray(r)?r[i]:r)),v,Math.sin(t)*(Array.isArray(r)?r[i]:r)),col,k)}
  })
  for(let i=0;i<line.length-1;i++)for(let m=0;m<n;m++){const a=j+i*n+m,b=j+i*n+(m+1)%n;I.push(a,b,b+n,a,b+n,a+n)}
 }
 // 回転体。[半径,高さ]の列。広げる率 su,sv で楕円にする。
 function lathe(u,v,prof,col,k=0,n=16,su=1,sv=1){
  const j=P.length/3,m=prof.length
  for(const [r,y] of prof)for(let i=0;i<n;i++){const t=tau*i/n;point([u+Math.cos(t)*r*su,y,v+Math.sin(t)*r*sv],col,k)}
  for(let l=0;l<m-1;l++)for(let i=0;i<n;i++){const a=j+l*n+i,b=j+l*n+(i+1)%n;I.push(a,b,b+n,a,b+n,a+n)}
 }
 const disc=(u,y,v,r,col,k=0,n=10,sv=1)=>lathe(u,v,[[r,y],[0,y]],col,k,n,1,sv)
 // 車輪
 function wheel(o,axis,r,col=0x23252a,rim=0xb9bdc0,spokes=8){
  const [,u,v]=frame(o,add(o,axis)),at=(t,q)=>add(add(o,u,Math.cos(t)*q),v,Math.sin(t)*q),n=18
  pipe(Array.from({length:n+1},(_,i)=>at(tau*i/n,r)),.022,col,0,5);pipe(Array.from({length:n+1},(_,i)=>at(tau*i/n,r-.035)),.011,rim,METAL,4)
  for(let i=0;i<spokes;i++)rod(o,at(tau*i/spokes+.2,r-.03),.0035,rim,METAL,3,.0035,false)
  rod(add(o,axis,-.04),add(o,axis,.04),.025,rim,METAL,6)
 }
 function mesh(material,name,matrix){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  const uv=new Uint16Array(U.length);for(let i=0;i<uv.length;i++)uv[i]=Math.round(Math.min(1,Math.max(0,U[i]))*65535)
  g.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  g.setAttribute('finish',new T.Uint8BufferAttribute(K,4))
  g.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1))
  g.computeBoundingSphere();g.computeBoundingBox()
  const m=new T.Mesh(g,material)
  m.name=name;m.matrix.copy(matrix);m.matrixAutoUpdate=false
  return m
 }
 // 屋外用。会場の共通材質で描くため、色を線形の8bitで持つ。venue は外壁照明の区分で、竹の外装だけに渡す。
 function lit(material,name,matrix,venue){
  const n=P.length/3,g=new T.BufferGeometry(),tone=Array.from({length:256},(_,i)=>{const c=i/255;return Math.round(255*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4))})
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  const col=new Uint8Array(n*4),up=new Int8Array(n*4)
  for(let i=0;i<n;i++){for(let k=0;k<3;k++)col[i*4+k]=tone[K[i*4+k]];col[i*4+3]=255;up[i*4+1]=127}
  g.setAttribute('color',new T.BufferAttribute(col,4,true));g.setAttribute('normal',new T.BufferAttribute(up,4,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(n*2),2,true))
  if(venue!==undefined)g.setAttribute('venue',new T.BufferAttribute(new Uint8Array(n).fill(venue),1))
  g.setIndex(n>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1))
  g.computeBoundingSphere();g.computeBoundingBox()
  const m=new T.Mesh(g,material);m.name=name;m.matrix.copy(matrix);m.matrixAutoUpdate=false
  return m
 }
 return {lit,floor:y=>{base=y},face:(a,b,c)=>{I.push(a,b,c)},get size(){return I.length/3},point,tri,quad,sign,strip,loft,poly,prism,box,slab,wall,beam,rod,pipe,lathe,disc,wheel,mesh}
}
