// クウェート館の南の白い片持ちの傘6張（待ち列に沿う4張と、植え床の北の縁の2張）と、中国館の前の2つの植え床のまわりの木の長椅子10台。
// 協会の360度実写 23-0・23-1・24-2・25-1・25-2・25-3（3地点）を、建物の角を基準に解いた。大阪市の2025年の空中写真は傘が置かれる前の撮影で、傘は写っていない。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
import {edgeParasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180,X=79,Z=101
// [支柱X,Z,支柱から布の中心への角度（度）]。重しは1本に2個、布の側（24-2・25-2の幅と23-1の足元で確認）。
export const kuwaitParasols=[[82.66,101.28,113.3],[85.1,102.31,103.4],[87.88,103.32,115.8],[90.58,104.24,111.7],[69.95,99.21,265.3],[65.54,97.58,314.0]]
// [X,Z,長手の角度（度）]。角材4本とU字の脚の型（23-1の脚と小口で確認）。写真とのずれは中央0.9画素、最大3.9画素。
export const kuwaitBenches=[[57.87,94.45,-20.6],[60.7,93.7,-15.9],[64.74,96.28,62.3],[66.51,98.7,61.8],[67.98,99.12,-28.3],[72.02,98.25,-2.9],[47.1,90.57,8.1],[50.05,91.3,-14.0],[52.51,90.82,-46.9],[53.49,95.95,-35.1]]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const kuwaitBlocks=kuwaitParasols.map(([x,z,a])=>({points:box(x+.25*Math.cos(a*deg),z+.25*Math.sin(a*deg),a,.31,.56),h:.4}))
export const kuwaitSeatBlocks=kuwaitBenches.map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44}))
export function kuwaitShades(scene,light,ground){
  const set=workbench(scene,light,'クウェート館の南の傘',X,Z,18,ground).end(),rows=kuwaitParasols.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg])
  edgeParasols(set.group,light,rows,rows,'クウェート館の南・白い傘','half')
  const yard=workbench(scene,light,'中国館の前の長椅子',59,95,15,ground).end()
  benchRows(yard.group,light,kuwaitBenches.map(([x,z,a])=>[x-59,z-95,a*deg,'K',sunned,ground(x,z)]),{name:'中国館の前・木の長椅子',auto:true,open:true})
  return set
}
