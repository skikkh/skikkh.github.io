// 西の広場の島の、縁に沿う低木のかたまり。1つのかたまりは、枝が弓なりに出る低木が何株か寄り合ったもの。
// 根拠: 公式VR 927・929 を、設備の担当Qの立ち位置で真上へ直した図。位置の誤差は約0.5m。葉の白い斑は、資料が1種類なので付けていない。
import {plantBeds} from './ext-common-s-bed.js'
// 中心X, Z, 半径, 丈（m）
export const plazaClumps=[[-486.7,-192.5,.95,.90],[-489.4,-192.3,.8,.80],[-483.5,-186.6,.75,.70],[-481.6,-187.0,.5,.55],[-477.7,-187.1,.85,.80],[-475.6,-186.6,.75,.85],
 [-473.4,-185.0,.8,.80],[-472.9,-186.4,.6,.70],[-468.3,-188.7,.6,.70],[-465.8,-183.5,.5,.75],[-464.2,-182.8,.55,.70]]
// スイス館の向かいの島。公式VR 30 の方位と床の線から。
export const swissClumps=[[157.9,161.6,.55,.65],[155.7,164.7,.5,.60],[150.4,167.3,.5,.60],[148.1,167.0,.6,.60],[146.6,168.0,.7,.70]]
export function plazaRows(ground,clumps=plazaClumps){
  let q=60413;const r=()=>((q=(Math.imul(1664525,q)+1013904223)>>>0)/4294967296),rows=[]
  for(const [cx,cz,R,H]of clumps){
    const n=Math.round(R*R*3.1416/.11)
    for(let i=0;i<n;i++){
      const d=Math.sqrt((i+.4)/n),a=i*2.39996+cx,x=cx+Math.cos(a)*d*R*.86,z=cz+Math.sin(a)*d*R*.86
      rows.push([x,ground(x,z)-.02,z,.34+.12*r(),H*(1.04-.38*d*d)*(.88+.2*r()),r()*6.283,.94+.2*r(),.97+.05*r()])
    }
  }
  return rows
}
export function plazaShrubs(scene,material,skyView,ground,mobile){
  let beds=null,isle=null
  return p=>{
    if(!isle&&Math.hypot(p.x-153,p.z-165)<130)isle=plantBeds(scene,material,skyView,[{name:'スイス館の向かいの島の低木',kind:'shrub',rows:plazaRows(ground,swissClumps)}],mobile)
    isle?.(p)
    if(!beds){if(Math.hypot(p.x+477,p.z+187)>130)return;beds=plantBeds(scene,material,skyView,[{name:'西の広場の島の低木',kind:'shrub',rows:plazaRows(ground)}],mobile)}
    beds(p)
  }
}
