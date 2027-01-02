// 草と低い株を、区画ごとに分けて置く。カメラの外の区画は描かず、離れた区画は粗い形にする。
// 近く(38m以内)は元の形のまま。中くらいは葉を3枚に1枚、遠くは8枚に1枚にし、その分だけ葉を太くして見た目の量を保つ。
import * as T from './lib/three.module.min.js'
const CELL=12,MID=38,FAR=80
// shapesは[近い形,中の形,遠い形]。putは項目を行列に変える。goneより先は描かない（床の色が受け持つ）。
export function field(root,name,shapes,leaf,items,put,gone){
 const cells=new Map(),m=new T.Matrix4(),p=new T.Vector3()
 for(const q of items){const k=Math.floor(q[0]/CELL)+','+Math.floor(q[1]/CELL);(cells.get(k)||cells.set(k,[]).get(k)).push(q)}
 const group=new T.Group();group.name=name
 for(const list of cells.values()){
  const all=list.map(q=>put(q,new T.Matrix4())),mid=new T.Vector3()
  for(const a of all)mid.add(p.setFromMatrixPosition(a));mid.divideScalar(all.length)
  const lod=new T.LOD();lod.name=name+'の区画';lod.position.copy(mid)
  shapes.forEach((shape,i)=>{
   const o=new T.InstancedMesh(shape,leaf,all.length)
   all.forEach((a,j)=>{m.copy(a);m.elements[12]-=mid.x;m.elements[13]-=mid.y;m.elements[14]-=mid.z;o.setMatrixAt(j,m)})
   o.computeBoundingSphere();o.name=name;lod.addLevel(o,[0,MID,FAR][i],.04)
  })
  const none=new T.Object3D();none.name=name+'の先';lod.addLevel(none,gone,.04)
  lod.updateMatrix();group.add(lod)
 }
 root.add(group);group.updateMatrixWorld(true)
 return group
}
