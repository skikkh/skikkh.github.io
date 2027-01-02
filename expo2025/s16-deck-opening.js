// 3階のテラス。高さ11.021から続く外装の2面だけを開口に沿って分割。
// 表面の頂点、画像の座標や館番号は元の三角形を内分して引き継ぐ。最上部の既存面141はそのまま。
import * as T from './lib/three.module.min.js'
import {F3,toLocal} from './s16-miska-plan.js'
import {threshold} from './s16-community-plan.js'
export function openDeck(meshes,base){
 const {index,attributes:attrs}=base.geometry
 const p=attrs.position,old=index.array,v=[]
 for(const id of [142,143]){
  const tri=[]
  for(let k=0;k<3;k++){
   const n=old[3*id+k],[x,z]=toLocal(p.getX(n),p.getZ(n)),y=p.getY(n)
   if(!Number.isFinite(x+y+z)||Math.abs(z-.374)>.004||Math.min(Math.abs(x+5.507),Math.abs(x-.794))>.002||y<11||y>15.57)return 0
   tri.push({x,y,values:Object.fromEntries(Object.entries(attrs).map(([key,a])=>[key,Array.from(a.array.subarray(n*a.itemSize,(n+1)*a.itemSize))]))})
  }
  if(Math.max(...tri.map(m=>m.x))-Math.min(...tri.map(m=>m.x))<6.2||Math.min(...tri.map(m=>m.y))>11.03)return 0
  v.push(tri)
 }
 function clip(poly,k,s,sign){
  const kept=[]
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],p=sign*(a[k]-s),q=sign*(b[k]-s)
   if(p>=0)kept.push(a)
   if(p*q>=0)continue
   const t=p/(p-q),mix=(a,b)=>a+(b-a)*t
   const values=Object.fromEntries(Object.entries(a.values).map(([name,arr])=>[name,arr.map((c,j)=>mix(c,b.values[name][j]))]))
   kept.push({x:mix(a.x,b.x),y:mix(a.y,b.y),values})
  }
  return kept
 }
 const indices=[],points=[],[l,r]=threshold
 for(const tri of v){
  const mid=clip(clip(tri,'x',l,1),'x',r,-1)
  for(const part of [clip(tri,'x',l,-1),clip(tri,'x',r,1),clip(mid,'y',F3+2.28,1),clip(mid,'y',F3-.007,-1)]){
   if(part.length<3)continue
   const i=points.length
   points.push(...part)
   for(let j=1;j+1<part.length;j++)indices.push(i,i+j,i+j+1)
  }
 }
 if(!indices.length)return 0
 const g=new T.BufferGeometry()
 for(const [key,a] of Object.entries(attrs)){
  const values=points.flatMap(o=>o.values[key])
  g.setAttribute(key,new T.BufferAttribute(new a.array.constructor(values),a.itemSize,a.normalized))
 }
 g.setIndex(indices)
 const face=new T.Mesh(g,base.material)
 face.position.copy(base.position);face.name='S16 テラスの出入口の周囲';face.userData.group=67
 meshes.push(face)
 for(const id of [142,143])old[3*id+1]=old[3*id+2]=old[3*id]
 index.needsUpdate=true
 return 2
}
