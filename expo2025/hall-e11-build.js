// E11 館内の固定した面。床、内張り、回廊の壁、階段、段床、操作室、天井、舞台、吊物の骨組み。
import {PI,sin,cos,abs,min,max,sqrt,hypot,rad,at,row,local,place,stage,lining,shell,rim,ceiling,first,second,pitch,deck,top,lower,upper,treads,aisleHeight,steps,reach,amax,side,aisles,half,endAisle,inner,porch,stair,landing,stairHeight,booth,desk,gates,mouth,ports,second_door,innerPair,finRadius,flats,outline} from './hall-e11-plan.js'
import {K,tone,batch,ring,fan,flat} from './hall-e11-parts.js'
const white=tone(0xe2ded2),wall=tone(0xd9d5ca),conc=tone(0xb9b9b3),steel=tone(0xe4e4e0),black=tone(0x17181b),dark=tone(0x2b2d31),one=[1,1,1],seam=tone(0x55534e),glowWhite=[1,.95,.84]
export {amax}
export const trusses=[{u:-8.3,y:12.7,n:0},{u:-.3,y:12.6,n:1},{u:3.4,y:12.9,n:1},{u:7.1,y:12.7,n:1},{u:10.7,y:12.9,n:1},{u:13.5,y:13.1,n:1},{u:16.3,y:13.3,n:1}]
export const span=10.1
export const arrays=[[8.8,0,12.4,.2],[9.2,5.6,12.3,.55],[9.2,-5.6,12.3,.55],[9.8,9.3,12.2,1],[9.8,-9.3,12.2,1]]
export const drape={u:14.1,v:-.4,w:4.9,y:.95,h:9.15}
export function build(mobile){
 const b=batch(),h=batch(),glass=batch()
 // ---- 床
 const N=mobile?72:120,F=.012
 b.sheet(N,3,(i,j)=>{const [u,v]=at([.001,14,27,30.55][j],i/N*360);return [[u,F,v]]},K.floor,one)
 for(const g of gates)b.sheet(20,1,(i,j)=>{const d=-.35+i/20*28,[u,v]=at(j?max(30.5,finRadius(g,d)+.08):30.5,g.t+g.way*d);return [[u,F,v]]},K.floor,one)
 // ---- 内張りと、戸口・舞台側の口
 const cuts=[];for(const g of gates){const a=g.t+g.way*mouth[0],c=g.t+g.way*mouth[1];cuts.push([min(a,c),max(a,c),g.head])}
 for(const p of ports){const w=p.w/2/lining(1)/rad;cuts.push([p.t-w,p.t+w,p.h])}
 const step=mobile?4:2.5,angles=[...new Set([...Array.from({length:Math.round(360/step)+1},(_,i)=>-180+i*360/Math.round(360/step)),...cuts.flatMap(c=>c.slice(0,2))])].sort((a,c)=>a-c)
 const rows=[0,1.1,2.2,2.86,3,4.5,6.6,8,9.1,10.5,12,14,15.5,17.33]
 const hole=(i,j)=>{const t=(angles[i]+angles[i+1])/2,y=(rows[j]+rows[j+1])/2;return cuts.some(c=>t>c[0]&&t<c[1]&&y<c[2])}
 b.sheet(angles.length-1,7,(i,j)=>{const [u,v]=at(lining(rows[j]),angles[i]);return [[u,rows[j],v]]},K.board,tone(0xd2ccba),hole)
 // 幕の裾は襞の上端へ重ねて手前に垂らす。客席の後ろでは最上段の手すりの近くまで下りる（07_006）。
 const hem=t=>6.35+1.4*max(0,min(1,(abs(t)-92)/10))
 b.sheet(angles.length-1,7,(i,j)=>{const y=j>1?rows[j+6]:hem(angles[i])+(j?.35:0),[u,v]=at(lining(y)-(j<2?.17-.05*j:.06),angles[i]);return [[u,y,v]]},K.curtain,tone(0xe9e5d9))
 const reveal=(t,y,r,R,c=wall)=>{const A=at(r(0),t),B=at(R(0),t),D=at(R(y),t),G=at(r(y),t);b.poly([[A[0],0,A[1]],[B[0],0,B[1]],[D[0],y,D[1]],[G[0],y,G[1]]],K.paint,c)}
 for(const g of gates){
  const [a,c]=[g.t+g.way*mouth[0],g.t+g.way*mouth[1]]
  reveal(a,g.head,y=>lining(y)-.14,y=>shell(y)+.01);reveal(c,g.head,y=>lining(y)-.14,y=>shell(y)+.01)
  b.sheet(12,1,(i,j)=>{const [u,v]=at(j?shell(g.head)+.01:lining(g.head)-.14,a+(c-a)*i/12);return [[u,g.head,v]]},K.paint,wall)
 }
 for(const p of ports){
  const w=p.w/2/lining(1)/rad,back=y=>lining(0)+.32
  reveal(p.t-w,p.h,lining,back,p.teal?tone(0x9fd8c8):wall);reveal(p.t+w,p.h,lining,back,p.teal?tone(0x9fd8c8):wall)
  const f=ring(30.8,p.t)
  if(p.teal){
   b.poly([f(-p.w/2,0,0),f(p.w/2,0,0),f(p.w/2,p.h,0),f(-p.w/2,p.h,0)],K.glow,tone(0x8fd9c4),.62)
   b.poly([f(-.45,0,.02),f(.45,0,.02),f(.45,2.05,.02),f(-.45,2.05,.02)],K.glow,tone(0x86cdb9),.5)
  }else{
   b.poly([f(-p.w/2,0,0),f(p.w/2,0,0),f(p.w/2,p.h,0),f(-p.w/2,p.h,0)],K.paint,tone(0x8c8c80))
   b.box(f,-.008,.008,0,p.h,0,.012,K.paint,seam)
  }
  b.poly([f(-p.w/2,p.h,-.1),f(p.w/2,p.h,-.1),f(p.w/2,p.h,1.2),f(-p.w/2,p.h,1.2)],K.paint,wall)
 }
 // ---- 二列目の戸。中央の一組を開けておく
 for(const g of gates){
  const base=(r,m,y)=>{const t=g.t+g.way*(second_door),[u,v]=at(r,t),q=t*rad;return [u+g.way*m*sin(q),y,v+g.way*m*cos(q)]}
  const f=(a,y,c)=>base(a,c,y),end=finRadius(g,second_door)-.02,[p,q]=innerPair(),peak=g.key==='B'?3.5:3.3
  const list=[[31.5,p-.04],[p,q],[q+.04,end]]
  b.box(f,31.44,end,2.4,peak,-.05,.05,K.black,dark,0)
  // 傾いた外壁との三角の隙間をふさぐ黒い板。
  for(const c of [-.03,.03])b.poly([f(shell(0)-.01,F,c),f(31.5,F,c),f(31.5,peak,c),f(shell(peak)-.01,peak,c)],K.black,dark)
  for(const [l,r] of list){
   for(const s of [l,r])b.box(f,s-.035,s+.035,F,2.4,-.055,.055,K.black,dark)
   const open=l===p,m=(l+r)/2
   for(const [s,e,k] of [[l,m,1],[m,r,-1]]){
    const F2=open?(a,y,c)=>{const o=k>0?l:r,x=(a-o);return base(o+k*c*1+ (k>0?.05:-.05),-abs(x)-.05,y)}:f
    b.box(F2,s+.035,s+.075,.03,2.38,-.022,.022,K.black,dark);b.box(F2,e-.075,e-.035,.03,2.38,-.022,.022,K.black,dark)
    b.box(F2,s+.035,e-.035,.03,.13,-.022,.022,K.black,dark);b.box(F2,s+.035,e-.035,2.3,2.38,-.022,.022,K.black,dark)
    const x=k>0?e-.11:s+.11;b.tube(F2(x,.8,.06),F2(x,1.5,.06),.014,5,K.steel,tone(0xa9a59d));b.tube(F2(x,.8,-.06),F2(x,1.5,-.06),.014,5,K.steel,tone(0xa9a59d))
    glass.poly([F2(s+.07,.13,0),F2(e-.07,.13,0),F2(e-.07,2.3,0),F2(s+.07,2.3,0)],K.glass,one)
   }
  }
 }
 // ---- 回廊の内側の壁。戸・階段口を抜き、客席の側面へつなぐ
 const [pa,pb]=porch,arc=(a,c,y,Y,r=inner,k=K.paint,hue=white,n=max(1,Math.ceil(abs(c-a)/3)))=>b.sheet(n,1,(i,j)=>{const [u,v]=at(r,a+(c-a)*i/n);return [[u,j?Y:y,v]]},k,hue)
 arc(-90,-pb,0,top);arc(-pa,pa,0,top);arc(pb,90,0,top)
 for(const s of [-1,1]){
  arc(s*pa,s*pb,2.35,top)
  // 前室と階段。前室の奥と段の両脇を白い壁で囲う。
  arc(s*pa,s*stair.to,0,top-.26,stair.r);arc(s*pb,s*stair.to,0,top-.26,stair.R)
  for(const [t,y] of [[pa,top-.26]]){const A=at(stair.r,s*t),B=at(inner,s*t);b.poly([[A[0],0,A[1]],[B[0],0,B[1]],[B[0],y,B[1]],[A[0],y,A[1]]],K.paint,white)}
  {const A=at(stair.R,s*pb),B=at(inner,s*pb);b.poly([[A[0],0,A[1]],[B[0],0,B[1]],[B[0],2.35,B[1]],[A[0],2.35,A[1]]],K.paint,white)}
  b.sheet(6,1,(i,j)=>{const [u,v]=at(j?inner:stair.r,s*(pa+(stair.hole-pa)*i/6));return [[u,top-.26,v]]},K.paint,white)
  b.sheet(6,1,(i,j)=>{const [u,v]=at(j?inner:inner-.25,s*(pa+(pb-pa)*i/6));return [[u,2.35,v]]},K.paint,white)
  // 閉じた前室の扉（手洗い側）
  const d=(a,y,c)=>{const [u,v]=at(26+a,s*(pa+.0)),q=s*pa*rad;return [u+s*c*sin(q),y,v+s*c*cos(q)]}
  b.box(d,-.45,.45,.012,2.1,.004,.03,K.paint,tone(0xc9c6bd));b.tube(d(.36,1,.07),d(.24,1,.07),.011,5,K.steel,steel)
  // 踏面と蹴上げ
  const edges=[];for(let i=0;i<=stair.flight;i++)edges.push(stair.from+i*(landing[0]-stair.from)/stair.flight)
  for(let i=0;i<=18;i++)edges.push(landing[1]+i*(stair.to-landing[1])/18)
  for(let i=0;i<edges.length;i++){
   const t=edges[i]+1e-4,e=edges[i+1]??stair.to+.13,y=i<edges.length-1?stairHeight(t):top,z=i?stairHeight(edges[i]-.01):0
   const P=(r,a,v)=>{const [u,w]=at(r,s*a);return [u,v,w]}
   b.poly([P(stair.r,edges[i],z),P(stair.R,edges[i],z),P(stair.R,edges[i],y),P(stair.r,edges[i],y)],K.concrete,conc)
   b.poly([P(stair.r,edges[i],y),P(stair.R,edges[i],y),P(stair.R,e,y),P(stair.r,e,y)],K.tread,one)
   const n=.045/((stair.r+stair.R)/2*rad);b.poly([P(stair.r+.05,edges[i]+n*.2,y+.004),P(stair.R-.05,edges[i]+n*.2,y+.004),P(stair.R-.05,edges[i]+n,y+.004),P(stair.r+.05,edges[i]+n,y+.004)],K.paint,seam)
  }
  for(const r of [stair.r+.07,stair.R-.07]){const pts=[];for(let i=0;i<=16;i++){const t=stair.from+(stair.to-stair.from)*i/16;const [u,v]=at(r,s*t);pts.push([u,stairHeight(t)+.88,v])}b.line(pts,.02,5,K.steel,steel)}
 }
 // 戸。片開きは±86.8度、両開きは±68度、関係者用は7.6度。どれも閉じている
 const door=(t,w,two,y=2.1)=>{
  const f=(a,b2,c)=>{const [u,v]=at(inner+.004+c,t),q=t*rad;return [u+a*sin(q),b2,v+a*cos(q)]},l=-w/2,r=w/2
  b.box(f,l,r,.012,y,.002,.022,K.paint,tone(0xdedbd1),0,55)
  for(const [A,B,Y,Z] of [[l-.008,l+.006,.012,y+.006],[r-.006,r+.008,.012,y+.006],[l,r,y-.002,y+.01],...(two?[[-.004,.004,.012,y]]:[])])b.poly([f(A,Y,.0235),f(B,Y,.0235),f(B,Z,.0235),f(A,Z,.0235)],K.paint,seam)
  for(const s of two?[-1,1]:[1]){
   const x=two?s*.09:r-.1
   b.tube(f(x,1,.02),f(x,1,.075),.012,5,K.steel,tone(0x8f8b84));b.tube(f(x,1,.07),f(x+(two?s:-1)*.13,1,.07),.011,5,K.steel,tone(0x8f8b84))
   const e=two?s*r:l;for(const Y of [.22,1.05,1.88])b.box(f,e-.018,e+.018,Y-.06,Y+.06,.02,.03,K.black,dark,0,1)
  }
 }
 for(const s of [-1,1]){
  door(s*86.8,.95);door(s*68,1.75,true)
  const f=(a,y,c)=>{const [u,v]=at(27.75+c,s*86.4),q=s*86.4*rad;return [u+a*sin(q),y,v+a*cos(q)]}
  for(const [A,B,D,G] of [[-.42,.42,-.31,-.295],[-.42,.42,.295,.31],[-.42,-.405,-.31,.31],[.405,.42,-.31,.31]])b.poly([f(A,F+.004,D),f(B,F+.004,D),f(B,F+.004,G),f(A,F+.004,G)],K.paint,tone(0x3a3a38))
 }
 door(7.6,.9)
 // ---- 段床と蹴上げ
 const M=mobile?56:96,sector=(r,R,y,k=K.tread)=>{const a=amax(r),c=amax(R);b.sheet(M,1,(i,j)=>{const [u,v]=row(j?R:r,(j?c:a)*(i/M*2-1));return [[u,y,v]]},k,one)}
 const riser=(r,y,Y)=>{const a=amax(r);b.sheet(M,1,(i,j)=>{const [u,v]=row(r,a*(i/M*2-1));return [[u,j?Y:y,v]]},K.concrete,conc)}
 for(let i=0;i<16;i++){const [r,y]=treads[i],R=treads[i+1][0];riser(r,i?treads[i-1][1]:0,y);for(const [p,q] of R-r>1?[[r,(r+R)/2],[(r+R)/2,R]]:[[r,R]])sector(p,q,y)}
 riser(upper[6][0],upper[5][1],top)
 // 最上段。階段の穴を残す
 const RI=t=>-stage.u*cos(t*rad)+sqrt(upper[6][0]**2-(stage.u*sin(t*rad))**2),ends=[-84.1,-stair.to-.12,-stair.hole,stair.hole,stair.to+.12,84.1],ts=[]
 for(let i=1;i<ends.length;i++){const n=Math.ceil((ends[i]-ends[i-1])/4);for(let j=0;j<n;j++)ts.push(ends[i-1]+(ends[i]-ends[i-1])*j/n)}ts.push(84.1)
 b.sheet(ts.length-1,3,(i,j)=>{const t=ts[i],r=RI(t),[u,v]=at([r,max(r,stair.r),max(r,stair.R),max(r,inner)][j],t);return [[u,top,v]]},K.tread,one,(i,j)=>{const m=abs((ts[i]+ts[i+1])/2);return j===1&&m>stair.hole&&m<stair.to+.12})
 for(const s of [-1,1]){for(const r of [stair.r,stair.R])arc(s*stair.hole,s*(stair.to+.12),top-.27,top+.1,r);const A=at(stair.r,s*stair.hole),B=at(stair.R,s*stair.hole);b.poly([[A[0],top-.27,A[1]],[B[0],top-.27,B[1]],[B[0],top+.1,B[1]],[A[0],top+.1,A[1]]],K.paint,white)}
 // 通路の半段と段鼻の二本線
 const block=(r,R,t,w,y0,y,edge)=>{
  const L=q=>edge?t-edge*w*2/q/rad:t-w/q/rad,Rr=q=>edge?t:t+w/q/rad,P=(q,s,h2)=>{const a=s?Rr(q):L(q),[u,v]=row(q,a);return [u,h2,v]}
  if(R>r){
   b.poly([P(r,0,y0),P(r,1,y0),P(r,1,y),P(r,0,y)],K.concrete,conc);b.poly([P(r,0,y),P(r,1,y),P(R,1,y),P(R,0,y)],K.tread,one)
   for(const s of [0,1])b.poly([P(r,s,y0),P(R,s,y0),P(R,s,y),P(r,s,y)],K.concrete,conc)
  }
  for(const [a,c] of [[.03,.055],[.08,.105]])b.poly([P(r+a,0,y+.004),P(r+a,1,y+.004),P(r+c,1,y+.004),P(r+c,0,y+.004)],K.paint,seam)
 }
 let before=0
 for(let i=0;i<steps.length;i++){
  const [r,y]=steps[i],main=treads.find(t=>t[0]===r),next=steps[i+1]?.[0]??r+.2
  const solid=!main,R=solid?treads.find(t=>t[0]>r)[0]:r,y0=solid?treads.filter(t=>t[0]<=r).at(-1)?.[1]??0:before
  for(const t of aisles)block(r,solid?min(R,next):r,t,half-.01,y0,y)
  for(const s of [-1,1]){const lim=amax(max(r,solid?R:r));block(r,solid?min(R,next):r,s*lim,(endAisle-.02)/2,y0,y,s)}
  before=y
 }
 // ---- 客席の側面と外周の壁・手すり
 const edge=[];for(let i=0;i<=26;i++){const a=70.1+(side-70.1)*i/26;edge.push([a,reach(a)])}
 for(let r=17.2;r>first;r-=.3)edge.push([side,r]);edge.push([side,first])
 const rail=[]
 for(const s of [-1,1]){
  const P=edge.map(([a,r])=>{const [u,v]=row(r,s*a);return [u,v,aisleHeight(r-.02)+.14]})
  const m=P.length-1
  b.sheet(m,1,(i,j)=>[[P[i][0],j?P[i][2]:0,P[i][1]]],K.concrete,conc)
  b.sheet(m,1,(i,j)=>{const [a,r]=edge[i],[u,v]=row(r-(i<27?.12:0),s*(a-(i<27?0:.12/r/rad)));return [[j?u:P[i][0],P[i][2],j?v:P[i][1]]]},K.concrete,conc)
  const top2=[];for(let t=84;t>=0;t-=3){const [u,v]=at(26.98,s*t);top2.push([u,v,top])}
  rail.push([...top2.reverse(),...P.filter((_,i)=>i%2===0||i===m).map(([u,v,y],i)=>{const g=edge[min(m,i*2)][1];return [u,v,max(.35,min(top,(g-first)*.337+.42))]})])
 }
 arc(-84,84,top-.02,top+.1,26.92,K.concrete,conc,48)
 const gap=mobile?.2:.125
 for(const line of rail){
  const pts=line.map(([u,v,y])=>[u,y+1.0,v]);b.line(pts,.021,mobile?4:6,K.steel,steel);b.line(line.map(([u,v,y])=>[u,y+.16,v]),.013,4,K.steel,steel)
  let rest=0
  for(let i=1;i<line.length;i++){
   const [a,c]=[line[i-1],line[i]],l=hypot(c[0]-a[0],c[1]-a[1])
   for(let d=rest;d<l;d+=gap){const k=d/l,p=[0,1,2].map(j=>a[j]+(c[j]-a[j])*k);b.tube([p[0],p[2]+.16,p[1]],[p[0],p[2]+1,p[1]],.006,3,K.steel,steel)}
   rest=(rest+Math.ceil((l-rest)/gap)*gap)-l
   if(i%2)b.tube([c[0],c[2]-.3,c[1]],[c[0],c[2]+1,c[1]],.017,4,K.steel,steel)
  }
 }
 // 横通路の手すり。通路の部分は切れる
 {const r=second+.05,lim=amax(r)-(endAisle+.05)/r/rad,cutsA=[-lim,...aisles,lim],w=(half+.06)/r/rad
  for(let i=1;i<cutsA.length;i++){
   const a=cutsA[i-1]+(i>1?w:0),c=cutsA[i]-(i<cutsA.length-1?w:0),n=Math.ceil((c-a)/3),p=j=>row(r,a+(c-a)*j/n)
   for(const [y,q] of [[1.02,.021],[.62,.012],[.32,.012]])b.line(Array.from({length:n+1},(_,j)=>{const [u,v]=p(j);return [u,deck+.302+y-.302,v]}),q,mobile?4:6,K.steel,steel)
   for(let j=0;j<=n;j++){const [u,v]=p(j);b.tube([u,deck,v],[u,deck+1.02,v],.017,4,K.steel,steel)}
  }}
 // 階段の囲いの手すり
 for(const s of [-1,1]){
  const pts=[];for(let i=0;i<=8;i++)pts.push(at(stair.r-.04,s*(stair.hole+(stair.to-stair.hole)*i/8)))
  const g=[at(stair.R,s*(stair.hole-.12)),at(stair.r-.04,s*(stair.hole-.12)),...pts]
  for(const [y,q] of [[1.05,.021],[.72,.012],[.42,.012]])b.line(g.map(([u,v])=>[u,top+y,v]),q,5,K.steel,steel)
  for(const [u,v] of g)b.tube([u,top,v],[u,top+1.05,v],.017,4,K.steel,steel)
 }
 // ---- 操作室と二層のデッキ
 {const f=flat(booth.u,0,0),V=booth.v,B=-5.6,gr=tone(0x9a9b98)
  const front=(a,c,y,Y,k,hue,d=0)=>b.poly([f(d,y,a),f(d,y,c),f(d,Y,c),f(d,Y,a)],k,hue)
  front(-V,V,top,7.68,K.paint,gr)
  for(const s of [-1,1])b.poly([f(0,top,s*V),f(B,top,s*V),f(B,9,s*V),f(0,9,s*V)],K.paint,wall)
  // 左右の暗い窓と、中央の横長の棚
  for(const [a,c,y,Y] of [[-7.3,-4.6,6.05,7.5],[4.6,7.3,6.05,7.5],[-3.9,3.9,6.7,7.5]])front(a,c,y,Y,a<0&&c>0?K.paint:K.black,a<0&&c>0?tone(0x62645f):black,.012)
  for(const [a,c] of [[-7.3,-4.6],[4.6,7.3],[-3.9,3.9]])b.box((u,y,v)=>f(u,y,v),.0,.09,5.98,6.05,a-.05,c+.05,K.paint,wall)
  b.box(f,.0,.42,6.55,6.68,-3.9,3.9,K.paint,tone(0xb7b7b2))
  b.box(f,-.25,.32,7.66,8.97,-V,V,K.paint,white)
  for(let i=0;i<10;i++){const v=(i-4.5)*1.42;b.tube(f(.325,8.32,v),f(.35,8.32,v),.25,mobile?12:20,K.steel,tone(0xc9c6bc),.25);h.tube(f(.334,8.32,v),f(.336,8.32,v),.2,mobile?12:20,K.black,black,.2,true)}
  // デッキ。下は直線、上は壁の丸みに沿って張り出す
  const slab=(y,V2,u0,bend,z)=>{
   const n=16,p=j=>{const v=(j/n*2-1)*V2;return [u0-bend*(v/V2)**2,v]}
   b.sheet(n,1,(i,j)=>{const [u,v]=p(i);return [[j?-sqrt(26**2-v*v)-.2:u,y,v]]},K.paint,wall)
   b.sheet(n,1,(i,j)=>{const [u,v]=p(i);return [[j?-sqrt(26**2-v*v)-.2:u,y-z,v]]},K.paint,wall)
   b.sheet(n,1,(i,j)=>{const [u,v]=p(i);return [[u,j?y+.1:y-z,v]]},K.paint,white)
   for(const s of [0,n]){const [u,v]=p(s);b.poly([[u,y-z,v],[-26.2,y-z,v],[-26.2,y,v],[u,y,v]],K.paint,white)}
   for(const [q,w] of [[1.1,.021],[.75,.011],[.42,.011]])b.line(Array.from({length:n+1},(_,i)=>{const [u,v]=p(i);return [u,y+q,v]}),w,5,K.steel,steel)
   for(let i=0;i<=n;i++){const [u,v]=p(i);b.tube([u,y,v],[u,y+1.1,v],.017,4,K.steel,steel)}
  }
  slab(10.95,9.2,-21.2,.3,.28);slab(13.75,12,-20.4,1.5,.42)
  for(const [u,v] of [[-22,-6],[-22,-2],[-22,2],[-22,6]])b.box(flat(u,0,v),-.35,.35,10.96,11.9,-.7,.7,K.black,dark)
  // 両端の階段
  for(const s of [-1,1])for(const [y,Y,v,V2] of [[10.95,13.75,9.2,12],[7.9,10.95,12.3,9.2]]){
   const u=y<9?-22.6:-22.1,n=12
   for(let i=0;i<n;i++){const a=v+(V2-v)*i/n,c=v+(V2-v)*(i+1)/n,q=y+(Y-y)*(i+1)/n;b.box((p,w,z)=>[u+p,w,s*z],-.4,.4,q-.2,q,min(a,c),max(a,c),K.steel,steel)}
   for(const w of [-.4,.4])b.tube([u+w,y+1.05,s*v],[u+w,Y+1.05,s*V2],.018,5,K.steel,steel)
  }
 }
 // 調整卓。白いカウンターの上に黒い機器
 {const n=10,a=desk.a,c=desk.b,p=(r,i)=>row(r,a+(c-a)*i/n)
  b.sheet(n,3,(i,j)=>{const [u,v]=p([desk.r,desk.r,desk.r+.1,desk.r+.1][j],i);return [[u,[top,top+desk.h,top+desk.h,top][j],v]]},K.paint,white)
  for(const i of [0,n]){const A=p(desk.r,i),B=p(desk.r+1.3,i);b.poly([[A[0],top,A[1]],[B[0],top,B[1]],[B[0],top+desk.h,B[1]],[A[0],top+desk.h,A[1]]],K.paint,white)}
  for(let i=1;i<n;i+=1.6){const f=fan(desk.r+.55,a+(c-a)*i/n,top+.72);b.box(f,-.5,.5,0,.1,-.3,.3,K.black,dark);if(i>2&&i<8)b.box(f,-.3,.3,.12,.5,-.36,-.32,K.black,black)}
  b.sheet(n,1,(i,j)=>{const [u,v]=p(desk.r+(j?.95:.1),i);return [[u,top+.72,v]]},K.paint,tone(0xc4c2ba))
 }
 // ---- 天井
 b.sheet(mobile?48:80,5,(i,j)=>{const r=rim*[.0002,.25,.5,.72,.9,1.004][j],[u,v]=at(r,i/(mobile?48:80)*360);return [[u,ceiling(r),v]]},K.gold,tone(0xc4943f))
 // 南の壁から天井の口へ上がる白い階段
 {const A=[...at(24.5,62)],B=[-13.4,16.4],n=14,ya=13,yb=16.3,dx=B[0]-A[0],dz=B[1]-A[1],l=hypot(dx,dz),e=[dx/l,dz/l]
  const f=(a,y,c)=>[A[0]+e[0]*a-e[1]*c,y,A[1]+e[1]*a+e[0]*c]
  b.box(f,-1.1,.1,ya-.16,ya,-.5,.5,K.steel,steel)
  for(let i=0;i<n;i++){const a=i*l/n,y=ya+(yb-ya)*(i+1)/n;b.box(f,a,a+l/n+.02,y-.34,y,-.46,.46,K.steel,steel)}
  for(const s of [-.46,.46]){b.tube(f(0,ya+1,s),f(l,yb+.7,s),.018,5,K.steel,steel);b.tube(f(0,ya+.55,s),f(l,yb+.25,s),.011,4,K.steel,steel);b.tube(f(-1.1,ya+1,s),f(0,ya+1,s),.018,5,K.steel,steel);for(let i=0;i<=6;i++)b.tube(f(l*i/7,ya+(yb-ya)*i/7,s),f(l*i/7,ya+(yb-ya)*i/7+1,s),.013,4,K.steel,steel)}
 }
 // 南の壁の中ほどの白い渡り廊下（閉鎖）
 b.sheet(12,3,(i,j)=>{const r=[29,26.1,26.1,29][j],y=[4.95,4.95,6.55,6.55][j],[u,v]=at(r,99+19*i/12);return [[u,y,v]]},K.curtain,tone(0xe0dccf))
 for(const t of [99,118]){const A=at(26.1,t),B=at(29,t);b.poly([[A[0],4.95,A[1]],[B[0],4.95,B[1]],[B[0],6.55,B[1]],[A[0],6.55,A[1]]],K.paint,white)}
 for(const y of [4.93,6.56])b.line(Array.from({length:13},(_,i)=>{const [u,v]=at(26.07,99+19*i/12);return [u,y,v]}),.035,4,K.paint,white)
 // 丸い穴。二個一組で壁を巡る
 for(const t of [88.5,97.7,106.6,115.1,149.6,158.6,167.5])for(const s of [-1,1])for(const o of [-1.65,1.65]){
  const f=ring(lining(11.1)-.1,s*t+o,11.1,-.27),n=mobile?12:22
  b.tube(f(0,0,-.05),f(0,0,.05),.3,n,K.steel,tone(0xb5b0a3),.265);h.tube(f(0,0,.0),f(0,0,.012),.262,n,K.black,tone(0x4b4a46),.262,true);h.tube(f(0,0,.014),f(0,0,.02),.17,n,K.black,black,.17,true)
 }
 // 誘導灯。緑の面と白い矢印だけを再現する
 const sign=(f,s)=>{b.box(f,-.2,.2,-.1,.1,-.03,.03,K.paint,white);for(const k of [-1,1]){const z=k*.032,q=(a,y)=>f(a*k*s,y,z);b.poly([q(-.185,-.085),q(.185,-.085),q(.185,.085),q(-.185,.085)],K.glow,tone(0x2fae6b),1.25);const w=(a,y)=>f(a*k*s,y,z*1.06);b.poly([w(-.02,-.016),w(.09,-.016),w(.09,.016),w(-.02,.016)],K.glow,one,1.1);b.poly([w(.08,-.05),w(.15,0),w(.08,.05)],K.glow,one,1.1)}}
 for(const g of gates)sign(ring(lining(3.35)-.45,g.t+g.way*(mouth[1]+1.2),3.35),-g.way)
 for(const s of [-1,1]){sign(ring(inner+.16,s*11.2,2.75),s);sign(ring(lining(2.6)-.4,s*110.5,2.6),s)}
 // ---- 舞台。白い布の前掛け、灰色の床、木の四角い床、黒い吊幕、折れた白い板壁
 const n=mobile?48:84,sg=tone(0xaaa79c)
 b.sheet(n,1,(i,j)=>{const a=i/n*2*PI,r=stage.r-(j?.02:0);return [[stage.u+r*cos(a),j?stage.h-.05:0,r*sin(a)]]},K.skirt,tone(0xdad8cf))
 b.sheet(n,1,(i,j)=>{const a=i/n*2*PI,r=stage.r+(j?.015:.015);return [[stage.u+r*cos(a),j?stage.h:stage.h-.06,r*sin(a)]]},K.paint,tone(0x8d8a80))
 b.sheet(n,2,(i,j)=>{const a=i/n*2*PI,r=[.001,6,stage.r+.015][j];return [[stage.u+r*cos(a),stage.h,r*sin(a)]]},K.floor,[.86,.86,.86])
 {const f=flat(stage.u-.5,stage.h,0),W=3.65
  b.box(f,-W,W,.01,.16,-W,W,K.wood,tone(0xb48449));b.box(f,-W-.02,W+.02,.0,.05,-W-.02,W+.02,K.wood,tone(0x6e4a26),0,15)
  for(const [a,c] of [[-1,-1],[-1,1],[1,-1],[1,1]])b.box(f,a*W-.09,a*W+.09,.16,.62,c*W-.09,c*W+.09,K.wood,tone(0xb98a50))
 }
 {const D=drape,f=flat(D.u,0,D.v),m=14
  b.sheet(m*4,1,(i,j)=>{const v=(i/m/4-.5)*D.w;return [f(.05*sin(i*1.35)+.02*sin(i*.53),j?D.h:D.y,v)]},K.drape,tone(0x202229))
  for(const y of [D.h+.05,D.h+.35])for(const u of [-.15,.15])b.tube(f(u,y,-D.w/2-.25),f(u,y,D.w/2+.25),.025,5,K.black,black)
  for(let i=0;i<=11;i++){const v=(i/11-.5)*(D.w+.5);for(const u of [-.15,.15])b.tube(f(u,D.h+.05,v),f(u,D.h+.35,v+(i<11?(D.w+.5)/11:0)),.012,4,K.black,black)}
  for(const v of [-2,0,2])h.tube(f(0,D.h+.35,v),f(0,13,v),.007,3,K.black,black)
 }
 for(const [p,q] of flats){
  const dx=q[0]-p[0],dz=q[1]-p[1],l=hypot(dx,dz),f=(a,y,c)=>[p[0]+dx/l*a-dz/l*c,y,p[1]+dz/l*a+dx/l*c]
  b.box(f,0,l,0,3.4,-.03,.03,K.paint,tone(0xdcd6c6));for(const s of [-1,1])b.box(f,.01,.05,0,3.4,s*.03,s*.036,K.paint,tone(0xaaa593),0,s>0?1:2)
  if(abs(l-3.28)<.05){for(const s of [-1,1])b.poly([f(.8,.02,s*.037),f(1.75,.02,s*.037),f(1.75,2.2,s*.037),f(.8,2.2,s*.037)],K.paint,tone(0xb8b19e))}
 }
 // ---- 吊物。はしご形のバトン、上の黒い箱、天井の溝から下がる棒、垂れた配線
 const ladder=(u,y,V,o=0)=>{
  const seg=mobile?4:6
  for(const d of [0,.46])h.tube([u,y+d,o-V],[u,y+d,o+V],.024,seg,K.black,black)
  const m=Math.round(V*2/.62);for(let i=0;i<=m;i++){const v=o-V+2*V*i/m;h.box((a,c,e)=>[u+a,c,v+e],-.011,.011,y,y+.46,-.016,.016,K.black,black,0,15)}
 }
 for(const [i,t] of trusses.entries()){
  ladder(t.u,t.y,span)
  for(const v of [-8.5,-5.1,-1.7,1.7,5.1,8.5]){
   const c=ceiling(hypot(t.u,v)),x=t.u+.02;h.tube([x,t.y+.46,v],[x,c,v],.006,3,K.black,black)
   if((i+v*10|0)%3)h.tube([x+.3,c-1.35,v],[x+.3,c,v],.035,mobile?5:8,K.black,black,.035,true)
  }
  for(const v of t.n?[-6.6,-3.3,3.3,6.6]:[-2.2,2.2])h.box((a,c,e)=>[t.u+a,c,v+e],-.16,.16,t.y+.52,t.y+.86,-.95,.95,K.black,black)
  const wire=[];for(let j=0;j<=22;j++){const v=-span+2*span*j/22;wire.push([t.u+.05*sin(j*2.1),t.y+.5+.1*sin(j*1.7+i),v])}h.line(wire,.018,3,K.black,black)
  for(const v of [-7.4+i*.4,2.6+i*.3]){const c=ceiling(hypot(t.u,v)),pts=[];for(let j=0;j<=6;j++)pts.push([t.u+.5*sin(j/6*PI),t.y+.5+(c-t.y-.5)*j/6,v+.25*sin(j/6*PI*2)]);h.line(pts,.02,mobile?3:5,K.black,black)}
 }
 for(const [u,v] of [[5.2,-13],[5.2,13],[12,12.6]])ladder(u,12.4,1.9,v)
 for(const [u,v,y] of arrays)for(const o of [-.25,.25])h.tube([u,y,v+o],[u,ceiling(hypot(u,v)),v+o],.01,3,K.black,black)
 return {main:b,hang:h,glass}
}
