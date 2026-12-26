// らぽっぽファーム（18-1）。会期中のテラス席と注文口。
// 外の骨組み・花壇・看板・天幕は既存の形をそのまま使い、写真板だった注文窓4枚と扉1枚だけを開ける。
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {builder,farmMaterial,glassMaterial} from './hall-b18-1-kit.js'
import {decks,railings,frames,awnings,strings,furniture,queue} from './hall-b18-1-terrace.js'
import {openCounter,kitchen,panes} from './hall-b18-1-kitchen.js'
import {signs} from './hall-b18-1-signs.js'
import {plants,foliage,lamps} from './hall-b18-1-plants.js'
import {food} from './hall-b18-1-food.js'
import {sheet} from './hall-b18-1-print.js'
import {floor as walk,place} from './hall-b18-1-plan.js'

export function installHall({meshes,light,renderer,mobile,terrainMap}){
  const ink=sheet(T,mobile);fixedPrint(ink)
  openCounter(meshes)
  const b=builder(),g=builder()
  decks(b,mobile);railings(b);frames(b);awnings(b,mobile);furniture(b);queue(b)
  kitchen(b);panes(g);signs(b);food(b,g)
  const bulbs=strings(b,mobile),leaves=plants(b,mobile)
  const add=(mesh,name)=>{if(name)mesh.name=name;meshes.push(mesh);return mesh}
  add(new T.Mesh(b.geometry(),farmMaterial(light,ink)),'らぽっぽファームのテラスと注文口')
  const clear=add(new T.Mesh(g.geometry(),glassMaterial(light)),'らぽっぽファームの硝子');clear.renderOrder=2
  const leaf=add(foliage(leaves,farmMaterial(light,ink),mobile)),lamp=add(lamps(bulbs,farmMaterial(light,ink)))
  const centre=place(-1.8,1.5,-1.5),far=mobile?48:85
  let done=false
  return {
    floor:(x,z,eye)=>walk(x,z,eye,terrainMap?.ground),
    // 遠くでは細かい葉・電球・硝子を描かない。
    update(camera){
      const p=camera.position,near=Math.hypot(p.x-centre[0],p.y-centre[1],p.z-centre[2])<far
      if(lamp.visible!==near)leaf.visible=lamp.visible=clear.visible=near
    },
    dispose(){
      if(done)return
      done=true;leaf.dispose();lamp.dispose();ink.dispose()
    }
  }
}
