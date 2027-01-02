// サウジアラビア館の前庭の、弓形の黒い柱の日傘5張。通り道に3張、音楽の台の上に2張。
// 布と柱の位置は、リングの上から撮った来場者の写真2枚（2025年8月31日、9月1日。館の角から立ち位置を解いた）から。傘は日によって置き場が変わり、ここはその2日の姿。
// 台の上の2張は、3Dの台の天端（0.874m）に立つとして求めた。布どうしが重なり、写真では東の布が上にある。西の1張は低く下ろした姿にした。
// 柱の向きは、写真の腕の曲がりと、布に落ちた腕の影から。重しが壁、台の縁、植え床の縁に入らない範囲で選んだ。
import {workbench} from './facility-kit.js'
import {bowParasols,bowReach} from './ext-common-p-parasol.js'
const R=Math.PI/180,deck=.874
// [布の中心のx, z, 柱のある向き（度。+xが0、+zが90）, 床の高さ（無ければ地面）, 縦の倍率]
export const saudiShades=[[-81.86,-281.53,306],[-78.74,-286.09,92],[-88.53,-271.33,190],[-90.33,-274.97,330,deck],[-92.17,-274.80,170,deck,.85]]
export const saudiShadeBlocks=saudiShades.map(([x,z,a])=>{const u=x+bowReach*Math.cos(a*R),w=z+bowReach*Math.sin(a*R);return {points:Array.from({length:9},(_,i)=>[u+.43*Math.cos(i*Math.PI/4),w+.43*Math.sin(i*Math.PI/4)]),h:.3}})
export function saudiShadeSet(scene,light,ground){
  const X=-85,Z=-278,set=workbench(scene,light,'サウジアラビア館の前庭の日傘',X,Z,14,ground).end()
  bowParasols(set.group,light,saudiShades.map(([x,z,a,y,tall])=>[x-X,y??ground(x+bowReach*Math.cos(a*R),z+bowReach*Math.sin(a*R)),z-Z,a*R,tall]),'サウジアラビア館・日傘')
  return set
}
