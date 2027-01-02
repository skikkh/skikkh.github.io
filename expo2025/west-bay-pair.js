// 27-9と27-10は正面の壁が前後二重。四角の全域を塞ぐ元の面はいずれも2三角形。
// 06OC95772A / 06OC95762E / 06OC95761EのL字壁と、独立して立つH形断面の柱。
export function westFaces(r,front,panel){
 const [x,z,nx,nz]=r.pose,[l,h,b]=r.bounds
 const west=r.id==='172',offset=west?-.59:-.574
 const inside=panel(x+nx*offset,z+nz*offset,nx,nz,l-.006,h+.006,b-.005,west?2.644:2.362,2,.006)
 return (index,p)=>{
  const outer=front(index,p)
  if(!outer)return null
  const inner=inside(index,p)
  if(!inner||inner.some(t=>outer.includes(t)))return null
  return outer.concat(inner)
 }
}
export function westPair(id,[l,h,b,t],box,metal,pieces){
 const west=id==='172',mid=(l+h)/2
 // 柱芯列を既存建物幅の中央に登録。左右の逆転は開放部、中央壁、外壁から判別。
 const xs=(west?[-4.634,-3.032,-1.459,.14,1.739]:[-3.631,-2.025,-.409,1.175,2.783])
 const center=(xs[0]+xs[4])/2
 const posts=xs.map(x=>mid+x-center)
 const u=posts[2]+(west?-.067:.061)
 const z=west?-.59:-.574,back=west?-7.021:-7.033
 const top=west?2.638:2.356,head=west?2.047:1.951,beam=west?3.009:2.784
 const face=west?0xb6b3a9:0x7a838a,frame=west?0x646562:0x575d61
 const wall=pieces(9)
 const body=(a,e,y,Y,f,d,color=face)=>box(a,e,y,Y,f,d,color,wall)
 const bar=(a,e,y,Y,f,d,color=frame)=>box(a,e,y,Y,f,d,color,metal)
 const lo=west?l:u+.057,hi=west?u-.057:h
 // 既存側壁と中間の壁は保持。奥に通り抜けのない範囲を点群の面に合わせる。
 body(u-.057,u+.057,b,top,back,z)
 body(west?u+.057:l,west?h:u-.057,b,top,z-.078,z)
 body(lo,hi,head,top,z-.078,z)
 body(l,h,top,west?2.687:2.527,back,z,west?0x9d998e:0x686e70)
 body(l,h,beam,t,z+.124,z+.327,face)
 const dz=west?-.331:-.329
 for(const x of posts){
  const near=dz+.082,far=dz-.082
  for(const f of [far,near-.015])bar(x-.083,x+.083,b,beam,f,f+.015)
  bar(x-.009,x+.009,b,beam,far+.015,near-.015)
 }
 // 低い側の細い横材。数と高さを対象ごとに保持。
 const levels=west?[.576,.696,.816,.936,1.064,1.184]:[.37,.49,.61,.73,.85,.97,1.11]
 for(const j of west?[0,1]:[2,3]){
  const a=posts[j]+.009,e=posts[j+1]-.009
  for(const y of levels){
   const width=y===levels[levels.length-1] ? .056 : .018
   bar(a,e,y-width/2,y+width/2,dz-width/2,dz+width/2)
  }
 }
}
// 既存の地形判定が外れる端部でも、幅の中で前列だけに歩行余白を加える。
export function westPairBlocked(x,z){
 // 門2棟の通れない線は ext-arena-east.js が持つ。
 return false
 let u,v
 if(Math.abs(x+683.02544814)<5&&Math.abs(z+420.26703688)<3){
  const a=x+683.02544814,d=z+420.26703688
  u=.93071993*a-.3657327*d;v=.3657327*a+.93071993*d
  return v<-.02&&v>-.905&&u> -4.901&&u<2.53
 }
 if(Math.abs(x+761.67714819)<1.23&&Math.abs(z+470.80138905)<4.61){
  const a=x+761.67714819,d=z+470.80138905
  u=.02273975*a+.99974142*d;v=-.99974142*a+.02273975*d
  return v<-.02&&v>-.92&&u> -4.49&&u<2.9
 }
 return false
}
