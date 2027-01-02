// 関西パビリオンの南の飲食席（X 287〜305、Z -190〜-165）の白い片持ちの傘。支柱7本、布24枚。
// 位置は会期中の空中写真（大阪市、2025年）の布の縁と十字のすき間から。支柱の1本は360度実写 617-4 の方位と1画素で合う。
import {workbench} from './facility-kit.js'
import {sideParasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180,X=296,Z=-178
// [支柱X,Z,角度（度）,布のある隅]。布2枚の2本は、支柱が布のどちら側に立つかを、すき間の暗い点で決めた。
export const kansaiShades=[[299.86,-186.90,-30],[291.07,-183.17,-29.5],[302.13,-178.43,-27],[296.63,-173.93,-26.5],[299.67,-168.43,-28],[296.55,-185.90,62,[2,3]],[292.85,-180.21,-28.5,[2,3]]]
export const kansaiBlocks=kansaiShades.map(([x,z,a])=>{const c=Math.cos(a*deg)*.56,s=Math.sin(a*deg)*.56;return {points:[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c]),h:.4}})
export function kansaiSeatShades(scene,light,ground){
  const set=workbench(scene,light,'関西パビリオンの南の白い傘',X,Z,16,ground).end()
  sideParasols(set.group,light,kansaiShades.map(([x,z,a,on])=>[x-X,ground(x,z),z-Z,a*deg,on]),'関西パビリオンの南・片持ちの傘')
  return set
}
