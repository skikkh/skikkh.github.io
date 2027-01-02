// ドイツ館（17-0）の丸い屋根の天窓と、屋根の縁の線状の灯。
// 元の立体は、5つの天窓が全部同じ半径2.85mで、レストランの上の棟だけ硝子なのに白だった。大阪市の2025年の空中写真では直径が
// 5.9m、6.7m、7.6m、4.75m、4.75m と違い、協会の360度実写 RU-in26（大屋根リングの上）で測った北西の棟の天窓の幅も4.6mで合う。
// 白い天窓の高い側には、木の枠に入った小窓が3つ見える（RU-in26）。高い側の軸で左右対称とみて5つ並べた。反対側の高い端は写らず、足していない。
// 屋根の縁の灯は、RU-in26・RU-in27（夕方）の白い線と、照明の会社 PROLED（プロレッド）の施工例「外壁の縁の照明」の2種類から。
import * as T from './lib/three.module.min.js'
import {shells} from './ext-e-shells.js'
import {incandescent} from './fixtures.js'
// [中心x, z, 屋根の高さ, 新しい半径, 高い側の角度（小窓が無ければ null）, 壁の上端（高い側から30度ごと）]
const cowls=[[160.63,-219.71,7.87,2.95,null],[156.09,-197.79,9.46,3.35,15],[169.65,-193.82,8.18,3.8,null],[153.14,-184.14,10.41,2.4,15],[164.60,-181.18,9.15,2.4,0]]
const OLD=2.85
export function germanCowls(meshes){
 for(const root of meshes)root.traverse(m=>{
  const p=m.geometry?.attributes?.position
  if(m.userData.group!==17||m.isInstancedMesh||!p||m.geometry.userData.cowls||!m.material?.uniforms?.mapped?.value)return
  m.geometry.userData.cowls=true
  let hit=0
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   for(const [X,Z,Y,R]of cowls){
    if(y<Y-.06||y>Y+1.5||Math.hypot(x-X,z-Z)>OLD+.09)continue
    const k=R/OLD;p.setXYZ(i,X+(x-X)*k,y,Z+(z-Z)*k);hit++;break
   }
  }
  if(hit){p.needsUpdate=true;m.geometry.computeBoundingSphere();if(m.geometry.boundingBox)m.geometry.computeBoundingBox()}
 })
}
shells.push(['17',germanCowls])
// 屋根の縁。[中心x, z, 高さ, 9度ごとの半径（0は、高い棟の中に入る所）]
const rims=[[160.82,-219.93,7.87,[7.67,7.69,7.69,7.67,7.67,7.66,7.66,7.65,7.67,7.67,7.67,7.66,7.66,7.66,7.66,7.66,7.66,7.62,7.62,7.65,7.66,7.66,7.66,7.67,7.68,7.68,7.68,7.68,7.68,7.66,7.66,7.64,7.64,7.64,7.63,7.65,7.62,7.62,7.62,7.67]],[153.28,-184.97,10.41,[7.68,7.67,7.67,7.65,7.64,7.64,7.61,7.63,7.65,7.65,7.67,7.66,7.66,7.68,7.7,7.72,7.72,7.73,7.7,7.7,7.71,7.59,7.59,7.6,7.62,7.62,7.63,7.65,7.66,7.66,7.67,7.68,7.68,7.69,7.69,7.69,7.69,7.7,7.68,7.68]],[169.87,-193.92,8.18,[9.18,9.19,9.2,9.21,9.22,9.22,9.22,9.22,9.22,9.21,0,0,0,0,0,0,9.19,9.17,9.17,0,0,0,0,0,0,0,9.08,9.07,9.06,9.06,9.05,9.09,9.08,9.09,9.12,9.13,9.14,9.15,9.16,9.16]],[164.67,-181.31,9.15,[7.72,7.72,7.71,7.71,7.71,7.7,7.7,7.7,7.71,7.71,7.7,7.69,7.68,7.68,7.69,7.69,7.69,7.67,0,0,0,0,0,0,0,0,0,7.54,7.56,7.59,7.59,7.61,7.64,7.64,7.66,7.68,7.68,7.71,7.71,7.72]],[155.92,-197.91,9.46,[8.61,8.62,8.62,8.62,8.63,8.63,8.63,8.63,0,0,0,0,0,0,0,8.58,8.61,8.63,8.71,8.71,8.68,8.64,8.63,8.64,8.62,8.62,8.62,8.58,8.59,8.61,8.61,8.63,8.6,8.61,8.64,8.64,8.64,8.64,8.61,8.61]]]
export function germanCrown(scene,light){
 // 灯の帯。縁の板の上半分に付く、高さ12cmの乳白の帯。
 const P=[],J=[]
 for(const [x,z,y,R]of rims)R.forEach((a,i)=>{
  const b=R[(i+1)%R.length];if(!a||!b)return
  for(let k=0;k<3;k++){
   const o=P.length/3,t=(i+k/3)*Math.PI/20,s=(i+(k+1)/3)*Math.PI/20,A=a+(b-a)*k/3+.025,B=a+(b-a)*(k+1)/3+.025
   for(const [q,r]of [[t,A],[s,B]])for(const h of [-.16,-.04])P.push(x+r*Math.cos(q),y+h,z+r*Math.sin(q))
   J.push(o,o+1,o+2,o+2,o+1,o+3)
  }
 })
 const add=(P,C,J,mat,name)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(C)g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=name;m.userData.group=17;scene.add(m)}
 add(P,null,J,incandescent(light,[1,.97,.92],1.5,.95),'ドイツ館 屋根の縁の灯')
 // 小窓。
 const p=[],c=[],j=[]
 for(const [x,z,y,R,axis]of cowls){
  if(axis===null)continue
  const put=(a,b,lo,hi,out,rgb)=>{
   for(let k=0;k<2;k++){
    const o=p.length/3
    for(const f of [k/2,(k+1)/2]){const t=(axis+a+(b-a)*f)*Math.PI/180;for(const h of [lo[0]+(lo[1]-lo[0])*f,hi[0]+(hi[1]-hi[0])*f]){p.push(x+(R+out)*Math.cos(t),y+h,z+(R+out)*Math.sin(t));c.push(...rgb)}}
    j.push(o,o+1,o+2,o+2,o+1,o+3)
   }
  }
  // 壁の上端。高い側1.3m、横が0.68m。
  const top=a=>.99+.32*Math.cos(2*a*Math.PI/180)
  for(let i=-2;i<=2;i++){
   const a=i*21-8.2,b=i*21+8.2,hi=[top(a)-.17,top(b)-.17],lo=[.24,.24],d=1.3
   put(a-d,b+d,lo.map(v=>v-.05),hi.map(v=>v+.05),.012,[.50,.445,.385]);put(a,b,lo,hi,.022,[.060,.064,.070])
  }
 }
 add(p,c,j,light.material(10,null,[1,1,1],true),'ドイツ館 天窓の小窓')
}
