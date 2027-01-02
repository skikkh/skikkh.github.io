// 西の乗り場の道の前に並ぶ、金具付きの低い黒い角柱10本（共通部品Q）。5本ずつ背中合わせの2列。用途は確かめていない。
// 位置は協会の360度実写 932、933、935 の足元28点を一度に解き（残差1.7画素）、空中写真の影の中心へ約0.35m寄せた。
// 太さ、高さ、金具の高さは同じ実写からの読み取り。色は前からある設備の黒と金物の色。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const BODY=0x232628,STEEL=0x9aa1a5,HOLE=0x0c0d0f
export const WIDE=.125,TALL=.70
const X=-415.30,Z=-158.30,A=.279,DU=.532,DV=.587
// [X,Z,金具の向く方位(rad、東から南へ)]
export const slotPosts=[0,1].flatMap(n=>[-2,-1,0,1,2].map(i=>{
  const u=i*DU,v=(n-.5)*DV,c=Math.cos(A),s=Math.sin(A)
  return [X+u*c-v*s,Z+u*s+v*c,A+(n?1:-1)*Math.PI/2]
}))
// 局所の+Xが金具の面
function shape(){
  const pos=[],nor=[],col=[],idx=[],tone=new T.Color(),w=WIDE/2
  const add=(g,hex,x=0,y=0,z=0)=>{
    const a=g.attributes,at=pos.length/3;tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<a.position.count;i++){pos.push(a.position.getX(i)+x,a.position.getY(i)+y,a.position.getZ(i)+z);nor.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));col.push(tone.r,tone.g,tone.b)}
    if(g.index)for(const i of g.index.array)idx.push(at+i);else for(let i=0;i<a.position.count;i++)idx.push(at+i)
  }
  const e=.004,s=new T.Shape();s.moveTo(-w+e,-w);for(const [a,b]of [[w-e,-w],[w,-w+e],[w,w-e],[w-e,w],[-w+e,w],[-w,w-e],[-w,-w+e]])s.lineTo(a,b)
  add(new T.ExtrudeGeometry(s,{depth:TALL-e,bevelEnabled:true,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:1,curveSegments:1}).rotateX(-Math.PI/2),BODY)
  for(const y of [.535,.265]){
    // 上が広く下が細い金具と、その下の口
    const t=new T.Shape();t.moveTo(-.02,.042);for(const [a,b]of [[.02,.042],[.018,.026],[.010,.014],[.011,-.04],[-.011,-.04],[-.010,.014],[-.018,.026]])t.lineTo(a,b)
    add(new T.ExtrudeGeometry(t,{depth:.007,bevelEnabled:false}).rotateY(Math.PI/2),STEEL,w,y,0)
    add(new T.CircleGeometry(.016,18).scale(1.15,.7,1).rotateY(Math.PI/2),HOLE,w+.0012,y-.064,0)
    add(new T.TorusGeometry(.0165,.0022,5,18).scale(1.15,.7,1).rotateY(Math.PI/2),BODY,w+.0012,y-.064,0)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
  return g
}
export function slotPostRow(scene,light,ground,list=slotPosts){
  const group=new T.Group();group.name='金具付きの黒い角柱';scene.add(group)
  const paint=light.material(9,null,[1,1,1],true);paint.vertexColors=true
  const m=new T.InstancedMesh(shape(),paint,list.length),o=new T.Object3D(),shade=contacts(group)
  list.forEach(([x,z,t],i)=>{const y=ground(x,z)||0;o.position.set(x,y,z);o.rotation.set(0,-t,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);shade(x,z,WIDE,WIDE,.42,-t,y+.003,.1)})
  m.name='黒い角柱';m.computeBoundingSphere();group.add(m);shade.add()
  return p=>{group.visible=(p.x-X)**2+(p.z-Z)**2<110**2&&p.y<60}
}
