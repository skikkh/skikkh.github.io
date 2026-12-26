// リングサイドマーケットプレイス西の隣棟2階。Weihenstephaner Oktoberfest（D-203・D-204）とピザ店、中央の外階段、外廊下。平面と歩行。
// 平面座標は market-west-visit-plan.js の [s,t]。躯体の外形と外階段は PLATEAU LOD3、窓割りは会期中の写真、柱と区画の境は協会の募集平面図。
// 店内の写真は、図面の柱2本（s=-18.76、間隔10.8m）から撮影点を (-15.6,-19.6) と解いた。D-204 の西戸の前に当たり、
// 折れ角 (-12.5,-13.35) と奥の左右の角も図面と合う。左の袖壁より奥に間仕切りは写らず、D-203 とは続いた一つの店とする。
// D-205 は「遊んでい館？」。床と店内は hall-n05-plan.js が受け持ち、ここでは輪郭と戸口だけを共有する。
import {F1,F2,SOFFIT,deck,pin,gap} from './market-west-visit-plan.js'
export const FD=5.34,TOP=SOFFIT,PITCH=.965,MID=FD+2.5,BAND=FD+3.14
// 中央の外階段。event-walls.js の ringMarketStairs と同じ段割り。
export const flight={a:19.69,b:15.14,c:13.56,d:8.44,low:.24,mid:2.72,t0:-13.486,t1:-11.286}
export function step(s){
  const {a,b,c,d,low,mid}=flight
  if(s>a+.56)return
  if(s>a)return low*(Math.min(1,Math.floor((a+.56-s)/.28))+1)/2
  if(s>b)return low+(mid-low)*(Math.min(14,Math.floor((a-s)/((a-b)/15)))+1)/15
  if(s>c)return mid
  if(s>d)return mid+(FD-mid)*(Math.min(16,Math.floor((c-s)/((c-d)/17)))+1)/17
  return FD
}
// 外廊下。東の既存デッキ（床5.54）から西へ、棟ごとに南へ折れて続く。
export const walk=[[26.3,-5.42],[26.3,-10.77],[8.41,-10.77],[8.41,-16.23],[-9.58,-16.23],[-9.58,-21.43],[-18.5,-21.43],[-18.5,-18.5],[-12.5,-18.5],[-12.5,-13.35],[4.09,-13.35],[4.09,-8],[23.5,-8],[23.5,-2.4],[26.3,-2.4]]
// 既存デッキとの床の差 .2m は、折れ目の区間のゆるい勾配で受ける。
export const slope={t0:-7.9,t1:-5.6}
export const walkFloor=(s,t)=>s<23.5?FD:FD+(F2-FD)*Math.max(0,Math.min(1,(t-slope.t0)/(slope.t1-slope.t0)))
// 店の輪郭。ビール店は D-203 の長い正面から D-204 の奥の注文台まで。D-205 との境は窓の方立（東の角から13枚目）に置く。
export const beer=[[-39.5,-24.08],[-21.46,-24.08],[-21.46,-18.5],[-12.5,-18.5],[-12.5,-13.35],[-8.56,-13.35],[-8.56,9.2],[-15.5,9.2],[-15.5,6.5],[-26.25,6.5],[-26.25,-10.8],[-39.5,-10.8]]
export const cafe=[[-8.35,-13.35],[4.09,-13.35],[4.09,-8],[8.3,-8],[8.3,9.2],[-8.35,9.2]]
export const pizza=[[8.55,-8],[23.5,-8],[23.5,10.6],[8.55,10.6]]
// 戸。a→b は外から見て左→右。正面の窓の番号は、それぞれの面の東の角から数える。
const door=(name,l,r,t)=>({name,l,r,t,m:(l+r)/2})
export const doors=[
  door('醸造所 正面',-21.46-4*PITCH,-21.46-2*PITCH,-24.08),
  door('醸造所 西棟の角の戸',-18.4+2*PITCH,-18.4+4*PITCH,-18.5),
  door('ピザ店',8.55+7*PITCH,8.55+9*PITCH,-8)
]
// 遊んでい館の戸。左の折れ角から窓1枚を挟む。入口の写真の並びと、図面の D-205 東戸が一致する。
export const cafeDoor=door('遊んでい館 正面',4.09+PITCH,4.09+3*PITCH,-8)
// 図面にはあるが会期中に開いていた写真がない戸。硝子戸を閉じておく。
export const shutDoors=[door('D-204 東戸',4.09-16*PITCH,4.09-14*PITCH,-13.35),door('D-205 西戸',4.09-9*PITCH,4.09-7*PITCH,-13.35)]
export const shutWest=door('D-203 西戸',-21.46-12*PITCH,-21.46-10*PITCH,-24.08)
// 袖壁。青・白・青の縞に丸いロゴの灯り、スイッチ、火報。
export const fin={s:-18.53,t0:-18.5,t1:-15.6,w:.22}
// 店内の独立柱。図面の9m×10.8mの柱割り。
export const posts=[[-36.76,-21.4],[-27.76,-21.4],[-18.76,-10.6],[-9.76,-10.6],[-18.76,.2],[-9.76,.2]]
export const porch=[8.24,-.57,-9.38].map(s=>[s,-16.0]).concat([[-9.81,-21.2],[-18.2,-21.2],[26.07,-10.54],[17.2,-10.54]])
// 奥の壁の並び。西から樽と苔色の壁、黄色い板、厨房の口、黄色い注文台。写真の奥の壁は注文台の線とほぼ同じ奥行きに写る。
export const back=6.5,panel={l:-16.42,r:-15.5}
export const bar={l:-14.44,r:-8.58,t:6.3,d:.78,h:1.05,back:9.18}
export const stage={s0:-10.66,s1:-8.56,t0:-5.7,t1:-.9}
export const kegRows=[
  // [s,t,並ぶ向き,列数,段数]。奥の壁、青い壁の足元、正面の東端の窓辺。
  [-25.1,6.27,'s',22,5],[-26.02,-3.1,'t',13,4],[-26.02,1.905,'t',10,5],[-21.8,-23.35,'t',11,6]
]
export const flags=[[-18.2,-11.35],[-9.62,-.42]]

// 客席。写真の並びから、丸卓（径1.05m）に4脚、角卓（.7m角）を2〜3台つないで4〜6脚とする。
const C=[0xf09a1c,0x1fae62,0x3a49c4,0xe8c325]
export const rounds=[],squares=[],chairs=[]
const seat=(s,t,a,k)=>chairs.push([s,t,a,k])
function round(s,t,i,a=.6,n=4,step=Math.PI/2){
  rounds.push([s,t,C[i%4]])
  for(let j=0;j<n;j++){const w=a+j*step;seat(s+Math.cos(w)*.82,t+Math.sin(w)*.82,w,i%3===0?0:1)}
}
// 角卓の列。長手は t 方向、両側に向かい合う。
function row(s,t,n,i){
  for(let j=0;j<n;j++){const z=t+(j-(n-1)/2)*.71;squares.push([s,z,C[(i+j+1)%3]]);for(const v of [-1,1])seat(s+v*.62,z,v<0?Math.PI:0,(i*3+j+(v>0))%5===0?1:0)}
}
// 長手が s 方向の列。写真の手前の卓は、つないだ天板が同じ色にそろう。
function line(s,t,n,i){for(let j=0;j<n;j++){const x=s+(j-(n-1)/2)*.71;squares.push([x,t,C[(i+1)%3]]);for(const v of [-1,1])seat(x,t+v*.62,v*Math.PI/2,0)}}
// 卓を置かない通路。正面の戸から奥へ、袖壁の先を東へ折れて、角の戸から注文台へ抜ける幅2m余りの帯につながる。
export const aisles=[[[-24.355,-24.08],[-24.355,-12.75],[-16.2,-12.75]],[[-16.05,-18.5],[-16.05,5.8]],[[-20.45,-12.75],[-20.45,5.2]],[[-38.6,-18.6],[-24.355,-18.6]]]
// 卓の列。[s の並び, t の並び]。
export const fields=[
  [[-38.1,-35.76,-33.42,-31.08,-28.74,-26.4],[-22.6,-20.45,-16.75,-14.6,-12.4]],
  [[-22.55,-20.35],[-17.25,-15.1]],
  [[-24.5,-22.25,-18.72],[-10.9,-8.75,-6.55,-4.35,-2.15,.2,2.4,4.6]],
  [[-13.6,-11.15],[-11.2,-9.05,-6.9,-4.7,-2.5,-.3,1.9,4.05]]
]
const M=.24,N=.19
const clearOf=(p,s,t,m)=>pin(p,s,t)&&!p.some((a,i)=>gap(a,p[(i+1)%p.length],s,t)<m)
{
  // 写真の手前に写る卓。袖壁の脇の青い丸卓、左の緑の角卓、旗の脇の青い丸卓、右の緑と橙の角卓。
  round(-17.72,-16.5,2,-1.25,3,1.45);line(-18.7,-14.55,3,0);round(-19.55,-11.05,2,.35);line(-13.8,-15.75,2,0);line(-13.9,-13.4,2,2)
  const tables=[[-17.72,-16.5],[-18.7,-14.55],[-19.4,-14.55],[-19.55,-11.05],[-13.8,-15.75],[-13.9,-13.4]]
  let i=1
  for(const [S,Q] of fields)for(const [y,t] of Q.entries())for(const [x,s] of S.entries()){
    i++
    if(posts.some(q=>Math.hypot(q[0]-s,q[1]-t)<1.2)||flags.some(q=>Math.hypot(q[0]-s,q[1]-t)<1.25)||tables.some(q=>Math.hypot(q[0]-s,q[1]-t)<2.02))continue
    if(!clearOf(beer,s,t,1.12)||s>stage.s0-1.25&&t>stage.t0-1.1&&t<stage.t1+1.1||t<-21.5&&Math.abs(s-shutWest.m)<1.5)continue
    if(aisles.some(l=>l.some((a,k)=>k&&gap(l[k-1],a,s,t)<1.58)))continue
    tables.push([s,t])
    if((x+y*2)%3===1)row(s,t,2,i);else round(s,t,i,.6+(i%4)*.21)
  }
}
export const seats={beer:chairs.length}
// ピザ店。写真は注文台へ向かって見た一枚。角卓の列と丸卓が左右に分かれ、中央が通路。
export const counterP={l:12.2,r:22.4,t:6.7,d:.8,h:1.05}
for(const [k,s] of [10.4,12.9,18.9,21.6].entries())for(const [j,t] of [-5.2,-2.4,.4,3.2].entries())(k+j)%3===2?round(s,t,k+j,.8):row(s,t,2,k*2+j)
seats.pizza=chairs.length-seats.beer
seats.total=chairs.length

const box=([s,t,w,d],x,y,m)=>Math.abs(x-s)<w/2+m&&Math.abs(y-t)<d/2+m
export const solids=[
  [fin.s,(fin.t0+fin.t1)/2,fin.w,fin.t1-fin.t0],...posts.map(([s,t])=>[s,t,.36,.36]),
  [(bar.l+bar.r)/2,bar.t,bar.r-bar.l,bar.d],[(stage.s0+stage.s1)/2,(stage.t0+stage.t1)/2,stage.s1-stage.s0,stage.t1-stage.t0],
  ...kegRows.map(([s,t,way,n])=>way==='s'?[s+(n-1)*.1925,t,n*.385,.42]:[s,t+(n-1)*.1925,.42,n*.385]),...flags.map(([s,t])=>[s,t,.72,.42]),
  [(counterP.l+counterP.r)/2,counterP.t,counterP.r-counterP.l,counterP.d],[15.9,.2,.4,.4]
]
// 注文台の内側は従業員の場所。左右の端もふさぐ。
const staff=(s,t)=>s<8.42?t>bar.t-.1&&s>panel.r-.1:t>counterP.t-.1
const near=new Map(),low=new Map(),cell=(s,t)=>Math.floor(s)+','+Math.floor(t)
const put=(s,t,r,to=near)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=cell(s+i,t+j);(to.get(k)??to.set(k,[]).get(k)).push([s,t,r])}}
for(const [s,t] of rounds)put(s,t,.5);for(const [s,t] of squares)put(s,t,.38);for(const [s,t,a] of chairs)put(s+.05*Math.cos(a),t+.05*Math.sin(a),.215)
// 2階の開いた戸口。敷居の前後は床、外廊下側へ直角に開いた二枚の戸は遮る。該当しない所は undefined。
// hall-n05-plan.js も同じ関数を使い、どちらの判定が先でも同じ答えになる。
const openDoors=[...doors,cafeDoor]
export function doorway(s,t){
  for(const d of openDoors){
    if(Math.abs(s-d.m)>1.4||t>d.t+.35||t<d.t-1.2)continue
    if(s>d.l+.2&&s<d.r-.2&&Math.abs(t-d.t)<=M+.06)return FD
    if([d.l,d.r].some(q=>gap([q,d.t],[q,d.t-.93],s,t)<.2))return false
  }
}
function room(p,s,t){
  if(!clearOf(p,s,t,M)||staff(s,t))return false
  for(const b of solids)if(box(b,s,t,N))return false
  for(const [a,b,r] of near.get(cell(s,t))??[])if((s-a)**2+(t-b)**2<(r+.13)**2)return false
  return FD
}
function upper(s,t){
  const way=doorway(s,t);if(way!==undefined)return way
  if(pin(beer,s,t))return room(beer,s,t)
  if(pin(pizza,s,t))return room(pizza,s,t)
  // 遊んでい館の店内と、s=-18.2 より西の外廊下は hall-n05-plan.js の判定へ渡す。店の壁際だけは両方で止める。
  if(pin(cafe,s,t))return
  if(s<=-18.2&&t<9.6)return beer.some((a,i)=>gap(a,beer[(i+1)%beer.length],s,t)<.2)?false:undefined
  // 階段の上端。手すりの切れ目だけを通す。
  const lane=t>flight.t0+.27&&t<flight.t1-.27
  if(s>8.41-M&&s<8.7&&t<-10.77)return lane?FD:false
  // 東の既存デッキへの継ぎ目。
  if(s>26.3-M)return t>deck.front+.38&&t<deck.ramen-M?walkFloor(s,t):false
  if(!pin(walk,s,t))return false
  if(walk.some((a,i)=>{const b=walk[(i+1)%walk.length];if(a[0]===26.3&&b[0]===26.3&&Math.max(a[1],b[1])>-3)return false
    return a[0]===8.41&&b[0]===8.41&&lane?false:gap(a,b,s,t)<(i<6?.38:M)}))return false
  if(porch.some(q=>Math.abs(s-q[0])<.36&&Math.abs(t-q[1])<.36))return false
  return walkFloor(s,t)
}

// C棟の1階。つくもうどん EXPRESS の客席（2025年4〜5月と夏の来場記の写真）。戸口は正面の右寄り、二枚とも店内側へ開く。
// 正面の窓割りは .985m の18区画、東の折返しは5区画。奥行きと什器の位置は写真の見え方からの推定で、±1m の幅がある。
export const udon={room:[[8.62,-10.8],[26.28,-10.8],[26.28,-5.9],[25.3,-5.9],[25.3,8.6],[8.62,8.6]],l:8.49,r:26.22,t:-10.8,n:18,turn:-5.46,top:F1+2.98,ceil:4.86,
  door:{l:21.295,m:22.28,r:23.265},shut:{l:13.415,m:14.4,r:15.385},east:25.3,edge:-5.9,drop:2.2,counter:{l:9.2,r:19.6,t:5.3,h:1.0},fridge:{l:20.5,r:24.4,t:4.7},
  station:[15,-4.6,2.2,.8],water:[9.15,1.35,.8,1.5],screen:{l:22.75,r:25.95,t:-7.35},lane:22.15,posts:[[17.9,-10.3],[17.9,.3],[26.05,-10.55]]}
// 机（1.15×.68m）と丸椅子4脚。正面の窓から奥へ6列、返却の台・入口・待ち列の前は空ける。
export const udonTables=[]
for(const s of [9.62,12,14.1,16,19.4,21.25])for(let k=0;k<7;k++){
  const t=-9.35+k*1.9,[a,b,w]=udon.station
  if(Math.abs(s-a)<w/2+.75&&Math.abs(t-b)<1.45||s>20.5&&t<-4.4||s<10&&t>-.2)continue
  udonTables.push([s,t])
}
export const udonStools=udonTables.flatMap(([s,t])=>[[-.33,-.58],[.33,-.58],[-.33,.58],[.33,.58]].map(([x,z])=>[s+x,t+z]))
export const udonSolids=[
  ...udonTables.map(([s,t])=>[s,t,1.15,.68]),...udon.posts.map(([s,t])=>[s,t,.32,.32]),udon.station,udon.water,
  [(udon.screen.l+udon.screen.r)/2,udon.screen.t,udon.screen.r-udon.screen.l,.3],[21.88,-9.95,.5,.5],[24.85,-10.25,2.3,.5],[24.35,-8.9,.5,.5],[25.35,-9.1,.5,.5],
  [udon.lane,-.9,.1,8.2]
]
for(const [s,t] of udonStools)put(s,t,.165,low)
function udonFloor(s,t){
  const u=t-udon.t,{l,r}=udon.door,open=s>l+.21&&s<r-.21
  // 戸口の前は、共通の40cm格子の遮断が建具の外まで膨らむ。開いた戸の幅だけ地面へつなぐ。
  if(u<-M-.06)return u>-1.9&&open?0:undefined
  if(t>12.7)return
  if(u<M+.06)return open?F1:false
  if(!clearOf(udon.room,s,t,M)||[l,r].some(q=>gap([q,udon.t],[q,udon.t+.95],s,t)<.2))return false
  if(t>udon.fridge.t-.55&&s>20.2||t>udon.counter.t-.5)return false
  for(const b of udonSolids)if(box(b,s,t,N))return false
  for(const [a,b,q] of low.get(cell(s,t))??[])if((s-a)**2+(t-b)**2<(q+.13)**2)return false
  return F1
}
// 範囲外は undefined、壁・什器・手すりの先は false。
export function accessBrew(s,t,eye){
  const h=eye-1.67
  if(s<-39.9||s>26.62||t<-25.4||t>12.9)return
  if(s>flight.d&&s<=flight.a+.56&&t>flight.t0-.03&&t<flight.t1+.03){
    const y=step(s)
    if(Math.abs(y-h)<.6)return t>flight.t0+.27&&t<flight.t1-.27?y:false
    if(h<.6)return y<2.35?false:undefined
    if(h<4.6)return false
  }
  // 最下段の手前。共通の40cm格子の遮断が段の外まで膨らむため、手すりの間だけ地面へつなぐ。
  if(s>flight.a+.56&&s<=flight.a+1.12&&t>flight.t0+.27&&t<flight.t1-.27&&Math.abs(h)<.35)return 0
  if(h>4.6)return h<9?upper(s,t):undefined
  if(h<.9&&s>8.42&&s<26.3)return udonFloor(s,t)
}
// どの店の中か。
export const roomAt=(s,y,t)=>y<4.9&&y>0?s>8.6&&s<26.3&&pin(udon.room,s,t)?'う':'':y<4.9||y>10?'':pin(beer,s,t)?'醸':pin(pizza,s,t)?'伊':pin(cafe,s,t)?'遊':''
