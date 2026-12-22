// 来場者サービス施設の近景。該当する区画へ近づいたときだけ読み込む。
import {gateWest} from './service-gate-west.js'
import {infoEast} from './service-info-east.js'
import {northRooms} from './service-north.js'
import {southEast} from './service-south-east.js'
import {eastGate} from './service-east-gate.js'
import {eastRest} from './service-east-rest.js'
import {eastWing} from './service-east-wing.js'
import {familyWest} from './service-west-family.js'
const sites={0:[infoEast,eastWing,eastGate,eastRest],1:[northRooms],44:[gateWest,familyWest],55:[southEast]}
export function visitorServices(key,meshes,light,mobile){
  for(const build of sites[key]||[])build(meshes,light,mobile)
}
