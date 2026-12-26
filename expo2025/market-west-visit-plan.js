// リングサイドマーケットプレイス西 AFRICAN FOOD&GOODS棟と隣の飲食棟。平面と歩行。
// 平面座標 [s,t]：s は棟の長手で東が正、t は AFRICAN棟の正面を0として北（室内）が正。y は会場の高さ。単位 m。
// 躯体の外形と外階段は PLATEAU LOD3。デッキの柱・腰壁・らーめん店の壁・入口は、協会の実写2枚（西ゲートゾーン）の
// 視点を既知の窓割りから解いて求めた。窓の上下は防音工事の実施図（床から .11／2.34／2.98m）。
// 2階の床は、保持する既設階段の上端 5.54m に合わせる。写真から求めた床は 5.0〜5.1m。
const X=-17.092,Z=-355.799,DX=-.95975052,DZ=-.28085396
export const world=(s,y,t)=>{const w=t+10.846-.00633*s;return [X-DX*s-DZ*w,y,Z-DZ*s+DX*w]}
export const plan=(x,z)=>{const a=x-X,b=z-Z,u=DX*a+DZ*b,w=DX*b-DZ*a;return [-u,w-10.846-.00633*u]}
export const F1=.02,F2=5.54,SOFFIT=8.66,HEAD=F2+2.98,RAIL=F2+2.34,SILL=F2+.11

// 外階段。event-walls.js の ringMarketStairs と同じ段割り。
export const stair={a:64.81,b:60.16,c:58.58,d:53.74,top:53.22,low:.44,mid:2.91,t0:-2.706,t1:-.506}
export function tread(s){
  const {a,b,c,d,low,mid}=stair
  if(s>a+.84||s<stair.top)return
  if(s>a)return low*(Math.min(2,Math.floor((a+.84-s)/.28))+1)/3
  if(s>b)return low+(mid-low)*(Math.min(15,Math.floor((a-s)/((a-b)/16)))+1)/16
  if(s>c)return mid
  if(s>d)return mid+(F2-mid)*(Math.min(15,Math.floor((c-s)/((c-d)/16)))+1)/16
  return F2
}

// デッキ。前面の柱は約9m間隔、らーめん店の壁は前面から約3m、その東は入口の壁まで奥まる。
export const deck={west:26.5,east:53.2,front:-5.42,ramen:-2.4,turn:46.35,posts:[53.03,44.12,35,26.62]}
// 河童ラーメン本舗 大阪・関西万博店。戸の位置は正面の.9mの窓割り、奥行き・机の数と間隔・レジと厨房の左右は推定。
// 机は .65×.45m の学校机を四つ寄せた島で、南北に椅子が二脚ずつ。戸から黒板まで、幅3mほどを空ける。
export const kappa={back:6.2,east:46.29,top:F2+3.3,door:{l:33.75,m:34.65,r:35.55,out:.86},
  desks:[-1.2,1.2,3.6].flatMap(t=>[27.75,29.95,32.15,...(t<0?[39.75,42.05,44.35]:t<2?[37.45,39.75,42.05,44.35]:[])].map(s=>[s,t])),
  till:{l:36.3,r:38.4,t0:-2.15,t1:-.45},kitchen:{l:38.4,t:3.65}}
kappa.room=[[deck.west,deck.ramen],[kappa.east,deck.ramen],[kappa.east,kappa.back],[deck.west,kappa.back]]
// 島、南北の椅子、黒板の粉受け、レジの囲い、厨房。
kappa.solids=[...kappa.desks.flatMap(([s,t])=>[[s,t,1.3,.9],[s,t-.6,1.08,.44],[s,t+.6,1.08,.44]]),[33.6,kappa.back-.1,4.6,.2],
  [(kappa.till.l+kappa.till.r)/2,(deck.ramen+kappa.till.t1)/2,kappa.till.r-kappa.till.l,kappa.till.t1-deck.ramen],
  [(kappa.kitchen.l-.06+deck.turn)/2,(kappa.kitchen.t-.03+kappa.back)/2,deck.turn-kappa.kitchen.l+.06,kappa.back-kappa.kitchen.t+.03]]
// PANAF' の入口。扉と両脇の窓は1.06m。
export const door={l:49.19,m:50.25,r:51.31,out:1.03}
export const shopDoors=[{l:66.912,m:67.959,r:69.006,open:[1,1]},{l:75.286,m:76.332,r:77.379,open:[1,0]}]

// 2階 PANAF'。西壁・壁画・厨房・東の舞台。ステージと東壁の扉は実施図、ほかは写真からの推定。
export const hall=[[46.45,0],[80.2,0],[80.2,9.6],[66,9.6],[66,6.3],[63.2,6.3],[63.2,6.55],[54.4,6.55],[54.4,5.7],[46.45,5.7]]
export const mural={l:47.25,r:54.25,t:5.7,h:F2+2.96}
export const stage={s0:77.9,s1:79.7,t0:.87,t1:6.27,h:.3}
export const sign2={s:80.09,t0:1.95,t1:5.19}
export const register=[51.1,4.55,3.72,.62]
export const shop2={l:66.12,r:70.3,t0:7,t1:9.5}
export const drums=[]
for(const [t,list] of [[1.25,[55.9,57.7,59.5,61.3]],[2.75,[55,56.8,58.6,60.4]],[4.15,[55.9,57.7,59.5,61.3]]])for(const s of list)drums.push([s,t])
export const stools=drums.flatMap(([s,t],i)=>[.5,2.6,4.55].map(a=>[s+.63*Math.cos(a+i*1.7),t+.63*Math.sin(a+i*1.7)])).filter(([s,t])=>t<4.72&&t>.5)
export const longs=[63.5,64.85,66.2,67.55].map(s=>[s,2.35,.62,2.9])
export const sofas=[
  // [s,t,背の向き,色,長さ]。舞台に向いて並ぶ。
  [69.5,1.35,0,0x3f2e2a,1.5],[69.5,3.15,0,0x5a6a2c,1.55],[71.5,1.35,0,0x74272b,1.45],[71.5,3.15,0,0x3a2b28,1.5],
  [73.5,1.35,0,0x3f2e2a,1.5],[73.5,3.15,0,0x17616b,1.45],[75.5,1.35,0,0xc58420,1.5],[75.5,3.15,0,0x3a2b28,1.45],
  [71.5,6.75,0,0x4a5aa8,1.5],[71.5,8.5,0,0x17616b,1.4],[73.5,6.75,0,0x5a6a2c,1.5],[73.5,8.5,0,0x3f2e2a,1.5],[75.5,6.75,0,0xc58420,1.45],[75.5,8.5,0,0x74272b,1.45]
]
export const lows=sofas.map(([s,t])=>[s+.98,t,.55,1.1])
export const boxes2=[
  [register[0],4.97,3.84,1.46,0],...longs,...lows,...sofas.map(([s,t,a,,l])=>[s,t,.86,l]),
  [46.95,3.65,.8,2.05],[47.35,1.35,.86,.86],[47.3,2.2,.6,.6],[46.72,.62,.42,.66],[46.7,5.05,.3,.3],
  [stage.s0/2+stage.s1/2,3.57,1.8,5.4],[79.25,6.42,.9,.3],[79.98,.42,.4,.62],[79.98,6.85,.4,.62],
  [66.36,8.22,.46,2.3],[70.06,8.22,.46,2.3],[67.75,8.95,.55,.72],[62.35,.42,.62,.4],[68.95,6.45,1.5,.45]
]

// 1階。西が韓流スターワールド、東がアニメイト。什器の位置は写真の並びからの推定。
export const kpop=[[64.95,.05],[73.02,.05],[73.02,7.9],[64.95,7.9]]
export const anime=[[73.2,.05],[80.4,.05],[80.4,8.4],[77.2,8.4],[77.2,10.6],[73.2,10.6]]
// 隣棟の1階。「おこしやす 京の小路」（W43-D106）の売場と戸口、閉じたうどん店の戸、便所へ続く通路。
// 方立は協会の実写（西ゲートゾーン）の視点から求めた値、奥行きと什器は店内写真の見え方からの推定。
export const kyo={room:[[31.3,-5.36],[40.15,-5.36],[40.15,9],[31.3,9]],l:26.4,r:40.2,front:-5.42,marks:[26.4,27.25,28.3,29.32,30.3,31.2,32.1,33.02,33.95,35,36,37.1,38.15,39.2,40.2],door:{l:37.1,m:38.15,r:39.2,open:[1,1]},shut:{l:27.25,m:28.3,r:29.32}}
export const alley={l:48.1,r:49.98,t1:-.6,h:2.62}
export const boxesY=[
  [39.17,2.42,1.95,11.1],[32.31,2.22,1.98,11.1],[32.72,-5.02,2.75,.66],[35,-5.12,.36,.34],[34.9,-3.85,1.24,.5],[35.65,-4.95,.5,.4],[35.13,-2.12,.66,.6],
  [35.85,-.25,.9,1.5],[35.85,2.45,.9,3.5],[35.3,7.45,1.8,.75],[35.27,8.8,3.96,.4],[39.17,8.55,1.95,.7],[38.25,8.72,.5,.3],[39.82,-3.52,.55,.55],[39.93,-4.52,.44,1.24]
]
export const boxesK=[
  [65.25,4.4,.6,6.8],[66.85,3.1,.95,1.7],[66.85,5.6,.95,1.7],[68.85,2.55,1.7,.6],[69.2,4.6,2.2,.75],[70.9,5.7,.9,1.5],
  [70.9,3.3,1,.7],[70.9,1.95,1.3,.8],[71.2,.5,2.8,.42],[65.9,.5,1.4,.42],[69.2,7.65,7,.5],[72.77,4.5,.5,6.2]
]
export const boxesA=[
  [74.06,3.1,1.72,3.8],[77.6,4.3,.8,3.4],[79.07,4.3,.7,3.4],[80.22,4.2,.36,7.6],[78.8,8.15,3,.5],
  [75.2,9,1.8,.6],[73.6,7.95,.6,.9],[79.2,.45,2,.36],[73.75,.55,.8,.5]
]

export const pin=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
export const gap=(a,b,x,y)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));return Math.hypot(x-a[0]-t*u,y-a[1]-t*v)}
const around=([a,b,w,d],x,y,m)=>Math.abs(x-a)<w/2+m&&Math.abs(y-b)<d/2+m
const M=.24,N=.19
const edge=(p,x,y,m,skip)=>p.some((a,i)=>!(skip&&skip(i,x))&&gap(a,p[(i+1)%p.length],x,y)<m)
// 扉の通り抜け。開いた戸は外側へ直角。
const through=(d,s,m=.21)=>s>(d.open&&!d.open[0]?d.m:d.l)+m&&s<(d.open&&!d.open[1]?d.m:d.r)-m
const leaf=(d,s,t,l=d.r-d.l)=>[d.l,d.r].some((q,i)=>!(d.open&&!d.open[i])&&gap([q,0],[q,-l/2],s,t)<.2)

// 河童ラーメン本舗。正面のガラスは開いた戸の幅だけを通し、店内は壁・机・椅子・レジ・厨房で止める。
function noodles(s,t){
  if(t<deck.ramen+M)return through(kappa.door,s,.24)?F2:false
  if(!pin(kappa.room,s,t)||edge(kappa.room,s,t,M))return false
  for(const b of kappa.solids)if(around(b,s,t,N))return false
  return F2
}
function upper(s,t){
  // 階段の幅のまま、上端からデッキへ入る。
  if(t<=.05&&s>=deck.east-M)return s<stair.a+.84&&t>stair.t0+.27&&t<stair.t1-.27?tread(Math.max(s,stair.top+.01)):false
  if(t<=.05){
    // 西の端は隣棟の外廊下へ続く。
    if(t<deck.front+.38)return false
    if(s<deck.turn+M){
      if(t>=deck.ramen-M)return s<deck.turn?noodles(s,t):false
      // 外へ直角に開いた二枚の戸。
      return [kappa.door.l,kappa.door.r].some(q=>gap([q,deck.ramen],[q,deck.ramen-kappa.door.out-.06],s,t)<.225)?false:F2
    }
    if(leaf(door,s,t,2.06))return false
    if(t<-M)return F2
    return through(door,s)?F2:false
  }
  if(s<deck.turn)return noodles(s,t)
  if(t<M)return through(door,s)?F2:false
  if(!pin(hall,s,t)||edge(hall,s,t,M))return false
  for(const b of boxes2)if(around(b,s,t,N))return false
  for(const [a,b] of drums)if((s-a)**2+(t-b)**2<.4)return false
  for(const [a,b] of stools)if((s-a)**2+(t-b)**2<.12)return false
  return F2
}
// 隣棟の1階。店の戸口と通路口だけを通し、折板の壁の裏の空洞には入れない。
function below(s,t){
  const u=t-kyo.front,open=through(kyo.door,s),lane=s>alley.l+.22&&s<alley.r-.22
  if(u<-.3)return u>-1.9&&(open||lane)?0:undefined
  if(lane&&t<alley.t1-M)return 0
  if(t>12.7)return
  if(u<M+.06)return open?F1:false
  if(!pin(kyo.room,s,t)||edge(kyo.room,s,t,M))return false
  // 戸は二枚とも店内側へ直角に開いている。
  if([kyo.door.l,kyo.door.r].some(q=>gap([q,kyo.front],[q,kyo.front+1.03],s,t)<.2))return false
  for(const b of boxesY)if(around(b,s,t,N))return false
  return F1
}
function lower(s,t){
  if(t<-.33){
    for(const d of shopDoors){
      if(leaf(d,s,t))return false
      // 戸口の前は40cm格子の遮断が建具の外まで膨らむため、開いた戸の幅だけ地面へつなぐ。
      if(t>-1.35&&through(d,s))return 0
    }
    return
  }
  if(s<64.82||t>12.7)return false
  for(const d of shopDoors)if(t<M+.06&&s>d.l-.02&&s<d.r+.02)return through(d,s)?F1:false
  if(t<M)return false
  const room=s<73.1?kpop:anime
  if(!pin(room,s,t)||edge(room,s,t,M))return false
  for(const b of room===kpop?boxesK:boxesA)if(around(b,s,t,N))return false
  return F1
}
// 目の高さから階を選ぶ。範囲外は undefined、壁・什器・手すりの先は false。
export function access(x,z,eye){
  const [s,t]=plan(x,z)
  if(s<26||s>80.62||t<-7.4||t>12.9)return
  const h=eye-1.67
  // 外階段。段の高さと目の高さが離れる時は、段の下の地上として扱う。
  if(s>stair.top&&s<=stair.a+.84&&t>stair.t0-.03&&t<stair.t1+.03){
    const y=tread(s)
    if(Math.abs(y-h)<.6)return t>stair.t0+.27&&t<stair.t1-.27?y:false
    if(h<.6)return y<2.35?false:undefined
    return false
  }
  // 地上の踊り場。正面から来たとき最下段の手前で共通の地面判定が切れる。
  // 手すりの間に限り、段から56cmまで地上をつなぐ。扉と側方の判定を保つ。
  if(s>stair.a+.84&&s<=stair.a+1.40&&t>stair.t0+.27&&t<stair.t1-.27&&Math.abs(h)<.35)
    return lower(s,t)??0
  if(h>4.6)return upper(s,t)
  if(h>.9)return false
  if(s<53.22)return s>26.2?below(s,t):undefined
  return lower(s,t)
}
