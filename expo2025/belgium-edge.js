// ベルギー館の屋上。会場モデルの独立した6球と2組の連結体だけを置き換える。
// 連結体はくびれを残し、単球だけを既存の両極から復元した球面で細分化する。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
export function belgiumEdge(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-40-0')
 if(!base||base.geometry.index.count!==16289*3||meshes.some(m=>m.name==='S08 屋上球体'))return
 const index=base.geometry.index.array,p=base.geometry.attributes.position
 const pos=[],faces=[],mapped=new Map()
 function vertex(x,y,z){
  const key=x+','+y+','+z
  if(!mapped.has(key)){mapped.set(key,pos.length/3);pos.push(x,y,z)}
  return mapped.get(key)
 }
 const parts=[[15553,736],[5195,736],[7831,224],[13341,224],[10877,224],[4323,224],[10105,224],[8967,224]]
 for(const [id,n]of parts){
  const list=index.subarray(id*3,(id+n)*3)
  let lo=list[0],hi=lo
  for(const i of list){
   if(p.getY(i)<12.48||p.getY(i)>17.76||p.getX(i)<-270||p.getX(i)>-242)return
   if(p.getY(i)<p.getY(lo))lo=i
   if(p.getY(i)>p.getY(hi))hi=i
  }
  const cx=(p.getX(lo)+p.getX(hi))*.5,cy=(p.getY(lo)+p.getY(hi))*.5,cz=(p.getZ(lo)+p.getZ(hi))*.5
  const radius=(p.getY(hi)-p.getY(lo))*.5
  const point=i=>vertex(p.getX(i),p.getY(i),p.getZ(i))
  function mid(i,j){
   const x=(p.getX(i)+p.getX(j))*.5-cx,y=(p.getY(i)+p.getY(j))*.5-cy,z=(p.getZ(i)+p.getZ(j))*.5-cz
   const f=radius/Math.hypot(x,y,z)
   return vertex(cx+f*x,cy+f*y,cz+f*z)
  }
  for(let k=0;k<list.length;k+=3){
   const i=list[k],j=list[k+1],l=list[k+2],a=point(i),b=point(j),c=point(l)
   if(n===736){faces.push(a,b,c);continue}
   const ab=mid(i,j),bc=mid(j,l),ca=mid(l,i)
   faces.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(faces);geo.computeVertexNormals()
 const mat=new T.ShaderMaterial({vertexShader:vert,uniforms:{...light.uniforms},fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal);
  float lightSide=sat(.5+.5*dot(sun,n));
  float edge=1.-sat(dot(normalize(cameraPosition-P),n));
  vec3 day=vec3(.77,.798,.82)*(.69+.12*n.y+.25*lightSide);
  vec3 white=vec3(.881,.935,.969)*(.99-.088*edge*edge+.023*n.y);
  gl_FragColor=vec4(haze(mix(day,white,max(night,after)),P),1.);
 }`})
 for(const [id,n]of parts)for(let k=id*3;k<(id+n)*3;k+=3)index[k+1]=index[k+2]=index[k]
 base.geometry.index.needsUpdate=true
 const item=new T.Mesh(geo,mat);item.name='S08 屋上球体';item.userData.group=40
 meshes.push(item)
}
