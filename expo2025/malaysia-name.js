// 018　自立する館名のうち、元の英字とカタカナの正面だけ。側面、隣のマーク、支持材はそのまま。
import * as T from './lib/three.module.min.js'
export function malaysiaName(signs,light){
 const name='マレーシア館名の正面'
 const src=signs.find(m=>m.userData.group===103&&m.userData.label==='signs')
 if(!src||signs.some(m=>m.name===name))return
 const {index,attributes:{position:p,uv,normal:n}}=src.geometry
 const tex=src.material.uniforms?.tex?.value
 if(!index||!uv||!tex)return
 const I=index.array,drop=[],P=[],N=[],U=[],J=[],ids=new Map()
 function front(j){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
  if(x<235.95||x>240.12||y<.30||y>1.39||z< -108.48||z> -108.10)return false
  return Math.abs(z+108.382-.08593*(x-237))<.006
 }
 for(let j=0;j<I.length;j+=3){
  if(!front(I[j])||!front(I[j+1])||!front(I[j+2]))continue
  if(I[j]===I[j+1]||I[j]===I[j+2]||I[j+1]===I[j+2])return
  drop.push(j)
  for(let k=j;k<j+3;k++){
   const i=I[k]
   if(!ids.has(i)){
    ids.set(i,P.length/3)
    P.push(p.getX(i),p.getY(i),p.getZ(i))
    if(n)N.push(n.getX(i),n.getY(i),n.getZ(i))
    U.push(uv.getX(i),uv.getY(i))
   }
   J.push(ids.get(i))
  }
 }
 if(drop.length!==352)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setIndex(J)
 if(n)g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 else g.computeVertexNormals()
 const mat=light.material(0,tex)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   result=mix(result,vec3(1.54,1.41,1.22),power);
   if(any(isnan(result))`)
 const m=new T.Mesh(g,mat)
 m.name=name
 for(const j of drop)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;signs.push(m)
}
