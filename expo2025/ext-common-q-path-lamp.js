// 静けさの森の足元灯（共通部品Q）。細い柱に、薄い円い笠が載る型。42本。
// 形は協会の公式VR 391・357・381番の3枚から。笠の直径14cm、厚さ2cm、柱の太さは笠の約0.11倍。色は前の値のまま。
// 前は、道に沿って約6mおきに円く並べた47本と、約11mおきの箱形40本の2組が同じ道に重なっていた。
// 実物は1組だけなので、47本の組をやめ、箱形の組をこの型に替えた。9本は写真の笠の方位と仰角から置いた。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
const profile=[[0,1],[.022,.9985],[.045,.994],[.0635,.987],[.0695,.982],[.070,.978],[.0695,.968],[.0665,.965],[.026,.963],[.0225,.955],[.0135,.915],[.0085,.86],[.0085,.03],[.019,.03],[.019,0]]
const height=.524
export function pathLamps(group,rows,ground,body,emissive,shade){
  const pole=new T.LatheGeometry([...profile].reverse().map(([r,y])=>new T.Vector2(Math.max(r,1e-4),y)),20)
  const put=batch(group,body,pole),ring=batch(group,emissive,new T.CylinderGeometry(.056,.052,.003,16))
  for(const [x,z] of rows){
    const y=ground(x,z)
    put(x,y,z,1,height,1,shade)
    // 発光面は笠の裏。上からは見えず、足元だけを照らす。
    ring(x,y+height-.021,z,1,1,1,0xffd68c)
  }
  put.add();ring.add()
}
