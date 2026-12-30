// S16-1 ミシュカ キッチン&バー。形・印刷面・明るさを同じ座標で組み立てる部品。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'
import {origin,toWorld,G,F2,A,F1,Fb,front,along,core,pass,ceilings,T0,barBack,hall} from './s16-miska-plan.js'
const {PI,cos,sin,hypot,min,max,abs,ceil,round,exp}=Math
// 面の種類。20 は印刷、30 は自発光の表示面、40 は切り抜き。
export const K={paint:0,metal:1,lamp:2,oak:3,woven:4,satin:5,cedar:6,slat:7,gravel:8,grate:9,stud:10,steel:11,outside:12,glaze:13,soffit:14}
const near=(p,q,a,b)=>{const u=q[0]-p[0],v=q[1]-p[1],t=max(0,min(1,((a-p[0])*u+(b-p[1])*v)/(u*u+v*v)));return [p[0]+u*t-a,p[1]+v*t-b]}
// 昼光が入る窓の線（店側）。
export const openings=[[A[0],F1],[F1,Fb],[A[0],A[1]],[A[1],A[2]],[A[2],A[3]],[A[4],A[5]],[A[6],A[7]],[A[7],A[8]],[A[8],[T0,A[8][1]]]]
// 階段室の丸い灯。[a,b,y,強さ]
export const discs=[[.75,13.35,F2+3.05,1.25],[.55,8.1,G+1.5+2.55,1.15],[.55,8.1,G+4.5+2.75,1.15],[.7,13.3,G+2.42,1.1],[.1,13.2,G+3+2.45,.9],[.9,8.0,F2+4.3,.8]]
// 店内の線状の灯。[中心a, 中心b, 長さ, 高さ]。向きは a 方向。
export const strips=[]
for(const b of [17.55,16.2])for(const a of [-3.9,-2.3])strips.push([a,b,1.15,F2+3.155])
for(let b=14.1;b>-1.6;b-=1.62){strips.push([-3.05,b,1.35,F2+3.155]);if(b>5.8&&b<14.2)strips.push([-3.05-1.55,b-.35,.9,F2+3.155]);if(b<5.4&&b>.6)strips.push([-5.7,b,1.5,F2+3.155])}
for(const b of [-4.6,-6.2,-7.8])for(const a of [-3.1,-5.2])strips.push([a,b,1.2,F2+3.755])
export const chandelier=[-5.15,-5.9,1.15,.42]
// 頂点ごとの明るさ。x 店の灯（電球色）、y 階段室の灯、z 厨房とバーの白い灯、w 昼光。
export function lightAt(x,y,z,n){
 const [nx,ny,nz]=n
 let warm=0,disc=0,cool=0,day=0
 const out=x<-.60&&z<16.6&&z>12&&y<F2-.95||y<F2-.9&&x<-2.1
 if(out){
  // 軒下。外光が奥ほど弱まる。
  const deep=min(1,max(0,(x+3)/2.2))
  day=(.80-.42*deep)*(1+.14*max(0,ny)-.30*max(0,-ny))
  disc=.10+.12*max(0,ny)
  return [0,min(1,disc),0,min(1,day)]
 }
 const stair=x>core.hall-.12&&z>core.s-.3&&(z<15.18&&!(z>15.02&&y>F2&&x<hall.recess[0])||x>.2&&z<17)||x>core.hall-.12&&x<hall.recess[0]+.05&&z<15.62&&y>F2-.1
 if(stair){
  disc=.44*(1+.10*max(0,ny)-.34*max(0,-ny))
  for(const [a,b,h,k]of discs){
   const dx=a-x,dy=h-y,dz=b-z,d=hypot(dx,dy,dz)||.1
   if(d>5.2||dy<-.7)continue
   // 上下の階の間は床と踊り場でさえぎられる。
   if(dy>3.4)continue
   disc+=k*.62*max(.06,(nx*dx+ny*dy+nz*dz)/d)/(1+.55*d*d)
  }
  return [0,min(1,disc),0,.10*max(0,nx<-.5?1:0)*(z>12.6&&z<15?1:0)]
 }
 const kitchen=x>T0+.12&&z>pass.b0-.6&&z<pass.b1+.6||x>-2.0&&z<6&&z>-5
 if(kitchen){cool=.86*(1+.08*max(0,ny)-.25*max(0,-ny));return [0,0,min(1,cool),0]}
 const deck=y<ceilings.terrace+.3&&(z>18.2+(-2.8-x)*.13+.05||x<along(max(0,z-14.9))[0]-.05&&z>14.95)
 if(deck){day=.86*(1+.10*max(0,ny)-.42*max(0,-ny));return [.03,0,0,min(1,day)]}
 const rear=z<-2.9
 warm=.27*(1+.14*max(0,ny)-.05*max(0,-ny))
 for(const [a,b,l,h]of strips){
  const dx=max(0,abs(x-a)-l/2)*Math.sign(a-x),dz=b-z,dy=h-y,d=hypot(dx,dy,dz)||.1
  if(d>4.4||rear!==(b<-2.9)&&d>2.6)continue
  warm+=.24*l*max(ny<-.5?.10:.05,(nx*dx+ny*dy+nz*dz)/d)/(.35+.42*d*d)
 }
 if(rear){const dx=chandelier[0]-x,dy=F2+2.75-y,dz=chandelier[1]-z,d=hypot(dx,dy,dz)||.1;warm+=.55*max(.12,(nx*dx+ny*dy+nz*dz)/d)/(.6+.5*d*d)}
 // 天井の木の面は、下の明るい床からの照り返しも受ける。
 if(ny<-.5&&y>F2+2.6)warm+=.16
 // 提供台の光と、バーの棚
 const dz=max(0,pass.b0-z,z-pass.b1),dk=hypot(max(0,T0-x),dz)
 if(dk<3.6)cool=.34*exp(-dk/1.1)*max(.2,nx>0?nx:ny>0?.6*ny:.2)
 // 窓からの昼光。面が窓を向くほど強い。
 let best=0
 for(const [p,q]of openings){
  const [dx,dz]=near(p,q,x,z),d=hypot(dx,dz)||.05
  if(d>7)continue
  const face=max(0,(nx*dx+nz*dz)/d),h=y-F2
  best=max(best,exp(-d/2.9)*(.24+.52*face+.26*max(0,ny)*(1-.3*step(.9,2.6,h))))
 }
 day=best*(ny<-.5?.75:1)
 return [min(1,warm),0,min(1,cool),min(1,day)]
}
function step(a,b,x){const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export function kit(mobile){
 let P=[],UV=[],C=[],S=[],R=[],L=[],I=[],marks=[]
 const parts=[],panes=[],prints=[]
 let M=[0,0,1,0,0,1],base=0
 let seed=252
 const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const place=(a,b)=>[M[0]+a*M[2]+b*M[4],M[1]+a*M[3]+b*M[5]]
 // a は手前から見て右、b は手前。区画ごとに原点と向きを置く。
 function at(a,b,angle,fn){
  const prev=M,[x,z]=place(a,b),c=cos(angle),s=sin(angle)
  M=[x,z,c*M[2]+s*M[4],c*M[3]+s*M[5],c*M[4]-s*M[2],c*M[5]-s*M[3]]
  fn();M=prev
 }
 function frame(m,fn){const prev=M;M=m;fn();M=prev}
 const turn=n=>[n[0]*M[2]+n[2]*M[4],n[1],n[0]*M[3]+n[2]*M[5]]
 function push(p,u,v,k,s,n,soft){
  const [x,z]=place(p[0],p[2]),y=p[1]+base,[X,Z]=toWorld(x,z),q=turn(n)
  P.push(X,y,Z);UV.push(u,v);C.push(k>>16&255,k>>8&255,k&255);S.push(s)
  for(const e of lightAt(x,y,z,q))L.push(round(255*e))
  if(soft){const l=hypot(...q)||1;R.push(round(127*(q[0]*origin[2]-q[2]*origin[3])/l),round(127*q[1]/l),round(127*(q[0]*origin[3]+q[2]*origin[2])/l))}
  else R.push(0,0,0)
 }
 const len=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 const flatNormal=(a,b,c)=>{const u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1;return n.map(e=>e/l)}
 function face(a,b,c,d,k,s=0,uv=null,ns=null){
  const n=P.length/3,q=d?[a,b,c,d]:[a,b,c]
  if(!uv){const u=len(a,b),v=d?len(a,d):len(b,c);uv=[[0,0],[u,0],[u,v],[0,v]]}
  const f=ns?null:flatNormal(a,b,c)
  q.forEach((p,i)=>push(p,uv[i][0],uv[i][1],k,s,ns?.[i]||f,!!ns))
  I.push(n,n+1,n+2);if(d)I.push(n,n+2,n+3)
 }
 // 上向き（up=1）か下向きの水平面。cell を渡すと光の変化に合わせて割る。
 function flat(a0,a1,b0,b1,y,k,s=0,up=1,cell=0){
  const nx=cell?max(1,round((a1-a0)/cell)):1,nz=cell?max(1,round((b1-b0)/cell)):1,n=P.length/3
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const a=a0+(a1-a0)*i/nx,b=b0+(b1-b0)*j/nz;push([a,y,b],a-a0,b-b0,k,s,[0,up,0])}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const m=n+j*(nx+1)+i;up>0?I.push(m,m+nx+1,m+nx+2,m,m+nx+2,m+1):I.push(m,m+nx+2,m+nx+1,m,m+1,m+nx+2)}
 }
 // 垂直な面。p0 から p1 は見る側から見て左から右。
 function wall(p0,p1,y0,y1,k,s=0,cell=0){
  const w=hypot(p1[0]-p0[0],p1[1]-p0[1]),nx=cell?max(1,round(w/cell)):1,ny=cell?max(1,round((y1-y0)/cell)):1,n=P.length/3
  const f=[-(p1[1]-p0[1])/w,0,(p1[0]-p0[0])/w]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const t=i/nx,y=y0+(y1-y0)*j/ny;push([p0[0]+(p1[0]-p0[0])*t,y,p0[1]+(p1[1]-p0[1])*t],w*t,y-y0,k,s,f)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const m=n+j*(nx+1)+i;I.push(m,m+1,m+nx+2,m,m+nx+2,m+nx+1)}
 }
 // 木目は長い辺に沿わせる。
 function box(a0,a1,y0,y1,b0,b1,k,s=0,open=''){
  if(a0>a1)[a0,a1]=[a1,a0]
  if(b0>b1)[b0,b1]=[b1,b0]
  const w=a1-a0,h=y1-y0,d=b1-b0,tall=h>w&&h>d
  const g=(a,b,c,e,u,v)=>face(a,b,c,e,k,s,tall?[[0,0],[0,u],[v,u],[v,0]]:u>=v?[[0,0],[u,0],[u,v],[0,v]]:[[0,0],[0,u],[v,u],[v,0]])
  if(!open.includes('s'))g([a0,y0,b1],[a1,y0,b1],[a1,y1,b1],[a0,y1,b1],w,h)
  if(!open.includes('n'))g([a1,y0,b0],[a0,y0,b0],[a0,y1,b0],[a1,y1,b0],w,h)
  if(!open.includes('e'))g([a1,y0,b1],[a1,y0,b0],[a1,y1,b0],[a1,y1,b1],d,h)
  if(!open.includes('w'))g([a0,y0,b0],[a0,y0,b1],[a0,y1,b1],[a0,y1,b0],d,h)
  if(!open.includes('t'))g([a0,y1,b1],[a1,y1,b1],[a1,y1,b0],[a0,y1,b0],w,d)
  if(!open.includes('b'))g([a0,y0,b0],[a1,y0,b0],[a1,y0,b1],[a0,y0,b1],w,d)
 }
 // 角を丸めた革張りの座面・背もたれ。
 function cushion(a0,a1,y0,y1,b0,b1,r,k,s=K.vinyl){
  if(a0>a1)[a0,a1]=[a1,a0]
  if(b0>b1)[b0,b1]=[b1,b0]
  if(mobile)return box(a0,a1,y0,y1,b0,b1,k,s,'b')
  const X=[a0,a0+r,a1-r,a1],Y=[y0,y0+r,y1-r,y1],Z=[b0,b0+r,b1-r,b1],lo=[a0+r,y0+r,b0+r],hi=[a1-r,y1-r,b1-r]
  const nrm=p=>{const n=p.map((v,i)=>v-min(hi[i],max(lo[i],v)));return hypot(...n)>1e-6?n:[0,1,0]}
  const at3=(i,j,l)=>{const p=[X[i],Y[j],Z[l]];const e=[i%3===0,j%3===0,l%3===0].filter(Boolean).length;if(e<2)return p;const c=p.map((v,m)=>min(hi[m],max(lo[m],v))),d=p.map((v,m)=>v-c[m]),t=r/hypot(...d);return c.map((v,m)=>v+d[m]*t)}
  const sheet=(f)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)];if(q.some((p,m)=>len(p,q[(m+1)%4])<1e-5&&len(p,q[(m+2)%4])<1e-5))continue
   face(...q,k,s,q.map(p=>[p[0]+p[2],p[1]]),q.map(nrm))}}
  sheet((i,j)=>at3(i,j,3));sheet((i,j)=>at3(3-i,j,0));sheet((i,j)=>at3(3,j,3-i));sheet((i,j)=>at3(0,j,i));sheet((i,j)=>at3(i,3,3-j))
 }
 // 回転体。[高さ, 半径, 色?]
 function lathe(a,b,profile,k,seg=8,s=0){
  if(mobile)seg=max(5,ceil(seg*.7))
  const n=P.length/3,d=profile.map((p,i)=>{const q=profile[max(0,i-1)],r=profile[min(profile.length-1,i+1)],y=r[0]-q[0],e=r[1]-q[1],l=hypot(y,e)||1;return [y/l,-e/l]})
  profile.forEach(([y,r,c=k],j)=>{for(let i=0;i<=seg;i++){const t=2*PI*i/seg;push([a+r*cos(t),y,b+r*sin(t)],i/seg,j/(profile.length-1),c,s,[d[j][0]*cos(t),d[j][1],d[j][0]*sin(t)],true)}})
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<seg;i++){const m=n+j*(seg+1)+i;I.push(m,m+seg+1,m+seg+2,m,m+seg+2,m+1)}
 }
 // 回転体に絵を巻く。絵の中央（u=.5）が angle の向きになる。
 function wrap(a,b,profile,r,angle,seg=12,k=0xffffff){
  if(mobile)seg=max(8,ceil(seg*.7))
  const n=P.length/3,y0=profile[0][0],y1=profile[profile.length-1][0]
  const d=profile.map((p,i)=>{const q=profile[max(0,i-1)],e=profile[min(profile.length-1,i+1)],y=e[0]-q[0],o=e[1]-q[1],l=hypot(y,o)||1;return [y/l,-o/l]})
  profile.forEach(([y,q],j)=>{for(let i=0;i<=seg;i++){const t=angle+PI-2*PI*i/seg;push([a+q*cos(t),y,b+q*sin(t)],i/seg,(y-y0)/(y1-y0),k,20,[d[j][0]*cos(t),d[j][1],d[j][0]*sin(t)],true)}})
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<seg;i++){const m=n+j*(seg+1)+i;I.push(m,m+1,m+seg+2,m,m+seg+2,m+seg+1)}
  marks.push([n,(seg+1)*profile.length,r])
 }
 // 多角形の水平面。点は a,b の並び。up=1 で上向き。
 function poly(pts,y,k,s=0,up=1,cell=0){
  let area=0;for(let i=0;i<pts.length;i++){const [p,q]=pts[i],[r,t]=pts[(i+1)%pts.length];area+=p*t-r*q}
  const list=(area>0)===(up>0)?[...pts].reverse():[...pts]
  const flip=v=>v
  for(const tri of T.ShapeUtils.triangulateShape(list.map(([x,z])=>new T.Vector2(x,z)),[])){
   const split=(t)=>{
    const e=[0,1,2].map(i=>hypot(t[i][0]-t[(i+1)%3][0],t[i][1]-t[(i+1)%3][1])),m=max(...e)
    if(!cell||m<=cell){const n=P.length/3,c=(t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(t[1][1]-t[0][1]),o=(c<0)===(up>0)?t:[t[0],t[2],t[1]];for(const p of o)push([p[0],y,p[1]],p[0],p[1],k,s,[0,up,0]);I.push(n,n+1,n+2);return}
    const i=e.indexOf(m),p=t[i],q=t[(i+1)%3],r=t[(i+2)%3],c=[(p[0]+q[0])/2,(p[1]+q[1])/2];split([p,c,r]);split([c,q,r])
   }
   split(tri.map(i=>flip(list[i])))
  }
 }
 function limb(p,q,r0,r1,k,s=0,seg=6){
  const d=[0,1,2].map(i=>q[i]-p[i]),l=hypot(...d)||1,n=d.map(v=>v/l),h=abs(n[1])>.9?[1,0,0]:[0,1,0]
  let u=[n[1]*h[2]-n[2]*h[1],n[2]*h[0]-n[0]*h[2],n[0]*h[1]-n[1]*h[0]];const m=hypot(...u);u=u.map(v=>v/m)
  const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],o=P.length/3
  for(const [c,r,v]of [[p,r0,0],[q,r1,l]])for(let i=0;i<=seg;i++){const t=2*PI*i/seg,e=[0,1,2].map(j=>cos(t)*u[j]+sin(t)*w[j]);push(c.map((x,j)=>x+r*e[j]),i/seg*.2,v,k,s,e,true)}
  for(let i=0;i<seg;i++)I.push(o+i,o+i+1,o+seg+2+i,o+i,o+seg+2+i,o+seg+1+i)
 }
 const path=(pts,r,k,s=K.metal,seg=6)=>{for(let i=1;i<pts.length;i++)limb(pts[i-1],pts[i],r,r,k,s,seg)}
 function pane(a,b,c,d,kind=0){for(const p of [a,b,c,a,c,d]){const [X,Z]=toWorld(...place(p[0],p[2]));panes.push(X,p[1]+base,Z,kind)}}
 const glassWall=(x0,z0,x1,z1,y0,y1,kind=0)=>pane([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],kind)
 // 印刷面。同じ絵は番号を共有し、最後に1枚の画布へ詰める。
 const size=2048,scale=mobile?.5:1
 let sheet
 function print(w,h,draw,k=1){const r={w,h,draw,k};prints.push(r);return r}
 function board(p0,p1,y0,y1,r,s=20,k=0xffffff,u0=0,u1=1){
  const o=P.length/3
  face([p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[p0[0],y1,p0[1]],k,s,[[u0,0],[u1,0],[u1,1],[u0,1]])
  marks.push([o,4,r])
 }
 // 壁の絵。地の色は壁と同じ塗り色。壁と同じ細かさに割り、階段の線などで切り落とせる。clips は (壁に沿う長さ, 高さ) の関数。
 function mural(p0,p1,y0,y1,r,k,clips=[],cell=.5,s=21){
  const w=hypot(p1[0]-p0[0],p1[1]-p0[1]),nx=max(1,round(w/cell)),ny=max(1,round((y1-y0)/cell)),f=[-(p1[1]-p0[1])/w,0,(p1[0]-p0[0])/w],o=P.length/3
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   let q=[[w*i/nx,y0+(y1-y0)*j/ny],[w*(i+1)/nx,y0+(y1-y0)*j/ny],[w*(i+1)/nx,y0+(y1-y0)*(j+1)/ny],[w*i/nx,y0+(y1-y0)*(j+1)/ny]]
   for(const g of clips){const t=[];for(let m=0;m<q.length;m++){const u=q[m],v=q[(m+1)%q.length],a=g(...u),b=g(...v);if(a>=0)t.push(u);if(a>=0!==b>=0)t.push(u.map((x,e)=>x+(v[e]-x)*a/(a-b)))}q=t;if(q.length<3)break}
   if(q.length<3)continue
   const n=P.length/3
   for(const [u,y]of q)push([p0[0]+(p1[0]-p0[0])*u/w,y,p0[1]+(p1[1]-p0[1])*u/w],u/w,(y-y0)/(y1-y0),k,s,f)
   for(let m=2;m<q.length;m++)I.push(n,n+m-1,n+m)
  }
  marks.push([o,P.length/3-o,r])
 }
 function top(a0,a1,b0,b1,y,r,s=20){
  const o=P.length/3
  face([a0,y,b1],[a1,y,b1],[a1,y,b0],[a0,y,b0],0xffffff,s,[[0,0],[1,0],[1,1],[0,1]]);marks.push([o,4,r])
 }
 function tilted(a,b,c,d,r,s=20,k=0xffffff){const o=P.length/3;face(a,b,c,d,k,s,[[0,0],[1,0],[1,1],[0,1]]);marks.push([o,4,r])}
 function pack(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size*scale
  const ctx=canvas.getContext('2d');ctx.scale(scale,scale)
  // 上端の輪郭を覚えて、最も低く置ける所から詰める。並べる順を幾つか試し、最も低く収まる並びを使う。
  const box=prints.map(r=>({r,w:ceil(r.w*r.k)+4,h:ceil(r.h*r.k)+4}))
  const lay=order=>{
   let line=[{x:0,y:0,w:size}],used=0;const spots=[]
   for(const {r,w,h}of [...box].sort(order)){
    let best=null
    for(let i=0;i<line.length;i++){
     const x=line[i].x;if(x+w>size)break
     let y=0;for(let j=i,rest=w;rest>0;j++){y=max(y,line[j].y);rest-=line[j].w}
     if(!best||y<best.y)best={x,y}
    }
    if(!best)return null
    const {x,y}=best,next=[]
    for(const q of line){const e=q.x+q.w;if(e<=x||q.x>=x+w){next.push(q);continue}if(q.x<x)next.push({x:q.x,y:q.y,w:x-q.x});if(e>x+w)next.push({x:x+w,y:q.y,w:e-x-w})}
    next.push({x,y:y+h,w});line=next.sort((a,b)=>a.x-b.x);used=max(used,y+h);spots.push({r,x,y,w,h})
   }
   return {used,spots}
  }
  const tries=[(a,b)=>b.h-a.h||b.w-a.w,(a,b)=>b.w-a.w||b.h-a.h,(a,b)=>b.w*b.h-a.w*a.h,(a,b)=>max(b.w,b.h)-max(a.w,a.h),(a,b)=>b.w+b.h-a.w-a.h,(a,b)=>(b.w>900)-(a.w>900)||b.h-a.h].map(lay).filter(Boolean).sort((a,b)=>a.used-b.used)
  const {used,spots}=tries[0]||{used:size+1}
  if(used>size)throw Error('S16-1 の印刷面が1枚に収まりません '+used)
  for(const {r,x,y,w,h}of spots){
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x+2,y+2);ctx.scale((w-4)/r.w,(h-4)/r.h);r.draw(ctx,r.w,r.h);ctx.restore()
   const e=.75;r.at=[(x+2+e)/size,(w-4-2*e)/size,1-(y+h-2-e)/size,(h-4-2*e)/size]
  }
  sheet=new T.CanvasTexture(canvas);sheet.anisotropy=mobile?4:8;fixedPrint(sheet)
  return used
 }
 function emit(name,move=null){
  if(!I.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
  g.setAttribute('color',new T.Uint8BufferAttribute(C,3,true));g.setAttribute('finishS',new T.Uint8BufferAttribute(S,1))
  g.setAttribute('roundS',new T.Int8BufferAttribute(R,3,true));g.setAttribute('lampS',new T.Uint8BufferAttribute(L,4,true))
  g.setIndex(I);g.computeBoundingSphere()
  parts.push({name,g,marks,move});P=[];UV=[];C=[];S=[];R=[];L=[];I=[];marks=[]
 }
 function emitGlass(name,move=null){
  if(!panes.length)return
  const n=panes.length/4,p=new Float32Array(n*3),k=new Float32Array(n)
  for(let i=0;i<n;i++){p.set(panes.slice(4*i,4*i+3),3*i);k[i]=panes[4*i+3]}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('paneS',new T.BufferAttribute(k,1));g.computeBoundingSphere()
  parts.push({name,g,glass:true,move});panes.length=0
 }
 function finish(light){
  const used=pack()
  for(const {g,marks}of parts)if(marks){const u=g.attributes.uv.array;for(const [o,n,r]of marks){const [a,b,c,d]=r.at;for(let i=o;i<o+n;i++){u[2*i]=a+b*u[2*i];u[2*i+1]=c+d*u[2*i+1]}}}
  const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,paperS:{value:sheet}},
   vertexShader:'attribute float finishS;attribute vec3 roundS;attribute vec4 lampS;varying float finishV;varying vec3 roundV;varying vec4 lampV;\n'+vert.replace('U=uv;','U=uv;finishV=finishS;roundV=roundS;lampV=lampS;'),
   fragmentShader:varying+air+surface})
  const clear=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...light.uniforms},
   vertexShader:'attribute float paneS;varying float paneV;\n'+vert.replace('U=uv;','U=uv;paneV=paneS;'),fragmentShader:varying+air+glazing})
  clear.forceSinglePass=true
  const list=parts.map(({name,g,glass,move})=>{const m=new T.Mesh(g,glass?clear:mat);m.name='S16-1 '+name;m.userData.group=67;if(glass)m.renderOrder=2;m.userData.move=move;return m})
  return {list,used,sheet,dispose(){sheet.dispose()}}
 }
 return {K,mobile,rand,at,frame,face,flat,poly,wall,box,cushion,lathe,wrap,limb,path,pane,glassWall,print,board,mural,top,tilted,emit,emitGlass,finish,parts,prints,lift(y){base=y}}
}
const grain=`
float hashS(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float cloudS(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hashS(i),hashS(i+vec2(1.,0.)),f.x),mix(hashS(i+vec2(0.,1.)),hashS(i+1.),f.x),f.y);}
`
const glazing=`
uniform float captureFloor;varying float paneV;
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 float f=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
 float day=(1.-night)*(1.-.7*after);
 // 0 窓、1 棚や手すりの硝子、2 曇りガラス
 if(paneV>1.5){gl_FragColor=vec4(haze(vec3(.66,.64,.52)*(.42+.40*day),P),.93);return;}
 vec3 tint=mix(vec3(.26,.30,.32)*(.22+.78*day),vec3(.36,.40,.41)*(.3+.7*day),paneV);
 gl_FragColor=vec4(haze(tint,P),mix(.05,.09,paneV)+.36*f);
}`
const surface=grain+`
uniform float captureFloor;uniform sampler2D paperS;
varying float finishV;varying vec3 roundV;varying vec4 lampV;
void main(){
 if(P.y<captureFloor)discard;
 float s=floor(finishV+.5);
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 if(dot(n,v)<0.)n=-n;
 if(dot(roundV,roundV)>.2){vec3 q=normalize(roundV);n=dot(q,v)<-.15?-q:q;}
 vec2 g=P.xz-vec2(${origin[0].toFixed(5)},${origin[1].toFixed(5)});
 vec2 h=vec2(g.x*${origin[2].toFixed(7)}+g.y*${origin[3].toFixed(7)},g.y*${origin[2].toFixed(7)}-g.x*${origin[3].toFixed(7)});
 vec3 base=col;
 float near=1.-smoothstep(.004,.03,max(length(dFdx(P)),length(dFdy(P))));
 float fine=1.-smoothstep(.002,.018,max(length(dFdx(U)),length(dFdy(U))));
 float day=(1.-night)*(1.-.45*dusk)*(1.-.75*after);
 vec4 l=lampV;
 vec3 lit=vec3(1.26,1.02,.72)*l.x+vec3(1.20,1.12,.98)*l.y+vec3(1.16,1.16,1.08)*l.z+vec3(1.06,1.12,1.18)*l.w*day;
 vec3 extra=vec3(0.),r=reflect(-v,n);
 float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
 // 短冊の間を抜けた日が、窓際の床と卓に細い筋で落ちる。
 float sun=0.;
 if(l.w>.16&&n.y>.6&&P.y>${(F2-.1).toFixed(3)}){
  float row=floor(h.x/.21+h.y*.35),c=floor(h.y/.060+hashS(vec2(row,3.))*4.);
  float cut=smoothstep(.05,.25,fract(h.x/.21+h.y*.35))*(1.-smoothstep(.72,.95,fract(h.x/.21+h.y*.35)));
  sun=step(.50,hashS(vec2(c,row)))*cut*smoothstep(.16,.42,l.w)*day*(1.-.8*dusk)*mix(.35,1.,near);
  lit+=vec3(1.15,1.05,.86)*sun*.62;
 }
 if(s==2.){gl_FragColor=vec4(haze(base*1.5,P),1.);return;}
 // 戸の外。写真に写らないので、空と地面の明るさだけを置く。
 if(s==12.){float u=smoothstep(.3,1.9,U.y);gl_FragColor=vec4(haze(mix(vec3(.40,.42,.36),vec3(.72,.80,.86),u)*(.03+.97*day),P),1.);return;}
 if(s==1.){extra=lit*(.16+.45*rim)*smoothstep(-.3,.9,r.y);lit*=.82;}
 if(s==11.){
  // 磨き筋のあるステンレス
  float a=cloudS(vec2(U.x*1.3,U.y*240.)),b=smoothstep(-.6,.9,r.y);
  base*=.72+.22*a*fine+.34*b;extra=lit*(.10+.35*rim)*b;lit*=.92;
 }
 if(s==3.){
  // 柾目に近いオーク。細かな導管と、広い板の色むら。
  float line=floor(U.y/.14),row=hashS(vec2(line,7.)),part=floor(U.x/1.25+row*3.);
  float fibre=cloudS(vec2(U.x*3.1+row*30.+part*5.,U.y*150.))*.62+cloudS(vec2(U.x*.7+row*9.,U.y*30.))*.38;
  base*=.90+.10*hashS(vec2(part,line+3.))+.24*(fibre-.5)*mix(.35,1.,fine);
  extra=lit*(.03+.18*rim);
 }
 if(s==4.){
  // 織物調の床材。灰緑の横糸と生成りの縦糸。
  float a=hashS(floor(vec2(h.x*14.,h.y*260.))),b=hashS(floor(vec2(h.x*330.,h.y*26.))),c=cloudS(h*3.1);
  base*=.90+.13*c+(.26*(a-.5)+.18*(b-.5))*near;
  extra=lit*.05*rim;
 }
 if(s==5.)extra=lit*(.04+.16*rim+.10*pow(max(0.,r.y),8.));
 if(s==6.||s==14.){
  // 杉の縦羽目（14 は軒天の長い板）。板ごとの色と節、継ぎ目の陰。
  vec2 q=U;float w=s==6.?.105:.12,line=floor(q.x/w),t=hashS(vec2(line,11.));
  float fibre=cloudS(vec2(q.x*62.+t*20.,q.y*1.7+t*9.))*.6+cloudS(vec2(q.x*150.,q.y*4.+t*5.))*.4;
  vec2 k=vec2(q.x/w,q.y/.62+t*7.),e=fract(k)-.5;float knot=step(.72,hashS(floor(k)+5.))*(1.-smoothstep(.02,.10,length((e-vec2(hashS(floor(k))-.5,.2)*.5)*vec2(.55,3.2))));
  base*=.80+.30*t+.30*(fibre-.5)*mix(.4,1.,fine)-.42*knot*fine;
  float edge=abs(fract(q.x/w)-.5);base*=1.-.62*smoothstep(.455,.49,edge)*mix(.45,1.,fine);
  if(s==14.)extra=lit*.06*rim;
 }
 if(s==7.){
  // 木の細い桟を並べた天井。桟と黒い目地。
  float q=fract(U.y/.062),t=hashS(vec2(floor(U.y/.062),2.));
  float gap=smoothstep(.70,.78,q)*(1.-smoothstep(.92,1.,q));
  float fibre=cloudS(vec2(U.x*3.+t*40.,U.y*210.));
  base*=mix(.80,(.86+.18*t+.16*(fibre-.5))*(1.-.90*gap),mix(.25,1.,near));
 }
 if(s==8.){
  // 小石を洗い出した舗装
  vec2 c=floor(h*92.);float a=hashS(c),b=cloudS(h*30.);
  base*=mix(1.,.62+.62*a,near)*(.90+.18*b);
  if(a>.86)base*=mix(vec3(1.),vec3(1.25,1.0,.78),near);
 }
 if(s==9.){float q=fract(U.x/.022);base*=mix(.7,.28+1.05*smoothstep(.28,.42,q)*(1.-smoothstep(.82,.95,q)),near);}
 if(s==10.){
  vec2 q=fract(U/.06)-.5;float d=length(q);
  float a=(1.-smoothstep(.22,.30,d))*near;
  base*=mix(1.,.86,step(.30,d));base=mix(base,min(base*2.1,vec3(.80,.78,.74)),a);extra+=lit*a*(.06+.22*smoothstep(-.2,.3,q.y));
 }
 if(s==13.){extra=lit*(.05+.40*rim+.35*pow(max(0.,r.y),14.));}
 if(s>=20.){
  vec4 ink=texture2D(paperS,U);
  if(s>=40.){if(ink.a<.40)discard;ink.rgb/=max(ink.a,.01);}
  base*=ink.rgb;
  if(s>=30.&&s<40.){gl_FragColor=vec4(haze(base*1.12+vec3(.03)*rim,P),1.);return;}
  if(s==20.)extra=lit*.04*rim;
 }
 gl_FragColor=vec4(haze(max(base*lit+extra,vec3(0.)),P),1.);
}`
