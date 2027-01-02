// 四角の印刷面を1枚にまとめた案内図。手前の1面だけ同じ原図から再組版する。
// UV自体を変えないので、色・照明・透過の領域や裏の図柄は遠景と同じ。
import {inked} from './ext-l-ink.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'

export function mapDetail(art,light,paint,count,sw=2048,sh=2048){
  const g=art.geometry,normal=art.material,n=g.index.count
  const {position,uv}=g.attributes
  const mobile=innerWidth<800||navigator.maxTouchPoints>1
  const faces=[]
  for(let i=0;i<count;i++){
    const at=4*i,a=g.index.getX(i*6)
    if(a!==at)throw Error('案内図の面順を確認してください')
    const lo=new T.Vector3().fromBufferAttribute(position,at)
    const hi=new T.Vector3().fromBufferAttribute(position,at+2)
    const right=new T.Vector3().fromBufferAttribute(position,at+1).sub(lo)
    const up=new T.Vector3().fromBufferAttribute(position,at+3).sub(lo)
    const w=right.length(),center=lo.lerp(hi,.5)
    const face=new T.Vector3().crossVectors(right,up).normalize()
    // 各面とも裁ち落とし2pxを除いた領域がUV。
    const x=Math.round(uv.getX(at)*sw)-2,y=Math.round((1-uv.getY(at+2))*sh)-2
    const a1=Math.round(uv.getX(at+2)*sw)+2-x,b1=Math.round((1-uv.getY(at))*sh)+2-y
    const scale=Math.min(mobile?2:3,(mobile?2048:3072)/Math.max(a1,b1))
    faces.push({start:6*i,center,face,right:right.normalize(),w,frame:[x,y,a1,b1,scale]})
  }
  const tex=new T.CanvasTexture(null)
  tex.anisotropy=8
  const detail=light.material(normal.uniforms.kind.value,tex,[1,1,1])
  const region=new T.Vector4()
  detail.side=normal.side
  detail.uniforms.printBox={value:region}
  normal.uniforms.printBox={value:new T.Vector4(0,0,1,1)}
  detail.fragmentShader=normal.fragmentShader='uniform vec4 printBox;\n'+
    normal.fragmentShader.replaceAll('texture2D(tex,U)','texture2D(tex,(U-printBox.xy)*printBox.zw)')
  normal.userData.wholeInk=true
  const both=[normal,detail],delta=new T.Vector3()
  let active=null
  detail.onBeforeRender=()=>{
    if(!active||tex.image)return
    // 字は全体の面に付けた輪郭の字がそのまま見える。拡大用の絵には入れない。
    tex.image=inked(detail,tex,()=>paint(active.frame))
    fixedPrint(tex);tex.needsUpdate=true
  }
  return eye=>{
    let next=null,minimum=Infinity
    for(const f of faces){
      delta.subVectors(eye,f.center)
      const d=delta.lengthSq()
      if(d>(f===active?7:5.8)**2)continue
      const front=delta.dot(f.face)
      if(front<.08)continue
      const bend=Math.max(0,Math.abs(delta.dot(f.right))-f.w*.5)
      const score=(d+2*bend*bend)*(f===active?.76:1)
      if(score<minimum){minimum=score;next=f}
    }
    if(active===next)return
    if(tex.image){tex.dispose();tex.image=null;tex.onUpdate=null}
    g.clearGroups()
    active=next
    if(!next){art.material=normal;return}
    const {start,frame:[x,y,w,h]}=next
    region.set(x/sw,1-(y+h)/sh,sw/w,sh/h)
    // 直前の面を二重描画しない。近づかなければ従来の描画1回と縮小印刷のみ。
    if(start)g.addGroup(0,start,0)
    g.addGroup(start,6,1)
    if(start+6<n)g.addGroup(start+6,n-start-6,0)
    art.material=both
  }
}
