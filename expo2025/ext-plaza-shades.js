// ベルギー館の東、植え込みの南に並ぶ黒い柱の白い傘3張と、その北東の片持ちの傘2張。周りの長椅子12台。
// 協会の360度実写 78・79・80・84・85（5地点）の撮影位置を、案内の箱の角（ring-street.js）を物差しに一度に解いた。傘は±0.1〜0.4m。
import {workbench} from './facility-kit.js'
import {benchField} from './ext-common-p-bench.js'
import {parasols,edgeParasols} from './ext-common-p-parasol.js'
// 支柱が中央の3張。[X,Z,布の角度（度）,重しの角度（度）]。型は公式ストアの北西と同じ。
export const plazaShades=[[-229.92,-130.54,-9.2,20.6],[-224.42,-128.74,27.5,18.9],[-218.99,-127.00,24.3,15.5]]
export const plazaShadeSize=[1.05,1.02]
// 片持ちの2張。[支柱X,Z,支柱から布の中心への角度（度）,高さの倍率]
export const plazaEdges=[[-207.14,-129.10,331.9,1.02],[-200.14,-130.50,215.9,1.05]]
// [X,Z,長手の角度（度）]
export const plazaSeats=[[-229.83,-129.70,15.9],[-230.57,-131.80,96.9],[-225.77,-128.13,17.8],[-226.27,-129.82,110.9],[-225.32,-130.89,10.6],[-221.81,-128.55,106.9],[-219.33,-128.50,14.5],[-217.95,-126.61,109.4],
 [-200.64,-132.40,82.8],[-199.72,-132.53,81.6],[-203.79,-130.00,147.5],[-205.38,-129.30,-1.6]]
// 白いドームの小道の口の両脇の、束ねた日傘2本。実写74-0・74-1を、ドーム2つと竹の腰掛け2台を物差しに解いた。[X,Z,向き（度）]
export const domeShades=[[-191.478,-121.389,0],[-189.01,-120.68,150]]
// 右の植え床の縁の、太い角材1本の腰掛け。74-1の床に接する両端から（1方向だけ）。[X,Z,長手の角度（度）]
export const domeBeam=[-187.393,-120.157,33.9]
const deg=Math.PI/180
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const shadeBlocks=[
 ...plazaShades.map(([x,z,,b])=>({points:box(x,z,b,.56,.56),h:.4})),
 ...plazaEdges.map(([x,z,a])=>({points:box(x+.25*Math.cos(a*deg),z+.25*Math.sin(a*deg),a,.31,.56),h:.4})),
 ...plazaSeats.map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44})),
 ...domeShades.map(([x,z,a])=>({points:box(x,z,a,.22,.22),h:.3})),
 {points:box(...domeBeam,.78,.16),h:.335}]
let plazaBenches,beam
export const updatePlazaBenches=p=>{plazaBenches?.(p);beam?.(p)}
export function plazaShadeRow(scene,light,ground){
 const X=-216,Z=-130,set=workbench(scene,light,'ベルギー館の東の日よけと長椅子',X,Z,20,ground).end()
 // 長椅子は角材4本、U字の脚の型。78-3・84-2・85-1で確認。
 plazaBenches=benchField(scene,light,'ベルギー館の東・木の長椅子',plazaSeats.map(([x,z,a])=>[x,z,a*deg,'K']),ground)
 beam=benchField(scene,light,'白いドームの小道の口・角材の腰掛け',[[domeBeam[0],domeBeam[1],domeBeam[2]*deg,'L']],ground)
 parasols(set.group,light,'midtop',plazaShades.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg,...plazaShadeSize]),'ベルギー館の東・黒い柱の傘')
 const feet=plazaShades.map(([x,z,,b])=>[x-X,ground(x,z),z-Z,b*deg]),at=([x,z,a,h])=>[x-X,ground(x,z),z-Z,a*deg,1,h]
 parasols(set.group,light,'load',feet,'ベルギー館の東・黒い柱の傘の重し')
 edgeParasols(set.group,light,plazaEdges.map(at),plazaEdges.map(p=>at(p).slice(0,4)),'ベルギー館の東・白い片持ちの傘','half')
 parasols(set.group,light,'tied',domeShades.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg]),'白いドームの小道の口・束ねた日傘')
 return set
}
