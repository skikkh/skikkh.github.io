// サウジアラビア館前庭の三棟。入口の高い壁だけを、実測面の位置に石面と凹目地で置く。
// Foster + Partnersの竣工写真、安藤ハザマの施工資料。目地の線形は写真の多角形の寸法帯による近似。
import * as T from './lib/three.module.min.js'
const cache=new WeakMap()
const layouts=[[9675,9691,9684],[9618,9609,9632],[3678,3680,3687,3682,3692],[1184]]
// 各長方形の下端二点から上端へ、元の面の巻き順を維持。
function corners(I,j){
 const [a,b,c]=I.subarray(j*3,j*3+3)
 // 31-5。頂角で接する残りの2辺。3682の下端2点目は次の三角形にある。
 if(j===3682)return [b,I[j*3+4],c]
 if(j===3692)return [b,c,a]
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
// 181。9626〜9631の外側の6面から開口左右と上だけを再構成する。
// 元の左右の見込み、天井、奥の暗い面と段差は保持する。
function sideOpening(p,I){
 const a=I[9629*3+2],b=I[9627*3],l=I[9629*3],r=I[9627*3+1]
 const x=p.getX(a),z=p.getZ(a),h=p.getY(I[9629*3+1])
 const length=v=>Math.hypot(p.getX(v)-x,p.getZ(v)-z)
 const w=length(b),u=length(l),v=length(r),y=p.getY(l)
 if(Math.abs(x+76.4163)>.005||Math.abs(z+272.1952)>.005||Math.abs(w-3.8515)>.005||
    Math.abs(u-.8611)>.005||Math.abs(v-u-1.20)>.005||Math.abs(h-5.7745)>.005||
    Math.abs(y-2.7247)>.005||Math.abs(p.getY(r)-y)>.005)return
 const co=(p.getX(b)-x)/w,si=(z-p.getZ(b))/w
 for(const k of I.subarray(9626*3,9632*3)){
  if(Math.abs((p.getX(k)-x)*si+(p.getZ(k)-z)*co)>.002)return
 }
 return {x,z,w,u,v,y,h,co,si,id:a}
}
function build(source,light,door){
 const {attributes:{position:p,venue},index:{array:I}}=source.geometry
 const xyz=[],rgb=[],uv=[],idx=[],tag=[]
 for(const [cell,faces] of layouts.entries())for(const j of faces){
  const [a,b,c]=corners(I,j)
  const x=p.getX(a),z=p.getZ(a),w=Math.hypot(p.getX(b)-x,p.getZ(b)-z)
  surface(cell,j,x,z,w,p.getY(c),(p.getX(b)-x)/w,(z-p.getZ(b))/w,venue.getX(a),-.025)
 }
 if(door){
  const {x,z,w,u,v,y,h,co,si,id}=door
  for(const [j,start,end,base] of [[9629,0,u,-.025],[9626,u,v,y],[9627,v,w,-.025]]){
   surface(1,j,x+start*co,z-start*si,end-start,h,co,si,venue.getX(id),base)
  }
 }
 function surface(cell,j,x,z,w,h,co,si,id,base){
  function point(u,y,depth,shade,f){
   xyz.push(x+co*u+si*depth,y,z+co*depth-si*u)
   // 路地側と前庭の足元の接触陰。既存の照射は維持し、面を増やさない。
   if(f)shade*=1.-(cell===3?.23:.13)*Math.max(0,1-y/.52)
   rgb.push(.815*shade,.785*shade,.765*shade) // 隣の棟の石張り（ext-d-skins.js の stucco）と同じ石
   tag.push(id);uv.push(f,cell)
  }
  // 裏に元の外壁を残すと写真の色が隙間にのぞく。新しい目地底は元の位置から8mm下げる。
  let m=xyz.length/3
  for(const [u,y]of [[0,base],[w,base],[w,h],[0,h]])point(u,y,-.008,.97,0)
  idx.push(m,m+1,m+2,m,m+2,m+3)
  const startY=Math.max(0,base),rise=h-startY
  const cols=Math.max(1,Math.round(w/.68)),rows=Math.round(rise/.626)
  // 四隅では張り出し量を抑え、上端は既存の笠木に揃える。
  const sites=[]
  for(let y=0;y<rows;y++)for(let i=0;i<cols;i++){
    const t=1+i+cols*y,dx=Math.sin((t+1)*17.87+j)*19.217,dy=Math.sin((t+1)*23.87-j)*33.418
    sites.push([(i+.5+.61*(dx-Math.floor(dx)-.5))*w/cols,startY+(y+.51+.57*(dy-Math.floor(dy)-.5))*rise/rows])
  }
  // 行優先で近傍だけ走査。乱数の振れを含め半径外となる行列を除外。
  const rx=Math.floor(Math.sqrt(2.91)*cols/w+.61),ry=Math.floor(Math.sqrt(2.91)*rows/rise+.57)
  for(let slot=0;slot<sites.length;slot++){
   const s=sites[slot],cx=slot%cols,cy=Math.floor(slot/cols)
   let poly=[[0,base],[w,base],[w,h],[0,h]]
   for(let row=Math.max(0,cy-ry);row<=Math.min(rows-1,cy+ry);row++)
   for(let col=Math.max(0,cx-rx);col<=Math.min(cols-1,cx+rx);col++){
    const v=sites[row*cols+col]
    const dx=v[0]-s[0],dy=v[1]-s[1]
    if(s===v||dx*dx+dy*dy>2.91)continue
    poly=clip(poly,dx,dy,.5*(dx*(s[0]+v[0])+dy*(s[1]+v[1])))
   }
   if(poly.length<3)continue
   const shade=.98+.05*Math.cos(s[0]*3.37+s[1]*7.21)
   const m=xyz.length/3
   for(const [u,y] of poly){
    const side=u<.001||u>w-.001||y>h-.001||y<=Math.max(0,base+.001)
    const inset=side?0:.017
    point(u+inset*(s[0]-u),y+inset*(s[1]-y),.0001,shade,1)
    point(u+inset*.19*(s[0]-u),y+inset*.19*(s[1]-y),-.008,shade,0)
   }
   for(let i=0;i<poly.length;i++){
    const a=m+2*i,b=m+2*((i+1)%poly.length)
    idx.push(a,a+1,b+1,a,b+1,b)
    idx.push(m+2*poly.length,a,b)
   }
   // 石の中心。uvのxを縁で1、中心で2にし、離れても目地の位置が分かるようにする。
   point(poly.reduce((t,p)=>t+p[0],0)/poly.length,poly.reduce((t,p)=>t+p[1],0)/poly.length,.0001,shade,2)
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
   // 離れると幅1.5cmの目地は1画素より細い。石の縁からの距離で、画素に占める分だけ暗くする。
   float farSeam=max(length(fwidth(P)),.001);
   result*=1.-.55*(1.-nearSeam)*(1.-smoothstep(0.,1.4,(U.x-1.)/max(fwidth(U.x),1e-4)))*.024/(.024+farSeam)*(1.-smoothstep(.15,.5,farSeam));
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
 const door=sideOpening(p,I)
 if(!cache.has(light))cache.set(light,build(src,light,door))
 if(door)for(let i=9626*3;i<9632*3;i+=3)I[i+1]=I[i+2]=I[i]
 for(const faces of layouts)for(const f of faces)for(let i=3*f;i<3*f+6;i+=3)I[i+1]=I[i+2]=I[i]
 g.index.needsUpdate=true
 src.add(cache.get(light))
}
