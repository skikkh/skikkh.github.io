// C03 館内の部材を1つの面群へまとめる。単位 m、色は表示色(sRGB)で持つ。
import * as T from './lib/three.module.min.js'
export const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]
export function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
export class Kit{
 constructor(){this.p=[];this.n=[];this.t=[];this.c=[];this.k=[];this.i=[]}
 vertex(k,c,p,n,u){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.t.push(u[0],u[1]);this.c.push(c[0],c[1],c[2]);this.k.push(k)}
 // 凸の面。uv を省くと部材上の実寸(m)を入れる
 face(k,col,pts,uvs,normals){
  const c=typeof col==='number'?rgb(col):col,a=this.k.length
  const n=unit(cross(sub(pts[1],pts[0]),sub(pts[pts.length-1],pts[0])))
  let map=uvs
  if(!map){
   const e=unit(sub(pts[1],pts[0])),f=cross(n,e)
   map=pts.map(p=>{const d=sub(p,pts[0]);return [d[0]*e[0]+d[1]*e[1]+d[2]*e[2],d[0]*f[0]+d[1]*f[1]+d[2]*f[2]]})
  }
  pts.forEach((p,i)=>this.vertex(k,c,p,normals?normals[i]:n,map[i]))
  for(let i=2;i<pts.length;i++)this.i.push(a,a+i-1,a+i)
 }
 box(k,c,x,y,z,w,h,d,a=0){
  const u=Math.cos(a),v=Math.sin(a),q=(i,j,l)=>[x+u*i*w/2+v*l*d/2,y+j*h,z-v*i*w/2+u*l*d/2]
  for(const s of [[[-1,0,1],[1,0,1],[1,1,1],[-1,1,1]],[[1,0,-1],[-1,0,-1],[-1,1,-1],[1,1,-1]],[[1,0,1],[1,0,-1],[1,1,-1],[1,1,1]],[[-1,0,-1],[-1,0,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]]])
   this.face(k,c,s.map(e=>q(...e)))
 }
 beam(k,c,a,b,w,h=w,up=[0,1,0]){
  const f=unit(sub(b,a));let r=cross(up,f);if(Math.hypot(...r)<.05)r=cross([1,0,0],f)
  r=unit(r);const t=cross(f,r),L=Math.hypot(...sub(b,a))
  const ring=o=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>o.map((v,e)=>v+r[e]*w*.5*i+t[e]*h*.5*j))
  const p=ring(a),q=ring(b)
  for(let i=0;i<4;i++){const j=(i+1)%4,s=i%2?h:w;this.face(k,c,[p[i],q[i],q[j],p[j]],[[0,0],[L,0],[L,s],[0,s]])}
  this.face(k,c,p);this.face(k,c,[...q].reverse())
 }
 rod(k,c,a,b,r,s=r,n=7){
  const f=unit(sub(b,a));let x=cross([0,1,0],f);if(Math.hypot(...x)<.05)x=[1,0,0];x=unit(x)
  const y=cross(f,x),L=Math.hypot(...sub(b,a)),base=this.k.length,col=typeof c==='number'?rgb(c):c
  for(let i=0;i<=n;i++){
   const t=i/n*Math.PI*2,d=x.map((v,e)=>v*Math.cos(t)+y[e]*Math.sin(t))
   this.vertex(k,col,a.map((v,e)=>v+d[e]*r),d,[i/n,0]);this.vertex(k,col,b.map((v,e)=>v+d[e]*s),d,[i/n,L])
  }
  for(let i=0;i<n;i++){const o=base+i*2;this.i.push(o,o+1,o+3,o,o+3,o+2)}
 }
 // 円弧の壁。y0,y1 は角度(度)の関数でもよい。out=1 で外向き
 arc(k,c,o,r,a0,a1,y0,y1,{step=4,out=1,uv,r2=r}={}){
  const n=Math.max(1,Math.ceil(Math.abs(a1-a0)/step)),f=v=>typeof v==='function'?v:()=>v,b=f(y0),t=f(y1)
  const col=typeof c==='number'?rgb(c):c,base=this.k.length
  for(let i=0;i<=n;i++){
   const a=a0+(a1-a0)*i/n,w=a*Math.PI/180,x=Math.cos(w),z=Math.sin(w),m=[x*out,0,z*out],l=b(a),h=t(a)
   this.vertex(k,col,[o.x+x*r,l,o.z+z*r],m,uv?uv(a,0,l):[w*r,l]);this.vertex(k,col,[o.x+x*r2,h,o.z+z*r2],m,uv?uv(a,1,h):[w*r,h])
  }
  for(let i=0;i<n;i++){const e=base+i*2;this.i.push(e,e+1,e+3,e,e+3,e+2)}
 }
 // 水平の輪。r0,r1,y は関数でもよい
 ring(k,c,o,r0,r1,a0,a1,y,{step=4,up=1}={}){
  const n=Math.max(1,Math.ceil(Math.abs(a1-a0)/step)),f=v=>typeof v==='function'?v:()=>v,p=f(r0),q=f(r1),h=f(y)
  const col=typeof c==='number'?rgb(c):c,base=this.k.length
  for(let i=0;i<=n;i++){
   const a=a0+(a1-a0)*i/n,w=a*Math.PI/180,x=Math.cos(w),z=Math.sin(w),l=h(a)
   for(const r of [p(a),q(a)])this.vertex(k,col,[o.x+x*r,l,o.z+z*r],[0,up,0],[o.x+x*r,o.z+z*r])
  }
  for(let i=0;i<n;i++){const e=base+i*2;this.i.push(e,e+1,e+3,e,e+3,e+2)}
 }
 wallRing(k,c,o,r0,r1,a0,a1,y0,y1,opt={}){
  this.arc(k,c,o,r1,a0,a1,y0,y1,{...opt,out:1});this.arc(k,c,o,r0,a0,a1,y0,y1,{...opt,out:-1})
  this.ring(opt.cap??k,opt.capColor??c,o,r0,r1,a0,a1,y1,opt)
  const f=v=>typeof v==='function'?v:()=>v
  for(const a of [a0,a1]){const w=a*Math.PI/180,x=Math.cos(w),z=Math.sin(w),q=(r,y)=>[o.x+x*r,y,o.z+z*r];this.face(k,c,[q(r0,f(y0)(a)),q(r1,f(y0)(a)),q(r1,f(y1)(a)),q(r0,f(y1)(a))])}
 }
 // 円形の図版。中心、法線(水平方向の角)、上向きの傾き、半径
 disc(k,c,at,yaw,r,{rx=r,ry=r,pitch=0,uv,n=36,power=2,roll=0}={}){
  const R=[Math.cos(yaw),0,-Math.sin(yaw)],N=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],U=cross(N,R)
  const col=typeof c==='number'?rgb(c):c,base=this.k.length
  const [u0,v0,u1,v1]=uv||[0,0,1,1]
  this.vertex(k,col,at,N,[(u0+u1)/2,(v0+v1)/2])
  for(let i=0;i<=n;i++){
   const t=i/n*Math.PI*2,g=v=>Math.sign(v)*Math.abs(v)**(2/power),x0=g(Math.cos(t)),y0=g(Math.sin(t))
   const x=x0*Math.cos(roll)-y0*Math.sin(roll),y=x0*Math.sin(roll)+y0*Math.cos(roll)
   this.vertex(k,col,at.map((v,e)=>v+R[e]*x*rx+U[e]*y*ry),N,[(u0+u1)/2+x*(u1-u0)/2,(v0+v1)/2+y*(v1-v0)/2])
  }
  for(let i=1;i<=n;i++)this.i.push(base,base+i,base+i+1)
  return {R,N,U}
 }
 // 厚みのある丸い板。側面は合板
 plate(front,c,at,yaw,r,opt={}){
  const {rx=r,ry=r,thick=.03,pitch=0,n=36,power=2,roll=0,side=6,sideColor=0xd9b98c}=opt
  const {R,N,U}=this.disc(front,c,at,yaw,r,opt),g=v=>Math.sign(v)*Math.abs(v)**(2/power)
  const P=(i,d)=>{const t=i/n*Math.PI*2,x0=g(Math.cos(t)),y0=g(Math.sin(t)),x=x0*Math.cos(roll)-y0*Math.sin(roll),y=x0*Math.sin(roll)+y0*Math.cos(roll);return at.map((v,e)=>v+R[e]*x*rx+U[e]*y*ry-N[e]*d)}
  for(let i=0;i<n;i++)this.face(side,sideColor,[P(i,0),P(i+1,0),P(i+1,thick),P(i,thick)])
  const back=this.k.length;for(let i=0;i<n;i++)this.vertex(side,rgb(sideColor),P(i,thick),N.map(v=>-v),[i/n,0]);for(let i=2;i<n;i++)this.i.push(back,back+i,back+i-1)
 }
 lathe(k,c,x,y,z,prof,n=20,sx=1,sz=1){
  const col=typeof c==='number'?rgb(c):c,base=this.k.length,m=prof.length
  for(let i=0;i<=n;i++){
   const t=i/n*Math.PI*2,u=Math.cos(t),v=Math.sin(t)
   prof.forEach(([h,r],j)=>{
    const a=prof[Math.max(0,j-1)],b=prof[Math.min(m-1,j+1)],e=unit([b[0]-a[0],-(b[1]-a[1]),0])
    this.vertex(k,col,[x+u*r*sx,y+h,z+v*r*sz],[u*e[0],e[1],v*e[0]],[t*Math.max(r,.05),h])
   })
  }
  for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=base+i*m+j;this.i.push(a,a+1,a+m+1,a,a+m+1,a+m)}
 }
 blob(k,c,x,y,z,r,{sy=1,tint,n=14,m=10,bump}={}){
  const base=this.k.length,col=typeof c==='number'?rgb(c):c
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const t=i/n*Math.PI*2,f=j/m*Math.PI,d=[Math.cos(t)*Math.sin(f),-Math.cos(f),Math.sin(t)*Math.sin(f)],q=r*(bump?bump(d):1)
   this.vertex(k,tint?tint(d):col,[x+d[0]*q,y+d[1]*q*sy,z+d[2]*q],d,[i/n,j/m])
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=base+i*(m+1)+j;this.i.push(a,a+1,a+m+2,a,a+m+2,a+m+1)}
 }
 // 上から見た任意の多角形。pts は [x,z]
 poly(k,c,pts,y,up=1){
  const col=typeof c==='number'?rgb(c):c,base=this.k.length
  for(const [x,z]of pts)this.vertex(k,col,[x,y,z],[0,up,0],[x,z])
  for(const f of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[]))this.i.push(...f.map(i=>base+i))
 }
 // 折れ線に沿う角材。継ぎ目を共有して面を減らす
 rail(k,c,pts,w,h){
  const n=pts.length,R=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],r=unit(cross([0,1,0],sub(b,a))),t=unit(cross(sub(b,a),r));return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>p.map((e,j)=>e+r[j]*w*.5*u+t[j]*h*.5*v))})
  let l=0;for(let i=1;i<n;i++){const d=Math.hypot(...sub(pts[i],pts[i-1]));for(let j=0;j<4;j++){const q=(j+1)%4,s=j%2?h:w;this.face(k,c,[R[i-1][j],R[i][j],R[i][q],R[i-1][q]],[[l,0],[l+d,0],[l+d,s],[l,s]])}l+=d}
  this.face(k,c,R[0]);this.face(k,c,[...R[n-1]].reverse())
 }
 mesh(name,material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.t,2))
  g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
  g.setAttribute('kind',new T.Float32BufferAttribute(this.k,1))
  g.setIndex(this.k.length>65535?new T.Uint32BufferAttribute(this.i,1):new T.Uint16BufferAttribute(this.i,1))
  g.computeBoundingSphere()
  const m=new T.Mesh(g,material);m.name='C03 '+name;m.userData.group=17
  this.p=this.n=this.t=this.c=this.k=this.i=null
  return m
 }
}
// 植物。写真で種の特徴が読めるものだけを形で分ける
export function plants(kit,seed,density=1){
 const rnd=random(seed),tau=Math.PI*2
 const tone=(base,s=.2)=>{const q=1+(rnd()-.5)*2*s;return base.map((v,i)=>Math.min(1,v*q*(i===1?1:1+(rnd()-.5)*s)))}
 function leaf(at,yaw,rise,len,wid,c,bend=.35,shape=0){
  // 二つ折りの帯。輪郭は材質側で切り抜く。U.x=-1..1(尖った葉)、+4=丸葉、+8=小葉の房
  const f=[Math.cos(yaw),0,Math.sin(yaw)],s=unit([-f[2],shape===1?(rnd()-.5)*1.5:0,f[0]])
  strip([0,.5,1].map(t=>{const h=rise*t-bend*t*t,k=rise-2*bend*t,l=Math.hypot(1,k);return [[at[0]+f[0]*len*t,at[1]+len*h,at[2]+f[2]*len*t],[-f[0]*k/l,1/l,-f[2]*k/l],t]}),s,wid,c,shape)
 }
 function strip(rows,s,wid,c,shape){
  const base=kit.k.length
  for(const [p,n,t]of rows)for(const w of [-1,1])kit.vertex(7,c,[p[0]+s[0]*wid*.5*w,p[1]+s[1]*wid*.5*w,p[2]+s[2]*wid*.5*w],unit([n[0]-s[0]*w*.4,n[1],n[2]-s[2]*w*.4]),[w+shape*4,t])
  for(let i=0;i<rows.length-1;i++){const a=base+i*2;kit.i.push(a,a+1,a+3,a,a+3,a+2)}
 }
 // 下へ垂れる一筋。小葉の間隔は約5.5cm
 function vine(x,y,z,len,wid,c){
  const a=rnd()*tau,s=[Math.cos(a),0,Math.sin(a)],n=[-s[2],.25,s[0]],m=(rnd()-.5)*.16,cells=Math.max(3,Math.round(len/.055))
  strip([0,.5,1].map(t=>[[x+n[0]*m*Math.sin(t*2.6),y-len*t,z+n[2]*m*Math.sin(t*2.6)],n,t*cells]),s,wid,c,2)
 }
 return {
  // 細葉の株(オリヅルラン、シダ)
  tuft(x,y,z,r,h,base=[.3,.47,.16],n=22){
   for(let i=0,m=Math.round(n*density);i<m;i++){const a=rnd()*tau,l=r*(.55+rnd()*.6);leaf([x+(rnd()-.5)*r*.35,y,z+(rnd()-.5)*r*.35],a,(h/r)*(1.2+rnd()*.7),l,.022+rnd()*.03+r*.045,tone(base,.28),(h/r)*(.9+rnd()*.9)+.3)}
  },
  // 大きな丸葉の木(カシワバゴムノキ)
  fig(x,y,z,h,base=[.25,.46,.13],n=30){n*=1.6
   const stems=2+Math.floor(rnd()*2)
   for(let s=0;s<stems;s++){
    const a=rnd()*tau,top=[x+Math.cos(a)*h*.17,y+h*(.8+rnd()*.2),z+Math.sin(a)*h*.17]
    kit.rod(1,0x6b5138,[x,y,z],top,.014,.008,5)
    for(let i=0,m=Math.round(n*density/stems);i<m;i++){const t=.32+.68*Math.pow(rnd(),.7),b=rnd()*tau,l=h*.085+rnd()*.1+.06;leaf([x+(top[0]-x)*t,y+(top[1]-y)*t,z+(top[2]-z)*t],b,.35+rnd()*1.1,l*1.3,l*.95,tone(base,.25),.45,1)}
   }
  },
  // 扇形の掌状葉(シュロの仲間)
  palm(x,y,z,h,base=[.28,.5,.17],fronds=11){
   kit.rod(1,0x55452f,[x,y,z],[x,y+h*.45,z],.04,.03,6)
   for(let i=0,m=Math.max(5,Math.round(fronds*density));i<m;i++){
    const a=i/m*tau+rnd()*.5,l=h*(.35+rnd()*.2),e=[x+Math.cos(a)*l*.6,y+h*(.55+rnd()*.35),z+Math.sin(a)*l*.6]
    kit.rod(0,tone(base,.1),[x,y+h*.4,z],e,.009,.006,3)
    for(let j=-5;j<=5;j++)leaf(e,a+j*.27,.35-.05*Math.abs(j)+rnd()*.12,l*.72,.035+.012*h,tone(base,.2),.62)
   }
  },
  // 羽状葉(ケンチャヤシ)
  frond(x,y,z,h,base=[.18,.38,.15],n=7){
   for(let i=0,m=Math.max(4,Math.round(n*density));i<m;i++){
    const a=i/m*tau+rnd(),L=h*(.7+rnd()*.35),P=t=>[x+Math.cos(a)*L*.62*t,y+L*(1.32*t-.62*t*t),z+Math.sin(a)*L*.62*t]
    for(let j=1;j<=9;j++){const t=.28+.72*j/9;for(const s of [-1,1])leaf(P(t),a+s*(1.05-.35*t),.12,L*.27*(1.15-.6*Math.abs(t-.55)),.034,tone(base,.22),.75)}
    for(let j=0;j<3;j++)kit.rod(0,base,P(j/3),P((j+1)/3),.008,.006,3)
   }
  },
  // 大きな長葉(ストレリチア)
  broad(x,y,z,h,base=[.16,.36,.14],n=9){for(let i=0,m=Math.max(4,Math.round(n*density));i<m;i++){const a=rnd()*tau,b=[x+Math.cos(a)*h*.1,y+h*(.25+rnd()*.35),z+Math.sin(a)*h*.1];kit.rod(0,base,[x,y,z],b,.011,.008,4);leaf(b,a,1.35+rnd()*.7,h*.55,h*.22,tone(base,.2),.8,1)}},
  // 垂れる蔓と天井の植栽
  hang(x,y,z,len,base=[.3,.46,.15],n=10){
   for(let i=0,m=Math.max(3,Math.round(n*density));i<m;i++)vine(x+(rnd()-.5)*.22,y+rnd()*.05,z+(rnd()-.5)*.22,len*(.35+.65*rnd()),.10+rnd()*.07,tone(base,.34))
  },
  // 土を覆う丸葉
  cover(x,y,z,r,base=[.24,.42,.15],n=5){for(let i=0,m=Math.max(2,Math.round(n*density));i<m;i++)leaf([x+(rnd()-.5)*r,y+rnd()*.07,z+(rnd()-.5)*r],rnd()*tau,.5+rnd()*.7,.13+rnd()*.08,.10+rnd()*.05,tone(base,.3),.6,1)},
  // 傘状に小葉が開く細い木(カポック)
  umbrella(x,y,z,h,base=[.17,.33,.12],n=9){
   for(let i=0;i<n;i++){
    const a=i/n*tau*2.4+rnd()*.6,t=.5+.5*(i+1)/n,l=h*(.10+.17*rnd()),e=[x+Math.cos(a)*l,y+h*t,z+Math.sin(a)*l]
    kit.rod(1,0x5d4a34,[x,y+h*(t-.2),z],e,.008,.006,3)
    for(let j=0,m=Math.max(6,Math.round(9*density));j<m;j++)leaf(e,j/m*tau+rnd()*.3,.18+rnd()*.12,.20+rnd()*.07,.062,tone(base,.22),.75)
   }
   kit.rod(1,0x5d4a34,[x,y,z],[x,y+h*.95,z],.02,.009,5)
  },
  aloe(x,y,z,h){for(let i=0;i<14;i++){const a=i/14*tau*2.6;leaf([x,y,z],a,1.1+rnd()*1.2,h*(.7+rnd()*.3),h*.14,tone([.42,.58,.45],.12),.6)}},
  rnd,tone
 }
}
// 飲食の椅子。座面から曲木の背と肘が一続きになる木の椅子。high=カウンター用
export function armchair(kit,x,y,z,yaw,{high=false,lite=false,c=0xc78a4e}={}){
 const f=[Math.cos(yaw),Math.sin(yaw)],q=(u,v,h)=>[x+f[0]*u-f[1]*v,y+h,z+f[1]*u+f[0]*v]
 const seat=high?.68:.43,arm=seat+(high?.17:.22),back=seat+(high?.25:.33),n=lite?3:4,s=high?.93:1
 kit.box(1,c,...q(.01,0,seat-.035),.44*s,.035,.46*s,-yaw)
 for(const v of [-1,1]){kit.rod(1,c,q(.24*s,v*.25*s,0),q(.19*s,v*.265*s,arm),.017,.019,n);kit.rod(1,c,q(-.24*s,v*.23*s,0),q(-.20*s,v*.205*s,back-.03),.018,.016,n)}
 const line=[[.23,-.265,arm],[.02,-.275,arm+.005],[-.15,-.235,(arm+back)/2+.02],[-.235,-.11,back],[-.235,.11,back],[-.15,.235,(arm+back)/2+.02],[.02,.275,arm+.005],[.23,.265,arm]]
 kit.rail(1,c,(lite?line.filter((_,i)=>i!==1&&i!==6):line).map(([u,v,h])=>q(u*s,v*s,h)),.045,high?.035:.05)
 if(high){for(const v of [-1,1])kit.beam(1,c,q(.23,v*.235,.24),q(-.225,v*.215,.24),.025,.03);kit.beam(0,0x17181b,q(.23,-.235,.27),q(.23,.235,.27),.018,.022)}
}
// 板を並べた両掛けの長椅子。背は低い端からゆるく立ち上がり、奥の端の手前で最も高い
export function ribBench(kit,line,y,{pitch=.062,c=0xd9a565,peak=1.02}={}){
 const len=[0];for(let i=1;i<line.length;i++)len.push(len[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
 const L=len.at(-1),at=s=>{let i=1;while(i<line.length-1&&s>len[i])i++;const a=line[i-1],b=line[i],t=(s-len[i-1])/(len[i]-len[i-1]);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
 const dir=s=>{const a=at(Math.max(0,s-.25)),b=at(Math.min(L,s+.25)),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 const outline=s=>{const k=s/L,t=Math.max(0,k<.8?(k-.06)/.74:1-(k-.8)*2.6),h=.455+(peak-.455)*t*t*(3-2*t);return [[-.35,.12],[-.36,.41],[-.13,.44],[-.045,h-.03],[0,h],[.045,h-.03],[.13,.44],[.36,.41],[.35,.12]]}
 const place=(s,pts,o=0)=>{const p=at(s),d=dir(s);return pts.map(([w,h])=>[p[0]-d[1]*w+d[0]*o,y+h,p[1]+d[0]*w+d[1]*o])}
 const n=Math.round(L/pitch),w=pitch*.29
 for(let i=0;i<=n;i++){
  const end=i===0||i===n,s=Math.min(L-.05,Math.max(.05,i/n*L)),o=outline(s),a=place(s,o,-(end?.05:w)),b=place(s,o,end?.05:w)
  for(let j=1;j<o.length;j++)kit.face(1,c,[a[j-1],a[j],b[j],b[j-1]])
  for(const e of [a,b]){kit.face(1,c,[e[0],e[1],e[7],e[8]]);kit.face(1,c,[e[1],e[2],e[6],e[7]]);kit.face(1,c,[e[2],e[3],e[4],e[5],e[6]])}
 }
 // 座面の隙間から見える下地
 const m=Math.max(2,Math.ceil(L/.4)),core=[[-.33,.13],[-.33,.385],[.33,.385],[.33,.13]]
 for(let i=0;i<m;i++){const a=place(i/m*L,core),b=place((i+1)/m*L,core);for(let j=1;j<4;j++)kit.face(0,0x4a321f,[a[j-1],b[j-1],b[j],a[j]])}
 kit.rail(0,0x1b1a19,Array.from({length:m+1},(_,i)=>{const p=at(.2+(L-.4)*i/m);return [p[0],y+.06,p[1]]}),.34,.12)
}
