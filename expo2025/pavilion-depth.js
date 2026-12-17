// 近景を平面に戻す直前に、枠・正面の位置を保ったまま膜とガラスの見込みだけを縮める。
// 建具の奥行きが画面上で急に消え、室内の明るさまで一段跳ぶのを抑える。
import * as T from './lib/three.module.min.js'

const panels={
 '56':['P21 ',178.717804,153.810165,-.744715,.667382,9],
 '59':['P34 ',110.230118,178.873810,.667059,.745005,22],
 '77':['S12 白い格子',-286.45,15.12,-.997132,.07565,7.5]
}

export function pavilionDepth(key,meshes){
 const spec=panels[key]
 if(!spec)return
 const [name,x,z,s,c,limit]=spec,m=meshes.find(v=>v.name.startsWith(name))
 if(!m||m.geometry.attributes.insetDelta)return
 const g=m.geometry,p=g.attributes.position,mat=m.material
 const marker='vec4 world=vec4(position,1.);'
 if(!mat.vertexShader?.includes(marker)||!p.array)return
 const delta=new Float32Array(p.count)
 for(let i=0;i<p.count;i++){
  const d=(p.getX(i)-x)*s+(p.getZ(i)-z)*c
  if(key==='56'&&d<-.02)delta[i]=p.getY(i)>2.898?.029:.032
  if(key==='59'&&d<-.09)delta[i]=.120
  if(key==='77'&&d<-.02)delta[i]=d<-.322?.027:d>-.1?.032:0
 }
 g.setAttribute('insetDelta',new T.BufferAttribute(delta,1))
 const offset=new T.Vector2()
 mat.uniforms.insetOffset={value:offset}
 mat.vertexShader='attribute float insetDelta;\nuniform vec2 insetOffset;\n'+mat.vertexShader.replace(marker,marker+'\n  world.xz+=insetOffset*insetDelta;')
 mat.needsUpdate=true
 const eye=new T.Vector3(),previous=m.onBeforeRender
 m.onBeforeRender=function(renderer,scene,camera,...rest){
  previous.call(this,renderer,scene,camera,...rest)
  if(g.drawRange.start){offset.set(0,0);return}
  eye.setFromMatrixPosition(camera.matrixWorld)
  const a=eye.x-x,b=eye.z-z
  const distance=key==='77'?Math.hypot(Math.max(0,Math.abs(c*a-s*b)-7.13),s*a+c*b,Math.max(0,eye.y-6.64)):g.boundingBox.distanceToPoint(eye)
  const t=T.MathUtils.smoothstep(distance,limit*.62,limit-.16)
  offset.set(s*t,c*t)
 }
}
