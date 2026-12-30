// C11-1 トルコ館脇の2台。左の軽食の車と、右のアイスの車の客側だけ。
// 館と同じ建物5の近景に載り、館内（hall-c11.js）、赤い格子、旗、共用の棟には触れない。
import {Parts,F} from './hall-c11-parts.js'
import {access,toLocal} from './c11-truck-plan.js'
import {materials} from './c11-truck-shade.js'
import {prints} from './c11-truck-print.js'
import {leftTruck,leftSigns} from './c11-truck-left.js'
import {rightTruck,rightThings} from './c11-truck-right.js'

// 扉から外を見た時に最初に目へ入る端。幌の先、支柱、輪。局所座標の[x,z]。
const reach=[[-3.80,2.15],[-3.80,1.35],[-4.66,2.45],[-4.42,5.30],[-4.77,2.70],[3.54,1.62],[3.77,2.53],[4.76,2.50],[4.90,3.10]]

export function installHall({meshes,light,mobile}){
 const map=prints(mobile),m=materials(light,map),fine=mobile?.62:1
 const solid=new Parts(fine),sheet=new Parts(),ink=new Parts(),foot=new Parts()
 // 組み立て器は館内の床の高さを足すので、会場の地面へ戻す。
 const ground=(p,draw)=>p.at(0,-F,0,0,draw)
 ground(solid,a=>ground(sheet,b=>ground(ink,c=>{
  leftTruck(a,b,c);leftSigns(a,b);rightTruck(a,b,c);rightThings(a)
 })))
 // 足元の影と、夜に窓から落ちる明かり。uvのvを強さに使う。
 ground(foot,f=>{
  const y=.006,white=[1,1,1],area=(x0,x1,z0,z1)=>f.poly([[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],0,white,[[0,1],[0,1],[0,1],[0,1]])
  area(-8.55,-1.9,.04,4.35);area(1.78,7.6,.04,4.35)
 })
 const own=[solid.mesh('脇の2台',m.solid),sheet.mesh('脇の2台・掲示',m.sheet),ink.mesh('脇の2台・題字',m.ink),foot.mesh('脇の2台・足元',m.foot)]
 for(const o of own){o.updateMatrixWorld(true);meshes.push(o)}
 return {
  floor(x,z,eyeY){return access(x,z,eyeY)},
  update(camera){
   if(!own.length)return
   const p=camera.position,[x,z]=toLocal(p.x,p.z)
   // 館内からは、正面の扉の開口を通して見える間だけ描く。細い掲示と足元は近くだけ。
   const inside=z<-.05&&z>-36.3&&Math.abs(x)<6.4&&p.y<7.3,d=Math.hypot(x,z)
   const hidden=inside&&(z<-12.6||!reach.some(([a,b])=>{const u=x-(a-x)*z/(b-z);return u>-1.62&&u<1.68}))
   own[0].visible=!hidden&&d<150
   own[1].visible=own[2].visible=!hidden&&d<60
   own[3].visible=!hidden&&d<60
  },
  // 形状と材質は近景の後始末がまとめて返す。ここでは自分で描いた画集だけを返す。
  dispose(){map?.dispose();own.length=0}
 }
}
