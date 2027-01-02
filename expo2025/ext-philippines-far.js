// フィリピン館（14群、P09）を離れて見るときの軽い形。写し込んだ航空写真の壁が青黒く、近くで見る薄茶の編み壁と別の建物に見えていた。
// 壁だけを、写真の明暗を残したまま編み材の薄茶へ寄せる。屋根、形、近景には触れない。
// 協会の360度実写 Hikari-12・22（178-0、188-4）で、離れても薄茶の編み壁。
import * as T from './lib/three.module.min.js'

export function philippinesFar(meshes,light,scene){
 const name='フィリピン館の遠景の編み壁'
 const source=meshes.find(m=>m.userData.label==='2-0-0'&&m.material.uniforms?.mapped?.value)
 if(!source||meshes.some(m=>m.name===name))return
 const g=source.geometry,p=g.attributes.position,I=g.index.array,walls=[]
 const mat=light.material(0,source.material.uniforms.tex.value,undefined,false,true,14)
 const read='if(mapped)base=texture2D(tex,U).rgb;'
 if(!mat.fragmentShader.includes(read))return
 for(let i=0;i<I.length;i+=3){
  const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
  const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
  const x=e[1]*f[2]-e[2]*f[1],y=e[2]*f[0]-e[0]*f[2],z=e[0]*f[1]-e[1]*f[0],l=Math.hypot(x,y,z)
  if(l<1e-6||Math.abs(y)>.6*l)continue
  walls.push(I[i],I[i+1],I[i+2])
  I[i+1]=I[i+2]=I[i]
 }
 if(!walls.length)return
 g.index.needsUpdate=true
 mat.fragmentShader=mat.fragmentShader.replace(read,read+`
    float weave=dot(base,vec3(.3,.5,.2));
    base=mix(base,vec3(.80,.67,.48),.82)*(.60+1.25*min(weave,.62));`)
 const w=new T.BufferGeometry()
 for(const k in g.attributes)w.setAttribute(k,g.attributes[k])
 w.setIndex(walls)
 const m=new T.Mesh(w,mat)
 m.name=name;m.userData.group=14
 meshes.push(m);scene.add(m)
}
