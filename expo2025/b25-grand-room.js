// B25-2 グランドフードコート。床・壁・天井・柱・橙の垂れ壁・提供台・見える範囲の厨房。
import {F,hall,roof,columns,wrapHalf,wrapTop,bands,boards,boardY,counter,left,back,pier,poster,rack,recess,dark,turn,facade,mullions,tubes,squares,coolers,rails,railY,leaves} from './b25-grand-plan.js'
const {PI,min,max,abs,cos,sin,floor}=Math
const DOWN=[0,1,2,3].map(()=>[0,-1,0])
const C={floor:0x625b4d,white:0xe9e8e3,beige:0xd9cdb6,grey:0x6e7478,steel:0x8d9498,dark:0x24262a,frame:0xc9c5ba,orange:0xe24f22,deck:0xb7ae8c,beam:0x565b61,pipe:0xd6d1c4,wood:0x8a4a24,rim:0x6f3a1c,carton:0xb58d5a,door:0x3d4148,stain:0xaab0b3}
export function room(q,print){
 const {K,mobile}=q,cell=mobile?1.5:.75
 // 正面の線に沿う t。s から求める。
 const frontT=s=>(facade.q+s*sin(turn))/cos(turn)
 // ---- 床 ----
 // 正面が斜めなので、手前の帯だけ三角で合わせる。
 const n=Math.ceil((hall.right-hall.partition)/cell),s0=hall.partition,ds=(hall.right-s0)/n
 for(let i=0;i<n;i++){
  const a=s0+i*ds,b=a+ds,ta=frontT(a)-.02,tb=frontT(b)-.02,rows=Math.max(1,Math.ceil((back.t+.6-ta)/cell))
  for(let j=0;j<rows;j++){
   const y=u=>[ta+(back.t+.6-ta)*u,tb+(back.t+.6-tb)*u],[p0,p1]=y(j/rows),[r0,r1]=y((j+1)/rows)
   q.face([a,F,-p0],[b,F,-p1],[b,F,-r1],[a,F,-r0],C.floor,K.screed)
  }
 }
 // 厨房の床
 q.flat(hall.left,hall.partition,-hall.back,-12.4,F,0x77766f,K.tile,1,mobile?0:1.2)
 q.flat(hall.partition,back.s1+.6,-hall.back,-(back.t+.6),F,0x77766f,K.tile,1,mobile?0:1.2)
 q.flat(back.s1+.6,hall.right,-hall.back,-(back.t+.6),F,0x4c4a45,K.screed)
 q.emit('床')
 // ---- 外周の壁 ----
 const wall=(s0,t0,s1,t1,y0,y1,k,s=K.paint,g=mobile?0:1)=>q.wall([s0,-t0],[s1,-t1],y0,y1,k,s,g)
 // 左の仕切りは、台より手前が写真に写っていない。無地のまま閉じる。
 wall(hall.partition,frontT(hall.partition),hall.partition,left.t0,F,roof,C.white,K.paint,mobile?2.4:1.2)
 // 右は手前がガラス、奥が壁
 wall(hall.right,hall.back,hall.right,hall.glassEnd-.12,F,roof,C.white,K.paint,mobile?2.4:1.2)
 // 厨房の壁は灯の届く高さまでが白く、その上は写真では暗い。
 for(const [y0,y1,k,g]of [[F,2.95,C.white,mobile?0:1.4],[2.95,roof,0x2b2c2e,0]]){
  wall(hall.left,12.4,hall.left,hall.back,y0,y1,k,K.paint,g)
  wall(hall.left,hall.back,back.s1+.6,hall.back,y0,y1,k,K.paint,g)
  wall(hall.partition,12.4,hall.left,12.4,y0,y1,k);wall(hall.partition-.12,left.t0,hall.partition-.12,12.4,y0,y1,k)
  wall(back.s1+.6,hall.back,back.s1+.6,back.t+.24,y0,y1,k)
 }
 // 正面の内側。ガラスの上の帯と枠、左の無地壁。
 const front=(fn)=>q.at(0,0,-turn,fn)
 front(()=>q.at(0,-.09,PI,()=>{
  // ここでは室内から見て右が −a。
  const X=a=>-a
  q.wall([X(facade.a1),0],[X(facade.a0+4),0],3.0,roof,C.white,K.paint,mobile?0:1.6)
  q.wall([X(facade.glass),0],[X(-2.6),0],F,3.0,C.white)
  for(const a of mullions){const w=a===mullions[20]||a===mullions[21]?.045:.034;q.box(X(a)-w,X(a)+w,F,3.0,-.04,.05,C.frame,K.metal,'tbn')}
  for(const [y0,y1] of [[F,.12],[2.30,2.37],[2.945,3.02]])for(const [a,b]of y0<1?[[facade.glass,23.12],[25.77,facade.a1]]:[[facade.glass,facade.a1]])q.box(X(b),X(a),y0,y1,-.04,.045,C.frame,K.metal,'n')
 }))
 // 右側のガラス面の枠。割付けは外装の写真テクスチャに合わせた 1.5m 前後の間隔。
 q.at(hall.right,-hall.glassEnd,PI/2,()=>{
  const l=hall.glassEnd-8.36,m=10
  for(let i=0;i<=m;i++)q.box(i*l/m-.035,i*l/m+.035,F,3.0,0,.08,C.frame,K.metal,'tbn')
  for(const [y0,y1]of [[F,.12],[2.30,2.37],[2.945,3.02]])q.box(0,l,y0,y1,0,.075,C.frame,K.metal,'n')
  q.wall([0,.02],[l,.02],3.0,roof,C.white,K.paint,mobile?0:1.6);q.wall([0,-.004],[l,-.004],F-.01,3.02,C.white,K.outside)
 })
 q.emit('壁とガラスの枠')
 // ---- ガラス ----
 front(()=>{
  const run=(a,b,y0,y1)=>q.glassWall(a,-.075,b,-.075,y0,y1)
  run(facade.glass,23.159,.12,2.30);run(25.735,facade.a1,.12,2.30);run(facade.glass,facade.a1,2.37,2.945)
  for(const [a,b]of leaves)q.glassWall(a+.05,-.17,b-.05,-.17,.32,2.18)
 })
 q.at(hall.right,-hall.glassEnd,PI/2,()=>{const l=hall.glassEnd-8.36;q.glassWall(0,.03,l,.03,.12,2.30);q.glassWall(0,.03,l,.03,2.37,2.945)})
 q.emitGlass('窓と戸のガラス')
}
export function ceiling(q){
 const {K,mobile}=q
 // 屋根の折板。灰色の鋼の梁が正面と平行に渡り、直交する小梁が載る。
 const n=mobile?12:24,s0=hall.left,ds=(hall.right-s0)/n,edge=s=>(facade.q+.04+s*sin(turn))/cos(turn)
 for(let i=0;i<n;i++){
  const a=s0+i*ds,b=a+ds,m=mobile?6:16,ta=u=>edge(a)+(hall.back-edge(a))*u,tb=u=>edge(b)+(hall.back-edge(b))*u
  for(let j=0;j<m;j++){const u=j/m,v=(j+1)/m;q.face([a,roof,-ta(v)],[b,roof,-tb(v)],[b,roof,-tb(u)],[a,roof,-ta(u)],C.deck,K.deck,[[a,ta(v)],[b,tb(v)],[b,tb(u)],[a,ta(u)]],DOWN)}
 }
 q.at(0,0,-turn,()=>{
  for(let b=2;b<32;b+=mobile?5.2:2.6)beam(q,-6.4,36.8,roof-.16,roof-.02,-b,.05,C.beam)
 })
 const inAt=(s0,s1,t)=>[max(s0,hall.left),min(s1,hall.right)]
 for(const s of [-1.75,3.35,8.45,13.55,18.65,23.8,28.9])q.box(s-.09,s+.09,roof-.42,roof-.14,-hall.back,-max(.4,(facade.q+s*sin(turn))/cos(turn)+.2),C.beam,K.paint,'nst')
 for(const t of [8.3,16.95,25.1]){const [a,b]=inAt(-6,30,t);q.box(a,b,roof-.46,roof-.14,-t-.09,-t+.09,C.beam,K.paint,'ewt')}
 // 提灯を吊る細い軌条。正面と平行。
 q.at(0,0,-turn,()=>{for(const r of rails){
  q.box(r.a0,r.a1,railY-.02,railY+.02,-r.q-.02,-r.q+.02,C.steel,K.metal,'ew')
  if(!mobile)for(let a=r.a0+.8;a<r.a1;a+=2.4)q.box(a-.006,a+.006,railY,roof-.1,-r.q-.006,-r.q+.006,C.steel,K.metal,'tb')
 }})
 // 直管と角形の灯、吊り線
 for(const [s,t,y]of tubes){
  // 直管の上の器具と下向きの発光面を分ける。
  q.box(s-.034,s+.034,y-.02,y+.035,-t-.61,-t+.61,0xe7e9ea,K.paint,'b')
  q.flat(s-.034,s+.034,-t-.61,-t+.61,y-.02,0xffffff,K.lamp,-1)
  if(!mobile)for(const e of [-.5,.5])q.box(s-.004,s+.004,y+.03,roof-.1,-t+e-.004,-t+e+.004,C.steel,K.metal,'tb')
 }
 for(const [s,t,y]of squares){
  // 発光面の外周に器具下面の白い枠を残す。
  q.box(s-.31,s+.31,y,y+.05,-t-.31,-t+.31,0xe7e9ea,K.paint,'t')
  q.flat(s-.285,s+.285,-t-.285,-t+.285,y-.002,0xffffff,K.lamp,-1)
  if(!mobile)for(const [e,f]of [[-.26,-.26],[.26,.26]])q.box(s+e-.004,s+e+.004,y+.05,roof-.1,-t+f-.004,-t+f+.004,C.steel,K.metal,'tb')
 }
 // 天井カセットの空調。中央の吸込口と四辺の吹出口。
 for(const [s,t,y]of coolers)q.at(s,-t,-turn,()=>{
  q.box(-.42,.42,y+.05,y+.34,-.42,.42,0x8f979b,K.metal,'b')
  q.box(-.475,.475,y,y+.05,-.475,.475,0xdadcd9,K.paint)
  const vent=(a,b,c,d)=>q.flat(a,b,c,d,y-.006,0x686865,K.paint,-1)
  for(const [a,b]of [[-.44,-.38],[.38,.44]]){
   vent(-.36,.36,a,b)
   vent(a,b,-.36,.36)
  }
  // 格子の本数は実数ではなく描画用の間引き。携帯では平均色の一面。
  if(mobile)q.flat(-.30,.30,-.30,.30,y-.006,0x898984,K.paint,-1)
  else for(let i=0;i<16;i++)vent(-.30,.30,-.30+i*.0375,-.30+(i+1)*.0375-.006)
  for(const e of [-.38,.38])q.box(e-.006,e+.006,y+.3,roof-.1,-.006,.006,C.steel,K.metal,'tb')
 })
 q.emit('天井と灯')
}
function beam(q,a0,a1,y0,y1,b,h,k){
 // 建物の外へ出ないよう、正面と平行な梁を左右の壁で切る。
 const cut=[]
 for(const lim of [hall.left+.05,hall.right-.05]){const t=-b;cut.push((lim+t*sin(turn))/cos(turn))}
 const l=max(a0,cut[0]),r=min(a1,cut[1]);if(r-l<.5)return
 const mid=x=>x*sin(turn)-b*cos(turn)
 let e=r;while(mid(e)>hall.back-.1&&e>l)e-=.2
 if(e-l>.5)q.box(l,e,y0,y1,b-h,b+h,k,q.K.paint,'ewt')
}
export function shell(q,print){
 const {K,mobile}=q
 // ---- 柱 ----
 for(const {s,t,wrap}of columns){
  q.box(s-.14,s+.14,wrap?wrapTop:F,roof-.14,-t-.14,-t+.14,0x868c90,K.paint,'tb')
  if(!wrap)continue
  const faces={meat:['meat','chili'],takeout:['chili','takeout'],bowls:['bowls','bowls'],biryani:['biryani','chili']}[wrap],h=wrapHalf
  // 手前（−t）と右（+s）の面は写真で確認。残る2面は同じ巻きの続きとして繰り返す。
  q.board([s-h,-t+h],[s+h,-t+h],F,wrapTop,print(faces[0]));q.board([s+h,-t+h],[s+h,-t-h],F,wrapTop,print(faces[1]))
  q.board([s+h,-t-h],[s-h,-t-h],F,wrapTop,print(faces[0]));q.board([s-h,-t-h],[s-h,-t+h],F,wrapTop,print(faces[1]))
  q.flat(s-h,s+h,-t-h,-t+h,wrapTop,0xe4e5e8)
 }
 // ---- 橙の垂れ壁 ----
 const {y0,y1,t1,s2,t3,thick:w}=bands,g=mobile?0:.8
 const slab=(a,b,c,d)=>{q.wall([a,d],[b,d],y0,y1,C.orange,0,g);q.wall([b,c],[a,c],y0,y1,C.orange,0,g);q.wall([b,d],[b,c],y0,y1,C.orange,0);q.wall([a,c],[a,d],y0,y1,C.orange,0);q.flat(a,b,c,d,y0,C.orange,0,-1);q.flat(a,b,c,d,y1,0x8b8d8c)}
 slab(s2-w/2,hall.right-.02,-t1-w/2,-t1+w/2)
 q.wall([s2-w/2,-t3],[s2-w/2,-t1-w/2],y0,y1,C.orange,0,g);q.wall([s2+w/2,-t1-w/2],[s2+w/2,-t3],y0,y1,C.orange,0,g);q.flat(s2-w/2,s2+w/2,-t3,-t1-w/2,y0,C.orange,0,-1)
 slab(hall.left+.05,s2+w/2,-t3-w/2,-t3+w/2)
 // 帯の前を通る白い管と、板4枚
 q.path([[s2+.1,3.60,-t1+w/2+.07],[hall.right-.1,3.52,-t1+w/2+.07]],.038,C.pipe,K.paint,mobile?5:8)
 q.path([[22.9,3.55,-t1+w/2+.07],[22.9,4.9,-t1+w/2+.07],[22.9,4.9,-9.0]],.034,C.pipe,K.paint,mobile?5:8)
 for(const b of boards){q.box(b.s0-.012,b.s1+.012,boardY[0]-.012,boardY[1]+.012,-t1+w/2,-t1+w/2+.02,0xd8d8d4,0,'n');q.board([b.s0,-t1+w/2+.024],[b.s1,-t1+w/2+.024],boardY[0],boardY[1],print(b.name))}
 // ---- 隅の柱型、右奥のベージュの壁 ----
 q.box(pier[0],pier[1],F,y0,-pier[3],-pier[2],C.beige,0,'b')
 q.box(poster.s0,poster.s1,F,poster.top,-poster.t-.12,-poster.t,C.beige,0,'b')
 const pw=(23.18-19.34)/8
 for(const [j,y]of [1.80,1.06].entries())for(let i=0;i<8;i++)q.board([19.34+i*pw+.005,-poster.t+.006],[19.34+(i+1)*pw-.005,-poster.t+.006],y+.005,y+.735,print('poster'))
 q.board([20.92,-poster.t+.008],[21.52,-poster.t+.008],.30,.95,print('notice'))
 // 台の右端から壁までの側面と吊戸棚
 q.wall([back.s1,-back.t+.1],[poster.s0,-poster.t],F,poster.top,C.beige)
 // 壁の上の奥は暗い
 q.wall([back.s1,-poster.t-.3],[poster.s1,-poster.t-.3],2.6,roof,0x2b2c2e)
 q.at((back.s1+poster.s0)/2,-27.75,-.457,()=>{q.box(-.20,.16,1.15,2.25,.02,.30,0xc3a679,K.wood);q.box(-.21,.17,1.12,1.15,.02,.31,0x9a7c52,K.wood)})
 // 右奥。写真では暗く、棚の端だけが見える。面を暗いまま閉じ、棚を手前に置く。
 q.wall([poster.s1,-dark],[recess,-dark],F,roof,0x2b2c2e);q.wall([poster.s1,-poster.t-.1],[poster.s1,-dark],F,roof,0x2b2c2e);q.wall([recess,-dark],[recess,-poster.t-.05],F,roof,0x2b2c2e);q.wall([recess,-poster.t-.05],[hall.right,-poster.t-.05],F,roof,0x3a3b3d,0,mobile?0:1.2)
 shelf(q,rack[0],rack[1],-rack[3],-rack[2],1.75,4,true)
 q.emit('柱・橙の帯・右奥の壁')
}
// 網棚と箱
function shelf(q,a0,a1,b0,b1,h,n,box,cartons=0){
 const {K}=q
 for(const a of [a0+.02,a1-.02])for(const b of [b0+.02,b1-.02])q.box(a-.014,a+.014,F,F+h,b-.014,b+.014,C.steel,K.metal,'b')
 for(let i=0;i<n;i++){const y=F+.16+i*(h-.2)/(n-1);q.box(a0,a1,y,y+.025,b0,b1,C.steel,K.metal);if(box)for(let j=0;j<3;j++){const w=(a1-a0)/3,r=q.rand(),e=.16+.14*r;if(i<n-1)q.box(a0+j*w+.03,a0+(j+1)*w-.03,y+.025,y+.025+e,b0+.05,b1-.05,cartons?C.carton:[0x9aa0a4,0x6f757a,0xb4b6b4][floor(r*3)],cartons?K.carton:K.paint,'b')}}
}
const stack=(q,a,b,w,d,h,n,turnBy=0)=>q.at(a,b,turnBy,()=>{for(let i=0;i<n;i++)q.box(-w/2+.01*(i%2),w/2-.01*(i%3),F+i*h,F+(i+1)*h-.004,-d/2,d/2,C.carton,q.K.carton,'b')})
// 光る品書き、上の植栽、線状の灯、台を一続きに組む。a は右、b は手前。
function stage(q,print,o){
 const {K,mobile}=q,{over,top,under,led,menu0,menu1,hedge}=counter,l=o.length
 // 植栽の壁。品書きのある所は薄い枠を前に出す。
 const g=mobile?0:.9
 q.wall([0,-.02],[l,-.02],menu0,hedge,0x2f5a2c,K.hedge,g);q.flat(0,l,-.32,-.02,hedge,0x2f5a2c,K.hedge);q.wall([l,-.32],[0,-.32],menu0-.04,hedge,0x3a3c3e,K.paint)
 for(const [name,u,v]of o.menus){q.box(u-.025,v+.025,menu0-.03,menu1+.02,-.02,.035,0xb08a5a,K.wood,'n');q.board([u,.038],[v,.038],menu0,menu1,print(name),30)}
 // 灯の受け材と、両端で上へ折れる線状の灯
 q.box(0,l,led-.075,led-.012,-.10,.03,0xa07a4c,K.wood)
 for(const [u,v]of o.runs){q.box(u,v,led-.012,led+.018,.02,.045,0xffffff,K.lamp);for(const e of o.up)if(abs(e-u)<.1||abs(e-v)<.1)q.box(e-.014,e+.014,led,led+.24,.02,.045,0xffffff,K.lamp)}
 // 台。天板は客側へ張り出す
 q.box(0,l,under,top,-.42,over,C.wood,K.wood)
 q.box(0,l,F,under,-.40,-.36,0x8d9092,K.metal,'ts')
 const cut=mobile?6:12
 for(let i=0;i<cut;i++){const u=i*l/cut,v=(i+1)*l/cut,r=print(o.front);q.board([u,over-.03],[v,over-.03],F,under,r,20,0xffffff,i/cut,(i+1)/cut)}
 for(const e of [0,l])q.wall(e?[l,over-.03]:[0,-.4],e?[l,-.4]:[0,over-.03],F,under,C.white)
 // 台の縁に貼られた赤い矢印。受け渡しの列が右へ進む向きを示す。
 for(const u of o.arrows){const y=(under+top)/2,b=over+.003;q.face([u-.07,y-.012,b],[u+.02,y-.012,b],[u+.02,y+.012,b],[u-.07,y+.012,b],0xd8322a);q.face([u+.015,y-.034,b],[u+.075,y,b],[u+.015,y+.034,b],null,0xd8322a)}
}
export function counters(q,print){
 const {K,mobile}=q
 // ---- 左の台（イタリア・トルコほか）。右が奥。 ----
 q.at(left.s,-left.t0,-PI/2,()=>{
  const u=t=>t-left.t0
  stage(q,print,{length:left.t1-left.t0,menus:left.menus.map(([n,a,b])=>[n,u(a),u(b)]),runs:[[u(18.28),u(left.t1)-.05]],up:[u(18.28),u(left.t1)-.05],front:'frontLeft',arrows:[1.33,1.80,2.43,4.73]})
  // 端の白い柱と、台の途中の白い柱型
  q.box(-.02,.30,F,counter.hedge,-.42,.02,C.white,0,'b')
  const [a,b]=left.post.map(u);q.box(a,b,counter.top,counter.led-.02,-.10,-.02,C.white,0,'tb');for(const e of [a-.03,b])q.box(e,e+.03,counter.top,counter.led-.02,-.11,.0,0xa07a4c,K.wood,'tb')
  q.board([a+.05,-.014],[b-.05,-.014],1.50,1.80,print('tea'));q.board([a+.05,-.014],[b-.05,-.014],1.16,1.47,print('lassi'))
  // 吊られた紙
  for(const [t,w,h,n]of [[19.12,.26,.24,'sheet'],[20.45,.24,.22,'sheet'],[20.79,.25,.20,'flute'],[21.03,.20,.26,'lassi'],[21.31,.25,.20,'sheet']])q.board([u(t)-w/2,.05],[u(t)+w/2,.05],counter.led-.03-h,counter.led-.03,print(n))
  goodsLeft(q,print,u)
 })
 kitchenLeft(q)
 q.emit('左の提供台と厨房')
 // ---- 奥の台。 ----
 q.at(back.s0,-back.t,0,()=>{
  const u=s=>s-back.s0
  stage(q,print,{length:back.s1-back.s0,menus:back.menus.map(([n,a,b])=>[n,u(a),u(b)]),runs:[[.05,u(6.4)],[u(6.55),u(12.45)],[u(12.6),u(back.s1)-.05]],up:[.05,u(12.45),u(back.s1)-.05],front:'frontBack',arrows:[]})
  for(const [s,w,h,n]of [[7.02,.24,.30,'lassi'],[7.66,.29,.25,'pilaf'],[8.12,.29,.23,'sheet'],[15.0,.22,.22,'sheet'],[15.5,.22,.22,'sheet'],[16.0,.22,.22,'sheet'],[16.5,.22,.22,'sheet']])q.board([u(s)-w/2,.05],[u(s)+w/2,.05],counter.led-.03-h,counter.led-.03,print(n))
  goodsBack(q,print,u)
 })
 kitchenBack(q,print)
 q.emit('奥の提供台と厨房')
}
const Y=counter.top
function goodsLeft(q,print,u){
 const {K,mobile}=q
 // レジ、素焼きの器、小旗、ポンプ、柄の付いた笛の束、地図の紙。写真10・12の位置。
 const till=(a,b)=>{q.box(a-.16,a+.16,Y,Y+.06,b-.14,b+.14,0x1c1d20,K.plastic,'b');q.face([a-.15,Y+.06,b+.10],[a+.15,Y+.06,b+.10],[a+.15,Y+.24,b-.02],[a-.15,Y+.24,b-.02],0x202226,K.plastic);q.face([a+.15,Y+.24,b-.04],[a-.15,Y+.24,b-.04],[a-.15,Y+.06,b-.08],[a+.15,Y+.06,b-.08],0x2a2c30,K.plastic)}
 till(u(19.46),-.16);till(u(20.56),-.20);till(u(21.94),-.18)
 // 光るソフトクリームの置き灯
 q.lathe(u(20.64),.02,[[Y,.052],[Y+.02,.045],[Y+.19,.075],[Y+.20,.085,0xf2f3ef],[Y+.25,.078,0xf2f3ef],[Y+.31,.055,0xf2f3ef],[Y+.37,.030,0xf2f3ef],[Y+.42,.004,0xf2f3ef]],0xc87a3a,mobile?6:10,K.lantern)
 // 笛の束。会期の物販で、料理の窓口とは別の品。
 for(const [t,n]of [[20.24,7],[21.20,8]])for(let i=0;i<(mobile?3:n);i++)q.limb([u(t)-.20+.02*(i%3),Y+.018+.022*floor(i/3),.02+.03*(i%4)],[u(t)+.20,Y+.022+.022*floor(i/3),.05+.03*((i*2)%4)],.012,.012,i%2?0x6b4524:0xa67a45,K.wood,5)
 for(const t of [19.42,20.93]){q.limb([u(t),Y,.16],[u(t),Y+.42,.16],.004,.004,0xe8e8e4,0,4);const y=Y+.27,b=.165;['1f8a4c','f5f5f1','cf2b34'].forEach((k,i)=>q.face([u(t)+i*.045,y-.01*i,b],[u(t)+(i+1)*.045,y-.01*(i+1),b],[u(t)+(i+1)*.045,y+.12-.01*(i+1),b],[u(t)+i*.045,y+.12-.01*i,b],parseInt(k,16)))}
 q.limb([u(22.42),Y,.10],[u(22.42),Y+.44,.10],.004,.004,0xe8e8e4,0,4);q.face([u(22.42),Y+.28,.105],[u(22.62),Y+.27,.105],[u(22.62),Y+.41,.105],[u(22.42),Y+.42,.105],0xcf2424)
 // 消毒の容器、持ち帰りの器、蓋つきの杯
 q.lathe(u(20.90),.18,[[Y,.035],[Y+.13,.035],[Y+.15,.014],[Y+.19,.012]],0xe9ecec,8);q.box(u(20.90)-.005,u(20.90)+.05,Y+.185,Y+.20,.19,.21,0xe9ecec)
 q.box(u(22.00),u(22.20),Y,Y+.055,.10,.25,0xe8dfd0,0,'b')
 for(const t of [22.28,22.38])q.lathe(u(t),.20,[[Y,.034],[Y+.12,.045],[Y+.125,.046,0xe6e8e8],[Y+.16,.030,0xe6e8e8]],0xf0efe9,8)
 for(const t of [19.58,22.66])q.top(u(t),u(t)+.30,.06,.25,Y+.004,print('map'))
 // 素焼きの杯。伏せて積む。
 for(const [t,n,m]of [[23.02,3,4],[18.50,3,2]])for(let i=0;i<n;i++)for(let j=0;j<(mobile?2:m);j++)q.lathe(u(t)+i*.082,.14-.02*(i%2),[[Y+j*.052,.036],[Y+j*.052+.062,.028],[Y+j*.052+.063,.002]],j%2?0x9c4a26:0xb0562c,mobile?5:8)
 q.at(u(23.36),.16,.15,()=>{q.board([-.06,0],[.06,0],Y,Y+.17,print('curry'))})
}
function goodsBack(q,print,u){
 const {K,mobile}=q
 // 緑の品書きの台: 小さな品書き、箸とストロー、ポンプ、皿の重ね（写真13）
 q.at(u(8.10),.16,-.1,()=>{q.board([-.075,0],[.075,0],Y,Y+.23,print('curry'))})
 for(const [s,k]of [[8.36,0xc78a4a],[8.47,0xb4482c]]){q.lathe(u(s),.17,[[Y,.040],[Y+.10,.046]],k,8);if(!mobile)for(let i=0;i<7;i++)q.limb([u(s)+.02*cos(i),Y+.05,.17+.02*sin(i)],[u(s)+.035*cos(i),Y+.21,.17+.035*sin(i)],.0035,.0035,0xe7d9b8,0,4)}
 q.lathe(u(8.62),.20,[[Y,.036],[Y+.14,.036],[Y+.16,.014],[Y+.20,.012]],0xeaeeee,8)
 for(const [s,n]of [[9.0,7],[9.25,5],[2.1,6],[3.4,5]])for(let i=0;i<n;i++)q.lathe(u(s),-.10,[[Y+i*.018,.05],[Y+i*.018+.022,.095]],0xe9e6de,mobile?6:9)
 // 水色の品書きの台: 立て札とポンプ
 q.board([u(16.78),.12],[u(16.96),.12],Y,Y+.25,print('sheet'))
 q.lathe(u(15.9),.16,[[Y,.034],[Y+.14,.034],[Y+.16,.014],[Y+.20,.012]],0xeaeeee,8);q.lathe(u(15.75),.14,[[Y,.030],[Y+.15,.030],[Y+.19,.012]],0x2b2d30,8)
 const till=(a,b)=>{q.box(a-.16,a+.16,Y,Y+.06,b-.14,b+.14,0x1c1d20,K.plastic,'b');q.face([a-.15,Y+.06,b+.10],[a+.15,Y+.06,b+.10],[a+.15,Y+.24,b-.02],[a-.15,Y+.24,b-.02],0x202226,K.plastic)}
 till(u(7.72),-.14);till(u(2.8),-.14);till(u(17.4),-.14)
}
// 厨房。提供台の上の口から写真に写った物だけを置く。
function kitchenLeft(q){
 const {K,mobile}=q,x=hall.left
 // 灰色の戸（トルコの品書きの奥）と、白い盤
 q.at(x,-22.97,-PI/2,()=>{q.box(-.42,.42,F,2.12,0,.05,C.door,K.paint,'nb');q.box(-.47,-.42,F,2.17,0,.07,0x9a9d9f,0,'nb');q.box(.42,.47,F,2.17,0,.07,0x9a9d9f,0,'nb');q.box(.30,.34,1.0,1.12,.05,.08,C.steel,K.metal)})
 q.at(x,-20.7,-PI/2,()=>q.box(-.38,.38,1.35,2.0,0,.12,0xd9d9d3,0,'n'))
 // 換気の覆い、串焼きの機械、調理台
 q.box(x+.75,x+2.25,1.88,2.26,-22.45,-20.85,C.stain,K.metal);q.box(x+1.1,x+1.9,2.26,3.3,-22.0,-21.3,C.stain,K.metal,'tb')
 q.at(x+2.3,-24.25,-PI/2,()=>{q.box(-.30,.30,F+.80,F+.86,-.25,.25,C.stain,K.metal);q.box(-.30,-.26,F+.86,F+1.72,-.22,.10,C.stain,K.metal);q.box(-.28,.28,F+.86,F+1.72,-.26,-.22,0x3a2f2a,K.metal)
  // 回して焼く肉（写真06）
  q.lathe(.04,-.02,[[F+.90,.05],[F+.95,.12],[F+1.10,.15],[F+1.25,.17],[F+1.42,.185],[F+1.55,.17],[F+1.62,.06]],0xa86a3c,mobile?7:12,K.carton);q.limb([.04,F+.86,-.02],[.04,F+1.74,-.02],.012,.012,C.steel,K.metal,5)})
 for(const [t0,t1]of [[20.9,22.4],[24.7,26.4]]){q.box(x+1.0,x+1.65,F+.82,F+.87,-t1,-t0,C.stain,K.metal);q.box(x+1.03,x+1.62,F+.25,F+.28,-t1+.04,-t0-.04,C.stain,K.metal);for(const t of [t0+.05,t1-.05])for(const a of [1.04,1.61])q.box(x+a-.02,x+a+.02,F,F+.82,-t-.02,-t+.02,C.stain,K.metal,'tb')}
 // 網棚と段ボール（青い品書きの奥）
 for(const t of [16.45,14.7])q.at(x+1.75,-t,-PI/2,()=>shelf(q,-.75,.75,-.24,.24,1.85,4,true,t<15?0:1))
 q.at(x+1.95,-21.62,-PI/2,()=>shelf(q,-.20,.20,-.20,.20,1.75,4,false))
 for(const [a,t,w,d,h,n,r]of [[1.75,17.72,.52,.45,.50,4,-PI/2],[1.72,18.32,.56,.45,.62,3,-PI/2+.05],[1.60,19.72,.36,.34,.21,7,-PI/2],[1.62,20.10,.36,.34,.21,6,-PI/2+.03],[.45,20.9,.46,.40,.28,4,-PI/2],[1.95,23.35,.40,.36,.26,4,-PI/2]])stack(q,x+a,-t,w,d,h,mobile?min(n,3):n,r)
 q.box(x+2.55,x+2.95,F+.62,F+1.05,-21.35,-20.90,0xe9e6dc,0);q.box(x+2.5,x+3.0,F+.58,F+.62,-22.5,-20.7,C.stain,K.metal);for(const t of [20.75,22.45])for(const a of [2.53,2.97])q.box(x+a-.02,x+a+.02,F,F+.58,-t-.02,-t+.02,C.stain,K.metal,'tb')
 // 奥寄りの台の中: 調理台の上の容器
 for(let i=0;i<4;i++)q.lathe(x+1.3,-24.9-i*.32,[[F+.87,.09],[F+1.02,.11]],i%2?0xb8bcbc:0xc9452f,8)
}
function kitchenBack(q,print){
 const {K,mobile}=q,z=-hall.back
 // 緑の品書きの奥: 誘導灯、灰色の戸、白い盤、ステンレスの台、保温器（写真13）
 q.board([8.14,z+.06],[8.47,z+.06],2.20,2.37,print('exit'),30);q.box(8.12,8.49,2.18,2.39,z,z+.055,0xe5e7e5,0,'n')
 q.at(9.05,z,0,()=>{q.box(-.40,.40,F,2.12,0,.05,C.door,K.paint,'nb');for(const e of [-.45,.40])q.box(e,e+.05,F,2.17,0,.07,0x9a9d9f,0,'nb');q.box(.28,.32,1.0,1.12,.05,.08,C.steel,K.metal)})
 q.box(12.6,13.2,1.95,2.5,z,z+.14,0xdcdcd6,0,'n')
 for(const [s0,s1,t0]of [[7.3,8.7,29.1],[9.6,12.2,29.0],[12.8,14.8,29.0],[14.9,17.8,29.4],[1.0,2.6,29.2],[3.2,5.0,29.2]]){const d=.65;q.box(s0,s1,F+.82,F+.87,-t0-d,-t0,C.stain,K.metal);q.box(s0+.03,s1-.03,F+.25,F+.28,-t0-d+.03,-t0-.03,C.stain,K.metal);for(const s of [s0+.05,s1-.05])for(const t of [t0+.05,t0+d-.05])q.box(s-.02,s+.02,F,F+.82,-t-.02,-t+.02,C.stain,K.metal,'tb')}
 for(const s of [10.35,11.1])q.lathe(s,-29.32,[[F+.87,.18,0x9a9fa2],[F+.93,.20,0x9a9fa2],[F+.94,.20],[F+1.16,.20],[F+1.17,.20,0xb4b8ba],[F+1.24,.13,0xb4b8ba],[F+1.26,.02,0xb4b8ba]],0x6e4a34,mobile?8:14,K.metal)
 q.box(13.3,13.85,F+.87,F+1.17,-29.55,-29.15,0xbfc3c4,K.metal,'b');q.box(13.34,13.66,F+.91,F+1.13,-29.15,-29.14,0x1e2124,K.plastic,'n')
 for(let i=0;i<5;i++)q.lathe(7.5+i*.26,-29.4,[[F+.87,.07],[F+.87+.05+.05*(i%3),.11]],0xeceae3,8)
 // 水色の品書きの奥: 冷蔵の棚、白い壁の時計形の盤、黒い小物（写真08）
 q.box(14.1,14.75,F,1.95,z+.02,z+.68,0x454b50,K.metal,'nb');q.glassWall(14.14,z+.70,14.71,z+.70,.2,1.9,1)
 for(const y of [.55,.95,1.35])q.box(14.16,14.69,y,y+.02,z+.5,z+.68,0xc9cdcd,K.metal)
 for(const s of [16.0,16.32])q.box(s-.08,s+.08,1.42,1.72,z,z+.04,0x2a2c2f,0,'n')
 q.box(16.65,17.1,1.62,1.86,z,z+.03,0xd6b24a,0,'n')
 // 厨房どうしの境。黄と緑の台のあいだは見えないので、低い位置まで網棚で区切る。
 shelf(q,5.55,6.75,z+.1,z+.55,1.85,4,true,1);shelf(q,-.9,.4,z+.1,z+.55,1.85,4,true,0)
 for(const [s,t]of [[12.0,31.2],[12.5,31.3],[17.6,31.2],[18.1,31.1]])stack(q,s,-t,.44,.4,.3,mobile?2:4,.05)
 q.emitGlass('冷蔵の棚のガラス')
}
