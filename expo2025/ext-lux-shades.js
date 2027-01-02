// ルクセンブルク館の前庭の白い八角の日傘4張。
// 位置と差し渡しは会期中の空中写真（大阪市、2025年）の布の中心と面積。形と高さは館の映像から作られていた日傘（布の頂2.60m、縁2.24m）に合わせる。
import {workbench} from './facility-kit.js'
import {parasols} from './ext-common-p-parasol.js'
const X=212.5,Z=-208
export const luxShades=[[207.01,-212.72],[215.85,-208.51],[217.41,-204.32],[212.38,-203.52]]
// 八角の頂点は館の正面の向き（30.7度）にそろえる。共通の型の高さに1.05倍。
const turn=Math.atan2(.51004,.86015),tall=1.05
export function luxFrontShades(scene,light,ground){
  const set=workbench(scene,light,'ルクセンブルク館の前の日傘',X,Z,9,ground).end()
  parasols(set.group,light,'oct',luxShades.map(([x,z])=>[x-X,ground(x,z),z-Z,turn,1,tall]),'ルクセンブルク館の前・白い八角の日傘')
  return set
}
