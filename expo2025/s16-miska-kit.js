// S16-1 ミシュカ キッチン&バー。形・印刷面・明るさを同じ座標で組み立てる部品。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {vert} from './light.js'
import {fixedPrint} from './static-memory.js'
import {contact,glazing,surface} from './s16-miska-look.js'
import {origin,toWorld,G,F2,A,F1,Fb,front,along,core,pass,ceilings,T0,barBack,hall} from './s16-miska-plan.js'
const {PI,cos,sin,hypot,min,max,abs,ceil,round,exp}=Math
// 面の種類。step は階段の踏み面と蹴込み、board は物の載る黒い天板。20 は印刷、22 は釉をかけた印刷、30 は自発光の表示面、40 は切り抜き。
export const K={paint:0,metal:1,lamp:2,oak:3,woven:4,satin:5,cedar:6,slat:7,gravel:8,grate:9,stud:10,steel:11,outside:12,glaze:13,soffit:14,step:15,board:16,ware:22}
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
 // 3階の外光は二面の窓までの距離で補う。
 if(y>11.10){
  if(z<.374)return [0,.072,.025,Math.min(1,.64+.27*Math.max(0,ny)+.08*Math.max(0,nx))]
  const room=z>14.13&&x< -1.8
  const w=room?.09+.56*Math.exp(-.48*Math.max(0,Math.min(x+7.23-(z-15.1)*.132,21.39-(x+1.24)*.132-z))):.1+.28*Math.exp(-.79*Math.max(0,z-.38))
  return [room?.087:.048,(room?.25:.30)+.13*Math.max(0,ny),room?.106:.064,w*(1+.18*Math.max(0,ny))]
 }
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
 if(deck){day=.86*(1+.10*max(0,ny)-.42*max(0,-ny));
  // 店の灯が窓からテラスへこぼれる分。日中は外光に埋もれ、夜だけ見える。
  const [dx,dz]=near(F1,Fb,x,z),[ex,ez]=near(A[0],F1,x,z),e=hypot(dx,dz)<hypot(ex,ez)?[dx,dz]:[ex,ez],d=hypot(...e)||.05
  return [.02+.17*exp(-d/1.7)*(.40+.60*max(0,(nx*e[0]+nz*e[1])/d)+.25*max(0,ny)),0,0,min(1,day)]}
 const rear=z<-2.9
 warm=.27*(1+.14*max(0,ny)-.05*max(0,-ny))
 for(const [a,b,l,h]of strips){
  const dx=max(0,abs(x-a)-l/2)*Math.sign(a-x),dz=b-z,dy=h-y,d=hypot(dx,dy,dz)||.1
  if(d>4.4||rear!==(b<-2.9)&&d>2.6)continue
  warm+=.24*l*max(ny<-.5?.10:.05,(nx*dx+ny*dy+nz*dz)/d)/(.35+.42*d*d)
 }
 if(rear){const dx=chandelier[0]-x,dy=F2+2.75-y,dz=chandelier[1]-z,d=hypot(dx,dy,dz)||.1;warm+=.55*max(.12,(nx*dx+ny*dy+nz*dz)/d)/(.6+.5*d*d)}
 // 天井の木の面は、下の明るい床からの照り返しも受ける。
 if(ny<-.5&&y>F2+2.6)warm+=.06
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
 const parts=[],panes=[],prints=[],things=[]
 let cups=[],cupI=[],still=true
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
 // 床や卓に陰を落とす物の足元を控える。動く物（昇降機）は控えない。
 function note(a0,a1,b0,b1,y0,y1,e=1,f=0,front=false){
  if(!still)return
  const w=abs(a1-a0),d=abs(b1-b0),[x,z]=place((a0+a1)/2,(b0+b1)/2),t={x,z,ux:e*M[2]+f*M[4],uz:e*M[3]+f*M[5],p:w/2,q:d/2,thin:max(w,d)<.07,front},h=y1-y0,u=y0+base-F2
  if(abs(u)<.06){if(h>.03)things.push({...t,k:'stand',h:y1+base-F2})}
  else if(u>.38&&u<1.35){if(w*d>.05&&h<.2)things.push({...t,k:'slab',h:u});else if(h>.003&&h<.6)things.push({...t,k:'on',h})}
  else if(abs(y0+base-G)<.06&&h>.03)things.push({...t,k:'ground',h})
 }
 const along2=(p0,p1,y0,y1)=>{const w=hypot(p1[0]-p0[0],p1[1]-p0[1]),x=(p0[0]+p1[0])/2,z=(p0[1]+p1[1])/2;if(y1-y0>.3&&(abs(y0+base-F2)<.06||abs(y0+base-G)<.06))note(x-w/2,x+w/2,z-.005,z+.005,y0,y1,(p1[0]-p0[0])/w,(p1[1]-p0[1])/w,true)}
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
  const w=hypot(p1[0]-p0[0],p1[1]-p0[1]),nx=cell?max(1,round(w/cell)):1,ny=cell?max(1,round((y1-y0)/cell)):1,n=P.length/3;along2(p0,p1,y0,y1)
  const f=[-(p1[1]-p0[1])/w,0,(p1[0]-p0[0])/w]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const t=i/nx,y=y0+(y1-y0)*j/ny;push([p0[0]+(p1[0]-p0[0])*t,y,p0[1]+(p1[1]-p0[1])*t],w*t,y-y0,k,s,f)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const m=n+j*(nx+1)+i;I.push(m,m+1,m+nx+2,m,m+nx+2,m+nx+1)}
 }
 // 木目は長い辺に沿わせる。
 function box(a0,a1,y0,y1,b0,b1,k,s=0,open=''){
  if(a0>a1)[a0,a1]=[a1,a0]
  if(b0>b1)[b0,b1]=[b1,b0]
  note(a0,a1,b0,b1,y0,y1)
  const w=a1-a0,h=y1-y0,d=b1-b0,tall=h>w&&h>d
  const g=(a,b,c,e,u,v)=>face(a,b,c,e,k,s,tall?[[0,0],[0,u],[v,u],[v,0]]:u>=v?[[0,0],[u,0],[u,v],[0,v]]:[[0,0],[0,u],[v,u],[v,0]])
  if(!open.includes('s'))g([a0,y0,b1],[a1,y0,b1],[a1,y1,b1],[a0,y1,b1],w,h)
  if(!open.includes('n'))g([a1,y0,b0],[a0,y0,b0],[a0,y1,b0],[a1,y1,b0],w,h)
  if(!open.includes('e'))g([a1,y0,b1],[a1,y0,b0],[a1,y1,b0],[a1,y1,b1],d,h)
  if(!open.includes('w'))g([a0,y0,b0],[a0,y0,b1],[a0,y1,b1],[a0,y1,b0],d,h)
  if(!open.includes('t'))g([a0,y1,b1],[a1,y1,b1],[a1,y1,b0],[a0,y1,b0],w,d)
  if(!open.includes('b'))g([a0,y0,b0],[a1,y0,b0],[a1,y0,b1],[a0,y0,b1],w,d)
 }
 // 天板。上の角を細く面取りした板。携帯は箱のまま。
 function plank(a0,a1,y0,y1,b0,b1,k,s=K.oak,open='',e=.004){
  if(mobile)return box(a0,a1,y0,y1,b0,b1,k,s,open)
  if(a0>a1)[a0,a1]=[a1,a0]
  if(b0>b1)[b0,b1]=[b1,b0]
  const y=y1-e,o=[[a0,b1],[a1,b1],[a1,b0],[a0,b0]],i=[[a0+e,b1-e],[a1-e,b1-e],[a1-e,b0+e],[a0+e,b0+e]],w=a1-a0,d=b1-b0
  box(a0,a1,y0,y,b0,b1,k,s,open+'t')
  for(let j=0;j<4;j++){const p=o[j],q=o[(j+1)%4],u=i[(j+1)%4],v=i[j],l=j%2?d:w;face([p[0],y,p[1]],[q[0],y,q[1]],[u[0],y1,u[1]],[v[0],y1,v[1]],k,s,[[0,0],[l,0],[l,e],[0,e]])}
  const m=w>=d?[[0,0],[w,0],[w,d],[0,d]]:[[0,0],[0,w],[d,w],[d,0]];face(...i.map(c=>[c[0],y1,c[1]]),k,s,m)
 }
 // 角を丸めた革張りの座面・背もたれ。
 function cushion(a0,a1,y0,y1,b0,b1,r,k,s=K.vinyl){
  if(a0>a1)[a0,a1]=[a1,a0]
  if(b0>b1)[b0,b1]=[b1,b0]
  if(mobile)return box(a0,a1,y0,y1,b0,b1,k,s,'b')
  note(a0,a1,b0,b1,y0,y1)
  const X=[a0,a0+r,a1-r,a1],Y=[y0,y0+r,y1-r,y1],Z=[b0,b0+r,b1-r,b1],lo=[a0+r,y0+r,b0+r],hi=[a1-r,y1-r,b1-r]
  const nrm=p=>{const n=p.map((v,i)=>v-min(hi[i],max(lo[i],v)));return hypot(...n)>1e-6?n:[0,1,0]}
  const at3=(i,j,l)=>{const p=[X[i],Y[j],Z[l]];const e=[i%3===0,j%3===0,l%3===0].filter(Boolean).length;if(e<2)return p;const c=p.map((v,m)=>min(hi[m],max(lo[m],v))),d=p.map((v,m)=>v-c[m]),t=r/hypot(...d);return c.map((v,m)=>v+d[m]*t)}
  const sheet=(f)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)];if(q.some((p,m)=>len(p,q[(m+1)%4])<1e-5&&len(p,q[(m+2)%4])<1e-5))continue
   face(...q,k,s,q.map(p=>[p[0]+p[2],p[1]]),q.map(nrm))}}
  sheet((i,j)=>at3(i,j,3));sheet((i,j)=>at3(3-i,j,0));sheet((i,j)=>at3(3,j,3-i));sheet((i,j)=>at3(0,j,i));sheet((i,j)=>at3(i,3,3-j))
 }
 const ring=(a,b,f)=>{let r=0,lo=1e9,hi=-1e9;for(const [y,q]of f){r=max(r,q);lo=min(lo,y);hi=max(hi,y)}note(a-r*.886,a+r*.886,b-r*.886,b+r*.886,lo,hi)}
 // 回転体。[高さ, 半径, 色?]
 function lathe(a,b,profile,k,seg=8,s=0){
  ring(a,b,profile)
  if(mobile)seg=max(5,ceil(seg*.7))
  const n=P.length/3,d=profile.map((p,i)=>{const q=profile[max(0,i-1)],r=profile[min(profile.length-1,i+1)],y=r[0]-q[0],e=r[1]-q[1],l=hypot(y,e)||1;return [y/l,-e/l]})
  profile.forEach(([y,r,c=k],j)=>{for(let i=0;i<=seg;i++){const t=2*PI*i/seg;push([a+r*cos(t),y,b+r*sin(t)],i/seg,j/(profile.length-1),c,s,[d[j][0]*cos(t),d[j][1],d[j][0]*sin(t)],true)}})
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<seg;i++){const m=n+j*(seg+1)+i;I.push(m,m+seg+1,m+seg+2,m,m+seg+2,m+1)}
 }
 // 薄い硝子の器。窓とは別にまとめ、離れたら家具と一緒に休ませる。
 function cup(a,b,profile,seg=10){
  ring(a,b,profile);if(mobile)seg=max(6,ceil(seg*.7))
  const n=cups.length/7,m=profile.length
  profile.forEach(([y,r],j)=>{const q=profile[max(0,j-1)],e=profile[min(m-1,j+1)],h=e[0]-q[0],o=e[1]-q[1],l=hypot(h,o)||1;for(let i=0;i<=seg;i++){const t=2*PI*i/seg,c=cos(t),z=sin(t),[X,Z]=toWorld(...place(a+r*c,b+r*z)),g=turn([h/l*c,-o/l,h/l*z]);cups.push(X,y+base,Z,3,g[0]*origin[2]-g[2]*origin[3],g[1],g[0]*origin[3]+g[2]*origin[2])}})
  for(let j=0;j<m-1;j++)for(let i=0;i<seg;i++){const o=n+j*(seg+1)+i;cupI.push(o,o+seg+1,o+seg+2,o,o+seg+2,o+1)}
 }
 // 回転体に絵を巻く。絵の中央（u=.5）が angle の向きになる。
 function wrap(a,b,profile,r,angle,seg=12,k=0xffffff,s=20){
  ring(a,b,profile)
  if(mobile)seg=max(8,ceil(seg*.7))
  const n=P.length/3,y0=profile[0][0],y1=profile[profile.length-1][0]
  const d=profile.map((p,i)=>{const q=profile[max(0,i-1)],e=profile[min(profile.length-1,i+1)],y=e[0]-q[0],o=e[1]-q[1],l=hypot(y,o)||1;return [y/l,-o/l]})
  profile.forEach(([y,q],j)=>{for(let i=0;i<=seg;i++){const t=angle+PI-2*PI*i/seg;push([a+q*cos(t),y,b+q*sin(t)],i/seg,(y-y0)/(y1-y0),k,s,[d[j][0]*cos(t),d[j][1],d[j][0]*sin(t)],true)}})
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
  if(q[1]-p[1]>.2&&hypot(q[0]-p[0],q[2]-p[2])<.3)note(p[0]-r0,p[0]+r0,p[2]-r0,p[2]+r0,p[1],q[1])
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
  const w=hypot(p1[0]-p0[0],p1[1]-p0[1]),nx=max(1,round(w/cell)),ny=max(1,round((y1-y0)/cell)),f=[-(p1[1]-p0[1])/w,0,(p1[0]-p0[0])/w],o=P.length/3;along2(p0,p1,y0,y1)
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
  const ctx=pen(canvas.getContext('2d'),letters);ctx.scale(scale,scale)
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
 function glassPart(name,list,step,index,move){
  const n=list.length/step,p=new Float32Array(n*3),c=new Uint8Array(n),r=new Int8Array(n*3)
  for(let i=0;i<n;i++){p.set(list.slice(step*i,step*i+3),3*i);c[i]=list[step*i+3];if(step>4)for(let j=0;j<3;j++)r[3*i+j]=round(127*list[step*i+4+j])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('paneS',new T.BufferAttribute(c,1));g.setAttribute('roundS',new T.BufferAttribute(r,3,true));if(index)g.setIndex(index);g.computeBoundingSphere()
  parts.push({name,g,glass:true,move})
 }
 function emitGlass(name,move=null){if(panes.length)glassPart(name,panes,4,null,move);panes.length=0}
 function emitCups(name){if(cups.length)glassPart(name,cups,7,cupI,null);cups=[];cupI=[]}
 function finish(light){
  const used=pack(),floors=contact(things,strips,mobile)
  for(const {g,marks}of parts)if(marks){const u=g.attributes.uv.array;for(const [o,n,r]of marks){const [a,b,c,d]=r.at;for(let i=o;i<o+n;i++){u[2*i]=a+b*u[2*i];u[2*i+1]=c+d*u[2*i+1]}}}
  const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,paperS:{value:sheet},shadeS:{value:floors}},
   vertexShader:'attribute float finishS;attribute vec3 roundS;attribute vec4 lampS;varying float finishV;varying vec3 roundV;varying vec4 lampV;\n'+vert.replace('U=uv;','U=uv;finishV=finishS;roundV=roundS;lampV=lampS;'),
   fragmentShader:surface})
  const clear=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...light.uniforms},
   vertexShader:'attribute float paneS;attribute vec3 roundS;varying float paneV;varying vec3 roundV;\n'+vert.replace('U=uv;','U=uv;paneV=paneS;roundV=roundS;'),fragmentShader:glazing})
  clear.forceSinglePass=true
  const list=parts.map(({name,g,glass,move})=>{const m=new T.Mesh(g,glass?clear:mat);m.name='S16-1 '+name;m.userData.group=67;if(glass)m.renderOrder=2;m.userData.move=move;return m})
  return {list,used,sheet,floors,dispose(){sheet.dispose();floors.dispose()}}
 }
 return {K,mobile,rand,at,frame,face,flat,poly,wall,box,cushion,plank,lathe,cup,wrap,limb,path,pane,glassWall,print,board,mural,top,tilted,emit,emitGlass,emitCups,finish,parts,prints,things,lift(y){base=y},still(v){still=v}}
}
