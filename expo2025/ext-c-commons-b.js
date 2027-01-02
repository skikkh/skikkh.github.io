// コモンズ-B（35-3）の南の壁。扉、ガラス、国旗、館名は commons-front.js の形をそのまま使い、無地だった壁だけを割り肌の煉瓦にする。
// 煉瓦の質感と色は、同じ棟の東の壁（ext-c-backs.js）と同じ。元の写真面の中央値は南が (142,141,143)、東が (136,137,140) で、日なたと日陰の差しかない。
// 南の写真には約4.16mごとの明暗の段があるが、等間隔で続く貼り絵の継ぎ目と見られ、縦目地とは確かめられない。付けていない（未確認）。
import {part} from './ext-c-one.js'
import {workbench} from './facility-kit.js'
// 壁の外から見た左端と、右端へ向かう単位ベクトル。sills.json の C23（幅72.6757m）と同じ。
const left=[-168.12694,-133.28406],along=[.9966842,.0813676],width=72.6757,brick=0x898c8f
// [左, 右, 下, 上]。戸と戸の間は commons-front.js の開口の端。上の段は軒の帯の下まで。
const jambs=[[12.923,13.041],[14.728,14.846],[16.533,16.65],[18.338,18.455],[20.143,20.26],[21.948,22.065],[23.752,23.87],[27.248,27.43],[45.264,45.447],[48.825,48.942],[50.63,50.747],[52.435,52.552],[54.239,54.357],[56.044,56.162],[57.849,57.967],[59.654,59.771]]
export const commonsWall=[[0,width,3.081,7.081],[0,11.236,-.02,3.081],[61.459,width,-.02,3.081],...jambs.map(([l,r])=>[l,r,-.02,3.081])]
// 北西の角の柱の足元。元の形は高さ31cmの箱だが、実写62では厚さ約5cmの平らな板。箱の天端と柱の下端を同じ高さへ下げる。
export function columnFoot(meshes){
 for(const root of meshes)root.traverse?.(m=>{
  const p=m.isMesh&&m.userData.group===35?m.geometry.attributes.position:null
  if(!p?.array||m.userData.label!=='3-35-0')return
  for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-.309)<.004&&p.getX(i)>-170.2&&p.getX(i)<-169.6&&p.getZ(i)>-131.95&&p.getZ(i)<-131.45)p.setY(i,.05)
  p.needsUpdate=true
 })
}
export function commonsParts(scene,light,ground){
 const kit=workbench(scene,light,'コモンズ-Bの南の壁',-131.9,-130.3,42,ground)
 // 元の無地の壁より表へ3cm出す（遠くでちらつかないため）。裏側は館内へ出さない。
 const at=u=>[left[0]+along[0]*u-along[1]*.016,left[1]+along[1]*u+along[0]*.016]
 for(const [l,r,b,t] of commonsWall)kit.strip(at(l),at(r),b,t,.028,brick,'割り肌')
 const item=kit.end()
 // 裏の棟（ext-c-backs.js）と同じ割り肌の石。
 for(const m of item.group.children)part(m.material,'割り肌')
 return item
}
