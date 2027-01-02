// 静けさの森の北西、「未来につなぐ自販機」の東の休み場。白い柱の傘1張、木の卓4台、合板の二人掛け4台。
// 位置は協会の360度実写 412・413・414 の3地点を、自販機の角を物差しにして一緒に解いた値（傘は±6cm、卓は約±0.2m）。4台目の腰掛けは一部が隠れ、向きが不確か。
import {workbench} from './facility-kit.js'
import {tableParts} from './ext-common-p-table.js'
import {parasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180
// [X,Z,角度（度）]。卓は短い辺の向き、腰掛けは長い辺の向き。
export const vendorShade=[-60.72,-97.24,-17.2]
export const vendorDesks=[[-61.48,-96.97,-11],[-60.71,-98.98,74],[-59.18,-96.48,66],[-58.80,-98.09,-22]]
export const vendorStools=[[-61.74,-97.86,-10.2],[-60.6,-98.19,-8.2],[-59.45,-96.95,-21.2],[-59.4,-97.78,72.8]]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const vendorBlocks=[...vendorDesks.map(([x,z,a])=>({points:box(x,z,a,.44,.63),h:.74})),...vendorStools.map(([x,z,a])=>({points:box(x,z,a,.545,.2),h:.43})),{points:box(...vendorShade,.515,.515),h:.14}]
export function vendorRest(scene,light,ground){
  const [X,Z]=vendorShade,set=workbench(scene,light,'森の自販機の東の傘と卓',X,Z,5,ground).end(),at=([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg]
  parasols(set.group,light,'white',[[...at(vendorShade),.955,.975]],'森の自販機の東・白い柱の傘')
  tableParts(set.group,light,'desk',vendorDesks.map(at),'森の自販機の東・木の卓')
  tableParts(set.group,light,'stool',vendorStools.map(at),'森の自販機の東・合板の二人掛け')
  return set
}
