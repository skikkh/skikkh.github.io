// 公式10-3。張り出した双翼の下面を共有稜線でたどった区画。開口の縁と小庇は含めない。
import * as T from './lib/three.module.min.js'
const runs=[[3855,3858],[3904,3921],[3933,3936],[3945,3949],[3978,3981],[3986,3991],[4003,4004],[4195,4196],[4412,4413],[4417,4488],[4489,4571],[4577,4601],[4762,4822],[4823,4906],[4908,4942],[4943,4950],[4951,4952],[4957,4959],[4961,4968],[4969,4976],[4979,4981],[4982,4990],[5135,5239],[5240,5309],[5310,5340],[5341,5359],[5372,5376],[5380,5381],[5384,5389],[5390,5392],[5397,5403],[5795,5802],[5940,5941],[5943,5944],[5951,5966],[6222,6225],[6231,6242],[6268,6292],[6335,6353],[6378,6382],[6410,6412],[6427,6429],[6500,6504],[6508,6510],[6524,6528],[6530,6532],[6534,6538],[6540,6542],[6544,6546],[6551,6554],[6570,6578],[6584,6592],[6706,6728],[6734,6741],[6743,6745],[7147,7156],[7161,7164],[7168,7173],[7176,7179],[7184,7188],[7224,7237],[7238,7239],[7307,7309],[7311,7327]]
export function kuwaitWing(meshes,light){
 const name='P27 双翼の下面'
 const base=meshes.find(m=>m.userData.label==='3-52-0')
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,uv,venue}}=base.geometry
 const tex=base.material.uniforms.tex?.value
 if(!tex||index.count<7327*3)return
 const ids=new Map(),normals=new Map(),keys=[],xyz=[],u=[],J=[],old=[]
 const point=i=>new T.Vector3().fromBufferAttribute(p,i)
 for(const [a,b] of runs)for(let j=a;j<b;j++){
  const vs=[0,1,2].map(t=>index.getX(3*j+t))
  const q=vs.map(point)
  const normal=new T.Triangle(...q).getNormal(new T.Vector3())
  if(normal.y>=-.043)return
  for(let k=0;k<3;k++){
   const v=vs[k],r=q[k]
   if(venue.getX(v)!==65||r.y<4.29||r.y>15.72||r.z<37.53||r.z>81.92)return
   const key=r.toArray().join(',')
   if(!ids.has(v)){
    ids.set(v,xyz.length/3)
    xyz.push(...r.toArray());u.push(uv.getX(v),uv.getY(v));keys.push(key)
   }
   J.push(ids.get(v))
   if(!normals.has(key))normals.set(key,new T.Vector3())
   const w=q[(k+1)%3].clone().sub(r).angleTo(q[(k+2)%3].clone().sub(r))
   normals.get(key).addScaledVector(normal,w)
  }
  old.push(3*j)
 }
 if(old.length!==879)return
 for(const v of normals.values())v.normalize()
 const mat=light.material(0,tex,undefined,false,true,52)
 const marker='vec3 n=normalize(cross(dFdx(P),dFdy(P)));'
 const end='if(any(isnan(result))'
 if(!mat.fragmentShader.includes(marker)||!mat.fragmentShader.includes(end))return
 mat.fragmentShader=mat.fragmentShader.replace(marker,marker+' n=normalize(toolNormal)*(dot(n,toolNormal)<0.?-1.:1.);')
 mat.fragmentShader=mat.fragmentShader.replace(end,`
    // 10-3の拡散光。夕刻以降は既存の照明と白色の点灯状態に戻す。
    float south27=dot(P.xz-vec2(99.24572,26.77737),vec2(-.304473,.952521));
    float outer27=smoothstep(24.,43.,south27)*(1.-max(after,night));
    float sky27=.64+.19*abs(n.y)+.093*max(0.,dot(n,sun));
    // 10-3で左の陰は青灰、右は赤みを帯びる。下面だけに限定。
    float side27=dot(P.xz-vec2(99.24572,26.77737),vec2(.952521,.304473));
    vec3 tint27=mix(vec3(.806,.881,1.),vec3(1.,.854,.755),smoothstep(-3.,3.,side27));
    vec3 white27=tint27*(sky27+.043)+base*.045;
    result=mix(result,white27,.83*outer27);
    `+end)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(keys.flatMap(k=>normals.get(k).toArray()),3))
 g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(keys.length).fill(65),1))
 g.setIndex(J);g.computeBoundingSphere()
 const m=new T.Mesh(g,mat)
 m.name=name;m.position.copy(base.position);m.userData.group=52
 for(const j of old)index.array[j+1]=index.array[j+2]=index.array[j]
 index.needsUpdate=true;meshes.push(m)
}
