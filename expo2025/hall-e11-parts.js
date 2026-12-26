// E11 館内の面を一つの入れ物にまとめる部品。点は館内の局所座標 [u,y,v]。
// uv.x は仕上げの種別、uv.y は種別ごとの値。色は線形値で頂点へ持たせる。
import * as T from './lib/three.module.min.js'
import {O,at,row,rad,PI,sin,cos,hypot,max} from './hall-e11-plan.js'
export const K={paint:0,glow:1,floor:2,concrete:3,curtain:4,cloth:5,board:6,gold:7,black:8,wood:9,skirt:10,glass:11,seat:12,drape:13,steel:14,lamp:15,tread:16,shutter:17}
export const tone=h=>[h>>16&255,h>>8&255,h&255].map(v=>(v/255)**2.2)
export const turn=16.6*rad
export function batch(){
 const pos=[],nor=[],uv=[],col=[],idx=[]
 const vertex=(p,n,k,t,c)=>{pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);uv.push(k,t);col.push(c[0],c[1],c[2]);return pos.length/3-1}
 function poly(points,k,c,t=0){
  const [a,b]=points,d=points.at(-1),e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]]
  const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=hypot(...n)||1,m=n.map(v=>v/l)
  const i=points.map((p,j)=>vertex(p,m,k,Array.isArray(t)?t[j]:t,c))[0]
  for(let j=2;j<points.length;j++)idx.push(i,i+j-1,i+j)
 }
 // 曲面。f(i/n, j/m) が [点, uv.y, 色] を返す。法線は隣の点との差から滑らかに求める。
 function sheet(n,m,f,k,c,skip){
  const base=pos.length/3,g=[]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const [p,t=0,q=c]=f(i,j);g.push(p);vertex(p,[0,1,0],k,t,q)}
  const P=(i,j)=>g[max(0,Math.min(m,j))*(n+1)+max(0,Math.min(n,i))]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const a=P(i-1,j),b=P(i+1,j),d=P(i,j-1),e=P(i,j+1),x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[e[0]-d[0],e[1]-d[1],e[2]-d[2]]
   const q=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...q)||1,o=(base+j*(n+1)+i)*3
   nor[o]=q[0]/l;nor[o+1]=q[1]/l;nor[o+2]=q[2]/l
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){if(skip?.(i,j))continue;const a=base+j*(n+1)+i;idx.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}
 }
 // 直方体。f は箱の座標 (a,b,c) を局所座標へ写す。
 function box(f,a,A,y,Y,c,D,k,hue,t=0,faces=63){
  const p=(i,j,l)=>f(i?A:a,j?Y:y,l?D:c)
  const F=[[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]]
  F.forEach((q,i)=>{if(faces>>i&1)poly(q.map(v=>p(...v)),k,hue,t)})
 }
 function tube(a,b,r,n,k,c,R=r,cap=false,t=0){
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1,w=d.map(v=>v/l),s=Math.abs(w[1])>.9?[1,0,0]:[0,1,0]
  let x=[w[1]*s[2]-w[2]*s[1],w[2]*s[0]-w[0]*s[2],w[0]*s[1]-w[1]*s[0]];const m=hypot(...x);x=x.map(v=>v/m)
  const y=[w[1]*x[2]-w[2]*x[1],w[2]*x[0]-w[0]*x[2],w[0]*x[1]-w[1]*x[0]],i0=pos.length/3
  for(let i=0;i<=n;i++){const h=i/n*2*PI,e=[0,1,2].map(j=>x[j]*cos(h)+y[j]*sin(h));vertex([0,1,2].map(j=>a[j]+e[j]*r),e,k,t,c);vertex([0,1,2].map(j=>b[j]+e[j]*R),e,k,t,c)}
  for(let i=0;i<n;i++){const q=i0+i*2;idx.push(q,q+1,q+3,q,q+3,q+2)}
  if(cap)for(const [p,q,s2] of [[a,r,-1],[b,R,1]]){const o=vertex(p,w.map(v=>v*s2),k,t,c);for(let i=0;i<=n;i++){const h=i/n*2*PI;vertex([0,1,2].map(j=>p[j]+(x[j]*cos(h)+y[j]*sin(h))*q),w.map(v=>v*s2),k,t,c);if(i)idx.push(o,o+i,o+i+1)}}
 }
 const line=(points,r,n,k,c)=>{for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,n,k,c)}
 // fixed を真にすると世界座標へ移して仕上げる。偽なら部品の座標のまま（行列で配置するもの）。
 function geometry(fixed=true){
  const g=new T.BufferGeometry(),p=new Float32Array(pos),q=new Int8Array(nor.length),c=cos(turn),s=sin(turn)
  for(let i=0;i<p.length;i+=3){
   let [a,b,d]=[nor[i],nor[i+1],nor[i+2]]
   if(fixed){const u=pos[i],v=pos[i+2];p[i]=O[0]+c*u-s*v;p[i+2]=O[1]+s*u+c*v;[a,d]=[c*a-s*d,s*a+c*d]}
   q[i]=a*127;q[i+1]=b*127;q[i+2]=d*127
  }
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3,true))
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
  g.setAttribute('color',new T.BufferAttribute(Uint16Array.from(col,v=>Math.min(65535,Math.round(v*65535))),3,true))
  g.setIndex(new T.BufferAttribute(pos.length/3>65535?new Uint32Array(idx):new Uint16Array(idx),1));g.computeBoundingSphere()
  return g
 }
 return {poly,sheet,box,tube,line,geometry,get faces(){return idx.length/3}}
}
// 配置。中心まわりの角度 t の位置に、館の中心を向く座標系（a=右, y=上, c=中心向き）を作る。
export const ring=(r,t,y=0,tilt=0)=>(a,b,c)=>{const [u,v]=at(r-c*cos(tilt)+b*sin(tilt),t),q=t*rad;return [u+a*sin(q),y+b*cos(tilt)+c*sin(tilt),v+a*cos(q)]}
export const fan=(r,t,y=0)=>(a,b,c)=>{const [u,v]=row(r-c,t),q=t*rad;return [u+a*sin(q),y+b,v+a*cos(q)]}
export const flat=(u,y,v,h=0)=>(a,b,c)=>[u+a*cos(h)-c*sin(h),y+b,v+a*sin(h)+c*cos(h)]
