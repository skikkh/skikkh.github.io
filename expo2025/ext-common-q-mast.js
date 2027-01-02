// 背の高い銀色の設備の柱（共通部品Q）。下は径267mm、途中から径165mmの鋼管。先に白い箱が3つ、三方へ向けて付く。用途は確かめていない。
// 1本目の位置は会期の測量点群、形は協会の360度実写 68。2本目は実写 883、885、886、887、874 の5地点から解き、市の空中写真の白い点と0.2m以内で合う。
// 色は前からある設備柱の箱と金物の色。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const STEEL=0x9aa1a5,BOX=0xaaaeb0,DARK=0x5e6264
// X, Z, 高さ, 太さが変わる高さ, [箱の向き(rad、東から南へ), 箱の中心の高さ]
export const masts=[[-124.42,-113.97,14.65,3.55,[[.384,14.0],[-1.71,13.48],[2.478,13.25]]],
  [-219.26,88.96,14.9,3.88,[[3.71,14.05],[1.25,13.9],[-.3,13.84]]]]
export const mastTree=(x,z)=>masts.some(([a,b])=>Math.abs(a-x)<.45&&Math.abs(b-z)<.45)
export function mastRow(scene,light,ground){
  const group=new T.Group();group.name='銀色の設備の柱';scene.add(group)
  const pos=[],nor=[],col=[],idx=[],p=new T.Vector3(),n=new T.Vector3(),tone=new T.Color(),shade=contacts(group)
  const add=(g,hex,m)=>{const a=g.attributes,at=pos.length/3,q=new T.Matrix3().getNormalMatrix(m);tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(q).normalize();pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(tone.r,tone.g,tone.b)}
    if(g.index)for(const i of g.index.array)idx.push(at+i);else for(let i=0;i<a.position.count;i++)idx.push(at+i)}
  for(const [x,z,h,step,boxes]of masts){
    const y=ground(x,z)||0,base=new T.Matrix4().makeTranslation(x,y,z)
    add(new T.LatheGeometry([[0,0],[.134,0],[.134,step-.02],[.128,step-.004],[.0826,step],[.0826,h-.05],[.07,h-.014],[.04,h],[0,h+.002]].map(v=>new T.Vector2(...v)),28),STEEL,base)
    for(const [t,b]of boxes){
      const at=(u,v,w)=>base.clone().multiply(new T.Matrix4().makeRotationY(-t)).multiply(new T.Matrix4().makeTranslation(u,v,w))
      for(const k of [-.09,.09]){add(new T.TorusGeometry(.087,.008,5,20).rotateX(Math.PI/2),DARK,at(0,b+k,0));add(new T.BoxGeometry(.2,.03,.05),DARK,at(.18,b+k,0))}
      add(new T.BoxGeometry(.012,.26,.07),DARK,at(.1,b,0));add(new T.BoxGeometry(.012,.26,.09),DARK,at(.274,b,0))
      add(new T.BoxGeometry(.3,.42,.17),BOX,at(.43,b,0))
      add(new T.BoxGeometry(.006,.37,.13),DARK,at(.581,b,0))
      for(let k=-3;k<=3;k++)add(new T.BoxGeometry(.008,.37,.006),BOX,at(.584,b,k*.02))
      for(const e of [-1,1]){add(new T.BoxGeometry(.32,.018,.012),BOX,at(.43,b+.205*e,.088));add(new T.BoxGeometry(.32,.018,.012),BOX,at(.43,b+.205*e,-.088))}
    }
    shade(x,z,.4,.4,.5,0,y+.003,.17)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
  const paint=light.material(9,null,[1,1,1],true);paint.vertexColors=true
  const m=new T.Mesh(g,paint);m.name='銀色の設備の柱';group.add(m);shade.add()
  return q=>{group.visible=masts.some(([x,z])=>(q.x-x)**2+(q.z-z)**2<260**2)}
}
