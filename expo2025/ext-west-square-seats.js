// 西側の広場（西ゲートの店の北、3つの植え床のまわり）の木の長椅子19台と白い傘5張。
// 協会の360度実写 927・928・929（3地点）で読んだ角の画素を、ごみ箱の列（Q04）を基準に一度に解いた。大阪市の空中写真の植え床の縁にも沿う。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
import {edgeParasols,parasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180
// [X,Z,長手の角度（度）]。角材4本とU字の平たい脚の型（927の天面の溝3本、928・929の脚で確認）。
export const westSquareBenches=[[-484.53,-184.63,19.8],[-482.80,-183.47,41.2],[-486.03,-186.09,65.2],[-480.31,-182.27,14.4],[-485.95,-187.89,-69.6],[-484.16,-188.72,2.3],[-470.51,-184.99,-22.5],
 [-491.28,-190.29,-22.5],[-488.54,-190.74,5.2],[-486.49,-191.66,-61.0],[-477.20,-192.05,-83.0],[-476.26,-189.91,12.8],[-474.99,-190.62,-79.8],[-474.88,-192.44,37.2],
 [-467.87,-181.13,51.2],[-465.82,-180.15,9.3],[-463.50,-180.76,-22.2],[-461.86,-180.56,-26.7],[-459.65,-182.13,-48.6]]
// 片持ちの4張 [支柱X,Z,支柱から布の中心への角度（度）]。重しは布の側に2個。
export const westSquareParasols=[[-479.69,-183.33,29.3],[-471.86,-183.84,135.5],[-465.51,-180.45,115.9],[-463.18,-180.50,120.7]]
// 長椅子4台に囲まれた1張。中央の黒い柱に4.7m角の布（927の布の角6点で、一辺4.76m、縁の高さ2.70m）。
export const westSquareMast=[-476.61,-191.15,11.1]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const westSquareBlocks=[...westSquareBenches.map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44})),
 ...westSquareParasols.map(([x,z,a])=>({points:box(x+.25*Math.cos(a*deg),z+.25*Math.sin(a*deg),a,.31,.56),h:.4})),{points:box(...westSquareMast,.56,.56),h:.4}]
export function westSquareSeats(scene,light,ground){
  const X=-476,Z=-187,set=workbench(scene,light,'西側の広場の長椅子と傘',X,Z,21,ground).end(),at=([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg],rows=westSquareParasols.map(at)
  benchRows(set.group,light,westSquareBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'西側の広場・木の長椅子',auto:true,open:true})
  edgeParasols(set.group,light,rows,rows,'西側の広場・白い片持ちの傘','half')
  parasols(set.group,light,'mid',[at(westSquareMast)],'西側の広場・黒い柱の傘')
  return set
}
