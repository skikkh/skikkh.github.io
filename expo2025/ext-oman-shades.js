// オマーン館の入口の前に並ぶ、白い片持ちの傘5張。
// 支柱の位置は来場者の写真3枚（2025年7月16日、9月2日、10月5日、撮影者3人）を一度に解いた値（誤差約0.1〜0.3m）。会期後の協会の実写3地点から別に解いた、閉じた布の並びとも合う。
// 布の向きは7月16日と9月2日の姿。片持ちなので日によって変わりうる。3番目の傘は支柱だけが写り、布の向きは隣にそろえた。
import {workbench} from './facility-kit.js'
import {swingParasols} from './ext-common-p-parasol.js'
const X=-162.9,Z=30.3,R=Math.PI/180
// [支柱のx, z, 布の向き（度）]
export const omanShades=[[-165.64,29.22,13],[-165.50,32.60,6],[-161.62,26.84,13],[-161.39,30.22,18],[-160.35,32.34,65]]
export const omanShadeBlocks=omanShades.map(([x,z])=>({points:Array.from({length:9},(_,i)=>{const a=(i%8+.5)*Math.PI/4;return [x+.617*Math.cos(a),z+.617*Math.sin(a)]}),h:.3}))
export function omanShadeSet(scene,light,ground){
  const set=workbench(scene,light,'オマーン館の前の白い傘',X,Z,6,ground).end()
  swingParasols(set.group,light,omanShades.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*R]),omanShades.map(()=>0),'オマーン館の前・白い傘','vent','octo')
  return set
}
