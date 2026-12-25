// 宴の2階。来場写真と施工写真で読める什器・看板を、館の軸 b,d の実寸で組む。
// 出展は2025年4月13日〜5月12日。5月以降の千房・杵屋の設えは入れない。
import {front,arc,len,lerp,lamps,F2} from './hall-w05-parts.js'
import {uv} from './hall-w05-print.js'
import {film,goals} from './hall-w05-walk.js'
import {lift,TOP} from './hall-w05-lower.js'
const white=0xf0eee8,cream=0xe5e0d5,black=0x18191c,iron=0x4b4c4f,wood=0xcfb088,oak=0xd8bd94,steel=0xb4b8ba,aluminium=0xd3d5d5
const charcoal=0x424246,green=0x457a63,grey=0x8f9296
const Y=h=>F2+h
// 進行方向の右手へ w だけずらした線。印刷は右手側から読める。
const right=(p,q,w)=>{const l=len(p,q),x=(q[1]-p[1])/l*w,y=-(q[0]-p[0])/l*w;return [[p[0]+x,p[1]+y],[q[0]+x,q[1]+y]]}
const angle=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0])
function kit(o,route,mobile){
 // 縦格子。裏板の前に角材を並べる。
 o.slats=(p,q,t=TOP,color=0xe4e2dc,pitch=.104,back=0x3b3c3e)=>{
  const l=len(p,q),n=Math.round(l/pitch),a=angle(p,q)
  const [r,s]=right(p,q,-.055);o.sheet(r,s,F2,t,back)
  for(let i=0;i<n;i++)o.box(lerp(p,q,(i+.5)/n),.05,.07,F2+.004,t,color,0,a)
 }
 // 白いポールと樹脂の鎖。黒い輪のある丸い台座。
 o.queue=(pts,stopped=true)=>{
  o.part('上階の什器')
  pts.forEach((p,i)=>{
   o.turnBody(p,[[Y(.003),.17],[Y(.013),.17]],0x26272a,0,18);o.turnBody(p,[[Y(.013),.158],[Y(.024),.15]],0xf2f1ee,0,18)
   o.cyl(p,.019,Y(.02),Y(.93),0xf0efec,0,8);o.ball(p,Y(.94),.026,0xf0efec,0,8)
   if(!i)return
   const q=pts[i-1],l=len(p,q),n=Math.max(5,Math.round(l/.1)),at=t=>{const [b,d]=lerp(q,p,t);return [b,d,Y(.88-.17*l*(4*t*(1-t))*.8)]}
   if(mobile){for(let j=0;j<8;j++)o.rod(at(j/8),at((j+1)/8),.011,0xe9e8e4,0,4);return}
   for(let j=0;j<n;j++)link(at(j/n),at((j+1)/n),j%2)
  })
  function link(a,b,turned){
   const m=a.map((v,i)=>(v+b[i])/2),h=[(b[0]-a[0])*.62,(b[1]-a[1])*.62,(b[2]-a[2])*.62],l=Math.hypot(h[0],h[1])||1
   const n=turned?[0,0,.017]:[-h[1]/l*.017,h[0]/l*.017,0]
   for(const s of [-1,1])o.rod(m.map((v,i)=>v-h[i]*.5+n[i]*s),m.map((v,i)=>v+h[i]*.5+n[i]*s),.0052,0xf0efec,0,3)
   for(const e of [-1,1])o.rod(m.map((v,i)=>v+h[i]*.5*e-n[i]),m.map((v,i)=>v+h[i]*.5*e+n[i]),.0052,0xf0efec,0,3)
  }
  if(stopped)route.stop(2,.05,...pts)
 }
 o.frame=(name,p,q,y,h,w=.028,color=0x231f1e,glow=.05)=>{
  // 額・画面。壁から少し出た箱に印刷を重ねる。p→q は読む方向。
  const [a,b]=right(p,q,.018),m=lerp(p,q,.5),l=len(p,q)
  const [c]=right(p,q,.01),n=[c[0]-p[0],c[1]-p[1]]
  o.box([m[0]+n[0],m[1]+n[1]],l+2*w,.034,y-w,y+h+w,color,18,angle(p,q))
  const f=1.6;o.image(uv(name),[[p[0]+(a[0]-p[0])*f,p[1]+(a[1]-p[1])*f],[q[0]+(b[0]-q[0])*f,q[1]+(b[1]-q[1])*f]],y,h,glow)
 }
 return o
}
function shell(o,mobile){
 const {part,slab,sheet,rod,wall,ring,turnBody,image,path,face}=o
 part('上階の床')
 const A=front(.35,-.3),B=front(18.35,-.3)
 slab([A,B,[18.4,6.9],[.15,6.9]],F2,0xffffff,2)
 slab([[2.1,6.9],[18.4,6.9],[18.4,10.6],[2.1,10.6]],F2,0xffffff,2)
 slab([[.15,6.9],[.3,6.9],[.3,10.6],[.15,10.6]],F2,0xffffff,2)
 slab([[.15,10.6],[18.4,10.6],[18.4,23.4],[.15,23.4]],F2,0xffffff,2)
 part('上階の壁')
 const line=[A,[.15,6.9],[.15,23.4],[18.4,23.4],[18.4,6.9],B]
 for(let i=1;i<line.length;i++)sheet(line[i-1],line[i],F2-.1,9.62,black)
 // 外壁の立体（マグロの胴）は正面の裏へ約0.47m入る。その高さだけ内壁を後退させる。
 const A2=front(.35,-.68),B2=front(18.35,-.68);sheet(B,A,F2-.1,7.9,black);sheet(B2,A2,7.9,9.62,black);face([[...A,7.9],[...B,7.9],[...B2,7.9],[...A2,7.9]],black,0)
 // 仕切りの内側へ入らない前室側と裏手をふさぐ板。
 wall([[2.75,4.32],[5,4.4]],F2,TOP,.1,white);wall([front(2.95,-.36),front(8.2,-.36)],F2,TOP,.06,cream)
 part('上階の天井')
 slab([A,B,[18.4,23.4],[.15,23.4]],9.58,0x7b7c7c,13)
 // 立体トラス。交点は球状の継手、上弦・下弦・斜材を分ける。
 const s=2.02,X=Array.from({length:9},(_,i)=>1.1+s*i),Z=Array.from({length:11},(_,i)=>2.2+s*i)
 const n=mobile?3:5,inside=(b,d)=>d>.2+.157*b&&d<23.3&&b>.2&&b<18.35,lo=8.34,hi=9.42
 const chord=(a,b,r)=>{if(inside(a[0],a[1])&&inside(b[0],b[1]))rod(a,b,r,0x767b7e,3,n)}
 for(const b of X)for(const d of Z){
  if(!inside(b,d))continue
  o.ball([b,d],lo,.062,0x6d7275,3,mobile?5:8)
  chord([b,d,lo],[b+s,d,lo],.036);chord([b,d,lo],[b,d+s,lo],.036)
  const c=[b+s/2,d+s/2,hi];if(!inside(c[0],c[1]))continue
  chord(c,[c[0]+s,c[1],hi],.034);chord(c,[c[0],c[1]+s,hi],.034)
  for(const [u,v]of [[0,0],[s,0],[0,s],[s,s]])chord(c,[b+u,d+v,lo],.024)
 }
 part('上階の什器')
 for(const [b,d]of lamps){
  rod([b,d,8.3],[b,d,8.02],.012,black,3,4)
  turnBody([b,d],[[8.05,.055],[7.96,.075],[7.86,.09],[7.74,.2],[7.63,.255],[7.6,.26]],0x232427,3,mobile?12:20)
  turnBody([b,d],[[7.612,.236],[7.606,.236]],0xfff4dc,4,mobile?12:20)
 }
 // 黒いレールと円筒の照明。壁の展示へ向く。
 const rails=[[[6.4,9.7],[4.5,14.9],[3.2,13.2]],[[8.3,4.6],[8.3,8.6],[6.1,6.8]],[[11.8,5.1],[15.2,6.4],[14.4,8.2]],[[5.2,14.4],[11.2,17.9],[7.2,17]],[[16.7,11.2],[16.7,18.8],[17.6,15]],[[8.4,5.6],[11.9,5.6],[10.1,3.9]]]
 for(const [p,q,aim]of rails){
  path([[...p,Y(3.05)],[...q,Y(3.05)]],.016,black,0,4)
  for(const t of [.06,.94])rod([...lerp(p,q,t),Y(3.05)],[...lerp(p,q,t),8.34],.004,black,0,3)
  for(const t of [.12,.36,.64,.88]){
   const c=lerp(p,q,t),l=len(c,aim)||1,v=[(aim[0]-c[0])/l*.13,(aim[1]-c[1])/l*.13]
   rod([...c,Y(2.98)],[c[0]+v[0],c[1]+v[1],Y(2.84)],.038,black,0,mobile?6:10)
   rod([c[0]+v[0]*.99,c[1]+v[1]*.99,Y(2.842)],[c[0]+v[0]*1.03,c[1]+v[1]*1.03,Y(2.836)],.03,0xfff2d6,4,mobile?6:10)
  }
 }
 // 布の輪。写真柄は確認できた菓子・麺・手仕事だけ。残りは施工写真の無地の布色。
 part('上階の布')
 const veil=(c,r,a,b,y,h,color,rz=r)=>{
  const k=Math.max(8,Math.round(Math.abs(b-a)/(mobile?14:8))),p=arc(c,r,a,b,k,rz)
  let u=0
  for(let i=1;i<p.length;i++){sheet(p[i-1],p[i],y,y+h,color,8,u);u+=len(p[i-1],p[i])}
  for(let i=0;i<p.length;i+=Math.ceil(k/6))rod([...p[i],y+h],[...p[i],8.34],.004,0x808489,3,3)
  path(p.map(q=>[...q,y+h]),.009,0xb6b8b8,3,3)
 }
 const picture=(name,c,r,a,b,y,h,k=16)=>{const p=arc(c,r+.006,a,b,k),q=arc(c,r-.006,b,a,k);image(uv(name),p,y,h,.16);image(uv(name),q,y,h,.16)}
 const M=[8.1,13.3],C=[13.4,5.5],L=[15.05,14.9]
 veil(M,3.05,-200,95,Y(2.88),.62,0xa59cc0);veil(M,2.3,150,290,Y(3.34),.6,0x8d8a92)
 veil(M,2.3,-70,150,Y(3.34),.6,0x776b63);picture('cloth2',M,2.3,-60,62,Y(3.35),.58);picture('cloth1',M,2.3,66,146,Y(3.35),.58,12)
 veil(C,3.15,85,265,Y(2.95),.66,0xa99e98);picture('cloth1',C,3.15,130,232,Y(2.96),.64);picture('cloth2',C,3.15,60,128,Y(2.96),.64,12)
 veil(C,3.15,-20,60,Y(2.95),.66,0xb7a2a5);veil(C,2.35,40,300,Y(2.72),.5,0x7f93c4)
 veil(L,1.95,0,360,Y(2.98),.56,0xc7cbd6,4.15);veil(L,2.75,110,330,Y(3.18),.5,0xb9c68a,5.1)
 veil([7.75,6.15],2.55,110,330,Y(3.02),.55,0xa9b7c9)
 // 煙感知器。2階トラス下弦に写る白い円盤。
 for(const p of [[6.8,8.7],[12.6,12.2],[9.7,5.9],[4.4,13.3],[14.2,18.2]])turnBody(p,[[8.18,.03],[8.15,.1],[8.1,.115],[8.07,.06]],0xe6e2d3,0,14)
}
function entry(o,route){
 const {part,slab,wall,sheet,image,box,face,rod,ball}=o
 part('上階の壁')
 // 階段を上がった先の白い縦格子。写真では黒い壁との間に小さな石庭がある。
 o.slats([.36,10.98],[.36,14.18]);sheet([.3,10.95],[.3,14.25],F2,TOP,0x2b2c2e)
 wall([[2.45,10.96],[6.98,9.12]],F2,TOP,.12,0x3a3b3e,5)
 // 同じ壁の点検用の黒い扉。来場写真では調理相談台の左奥。
 {const p=lerp([2.45,10.96],[6.98,9.12],.62),q=lerp([2.45,10.96],[6.98,9.12],.82)
  const [a,b]=right(q,p,.066);sheet(a,b,F2+.01,Y(2.12),0x303134);for(const e of [a,b])rod([...e,F2],[...e,Y(2.12)],.008,0x18191b,3,4)
  rod([...a,Y(2.12)],[...b,Y(2.12)],.008,0x18191b,3,4);const h=lerp(a,b,.12);ball(h,Y(1),.026,steel,3,8)}
 // 石庭。白砂利と三つの石、黒い見切り。
 part('上階の床')
 const bed=[[.4,12.3],[1.1,12.85],[1.92,14.4],[.4,14.17]]
 slab(bed,Y(.045),0xd9d7d0,10);for(let i=0;i<2;i++)wall([bed[i],bed[i+1]],F2,Y(.06),.03,0x55575a,3)
 part('上階の什器')
 const stone=(b,d,w,l,h,tone,seed)=>{
  // 割れ肌の残る庭石。上面の稜線を不規則にして球へ見せない。
  const n=13,r=(i,s)=>.88+.12*Math.sin(seed*7.1+i*1.45+s*2.3),ringAt=(s,y,k)=>Array.from({length:n},(_,i)=>{const t=i/n*6.283,c=r(i,s)*k;return [b+w*c*Math.cos(t),d+l*c*Math.sin(t),y*(1+.13*Math.sin(seed+i*.97))]})
  const rows=[ringAt(0,0,1),ringAt(.5,h*.34,1.02),ringAt(1.1,h*.68,.86),ringAt(1.8,h*.93,.5)].map(q=>q.map(([x,z,y])=>[x,z,Y(.03)+y])),top=[b+w*.08,d-l*.05,Y(.03)+h]
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){const k=(i+1)%n;face([rows[j][i],rows[j][k],rows[j+1][k]],tone-(i%3)*0x060606,0);face([rows[j][i],rows[j+1][k],rows[j+1][i]],tone-(i%2)*0x050505,0)}
  for(let i=0;i<n;i++)face([rows[3][i],rows[3][(i+1)%n],top],tone,0)
 }
 stone(.76,13.86,.23,.19,.34,0xc3bbad,1.3);stone(1.33,13.97,.37,.18,.21,0xc6beb0,2.2);stone(.67,12.98,.14,.2,.17,0xb8b0a3,4.1)
 // 黒皮鉄の壁と、角の丸い入口。
 part('上階の壁')
 const P=[.35,14.2],Q=[2.35,14.5],R=[3.4,14.8]
 wall([P,Q],F2,TOP,.1,iron,5)
 for(const t of [.34,.67]){const p=right(...[lerp(P,Q,t),Q],.053)[0];rod([...p,F2],[...p,TOP],.0022,0x222326,3,3)}
 const l=len(Q,R),at=(u,y,w)=>{const p=lerp(Q,R,u/l),q=right(Q,R,w);return [p[0]+q[0][0]-Q[0],p[1]+q[0][1]-Q[1],y]}
 const x0=.085,x1=l-.085,h=2.06,r=.17,curve=[[x0,0],[x0,h-r],...arc([x0+r,h-r],r,180,90,6),...arc([x1-r,h-r],r,90,0,6),[x1,h-r],[x1,0]]
 for(const w of [.05,-.05]){
  face([at(0,F2,w),at(x0,F2,w),at(x0,TOP,w),at(0,TOP,w)],iron,5,[0,x0,x0,0]);face([at(x1,F2,w),at(l,F2,w),at(l,TOP,w),at(x1,TOP,w)],iron,5,[x1,l,l,x1])
  for(let i=1;i<curve.length;i++){const [a,y]=curve[i-1],[b,z]=curve[i];if(b>a+.001)face([at(a,Y(y),w),at(b,Y(z),w),at(b,TOP,w),at(a,TOP,w)],iron,5,[a,b,b,a])}
 }
 for(let i=1;i<curve.length;i++){const [a,y]=curve[i-1],[b,z]=curve[i];face([at(a,Y(y),.05),at(b,Y(z),.05),at(b,Y(z),-.05),at(a,Y(y),-.05)],0x2a2b2d,3)}
 box([3.5,14.88],.2,.16,F2,TOP,wood,1,angle(P,Q))
 {const [a,b]=right(P,Q,.056),m=len(P,Q);image(uv('tea'),[lerp(a,b,.6/m),lerp(a,b,1.94/m)],Y(.7),1.746,.1)}
 // 縦格子の前の木札。
 box([.41,13.42],.02,.54,Y(1.46),Y(2.12),0xe0d6ae,0);image(uv('wabi'),[[.424,13.22],[.424,13.62]],Y(1.46),.66)
}
function tearoom(o,route){
 const {part,slab,wall,sheet,image,box,turnBody,ring,rod,cyl}=o
 // 茶室は上映のため暗い。塗色を落として、天井灯の影響を抑える。
 const mud=0x4d463c,plank=0x554330
 part('上階の壁')
 wall([[2.35,14.55],[2.35,16.2]],F2,TOP,.06,0x2c2b2a);wall([[3.42,14.85],[3.42,16.2]],F2,TOP,.06,0x2c2b2a)
 wall([[.5,16.2],[2.35,16.2]],F2,TOP,.08,mud);wall([[3.42,16.2],[5.18,16.2]],F2,TOP,.08,mud)
 box([2.885,16.2],1.05,.08,Y(2.06),TOP,mud)
 wall([[.5,16.2],[.5,21.6]],F2,TOP,.08,mud);wall([[5.18,16.2],[5.18,21.6]],F2,TOP,.08,mud);wall([[.5,21.6],[5.18,21.6]],F2,TOP,.08,mud)
 for(const b of [.56,5.12])sheet([b,16.24],[b,21.56],F2,Y(.44),0x3d3128,1)
 sheet([.54,21.55],[5.14,21.55],F2,Y(.44),0x4a3b2e,1)
 slab([[.54,16.24],[5.14,16.24],[5.14,21.56],[.54,21.56]],Y(.012),0x8b8a5b,9)
 slab([[2.38,14.5],[3.39,14.8],[3.39,16.24],[2.38,16.24]],Y(.006),0x3a3a3b,0)
 part('上階の天井')
 slab([[.5,16.2],[5.18,16.2],[5.18,21.6],[.5,21.6]],Y(2.46),plank,1);slab([[2.35,14.5],[3.45,14.8],[3.45,16.2],[2.35,16.2]],Y(2.5),0x242323,0)
 part('上階の什器')
 // 天井の映写機。来場写真の四つの白い筐体と換気格子。
 for(const [b,d]of [[1.35,18.4],[2.35,18.7],[3.55,18.7],[4.55,18.4]]){box([b,d],.31,.26,Y(2.16),Y(2.29),0x77777a);box([b,d],.05,.05,Y(2.29),Y(2.46),0x4a4a4c,3);cyl([b,d+.14],.035,Y(2.2),Y(2.25),0xb9c8d8,4,8)}
 for(let i=0;i<9;i++)box([2.85,20.42+i*.052],.9,.014,Y(2.43),Y(2.46),0x352b22)
 image(uv('view'),[[.68,21.53],[4.98,21.53]],Y(.46),1.752,.93)
 // 卓は黒塗り。釜と茶碗、柄杓を右寄りに置く。
 const c=[2.88,20.72]
 box(c,1.74,.46,Y(.29),Y(.335),0x141315,3);box(c,1.5,.34,Y(.235),Y(.29),0x0f0e10);box(c,1.34,.3,Y(.05),Y(.235),0x09090a)
 for(const s of [-1,1])for(let i=0;i<3;i++)box([c[0]+s*(.66+i*.045),c[1]],.05,.33,Y(.2+.03*i),Y(.24+.03*i),0x121113)
 const kettle=[c[0]+.34,c[1]];ring(kettle,.16,.21,0,360,Y(.338),Y(.35),0x1d1c1c,3,20)
 turnBody(kettle,[[Y(.34),.1],[Y(.37),.142],[Y(.47),.148],[Y(.53),.127],[Y(.545),.09],[Y(.56),.096],[Y(.575),.03],[Y(.597),.022]],0x1b1a1a,3,18)
 for(const s of [-1,1])ring([kettle[0]+s*.155,kettle[1]],.018,.03,0,360,Y(.49),Y(.505),0x1b1a1a,3,10)
 turnBody([c[0]-.16,c[1]],[[Y(.337),.035],[Y(.35),.038],[Y(.375),.062],[Y(.43),.072],[Y(.432),.066],[Y(.39),.05]],0x5f594b,0,16)
 cyl([c[0]+.68,c[1]],.035,Y(.4),Y(.45),0xa58d62,1,10);rod([c[0]+.68,c[1],Y(.425)],[c[0]+.44,c[1]-.06,Y(.41)],.006,0xa58d62,1,5);cyl([c[0]+.68,c[1]],.022,Y(.337),Y(.4),0x2c2a26,0,8)
 route.stop(2,.28,[2.05,20.72],[3.7,20.72])
}
function history(o){
 const {part,wall,image,box,sheet,rod,ball,face}=o
 part('上階の壁')
 const p=[3.6,14.92],q=[10.9,19.1]
 wall([p,q],F2,TOP,.12,charcoal,5)
 const [a,b]=right(p,q,.066),l=len(p,q);image(uv('history'),[lerp(a,b,.12/l),lerp(a,b,(l-.12)/l)],Y(.36),(l-.24)*470/2040,.12)
 // 奥の控えへ続く暗い通路は展示動線に含まれない。白い扉で終える。
 const u=[13,22]
 wall([q,u],F2,TOP,.1,0x2f3033);{const [e,f]=right(q,u,.055),m=len(q,u);sheet(lerp(e,f,.42),lerp(e,f,.42+.92/m),F2+.01,Y(2.1),0xd9d7d0);image(uv('staff'),[lerp(e,f,.42+.2/m),lerp(e,f,.42+.72/m)],Y(1.5),.15);ball(lerp(e,f,.42+.08/m),Y(1),.027,steel,3,8)}
 image(uv('exit'),right(lerp(q,u,.42),lerp(q,u,.6),.07),Y(2.3),.2,.9)
}
function lab(o,route){
 const {part,wall,image,box,sheet,rod,ball,ring,slab,put,at,cyl,face,path}=o
 part('上階の壁')
 const p=[13,22],q=[16.98,20.3]
 wall([p,q],F2,TOP,.12,green)
 {const l=len(p,q),[a,b]=right(p,q,.066),s=u=>lerp(a,b,u/l);image(uv('lab'),[s(.55),s(2.95)],Y(1.12),1.015,.24)
  for(const y of [1.1,2.15])rod([...s(.52),Y(y)],[...s(2.98),Y(y)],.018,aluminium,3,4);for(const u of [.52,1.76,2.98])rod([...s(u),Y(1.1)],[...s(u),Y(2.15)],.018,aluminium,3,4)
  const m=lerp(p,q,1.75/l),n=right(p,q,.2)[0];box([m[0]+n[0]-p[0],m[1]+n[1]-p[1]],2.5,.32,Y(.99),Y(1.04),white,0,angle(p,q));box([m[0]+n[0]-p[0],m[1]+n[1]-p[1]],2.42,.26,F2,Y(.99),0x2f6553,0,angle(p,q))
  sheet(s(3.2),s(4.05),F2+.01,Y(2.1),0x376f58);ball(s(3.28),Y(1),.027,steel,3,8);image(uv('staff'),[s(3.4),s(3.88)],Y(1.55),.14)}
 wall([[16.98,20.3],[17.7,19.3]],F2,TOP,.1,white)
 // 右側壁。内照の食材棚を深さ12cmの桟で仕切る。
 sheet([17.7,19.3],[17.7,12.55],F2,Y(.9),white);sheet([17.7,19.3],[17.7,12.55],Y(2.34),TOP,white);sheet([17.7,19.3],[17.7,12.55],Y(.9),Y(2.34),0xf3e8cd)
 image(uv('shelf'),[[17.69,19.24],[17.69,12.61]],Y(.92),1.404,.62)
 for(let i=0;i<=15;i++)box([17.64,12.61+i*.442],.12,.014,Y(.92),Y(2.324),aluminium,3)
 for(let j=0;j<=3;j++)box([17.64,15.925],.12,6.64,Y(.914+j*.468),Y(.928+j*.468),aluminium,3)
 part('上階の什器')
 // 棚の前寄りの実物見本。印刷と同じ区画に、球・根菜・箱を重ねて奥行きを残す。
 for(let i=0;i<15;i++)for(let j=0;j<3;j++){
  const m=((14-i)*7+j*5)%15,c=[17.61,12.83+i*.442],y=Y(.934+(2-j)*.468)
  const col=14-i,kind=(col*7+j*5)%15
  if(kind>=5&&kind<7){ball([c[0],c[1]-.05],y+.055,.052,0xc2352c,0,10);ball([c[0],c[1]+.07],y+.05,.047,0xd74e34,0,10)}
  else if(kind>=8&&kind<10)for(let k=0;k<3;k++)ball([c[0],c[1]-.08+k*.08],y+.04,.034,0x5a4183,0,8,.04)
  else if(kind>=11&&kind<13){ball(c,y+.06,.062,0xeee7d4,0,10,.055);rod([...c,y+.1],[c[0],c[1]+.07,y+.2],.012,0x69984a,0,5)}
  else if(kind===7)box(c,.07,.2,y,y+.05,0xc44f46)
 }
 part('上階の壁')
 o.slats([17.66,12.52],[17.66,9.5]);o.slats([17.6,9.5],[15.42,7.98]);
 // 楕円の調理体験台。紺から緑へ移る腰板と白い天板。係の出入口は、来場写真の客側正面を避けて緑の壁寄り。
 part('上階の什器')
 const c=[15.05,14.9],n=34,a0=-218,a1=118,outer=(k=0)=>arc(c,1.5+k,a0,a1,n,4.2+k),inner=(k=0)=>arc(c,.92+k,a0,a1,n,3.62+k)
 const strip=(P,Q,y,color)=>{for(let i=1;i<P.length;i++)face([[...P[i-1],y],[...P[i],y],[...Q[i],y],[...Q[i-1],y]],color,0)}
 const skin=(P,y,t,color,k=0)=>{let u=0;for(let i=1;i<P.length;i++){const l=len(P[i-1],P[i]);sheet(P[i-1],P[i],y,t,color,k,u);u+=l}}
 skin(outer(-.03),Y(.06),Y(.82),0x1b3f55,15);skin(outer(-.09),F2,Y(.06),0x1a1c20);skin(inner(.03),F2,Y(.82),0xdedcd5);skin(outer(),Y(.82),Y(.87),white);skin(inner(),Y(.82),Y(.87),white);strip(outer(),inner(),Y(.87),0xf6f4ef);strip(outer(),inner(),Y(.82),0xd6d3cc)
 for(const a of [a0,a1]){const [p]=arc(c,1.5,a,a,1,4.2),[q]=arc(c,.92,a,a,1,3.62);sheet(p,q,F2,Y(.87),0x2a5a55)}
 for(let i=2;i<n;i+=5){const P=outer(-.028)[i];rod([...P,Y(.07)],[...P,Y(.82)],.004,0x0f1c26,0,3)}
 box([15.05,14.9],.52,2.5,F2+.05,Y(.84),0x2c6657,15);box([15.05,14.9],.6,2.6,Y(.84),Y(.88),0xf6f4ef)
 // 茶の試飲展示。小箱を4段に載せ、来場写真の三つの札を立てる。
 const shelfAt=(a,turned)=>{const [p]=arc(c,1.2,a,a,1,3.9),t=a*Math.PI/180,g=Math.atan2(4.2*Math.sin(t),1.5*Math.cos(t))+Math.PI/2
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){const s=-.2+i*.1,w=.12-j*.07,x=p[0]+Math.cos(g)*s+Math.sin(g)*w,y=p[1]+Math.sin(g)*s-Math.cos(g)*w
   box([x,y],.086,.055,Y(.88+j*.055),Y(.925+j*.055),[0xe9e4da,0x3c3536,0xd9a7b6,0x6a7f6a][(i+j*2+turned)%4],0,g)}
  part('上階のガラス');for(let j=0;j<4;j++){const w=.12-j*.07;box([p[0]+Math.sin(g)*w,p[1]-Math.cos(g)*w],.54,.075,Y(.874+j*.055),Y(.88+j*.055),0xd9e7ea,0,g)};part('上階の什器')
  return [p,g]}
 ;[[222,'tag1'],[204,null],[184,'tag3'],[163,null],[150,'tag2'],[243,null],[270,'tag2'],[88,null]].forEach(([a,tag],i)=>{
  if(a>112&&a<146)return
  const [p,g]=shelfAt(a,i);if(!tag)return
  const s=[p[0]+Math.cos(g)*.34,p[1]+Math.sin(g)*.34],e=[p[0]+Math.cos(g)*.76,p[1]+Math.sin(g)*.76],m=lerp(s,e,.5)
  rod([...m,Y(.87)],[...m,Y(1.44)],.006,steel,3,5);ring(m,0,.07,0,360,Y(.872),Y(.878),steel,3,12)
  o.box(m,.424,.008,Y(1.358),Y(1.642),0xf2eeea,0,g);image(uv(tag),right(s,e,.006),Y(1.36),.28,.1);image(uv(tag),right(e,s,.006),Y(1.36),.28,.1)
 })
 // 紙コップと白い案内紙。
 for(const a of [213,194,174,156,232,255,285,60]){const [p]=arc(c,1.3,a,a,1,4),t=a*.7;for(let i=0;i<3;i++)cyl([p[0]+.07*Math.cos(t+i*2.1),p[1]+.07*Math.sin(t+i*2.1)],.026,Y(.872),Y(.94+i*.012),0xf5f2ea,0,8);slab([[p[0]-.1,p[1]+.16],[p[0]+.1,p[1]+.18],[p[0]+.09,p[1]+.32],[p[0]-.11,p[1]+.3]],Y(.874),a%2?0xe08d93:0xf3f1ea,0)}
 const line=[];for(let i=0;i<=16;i++)line.push(arc(c,1.32,i*22.5,i*22.5,1,4.02)[0])
 route.stop(2,.2,...line);route.stop(2,.3,[15.05,11.6],[15.05,18.2])
 o.queue([[12.75,16.5],[12.62,15.2],[12.62,13.9]])
}
function meetup(o,route){
 const {part,ring,image,sheet,box,cyl,rod,turnBody,ball,slab,face,wall,path,board}=o
 const c=[8.1,13.3],face0=51,at=(r,a)=>[c[0]+r*Math.cos(a*Math.PI/180),c[1]+r*Math.sin(a*Math.PI/180)]
 part('上階の什器')
 // 上の白い輪は底面が開き、暖色の帯状灯で内側を照らす。
 ring(c,1.93,2.05,0,360,Y(2.5),Y(3.16),white,0,56);ring(c,1.52,2.12,0,360,Y(2.4),Y(2.5),0xf4f1ea,0,56);ring(c,1.6,1.64,-60,160,Y(2.392),Y(2.399),0xffe2ae,4,40)
 const R=2.056,out=(name,a,b,y=2.53,h=.6)=>image(uv(name),arc(c,R,a,b,14),Y(y),h,.14),ins=(name,a,b,y=2.55,h=.52)=>image(uv(name),arc(c,1.924,a,b,14),Y(y),h,.1)
 out('goiyan',-103,-9);out('vinegar',-7,37);out('tamanoi',55,117);ins('goiyan',296,214);ins('tamanoi',206,152)
 // 柱3本。前の棚の端と、奥の木壁に接する。
 for(const a of [18,78,228]){cyl(at(1.72,a),.045,F2,Y(2.42),aluminium,3,12);cyl(at(1.72,a),.09,F2,Y(.02),aluminium,3,12)}
 // 前面の棚。上から看板、写真付きの説明、商品見本、冊子。
 const a0=face0-50,a1=face0+48,shelf=(y,r0=1.55,r1=2.02)=>ring(c,r0,r1,a0,a1,Y(y),Y(y+.045),0xe9e7e1,0,26)
 for(const y of [.17,.55,.98,1.42])shelf(y)
 ring(c,1.5,1.98,a0+4,a1-4,F2,Y(.17),0xdedcd6,0,26)
 ring(c,1.93,1.96,a0+1,a1-1,Y(1.5),Y(2.07),0xefebe1,0,26);image(uv('ideal'),arc(c,1.968,a0+2,a1-2,20),Y(1.52),.54,.22)
 // 斜めの説明板。棚の円弧に沿って一枚ずつ立てる。
 const panel=(name,a,w,h,y,r=1.94,glow=.1)=>{const t=(a+90)*Math.PI/180,m=at(r,a),v=[Math.cos(t)*w/2,Math.sin(t)*w/2],n=[Math.cos(a*Math.PI/180)*h*.36,Math.sin(a*Math.PI/180)*h*.36],L=[m[0]-v[0],m[1]-v[1]],Q=[m[0]+v[0],m[1]+v[1]],T=[L[0]-n[0],L[1]-n[1]],U=[Q[0]-n[0],Q[1]-n[1]],top=Y(y+h*.93)
  o.board(uv(name),[[...T,top],[...U,top],[...Q,Y(y)],[...L,Y(y)]],glow)
  face([[...T,top-.006],[...U,top-.006],[...Q,Y(y)-.006],[...L,Y(y)-.006]],0xf5f2ea,0)}
 panel('rice',face0-31,.66,.281,1.03);panel('aging',face0+33,.44,.287,1.03);panel('rice',face0+13,.5,.213,1.03);panel('notice',face0-38,.2,.283,.6);panel('aging',face0+38,.36,.235,.6);panel('notice',face0-17,.27,.38,.21,1.98);panel('notice',face0+17,.24,.34,.21,1.98)
 // 酢瓶、桐箱、甕。文字のない立体だけにし、読めない商品名は足さない。
 for(let i=0;i<5;i++){const p=at(1.83,face0-9+i*2.4);turnBody(p,[[Y(1.026),.026],[Y(1.13),.026],[Y(1.155),.012],[Y(1.19),.012]],[0xd49e45,0xc56538,0xe1c37a][i%3],3,10);cyl(p,.014,Y(1.19),Y(1.21),0xbb2b2d,0,8)}
 box(at(1.8,face0+3.5),.2,.05,Y(1.026),Y(1.25),0x2a2725,0,(face0+93)*Math.PI/180)
 turnBody(at(1.78,face0-14),[[Y(.596),.1],[Y(.65),.155],[Y(.76),.16],[Y(.83),.1],[Y(.85),.07],[Y(.9),.105],[Y(.92),.1]],0x55514a,0,16)
 box(at(1.76,face0+13),.6,.06,Y(.6),Y(.93),0x54442f,1,(face0+103)*Math.PI/180)
 // 桜の輪の盆と、瓶の並び。
 for(let i=0;i<4;i++)cyl(at(1.86,face0-25+i*3),.035,Y(.596),Y(.67),0x8d5a33,0,10)
 // 提灯5張。酢・す・紋・す・酢。灯りは提灯の中だけ。
 ;['lamp1','lamp2','lamp3','lamp2','lamp1'].forEach((name,i)=>{
  const a=face0-22+i*11,p=at(1.78,a),y=2.2
  turnBody(p,[-.17,-.155,-.12,-.06,0,.06,.12,.155,.17].map(h=>[Y(y+h),h<-.16||h>.16?.075:.158*Math.sqrt(1-(h/.2)**2)]),0xffdca4,6,18)
  for(const h of [-.18,.165])cyl(p,.078,Y(y+h),Y(y+h+.018),0x1d1b1a,0,14)
  rod([...p,Y(y+.18)],[...p,Y(2.4)],.004,0x1d1b1a,0,4)
  const l=arc(p,.1605,a-52,a+52,8);image(uv(name),l,Y(y-.125),.25,.62)
 })
 // 奥の木壁とモニター、相談用の湾曲した白い台。
 part('上階の壁')
 // 南側は開き、沿革の壁まで見通せる（施工写真 DSC03155）。木壁は階段寄りだけ。
 for(let i=0;i<11;i++){const p=at(1.98,170+i*4.9),q=at(1.98,170+(i+1)*4.9);sheet(p,q,F2,Y(2.42),wood,1,i*.17);const u=at(1.9,170+i*4.9),v=at(1.9,170+(i+1)*4.9);sheet(u,v,F2,Y(2.42),wood,1,i*.166)}
 sheet(at(1.9,170),at(1.98,170),F2,Y(2.42),wood,1);sheet(at(1.9,223.9),at(1.98,223.9),F2,Y(2.42),wood,1)
 o.frame('meettv',at(1.78,214),at(1.78,180),Y(1.35),.65,.03,0x1c1c1f,.95)
 part('上階の什器')
 ring(c,1.5,1.9,304,328,F2,Y(.16),0xe4e1d9,0,8);for(const y of [.55,.98,1.42,1.86])ring(c,1.55,1.95,304,328,Y(y),Y(y+.03),0xeeece6,0,8);sheet(at(1.5,303.6),at(1.98,303.6),F2,Y(2.42),wood,1);sheet(at(1.5,303),at(1.98,303),F2,Y(2.42),wood,1);sheet(at(1.98,303),at(1.98,303.6),F2,Y(2.42),wood,1)
 for(let i=0;i<7;i++)for(const y of [.58,1.01,1.45]){if((i+y*100)%3<1)continue;const p=at(1.76,306+i*3.2);turnBody(p,[[Y(y),.03],[Y(y+.12),.03],[Y(y+.16),.012]],[0xc33b33,0xe2c06d,0xeeeae0][(i+Math.round(y*7))%3],0,8)}
 const bar=(r0,r1,y,t,color,k)=>ring(c,r0,r1,234,298,Y(y),Y(t),color,k,18)
 bar(1.02,1.5,0,.96,0xe9e7e0,0);bar(.96,1.6,.96,1,0xf7f5f0,0);bar(.98,1,.03,.93,0xc7a87b,1)
 cyl([8.1,13.3],.03,F2,Y(.01),aluminium,3,10)
 for(const a of [40,95]){const p=at(.75,a);cyl(p,.17,Y(.68),Y(.72),0xf2f0ea,0,16);cyl(p,.022,F2,Y(.68),steel,3,8);cyl(p,.2,F2,Y(.02),steel,3,16)}
 // 消毒液の台と看板立て、周囲の鎖。写真の右前と左前。
 const p=at(2.5,face0+44);box(p,.32,.32,F2,Y(.03),0x232427,3);rod([...p,Y(.03)],[...p,Y(.92)],.013,0x232427,3,6);box(p,.2,.2,Y(.92),Y(.94),0x232427);turnBody(p,[[Y(.94),.034],[Y(1.09),.034],[Y(1.12),.012],[Y(1.17),.012]],0xe8eff3,0,10)
 o.queue([face0-85,face0-62,face0-40,face0-17,face0+6,face0+28,face0+54,face0+76].map(a=>at(2.62,a)))
 route.stop(2,1.95,c)
}
function filmWall(o,route){
 const {part,sheet,image,box,turnBody,ball,cyl,face,wall}=o
 part('上階の壁')
 const f=film.line(20),b=film.line(20,film.s<film.e===(film.p[0]>5)?.3:.3)
 let u=0
 for(let i=1;i<f.length;i++){sheet(f[i-1],f[i],F2,TOP,0xf4f2ec,0,u);sheet(b[i-1],b[i],F2,TOP,0x37383b);face([[...f[i-1],TOP],[...f[i],TOP],[...b[i],TOP],[...b[i-1],TOP]],white);u+=len(f[i-1],f[i])}
 sheet(f[20],b[20],F2,TOP,0xe7e4dd);sheet(f[0],b[0],F2,TOP,0xe7e4dd)
 sheet([6.98,9.12],b[20],F2,TOP,0x3a3b3e,5)
 const total=u,at=s=>{const t=s/total,a=(film.s+(film.e-film.s)*t)*Math.PI/180;return [film.p[0]+film.r*Math.cos(a),film.p[1]+film.r*Math.sin(a)]}
 // 手前端の縦格子。赤い案内と消火器のある側。
 {const [p,q]=right(at(.02),at(.42),.05);o.slats(p,q,TOP,0xa7a49d,.1)}
 part('上階の什器')
 const art=(name,s,y,w,h,k)=>o.frame(name,at(s-w/2),at(s+w/2),Y(y),h,.03,k)
 art('art1',.99,1.93,.35,.35,0xc3a673);art('art2',.72,1.24,.38,.45,0x231f1e);art('art3',1.26,1.24,.38,.45,0x231f1e)
 art('art6',3.98,1.93,.35,.35,0xc3a673);art('art4',3.72,1.24,.38,.45,0x5c5a56);art('art5',4.3,1.24,.38,.45,0x5c5a56)
 {const [p,q]=right(at(4.58),at(4.72),.006);image(uv('qr'),[p,q],Y(1.33),.14)}
 for(const [s,y]of [[.94,1.3],[1.5,1.3],[3.98,1.36],[4.53,1.12],[1.22,1.98],[3.68,2.0]]){const [p,q]=right(at(s-.04),at(s+.04),.008);sheet(p,q,Y(y),Y(y+.05),0xffffff)}
 const a=at(1.62),z=at(3.36),[p,q]=right(a,z,.05);o.frame('movie',p,q,Y(1.12),1.0,.02,0x131316,.95)
 // 展示台は直線。ガラスの中に、来場写真で確認した5点を金屏風の前へ置く。
 const [g,h]=right(a,z,.24),m=lerp(g,h,.5),t=angle(a,z),l=len(g,h)
 box(m,l+.2,.44,F2,Y(.62),0xf0eee9,0,t);box(m,l+.24,.48,Y(.62),Y(.65),0xf7f5f0,0,t)
 const spot=(i,w=0)=>{const x=lerp(g,h,.1+i*.2),[e]=right(g,h,w);return [x[0]+e[0]-g[0],x[1]+e[1]-g[1]]}
 for(let i=0;i<5;i++){
  const c=spot(i,.02),w=spot(i,-.13)
  if(i!==2){for(const s of [-1,1])box([w[0]+Math.cos(t)*s*.082,w[1]+Math.sin(t)*s*.082],.17,.008,Y(.66),Y(.9),0xc9a243,17,t+s*.22);turnBody(c,[[Y(.652),.11],[Y(.658),.135],[Y(.666),.138]],0x141316,3,20)}
  else box(c,.24,.19,Y(.652),Y(.66),0xa8202c,0,t)
 }
 const v=[Math.sin(t),-Math.cos(t)],off=(c,x,w)=>[c[0]+Math.cos(t)*x+v[0]*w,c[1]+Math.sin(t)*x+v[1]*w]
 const daruma=(i,color)=>{const c=spot(i,.02),y=Y(.75);turnBody(c,[[y-.084,.05],[y-.07,.074],[y-.02,.093],[y+.04,.088],[y+.08,.058],[y+.094,.012]],color,0,18)
  ball(off(c,0,.058),y+.022,.043,0xf0d9c4,0,12);for(const s of [-1,1]){ball(off(c,s*.018,.096),y+.026,.0105,0xffffff,0,8);ball(off(c,s*.018,.1055),y+.026,.005,0x141414,0,6);o.rod([...off(c,s*.006,.1),y+.045],[...off(c,s*.032,.094),y+.05],.0035,0x1b1717,0,4)};o.rod([...off(c,-.014,.1),y+.004],[...off(c,.014,.1),y+.004],.0024,0xa23530,0,4)}
 const cat=(i,color,trim)=>{const c=spot(i,.02),y=Y(.668);turnBody(c,[[y,.055],[y+.03,.066],[y+.075,.055],[y+.1,.034]],color,0,16);ball(c,y+.135,.049,color,0,14,.042)
  for(const s of [-1,1]){const e=off(c,s*.031,0);turnBody(e,[[y+.165,.016],[y+.193,.001]],trim,0,6);ball(off(c,s*.02,.046),y+.142,.006,0x1b1a18,0,6);ball(off(c,s*.034,.048),y+.012,.018,trim,0,8)}
  o.rod([...off(c,.044,.02),y+.075],[...off(c,.056,.026),y+.155],.014,color,0,8);ball(off(c,0,.052),y+.083,.011,0xd9b13b,3,8);ball(off(c,0,.052),y+.128,.005,0xc65a5a,0,6)}
 daruma(0,0xb32634);cat(1,0xb04d5d,0x6aa395);cat(3,0x3f8478,0xc56e7a);daruma(4,0x205a9b)
 {const c=spot(2,.02),y=Y(.66),gold=0xd5a52c;box(c,.12,.1,y,y+.05,gold,3,t);turnBody(c,[[y+.05,.032],[y+.1,.036],[y+.13,.026]],gold,3,12);ball(c,y+.155,.028,gold,3,12,.03);turnBody(c,[[y+.176,.016],[y+.21,.001]],gold,3,8);for(const s of [-1,1]){o.rod([...off(c,s*.018,.01),y+.055],[...off(c,s*.02,.075),y+.055],.011,gold,3,6);ball(off(c,s*.02,.078),y+.06,.014,gold,3,8)}}
 part('上階のガラス');box(m,l+.1,.36,Y(.655),Y(.96),0xe2eef0,0,t)
 part('上階の什器');const base=right(a,z,.24);route.stop(2,.18,...base)
 // 撮影への配慮を示す赤い案内と消火器。
 const s0=right(at(.44),at(.44+.36),.45),e0=right(at(.44),at(.8),.452);o.rod([...s0[0],F2],[...s0[0],Y(1.3)],.012,steel,3,6);o.rod([...s0[1],F2],[...s0[1],Y(1.3)],.012,steel,3,6);image(uv('notice'),e0,Y(.78),.51,.1);sheet(...right(at(.44),at(.8),.445),Y(.78),Y(1.29),0xf3f0e8)
 const x=right(at(.2),at(.3),.3)[0];turnBody(x,[[F2,.07],[Y(.4),.07],[Y(.46),.035],[Y(.5),.035]],0xb5202a,0,14);route.stop(2,.05,s0[0],s0[1]);route.stop(2,.04,x)
}
function goalsWall(o,route){
 const {part,sheet,image,box,face,rod}=o
 const {c,r,s,e}=goals,deg=180/Math.PI
 const p=(u,k=0)=>{const a=(s-u/r*deg)/deg;return [c[0]+(r+k)*Math.cos(a),c[1]+(r+k)*Math.sin(a)]}
 const total=(s-e)/deg*r,span=(u,v,n)=>Array.from({length:n+1},(_,i)=>u+(v-u)*i/n)
 const skin=(u,v,y,t,color,k=0,off=0)=>{const a=span(u,v,Math.max(1,Math.round((v-u)/.24)));for(let i=1;i<a.length;i++)sheet(p(a[i-1],off),p(a[i],off),Y(y),Y(t),color,k,a[i-1])}
 const flat=(u,v,y,a,b,color,k=0)=>{const q=span(u,v,Math.max(1,Math.round((v-u)/.24)));for(let i=1;i<q.length;i++)face([[...p(q[i-1],a),Y(y)],[...p(q[i],a),Y(y)],[...p(q[i],b),Y(y)],[...p(q[i-1],b),Y(y)]],color,k,[q[i-1],q[i],q[i],q[i-1]])}
 part('上階の壁')
 const h=TOP-F2,n0=.42,n1=4.4,y0=.98,y1=1.76
 skin(0,total,0,y0,0xf5f3ed);skin(0,total,y1,h,0xf5f3ed);skin(0,n0,y0,y1,0xf5f3ed);skin(n1,total,y0,y1,0xf5f3ed)
 // 木枠の浅い棚。掲示は奥の板に付く。
 skin(n0,n1,y0,y1,oak,1,.11);flat(n0,n1,y0,-.015,.11,oak,1);flat(n0,n1,y1,-.015,.11,oak,1)
 for(const y of [y0-.028,y1])skin(n0-.03,n1+.03,y,y+.028,oak,1,-.015);for(const u of [n0,n1]){sheet(p(u,-.015),p(u,.11),Y(y0),Y(y1),oak,1);const a=u===n0?-.03:0;skin(u+a,u+a+.03,y0,y1,oak,1,-.015)}
 skin(0,total,0,h,0x46836a,0,.32);flat(0,total,h,0,.32,white);sheet(p(0),p(0,.32),F2,TOP,0x8c8f91);sheet(p(total),p(total,.32),F2,TOP,0x8c8f91)
 const print=(name,u,v,y,l,k=-.006,glow=.1)=>image(uv(name),span(u,v,Math.max(2,Math.round((v-u)/.22))).map(x=>p(x,k)),Y(y),l,glow)
 print('sdgs',.14,1.33,1.72,.982);print('teal',1.4,4.9,1.72,.967);print('red',.42,3.7,.02,1.122*.82)
 part('上階の什器')
 const sheetIn=(name,u,w,y,l)=>{const a=p(u,.095),b=p(u+w,.095);o.frame(name,a,b,Y(y),l,.012,0xf6f4ee,.12);for(const [x,z]of [[0,0],[w,0],[0,l],[w,l]])rod([...p(u+x,.08),Y(y+z)],[...p(u+x,.055),Y(y+z)],.007,steel,3,6)}
 sheetIn('poster1',.52,.46,1.05,.64);sheetIn('poster2',1.16,.46,1.05,.64);sheetIn('poster3',3.12,.44,1.08,.587);sheetIn('poster4',3.72,.44,1.08,.587)
 o.frame('sdgtv',p(1.82,.06),p(2.92,.06),Y(1.06),.632,.018,0x131316,.92)
 {const a=p(4.62,-.007),b=p(4.75,-.007);image(uv('qr'),[a,b],Y(1.16),.13)}
 part('上階の壁');o.slats([16.32,5.68],[17.62,3.98]);
}
function cafe(o,route){
 const {part,sheet,image,box,rod,wall,cyl,ball,turnBody,path,ring,face,slab}=o
 part('上階の壁')
 // 南向きに読む面なので、印刷の始点は右側壁側。
 const d=3.42
 wall([[17.72,d-.05],[16.58,d-.05]],F2,TOP,.1,cream);box([17.05,d+.006],.9,.012,Y(.01),Y(2.12),0xded8cb);for(const b of [16.59,17.51])rod([b,d+.012,F2],[b,d+.012,Y(2.12)],.006,0x9c978d,0,4);rod([16.59,d+.012,Y(2.12)],[17.51,d+.012,Y(2.12)],.006,0x9c978d,0,4)
 ball([16.7,d+.05],Y(1),.026,steel,3,8);image(uv('staff'),[[17.18,d+.018],[16.9,d+.018]],Y(1.55),.082)
 sheet([17.66,4],[17.66,d],F2,TOP,cream)
 // 棚箱。上は白板に写真、下は暗い棚と間接灯。
 box([15.55,d-.05],2.06,.1,Y(2.02),TOP,0xf0ede5);box([15.55,d-.05],2.06,.1,F2,Y(.86),0x5a5c5f)
 sheet([16.58,d-.42],[14.52,d-.42],Y(.86),Y(2.02),0x4b4d50);for(const b of [16.58,14.52])sheet([b,d],[b,d-.42],Y(.86),Y(2.02),0x4b4d50)
 for(const y of [.86,1.44,2.02])slab([[14.52,d-.42],[16.58,d-.42],[16.58,d],[14.52,d]],Y(y),0x5c5e61,0)
 box([15.55,d-.02],2.06,.03,Y(1.42),Y(1.455),0xe8e6df);box([15.55,d-.06],1.9,.02,Y(1.99),Y(2.005),0xfff3d6,4)
 image(uv('hcirobo'),[[16.44,d+.006],[15.98,d+.006]],Y(2.13),.43,.1);image(uv('cell7'),[[15.76,d+.006],[15.34,d+.006]],Y(2.29),.3,.1);image(uv('hcihouse'),[[15.12,d+.006],[14.66,d+.006]],Y(2.13),.43,.1)
 o.frame('sdgtv',[15.84,d-.2],[15.26,d-.2],Y(1.52),.334,.016,0x131316,.9)
 part('上階のガラス');for(const b of [16.2,14.9])box([b,d-.22],.5,.26,Y(1.46),Y(1.78),0xdde7e9)
 part('上階の什器');for(const b of [16.2,14.9])for(let i=0;i<5;i++)turnBody([b-.18+i*.09,d-.22],[[Y(1.465),.02],[Y(1.5+.02*(i%3)),.026],[Y(1.55),.012]],[0xb48856,0xe9e1cf,0x6e4a34][i%3],0,8)
 image(uv('hciplate'),[[16.42,d-.3],[16.16,d-.3]],Y(.9),.33,.1)
 part('上階の壁')
 wall([[14.52,d-.06],[12.92,d-.06]],F2,TOP,.1,0x85878a);wall([[12.92,d-.02],[12.1,d-.02]],F2,TOP,.1,0xb39d82,1);box([12.46,d+.035],.62,.012,Y(.01),Y(2.1),0x77694f,1)
 part('上階の什器')
 // 焙煎・抽出の台。樹脂の銀枠と黒い扉、協働ロボットの腕。
 const t=[15.38,4.74],W=1.42,D=.72
 for(const x of [-1,0,1])for(const z of [-1,1])box([t[0]+x*(W/2-.02),t[1]+z*(D/2-.02)],.04,.04,Y(.09),Y(.78),aluminium,3)
 for(const y of [.12,.74])for(const z of [-1,1])box([t[0],t[1]+z*(D/2-.02)],W,.04,Y(y),Y(y+.04),aluminium,3)
 for(const s of [-1,1]){box([t[0]+s*W/4,t[1]+.01],W/2-.05,D-.06,Y(.16),Y(.74),0x201c1e,18);image(uv('hciblack'),[[t[0]+s*W/4+.19,t[1]+D/2+.003],[t[0]+s*W/4-.13,t[1]+D/2+.003]],Y(.42),.15);for(const x of [-.28,.28])cyl([t[0]+s*W/4+x,t[1]+.3],.045,F2,Y(.09),0x5a5c5f,0,10)}
 for(let i=0;i<15;i++)box([t[0]-W/2+.05+i*.094,t[1]],.086,D,Y(.78),Y(.81),i%2?0xd8dada:0xcdd0d0,3)
 const m=[t[0]+.43,t[1]+.02];box(m,.42,.44,Y(.81),Y(1.31),0x27477e);box([m[0],m[1]+.225],.36,.012,Y(.86),Y(1.27),0xdfe3e6);image(uv('hciplate'),[[m[0]+.16,m[1]+.235],[m[0]-.16,m[1]+.235]],Y(.99),.27);cyl([m[0]+.02,m[1]],.09,Y(1.31),Y(1.43),0xe8d9b0,3,14)
 const base=[t[0]-.38,t[1]-.05],J=[[...base,.83],[...base,1.0],[base[0]-.02,base[1]+.02,1.2],[base[0]+.1,base[1]+.06,1.38],[base[0]-.12,base[1]+.12,1.44],[base[0]-.22,base[1]+.17,1.27],[base[0]-.2,base[1]+.2,1.15]].map(([b,z,y])=>[b,z,Y(y)])
 cyl(base,.1,Y(.81),Y(.87),0x3f6fb0,0,16);for(let i=1;i<J.length;i++)rod(J[i-1],J[i],[0,.066,.058,.052,.047,.042,.036][i],0xe7e9ea,3,12);for(const [b,z,y]of J.slice(1,6))ball([b,z],y,.066,0xf1f2f2,3,12)
 rod(J[6],[J[6][0]-.05,J[6][1]+.02,J[6][2]-.1],.012,0x4a4c4f,3,6);rod(J[6],[J[6][0]+.04,J[6][1]+.02,J[6][2]-.1],.012,0x4a4c4f,3,6);box([t[0]+.02,t[1]+.2],.24,.17,Y(.81),Y(.825),0x2a57a0,0,.3)
 // 配膳ロボット。棚4段、上の顔は点灯した青い目だけ。
 const v=[14.35,5.05];turnBody(v,[[Y(.03),.23],[Y(.14),.25],[Y(.2),.23],[Y(.22),.18]],0xe9eaeb,0,20);for(const s of [-1,1])box([v[0]+s*.19,v[1]-.02],.035,.2,Y(.2),Y(1.14),0xf0f1f1);for(const y of [.36,.58,.8,1])box(v,.37,.36,Y(y),Y(y+.02),0x26272a)
 box([v[0],v[1]-.13],.36,.03,Y(.22),Y(1.12),0x1f2022);image(uv('robot2'),[[v[0]+.12,v[1]-.112],[v[0]-.12,v[1]-.112]],Y(.45),.373,.55);{const y=Y(1.14),q=[[v[0]+.2,v[1]+.09],[v[0]-.2,v[1]+.09],[v[0]-.2,v[1]-.12],[v[0]+.2,v[1]-.12]];face([[...q[0],y],[...q[1],y],[...q[2],y+.24],[...q[3],y+.24]],0x101114,3);face([[...q[3],y],[...q[2],y],[...q[2],y+.24],[...q[3],y+.24]],0xeceded);o.board(uv('robot'),[[v[0]+.17,v[1]-.096,y+.225],[v[0]-.17,v[1]-.096,y+.225],[v[0]-.17,v[1]+.082,y+.018],[v[0]+.17,v[1]+.082,y+.018]],.95)}
 ring(v,.235,.24,30,150,Y(.1),Y(.12),0x4ee0b1,4,12)
 // 緑のカウンター、白い天板、投影幕と看板。
 box([13.18,4.88],1.62,.58,F2,Y(.9),0x54806b);box([13.18,4.88],1.72,.68,Y(.9),Y(1.02),0xf4f2ec);image(uv('hciplate'),[[13.7,5.225],[13.42,5.225]],Y(.72),.29,.1);image(uv('notice'),[[13.35,5.225],[13.12,5.225]],Y(.7),.31,.1)
 for(const [b,w,k]of [[13.62,.2,0x244a8e],[13.38,.16,0xf1efe9],[13.18,.14,0xc94b57]])box([b,4.86],w,.02,Y(1.02),Y(1.24),k,0,.1);box([12.66,4.8],.3,.24,Y(1.02),Y(1.13),0xe9e9e7);ball([13.86,4.76],Y(1.09),.07,0x26282b,0,12,.045)
 rod([14.18,4.02,F2],[14.18,4.02,Y(2)],.014,0x26282b,3,6);rod([12.72,4.02,F2],[12.72,4.02,Y(2)],.014,0x26282b,3,6);box([13.45,4.02],1.52,.06,Y(1.98),Y(2.05),0x26282b);sheet([14.2,4.05],[12.7,4.05],Y(.96),Y(1.98),0xf0efea);image(uv('hci'),[[14.16,4.057],[12.74,4.057]],Y(1.07),.861,.85)
 box([13.05,4.42],2.02,.12,Y(2.2),Y(2.76),aluminium,3);image(uv('cafe'),[[14.03,4.487],[12.07,4.487]],Y(2.212),.537,.88)
 for(const b of [12.3,13.8])rod([b,4.42,Y(2.76)],[b,4.42,8.34],.005,0x808489,3,4)
 // 順番待ちの鎖は円形の床の内外を分ける。中は係員と機器の領域。
 o.queue([[11.72,4.42],[11.62,5.4],[11.98,6.5],[12.85,7.18],[13.95,7.24],[14.95,6.86],[15.75,6.2],[16.28,5.75]])
 o.part('上階の什器');route.stop(2,.12,[11.72,4.42],[12.06,3.9]);route.stop(2,.36,[14.95,4.74],[15.8,4.74]);route.stop(2,.24,v);route.stop(2,.32,[12.6,4.88],[13.8,4.88])
 // 円卓。ORA写真の宴ボックス前に一台。
 const g=[10.95,5.3];turnBody(g,[[F2,.25],[Y(.02),.24],[Y(.035),.06]],0xd2d5d6,3,22);cyl(g,.034,Y(.03),Y(1.0),0xd2d5d6,3,12);turnBody(g,[[Y(1.0),.3],[Y(1.03),.3]],0xf3f1ec,0,26);slab([[10.86,5.2],[11.07,5.24],[11.02,5.5],[10.81,5.46]],Y(1.034),0xe8dfcf,0);route.stop(2,.22,g)
}
function boxes(o,route){
 const {part,sheet,image,box,rod,face,ball,turnBody,cyl}=o
 part('上階の壁')
 const d=3.92,b1=11.62,u=.5,w=u*6,b0=b1-w,y0=.42,y1=y0+3*u,back=d-.3
 const f=(l,r,y,t)=>sheet([l,d],[r,d],Y(y),Y(t),0xf3f1ec)
 const H=TOP-F2;f(8.2,b0,0,H);f(b1,12.05,0,H);f(b0,b1,0,y0);f(b0,b1,y1,H)
 for(const b of [8.2,12.05])sheet([b,d],[b,d-.6],F2,TOP,0xe5e2db);sheet([8.2,d-.6],[12.05,d-.6],F2,TOP,cream);face([[8.2,d,TOP],[12.05,d,TOP],[12.05,d-.6,TOP],[8.2,d-.6,TOP]],white)
 // 金の市松の見出し。
 sheet([b1,d+.012],[b0,d+.012],Y(y1+.01),Y(y1+.6),0xb09239,17);image(uv('kitchen'),[[b1,d+.018],[b0,d+.018]],Y(y1+.01),.587,.16)
 // 奥行き30cmの棚。区画の外周と仕切り、背面の絵柄、正面のアクリル。
 sheet([b1,back-.01],[b0,back-.01],Y(y0),Y(y1),0xf5ecd9);for(const [y]of [[y0],[y1]])face([[b0,d,Y(y)],[b1,d,Y(y)],[b1,back,Y(y)],[b0,back,Y(y)]],0xf0eadd);for(const b of [b0,b1])sheet([b,d],[b,back],Y(y0),Y(y1),0xf0eadd)
 const cells=[['cell1',0,0,1,1],['cell2',1,0,2,1],['cell3',3,0,1,2],['lids',4,0,2,2],['cell4',0,1,2,1],[null,2,1,1,1],['chibo',0,2,2,1],['cell5',2,2,1,1],['cell6',3,2,1,1],['cell7',4,2,1,1],['cell8',5,2,1,1]]
 part('上階の什器')
 for(const [name,x,y,l,h]of cells){
  const L=b1-x*u,R=L-l*u,B=y1-(y+h)*u,T=y1-y*u
  if(name)image(uv(name),[[L-.012,back],[R+.012,back]],Y(B+.012),h*u-.024,name==='chibo'?.25:.74)
  for(const b of [L,R])box([b,(d+back)/2+.01],.02,.3,Y(B),Y(T),aluminium,3);for(const z of [B,T])box([(L+R)/2,(d+back)/2+.01],l*u,.3,Y(z)-.009,Y(z)+.009,aluminium,3)
  box([(L+R)/2,d-.02],l*u-.03,.012,Y(T)-.02,Y(T)-.012,0xfff0cd,4)
 }
 const cell=(x,y)=>[b1-(x+.5)*u,y1-(y+1)*u+.012]
 // 模型見本。だるま、弁当台、麺鉢など、平面の印刷だけでは消える奥行きを残す。
 {const [b,y]=cell(2,1);for(const [x,z,r,k]of [[0,.1,.13,0xc42d2b],[-.15,.19,.062,0x2d4f95],[.15,.19,.062,0xc42d2b],[-.05,.21,.05,0x2d4f95],[.06,.21,.05,0xe7dfd2]]){const p=[b+x,back+z-.02],q=Y(y);turnBody(p,[[q,r*.55],[q+r*.2,r*.86],[q+r*.9,r],[q+r*1.5,r*.83],[q+r*1.86,r*.35],[q+r*1.9,.004]],k,0,16);ball([p[0],p[1]+r*.62],q+r*1.14,r*.48,0xf1dcc8,0,10);for(const s of [-1,1])ball([p[0]+s*r*.2,p[1]+r*1.02],q+r*1.18,r*.1,0x191717,0,6)}}
 {const [b,y]=cell(5,2);turnBody([b+.08,back+.15],[[Y(y),.06],[Y(y+.03),.12],[Y(y+.05),.13]],0xf3eee3,0,20);for(let i=0;i<7;i++)ball([b+.08+.08*Math.cos(i*1.3),back+.15+.07*Math.sin(i*1.3)],Y(y+.055),.028,[0xc23c2e,0x688c3b,0xf0d9a0][i%3],0,8);turnBody([b-.13,back+.14],[[Y(y),.04],[Y(y+.08),.07],[Y(y+.085),.064]],0x2b211e,0,16)}
 {const [b,y]=cell(4,2);turnBody([b,back+.15],[[Y(y),.07],[Y(y+.07),.15],[Y(y+.09),.155],[Y(y+.085),.14]],0xf5efe2,0,22);turnBody([b,back+.15],[[Y(y+.07),.14],[Y(y+.076),.14]],0xd9a94c,0,22);for(let i=0;i<8;i++)ball([b+.09*Math.cos(i),back+.15+.08*Math.sin(i*1.7)],Y(y+.08),.018,[0x74963f,0xc3502f,0xf6e7c6][i%3],0,6)}
 {const [b,y]=cell(3,2);box([b+.1,back+.16],.14,.1,Y(y),Y(y+.09),0x26222a);box([b-.1,back+.15],.13,.1,Y(y),Y(y+.05),0xf4efe6)}
 // 上段右。金属で作られた船の模型は輪郭だけを立体にする。
 {const [b,y]=cell(.5,2),q=Y(y+.06);box([b,back+.14],.66,.13,q,q+.05,0xa9acad,3,.05);box([b+.08,back+.14],.34,.09,q+.05,q+.1,0xb7babb,3,.05);box([b+.13,back+.14],.12,.07,q+.1,q+.16,0xc1c4c5,3);rod([b-.33,back+.14,q+.03],[b-.42,back+.14,q+.09],.02,0xa9acad,3,6)
  for(let i=0;i<4;i++)rod([b-.2+i*.13,back+.2,q+.06],[b-.24+i*.13,back+.24,q+.12],.006,0xc9cccd,3,4)}
 for(const [x,z]of [[.25,0],[.75,0],[1.3,0],[1.72,0]]){const [,y]=cell(0,1),b=b1-x*u-.06;box([b,back+.12+.05*(x%.5)],.16,.02,Y(y),Y(y+.13),0x6b432e,1,.18);box([b,back+.133+.05*(x%.5)],.12,.01,Y(y+.02),Y(y+.11),0xf0e8d9,0,.18)}
 part('上階のガラス');sheet([b0,d+.003],[b1,d+.003],Y(y0),Y(y1),0xdde6e8)
}
export function upper(o,route,mobile){
 kit(o,route,mobile)
 shell(o,mobile);lift(o,F2,TOP-F2,true)
 entry(o,route);tearoom(o,route);history(o);lab(o,route);meetup(o,route);filmWall(o,route);goalsWall(o,route);cafe(o,route);boxes(o,route)
}
