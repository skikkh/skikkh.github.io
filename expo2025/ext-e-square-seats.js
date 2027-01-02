// 東の広場、大阪ヘルスケアパビリオンの前の植え込みの縁に沿って並ぶ木の長椅子4台（X 345〜355、Z -137〜-133）。
// 協会の360度実写 145-2・146 の2方向から、傘2張の支柱と一緒に位置と向きを解いた。いちばん西の1台は145-2だけで決めた。形と色は共通部品のまま。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
const deg=Math.PI/180,X=350,Z=-135
// [X,Z,長手の角度（度）]
export const squareBenches=[[354.11,-134.10,129.5],[351.55,-135.57,56.7],[348.33,-136.38,167.3],[345.85,-135.60,160]]
const box=([x,z,a])=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return {points:[[-.89,-.2],[.89,-.2],[.89,.2],[-.89,.2],[-.89,-.2]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c]),h:.44}}
export const squareBenchBlocks=squareBenches.map(box)
export function squareSeats(scene,light,ground){
  const set=workbench(scene,light,'東の広場の植え込みの長椅子',X,Z,8,ground).end()
  benchRows(set.group,light,squareBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'東の広場の植え込みの長椅子',auto:true,open:true})
}
