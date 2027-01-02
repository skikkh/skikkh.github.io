// 英国館の入口の前庭の、灰色の片持ちの傘2張。
// 支柱の位置は来場者の写真4枚（2025年6月20日、7月16日、8月6日、8月30日）を一度に解いた値（誤差約0.5m）。布の向きは8月30日の姿。片持ちなので、日によって布の向きが違う。
// 東の庭の5張は、布の場所しか分からず支柱が決まらないので置いていない。
import {workbench} from './facility-kit.js'
import {swingParasols} from './ext-common-p-parasol.js'
const X=-181.1,Z=118.6,R=Math.PI/180
// [支柱のx, z, 布の向き（度）, 重しの向き（度）]
export const ukShades=[[-182.09,118.15,100,0],[-180.18,118.95,52,0]]
export const ukShadeBlocks=ukShades.map(([x,z])=>({points:[[-.62,-.45],[.62,-.45],[.62,.45],[-.62,.45],[-.62,-.45]].map(([u,v])=>[x+u,z+v]),h:.3}))
export function ukShadeSet(scene,light,ground){
  const set=workbench(scene,light,'英国館の前庭の灰色の傘',X,Z,6,ground).end()
  swingParasols(set.group,light,ukShades.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*R]),ukShades.map(q=>q[3]*R),'英国館の前庭・灰色の傘')
  return set
}
