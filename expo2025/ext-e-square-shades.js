// 東の広場、(342〜358, -138〜-129) の植え込みの北の縁に立つ片持ちの白い傘2張。形は共通部品Pの 'edge'。
// 協会の360度実写 145・146 の2地点で、支柱の向きと足元の高さを、146の立ち位置と一緒に解いた。型は、布の辺の外に立つ黒い支柱と2個の重し（146の拡大）。
// 位置は1mほどずれうる。2025年の空中写真には無いので、写真の後に置かれた物。
import {workbench} from './facility-kit.js'
import {edgeParasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180
// [支柱X,Z,支柱から布の中心への角度（度）]
export const squareShades=[[348.16,-137.42,183],[352.72,-134.44,223]]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const squareShadeBlocks=squareShades.map(([x,z,a])=>({points:box(x+.25*Math.cos(a*deg),z+.25*Math.sin(a*deg),a,.31,.56),h:.4}))
export function squareParasols(scene,light,ground){
 const X=350.4,Z=-136,set=workbench(scene,light,'東の広場の植え込みの傘',X,Z,8,ground).end(),rows=squareShades.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg])
 edgeParasols(set.group,light,rows,rows,'東の広場・白い傘','half')
}
