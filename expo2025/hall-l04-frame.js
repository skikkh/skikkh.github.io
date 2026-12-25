// EXPO Vertiport 格納庫の内部。窓38組と外形は既設の測量値、梁・母屋・設備は
// 2025年7月10日・10月8日の来場写真と協会の竣工写真を同じ座標へ重ねて求めた。
import {K,roofAt,RIDGE} from './hall-l04-parts.js'
import {tile} from './hall-l04-print.js'
export const BAY=4.753,PURLIN=2.527
const L=-22.99,R=2.03,BACK=-28.755,FRONT=-.115
const iron=0x3d424a,iron2=0x4a5059,cream=0xebe6d8,zinc=0xb9bcb8,white=0xe2e3df
export const windows={
 left:Array.from({length:12},(_,i)=>[-28.38+2.3765*i,-26.26+2.3765*i,3.81,4.995]),
 right:Array.from({length:12},(_,i)=>[-28.53+2.3763*i,-26.41+2.3763*i,3.86,5.04]),
 back:[[-20.43,-18.33,3.95,5.96],[-17.93,-15.83,3.95,5.96],[-15.48,-13.37,3.95,6.97],[-12.96,-10.85,3.95,6.97],[-10.44,-8.33,3.95,6.97],[-7.92,-5.81,3.95,6.97],[-5.42,-3.32,3.92,5.93],[-2.93,-.82,3.92,5.93]],
 front:[[-17.23,-16.18,5.86,6.91],[-15.35,-13.25,5.86,6.91],[-12.83,-10.73,5.87,7.89],[-10.33,-8.23,5.87,7.89],[-7.8,-5.69,5.87,6.93],[-4.87,-3.82,5.88,6.94]]
}
// 壁の裏面。窓と戸口を抜いて升に分け、窓は枠と桟と空を別に置く。
function lining(p,at,lo,hi,openings,top){
 const xs=[...new Set([lo,hi,...(top===roofAt?[RIDGE]:[]),...openings.flatMap(o=>[o[0],o[1]])])].sort((a,b)=>a-b)
 for(let i=1;i<xs.length;i++){
  const a=xs[i-1],b=xs[i],m=(a+b)/2
  let y=0
  const cuts=openings.filter(o=>m>o[0]&&m<o[1]).sort((s,t)=>s[2]-t[2])
  const put=(c,d,D=d)=>{if(d>c)p.face([at(a,c),at(b,c),at(b,D),at(a,d)],cream,K.wall)}
  for(const o of cuts){put(y,o[2]);y=o[3]}
  put(y,top(a)-.05,top(b)-.05)
 }
}
function sash(p,at,[a,b,l,h],cols,rows){
 const w=.066,g=.05
 // 空は既設の外窓ガラスの内面より約3cm室内側。枠は壁から内側へ出る。
 p.face([at(a,l,-.015),at(b,l,-.015),at(b,h,-.015),at(a,h,-.015)],0xffffff,K.sky)
 const bar=(x,X,y,Y)=>{
  const q=[[x,y],[X,y],[X,Y],[x,Y]]
  p.face(q.map(([s,t])=>at(s,t,g)),white,K.paint)
  for(let i=0;i<4;i++){const m=q[i],n=q[(i+1)%4];p.face([at(...m,g),at(...n,g),at(...n,-.05),at(...m,-.05)],0xc4c6c3,K.paint)}
 }
 for(let i=0;i<=cols;i++){const x=a+(b-a)*i/cols;bar(x-w/2,x+w/2,l-w/2,h+w/2)}
 for(let i=0;i<=rows;i++){const y=l+(h-l)*i/rows;bar(a,b,y-w/2,y+w/2)}
}
// 傾斜に沿う山形の組梁。上下の弦、ジグザグ、母屋位置の束、継手の黒い板。
function rafter(p,d,first,last,drop=.66){
 for(const s of [-1,1]){
  const u=x=>RIDGE+s*x,top=x=>roofAt(u(x))-.15,end=11.87
  p.beam([u(0),top(0),d],[u(end+.62),top(end+.62),d],.13,.13,iron)
  p.beam([u(0),top(0)-drop,d],[u(end),top(end)-drop,d],.15,.13,iron)
  const cell=PURLIN/4
  for(let i=0;i<19;i++){
   const x=i*cell,X=Math.min(end,(i+1)*cell),up=i%2===0
   p.beam([u(x),top(x)-(up?drop:0),d],[u(X),top(X)-(up?0:drop),d],.05,.05,iron)
  }
  for(let j=1;j<5;j++)p.beam([u(j*PURLIN),top(j*PURLIN)-drop,d],[u(j*PURLIN),top(j*PURLIN),d],.09,.09,iron)
  // 継手の板は棟から約1.4mと軒の手前。
  for(const x of [1.42,11.05])p.beam([u(x),top(x)-drop-.03,d],[u(x),top(x)+.03,d],.36,.17,0x33373e,K.steel,[1,0,0])
  // 母屋から下弦への方杖
  if(first&&last)for(let j=1;j<5;j++)for(const t of [-1,1])p.beam([u(j*PURLIN),top(j*PURLIN)+.02,d+t*.62],[u(j*PURLIN),top(j*PURLIN)-drop+.04,d+t*.05],.05,.05,iron)
 }
 p.beam([RIDGE,roofAt(RIDGE)-.15-drop,d],[RIDGE,roofAt(RIDGE)-.1,d],.12,.12,iron)
}
function column(p,s,d,inner=true){
 // 壁際の太い柱と室内側の柱を横桟と斜材で結ぶ。
 const a=s<0?L+.13:R-.13,b=s<0?a+.56:a-.56,h=roofAt(a)-.2,H=roofAt(b)-.24
 p.beam([a,0,d],[a,h,d],.2,.2,iron,K.steel,[1,0,0])
 if(!inner)return
 p.beam([b,0,d],[b,H,d],.13,.13,iron,K.steel,[1,0,0])
 for(let i=0;i<=8;i++){
  const y=.16+i*.7
  p.beam([a,y,d],[b,y,d],.05,.05,iron2)
  if(i<8)p.beam([i%2?a:b,y,d],[i%2?b:a,y+.7,d],.045,.045,iron2)
 }
 p.block([Math.min(a,b)-.16,0,d-.2],[Math.max(a,b)+.16,.035,d+.2],0x7d8286,K.steel,'f')
}
function frames(p){
 for(let i=1;i<=5;i++){
  const d=-BAY*i
  rafter(p,d,true,true)
  for(const s of [-1,1])column(p,s,d)
 }
 rafter(p,BACK+.30,false,false);rafter(p,FRONT-.32,false,false)
 for(const s of [-1,1]){column(p,s,BACK+.24);column(p,s,FRONT-.32)}
 // 柱間の細い間柱。写真では二つの窓の間に1本ずつ。
 for(let i=0;i<6;i++)for(const s of [-1,1])p.beam([s<0?L+.09:R-.09,0,-BAY*(i+.5)],[s<0?L+.09:R-.09,6.05,-BAY*(i+.5)],.12,.15,iron,K.steel,[1,0,0])
 // 棟から軒までの母屋と、幕を張る横管
 for(let j=-5;j<=5;j++){
  const u=RIDGE+j*PURLIN*(Math.abs(j)===5?.985:1),y=roofAt(u)-(j?.12:.09)
  p.beam([u,y,BACK],[u,y,FRONT],.1,j?.12:.17,iron)
 }
 for(let d=-.396-1.5843*.5;d>BACK;d-=1.5843){
  if(Math.abs(((d/BAY)%1+1.5)%1-.5)*BAY<.14)continue
  for(const s of [-1,1])p.tube([RIDGE,roofAt(RIDGE)-.085,d],[RIDGE+s*12.4,roofAt(RIDGE+s*12.4)-.085,d],.021,0x5a6067,K.steel,5,.021,false)
 }
 // 引張材。戸口側2間目と奥側の屋根面、側壁の両端。
 const cable=(a,b)=>{p.tube(a,b,.008,0x24272d,K.steel,4,.008,false);const m=[0,1,2].map(i=>a[i]*.24+b[i]*.76),q=[0,1,2].map(i=>a[i]*.2+b[i]*.8);p.tube(m,q,.019,0x24272d,K.steel,5)}
 for(const bay of [1,4])for(const s of [-1,1])for(let j=0;j<5;j++){
  const u=RIDGE+s*j*PURLIN,v=RIDGE+s*(j+1)*PURLIN,y=x=>roofAt(x)-.24,a=-BAY*bay-.1,b=-BAY*(bay+1)+.1
  cable([u,y(u),a],[v,y(v),b]);cable([v,y(v),a],[u,y(u),b])
 }
 for(const s of [-1,1])for(const bay of [0,2,5]){
  const u=s<0?L+.3:R-.3,a=-BAY*bay-.2,b=-BAY*(bay+1)+.2
  cable([u,2.95,a],[u,5.1,b]);cable([u,2.95,b],[u,5.1,a])
 }
 // 軒桁の組梁
 for(const s of [-1,1]){
  const u=s<0?-22.32:1.36
  for(const y of [5.60,6.02])p.beam([u,y,BACK],[u,y,FRONT],.1,.1,iron)
  const n=60,step=(FRONT-BACK)/n
  for(let i=0;i<n;i++)p.beam([u,i%2?6.02:5.60,BACK+i*step],[u,i%2?5.60:6.02,BACK+(i+1)*step],.04,.04,iron)
  // 腰上の横桟、4本の配線と受け金具
  const w=s<0?L+.1:R-.1,c=w-s*.21
  p.beam([w,2.83,BACK],[w,2.83,FRONT],.12,.15,iron);p.beam([w,.9,BACK],[w,.9,FRONT],.1,.12,iron)
  for(const y of [3.24,3.4,3.56,3.73])p.tube([c,y,BACK+.2],[c,y,FRONT-.2],.017,0x6e716f,K.steel,5,.017,false)
  for(let d=-1.2;d>BACK;d-=1.188){
   p.beam([c,3.14,d],[c,3.8,d],.02,.03,0xa9a493,K.steel,[1,0,0]);p.beam([c,3.14,d],[w,3.14,d],.025,.025,0xa9a493)
  }
 }
}
function gables(p){
 // 奥の妻柱。二本の弦と段の桟。間隔は写真と窓の間から。
 for(const u of [-20.68,-18.13,-15.65,-13.16,-10.64,-8.12,-5.61,-3.12,-.56]){
  const h=roofAt(u)-.85
  p.beam([u,0,BACK+.12],[u,h,BACK+.12],.14,.12,iron,K.steel,[1,0,0]);p.beam([u,0,BACK+.46],[u,h,BACK+.46],.09,.09,iron,K.steel,[1,0,0])
  for(let y=.25;y<h;y+=.62)p.beam([u,y,BACK+.12],[u,y,BACK+.46],.035,.05,iron2)
 }
 p.beam([L,2.97,BACK+.09],[R,2.97,BACK+.09],.1,.13,iron)
 for(const y of [3.24,3.41,3.6,3.78])p.tube([L,y,BACK+.3],[R,y,BACK+.3],.017,0x6e716f,K.steel,5,.017,false)
 for(let u=L+.7;u<R;u+=1.262)p.beam([u,3.14,BACK+.3],[u,3.84,BACK+.3],.02,.03,0xa9a493,K.steel,[1,0,0])
 // 換気がらり
 const v=[-12.65,-11.65,7.02,7.80]
 p.block([v[0],v[2],BACK+.02],[v[1],v[3],BACK+.07],0xa9a493)
 for(let i=0;i<7;i++)p.beam([v[0]+.05,v[2]+.08+i*.105,BACK+.09],[v[1]-.05,v[2]+.08+i*.105,BACK+.09],.05,.035,0x8f8b7d,K.paint)
 // 奥の避難口。扉の上半と標識だけが衝立越しに見える。
 p.block([-12.44,0,BACK+.02],[-11.22,2.26,BACK+.09],0x4c5056,K.steel)
 p.block([-12.36,.01,BACK+.06],[-11.30,2.18,BACK+.115],0xdde0de,K.paint)
 p.block([-12.2,1.42,BACK+.1],[-11.46,2.02,BACK+.13],0xb7d3e2,K.paint)
 p.tube([-11.44,1.02,BACK+.15],[-11.56,1.02,BACK+.15],.012,0x74797e,K.steel,6)
 p.beam([-12.2,2.38,BACK+.3],[-12.2,2.86,BACK+.3],.03,.03,iron);p.beam([-11.46,2.38,BACK+.3],[-11.46,2.86,BACK+.3],.03,.03,iron)
 p.block([-12.12,2.43,BACK+.27],[-11.54,2.80,BACK+.33],0xe8ece7)
 p.poster([-12.1,BACK+.337],[-11.56,BACK+.337],2.445,2.785,tile.exit,0xffffff,K.screen)
 // 正面の妻壁裏。引き戸の上桁と両脇。
 p.beam([L,5.18,FRONT-.1],[R,5.18,FRONT-.1],.14,.26,iron)
 for(const u of [-20.9,-19.24,-2.09,-.1])p.beam([u,0,FRONT-.1],[u,roofAt(u)-.85,FRONT-.1],.15,.13,iron,K.steel,[1,0,0])
 for(const u of [-15.75,-13.04,-10.53,-8.02,-5.28])p.beam([u,5.3,FRONT-.1],[u,roofAt(u)-.85,FRONT-.1],.12,.11,iron,K.steel,[1,0,0])
}
function lamps(p){
 // 母屋の間に渡した小梁から4列×4行で吊る。間隔は20番と25番の灯の位置を同時に満たす値。
 for(let i=0;i<4;i++)for(const x of [-8.7,-2.95,2.95,8.7]){
  const u=RIDGE+x,d=-3.4-7.25*i,y=roofAt(u)-.66,s=Math.sign(x),j=Math.abs(x)>5?3:1,a=RIDGE+s*j*PURLIN,b=RIDGE+s*(j+1)*PURLIN
  p.beam([a,roofAt(a)-.25,d],[b,roofAt(b)-.25,d],.1,.12,iron)
  const e=y+.20
  p.beam([u-.33,e,d],[u+.33,e,d],.07,.07,iron);for(const t of [-.33,.33])p.beam([u+t,e,d],[u+t,roofAt(u+t)-.25,d],.07,.07,iron,K.steel,[1,0,0])
  for(const s of [-1,1]){
   p.beam([u+s*.25,y+.2,d],[u+s*.25,y,d],.022,.03,0x787d80,K.steel,[1,0,0])
   p.block([u+s*.135-.115,y-.045,d-.13],[u+s*.135+.115,y+.055,d+.13],0x82878a,K.steel)
   p.face([[u+s*.135-.115,y-.056,d-.13],[u+s*.135+.115,y-.056,d-.13],[u+s*.135+.115,y-.056,d+.13],[u+s*.135-.115,y-.056,d+.13]],0xffffff,K.lamp)
   for(let j=0;j<5;j++)p.block([u+s*.135-.1,y+.055,d-.105+j*.047],[u+s*.135+.1,y+.095,d-.092+j*.047],0x6a6f72,K.steel,'f')
  }
 }
}
function air(p){
 // 側壁の送風機。4口の球形吹出しを持つ箱と床置きの架台。
 const u=.9,U=1.93
 for(const [a,b] of [[-13.58,-11.1],[-18.54,-15.88],[-23.42,-20.86]]){
  p.block([u,2.5,a],[U,3.33,b],zinc,K.duct)
  p.beam([u-.008,2.5,(a+b)/2],[u-.008,3.33,(a+b)/2],.012,.025,0x91958f,K.steel,[1,0,0])
  for(let i=0;i<4;i++){
   const d=a+(b-a)*(i+.5)/4,y=2.95
   p.tube([u,y,d],[u-.055,y,d],.245,0xa6a79d,K.duct,18)
   const rows=[];for(let j=0;j<=6;j++){const g=j*Math.PI*.36/6;rows.push([u-.05-.2*Math.sin(g),.225*Math.cos(g)])}
   p.sheet(rows.map(([x,r])=>Array.from({length:19},(_,k)=>{const g=k*Math.PI/9;return [x,y+r*Math.cos(g),d+r*Math.sin(g)]})),0xb9b7a7,K.duct,true)
   p.tube([u-.22,y,d],[u-.335,y,d],.118,0x4a4c4b,K.steel,16,.108,false)
   p.tube([u-.23,y,d],[u-.236,y,d],.112,0x0c0d0f,K.black,14)
  }
  for(const d of [a+.1,b-.1])for(const x of [u+.07,U-.07]){p.beam([x,0,d],[x,2.5,d],.06,.06,0x868b8c,K.steel,[1,0,0])}
  for(const d of [a+.1,b-.1])p.beam([u+.07,.42,d],[U-.07,2.36,d],.035,.035,0x868b8c)
  p.block([u+.16,.14,a+.42],[U-.1,1.92,b-.42],0xc6c9c4,K.duct);p.block([u+.32,1.92,a+.7],[U-.2,2.5,b-.7],zinc,K.duct)
  for(let i=0;i<9;i++)p.beam([u+.15,.42+i*.075,a+.62],[u+.15,.42+i*.075,b-.62],.02,.03,0x8b908d,K.duct)
 }
 // 手前の箱から奥へ延びる角ダクトと二つの下がり。
 p.block([.72,3.62,-27.5],[1.2,4.04,-18.72],zinc,K.duct)
 for(const d of [-18.98,-24.1])p.block([.72,0,d-.28],[1.2,3.62,d+.26],zinc,K.duct,'t')
 p.beam([.96,3.9,-27.4],[.96,2.95,-28.35],.46,.44,zinc,K.duct,[1,0,0],true);p.block([.7,0,-28.6],[1.2,3.0,-28.12],zinc,K.duct)
 for(let d=-19.9;d>-27;d-=1.2)p.beam([.705,3.6,d],[.705,4.06,d],.02,.05,0x9da19c,K.duct,[1,0,0])
 // 左の壁の上部にある小型の換気扇。26番の写真で見える2台。
 for(const d of [-13.57,-21.98]){
  p.block([L+.02,5.80,d-.2],[L+.12,6.13,d+.2],0x565b60,K.steel);p.tube([L+.12,5.965,d],[L+.15,5.965,d],.145,0x2b2e33,K.steel,16)
  for(let i=0;i<4;i++){const g=i*Math.PI/4;p.beam([L+.155,5.965-.14*Math.sin(g),d-.14*Math.cos(g)],[L+.155,5.965+.14*Math.sin(g),d+.14*Math.cos(g)],.008,.008,0x84898d)}
 }
 // 送風機の間を結ぶ太い冷水管。
 for(const y of [2.62,2.28])p.tube([1.72,y,-24.5],[1.72,y,-1.4],.07,0x8e918c,K.duct,10)
}
export function hangar(p){
 lining(p,(s,y,o=0)=>[L-o,y,s],BACK,FRONT,windows.left,()=>6.11)
 lining(p,(s,y,o=0)=>[R+o,y,s],BACK,FRONT,windows.right,()=>6.11)
 lining(p,(s,y,o=0)=>[s,y,BACK-o],L,R,windows.back,roofAt)
 lining(p,(s,y,o=0)=>[s,y,FRONT+o],L,R,[...windows.front,[-19.12,-2.21,0,5.016]].sort((a,b)=>a[0]-b[0]),roofAt)
 for(const w of windows.left)sash(p,(s,y,o)=>[L+o,y,s],w,2,1)
 for(const w of windows.right)sash(p,(s,y,o)=>[R-o,y,s],w,2,1)
 for(const w of windows.back)sash(p,(s,y,o)=>[s,y,BACK+o],w,2,w[3]>6.5?3:2)
 for(const w of windows.front)sash(p,(s,y,o)=>[s,y,FRONT-o],w,Math.round((w[1]-w[0])/1.05),w[3]>7?2:1)
 // 戸口の見込みと上枠
 for(const u of [-19.12,-2.21])p.face([[u,0,FRONT],[u,0,.01],[u,5.016,.01],[u,5.016,FRONT]],0xb9bdba,K.steel)
 p.face([[-19.12,5.016,FRONT],[-2.21,5.016,FRONT],[-2.21,5.016,.01],[-19.12,5.016,.01]],0xb9bdba,K.steel)
 for(const s of [-1,1]){
  const e=s<0?L:R
  p.face([[RIDGE,roofAt(RIDGE)-.055,BACK],[RIDGE,roofAt(RIDGE)-.055,FRONT],[e,roofAt(e)-.055,FRONT],[e,roofAt(e)-.055,BACK]],0xffffff,K.roof)
 }
 // 灰色の塗り床。戸の下は5条の鉄の軌条と排水目板。
 const n=8,m=7
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=L+(R-L)*i/n,b=L+(R-L)*(i+1)/n,c=BACK+(.02-BACK)*j/m,d=BACK+(.02-BACK)*(j+1)/m
  p.face([[a,.012,d],[b,.012,d],[b,.012,c],[a,.012,c]],0x9b9e9d,K.floor)
 }
 frames(p);gables(p);lamps(p);air(p)
}
// 戸の外側の軌条。日差しは屋外の材質で受ける。
export function rails(p){
 p.block([-23.3,-.03,.02],[2.35,.014,1.02],0x9a9d9b,0,'f')
 for(const d of [.16,.33,.50,.67,.84])p.block([-23.3,.014,d-.028],[2.35,.024,d+.028],0x6e7376,0,'f')
}
