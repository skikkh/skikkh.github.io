// コモンズDの前の2つの小島の縁に並ぶ木の長椅子16台と、片持ちの白い傘3本。
// 位置: 協会の360度実写858・867・874（3地点）の方位と、小島の縁から決めた。南側の4台は、大阪市の2025年の空中写真の明るい筋とも重なる。
// 縁に沿う向きは0.3m、奥行きは0.2mほどずれうる。W0（西の端）は874の1地点だけで、1mほどずれうる。
// 北側にたたまれたベージュの傘2本は、開いた姿の資料が無いので置いていない（Pへ依頼）。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
import {edgeParasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180
// [X,Z,長手の角度（度）]。西の島の北側5台、東の先1台、南側7台（西から）、東の島の北西側3台。
export const isleBenches=[[-204.42,48.05,5],[-205.98,47.20,40],[-207.64,46.66,-13],[-209.49,46.68,0],[-211.42,46.70,10],[-203.22,50.03,119],[-218.70,55.00,22],[-214.81,55.92,-10],[-212.60,55.18,-16],[-209.62,53.70,-22],[-207.98,52.88,-9],[-206.15,52.33,-15],[-204.45,51.62,153],[-200.59,52.11,-28],[-202.48,53.14,-28],[-204.43,54.02,-27]]
// [支柱X,Z,支柱から布の中心への角度（度）]
export const isleParasols=[[-212.35,54.72,72],[-207.18,52.18,71],[-202.25,53.38,222]]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const isleBlocksD=isleBenches.map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44}))
export function isleSeatsD(scene,light,ground){
 const X=-209,Z=51,set=workbench(scene,light,'コモンズDの前の小島の長椅子',X,Z,13,ground).end()
 benchRows(set.group,light,isleBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'コモンズDの前の小島・木の長椅子',auto:true,open:true})
 const rows=isleParasols.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg])
 edgeParasols(set.group,light,rows,rows,'コモンズDの前の小島・白い傘','half')
 return set
}
