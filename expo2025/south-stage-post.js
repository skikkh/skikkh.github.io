// E15の足元に続く二つの付属物：名称柱と、芝生との境に並ぶ鎖の柵柱。
import * as T from './lib/three.module.min.js'
import {texture,releaseTexture} from './data.js'
import {chain,sign,signSize,signYaw} from './south-stage-plan.js'
import {kind,tag} from './south-stage-parts.js'
const V=(...p)=>new T.Vector3(...p)
const brown=tag(kind.paint,0x4a312b),link=tag(kind.gear,0x1d1a1a)
export function barrier(m,f){
 for(const [p,q] of chain){
  // 半球の重しと、頭に球を載せた細い柱。
  const rings=[[.132,0],[.130,.018],[.112,.050],[.078,.076],[.034,.090]]
  for(let i=1;i<rings.length;i++)m.tube(V(p,rings[i-1][1],q),V(p,rings[i][1],q),rings[i-1][0],brown,14,rings[i][0])
  m.tube(V(p,.085,q),V(p,.765,q),.0225,brown,10)
  m.tube(V(p,.735,q),V(p,.752,q),.031,brown,10)
  for(const [y,r,Y,R] of [[.758,.017,.774,.029],[.774,.029,.796,.029],[.796,.029,.812,.016]])m.tube(V(p,y,q),V(p,Y,q),r,brown,10,R)
 }
 // 一輪ずつ向きを替えた鎖。柱の上部からたるませる。
 for(let i=1;i<chain.length;i++){
  const a=V(chain[i-1][0],.70,chain[i-1][1]),b=V(chain[i][0],.70,chain[i][1]),l=a.distanceTo(b),n=Math.round(l/.034),drop=.17+.05*Math.sin(i*2.1)
  const at=t=>a.clone().lerp(b,t).add(V(0,-4*drop*t*(1-t),0)),side=b.clone().sub(a).setY(0).normalize().cross(V(0,1,0))
  for(let j=0;j<n;j++){
   const p=at(j/n),q=at((j+1.22)/n),e=(j%2?V(0,1,0):side).clone().multiplyScalar(.0085)
   for(const s of [-1,1])f.tube(p.clone().addScaledVector(e,s),q.clone().addScaledVector(e,s),.0031,link,4)
  }
 }
}
// 赤い枠の番号と縦書き。面は北北西を向き、広場の西から斜めに読める。
const label='south-stage-sign',yaw=signYaw,[W,H,D]=signSize,right=[-Math.sin(yaw),Math.cos(yaw)],front=[-Math.cos(yaw),-Math.sin(yaw)]
export function nameCase(m){
 const [p,q]=sign,a=Math.atan2(right[1],right[0])
 m.box(V(p,.008,q),W+.18,.016,D+.24,tag(kind.slab,0x9b9993),a)
 m.box(V(p,.016+H*.5,q),W,H,D,tag(kind.gear,0x18181b),a)
}
// 印刷だけを一枚の面にする。裏面は会期の写真で確認できず、無地のまま残す。
export function namePrint(light){
 const o=D*.5+.0015,w=W*.5-.004,at=(s,y)=>[sign[0]+right[0]*s+front[0]*o,y,sign[1]+right[1]*s+front[1]*o]
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([...at(-w,.031),...at(w,.031),...at(w,H+.001),...at(-w,H+.001)],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2))
 g.setAttribute('normal',new T.Float32BufferAttribute([0,1,2,3].flatMap(()=>[front[0],0,front[1]]),3))
 g.setIndex([0,1,2,0,2,3])
 const m=light.material(10,new T.Texture(),[1,1,1]),mesh=new T.Mesh(g,m)
 m.side=T.DoubleSide
 mesh.name='南舞台 名称柱の文字';mesh.visible=false
 let live=true
 const request=texture(label)
 request.then(t=>{
  if(!live)return
  t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8
  m.uniforms.tex.value=t;mesh.visible=true
 },()=>{})
 // 区画を手放すときは材質の解放に合わせて画像も返す。
 m.addEventListener('dispose',()=>{live=false;releaseTexture(label,request)})
 return mesh
}
