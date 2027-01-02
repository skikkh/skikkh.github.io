// 東ゲート（0-9）の広場に面した柱の竪樋と、消火栓のホース格納箱。
// 協会の360度実写 95-0（柱 x=-26.04）、96-0（柱 x=-2.06）、97-0（柱 x=21.94）。元の3Dは白い角柱だけだった。
// 寸法は、柱の見付0.302mと目の高さ1.58mを物差しに写真から割り出した。奥行は推定。
// 座標は gates.js と同じ門の局所系（-z が会場の広場側）。写真に写った5本だけに付ける（98番の x=45.94 は設備担当Qの読み取り、94番の x=-50.04 はI29で追加。1本おきに並ぶ）。色は gates.js の既存の値。
import * as T from './lib/three.module.min.js'
export const drainColumns=[[-50.04,false,'94'],[-26.04,true,'95-0'],[-2.06,false,'96-0'],[21.94,true,'97-0'],[45.94,false,'98']]
const GATE=[556.63,-147.41,.77591,.63085],FACE=-13.1425
const PEARL=0xeeeae2,BASE=0x8e9494,SATIN=0x8a9094,RED=0xb4322d,GAP=0x55585b
export function gateDetails(scene,light){
 const name='東ゲートの竪樋と消火栓箱'
 if(scene.getObjectByName(name))return
 const P=[],N=[],C=[]
 const put=(g,x,y,z,c)=>{g=g.index?g.toNonIndexed():g;g.translate(x,y,z);const p=g.attributes.position,n=g.attributes.normal,k=[c>>16&255,c>>8&255,c&255].map(v=>v/255)
  for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(...k)}}
 const box=(x,y,z,w,h,d,c)=>put(new T.BoxGeometry(w,h,d),x,y,z,c)
 // 上下に立つ管。広場から見えない蓋は作らない
 const pipe=(x,a,b,z,d,c)=>put(new T.CylinderGeometry(d/2,d/2,b-a,14,1,true),x,(a+b)/2,z,c)
 for(const [x,cabinet]of drainColumns){
  const z=FACE-.055
  // 竪樋: 径0.085m。箱のある柱では箱の上端から、無い柱では床から、軒天まで
  pipe(x,cabinet?1.8:0,7.19,z,.085,PEARL)
  for(const [a,b]of [[.81,1.04],[3.92,4.2]])if(!cabinet||a>1.8)pipe(x,a,b,z,.099,PEARL)
  for(const y of [2.68,5.12])pipe(x,y-.008,y+.008,z,.103,PEARL)
  // 控え金物
  for(const y of [.22,1.42,3.83,5.03])if(!cabinet||y>1.8)for(const k of [-.012,.012])box(x,y+k,FACE-.03,.145,.008,.06,SATIN)
  if(!cabinet)continue
  const front=-13.53,w=.83,mid=front+.13
  box(x,.08,-13.30,1.16,.16,1.16,BASE)
  for(const k of [-1,1])for(const q of [front+.025,front+.235])box(x+k*(w/2-.025),.235,q,.05,.15,.05,PEARL)
  box(x,1.075,mid,w,1.53,.26,PEARL)
  box(x,1.855,mid,w+.02,.03,.285,PEARL)
  // 扉と上の板。間の細い目地が見えるように、暗い下地の上へ浮かせる
  box(x,1.085,front-.001,w-.05,1.47,.006,GAP)
  box(x,.955,front-.008,w-.064,1.19,.014,PEARL);box(x,1.687,front-.008,w-.064,.255,.014,PEARL)
  box(x+.325,.955,front-.02,.026,.125,.014,SATIN)
  for(const k of [-.2,.19])for(const y of [.465,.5])box(x+k,y,front-.019,.11,.014,.012,PEARL)
  const lamp=(r,q,c)=>{const g=new T.SphereGeometry(r,14,8,0,Math.PI*2,0,Math.PI/2);g.rotateX(-Math.PI/2);g.scale(1,1,.55);put(g,x,1.69,front-.015+q,c)}
  lamp(.054,0,RED)
  // 地中から上がり、箱の側面へ入る白い給水管。径0.155m
  const r=.155/2,px=x+.87,R=.13
  pipe(px,0,1.12-R,mid,.155,PEARL)
  const bend=new T.TorusGeometry(R,r,12,8,Math.PI/2);put(bend,px-R,1.12-R,mid,PEARL)
  const g=new T.CylinderGeometry(r,r,px-R-x-w/2,14,1,true);g.rotateZ(Math.PI/2);put(g,(px-R+x+w/2)/2,1.12,mid,PEARL)
 }
 const g=new T.BufferGeometry(),c=P.length/3
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 const [cx,cz,u,v]=GATE;g.rotateY(Math.atan2(v,-u));g.translate(cx,0,cz)
 // 117は gates.js の東ゲートの番号。夜、柱と同じ灯りが当たる。
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(c).fill(117),1));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(c*2),2))
 g.setIndex(Array.from({length:c},(_,i)=>i));g.computeBoundingSphere()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,0));m.name=name;scene.add(m)
}
