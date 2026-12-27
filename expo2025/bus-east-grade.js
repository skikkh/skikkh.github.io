// 路面標示も舗装も歩行と同じ三角形で切る。白線が路面を横切って沈むのを防ぐ。
import * as T from './lib/three.module.min.js'
import {at,local} from './bus-east-parts.js'
import {rows,columns,apronHeight,approachHeight} from './bus-east-access.js'

function clipped(poly,side){
 const list=[]
 let a=poly.at(-1),lo=side(...a)
 for(const b of poly){
  const hi=side(...b)
  if((hi<0)!==(lo<0)){
   const t=lo/(lo-hi)
   list.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
  }
  if(hi>=0)list.push(b)
  a=b;lo=hi
 }
 return list
}
function surface(mesh){
 const {position:p,color}=mesh.geometry.attributes,idx=mesh.geometry.index.array
 const points=[],rgb=[]
 const facet=(poly,h,k)=>{
  for(let j=2;j<poly.length;j++){
   const [a,b,c]=[poly[0],poly[j-1],poly[j]]
   if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-7)continue
   // GPUの単精度化後に潰れる細片は、反転面になる前に除く。
   const verts=[a,b,c].map(([x,q])=>{
    const v=at(x,q,h+apronHeight(x,q))
    v.x=Math.fround(v.x);v.z=Math.fround(v.z)
    return v
   })
   const [l,r,m]=verts
   if((r.z-l.z)*(m.x-l.x)-(r.x-l.x)*(m.z-l.z)<=1e-8)continue
   for(const v of verts){
    points.push(v.x,v.y,v.z)
    rgb.push(color.getX(k),color.getY(k),color.getZ(k))
   }
  }
 }
 for(let n=0;n<idx.length;n+=3){
  const k=idx[n],h=p.getY(k)
  const tri=[k,idx[n+1],idx[n+2]].map(i=>local(p.getX(i),p.getZ(i)))
  const xs=tri.map(p=>p[0]),qs=tri.map(p=>p[1])
  const x0=Math.min(...xs),x1=Math.max(...xs),q0=Math.min(...qs),q1=Math.max(...qs)
  // 取付道路の南の折返しと白線は標高格子より先まで続く。
  // 格子外は apronHeight が 0 の平面。境界で切り分け、内側の勾配は延長しない。
  if(q0<rows[0])facet(clipped(tri,(_,q)=>rows[0]-q),h,k)
  for(let i=0;i<columns.length-1;i++){
   const l=columns[i],r=columns[i+1]
   if(x0>=r||x1<=l)continue
   const strip=clipped(tri,x=>x-l)
   if(!strip.length)continue
   const band=clipped(strip,x=>r-x)
   if(!band.length)continue
   for(let j=0;j<rows.length-1;j++){
    const u=rows[j],v=rows[j+1]
    if(q0>=v||q1<=u)continue
    const lo=clipped(band,(_,q)=>q-u)
    if(!lo.length)continue
    const quad=clipped(lo,(_,q)=>v-q)
    if(!quad.length)continue
    const split=(x,q)=>(x-l)/(r-l)+(q-u)/(v-u)-1
    facet(clipped(quad,split),h,k)
    facet(clipped(quad,(x,q)=>-split(x,q)),h,k)
   }
  }
 }
 // 団体区画の原図では白線は舗装端より外にも半幅ある。矩形の下地を
 // 折返しの縁までだけ延ばす。bus-east-group.js の先頭が下地の四角形。
 if(mesh.name==='交通路・団体車室と入口'){
  facet([[-134,199],[-129.4,199],[-133.3,195],[-134,195]],p.getY(0),0)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.computeVertexNormals()
 mesh.geometry.dispose();mesh.geometry=g
}
// 底面と同じ勾配を矩形・接地影の各軸へ渡す。鉛直な柱は鉛直のままにする。
function tilt(m){
 const a=m.elements,x=a[12],z=a[14],h=approachHeight(x,z)
 for(const i of [0,4,8]){
  const u=a[i]*.5,v=a[i+2]*.5
  if(Math.abs(u)+Math.abs(v)>1e-6)a[i+1]+=approachHeight(x+u,z+v)-approachHeight(x-u,z-v)
 }
 a[13]+=h
}
export function fitFloor(plot){
 const matrix=new T.Matrix4()
 plot.traverse(mesh=>{
  if(!mesh.isMesh)return
  if(mesh.isInstancedMesh){
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);tilt(matrix);mesh.setMatrixAt(i,matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
   mesh.computeBoundingSphere()
  }else if(mesh.name.startsWith('交通路・'))surface(mesh)
  else{
   mesh.updateMatrix();tilt(mesh.matrix);mesh.matrixAutoUpdate=false
  }
 })
}
