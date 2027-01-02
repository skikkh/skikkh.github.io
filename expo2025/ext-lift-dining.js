// 進歩の広場の昇降口（エスカレーター）の北の壁に沿う木の長椅子3台。360度実写 868-2（会期後）から位置を解いた。
// 昇降口の下の傘と卓は、区域Fの ext-f-plaza-dining.js が置く。ここには足さない。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
const deg=Math.PI/180,X=-272,Z=75
export const liftBenches=[[-274.257,75.759,-16.3],[-272.539,75.257,-16.3],[-270.821,74.755,-16.3]]
export const liftBlocks=liftBenches.map(([x,z,a])=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return {points:[[-.89,-.2],[.89,-.2],[.89,.2],[-.89,.2],[-.89,-.2]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c]),h:.44}})
export function liftDining(scene,light,ground){
  const set=workbench(scene,light,'昇降口の壁ぎわの長椅子',X,Z,5,ground).end()
  benchRows(set.group,light,liftBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'昇降口の壁ぎわ・木の長椅子',auto:true,open:true})
  return set
}
