// ドイツ館の前の小さい白い日傘7本。坂道の手すりのきわに5本、中庭に1本、レストランの円い木の床の南のきわに1本。
// 位置は大阪市の2025年の空中写真（会期中、開いた状態）の布の中心。手すりに掛かる5本は、柱を手すりから約0.45m離した。
// レストランの床の北側の4本は hall-c03-build.js にあり、ここには置かない。大きさはその4本と空中写真でそろう。
import {workbench} from './facility-kit.js'
import {parasols} from './ext-common-p-parasol.js'
const X=183,Z=-211
export const germanyParasols=[[182.24,-217.24],[183.05,-215.38],[188.02,-206.35],[187.15,-203.65],[185.85,-201.25],[180.90,-204.60],[177.60,-226.50]]
export const germanyBlocks=germanyParasols.map(([x,z])=>({points:[[-.26,-.26],[.26,-.26],[.26,.26],[-.26,.26],[-.26,-.26]].map(([a,b])=>[x+a,z+b]),h:.4}))
export function germanyShades(scene,light,ground){
  const set=workbench(scene,light,'ドイツ館の前の日傘',X,Z,18,ground).end()
  parasols(set.group,light,'grey',germanyParasols.map(([x,z])=>[x-X,ground(x,z),z-Z,0]),'ドイツ館の前・白い八角の日傘')
  return set
}
