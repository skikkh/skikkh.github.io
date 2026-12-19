// 各館の開口端。採寸した外周と扉の切欠きを残し、元の写真面を一度だけ外す。
import * as T from './lib/three.module.min.js'
export function edgeFrames(meshes,light,label,name,group,faces){
 const base=meshes.find(m=>m.userData.label===label)
 if(!base||meshes.some(m=>m.name===name))return
 const g=base.geometry,p=g.attributes.position,I=g.index.array,drop=new Set()
 const pos=[],uv=[],col=[],ix=[],shift=base.position.y
 function add(x,y,z,rgb,gloss){
  pos.push(x,y+shift,z);uv.push(gloss,0)
  col.push(...rgb)
 }
 for(const {pose:[x,z,s,c],runs,range:[lo,hi,b,t],glass,ribs,depth=.042} of faces){
  for(const [a,k=a] of runs)for(let j=3*a;j<=3*k;j+=3){
   if(j+2>=I.length||drop.has(j)||I[j]===I[j+1]||I[j]===I[j+2]||I[j+1]===I[j+2])return
   for(let v=j;v<j+3;v++){
    const i=I[v],X=p.getX(i),Z=p.getZ(i),u=(X-x)*c-(Z-z)*s,d=(X-x)*s+(Z-z)*c,y=p.getY(i)
    if(Math.abs(d)>.004||u<lo-.004||u>hi+.004||y<b-.004||y>t+.004)return
    ix.push(pos.length/3)
    add(X-s*depth,y,Z-c*depth,glass,1)
   }
   drop.add(j)
  }
  // 窓台・縦枠・横桟の両端を別々に採り、傾斜した軒にも納める。
  function strip(l,r,y,h,color,front=.024,back=-depth-.005){
   if(!(r>l))return
   const at=(v,u)=>typeof v==='function'?v(u):v
   const a=[l,at(y,l)],b=[r,at(y,r)],e=[l,at(h,l)],f=[r,at(h,r)]
   if(e[1]<=a[1]||f[1]<=b[1])return
   function quad(...corners){
    const k=pos.length/3
    for(const [u,H,d] of corners)add(x+c*u+s*d,H,z+c*d-s*u,color,0)
    ix.push(k,k+1,k+2,k,k+2,k+3)
   }
   // 015・022・123・126・130。見付けとガラス奥行は変えず、枠の前縁だけを面取り。
   const selected=['C12 両妻のガラス枠','第16便022 側面の窓3組','C06 別棟の連窓',
     '第16便126 二階の10窓と両開口','第16便130 中庭の対の窓と金門'].includes(name)
   if(!selected||Math.min(r-l,e[1]-a[1],f[1]-b[1])>.15){
    quad([...a,front],[...b,front],[...f,front],[...e,front])
    quad([...e,back],[...f,back],[...b,back],[...a,back])
    for(const [m,n] of [[a,b],[b,f],[f,e],[e,a]])quad([...m,back],[...n,back],[...n,front],[...m,front])
    return
   }
   const bevel=Math.max(0,Math.min(.003,(r-l)*.12,(front-back)*.2,(e[1]-a[1])*.12,(f[1]-b[1])*.12))
   const corners=[a,b,f,e],k=bevel/(r-l)
   const face=corners.map(([u,v],i)=>[u+(i===0||i===3?bevel:-bevel),
     v+(corners[i^1][1]-v)*k+(i<2?bevel:-bevel),front])
   quad(...face)
   quad([...e,back],[...f,back],[...b,back],[...a,back])
   for(let i=0;i<4;i++){
    const j=(i+1)%4,m=corners[i],n=corners[j],M=[...m,front-bevel],N=[...n,front-bevel]
    quad([...m,back],[...n,back],N,M)
    if(bevel)quad(M,N,face[j],face[i])
   }
  }
  ribs(strip)
 }
 if(!drop.size)return
 const geom=new T.BufferGeometry(),venue=g.attributes.venue.getX(I[drop.values().next().value])
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geom.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3).fill(venue),1))
 geom.setIndex(ix);geom.computeVertexNormals()
 const mat=light.material(0,null,[1,1,1],true,true,group)
 // 既存の時刻別外装照明を受け、ガラスだけに見る角度による空の反射を加える。
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   if(U.x>.5){
    vec3 reflected=reflect(-view,n);
    vec3 env=mix(vec3(.16,.154,.143)*mix(.84,.105,power),atmosphere(reflected)*mix(.64,.108,power),smoothstep(-.11,.32,reflected.y));
    result=mix(result,env,.13+.48*pow(1.-sat(dot(n,view)),4.));
   }
   if(any(isnan(result))`)
 const m=new T.Mesh(geom,mat)
 m.name=name;m.userData.group=group
 for(const j of drop)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 meshes.push(m)
}
