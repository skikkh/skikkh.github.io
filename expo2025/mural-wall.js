// 225、PLATEAU 06OC95992C・06OC95993C。壁仕上げの測点を奥行きの原点にそろえる。
import * as T from './lib/three.module.min.js'

// 小フード19点の共通断面。高さ40mmごと、中心から左右19、57、95、133、171mm。
function shell(){
 const profile=[
  [226,209,168,127,101],[235,215,180,136,106],[237,223,185,142,103],
  [231,216,185,143,104],[214,204,183,144,104],[193,188,171,140,104],
  [167,160,153,136,105],[137,140,135,124,102],[110,108,109,103,90],[69,69,70,69,63]
 ]
 const xyz=[],indices=[]
 const quad=(a,b,c,d)=>indices.push(a,b,d,b,c,d)
 for(const [j,row] of profile.entries()){
  for(let i=0;i<10;i++){
   const k=j*10+i
   xyz.push((i-4.5)*.038,j*.04,row[i<5?4-i:i-5]*.001)
   if(i&&j)quad(k-11,k-10,k,k-1)
  }
 }
 const ends=[...Array.from({length:10},(_,i)=>i),19,29,39,49,59,69,79,89,
  ...Array.from({length:10},(_,i)=>99-i),80,70,60,50,40,30,20,10]
 // 周縁と背面まで閉じる。側面は曲面と法線を分離。
 for(const [i,j] of ends.entries()){
  const k=ends[(i+1)%ends.length],n=xyz.length/3
  const x=xyz[j*3],y=xyz[j*3+1],u=xyz[k*3],v=xyz[k*3+1]
  xyz.push(x,y,-.003,u,v,-.003,u,v,xyz[k*3+2],x,y,xyz[j*3+2])
  quad(n,n+1,n+2,n+3)
 }
 const n=xyz.length/3
 xyz.push(-.171,0,-.003,-.171,.36,-.003,.171,.36,-.003,.171,0,-.003)
 quad(n,n+1,n+2,n+3)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 return g
}

export function muralWall(bay,metal,pieces){
 const hood=pieces(9,shell())
 for(const x of [-12.65,-12.04,-11.46,-9.82,-9.21,-8.63,-6.20,-5.59,-4.98,1.4,2.01,2.61,3.96,4.58,5.18,6.28,6.89,7.48,17.14]){
  hood(x,2.94,0,1,1,1,0x686668)
 }
 for(const [l,r,b,t,w,z] of [
  [-9.80,-8.68,1.15,2.50,.09,-.349],[-6.13,-5.03,1.15,2.50,.10,-.315],
  [3.42,4.56,1.12,2.50,.10,-.368],[7.05,8.19,1.12,2.51,.10,-.352],
  [10.73,11.79,1.13,2.46,.09,-.178]
 ])bay(l,r,b,t,w,z,0x32373b,0x52585b)
 for(const [x,width,thick,front] of [[-16.03,1.24,.06,2.521],[-.03,2.32,.08,2.539]]){
  const pitch=Math.atan2(2.574-front,1)
  metal(x,(front+2.574)/2,.496,width,thick,1.008/Math.cos(pitch),0x484142,0,pitch)
 }
}
