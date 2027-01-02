// 設備棟（X 404〜436・Z -251〜-225）の南と東の、柵の中の設備置場。元の3Dは何も無い砂色の床だった。
// 協会の360度実写 East-066・067（159-1、160-0、160-1）と、大阪市の2025年の空中写真から作る。
// 空中写真で位置が読めるもの: 冷却設備の2列、配管の列、白い箱3つ（誤差0.5m）。
// 写真1地点から位置を割り出したもの: 太陽電池の板5列、よしずを巻いた白いテント3張（誤差1m前後）。
import * as T from './lib/three.module.min.js'
import {net as yardNet} from './arena-back-finish.js'
import {benchRows,sunned} from './ext-common-p-bench.js'
import {coolingYard} from './ext-i-chillers.js'
const deg=Math.PI/180
const PIPE=[.62,.635,.65],STEEL=[.50,.51,.525],WHITE=[.80,.805,.80],DARK=[.14,.145,.155],LOUVRE=[.53,.55,.57],ORANGE=[.86,.26,.12]
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)}
// 置場の黒い網の柵。[柱の列, 高さ]。通り側は実写160の床の真上図、奥の高い柵3本（東、南、西）は会場の測量点群から。誤差0.1m。
const run=(a,b,n)=>Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])
export const yardFences=[
 [run([446.0,-197.3],[451.24,-209.35],7),1.19],
 [run([451.3,-209.5],[452.5,-212.65],2),1.19],
 [[...run([452.5,-212.65],[461.4,-234.4],12),[460.35,-236.35],[459.3,-238.3]],1.19],
 [run([436.07,-199.8],[445.0,-230.0],16),2.05],
 [run([400.9,-209.94],[436.07,-199.4],18),2.05],
 [run([396.3,-208.6],[403.65,-236.9],15),2.0]
]
// 柵ぞいの歩道の木の長椅子6脚（共通の手本K）。実写161の床の真上図の脚から。誤差0.3m前後。
export const yardSeats=[[457.07,-222.38],[457.92,-224.23],[458.78,-226.1],[459.66,-228.2],[460.57,-230.3],[461.42,-232.3]].map(([x,z])=>[x,z,Math.atan2(-21.75,8.9),'K'])
const seatBox=([x,z,t])=>[[-.89,-.23],[.89,-.23],[.89,.23],[-.89,.23]].map(([a,b])=>[x+a*Math.cos(t)-b*Math.sin(t),z+a*Math.sin(t)+b*Math.cos(t)])
export const yardFenceBlocks=[...yardFences.map(([p,h])=>({points:p,h})),...yardSeats.map(q=>({points:seatBox(q),h:.45}))]
// 太陽電池の足元の、単管を通す橙の樹脂の枠。幅0.5m、高さ0.72m。六角の大きな穴、持ち手の穴、左の黄色いくの字（実写160-0・160-1の拡大）。
// 面は列の向きに直角で、通り側（列の端）を向く。黄色の値は推定。
const RIM=[[-.25,0],[.25,0],[.235,.09],[.085,.72],[-.085,.72],[-.235,.09]]
const HOLES=[[[0,.50],[-.125,.27],[-.03,.10],[.05,.10],[.135,.27]],[[-.055,.575],[-.045,.635],[.045,.635],[.055,.575]],[[-.17,.075],[-.15,.17],[-.085,.075]],[[.17,.075],[.095,.075],[.15,.17]]]
const PLATE=(()=>{const c=q=>q.map(([u,v])=>new T.Vector2(u,v)),r=c(RIM),h=HOLES.map(q=>{const p=c(q);return T.ShapeUtils.isClockWise(p)?p:p.reverse()}),all=[...r,...h.flat()];return T.ShapeUtils.triangulateShape(r,h).map(t=>t.map(i=>[all[i].x,all[i].y]))})()
export function barricade(g,a,b){
 const w=.035,p=(s,[u,y])=>[a+s*w,y,b-u],AMBER=[.86,.50,.05]
 for(const t of PLATE){const [m,n,o]=t;g.face(p(1,m),p(1,n),p(1,o),p(1,o),ORANGE);g.face(p(-1,o),p(-1,n),p(-1,m),p(-1,m),ORANGE)}
 const wall=(q,k)=>{for(let i=0;i<q.length;i++){const m=q[i],n=q[(i+1)%q.length];g.face(p(-1,m),p(-1,n),p(1,n),p(1,m),k)}}
 const ccw=q=>q.reduce((s,[x,y],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-u*y},0)>0
 wall(ccw(RIM)?RIM:[...RIM].reverse(),ORANGE);for(const h of HOLES)wall(ccw(h)?[...h].reverse():h,ORANGE.map(v=>v*.8))
 for(const s of [-1,1]){const e=[[[-.005,.51],[-.045,.51],[-.185,.27],[-.13,.27]],[[-.13,.27],[-.185,.27],[-.075,.085],[-.03,.10]]];for(const q of e){const r=q.map(([u,y])=>[a+s*(w+.002),y,b-u]);s>0?g.face(...r,AMBER):g.face(...r.reverse(),AMBER)}}
 g.box(a-.09,a+.09,.24,.34,b-.05,b+.05,STEEL)
}
// 携帯電話の基地局の囲い（黒い縦の板の塀、高さ1.85m）と、手前に立て掛けた木の色の細い柱の台2つ。
// 塀の東の面は空中写真の線と実写161-4の両端の向きから。奥行きは空中写真。柱の台の足元は161-4を床へ落とした。柱の色は夕方の1枚だけなので推定。
export const stationWall=[[451.6,-227.3],[454.5,-237.5],[450.2,-238.75],[447.3,-228.55]]
export const poleRacks=[[[453.1,-226.8],[454.5,-229.8],24],[[454.55,-231.25],[455.35,-235.25],24]]
function baseStation(base){
 const K=[.045,.046,.05],V=[.085,.083,.08]
 stationWall.forEach(([x,z],i)=>{
  const [u,v]=stationWall[(i+1)%4],L=Math.hypot(u-x,v-z),n=Math.round(L/1.75),g=base(x,z,Math.atan2(v-z,u-x)/deg)
  for(let j=0;j<=n;j++)g.box(L*j/n-.035,L*j/n+.035,-.03,1.87,-.035,.035,K)
  for(const y of [.07,.93,1.83])g.box(0,L,y-.022,y+.022,-.022,.022,K)
  const m=Math.round(L/.085);for(let j=0;j<m;j++)g.box(L*(j+.18)/m,L*(j+.82)/m,.08,1.82,-.012,.012,V.map(q=>q*(.92+.16*rnd(j+i*41))))
 })
 for(const [[x,z],[u,v],n] of poleRacks){
  // a は台の長手、b の負が塀の側。
  const L=Math.hypot(u-x,v-z),t=Math.atan2(v-z,u-x),g=base(x,z,t/deg),mid=[(stationWall[0][0]+stationWall[2][0])/2,(stationWall[0][1]+stationWall[2][1])/2],s=(mid[0]-x)*-Math.sin(t)+(mid[1]-z)*Math.cos(t)>0?1:-1,W=[.45,.30,.215]
  for(let j=0;j<n;j++){const a=.06+(L-.12)*j/(n-1),e=.05*(rnd(j*5+n)-.5);g.tube([a,-.02,0],[a+e-.04,1.36+.08*rnd(j*3.1),s*.46],.03,W.map(q=>q*(.9+.2*rnd(j*7+L))),7)}
  g.tube([-.1,.27,s*.05],[L+.12,.27,s*.05],.032,W,7);g.tube([-.1,.98,s*.40],[L+.05,.98,s*.40],.024,PIPE,7);g.tube([-.1,.05,s*.75],[L+.05,.05,s*.75],.024,PIPE,7)
  for(const a of [-.06,L*.5,L+.02]){g.tube([a,0,s*.40],[a,.99,s*.40],.024,PIPE,7);g.tube([a,.03,0],[a,.03,s*.78],.024,PIPE,7);g.tube([a,.97,s*.40],[a,.05,s*.75],.024,PIPE,7)}
 }
}
export function equipmentYard(scene,light,ground){
 const P=[],C=[],N=[]
 const face=(a,b,c,d,k)=>{
  const u=b.map((v,i)=>v-a[i]),w=d.map((v,i)=>v-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1
  for(const q of [a,b,c,a,c,d]){P.push(...q);C.push(...k);N.push(n[0]/l,n[1]/l,n[2]/l)}
 }
 // 中心と向きを持つ台。a は長手、b は手前。rot は長手の向き（X軸から南へ）。
 const base=(x,z,rot)=>{
  const c=Math.cos(rot*deg),s=Math.sin(rot*deg),y0=ground(x,z)||0,at=(a,y,b)=>[x+a*c-b*s,y0+y,z+a*s+b*c]
  const box=(a0,a1,y0,y1,b0,b1,k)=>{
   const q=(i,j,h)=>at(i?a1:a0,j?y1:y0,h?b1:b0)
   face(q(0,0,1),q(1,0,1),q(1,1,1),q(0,1,1),k);face(q(1,0,0),q(0,0,0),q(0,1,0),q(1,1,0),k)
   face(q(1,0,1),q(1,0,0),q(1,1,0),q(1,1,1),k);face(q(0,0,0),q(0,0,1),q(0,1,1),q(0,1,0),k);face(q(0,1,1),q(1,1,1),q(1,1,0),q(0,1,0),k)
  }
  // 2点を結ぶ丸い管。
  const tube=(p,q,r,k,n=8)=>{
   const a=at(...p),b=at(...q),d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),e=d.map(v=>v/l),h=Math.abs(e[1])>.9?[1,0,0]:[0,1,0]
   let u=[e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]];const ul=Math.hypot(...u);u=u.map(v=>v/ul)
   const w=[e[1]*u[2]-e[2]*u[1],e[2]*u[0]-e[0]*u[2],e[0]*u[1]-e[1]*u[0]],dir=t=>u.map((v,i)=>v*Math.cos(t)+w[i]*Math.sin(t))
   for(let i=0;i<n;i++){
    const s0=dir(i/n*2*Math.PI),s1=dir((i+1)/n*2*Math.PI),on=(o,s)=>o.map((v,j)=>v+r*s[j]),f=[[a,s0],[a,s1],[b,s1],[a,s0],[b,s1],[b,s0]]
    for(const [o,s] of f){P.push(...on(o,s));C.push(...k);N.push(...s)}
   }
  }
  return {at,box,tube,face:(p,q,r,s,k)=>face(at(...p),at(...q),at(...r),at(...s),k)}
 }
 // 冷却設備2列、白い板の塀、単管の枠。
 coolingYard(base)
 // 設備棟の東から南へ回る配管の架台。
 for(const [p,q] of [[[437.4,-241.8],[432.2,-223.6]],[[432.6,-222.8],[431,-215.2]],[[430.8,-215.2],[421,-218]]]){
  const L=Math.hypot(q[0]-p[0],q[1]-p[1]),g=base((p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[1]-p[1],q[0]-p[0])/deg)
  for(const [y,o,r] of [[.75,-.55,.17],[.75,-.12,.17],[.75,.33,.20],[1.42,-.42,.14],[1.42,-.05,.14],[1.42,.38,.17]]){g.tube([-L/2-.2,y,o],[L/2+.2,y,o],r,PIPE.map(v=>v*(.95+.1*rnd(o*9+y))),9);for(let a=-L/2+.9;a<L/2;a+=1.9)g.tube([a,y,o],[a+.05,y,o],r+.012,STEEL,9)}
  for(let a=-L/2+.3;a<L/2;a+=2.2){for(const o of [-.82,.72])g.box(a-.045,a+.045,-.03,1.9,o-.045,o+.045,STEEL);for(const y of [.46,1.18])g.box(a-.04,a+.04,y-.05,y+.04,-.82,.72,STEEL)}
 }
 // 白い箱形の設備。上に管と換気の箱。
 for(const [x,z] of [[441.7,-234.2],[440.6,-229.3],[439,-224.5]]){
  const g=base(x,z,14)
  g.box(-3.15,3.15,-.03,.16,-1.6,1.6,[.56,.56,.55]);g.box(-3.05,3.05,.16,2.65,-1.5,1.5,WHITE)
  for(let a=-2.13;a<3;a+=.92)for(const s of [-1,1])g.box(a-.008,a+.008,.2,2.6,s>0?1.5:-1.512,s>0?1.512:-1.5,[.60,.605,.60])
  g.box(2.0,2.7,.3,2.3,1.5,1.53,[.68,.69,.69]);g.box(-.5,.3,2.65,3.05,-.5,.4,[.72,.725,.72])
  g.tube([-3,2.95,.95],[2.6,2.95,.95],.2,PIPE,10);g.tube([2.6,2.95,.95],[2.6,.5,1.85],.2,PIPE,10);g.tube([-2.6,2.95,.95],[-2.6,2.6,.95],.16,PIPE,8)
 }
 // 太陽電池の板。南向き、傾き40度。黒い枠に3枚の板、銀の単管、橙の三角の足。
 const c=Math.cos(40*deg),s=Math.sin(40*deg)
 // 5列が2.6m間隔で平行に並ぶ。[東の端の足の X, Z, 足の数]。足は2.3mおき。実写160の床の真上図の枠の足元から（誤差0.5m前後）。
 // 奥の足が写らない列（足2本）は、西へまだ続く可能性がある。
 const turn=34,ts=Math.sin(turn*deg),tc=Math.cos(turn*deg)
 ;[[446.85,-201.95,3],[447.95,-204.5,3],[448.95,-207,2],[450,-209.65,3],[451,-212.2,2]].forEach(([fx,fz,feet],i)=>{
  const mid=(feet-1)*1.15,x=fx-mid*tc-.62*ts,z=fz-mid*ts+.62*tc,wide=feet===3?5:3,legs=Array.from({length:feet},(_,j)=>j*2.3-mid)
  const g=base(x,z,turn),on=(a,t,d)=>[a,.72+t*s+d*c,.66-t*c+d*s]
  const slab=(a0,a1,t0,t1,d0,d1,k)=>{const q=(i,j,h)=>on(i?a1:a0,j?t1:t0,h?d1:d0);g.face(q(0,0,1),q(1,0,1),q(1,1,1),q(0,1,1),k);g.face(q(1,0,0),q(0,0,0),q(0,1,0),q(1,1,0),[.70,.70,.68]);g.face(q(0,0,0),q(1,0,0),q(1,0,1),q(0,0,1),k);g.face(q(1,1,0),q(0,1,0),q(0,1,1),q(1,1,1),k);g.face(q(1,0,1),q(1,0,0),q(1,1,0),q(1,1,1),k);g.face(q(0,0,0),q(0,0,1),q(0,1,1),q(0,1,0),k)}
  for(let j=0;j<wide;j++){
   const a=(j-wide/2)*1.04+.02;slab(a,a+1,0,1.66,0,.036,[.10,.10,.11])
   // 裏は白い板に黒い桟が約0.35mおき（実写160-0）。
   for(let e=0;e<3;e++)g.face(on(a+.07+e*.35,.02,-.004),on(a+e*.35,.02,-.004),on(a+e*.35,1.64,-.004),on(a+.07+e*.35,1.64,-.004),[.09,.09,.10])
   const cell=[.085,.13,.25],p=.158
   for(let u=0;u<6;u++)for(let v=0;v<10;v++){const a0=a+.03+u*p,t0=.035+v*.159;g.face(on(a0+.004,t0+.004,.038),on(a0+p-.004,t0+.004,.038),on(a0+p-.004,t0+.155,.038),on(a0+.004,t0+.155,.038),cell.map(q=>q*(.94+.12*rnd(u*7+v*13+j))))}
   // 角を落とした電池の間に見える白い点。
   for(let u=1;u<6;u++)for(let v=1;v<10;v++){const a0=a+.03+u*p,t0=.035+v*.159,r=.017;g.face(on(a0,t0-r,.04),on(a0+r,t0,.04),on(a0,t0+r,.04),on(a0-r,t0,.04),[.70,.74,.78])}
  }
  for(const a of legs){
   g.tube([a,.10,1.0],[a,1.86,-.72],.024,PIPE,7);g.tube([a,.10,-.62],[a,1.76,-.62],.024,PIPE,7);g.tube([a,.12,1.1],[a,.12,-.9],.024,PIPE,7)
   barricade(g,a,-.62)
  }
  for(const [y,b] of [[.62,.50],[1.74,-.62],[.29,-.62]])g.tube([-mid-.45,y,b],[mid+.45,y,b],.024,PIPE,7)
  g.box(-mid,mid,-.02,.05,1.2,1.42,[.46,.455,.43])
 })
 // よしずを巻いた白いテント。棟は通りに直角。
 for(let i=0;i<3;i++){
  const g=base(450.6+1.12*i-2.58,-216.75-3.43*i-.81,17.5),W=1.8,L=2.7,E=2.0,H=3.3
  const roof=[.90,.905,.91]
  // 布の屋根は、垂木の間でわずかにたるむ。
  const n=6;for(let j=0;j<n;j++){const a0=-L-.06+j*(2*L+.12)/n,a1=a0+(2*L+.12)/n,sag=j%2?.0:.02
   for(const o of [-1,1])for(let k=0;k<4;k++){const y=t=>H+(E-H)*t-.07*Math.sin(Math.PI*t)-sag,p=[a0,y(k/4),o*(W+.05)*k/4],q=[a1,y(k/4),o*(W+.05)*k/4],r=[a1,y((k+1)/4),o*(W+.05)*(k+1)/4],u=[a0,y((k+1)/4),o*(W+.05)*(k+1)/4];o>0?g.face(u,r,q,p,roof):g.face(p,q,r,u,roof)}
   for(const o of [-1,1]){const b=o*(W+.05),y=E-.25-.03*Math.sin(j*2.1);o>0?g.face([a0,y,b],[a1,y-.01,b],[a1,E,b],[a0,E,b],roof):g.face([a1,y-.01,b],[a0,y,b],[a0,E,b],[a1,E,b],roof)}
  }
  for(const o of [-1,1]){const a=o*(L+.06),b=W+.05,t=[[a,E-.25,b],[a,E-.25,-b],[a,E,-b],[a,H,0],[a,E,b]].map(q=>g.at(...q)),k=[.86,.865,.87];const f=o>0?[[0,1,2],[0,2,4],[4,2,3]]:[[1,0,4],[1,4,2],[2,4,3]]
   for(const q of f){const [p,r,v]=q.map(j=>t[j]),e=r.map((x,j)=>x-p[j]),h=v.map((x,j)=>x-p[j]),m=[e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]],l=Math.hypot(...m);for(const w of [p,r,v]){P.push(...w);C.push(...k);N.push(...m.map(x=>x/l))}}
  }
  // よしず。葦の細い横の筋と、糸の縦の筋。通りから見える面は、短い葦をずらして編んだ細かいむらにする（実写160番と161番の拡大）。平均の色は同じ。
  const reed=(p,q,fine)=>{const m=60,l=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l,on=t=>[p[0]+dx*t,p[1]+dz*t]
   for(let j=0;j<m;j++){const y0=.05+j*1.80/m,y1=y0+1.80/m,w=.95+.12*rnd(j*3.7+i*17+p[0]*5)
    for(let a=0,h=0;a<l;h++){const b=fine?Math.min(l,a+(h?.22+.5*rnd(j*5.3+h*9.1+i*3):.5*rnd(j*7.9+i*3)+.05)):l,v=fine?w+.44*(rnd(j*2.3+h*4.7+i*11)-.5):w,k=[.72*v,.52*v,.36*v],A=on(a),B=on(b),e=fine&&j===0?.05*rnd(h*3.1+i):0;g.face([A[0],y0-e,A[1]],[B[0],y0-e,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],k);a=b}}
   const r=fine?.004:.008,k=fine?[.52,.37,.25]:[.40,.27,.18]
   for(let j=1;j<9;j++){const [x,z]=on(l*j/9),f=(e,y)=>[x+dx*e-dz*-.006,y,z+dz*e+dx*-.006];g.face(f(-r,.05),f(r,.05),f(r,1.85),f(-r,1.85),k)}}
  reed([-L,W],[L-.15,W],i===0);reed([L,W-.1],[L,-W+.05],true);reed([L,-W],[-L,-W],i===2);reed([-L,-W],[-L,W])
  for(const a of [-L-.02,0,L+.02])for(const b of [-W-.02,W+.02])g.tube([a,0,b],[a,E,b],.024,PIPE,6)
 }
 // 携帯電話の基地局の柱。位置は実写160-1と161-4の向きの交点で、空中写真の囲いの中に入る。
 {const g=base(450.64,-235.3,0),k=[.28,.27,.27];g.tube([0,0,0],[0,12.6,0],.13,k,10);for(const y of [9.6,11.6])for(let i=0;i<3;i++){const t=i*2.094,x=.42*Math.cos(t),z=.42*Math.sin(t);g.box(x-.11,x+.11,y-.75,y+.75,z-.08,z+.08,[.46,.45,.45]);g.tube([0,y,0],[x,y,z],.03,k,5)}}
 baseStation(base)
 benchRows(scene,light,yardSeats.map(([x,z,t,k])=>[x,z,t,k,sunned,ground(x,z)||0]),{name:'東ゲート北の柵ぞいの長椅子',auto:true,open:true})
 // 置場と歩道の境の、黒い四角い電源の柱。実写160-0・160-1。差込口の淡い板が2つ。
 for(const [x,z] of [[449.9,-203.55],[450.8,-206.35]]){
  const g=base(x,z,-68);g.box(-.065,.065,-.02,.72,-.065,.065,[.105,.107,.115])
  for(const y of [.30,.56])g.box(-.022,.022,y-.045,y+.045,.065,.07,[.42,.43,.45])
 }
 // 網の柵の柱、柱の頭、網を留める金具、足元のコンクリート。
 const net={P:[],U:[]}
 for(const [row,h] of yardFences)row.forEach(([x,z],i)=>{
  const [u,v]=row[i+1]||row[i-1],turn=Math.atan2(v-z,u-x)/deg,g=base(x,z,turn),k=[.075,.078,.085]
  g.tube([0,-.02,0],[0,h+.03,0],.03,k,10);g.box(-.034,.034,h+.02,h+.045,-.034,.034,k)
  for(const y of [.25,h*.5,h-.12])g.box(-.05,.05,y-.012,y+.012,-.045,.045,k)
  g.box(-.11,.11,-.03,.018,-.11,.11,[.60,.60,.585])
  if(row[i+1]){const L=Math.hypot(u-x,v-z),q=(a,y)=>g.at(a,y,0);for(const [a,y] of [[0,.05],[L,.05],[L,h],[0,.05],[L,h],[0,h]]){net.P.push(...q(a,y));net.U.push(a,y*1.19/h)}}
 })
 {const g=new T.BufferGeometry(),n=net.P.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(net.P,3));g.setAttribute('uv',new T.Float32BufferAttribute(net.U,2));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(3*n).map((_,i)=>i%3===1?1:0),3))
  g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(3*n).fill(.085),3));g.computeBoundingSphere()
  const m=new T.Mesh(g,yardNet(light));m.name='設備棟の南の置場 網の柵';scene.add(m)}
 const n=P.length/3,g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*2),2));g.computeBoundingSphere()
 const o=new T.Mesh(g,light.material(0,null,[1,1,1],true));o.name='設備棟の南の置場';scene.add(o)
 return o
}
