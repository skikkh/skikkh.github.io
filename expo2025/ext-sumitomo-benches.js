// 住友館の前の植え床の東から南の縁に沿う木の長椅子4台。協会の360度実写 157-4（会期後）の座面の角と脚の足元から解いた。
// 撮影位置は、東ゲートの広場の長椅子（ext-east-plaza-seats.js）を解いた時の値。4台目は草に半分隠れ、位置は概算。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
const deg=Math.PI/180,X=454,Z=-20
export const sumitomoBenches=[[455.13,-20.99,77.4],[454.72,-23.90,77.4],[454.81,-18.14,107.7],[452.45,-15.00,-26.2]]
export const sumitomoBenchBlocks=sumitomoBenches.map(([x,z,a])=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return {points:[[-.89,-.2],[.89,-.2],[.89,.2],[-.89,.2],[-.89,-.2]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c]),h:.44}})
export function sumitomoSeats(scene,light,ground){
  const set=workbench(scene,light,'住友館の前の長椅子',X,Z,7,ground).end()
  benchRows(set.group,light,sumitomoBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'C',sunned,ground(x,z)]),{name:'住友館の前・木の長椅子',auto:true,open:true})
  return set
}
