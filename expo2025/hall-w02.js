// W02 TECH WORLD 館内。受付→生命劇場→昇降機→自然劇場→青い斜路と蘭→絵画→未来劇場→端末→売店→退出。
// 部材の位置は hall-w02-plan.js、映像面は hall-w02-screens.js、版面は hall-w02-print.js。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {LAMPS,LIFE_SPAN,LIFE_SCENES,lifeLook,screen} from './hall-w02-screens.js'
import {print,paintings,region,menus,menuRegion} from './hall-w02-print.js'
import {F1,F2,F3,F4,LAND,origin,toWorld,toLocal,life,lift,nature,lobby,table,desk,rampA,rampB,orchid,gallery,down3,down2,chips,side,future,led,kiosks,hall,shop,counter,exit,entry,terminals,exitPoint,level} from './hall-w02-plan.js'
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
 // 光の筋。A から B へ広がる円錐。uv.y は A で1、B で0。
 ray(A,B,r0,r1,k,n=10){
  const a=V(...A),b=V(...B),d=b.clone().sub(a).normalize(),x=V().crossVectors(d,Math.abs(d.y)<.9?V(0,1,0):V(1,0,0)).normalize(),y=V().crossVectors(d,x)
  for(let i=0;i<=n;i++){
   const t=i/n*Math.PI*2,m=x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y,Math.sin(t)),e=m.toArray()
   this.vert(a.clone().addScaledVector(m,r0).toArray(),e,0xffffff,k,0,[i/n,1]);this.vert(b.clone().addScaledVector(m,r1).toArray(),e,0xffffff,k,0,[i/n,0])
   if(i){const o=this.p.length/3-4;this.i.push(o,o+1,o+3,o,o+3,o+2)}
  }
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
// 出口の館名。一文字の中で色が移る(IMG_4854)。[左下,右下,左上,右上]
const letterTones=[[0xf6e4ee,0xd9cdf6,0xf7c9dd,0xefe0f5],[0x8fdcee,0xbfe6ea,0xf6b7d2,0xf6a04a],[0xf6b43a,0xf3cf4a,0xf3d86a,0x6fd08a],[0xf4e3a0,0xf5a54a,0xf6e8b4,0xf39a3e],[0xf6a9cc,0x7fd3f0,0xf8c6dc,0xb9e2f4],[0xd7cdf4,0xe9e2f7,0xe6def6,0xf1ecf8],[0xf3a3cb,0x84d5ee,0xf6b3d2,0xf2c4dc],[0xf5a74a,0x86cf78,0xf4b25a,0x9ad488],[0xf4e2a0,0xf6b45a,0xf5e6ae,0xf3a84c]]
const tone=(c,x,y)=>{const m=i=>{const h=a=>c[a]>>i&255;return Math.round((h(0)*(1-x)+h(1)*x)*(1-y)+(h(2)*(1-x)+h(3)*x)*y)};return m(16)<<16|m(8)<<8|m(0)}
// 箱文字。前面を発光面、側面を濃色の板にする。
function boxLetters(s,text,u,y,v,size,depth,face,sideCol=0x26262c){
 let x=u,j=0
 for(const ch of text){
  if(ch===' '){x+=size*.42;continue}
  const w=size*({W:1.24,O:.98,C:.92,T:.82,E:.74,L:.72,R:.84,D:.88,H:.9}[ch]),path=letters[ch].map(a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new T.Vector2(x+a[i]*w,y+a[i+1]*size));return o})
  const col=face(j++),flat=path.flat(),o=s.p.length/3
  for(const q of flat)s.vert([q.x,q.y,v+depth],[0,0,1],tone(col,Math.max(0,Math.min(1,(q.x-x)/w)),Math.max(0,Math.min(1,(q.y-y)/size))),1,1.0,[0,0])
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
 const clock={value:0},tint={value:V(...lifeLook[0].wall)},cloth={value:new T.Vector4(...lifeLook[0].cloth)},cloth2={value:new T.Vector4(...lifeLook[0].other)},shared={...light.uniforms,clock}
 const letterMap=print(),pictureMap=paintings(mobile),menuMap=menus()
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
 const uniformsOf=(zone,map=letterMap)=>({...shared,...zone.lights,ambient:{value:V(...zone.ambient)},outside:{value:V(...(zone.outside||[0,0,0]))},tint,cloth,cloth2,atlas:{value:map}})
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
   [-6.3,3.9,13.3,5.8,0xe9eeff,1.3,[-.9,-.8,0],.4],[.8,3.3,19.3,4.5,0xdce8ff,.9],[1.1,3.3,21.2,4.6,0xeaf2ff,.9],[-2.7,3.2,16.4,4.2,0xb266ff,.45],[5.3,3.9,16.2,5.5,0xe9eeff,1.5,[.7,-.9,0],.35],[5.3,3.9,13.2,5.5,0xe9eeff,1.5,[.7,-.9,0],.35],[5.9,F1+1.5,14.7,3.4,0x6dffd0,.4]])}
  s.floor(L.u0,L.u1,L.v0,L.v1,y,0x8e9298,3,.24)
  s.quad([-2.7,y,20.3],[2.93,y,20.3],[2.93,y,23.03],[-2.68,y,20.78],0x8e9298,3,.24);s.quad([2.93,y,20.3],[3.82,y,20.3],[3.82,y,23.03],[2.93,y,23.03],0x8e9298,3,.24)
  s.wall('u',L.v0,L.u0,L.u1,y,t-.35,1,0xaeb2b8,8,y,[[3.1,5.8,y,y+2.55]]);s.wall('u',L.v0,L.u0,L.u1,t-.35,t,1,black)
  s.wall('v',L.u0,L.v0,L.v1,y,t-.35,1,0xaeb2b8,8,y);s.wall('v',L.u0,L.v0,L.v1,t-.35,t,1,black)
  s.wall('v',L.u1,L.v0,L.v1,y,t-.35,-1,0x8f9298,8,y);s.wall('v',L.u1,L.v0,L.v1,t-.35,t,-1,black)
  s.box(L.u0,L.u1,3.42,3.68,L.v0+.002,L.v0+.05,0x0a1a60,9);s.box(L.u0+.002,L.u0+.05,3.42,3.68,L.v0,L.v1,0x0a1a60,9);s.box(L.u1-.05,L.u1-.002,3.42,3.68,L.v0,L.v1,0x0a1a60,9)
  // 青い有孔の帯は足元にも回る(IMG_4818・4819、ozd_uvGB3d8 1:30)。
  for(const [a,b]of [[L.u0,3.0],[5.9,L.u1]])s.box(a,b,y+.02,y+.30,L.v0+.002,L.v0+.05,0x0a1a60,9)
  s.box(L.u0+.002,L.u0+.05,y+.02,y+.30,L.v0+.05,L.v1,0x0a1a60,9);s.box(L.u1-.05,L.u1-.002,y+.02,y+.30,L.v0+.05,L.v1,0x0a1a60,9)
  // 右壁のネオン管の館名。角の丸い枠と、赤紫・緑の二重の輪郭。見えたのは枠と TECH まで、続きは館名と枠の長さから補った。
  {
   const x=L.u1-.06,cy=y+1.5,a=12.35,b=17.05,q=.5,frame=[];for(let i=0;i<=12;i++){const t=-Math.PI/2+i/12*Math.PI;frame.push([x,cy+q*Math.sin(t),b-q+q*Math.cos(t)])}for(let i=0;i<=12;i++){const t=Math.PI/2+i/12*Math.PI;frame.push([x,cy+q*Math.sin(t),a+q+q*Math.cos(t)])}frame.push(frame[0])
   for(let i=1;i<frame.length;i++)s.tube([frame[i-1],frame[i]],.017,i<9||i>22?0x35f0b0:0x38d8f0,1,1.7,6)
   const wide={W:1.24,O:.98,C:.92,T:.82,E:.74,L:.72,R:.84,D:.88,H:.9},text='TECH WORLD',size=.5,step=ch=>ch===' '?size*.34:size*(wide[ch]+.08);let z=(a+b)/2-[...text].reduce((k,ch)=>k+step(ch),0)/2
   for(const ch of text){if(ch!==' ')for(const ring of letters[ch])for(const [dx,dz,dy,col]of [[0,0,0,0xff2f9a],[.012,.022,-.022,0x3fe08a]]){const line=[];for(let i=0;i<ring.length;i+=2)line.push([x-dx,cy-size/2+dy+ring[i+1]*size,z+dz+ring[i]*size*wide[ch]]);line.push(line[0]);s.tube(line,.0075,col,1,1.5,4)}z+=step(ch)}
  }
  // 隅の支柱付きの白い板二枚(ozd_uvGB3d8 1:50・2:10)。文字は読めないため白いままにする。
  for(const [u,v,a]of [[-8.0,10.85,.62],[-7.45,10.72,.42]]){s.block(u,y+.012,v,.30,.024,.30,0x2a2c30,2,.4,a);s.tube([[u,y+.02,v],[u,y+1.10,v]],.014,silver);s.block(u+.012*Math.sin(a),y+1.33,v+.012*Math.cos(a),.36,.50,.018,0xeef0f2,0,0,a)}
  s.wall('u',L.v1,L.u0,-2.68,y,t,-1,slate,11);s.wall('u',L.v1,3.82,L.u1,y,t,-1,slate,11);s.wall('v',3.82,L.v1,23.03,y,3.64,-1,slate,11);s.wall('v',-2.685,L.v1-.01,20.79,y,3.64,1,slate,11);s.quad([2.6,3.597,22.72],[3.84,3.597,22.72],[3.84,3.597,23.035],[2.93,3.597,23.035],0x1f2024);s.quad([-3.2,3.59,16.09],[L.u1,3.59,16.09],[L.u1,3.59,16.17],[-3.2,3.59,16.17],0x1f2024)
  s.ceil(L.u0,L.u1,L.v0,16.11,t);s.ceil(L.u0,-3.2,16.11,L.v1,t);s.wall('u',16.11,-3.2,L.u1,3.585,t,-1,black);s.wall('v',-3.2,16.11,L.v1,3.585,t,-1,black)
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
  {const a=[exit.u1-.03,exit.v-.12],b=[a[0]+.62*.867,a[1]-.62*.498];g.quad([a[0],F1+.05,a[1]],[b[0],F1+.05,b[1]],[b[0],F1+2.25,b[1]],[a[0],F1+2.25,a[1]],0x4a5a66,0,.13)}
  show('lobby','入口と出口の引戸','glass',g,{},{transparent:true,depthWrite:false})
 }
 // ===== 1階 生命劇場
 let lifeWalls,beams
 const fall={value:V()},rise={value:V()},rim={value:V(...lifeLook[0].rim)}
 {
  const s=new Shape(),L=life,y=F1,t=L.top,cu=L.cu,cv=L.cv
  const setup={ambient:[.016,.018,.024],lights:lampset([
   [cu,4.6,cv+3.4,11,0x9fd0ff,.42],[cu+3.3,4.6,cv,11,0x9fd0ff,.42],[cu-3.3,4.6,cv,11,0x9fd0ff,.42],[cu,4.6,cv-3.4,11,0x9fd0ff,.42],
   [cu,3.1,L.v0+1.1,4.2,0xe9edf2,1.1],[4.1,2.7,7.7,3.4,0x6a78ff,.6],[-11,10.6,-13,10,0x7a4dff,.6,[.4,-1,.3],.2],[6.6,10.6,4.4,10,0x7a4dff,.6,[-.3,-1,-.3],.2],
   [lift.u,6.2,-11.6,8,0xf4f6ff,1.5,[0,-1,0],.90],[7.1,3.0,-12.4,4,0xff8a2a,.9,[-.35,-1,0],.3],[7.1,3.0,2.2,4,0xff8a2a,.9,[-.35,-1,0],.3]])}
  s.floor(L.u0,L.u1,L.v0,L.v1,y,0x1d1f23,3,.3)
  // 外殻が下がる左奥と左前の隅は、天井を下げて外皮の内側に収める。
  const A={u:-10.9,v:-10.4,t:8.78},B={u:-10.7,v:2.2,t:11.2}
  s.ceil(L.u0,L.u1,A.v,B.v,t);s.ceil(A.u,L.u1,L.v0,A.v,t);s.ceil(B.u,L.u1,B.v,L.v1,t);s.ceil(L.u0,A.u,L.v0,A.v,A.t);s.ceil(L.u0,B.u,B.v,L.v1,B.t)
  s.wall('v',A.u,L.v0,A.v,A.t,t,1,black);s.wall('u',A.v,L.u0,A.u,A.t,t,1,black);s.wall('v',B.u,B.v,L.v1,B.t,t,1,black);s.wall('u',B.v,L.u0,B.u,B.t,t,-1,black)
  const win=[-8.6,-1.4,F2+1.0,F2+1.85]
  s.wall('v',L.u1,L.v0,L.v1,y,t,-1,0x1b1d21,12,0,[win]);s.wall('v',L.u0,L.v0,A.v,y,A.t,1,0x1b1d21,12);s.wall('v',L.u0,A.v,B.v,y,t,1,0x1b1d21,12,0,[win]);s.wall('v',L.u0,B.v,L.v1,y,B.t,1,0x1b1d21,12)
  s.wall('u',L.v0,L.u0,A.u,y,A.t,1,0x1b1d21,12);s.wall('u',L.v0,A.u,L.u1,y,t,1,0x1b1d21,12);s.wall('u',L.v1,L.u0,B.u,y,B.t,-1,0x1b1d21,12);s.wall('u',L.v1,B.u,L.u1,y,t,-1,0x1b1d21,12,0,[[2.8,5.4,y,y+2.55]])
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
  for(let i=0;i<48;i++){const f=j=>[cu+8.7*Math.sin(j/48*Math.PI*2),11.02,cv+8.7*Math.cos(j/48*Math.PI*2)];s.tube([f(i),f(i+1)],.03,0x26272b,2,.5,5)}
  // 樹冠のすぐ上の輪。二本の弦材を短い桟でつなぐ(IMG_4820)。
  for(let i=0;i<48;i++){const f=(r,j,h)=>[cu+r*Math.sin(j/48*Math.PI*2),h,cv+r*Math.cos(j/48*Math.PI*2)];for(const rr of [5.42,5.78])s.tube([f(rr,i,9.48),f(rr,i+1,9.48)],.026,0x34363b,2,.45,4);s.tube([f(5.42,i,9.48),f(5.78,i,9.48)],.016,0x34363b,2,.45,3)}
  for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2,u=cu+5.6*Math.sin(a),v=cv+5.6*Math.cos(a);s.tube([[u,9.48,v],[u,t,v]],.012,0x26272b,2,.5,4)}
  // 樹冠の内側の短い白い棒状の灯(z1t5DKdIqQ0 2:50・5:50)。本数は推定。
  for(let i=0;i<8;i++){const a=(i+.25)/8*Math.PI*2;s.block(cu+4.62*Math.sin(a),8.62,cv+4.62*Math.cos(a),.34,.026,.03,0xf6f8ff,1,2.6,a)}
  // 右壁の橙の下向き灯二つ(z1t5DKdIqQ0 3:40、ozd_uvGB3d8 5:20)
  for(const v of [-12.4,2.2])s.box(L.u1-.07,L.u1-.01,3.02,3.14,v-.17,v+.17,0xff8a2a,1,1.2)
  for(const [u,v]of [[-9,-15.13],[3.8,-15.13]])s.box(u-.17,u+.17,3.0,3.12,v-.03,v+.03,0xff8a2a,1,1.2)
  // 布の樹冠。外の上段と、内の下段。山の根元がくびれるΩ形に曲がる帯(IMG_4820・4825、z1t5DKdIqQ0 5:50)。
  const f=new Shape()
  for(const [tier,[R,amp,n,k,y0,y1,off]]of [[5.43,.40,22,.38,7.25,8.25,0],[3.88,.55,15,.35,6.6,8.05,.7]].entries()){
   const m=n*26,pt=i=>{const w=i/m*Math.PI*2*n+off,q=R+amp*Math.sin(w),b=i/m*Math.PI*2-k/R*Math.sin(2*w);return [cu+q*Math.sin(b),cv+q*Math.cos(b)]}
   for(let i=0;i<m;i++){const [u0,v0]=pt(i),[u1,v1]=pt(i+1),x=i/26,z=(i+1)/26;f.quad([u0,y0,v0],[u1,y0,v1],[u1,y1,v1],[u0,y1,v0],0xdfe2e6,13,1,[x,tier+.01,z,tier+.99])}
  }
  add('life','布の樹冠',f,setup)
  // 扉枠の幅と高さだけ投影面を切り欠く。角度と高さの割付は全周で連続。
  const p=new Shape(),R=L.trunk+.03,top=y+2.95,cut=Math.PI-Math.asin(1.36/R),Yb=1.75,Yt=8
  const sheet=(a,b,l,h,m)=>{for(let i=0;i<m;i++){const A=a+(b-a)*i/m,B=a+(b-a)*(i+1)/m,at=(q,yy)=>[cu+R*Math.sin(q),yy,cv+R*Math.cos(q)],U=q=>.5+q/Math.PI/2,W=yy=>(yy-Yb)/(Yt-Yb);p.quad(at(A,l),at(B,l),at(B,h),at(A,h),0xffffff,0,0,[U(A),W(l),U(B),W(h)])}}
  sheet(-Math.PI,Math.PI,top,Yt,128);sheet(-cut,cut,Yb,top,106)
  show('life','幹の円筒投影','life',p)
  // 光の筋。樹冠の縁から床へ8本、壁際の低い灯から幹の根元へ8本、壁の灯6つ、昇降機前の床の光。
  // 本数と位置は z1t5DKdIqQ0 5:20-7:00 で同時に見えた数からの推定。強さは場面ごとに変える。
  const h=new Shape(),lit=new Shape(),at=(a,q,yy)=>[cu+q*Math.sin(a),yy,cv+q*Math.cos(a)]
  const mark=(s,u,v,q,yy,k)=>s.quad([u-q,yy,v+q],[u+q,yy,v+q],[u+q,yy,v-q],[u-q,yy,v-q],0xffffff,k)
  for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2,e=at(a,8.75,y+.02);h.ray(at(a,6.15,7.1),e,.04,.30,0);mark(h,e[0],e[2],.62,y+.012,3)}
  for(const [u,v,du,dv]of [[7.3,-11,-1,0],[7.3,.6,-1,0],[-12,-10.2,1,0],[-12,.6,1,0],[-8,-15.1,0,1],[2.6,-15.1,0,1],[-8,5.1,0,-1],[.8,5.1,0,-1]]){
   const l=Math.hypot(cu-u,cv-v),q=[u+du*.16,3.2,v+dv*.16];h.ray(q,[cu+(u-cu)/l*2.8,1.45,cv+(v-cv)/l*2.8],.05,.34,1);s.block(u+du*.09,3.2,v+dv*.09,.17,.22,.17,0x111215)}
  for(const u of [L.u0+.03,L.u1-.03])for(const v of [-12.4,-4.9,2.0]){const q=.85;lit.quad([u,3.9-q,v-q],[u,3.9-q,v+q],[u,3.9+q,v+q],[u,3.9+q,v-q],0xffffff,2);s.box(Math.min(u,u+(u<0?.05:-.05)),Math.max(u,u+(u<0?.05:-.05)),3.84,3.96,v-.07,v+.07,0x15161a)}
  mark(lit,lift.u,-9.9,.85,y+.012,4);mark(lit,lift.u,-12.6,.85,y+.011,4)
  const glow={transparent:true,depthWrite:false,blending:T.AdditiveBlending},hues={fall,rise,rim,pool:{value:V(.30,.31,.34)}}
  beams=show('life','光の筋','beam',h,hues,glow);show('life','壁の灯と床の光','beam',lit,hues,glow)
  lifeWalls=add('life','生命劇場',s,setup)
  // 560台の端末。支柱・腕・黒い筐体と画面。
  const a=new Shape();a.box(-.013,.013,0,.31,-.013,.013,0x3a3c40,0,0);a.box(-.05,.05,0,.02,-.05,.05,0x222327,0,0);a.box(-.03,.03,.27,.33,-.02,.03,0x4a4d52,0,0)
  a.box(-.091,.091,.215,.485,.028,.042,0x25272b,0,.6);a.quad([-.084,.222,.044],[.084,.222,.044],[.084,.478,.044],[-.084,.478,.044],0xffffff,1,1,[.002,.002,.998,.998])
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
  const c=new Shape(),dark=b0+Math.PI*2-n.wall;let from=0
  for(const [p,q]of arcs){const stops=q>dark&&p<dark?[...Array.from({length:Math.ceil((dark-p)*22)},(_,i)=>p+(dark-p)*i/Math.ceil((dark-p)*22)),...Array.from({length:15},(_,i)=>dark+(q-dark)*i/14)]:Array.from({length:Math.ceil((q-p)*22)+1},(_,i)=>p+(q-p)*i/Math.ceil((q-p)*22));for(let i=0;i<stops.length-1;i++){const A=stops[i],B=stops[i+1],P=at(A),Q=at(B),u0=1-(from+A-p)/whole,u1=1-(from+B-p)/whole
    // 昇降口の左だけは映像のない暗い曲面壁。上端に二重の白い光の帯が走り、映像側の端で折り返す(ozd_uvGB3d8 9:30-11:00)。
    if(A>=dark-1e-6){s.quad([Q[0],y+n.low,Q[1]],[P[0],y+n.low,P[1]],[P[0],y+n.high,P[1]],[Q[0],y+n.high,Q[1]],0x101216);const G=at(A,-.05),H=at(B,-.05);for(const e of [3.28,3.43])s.quad([H[0],y+e,H[1]],[G[0],y+e,G[1]],[G[0],y+e+.075,G[1]],[H[0],y+e+.075,H[1]],0xf4f7ff,1,1.9)}
    else c.quad([Q[0],y+n.low,Q[1]],[P[0],y+n.low,P[1]],[P[0],y+n.high,P[1]],[Q[0],y+n.high,Q[1]],0xffffff,0,0,[u1,0,u0,1])
    s.quad([Q[0],y,Q[1]],[P[0],y,P[1]],[P[0],y+n.low,P[1]],[Q[0],y+n.low,Q[1]],0x08090a);s.quad([Q[0],y+n.high,Q[1]],[P[0],y+n.high,P[1]],[P[0],t,P[1]],[Q[0],t,Q[1]],0x0b0c0e)
    const R=at(A,.16),S=at(B,.16);s.quad([R[0],y,R[1]],[S[0],y,S[1]],[S[0],t,S[1]],[R[0],t,R[1]],0x0c0d10)}
   for(const e of [p,q]){const M=at(e),K=at(e,.16);s.quad([M[0],y,M[1]],[K[0],y,K[1]],[K[0],t,K[1]],[M[0],t,M[1]],0x0c0d10)}from+=q-p}
  for(const [p,q]of [[a0,a1],[b0,b1]]){const P=at(p),Q=at(q);s.quad([Q[0],y+2.55,Q[1]],[P[0],y+2.55,P[1]],[P[0],t,P[1]],[Q[0],t,Q[1]],0x0b0c0e)}
  const m=64;for(let i=0;i<m;i++){const P=at(i/m*Math.PI*2,.1),Q=at((i+1)/m*Math.PI*2,.1);s.quad([Q[0],y,Q[1]],[P[0],y,P[1]],[n.cu,y,n.cv-.001],[n.cu,y,n.cv],0x1a1c20,3,.42);s.quad([P[0],t,P[1]],[Q[0],t,Q[1]],[n.cu,t,n.cv],[n.cu,t,n.cv-.001],black)}
  {const G=at(dark,-.05),e=[(at(dark+.05,-.05)[0]-G[0]),(at(dark+.05,-.05)[1]-G[1])],l=Math.hypot(...e),f=(k,rr)=>{const a=k/8*Math.PI;return [G[0]-e[0]/l*rr*Math.sin(a),y+3.393+rr*Math.cos(a),G[1]-e[1]/l*rr*Math.sin(a)]};for(let k=0;k<8;k++)s.quad(f(k,.037),f(k,.112),f(k+1,.112),f(k+1,.037),0xf4f7ff,1,1.9)}
  // 昇降口の内側の天井と、出口から前室までの見込み。
  s.ceil(lift.u-1.05,lift.u+1.05,lift.v1,n.cv-n.b+.4,y+2.55)
  {const a=at(a1),b=at(a0),c0=at(a0,.16),d=[6.7,5.95],e=[4.6,at(a1,.16)[1]];s.quad([a[0],y+2.55,a[1]],[b[0],y+2.55,b[1]],[d[0],y+2.55,d[1]],[e[0],y+2.55,e[1]],0x0b0c0e);s.quad([e[0],y-.006,e[1]],[d[0],y-.006,d[1]],[b[0],y-.006,b[1]],[a[0],y-.006,a[1]],0x17191f,3,.2);s.quad([c0[0],y,c0[1]],[d[0],y,d[1]],[d[0],y+2.9,d[1]],[c0[0],y+2.9,c0[1]],0x0d1330);s.quad([e[0],y+2.55,e[1]],[d[0],y+2.55,d[1]],[d[0],y+2.9,d[1]],[e[0],y+2.9,e[1]],0x0b0c0e)
   s.quad([d[0],y+2.9,5.6],[d[0],y+2.9,5.95],[d[0],y,5.95],[d[0],y,5.6],0x0d1330)}
  // 天井から下がる照明付きの枠(z1t5DKdIqQ0 11:00、ozd_uvGB3d8 12:00)。位置は推定。
  for(const [u,v]of [[-4.2,3.9],[2.2,1.4]]){for(const [x,z,w,d]of [[0,-.34,.9,.03],[0,.34,.9,.03],[-.45,0,.03,.7],[.45,0,.03,.7]])s.block(u+x,y+3.62,v+z,w,.05,d,0x202226,2,.5);for(const x of [-.43,.43])for(const z of [-.32,.32])s.tube([[u+x,y+3.64,v+z],[u+x,t,v+z]],.008,0x202226,2,.5,4);s.block(u,y+3.66,v,.34,.14,.42,0x1a1b1f,2,.5);s.block(u+.18,y+3.64,v,.02,.07,.12,0xe6efff,1,1.5)}
  // 4Kレーザー投影機11台。投影面との間隔は推定。
  for(let i=0;i<11;i++){const q=.31+i/11*Math.PI*2,[u,v]=at(q,-2.6),A=Math.atan2(u-n.cu,v-n.cv);s.block(u,y+3.86,v,.48,.2,.62,0x1c1d21,2,.5,A);s.block(u+.33*Math.sin(A),y+3.84,v+.33*Math.cos(A),.12,.1,.05,0xc7dcff,1,.7,A);s.tube([[u,y+3.96,v],[u,t,v]],.02,0x25262a)}
  for(const v of [-.4,2.55,5.5]){const w=n.a*Math.sqrt(1-((v-n.cv)/n.b)**2)-.1;s.tube([[n.cu-w,t-.14,v],[n.cu+w,t-.14,v]],.035,0x222327,2,.5)}
  // 昇降口と前室
  s.wall('u',lift.v1+.02,lift.u-1.05,lift.u+1.05,y,y+2.55,1,0x26282c,2,.45,[[lift.u-.78,lift.u+.78,y,y+2.2]]);for(const x of [-1.05,1.05])s.wall('v',lift.u+x,lift.v1,n.cv-n.b+.35,y,y+2.55,x<0?1:-1,coal)
  s.floor(lift.u-1.05,lift.u+1.05,lift.v1,n.cv-n.b+.4,y+.003,0x26282c,3,.3)
  s.floor(4.6,10.05,5.6,8.6,y-.004,0x17191f,3,.2);s.ceil(4.6,10.05,5.6,8.6,y+2.9);s.wall('u',8.6,4.6,10.05,y,y+2.9,-1,0x0d1330,7,y);s.wall('v',4.6,at(a1,.16)[1],8.6,y,y+2.9,1,0x0d1330,7,y);s.wall('v',10.05,5.99,8.6,y,y+2.9,-1,0x0d1330,7,y);s.wall('u',5.95,6.7,8,y,y+2.9,1,0x0d1330,0)
  add('nature','自然劇場',s,setup);show('nature','360度の湾曲投影','nature',c)
  // 床から上がる霧(z1t5DKdIqQ0 10:10-10:30・11:20、ozd_uvGB3d8 13:20)と、床の小さな四角い光(z1t5DKdIqQ0 7:40、ozd_uvGB3d8 12:00-13:20)。
  const g=new Shape(),mu=-2,mv=6;for(let i=0;i<4;i++){const a=i/4*Math.PI,x=1.25*Math.cos(a),z=1.25*Math.sin(a);g.quad([mu-x,y+.02,mv-z],[mu+x,y+.02,mv+z],[mu+x,y+1.75,mv+z],[mu-x,y+1.75,mv-z],0xffffff,0,i*3.7)}
  for(const [q,k]of [[1.95,-1.5],[3.35,-1.6],[5.75,-1.5]]){const [u,v]=at(q,k),e=.36;g.quad([u-e,y+.012,v+e],[u+e,y+.012,v+e],[u+e,y+.012,v-e],[u-e,y+.012,v-e],0xffffff,1)}
  show('nature','床の霧と光','mist',g,{},{transparent:true,depthWrite:false})
 }
 // ===== 青い斜路と蘭
 {
  const s=new Shape(),A=rampA,B=rampB
  const setup={ambient:[.018,.03,.13],lights:lampset([[10,12.7,-11.4,4.6,0xfff4e2,1.5,[0,-.75,-.75],.35],[8.9,12.9,-10.9,4.2,0xfff4e2,1.25,[.1,-.8,-.8],.35],[11.3,12.9,-10.9,4.2,0xfff4e2,1.25,[-.1,-.8,-.8],.35],[9,13.6,-3,6,0x1746ff,.65],[9,14.6,3,6,0x1746ff,.65],[11.3,12.6,-6,5,0x1746ff,.6],[11.3,11.8,1,5,0x1746ff,.6],[11.3,11.3,6.6,5,0x1746ff,.6],[11.4,11.2,11,3.6,0xffe9cf,.9]])}
  // side: 進行方向の右の壁(1=+u -1=-u)。crease から上が室内側へ倒れ、turn の先でまっすぐな壁へ移る。
  const lane=(L,y0,y1,head,side,open)=>{
   const h=v=>y0+(y1-y0)*(v-L.v0)/(L.v1-L.v0),lean=v=>L.lean*Math.max(0,Math.min(1,(L.turn-v)/1.6))
   const right=side>0?L.u1:L.u0,left=side>0?L.u0:L.u1,cuts=[]
   const span=(a,b,n)=>{for(let i=0;i<n;i++)cuts.push(a+(b-a)*i/n)}
   span(L.v0,L.turn-1.6,Math.ceil((L.turn-1.6-L.v0)/2.1));span(L.turn-1.6,L.turn,4);span(L.turn,L.v1,Math.ceil((L.v1-L.turn)/2.1));cuts.push(L.v1)
   for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1],q=(h(a)+h(b))/2,low=open&&b<=L.turn+1e-6,u0=low&&left<right?open:L.u0
    const face=(u,e,k,f,g,col,kind=7,p=q,uv)=>s.quad([u,h(a)+e,a],[u,h(b)+e,b],[k(b),h(b)+f,b],[k(a),h(a)+f,a],col,kind,p,uv)
    s.quad([L.u0,h(b),b],[L.u1,h(b),b],[L.u1,h(a),a],[L.u0,h(a),a],0x23273a,3,.24);s.quad([u0,h(a)+head,a],[L.u1,h(a)+head,a],[L.u1,h(b)+head,b],[u0,h(b)+head,b],0x07080c)
    face(right,0,()=>right,L.crease,0,0x0c123a);face(right,L.crease,v=>right-side*lean(v),head,0,0x0c123a)
    if(low){
     // 左は低い腰壁。その奥に白く照らされた壁が見える(ozd_uvGB3d8・z1t5DKdIqQ0 16:30-16:40)。
     face(left,0,()=>left,1.05,0,0x0c123a);s.quad([left,h(a)+1.05,a],[left,h(b)+1.05,b],[left-side*.10,h(b)+1.05,b],[left-side*.10,h(a)+1.05,a],0x1a2150,2,.4);face(left-side*.10,.02,()=>left-side*.10,1.05,0,0x0a0d20,0,0)
     face(open,0,()=>open,head,0,0xd3dae6,21,.46,[0,0,1,1]);s.quad([left,h(b)+.02,b],[open,h(b)+.02,b],[open,h(a)+.02,a],[left,h(a)+.02,a],0x15171d)
    }else face(left,0,()=>left,head,0,0x0c123a)
   }
   if(open)for(const v of [L.v0,L.turn])s.quad([open,h(v),v],[left,h(v),v],[left,h(v)+head,v],[open,h(v)+head,v],0x0c123a)
   {const v=L.v0,k=lean(v);s.quad([right,h(v)+L.crease,v],[right-side*k,h(v)+head,v],[right,h(v)+head,v],[right,h(v)+head,v],0x0c123a)}
   for(const [u,d,bright]of [[left,left<right?1:-1,0],[right,left<right?-1:1,1]]){for(const e of [.62,.86])s.tube([[u+d*.075,h(L.v0+.15)+e,L.v0+.15],[u+d*.075,h(L.v1-.15)+e,L.v1-.15]],.019,bright?0xeaf0fb:0x8a93a8,2,bright?.2:.35);for(let v=L.v0+.5;v<L.v1-.2;v+=1.3)for(const e of [.62,.86])s.box(Math.min(u,u+d*.08),Math.max(u,u+d*.08),h(v)+e-.03,h(v)+e-.012,v-.02,v+.02,0x6e7584,2,.4)
    // 灯具と遮光羽根
    for(let v=L.v0+1.3;v<L.v1-.4;v+=2.6){const x=u+d*(.16+(bright?lean(v)*.93:0)),b=h(v)+head-.22;s.block(x,b,v,.16,.14,.28,0x090a0d);s.block(x-d*.07,b-.02,v,.02,.09,.2,0xa9c6ff,1,2.4);for(const e of [-1,1])s.quad([x-d*.08,b-.06,v+e*.14],[x-d*.19,b-.09,v+e*.21],[x-d*.19,b+.10,v+e*.21],[x-d*.08,b+.07,v+e*.14],0x0b0c10)}}
   s.tube([[L.u0+.7,h(L.v0)+head-.2,L.v0],[L.u0+.7,h(L.v1)+head-.2,L.v1]],.11,0x14161c,0,0,7);s.tube([[L.u1-.7,h(L.v0)+head-.14,L.v0],[L.u1-.7,h(L.v1)+head-.14,L.v1]],.025,0x14161c,0,0,4)
   return h}
  const hA=lane(A,LAND,F4,2.9,1,7.45),hB=lane(B,LAND,F3,2.6,-1)
  // 天井の矩形の設備板三か所(位置は推定)と、下端の床の点状の帯(ozd_uvGB3d8 19:30)
  for(const [v,h,c,e]of [[2.6,hA,9.2,2.9],[-4.4,hA,8.75,2.9],[1.4,hB,11.55,2.6]])s.quad([c-.36,h(v-.6)+e-.03,v-.6],[c+.36,h(v-.6)+e-.03,v-.6],[c+.36,h(v+.6)+e-.03,v+.6],[c-.36,h(v+.6)+e-.03,v+.6],0x4a4e58,2,.5)
  s.quad([B.u0+.05,hB(10.15)+.006,10.15],[B.u1-.05,hB(10.15)+.006,10.15],[B.u1-.05,hB(9.85)+.006,9.85],[B.u0+.05,hB(9.85)+.006,9.85],0x8d8f94,19)
  // 折返しの踊り場
  const v1=A.v0,v0=orchid.v0,y=LAND,t=y+2.6
  s.floor(A.u0,B.u1,orchid.v1,v1,y,0x1c1e24,3,.26);s.floor(A.u0,orchid.u1,v0,orchid.v1,y+.14,0x2a2118,0);s.box(A.u0,orchid.u1,y,y+.17,orchid.v1-.05,orchid.v1,0x1a1b1f);s.ceil(A.u0,B.u1,orchid.v1,v1,t);s.ceil(A.u0,orchid.u1,v0,orchid.v1,t);s.wall('u',v1,A.u0,A.u1,t,t+.35,-1,black)
  s.wall('u',v0,A.u0,orchid.u1,y,t,1,0x808080,14);s.wall('u',orchid.v1,orchid.u1,B.u1,y,t,1,0x0c123a);s.wall('v',orchid.u1,v0,orchid.v1,y,t,-1,0x808080,14);s.wall('v',A.u0,v0,v1,y,t,1,0x808080,14);s.wall('v',B.u1,orchid.v1,v1,y,t,-1,0x0c123a)
  s.quad([A.u1,y,v1],[B.u0,y,v1],[B.u0,t+.3,v1],[A.u1,t+.3,v1],0x0c123a);s.quad([B.u0,y,v1],[A.u1,y,v1],[A.u1,t+.3,v1],[B.u0,t+.3,v1],0x0c123a)
  for(const [u,v,q]of [[8.6,-11.4,.2],[9.6,-11.2,0],[10.6,-11.2,0],[11.6,-11.4,-.2]])spot(s,u,t-.34,v)
  // 60インチ透明表示器の枠
  const cu=10.05,py=y+1.02,w=1.33,h=.75
  for(const x of [-1,1])s.box(cu+x*(w/2+.03)-.035,cu+x*(w/2+.03)+.035,py-.08,py+h+.09,-12.98,-12.9,0x2a2b2f,2,.4);s.box(cu-w/2-.06,cu+w/2+.06,py+h,py+h+.09,-12.98,-12.9,0x2a2b2f,2,.4);s.box(cu-w/2-.06,cu+w/2+.06,py-.08,py,-12.98,-12.9,0x2a2b2f,2,.4)
  // 赤茶の切株に載る白い大きな鉢と、縁の人工芝(IMG_4836・4837、z1t5DKdIqQ0 13:50-15:40)。[u,v,切株の高さ]
  const r=rnd(37),pots=[[8.42,-12.32,.10],[9.12,-12.28,.16],[10.05,-12.24,.03],[10.98,-12.28,.14],[11.58,-12.36,.08],[8.45,-12.98,.44],[9.12,-13.08,.52],[11.42,-12.98,.46],[9.74,-13.17,.62],[10.38,-13.17,.62]]
  for(const [u,v,g]of pots){const b=y+.14,k=g>.4?.20:.25;s.cylinder(u,v,k*1.06,k,b-.02,b+g,14,0x6a3c27);s.disc(u,v,0,k,b+g,14,0x8f5c3c);s.cylinder(u,v,.115,.158,b+g,b+g+.31,18,0xeae9e4);s.cylinder(u,v,.166,.168,b+g+.27,b+g+.33,18,0xf2f1ed);s.disc(u,v,.13,.168,b+g+.33,18,0xf2f1ed);for(const e of [.08,.15,.22])s.cylinder(u,v,.118+.043*e/.31+.004,.118+.043*e/.31+.004,b+g+e,b+g+e+.008,18,0xc9c8c2);s.disc(u,v,0,.132,b+g+.305,14,0x2b1d12)}
  s.box(A.u0,orchid.u1,y+.14,y+.20,orchid.v1-.17,orchid.v1-.05,0x2f7a34)
  const host=add('ramp','青い斜路と蘭の踊り場',s,setup)
  const m=new Shape();m.quad([cu-w/2,py,-12.94],[cu+w/2,py,-12.94],[cu+w/2,py+h,-12.94],[cu-w/2,py+h,-12.94],0xffffff,5);show('ramp','蝶の透明表示器','panel',m,{},{transparent:true,depthWrite:false})
  // 胡蝶蘭。五弁と唇弁の一輪を、弧を描く花茎に連ねる。
  const flower=new Shape(),leaf=(a,l,w,c,z=0)=>{
   const x=Math.sin(a),yy=Math.cos(a),at=(t,k)=>[x*l*t+yy*w*k,yy*l*t-x*w*k,.004+z+.016*Math.sin(t*2.6)-.007*k*k],edge=[[.18,-.42],[.45,-.93],[.75,-.86],[1,-.30],[1,.30],[.75,.86],[.45,.93],[.18,.42]]
   for(let i=0;i<7;i++)flower.quad(at(...edge[i]),at(...edge[i+1]),at(.5,0),at(.4,0),c)
   flower.quad(at(...edge[7]),at(...edge[0]),at(.4,0),at(.5,0),c)}
  for(const a of [0,2.35,-2.35])leaf(a,.047,.020,0xf2efee);for(const a of [1.35,-1.35])leaf(a,.054,.036,0xfbf8f7,.006);flower.quad([-.009,.006,.02],[.009,.006,.02],[.012,-.017,.033],[-.012,-.017,.033],0xc79a2a);flower.quad([-.012,-.012,.03],[.012,-.012,.03],[.004,-.03,.026],[-.004,-.03,.026],0xf0d9d6)
  const stems=new Shape(),bloom=[],hue=[],kinds=[0xffffff,0xfdf6f8,0xff5fb0,0xc4f2ea]
  // 花茎は必ず鉢の土から立てる。[鉢の番号, 花の色, 前への張り出し]
  const groups=[[0,3,1],[0,0,.8],[1,0,1],[1,1,.8],[2,3,.9],[2,0,.8],[3,2,1],[3,0,.8],[4,0,.9],[5,0,1],[6,0,.9],[7,0,1],[8,1,.32],[9,2,.32]]
  groups.forEach(([o,c,far],gi)=>{const [u,v,g]=pots[o],base=y+.44+g;for(let j=0;j<4;j++){const lean=(j-1.5)*.17+.07*(r()-.5)+(gi%2?.05:-.05),n=12,x=q=>[u+lean*q*1.9,base+(o===2?.50:.58)*Math.sin(q*2.25)-.10*q,v+(.04+.34*q*q)*far+.025*j*far];const line=[];for(let i=0;i<=8;i++)line.push(x(i/8));stems.tube(line,.0045,0x55702c,0,0,4)
   for(let i=0;i<n;i++){const q=.36+.64*i/n,[a,b,d]=x(q);bloom.push(pose(a+(i%2?.028:-.028),b-.02,d+.035,.35*(r()-.5)+lean*.8,-.12+.3*q+.2*(r()-.5),1.42-.38*q,undefined,undefined,.3*(r()-.5)));hue.push(new T.Color(kinds[c]).multiplyScalar(.9+.1*r()))}
   const a=j*1.6+r()+gi;stems.quad([u,base,v],[u+.2*Math.sin(a)-.035*Math.cos(a),base+.10,v+.2*Math.cos(a)+.035*Math.sin(a)],[u+.36*Math.sin(a),base+.03,v+.36*Math.cos(a)],[u+.2*Math.sin(a)+.035*Math.cos(a),base+.10,v+.2*Math.cos(a)-.035*Math.sin(a)],0x24481f)}})
  for(let i=0;i<34;i++){const u=8.15+r()*4,v=-12.15-r()*1.05;for(let j=0;j<5;j++){const a=r()*6.28,l=.22+.16*r();stems.quad([u,y+.14,v],[u+l*.5*Math.sin(a)-.025*Math.cos(a),y+.32+.1*r(),v+l*.5*Math.cos(a)+.025*Math.sin(a)],[u+l*Math.sin(a),y+.22,v+l*Math.cos(a)],[u+l*.5*Math.sin(a)+.025*Math.cos(a),y+.32,v+l*.5*Math.cos(a)-.025*Math.sin(a)],j%2?0x2e6a27:0x4b8a34)}}
  const warm={...setup,ambient:[.36,.36,.37]}
  add('ramp','蘭の茎と葉',stems,warm);repeat(host,'胡蝶蘭',flower,screen('base',uniformsOf(warm)),bloom,hue)
  // 蛍の光点
  const f=new Shape();f.block(0,0,0,.012,.010,.018,0xffffff);const spots=[],cs=[];for(let i=0;i<150;i++){const v=B.v0+.4+r()*(B.v1-B.v0-1),yy=LAND+(F3-LAND)*(v-B.v0)/(B.v1-B.v0),edge=r()>.45,u=edge?(r()>.5?B.u0+.02:B.u1-.02):B.u0+.2+r()*(B.u1-B.u0-.4);spots.push(pose(u,edge?yy+.1+r()*(u<B.u0+.1?1.3:1.9):yy+.02,v,r()*6,0,.7+r()*.9));cs.push(new T.Color(1,1,r()))}
  const flies=repeat(host,'蛍の光点',f,screen('fly',{...shared}),spots,cs);moving.push(sec=>{if(!host.visible)return;const M=new T.Matrix4();for(let i=0;i<spots.length;i++){M.copy(spots[i]);const e=M.elements;e[13]+=.13*Math.sin(sec*.55+i*1.7);e[14]+=.42*Math.sin(sec*.31+i*2.3);flies.setMatrixAt(i,M)}flies.instanceMatrix.needsUpdate=true})
 }
 // ===== 3階 絵画
 {
  const s=new Shape(),G=gallery,y=F3,t=G.top
  const picture=Array.from({length:8},(_,i)=>8.35-i*2.35),pw=1.02,ph=1.81,low=y+.42
  const setup={ambient:[.028,.027,.029],lights:lampset([...[0,2,4,6].map(i=>[picture[i]-1.17,10,9.6,5.2,0xf0dfcf,.55]),[G.u0+1.6,11.2,10.6,4.4,0xffe2b8,1.5,[-1,-.75,0],.45],[-10.7,11.1,6.8,3.8,0xe8edf2,.8],[11.4,11.2,11.4,4,0xf2ead9,.8]])}
  s.floor(G.u0,G.u1,G.v0,G.v1,y,0x2c2d31,3,.42);s.floor(G.u0,down3.from,5.95,G.v0,y,0x2c2d31,3,.42);s.ceil(G.u0,G.u1,5.95,G.v1,t)
  s.wall('u',G.v0,down3.from,rampB.u0,y,t,1,0x4a3f3c,4,picture[0]-1.175);s.wall('u',G.v1,G.u0+1.9,8.9,y,t,-1,0x4a3f3c,4,picture[0]);s.wall('u',G.v1,8.9,G.u1,y,t,-1,0xa58a68,18)
  s.wall('v',down3.from,5.95,down3.v0-.12,y,t,-1,0x4d5054);s.wall('v',down3.from,down3.v1+.12,G.v0,y,t,-1,0x4d5054);s.wall('u',G.v1,G.u0,G.u0+1.9,y,t,-1,0x3f4246)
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
  // 終端の銀色の仕切り柱と帯(ozd_uvGB3d8 22:50)
  for(const u of [-9.5,-8.2]){s.cylinder(u,G.v0+.2,.15,.15,y,y+.02,16,silver,2,.3);s.tube([[u,y,G.v0+.2],[u,y+.95,G.v0+.2]],.025,silver,2,.25,8)}s.box(-9.5,-8.2,y+.84,y+.89,G.v0+.195,G.v0+.205,0x15161a)
  add('gallery','絵画の廊下',s,setup);show('gallery','変化する縦長の絵画','panel',m,{atlas:{value:pictureMap}})
 }
 // ===== エスカレーター二基
 const steps=[]
 // 壁と天井は室の境で止め、手すりだけを乗降口の先へ延ばす。踏段の両脇と下面もふさぐ。
 function descend(zone,E,high,low,setup,end,print){
  const s=new Shape(),len=E.to-E.from,v0=E.v0-.12,v1=E.v1+.12,mid=(v0+v1)/2,h=u=>high+(low-high)*Math.max(0,Math.min(1,(u-E.from)/len)),head=2.45
  const U=[E.from-.45,E.from,E.to,E.to+.45],f=E.from,g=E.to,slab=.45
  for(const [v,d]of [[v0,1],[v1,-1]]){
   const w=v+d*.14,e=mid-d*.5
   s.quad([f,high-slab,v],[g,low-slab,v],[g,low+head,v],[f,high+head,v],0x4b4d51);if(end>0)s.quad([g,low,v],[g+end,low,v],[g+end,low+head,v],[g,low+head,v],0x4b4d51)
   for(let i=0;i<3;i++){const a=U[i],b=U[i+1];s.quad([a,h(a)+.05,w],[b,h(b)+.05,w],[b,h(b)+.82,w],[a,h(a)+.82,w],0xd8dbe0,2,.18);if(i===1)s.quad([a,h(a)+.05,v],[b,h(b)+.05,v],[b,h(b)+.05,w],[a,h(a)+.05,w],0xf3f6ff,1,1.3);else s.box(a,b,h(a),h(a)+.10,w-.045,w+.045,0x9c9fa4,2,.3)}
   s.quad([f,high+.03,w],[g,low+.03,w],[g,low+.03,e],[f,high+.03,e],0x7e8187,2,.35);s.quad([f,high+.03,e],[g,low+.03,e],[g,low-slab,e],[f,high-slab,e],0x3a3c40)
  }
  s.quad([f,high+head,v0],[g,low+head,v0],[g,low+head,v1],[f,high+head,v1],0x6a6c70,2,.3);if(end>0)s.quad([g,low+head,v0],[g+end,low+head,v0],[g+end,low+head,v1],[g,low+head,v1],0x6a6c70,2,.3)
  s.quad([f,high-slab,v0],[g,low-slab,v0],[g,low-slab,v1],[f,high-slab,v1],0x1a1b1e);for(const [u,q]of [[f,high],[g,low]])s.quad([u,q-slab,v0],[u,q-slab,v1],[u,q,v1],[u,q,v0],0x1a1b1e)
  for(const [v,d]of [[v0,1],[v1,-1]]){const w=v+d*.14,line=[];for(const u of U)line.push([u,h(u)+.93,w]);const e=U[3],y=low+.93;for(let i=1;i<=6;i++){const a=i/6*Math.PI;line.push([e+.2*Math.sin(a),y-.2+.2*Math.cos(a),w])}const f=[];for(let i=6;i>=0;i--){const a=i/6*Math.PI;f.push([U[0]-.2*Math.sin(a),high+.73+.2*Math.cos(a),w])}s.tube([...f,...line],.034,0x0a0a0b,0,0,8)}
  for(const [a,b,y]of [[U[0],f+.02,high],[g-.02,U[3],low]])s.quad([a,y+.004,v1-.02],[b,y+.004,v1-.02],[b,y+.004,v0+.02],[a,y+.004,v0+.02],0x9c9fa4,16)
  // 乗り口の手前の点状の帯(z1t5DKdIqQ0 29:00)
  for(const [a,b,y]of [[U[0]-.32,U[0]-.02,high],[U[3]+.02,U[3]+.32,low]])s.quad([a,y+.005,v1-.1],[b,y+.005,v1-.1],[b,y+.005,v0+.1],[a,y+.005,v0+.1],0xb9b4a0,19)
  for(let i=1;i<3;i++){const u=E.from+len*i/3;s.box(u-.09,u+.09,h(u)+head-.012,h(u)+head-.004,(v0+v1)/2-.09,(v0+v1)/2+.09,0xfff2dc,1,2.4)}
  if(print)print(s,h,v0,v1,U,mid)
  const host=add(zone,'エスカレーター '+(high>8?'3階から2階':'2階から1階'),s,setup)
  const n=Math.floor(Math.hypot(len,high-low)/.42),t=new Shape();t.box(-.19,.19,-.02,0,-.5,.5,0x8d9095,16);t.quad([.19,-.24,.5],[.19,-.24,-.5],[.19,-.02,-.5],[.19,-.02,.5],0x55575c,16);t.box(.17,.192,-.004,.002,-.5,.5,0xd8b52c)
  const m=repeat(host,'踏段',t,screen('base',uniformsOf(setup)),Array.from({length:n},()=>new T.Matrix4())),M=new T.Matrix4()
  const run=sec=>{const speed=.5*len/Math.hypot(len,high-low),pitch=len/n,o=((sec*speed)%pitch+pitch)%pitch;for(let i=0;i<n;i++){const u=E.from+i*pitch+o;M.makeTranslation(u,h(u),mid);m.setMatrixAt(i,M)}m.instanceMatrix.needsUpdate=true}
  run(0);steps.push([host,run])
 }
 descend('stair3',down3,F3,F2,{ambient:[.24,.245,.255],lights:lampset([[-9.4,10.9,6.85,4.5,0xe9edf2,1],[-6.1,8.8,6.85,4.5,0xe9edf2,.9],[-2.6,6.9,6.85,4.4,0xf5f5f0,1.1]])},chips.u0-down3.to)
 descend('stair2',down2,F2,F1,{ambient:[.24,.245,.255],lights:lampset([[-9.8,6.8,-16.5,4.5,0xe9edf2,.9],[-6.4,4.8,-16.5,4.5,0xe9edf2,.9],[-2.8,2.8,-16.5,5,0xe5dcff,1.5]])},hall.u0-down2.to,(s,h,v0,v1,U,mid)=>{
  // 下りた先の乗降板の「1」(z1t5DKdIqQ0 29:00)
  {const a=down2.to+.06,b=a+.32,y=F1+.007;s.quad([a,y,mid-.16],[a,y,mid+.16],[b,y,mid+.16],[b,y,mid-.16],0x7f8287,5,0,region('one'))}
  // 左の壁に、下り勾配に沿って読める二行。
  const uv=region('soon'),k=(F1-F2)/(down2.to-down2.from),a=-8.1,b=-4.6,y=h(a)+1.18;s.quad([a,y,v0+.006],[b,y+(b-a)*k,v0+.006],[b,y+(b-a)*k+.68,v0+.006],[a,y+.68,v0+.006],0x4b4d51,6,.9,uv)})
 // ===== 2階 問いの壁・ウエハー・側廊
 {
  const s=new Shape(),C=chips,y=F2,t=C.top,S=side
  const setup={ambient:[.05,.052,.06],lights:lampset([[-.4,7.4,7.2,4.8,0xdfe6ff,1.6,[0,-.75,-.75],.35],[2.6,7.4,7.2,4.8,0xdfe6ff,1.6,[0,-.75,-.75],.35],[5.6,7.4,7.2,4.8,0xdfe6ff,1.6,[0,-.75,-.75],.35],[2.2,7.4,9.7,4.4,0xffffff,1.9,[0,-.8,.5],.4],[4.2,7.4,9.7,4.4,0xffffff,1.9,[0,-.8,.5],.4],[6.0,7.4,9.7,4.4,0xffffff,1.9,[0,-.8,.5],.4],[10.2,7.4,8.4,5.2,0xe8ebf2,.8],[8.8,7.2,-3,5.4,0xcfd9f4,1.5],[8.8,7.2,-7,5.4,0xcfd9f4,1.5],[8.8,7.2,-13.5,4.8,0xaab6d8,.7]])}
  s.floor(C.u0,C.u1,C.v0,C.v1,y,0x55585d,3,.3);s.ceil(C.u0,C.u1,C.v0,C.v1,t)
  // 青い帯は壁の中ほど。文と線画の並びは左から読む。
  s.wall('u',C.v0,C.u0,7.35,y,t,1,0x74777c,0,0,[[C.u0+.0,7.35,y+.62,y+2.35]]);s.wall('u',C.v0,C.u0,7.35,y+.62,y+2.35,1,0x1a35b4);s.wall('u',C.v0,7.35,S.u0,y,t,1,0x3a3c41);s.wall('u',C.v0,S.u1,C.u1,y,t,1,0x3a3c41);s.wall('u',C.v0,S.u0,S.u1,y+2.75,t,1,0x3a3c41)
  s.print('ask',-2.15,1.10,y+1.04,y+1.904,C.v0+.006,1,'u',0x1a35b4,6,.95);s.print('icons',1.2,4.74,y+1.04,y+1.904,C.v0+.006,1,'u',0x1a35b4,6,.95);s.print('ask2',4.86,7.28,y+1.04,y+1.904,C.v0+.006,1,'u',0x1a35b4,6,.95)
  s.wall('v',C.u0,down3.v1+.12,C.v1,y,t,1,0x3a3c41);s.wall('v',C.u0,C.v0,down3.v1+.14,y+2.45,t,1,0x3a3c41);s.wall('v',C.u0,C.v0,down3.v0-.12,y,y+2.45,1,0x3a3c41);s.wall('v',C.u1,C.v0,C.v1,y,t,-1,0x3a3c41);s.wall('u',C.v1,C.u0,C.u1,y,t,-1,0x3a3c41)
  services(s,C.u0,C.u1,C.v0+.5,C.v1-.5,t,'u',4);for(const u of [-.4,2.6,5.6])spot(s,u,t-.75,7.2)
  // ウエハーの展示台3基。青い背板、黒い台、透明の箱、支持具。
  s.box(1.2,6.6,y,y+2.5,11.45,11.6,0x1b46c4);s.box(1.2,6.6,y+.62,y+.92,10.65,11.45,0x121316,11);s.box(1.2,6.6,y,y+.62,10.68,11.45,0x8d9094);s.box(1.19,6.61,y+.90,y+.925,10.64,11.45,0x1b1c20,2,.35)
  const g=new Shape()
  ;[[2.1,.15,1],[3.9,.15,.15],[5.7,.10,.75]].forEach(([u,r,p],i)=>{const v=11.02,b=y+.92,cy=b+.12+r
   // 支持具(IMG_4846)。1基目は四隅をねじ留めした角い透明板、2基目は円環の透明板と四本の留め具。3基目は写っておらず台だけにする。
   if(i===0){s.box(u-.22,u+.22,b,b+.045,v-.10,v+.10,0xd6dae0,2,.25);g.box(u-r-.05,u+r+.05,cy-r-.05,cy+r+.05,v+.012,v+.026,0xbcd4ea,0,.10);for(const a of [-1,1])for(const c of [-1,1])s.block(u+a*(r+.02),cy+c*(r+.02),v,.026,.026,.05,0xe4e8ee,2,.15);s.box(u-.11,u+.11,b+.78,b+.86,v+.02,v+.025,0xf2f3f4)}
   else if(i===1){s.quad([u-.17,b,v-.13],[u+.17,b,v-.13],[u+.11,b+.075,v-.02],[u-.11,b+.075,v-.02],0xd6dae0,2,.25);s.box(u-.17,u+.17,b,b+.03,v-.13,v+.13,0xd6dae0,2,.25);s.box(u-.11,u+.11,b+.03,b+.075,v-.02,v+.10,0xd6dae0,2,.25)
    for(let k=0;k<32;k++){const f=(q,j)=>[u+q*Math.sin(j/32*Math.PI*2),cy+q*Math.cos(j/32*Math.PI*2),v+.014];g.quad(f(r+.005,k),f(r+.045,k),f(r+.045,k+1),f(r+.005,k+1),0xbcd4ea,0,.16)}
    for(let k=0;k<4;k++){const a=Math.PI/4+k*Math.PI/2;s.block(u+(r+.018)*Math.sin(a),cy+(r+.018)*Math.cos(a),v-.004,.022,.022,.04,0xe4e8ee,2,.15)}}
   else s.box(u-.2,u+.2,b,b+.05,v-.13,v+.13,0xc9ced6,2,.3)
   for(let k=0;k<40;k++){const f=j=>[u-r*Math.sin(j/40*Math.PI*2),cy+r*Math.cos(j/40*Math.PI*2)],[a0,c0]=f(k),[a1,c1]=f(k+1),w=q=>[.5+(q[0]-u)/r*.5,.5+(q[1]-cy)/r*.5],o=s.p.length/3,col=i===1?0xa8602f:0x9aa3b4;for(const q of [[u,cy],[a0,c0],[a1,c1]])s.vert([q[0],q[1],v],[0,0,-1],col,15,p,w(q));s.i.push(o,o+1,o+2)}
   s.tube(Array.from({length:33},(_,k)=>[u+(r+.012)*Math.sin(k/16*Math.PI),cy+(r+.012)*Math.cos(k/16*Math.PI),v+.004]),.007,0xdfe6ee,2,.2,5)
   g.box(u-.5,u+.5,b,b+.72,v-.33,v+.33,0x8fb0d8,0,.05)
   for(const [a,c]of [[-.5,-.33],[.5,-.33],[.5,.33],[-.5,.33]])s.tube([[u+a,b,v+c],[u+a,b+.72,v+c]],.009,0xb9d2ec,1,.40,4);for(const [a,c,d,e]of [[-.5,-.33,.5,-.33],[.5,-.33,.5,.33],[.5,.33,-.5,.33],[-.5,.33,-.5,-.33]])s.tube([[u+a,b+.72,v+c],[u+d,b+.72,v+e]],.009,0xb9d2ec,1,.40,4)})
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
  s.wall('u',R.v0,R.u0,R.u1,y,t,1,navy,20,y);s.wall('v',R.u0,R.v0,down2.v1+.12,y,t,1,navy,20,y);s.wall('v',R.u1,R.v0,R.v1,y,t,-1,navy,20,y,[[-21.2,-18.3,y,y+2.5]]);s.wall('u',R.v1,down2.from,R.u1,y,t,-1,navy,20,y)
  s.wall('v',down2.from,R.v1,down2.v0-.12,y,t,-1,navy);s.wall('v',down2.from,down2.v0-.12,down2.v1+.12,y+2.45,t,-1,navy)
  s.floor(R.u0,down2.from,R.v1,down2.v1+.12,y,0x6a6b6d,3,.25);s.ceil(R.u0,down2.from,R.v1,down2.v1+.12,t);s.wall('u',down2.v1+.12,R.u0,down2.from,y,t,-1,navy)
  services(s,R.u0,R.u1,R.v0,R.v1,t,'u',4)
  // 端末の筐体、画面、読取部と、壁の足元に連なる街の切抜き。
  const r=rnd(5)
  terminals.forEach(([u,v,d],i)=>{const a=[0,-Math.PI/2,Math.PI,Math.PI/2][d],S=Math.sin(a),C=Math.cos(a),p=(x,yy,z)=>[u+C*x+S*z,yy,v-S*x+C*z],w=.36,h=.64,b=y+1.02
   s.block(...p(0,b+h/2,.035),w+.03,h+.03,.07,0x08090a,2,.5,a);s.block(...p(0,b-.13,.05),.2,.14,.1,0x08090a,2,.45,a);s.block(...p(0,b-.13,.102),.055,.055,.004,0xdfe6ee,1,.55,a)
   m.quad(p(-w/2,b,.0715),p(w/2,b,.0715),p(w/2,b+h,.0715),p(-w/2,b+h,.0715),0xffffff,3,i)
   // 読取部の丸い印
   s.block(...p(0,b-.13,.1045),.030,.030,.002,0x20242b,0,0,a)
   // 黒い背板の付く端末と付かない端末が交互に並ぶ(z1t5DKdIqQ0 27:30)。
   if(i%2)s.block(...p(0,b+.18,.012),.62,1.34,.024,0x0b0c0f,2,.5,a)
   // 壁の裾。青緑・緑・白・紺の大きな切面が折れながら続く(z1t5DKdIqQ0 26:30-28:50)。
   const base=[0x2f8f96,0x4f9a56,0xd9dcd8,0x1d2b58,0x3aa39c,0x8fb8ae],top=j=>[(j/4-.5)*.93,j%4?.16+.26*r():.22,.012],foot=j=>[(j/4-.5)*.93,0,j%4?.05+.10*r():.09]
   const TT=[0,1,2,3,4].map(top),FF=[0,1,2,3,4].map(foot),w3=q=>{const e=p(q[0],y+q[1],q[2]);return e};for(let k=0;k<4;k++){const c0=base[(i*5+k*2+(k>>1))%6],c1=base[(i*5+k*2+3)%6],A=w3(FF[k]),B=w3(FF[k+1]),C=w3(TT[k+1]),D=w3(TT[k]);s.quad(A,B,C,C,c0);s.quad(A,C,D,D,c1)}
   // 一部だけに建つ高い建物の切抜き、茶色の木立、緑と白の小さな位置印
   if(i%4===1)for(const [x,q,hh]of [[-.37,.07,.62],[-.29,.055,.46],[.33,.08,.54]])s.block(...p(x,y+hh/2,.028),q,hh,.012,0xb9c2c4,0,0,a)
   if(i%5===2)for(let k=0;k<4;k++){const x=-.36+k*.07,hh=.30+.12*r();s.quad(p(x-.045,y+.10,.03),p(x+.045,y+.10,.03),p(x,y+hh,.03),p(x,y+hh,.03),0x6b4a30)}
   if(i%3===0){const x=.30-.12*(i%2),c=i%2?0xeef0f2:0x54c07a;s.quad(p(x,y+.52,.03),p(x+.028,y+.60,.03),p(x,y+.63,.03),p(x-.028,y+.60,.03),c,1,.7)}})
  add('kiosks','端末室',s,setup);show('kiosks','24台の結果表示','panel',m)
 }
 // ===== 1階 出口の広間と売店
 {
  const s=new Shape(),H=hall,S=shop,y=F1,t=H.top
  const setup={ambient:[.24,.24,.245],outside:[.32,.34,.36],lights:lampset([[2.6,3.7,-17.2,7.5,0xf3f0ea,2.6],[7.6,3.7,-17.6,7.5,0xf3f0ea,2.6],[9.4,3.8,-11,6.4,0xfff0dc,1.2],[9.4,3.8,-5.4,6.4,0xfff0dc,1.2],[10.6,3.8,.4,7,0xfff0dc,1.35],[10.6,3.8,5.6,7,0xfff0dc,1.35],[10.6,3.8,10.8,7,0xfff0dc,1.35],[11.4,3.4,16,6.6,0xfff0dc,1.3],[11.6,3.3,20.8,5.6,0xf2f3f5,1.1],[13.6,2.2,4,5.6,0xffe6bd,.75],[13.6,2.2,10,5.6,0xffe6bd,.75],[13.6,2.2,15.6,5.6,0xffe6bd,.75]])}
  s.floor(-3.8,H.u1,H.v0,H.v1,y,0x9b9da0,3,.26);s.ceil(H.u0,H.u1,H.v0,H.v1,t);s.wall('u',H.v0,-3.8,H.u1,y,t,1,0x2c2d32,11);s.wall('u',H.v1,H.u0,S.u0,y,t,-1,0x2c2d32,11);s.wall('v',H.u1,H.v0,H.v1,y,t,-1,0x2c2d32,11);s.wall('v',H.u0,H.v0,down2.v0-.13,y,t,1,0x2c2d32,11);s.wall('v',H.u0,down2.v0-.13,H.v1+.02,y+2.45,t,1,0x2c2d32);s.wall('v',H.u0,H.v1-.01,down2.v1+.13,y,t,1,0x2c2d32)
  // 磨いた金属の帯に虹色の館名
  s.box(1.3,7.5,y+.95,y+2.3,H.v0,H.v0+.045,0x9b9ca0,2,.22);const w=boxLetters(new Shape(),'TECH WORLD',0,0,0,.62,.1,()=>[0,0,0,0]);boxLetters(s,'TECH WORLD',4.4-w/2,y+1.32,H.v0+.05,.62,.12,j=>letterTones[j%letterTones.length])
  // 売店の床・壁・天井
  s.floor(S.u0,S.back,S.v0,S.mid,y,0xb9b8b2,3,.3);s.floor(S.u0,S.u1,S.mid,S.v1,y,0xb9b8b2,3,.3);s.quad([9.55,y,S.v1],[S.u1,y,S.v1],[S.u1,y,22.06],[9.55,y,23.03],0xb9b8b2,3,.3)
  s.quad([9.55,y,23.03],[12.44,y,23.03],[S.u1,y,22.06],[S.u1,y,22.05],0xb9b8b2,3,.3)
  s.quad([9.53,3.597,22.72],[12.92,3.597,22.72],[12.40,3.597,23.02],[9.53,3.597,23.035],0x1f2024);s.quad([S.u0,3.59,16.09],[S.u1,3.59,16.09],[S.u1,3.59,16.17],[S.u0,3.59,16.17],0x1f2024);s.ceil(S.u0,S.back,S.v0,S.mid,t);s.ceil(S.u0,S.u1,S.mid,16.11,t);s.wall('u',16.11,S.u0,S.u1,3.585,t,-1,black);s.wall('v',S.back,H.v1,S.mid,y,t,-1,0xcfcfcc);s.wall('u',S.mid,S.back,S.u1,y,t,1,0xcfcfcc);s.wall('u',H.v1,H.u1,S.back,y,t,1,0x2c2d32);s.wall('u',H.v1,S.u0,H.u1,y+3.1,t,-1,0x2c2d32)
  s.wall('v',S.u0,H.v1,S.v1,y,t,1,0xc9ccce);s.wall('v',S.u1,S.mid,16.11,y,t,-1,0xdcdcd8);s.wall('v',S.u1,16.11,22.06,y,3.64,-1,0xdcdcd8);s.wall('u',S.v1,S.u0,9.55,y,t,-1,0x2c2d32);s.wall('v',9.55,S.v1,23.03,y,3.64,1,0x2c2d32)
  services(s,S.u0,S.u1,-1.5,15.6,t,'u',9);services(s,S.u0,S.back,-15,-2.4,t,'v',2)
  for(let v=-13.5;v<15.6;v+=2.4)for(const u of v<S.mid?[8.6,10.4]:[8.9,11.2,13.1])spot(s,u,3.7,v)
  for(let v=-12.2;v<4;v+=1.55)s.box(8.7,10.3,3.86,3.9,v-.03,v+.03,0xfff8ea,1,1.7)
  // 赤い提灯の列
  for(let v=-9.6;v<3.8;v+=.92)for(const u of [8.35,10.75])for(let k=0,pale0=(Math.round((v+9.6)/.92)+(u>9?1:0))%3===2?0xf1ece2:0xc3261f;k<5;k++){const f=a=>[.02+.15*Math.sin(a*Math.PI),.13*Math.cos(a*Math.PI)],[r0,h0]=f((k+1)/5),[r1,h1]=f(k/5);s.cylinder(u,v,r0,r1,3.35+h0,3.35+h1,12,pale0,0);if(!k)s.tube([[u,3.47,v],[u,3.9,v]],.005,0x18181a,0,0,4)}
  // 右壁の白い棚。箱・袋の色は写真の棚の並びを要約し、銘柄は描かない。
  const r=rnd(17),cols=[0xd97d9a,0xe9b7c5,0x8fae6b,0xe2a04c,0xd8c48e,0xb55a43,0xf0e4cf,0x7aa08f]
  for(let j=0;j<4;j++){const a=-1.4+j*4.35,b=a+4.0,x=S.u1
   s.box(x-.5,x,y,y+.8,a,b,0xe6e6e2);for(let k=1;k<5;k++)s.box(x-.503,x-.5,y+.05,y+.77,a+(b-a)*k/5-.004,a+(b-a)*k/5+.004,0x9b9b98);s.box(x-.52,x,y+2.72,y+2.95,a,b,0xeeeeea);s.box(x-.5,x,y+.8,y+2.72,a,a+.07,0xeeeeea);s.box(x-.5,x,y+.8,y+2.72,b-.07,b,0xeeeeea)
   s.wall('v',x-.012,a+.07,b-.07,y+.8,y+2.72,-1,0xfff0cf,1,.72)
   for(let k=0;k<4;k++){const h=y+.82+k*.475;s.box(x-.44,x-.02,h,h+.025,a+.07,b-.07,0xf3f3ef);s.box(x-.44,x-.425,h+.450,h+.460,a+.1,b-.1,0xffdfa2,1,1.7)
    for(let z=a+.16;z<b-.2;){const w=.10+.12*r(),q=.13+.22*r();s.box(x-.40,x-.16+.03*r(),h+.025,h+.025+q,z,z+w,cols[Math.floor(r()*8)]);z+=w+.025+.04*(r()>.75)}}}
  // 左の壁。神農生活の売台と水色の館名。
  s.box(S.u0,S.u0+.03,y+.95,y+3.0,8.9,14.2,0xe9f0f4,1,.55);s.print('maji',11.9,13.7,y+2.15,y+2.84,S.u0+.034,1,'v',0xe9f0f4,17,1.5);s.print('tech',9.4,11.6,y+1.75,y+2.3,S.u0+.034,1,'v',0xe9f0f4,17,.9)
  s.box(9.0,9.95,y,y+1.02,9.3,12.9,0xe9e9e5,11);s.box(8.98,9.98,y+1.02,y+1.06,9.26,12.94,0xfafaf7,2,.5);for(const v of [9.9,11.6])s.block(9.3,y+1.22,v,.06,.3,.36,0x1b1c20,2,.4)
  s.box(9.0,9.95,y,y+.86,3.1,7.1,0xe9e9e5);for(let i=0;i<3;i++)for(let j=0;j<11;j++)s.box(9.06+i*.3,9.3+i*.3,y+.86,y+1.0+.12*r(),3.2+j*.35,3.46+j*.35,cols[Math.floor(r()*8)])
  // 竹と蒸籠の飾り台
  const bu=11.05,bv=15.15,wood=0xb9793c,pale=0xd3a365;s.cylinder(bu,bv,.46,.46,y,y+.5,28,0x8a5426);s.disc(bu,bv,0,.5,y+.5,28,wood);s.cylinder(bu,bv,.5,.5,y+.44,y+.5,28,wood);s.disc(bu,bv,0,.48,y+2.2,28,wood,-1);s.cylinder(bu,bv,.48,.48,y+2.2,y+2.28,28,wood);s.disc(bu,bv,0,.48,y+2.28,28,wood)
  for(const [a,q,h0,h1,rr]of [[.2,.36,.5,2.2,.055],[2.3,.36,.5,2.2,.055],[4.4,.36,.5,2.2,.055],[1.2,.17,.5,1.0,.13],[3.2,.2,.5,.86,.12],[5.3,.2,.5,1.28,.10],[.2,.05,1.02,1.62,.11]]){const u=bu+q*Math.sin(a),v=bv+q*Math.cos(a);s.cylinder(u,v,rr,rr,y+h0,y+h1,16,pale);s.disc(u,v,0,rr,y+h1,16,0x8a5426);for(let h=h0+.12;h<h1;h+=.24)s.cylinder(u,v,rr+.005,rr+.005,y+h,y+h+.022,16,0x7d4d22)}
  // 軽食の対面台(ozd_uvGB3d8 32:30・32:40、z1t5DKdIqQ0 29:40)。客は+u側に立つ。献立は写真で読めた画面5枚と、台の品書き。
  const K=counter,g=new Shape(),menu=new Shape(),steel=0xb4b8bd
  {const s=new Shape() // 台の周りは専用の灯で照らす
  s.box(K.u0,K.u1,y,y+.70,K.cases,K.v1,0x7b7570);s.box(K.u0,K.u1-.05,y+.70,y+.90,K.cases,K.v1,0x25262a);s.box(K.u0-.02,K.u1+.02,y+.90,y+.94,K.cases,K.v1,0x1c1d20,2,.35)
  s.box(K.u0,K.u1+.02,y,y+.94,K.v0,K.cases,0x958d87,3,.10)
  for(const [a,b]of [[K.v0+.05,K.v0+1.04],[K.v0+1.09,K.cases-.03]]){
   // 冷蔵の陳列箱。客側のガラスは上へ丸く寝る。
   const d=y+.94,front=[[K.u1-.02,.05],[K.u1-.03,.30],[K.u1-.08,.44],[K.u1-.19,.53],[K.u1-.34,.565]]
   s.box(K.u0+.06,K.u1-.01,d,d+.05,a,b,0xeef1f3,2,.25);s.box(K.u0+.06,K.u0+.34,d+.545,d+.575,a,b,steel,2,.25);s.box(K.u0+.06,K.u0+.08,d+.05,d+.545,a,b,steel,2,.3)
   for(let i=1;i<5;i++)g.quad([front[i-1][0],d+front[i-1][1],b],[front[i-1][0],d+front[i-1][1],a],[front[i][0],d+front[i][1],a],[front[i][0],d+front[i][1],b],0xa9c4cf,0,.10)
   for(const v of [a,b]){for(let i=1;i<5;i++)s.tube([[front[i-1][0],d+front[i-1][1],v],[front[i][0],d+front[i][1],v]],.012,steel,2,.25,5);g.quad([K.u0+.08,d+.05,v],[K.u1-.03,d+.05,v],[K.u1-.12,d+.47,v],[K.u0+.08,d+.54,v],0xa9c4cf,0,.08)}
   for(const e of [.22,.38])s.box(K.u0+.10,K.u1-.16,d+e,d+e+.012,a+.02,b-.02,0xdfe5e8,2,.2);for(const e of [.05,.21,.37,.53])s.box(K.u1-.40,K.u1-.38,d+e+.006,d+e+.016,a+.03,b-.03,0xf4f9ff,1,1.8)
  }
  // 厨房。奥の作業台、筒形の容器、換気フード、空調機、白い下がり天井と線状の灯。
  s.box(S.u0+.02,S.u0+.50,y,y+.88,K.v0,K.v1,0x6f7276,2,.4);s.box(S.u0+.02,S.u0+.52,y+.88,y+.91,K.v0,K.v1,steel,2,.25);for(let i=0;i<9;i++)s.cylinder(S.u0+.24+.06*(i%2),15.1+i*.30,.085,.085,y+.91,y+1.20+.05*(i%3),12,steel,2,.25)
  for(const [a,b,e,c]of [[17.95,19.45,.74,steel],[16.95,17.75,.52,0xe3e5e6]]){const h=y+1.72,q=y+2.33;s.quad([S.u0+e,h,b],[S.u0+e,h,a],[S.u0+e*.62,q,a],[S.u0+e*.62,q,b],c,2,.22);s.quad([S.u0+.02,h,a],[S.u0+e,h,a],[S.u0+e*.62,q,a],[S.u0+.02,q,a],c,2,.3);s.quad([S.u0+e,h,b],[S.u0+.02,h,b],[S.u0+.02,q,b],[S.u0+e*.62,q,b],c,2,.3);s.quad([S.u0+.02,h,a],[S.u0+.02,h,b],[S.u0+e,h,b],[S.u0+e,h,a],0x55585c,2,.4)}
  s.box(S.u0+.02,S.u0+.26,y+1.95,y+2.22,15.5,16.5,0xeceded);s.box(S.u0+.26,S.u0+.265,y+1.97,y+2.02,15.55,16.45,0x2a2c30)
  s.box(S.u0+.02,K.u1+.03,y+2.35,y+2.43,K.v0,K.v1,0xe6e8e9);for(const [u,a,b]of [[8.35,14.9,17.2],[8.35,17.6,19.9],[9.12,15.2,17.4],[9.12,17.8,20.0]])s.box(u-.02,u+.02,y+2.335,y+2.35,a,b,0xf7faff,1,2.0)
  s.box(K.u1-.10,K.u1+.03,y,y+2.35,K.v1,K.v1+.09,0x3a3c41);s.box(K.u0,K.u1+.03,y,y+2.9,K.v0-.10,K.v0-.02,0x33353a)
  // 斜めに起きた献立画面五枚
  {const b0=[K.u1+.05,y+2.42],b1=[K.u1+.21,y+3.02],n=5,L=(K.v1-K.v0)/n;s.quad([b0[0]-.02,b0[1],K.v1],[b0[0]-.02,b0[1],K.v0],[b1[0]-.02,b1[1],K.v0],[b1[0]-.02,b1[1],K.v1],0x0c0d10,2,.5);for(let i=0;i<n;i++){const a=K.v0+i*L+.02,b=a+L-.04;menu.quad([b0[0],b0[1]+.02,b],[b0[0],b0[1]+.02,a],[b1[0]-.005,b1[1]-.02,a],[b1[0]-.005,b1[1]-.02,b],0xffffff,7,.95,menuRegion(['board','snack','tea','drink','ice'][i]))}
  menu.quad([K.u1-.02,y+.944,18.14],[K.u1-.02,y+.944,17.70],[K.u1-.284,y+.944,17.70],[K.u1-.284,y+.944,18.14],0xffffff,7,.6,menuRegion('sheet'))}
  for(const v of [17.2,18.3,19.4]){s.block(K.u0+.40,y+1.03,v,.24,.18,.26,0x17181b,2,.4,.1);s.block(K.u1-.12,y+1.03,v+.42,.01,.18,.13,0xf1f1ee,0,0,-Math.PI/2)}
  add('shop','軽食の対面台',s,{ambient:[.27,.275,.285],outside:setup.outside,lights:lampset([[8.4,2.75,15.9,3.2,0xf4f8ff,1.1],[8.4,2.75,18.8,3.2,0xf4f8ff,1.1],[10.1,3.0,16.1,3.4,0xfff4e6,1.0],[10.1,3.0,18.9,3.4,0xfff4e6,1.0]])})}
  // 天井の線状の灯と黒い空調機(IMG_4856)
  for(const v of [5.2,7.6,10,12.4])s.box(10.0,10.04,3.86,3.9,v,v+1.5,0xfff8ea,1,1.7);s.box(11.6,12.5,3.72,4.02,6.6,7.5,0x141518);for(let i=0;i<5;i++)s.box(11.68,12.42,3.712,3.72,6.7+i*.16,6.76+i*.16,0x2c2e33,2,.4)
  // 出口前の仕切り柱
  for(const v of [18.7,20.1]){s.cylinder(10.0,v,.15,.15,y,y+.02,16,0x101114);s.tube([[10.0,y,v],[10.0,y+.95,v]],.025,0x101114,0,0,8)}s.box(9.99,10.01,y+.84,y+.89,18.7,20.1,0x0b0c0e)
  add('shop','出口の広間と売店',s,setup);show('shop','献立画面','panel',menu,{atlas:{value:menuMap}});show('shop','陳列箱のガラス','glass',g,{},{transparent:true,depthWrite:false})
 }
 meshes.push(...parts)
 // ---- 動作
 // 場面ごとの色を混ぜる先。[書込み先, 前の場面, 次の場面]
 const look=lifeLook.map(a=>({wall:V(...a.wall),cloth:new T.Vector4(...a.cloth),other:new T.Vector4(...a.other),fall:V(...a.fall),rise:V(...a.rise),rim:V(...a.rim)}))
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
  // 斜路は突き当たりまで見通せるため、上の斜路では自然劇場、下の斜路では絵画室を必ず描く。
  if(u>rampA.u0-.1&&y>F3+1.2){const down=u>(rampA.u1+rampB.u0)/2;set.add('ramp');if(!down||v<rampA.v0)set.add('nature');if(down||v<rampA.v0||v>3)set.add('gallery');return set}
  const k=zoneLevel(y)
  if(k===1){
   if(u<L.u1+.1&&v<5.45&&v>L.v0-.1)set.add('life').add('lift').add('lobby').add('chips')
   else if(u<7&&v>=5.45)set.add('lobby').add('life').add('shop')
   else{set.add('shop').add('stair2').add('lobby');if(u<hall.u0+4&&v<hall.v1)set.add('kiosks')}
  }else if(k===2){
   if(v<-15.7&&u<down2.to+1&&v>-17.6){set.add('stair2').add('kiosks').add('shop');if(u<down2.from+.3)set.add('future')}
   else if(u<future.u0+.3&&v<-15.5)set.add('kiosks').add('future').add('stair2').add('shop')
   else if(v<-17.4)set.add('future').add('chips').add('kiosks')
   else if(v<5.7)set.add('chips').add('future').add('life').add('lift')
   else{set.add('chips').add('stair3').add('future');if(u<1.5)set.add('gallery')}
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
  const A=look[a],B=look[(a+1)%LIFE_SCENES]
  tint.value.lerpVectors(A.wall,B.wall,f);cloth.value.lerpVectors(A.cloth,B.cloth,f);cloth2.value.lerpVectors(A.other,B.other,f);fall.value.lerpVectors(A.fall,B.fall,f);rise.value.lerpVectors(A.rise,B.rise,f);rim.value.lerpVectors(A.rim,B.rim,f)
  if(beams.visible)beams.visible=fall.value.lengthSq()+rise.value.lengthSq()>1e-6 // 筋の出ない場面では描かない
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
  dispose(){for(const m of instanced)m.dispose();letterMap.dispose();pictureMap.dispose();menuMap.dispose();for(const t of [letterMap,pictureMap,menuMap])if(t.image?.getContext)t.image.width=t.image.height=1},
  car,zones
 }
}
