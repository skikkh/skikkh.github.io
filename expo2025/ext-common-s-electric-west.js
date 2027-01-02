// 電力館の前の広場の西側、リングの脇の植え込み5つ（S62）。S59 と同じ作りで、写真のとおり丈のある草の束を多くする。
// 根拠: 公式VR 684（リングの57番の柱の前）、140、131。床の輪郭と幹の場所は測量、丈と割合は写真。色は会場共通の手本のまま。
import {plantBeds} from './ext-common-s-bed.js'
import {gateBedCells} from './ext-common-s-gate-beds.js'
import {plotRows,electricTrees,clearOf} from './ext-common-s-electric-beds.js'
// 名前, X0, Z0, X1, Z1, 盛り土の高さ(m), 低木と束の割合, 縁に沿う床か, そのうち草の束
export const beds=[['リングの脇の北',336.8,-108.6,355.8,-102.8,.25,.55,0,.4],['リングの脇の中',333.5,-99.8,349.2,-95.6,.25,.55,0,.4],['リングの脇の57番の前',332.6,-89.6,357.8,-82.3,.35,.6,0,.45],['リングの脇の南の島',334.4,-75.9,341.6,-69.3,.25,.52,0,.5],['リングの脇の南',343.2,-78.6,359.4,-70.2,.35,.55,0,.45]]
export const bedOf=(x,z)=>beds.findIndex(b=>x>b[1]&&x<b[3]&&z>b[2]&&z<b[4])
export const plot={beds,bedOf,near:t=>t.x<360&&t.x+8>332&&t.z<-69&&t.z+8>-109,clearOf,seed:62017,keepOff:()=>false}
export const westCells=cells=>gateBedCells(cells,plot)
export const inWest=(x,z)=>bedOf(x,z)>=0
export const westTrees=(scene,rows,ground)=>electricTrees(scene,rows,ground,'リングの脇の植え込みの株立ち ',622000)
export function westBeds(scene,material,skyView,cells,ground,mobile){
  let show=null
  return p=>{
    if(!show){
      if(p.y>60||Math.hypot(p.x-346,p.z+89)>125)return
      const list=[];plotRows(cells,ground,plot).forEach((o,i)=>{for(const [kind,word] of [['shrub','低木'],['sheaf','草の束'],['lawn','草']])if(o[kind].length)list.push({name:beds[i][0]+'の'+word,kind,rows:o[kind]})})
      show=plantBeds(scene,material,skyView,list,mobile,mobile?45:100)
    }
    show(p)
  }
}
