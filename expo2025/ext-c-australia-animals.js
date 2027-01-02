// オーストラリア館（31-4）の前庭の2体の像（エミューとカンガルー）。近くでは桃色と朱色なのに、約28m離れると、
// 同じ仕上げにまとめられた木の部品と同じ薄茶色に戻っていた。元の面はそのまま使い、色だけを近くの形と同じにする。
// 色の値は近くの形（australia-visit.js の spans）と同じ。形と置き場所は変えていない。
import * as T from './lib/three.module.min.js'
export const FIGURES=[[1434,2078,[.890,.090,.549]],[2550,3524,[.894,.263,.133]]]
export function farAnimals(scene,light){
 let base;scene.traverse(m=>{if(m.isMesh&&m.userData.group===208)base=m})
 const g=base?.geometry;if(g?.index?.count!==3656*3)return null
 const p=g.attributes.position,I=g.index.array,saved=[],P=[],C=[]
 for(const [from,to,color]of FIGURES){
  const ids=I.slice(from*3,to*3);saved.push(ids)
  for(const i of ids){P.push(p.getX(i),p.getY(i),p.getZ(i));C.push(...color)}
  for(let i=from*3;i<to*3;i+=3)I[i+2]=I[i+1]
 }
 g.index.needsUpdate=true
 const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('color',new T.Float32BufferAttribute(C,3))
 b.setIndex(Array.from({length:P.length/3},(_,i)=>i));b.computeVertexNormals()
 const mesh=new T.Mesh(b,light.material(5,null,[1,1,1],true));mesh.name='オーストラリア館の前庭の2体の像（離れて見る形）'
 base.add(mesh);g.userData.farAnimals={mesh,saved}
 return mesh
}
