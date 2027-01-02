// スペイン館の、木の柱の白い片持ちの傘3張。正面の広場、階段の中ほど、西の通路。
// 支柱と布の向きは、リングの上から撮った来場者の写真1枚（館の角10点で立ち位置を解いた）から。布の中心は、別の日の大阪市の空中写真と正面0.22m、階段0.10mで合う。
// 西の通路の1張は空中写真に写っていない。別の来場者の写真（2025年8月31日）にも同じ所にある。
import {workbench} from './facility-kit.js'
import {swingParasols} from './ext-common-p-parasol.js'
const R=Math.PI/180
// [支柱のx, z, 布の向き（度）, 床の高さ（無ければ地面）]
export const spainShades=[[-59.78,-289.69,352.3],[-52.92,-268.83,173.1,2.85],[-62.07,-256.32,339.5]]
export const spainShadeBlocks=spainShades.map(([x,z,a])=>({points:[[-.10,-.33],[.98,-.33],[.98,.33],[-.10,.33],[-.10,-.33]].map(([u,w])=>[x+u*Math.cos(a*R)-w*Math.sin(a*R),z+u*Math.sin(a*R)+w*Math.cos(a*R)]),h:.3}))
export function spainShadeSet(scene,light,ground){
  const X=-58,Z=-273,set=workbench(scene,light,'スペイン館の木の柱の傘',X,Z,22,ground).end()
  swingParasols(set.group,light,spainShades.map(([x,z,a,y])=>[x-X,y??ground(x,z),z-Z,a*R]),spainShades.map(q=>q[2]*R),'スペイン館・木の柱の傘','teak','tray')
  return set
}
