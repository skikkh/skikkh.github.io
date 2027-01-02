import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {inked,follow} from './ext-l-ink.js'

// 手描きの固定表示専用。座標・UVと材質は同じ時点で生成し、印刷だけを実際の描画まで待つ。
// 反射が先に映る場合も、その1回目で作る。時刻や距離で内容を更新する物は対象外。
export function printedPanel(light,kind,make,tint=[1,1,1]){
  const tex=new T.CanvasTexture(null)
  tex.anisotropy=4
  const mat=light.material(kind,tex,tint)
  return firstPrint(mat,tex,make)
}

export function firstPrint(mat,tex,make){
  function arm(){
    const previous=mat.onBeforeRender
    mat.onBeforeRender=function(...args){
      const image=inked(mat,tex,make)
      tex.image=image
      fixedPrint(tex)
      tex.needsUpdate=true
      mat.onBeforeRender=previous
      follow(mat,tex)
      return mat.onBeforeRender.apply(this,args)
    }
  }
  arm()
  // 区画と一緒に材質が破棄されたら印刷も返す。携帯では絵を縮めてあるので、もし再び描くときは描き直す。
  mat.addEventListener('dispose',()=>{
    if(!tex.image)return
    tex.dispose()
    tex.image=null
    arm()
  })
  return mat
}

// 案内地図が参照する区分だけを、従来の作画時点で確定。2mおきに4成分、1図20,064バイト。
// 透視図や地面の後続補正で、既設の印刷物まで変わらないようにする。
export function mapPrint(nav,draw){
  const {plan,texture}=nav.park,[w,h]=plan.span
  const width=Math.ceil(w/2),height=Math.ceil(h/2),data=new Uint8Array(width*height*4)
  const source=texture.image
  for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
    const i=4*(Math.round(x*plan.scale)+source.width*Math.round(y*plan.scale))
    const j=2*(x+y*width)
    for(let c=0;c<4;c++)data[j+c]=source.data[i+c]
  }
  const park={plan:{origin:plan.origin.slice(),span:[w,h],scale:.5},texture:{image:{data,width,height}}}
  return ()=>draw({park})
}
