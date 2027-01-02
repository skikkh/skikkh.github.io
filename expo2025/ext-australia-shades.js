// オーストラリア館の前（館の入口側の待ち列）に並ぶ、白い八角の傘9張。
// 位置は大阪市の2025年の空中写真（会期中、開いた状態）の布の中心。店の前の4張は australia-retail.js にあり、ここには置かない。
// 縞の傘2張（-135.2,-268.6 と -113.7,-277.3 付近）は、開いた時の色の並びが分かる資料がそろわないので置いていない。
import {workbench} from './facility-kit.js'
import {parasols} from './ext-common-p-parasol.js'
const X=-136,Z=-264
// 前庭の砂色の舗装（厚さ3.2cm）に載る5張。残りは周りの床に立つ。
const paved=new Set([2,3,4,6,7])
// 並びの向き（度）。隣どうしは辺で向き合う。
const row=-27+22.5
export const australiaParasols=[[-140.02,-266.21],[-137.73,-267.38],[-132.90,-269.57],[-133.46,-264.19],[-135.72,-263.08],[-138.08,-262.03],[-132.19,-261.60],[-134.57,-260.39],[-136.82,-259.30]]
export const australiaBlocks=australiaParasols.map(([x,z])=>({points:Array.from({length:9},(_,i)=>{const a=i*Math.PI/4;return [x+.27*Math.cos(a),z+.27*Math.sin(a)]}),h:.36}))
export function australiaShades(scene,light,ground){
  const set=workbench(scene,light,'オーストラリア館の前の傘',X,Z,12,ground).end()
  parasols(set.group,light,'oct',australiaParasols.map(([x,z],i)=>[x-X,ground(x,z)+(paved.has(i)?.032:0),z-Z,row*Math.PI/180]),'オーストラリア館の前・白い八角の傘')
  return set
}
