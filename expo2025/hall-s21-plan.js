// S21 ルーマニア館の寸法と歩行。a はスクリーン壁から食堂側へ、b は正面から背面へ測る館内座標（m）。
// 外殻は b70 の実測面。階段と上階は 2025年10月3日の来場写真から解いたカメラ（残差は主に4px以内）で求めた。
const O=[-180.4635,62.2348],ax=-.921754,az=.387775
export const toWorld=(a,b)=>[O[0]+a*ax+b*az,O[1]+a*az-b*ax]
export const toLocal=(x,z)=>[(x-O[0])*ax+(z-O[1])*az,(x-O[0])*az-(z-O[1])*ax]
export const axis={ox:O[0],oz:O[1],ax,az}

export const base=.02          // 仕上げ床。元の床面 0.00 と重ねない
export const stair={a:7.37,tread:.47,rise:.1575,count:20,front:[6.15,7.7],rear:[14.95,16.5]}
export const upper=base+stair.rise*stair.count
export const edge=stair.a+stair.tread*(stair.count-1)   // 上階の先端 16.30
export const voidEnd=18.7      // 1階奥の通路の突き当たりと、上階の床が壁まで届く位置
export const deckEnd=24.4      // 食堂の吹抜けに面した上階の縁
export const screen=.3,rearWall=18.4,frontWall=.72,windowWall=28.72
// 奥まった玄関の背面にある斜めの壁。外面 (8.541,4.56)–(25.55,0.952)、室内面は 0.16m 内側。
export const slant=(a,inside=.16)=>4.56-(a-8.541)*.21214+inside*1.0223
export const roof=b=>6.6+1.66*(1-Math.abs(b-9.56)/8.96)
// 段の途中に置かれた長い腰掛け。[段の番号, 正面側の端]。端の位置は写真からの推定。
export const benches=[[1,11],[3,10.3],[5,9.7],[7,9.1]]

// 展示台・什器の占有範囲 [a0,a1,b0,b1]。形状側と歩行側で同じ値を使う。
export const piano=[1.75,3.35,11.35,13.3]
export const holo=[.36,1.36,3.55,5.0]
export const cases=[[10.35,11.0],[11.75,12.4],[13.15,13.8],[14.55,15.2],[15.95,16.6]].map(([l,r])=>[l,r,5.42,6.07])
export const kimono=[22.55,24.0,10.45,11.95]
export const stands=[[22.95,23.4,12.55,13.0],[22.95,23.4,13.55,14.35],[22.95,23.4,14.95,15.4]]
export const metalTable=[22.75,23.6,16.0,18.1]
export const craftTable=[22.35,23.25,6.9,9.5]
export const workTables=[[19.6,21.4,3.55,4.35],[21.95,23.6,3.1,3.9]]
export const saltStands=[[16.62,17.0,16.95,17.33],[17.35,17.73,17.85,18.23],[17.55,17.93,16.8,17.18],[18.25,18.63,17.7,18.08],[18.75,19.13,16.95,17.33],[19.35,19.73,17.75,18.13]]
export const counter=[[23.55,24.2,8.0,15.0],[21.2,23.55,8.0,8.65]]
export const diningTables=[[26.95,6.3],[27.35,8.2],[27.35,10.1],[27.35,12.0],[27.35,13.9],[26.95,16.3]]
export const shopTable=[21.35,22.1,2.75,5.6]
export const pillars=[13.175,15.65,18.125,20.6,23.075,25.55].map(a=>[a,a+.25])

const inside=(a,b,[l,r,n,f],m=.2)=>a>l-m&&a<r+m&&b>n-m&&b<f+m
const treadLevel=k=>base+stair.rise*Math.max(0,Math.min(stair.count,k))
function seating(a,b){
 if(a<stair.a)return base
 const k=Math.floor((a-stair.a)/stair.tread)+1
 if(b<stair.front[1]||b>stair.rear[0])return treadLevel(k)
 const j=Math.floor((k-1)/2),half=(k-1)%2
 for(const [n,start] of benches)if(n===j&&b>start&&half)return treadLevel(2*j+3)
 return treadLevel(2*j+2)
}
// 椅子、係の椅子と小卓、塩サウナの覗き箱も含む。
const groundItems=[piano,[1.9,2.75,10.72,11.2],[3.1,4.86,.7,1.36],[12.4,14.6,5.72,6.15],holo,...cases]
const deckItems=[[kimono[0],24.4,kimono[2],kimono[3]],...stands,metalTable,craftTable,...workTables.map(([l,r,n,f])=>[l,r,n,f+.55]),[23.5,24.0,5.95,6.85],...saltStands]
const cafeItems=[...counter,[24.4,24.84,8.45,14.3],[28.15,28.24,5.98,7.26],[20.95,21.12,5.85,6.4],shopTable,...diningTables.map(([a,b])=>[a-.42,a+.42,b-.72,b+.72])]

function hall(a,b){
 // 舞台・玄関内・階段・1階奥の通路。上階の床は別に判定する。
 if(a<1.32||b>rearWall-.22)return false
 if(a<8.34&&b<frontWall+.2)return a>1.2&&a<2.87&&b>.3?base:false
 if(a>=8.34&&b<slant(8.541)+.2){
  if(a<8.8)return b>2.02&&b<3.62?base:false
  if(b<slant(a)+.2)return false
 }
 if(groundItems.some(o=>inside(a,b,o,.16)))return false
 if(a<stair.a-.12)return base
 if(b<stair.front[0]-.16)return a<voidEnd-.22&&(a<8.34||b>slant(a)+.2)?base:false
 if(b<stair.front[0]+.14||b>stair.rear[1]-.14)return false
 if(a>=edge)return false
 // 座席と奥の階段の間の輪形手すり
 if(Math.abs(b-stair.rear[0])<.1&&loops.some(([l,r])=>a>l-.1&&a<r+.1))return false
 return seating(a,b)
}
export const loops=Array.from({length:7},(_,j)=>[stair.a+.18+j*.94,stair.a+.9+j*.94])
function deck(a,b){
 if(a<edge||a>deckEnd-.42||b>rearWall-.22)return false
 if(b<stair.front[0]+.18&&a<voidEnd+.2)return false
 if(b<slant(a)+.22)return false
 if(deckItems.some(o=>inside(a,b,o,.16)))return false
 // 先端の手すり。二つの階段の口だけを開ける。
 const mouth=b>stair.front[0]+.14&&b<stair.front[1]-.1||b>stair.rear[0]+.12&&b<stair.rear[1]-.14
 if(a<edge+.22&&!mouth)return false
 if(a>21.95&&b>5.4)return b>9.75&&b<10.2&&a<22.2?upper:false
 return upper
}
function cafe(a,b){
 if(a<20.95||a>windowWall-.44||b>rearWall-.2)return false
 if(a>25.82&&b<4.55){
  if(a<26.3)return b>1.84&&b<3.44?base:false
  return false
 }
 if(b<slant(a)+.2)return false
 if(a<23.55&&b>8)return false
 if(cafeItems.some(o=>inside(a,b,o,.16)))return false
 return base
}
// 外へ開いた六枚の扉板 [a0,a1,b0,b1]。
export const leaves=[[8.6,9.55,1.68,1.88],[8.6,9.55,3.59,3.79],[.90,1.07,-.47,.52],[3.0,3.17,-.47,.52],[26.12,27.05,1.5,1.7],[26.12,27.05,3.58,3.78]]
// 玄関の庇の下。元の通行格子では壁際と柱間が塞がるため、実際の開口だけを開ける。
function porch(a,b,ground){
 const wall=slant(a,0)
 if(a>8.541&&a<26.06){
  if(b>wall-.2)return a>25.45&&b<4.2?undefined:false
  if(b<1.2){
   if(a<11.05)return b<-.02?undefined:false
   if(pillars.some(([l,r])=>a>l-.16&&a<r+.16))return b<-.02?undefined:false
  }
  if(a<8.82)return b>2.02&&b<3.62?ground:false
  return ground
 }
}
export function floorAt(a,b,eye,ground=0){
 if(a<-.1||a>29.8||b<-.75||b>19.2)return
 const feet=eye-1.67
 if(leaves.some(o=>inside(a,b,o,.13)))return false
 if(b<=.42){
  if(a>.985&&a<3.085)return a>1.2&&a<2.87?ground:b<-.02?undefined:false
  if(a>10.9&&a<27.9)return pillars.some(([l,r])=>a>l-.16&&a<r+.16)?(b<-.02?undefined:false):ground
  return b<0||a>29?undefined:false
 }
 // 食堂側の外の角は、正面と側面の両方へ抜ける。
 if(a>=26.06&&b<4.19){
  if(a>28.95)return b>1.0?ground:undefined
  if(b>4.0||a>27.9&&b<1.2)return false
  return a<26.3&&(b<1.84||b>3.44)?false:ground
 }
 if(a>8.541&&a<26.06&&b<slant(a,0)+.02)return a>25.84&&b>1.84&&b<3.44?base:porch(a,b,ground)
 if(a>29||b>19.13)return
 // 上下階は目の高さで選ぶ。階段は上端で両方がつながる。
 if(a>=edge){
  if(feet>1.7)return deck(a,b)
  return a>20.95?cafe(a,b):hall(a,b)
 }
 return hall(a,b)
}
