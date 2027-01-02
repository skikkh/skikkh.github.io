// 円形の広場の南東、芝の土手の端から黒い棟の角までの黒い塀と、折り畳みの門。
// 協会の360度実写 339-2・3、340-1・2 と、大阪市の2025年の空中写真から。塀の高さと支柱の間隔は339の立ち位置を解いて測り、誤差は0.2m前後。
// 写真の門は閉じている。広場へ歩いて入れるよう、塀の側へ畳んだ形で置く。畳んだ時の位置と幅は推定。
import {local} from './arena-back-plan.js'
const K=Math.hypot(.8328,.5535)
const from=[-690.4,-375.1],to=[-697.08,-365.54],corner=[-700.2,-361.1]
const wide=Math.hypot(to[0]-from[0],to[1]-from[1]),e=[(to[0]-from[0])/wide,(to[1]-from[1])/wide]
// s は塀に沿う距離、d は広場の側が正。
const spot=(s,d=0)=>[from[0]+e[0]*s-e[1]*d,from[1]+e[1]*s+e[0]*d]
const at=(s,h,d=0)=>{const [x,z]=spot(s,d),[u,v]=local(x,z);return [u/K,h,v/K]}
const cloth=0x1c1d20,post=0x26282c,pipe=0x8d9299,foot=0x3c5a4c
// 340-1。塀は土手の裾の外側へ約4.6m続き、斜面の後ろに見える。
const start=-4.6
const posts=[-4.54,-3.0,-1.3,.6,2.72,4.95,7.18,9.36,wide-.06],low=.14,top=2.08
const pairs=6,pitch=.31,deep=.46,leaf=1.98
export function arenaFence(kit,near){
  const n=near?8:5
  const both=(a,b,l,t)=>{const [s,d]=a,[S,D]=b;kit.quad('paint',at(s,l,d),at(S,l,D),at(S,t,D),at(s,t,d),cloth);kit.quad('paint',at(S,l,D),at(s,l,d),at(s,t,d),at(S,t,D),cloth)}
  both([start,0],[wide,0],low,top)
  kit.pipe('paint',at(start,top),at(wide,top),.018,post,n)
  for(const s of posts){
    kit.pipe('paint',at(s,0,.035),at(s,top+.03,.035),.024,post,n)
    if(near)kit.pipe('paint',at(s,.004,-.16),at(s,.004,.2),.03,foot,5)
  }
  // 門の付け根の太い柱と、低い灰色の控え。
  kit.pipe('paint',at(wide+.05,0),at(wide+.05,top+.08),.05,post,n)
  kit.pipe('paint',at(wide-.16,0,.11),at(wide-.16,1.02,.11),.028,pipe,n)
  // 棟の角の受け柱。
  const end=Math.hypot(corner[0]-from[0],corner[1]-from[1])-.12
  kit.pipe('paint',at(end,0),at(end,top+.08),.03,pipe,n)
  // 六組の折り戸。灰色の枠に黒い幕。
  const fold=i=>[wide+.12+i*pitch/2,(i%2?1:-1)*deep/2]
  for(let i=0;i<pairs*2;i++){
    const a=fold(i),b=fold(i+1)
    both(a,b,.13,leaf)
    for(const h of near?[.13,leaf]:[leaf])kit.pipe('paint',at(a[0],h,a[1]),at(b[0],h,b[1]),.016,pipe,5)
  }
  for(let i=0;i<=pairs*2;i++){const [s,d]=fold(i);kit.pipe('paint',at(s,.05,d),at(s,leaf+.02,d),.02,i%2?pipe:post,n)}
}
export const fenceBlocks=[{points:[spot(start),to],h:2.1},{points:[spot(wide+.1,-.23),spot(wide+.1,.23),spot(wide+.12+pairs*pitch,.23),spot(wide+.12+pairs*pitch,-.23)],h:2}]
