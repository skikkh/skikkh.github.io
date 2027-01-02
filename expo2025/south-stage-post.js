// E15の足元に続く二つの付属物：名称柱と、芝生との境に並ぶ鎖の柵柱。
import * as T from './lib/three.module.min.js'
import {follow,record} from './ext-l-ink.js'
import {pen} from './ext-common-l-print.js'
import {fit,one} from './ext-l-serbia.js'
import {column,side} from './ext-l-slab-words.js'
import {chain,southChain,sign,signSize,signYaw} from './south-stage-plan.js'
import {kind,tag} from './south-stage-parts.js'
const V=(...p)=>new T.Vector3(...p)
const brown=tag(kind.paint,0x4a312b),link=tag(kind.gear,0x1d1a1a)
export function barrier(m,f){fence(m,f,chain);fence(m,f,southChain)}
function fence(m,f,chain){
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
const yaw=signYaw,[W,H,D]=signSize,right=[-Math.sin(yaw),Math.cos(yaw)],front=[-Math.cos(yaw),-Math.sin(yaw)]
export function nameCase(m){
 const [p,q]=sign,a=Math.atan2(right[1],right[0])
 m.box(V(p,.008,q),W+.18,.016,D+.24,tag(kind.slab,0x9b9993),a)
 m.box(V(p,.016+H*.5,q),W,H,D,tag(kind.gear,0x18181b),a)
}
// 字は画像にせず、輪郭から塗る。文面は協会の360度実写669番（いちばん下の「南」は草の陰で上の端だけ写る）と、元の印刷の図のとおり。
const white='#ece8e3'
function words(p){
 const {c}=p
 c.fillStyle='#0f0f11';c.fillRect(0,0,256,1204)
 c.fillStyle='#be1c20';c.beginPath();c.moveTo(87,60);c.lineTo(159,60);c.arc(159,107.5,47.5,-Math.PI/2,Math.PI/2);c.lineTo(87,155);c.arc(87,107.5,47.5,Math.PI/2,Math.PI*1.5);c.fill()
 fit(p,'E',65,92,128,54,white,600);fit(p,'15',121,183,128,54,white,600)
 column(p,'ポップアップステージ',153,164,860,60,white,600);one(p,'南',153,952,60,white,600)
 side(p,'Pop-Up Stage South',87,186,597,27,white)
}
// 印刷だけを一枚の面にする。裏面は会期の写真で確認できず、無地のまま残す。
export function namePrint(light){
 const o=D*.5+.0015,w=W*.5-.004,at=(s,y)=>[sign[0]+right[0]*s+front[0]*o,y,sign[1]+right[1]*s+front[1]*o]
 const g=new T.BufferGeometry(),cv=document.createElement('canvas')
 cv.width=256;cv.height=1204;words(pen(record(cv)))
 g.setAttribute('position',new T.Float32BufferAttribute([...at(-w,.031),...at(w,.031),...at(w,H+.001),...at(-w,H+.001)],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
 g.setAttribute('normal',new T.Float32BufferAttribute([0,1,2,3].flatMap(()=>[front[0],0,front[1]]),3))
 g.setIndex([0,1,2,0,2,3])
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.NoColorSpace;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=8
 const m=light.material(10,tex,[1,1,1]),mesh=new T.Mesh(g,m)
 m.side=T.DoubleSide;mesh.name='南舞台 名称柱の文字';follow(m,tex)
 m.addEventListener('dispose',()=>tex.dispose())
 return mesh
}
