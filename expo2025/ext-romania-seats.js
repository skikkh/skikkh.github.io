// ルーマニア館の西の広場の白い片持ちの傘5張と木の長椅子15台。
// 協会の360度実写 885-0〜885-4（1地点5方向）を、建物の角と、大阪市の2025年の空中写真の植え床の角を基準に解いた。空中写真は傘が置かれる前の撮影で、傘は写っていない。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
import {edgeParasols,sideParasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180,X=-226.5,Z=98.5
// [支柱X,Z,支柱から布の中心への角度（度）]。重しは1本に2個、布の側（885-2・885-3で確認）。
export const romaniaParasols=[[-222.02,102.37,282.8],[-225.62,101.91,265.3],[-227.67,105.29,229.9],[-232.1,91.24,70.2],[-220.94,91.47,85.5]]
// [X,Z,長手の角度（度）]。角材4本とU字の脚の型（885-2・885-3の脚と小口で確認）。
export const romaniaBenches=[[-221.39,100.3,-171.4],[-221.2,101.59,-176.2],[-224.03,101.26,-170.5],[-223.82,100.0,-175.9],[-226.24,101.12,178.7],[-226.12,99.96,-175.9],[-227.2,103.35,-68.0],[-228.34,104.81,139.9],[-228.47,102.46,-69.7],[-229.62,104.08,140.3],[-230.02,108.43,-74.3],[-233.47,92.05,-128.7],[-231.2,93.1,9.1],[-233.32,90.88,-125.0],[-231.01,91.97,-1.8]]
// 南の食事場所。協会の360度実写 884-0（1地点）から、四連の傘2本 [支柱X,Z,向き（度）] と、木の壁ぎわの長椅子3台を解いた。
// 橙色の折りたたみの卓と長椅子は店の客席とみられるので、ここでは扱わない。
export const romaniaQuads=[[-230.67,121,63.2],[-227.56,126.8,65]]
export const romaniaWallBenches=[[-228.58,118.02,62],[-227.36,120.76,62],[-225.29,124.72,63]]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const romaniaBlocks=romaniaParasols.map(([x,z,a])=>({points:box(x+.25*Math.cos(a*deg),z+.25*Math.sin(a*deg),a,.31,.56),h:.4}))
export const romaniaSeatBlocks=romaniaBenches.map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44}))
export const romaniaDiningBlocks=[...romaniaQuads.map(([x,z,a])=>({points:box(x,z,a,.57,.57),h:.24})),...romaniaWallBenches.map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44}))]
export function romaniaShades(scene,light,ground){
  const set=workbench(scene,light,'ルーマニア館の西の傘と長椅子',X,Z,29,ground).end(),rows=romaniaParasols.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg])
  edgeParasols(set.group,light,rows,rows,'ルーマニア館の西・白い傘','half')
  benchRows(set.group,light,romaniaBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'ルーマニア館の西・木の長椅子',auto:true,open:true})
  sideParasols(set.group,light,romaniaQuads.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg,[0,1,2,3]]),'ルーマニア館の南・四連の傘')
  benchRows(set.group,light,romaniaWallBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'ルーマニア館の南・木の長椅子',auto:true,open:true})
  return set
}
