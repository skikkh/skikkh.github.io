// 住友館の裏の通路に並ぶ、片持ちの白い傘3張と、植え床の西の縁の黒い箱2つ。区域I。
// 支柱は測量点群の3本の束（高さ0.1〜2.5m）、布の大きさと向きは大阪市の2025年の空中写真（開いた状態）。公式VR 157・152番では畳まれ、黒い支柱だけが見える。
// 型は共通部品Pの 'edge'（支柱が辺の中央の外に立つ2.8m角）。足元の重しは読めず、同じ型のほかの場所と同じ2個とした推定。誤差は約0.4m。
// 箱は点群の外形（上端1.19m）。157番に黒い面と淡い上の縁が写る。中身は不明。
import {workbench} from './facility-kit.js'
import {edgeParasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180,C=Math.cos(8*deg),S=Math.sin(8*deg)
// 館の向きに沿った a,b（8度回転）を会場座標へ
export const at=(a,b)=>[a*C+b*S,b*C-a*S]
// [支柱X,Z,支柱から布の中心への角度（度）]
export const rearShades=[[442.75,-23.63,172],[443.15,-20.27,172],[443.65,-17.27,172]]
// [a0,a1,b0,b1,上端]
export const cases=[[445.28,445.97,43.75,45.15,1.19],[445.30,446.00,45.60,47.05,1.19]]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const rearYardBlocks=[...rearShades.map(([x,z,a])=>({points:box(x+.25*Math.cos(a*deg),z+.25*Math.sin(a*deg),a,.31,.56),h:.4})),
 ...cases.map(([a,c,b,d,h])=>({points:box(...at((a+c)/2,(b+d)/2),-8,(c-a)/2,(d-b)/2),h}))]
export function rearYard(scene,light,ground){
 const X=444.5,Z=-20,set=workbench(scene,light,'住友館の裏の傘と箱',X,Z,7,ground)
 for(const [a,c,b,d,h]of cases){
  const [x,z]=at((a+c)/2,(b+d)/2),y=Math.min(0,ground(x,z)||0)-.02,w=c-a,l=d-b
  set.box(x,(y+h-.03)/2,z,w-.02,h-.03-y,l-.02,-8*deg,0x2b2827)
  set.box(x,h-.015,z,w,.03,l,-8*deg,0x8f8a84)
  set.box(x,h-.008,z,w-.05,.024,l-.05,-8*deg,0x3a3634)
 }
 const {group}=set.end()
 const rows=rearShades.map(([x,z,a])=>[x-X,ground(x,z)||0,z-Z,a*deg])
 edgeParasols(group,light,rows,rows,'住友館の裏・白い傘','half')
}
