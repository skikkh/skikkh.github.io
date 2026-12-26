// L01 ギャラリーWEST（建物24-12、フューチャーライフヴィレッジ）。杉板の二棟と大屋根の下の中庭、大小二つの展示室。
// 2025年10月9日の「障害者の文化芸術国際フェスティバル〈美術展〉」の状態で組む。根拠と残差は 調査/返却 の記録。
import * as T from './lib/three.module.min.js'
import {along} from './wind-forms.js'
import {builder,plates,surface,print,contact,acrylic,spots} from './hall-l01-kit.js'
import {floorLevel} from './hall-l01-plan.js'
import {coat,openings,facade,pavement,rooms,lights} from './hall-l01-shell.js'
import {show} from './hall-l01-show.js'
import {sheet,posters} from './hall-l01-print.js'
export function installHall({meshes,light,mobile}){
 const cut=openings(meshes),kit=builder(),glass=plates(),ground=plates(),book=plates(),parts=[]
 pavement(kit);rooms(kit,spots);lights(kit,spots);show(kit,glass,ground);posters(book)
 const add=(name,geometry,material,order=0)=>{const m=new T.Mesh(geometry,material);m.name='L01 '+name;m.matrixAutoUpdate=false;m.renderOrder=order;parts.push(m);return m}
 add('展示室と中庭',kit.geometry(),surface(light))
 const signs=add('幕と案内板',book.geometry(),print(light));signs.visible=false
 const shadows=add('足元の影',ground.geometry(),contact(light),2),box=add('透明の展示箱',glass.geometry(),acrylic(light),3)
 meshes.push(...parts)
 // 外装の板は既存の杉板と同じ材質を共用する。材質は区画の訪問をまたいで残るので、ここでは形だけを持つ。
 let shell=null
 if(cut.mesh){shell=facade().mesh(cut.mesh.material,'L01 '+coat);shell.matrixAutoUpdate=false;(cut.mesh.parent??cut.mesh).add(shell)}
 let closed=false,texture=null
 function update(camera){
  if(closed||!camera)return
  const [a,b]=along(camera.position.x,camera.position.z),d=Math.hypot(a-9,b-112)
  if(d<62&&!texture){texture=sheet(mobile)??{dispose(){}};if(texture.isTexture){signs.material.uniforms.map.value=texture;signs.visible=true}}
  shadows.visible=box.visible=d<80
 }
 function dispose(){
  if(closed)return;closed=true
  cut.restore();texture?.dispose();texture=null
  if(shell){shell.removeFromParent();shell.geometry.dispose();shell=null}
 }
 return {floor:floorLevel,update,dispose,parts,counts:cut.counts,get shell(){return shell}}
}
