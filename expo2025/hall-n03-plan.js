// サスティナブルフードコート 大阪のれんめぐり～食と祭EXPO～（西一階・D101）。平面と歩行。
// 座標は market-west-visit-plan.js の [s,y,t]。s は東、t は北（店の奥）が正、単位 m。
// 壁・柱・戸は協会の営業参加資料の1階平面図と南立面図、店と客席は運営（白ハト食品工業）の場内図の画素から求めた。
// 場内図 (x,y) → s=-9.55-(1140-x)/22.36、t=-21.12+(754-y)/22.5。柱9m×10.8mと3か所の戸が平面図に重なる。残差は約±0.2m。
import {F1,pin,gap} from './market-west-visit-plan.js'
export const F=F1,CEIL=4.86,RAIL=F+2.33,HEAD=F+2.98,EAST=-9.55
export const S=x=>-9.55-(1140-x)/22.36,T=y=>-21.12+(754-y)/22.5
// 部屋の内側の輪郭。東の窓面から時計回り。斜めの壁の外は共用廊下、南の中央はEVホールで、どちらも範囲外。
export const room=[[-9.55,-21.43],[-9.55,9.1],[-41.75,9.1],[-41.75,10.55],[-60.4,10.55],[-60.4,-21.3],[-51.45,-31.2],[-36.95,-31.2],[-36.95,-27.01],[-18.65,-27.01],[-18.65,-21.43]]
// 出入口。l→r は外から見て左→右。東は2枚戸が2組、南は1組。戸は平面図のとおり外開きで、営業中は開いた形で置く。
export const gates=[
  {name:'東の入口・左の戸',t:-21.43,l:-15.95,r:-14.175},
  {name:'東の入口・右の戸',t:-21.43,l:-14.175,r:-12.4},
  {name:'南の入口',t:-27.01,l:-21.55,r:-19.78}
].map(g=>({...g,m:(g.l+g.r)/2}))
// 館内の独立柱。場内図の灰色の角。
export const posts=[[318,265],[522,265],[727,265],[930,265],[318,510],[522,510],[727,510],[930,510],[318,754],[522,754],[727,752],[930,752],[727,871],[1134,752]].map(([x,y])=>[S(x),T(y)])

// 店。a は店へ向かって左の手前角、u は右向き、v は奥向き。w は間口、d は奥行。
const west=(y0,y1)=>({o:[S(115),T(y1)],a:Math.PI/2,w:T(y0)-T(y1),d:4.9}),east=(y0,y1)=>({o:[S(1027),T(y0)],a:-Math.PI/2,w:T(y0)-T(y1),d:4.95})
const north=(x0,x1,y)=>({o:[S(x0),T(y)],a:0,w:S(x1)-S(x0),d:(y>175?9.05:10.5)-T(y)}),south=(x0,x1)=>({o:[S(x1),T(870)],a:Math.PI,w:S(x1)-S(x0),d:4.85})
export const shops=[
  {id:'A',name:'たこ家道頓堀くくる',...east(438,640)},
  {id:'B',name:'らぽっぽファーム',...east(268,438)},
  {id:'C',name:'タイ国政府認定レストラン クンテープ',...north(953,1140,187)},
  {id:'D',name:'串かつだるま',...north(663,907,187)},
  {id:'E',name:'道頓堀みつる',...north(475,663,187)},
  {id:'F',name:'豚かつ牛かつ くれおーる',...north(319,419,172)},
  {id:'G',name:'神座 KAMUKURA',...north(163,319,172)},
  {id:'H',name:'やまもと',...west(112,304)},
  {id:'I',name:'TEPPAN TOYOSHIMAKE',...west(304,412)},
  {id:'J',name:'大阪王将',...west(412,510)},
  {id:'K',name:'大起水産回転寿司 街のみなと まぐろパーク',...west(510,750)},
  {id:'L',name:'チャレンジブース',...south(253,345)},
  {id:'M',name:'世界で1番おいしいパン屋さん',...south(345,522.4)}
].map(b=>({...b,m:b.w/2}))
// 万博えびす。斜めの壁に沿う。店ではないため英字の番号を持たない。
export const ebisu={id:'万博えびす',name:'万博えびす',o:[-49.05,-26.05],a:Math.atan2(5.05,-4.95),w:7.05,d:3.3}
export const at=(b,u,v)=>{const c=Math.cos(b.a),e=Math.sin(b.a);return [b.o[0]+u*c-v*e,b.o[1]+u*e+v*c]}
export const local=(b,s,t)=>{const c=Math.cos(b.a),e=Math.sin(b.a),x=s-b.o[0],y=t-b.o[1];return [x*c+y*e,-x*e+y*c]}

// 黒い仕切り台。[左,右,壁の線,台の奥行の向き,高さ]。水色の給水機と見られる機器は位置だけを取る。
export const bays=[[322,434,272,1],[816,927,272,1],[191,287,495,-1],[348,444,495,-1],[585,665,495,-1],[314,410,760,-1],[626,721,874,1]].map(([x0,x1,y,k],i)=>({l:S(x0),r:S(x1),t:T(y),k,water:[334,827,277,436,0,401,636][i]?S([334,827,277,436,0,401,636][i]):null,box:i<2?[S(x1)-.42,.8]:null}))
export const BAY=1.3
// 青森ねぶたの山車の台。長手の向きと位置は場内図、囲いの帯は現地写真。
export const float={c:[-22.4,-17.5],a:Math.atan2(8.44,10.06),w:9.9,d:3.5}
export const ropes=[
  [[-24.55,-22.2],[-22.2,-20.4],[-19.85,-18.45],[-17.55,-16.5]],
  [[-29.55,-19.1],[-27.3,-17.0],[-25.1,-15.2]],[[-20.55,-11.35],[-19.2,-12.3]]
]
// 灯籠の台。位置は場内図、向きは写真（瓶の後ろに円盤、右奥に缶と柱が並ぶ）から。
export const coke={s:S(857),t:T(560),w:1.9,d:1.7,h:.92,a:1.28},malt={s:S(679),t:T(752),w:1.75,d:1.45,h:.66,a:.98}
export const desk=[[S(747),T(780),3.05,.86],[S(722.5),T(772),.86,1.45],[S(722.5),T(730),.85,1.95]]

// 高卓（径.62m、高さ1.0m）。黄と茶の丸の中心。
const w0=[188.5,240.2,280.6],w1=[214.2,260.7],w2=[188.5,239.6,290],w3=[214.2,264.7],e0=[872.7,908.2,944.8]
export const highs=[
  ...[246,279,312,345,378,412,445,478].flatMap(y=>w0.map(x=>[S(x),T(y)])),
  ...[262.6,295.7,328.7,362.3,395.6,428.6,462].flatMap(y=>w1.map(x=>[S(x),T(y)])),
  ...[557,590.4,623.7,656.9,690].flatMap(y=>w2.map(x=>[S(x),T(y)])),...[573.8,607.2,640.3,673.8,706.8].flatMap(y=>w3.map(x=>[S(x),T(y)])),[S(239.6),T(723)],[S(290),T(723)],[S(264.7),T(740)],[S(290),T(756)],
  ...[288,321.5,354.8,387.8,420.7,453.9,487.6].flatMap(y=>e0.map(x=>[S(x),T(y)])),...[[944.8,254],[908.2,524.2],[944.8,524.2],[944.8,558]].map(([x,y])=>[S(x),T(y)]),
  ...[1013.4,1048,1083.6,1119.8].map(x=>[S(x),T(217.5)]),...[1031.4,1067,1103.2].map(x=>[S(x),T(239.8)]),
  ...[[445,246],[488,246],[466,264.3],[511,262.5],[617,246],[655,246],[697,246],[595.5,264.5],[636,265.4],[675.5,264.3],[715.4,264.6],[801,246],[783,264.3]].map(([x,y])=>[S(x),T(y)]),
  ...[438,471,507,548,584,614].map(x=>[S(x),T(743.5)]),...[420,453,488,534,565.5,599,630.5].map(x=>[S(x),T(761)])
]
// 食卓（.72×.60m）。列の x と、段ごとの y。左右に1脚ずつ向かい合う。216台・432席。
const A=[282,296,316,330,349.5,363,404,417,439,452.7,472,485.5],B=[294.5,308,326,339.5,358,371,412,426,442,455,471.5,485.5],C=[551,564,585,599,618,632,662,675,697,711]
const cols=[[317.5,A],[361.5,A],[405.5,A],[448.5,A],[492,[...A,499]],[536,[302,315,328.5,349,362.5,404,417,439,452.5,471.5,485,499]],
  [607.5,B],[656.5,[281,...B]],[705.5,[281,...B,499]],[790,[...A.map(y=>y-.4),499]],[837,[...A.map(y=>y-.4),499]],
  [332,[...C.slice(0,8),697,710.5,730,743]],[380,[...C.slice(0,8),697,711,730,743]],...[428,476,524,572,620].map(x=>[x,[...C,724]])]
export const tables=cols.flatMap(([x,ys])=>ys.map(y=>[S(x),T(y)]))
export const TW=.72,TD=.58,SEAT=.6
// 椅子。背は机と反対の側。+1 は東、-1 は西の席。
export const chairs=tables.flatMap(([s,t])=>[[s-SEAT,t,-1],[s+SEAT,t,1]])

// 歩行。壁・什器の余白。
const M=.24,N=.15
const boxes=[
  ...posts.map(([s,t])=>[s,t,.36,.36,0]),...bays.map(b=>[(b.l+b.r)/2,b.t+b.k*.36,b.r-b.l,.94,0]),...desk.map(q=>[...q,0]),
  // 山車の台と、囲いの帯までの内側。
  [...float.c,float.w,float.d,float.a],[-21.08,-19.07,9.3,.6,float.a],[-24.99,-16.28,8,1.75,float.a],[coke.s,coke.t,coke.w,coke.d,coke.a],[malt.s,malt.t,malt.w,malt.d,malt.a],
  ...tables.map(([s,t])=>[s,t,TW,TD,0]),...chairs.map(([s,t,k])=>[s+k*.04,t,.46,.42,0])
]
const grid=new Map(),cell=(s,t)=>Math.floor(s/1.5)*4096+Math.floor(t/1.5)
const put=(s,t,r,q)=>{for(let i=Math.floor((s-r)/1.5);i<=Math.floor((s+r)/1.5);i++)for(let j=Math.floor((t-r)/1.5);j<=Math.floor((t+r)/1.5);j++){const k=i*4096+j;(grid.get(k)??grid.set(k,[]).get(k)).push(q)}}
for(const q of boxes)put(q[0],q[1],Math.hypot(q[2],q[3])/2+N,q)
for(const [s,t] of highs)put(s,t,.31+N,[s,t,.31+N])
for(const line of ropes)for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];put(...m,Math.hypot(b[0]-a[0],b[1]-a[1])/2+.2,[...m,Math.hypot(b[0]-a[0],b[1]-a[1])+.06,.06,Math.atan2(b[1]-a[1],b[0]-a[0])])}
function hit(s,t){
  for(const q of grid.get(cell(s,t))??[]){
    if(q.length===3){if((s-q[0])**2+(t-q[1])**2<q[2]**2)return true;continue}
    const c=Math.cos(q[4]),e=Math.sin(q[4]),x=s-q[0],y=t-q[1]
    if(Math.abs(x*c+y*e)<q[2]/2+N&&Math.abs(-x*e+y*c)<q[3]/2+N)return true
  }
  return false
}
// 店の台の手前。内側と、店のあいだの従業員の通り道は歩けない。
// やまもとの右側と神座の側壁のあいだは、幅約2.1mの入り込み。
export const STOP=.30,NOOK=-53.24
function staff(s,t){
  if(t>4.08-STOP&&s>-17.95||t>4.08-STOP&&s>-41.8&&s<-17.9||t>4.75-STOP&&s<-41.7&&s>NOOK-STOP||s<=NOOK-STOP&&t>7.41-STOP)return true
  if(s>-14.6-STOP&&t<.48+.1&&t>-16.05-.1)return true
  if(s<-55.39+STOP||t<-26.28+STOP&&s<-36.7)return true
  const [u,v]=local(ebisu,s,t);return v>-STOP&&u>-1.2&&u<ebisu.w+2.6
}
const lane=(g,s)=>s>g.l+.2&&s<g.r-.2
const edges=room.map((a,i)=>[a,room[(i+1)%room.length]])
// 1階の会場だけを判定する。範囲外と、ほかの階は undefined。床は数値、壁・台・什器は false。
export function access(s,t,eye){
  if(s>EAST||s<-60.7||t<-31.5||t>10.9)return
  const h=eye-1.67;if(h>1||h<-.9)return
  for(const g of gates){
    const v=t-g.t
    if(s<g.l-.1||s>g.r+.1||v>=M||v<-1.25)continue
    // 開いた戸板。両端は外側へ直角。戸の前は共通の40cm格子の遮断が建具の外へ膨らむため、開いた幅だけ地面へつなぐ。
    if(v<-.02&&v>-.95&&!lane(g,s))return false
    if(lane(g,s))return v>-.12?F:0
    if(v<-.95)return
  }
  const inside=pin(room,s,t)
  if(!inside){for(const [a,b] of edges)if(gap(a,b,s,t)<.26)return beyond(s,t)?undefined:false;return}
  for(const [a,b] of edges)if(gap(a,b,s,t)<M)return false
  return staff(s,t)||hit(s,t)?false:F
}
// 斜めの壁・EVホール・北の裏側の外は、ほかの区画の判定へ渡す。
const beyond=(s,t)=>t>8.9||s<-51.4||t<-27.3
