// S02 チリ館の寸法。a は正面に沿って客から見て右、c は外向き、y は会場の高さ。
// CONSTRUCTO PL-002（1.8m格子）を600dpiで読み、扉四辺を既存建物38の開口と照合（差5cm以内）。
// 図面は建物が左右反転。中央の架構の傾きは反転させず、完成写真の消失点と両脇の通路幅に合わせた。
const X=-167.85186,Z=-89.5786,NX=.2846072,NZ=-.9586442
export const frame={x:X,z:Z,nx:NX,nz:NZ}
export const world=(a,y,c)=>[X+NZ*a+NX*c,y,Z-NX*a+NZ*c]
export const room=(x,z)=>{const u=x-X,v=z-Z;return [u*NZ-v*NX,u*NX+v*NZ]}

export const ground=.1,deck=.3
export const hall={left:.9,right:11.72,rear:-20.14,front:-2.1,screen:-4.36,plinth:1.2,top:4.4,ceiling:6.35}
export const doors=[[4.91,7.38],[7.61,10.08]],lintel=3.17
// 架構の軸。九つの架構を1.5m間隔、柱脚の芯々4.456m。床版は架構の前後へ張り出す。
export const axis={a:5.959,c:-5.383,sa:.08643,sc:-.99626}
// 床版の前端と投影の始まりは公式VRの原寸から解き、完成写真の幅の比でも確かめた。
export const slab={s0:-.91,s1:12.56,t:2.64}
export const pv=(s,t,y)=>[axis.a+axis.sa*s-axis.sc*t,deck+y,axis.c+axis.sc*s+axis.sa*t]
export const along=(a,c)=>{const u=a-axis.a,v=c-axis.c;return [u*axis.sa+v*axis.sc,-u*axis.sc+v*axis.sa]}
// 灰色の床から木の床へ上がる斜面。左は完成写真の複比、右は正面写真の奥行比からの推定。
export const ramps={left:[.62,2.82],right:[3.2,5.4]}
const clamp=x=>Math.max(0,Math.min(1,x))
export function surface(a,c){
  const [s,t]=along(a,c)
  if(Math.abs(t)<=slab.t)return s>slab.s0?deck:ground
  const [from,to]=t<0?ramps.left:ramps.right
  return ground+(deck-ground)*clamp((s-from)/(to-from))
}
// 下段の織物は右脇の全八間、左脇は正面側の三間。左奥の五間は柱の間を通れる。
export const lowerBays={left:3,right:8}
// 展示ケース三台、縦長の案内画面、画面台。公式VRの内側の場面（110秒）を柱の足元で解いた位置（誤差0.2度）。
export const showcase={at:[6.8,8.34,9.87],t:1.64,depth:.7,wide:.98}
export const tablet={s:4.66,t:1.55}
export const monitor={s:4.2,t:-1.5}
export const bleacher={s0:.95,s1:3.8,half:1.6}
// 前室の什器（公式VR）。屋台は正面の左下角と、客から見て右・奥の向き。
export const cart={at:[10.72,-3.72],u:[-.344,.939],w:[.939,.344],wide:1.05,deep:.58}
export const totem={at:[11.3,-4.18]}
export const strips={left:[-4.575,.95,3.05],right:[-5.03,8.95,11.65],upper:3.07}
const inside=(x,a,b)=>x>=a&&x<=b
function furniture(a,c){
  const [s,t]=along(a,c)
  // 正面の標識と階段席、床版の段差。床版へは左奥の柱の間だけから入る。
  if(inside(s,slab.s0-.24,bleacher.s1+.24)&&Math.abs(t)<slab.t+.2)return true
  if(inside(s,-.3,12.3)&&inside(t,1.72,2.86))return true
  if(inside(s,-.3,lowerBays.left*1.5+.28)&&inside(-t,1.72,2.86))return true
  if(inside(s,4.2,12.34)&&inside(-t,1.72,2.5)){
    const k=Math.round(s/1.5)*1.5
    if(Math.abs(s-k)<.29)return true
  }
  if(inside(s,showcase.at[0]-showcase.wide*.5-.22,showcase.at[2]+showcase.wide*.5+.22)&&inside(t,showcase.t-showcase.depth*.5-.24,2.3))return true
  if(Math.hypot(s-tablet.s,(t-tablet.t)*.8)<.48||Math.hypot(s-monitor.s,(t-monitor.t)*.7)<.5)return true
  // 左前の赤い帯。壁寄りの倉庫前を閉じる。
  if(a<1.62&&c> -4.72)return true
  // 右前の屋台と案内画面。
  if(a>10.14&&c> -4.5)return true
  return false
}
// 会場側の足元は terrainMap.ground、扉の見込みから内側は館の床。行列の仕切り（c=1.425）は越えない。
export function hallFloor(outside=()=>0){
  return (x,z,eye)=>{
    if(x< -188||x> -165||z< -96||z> -66)return undefined
    const [a,c]=room(x,z)
    if(a<.3||a>12.3||c>1||c<hall.rear-.1)return undefined
    if(Number.isFinite(eye)&&Math.abs(eye-1.67-.2)>1.2)return undefined
    if(c>.24){
      // 入口前と、出口から右へ抜ける帯だけを専用に扱う。
      if(inside(a,5.12,6.55)||inside(a,7.86,11.32))return outside(x,z)
      return undefined
    }
    if(c>hall.front-.3){
      if(inside(a,doors[0][0]+.27,doors[0][1]-.27))return c>-.05?mixed(outside(x,z),c):ground
      // 出口の左半分は写真で閉じた扉。
      if(inside(a,8.98,doors[1][1]-.27))return c>-.05?mixed(outside(x,z),c):ground
      if(c>0&&inside(a,7.86,11.32))return outside(x,z)
      return c>0?undefined:false
    }
    if(a<hall.left+.27||a>hall.right-.27||c<hall.rear+.27)return false
    return furniture(a,c)?false:surface(a,c)
  }
}
const mixed=(y,c)=>y+(ground-y)*clamp((.24-c)/.29)
