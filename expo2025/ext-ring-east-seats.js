// 東ゲートの内側、大屋根リングのすぐ外の植え込みの間（X 333〜340、Z -97〜-88）の白い傘1張と木の長椅子5台。
// 協会の360度実写 684-0 から。撮影位置は、684-1・684-2 に写るリングの柱7本の足元で解いた。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
import {parasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180,X=337,Z=-93
// [X,Z,布と重しの向き（度）,高さの倍率]。黒い柱が中央に立つ型。
export const ringEastShade=[337.87,-93.78,87,.975]
// [X,Z,長手の角度（度）]。最後の1台は左の端しか見えず、草に隠れた側の角度は未確認。
export const ringEastBenches=[[334.18,-96.40,49.8],[334.28,-89.55,165.5],[337.22,-95.23,166.9],[338.95,-95.67,162],[336.27,-88.88,75.7]]
const box=(x,z,a,u,v,h)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return {points:[[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c]),h}}
export const ringEastBlocks=[box(ringEastShade[0],ringEastShade[1],ringEastShade[2],.56,.56,.4),...ringEastBenches.map(([x,z,a])=>box(x,z,a,.89,.2,.44))]
export function ringEastSeats(scene,light,ground){
  const set=workbench(scene,light,'東ゲートの内側の植え込みの傘と長椅子',X,Z,9,ground).end(),[x,z,a,h]=ringEastShade
  parasols(set.group,light,'mid',[[x-X,ground(x,z),z-Z,a*deg,1,h]],'東ゲートの内側・支柱が中央の傘')
  benchRows(set.group,light,ringEastBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'東ゲートの内側の長椅子',auto:true,open:true})
  return set
}
