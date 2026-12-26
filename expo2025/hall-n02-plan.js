// リングサイドマーケットプレイス東 E46。C-105〜C-108 の4店の平面と歩行。
// u は棟に沿って東、v は広場側、高さは会場の Y。単位は m。market-bays.js の店先と同じ原点を使う。
// 境壁は協会「営業参加店舗資料集」4頁の柱間 9.0/10.8/16.2/13.5m を、既設の戸と方立に合わせた位置。
export const C=.95794036,S=.28696737,X=182.858,Z=-305.846
export const world=(u,y,v)=>[X+C*u-S*v,y,Z+S*u+C*v]
export const local=(x,z)=>[C*(x-X)+S*(z-Z),C*(z-Z)-S*(x-X)]
export const F=.018,CEIL=3.93
// 担当の西端、4店の境、東端（既設サイゴン屋台の壁の手前）。
export const WEST=4.4,P1=13.555,P2=24.3,P3=40.52,EAST=54.22
export const LOW=4.597,TOP=13.69,CORNER=31.32,BACK=-14.15
export const front=u=>u<CORNER?LOW:TOP
export const stores=[
  {id:'C-105',name:'大阪ハラルムガルEXPO2025店',l:WEST+.1,r:P1-.06,front:LOW,door:9.3},
  {id:'C-106',name:'PAULANER IMBISS',l:P1+.06,r:P2-.06,front:LOW,door:17.81},
  {id:'C-107',name:'SOFRA produced by Mrs.Istanbul',l:P2+.06,r:P3-.06,front:LOW,door:26.27},
  {id:'C-108',name:'景福宮',l:P3+.06,r:EAST-.06,front:TOP,door:46.9}
]
export const at=u=>u<P1?0:u<P2?1:u<P3?2:3
// 戸の中心とガラス面。C-107 だけ L 字の両面に戸がある。
export const doors=[[9.3,LOW,0],[17.81,LOW,1],[26.27,LOW,2],[35.95,TOP,2],[46.9,TOP,3]]
export const HALF=.96
// 平面図の鉄骨柱。C-105 の2本は白い箱、C-108 の1本は注文台の角柱に包む。
export const posts=[
  [11.59,-4.47,.26,0],[6.86,-4.6,.22,0],
  [15.32,-4.47,.15,1],[20.74,-4.47,.15,1],[22.51,-4.47,.15,1],
  [26.11,-4.47,.15,2],[31.6,-4.47,.15,2],[36.88,-4.47,.15,2],[38.68,-4.47,.15,2],[36.98,4.6,.15,2],[38.68,4.6,.15,2],
  [42.33,4.6,.15,3],[44.1,4.6,.15,3],[42.33,-4.47,.15,3],[44.1,-4.47,.15,3],[49.52,4.6,.24,3]
]
// 卓。中心 u,v、幅 u、奥行 v、椅子を置く辺と一辺の脚数。描画と歩行の両方で使う。
const T=(u,v,w,d,sides,n=2)=>({u,v,w,d,sides,n})
export const tables=[
  // C-105 西の区画、仕切りに沿う列、東の壁側。
  [...[3.12,1.36,-.4,-2.16].map(v=>T(5.28,v,1.2,.7,'NS')),
   ...[1.98,.56,-.86,-2.28].map(v=>T(8.07,v,.68,1.18,'E')),
   ...[2.95,1.3,-.35,-2].map(v=>T(12.13,v,.76,1.18,'EW'))],
  // C-106 赤い壁とれんがの壁に直交する列、その内側の列。
  [...[3.2,1.32,-.56,-2.44].map(v=>T(14.42,v,1.3,.76,'NS')),
   ...[.86,-1.42].map(v=>T(16.06,v,.74,1.24,'EW')),
   ...[3.2,1.32,-.56,-2.44].map(v=>T(23.44,v,1.36,.76,'NS')),
   ...[2.5,.7,-1.1,-2.9].map(v=>T(21.42,v,.76,1.24,'EW'))],
  // C-107 店内写真が無いため、平面図の区画と戸だけに合わせた仮の配置。
  [...[11.9,10,8.1,6.2].map(v=>T(32.95,v,1.3,.76,'NS')),
   ...[11.9,10,8.1,6.2].map(v=>T(39.1,v,1.3,.76,'NS')),
   ...[2.5,.5,-1.5].map(v=>T(29.6,v,.76,1.24,'EW')),
   ...[2.5,.5,-1.5].map(v=>T(33.2,v,.76,1.24,'EW')),
   ...[2.1,.2,-1.7].map(v=>T(39.1,v,1.3,.76,'NS'))],
  // C-108 西の壁側の二列、注文台の奥、窓際、低い仕切りの奥。
  [...[12.2,10.42,8.64,6.86,2.72,.94,-.84,-2.62].flatMap(v=>[T(41.98,v,1.4,.76,'NS'),T(44.12,v,1.4,.76,'NS')]),
   ...[2.62,.84,-.94,-2.72].map(v=>T(52.2,v,1.4,.76,'NS')),
   ...[50.5,52.3].map(u=>T(u,12.02,1.2,.7,'N')),
   T(42.1,-6.6,1.4,.76,'NS')]
]
const REACH=.43
export const spread=t=>[t.u-t.w/2-(t.sides.includes('W')?REACH:0),t.u+t.w/2+(t.sides.includes('E')?REACH:0),
  t.v-t.d/2-(t.sides.includes('N')?REACH:0),t.v+t.d/2+(t.sides.includes('S')?REACH:0)]
// 椅子の [u,v,向き]。向きは座る人が見る方向の角度（u 軸から v 軸へ）。
export function seats(t){
  const out=[],step=.6
  for(const s of t.sides)for(let i=0;i<t.n;i++){
    const k=(i-(t.n-1)/2)*step
    if(s==='E')out.push([t.u+t.w/2+.2,t.v+k,Math.PI])
    if(s==='W')out.push([t.u-t.w/2-.2,t.v+k,0])
    if(s==='S')out.push([t.u+k,t.v+t.d/2+.2,-Math.PI/2])
    if(s==='N')out.push([t.u+k,t.v-t.d/2-.2,Math.PI/2])
  }
  return out
}
// 注文台・厨房・仕切り・備品。[u0,u1,v0,v1]。来場者は入れない。
export const solids=[
  [[8.6,P1,-14.3,-5.2],[WEST,6.98,-14.3,-4.52],[6.9,8.7,-14.3,-6.9],[7.55,7.69,-3.5,2.7],[10.62,10.98,2.75,3.25],
   [10.72,10.8,-1.54,-1.46],[10.72,10.8,-2.84,-2.76]],
  [[P1,P2,-14.3,-6],[P1,14.72,-6.1,-3.88],[23.36,P2,-5.62,-4.86],[16.96,17.04,-5.04,-4.96],[16.96,17.04,-3.74,-3.66]],
  [[P2,P3,-14.3,-4.95]],
  [[49.55,EAST,4.5,11.06],[WEST,EAST,-14.3,-8.6],[40.5,43.62,-5.06,-4.9],[43.48,43.62,-7.7,-4.9],[49.4,EAST,-14.3,-4.42],
   [47.96,48.46,12.5,12.8],[48.62,49.06,3.42,3.62],[53.45,EAST,12.95,13.69],[49.7,52.6,13.1,13.69]]
]
const PAD=.17,EDGE=.26
const hits=(u,v,[a,b,c,d],p)=>u>a-p&&u<b+p&&v>c-p&&v<d+p
const ready=tables.map((list,i)=>[...list.map(spread),...solids[i],...posts.filter(p=>p[3]===i).map(([u,v,w])=>[u-w/2,u+w/2,v-w/2,v+w/2])])
// 店内の歩ける輪郭。C-107 は棟の角から奥が L 字に広がる。
function inside(i,u,v){
  const s=stores[i]
  if(u<s.l+EDGE||u>s.r-EDGE)return false
  if(i!==2)return true
  return v<LOW-.3||u>CORNER+EDGE+.06
}
// 会場の床高。false は壁・什器、undefined は担当の外。
export function access(x,z,eye=1.67){
  if(x<X+C*WEST-S*16-.5||x>X+C*EAST+S*15||z<Z-13||z>Z+31||eye>4.4)return
  const [u,v]=local(x,z)
  if(u<WEST||u>EAST||v<BACK-.15)return
  const f=front(u)
  if(v>f-.3){
    for(const [c,line] of doors)if(line===f){
      const d=Math.abs(u-c)
      if(d<.72&&v<=f+.3)return v>f+.05?0:F
      if(d<.8&&v>f+.3&&v<f+1.75)return 0
    }
    if(v<=f+.3)return false
    // 前へ出た棟の西面。広場の側から角の内へ抜けない。
    if(u>CORNER-.34&&u<CORNER&&v<TOP+.3)return false
    return
  }
  if(u>=CORNER&&u<CORNER+.3&&v>LOW-.3)return false
  const i=at(u)
  if(!inside(i,u,v))return false
  for(const r of ready[i])if(hits(u,v,r,PAD))return false
  return F
}
// どの店の中か。外と戸口の外側は -1。
export function roomAt(u,v){
  if(u<WEST||u>EAST||v<BACK||v>front(u)-.02)return -1
  return at(u)
}
