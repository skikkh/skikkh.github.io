// 会期中の空中写真（大阪市、2025年）に開いて写る、白い八角の日傘。布の中心から置く。
// ブルガリア館の前庭の待ち列の3張と、タイ館の裏庭の3張。目の高さの写真は無く、差し渡し約2.8mの八角から、オーストラリア館の前と同じ型とした。
import {workbench} from './facility-kit.js'
import {parasols} from './ext-common-p-parasol.js'
const places=[
  ['ブルガリア館の前庭の日傘',-293,23.4,8,[[-296.90,23.67],[-293.04,23.36],[-289.00,23.00]],-5],
  ['タイ館の裏庭の日傘',-13.6,-200.7,7,[[-16.25,-201.70],[-13.12,-200.90],[-11.35,-199.40]],0]]
export const octagonShades=places.flatMap(p=>p[4])
export const octagonBlocks=octagonShades.map(([x,z])=>({points:Array.from({length:9},(_,i)=>{const a=i*Math.PI/4;return [x+.27*Math.cos(a),z+.27*Math.sin(a)]}),h:.36}))
export function octagonSets(scene,light,ground){
  return places.map(([name,X,Z,r,list,a])=>{
    const set=workbench(scene,light,name,X,Z,r,ground).end()
    parasols(set.group,light,'oct',list.map(([x,z])=>[x-X,ground(x,z),z-Z,a*Math.PI/180]),name)
    return set
  })
}
