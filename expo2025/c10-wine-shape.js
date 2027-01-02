// C10 3階ワインバーの形を組む道具。呼び方は hall-c10-kit.js の builder と同じで、丸い物に滑らかな面の向きを持たせる。
// 頂点の色と向きは1バイトずつに詰め、丸棒は隣の面と頂点を分け合う。
import * as T from './lib/three.module.min.js'
import {on,rad} from './hall-c10-kit.js'

const TAU=Math.PI*2,unit=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]}
const across=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
// 多角形の向き。面積で重みが付くので、つぶれた辺があっても決まる。
const facing=p=>{const n=[0,0,0];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])}return n}
const count=(a,b,r)=>Math.max(1,Math.ceil(Math.abs(b-a)/(r>2?5:r>.5?9:r>.12?18:30)))

export function builder(){
 // 頂点は型付きの配列へ直に書き、足りなくなれば倍にする。向きと色は独立した3成分の配列にして、両描画方式で正規化する。
 let room=2048,size=0,pos=new Float32Array(room*3),tex=new Float32Array(room*2),dir=new Int8Array(room*3),col=new Uint8Array(room*3),idx=new Uint32Array(room*4),used=0
 const wider=(a,n)=>{const b=new a.constructor(n);b.set(a);return b}
 const grow=n=>{if(size+n<=room)return;while(size+n>room)room*=2;pos=wider(pos,room*3);tex=wider(tex,room*2);dir=wider(dir,room*3);col=wider(col,room*3)}
 const tri=(a,b,c)=>{if(used+3>idx.length)idx=wider(idx,idx.length*2);idx[used++]=a;idx[used++]=b;idx[used++]=c}
 // 座標、向き、模様の値を一つ書く。
 function vertex(m,x,y,z,a,b,c,u,v){
  if(size===room)grow(1)
  const i=size*3,k=size*2,q=m.bytes??=m.c.map(w=>Math.round(w*255))
  pos[i]=x;pos[i+1]=y;pos[i+2]=z;dir[i]=Math.round(a*127);dir[i+1]=Math.round(b*127);dir[i+2]=Math.round(c*127);col[i]=q[0];col[i+1]=q[1];col[i+2]=q[2];tex[k]=u;tex[k+1]=v
  return size++
 }
 const known=new Map()
 let group=null
 const point=(m,p,n,u)=>vertex(m,p[0],p[1],p[2],n[0],n[1],n[2],u?u[0]:-m.k,u?u[1]:m.v)
 function face(m,points,uv,normals){
  if(group){group.push([m,points,uv]);return}
  const n=normals||unit(facing(points)),l=points.map((p,i)=>point(m,p,normals?n[i]:n,uv&&uv[i]))
  for(let i=2;i<l.length;i++)tri(l[0],l[i-1],l[i])
 }
 // 続けて張る面のうち、折れが浅い所だけを滑らかにつなぐ。
 function soft(limit,draw){
  group=[];draw();const list=group;group=null
  // 同じ位置の頂点は、最初の点から±6.5mの範囲を0.1mm刻みで数にして探す。
  const [ox,oy,oz]=list[0][1][0],key=v=>Math.round((v[0]-ox)*1e4)+65536+131072*(Math.round((v[1]-oy)*1e4)+65536+131072*(Math.round((v[2]-oz)*1e4)+65536))
  const at=new Map(),turn=Math.cos(limit*rad),normal=list.map(([,p])=>facing(p)),dirs=normal.map(unit)
  const near=list.map(([,p],i)=>p.map(v=>{const k=key(v);let l=at.get(k);if(l)l.push(i);else at.set(k,l=[i]);return l}))
  for(let i=0;i<list.length;i++){
   const [m,p,uv]=list[i],[ax,ay,az]=dirs[i]
   const q=p.map((v,e)=>{let x=0,y=0,z=0;for(const j of near[i][e]){const b=dirs[j],d=ax*b[0]+ay*b[1]+az*b[2];if(d>turn){x+=normal[j][0];y+=normal[j][1];z+=normal[j][2]}else if(d<-turn){x-=normal[j][0];y-=normal[j][1];z-=normal[j][2]}}
    // 向き、色、模様の値まで同じ頂点は一つにまとめる。
    const s=unit([x,y,z]),l=near[i][e],w=uv?uv[e]:null,A=Math.round(s[0]*127),B=Math.round(s[1]*127),C=Math.round(s[2]*127);l.made??=[]
    for(const o of l.made)if(o[1]===A&&o[2]===B&&o[3]===C&&o[4]===m&&(w?o[5]&&o[5][0]===w[0]&&o[5][1]===w[1]:!o[5]))return o[0]
    const n=point(m,v,s,w);l.made.push([n,A,B,C,m,w]);return n
   })
   for(let e=2;e<q.length;e++)tri(q[0],q[e-1],q[e])
  }
 }
 // 同じ物を何か所にも置く。原点で一度だけ組み、置き場所{m,r,n}（位置、右、前）へ写す。
 function stamp(places,draw){
  const first=size,w=used;draw()
  const n=size-first,P=pos.slice(first*3,size*3),D=dir.slice(first*3,size*3),C=col.slice(first*3,size*3),U=tex.slice(first*2,size*2),I=idx.slice(w,used)
  size=first;used=w;grow(n*places.length);if(used+I.length*places.length>idx.length)idx=wider(idx,used+I.length*places.length)
  for(const {m,r,n:f} of places){
   const base=size-first
   for(let i=0,o=size*3;i<n;i++,o+=3){
    const x=P[i*3],z=P[i*3+2],a=D[i*3],c=D[i*3+2]
    pos[o]=m[0]+r[0]*x+f[0]*z;pos[o+1]=P[i*3+1];pos[o+2]=m[1]+r[1]*x+f[1]*z
    dir[o]=Math.round(r[0]*a+f[0]*c);dir[o+1]=D[i*3+1];dir[o+2]=Math.round(r[1]*a+f[1]*c)
   }
   col.set(C,size*3);tex.set(U,size*2);for(let i=0;i<I.length;i++)idx[used++]=I[i]+base
   size+=n
  }
 }
 // 読む人から見てaが左、bが右。
 function wall(m,a,b,y,h,r){
  face(m,[[a[0],y,a[1]],[b[0],y,b[1]],[b[0],h,b[1]],[a[0],h,a[1]]],r&&[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])
 }
 function poly(m,points,y){
  const l=points.map(([x,z])=>point(m,[x,y,z],[0,1,0]))
  for(const t of T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,z)),[]))tri(l[t[0]],l[t[1]],l[t[2]])
 }
 // 円弧の壁。rを渡すと角度の始まりを左として印刷面を張る。
 function arc(m,o,R,a,b,y,h,r,n=count(a,b,R)){
  let last=null
  for(let i=0;i<=n;i++){
   const t=i/n,s=a+(b-a)*t,[x,z]=on(o,R,s),d=[Math.cos(s*rad),0,Math.sin(s*rad)],u=r&&r[0]+(r[2]-r[0])*t
   const now=[point(m,[x,y,z],d,r&&[u,r[1]]),point(m,[x,h,z],d,r&&[u,r[3]])]
   if(last){tri(last[0],now[0],now[1]);tri(last[0],now[1],last[1])};last=now
  }
 }
 function sector(m,o,r,R,a,b,y,n=count(a,b,R)){
  let last=null
  for(let i=0;i<=n;i++){
   const s=a+(b-a)*i/n,[p,q]=[r,R].map(k=>on(o,k,s)),now=[point(m,[p[0],y,p[1]],[0,1,0]),point(m,[q[0],y,q[1]],[0,1,0])]
   if(last){tri(last[0],last[1],now[1]);tri(last[0],now[1],now[0])};last=now
  }
 }
 // 断面[r,y]を回した面。折れが40度より浅い継ぎ目は滑らかにする。
 const slopes=l=>{
  const e=l.slice(1).map((v,i)=>unit([v[1]-l[i][1],l[i][0]-v[0],0]))
  return e.map((n,i)=>[i-1,i+1].map(j=>{const m=e[j];return m&&m[0]*n[0]+m[1]*n[1]>.766?unit([m[0]+n[0],m[1]+n[1],0]):n}))
 }
 function lathe(m,o,profile,a=0,b=360,n){
  const lean=slopes(profile)
  for(let i=1;i<profile.length;i++){
   const M=Array.isArray(m)?m[i-1]:m;if(!M)continue
   ring(M,profile[i-1],profile[i],lean[i-1],n||count(a,b,Math.max(profile[i-1][0],profile[i][0])),(r,y,t)=>{const [x,z]=on(o,r,t);return [x,y,z]},(k,t)=>[k[0]*Math.cos(t*rad),k[1],k[0]*Math.sin(t*rad)],a,b)
  }
 }
 function ring(m,[r,y],[R,h],[c,d],n,place,turn,a=0,b=360){
  let last=null
  for(let j=0;j<=n;j++){
   const t=a+(b-a)*j/n,now=[point(m,place(r,y,t),turn(c,t)),point(m,place(R,h,t),turn(d,t))]
   if(last){if(r>1e-6)tri(last[0],now[0],now[1]);if(R>1e-6)tri(last[0],now[1],last[1])}
   last=now
  }
 }
 // 軸に沿った回転体。瓶や棒の先など、横に寝た物に使う。断面は[軸からの距離, 軸の始まりからの長さ]。
 function turned(m,a,b,profile,n=10){
  const d=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),u=unit(across(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=across(d,u),lean=known.get(profile)||slopes(profile);known.set(profile,lean)
  const p=[0,0,0],o=[0,0,0],put=(M,r,s,k,x,y)=>{for(let i=0;i<3;i++){p[i]=a[i]+u[i]*x*r+v[i]*y*r+d[i]*s;o[i]=u[i]*k[0]*x+v[i]*k[0]*y+d[i]*k[1]}return point(M,p,o)}
  for(let i=1;i<profile.length;i++){
   const M=Array.isArray(m)?m[i-1]:m;if(!M)continue
   const [r,s]=profile[i-1],[R,h]=profile[i],[c,e]=lean[i-1];let g=-1,q=-1
   for(let j=0;j<=n;j++){
    const x=Math.cos(TAU*j/n),y=Math.sin(TAU*j/n),G=put(M,r,s,c,x,y),Q=put(M,R,h,e,x,y)
    if(j){if(r>1e-6)tri(g,G,Q);if(R>1e-6)tri(g,Q,q)}
    g=G;q=Q
   }
  }
 }
 // 幅w、奥行dの箱。aは幅方向の会場角度。
 function box(m,x,z,y,w,h,d,a=0){
  const c=Math.cos(a*rad),s=Math.sin(a*rad),p=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+(u*c-v*s)/2,z+(u*s+v*c)/2])
  for(let i=0;i<4;i++)wall(m,p[i],p[(i+1)%4],y,y+h)
  for(const l of [y,y+h])face(m,p.map(([u,v])=>[u,l,v]))
 }
 // 丸棒。周りの頂点は隣の面と共有する。
 function rod(m,a,b,r,R=r,n=8,cap=true){
  const d=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),u=unit(across(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=across(d,u),first=size
  const lo=cap&&[],hi=cap&&[]
  for(let i=0;i<n;i++){
   const t=TAU*i/n,c=Math.cos(t),s=Math.sin(t),x=u[0]*c+v[0]*s,y=u[1]*c+v[1]*s,z=u[2]*c+v[2]*s
   vertex(m,a[0]+x*r,a[1]+y*r,a[2]+z*r,x,y,z,-m.k,m.v);vertex(m,b[0]+x*R,b[1]+y*R,b[2]+z*R,x,y,z,-m.k,m.v)
   if(cap){lo.push([a[0]+x*r,a[1]+y*r,a[2]+z*r]);hi.push([b[0]+x*R,b[1]+y*R,b[2]+z*R])}
  }
  for(let i=0;i<n;i++){const s=first+2*i,t=first+2*((i+1)%n);tri(s,t,t+1);tri(s,t+1,s+1)}
  if(cap){face(m,lo);face(m,hi)}
 }
 // 傾いた円板。向きは法線の会場角度と仰角。
 function disc(m,p,r,yaw,pitch,n=12){
  const c=Math.cos(yaw*rad),s=Math.sin(yaw*rad),e=Math.cos(pitch*rad),f=Math.sin(pitch*rad),x=[s,0,-c],y=[-c*f,e,-s*f]
  face(m,Array.from({length:n},(_,i)=>{const t=TAU*i/n;return [0,1,2].map(k=>p[k]+r*(Math.cos(t)*x[k]+Math.sin(t)*y[k]))}))
 }
 function finish(name,material){
  const g=new T.BufferGeometry(),three=a=>new T.BufferAttribute(a.slice(0,size*3),3,true)
  g.setAttribute('position',new T.BufferAttribute(pos.slice(0,size*3),3))
  g.setAttribute('normal',three(dir));g.setAttribute('color',three(col))
  g.setAttribute('uv',new T.BufferAttribute(tex.slice(0,size*2),2))
  g.setIndex(new T.BufferAttribute(size>65535?idx.slice(0,used):Uint16Array.from(idx.subarray(0,used)),1))
  // 外接球。箱の中心と、そこから最も遠い頂点までの距離。
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],end=size*3
  for(let i=0;i<end;i+=3)for(let c=0;c<3;c++){const v=pos[i+c];if(v<lo[c])lo[c]=v;if(v>hi[c])hi[c]=v}
  const x=(lo[0]+hi[0])/2,y=(lo[1]+hi[1])/2,z=(lo[2]+hi[2])/2;let far=0
  for(let i=0;i<end;i+=3){const a=pos[i]-x,b=pos[i+1]-y,c=pos[i+2]-z,d=a*a+b*b+c*c;if(d>far)far=d}
  g.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),Math.sqrt(far))
  const mesh=new T.Mesh(g,material);mesh.name='C10 '+name;mesh.userData.group=5
  return mesh
 }
 return {face,soft,stamp,wall,poly,arc,sector,lathe,turned,box,rod,disc,finish}
}
