// SUNTORY PARK CAFE の客席。窓際の高い台、樽の席、芝を巻いた腰掛け、箱卓・円筒の座・長い卓・黒い高い卓。
// 席の数と並びは会期中の写真で見えた範囲。写らない席は足していない。
import {K,M,blob,circle,curve,grow} from './b84-park-kit.js'
import {BANK,BASKETS,BLOCKS,BOXES,BOX_H,BUBBLES,BUBBLE_R,CASK,CHESTS,DINING,DRUMS,DRUM_R,FLOOR as F,HIGH,HIGH_R,HIGH_SEAT,HIGH_Y,LEDGE,LEDGE_A,LEDGE_Y,LONG,LOWTABLE,PASS,PERCH,PERCH_A,PUFFS,PUFF_R,SEATS,SIDETABLE,SKIRT,SPRING} from './b84-park-plan.js'
const {PI,cos,sin,max}=Math,TAU=2*PI
const ash=p=>M(0xdfbf8f,K.wood,p),osb=p=>M(0xcf9f62,K.osb,p),black=M(0x26272a),iron=M(0x2b2c2e,K.gloss),pipe=M(0xb4b6b6,K.steel),stone=M(0xd8cfbf,K.rock,.4),paper=M(0xf0ead9),teal=M(0x3f9cad)
// 石の注文札。二次元コードは再現せず、文字の面だけを置く。
export function tile(B,P,at,a,q,y,t=0){B.at(a,q,t,b=>{b.box(-.05,.05,y,y+.036,-.05,.05,stone,{cell:1,skip:'y'})});P.at(a,q,t,p=>p.print(at.tile,[-.045,y+.0375,.045],[.09,0,0],[0,0,-.09],[0,1,0],M(0xffffff,0)))}
function perch(B,mobile,seat=.72){
 const n=mobile?4:6,m=ash(.31),h=F+seat
 // 鞍形に凹んだ座と、外へ開く四本脚。長辺が窓に沿う。
 const w=.21,d=.145
 for(const [z0,z1,y0,y1] of [[-w,-.07,.012,0],[-.07,.07,0,0],[.07,w,0,.012]]){
  B.quad([[-d,h+y0,z0],[d,h+y0,z0],[d,h+y1,z1],[-d,h+y1,z1]],[0,1,0],[[z0,0],[z0,.3],[z1,.3],[z1,0]],m)
  B.quad([[-d,h-.034+y0,z0],[d,h-.034+y0,z0],[d,h-.034+y1,z1],[-d,h-.034+y1,z1]],[0,-1,0],[[z0,0],[z0,.3],[z1,.3],[z1,0]],m)
  for(const e of [-1,1])B.quad([[e*d,h-.034+y0,z0],[e*d,h-.034+y1,z1],[e*d,h+y1,z1],[e*d,h+y0,z0]],[e,0,0],[[z0,0],[z1,0],[z1,.034],[z0,.034]],m)
 }
 for(const e of [-1,1])B.quad([[-d,h-.022,e*w],[d,h-.022,e*w],[d,h+.012,e*w],[-d,h+.012,e*w]],[0,0,e],[[0,0],[.3,0],[.3,.034],[0,.034]],m)
 const leg=(i,j,y)=>{const t=1-(y-F)/(seat-.03);return [i*(.105+.075*t),y,j*(.13+.075*t)]}
 for(const i of [-1,1])for(const j of [-1,1])B.tube(leg(i,j,F),leg(i,j,h-.03),.013,m,n,.018)
 for(const j of [-1,1])B.tube(leg(-1,j,F+.20),leg(1,j,F+.20),.009,m,4);for(const i of [-1,1])B.tube(leg(i,-1,F+.28),leg(i,1,F+.28),.010,m,4)
}
export function ledge({B,P,at,mobile}){
 const n=mobile?5:8,[a0,a1]=LEDGE_A,y=LEDGE_Y
 for(const [i,[q0,q1]] of LEDGE.entries()){
  // 二枚の幅の天板、足場管の枠、黒い継手とキャスター。
  for(const [x0,x1,p] of [[a0,(a0+a1)/2-.001,.2],[(a0+a1)/2+.001,a1,.6]])B.box(x0,x1,y-.034,y,q0,q1,ash(p+i*.13),{grain:2,cell:mobile?2.4:1.2})
  for(const a of [a0+.09,a1-.09])B.tube([a,y-.062,q0+.06],[a,y-.062,q1-.06],.0243,pipe,n)
  B.tube([a1-.17,F+.30,q0+.12],[a1-.17,F+.30,q1-.12],.0243,pipe,n)
  const k=Math.round((q1-q0)/1.75)
  for(let j=0;j<=k;j++){const q=q0+.14+(q1-q0-.28)*j/k
   for(const a of [a0+.09,a1-.17]){B.tube([a,F+.10,q],[a,y-.05,q],.0243,pipe,n)
    B.tube([a,y-.112,q],[a,y-.030,q],.036,iron,n);B.tube([a,F+.265,q],[a,F+.335,q],.034,iron,n)
    B.lathe([a-.014,F+.05,q],[[.012,0],[.05,.002],[.05,.028],[.012,.030]],iron,mobile?8:12,{axis:2});B.tube([a,F+.05,q],[a,F+.12,q],.014,iron,5)}
   B.tube([a0+.09,F+.30,q],[a1-.17,F+.30,q],.0243,pipe,n);B.tube([a0+.09,y-.062,q],[a1-.09,y-.062,q],.0243,pipe,n)}
 }
 for(const [i,q] of PERCH.entries())B.at(PERCH_A+.012*sin(i*5.1),q,.08*sin(i*2.7),b=>perch(b,mobile))
 for(const q of [1.62,3.10,4.80,6.70,8.35,9.95,11.6,13.1])tile(B,P,at,.48,q,y,PI/2+.05*sin(q))
 // 卓上の注文案内。写真で読める五つの手順だけを載せる。
 for(const q of [3.45,7.45,10.7])P.at(.58,q,PI/2,p=>p.print(at.order,[-.148,y+.002,.105],[.297,0,0],[0,0,-.21],[0,1,0],M(0xffffff,0)))
}
// 芝を巻いた低い腰掛け。白灰色の天板が細く続き、裾は芝のまま床へ開く。
export function bank({B,P,at,mobile}){
 const edge=blob(BANK,mobile?2:3),top=F+.42,rows=[[0,.405],[.035,.36],[.06,.24],[.095,.12],[.14,.045],[SKIRT,.012]].map(([d,y])=>[grow(edge,d),F+y]),turf=M(0x64742c,K.turf)
 B.slab(edge,top-.03,top,M(0xccd0ca,K.slab),M(0xb9beb8),mobile?0:.7)
 const n=edge.length
 for(let j=1;j<rows.length;j++){const [p,y0]=rows[j-1],[r,y1]=rows[j];let s=0
  for(let i=0;i<n;i++){const k=(i+1)%n,a=p[i],b=p[k],c=r[k],d=r[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])
   const g=(u,v)=>{const x=v[0]-u[0],z=v[1]-u[1],q=y0-y1,m=Math.hypot(q,Math.hypot(x,z))||1;return [x/m,Math.hypot(x,z)/m||.02,z/m].map((e,h)=>h===1?e:x||z?e*q/(Math.hypot(x,z)||1):e)}
   const e=g(a,d),f=g(b,c);B.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]],[e,f,f,e],[[s,y0],[s+l,y0],[s+l,y1],[s,y1]],turf);s+=l}}
 for(const [a,q,t] of [[4.12,16.55,.3],[5.9,14.95,-.1],[2.3,17.05,.1]])tile(B,P,at,a,q,top,t)
}
// 古い樽材の席。両端に琥珀色の透ける円板、片側が開いて中に座る。
export function cask({B,C,P,at,mobile}){
 const {o,t,long,r,base}=CASK,h=long/2,n=mobile?26:48,cy=F+base+r,wide=x=>r-.055*(x/h)**2
 const stave=M(0x7d5a3f,K.cask),raw=M(0xc79f6c,K.wood,.7),hoop=M(0x9fb4b8,K.steel),amber=M(0xb35a26,3,.42)
 const ring=(x0,x1,from,to,seg)=>{const k=mobile?2:4,xs=Array.from({length:k+1},(_,i)=>x0+(x1-x0)*i/k),q={axis:2,from,to}
  B.lathe([0,cy,0],xs.map(x=>[wide(x),x]),stave,seg,q);B.lathe([0,cy,0],xs.map(x=>[wide(x)-.048,x]).reverse(),raw,seg,q)}
 B.at(...o,t,b=>{
  const keep=B
  // 開いた口は −z（卓のある側）。端の輪は全周、胴は上から背・底を回って残る。
  ring(-h,-.34,0,TAU,n);ring(.34,h,0,TAU,n);ring(-.34,.34,-.42,PI+.62,Math.round(n*.68))
  for(const x of [-h,h])keep.lathe([0,cy,0],[[wide(x)-.048,x],[wide(x),x]],raw,n,{axis:2})
  // 口の縁の小口。
  for(const e of [-.42,PI+.62]){const p=(q,x)=>[x,cy+cos(e)*q,sin(e)*q],g=[0,-sin(e)*(e<0?-1:1),cos(e)*(e<0?-1:1)];b.quad([p(wide(-.34)-.048,-.34),p(wide(.34)-.048,.34),p(wide(.34),.34),p(wide(-.34),-.34)],g,[[0,0],[.68,0],[.68,.05],[0,.05]],raw)}
  for(const x of [-.34,.34]){const k=mobile?6:10,from=-.42,to=-(TAU-PI-.62);for(let i=0;i<k;i++){const a=from+(to-from)*i/k,c=from+(to-from)*(i+1)/k,f=(e,q)=>[x,cy+cos(e)*q,sin(e)*q];b.quad([f(a,wide(x)-.048),f(c,wide(x)-.048),f(c,wide(x)),f(a,wide(x))],[x>0?-1:1,0,0],[[0,a*r],[0,c*r],[.05,c*r],[.05,a*r]],raw)}}
  for(const x of [-.50,.50])b.lathe([0,cy,0],[[wide(x)+.002,x-.024],[wide(x)+.005,x],[wide(x)+.002,x+.024]],hoop,n,{axis:2})
  // 腰掛けの丸棒の並びと背。
  const slat=mobile?.10:.062;for(let z=-.40;z<.38;z+=slat)b.tube([-.55,cy-.33,z],[.55,cy-.33,z],slat*.42,M(0xa8713d,K.wood,z),mobile?4:7)
  b.box(-.55,.55,cy-.62,cy-.36,-.40,-.36,M(0x8d5f38,K.wood,.3),{cell:1})
  // 架台。
  for(const x of [-.42,.42]){b.box(x-.055,x+.055,F,F+.085,-.62,.62,M(0x6d4c33,K.wood,.2),{cell:1.3});for(const e of [-1,1])b.block([x,F+.13,e*.31],[.10,.16,.16],M(0x6d4c33,K.wood,.4),{pitch:e*.45})}
 })
 // 円板と、その抜き文字。中からは裏返しに見える。
 for(const e of [-1,1]){const x=e*(h-.03),q=wide(h)-.046
  C.at(...o,t,c=>c.lathe([0,cy,0],[[.001,x],[q*.5,x],[q,x]],amber,mobile?20:36,{axis:2}))
  P.at(...o,t,p=>p.print(at.cask,[x+e*.004,cy+q,-e*q],[0,0,e*2*q],[0,-2*q,0],[e,0,0],M(0xd9c79c,2)))}
}
const board=(B,w,d,y,h,m)=>B.box(-w/2,w/2,y-h,y,-d/2,d/2,m,{cell:1.4})
export function lounge({B,C,P,at,mobile}){
 const n=mobile?14:26
 // 白い低い卓。円錐台の脚。
 B.lathe([LOWTABLE[0],F,LOWTABLE[1]],[[.19,0],[.155,.10],[.14,.25],[.17,.37],[.30,.395],[.325,.405],[.325,.42],[.001,.421]],M(0xe9e8e2,K.gloss),n)
 if(SPRING)for(const [a,q] of PUFFS)B.lathe([a,F,q],[[.16,0],[PUFF_R*.93,.05],[PUFF_R,.15],[PUFF_R*.93,.25],[.16,.31],[.02,.30]],M(0x9fc6bf,K.knit),n)
 else for(const [i,[a,q]] of DRUMS.entries()){const m=M(i%3===2?0xb7c9cf:0xa7c2cc,K.cloth);B.lathe([a,F,q],[[DRUM_R-.012,0],[DRUM_R-.004,.012],[DRUM_R-.004,.275],[DRUM_R-.010,.283],[DRUM_R-.004,.291],[DRUM_R-.004,.40],[DRUM_R-.018,.42],[.001,.424]],m,n)}
 for(const [i,[a,q,w,d,t]] of CHESTS.entries())B.at(a,q,t,b=>{const h=i===3?.45:.42;board(b,w,d,F+h,.03,ash(i*.3));b.box(-w/2+.02,w/2-.02,F,F+h-.03,-d/2+.02,d/2-.02,osb(i*.2),{cell:1.2,skip:'yY'})})
 for(const [i,[a,q,w,d,t]] of CHESTS.entries())tile(B,P,at,a+.10*cos(t),q+.10*sin(t),F+(i===3?.45:.42),t)
 // 木口の塊の卓と、水色の縄の取っ手。
 const rope=M(0x7fb6cf,K.cloth)
 for(const [i,[a,q,w,d,t]] of BLOCKS.entries()){B.at(a,q,t,b=>{
   b.box(-w/2,w/2,F+.02,F+.42,-d/2,d/2,M(0xe29a58,K.wood,.4+i*.3),{grain:1,cell:1.2,skip:'yY'});b.flat(-w/2,w/2,-d/2,d/2,F+.42,1,M(0xe39c5b,K.block),{cell:1.2})
   for(const e of [-1,1]){const p=curve([[-.115,F+.235,e*(d/2+.004)],[-.06,F+.205,e*(d/2+.016)],[.06,F+.205,e*(d/2+.016)],[.115,F+.235,e*(d/2+.004)]],2);b.path(p,.008,rope,4)}})
  tile(B,P,at,a,q,F+.42,t+.2)}
 // 透明に膨らんだ座。
 const skin=M(0xc3d6ea,2,.17),seam=M(0xd6e4f0,2,.34)
 // 側面はほぼ垂直。上面の丸みが始まる肩に合わせ目を置き、外皮と頂点を共有する。
 for(const [a,q] of BUBBLES){
  const R=BUBBLE_R,o=[a,F,q],segments=mobile?16:28
  const lower=[R*.985,.243],upper=[R*.985,.248]
  C.lathe(o,[[R*.87,.004],[R,.036],lower],skin,segments)
  C.lathe(o,[lower,upper],seam,segments)
  C.lathe(o,[upper,[R*.91,.323],[R*.73,.38],[R*.42,.415],[.02,.405]],skin,segments)
  C.lathe(o,[[R*.62,.03],[R*.60,.20],[R*.44,.33],[.02,.36]],seam,mobile?12:20)
 }
 // 吊り籠。細い枠に茶の布。
 const cloth=M(0x5c4038,K.cloth)
 for(const [a,q,t] of BASKETS)B.at(a,q,t,b=>{for(const z of [-.12,.12]){b.path([[-.18,F+.01,z],[-.18,F+.33,z],[.18,F+.33,z],[.18,F+.01,z]],.005,black,4)}
  for(const x of [-.18,.18])b.tube([x,F+.01,-.12],[x,F+.01,.12],.005,black,4)
  const p=[[-.12,.33],[-.09,.17],[0,.13],[.09,.17],[.12,.33]];for(let i=1;i<p.length;i++){const [z0,y0]=p[i-1],[z1,y1]=p[i],l=Math.hypot(z1-z0,y1-y0);b.quad([[-.175,F+y0,z0],[.175,F+y0,z0],[.175,F+y1,z1],[-.175,F+y1,z1]],[0,(z1-z0)/l,-(y1-y0)/l],[[0,0],[.35,0],[.35,l],[0,l]],cloth)}})
 // 板を透かした縁台。背は芝の側。
 for(const [a,q,w,t] of SEATS)B.at(a,q,t,b=>{
  for(let i=0;i<6;i++)b.box(-w/2,w/2,F+.395,F+.42,-.17+i*.082,-.10+i*.082,ash(.1+i*.17),{cell:1.5})
  for(const y of [.56,.66,.76])b.block([0,F+y,-.245-(y-.5)*.16],[w,.075,.022],ash(y),{pitch:-.16})
  for(const x of [-w/2+.10,w/2-.10]){for(const z of [-.18,.28])b.box(x-.03,x+.03,F,F+.395,z-.022,z+.022,ash(.5),{cell:1});b.box(x-.025,x+.025,F+.33,F+.395,-.18,.28,ash(.7),{cell:1});b.tube([x,F+.38,-.21],[x,F+.80,-.30],.020,ash(.8),5)}})
}
export function tables({B,P,at,mobile}){
 const n=mobile?14:26,[v0,v1,z0,z1]=LONG
 // 長い木の卓と合板の箱椅子。
 B.at(...PASS.o,PASS.t,b=>{
  const k=4;for(let i=0;i<k;i++)b.box(v0,v1,F+.685,F+.72,z0+(z1-z0)*i/k+.0006,z0+(z1-z0)*(i+1)/k-.0006,ash(.13*i+.05),{grain:0,cell:1.4})
  for(const v of [v0+.35,(v0+v1)/2,v1-.35]){b.box(v-.03,v+.03,F,F+.685,z0+.10,z1-.10,osb(.3),{cell:1.2,skip:'yY'})}
  b.box(v0+.38,v1-.38,F+.52,F+.66,(z0+z1)/2-.02,(z0+z1)/2+.02,osb(.6),{cell:1.2,skip:'xX'})
  for(const [i,[v,z]] of BOXES.entries()){const s=BOX_H,m=osb(i*.19);b.box(v-s,v+s,F,F+.45,z-s,z+s,m,{cell:1,skip:'y'})}})
 for(const v of [7.4,8.6,9.8])for(const z of [-6.42,-6.04]){const [a,q]=PASS.at(v+(z<-6.2?0:.35),z);tile(B,P,at,a,q,F+.72,PASS.t)}
 // 丸い高い卓と黒い椅子。
 for(const [a,q,t,list] of HIGH){
  B.lathe([a,F,q],[[HIGH_R-.004,HIGH_Y-.03],[HIGH_R,HIGH_Y-.026],[HIGH_R,HIGH_Y-.004],[HIGH_R-.004,HIGH_Y]],ash(.9),n);B.slab(circle(a,q,HIGH_R-.004,n),F+HIGH_Y-.03,F+HIGH_Y,ash(a),ash(a))
  B.lathe([a,F,q],[[.001,.022],[.24,.018],[.25,.010],[.25,0]].reverse(),iron,n);B.tube([a,F+.02,q],[a,F+HIGH_Y-.03,q],.032,iron,mobile?7:12)
  for(const e of list){const k=t+e*PI/180;B.at(a+HIGH_SEAT*cos(k),q+HIGH_SEAT*sin(k),k,b=>{
   b.box(-.165,.165,F+.695,F+.72,-.165,.165,black,{cell:1});for(const i of [-1,1])for(const j of [-1,1])b.tube([i*.185,F,j*.185],[i*.135,F+.70,j*.135],.011,black,mobile?3:6)
   for(const y of [.28]){const w=.185-.05*y/.7;for(const j of [-1,1]){b.tube([-w,F+y,j*w],[w,F+y,j*w],.008,black,mobile?3:4);b.tube([j*w,F+y,-w],[j*w,F+y,w],.008,black,mobile?3:4)}}})}
  tile(B,P,at,a,q,F+HIGH_Y,t+.4)
 }
 // 黒い脚の食卓と椅子。
 for(const [i,[a,q,w,d,t]] of [...DINING,SIDETABLE].entries()){const h=i===2?.45:.72;B.at(a,q,t,b=>{
  board(b,w,d,F+h,.026,M(0xc99a62,K.wood,.3+i*.2));for(const x of [-1,1]){for(const z of [-1,1])b.box(x*(w/2-.03)-.013,x*(w/2-.03)+.013,F,F+h-.026,z*(d/2-.03)-.013,z*(d/2-.03)+.013,black,{cell:1,skip:'yY'});b.box(x*(w/2-.03)-.013,x*(w/2-.03)+.013,F+h-.052,F+h-.026,-d/2+.03,d/2-.03,black,{cell:1,skip:'Y'})}
  if(i===1)for(const x of [-.30,.30])for(const z of [-1,1])b.at(x,z*.62,z>0?PI:0,c=>{ // 椅子は卓へ向く
   c.box(-.20,.20,F+.43,F+.455,-.20,.20,black,{cell:1});c.box(-.19,.19,F+.62,F+.80,-.225,-.205,black,{cell:1})
   for(const e of [-1,1]){c.tube([e*.185,F,.18],[e*.18,F+.44,.17],.010,black,4);c.tube([e*.185,F,-.21],[e*.18,F+.80,-.215],.010,black,4)}})})
  tile(B,P,at,a,q,F+h,t)}
}
