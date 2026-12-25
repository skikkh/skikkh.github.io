// P37 館内の立体をまとめて組む。座標は [u,y,v]。
// 頂点には滑らかな法線、版または実寸のUV、色と材質番号を持たせ、描画は不透明と透明の二回に抑える。
import * as T from './lib/three.module.min.js'
import {SIZE,area} from './hall-p37-print.js'
export const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
export const sub=(a,b)=>add(a,b,-1)
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
export const mix=(a,b,t)=>a+(b-a)*t
const TAU=2*Math.PI
export function builder(){
 const P=[],N=[],U=[],V=[],I=[]
 function point(p,n,u,v,col,k){
  P.push(p[0],p[1],p[2]);N.push(n[0]*127,n[1]*127,n[2]*127,0);U.push(u,v);V.push(col>>16&255,col>>8&255,col&255,k)
  return P.length/3-1
 }
 function quad(a,b,c,d,col,k,uv,n){
  n??=unit(cross(sub(b,a),sub(d,a)))
  const q=[a,b,c,d].map((p,i)=>point(p,n,uv?uv[2*i]:0,uv?uv[2*i+1]:0,col,k))
  I.push(q[0],q[1],q[2],q[0],q[2],q[3])
 }
 function tri(a,b,c,col,k){
  const n=unit(cross(sub(b,a),sub(c,a)));I.push(point(a,n,0,0,col,k),point(b,n,0,0,col,k),point(c,n,0,0,col,k))
 }
 // 三方向の半径ベクトルで作る箱
 function slab(o,x,y,z,col,k){
  for(const [a,b,c]of [[x,y,z],[y,z,x],[z,x,y]])for(const s of [1,-1]){
   const m=add(o,c,s),n=unit(c.map(t=>t*s))
   quad(add(add(m,a,-1),b,-1),add(add(m,a,1),b,-1),add(add(m,a,1),b,1),add(add(m,a,-1),b,1),col,k,null,n)
  }
 }
 function box(u0,u1,y0,y1,v0,v1,col,k){slab([(u0+u1)/2,(y0+y1)/2,(v0+v1)/2],[(u1-u0)/2,0,0],[0,(y1-y0)/2,0],[0,0,(v1-v0)/2],col,k)}
 function frame(axis){
  const a=unit(axis),r=unit(cross(a,Math.abs(a[1])>.95?[1,0,0]:[0,1,0]))
  return [r,cross(r,a)]
 }
 function bar(a,b,w,h,col,k){
  const d=sub(b,a),[r,s]=frame(d);slab(add(a,d,.5),d.map(x=>x/2),r.map(x=>x*w/2),s.map(x=>x*h/2),col,k)
 }
 // 格子の座標から法線を求める曲面。閉じた方向は端の接線を共有する。
 function sheet(fn,m,n,col,k,close=false){
  const g=[],start=P.length/3
  for(let i=0;i<=m;i++){const r=[];for(let j=0;j<=n;j++)r.push(fn(i/m,j/n));g.push(r)}
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   const a=g[Math.min(m,i+1)][j],b=g[Math.max(0,i-1)][j]
   const c=g[i][j===n?(close?1:n):j+1],d=g[i][j===0?(close?n-1:0):j-1]
   let e=cross(sub(c,d),sub(a,b));if(Math.hypot(...e)<1e-12)e=[0,i*2<m?-1:1,0]
   point(g[i][j],unit(e),j/n,i/m,typeof col==='function'?col(i/m,j/n):col,k)
  }
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=start+i*(n+1)+j,b=a+n+1;I.push(a,a+1,b+1,a,b+1,b)}
 }
 function lathe(o,pts,col,k,n=24){
  for(let i=0;i<pts.length-1;i++){
   const [r0,y0]=pts[i],[r1,y1]=pts[i+1]
   sheet((t,s)=>{const r=mix(r0,r1,t),a=s*TAU;return [o[0]+Math.cos(a)*r,o[1]+mix(y0,y1,t),o[2]+Math.sin(a)*r]},1,n,col,k,true)
  }
 }
 function ball(o,r,col,k,m=10,n=18,yaw=0){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  sheet((t,q)=>{const a=(t-.5)*Math.PI,b=q*TAU,x=Math.cos(a)*Math.cos(b)*r[0],z=Math.cos(a)*Math.sin(b)*r[2];return [o[0]+c*x-s*z,o[1]+Math.sin(a)*r[1],o[2]+s*x+c*z]},m,n,col,k,true)
 }
 function tube(path,r,col,k,n=8){
  const rad=typeof r==='function'?r:()=>r,m=path.length-1
  let side=frame(sub(path[1],path[0]))[0]
  const rings=path.map((p,i)=>{
   const d=unit(sub(path[Math.min(m,i+1)],path[Math.max(0,i-1)]))
   side=unit(add(side,d,-(side[0]*d[0]+side[1]*d[1]+side[2]*d[2])))
   return [p,side,cross(d,side)]
  })
  const start=P.length/3
  rings.forEach(([p,a,b],i)=>{for(let j=0;j<=n;j++){const q=j/n*TAU,e=add(a.map(x=>x*Math.cos(q)),b,Math.sin(q));point(add(p,e,rad(i/m)),e,j/n,i/m,typeof col==='function'?col(i/m):col,k)}})
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=start+i*(n+1)+j,b=a+n+1;I.push(a,a+1,b+1,a,b+1,b)}
  for(const i of [0,m]){const [p,a,b]=rings[i],n0=unit(sub(p,rings[i?m-1:1][0])),c=point(p,n0,0,0,typeof col==='function'?col(i/m):col,k);for(let j=0;j<n;j++){const e=q=>add(a.map(x=>x*Math.cos(q)),b,Math.sin(q)),x=point(add(p,e(j/n*TAU),rad(i/m)),n0,0,0,typeof col==='function'?col(i/m):col,k),y=point(add(p,e((j+1)/n*TAU),rad(i/m)),n0,0,0,typeof col==='function'?col(i/m):col,k);I.push(c,x,y)}}
 }
 const rod=(a,b,r,col,k,n=8)=>tube([a,b],r,col,k,n)
 // 断面を重ねた札板。下縁を少し張り出して一枚ずつの重なりを残す。
 function plates(sections,count,col,k,{n=24,flare=.03,from=0,to=1,edge}={}){
  const at=t=>{const x=t*(sections.length-1),i=Math.min(sections.length-2,x|0),f=x-i,a=sections[i],b=sections[i+1];return a.map((v,j)=>mix(v,b[j],f))}
  for(let i=0;i<count;i++){
   const a=at(i/count),b=at((i+1)/count)
   const loop=(q,g)=>s=>{const w=TAU*mix(from,to,s),x=Math.cos(w),z=Math.sin(w);return [q[0]+x*q[3]*(1+g),q[1],q[2]+z*q[4]*(1+g)]}
   const lo=loop(a,flare),hi=loop(b,0),m1=edge?.88:1
   sheet((t,s)=>{const p=lo(s),q=hi(s);return add(p,sub(q,p),t)},1,n,col,k,to-from===1)
   if(edge)sheet((t,s)=>{const p=lo(s),q=hi(s);return add(add(p,sub(q,p),t*(1-m1)),unit([p[0]-a[0],0,p[2]-a[2]]),.0022)},1,n,edge,k===9?21:k,to-from===1)
  }
 }
 // 版の一部を張る。right/up は半分の寸法、法線側に面を出す。
 function print(o,right,up,key,col=0xffffff,k=6,part=[0,0,1,1]){
  const [x,y,w,h]=area[key],a=x+w*part[0],b=y+h*part[1],c=x+w*part[2],d=y+h*part[3],n=unit(cross(right,up))
  const q=[[-1,-1,a,d,0],[1,-1,c,d,0],[1,1,c,b,255],[-1,1,a,b,255]].map(([s,t,m,l,g])=>point(add(add(o,right,s),up,t),n,m/SIZE,l/SIZE,k===6?(s>0?255:0)<<16|g<<8:col,k))
  I.push(q[0],q[1],q[2],q[0],q[2],q[3])
 }
 // from以降の頂点を、足元 o を中心に拡大し u–y 面で傾ける。
 function turn(from,o,k=1,q=0){
  const c=Math.cos(q),e=Math.sin(q)
  for(let i=from;i<P.length;i+=3){
   const x=(P[i]-o[0])*k,y=(P[i+1]-o[1])*k;P[i]=o[0]+x*c+y*e;P[i+1]=o[1]-x*e+y*c;P[i+2]=o[2]+(P[i+2]-o[2])*k
   const j=i/3*4,a=N[j],b=N[j+1];N[j]=a*c+b*e;N[j+1]=-a*e+b*c
  }
 }
 // 原点で作った物を、v の負側から見る向き（180度）で o に置く。
 function about(from,o){for(let i=from;i<P.length;i+=3){P[i]=o[0]-P[i];P[i+1]+=o[1];P[i+2]=o[2]-P[i+2];const j=i/3*4;N[j]*=-1;N[j+2]*=-1}}
 // 陰関数の等値面。石像のように部位が溶け合う形へ使う。
 function blob(o,lo,hi,step,fn,col,k){
  const m=lo.map((a,i)=>Math.ceil((hi[i]-a)/step)+1),[X,Y,Z]=m,F=new Float32Array(X*Y*Z),id=new Int32Array(X*Y*Z).fill(-1),at=(x,y,z)=>x+X*(y+Y*z)
  for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++)F[at(x,y,z)]=fn(lo[0]+x*step,lo[1]+y*step,lo[2]+z*step)
  for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){
   let n=0,c=[0,0,0]
   for(let a=0;a<8;a++)for(const d of [1,2,4])if(!(a&d)){
    const q=[a&1,a>>1&1,a>>2&1],r=[...q];r[d===1?0:d===2?1:2]=1
    const f=F[at(x+q[0],y+q[1],z+q[2])],g=F[at(x+r[0],y+r[1],z+r[2])]
    if(f<0!==g<0){const t=f/(f-g);n++;for(let i=0;i<3;i++)c[i]+=q[i]+(r[i]-q[i])*t}
   }
   if(!n)continue
   const p=[x,y,z].map((v,i)=>lo[i]+(v+c[i]/n)*step),h=step*.7,g=unit([0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=h;b[i]-=h;return fn(...a)-fn(...b)}))
   id[at(x,y,z)]=point(add(o,p),g,0,0,col,k)
  }
  for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){
   const f=F[at(x,y,z)]<0
   for(const [d,a,b]of [[[1,0,0],[0,1,0],[0,0,1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,0,1],[1,0,0],[0,1,0]]]){
    if(f===F[at(x+d[0],y+d[1],z+d[2])]<0)continue
    const v=(i,j)=>id[at(x-i*a[0]-j*b[0],y-i*a[1]-j*b[1],z-i*a[2]-j*b[2])],q=[v(0,0),v(1,0),v(1,1),v(0,1)]
    if(q.includes(-1))continue
    f?I.push(q[0],q[1],q[2],q[0],q[2],q[3]):I.push(q[0],q[2],q[1],q[0],q[3],q[2])
   }
  }
 }
 function mesh(mat,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3))
  g.setAttribute('normal',new T.BufferAttribute(new Int8Array(N),4,true))
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(U),2))
  g.setAttribute('finish',new T.BufferAttribute(new Uint8Array(V),4))
  g.setIndex(new T.BufferAttribute(P.length/3>65535?new Uint32Array(I):new Uint16Array(I),1))
  g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name=name;m.userData.group=60
  return m
 }
 return {P,I,turn,about,blob,point,quad,tri,slab,box,bar,sheet,lathe,ball,tube,rod,plates,print,mesh}
}
