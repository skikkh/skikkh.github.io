// 来場者サービス施設の近景。該当する区画へ近づいたときだけ読み込む。
import {gateWest} from './service-gate-west.js'
import {infoEast} from './service-info-east.js'
import {northRooms} from './service-north.js'
import {southEast} from './service-south-east.js'
import {eastGate} from './service-east-gate.js'
import {eastRest} from './service-east-rest.js'
import {eastWing} from './service-east-wing.js'
import {familyWest} from './service-west-family.js'
import {accessWest} from './visitor-access-west.js'
import {yamatoEast} from './visitor-yamato-east.js'
import {ringNorthEast} from './visitor-ring-north.js'
import {westClinic} from './visitor-west-clinic.js'
import {eastAlleyFront} from './visitor-east-alley.js'
import {eastBackFront} from './visitor-east-back.js'
import {southEastBack} from './visitor-se-back.js'
import {westRest} from './west-rest.js'
import {westRestShore} from './west-rest-shore.js'
import {westRestTerrace} from './west-rest-terrace.js'
const sites={0:[infoEast,eastWing,eastGate,eastRest,yamatoEast,eastAlleyFront,eastBackFront],1:[northRooms,ringNorthEast],34:[accessWest],44:[gateWest,familyWest,westClinic],55:[southEast,southEastBack],
  25:[westRest('B'),westRest('C'),westRestShore('B'),westRestShore('C'),westRestTerrace],27:[westRest('A'),westRestShore('A')]}
export function visitorServices(key,meshes,light,mobile){
  for(const build of sites[key]||[])build(meshes,light,mobile)
}
