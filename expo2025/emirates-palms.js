// 061　角の51本と同じ局所座標。ガラスを通した点群で上下の断面を照合できた15本。
import * as T from './lib/three.module.min.js'
const extra=[[-5.647,-38.505,.600],[-6.653,-36.498,.904],[-1.613,-36.478,.704],[2.357,-36.476,.579],[-3.632,-32.456,.897],[10.422,-23.441,.763],[30.368,-23.439,.788],[28.364,-21.373,.648],[20.327,-20.456,.774],[16.358,-18.450,.598],[26.363,-17.415,.602],[16.372,-14.465,.792],[12.357,-13.439,.618],[.314,-12.486,.892],[-6.705,-4.536,.638]]
export function emiratesPalms(meshes){
 const base=meshes.find(m=>m.userData.label==='3-47-0')
 const root=base?.getObjectByName('外装061')
 if(!root)return
 const item=root.children.find(m=>m.geometry?.attributes.position.count===51*48&&m.geometry.index?.count===51*144)
 if(!item)return
 const {index,attributes:{position}}=base.geometry
 if(index.count!==26641*3)return
 // 既存の51本も壁上端で途切れず、実際にある屋根面に接する位置を取る。
 root.updateMatrix()
 const inv=root.matrix.clone().invert(),roof=[]
 for(let k=10473;k<=10484;k++){
  const tri=[0,1,2].map(i=>new T.Vector3().fromBufferAttribute(position,index.getX(3*k+i)).applyMatrix4(inv))
  if(tri.some(v=>v.y<9.85||v.y>16.42))return
  roof.push(tri)
 }
 const previous=item.geometry,p=Array.from(previous.attributes.position.array),ix=Array.from(previous.index.array)
 if(!previous.attributes.venue)return
 for(const [x,z,r] of extra){
  const start=p.length/3
  for(let j=0;j<24;j++){
   const a=j*Math.PI/12,u=x+r*Math.sin(a),v=z+r*Math.cos(a)
   p.push(u,-.02,v,u,0,v)
   const m=start+2*j,n=start+2*((j+1)%24)
   ix.push(m,n,m+1,m+1,n,n+1)
  }
 }
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,1,0)),hit=new T.Vector3()
 for(let k=3;k<p.length;k+=6){
  ray.origin.set(p[k],0,p[k+2])
  if(!roof.some(([a,b,c])=>ray.intersectTriangle(a,b,c,false,hit)))return
  p[k+1]=hit.y
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(p.length/3).fill(previous.attributes.venue.getX(0)),1))
 g.setIndex(ix);g.computeVertexNormals()
 item.geometry=g;item.name='P18 ガラス奥の柱'
 previous.dispose()
}
