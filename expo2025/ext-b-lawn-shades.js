// 芝の広場の西の黒い塀の手前に立つ、片持ちの白い角傘3張。形は共通の手本（P03）。
// 協会の360度実写 962-3 で、布の中心の方位と見かけの幅から距離を出した（誤差1〜1.5m）。布の角が左右を向き、右の1張の支柱は塀より手前に見える。
// 大阪市の2025年の空中写真には写っていないので、置かれていた時期は未確認。
import * as T from './lib/three.module.min.js'
import {sideParasols} from './ext-common-p-parasol.js'
const EYE=[-377,-211.25],REACH=1.5
// 布の中心。中央の1張だけは、手前に時計台があるので支柱を布の奥に置く。
export const lawnCloths=[[-386.3,-223.7],[-379.6,-221.95],[-370.2,-224.5]]
export const lawnShades=lawnCloths.map(([x,z],i)=>{
 const t=Math.atan2(z-EYE[1],x-EYE[0])+(i===1?Math.PI:0)
 return [x-Math.cos(t)*REACH*Math.SQRT2,z-Math.sin(t)*REACH*Math.SQRT2,t-Math.PI/4]
})
export const lawnShadeBlocks=lawnShades.map(([x,z,t])=>{const c=Math.cos(t),s=Math.sin(t),r=.5;return {points:[[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c]),h:.3}})
export function lawnShade(scene,light,ground){
 const g=new T.Group(),X=-380,Z=-229;g.name='芝の広場の傘';g.position.set(X,0,Z);scene.add(g)
 sideParasols(g,light,lawnShades.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a,[2]]),'芝の広場・片持ちの白い傘')
 return {update(p){g.visible=Math.hypot(p.x-X,p.z-Z,p.y)<230}}
}
