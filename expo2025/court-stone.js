// サウジアラビア館前庭の三棟。入口の高い壁だけを、実測面の位置に石面と凹目地で置く。
// Foster + Partnersの竣工写真、安藤ハザマの施工資料。目地の線形は写真の多角形の寸法帯による近似。
import * as T from './lib/three.module.min.js'
const cache=new WeakMap()
const layouts=[[9675,9691,9684],[9618,9609,9632],[3678,3680,3687],[1184]]
// 各長方形の下端二点から上端へ、元の面の巻き順を維持。
function corners(I,j){
 const [a,b,c]=I.subarray(j*3,j*3+3)
 if(j===1184)return [c,a,b]
 if(j===9632||j===3687)return [b,c,a]
 return [a,b,c]
}
function clip(poly,x,z,k){
 let a=poly.at(-1),da=x*a[0]+z*a[1]-k
 const out=[]
 for(const b of poly){
  const db=x*b[0]+z*b[1]-k
  if((db<0)!==(da<0)){
   const r=da/(da-db)
   out.push([a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r])
  }
  if(db<=0)out.push(b)
  a=b;da=db
 }
 return out
}
function build(source,light){
 const {attributes:{position:p,venue},index:{array:I}}=source.geometry
 const xyz=[],rgb=[],uv=[],idx=[],tag=[]
 for(const [cell,faces] of layouts.entries())for(const j of faces){
  const [a,b,c]=corners(I,j)
  const x=p.getX(a),z=p.getZ(a),h=p.getY(c)
  const w=Math.hypot(p.getX(b)-x,p.getZ(b)-z)
  const co=(p.getX(b)-x)/w,si=(z-p.getZ(b))/w
  const id=venue.getX(a)
  function point(u,y,depth,shade,f){
   xyz.push(x+co*u+si*depth,y,z+co*depth-si*u)
   rgb.push(.872*shade,.863*shade,.833*shade)
   tag.push(id);uv.push(f,cell)
  }
  // 裏に元の外壁を残すと写真の色が隙間にのぞく。新しい目地底は元の位置から8mm下げる。
  let m=xyz.length/3
  for(const [u,y]of [[0,-.025],[w,-.025],[w,h],[0,h]])point(u,y,-.008,.97,0)
  idx.push(m,m+1,m+2,m,m+2,m+3)
  const cols=Math.max(1,Math.round(w/.68)),rows=Math.round(h/.626)
  // 四隅では張り出し量を抑え、上端は既存の笠木に揃える。
  const sites=[]
  for(let y=0;y<rows;y++)for(let i=0;i<cols;i++){
    const t=1+i+cols*y,dx=Math.sin((t+1)*17.87+j)*19.217,dy=Math.sin((t+1)*23.87-j)*33.418
    sites.push([(i+.5+.61*(dx-Math.floor(dx)-.5))*w/cols,(y+.51+.57*(dy-Math.floor(dy)-.5))*h/rows])
  }
  for(const s of sites){
   let poly=[[0,-.025],[w,-.025],[w,h],[0,h]]
   for(const v of sites){
    const dx=v[0]-s[0],dy=v[1]-s[1]
    if(s===v||dx*dx+dy*dy>2.91)continue
    poly=clip(poly,dx,dy,.5*(dx*(s[0]+v[0])+dy*(s[1]+v[1])))
   }
   if(poly.length<3)continue
   const shade=.976+.029*Math.cos(s[0]*3.37+s[1]*7.21)
   const m=xyz.length/3
   for(const [u,y] of poly){
    const side=u<.001||u>w-.001||y>h-.001||y<0
    const inset=side?0:.017
    point(u+inset*(s[0]-u),y+inset*(s[1]-y),.0001,shade,1)
    point(u+inset*.19*(s[0]-u),y+inset*.19*(s[1]-y),-.008,shade,0)
   }
   for(let i=0;i<poly.length;i++){
    const a=m+2*i,b=m+2*((i+1)%poly.length)
    idx.push(a,a+1,b+1,a,b+1,b)
    if(i>0&&i+1<poly.length)idx.push(m,a,b)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(tag,1))
 g.setIndex(idx);g.computeVertexNormals()
 const mat=light.material(0,null,[1,1,1],true,true,31)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   // 館の既存の夜間照射を残し、画面より細い目地は面の明るさに戻す。
   float nearSeam=1.-smoothstep(4.,13.,dist);
   result*=1.-.51*nearSeam*(1.-smoothstep(.12,1.,U.x));
   result*=mix(vec3(1.),vec3(.961,1.031,1.13),power);
   // 前庭三棟の照射は足元側で明るく、天端に向かって弱まる。路地面は範囲外。
   if(U.y<2.5){
     float upWash=exp(-.22*max(.0,P.y));
     result*=mix(vec3(1.),vec3(.86,.84,.83)+vec3(.34,.302,.255)*upWash,power);
   }
   result*=.97+.06*texture2D(grain,vec2(P.x-P.z,P.y)*1.18).r;
   if(any(isnan(result))`)
 const m=new T.Mesh(g,mat)
 m.name='第17便180・181・182 前庭の石張りと小口'
 return m
}
export function courtStone(meshes,light){
 const src=meshes.find(o=>o.userData.label==='3-31-0')
 if(!src||src.getObjectByName('第17便180・181・182 前庭の石張りと小口'))return
 const g=src.geometry,p=g.attributes.position,I=g.index.array
 for(const faces of layouts)for(const f of faces){
  const [i,j,k]=corners(I,f)
  const x=p.getX(i),z=p.getZ(i),h=p.getY(k)
  if(!(x> -106&&x< -76&&z> -277&&z< -264&&p.getY(i)<0&&p.getY(j)<0&&h>4.6))return
  // 開口・段差がある場合は置換しない。
  const ends=new Set()
  for(const v of I.subarray(3*f,3*f+6)){
   const l=Math.hypot(p.getX(v)-x,p.getZ(v)-z)<.005
   if(!l&&Math.hypot(p.getX(v)-p.getX(j),p.getZ(v)-p.getZ(j))>.005)return
   const y=p.getY(v)
   if(Math.min(Math.abs(y+.025),Math.abs(y-h))>.005)return
   ends.add(2*Number(l)+Number(y>0))
  }
  if(ends.size!==4)return
 }
 if(!cache.has(light))cache.set(light,build(src,light))
 for(const faces of layouts)for(const f of faces)for(let i=3*f;i<3*f+6;i+=3)I[i+1]=I[i+2]=I[i]
 g.index.needsUpdate=true
 src.add(cache.get(light))
}
