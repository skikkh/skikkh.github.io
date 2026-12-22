// W02 TECH WORLD 館内。受付→生命劇場→昇降機→自然劇場→青い斜路と蘭→絵画→未来劇場→端末→売店→退出。
// 部材の位置は hall-w02-plan.js、映像面は hall-w02-screens.js、版面は hall-w02-print.js。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {LAMPS,LIFE_SPAN,LIFE_SCENES,screen} from './hall-w02-screens.js'
import {print,paintings,region} from './hall-w02-print.js'
import {F1,F2,F3,F4,LAND,origin,toWorld,toLocal,life,lift,nature,lobby,table,desk,rampA,rampB,orchid,gallery,down3,down2,chips,side,future,led,kiosks,hall,shop,exit,entry,terminals,exitPoint,level} from './hall-w02-plan.js'
const V=(...a)=>new T.Vector3(...a)
const black=0x0a0b0d,coal=0x15161a,slate=0x2a2c32,grey=0x55585e,silver=0xb9bdc3,white=0xe8e9ea,navy=0x11142c
const turn=Math.asin(origin.s)
// 同じ室の面を一つの頂点列にまとめる。色・種別・係数は頂点に持つ。
class Shape{
 constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.k=[];this.i=[]}
 vert(p,n,c,k,q,uv){this.p.push(...p);this.n.push(...n);this.c.push((c>>16&255)/255,(c>>8&255)/255,(c&255)/255);this.k.push(k,q);this.u.push(...uv);return this.p.length/3-1}
 quad(a,b,c,d,col,k=0,q=0,uv=[0,0,1,1]){
  const x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[d[0]-a[0],d[1]-a[1],d[2]-a[2]]
  const n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n)
  if(l<1e-9)return
  for(let i=0;i<3;i++)n[i]/=l
  const [u0,v0,u1,v1]=uv
  const o=this.vert(a,n,col,k,q,[u0,v0]);this.vert(b,n,col,k,q,[u1,v0]);this.vert(c,n,col,k,q,[u1,v1]);this.vert(d,n,col,k,q,[u0,v1])
  this.i.push(o,o+1,o+2,o,o+2,o+3)
 }
 box(u0,u1,y0,y1,v0,v1,col,k=0,q=0){
  const f=(...a)=>this.quad(...a,col,k,q)
  f([u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1]);f([u1,y0,v0],[u0,y0,v0],[u0,y1,v0],[u1,y1,v0])
  f([u1,y0,v1],[u1,y0,v0],[u1,y1,v0],[u1,y1,v1]);f([u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0])
  f([u0,y1,v1],[u1,y1,v1],[u1,y1,v0],[u0,y1,v0]);f([u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1])
 }
 // 中心・幅・高さ・奥行きと、水平の向き
 block(u,y,v,w,h,d,col,k=0,q=0,a=0){
  const s=Math.sin(a),c=Math.cos(a),t=(x,z)=>[u+c*x+s*z,v-s*x+c*z],P=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]].map(p=>t(...p)),A=y-h/2,B=y+h/2
  for(let i=0;i<4;i++){const e=P[i],f=P[(i+1)%4];this.quad([e[0],A,e[1]],[f[0],A,f[1]],[f[0],B,f[1]],[e[0],B,e[1]],col,k,q)}
  const up=P.map(p=>[p[0],B,p[1]]),dn=P.map(p=>[p[0],A,p[1]])
  this.quad(...up,col,k,q);this.quad(dn[3],dn[2],dn[1],dn[0],col,k,q)
 }
 floor(u0,u1,v0,v1,y,col,k=3,q=.2){this.quad([u0,y,v1],[u1,y,v1],[u1,y,v0],[u0,y,v0],col,k,q)}
 ceil(u0,u1,v0,v1,y,col=black,k=0,q=0){this.quad([u0,y,v0],[u1,y,v0],[u1,y,v1],[u0,y,v1],col,k,q)}
 // axis='u': v=at の面を u方向に張る。side=+1で+側を向く。holes=[始点,終点,下端,上端]
 wall(axis,at,from,to,y0,y1,side,col,k=0,q=0,holes=[]){
  const put=(a,b,l,h)=>{
   if(b-a<.001||h-l<.001)return
   const p=(t,y)=>axis==='u'?[t,y,at]:[at,y,t]
   const flip=(axis==='u')===(side>0)
   if(flip)this.quad(p(a,l),p(b,l),p(b,h),p(a,h),col,k,q);else this.quad(p(b,l),p(a,l),p(a,h),p(b,h),col,k,q)
  }
  let x=from
  for(const [a,b,l,h]of [...holes].sort((m,n)=>m[0]-n[0])){put(x,a,y0,y1);put(a,b,y0,l);put(a,b,h,y1);x=b}
  put(x,to,y0,y1)
 }
 // 開口の見込み。二面の間の厚みをふさぐ。
 jamb(axis,a,b,at0,at1,y0,y1,col=coal){
  const p=(t,y,s)=>axis==='u'?[t,y,s]:[s,y,t]
  this.quad(p(a,y0,at0),p(a,y0,at1),p(a,y1,at1),p(a,y1,at0),col);this.quad(p(b,y0,at1),p(b,y0,at0),p(b,y1,at0),p(b,y1,at1),col)
  this.quad(p(a,y1,at0),p(a,y1,at1),p(b,y1,at1),p(b,y1,at0),col);this.quad(p(a,y0,at0),p(b,y0,at0),p(b,y0,at1),p(a,y0,at1),slate,3,.2)
 }
 tube(points,r,col,k=2,q=.35,n=6){
  for(let i=1;i<points.length;i++){
   const a=V(...points[i-1]),b=V(...points[i]),d=b.clone().sub(a);if(d.length()<1e-5)continue;d.normalize()
   const x=V().crossVectors(d,Math.abs(d.y)<.9?V(0,1,0):V(1,0,0)).normalize(),y=V().crossVectors(d,x)
   const ring=(c,j)=>{const t=j/n*Math.PI*2,m=x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y,Math.sin(t));return [c.clone().addScaledVector(m,r).toArray(),m.toArray()]}
   for(let j=0;j<n;j++){
    const [p,m]=ring(a,j),[p2,m2]=ring(a,j+1),[q1,m3]=ring(b,j+1),[q2,m4]=ring(b,j)
    const o=this.vert(p,m,col,k,q,[0,0]);this.vert(p2,m2,col,k,q,[1,0]);this.vert(q1,m3,col,k,q,[1,1]);this.vert(q2,m4,col,k,q,[0,1]);this.i.push(o,o+1,o+2,o,o+2,o+3)
   }
  }
 }
 // 縦の円筒面。from/to は+vから測る角。sign=-1で内向き。
 cylinder(u,v,r0,r1,y0,y1,n,col,k=0,q=0,from=0,to=Math.PI*2,sign=1){
  for(let i=0;i<=n;i++){
   const f=i/n,t=from+(to-from)*f,s=Math.sin(t),c=Math.cos(t),l=Math.hypot(1,(r0-r1)/(y1-y0||1))
   const m=[s*sign/l,(r0-r1)/(y1-y0||1)*sign/l,c*sign/l]
   this.vert([u+r0*s,y0,v+r0*c],m,col,k,q,[f,0]);this.vert([u+r1*s,y1,v+r1*c],m,col,k,q,[f,1])
   if(i){const o=this.p.length/3-4;this.i.push(o,o+2,o+3,o,o+3,o+1)}
  }
 }
 disc(u,v,r0,r1,y,n,col,up=1,k=0,q=0,from=0,to=Math.PI*2){
  for(let i=0;i<=n;i++){const t=from+(to-from)*i/n,s=Math.sin(t),c=Math.cos(t);this.vert([u+r0*s,y,v+r0*c],[0,up,0],col,k,q,[0,i/n]);this.vert([u+r1*s,y,v+r1*c],[0,up,0],col,k,q,[1,i/n]);if(i){const o=this.p.length/3-4;this.i.push(o,o+1,o+3,o,o+3,o+2)}}
 }
 print(name,u0,u1,y0,y1,at,side=1,axis='u',col=0,k=6,q=1){
  const p=(t,y)=>axis==='u'?[t,y,at]:[at,y,t],uv=region(name)
  const flip=(axis==='u')===(side>0),[a,b]=flip?[u0,u1]:[u1,u0]
  this.quad(p(a,y0),p(b,y0),p(b,y1),p(a,y1),col,k,q,uv)
 }
 geometry(){
  const g=new T.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s))
  f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('uv',this.u,2);f('kind',this.k,2)
  g.setIndex(this.p.length/3>65535?new T.Uint32BufferAttribute(this.i,1):new T.Uint16BufferAttribute(this.i,1))
  g.computeBoundingSphere();return g
 }
}
const letters={
 T:[[0,1,1,1,1,.8,.61,.8,.61,0,.39,0,.39,.8,0,.8]],E:[[0,0,0,1,.92,1,.92,.8,.24,.8,.24,.6,.84,.6,.84,.41,.24,.41,.24,.2,.95,.2,.95,0]],
 H:[[0,0,0,1,.24,1,.24,.61,.76,.61,.76,1,1,1,1,0,.76,0,.76,.4,.24,.4,.24,0]],W:[[0,1,.17,0,.4,0,.5,.62,.6,0,.83,0,1,1,.8,1,.7,.35,.6,1,.4,1,.3,.35,.2,1]],L:[[0,0,0,1,.24,1,.24,.2,.9,.2,.9,0]],
 R:[[0,0,0,1,.6,1,.82,.95,.92,.82,.92,.62,.82,.48,.68,.42,.98,0,.7,0,.45,.38,.24,.38,.24,0],[.24,.8,.24,.57,.55,.57,.66,.62,.67,.74,.57,.8]],
 D:[[0,0,0,1,.52,1,.8,.88,.96,.68,.96,.32,.8,.12,.52,0],[.24,.8,.24,.2,.5,.2,.65,.29,.72,.43,.72,.58,.65,.72,.5,.8]]
}
{const o=(r,x)=>Array.from({length:24},(_,i)=>[.5+x*Math.cos(i/12*Math.PI),.5+r*Math.sin(i/12*Math.PI)]).flat()
 letters.O=[o(.52,.52),o(.3,.27)]
 const c=[];for(let i=0;i<=18;i++){const t=(42+i*276/18)*Math.PI/180;c.push(.52+.52*Math.cos(t),.5+.52*Math.sin(t))}
 for(let i=18;i>=0;i--){const t=(42+i*276/18)*Math.PI/180;c.push(.52+.27*Math.cos(t),.5+.3*Math.sin(t))}
 letters.C=[c]}
const rainbow=[0xf23fa6,0x9a5cff,0x58d69a,0xf5b52e,0xf04fa8,0x7f6bff,0x3fb8f0,0x8fdc45,0xf7a228]
// 箱文字。前面を発光面、側面を濃色の板にする。
function boxLetters(s,text,u,y,v,size,depth,face,sideCol=0x26262c){
 let x=u,j=0
 for(const ch of text){
  if(ch===' '){x+=size*.42;continue}
  const w=size*({W:1.24,O:.98,C:.92,T:.82,E:.74,L:.72,R:.84,D:.88,H:.9}[ch]),path=letters[ch].map(a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(x+a[i]*w,y+a[i+1]*size));return o})
  const col=face(j++),flat=path.flat(),o=s.p.length/3
  for(const q of flat)s.vert([q.x,q.y,v+depth],[0,0,1],col,1,1.05,[0,0])
  for(const t of T.ShapeUtils.triangulateShape(path[0],path.slice(1)))s.i.push(...t.map(i=>o+i))
  for(const ring of path)for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];s.quad([a.x,a.y,v],[b.x,b.y,v],[b.x,b.y,v+depth],[a.x,a.y,v+depth],sideCol,2,.4)}
  x+=w+size*.09
 }
 return x-u
}
function rnd(seed){let s=seed;return()=>(s=(s*48271)%2147483647)/2147483647}
export function tabletSeats(){
 // 560台。昇降機への通路を空けた7列へ、弧長に応じて割り振る。
 const rows=Array.from({length:7},(_,i)=>{const r=life.field0+.2+i*.55;return {r,open:Math.PI-Math.asin(1.42/r)}})
 const total=rows.reduce((s,a)=>s+a.r*a.open*2,0),n=rows.map(a=>560*a.r*a.open*2/total),k=n.map(Math.floor)
 n.map((x,i)=>[x-k[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,560-k.reduce((a,b)=>a+b)).forEach(a=>k[a[1]]++)
 const seats=[]
 rows.forEach((a,j)=>{for(let i=0;i<k[j];i++){const t=-a.open+2*a.open*(i+.5)/k[j];seats.push([life.cu+a.r*Math.sin(t),fieldY(a.r),life.cv+a.r*Math.cos(t),t,(i+.5)/k[j],j/8])}})
 return seats
}
const fieldY=r=>1.02+(life.field1-r)*.155
export function installHall({meshes,light,mobile}){
 const clock={value:0},tint={value:V(.02,.09,.2)},shared={...light.uniforms,clock}
 const letterMap=print(),pictureMap=paintings(mobile)
 const zones={},parts=[],moving=[],instanced=[]
 const none=Array.from({length:LAMPS},()=>new T.Vector4(0,-99,0,.01))
 function lampset(list){
  const pos=[],dir=[],flux=[]
  for(let i=0;i<LAMPS;i++){
   const a=list[i]
   if(!a){pos.push(none[i].clone());dir.push(new T.Vector4(0,-1,0,-1));flux.push(V());continue}
   const [u,y,v,reach,col,power=1,d,cone=-1]=a,[x,z]=toWorld(u,v)
   pos.push(new T.Vector4(x,y,z,reach));flux.push(V((col>>16&255)/255,(col>>8&255)/255,(col&255)/255).multiplyScalar(power))
   if(d){const l=Math.hypot(...d);dir.push(new T.Vector4((origin.c*d[0]+origin.s*d[2])/l,d[1]/l,(-origin.s*d[0]+origin.c*d[2])/l,cone))}else dir.push(new T.Vector4(0,-1,0,-1))
  }
  if(list.length>LAMPS)throw Error('W02 照明の数 '+list.length)
  return {lamp:{value:pos},aim:{value:dir},flux:{value:flux}}
 }
 const uniformsOf=(zone,map=letterMap)=>({...shared,...zone.lights,ambient:{value:V(...zone.ambient)},outside:{value:V(...(zone.outside||[0,0,0]))},tint,atlas:{value:map}})
 function place(m,name,zone){
  m.name='W02 '+name;m.rotation.y=turn;m.position.set(origin.x,0,origin.z);m.updateMatrix();m.updateMatrixWorld()
  m.userData.hall='W02';(zones[zone]??=[]).push(m);parts.push(m);return m
 }
 function add(zone,name,shape,setup){return place(new T.Mesh(shape.geometry(),screen('base',uniformsOf(setup))),name,zone)}
 function show(zone,name,type,shape,extra={},more={}){return place(new T.Mesh(shape.geometry(),screen(type,{...shared,atlas:{value:letterMap},...extra},more)),name,zone)}
 function repeat(parent,name,shape,mat,list,colors){
  const m=new T.InstancedMesh(shape.geometry(),mat,list.length)
  list.forEach((x,i)=>m.setMatrixAt(i,x));if(colors)colors.forEach((c,i)=>m.setColorAt(i,c))
  m.name='W02 '+name;m.frustumCulled=false;attachDetail(parent,m);instanced.push(m);return m
 }
 const pose=(u,y,v,yaw=0,pitch=0,sx=1,sy=sx,sz=sx,roll=0)=>new T.Matrix4().compose(V(u,y,v),new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')),V(sx,sy,sz))
 // 天井裏を見せる黒い部屋の配管とレール
 function services(s,u0,u1,v0,v1,y,along='u',n=3){
  for(let i=0;i<n;i++){const t=(i+.6)/n
   if(along==='u'){const v=v0+(v1-v0)*t;s.tube([[u0,y-.17-.09*(i%2),v],[u1,y-.17-.09*(i%2),v]],.07+.05*(i%3),0x17181b,0,0,7);s.box(u0,u1,y-.34,y-.31,v+.33,v+.37,0x1c1d20,2,.5)}
   else{const u=u0+(u1-u0)*t;s.tube([[u,y-.17-.09*(i%2),v0],[u,y-.17-.09*(i%2),v1]],.07+.05*(i%3),0x17181b,0,0,7);s.box(u+.33,u+.37,y-.34,y-.31,v0,v1,0x1c1d20,2,.5)}
  }
 }
 function spot(s,u,y,v,col=0xfff1dc,p=2.2){s.cylinder(u,v,.055,.055,y,y+.17,9,0x101114,0);s.disc(u,v,0,.047,y+.004,9,col,-1,1,p)}
 // ===== 1階 受付
 {
  const s=new Shape(),L=lobby,y=F1,t=L.top
  const setup={ambient:[.18,.20,.27],outside:[.30,.32,.35],lights:lampset([
   [table.u,1.9,table.v,5.2,0x3f9fff,.75],[-6.4,3.9,17.4,7,0xdfe8ff,1.1,[0,-1,-.2],.35],[-2.6,3.9,12.4,5.6,0xeaf0ff,1.5,[0,-.8,-.7],.42],[3.8,3.9,13.2,6.5,0xe9eeff,1.2,[0,-1,-.3],.35],
   [-6.3,3.9,13.3,5.8,0xe9eeff,1.3,[-.9,-.8,0],.4],[.8,3.3,19.3,4.5,0xdce8ff,.9],[1.1,3.3,21.2,4.6,0xeaf2ff,.9],[-2.7,3.2,16.4,4.2,0xb266ff,.45],[5.6,3.9,17,5.5,0xe9eeff,1,[.7,-.9,0],.35]])}
  s.floor(L.u0,L.u1,L.v0,L.v1,y,0x8e9298,3,.24)
  s.quad([-2.7,y,20.3],[2.93,y,20.3],[2.93,y,23.03],[-2.68,y,20.78],0x8e9298,3,.24);s.quad([2.93,y,20.3],[3.82,y,20.3],[3.82,y,23.03],[2.93,y,23.03],0x8e9298,3,.24)
  s.wall('u',L.v0,L.u0,L.u1,y,t-.35,1,0xaeb2b8,8,y,[[3.1,5.8,y,y+2.55]]);s.wall('u',L.v0,L.u0,L.u1,t-.35,t,1,black)
  s.wall('v',L.u0,L.v0,L.v1,y,t-.35,1,0xaeb2b8,8,y);s.wall('v',L.u0,L.v0,L.v1,t-.35,t,1,black)
  s.wall('v',L.u1,L.v0,L.v1,y,t-.35,-1,0x8f9298,8,y);s.wall('v',L.u1,L.v0,L.v1,t-.35,t,-1,black)
  s.box(L.u0,L.u1,3.42,3.68,L.v0+.002,L.v0+.05,0x0a1a60,9);s.box(L.u0+.002,L.u0+.05,3.42,3.68,L.v0,L.v1,0x0a1a60,9)
  s.wall('u',L.v1,L.u0,-2.68,y,t,-1,slate,11);s.wall('u',L.v1,3.82,L.u1,y,t,-1,slate,11);s.wall('v',3.82,L.v1,23.03,y,3.64,-1,slate,11)
  s.ceil(L.u0,L.u1,L.v0,16.11,t);s.ceil(L.u0,-3.2,16.11,L.v1,t);s.wall('u',16.11,-3.2,L.u1,3.6,t,-1,black);s.wall('v',-3.2,16.11,L.v1,3.6,t,-1,black)
  s.jamb('u',3.1,5.8,L.v0,9.9,y,y+2.55)
  services(s,L.u0,L.u1,L.v0+.8,15.8,t,'u',4)
  for(const [u,v]of [[-7.4,12.2],[-4.6,11.5],[-.6,11.5],[2.2,11.5],[5.3,12.1],[-7.4,15.6],[1.6,15.2],[5.3,15.3]])spot(s,u,3.78,v)
  // 円盤。鏡面の胴、紫の環、下面の格子。
  const R=1.62,dy=3.0
  s.cylinder(table.u,table.v,R,R,dy,dy+.62,72,0xc4c7cd,2,.12);s.cylinder(table.u,table.v,R+.018,R+.018,dy+.42,dy+.455,72,0xc58cff,1,2.6);s.cylinder(table.u,table.v,R+.01,R-.05,dy-.012,dy+.03,72,0x53c4ff,1,2.1)
  s.disc(table.u,table.v,0,R-.05,dy,72,0x101418,-1,10);s.disc(table.u,table.v,0,R,dy+.62,48,black,1)
  for(const a of [.5,2.6,4.7])s.tube([[table.u+1.2*Math.sin(a),dy+.6,table.v+1.2*Math.cos(a)],[table.u+1.2*Math.sin(a),t,table.v+1.2*Math.cos(a)]],.012,grey)
  // 平行四辺形の地形卓
  const c=(a,b,h,g=0)=>{const x=(table.a+g)*a,z=(table.b+g)*b;return [table.u+x+z*table.skew,F1+h,table.v+z]}
  const ring=[[-1,1],[1,1],[1,-1],[-1,-1]]
  for(let i=0;i<4;i++){const [a,b]=ring[i],[d,e]=ring[(i+1)%4];s.quad(c(a,b,.1,-.12),c(d,e,.1,-.12),c(d,e,table.h-.1,-.02),c(a,b,table.h-.1,-.02),0x0e0f12,11);s.quad(c(a,b,table.h-.1,.07),c(d,e,table.h-.1,.07),c(d,e,table.h+.03,.07),c(a,b,table.h+.03,.07),0x17181c,2,.4);s.quad(c(a,b,table.h+.03,.07),c(d,e,table.h+.03,.07),c(d,e,table.h+.03,-.01),c(a,b,table.h+.03,-.01),0x26272c,2,.35);s.quad(c(a,b,0,-.2),c(d,e,0,-.2),c(d,e,.1,-.2),c(a,b,.1,-.2),0x1c5cff,1,1.4)}
  const m=new Shape();m.quad(c(-1,1,table.h),c(1,1,table.h),c(1,-1,table.h),c(-1,-1,table.h),0xffffff,0)
  // 黒い細棒の山。三角の網の高さだけを持つ。
  const nu=9,nv=5,h=(i,j)=>{const x=i/nu*2-1,z=j/nv*2-1,e=(1-x*x)*(1-z*z);return [x*.93+(j%2-.5)*.1*(1-x*x),z*.9,table.h+.02+.40*Math.pow(Math.max(0,e),1.3)*(.55+.45*Math.sin(i*2.7+j*4.1))]}
  const at=(i,j)=>{const [a,b,q]=h(i,j);return c(a,b,q)}
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){if(i<nu)s.tube([at(i,j),at(i+1,j)],.0075,0x08090a,2,.4,4);if(j<nv){s.tube([at(i,j),at(i,j+1)],.0075,0x08090a,2,.4,4);const k=j%2?i+1:i-1;if(k>=0&&k<=nu)s.tube([at(i,j),at(k,j+1)],.0075,0x08090a,2,.4,4)}}
  // 受付台と端末。既設の台の位置と青い帯を引き継ぐ。
  s.box(desk.u0,desk.u1,F1,F1+1.0,desk.v0,desk.v1,0x2b2f35,11);s.box(desk.u0-.05,desk.u1+.05,F1+1,F1+1.045,desk.v0-.03,desk.v1+.03,0x15161a,2,.3)
  for(let i=0;i<4;i++)s.box(desk.u0+.03,desk.u1-.03,F1+.17+i*.17,F1+.182+i*.17,desk.v1,desk.v1+.009,0x5fb4ff,1,1.5)
  for(const u of [-.2,.75,1.7]){s.box(u-.17,u+.17,F1+1.045,F1+1.06,19.1,19.33,0x9a9da2,2,.3);s.quad([u+.17,F1+1.06,19.33],[u-.17,F1+1.06,19.33],[u-.17,F1+1.28,19.4],[u+.17,F1+1.28,19.4],0xdfe8ff,1,.8);s.quad([u-.17,F1+1.06,19.335],[u+.17,F1+1.06,19.335],[u+.17,F1+1.28,19.405],[u-.17,F1+1.28,19.405],0x8f9297,2,.3)}
  // 壁の表示器。黒い縁と盤面。
  const frames=[['v',-8.6,13.0,2.3,1.3,1],['u',10.2,-3.3,2.6,1.46,1],['u',10.2,.6,1.75,1.75,2],['v',-8.6,17.2,2.0,1.12,1]]
  for(const [ax,p,q,w,hh,k]of frames){const b=F1+1.05;if(ax==='u'){s.box(q-w/2-.04,q+w/2+.04,b-.04,b+hh+.04,p+.01,p+.055,0x07080a,2,.5);m.quad([q-w/2,b,p+.06],[q+w/2,b,p+.06],[q+w/2,b+hh,p+.06],[q-w/2,b+hh,p+.06],0xffffff,k)}
   else{s.box(p+.01,p+.055,b-.04,b+hh+.04,q-w/2-.04,q+w/2+.04,0x07080a,2,.5);m.quad([p+.06,b,q+w/2],[p+.06,b,q-w/2],[p+.06,b+hh,q-w/2],[p+.06,b+hh,q+w/2],0xffffff,k)}}
  add('lobby','受付と地形卓',s,setup)
  show('lobby','地形卓と壁の表示','panel',m)
  // 開いた引戸。固定のガラスの内側へ引き込む。
  const g=new Shape(),d=entry,pw=1.514
  for(const a of [-1,1]){const q=(x,b,yy)=>[d.u+d.du*x-d.dv*b,yy,d.v+d.dv*x+d.du*b],x0=a*(d.half+.09),x1=a*(d.half+.09+pw*.425);g.quad(q(x0,-.1,F1+.05),q(x1,-.1,F1+.05),q(x1,-.1,F1+2.25),q(x0,-.1,F1+2.25),0x4a5a66,0,.13)}
  g.quad([exit.u0-.62,F1+.05,exit.v-.1],[exit.u0+.05,F1+.05,exit.v-.1],[exit.u0+.05,F1+2.25,exit.v-.1],[exit.u0-.62,F1+2.25,exit.v-.1],0x4a5a66,0,.13)
  g.quad([exit.u1-.05,F1+.05,exit.v-.1],[exit.u1+.62,F1+.05,exit.v-.1],[exit.u1+.62,F1+2.25,exit.v-.1],[exit.u1-.05,F1+2.25,exit.v-.1],0x4a5a66,0,.13)
  show('lobby','入口と出口の引戸','glass',g,{},{transparent:true,depthWrite:false})
 }
 // ===== 1階 生命劇場
 let lifeWalls
 {
  const s=new Shape(),L=life,y=F1,t=L.top,cu=L.cu,cv=L.cv
  const setup={ambient:[.016,.018,.024],lights:lampset([
   [cu,4.6,cv+3.4,11,0x9fd0ff,.42],[cu+3.3,4.6,cv,11,0x9fd0ff,.42],[cu-3.3,4.6,cv,11,0x9fd0ff,.42],[cu,4.6,cv-3.4,11,0x9fd0ff,.42],
   [cu,3.1,L.v0+1.1,4.2,0xe9edf2,1.1],[4.1,2.7,7.7,3.4,0x6a78ff,.6],[-11,10.6,-13,10,0x7a4dff,.6,[.4,-1,.3],.2],[6.6,10.6,4.4,10,0x7a4dff,.6,[-.3,-1,-.3],.2]])}
  s.floor(L.u0,L.u1,L.v0,L.v1,y,0x1d1f23,3,.3);s.ceil(L.u0,L.u1,L.v0,L.v1,t)
  const win=[-8.6,-1.4,F2+1.0,F2+1.85]
  s.wall('v',L.u1,L.v0,L.v1,y,t,-1,0x1b1d21,12,0,[win]);s.wall('v',L.u0,L.v0,L.v1,y,t,1,0x1b1d21,12,0,[win])
  s.wall('u',L.v0,L.u0,L.u1,y,t,1,0x1b1d21,12);s.wall('u',L.v1,L.u0,L.u1,y,t,-1,0x1b1d21,12,0,[[2.8,5.4,y,y+2.55]])
  // 2階側廊の窓。桟は6面分。左側は奥が確認できないため浅い灯りの窓だけ。
  for(const [u,g]of [[L.u1,1],[L.u0,-1]]){const a=Math.min(u,u+g*.25),b=Math.max(u,u+g*.25);for(let i=0;i<=6;i++)s.box(a,b,win[2],win[3],win[0]+i*1.2-.03,win[0]+i*1.2+.03,0x202226);s.box(a,b,win[2]-.05,win[2],win[0],win[1],0x202226);s.box(a,b,win[3],win[3]+.05,win[0],win[1],0x202226)}
  s.quad([L.u0-.24,win[2],win[1]],[L.u0-.24,win[2],win[0]],[L.u0-.24,win[3],win[0]],[L.u0-.24,win[3],win[1]],0xa9b7d6,1,.62)
  // 前室
  s.floor(2.5,6.5,5.45,9.9,y,0x1b1c20,3,.2);s.ceil(2.5,6.5,5.45,9.9,y+2.9);s.wall('v',2.5,5.45,9.9,y,y+2.9,1,coal);s.wall('v',6.5,5.45,9.9,y,y+2.9,-1,coal)
  s.wall('u',9.9,2.5,6.5,y,y+2.9,-1,coal,0,0,[[3.1,5.8,y,y+2.55]]);s.wall('u',5.45,2.5,6.5,y,y+2.9,1,coal,0,0,[[2.8,5.4,y,y+2.55]]);s.jamb('u',2.8,5.4,5.45,L.v1,y,y+2.55)
  // 幹の下部、斜めの花台、昇降機への切れ目
  s.cylinder(cu,cv,L.trunk+.03,L.trunk+.03,y,1.75,72,black,0,0,-Math.PI+.62,Math.PI-.62);s.cylinder(cu,cv,L.trunk+.02,L.trunk+.02,8.0,t,48,0x0d0e10)
  const gap=r=>Math.PI-Math.asin(1.42/r),N=72
  const band=(r0,y0,r1,y1,col,k=0,q=0)=>{for(let i=0;i<N;i++){const f=(r,h,j)=>{const a=gap(r)*(j/N*2-1);return [cu+r*Math.sin(a),h,cv+r*Math.cos(a)]};s.quad(f(r1,y1,i),f(r1,y1,i+1),f(r0,y0,i+1),f(r0,y0,i),col,k,q)}}
  band(L.trunk,fieldY(L.trunk),L.field1,fieldY(L.field1),0x0b0c0e);band(L.field1,fieldY(L.field1),L.field1+.02,y+.36,black)
  band(L.field1+.02,y+.40,L.bed-.07,y+.30,0x2a2118);band(L.bed-.07,y+.36,L.bed,y+.36,0x26282c);band(L.bed,y+.36,L.bed+.005,y,0x1a1b1f)
  for(const a of [-1,1])for(let i=0;i<8;i++){const r0=L.trunk+(L.bed-L.trunk)*i/8,r1=L.trunk+(L.bed-L.trunk)*(i+1)/8,z=r=>cv-Math.sqrt(r*r-1.42*1.42),u=cu+a*1.42,hh=r=>r<L.field1?fieldY(r):y+.36;s.quad([u,y,z(r0)],[u,y,z(r1)],[u,hh(r1),z(r1)],[u,hh(r0),z(r0)],0x16171a)}
  // 扉枠。幹から張り出す厚い灰色の門形。
  const P=lift.portal,F=lift.front
  for(const a of [-1,1]){const x0=lift.u+a*.98,x1=lift.u+a*1.36;s.box(Math.min(x0,x1),Math.max(x0,x1),y,y+2.95,P,F+.25,0x6d7076,2,.55)}
  s.box(lift.u-1.36,lift.u+1.36,y+2.55,y+2.95,P,F+.25,0x6d7076,2,.55);s.wall('u',F-.02,lift.u-.98,lift.u+.98,y,y+2.55,-1,0x3a3c41,2,.4,[[lift.u-.78,lift.u+.78,y,y+2.2]])
  s.floor(lift.u-.98,lift.u+.98,P,lift.v0,y+.004,0x34363b,3,.25);s.box(lift.u-1.1,lift.u-1.02,y+1.55,y+1.85,P-.012,P,0x49a0ff,1,1.1)
  // 舞台照明の輪
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2,u=cu+8.7*Math.sin(a),v=cv+8.7*Math.cos(a);s.block(u,10.75,v,.26,.34,.3,0x141519,0,0,a);s.tube([[u,10.9,v],[u,t,v]],.018,0x202126)}
  for(const r of [8.7,5.9])for(let i=0;i<48;i++){const f=j=>[cu+r*Math.sin(j/48*Math.PI*2),11.02,cv+r*Math.cos(j/48*Math.PI*2)];s.tube([f(i),f(i+1)],.03,0x26272b,2,.5,5)}
  for(const [u,v]of [[-9,-15.13],[3.8,-15.13]])s.box(u-.17,u+.17,3.0,3.12,v-.03,v+.03,0xff8a2a,1,1.2)
  lifeWalls=add('life','生命劇場',s,setup)
  // 布の樹冠。上へ細くなる三段の帯。
  const f=new Shape()
  for(const [R,y0,hh,n,amp,off]of [[5.15,6.75,1.12,14,.62,0],[4.55,7.65,1.12,12,.62,.23],[3.85,8.55,1.05,10,.58,.1]]){
   const M=n*22,pt=i=>{const a=i/M*Math.PI*2,w=a*n+off*9;const r=R+amp*Math.sin(w),b=a+.62/R*Math.sin(2*w)*.8;return [cu+r*Math.sin(b),cv+r*Math.cos(b)]}
   for(let i=0;i<M;i++){const [u0,v0]=pt(i),[u1,v1]=pt(i+1),d=.10*Math.sin(i/M*Math.PI*2*n*.5+off);f.quad([u0,y0+d,v0],[u1,y0+d,v1],[u1,y0+d+hh,v1],[u0,y0+d+hh,v0],0xdfe2e6,13,1)}
  }
  add('life','布の樹冠',f,setup)
  // 扉枠の幅と高さだけ投影面を切り欠く。角度と高さの割付は全周で連続。
  const p=new Shape(),R=L.trunk+.03,top=y+2.95,cut=Math.PI-Math.asin(1.36/R),Yb=1.75,Yt=8
  const sheet=(a,b,l,h,m)=>{for(let i=0;i<m;i++){const A=a+(b-a)*i/m,B=a+(b-a)*(i+1)/m,at=(q,yy)=>[cu+R*Math.sin(q),yy,cv+R*Math.cos(q)],U=q=>.5+q/Math.PI/2,W=yy=>(yy-Yb)/(Yt-Yb);p.quad(at(A,l),at(B,l),at(B,h),at(A,h),0xffffff,0,0,[U(A),W(l),U(B),W(h)])}}
  sheet(-Math.PI,Math.PI,top,Yt,128);sheet(-cut,cut,Yb,top,106)
  show('life','幹の円筒投影','life',p)
  // 560台の端末。支柱・腕・黒い筐体と画面。
  const a=new Shape();a.box(-.013,.013,0,.31,-.013,.013,0x3a3c40,0,0);a.box(-.05,.05,0,.02,-.05,.05,0x222327,0,0);a.box(-.03,.03,.27,.33,-.02,.03,0x4a4d52,0,0)
  a.box(-.091,.091,.215,.485,.028,.042,0x25272b,0,.6);a.quad([-.084,.222,.0425],[.084,.222,.0425],[.084,.478,.0425],[-.084,.478,.0425],0xffffff,1,1,[.002,.002,.998,.998])
  // 画面だけを客席側へ起こす。支柱は鉛直のまま。
  for(let i=0;i<a.p.length/3;i++)if(a.k[i*2+1]>.5)for(const [q,o]of [[a.p,.3],[a.n,0]]){const Y=q[i*3+1]-o,Z=q[i*3+2],c=Math.cos(.62),d=Math.sin(.62);q[i*3+1]=o+Y*c+Z*d;q[i*3+2]=Z*c-Y*d}
  const geo=a.geometry(),seats=tabletSeats()
  const mat=screen('life',{...shared},{defines:{SWAY:1}}),tablets=new T.InstancedMesh(geo,mat,seats.length)
  geo.setAttribute('seat',new T.InstancedBufferAttribute(new Float32Array(seats.flatMap(q=>[q[4],q[5]])),2))
  seats.forEach((q,i)=>tablets.setMatrixAt(i,pose(q[0],q[1],q[2],q[3])))
  tablets.name='W02 機械花の端末560';tablets.frustumCulled=false;attachDetail(lifeWalls,tablets);instanced.push(tablets)
  // 花台の外周のシダ
  const fern=new Shape(),r=rnd(91)
  for(let i=0;i<7;i++){const q=i/7*Math.PI*2+.3*r(),l=.30+.1*r(),w=.045,up=.26+.12*r();const x=Math.sin(q),z=Math.cos(q);const A=[0,0,0],B=[x*l*.55-z*w,up,z*l*.55+x*w],C=[x*l,up*.62,z*l],D=[x*l*.55+z*w,up,z*l*.55-x*w];fern.quad(A,B,C,D,i%2?0x2f6a2c:0x47853a,0)}
  const spots=[],tones=[];for(let i=0;i<270;i++){const q=(r()*2-1)*(gap(L.bed)-.02),k=L.field1+.12+r()*.66;spots.push(pose(cu+k*Math.sin(q),y+.33,cv+k*Math.cos(q),r()*6,0,.8+r()*.7));tones.push(new T.Color().setScalar(.6+r()*.6))}
  repeat(lifeWalls,'花台のシダ',fern,screen('base',{...uniformsOf({...setup,ambient:[.05,.07,.055]})}),spots,tones)
 }
 // ===== 昇降機
 const car={y:F1,open:1,at:1,goal:1,dwell:0,armed:true,leave:false}
 let cabin,leaves
 {
  const s=new Shape(),w=lift.half,a=lift.v0,b=lift.v1,h=2.45
  s.floor(-w,w,a,b,0,0x777a80,3,.25);s.ceil(-w,w,a,b,h,0xf6f8fa,1,1.7);s.wall('v',-w,a,b,0,h,1,0xb7bbc0,2,.4);s.wall('v',w,a,b,0,h,-1,0xb7bbc0,2,.4)
  for(const z of [a,b])s.wall('u',z,-w,w,0,h,z===a?1:-1,0xaeb2b8,2,.4,[[-.78,.78,0,2.2]])
  for(const x of [-1,1])s.tube([[x*(w-.07),.9,a+.35],[x*(w-.07),.9,b-.35]],.02,silver)
  s.box(w-.02,w,1.05,1.75,b-.42,b-.2,0x2b2d32,2,.3);s.box(w-.026,w-.02,1.55,1.68,b-.37,b-.25,0x7dc2ff,1,1.2);s.box(-.4,.4,2.24,2.34,a+.002,a+.012,0x15161a);s.box(-.4,.4,2.24,2.34,b-.012,b-.002,0x15161a)
  cabin=add('lift','昇降機',s,{ambient:[1.25,1.27,1.3],lights:lampset([[lift.u,2.6,-5,3.4,0xffffff,.01]])})
  cabin.geometry.translate(lift.u,0,0)
  const d=new Shape();d.box(-.395,.395,0,2.2,-.02,.02,0x9da1a7,2,.35)
  leaves=repeat(cabin,'昇降機の扉',d,screen('base',cabin.material.uniforms),Array.from({length:8},()=>new T.Matrix4()))
 }
 // ===== 4階 自然劇場
 {
  const s=new Shape(),n=nature,y=F4,t=F4+4.15,at=(q,k=0)=>[n.cu+(n.a+k)*Math.cos(q),n.cv+(n.b+k)*Math.sin(q)]
  const setup={ambient:[.03,.034,.042],lights:lampset([[n.cu,14.2,n.cv+3,10,0x9bbce0,.42],[n.cu+4,14.2,n.cv,9,0x9bbce0,.4],[n.cu-4,14.2,n.cv,9,0x9bbce0,.4],[7.2,14.5,7.3,3.4,0x2b55ff,.9]])}
  const a0=n.exit-.17,a1=n.exit+.17,b0=Math.atan2((lift.v1-n.cv)/n.b,(lift.u-.98-n.cu)/n.a),b1=Math.atan2((lift.v1-n.cv)/n.b,(lift.u+.98-n.cu)/n.a)
  const arcs=[[a1,b0+Math.PI*2],[b1,a0]],whole=arcs.reduce((k,a)=>k+a[1]-a[0],0)
  const c=new Shape();let from=0
  for(const [p,q]of arcs){const m=Math.ceil((q-p)*22);for(let i=0;i<m;i++){const A=p+(q-p)*i/m,B=p+(q-p)*(i+1)/m,P=at(A),Q=at(B),u0=1-(from+A-p)/whole,u1=1-(from+B-p)/whole
    c.quad([Q[0],y+n.low,Q[1]],[P[0],y+n.low,P[1]],[P[0],y+n.high,P[1]],[Q[0],y+n.high,Q[1]],0xffffff,0,0,[u1,0,u0,1])
    s.quad([Q[0],y,Q[1]],[P[0],y,P[1]],[P[0],y+n.low,P[1]],[Q[0],y+n.low,Q[1]],0x08090a);s.quad([Q[0],y+n.high,Q[1]],[P[0],y+n.high,P[1]],[P[0],t,P[1]],[Q[0],t,Q[1]],0x0b0c0e)
    const R=at(A,.16),S=at(B,.16);s.quad([R[0],y,R[1]],[S[0],y,S[1]],[S[0],t,S[1]],[R[0],t,R[1]],0x0c0d10)}
   for(const e of [p,q]){const M=at(e),K=at(e,.16);s.quad([M[0],y,M[1]],[K[0],y,K[1]],[K[0],t,K[1]],[M[0],t,M[1]],0x0c0d10)}from+=q-p}
  for(const [p,q]of [[a0,a1],[b0,b1]]){const P=at(p),Q=at(q);s.quad([Q[0],y+2.55,Q[1]],[P[0],y+2.55,P[1]],[P[0],t,P[1]],[Q[0],t,Q[1]],0x0b0c0e)}
  const m=64;for(let i=0;i<m;i++){const P=at(i/m*Math.PI*2),Q=at((i+1)/m*Math.PI*2);s.quad([Q[0],y,Q[1]],[P[0],y,P[1]],[n.cu,y,n.cv-.001],[n.cu,y,n.cv],0x1a1c20,3,.42);s.quad([P[0],t,P[1]],[Q[0],t,Q[1]],[n.cu,t,n.cv],[n.cu,t,n.cv-.001],black)}
  // 4Kレーザー投影機11台。投影面との間隔は推定。
  for(let i=0;i<11;i++){const q=.31+i/11*Math.PI*2,[u,v]=at(q,-2.6),A=Math.atan2(u-n.cu,v-n.cv);s.block(u,y+3.86,v,.48,.2,.62,0x1c1d21,2,.5,A);s.block(u+.33*Math.sin(A),y+3.84,v+.33*Math.cos(A),.12,.1,.05,0xc7dcff,1,.7,A);s.tube([[u,y+3.96,v],[u,t,v]],.02,0x25262a)}
  for(const v of [-.4,2.55,5.5]){const w=n.a*Math.sqrt(1-((v-n.cv)/n.b)**2)-.1;s.tube([[n.cu-w,t-.14,v],[n.cu+w,t-.14,v]],.035,0x222327,2,.5)}
  // 昇降口と前室
  s.wall('u',lift.v1+.02,lift.u-1.05,lift.u+1.05,y,y+2.55,1,0x26282c,2,.45,[[lift.u-.78,lift.u+.78,y,y+2.2]]);for(const x of [-1.05,1.05])s.wall('v',lift.u+x,lift.v1,n.cv-n.b+.35,y,y+2.55,x<0?1:-1,coal)
  s.floor(lift.u-1.05,lift.u+1.05,lift.v1,n.cv-n.b+.4,y+.003,0x26282c,3,.3)
  s.floor(4.6,10.05,5.6,8.6,y-.004,0x17191f,3,.2);s.ceil(4.6,10.05,5.6,8.6,y+2.9);s.wall('u',8.6,4.6,10.05,y,y+2.9,-1,0x0d1330,7,y);s.wall('v',4.6,5.95,8.6,y,y+2.9,1,0x0d1330,7,y);s.wall('v',10.05,5.99,8.6,y,y+2.9,-1,0x0d1330,7,y);s.wall('u',5.95,6.7,8,y,y+2.9,1,0x0d1330,0)
  add('nature','自然劇場',s,setup);show('nature','360度の湾曲投影','nature',c)
 }
 // ===== 青い斜路と蘭
 {
  const s=new Shape(),A=rampA,B=rampB
  const setup={ambient:[.018,.03,.13],lights:lampset([[10,12.7,-11.4,4.6,0xfff4e2,1.5,[0,-.75,-.75],.35],[8.9,12.9,-10.9,4.2,0xfff4e2,1.25,[.1,-.8,-.8],.35],[11.3,12.9,-10.9,4.2,0xfff4e2,1.25,[-.1,-.8,-.8],.35],[9,13.6,-3,6,0x1746ff,.65],[9,14.6,3,6,0x1746ff,.65],[11.3,12.6,-6,5,0x1746ff,.6],[11.3,11.8,1,5,0x1746ff,.6],[11.3,11.3,6.6,5,0x1746ff,.6],[11.4,11.2,11,3.6,0xffe9cf,.9]])}
  const lane=(L,y0,y1,head,holeEnd)=>{
   const N=8,h=v=>y0+(y1-y0)*(v-L.v0)/(L.v1-L.v0)
   for(let i=0;i<N;i++){const a=L.v0+(L.v1-L.v0)*i/N,b=L.v0+(L.v1-L.v0)*(i+1)/N
    s.quad([L.u0,h(b),b],[L.u1,h(b),b],[L.u1,h(a),a],[L.u0,h(a),a],0x23273a,3,.24);s.quad([L.u0,h(a)+head,a],[L.u1,h(a)+head,a],[L.u1,h(b)+head,b],[L.u0,h(b)+head,b],0x07080c)
    const q=(h(a)+h(b))/2
    s.quad([L.u0,h(a),a],[L.u0,h(b),b],[L.u0,h(b)+head,b],[L.u0,h(a)+head,a],0x0c123a,7,q);s.quad([L.u1,h(b),b],[L.u1,h(a),a],[L.u1,h(a)+head,a],[L.u1,h(b)+head,b],0x0c123a,7,q)}
   for(const [u,d]of [[L.u0,1],[L.u1,-1]]){for(const e of [.62,.86])s.tube([[u+d*.075,h(L.v0+.15)+e,L.v0+.15],[u+d*.075,h(L.v1-.15)+e,L.v1-.15]],.019,0x8a93a8);for(let v=L.v0+.5;v<L.v1-.2;v+=1.3)for(const e of [.62,.86])s.box(Math.min(u,u+d*.08),Math.max(u,u+d*.08),h(v)+e-.03,h(v)+e-.012,v-.02,v+.02,0x6e7584,2,.4)
    for(let v=L.v0+1.3;v<L.v1-.4;v+=2.6){s.block(u+d*.16,h(v)+head-.22,v,.16,.14,.28,0x090a0d);s.block(u+d*.09,h(v)+head-.24,v,.02,.09,.2,0xa9c6ff,1,2.4)}}
   s.tube([[L.u0+.7,h(L.v0)+head-.2,L.v0],[L.u0+.7,h(L.v1)+head-.2,L.v1]],.11,0x14161c,0,0,7);s.tube([[L.u1-.7,h(L.v0)+head-.14,L.v0],[L.u1-.7,h(L.v1)+head-.14,L.v1]],.025,0x14161c,0,0,4)}
  lane(A,LAND,F4,2.9);lane(B,LAND,F3,2.6)
  // 折返しの踊り場
  const v1=A.v0,v0=orchid.v0,y=LAND,t=y+2.6
  s.floor(A.u0,B.u1,orchid.v1,v1,y,0x1c1e24,3,.26);s.floor(A.u0,orchid.u1,v0,orchid.v1,y+.14,0x2a2118,0);s.box(A.u0,orchid.u1,y,y+.17,orchid.v1-.05,orchid.v1,0x1a1b1f);s.ceil(A.u0,B.u1,orchid.v1,v1,t);s.ceil(A.u0,orchid.u1,v0,orchid.v1,t);s.wall('u',v1,A.u0,A.u1,t,t+.35,-1,black)
  s.wall('u',v0,A.u0,orchid.u1,y,t,1,0x808080,14);s.wall('u',orchid.v1,orchid.u1,B.u1,y,t,1,0x0c123a);s.wall('v',orchid.u1,v0,orchid.v1,y,t,-1,0x808080,14);s.wall('v',A.u0,v0,v1,y,t,1,0x808080,14);s.wall('v',B.u1,orchid.v1,v1,y,t,-1,0x0c123a)
  s.quad([A.u1,y,v1],[B.u0,y,v1],[B.u0,t+.3,v1],[A.u1,t+.3,v1],0x0c123a);s.quad([B.u0,y,v1],[A.u1,y,v1],[A.u1,t+.3,v1],[B.u0,t+.3,v1],0x0c123a)
  for(const [u,v,q]of [[8.6,-11.4,.2],[9.6,-11.2,0],[10.6,-11.2,0],[11.6,-11.4,-.2]])spot(s,u,t-.34,v)
  // 60インチ透明表示器の枠
  const cu=10.05,py=y+1.02,w=1.33,h=.75
  for(const x of [-1,1])s.box(cu+x*(w/2+.03)-.035,cu+x*(w/2+.03)+.035,py-.08,py+h+.09,-12.98,-12.9,0x2a2b2f,2,.4);s.box(cu-w/2-.06,cu+w/2+.06,py+h,py+h+.09,-12.98,-12.9,0x2a2b2f,2,.4);s.box(cu-w/2-.06,cu+w/2+.06,py-.08,py,-12.98,-12.9,0x2a2b2f,2,.4)
  // 切株と白い鉢
  const r=rnd(37);for(const [u,v,k,g]of [[8.5,-12.35,.2,.24],[9.3,-12.6,.17,.34],[10.9,-12.5,.2,.28],[11.65,-12.35,.19,.3],[10.1,-12.25,.15,.16],[11.2,-12.95,.17,.46],[8.8,-12.95,.17,.48]]){s.cylinder(u,v,k*1.08,k,y+.12,y+.14+g,13,0x4a3020);s.disc(u,v,0,k,y+.14+g,13,0x80603c);s.cylinder(u,v,.075,.105,y+.14+g,y+.29+g,12,0xe6e6e1);s.disc(u,v,0,.1,y+.285+g,12,0x2b1d12)}
  const host=add('ramp','青い斜路と蘭の踊り場',s,setup)
  const m=new Shape();m.quad([cu-w/2,py,-12.94],[cu+w/2,py,-12.94],[cu+w/2,py+h,-12.94],[cu-w/2,py+h,-12.94],0xffffff,5);show('ramp','蝶の透明表示器','panel',m,{},{transparent:true,depthWrite:false})
  // 胡蝶蘭。五弁と唇弁の一輪を、弧を描く花茎に連ねる。
  const flower=new Shape(),leaf=(a,l,w,c,z=0)=>{
   const x=Math.sin(a),yy=Math.cos(a),at=(t,k)=>[x*l*t+yy*w*k,yy*l*t-x*w*k,.004+z+.016*Math.sin(t*2.6)-.007*k*k],edge=[[.18,-.42],[.45,-.93],[.75,-.86],[1,-.30],[1,.30],[.75,.86],[.45,.93],[.18,.42]]
   for(let i=0;i<7;i++)flower.quad(at(...edge[i]),at(...edge[i+1]),at(.5,0),at(.4,0),c)
   flower.quad(at(...edge[7]),at(...edge[0]),at(.4,0),at(.5,0),c)}
  for(const a of [0,2.35,-2.35])leaf(a,.047,.020,0xf2efee);for(const a of [1.35,-1.35])leaf(a,.054,.036,0xfbf8f7,.006);flower.quad([-.009,.006,.02],[.009,.006,.02],[.012,-.017,.033],[-.012,-.017,.033],0xc79a2a);flower.quad([-.012,-.012,.03],[.012,-.012,.03],[.004,-.03,.026],[-.004,-.03,.026],0xf0d9d6)
  const stems=new Shape(),bloom=[],hue=[],kinds=[0xffffff,0xfdf6f8,0xffa6cf,0xc4f2ea]
  const groups=[[8.45,-12.35,.40,3],[8.9,-12.9,.62,0],[9.3,-12.55,.5,2],[9.75,-12.3,.42,3],[10.1,-12.25,.33,1],[10.45,-12.4,.42,0],[10.9,-12.45,.46,2],[11.3,-12.9,.62,0],[11.65,-12.35,.48,0],[11.55,-12.8,.55,0],[8.2,-12.85,.6,0],[9.75,-12.82,1.0,0],[10.4,-12.82,1.0,0],[10.08,-12.8,.92,2]]
  for(const [u,v,g,c]of groups)for(let j=0;j<4;j++){const lean=(j-1.5)*.17+.07*(r()-.5),n=12,x=q=>[u+lean*q*1.9,y+.14+g+.62*Math.sin(q*2.25)-.10*q,v+.1+.34*q*q+.03*j];const line=[];for(let i=0;i<=8;i++)line.push(x(i/8));stems.tube(line,.0045,0x55702c,0,0,4)
   for(let i=0;i<n;i++){const q=.36+.64*i/n,[a,b,d]=x(q);bloom.push(pose(a+(i%2?.028:-.028),b-.02,d+.035,.35*(r()-.5)+lean*.8,-.12+.3*q+.2*(r()-.5),1.42-.38*q,undefined,undefined,.3*(r()-.5)));hue.push(new T.Color(kinds[c]).multiplyScalar(.9+.1*r()))}
   const a=j*1.6+r();stems.quad([u,y+.14+g,v],[u+.2*Math.sin(a)-.035*Math.cos(a),y+.24+g,v+.2*Math.cos(a)+.035*Math.sin(a)],[u+.36*Math.sin(a),y+.17+g,v+.36*Math.cos(a)],[u+.2*Math.sin(a)+.035*Math.cos(a),y+.24+g,v+.2*Math.cos(a)-.035*Math.sin(a)],0x24481f)}
  for(let i=0;i<34;i++){const u=8.15+r()*4,v=-12.15-r()*1.05;for(let j=0;j<5;j++){const a=r()*6.28,l=.22+.16*r();stems.quad([u,y+.14,v],[u+l*.5*Math.sin(a)-.025*Math.cos(a),y+.32+.1*r(),v+l*.5*Math.cos(a)+.025*Math.sin(a)],[u+l*Math.sin(a),y+.22,v+l*Math.cos(a)],[u+l*.5*Math.sin(a)+.025*Math.cos(a),y+.32,v+l*.5*Math.cos(a)-.025*Math.sin(a)],j%2?0x2e6a27:0x4b8a34)}}
  const warm={...setup,ambient:[.36,.36,.37]}
  add('ramp','蘭の茎と葉',stems,warm);repeat(host,'胡蝶蘭',flower,screen('base',uniformsOf(warm)),bloom,hue)
  // 蛍の光点
  const f=new Shape();f.block(0,0,0,.012,.010,.018,0xffffff);const spots=[],cs=[];for(let i=0;i<150;i++){const v=B.v0+.4+r()*(B.v1-B.v0-1),yy=LAND+(F3-LAND)*(v-B.v0)/(B.v1-B.v0),edge=r()>.45,u=edge?(r()>.5?B.u0+.02:B.u1-.02):B.u0+.2+r()*(B.u1-B.u0-.4);spots.push(pose(u,edge?yy+.1+r()*1.9:yy+.02,v,r()*6,0,.7+r()*.9));cs.push(new T.Color(1,1,r()))}
  const flies=repeat(host,'蛍の光点',f,screen('fly',{...shared}),spots,cs);moving.push(sec=>{if(!host.visible)return;const M=new T.Matrix4();for(let i=0;i<spots.length;i++){M.copy(spots[i]);const e=M.elements;e[13]+=.13*Math.sin(sec*.55+i*1.7);e[14]+=.42*Math.sin(sec*.31+i*2.3);flies.setMatrixAt(i,M)}flies.instanceMatrix.needsUpdate=true})
 }
 // ===== 3階 絵画
 {
  const s=new Shape(),G=gallery,y=F3,t=G.top
  const picture=Array.from({length:8},(_,i)=>8.35-i*2.35),pw=1.02,ph=1.81,low=y+.42
  const setup={ambient:[.028,.027,.029],lights:lampset([...[0,2,4,6].map(i=>[picture[i]-1.17,10,9.6,5.2,0xf0dfcf,.55]),[G.u0+1.6,11.2,10.6,4.4,0xffe2b8,1.5,[-1,-.75,0],.45],[-10.7,11.1,6.8,3.8,0xe8edf2,.8],[11.4,11.2,11.4,4,0xf2ead9,.8]])}
  s.floor(G.u0,G.u1,G.v0,G.v1,y,0x2c2d31,3,.42);s.floor(G.u0,down3.from,5.95,G.v0,y,0x2c2d31,3,.42);s.ceil(G.u0,G.u1,5.95,G.v1,t)
  s.wall('u',G.v0,down3.from+.15,rampB.u0,y,t,1,0x4a3f3c,4,picture[0]-1.175);s.wall('u',G.v1,G.u0+1.9,G.u1,y,t,-1,0x4a3f3c,4,picture[0]);s.wall('u',G.v1,G.u0,G.u0+1.9,y,t,-1,0x3f4246)
  s.wall('v',G.u0,5.95,G.v1,y,t,1,0x4d5054);s.wall('v',G.u1,rampB.v1,G.v1,y,t,-1,0x3a3c40);s.wall('u',5.95,G.u0,down3.from,y,t,1,0x4d5054);s.wall('v',rampB.u0,rampB.v1-.35,rampB.v1,y,t,-1,0x33353a);s.wall('u',rampB.v1,rampB.u0-.3,rampB.u0,y,t,1,0x33353a)
  s.wall('v',rampB.u0-.3,G.v0,rampB.v1,y,t,-1,0x33353a);s.wall('u',rampB.v1,rampB.u0,rampB.u1,y+2.45,t,1,0x15161a)
  services(s,G.u0,G.u1,G.v0+.4,G.v1-.3,t,'u',4)
  const m=new Shape()
  picture.forEach((u,i)=>{const v=G.v0,a=u-pw/2,b=u+pw/2,h=low+ph,bronze=0x6d5636,e=.085
   s.box(a-e,b+e,low-e,low,v,v+.11,bronze,2,.45);s.box(a-e,b+e,h,h+e,v,v+.11,bronze,2,.45);s.box(a-e,a,low,h,v,v+.11,bronze,2,.45);s.box(b,b+e,low,h,v,v+.11,bronze,2,.45);s.box(a-.012,b+.012,low-.012,h+.012,v,v+.05,0x0b0b0c)
   m.quad([a,low,v+.054],[b,low,v+.054],[b,h,v+.054],[a,h,v+.054],0xffffff,4,i);s.block(u,t-.42,v+1.2,.1,.13,.2,0x121316)})
  // 終端の詞書、非常口と避難口灯
  const at=10.35;s.box(G.u0,G.u0+.05,y+.62,y+2.28,at-.62,at+.62,0x75603c,2,.4);s.box(G.u0+.05,G.u0+.06,y+.7,y+2.2,at-.54,at+.54,0x3c4043);s.print('city',at-.54,at+.54,y+.76,y+2.18,G.u0+.064,1,'v',0x3c4043,6,.72)
  s.box(G.u0,G.u0+.03,y,y+2.1,11.55,12.4,0x55585c,0);s.print('emergency',11.78,12.18,y+1.05,y+1.6,G.u0+.034,1,'v',0x55585c,6,.6);s.print('both',-3.4,-3.05,t-.52,t-.17,G.v0+.02,1,'u',0,6,1.35)
  add('gallery','絵画の廊下',s,setup);show('gallery','変化する縦長の絵画','panel',m,{atlas:{value:pictureMap}})
 }
 // ===== エスカレーター二基
 const steps=[]
 function descend(zone,E,high,low,setup,print){
  const s=new Shape(),len=E.to-E.from,v0=E.v0-.12,v1=E.v1+.12,h=u=>high+(low-high)*Math.max(0,Math.min(1,(u-E.from)/len)),head=2.45
  const U=[E.from-.9,E.from,E.to,E.to+.9]
  for(let i=0;i<3;i++){const a=U[i],b=U[i+1]
   for(const [v,d]of [[v0,1],[v1,-1]]){const lo=u=>h(u)-(i===1?.45:0),q=[[a,lo(a),v],[b,lo(b),v],[b,h(b)+head,v],[a,h(a)+head,v]];d>0?s.quad(...q,0x4b4d51,0):s.quad(q[1],q[0],q[3],q[2],0x4b4d51,0)
    const w=v+d*.14;s.quad([a,h(a)+.05,w],[b,h(b)+.05,w],[b,h(b)+.82,w],[a,h(a)+.82,w],0xd8dbe0,2,.18);s.quad([a,h(a)+.05,v],[b,h(b)+.05,v],[b,h(b)+.05,w],[a,h(a)+.05,w],0xf3f6ff,1,1.3)}
   s.quad([a,h(a)+head,v0],[b,h(b)+head,v0],[b,h(b)+head,v1],[a,h(a)+head,v1],0x6a6c70,2,.3)}
  for(const [v,d]of [[v0,1],[v1,-1]]){const w=v+d*.14,line=[];for(const u of U)line.push([u,h(u)+.93,w]);const e=U[3],y=low+.93;for(let i=1;i<=6;i++){const a=i/6*Math.PI;line.push([e+.2*Math.sin(a),y-.2+.2*Math.cos(a),w])}const f=[];for(let i=6;i>=0;i--){const a=i/6*Math.PI;f.push([U[0]-.2*Math.sin(a),high+.73+.2*Math.cos(a),w])}s.tube([...f,...line],.034,0x0a0a0b,0,0,8)}
  for(const [a,b,y]of [[U[0],E.from+.02,high],[E.to-.02,U[3],low]])s.quad([a,y+.004,v1],[b,y+.004,v1],[b,y+.004,v0],[a,y+.004,v0],0x9c9fa4,16)
  for(let i=1;i<3;i++){const u=E.from+len*i/3;s.box(u-.09,u+.09,h(u)+head-.012,h(u)+head-.004,(v0+v1)/2-.09,(v0+v1)/2+.09,0xfff2dc,1,2.4)}
  if(print)print(s,h,v0,v1)
  const host=add(zone,'エスカレーター '+(high>8?'3階から2階':'2階から1階'),s,setup)
  const n=Math.floor(Math.hypot(len,high-low)/.42),t=new Shape();t.box(-.19,.19,-.02,0,-.5,.5,0x8d9095,16);t.quad([.19,-.24,.5],[.19,-.24,-.5],[.19,-.02,-.5],[.19,-.02,.5],0x55575c,16);t.box(.17,.192,-.004,.002,-.5,.5,0xd8b52c)
  const m=repeat(host,'踏段',t,screen('base',uniformsOf(setup)),Array.from({length:n},()=>new T.Matrix4())),mid=(v0+v1)/2,M=new T.Matrix4()
  const run=sec=>{const speed=.5*len/Math.hypot(len,high-low),pitch=len/n,o=((sec*speed)%pitch+pitch)%pitch;for(let i=0;i<n;i++){const u=E.from+i*pitch+o;M.makeTranslation(u,h(u),mid);m.setMatrixAt(i,M)}m.instanceMatrix.needsUpdate=true}
  run(0);steps.push([host,run])
 }
 descend('stair3',down3,F3,F2,{ambient:[.24,.245,.255],lights:lampset([[-9.4,10.9,6.85,4.5,0xe9edf2,1],[-6.1,8.8,6.85,4.5,0xe9edf2,.9],[-2.6,6.9,6.85,4.4,0xf5f5f0,1.1]])})
 descend('stair2',down2,F2,F1,{ambient:[.24,.245,.255],lights:lampset([[-9.8,6.8,-16.5,4.5,0xe9edf2,.9],[-6.4,4.8,-16.5,4.5,0xe9edf2,.9],[-2.8,2.8,-16.5,5,0xe5dcff,1.5]])},(s,h,v0)=>{
  // 左の壁に、下り勾配に沿って読める二行。
  const uv=region('soon'),k=(F1-F2)/(down2.to-down2.from),a=-8.1,b=-4.6,y=h(a)+1.18;s.quad([a,y,v0+.006],[b,y+(b-a)*k,v0+.006],[b,y+(b-a)*k+.68,v0+.006],[a,y+.68,v0+.006],0x4b4d51,6,.9,uv)})
 // ===== 2階 問いの壁・ウエハー・側廊
 {
  const s=new Shape(),C=chips,y=F2,t=C.top,S=side
  const setup={ambient:[.05,.052,.06],lights:lampset([[-.4,7.4,7.2,4.8,0xdfe6ff,1.6,[0,-.75,-.75],.35],[2.6,7.4,7.2,4.8,0xdfe6ff,1.6,[0,-.75,-.75],.35],[5.6,7.4,7.2,4.8,0xdfe6ff,1.6,[0,-.75,-.75],.35],[2.2,7.4,9.7,4.4,0xffffff,1.9,[0,-.8,.5],.4],[4.2,7.4,9.7,4.4,0xffffff,1.9,[0,-.8,.5],.4],[6.0,7.4,9.7,4.4,0xffffff,1.9,[0,-.8,.5],.4],[10.2,7.4,8.4,5.2,0xe8ebf2,.8],[8.8,7.2,-3,5.4,0xcfd9f4,1.5],[8.8,7.2,-7,5.4,0xcfd9f4,1.5],[8.8,7.2,-13.5,4.8,0xaab6d8,.7]])}
  s.floor(C.u0,C.u1,C.v0,C.v1,y,0x55585d,3,.3);s.ceil(C.u0,C.u1,C.v0,C.v1,t)
  // 青い帯は壁の中ほど。文と線画の並びは左から読む。
  s.wall('u',C.v0,C.u0,7.35,y,t,1,0x74777c,0,0,[[C.u0+.0,7.35,y+.62,y+2.35]]);s.wall('u',C.v0,C.u0,7.35,y+.62,y+2.35,1,0x1a35b4);s.wall('u',C.v0,7.35,S.u0,y,t,1,0x3a3c41);s.wall('u',C.v0,S.u1,C.u1,y,t,1,0x3a3c41);s.wall('u',C.v0,S.u0,S.u1,y+2.75,t,1,0x3a3c41)
  s.print('ask',-1.95,2.35,y+.98,y+2.03,C.v0+.006,1,'u',0x1a35b4,6,.95);s.print('icons',2.65,6.95,y+.98,y+2.03,C.v0+.006,1,'u',0x1a35b4,6,.95)
  s.wall('v',C.u0,down3.v1+.14,C.v1,y,t,1,0x3a3c41);s.wall('v',C.u0,C.v0,down3.v1+.14,y+2.45,t,1,0x3a3c41);s.wall('v',C.u1,C.v0,C.v1,y,t,-1,0x3a3c41);s.wall('u',C.v1,C.u0,C.u1,y,t,-1,0x3a3c41)
  services(s,C.u0,C.u1,C.v0+.5,C.v1-.5,t,'u',4);for(const u of [-.4,2.6,5.6])spot(s,u,t-.75,7.2)
  // ウエハーの展示台3基。青い背板、黒い台、透明の箱、支持具。
  s.box(1.2,6.6,y,y+2.5,11.45,11.6,0x1b46c4);s.box(1.2,6.6,y,y+.92,10.65,11.45,0x121316,11)
  const g=new Shape()
  ;[[2.1,.15,1],[3.9,.15,.15],[5.7,.10,.75]].forEach(([u,r,p],i)=>{const v=11.02,b=y+.92,cy=b+.12+r
   s.box(u-.2,u+.2,b,b+.05,v-.13,v+.13,0xc9ced6,2,.3)
   for(let k=0;k<40;k++){const f=j=>[u-r*Math.sin(j/40*Math.PI*2),cy+r*Math.cos(j/40*Math.PI*2)],[a0,c0]=f(k),[a1,c1]=f(k+1),w=q=>[.5+(q[0]-u)/r*.5,.5+(q[1]-cy)/r*.5],o=s.p.length/3,col=i===1?0xa8602f:0x9aa3b4;for(const q of [[u,cy],[a0,c0],[a1,c1]])s.vert([q[0],q[1],v],[0,0,-1],col,15,p,w(q));s.i.push(o,o+1,o+2)}
   s.tube(Array.from({length:33},(_,k)=>[u+(r+.012)*Math.sin(k/16*Math.PI),cy+(r+.012)*Math.cos(k/16*Math.PI),v+.004]),.007,0xdfe6ee,2,.2,5)
   g.box(u-.5,u+.5,b,b+.72,v-.33,v+.33,0x8fb0d8,0,.05)
   for(const [a,c]of [[-.5,-.33],[.5,-.33],[.5,.33],[-.5,.33]])s.tube([[u+a,b,v+c],[u+a,b+.72,v+c]],.005,0xb9d2ec,1,.45,4);for(const [a,c,d,e]of [[-.5,-.33,.5,-.33],[.5,-.33,.5,.33],[.5,.33,-.5,.33],[-.5,.33,-.5,-.33]])s.tube([[u+a,b+.72,v+c],[u+d,b+.72,v+e]],.005,0xb9d2ec,1,.45,4)})
  // 側廊。生命劇場を見下ろす窓。
  const win=[-8.6,-1.4,y+1.0,y+1.85],top=y+3
  s.floor(S.u0,S.u1,S.v0,C.v0,y,0x3a3c41,3,.3);s.ceil(S.u0,S.u1,S.v0,C.v0,top);s.wall('v',S.u0,S.v0+2.35,C.v0,y,top,1,0x2a2c30,0,0,[win]);s.wall('v',S.u1,S.v0,C.v0,y,top,-1,0x2a2c30)
  s.wall('v',S.u0,S.v0,S.v0+2.35,y,top,1,0x2a2c30);services(s,S.u0,S.u1,S.v0,C.v0,top,'v',2)
  g.quad([S.u0-.12,win[2],win[1]],[S.u0-.12,win[2],win[0]],[S.u0-.12,win[3],win[0]],[S.u0-.12,win[3],win[1]],0x223040,0,.06)
  add('chips','問いの壁とウエハー',s,setup);show('chips','透明の箱と窓','glass',g,{},{transparent:true,depthWrite:false})
 }
 // ===== 2階 未来劇場
 {
  const s=new Shape(),R=future,y=F2,t=R.top
  const setup={ambient:[.022,.024,.032],lights:lampset([-1.2,2,5.2,8.2].map(u=>[u,6.3,-23.4,7,0x7fa8ff,.75]))}
  s.floor(R.u0,R.u1,R.v0,R.v1,y,0x25272c,3,.5);s.ceil(R.u0,R.u1,R.v0,R.v1,t)
  s.wall('u',R.v0,R.u0,R.u1,y,t,1,0x08090a);s.wall('v',R.u1,R.v0,R.v1,y,t,-1,0x111216);s.wall('v',R.u0,R.v0,R.v1,y,t,1,0x111216,0,0,[[-21.2,-18.3,y,y+2.5]]);s.wall('u',R.v1,R.u0,R.u1,y,t,-1,0x111216,0,0,[[side.u0,side.u1,y,y+2.75]])
  services(s,R.u0,R.u1,R.v0+1.5,R.v1,t,'u',3)
  const z=led.v;s.box(led.u0-.08,led.u1+.08,y+led.low-.08,y+led.high+.08,R.v0,z-.02,0x050506);s.box(led.u0-.08,led.u1+.08,y,y+.12,R.v0,z+.03,0x0d0e10)
  s.print('exit',R.u0+1.0,R.u0+1.36,y+3.02,y+3.38,z+.01,1,'u',0,6,1.35);s.jamb('v',-21.2,-18.3,R.u0,kiosks.u1,y,y+2.5)
  add('future','未来劇場',s,setup)
  const m=new Shape();m.quad([led.u0,y+led.low,z],[led.u1,y+led.low,z],[led.u1,y+led.high,z],[led.u0,y+led.high,z],0xffffff);show('future','13×2.4mの表示壁','future',m)
 }
 // ===== 2階 端末室
 {
  const s=new Shape(),R=kiosks,y=F2,t=R.top,m=new Shape()
  const setup={ambient:[.05,.053,.075],lights:lampset([[-7.7,7.2,-21,7,0xe9e4da,.85],[-10,7.2,-22.6,5,0xe9e4da,.7],[-5.4,7.2,-22.6,5,0xe9e4da,.7],[-10,7.2,-19,5,0xe9e4da,.7],[-5.6,7.2,-19,5,0xe9e4da,.7]])}
  s.floor(R.u0,R.u1,R.v0,R.v1,y,0x6a6b6d,3,.25);s.ceil(R.u0,R.u1,R.v0,R.v1,t)
  s.wall('u',R.v0,R.u0,R.u1,y,t,1,navy);s.wall('v',R.u0,R.v0,down2.v1+.12,y,t,1,navy);s.wall('v',R.u1,R.v0,R.v1,y,t,-1,navy,0,0,[[-21.2,-18.3,y,y+2.5]]);s.wall('u',R.v1,down2.from+.02,R.u1,y,t,-1,navy)
  s.floor(R.u0,down2.from,R.v1,down2.v1+.12,y,0x6a6b6d,3,.25);s.ceil(R.u0,down2.from,R.v1,down2.v1+.12,t);s.wall('u',down2.v1+.12,R.u0,down2.from,y,t,-1,navy)
  services(s,R.u0,R.u1,R.v0,R.v1,t,'u',4)
  // 端末の筐体、画面、読取部と、壁の足元に連なる街の切抜き。
  const r=rnd(5)
  terminals.forEach(([u,v,d],i)=>{const a=[0,-Math.PI/2,Math.PI,Math.PI/2][d],S=Math.sin(a),C=Math.cos(a),p=(x,yy,z)=>[u+C*x+S*z,yy,v-S*x+C*z],w=.36,h=.64,b=y+1.02
   s.block(...p(0,b+h/2,.035),w+.03,h+.03,.07,0x08090a,2,.5,a);s.block(...p(0,b-.13,.05),.2,.14,.1,0x08090a,2,.45,a);s.block(...p(0,b-.13,.102),.055,.055,.004,0xdfe6ee,1,.55,a)
   m.quad(p(-w/2,b,.0715),p(w/2,b,.0715),p(w/2,b+h,.0715),p(-w/2,b+h,.0715),0xffffff,3,i)
   for(let k=0;k<7;k++){const x=(k-3)*.128,hh=.13+.30*r()*(1-.4*Math.abs(k-3)/3);s.block(...p(x,y+hh/2,.014),.09+.03*r(),hh,.022,[0x9fa9a6,0xb9b3a4,0x7e8f98,0xc7c3b7][Math.floor(r()*4)],0,0,a)}
   if(i===3){for(let k=0;k<8;k++)s.block(...p(.3,y+.2+k*.055,.03),.075+(k%2)*.004,.05,.03,0x6f9fa8,0,0,a);s.block(...p(.3,y+.68,.03),.012,.12,.012,0x6f9fa8,0,0,a)}
   s.block(...p(0,y+.03,.02),.92,.06,.035,0x3c6a35,0,0,a)})
  add('kiosks','端末室',s,setup);show('kiosks','24台の結果表示','panel',m)
 }
 // ===== 1階 出口の広間と売店
 {
  const s=new Shape(),H=hall,S=shop,y=F1,t=H.top
  const setup={ambient:[.24,.24,.245],outside:[.32,.34,.36],lights:lampset([[2.6,3.7,-17.2,7.5,0xf3f0ea,2.6],[7.6,3.7,-17.6,7.5,0xf3f0ea,2.6],[9.4,3.8,-11,6.4,0xfff0dc,1.2],[9.4,3.8,-5.4,6.4,0xfff0dc,1.2],[10.6,3.8,.4,7,0xfff0dc,1.35],[10.6,3.8,5.6,7,0xfff0dc,1.35],[10.6,3.8,10.8,7,0xfff0dc,1.35],[11.4,3.4,16,6.6,0xfff0dc,1.3],[11.6,3.3,20.8,5.6,0xf2f3f5,1.1],[13.6,2.2,4,5.6,0xffe6bd,.75],[13.6,2.2,10,5.6,0xffe6bd,.75],[13.6,2.2,15.6,5.6,0xffe6bd,.75]])}
  s.floor(-3.8,H.u1,H.v0,H.v1,y,0x9b9da0,3,.26);s.ceil(H.u0,H.u1,H.v0,H.v1,t);s.wall('u',H.v0,-3.8,H.u1,y,t,1,0x2c2d32,11);s.wall('u',H.v1,-1.9,S.u0,y,t,-1,0x2c2d32,11);s.wall('v',H.u1,H.v0,H.v1,y,t,-1,0x2c2d32,11);s.wall('v',H.u0,H.v0,down2.v0-.13,y,t,1,0x2c2d32,11);s.wall('v',H.u0,down2.v0-.13,H.v1+.02,y+2.5,t,1,0x2c2d32)
  // 磨いた金属の帯に虹色の館名
  s.box(1.3,7.5,y+.95,y+2.3,H.v0,H.v0+.045,0x9b9ca0,2,.22);const w=boxLetters(new Shape(),'TECH WORLD',0,0,0,.62,.1,()=>0);boxLetters(s,'TECH WORLD',4.4-w/2,y+1.32,H.v0+.05,.62,.12,j=>rainbow[j%rainbow.length])
  // 売店の床・壁・天井
  s.floor(S.u0,S.back,S.v0,S.mid,y,0xb9b8b2,3,.3);s.floor(S.u0,S.u1,S.mid,S.v1,y,0xb9b8b2,3,.3);s.quad([9.55,y,S.v1],[S.u1,y,S.v1],[S.u1,y,22.06],[9.55,y,23.03],0xb9b8b2,3,.3)
  s.quad([9.55,y,23.03],[12.44,y,23.03],[S.u1,y,22.06],[S.u1,y,22.05],0xb9b8b2,3,.3)
  s.ceil(S.u0,S.back,S.v0,S.mid,t);s.ceil(S.u0,S.u1,S.mid,16.11,t);s.wall('u',16.11,S.u0,S.u1,3.6,t,-1,black);s.wall('v',S.back,H.v1,S.mid,y,t,-1,0xcfcfcc);s.wall('u',S.mid,S.back,S.u1,y,t,1,0xcfcfcc);s.wall('u',H.v1,H.u1,S.back,y,t,1,0x2c2d32);s.wall('u',H.v1,S.u0,H.u1,y+3.1,t,-1,0x2c2d32)
  s.wall('v',S.u0,H.v1,S.v1,y,t,1,0xc9ccce);s.wall('v',S.u1,S.mid,22.06,y,t,-1,0xdcdcd8);s.wall('u',S.v1,S.u0,9.55,y,t,-1,0x2c2d32);s.wall('v',9.55,S.v1,23.03,y,3.64,1,0x2c2d32)
  services(s,S.u0,S.u1,-1.5,15.6,t,'u',9);services(s,S.u0,S.back,-15,-2.4,t,'v',2)
  for(let v=-13.5;v<15.6;v+=2.4)for(const u of v<S.mid?[8.6,10.4]:[8.9,11.2,13.1])spot(s,u,3.7,v)
  for(let v=-12.2;v<4;v+=1.55)s.box(8.7,10.3,3.86,3.9,v-.03,v+.03,0xfff8ea,1,1.7)
  // 赤い提灯の列
  for(let v=-9.6;v<3.8;v+=.92)for(const u of [8.35,10.75])for(let k=0;k<5;k++){const f=a=>[.02+.15*Math.sin(a*Math.PI),.13*Math.cos(a*Math.PI)],[r0,h0]=f((k+1)/5),[r1,h1]=f(k/5);s.cylinder(u,v,r0,r1,3.35+h0,3.35+h1,12,0xc3261f,0);if(!k)s.tube([[u,3.47,v],[u,3.9,v]],.005,0x18181a,0,0,4)}
  // 右壁の白い棚。箱・袋の色は写真の棚の並びを要約し、銘柄は描かない。
  const r=rnd(17),cols=[0xd97d9a,0xe9b7c5,0x8fae6b,0xe2a04c,0xd8c48e,0xb55a43,0xf0e4cf,0x7aa08f]
  for(let j=0;j<4;j++){const a=-1.4+j*4.35,b=a+4.0,x=S.u1
   s.box(x-.5,x,y,y+.5,a,b,0xe6e6e2);s.box(x-.52,x,y+2.72,y+2.95,a,b,0xeeeeea);s.box(x-.5,x,y+.5,y+2.72,a,a+.07,0xeeeeea);s.box(x-.5,x,y+.5,y+2.72,b-.07,b,0xeeeeea)
   s.wall('v',x-.012,a+.07,b-.07,y+.5,y+2.72,-1,0xfff0cf,1,.72)
   for(let k=0;k<4;k++){const h=y+.52+k*.55;s.box(x-.44,x-.02,h,h+.025,a+.07,b-.07,0xf3f3ef);s.box(x-.44,x-.425,h+.525,h+.535,a+.1,b-.1,0xffdfa2,1,1.7)
    for(let z=a+.16;z<b-.2;){const w=.10+.12*r(),q=.14+.24*r();s.box(x-.40,x-.16+.03*r(),h+.025,h+.025+q,z,z+w,cols[Math.floor(r()*8)]);z+=w+.025+.04*(r()>.75)}}}
  // 左の壁。神農生活の売台と水色の館名。
  s.box(S.u0,S.u0+.03,y+.95,y+3.0,8.9,14.2,0xe9f0f4,1,.55);s.print('maji',11.9,13.7,y+2.15,y+2.84,S.u0+.034,1,'v',0xe9f0f4,17,1.5);s.print('tech',9.4,11.6,y+1.75,y+2.3,S.u0+.034,1,'v',0xe9f0f4,17,.9)
  s.box(9.0,9.95,y,y+1.02,9.3,12.9,0xe9e9e5,11);s.box(8.98,9.98,y+1.02,y+1.06,9.26,12.94,0xfafaf7,2,.5);for(const v of [9.9,11.6])s.block(9.3,y+1.22,v,.06,.3,.36,0x1b1c20,2,.4)
  s.box(9.0,9.95,y,y+.86,3.1,7.1,0xe9e9e5);for(let i=0;i<3;i++)for(let j=0;j<11;j++)s.box(9.06+i*.3,9.3+i*.3,y+.86,y+1.0+.12*r(),3.2+j*.35,3.46+j*.35,cols[Math.floor(r()*8)])
  // 竹と蒸籠の飾り台
  const bu=11.05,bv=15.15,wood=0xb9793c,pale=0xd3a365;s.cylinder(bu,bv,.46,.46,y,y+.5,28,0x8a5426);s.disc(bu,bv,0,.5,y+.5,28,wood);s.cylinder(bu,bv,.5,.5,y+.44,y+.5,28,wood);s.disc(bu,bv,0,.48,y+2.2,28,wood,-1);s.cylinder(bu,bv,.48,.48,y+2.2,y+2.28,28,wood);s.disc(bu,bv,0,.48,y+2.28,28,wood)
  for(const [a,q,h0,h1,rr]of [[.2,.36,.5,2.2,.055],[2.3,.36,.5,2.2,.055],[4.4,.36,.5,2.2,.055],[1.2,.17,.5,1.0,.13],[3.2,.2,.5,.86,.12],[5.3,.2,.5,1.28,.10],[.2,.05,1.02,1.62,.11]]){const u=bu+q*Math.sin(a),v=bv+q*Math.cos(a);s.cylinder(u,v,rr,rr,y+h0,y+h1,16,pale);s.disc(u,v,0,rr,y+h1,16,0x8a5426);for(let h=h0+.12;h<h1;h+=.24)s.cylinder(u,v,rr+.005,rr+.005,y+h,y+h+.022,16,0x7d4d22)}
  // 出口前の仕切り柱
  for(const v of [18.7,20.1]){s.cylinder(10.0,v,.15,.15,y,y+.02,16,0x101114);s.tube([[10.0,y,v],[10.0,y+.95,v]],.025,0x101114,0,0,8)}s.box(9.99,10.01,y+.84,y+.89,18.7,20.1,0x0b0c0e)
  add('shop','出口の広間と売店',s,setup)
 }
 meshes.push(...parts)
 // ---- 動作
 const palettes=[[.02,.10,.24],[.16,.20,.09],[.36,.31,.20],[.22,.34,.42],[.03,.06,.24],[.15,.13,.40],[.07,.26,.14],[.42,.27,.24]].map(a=>V(...a))
 let before=null,first=true
 const local=V()
 const zoneLevel=y=>y<4.3?1:y<8.5?2:y<12?3:4
 function visible(u,v,y){
  const set=new Set()
  const out=v>23.4||u< -13||u>15.6||v< -25.5||y>18
  if(out){set.add('lobby').add('shop');return set}
  const L=life,inCar=Math.abs(u-lift.u)<1.3&&v>lift.v0-.1&&v<lift.v1+.1
  if(inCar){set.add('lift');if(car.at===1||y<6)set.add('life');if(car.at===4||y>9)set.add('nature');return set}
  if(y>F4+.9||(y>LAND+1&&u<7.6)){set.add('nature').add('ramp').add('lift');if(u<4)set.delete('ramp');return set}
  if(u>rampA.u0-.1&&y>F3+1.2){set.add('ramp');if(v>3)set.add(y>F4?'nature':'gallery');if(v>3)set.add('gallery').add('nature');return set}
  const k=zoneLevel(y)
  if(k===1){
   if(u<L.u1+.1&&v<5.45&&v>L.v0-.1)set.add('life').add('lift').add('lobby').add('chips')
   else if(u<7&&v>=5.45)set.add('lobby').add('life').add('shop')
   else set.add('shop').add('stair2').add('lobby')
  }else if(k===2){
   if(v<-15.7&&u<down2.to+1&&v>-17.6)set.add('stair2').add('kiosks').add('shop')
   else if(u<future.u0+.3&&v<-15.5)set.add('kiosks').add('future').add('stair2').add('shop')
   else if(v<-17.4)set.add('future').add('chips').add('kiosks')
   else if(v<5.7)set.add('chips').add('future').add('life').add('lift')
   else set.add('chips').add('stair3').add('future')
  }
  else set.add('gallery').add('stair3').add('ramp').add('chips')
  return set
 }
 function moveCar(dt,u,v,y){
  const inside=Math.abs(u-lift.u)<lift.half&&v>lift.v0+.06&&v<lift.v1-.06&&Math.abs(y-1.67-car.y)<1.3
  const threshold=Math.abs(u-lift.u)<.95&&(car.at===1?v>lift.portal-.5&&v<=lift.v0+.3&&y<5:v>=lift.v1-.3&&v<-1.4&&y>10)
  if(inside){car.dwell+=dt;if(car.armed&&car.at&&car.dwell>1.4&&!threshold){car.goal=car.at===1?4:1;car.armed=false}}
  else{car.dwell=0;car.armed=true;const near=y>8.6?4:1;if(!threshold||near!==car.at)car.goal=near}
  const target=car.goal===4?F4:F1
  if(car.at===car.goal)car.open=Math.min(1,car.open+dt*.7)
  else if(car.open>0)car.open=threshold&&!inside?car.open:Math.max(0,car.open-dt*.7)
  if(car.at!==car.goal&&car.open<=0){
   car.at=0;const d=target-car.y,step=(inside?1.75:5)*dt
   if(Math.abs(d)<=step){car.y=target;car.at=car.goal}else car.y+=Math.sign(d)*step
  }
 }
 const M=new T.Matrix4()
 function drawCar(){
  cabin.position.y=car.y;cabin.updateMatrix();cabin.updateMatrixWorld(true)
  let i=0
  for(const [floor,z]of [[1,lift.front+.05],[4,lift.v1+.06],[1,lift.v0-.03],[4,lift.v1+.0]])for(const x of [-1,1]){
   const own=i<4,o=car.at===floor?car.open:0,yy=own?(floor===1?F1:F4)-car.y:0
   leaves.setMatrixAt(i++,M.makeTranslation(lift.u+x*(.395+.74*o),yy,z))
  }
  leaves.instanceMatrix.needsUpdate=true
 }
 drawCar()
 function update(camera,seconds){
  const c=camera.position,d=Math.hypot(c.x-origin.x,c.z-origin.z)
  if(!Number.isFinite(seconds))return
  const dt=before===null?0:Math.max(0,Math.min(.1,seconds-before));before=seconds
  const [u,v]=toLocal(c.x,c.z),y=c.y
  clock.value=seconds
  if(d>95){for(const [k,list]of Object.entries(zones))for(const m of list)m.visible=k==='lobby'||k==='shop';first=true;return}
  if(first){first=false;const n=y>8.6?4:1;Object.assign(car,{y:n===4?F4:F1,at:n,goal:n,open:1,dwell:0,armed:true})}
  else moveCar(dt,u,v,y)
  drawCar()
  const set=visible(u,v,y)
  for(const [k,list]of Object.entries(zones)){const on=set.has(k);for(const m of list)m.visible=on}
  const t=seconds/LIFE_SPAN,a=((Math.floor(t)%LIFE_SCENES)+LIFE_SCENES)%LIFE_SCENES,f=Math.max(0,((t-Math.floor(t))-.88)/.12)
  tint.value.lerpVectors(palettes[a],palettes[(a+1)%LIFE_SCENES],f)
  if(set.has('ramp')||set.has('gallery'))for(const fn of moving)fn(seconds)
  for(const [host,run]of steps)if(host.visible)run(seconds)
 }
 return {
  floor(x,z,eye){
   if(x<-130||x>-68||z<-402||z>-318)return
   const [u,v]=toLocal(x,z)
   return level(u,v,eye,car)
  },
  update,
  dispose(){for(const m of instanced)m.dispose();letterMap.dispose();pictureMap.dispose();for(const t of [letterMap,pictureMap])if(t.image?.getContext)t.image.width=t.image.height=1},
  car,zones
 }
}
