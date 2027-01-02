// 水辺の広場の、先に黒い横長の箱を吊った柱2本（共通部品Q）。箱は前面が一面の網で、柱の先の腕と弓形の金具で下げてある。拡声器と見られるが、型番は確かめていない。
// 位置は会期の測量点群。高さ、箱の形と向きは協会の360度実写 237、238、240、241、243、234。色は前からある黒い角柱と円い笠の街灯と同じ。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const POLE=0x555454,BODY=0x333436,NET=0x0c0d0f,METAL=0x232628
// X, Z, 柱の高さ, 箱の前面の向き(rad、東から南へ)
export const speakerPoles=[[-44.59,180.03,5.95,1.868],[-78.38,170.01,6.15,1.658]]
export const speakerPoleTree=(x,z)=>speakerPoles.some(([a,b])=>Math.abs(a-x)<.45&&Math.abs(b-z)<.45)
export function speakerPoleRow(scene,light,ground){
  const group=new T.Group();group.name='拡声器の柱';scene.add(group)
  const pos=[],nor=[],col=[],idx=[],p=new T.Vector3(),n=new T.Vector3(),tone=new T.Color(),shade=contacts(group)
  const add=(g,hex,m)=>{const a=g.attributes,at=pos.length/3,q=new T.Matrix3().getNormalMatrix(m);tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(q).normalize();pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(tone.r,tone.g,tone.b)}
    if(g.index)for(const i of g.index.array)idx.push(at+i);else for(let i=0;i<a.position.count;i++)idx.push(at+i)}
  // 箱の横顔（u=前後、v=上下）。前が高さ.52、底は後ろへ上がり、背は中ほどで折れる
  const side=new T.Shape([[.275,-.26],[.275,.26],[-.225,.26],[-.27,.03],[-.225,-.15]].map(v=>new T.Vector2(...v)))
  const box=new T.ExtrudeGeometry(side,{depth:.752,bevelEnabled:true,bevelThickness:.014,bevelSize:.012,bevelOffset:-.012,bevelSegments:2}).translate(0,0,-.376)
  for(const [x,z,h,t]of speakerPoles){
    const y=ground(x,z)||0,base=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationY(-t)),at=(u,v,w)=>base.clone().multiply(new T.Matrix4().makeTranslation(u,v,w))
    add(new T.LatheGeometry([[0,0],[.072,0],[.072,.006],[.0572,.008],[.0572,h-.004],[.054,h],[0,h+.001]].map(v=>new T.Vector2(...v)),24),POLE,base)
    // 腕、上下の帯金具、斜めの受け
    const a=h-.25
    for(const v of [a,a-.17]){add(new T.TorusGeometry(.061,.009,6,24).rotateX(Math.PI/2),METAL,at(0,v+.03,0));add(new T.TorusGeometry(.061,.009,6,24).rotateX(Math.PI/2),METAL,at(0,v-.03,0))}
    add(new T.BoxGeometry(.46,.04,.04),METAL,at(.285,a,0))
    add(new T.BoxGeometry(.38,.025,.03),METAL,at(.235,a-.085,0).multiply(new T.Matrix4().makeRotationZ(.44)))
    // 弓形の金具。上の横棒と、箱の両脇へ下りる足
    const yoke=at(.39,a,0);add(new T.CylinderGeometry(.045,.045,.02,20),METAL,yoke.clone().multiply(new T.Matrix4().makeTranslation(0,.03,0)));add(new T.CylinderGeometry(.014,.014,.13,12),METAL,yoke.clone().multiply(new T.Matrix4().makeTranslation(0,-.01,0)))
    add(new T.BoxGeometry(.05,.012,.84),METAL,yoke.clone().multiply(new T.Matrix4().makeTranslation(0,-.055,0)))
    for(const e of [-1,1]){add(new T.BoxGeometry(.05,.33,.008),METAL,yoke.clone().multiply(new T.Matrix4().makeTranslation(0,-.215,.416*e)));add(new T.CylinderGeometry(.034,.034,.03,16).rotateX(Math.PI/2),METAL,yoke.clone().multiply(new T.Matrix4().makeTranslation(0,-.36,.408*e)))}
    const b=at(.41,h-.67,0).multiply(new T.Matrix4().makeRotationZ(-.095))
    add(box,BODY,b);add(new T.BoxGeometry(.01,.485,.735),NET,b.clone().multiply(new T.Matrix4().makeTranslation(.2745,0,0)))
    // 柱から箱へ下りる線
    add(new T.TubeGeometry(new T.CatmullRomCurve3([[.055,a-.24,.02],[.03,a-.36,.09],[.09,a-.47,.07],[.16,a-.42,.02]].map(v=>new T.Vector3(...v))),16,.006,6),NET,base)
    shade(x,z,.24,.24,.42,0,y+.003,.09)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
  const paint=light.material(9,null,[1,1,1],true);paint.vertexColors=true
  const m=new T.Mesh(g,paint);m.name='拡声器の柱';group.add(m);shade.add()
  return q=>{group.visible=speakerPoles.some(([x,z])=>(q.x-x)**2+(q.z-z)**2<170**2)}
}
