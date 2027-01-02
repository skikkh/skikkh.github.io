// E4ゲートの前のバス区画に並ぶ充電器5台と、橙の防護柵、足元の台。
// 位置は大阪市の2025年の空中写真 51357371（誤差0.5m前後）、形は協会の360度実写 149-1（元の細かさ。左の3台が写る）。
// 149の立ち位置から見た方位は、3台とも空中写真の位置と4度以内で合う。高さ1.84mは、その距離から出した。
// 残りの2台は木の球の陰で写らず、同じ形にしてある。機器の銘板の字は読めないので置かない。
// 白は空中写真と149番、橙の防護柵も空中写真（枠の先端の橙の点）と149番の両方に写る。
import * as T from './lib/three.module.min.js'
import {parts} from './ext-j-yard.js'

export const chargers=[[487,76.05],[493.4,74.75],[500,73.5],[506.5,72.25],[512.9,71]]
// 列の向き。局所座標は u=列に沿って東、v=手前（道路側、北）から奥（枠の側、南）。
export const heading=Math.atan2(71-76.05,512.9-487)
const at=(x,z,u,v)=>{const c=Math.cos(heading),s=Math.sin(heading);return [x+u*c-v*s,z+u*s+v*c]}
export const chargerBlocks=chargers.flatMap(([x,z])=>[
 {points:[[-.55,-.65],[.55,-.65],[.55,.65],[-.55,.65],[-.55,-.65]].map(q=>at(x,z,...q)),h:1.84},
 {points:[[-.42,1.45],[.42,1.45]].map(q=>at(x,z,...q)),h:.75}])

export function busChargers(scene,light){
 const s=parts(),{frame,box,tube,quad}=s
 const white=[.8,.8,.8],shade=[.6,.605,.612],plinth=[.52,.525,.533],line=[.3,.302,.31],coal=[.1,.1,.106],orange=[.80,.36,.10]
 for(const [x,z]of chargers){
  const f=frame(x,z,heading),W=.3,D=.45
  box(f,-.55,.55,0,.14,-.65,.65,plinth)                       // コンクリートの台
  box(f,-W+.02,W-.02,.14,.24,-D+.02,D-.02,shade)              // 灰色の幅木
  box(f,-W,W,.24,1.84,-D,D,white)                             // 箱
  box(f,-W-.012,W+.012,1.81,1.845,-D-.012,D+.012,white)       // 天板の出
  // 扉の切れ目。道路側の面の下から0.3mの横の線と右の縦の線、側面の縦の線と取っ手。
  box(f,-W,W,.505,.515,-D-.003,-D,line);box(f,W-.03,W-.022,.52,1.8,-D-.003,-D,line)
  for(const q of [-1,1]){
   const u=q*W,o=q*(W+.003),a=Math.min(u,o),b=Math.max(u,o)
   box(f,a,b,.27,1.8,-.31,-.302,line);box(f,a,b,.27,1.8,.33,.338,line)
   const h=q*(W+.02);box(f,Math.min(u,h),Math.max(u,h),1,1.12,.26,.29,coal)
  }
  // 充電の線。側面の上から出て台の脇まで垂れ、差し込み口へ戻る（車が居ない時の掛け方は写真に無く推定）。
  for(const q of [-1,1]){
   const u=q*(W+.045),P=[[1.62,-.2],[1.2,-.21],[.75,-.17],[.42,-.05],[.36,.05],[.45,.13],[.8,.17],[1.18,.17]]
   box(f,Math.min(q*W,q*(W+.07)),Math.max(q*W,q*(W+.07)),1.58,1.68,-.24,-.16,coal)
   for(let i=1;i<P.length;i++)tube(f(u,P[i-1][0],P[i-1][1]),f(u,P[i][0],P[i][1]),.018,coal,6)
   box(f,Math.min(q*W,q*(W+.08)),Math.max(q*W,q*(W+.08)),1.14,1.32,.13,.21,coal)
  }
  // 橙の防護柵。逆U字の管1本。
  const r=.12,g=[[-.42,0],[-.42,.75-r]];for(let i=1;i<=4;i++){const t=i*Math.PI/8;g.push([-.42+r-r*Math.cos(t),.75-r+r*Math.sin(t)])}
  const all=[...g,...g.slice().reverse().map(([u,y])=>[-u,y])]
  for(let i=1;i<all.length;i++)tube(f(all[i-1][0],all[i-1][1],1.45),f(all[i][0],all[i][1],1.45),.038,orange,8)
 }
 const m=s.mesh(light,'E4ゲートの前の充電器');scene.add(m);return m
}
