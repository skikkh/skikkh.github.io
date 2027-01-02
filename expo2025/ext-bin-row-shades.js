// ごみ箱の列（担当QのQ04）の横に立つ、白い片持ちの傘6張。静けさの森の西、中国館の前、風の広場、西岸の休憩所、森の集会所の北、東ゲートの広場。
// 静けさの森の西は、解いた値のままだと重しが黒い箱へ4cm入るので、誤差の範囲の7cmだけ離した。
// 位置は協会の360度実写から、ごみ箱の幅を物差しにして解いた。361と368（2地点3方向）、21と22（2地点）、43（1地点）。
// 後の3張は282と311、437と438、128と153（どれも2地点）。布の角まで合わせると、型より6〜15%高い。
import {workbench} from './facility-kit.js'
import {edgeParasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180
// [支柱X,Z,支柱から布の中心への角度（度）,名前,高さの倍率?,重しの倍率?]。重しは布の側に2個。西岸は箱と箱の間に収まるよう1割小さい。
export const binRowParasols=[[34.07,-170.40,47.3,'静けさの森の西'],[43.60,94.21,14.9,'中国館の前'],[147.43,195.66,97.4,'風の広場'],
  [-773.61,-483.53,305.6,'西岸の休憩所',1.06,.9],[-40.45,-43.66,117.5,'森の集会所の北',1.08],[477.8,-62.1,11.2,'東ゲートの広場',1.15]]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const binRowBlocks=binRowParasols.map(([x,z,a,,,k=1])=>({points:box(x+.25*k*Math.cos(a*deg),z+.25*k*Math.sin(a*deg),a,.31*k,.56*k),h:.4}))
export function binRowShades(scene,light,ground){
  for(const [x,z,a,name,h=1,k=1]of binRowParasols){
    const set=workbench(scene,light,name+'のごみ箱の横の傘',x,z,4,ground).end(),y=ground(x,z)
    edgeParasols(set.group,light,[[0,y,0,a*deg,1,h]],[[0,y,0,a*deg,k]],name+'のごみ箱の横・白い傘','half')
  }
}
