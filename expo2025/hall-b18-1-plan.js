// らぽっぽファーム（18-1）の配置と歩行判定。u は北（注文口の側）、v は東。event-walls.js の farmCafe と同じ軸。
// 机と長椅子の位置は、公式記事の全景写真の撮影位置を既存の柱・外壁・花壇から逆算して測った（横の残差 7px、奥行きは棚と柵で補正）。
const DX=.08318684,DZ=-.99653397,X0=-32.331,Z0=-156.347
export const local=(x,z)=>[DX*(x-X0)+DZ*(z-Z0),DX*(z-Z0)-DZ*(x-X0)]
export const place=(u,y,v)=>[X0+DX*u-DZ*v,y,Z0+DZ*u+DX*v]
// 既存の床の高さ。板張りは既存の面のすぐ上に重ねる。
export const F=.28,TREAD=.11,NORTH=.13,SKIN=.008
// 既存の柱（中心）
export const posts=[[-5.12,-7.47],[-1.69,-7.47],[1.8,-7.46],[-5.12,-2.77],[-3.35,-2.77],[-.06,-2.77],[1.79,-2.77],[-5.12,.97],[-3.35,.97],[-.06,.97],[1.79,.97],[-5.13,5.7],[-1.7,5.7],[1.78,5.7]]
// 天幕。[南端, 北端, 西端, 東端, 西端の下面の高さ, 東端の下面の高さ]
export const canopies=[[-5.05,-1.75,-7.39,-2.86,2.58,2.78],[-1.62,1.73,-7.39,-2.86,2.58,2.78],[-5.05,-3.41,-2.68,.88,2.78,2.62],[.01,1.72,-2.68,.88,2.78,2.62],[-5.06,-1.77,1.06,5.61,2.82,2.62],[-1.64,1.71,1.06,5.61,2.82,2.62]]
// 中央の吹抜け。いちごの棚と鉄かごの栽培箱を手すりで囲む。
export const pit={s:-3.35,n:-.06,w:-2.77,e:.97}
// 机 [u, v, 長さ, 長手が東西なら0・南北なら1]
export const tables=[],benches=[]
const table=(u,v,l,a,sides=[-1,1],gap=.56)=>{
  tables.push([u,v,l,a])
  for(const s of sides)benches.push(a?[u,v+s*gap,l,a]:[u+s*gap,v,l,a])
}
for(const u of [-4.2,-2.28,-.36,1.42])table(u,1.85,1.5,0)
for(const u of [-4.2,-2.28,-.36,1.42])table(u,-3.7,1.5,0)
for(const u of [-4.2,-2.38,-.46,1.42])table(u,-6.58,1.5,0)
for(const u of [-4.36,.98])for(const v of [-1.84,.02])table(u,v,1.5,1,[-1,1],.6)
// 東の花壇沿いは西側だけ、正面の花壇沿いは北側だけに長椅子。
for(let i=0;i<4;i++)table(-4.26+1.86*i,4.3,1.8,1,[-1],.53)
for(let i=0;i<5;i++)table(-7.42,-4.05+1.54*i,1.5,0,[1],.53)
// 置き物。[u, v, 半幅u, 半幅v]
export const board={u:-5.84,v:-7.16,turn:.42}
export const easel={u:-8.2,v:-5.86}
export const ropes=[[3.0,-1.05],[3.0,.72],[3.0,2.5]]
export const exits=[[-7.62,-7.2],[-7.72,-5.62]]
export const bins=[[3.72,-7.12],[3.72,-6.62],[3.74,-6.17]]
export const rack=[3.72,-5.52]
const things=[
  [board.u,board.v,.2,.36],[easel.u,easel.v,.26,.34],
  ...exits.map(([u,v])=>[u,v,.13,.13]),...bins.map(([u,v])=>[u,v,.24,.22]),[rack[0],rack[1],.26,.34],
  // 開いたままの厨房の扉
  [3.74,-3.5,.44,.06]
]
const blocks=[
  ...tables.map(([u,v,l,a])=>a?[u,v,l/2,.3]:[u,v,.3,l/2]),
  ...benches.map(([u,v,l,a])=>a?[u,v,l/2,.15]:[u,v,.15,l/2]),
  ...things,...posts.map(([u,v])=>[u,v,.09,.1])
]
// 仕切りの帯。人は帯をくぐらない。
const belt=[ropes[0],ropes[2]]
const BODY=.15
const inside=(u,v,a,b,c,d)=>u>=a&&u<=b&&v>=c&&v<=d
// 斜めの柵。南端 (-7.75,3.76)、北端 (-5.28,5.63)。板床は西側だけ。
const rail=[[-7.75,3.76],[-5.28,5.63]],slope=(rail[1][1]-rail[0][1])/(rail[1][0]-rail[0][0])
const fence=u=>rail[0][1]+(u-rail[0][0])*slope
// スロープ。既存の面 u-2.35 → 1.84 で 0 → .28。
export const RAMP=[-2.35,1.84]
const ramp=u=>Math.max(0,Math.min(F,(u-RAMP[0])*F/(RAMP[1]-RAMP[0])))
// 人が立てる床の高さ。false は壁や家具、undefined は店の外。
export function floorAt(u,v,feet,ground=0){
  if(u<-9.8||u>8.95||v<-8.8||v>8.05||feet>1.5||feet<-1)return
  // 厨房の入る容器は、奥まで足元の全体を止める。その東側だけが会場の通路へ下りる段。
  if(u>4.18){
    if(v>-7.95&&v<6.55)return false
    if(v<6.55||v>7.46)return u<4.95?false:undefined
    if(u<=4.612)return NORTH
    return u<6.2?ground:undefined
  }
  // スロープ
  if(v>5.62&&u<1.84){
    if(u>RAMP[0]&&v<7.8)return v>5.98&&v<7.5?ramp(u):false
    if(u>-3.7&&u<=RAMP[0]&&v>5.95&&v<7.55)return ground
    if(u>RAMP[0])return
    // 斜めの柵の外は会場の地面。
    if(v>fence(Math.min(u,-5.28))+.3)return
    return u>-5.3&&v<5.85?false:undefined
  }
  // 南西の出口の段と、その外
  if(u<-7.78){
    if(v>-5.5||v<-7.2){
      // 花壇と段の手すりの中へは入れない。
      if(inside(u,v,-8.72,-7.78,-8.8,4.9))return v>3.55&&v>fence(-7.75)+.16?undefined:false
      return
    }
    if(u<-8.652)return u>-9.75?ground:undefined
    if(inside(u,v,easel.u-.26-BODY,easel.u+.3+BODY,easel.v-.34-BODY,easel.v+.6))return false
    for(const [a,b] of exits)if(Math.hypot(u-a,v-b)<.26)return false
    return TREAD
  }
  // 板張りの上
  if(v<-7.36)return v>-8.7?false:undefined
  // 注文口の棚の前。外壁の幕の先だけ、北東の段へ抜けられる。
  if(u>3.68)return v>6.5&&v<7.5||v>4.5&&v<=6.5&&u<3.78?F:false
  if(v>5.62)return v<7.5&&(u>2.03||v>5.98)?F:false
  if(u<-5.2){
    // 正面の花壇の裏の通路。東の端は斜めの柵で終わる。
    const d=fence(u)-v
    if(d<.2)return d>-.2?false:undefined
  }else if(v>4.45&&u<1.95)return false
  if(inside(u,v,pit.s-.2,pit.n+.2,pit.w-.2,pit.e+.2))return false
  if(Math.abs(u-ropes[0][0])<.14&&v>belt[0][1]-.18&&v<belt[1][1]+.18)return false
  for(const [a,b,c,d] of blocks)if(Math.abs(u-a)<c+BODY&&Math.abs(v-b)<d+BODY)return false
  return F
}
export function floor(x,z,eye,ground){
  const dx=x-X0,dz=z-Z0
  if(dx*dx+dz*dz>175)return
  const [u,v]=local(x,z)
  return floorAt(u,v,eye-1.67,ground?ground(x,z)||0:0)
}
