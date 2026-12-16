// 屋上内周の1〜5号機前と降り口。5号機で測色した頂点色を使い、木床や鋼材と照明の計算を分ける。
import * as T from './lib/three.module.min.js'
export const guideBase=new T.Color(150/255,140/255,138/255)
export const guideRib=new T.Color(155/255,148/255,147/255)
export function guideMaterial(light){
  const mat=light.material(1,null,[1,1,1],true)
  delete mat.defines.PAVING
  return mat
}
