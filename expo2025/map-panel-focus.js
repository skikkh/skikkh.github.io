// 一枚ごとに材質を持つ固定地図。実際に表側が映るフレームだけ原版を組む。
// 視点は主カメラの足元更新から渡す。反射カメラで解像度が切り替わるのを防ぐ。
import * as T from './lib/three.module.min.js'
import {rangePrint} from './east-plaza-posts.js'
export function mapPanelFocus(mobile){
  const pages=[],delta=new T.Vector3()
  const factor=mobile?2:3
  function add(mesh,draw,max=1024){
    const texture=mesh.material.uniforms.tex.value
    texture.anisotropy=mobile?4:8
    texture.minFilter=T.LinearMipmapLinearFilter
    texture.generateMipmaps=true
    const normal=mesh.getWorldDirection(new T.Vector3())
    const center=mesh.getWorldPosition(new T.Vector3())
    const scale=Math.min(factor,factor*1024/max)
    pages.push({normal,center,paint:rangePrint(texture,mesh,v=>draw(v*scale),6.5,8.3)})
  }
  let active=false
  function update(eye,visible){
    if(!active&&!visible)return
    active=visible
    for(const {normal,center,paint}of pages){
      delta.subVectors(eye,center)
      paint(delta.lengthSq(),visible&&delta.dot(normal)>.01)
    }
  }
  return {add,update}
}
