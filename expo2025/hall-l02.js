// L02 フューチャーライフエクスペリエンスの館内。会場の24番の建物へ取り付ける。
import * as T from './lib/three.module.min.js'
import {batch,surface,printed,glass,outside} from './hall-l02-kit.js'
import {floor,solids} from './hall-l02-plan.js'
import {openShell,rooms} from './hall-l02-room.js'
import {shows} from './hall-l02-show.js'
import {makeSheet} from './hall-l02-print.js'
export function installHall({meshes,light,mobile}){
 // 什器の占有は組み立てのたびに作り直す。先頭は棟の接合部の柱。
 solids.length=1
 const shell=openShell(meshes)
 const inner=batch(),outer=batch(),panes=batch(),print=batch(),decal=batch()
 rooms({inner,outer,panes},shell)
 shows({inner,panes,print,decal,mobile})
 const sheet=makeSheet(mobile)
 const add=(part,material,label,order=0)=>{
  const mesh=new T.Mesh(part.geometry(),material)
  mesh.userData.label=label;mesh.renderOrder=order;mesh.castShadow=false;mesh.receiveShadow=false
  meshes.push(mesh)
 }
 add(outer,outside(light),'l02-shell')
 add(inner,surface(light),'l02-room')
 add(print,printed(light,sheet),'l02-print')
 add(decal,printed(light,sheet,true),'l02-decal',4)
 add(panes,glass(light),'l02-glass',5)
 let live=true
 return {
  floor:(x,z,eye)=>live?floor(x,z,eye):undefined,
  update(){},
  dispose(){if(!live)return;live=false;sheet.dispose()}
 }
}
