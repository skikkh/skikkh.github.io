// E05 三菱未来館の館内と半地下。すべて館内座標 [u,y,v] で組み、書き込む時だけ会場座標へ移す。
import {F1,F2,PIT,world,local,bowl,egg,entry,stair,hex,slant,lift,theatre,turn,ramp,landing,seatPit,cubes,deckCubes,lamps,fans,along,lerp,bridgeLevel} from './hall-e05-plan.js'
// 仕上げ番号。シェーダーと同じ並び。
export const K={paint:0,panel:1,floor:2,pipe:3,soil:4,gravel:5,bag:6,wood:7,glow:8,wool:9,navy:10,steel:11,stud:12,tread:13,black:14,mirror:15,ceiling:16,light:17,up:18,down:19,concrete:20,seat:21,cloth:22,plank:23}
export const R={open:0,pit:1,stair:2,pre:3,lobby:4,lift:5,hall:6,show:7}
export function batch(){
 const P=[],N=[],C=[],U=[],I=[]
 function vertex(p,n,c,k,r){
  const [x,z]=world(p[0],p[2]),[ox,oz]=world(0,0),[nx,nz]=world(n[0],n[2])
  P.push(x,p[1],z);N.push(nx-ox,n[1],nz-oz);C.push(...c);U.push(k,r)
  return P.length/3-1
 }
 function normal(a,b,c){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],p=c[0]-a[0],q=c[1]-a[1],r=c[2]-a[2]
  const n=[y*r-z*q,z*p-x*r,x*q-y*p],l=Math.hypot(...n)||1
  return n.map(v=>v/l)
 }
 const api={P,N,C,U,I,vertex,
  face(points,k,r,c=[1,1,1],n){
   n??=normal(points[0],points[1],points[2])
   const at=points.map(p=>vertex(p,n,c,k,r))
   for(let i=2;i<at.length;i++)I.push(at[0],at[i-1],at[i])
  },
  // 帯の途中で向きが変わる面
  strip(rows,k,r,color){
   const w=rows[0].length,base=P.length/3
   for(let j=0;j<rows.length;j++)for(let i=0;i<w;i++){
    const a=rows[j][Math.max(0,i-1)],b=rows[j][Math.min(w-1,i+1)],c=rows[Math.max(0,j-1)][i],d=rows[Math.min(rows.length-1,j+1)][i]
    const n=normal([0,0,0],b.map((v,q)=>v-a[q]),d.map((v,q)=>v-c[q]))
    vertex(rows[j][i],n,typeof color==='function'?color(i,j):color||[1,1,1],k,r)
   }
   for(let j=1;j<rows.length;j++)for(let i=1;i<w;i++){const q=base+j*w+i;I.push(q-w-1,q-w,q,q-w-1,q,q-1)}
  },
  // 向きの付いた直方体。中心、半幅（長手・高さ・奥行き）、長手の角度。
  box([u,y,v],[a,h,d],k,r,c,angle=0,skip=''){
   const s=Math.sin(angle),e=Math.cos(angle),q=(i,j,m)=>[u+i*a*e-m*d*s,y+j*h,v+i*a*s+m*d*e]
   const f=(t,...p)=>skip.includes(t)||api.face(p.map(o=>q(...o)),k,r,c)
   f('t',[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]);f('b',[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1])
   f('n',[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]);f('s',[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1])
   f('w',[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]);f('e',[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1])
  },
  // 二点を結ぶ角材
  beam(a,b,w,h,k,r,c){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),flat=Math.hypot(dx,dz)
   const s=flat<1e-4?[1,0,0]:[-dz/flat,0,dx/flat]
   const t=[(dy*s[2]-dz*s[1])/l,(dz*s[0]-dx*s[2])/l,(dx*s[1]-dy*s[0])/l]
   const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p.map((v,q)=>v+s[q]*i*w/2+t[q]*j*h/2))
   const A=ring(a),B=ring(b)
   for(let i=0;i<4;i++){const j=(i+1)%4;api.face([A[i],A[j],B[j],B[i]],k,r,c)}
   api.face(A,k,r,c);api.face([...B].reverse(),k,r,c)
  },
  tube(a,b,rad,k,r,c,sides=8){
   const d=b.map((v,q)=>v-a[q]),l=Math.hypot(...d),e=d.map(v=>v/l)
   const s0=Math.abs(e[1])>.9?[1,0,0]:[0,1,0]
   let s=[e[1]*s0[2]-e[2]*s0[1],e[2]*s0[0]-e[0]*s0[2],e[0]*s0[1]-e[1]*s0[0]];const m=Math.hypot(...s);s=s.map(v=>v/m)
   const t=[e[1]*s[2]-e[2]*s[1],e[2]*s[0]-e[0]*s[2],e[0]*s[1]-e[1]*s[0]]
   const base=P.length/3
   for(const p of [a,b])for(let i=0;i<sides;i++){
    const w=2*Math.PI*i/sides,n=s.map((v,q)=>v*Math.cos(w)+t[q]*Math.sin(w))
    vertex(p.map((v,q)=>v+n[q]*rad),n,c,k,r)
   }
   for(let i=0;i<sides;i++){const j=(i+1)%sides;I.push(base+i,base+j,base+sides+j,base+i,base+sides+j,base+sides+i)}
  },
  // 折れ線の床・天井
  plane(poly,y,k,r,c){
   const f=typeof y==='function'?y:()=>y
   api.face(poly.map(([u,v])=>[u,f(u,v),v]),k,r,c,typeof y==='function'?undefined:[0,1,0])
  },
  // 平面上の開口を残して壁を張る。holes は壁の始点からの [始,終,下,上]。
  wall(p,q,y0,y1,k,r,c,holes=[]){
   const l=Math.hypot(q[0]-p[0],q[1]-p[1]),top=typeof y1==='function'?y1:()=>y1
   const cut=[...new Set([0,l,...holes.flatMap(h=>[h[0],h[1]])])].filter(v=>v>=0&&v<=l).sort((a,b)=>a-b)
   const pt=(s,y)=>[lerp(p[0],q[0],s/l),y,lerp(p[1],q[1],s/l)]
   for(let i=1;i<cut.length;i++){
    const a=cut[i-1],b=cut[i],m=(a+b)/2,list=holes.filter(h=>h[0]<m&&h[1]>m).sort((x,y)=>x[2]-y[2])
    let low=y0
    for(const h of [...list,null]){
     const up=h?h[2]:null
     if(up===null)api.face([pt(a,low),pt(b,low),pt(b,top(b)),pt(a,top(a))],k,r,c)
     else{if(up>low+.001)api.face([pt(a,low),pt(b,low),pt(b,up),pt(a,up)],k,r,c);low=h[3]}
    }
   }
  },
  // 二枚の壁の間の見込み
  reveal(p,q,s0,s1,y0,y1,depth,k,r,c){
   const l=Math.hypot(q[0]-p[0],q[1]-p[1]),pt=(s,y,d)=>[lerp(p[0],q[0],s/l)+depth[0]*d,y,lerp(p[1],q[1],s/l)+depth[1]*d]
   for(const s of [s0,s1])api.face([pt(s,y0,0),pt(s,y0,1),pt(s,y1,1),pt(s,y1,0)],k,r,c)
   api.face([pt(s0,y1,0),pt(s0,y1,1),pt(s1,y1,1),pt(s1,y1,0)],k,r,c)
  }
 }
 return api
}
const grey=v=>[v,v,v]
const steel=[.075,.083,.095],galv=[.56,.58,.59],beige=[.52,.44,.31],rust=[.62,.27,.09],timber=[.62,.40,.20]
// 単管足場材を隙間なく並べた壁。外径48.6mm。下端は段に沿って変わる。
function pipes(b,p,q,low,high,room,sides=5,face=0){
 const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(l/.0492),angle=Math.atan2(q[1]-p[1],q[0]-p[0])
 for(let i=0;i<n;i++){
  const s=(i+.5)*l/n,u=p[0]+(q[0]-p[0])*s/l,v=p[1]+(q[1]-p[1])*s/l,y0=typeof low==='function'?low(u,v):low
  if(y0>=high-.02)continue
  const base=b.P.length/3,tone=.93+.07*((i*37%11)/10)
  for(const y of [y0,high])for(let j=0;j<=sides;j++){
   const w=angle+face+Math.PI*j/sides
   b.vertex([u+Math.cos(w)*.0243,y,v+Math.sin(w)*.0243],[Math.cos(w),0,Math.sin(w)],galv.map(c=>c*tone),K.pipe,room)
  }
  for(let j=0;j<sides;j++){const a=base+j,d=a+sides+1;b.I.push(a,a+1,d+1,a,d+1,d)}
 }
}
export function bankPoint(t,s){
 const c=Math.cos(t),d=Math.sin(t),a=c<0?egg.tail:egg.nose
 const u=lerp(egg.u+a*c,bowl.u+bowl.a*c,s),v=lerp(egg.b*d,bowl.b*d,s)
 return [u,PIT+.16+(0-PIT-.16)*(s*.93+.07*s*s),v]
}
const stairLine=u=>lerp(PIT,F1,(u-stair.u0)/(stair.u1-stair.u0))
function pit(b,mobile){
 const n=mobile?96:168
 // 真砂土の斜面。階段の下だけは面を下げて重なりを避ける。
 const rows=[]
 for(let j=0;j<=8;j++){
  const row=[]
  for(let i=0;i<=n;i++){
   const p=bankPoint(i/n*2*Math.PI,j/8),[x,z]=world(p[0],p[2])
   if(x>entry.x0-.1&&x<entry.x1+.1&&z<-15)p[1]-=.55
   row.push(p)
  }
  rows.push(row)
 }
 b.strip(rows,K.soil,R.pit,[.50,.43,.365])
 // 楕円の縁のコンクリート
 for(let i=0;i<n;i++){
  const e=(k,s)=>{const t=k/n*2*Math.PI;return [bowl.u+(bowl.a+s)*Math.cos(t),bowl.b*Math.sin(t)+s*Math.sin(t)]}
  const a=e(i,0),c=e(i+1,0),d=e(i+1,.16),f=e(i,.16),[x,z]=world(...a)
  if(x>entry.x0-.05&&x<entry.x1+.05&&z<-15)continue
  b.face([[a[0],.05,a[1]],[c[0],.05,c[1]],[d[0],.05,d[1]],[f[0],.05,f[1]]],K.concrete,R.open,grey(.5),[0,1,0])
  b.face([[a[0],-.2,a[1]],[c[0],-.2,c[1]],[c[0],.05,c[1]],[a[0],.05,a[1]]],K.concrete,R.open,grey(.44))
 }
 // 底の研ぎ床、黒い砕石の帯、土のう。
 const ring=(d,i)=>{const t=i/n*2*Math.PI,c=Math.cos(t);return [egg.u+((c<0?egg.tail:egg.nose)-d)*c,(egg.b-d)*Math.sin(t)]}
 const crossing=(u,v)=>{const [x,z]=world(u,v);return x>entry.x0&&x<entry.x1&&z<-14}
 const floor=[];for(let i=0;i<n;i++)floor.push(ring(.92,i))
 for(let i=0;i<n;i++){
  const a=floor[i],c=floor[(i+1)%n]
  b.face([[egg.u,PIT,0],[a[0],PIT,a[1]],[c[0],PIT,c[1]]],K.floor,R.pit,grey(.43),[0,1,0])
  const d=ring(0,i),e=ring(0,i+1)
  const grate=crossing((a[0]+d[0])/2,(a[1]+d[1])/2)
  b.face([[a[0],PIT-.005,a[1]],[c[0],PIT-.005,c[1]],[e[0],PIT-.005,e[1]],[d[0],PIT-.005,d[1]]],grate?K.steel:K.gravel,R.pit,grate?grey(.2):grey(.16),[0,1,0])
 }
 const bags=mobile?88:150
 for(let i=0;i<bags;i++)for(let level=0;level<2;level++){
  const t=(i+level*.5)/bags*2*Math.PI,c=Math.cos(t),u=egg.u+((c<0?egg.tail:egg.nose)+.1-level*-.1)*c,v=(egg.b+.1+level*.1)*Math.sin(t)
  if(crossing(u,v))continue
  const g=Math.atan2((egg.b)*Math.cos(t),-(c<0?egg.tail:egg.nose)*Math.sin(t)),w=78/bags*.51
  const seg=[]
  for(let j=0;j<=3;j++)seg.push(Array.from({length:7},(_,k)=>{
   const f=(k/6*2-1),q=Math.PI*j/3,m=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(f),3.4)))
   const a=f*w*1.04,o=Math.cos(q)*.19*(.35+.65*m)
   return [u+a*Math.cos(g)-o*Math.sin(g),PIT+level*.13+Math.sin(q)*.155*(.25+.75*m),v+a*Math.sin(g)+o*Math.cos(g)]
  }))
  b.strip(seg,K.bag,R.pit,grey(.68+.1*((i*29+level*7)%9)/9))
 }
 // 台形フレームを受けるコンクリートの塊と、奥の細い柱
 for(const v of [-14.65,14.7])b.box([33.5,-.9,v],[3,1.7,1.85],K.concrete,R.pit,grey(.5))
 for(const v of [-6.1,6])b.box([52.8,-.35,v],[.22,1.75,.22],K.steel,R.pit,steel)
 // 階段下は黒い砕石
 b.face([[12.7,PIT+.012,-1.6],[19.95,PIT+.012,-1.6],[19.95,PIT+.012,1.6],[12.7,PIT+.012,1.6]],K.gravel,R.pit,grey(.13),[0,1,0])
 // 縦型の投光器、扇風機、木箱
 for(const [u,v] of lamps){
  b.box([u,PIT+.88,v],[.05,.62,.05],K.glow,R.pit,[1.45,1.47,1.43]);b.box([u,PIT+.06,v],[.17,.05,.17],K.steel,R.pit,steel)
  b.beam([u,PIT+.1,v],[u,PIT+1.56,v+.06],.025,.025,K.steel,R.pit,steel)
 }
 for(const [u,v] of fans){
  const y=PIT+1.28
  for(let i=0;i<3;i++){const w=i*2.094;b.tube([u,PIT+.95,v],[u+.3*Math.cos(w),PIT+.01,v+.3*Math.sin(w)],.014,K.steel,R.pit,grey(.35),5)}
  b.tube([u,PIT+.95,v],[u,y,v],.02,K.steel,R.pit,grey(.3),6)
  const s=v>0?-1:1
  for(const r of [.23,.16,.08])for(let i=0;i<14;i++){const a=i/14*6.2832,c=(i+1)/14*6.2832
   for(const d of [.05,.15])b.beam([u+r*Math.cos(a),y+r*Math.sin(a),v+s*d],[u+r*Math.cos(c),y+r*Math.sin(c),v+s*d],.008,.008,K.steel,R.pit,grey(.4))}
  for(let i=0;i<3;i++){const a=i*2.094;b.face([[u,y,v+s*.1],[u+.21*Math.cos(a),y+.21*Math.sin(a),v+s*.07],[u+.21*Math.cos(a+.9),y+.21*Math.sin(a+.9),v+s*.13]],K.paint,R.pit,[.63,.13,.035])}
  b.box([u,y,v+s*.24],[.07,.07,.08],K.steel,R.pit,steel)
 }
 for(const [u,v,a] of cubes)b.box([u,PIT+.225,v],[.225,.225,.225],K.wood,R.pit,timber,a)
 // 消火栓の黒い箱
 b.box([26.6,PIT+.72,9.3],[.36,.72,.17],K.steel,R.pit,grey(.045));b.tube([26.6,PIT+1.13,9.12],[26.6,PIT+1.13,9.1],.06,K.paint,R.pit,[.75,.03,.02],14)
 // 斜面を上がる黒い階段。上端はすり鉢の縁（空中写真の (526.4,3.25)）。元は2.7m先まで伸び、上の3段が地面に潜っていた。下端は底の縁。段は斜面の面より上に出す。
 const A=[19.63,PIT+.25,9.21],B=[18.217,.07,15.279],steps=19
 for(let i=0;i<steps;i++){const t=(i+.5)/steps;b.box([lerp(A[0],B[0],t),lerp(A[1],B[1],t),lerp(A[2],B[2],t)],[.7,.02,.17],K.steel,R.pit,grey(.07),Math.atan2(B[2]-A[2],B[0]-A[0])-Math.PI/2)}
 for(const s of [-.74,.74])b.beam([A[0]+s,A[1]-.08,A[2]+s*.42],[B[0]+s,B[1]-.08,B[2]+s*.42],.05,.2,K.steel,R.pit,steel)
}
function entrance(b){
 // 世界のZ軸に平行な幅広の階段。段鼻に木。
 const L=(x,y,z)=>{const [u,v]=local(x,z);return [u,y,v]}
 const {x0,x1,top,foot,steps,level}=entry,run=(foot-top)/steps,rise=(level-PIT)/steps
 const quad=(k,c,...p)=>b.face(p.map(q=>L(...q)),k,R.pit,c)
 quad(K.concrete,grey(.5),[x0,level+.018,top-1.1],[x1,level+.018,top-1.1],[x1,level+.018,top],[x0,level+.018,top])
 for(let i=0;i<steps;i++){
  const y=level-rise*i,z=top+run*i,h=y-rise
  quad(K.concrete,grey(.42),[x0,h,z],[x1,h,z],[x1,y,z],[x0,y,z])
  if(i<steps-1)quad(K.concrete,grey(.51),[x0,h,z],[x1,h,z],[x1,h,z+run],[x0,h,z+run])
  quad(K.wood,[.46,.24,.1],[x0+.03,y+.004,z-.045],[x1-.03,y+.004,z-.045],[x1-.03,y+.004,z+.006],[x0+.03,y+.004,z+.006])
 }
 quad(K.steel,grey(.2),[x0,PIT+.004,foot-run],[x1,PIT+.004,foot-run],[x1,PIT+.004,foot+2.3],[x0,PIT+.004,foot+2.3])
 for(const x of [x0-.09,x1+.09]){
  const lo=-.45
  for(const d of [-.09,.09])quad(K.concrete,grey(.47),[x+d,lo,top-.9],[x+d,PIT-.1,foot+.2],[x+d,PIT+.2,foot+.2],[x+d,level+.2,top-.9])
  quad(K.concrete,grey(.52),[x-.09,level+.2,top-.9],[x+.09,level+.2,top-.9],[x+.09,PIT+.2,foot+.2],[x-.09,PIT+.2,foot+.2])
  // 白い単管の手すり
  for(let i=0;i<=5;i++){const t=i/5,z=lerp(top-.75,foot,t),y=lerp(level+.2,PIT+.2,t);b.tube(L(x,y,z),L(x,y+.95,z),.024,K.pipe,R.open,grey(.72),6)}
  for(const h of [.95,.5])b.tube(L(x,level+.2+h,top-.75),L(x,PIT+.2+h,foot),.021,K.pipe,R.open,grey(.72),6)
 }
}
function mainStair(b){
 const {u0,u1,half,outer,risers}=stair,rise=(F1-PIT)/risers,run=(u1-u0)/(risers-1)
 for(let i=0;i<risers;i++){
  const u=u0+i*run,y=PIT+rise*(i+1)
  b.face([[u,y-rise,-half],[u,y-rise,half],[u,y,half],[u,y,-half]],K.tread,R.stair,grey(.47))
  if(i<risers-1){
   b.face([[u-.025,y,-half],[u+run,y,-half],[u+run,y,half],[u-.025,y,half]],K.tread,R.stair,grey(.55),[0,1,0])
   b.face([[u+.02,y+.002,-half+.12],[u+.06,y+.002,-half+.12],[u+.06,y+.002,half-.12],[u+.02,y+.002,half-.12]],K.paint,R.stair,grey(.04),[0,1,0])
  }
 }
 const soffit=u=>stairLine(u)-.36
 for(let i=0;i<9;i++){const a=u0+.7+i*(u1-u0-.7)/9,c=u0+.7+(i+1)*(u1-u0-.7)/9
  b.face([[a,soffit(a),-outer],[c,soffit(c),-outer],[c,soffit(c),outer],[a,soffit(a),outer]],K.steel,R.pit,steel)
  b.box([c,soffit(c)-.05,0],[.03,.06,outer],K.steel,R.pit,steel)}
 const ceiling=F1+3,low=u=>Math.max(PIT,stairLine(u)-1.05)
 for(const s of [-1,1]){
  // 踊り場までは室内側、外周は床版下まで。外側の下端は写真どおり一本ずつ段状に上がる。
  pipes(b,[u0,s*half],[18.95,s*half],u=>stairLine(u)-.12,ceiling,R.stair,5,s>0?Math.PI:0)
  pipes(b,[u0,s*outer],[u1+.3,s*outer],low,F1-.17,R.pit,5,s>0?0:Math.PI)
  pipes(b,[u0,s*half],[u0,s*outer],PIT,F1-.17,R.pit,5,s>0?0:Math.PI)
  pipes(b,[16.4,s*outer],[18.95,s*outer],F1,ceiling,R.pre,5,s>0?0:Math.PI)
  pipes(b,[18.95,s*half],[18.95,s*outer],F1,ceiling,R.pre,5,s>0?-Math.PI:0)
  const rail=u=>stairLine(u)+.86,v=s*(half-.07)
  b.tube([u0-.12,rail(u0),v],[18.9,rail(18.9),v],.021,K.pipe,R.stair,grey(.42),8)
  b.tube([u0-.12,rail(u0),v],[u0-.12,rail(u0),s*(outer+.05)],.021,K.pipe,R.pit,grey(.42),8)
  for(let i=0;i<6;i++){const u=lerp(u0+.4,18.6,i/5);b.tube([u,rail(u)-.02,v],[u,rail(u)-.09,s*half],.009,K.steel,R.stair,grey(.3),5)}
  // 上り口の両側の低い手すり
  b.tube([18.98,F1+1.02,s*(half+.1)],[19.9,F1+1.02,s*(half+.1)],.021,K.pipe,R.pre,grey(.5),8)
  for(const u of [19.35,19.88])b.tube([u,F1,s*(half+.1)],[u,F1+1.02,s*(half+.1)],.018,K.pipe,R.pre,grey(.5),6)
  b.face([[18.95,F1,s*(half+.1)],[19.9,F1,s*(half+.1)],[19.9,F1+.95,s*(half+.1)],[18.95,F1+.95,s*(half+.1)]],K.steel,R.pre,grey(.1))
 }
}
function slabs(b){
 const t=.17,edge=(p,y0,y1,r)=>{for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length];b.face([[a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],y1,c[1]],[a[0],y1,a[1]]],K.concrete,r,grey(.42))}}
 const slab=(p,y,k,r,c,under=R.pit,uk=K.steel)=>{b.plane(p,y,k,r,c);b.plane(p,y-t,uk,under,uk===K.concrete?grey(.33):steel);edge(p,y-t,y,r)}
 // 一階。階段の吹き抜けと、通路の外側の三角形の吹き抜けを残す。
 const deck=[[.1,0],[13.55,-6.85],[13.55,6.85]]
 // 三角形の床から沈んだ座席を抜く
 const [A,B,C]=seatPit,[p,q,r]=deck
 for(const [a,c,d,e] of [[p,q,B,A],[q,r,C,B],[r,p,A,C]])b.face([[a[0],F1,a[1]],[c[0],F1,c[1]],[d[0],F1,d[1]],[e[0],F1,e[1]]],K.concrete,R.open,grey(.52),[0,1,0])
 b.plane(deck,F1-t-.02,K.concrete,R.pit,grey(.30));edge(deck,F1-t-.02,F1,R.open)
 const y0=F1-.44,orange=[.80,.27,.055]
 b.plane(seatPit,y0,K.paint,R.open,orange)
 for(let i=0;i<3;i++){const a=seatPit[i],c=seatPit[(i+1)%3];b.face([[a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],F1+.004,c[1]],[a[0],F1+.004,a[1]]],K.paint,R.open,orange)
  if(i!==1)b.beam([a[0]+.03,F1-.03,a[1]*.985],[c[0]+(i?.03:-.03),F1-.03,c[1]*.985],.025,.02,K.glow,R.open,[1.9,.78,.2])}
 b.plane(seatPit,y0-.12,K.concrete,R.pit,grey(.3))
 // 背もたれの段
 b.box([9.27,F1-.22,0],[.17,.22,2.9],K.paint,R.open,[.74,.24,.05])
 // 本体一階の床。階段の開口を避けて四枚。
 const hole=[12.75,19.72,-stair.outer,stair.outer]
 for(const f of [[13.55,54.05,-6.6,hole[2]],[13.55,54.05,hole[3],6.6],[hole[1],54.05,hole[2],hole[3]]])
  slab([[f[0],f[2]],[f[1],f[2]],[f[1],f[3]],[f[0],f[3]]],F1,K.light,R.pre,grey(.55))
 const strip=[[13.55,-6.6],[19.6,-9.7],[48.1,-9.7],[53.9,-6.6]],south=[[13.55,6.6],[19.6,9.7],[48.1,9.7],[53.9,6.6]]
 slab(strip,F1+.006,K.floor,R.hall,grey(.42));slab(south,F1+.006,K.floor,R.hall,grey(.42))
 // 二階。中央の吹き抜けはエスカレーターの寸法。
 const two=(u0,u1,v0,v1,k,room,c)=>{const p=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];b.plane(p,F2,k,room,c);b.plane(p,F2-.45,K.black,u0>29&&u1<39?R.lift:R.pre,grey(.03));edge(p,F2-.45,F2,room)}
 two(13.75,28.95,-6.4,6.4,K.black,R.show,grey(.05));two(38.4,53.8,-6.4,6.4,K.black,R.show,grey(.05))
 two(28.95,31.65,-6.6,6.6,K.floor,R.lobby,grey(.2));two(35.7,38.4,-6.6,6.6,K.floor,R.lobby,grey(.2))
 two(31.65,35.7,-6.6,-3.7,K.floor,R.lift,grey(.25));two(31.65,35.7,3.7,6.6,K.floor,R.lift,grey(.25))
 b.plane(strip,F2,K.floor,R.hall,grey(.40));b.plane(strip,F2-.45,K.steel,R.hall,steel);edge(strip,F2-.45,F2,R.hall)
 // 既存のテラス床の継ぎ目を覆う、本体側の歩行面
 b.plane([[27.4,6.6],[41.6,6.6],[41.6,9.6],[27.4,9.6]],F2+.012,K.floor,R.hall,grey(.43))
}
function frame(b){
 // 半地下の天井。長手2列と両脇の深い桁、直交する梁、折板。
 const y=F1-.19
 for(const v of [-1.95,1.95])b.box([36.4,y-.19,v],[16.3,.17,.15],K.steel,R.pit,steel)
 for(const v of [-6.55,6.55])b.box([31.5,y-.52,v],[24,.5,.16],K.steel,R.pit,steel)
 for(let u=20.6;u<54;u+=4.7)b.box([u,y-.19,0],[.13,.17,6.5],K.steel,R.pit,steel)
 for(let u=21;u<53;u+=.3)for(const s of [-1,1])b.beam([u,y-.02,s*2.1],[u,y-.02,s*6.4],.07,.05,K.stud,R.pit,grey(.32))
 for(const s of [-1,1]){
  for(let u=16;u<53;u+=4.15){const end=Math.min(9.6,(.5112*Math.min(u,67.1-u))-.3);if(end>7)b.beam([u,y-.17,s*6.6],[u,y-.17,s*end],.12,.3,K.steel,R.pit,steel)}
  b.beam([19.7,y-.17,s*9.62],[48,y-.17,s*9.62],.14,.32,K.steel,R.pit,steel)
  // 先端の床を支える桁
  b.beam([13.6,y-.3,s*6.2],[2.6,y-.3,s*.55],.16,.56,K.steel,R.pit,steel)
 }
 // 台形フレームの斜材。塊から本体の上部へ寄りかかる。
 for(const s of [-1,1])for(const u of [31.4,35.6]){
  b.beam([u,.74,s*13.9],[u,F2-.3,s*9.86],.34,.38,K.steel,R.hall,steel)
  b.beam([u,.74,s*14.6],[u-(u<33?5:-5),F1+3.6,s*9.75],.26,.3,K.steel,R.hall,steel)
 }
 for(const s of [-1,1])for(let u=21.5;u<47;u+=6.2)b.beam([u,F1-.2,s*9.72],[u,F2+3,s*9.72],.18,.18,K.steel,R.hall,steel)
}
function preshow(b){
 const top=F1+3,door=slant.door
 b.plane(hex,top,K.ceiling,R.pre,grey(.82))
 const [A,B,C,D,E,F,G,H]=hex
 // 三方は暗い鏡。右奥は単管の壁、扉、鏡の順。
 b.wall(A,B,F1,top,K.mirror,R.pre,grey(.07));b.wall(B,C,F1,top,K.mirror,R.pre,grey(.07));b.wall(C,D,F1,top,K.mirror,R.pre,grey(.07))
 b.wall(F,G,F1,top,K.mirror,R.pre,grey(.07));b.wall(G,H,F1,top,K.mirror,R.pre,grey(.07))
 const W=s=>along(s,0)
 pipes(b,W(.05),W(door[0]-.18),F1,top,R.pre,5,0)
 b.wall(W(0),W(door[0]-.12),F1,top,K.black,R.pre,grey(.03))
 b.wall(W(door[0]-.14),W(door[0]),F1,top,K.paint,R.pre,grey(.78));b.wall(W(door[1]),W(door[1]+.42),F1,top,K.paint,R.pre,grey(.78))
 b.wall(W(door[0]),W(door[1]),F1+2.35,top,K.paint,R.pre,grey(.78));b.wall(W(door[1]+.42),F,F1,top,K.mirror,R.pre,grey(.07))
 b.reveal(W(door[0]),W(door[1]),0,door[1]-door[0],F1,F1+2.35,[slant.n[0]*.3,slant.n[1]*.3],K.black,R.pre,grey(.04))
 // 天井際の間接照明
 for(const [p,q] of [[A,B],[B,C],[C,D],[D,E],[E,F],[F,G],[G,H]]){
  const m=[23.2,0],f=([u,v])=>[lerp(u,m[0],.035),top-.05,lerp(v,m[1],.035)];b.beam(f(p),f(q),.05,.03,K.glow,R.pre,[1.5,1.52,1.55])
 }
 // 正面の映像面の枠と、その下の黒い台
 b.wall([29.9,-3.05],[29.9,3],F1,top,K.black,R.pre,grey(.025))
 b.box([29.72,F1+.41,0],[.12,.41,2.75],K.black,R.pre,grey(.03));b.box([29.84,F1+1.78,0],[.04,1,2.72],K.black,R.pre,grey(.015))
 // 上り口側の壁
 for(const s of [-1,1])b.wall([16.4,s*stair.outer],[16.4,s*2.98],F1,top,K.mirror,R.pre,grey(.07))
 b.wall([13.6,-stair.outer],[13.6,stair.outer],F1-.17,top,K.black,R.stair,grey(.05))
 b.plane([[12.75,-1.65],[19,-1.65],[19,1.65],[12.75,1.65]],top+.001,K.paint,R.stair,grey(.7))
}
function lobby(b){
 const top=F1+2.95,n=slant.n,o=(s,d)=>along(s,d)
 b.wall(o(-.35,.16),o(slant.door[0],.16),F1,top,K.black,R.lobby,grey(.045));b.wall(o(slant.door[1],.16),o(7,.16),F1,top,K.black,R.lobby,grey(.045))
 b.wall(o(slant.door[0],.16),o(slant.door[1],.16),F1+2.35,top,K.black,R.lobby,grey(.045))
 b.wall([24,6.4],[31.65,6.4],F1,top,K.black,R.lobby,[.19,.17,.145])
 b.wall([30.05,3.1],[31.65,3.1],F1,top,K.black,R.lobby,grey(.045))
 b.wall([31.65,-6.6],[31.65,6.6],F1,F2-.45,K.black,R.lobby,grey(.045),[[10.7,12.85,F1,F1+2.4]])
 b.plane([[24,6.45],[29.9,3],[31.7,3],[31.7,6.45]],top+.3,K.black,R.lobby,grey(.03))
 for(let u=24.4;u<31.6;u+=.3)b.beam([u,top,6.42],[u+.5,top,Math.max(3,3.2+(29.9-u-.5)*.556)],.045,.065,K.stud,R.lobby,grey(.55))
 for(const u of [27.05,28.75,30.45])b.box([u,F1+1.75,6.36],[.03,.85,.025],K.glow,R.lobby,[1.75,1.6,1.32])
 // 額装した乗り物の絵三点。写真の濃淡は印字側に描く。
 for(const u of [27.9,29.6,31.1])b.box([u,F1+1.55,6.375],[.47,.47,.02],K.steel,R.lobby,grey(.05))
}
function lifts(b,mobile){
 const x0=31.68,x1=35.67,top=12.6
 const walls=(u,h)=>b.wall([u,-6.6],[u,6.6],F1,top,K.navy,R.lift,[.026,.066,.115],h)
 walls(x0,[[10.7,12.85,F1,F1+2.4]]);walls(x1,[])
 b.wall([x0,-6.42],[x1,-6.42],F1,top,K.navy,R.lift,[.024,.058,.10],[[2.35,3.95,F1,F1+2.45],[.3,1.9,F2,F2+2.4]])
 b.wall([x0,6.42],[x1,6.42],F1,top,K.navy,R.lift,[.024,.058,.10],[[2.35,3.95,F2,F2+2.4]])
 b.plane([[x0,-6.6],[x1,-6.6],[x1,6.6],[x0,6.6]],top,K.black,R.lift,grey(.02))
 // 上り口の上に張った青い布。たるみと襞。
 const rows=[];for(let j=0;j<=10;j++){const row=[];for(let i=0;i<=14;i++){const s=i/14,t=j/10;row.push([lerp(x0+.02,x1-.02,s),11.7-1.55*Math.sin(Math.PI*t)-.5*Math.sin(Math.PI*s)+.05*Math.sin(i*2.7+j)*Math.sin(Math.PI*t),lerp(-6.2,-1.2,t)])}rows.push(row)}
 b.strip(rows,K.cloth,R.lift,[.05,.42,.68])
 for(const [u,dir,k] of [[lift.up,-1,K.up],[lift.down,1,K.down]]){
  const v=t=>-dir*lift.v+dir*2*lift.v*t,y=t=>lerp(F1,F2,t),n=22,h=lift.half
  // 踏段。勾配に沿う平行移動だけを頂点で動かし、端は櫛板と床の中へ入れる。
  for(let i=-1;i<n;i++){
   const a=i/n,c=(i+1)/n,q=F1+(F2-F1)*a,m=F1+(F2-F1)*c,va=-dir*lift.v+dir*2*lift.v*a,vc=-dir*lift.v+dir*2*lift.v*c
   b.face([[u-h,q-.02,va],[u+h,q-.02,va],[u+h,m-.02,va],[u-h,m-.02,va]],k,R.lift,grey(.16))
   b.face([[u-h,m-.02,va],[u+h,m-.02,va],[u+h,m-.02,vc],[u-h,m-.02,vc]],k,R.lift,grey(.24),[0,1,0])
  }
  for(const s of [-1,1]){
   const p=u+s*(h+.1)
   // 内側板、上縁の灯、黒いゴムの手すり
   const low=[v(0)-dir*1.05,F1],high=[v(1)+dir*1.05,F2]
   const path=[low,[v(0),F1],[v(1),F2],high]
   for(let i=1;i<4;i++){
    const [va,ya]=path[i-1],[vc,yc]=path[i]
    b.face([[p,ya-.3,va],[p,yc-.3,vc],[p,yc+.88,vc],[p,ya+.88,va]],K.navy,R.lift,[.035,.05,.062])
    b.beam([p,ya+.93,va],[p,yc+.93,vc],.075,.055,K.paint,R.lift,grey(.012))
    b.beam([p-s*.035,ya+.86,va],[p-s*.035,yc+.86,vc],.015,.014,K.glow,R.lift,[.34,.82,1.05])
   }
   for(const [e,f] of [[low,-dir],[high,dir]])for(let i=0;i<6;i++){const a=i*Math.PI/6,c=(i+1)*Math.PI/6,r=.31;b.beam([p,e[1]+.62+r*Math.cos(a),e[0]+f*r*Math.sin(a)],[p,e[1]+.62+r*Math.cos(c),e[0]+f*r*Math.sin(c)],.075,.055,K.paint,R.lift,grey(.012))}
  }
  for(const t of [0,1]){const w=v(t)+(t?dir:-dir)*.5;b.box([u,y(t)+.004,w],[h+.03,.004,.5],K.stud,R.lift,grey(.36));b.box([u,y(t)+.01,v(t)],[h,.004,.02],K.paint,R.lift,[.55,.47,.03])}
  // 勾配下の化粧板
  b.face([[u-h-.12,F1-.05,v(0)+dir*.7],[u+h+.12,F1-.05,v(0)+dir*.7],[u+h+.12,F2-.42,v(1)],[u-h-.12,F2-.42,v(1)]],K.black,R.lift,grey(.03))
 }
}
function passages(b){
 const top=F2+3.4
 // 本体の長手の壁。開口は平面図の位置、扉の高さは写真の人体との比。
 const n=[[20.2-17,0]],N=u=>u-13.55,y2=F2+2.4
 const north=[[N(17),N(20.15),F1,F1+2.75],[N(34.03),N(35.63),F1,F1+2.45],[N(29.5),N(31.3),F2,y2],[N(31.98),N(33.58),F2,y2],[N(36.1),N(38.15),F2,y2]]
 const south=[[N(29.5),N(31.3),F2,y2],[N(34.03),N(35.63),F2,y2],[N(36.1),N(38.15),F2,y2]]
 const roofN=s=>{const u=s+13.55;return u<33.65?9.99-.0895*(u-17.92)-.02:9.3}
 b.wall([13.55,-6.6],[54.05,-6.6],F1-.17,roofN,K.panel,R.hall,beige,north);b.wall([13.55,6.6],[54.05,6.6],F1-.17,F2-.45,K.panel,R.hall,beige)
 b.wall([13.55,6.625],[54.05,6.625],F2,9.4,K.panel,R.hall,beige,south)
 for(const h of north)b.reveal([13.55,-6.6],[54.05,-6.6],...h,[0,.2],K.black,R.hall,grey(.035))
 for(const h of south)b.reveal([13.55,6.625],[54.05,6.625],...h,[0,-.22],K.black,R.hall,grey(.035))
 // 両室の前の黒い通路
 for(const [a,c,list] of [[28.95,31.64,1],[35.71,38.4,2]]){
  const T1=[[5.2,6.65,F2,y2],[11.4,12.42,F2,y2]],T2=[[.78,1.8,F2,y2],[6.55,8,F2,y2]]
  b.wall([a,-6.6],[a,6.6],F2,top,K.black,R.lobby,grey(.04),list===1?T1:[]);b.wall([c,-6.6],[c,6.6],F2,top,K.black,R.lobby,grey(.04),list===2?T2:[])
  b.plane([[a,-6.6],[c,-6.6],[c,6.6],[a,6.6]],top,K.black,R.lobby,grey(.02))
  const d=list===1?[29.5,31.3]:[36.1,38.15]
  for(const v of [-6.4,6.4]){b.wall([a,v],[c,v],F2,top,K.black,R.lobby,grey(.04),[[d[0]-a,d[1]-a,F2,y2]])}
  // 開いた黒い扉。壁へ沿わせて通行幅を残す。
  for(const v of [-6.45,6.45])b.box([d[0]-.03,F2+1.17,v-Math.sign(v)*.46],[.025,1.17,.44],K.steel,R.lobby,grey(.04))
  for(let i=0;i<4;i++)b.box([(a+c)/2,top-.25,-4.5+3*i],[.06,.09,.06],K.steel,R.lobby,grey(.05))
 }
 // スタンバイの天井は木毛板、外側に木の垂木。外壁側の手すり。
 const c1=u=>u<33.65?9.99-.0895*(u-17.92)-.3:8.75
 for(const [p,q] of [[15,33.6],[33.7,47.6]])b.face([[p,c1(p),-6.6],[q,c1(q),-6.6],[q,c1(q)+.1,-9.35],[p,c1(p)+.1,-9.35]],K.wool,R.hall,grey(.42))
 for(let u=20;u<47;u+=1.02)b.beam([u,c1(u)-.03,-9.3],[u+.9,c1(u)-.12,-12.6+Math.max(0,Math.abs(u-33)-10)*.45],.09,.24,K.wood,R.hall,timber)
 railing(b,[19.8,-9.62],[47.8,-9.62],F2,R.hall,false)
 // 二階の通路には仕切り帯。階段側の立入を止める。
 for(const y of [F1,F2]){for(const v of [-9.3,-8.15,-7])b.tube([41.75,y,v],[41.75,y+.95,v],.022,K.steel,R.hall,grey(.05),7);b.box([41.75,y+.9,-8.15],[.008,.03,1.15],K.paint,R.hall,grey(.03))}
 // 通路奥の鉄骨階段（平面図 u41.8〜47.5）
 for(let i=0;i<13;i++)b.box([42.2+.28*i,F1+.17*(i+.5),-8.15],[.15,.085,1.15],K.stud,R.hall,grey(.38))
 for(const v of [-9.35,-6.95])b.beam([42,F1+1,v],[46,F1+3.3,v],.045,.045,K.pipe,R.hall,grey(.4))
 // テラスは渡りまで。外側へは出さない。
 for(let u=27.6;u<41.5;u+=2.75){b.tube([u,F2,9.55],[u,F2+1,9.55],.022,K.pipe,R.hall,grey(.45),7)}
 b.tube([27.6,F2+1,9.55],[41.35,F2+1,9.55],.024,K.pipe,R.hall,grey(.5),7)
}
// 橙色の笠木と菱形金網の手すり。網は透過面で別に描く。
function railing(b,p,q,y,room,cap=true){
 const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(l/2.05)
 for(let i=0;i<=n;i++){const u=lerp(p[0],q[0],i/n),v=lerp(p[1],q[1],i/n);b.box([u,y+.5,v],[.025,.52,.035],K.steel,room,grey(.2))}
 b.beam([p[0],y+1.06,p[1]],[q[0],y+1.06,q[1]],.13,.06,cap?K.wood:K.steel,room,cap?rust:grey(.12))
 b.beam([p[0],y+.05,p[1]],[q[0],y+.05,q[1]],.05,.1,K.steel,room,grey(.32))
}
function postshow(b){
 // 平行な角スタッドの天井。通路軸に対して約15度振る。
 const y=F1+2.98,dir=[Math.cos(.26),-Math.sin(.26)]
 for(let i=0;i<112;i++){
  const s=12.6+i*.305,p=[s,-6.63]
  let len=Math.min((41.6-p[0])/dir[0],4.2/Math.abs(dir[1]))
  const e=t=>[p[0]+dir[0]*t,p[1]+dir[1]*t];let from=0
  if(p[0]<14)from=(14-p[0])/dir[0]
  const lim=t=>{const [u,v]=e(t);return -v<.5112*u-.5};while(len>from&&!lim(len))len-=.4
  while(from<len&&!lim(from))from+=.1
  if(len-from>.5)b.beam([e(from)[0],y,e(from)[1]],[e(len)[0],y,e(len)[1]],.045,.065,K.stud,R.hall,grey(.52))
 }
 railing(b,[19.7,-9.62],[47.9,-9.62],F1,R.hall)
 // 黒い掲示帯
 b.box([27.32,F1+1.42,-6.625],[3.75,.44,.022],K.black,R.hall,grey(.028))
 for(const [u,w] of [[32.1,.92],[21.6,.5]]){b.box([u,F1+1.18,-6.62],[w,1.18,.03],K.steel,R.hall,grey(.042));b.box([u,F1+1.05,-6.665],[.012,.13,.018],K.stud,R.hall,grey(.55))}
 // 縦の細い灯。掲示の上端から天井まで。二階側も同じ割付。
 for(let u=22.45;u<41;u+=1.8){if(u>33.7&&u<36)continue;b.box([u,F1+2.38,-6.635],[.022,.46,.018],K.glow,R.hall,[1.9,1.55,1]);b.box([u,F1+1.9,-6.63],[.045,.012,.02],K.stud,R.hall,grey(.6))}
 for(let u=16.2;u<41;u+=2.4){if(u>29.3&&u<38.4)continue;b.box([u,F2+1.35,-6.635],[.022,.95,.018],K.glow,R.hall,[1.9,1.55,1])}
 // 前室。黒い面と集成材の下がり、天井は同じ角材。
 const top=F1+2.98
 b.wall([16.35,-3.06],[22.75,-6.5],F1,top,K.black,R.hall,grey(.05));b.wall([13.75,-3.06],[16.4,-3.06],F1,top,K.black,R.hall,grey(.05))
 b.wall([13.75,-6.41],[24,-6.41],F1,top,K.panel,R.hall,beige,[[3.25,6.4,F1,F1+2.75]])
 b.plane([[13.7,-6.6],[22.7,-6.6],[16.4,-3],[13.7,-3]],top+.35,K.black,R.hall,grey(.025))
 // 映像板の躯体
 const at=(s,d)=>[22.75-6.4*s/7.266+(-.4735)*d,-6.5+3.44*s/7.266-(.8808)*d]
 const [mu,mv]=at(5.35,.05);b.box([mu,F1+1.62,mv],[.74,.44,.05],K.steel,R.hall,grey(.02),Math.atan2(3.44,-6.4))
}
function shows(b){
 for(const f of [p=>p,turn]){
  const t=theatre,U=([u,y,v])=>{const [a,c]=f([u,v]);return [a,y,c]},face=(p,k,c)=>b.face(p.map(U),k,R.show,c)
  const roof=(u,v)=>14.186-0.02717*(u-13.7)-0.08574*(v+6.46),q=(a,c,y0,ya,yc)=>face([[a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],yc,c[1]],[a[0],ya,a[1]]],K.black,grey(.035))
  q([t.u0,t.v0],[t.u0,t.v1],F2,roof(t.u0,t.v0),roof(t.u0,t.v1));q([t.u0,t.v0],[t.u1,t.v0],F2,roof(t.u0,t.v0),roof(t.u1,t.v0));q([t.u0,t.v1],[t.u1,t.v1],F2,roof(t.u0,t.v1),roof(t.u1,t.v1))
  // 出入口の開口を抜いた通路側
  const holes=[[-1.4,.05],[4.8,5.82]];let from=t.v0
  for(const [a,c] of [...holes,[t.v1,t.v1]]){
   q([t.u1,from],[t.u1,a],F2,roof(t.u1,from),roof(t.u1,a))
   if(c>a)face([[t.u1,y2(),a],[t.u1,y2(),c],[t.u1,roof(t.u1,c),c],[t.u1,roof(t.u1,a),a]],K.black,grey(.035))
   from=c
  }
  face([[t.u0,roof(t.u0,t.v0),t.v0],[t.u1,roof(t.u1,t.v0),t.v0],[t.u1,roof(t.u1,t.v1),t.v1],[t.u0,roof(t.u0,t.v1),t.v1]],K.black,grey(.012))
  // 高い背もたれの長椅子。明暗の張地は公開映像の並び。
  const tones=[.60,.13,.42,.66,.16,.60,.30,.68,.12]
  t.rows.forEach((v,r)=>{
   const [a,e]=r<2?t.short:t.long,n=Math.round((e-a)/.505),w=(e-a)/n
   for(let i=0;i<n;i++){
    const u=a+(i+.5)*w,g=tones[(i*4+r*5)%9],c=grey(g),[bu,bv]=f([u,v])
    b.box([bu,F2+.34,f([u,v-.1])[1]],[w/2-.004,.1,.24],K.seat,R.show,c);b.box([bu,F2+.67,f([u,v+.21])[1]],[w/2-.004,.33,.07],K.seat,R.show,c)
   }
   const [m]=f([(a+e)/2,v]),L=(e-a)/2
   b.box([m,F2+.12,f([0,v-.02])[1]],[L,.12,.27],K.black,R.show,grey(.04))
   b.box([m,F2+.5,f([0,v+.32])[1]],[L+.02,.5,.022],K.paint,R.show,[.33,.35,.31]);b.box([m,F2+1.01,f([0,v+.25])[1]],[L+.03,.025,.11],K.seat,R.show,grey(.46))
   for(const u of [a-.04,e+.04]){const [s]=f([u,v]);b.box([s,F2+.5,f([0,v+.03])[1]],[.03,.5,.31],K.seat,R.show,grey(.42))}
  })
  // 側壁のスピーカーと点検扉、天井の小さな灯
  for(const u of [t.u0+.1,t.u1-.1])for(const v of [-1.9,1.6,4.6]){const [a,c]=f([u,v]);b.box([a,F2+4.2,c],[.12,.27,.17],K.steel,R.show,grey(.03))}
  for(const u of [t.u0+2,22.3,t.u1-2])for(const v of [1.2,3.4,5]){const [a,c]=f([u,v]);b.tube([a,roof(u,v)-.02,c],[a,roof(u,v)-.05,c],.05,K.glow,R.show,[.95,.9,.8],10)}
 }
 function y2(){return F2+2.4}
}
function park(b){
 // 先端側の妻壁。二つの大きな開口と、開口脇へ束ねた黒い網。
 const N=v=>v+6.6,holes=[[N(-5.6),N(-2.9),F1,F1+2.85],[N(3),N(5.76),F1,F1+2.85]]
 b.wall([13.76,-6.6],[13.76,6.6],F1,F1+3,K.panel,R.hall,beige,holes)
 for(const h of holes)b.reveal([13.5,-6.6],[13.5,6.6],...h,[.26,0],K.stud,R.open,grey(.38))
 // 南側開口の内側は暗い前室。通り抜けは退場側だけ。
 b.wall([13.8,2.95],[16.45,2.95],F1,F1+3,K.black,R.lobby,grey(.04));b.wall([16.4,2.98],[22.8,6.5],F1,F1+3,K.black,R.lobby,grey(.04));b.plane([[13.7,2.9],[22.8,6.6],[13.7,6.6]],F1+3,K.black,R.lobby,grey(.02));b.wall([13.75,6.42],[23,6.42],F1,F1+3,K.panel,R.lobby,beige)
 for(const [v,s] of [[-5.55,1],[-2.95,-1],[3.05,1],[5.71,-1]]){
  const rows=[];for(let j=0;j<=6;j++)rows.push(Array.from({length:9},(_,i)=>[13.42+.05*Math.sin(i*2.4),F1+.03+2.75*j/6,v+s*(.05*i)*(.65+.5*Math.pow(j/6-.35,2)*2)]))
  b.strip(rows,K.black,R.open,grey(.035))
 }
 for(const [u,v,a] of deckCubes)b.box([u,F1+.225,v],[.225,.225,.225],K.wood,R.open,timber,a)
 // 沈んだ座席の両脇から外殻へ張る斜めの棒と定着金物
 for(const s of [-1,1]){const p=[6.55,F1+.12,s*2.55],q=[11.6,F1+3.35,s*5.72];b.tube(p,q,.014,K.stud,R.open,grey(.36),6);b.box(p,[.11,.12,.02],K.steel,R.open,grey(.22),s*.5)
  b.tube(p,p.map((v,i)=>lerp(v,q[i],.035)),.045,K.stud,R.open,grey(.3),8)}
 // 外殻の木柱と縦の灯。外からも透過板越しに見える。
 for(let i=1;i<9;i++){const u=1.86*i+1;for(const s of [-1,1]){
  const v=s*(.5112*u-.42);if(Math.abs(v)<.25||u>13)continue
  const low=5.12-.09*u*(s>0?1:1.02),high=Math.min(8.6,low+3.6)
  b.box([u,(low+high)/2,v],[.09,(high-low)/2,.06],K.wood,R.open,timber,s*.472);b.box([u+.02,(low+high)/2,v-s*.09],[.014,.75,.014],K.glow,R.open,[1.9,1.42,.72],s*.472)}}
 for(let i=0;i<9;i++){const u=15+2*i,v=-(.5112*u-.62),lo=4.9-.105*u;b.box([u,(lo+8.6)/2,v],[.12,(8.6-lo)/2,.07],K.wood,R.hall,timber,-.472);b.box([u+.1,F1+2,v+.09],[.016,.85,.016],K.glow,R.hall,[1.8,1.35,.7])}
}
function exits(b){
 const wide=[[9.3,4.95],[14.3,7.45]],low=.3
 const side=(a,c,ya,yc,out)=>{
  const [du,dv]=[c[0]-a[0],c[1]-a[1]],l=Math.hypot(du,dv),n=[-dv/l*out,du/l*out],o=(p,d)=>[p[0]+n[0]*d,p[1]+n[1]*d]
  const p=o(a,.18),q=o(c,.18),ground=-.02
  for(const [e,f] of [[a,c],[p,q]])b.face([[e[0],ground,e[1]],[f[0],ground,f[1]],[f[0],yc+low,f[1]],[e[0],ya+low,e[1]]],K.concrete,R.open,grey(.49))
  b.face([[a[0],ya+low,a[1]],[c[0],yc+low,c[1]],[q[0],yc+low,q[1]],[p[0],ya+low,p[1]]],K.concrete,R.open,grey(.55))
  const m=Math.max(1,Math.round(l/.95))
  for(let i=0;i<=m;i++){const t=i/m,u=lerp(a[0],c[0],t)+n[0]*.09,v=lerp(a[1],c[1],t)+n[1]*.09,y=lerp(ya,yc,t)+low;b.tube([u,y,v],[u,y+.88,v],.024,K.pipe,R.open,grey(.74),6)}
  for(const h of [.86,.45]){b.tube([a[0]+n[0]*.09,ya+low+h,a[1]+n[1]*.09],[c[0]+n[0]*.09,yc+low+h,c[1]+n[1]*.09],.021,K.pipe,R.open,grey(.74),6)}
 }
 const L=bridgeLevel,surf=(p,y,c=grey(.62))=>b.face(p.map((q,i)=>[q[0],y[i],q[1]]),K.concrete,R.open,c)
 // 本体から離れる橋、折り返しの踊り場、地上へ下るスロープ。
 const [P,Q,S,T]=landing,a=[9.3,5.05],c=[14.4,7.65]
 surf([[9.3,5.15],[14.4,7.75],[13.55,6.6],[9.3,4.4]],Array(4).fill(F1-.004))
 for(let i=0;i<4;i++){const t=i/4,e=(i+1)/4,g=(s,k)=>k?[14.4,lerp(c[1],Q[1],s)]:[9.3,lerp(a[1]-.3,P[1],s)];const p=[g(t,0),g(t,1),g(e,1),g(e,0)];surf(p,p.map(q=>L(q[1])));b.face(p.map(q=>[q[0],L(q[1])-.35,q[1]]),K.concrete,R.pit,grey(.32))}
 surf(landing,landing.map(q=>L(q[1])))
 const e=(s,w)=>[ramp.p[0]+ramp.d[0]*s+ramp.n[0]*w,ramp.p[1]+ramp.d[1]*s+ramp.n[1]*w],n=8
 for(let i=0;i<n;i++){const s=ramp.length*i/n,t=ramp.length*(i+1)/n,h=v=>ramp.base+(ramp.top-ramp.base)*(1-v/ramp.length)+.012;surf([e(s,0),e(s,ramp.width),e(t,ramp.width),e(t,0)],[h(s),h(s),h(t),h(t)])}
 // 橋の側面は地面まで下ろさない。
 for(const [p,q,out] of [[a,P,1],[c,Q,-1]]){
  const m=5;for(let i=0;i<=m;i++){const v=lerp(p[1],q[1],i/m),u=p[0]+out*.0;b.tube([u,L(v),v],[u,L(v)+1.12,v],.024,K.pipe,R.open,grey(.74),6)}
  b.beam([p[0],L(p[1])-.12,p[1]],[q[0],L(q[1])-.12,q[1]],.12,.42,K.concrete,R.open,grey(.5))
  for(const h of [1.12,.62])b.tube([p[0],L(p[1])+h,p[1]],[q[0],L(q[1])+h,q[1]],.021,K.pipe,R.open,grey(.74),6)
 }
 side(Q,S,L(Q[1]),ramp.top,-1);side(S,T,ramp.top,ramp.top,-1)
 side(e(0,0),e(ramp.length,0),ramp.top,ramp.base,-1);side(e(0,ramp.width),e(ramp.length,ramp.width),ramp.top,ramp.base,1)
 // 出口の点字鋲の列
 for(let i=0;i<3;i++){const [u,v]=e(1.3+.09*i,2.75);b.beam([u,ramp.top-.075,v-.4],[u+.01,ramp.top-.075,v+.4],.022,.012,K.paint,R.open,grey(.12))}
}
export function body(mobile){
 const b=batch();pit(b,mobile);entrance(b);mainStair(b);slabs(b);frame(b);park(b);exits(b)
 const inner=batch();preshow(inner);lobby(inner);lifts(inner,mobile);passages(inner);postshow(inner);shows(inner)
 return [b,inner]
}
// 菱形金網。UV は実寸のm。
export function nets(){
 const P=[],U=[],I=[]
 function quad(list,w){const base=P.length/3;list.forEach(([u,y,v],i)=>{const [x,z]=world(u,v);P.push(x,y,z);U.push(...w[i])});I.push(base,base+1,base+2,base,base+2,base+3)}
 const strip=(a,c,ya,yc,h)=>{const l=Math.hypot(c[0]-a[0],c[1]-a[1]);quad([[a[0],ya,a[1]],[c[0],yc,c[1]],[c[0],yc+h,c[1]],[a[0],ya+h,a[1]]],[[0,0],[l,0],[l,h],[0,h]])}
 strip([19.7,-9.62],[47.9,-9.62],F1+.08,F1+.08,.95);strip([19.8,-9.62],[47.8,-9.62],F2+.08,F2+.08,.95)
 strip([27.6,9.55],[41.35,9.55],F2+.03,F2+.03,.95)
 for(const [p,q] of [[[9.3,5.05],[9.3,12.3]],[[14.4,7.65],[14.4,14.4]]])strip(p,q,bridgeLevel(p[1])+.05,bridgeLevel(q[1])+.05,1.05)
 for(const w of [-.09,ramp.width+.09]){const e=s=>[ramp.p[0]+ramp.d[0]*s+ramp.n[0]*w,ramp.p[1]+ramp.d[1]*s+ramp.n[1]*w];strip(e(0),e(ramp.length),ramp.top+.3,ramp.base+.3,.86)}
 return {P,U,I}
}
// 映像面。正面から頭上へ続く幅11.1m、弧長約9mの曲面。UV は実寸のm。
export const curve=(()=>{const r=[];let l=0;for(let i=0;i<=32;i++){const a=(-50+136*i/32)*Math.PI/180,p=[-1.4-3.6*Math.cos(a),F2+3.25+3.9*Math.sin(a)];if(i)l+=Math.hypot(p[0]-r[i-1][0],p[1]-r[i-1][1]);r.push([...p,l])}return r})()
export function screens(){
 const P=[],U=[],I=[]
 ;[p=>p,turn].forEach((f,room)=>{
  const base=P.length/3
  for(const [v,y,l] of curve)for(const s of [0,1]){
   // 客席から見た左右。シアター1では右が +u。
   const [a,c]=f([lerp(16.68,27.82,s),v]),[x,z]=world(a,c);P.push(x,y,z);U.push(s*11.14,l+room*20)
  }
  for(let i=1;i<curve.length;i++){const q=base+2*i;I.push(q-2,q-1,q+1,q-2,q+1,q)}
 })
 return {P,U,I}
}
