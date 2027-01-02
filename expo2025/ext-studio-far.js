// サテライトスタジオ東（61群）・西（88群）を離れて見るときの軽い形。近くで見る木の皮の壁は明るい茶色だが、
// 軽い形は黒に近い茶色で、近づくと急に色が変わっていた。壁の面だけを近景の平均の色にそろえる。屋根には触れない。
// 協会の360度実写 Chowa-32（37-0）でも、離れて見た壁は明るい茶色。
import * as T from './lib/three.module.min.js'

// 東の棟は、北東の角の切り欠きの壁だけが銀色の塗装（近くの形と同じ範囲。設計者の写真でも銀色）。ほかは稲わら。
const BARK=[.60,.47,.35],SILVER=[.70,.705,.71],hall={61:[109.4,218.3],88:[-215.31,123.013]}
const open=t=>{const a=(t[0][0]+t[1][0]+t[2][0])/3-109.225,b=(t[0][2]+t[1][2]+t[2][2])/3-218.609;const u=.979252*a-.20264627*b,v=.979252*b+.20264627*a;return u>.3&&v<-.3&&(u<1.4||v>-1.4)}
export function studioFar(meshes,light,scene,group){
 const name='サテライトスタジオの遠景の壁 '+group,[X,Z]=hall[group]
 if(meshes.some(m=>m.name===name))return
 const P=[],C=[],V=[]
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==group)continue
  const cut=[],venue=g.attributes.venue
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   if(t.some(([x,y,z])=>Math.hypot(x-X,z-Z)>15||y>3.9))continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
   const x=e[1]*f[2]-e[2]*f[1],y=e[2]*f[0]-e[0]*f[2],z=e[0]*f[1]-e[1]*f[0],l=Math.hypot(x,y,z)
   if(l<1e-6||Math.abs(y)>.2*l||Math.max(t[0][1],t[1][1],t[2][1])-Math.min(t[0][1],t[1][1],t[2][1])<1)continue
   const tone=group===61&&open(t)?SILVER:BARK
   for(const q of t){P.push(...q);C.push(...tone);V.push(venue?.getX(I[i])||0)}
   cut.push(i)
  }
  if(cut.length){for(const i of cut)I[i+1]=I[i+2]=I[i];g.index.needsUpdate=true}
 }
 if(!P.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(Array.from({length:P.length/3},(_,i)=>i));g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,group))
 m.name=name;m.userData.group=group
 meshes.push(m);scene.add(m)
}
