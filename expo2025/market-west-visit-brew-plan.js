// リングサイドマーケットプレイス西の隣棟2階。Weihenstephaner Oktoberfest とピザ店、中央の外階段、外廊下。平面と歩行。
// 平面座標は market-west-visit-plan.js の [s,t]。躯体の外形と外階段は PLATEAU LOD3、窓割り・柱・手すりは
// 夜の外廊下の写真（2025年8月22日）の視点を解いて求めた。店内の奥行きは店内写真2枚の視点からの推定で、±1〜2m の幅がある。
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
// 店の輪郭。奥の壁画の壁は D棟と E棟の境、樽の壁は E棟の西の境に置く。
export const beer=[[4.09,-13.35],[4.09,-8],[8.3,-8],[8.3,12.5],[-9.3,12.5],[-9.3,-5.2],[-18.4,-5.2],[-18.4,-18.5],[-12.5,-18.5],[-12.5,-13.35]]
export const pizza=[[8.55,-8],[23.5,-8],[23.5,10.6],[8.55,10.6]]
// 戸。a→b は外から見て左→右。窓の番号は東の角から数える。
export const doors=[
  {name:'醸造所 正面',l:4.09-4*PITCH,r:4.09-2*PITCH,t:-13.35},
  {name:'醸造所 西の正面',l:-18.4+2*PITCH,r:-18.4+4*PITCH,t:-18.5},
  {name:'ピザ店',l:8.55+7*PITCH,r:8.55+9*PITCH,t:-8}
].map(d=>({...d,m:(d.l+d.r)/2}))
// 袖壁。縞の壁に丸いロゴの灯り、スイッチ、火報。
export const fin={s:-1.7,t0:-13.35,t1:-10.5,w:.22}
// 店内の独立柱。写真2枚で見えたのは旗の脇の1本だけ。
export const posts=[[-.57,-5.9],[-9.38,-13.2]]
export const porch=[8.24,-.57,-9.38].map(s=>[s,-16.0]).concat([[-9.81,-21.2],[-18.2,-21.2],[26.07,-10.54],[17.2,-10.54]])
// 注文台。黄色い天板に5本のサーバー、青い壁と天井の小部屋。写真に位置の手がかりがなく、北東の隅は推定。
export const bar={l:-2.72,r:8.26,t:8.6,d:.78,h:1.05}
export const stage={s0:6.2,s1:8.3,t0:-1.2,t1:3.6}
export const kegWall={s:-18.4,t0:-15,t1:-5.8}
export const kegRows=[
  // [s,t,向き,列数,段数]。写真で見えた樽の列。
  [-18.12,-15,'t',24,6],[-9.02,-5,'t',4,6],[-9.02,1.3,'t',20,4],[3.76,-12.6,'t',11,6]
]
export const flag=[.35,-6.4]

// 客席。写真の並びから、丸卓（径1.05m）に4脚、角卓（.7m角）を2〜3台つないで4〜6脚とする。
const C=[0xf09a1c,0x1fae62,0x3a49c4,0xe8c325]
export const rounds=[],squares=[],chairs=[]
const seat=(s,t,a,k)=>chairs.push([s,t,a,k])
function round(s,t,i,a=.6){
  rounds.push([s,t,C[i%4]])
  for(let j=0;j<4;j++){const w=a+j*Math.PI/2;seat(s+Math.cos(w)*.82,t+Math.sin(w)*.82,w,i%3===0?0:1)}
}
// 角卓の列。長手は t 方向、両側に向かい合う。
function row(s,t,n,i){
  for(let j=0;j<n;j++){const z=t+(j-(n-1)/2)*.71;squares.push([s,z,C[(i+j+1)%3]]);for(const v of [-1,1])seat(s+v*.62,z,v<0?Math.PI:0,(i*3+j+(v>0))%5===0?1:0)}
}
// 長手が s 方向の列。撮影点の手前から奥へ続く。
function line(s,t,n,i){for(let j=0;j<n;j++){const x=s+(j-(n-1)/2)*.71;squares.push([x,t,C[(i+j+1)%3]]);for(const v of [-1,1])seat(x,t+v*.62,v*Math.PI/2,0)}}
// 並べる範囲。[左,右,手前,奥]。入口から西へ抜ける幅2m余りの帯は、写真のとおり空ける。
export const fields=[
  [-8.05,-3.1,-12.1,-10.3],[-8.05,5.35,-4.35,6.5],[-8.05,-4.35,8.75,11.2],[-17.05,-10.4,-12.6,-6.55],[-17.05,-13.7,-16.35,-14.6]
]
const M=.24,N=.19
const clearOf=(p,s,t,m)=>pin(p,s,t)&&!p.some((a,i)=>gap(a,p[(i+1)%p.length],s,t)<m)
{
  // 撮影点の手前に写る3台つなぎの角卓と、その左の丸卓。
  line(3.72,-6.85,1,0);line(2.05,-6.85,2,0);round(1.75,-9.35,4,.35)
  let i=1
  for(const [l,r,a,b] of fields){
    const nx=Math.floor((r-l)/2.36)+1,nt=Math.max(1,Math.floor((b-a)/2.12)+1)
    for(let y=0;y<nt;y++)for(let x=0;x<nx;x++){
      const s=nx>1?l+(r-l)*x/(nx-1):(l+r)/2,t=nt>1?a+(b-a)*y/(nt-1):(a+b)/2;i++
      if(posts.some(q=>Math.hypot(q[0]-s,q[1]-t)<1.2)||Math.hypot(flag[0]-s,flag[1]-t)<1.3||t<-5.2&&t>-10.2&&s>-9)continue
      if(!clearOf(beer,s,t,1.12)||s>stage.s0-1.25&&t>stage.t0-1.1&&t<stage.t1+1.1)continue
      if((x+y*2)%3===1)row(s,t,2,i);else round(s,t,i,.6+(i%4)*.21)
    }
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
  ...kegRows.map(([s,t,,n])=>[s,t+(n-1)*.192,.42,n*.385]),[flag[0],flag[1],.5,.5],
  [(counterP.l+counterP.r)/2,counterP.t,counterP.r-counterP.l,counterP.d],[15.9,.2,.4,.4]
]
// 注文台の内側は従業員の場所。左右の端もふさぐ。
const staff=(s,t)=>s<8.42?t>bar.t-.1&&s>bar.l-.1:t>counterP.t-.1
const near=new Map(),low=new Map(),cell=(s,t)=>Math.floor(s)+','+Math.floor(t)
const put=(s,t,r,to=near)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=cell(s+i,t+j);(to.get(k)??to.set(k,[]).get(k)).push([s,t,r])}}
for(const [s,t] of rounds)put(s,t,.5);for(const [s,t] of squares)put(s,t,.38);for(const [s,t,a] of chairs)put(s+.05*Math.cos(a),t+.05*Math.sin(a),.215)
const through=(s,t)=>doors.find(d=>s>d.l+.2&&s<d.r-.2&&Math.abs(t-d.t)<=M+.06)
// 開いた戸は外廊下側へ直角。
const leaves=(s,t)=>doors.some(d=>[d.l,d.r].some(q=>gap([q,d.t],[q,d.t-.93],s,t)<.2))
function room(p,s,t){
  if(!clearOf(p,s,t,M)||staff(s,t))return false
  for(const b of solids)if(box(b,s,t,N))return false
  for(const [a,b,r] of near.get(cell(s,t))??[])if((s-a)**2+(t-b)**2<(r+.13)**2)return false
  return FD
}
function upper(s,t){
  if(through(s,t))return FD
  if(leaves(s,t))return false
  if(pin(beer,s,t))return room(beer,s,t)
  if(pin(pizza,s,t))return room(pizza,s,t)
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
  if(s<-18.9||s>26.62||t<-21.8||t>12.9)return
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
export const roomAt=(s,y,t)=>y<4.9&&y>0?s>8.6&&s<26.3&&pin(udon.room,s,t)?'う':'':y<4.9||y>10?'':pin(beer,s,t)?'醸':pin(pizza,s,t)?'伊':''
