// C10 モナコ館の館内で共用する座標と立体の組み立て。単位はm、角度は度。
// 円の中心と半径は近景5・6の外壁の頂点から最小二乗で求めた（残差0.2〜24mm）。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'

export const pi=Math.PI,rad=pi/180
export const core=[32.8478,-266.9091],coreR=4.508
export const cove=[29.0364,-265.1341],coveR=3.975
export const lab=[32.4641,-256.6505],labR=3.0361
export const sea=[22.8541,-239.2762],seaR=3.8629
export const porch=[22.9084,-239.3862],porchR=5.4854
// 1階床、中2階床、中2階の下端、上の白い天井、映像室の膜天井。
export const F1=.03,F2=2.99,SOFFIT=2.62,CEIL=5.12,FILM=4.85
// 出展者の平面図は会場座標に対して88.7度回っている。
export const TURN=-88.7

export const on=([x,z],r,a)=>[x+r*Math.cos(a*rad),z+r*Math.sin(a*rad)]
export const up=([x,z],y)=>[x,y,z]
export const wrap=a=>((a%360)+360)%360
export function polar([x,z],u,v){
 return [Math.hypot(u-x,v-z),wrap(Math.atan2(v-z,u-x)/rad)]
}
export function away(x,z,[a,b],[c,d]){
 const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
 return Math.hypot(x-a-u*t,z-b-v*t)
}
export function within(x,z,poly){
 let inside=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
 }
 return inside
}
// 折れ線の間を滑らかにつなぐ。海の展示館の低い台の縁に使う。
export function smooth(points,steps=5,closed=true){
 const n=points.length,out=[],at=i=>closed?points[(i+n)%n]:points[Math.max(0,Math.min(n-1,i))]
 for(let i=0;i<(closed?n:n-1);i++){
  const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)]
  for(let j=0;j<steps;j++){
   const t=j/steps
   out.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))
  }
 }
 if(!closed)out.push(points[n-1])
 return out
}

// 仕上げ番号。シェーダーの分岐と一致させる。
export const MATTE=1,GLOW=2,WOOD=3,STEEL=4,MEMBRANE=5,WATER=6,FLOOR=7,LED=8,TROUGH=9,LAMP=10,FRESCO=11,TOWER=12,FOIL=13,CLOTH=14,TUBE=15,SATIN=16
export const mat=(hex,k=MATTE,v=0)=>({c:[(hex>>16&255)/255,(hex>>8&255)/255,(hex&255)/255],k,v})

export function builder(){
 const pos=[],col=[],tex=[],idx=[]
 let map=null
 // 局所座標で組んだ物を、向きと位置を変えて置く。
 const frame=f=>{map=f}
 function face(m,points,uv){
  const n=pos.length/3
  for(let i=0;i<points.length;i++){
   const w=map?map(points[i]):points[i]
   pos.push(w[0],w[1],w[2]);col.push(m.c[0],m.c[1],m.c[2])
   if(uv)tex.push(uv[i][0],uv[i][1]);else tex.push(-m.k,m.v)
  }
  for(let i=2;i<points.length;i++)idx.push(n,n+i-1,n+i)
 }
 // 読む人から見てaが左、bが右。
 function wall(m,a,b,y,h,rect){
  const p=[[a[0],y,a[1]],[b[0],y,b[1]],[b[0],h,b[1]],[a[0],h,a[1]]]
  face(m,p,rect&&[[rect[0],rect[1]],[rect[2],rect[1]],[rect[2],rect[3]],[rect[0],rect[3]]])
 }
 function poly(m,points,y){
  const shape=points.map(([x,z])=>new T.Vector2(x,z))
  for(const t of T.ShapeUtils.triangulateShape(shape,[]))face(m,t.map(i=>[points[i][0],y,points[i][1]]))
 }
 const count=(a,b,r)=>Math.max(1,Math.ceil(Math.abs(b-a)/(r>2?5:r>.5?9:r>.12?18:30)))
 // 円弧の壁。rectを渡すと角度の始まりを左として印刷面を張る。
 function arc(m,o,r,a,b,y,h,rect,n=count(a,b,r)){
  for(let i=0;i<n;i++){
   const s=a+(b-a)*i/n,t=a+(b-a)*(i+1)/n
   const lo=typeof y==='function'?[y(s),y(t)]:[y,y],hi=typeof h==='function'?[h(s),h(t)]:[h,h]
   const p=on(o,r,s),q=on(o,r,t)
   const k=rect&&[rect[0]+(rect[2]-rect[0])*i/n,rect[0]+(rect[2]-rect[0])*(i+1)/n]
   face(m,[[p[0],lo[0],p[1]],[q[0],lo[1],q[1]],[q[0],hi[1],q[1]],[p[0],hi[0],p[1]]],
    rect&&[[k[0],rect[1]],[k[1],rect[1]],[k[1],rect[3]],[k[0],rect[3]]])
  }
 }
 function sector(m,o,r,R,a,b,y,n=count(a,b,R)){
  const f=typeof y==='function'?y:()=>y
  for(let i=0;i<n;i++){
   const s=a+(b-a)*i/n,t=a+(b-a)*(i+1)/n
   const p=[[r,s],[R,s],[R,t],[r,t]].map(([q,w])=>up(on(o,q,w),f(w)))
   if(r<.001)p.pop()
   face(m,p)
  }
 }
 // 断面[r,y]を回転した面。先頭から末尾へ順につなぐ。
 function lathe(m,o,profile,a=0,b=360,n){
  for(let i=1;i<profile.length;i++){
   const [r,y]=profile[i-1],[R,h]=profile[i],M=Array.isArray(m)?m[i-1]:m
   if(!M)continue
   const k=n||count(a,b,Math.max(r,R))
   for(let j=0;j<k;j++){
    const s=a+(b-a)*j/k,t=a+(b-a)*(j+1)/k
    const p=[up(on(o,r,s),y),up(on(o,r,t),y),up(on(o,R,t),h),up(on(o,R,s),h)]
    face(M,r<.001?p.slice(1):R<.001?p.slice(0,3):p)
   }
  }
 }
 // 幅w、奥行dの箱。aは幅方向の会場角度。
 function box(m,x,z,y,w,h,d,a=0){
  const c=Math.cos(a*rad),s=Math.sin(a*rad),q=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
  const p=[q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2)]
  for(let i=0;i<4;i++)wall(m,p[i],p[(i+1)%4],y,y+h)
  for(const l of [y,y+h])face(m,p.map(v=>up(v,l)))
 }
 function rod(m,a,b,r,R=r,n=8,cap=true){
  const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
  const u=new T.Vector3().crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),v=new T.Vector3().crossVectors(d,u)
  const ring=(p,s)=>Array.from({length:n},(_,i)=>{const t=2*pi*i/n,c=Math.cos(t)*s,e=Math.sin(t)*s;return [p[0]+u.x*c+v.x*e,p[1]+u.y*c+v.y*e,p[2]+u.z*c+v.z*e]})
  const l=ring(a,r),h=ring(b,R)
  for(let i=0;i<n;i++){const j=(i+1)%n;face(m,[l[i],l[j],h[j],h[i]])}
  if(cap){face(m,l);face(m,h)}
 }
 const post=(m,[x,z],y,h,r,R=r,n=12)=>rod(m,[x,y,z],[x,h,z],r,R,n)
 // 傾いた円板。向きは法線の会場角度と仰角。
 function disc(m,p,r,yaw,pitch,rect,n=28,inner=0){
  const c=Math.cos(yaw*rad),s=Math.sin(yaw*rad),e=Math.cos(pitch*rad),f=Math.sin(pitch*rad)
  const right=[s,0,-c],high=[-c*f,e,-s*f]
  const at=(q,t)=>[0,1,2].map(i=>p[i]+q*(Math.cos(t)*right[i]+Math.sin(t)*high[i]))
  const tint=t=>rect&&[rect[0]+(rect[2]-rect[0])*(.5+.5*Math.cos(t)),rect[1]+(rect[3]-rect[1])*(.5+.5*Math.sin(t))]
  if(inner){
   for(let i=0;i<n;i++){const a=2*pi*i/n,b=2*pi*(i+1)/n;face(m,[at(inner,a),at(r,a),at(r,b),at(inner,b)])}
  }else{
   const l=Array.from({length:n},(_,i)=>2*pi*i/n)
   face(m,l.map(t=>at(r,t)),rect&&l.map(tint))
  }
  return at
 }
 // 点列に沿って板を立てる。木の枝状の部材に使う。nは板の厚み方向[x,z]。
 function plank(m,line,[nx,nz],thick){
  const h=thick/2
  for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[c,d]=line[i]
   for(const s of [-h,h])face(m,[a,b,d,c].map(p=>[p[0]+nx*s,p[1],p[2]+nz*s]))
   for(const [p,q] of [[a,c],[b,d]])face(m,[[p,-h],[q,-h],[q,h],[p,h]].map(([v,s])=>[v[0]+nx*s,v[1],v[2]+nz*s]))
  }
  for(const [a,b] of [line[0],line[line.length-1]])face(m,[[a,-h],[b,-h],[b,h],[a,h]].map(([v,s])=>[v[0]+nx*s,v[1],v[2]+nz*s]))
 }
 function finish(name,material,parent){
  if(!idx.length)return null
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(idx,1):new T.Uint16BufferAttribute(idx,1))
  g.computeBoundingSphere()
  const mesh=new T.Mesh(g,material)
  mesh.name='C10 '+name;mesh.userData.group=5
  if(parent)attachDetail(parent,mesh)
  return mesh
 }
 return {frame,face,wall,poly,arc,sector,lathe,box,rod,post,disc,plank,finish,get faces(){return idx.length/3}}
}
