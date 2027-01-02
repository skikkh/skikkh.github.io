// オランダ館の南の広場（X -299〜-277、Z 47〜53）の植え込みの縁の長椅子3台。
// この広場の傘と卓は、区域Fの ext-f-plaza-dining.js が置く。ここには足さない。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
const deg=Math.PI/180,X=-290.5,Z=49
// 館の部品（点群と写真）にあった場所を、共通の型で描く。[X,Z,向き（度）]
export const dutchBenches=[[-291.61,47.86,-3],[-289.46,47.63,-6.9],[-290.65,52.19,-13.8]]
export const dutchBlocks=[]
export function dutchSquare(scene,light,ground){
  const set=workbench(scene,light,'オランダ館の南の広場の長椅子',X,Z,5,ground).end()
  benchRows(set.group,light,dutchBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'オランダ館の南・木の長椅子',auto:true,open:true})
  return set
}
