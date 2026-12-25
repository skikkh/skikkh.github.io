// P14 ロボット＆モビリティステーションの寸法、部材の組立、館内照明の焼き込み。
// 局所座標 u=正面から見て右、y=高さ、v=奥。原点は 47-4 の正面東端。
// 円弧壁・旗・壁高は 2025年4〜10月の来場者写真3枚を同時に解いた値（調査/部屋寸法.py、残差2〜5px）。
import * as T from './lib/three.module.min.js'
export const X0=296.75392,Z0=25.38561,NX=.2849802,NZ=-.9585334
export const toWorld=(u,v)=>[X0+NZ*u-NX*v,Z0-NX*u-NZ*v]
export const toLocal=(x,z)=>[NZ*(x-X0)-NX*(z-Z0),-NX*(x-X0)-NZ*(z-Z0)]
export const FLOOR=.026
// 壁画の円弧。中心と半径、弧長sの両端、壁の高さ。
export const ARC={u:26.31,v:10.95,r:9.8,s0:-1.23,s1:22.4,h:4.3}
export const LEFT=24.55,RIGHT=36.44,FRONT=2.12,NICHE=.2,BACK=25.72,DECK=6.72
export const DOORS=[[28.4172,30.7806],[31.0094,33.3728]]
export const arc=(s,off=0)=>{
 const a=s/ARC.r,r=ARC.r-off
 return [ARC.u+r*Math.sin(a),ARC.v+r*Math.cos(a)]
}
// 部屋の輪郭。右奥の円弧端から正面壁へ戻る袖だけは写真がなく推定。
export function outline(step=.55){
 const n=Math.ceil((ARC.s1-ARC.s0)/step),list=[]
 for(let i=0;i<=n;i++)list.push(arc(ARC.s1+(ARC.s0-ARC.s1)*i/n))
 return [[LEFT,NICHE],[28.3,NICHE],[28.3,FRONT],[33.62,FRONT],...list,[LEFT,20.66]]
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
// 灯具。u,y,v、向き、強さ、開き（余弦）。円弧沿いの壁面照明は上端に扇形の明るみを作る。
export const lamps=[]
export function layLamps(){
 lamps.length=0
 for(let s=-.4;s<21.8;s+=1.12){
  const [u,v]=arc(s,1.18),[a,b]=arc(s,.02)
  lamps.push({p:[u,5.55,v],t:[a,3.35,b],e:5.4,c:.80,wall:true})
 }
 for(let v=3.2;v<20;v+=1.42)lamps.push({p:[25.3,5.55,v],t:[24.55,2.6,v+.18],e:2.3,c:.76,wall:true})
 for(const [u,v,a,b,e] of [
  [28.1,4.6,26.9,2.7,7],[27.1,5.4,25.9,1.8,6],[27.3,6.1,25.5,4.5,6],[28.7,7.1,26.6,8,8],[28.4,9.6,26.5,8.4,6],
  [29.4,4.3,29.5,3.2,5],[31.1,4.6,32.2,3.1,5],[31,5.4,32.6,6.7,8],[34.2,8.3,32.7,6.9,6],[33.6,8.8,35,8.1,6],
  [28.6,11.8,29.9,13,6],[29.5,11.1,31.1,13.3,9],[31.4,10.9,32.3,12.8,8],[33.5,13.7,31.9,15.3,8],[29.8,13.7,31,16.4,6],
  [28.8,16.3,30.1,18.1,6],[32.9,10.4,33.5,11.8,5],[27.2,12.4,27.3,14.2,6],[30.1,8.1,29.9,9.3,6],[27,17.2,27.6,18.6,5]
 ])lamps.push({p:[u,5.55,v],t:[a,.35,b],e,c:.82})
 for(const l of lamps){
  const d=l.t.map((x,i)=>x-l.p[i]),n=Math.hypot(...d)
  l.d=d.map(x=>x/n)
 }
}
// 接地影。床に置いた物の外形を [u,v,幅,奥行,向き,濃さ] で登録する。
export const grounded=[]
export function shine(x,y,z,a,b,c){
 // 白い壁と明るい床からの照り返し。天井面は黒く、上向きの面へは弱い。
 let v=.31+(b>0?.15:.05)*b+.07*(1-Math.abs(b))
 if(y>4.5)v*=clamp(1.18-(y-4.5)*.3,.42,1)
 for(const l of lamps){
  const p=x-l.p[0],q=y-l.p[1],r=z-l.p[2],d2=p*p+q*q+r*r
  if(d2>42)continue
  const d=Math.sqrt(d2)+.0001,cone=(p*l.d[0]+q*l.d[1]+r*l.d[2])/d
  if(cone<l.c-.17)continue
  const lit=-(p*a+q*b+r*c)/d
  if(lit<=0)continue
  const k=clamp((cone-l.c+.17)/.3,0,1)
  v+=l.e*lit*k*k*(3-2*k)/(d2+1.3)*(l.wall?.44:.36)
 }
 return v
}
export function floorShade(u,v){
 let k=1
 for(const [a,b,w,d,t,power] of grounded){
  const x=u-a,z=v-b,c=Math.cos(t),s=Math.sin(t)
  const p=Math.max(0,Math.abs(x*c-z*s)-w*.5),q=Math.max(0,Math.abs(x*s+z*c)-d*.5)
  const r=(p*p+q*q)/.052
  if(r<7)k*=1-power*Math.exp(-r)
 }
 return k
}
export function builder(){
 const pos=[],nor=[],tone=[],mark=[],idx=[]
 const m=new T.Matrix4(),stack=[],q=new T.Vector3(),o=new T.Vector3(),normal=new T.Matrix3()
 let glow=false
 function refresh(){normal.getNormalMatrix(m)}
 function at(u,y,v,turn,fn,pitch=0,roll=0,size=1){
  stack.push(m.clone())
  m.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,turn,roll,'YXZ')).scale(new T.Vector3(size,size,size)).setPosition(u,y,v));refresh()
  fn();m.copy(stack.pop());refresh()
 }
 // kind 0=塗装 1=印刷 2=発光 3=床 4=旗 5=映写面。gloss は1を超えると金属。
 function vert(x,y,z,a,b,c,rgb,u=0,v=0,kind=0,gloss=0){
  q.set(x,y,z).applyMatrix4(m);o.set(a,b,c).applyMatrix3(normal).normalize()
  const l=kind===2||kind===5?1:kind===4?Math.max(shine(q.x,q.y,q.z,o.x,o.y,o.z),shine(q.x,q.y,q.z,-o.x,-o.y,-o.z)):shine(q.x,q.y,q.z,o.x,o.y,o.z)
  // 右手系へ。u と v の積の向きが反転するため v を -z に置く。
  pos.push(q.x,q.y,-q.z);nor.push(o.x,o.y,-o.z)
  tone.push(rgb[0]*l,rgb[1]*l,rgb[2]*l);mark.push(u,v,kind,gloss)
  return pos.length/3-1
 }
 const tri=(a,b,c)=>idx.push(a,b,c)
 function quad(rgb,p,opt={}){
  // p: 左下、右下、右上、左上。n分割して灯りの勾配を保つ。
  const {uv=[0,0,1,1],kind=0,gloss=0,nx=1,ny=1}=opt
  const e=p[1].map((x,i)=>x-p[0][i]),f=p[3].map((x,i)=>x-p[0][i])
  const n=opt.n||[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]].map(x=>-x)
  const first=pos.length/3
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const s=i/nx,t=j/ny,w=[(1-s)*(1-t),s*(1-t),s*t,(1-s)*t]
   const [x,y,z]=[0,1,2].map(a=>p.reduce((v,k,h)=>v+k[a]*w[h],0))
   vert(x,y,z,...n,rgb,uv[0]+(uv[2]-uv[0])*s,uv[3]+(uv[1]-uv[3])*t,kind,gloss)
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const a=first+j*(nx+1)+i;tri(a,a+1,a+nx+2);tri(a,a+nx+2,a+nx+1)
  }
 }
 function box(rgb,x,y,z,w,h,d,opt={}){
  // y は下端。角を落とす場合は bevel を指定。
  const {gloss=0,kind=0,turn=0,pitch=0,roll=0}=opt
  at(x,y+h*.5,z,turn,()=>{
   const a=w*.5,b=h*.5,c=d*.5,e=Math.min(opt.bevel||0,a*.9,b*.9,c*.9)
   for(const s of [-1,1]){
    quad(rgb,[[-a+e,-b+e,s*c],[a-e,-b+e,s*c],[a-e,b-e,s*c],[-a+e,b-e,s*c]],{n:[0,0,s],gloss,kind})
    quad(rgb,[[s*a,-b+e,-c+e],[s*a,-b+e,c-e],[s*a,b-e,c-e],[s*a,b-e,-c+e]],{n:[s,0,0],gloss,kind})
    quad(rgb,[[-a+e,s*b,-c+e],[a-e,s*b,-c+e],[a-e,s*b,c-e],[-a+e,s*b,c-e]],{n:[0,s,0],gloss,kind})
    if(!e)continue
    for(const t of [-1,1]){
     quad(rgb,[[-a+e,s*b,t*(c-e)],[a-e,s*b,t*(c-e)],[a-e,s*(b-e),t*c],[-a+e,s*(b-e),t*c]],{n:[0,s,t],gloss,kind})
     quad(rgb,[[s*a,-b+e,t*(c-e)],[s*a,b-e,t*(c-e)],[s*(a-e),b-e,t*c],[s*(a-e),-b+e,t*c]],{n:[s,0,t],gloss,kind})
     quad(rgb,[[s*a,t*(b-e),-c+e],[s*a,t*(b-e),c-e],[s*(a-e),t*b,c-e],[s*(a-e),t*b,-c+e]],{n:[s,t,0],gloss,kind})
     for(const r of [-1,1]){
      const k=[[s*a,t*(b-e),r*(c-e)],[s*(a-e),t*b,r*(c-e)],[s*(a-e),t*(b-e),r*c]].map(p=>vert(...p,s,t,r,rgb,0,0,kind,gloss));tri(...k)
     }
    }
   }
  },pitch,roll)
 }
 const p0=new T.Vector3(),p1=new T.Vector3(),axis=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3()
 function rod(rgb,a,b,r,opt={}){
  const {n=6,gloss=0,kind=0,r1=r,caps=false}=opt
  p0.fromArray(a);p1.fromArray(b);axis.subVectors(p1,p0).normalize()
  side.set(Math.abs(axis.y)>.9?1:0,Math.abs(axis.y)>.9?0:1,0).cross(axis).normalize();up.crossVectors(axis,side)
  const first=pos.length/3
  for(let i=0;i<=n;i++){
   const t=2*Math.PI*i/n,c=Math.cos(t),s=Math.sin(t),x=side.x*c+up.x*s,y=side.y*c+up.y*s,z=side.z*c+up.z*s
   vert(a[0]+x*r,a[1]+y*r,a[2]+z*r,x,y,z,rgb,0,0,kind,gloss);vert(b[0]+x*r1,b[1]+y*r1,b[2]+z*r1,x,y,z,rgb,0,0,kind,gloss)
  }
  for(let i=0;i<n;i++){const k=first+2*i;tri(k,k+2,k+1);tri(k+1,k+2,k+3)}
  if(caps)for(const [e,rr,s] of [[a,r,-1],[b,r1,1]]){
   const nx=axis.x*s,ny=axis.y*s,nz=axis.z*s,c0=vert(...e,nx,ny,nz,rgb,0,0,kind,gloss);let last
   for(let i=0;i<=n;i++){
    const t=2*Math.PI*i/n,c=Math.cos(t),w=Math.sin(t)
    const k=vert(e[0]+(side.x*c+up.x*w)*rr,e[1]+(side.y*c+up.y*w)*rr,e[2]+(side.z*c+up.z*w)*rr,nx,ny,nz,rgb,0,0,kind,gloss)
    if(i)tri(c0,last,k);last=k
   }
  }
 }
 const chain=(rgb,list,r,opt)=>{for(let i=1;i<list.length;i++)rod(rgb,list[i-1],list[i],r,opt)}
 // 断面（閉じた輪）を並べて滑らかな外装を作る。
 function loft(rgb,rings,opt={}){
  const {gloss=0,close=true,cap=true,kind=0}=opt,n=rings[0].length,first=pos.length/3,k=close?n:n-1
  const get=(j,i)=>rings[clamp(j,0,rings.length-1)][close?(i+n)%n:clamp(i,0,n-1)]
  const centre=rings.map(r=>[0,1,2].map(a=>r.reduce((s,p)=>s+p[a],0)/n))
  rings.forEach((ring,j)=>ring.forEach((p,i)=>{
   const a=get(j,i+1).map((x,t)=>x-get(j,i-1)[t]),b=get(j+1,i).map((x,t)=>x-get(j-1,i)[t])
   let c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
   if(opt.out!==false&&c.reduce((s,x,t)=>s+x*(p[t]-centre[j][t]),0)<0)c=c.map(x=>-x)
   if(Math.hypot(...c)<1e-9)c=[0,1,0]
   vert(...p,...c,rgb,opt.uv?opt.uv[0]+(opt.uv[2]-opt.uv[0])*i/(n-1):0,opt.uv?opt.uv[1]+(opt.uv[3]-opt.uv[1])*j/(rings.length-1):0,kind,gloss)
  }))
  for(let j=1;j<rings.length;j++)for(let i=0;i<k;i++){
   const a=first+(j-1)*n+i,b=first+(j-1)*n+(i+1)%n;tri(a,b,a+n);tri(b,b+n,a+n)
  }
  if(cap&&close)for(const j of [0,rings.length-1]){
   const w=j?1:-1,c=centre[j],z=centre[j?j-1:1],nn=c.map((x,t)=>x-z[t])
   const v=vert(...c,...nn,rgb,0,0,kind,gloss);let last,start
   rings[j].forEach((p,i)=>{const e=vert(...p,...nn,rgb,0,0,kind,gloss);if(i)tri(v,last,e);else start=e;last=e});tri(v,last,start)
  }
 }
 function lathe(rgb,x,y,z,profile,opt={}){
  // profile は [半径, 高さ]。既定は鉛直軸。
  const {n=16}=opt
  loft(rgb,profile.map(([r,h])=>Array.from({length:n},(_,i)=>{const t=2*Math.PI*i/n;return [x+r*Math.cos(t),y+h,z+r*Math.sin(t)]})),{cap:opt.cap??true,...opt})
 }
 function ball(rgb,x,y,z,a,b=a,c=a,opt={}){
  const {n=14,rows=8,lo=-1,hi=1}=opt,rings=[]
  for(let j=0;j<=rows;j++){
   const s=lo+(hi-lo)*j/rows,t=Math.asin(clamp(s,-1,1)),h=Math.sin(t),r=Math.max(.001,Math.cos(t))
   rings.push(Array.from({length:n},(_,i)=>{const p=2*Math.PI*i/n;return [x+a*r*Math.cos(p),y+b*h,z+c*r*Math.sin(p)]}))
  }
  loft(rgb,rings,{...opt,cap:lo>-1||hi<1})
 }
 // 車輪。軸は局所x方向。
 function wheel(x,y,z,r,w,rim,opt={}){
  const black=[.021,.021,.023],n=opt.n||20
  const ring=(rr,dx)=>Array.from({length:n},(_,i)=>{const t=2*Math.PI*i/n;return [x+dx,y+rr*Math.cos(t),z+rr*Math.sin(t)]})
  loft(black,[ring(r*.68,-w*.5),ring(r*.9,-w*.5),ring(r,-w*.32),ring(r,w*.32),ring(r*.9,w*.5),ring(r*.68,w*.5)],{cap:false,gloss:.12})
  if(opt.tread!==false)for(let i=0;i<n;i++){
   const t=2*Math.PI*(i+.5)/n
   box([.012,.012,.013],x+(i%2?.18:-.18)*w,y+(r+.003)*Math.cos(t)-.006,z+(r+.003)*Math.sin(t),w*.44,.012,.018,{pitch:t})
  }
  for(const s of [-1,1]){
   const e=x+s*w*.42,c=vert(e,y,z,s,0,0,rim,0,0,0,.4);let last
   for(let i=0;i<=n;i++){const t=2*Math.PI*i/n,k=vert(e-s*.012,y+r*.7*Math.cos(t),z+r*.7*Math.sin(t),s,0,0,rim,0,0,0,.4);if(i)tri(c,last,k);last=k}
   rod([.2,.2,.21],[e-.004*s,y,z],[e+s*.012,y,z],r*.13,{n:10,caps:true,gloss:1.4})
  }
 }
 // 平面図形を厚みのある板にする。pts は板面の [x,y]、z方向に厚みd。
 function plate(rgb,pts,d,opt={}){
  const {gloss=0,z=0,kind=0}=opt,faces=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[])
  const area=pts.reduce((s,p,i)=>{const k=pts[(i+1)%pts.length];return s+p[0]*k[1]-k[0]*p[1]},0)
  for(const s of opt.back===false?[1]:[-1,1]){
   const b=pts.map(p=>vert(p[0],p[1],z+s*d*.5,0,0,s,rgb,opt.uv?opt.uv(p)[0]:0,opt.uv?opt.uv(p)[1]:0,kind,gloss))
   for(const f of faces)tri(...f.map(i=>b[i]))
  }
  pts.forEach((p,i)=>{
   const e=pts[(i+1)%pts.length],k=area>0?1:-1
   quad(opt.edge||rgb,[[p[0],p[1],z-d*.5],[e[0],e[1],z-d*.5],[e[0],e[1],z+d*.5],[p[0],p[1],z+d*.5]],{n:[k*(e[1]-p[1]),-k*(e[0]-p[0]),0],gloss})
  })
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('tone',new T.Float32BufferAttribute(tone,3))
  g.setAttribute('mark',new T.Float32BufferAttribute(mark,4))
  g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(idx,1):new T.Uint16BufferAttribute(idx,1))
  g.computeBoundingSphere();g.computeBoundingBox()
  return g
 }
 return {at,vert,tri,quad,box,rod,chain,loft,lathe,ball,wheel,plate,geometry,get count(){return pos.length/3}}
}
