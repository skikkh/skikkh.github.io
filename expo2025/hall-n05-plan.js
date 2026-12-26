// リングサイドマーケットプレイス西の2階。SOLEIL EXPO2025 STORE（D-202）と「遊んでい館？」（D-205）、西の外階段と外廊下。平面と歩行。
// D-205 の住所は運営者の案内による。間の D-203・D-204 はビール店で、輪郭・戸・床は market-west-visit-brew-plan.js が受け持つ。
// 平面座標は market-west-visit-plan.js の [s,t]。躯体の外形と外階段は PLATEAU LOD3、区画・戸・柱は協会の営業参加募集平面図 D棟(2F)。
// 図面の9m格子は s=-36.76+9k に重なり、外廊下の前面（t=-27.01、-35.13）と店の正面（t=-24.08、-28.57）は躯体の面と±.1mで合う。
// 店の区別は、会期写真の柱2本の間隔と奥行き、斜めの窓面から解いた撮影点で決めた。什器の位置は写真からの推定で±1mの幅がある。
import {SOFFIT,plan,pin,gap} from './market-west-visit-plan.js'
import {FD,PITCH,beer,cafe as hall,cafeDoor,doors as market,shutWest,doorway} from './market-west-visit-brew-plan.js'
export {FD,PITCH,plan,pin,gap,cafeDoor,market,shutWest}
export const TOP=SOFFIT,BAND=FD+3.14,ROOF=11.33,CUT=4.62,CEIL=9.75
// 西の外階段。event-walls.js の ringMarketStairs の三本目と同じ段割り。
export const flight={a:-24.87,b:-30.06,c:-31.59,d:-36.87,low:.15,mid:2.72,high:5.35,t0:-29.776,t1:-27.576}
export function step(s){
  const {a,b,c,d,low,mid,high}=flight
  if(s>a+.28)return
  if(s>a)return low
  if(s>b)return low+(mid-low)*(Math.min(16,Math.floor((a-s)/((a-b)/17)))+1)/17
  if(s>c)return mid
  if(s>d)return mid+(high-mid)*(Math.min(17,Math.floor((c-s)/((c-d)/18)))+1)/18
  return FD
}
// 斜めの通路。外側は躯体の面、内側は SOLEIL の窓の線。
export const slant={out:[[-65.75,-18.89],[-51.37,-35.13]],win:[[-63.78,-17.14],[-53.62,-28.57]]}
export const lift={l:-40.2,r:-36.95,t0:-35.13,t1:-31.6}
// 外廊下。東端は既存の外廊下（s=-18.5）、南の途中で外階段の上端につながる。
export const walk=[[-18.5,-18.5],[-18.5,-21.43],[-18.66,-21.43],[-18.66,-27.01],[-36.95,-27.01],[-36.95,lift.t1],[lift.l,lift.t1],[lift.l,-35.13],slant.out[1],slant.out[0],slant.win[0],slant.win[1],[-39.5,-28.57],[-39.5,-24.08],[-21.46,-24.08],[-21.46,-18.5]]
export const porch=[[-18.89,-26.78],[-27.76,-26.78],[-36.72,-26.78],[-45.76,-34.9],[-51.2,-34.9],[-57.86,-27.36],[-62.6,-22.0]]
// 店の輪郭。遊んでい館は図面の D-205。南は折れた正面の窓まで、東はピザ店との境まで。
export const play=hall
export const soleil=[[-53.62,-28.57],[-39.5,-28.57],[-39.5,-9.4],[-63.78,-9.4],[-63.78,-17.14]]
// SOLEIL の戸。a→b は外から見て左→右。どの戸も外廊下側へ直角に開く。遊んでい館とビール店の戸は doorway が答える。
const along=([a,b],u,v)=>{const m=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/m,(b[1]-a[1])/m],at=k=>[a[0]+d[0]*k,a[1]+d[1]*k];return {a:at(u),b:at(v),u,v}}
const front=(r,t,i,j)=>({a:[r-j*PITCH,t],b:[r-i*PITCH,t]})
export const doors=[
  {name:'ソレイユ 東の戸',...front(-39.5,-28.57,1,3)},
  {name:'ソレイユ 西の戸',...front(-39.5,-28.57,10,12)},
  {name:'ソレイユ 斜め通路の戸',...along(slant.win,PITCH,3*PITCH)}
].map(d=>{const w=Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1]),e=[(d.b[0]-d.a[0])/w,(d.b[1]-d.a[1])/w];return {...d,w,e,n:[e[1],-e[0]],m:[(d.a[0]+d.b[0])/2,(d.a[1]+d.b[1])/2]}})

// ---- 遊んでい館？ ----
// 芝の円は、写真で読んだ縁の5点が半径4.3mの円に乗る。中心は図面の柱 (-0.76,.2) と (8.24,.2) のほぼ中央。
// 東の柱はピザ店との境の壁に付く。入口の写真で読んだ柱・縄・板の床の向きも、この配置と合う。
export const turf={s:3.74,t:-.3,r:4.3,in:3.45,h:.16,ring:2.5}
export const pillar={s:-.76,t:.2,w:.42,box:.86,h:1.16},south={s:-.76,t:-10.6,w:.42},pilaster={l:7.6,r:8.3,t0:-.23,t1:.63}
export const cranes=[-5.45,-3.1,-.75].map(t=>({s:-7.76,t,w:1.08,d:1.92,h:2.36}))
export const twin={s:-1.75,t:-3.75,w:1.75,d:.86,h:1.62},sweets={s:-4.6,t:-8.9,r:.82}
// 大型機は入口の左、窓の折れ角の内側。r・n は虹色に光る北東の角、題字は北を向く。入口の写真と館内の写真の両方に写る。
export const mega={r:2.85,n:-7.78,w:3.2,d:2.6,h:2.72,sill:.62},barrel=[3.27,-8.02,.25,.9]
export const partition={l:-4.7,r:-1.3,t:7.0,d:1.25,h:2.55}
export const cafe={l:-.3,r:4.45,t:6.4,d:.72,h:1.06,back:9.18}
export const fridge=[4.92,6.85,.78,.84],bench=[2.8,4.72,2.1,.38],tower=[-3.0,5.55,.5]
export const picnic=[[-6.55,2.35],[-6.55,4.75],[-4.3,2.9]]
export const slime={l:5.45,r:8.3,t0:4.75,back:8.0,counter:[7.96,5.85,.68,1.35],drum:[7.88,7.15,.31],tubs:[[5.95,5.6,.36],[6.05,6.6,.36]],stand:[6.25,4.85]}
export const blocks=[[-1.35,-1.75,.5],[-.9,3.2,-.4],[.25,4.3,.2],[4.65,4.5,.1],[7.75,-4.45,.3]]
// 縄の仕切り。芝の南の縁は、入口の写真で白い縄が弧を描く。
const arc=[-118,-98,-78,-58].map(a=>[turf.s+4.05*Math.cos(a*Math.PI/180),turf.t+4.05*Math.sin(a*Math.PI/180)])
export const ropes=[[[-2.1,1.35],[-1.75,2.55]],[[-.55,5.72],[.55,5.72]],...arc.slice(1).map((q,i)=>[arc[i],q])]
// ---- SOLEIL ----
export const columns=[[-45.76,-26.8],[-53.2,-26.8],[-45.76,-21.4],[-54.8,-21.4]],COL=.68
export const counter={l:-54.2,r:-40.35,t:-17.3,d:.78,h:1.08,back:-12.9},niche={l:-63.78,r:-54.45,t:-13.1}
export const station=[-52.45,-23.1,.62,1.7]
export const tables=[],chairs=[]
for(const [i,s] of [-43.4,-45.55,-47.7,-52.0,-54.15,-56.3,-58.45,-60.6].entries())for(const [j,t] of [-26.9,-24.6,-22.3,-20.0].entries()){
  if(columns.some(([a,b])=>Math.abs(a-s)<.96&&Math.abs(b-t)<1.32)||Math.abs(station[0]-s)<1.05&&Math.abs(station[1]-t)<1.75)continue
  if(!pin(soleil,s,t)||soleil.some((a,k)=>gap(a,soleil[(k+1)%5],s,t)<1.12))continue
  // 斜め通路の戸から入る幅2m弱を空ける。
  const w=doors[2];if(gap(w.m,[w.m[0]+5,w.m[1]],s,t)<1.35)continue
  tables.push([s,t]);for(const [x,z] of [[-.31,-1],[.31,-1],[-.31,1],[.31,1]])chairs.push([s+x,t+z*.60,z>0?Math.PI/2:-Math.PI/2,(i*2+j+(x>0)+(z>0))%2])
}

const M=.24,N=.19
const box=([s,t,w,d],x,y,m=N)=>Math.abs(x-s)<w/2+m&&Math.abs(y-t)<d/2+m
const disc=(s,t,r,x,y)=>(x-s)**2+(y-t)**2<(r+N)**2
const near=(p,s,t,m,skip=[])=>p.some((a,i)=>!skip.includes(i)&&gap(a,p[(i+1)%p.length],s,t)<m)
const local=(d,s,t)=>{const x=s-d.a[0],y=t-d.a[1];return [x*d.e[0]+y*d.e[1],x*d.n[0]+y*d.n[1]]}
export const playSolids=[
  [pillar.s,pillar.t,pillar.box,pillar.box],[(pilaster.l+pilaster.r)/2,(pilaster.t0+pilaster.t1)/2,pilaster.r-pilaster.l,pilaster.t1-pilaster.t0],
  [south.s,south.t,south.w,south.w],...cranes.map(c=>[c.s,c.t,c.w,c.d]),[-8.0,-2.3,.7,5.6],[twin.s,twin.t,twin.w,twin.d],[mega.r-mega.w/2,mega.n-mega.d/2,mega.w,mega.d],[mega.r-1.1,mega.n+.28,1.1,.56],
  fridge,bench,[-7.85,.72,.6,.6],[slime.l,(6.4+slime.back)/2,.12,slime.back-6.4],slime.counter,[slime.stand[0],slime.stand[1],.72,.3],...blocks.map(([s,t])=>[s,t,.46,.42]),
  ...picnic.flatMap(([s,t])=>[[s,t,.78,1.2],[s-.72,t,.42,1.0],[s+.72,t,.42,1.0]]),...ropes.map(([a,b])=>[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(a[0]-b[0])+.12,Math.abs(a[1]-b[1])+.12])
]
const playDiscs=[[sweets.s,sweets.t,sweets.r],[tower[0],tower[1],tower[2]],[turf.s,turf.t,turf.ring+.22],[slime.drum[0],slime.drum[1],slime.drum[2]],[barrel[0],barrel[1],barrel[2]],...slime.tubs]
function playFloor(s,t){
  if(near(play,s,t,M))return false
  // 注文台・仕切り・スライムの壁より奥は従業員の場所。
  if(s>partition.l-N&&s<partition.r+.1&&t>partition.t-N||s>=partition.r&&s<slime.l&&t>cafe.t-cafe.d/2-N||t>slime.back-M&&s>=slime.l)return false
  for(const b of playSolids)if(box(b,s,t))return false
  for(const [a,b,r] of playDiscs)if(disc(a,b,r,s,t))return false
  return Math.hypot(s-turf.s,t-turf.t)<turf.in?FD+turf.h:FD
}
export const soleilSolids=[...columns.map(([s,t])=>[s,t,COL,COL]),station,...tables.map(([s,t])=>[s,t,1.2,.75]),[-62.2,-13.5,2.4,.7],[-57.4,-13.4,1.5,.6]]
function soleilFloor(s,t){
  if(near(soleil,s,t,M))return false
  if(s>counter.l-.12?t>counter.t-counter.d/2-N:t>niche.t-M)return false
  for(const b of soleilSolids)if(box(b,s,t))return false
  for(const [a,b] of chairs)if((s-a)**2+(t-b)**2<.12)return false
  return FD
}
// 自分の区画と、その壁の外 .36m まで。ここから先（D-201 など）には答えない。
const mine=(s,t)=>s>=lift.l&&s<=lift.r&&t<=lift.t1||[walk,soleil].some(p=>near(p,s,t,.36))
const lane=t=>t>flight.t0+.27&&t<flight.t1-.27
function upper(s,t){
  // 遊んでい館とビール店の戸口は、隣の平面と同じ関数で答える。
  const way=doorway(s,t);if(way!==undefined)return way
  for(const d of doors){
    const [u,v]=local(d,s,t)
    if(u>.2&&u<d.w-.2&&Math.abs(v)<=M+.06)return FD
    if(v>-.05&&v<1.2&&u>-.2&&u<d.w+.2&&[0,d.w].some(q=>Math.abs(u-q)<.2&&v<1.13))return false
  }
  if(pin(play,s,t))return playFloor(s,t)
  if(pin(soleil,s,t))return soleilFloor(s,t)
  // ビール店の床は隣の平面へ渡す。s=-18.2 より東で受け持つのは、遊んでい館とその壁だけ。
  if(pin(beer,s,t))return
  if(s>-18.2)return near(play,s,t,.2)?false:undefined
  // 既存の外廊下との継ぎ目。既存の角柱（-18.2,-21.2）を避ける。
  if(s>-18.9&&s<=-18.2&&t>-21.5&&t<-18.4)return t>-20.82&&t<-18.5-M?FD:false
  // 外階段の上端。手すりの切れ目だけを通す。
  if(s>-37.4&&s<=flight.d+.02&&lane(t))return FD
  if(!pin(walk,s,t))return mine(s,t)?false:undefined
  if(near(walk.slice(1,10),s,t,.38,[8])||near(walk,s,t,M,[0]))return false
  if(porch.some(q=>Math.abs(s-q[0])<.36&&Math.abs(t-q[1])<.36))return false
  return FD
}
// 範囲外は undefined、壁・什器・手すりの先は false。2階の高さと西の外階段だけに答え、1階と隣の店には答えない。
export function access(x,z,eye){
  const [s,t]=plan(x,z),h=eye-1.67
  if(s>8.5||s<-66.2||t<-35.4||t>9.6)return
  if(s>flight.d&&s<=flight.a+.28&&t>flight.t0-.03&&t<flight.t1+.03){
    const y=step(s)
    if(Math.abs(y-h)<.6)return lane(t)?y:false
    if(h<.6)return y<2.35?false:undefined
    if(h<4.6)return false
  }
  // 最下段の手前。共通の40cm格子の遮断が段の外まで膨らむため、手すりの間だけ地面へつなぐ。
  if(s>flight.a+.28&&s<=flight.a+.84&&lane(t)&&Math.abs(h)<.35)return 0
  if(h<=4.6||h>=9)return
  return upper(s,t)
}
// どの店の中か。
export const roomAt=(s,y,t)=>y<4.9||y>10?'':pin(play,s,t)?'遊':pin(soleil,s,t)?'陽':''
