// EARTH MART（アースマート）の軒先の白い小さい日傘2張。会期中の空中写真（大阪市、2025年）の布の中心から置く。
// 柱、敷板、頂の高さは、協会の360度実写 864-4（会期後。閉じて館の角に寄せた姿）から。
import {workbench} from './facility-kit.js'
import {parasols} from './ext-common-p-parasol.js'
const X=-51.8,Z=52.6
export const thatchShades=[[-54.07,53.2],[-49.45,51.95]]
export const thatchBlocks=thatchShades.map(([x,z])=>({points:[[-.28,-.28],[.28,-.28],[.28,.28],[-.28,.28],[-.28,-.28]].map(([u,v])=>[x+u,z+v]),h:.3}))
export function thatchSet(scene,light,ground){
  const set=workbench(scene,light,'茅葺き屋根の館の軒先の日傘',X,Z,5,ground).end()
  parasols(set.group,light,'small',thatchShades.map(([x,z])=>[x-X,ground(x,z),z-Z,0]),'茅葺き屋根の館・白い小さい日傘')
  return set
}
