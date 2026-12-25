// 撮影室 4-2 とラウンジ 4-5 の外壁の開口。元の面は消さず、索引だけを退化させて戻せるようにする。
import {site} from './hall-c06-kit.js'
// 棟・面の位置・範囲。a は厚み方向、b は壁に沿う方向。
const walls=[
  {F:site.A,axis:0,at:0,range:[-.35,9.97],top:4.15},   // 4-2 西
  {F:site.B,axis:0,at:0,range:[-.35,10.11],top:3.95},  // 4-5 西
  {F:site.B,axis:1,at:9.76,range:[-.35,7.76],top:3.95} // 4-5 南
]
const slab=.33
function onWall(p){
  // 三角形の3点が同じ壁の薄い範囲に収まる時だけ対象にする。屋根・床・直交する壁は残る。
  return walls.some(({F,axis,at,range,top})=>{
    let span=[9,-9],low=9,high=-9,deep=[9,-9]
    for(const [x,y,z] of p){
      const q=F.inside(x,z),a=q[axis]-at,b=q[1-axis]
      if(Math.abs(a)>slab||b<range[0]||b>range[1]||y< -.6||y>top)return false
      span=[Math.min(span[0],b),Math.max(span[1],b)];deep=[Math.min(deep[0],a),Math.max(deep[1],a)];low=Math.min(low,y);high=Math.max(high,y)
    }
    // 厚み方向だけに広がる細い面（隅の直交壁の小片や屋根の縁）は残す。
    return span[1]-span[0]>=(deep[1]-deep[0])*.8&&high-low>.02
  })
}
export function wallCut(){
  const done=new Map(),hidden=new Set()
  let live=true
  return {
    apply(list){
      if(!live)return
      for(const mesh of list){
        if(!mesh.isMesh||done.has(mesh)||mesh.userData?.group!==4)continue
        if(mesh.name==='C06 別棟の連窓'){mesh.visible=false;hidden.add(mesh);done.set(mesh,null);continue}
        const g=mesh.geometry,at=g?.attributes.position,index=g?.index
        if(!at||!index||mesh.isInstancedMesh){done.set(mesh,null);continue}
        const box=g.boundingBox||(g.computeBoundingBox(),g.boundingBox)
        if(box&&(box.max.x<92||box.min.x>107||box.max.z< -258||box.min.z> -234)){done.set(mesh,null);continue}
        const saved=[],a=index.array,p=[[0,0,0],[0,0,0],[0,0,0]]
        for(let i=0;i<a.length;i+=3){
          let near=true
          for(let j=0;j<3;j++){
            const k=a[i+j],q=p[j]
            q[0]=at.getX(k);q[1]=at.getY(k);q[2]=at.getZ(k)
            if(q[0]<92||q[0]>107||q[2]< -258||q[2]> -234){near=false;break}
          }
          if(near&&onWall(p)){saved.push(i,a[i+1],a[i+2]);a[i+1]=a[i+2]=a[i]}
        }
        if(saved.length)index.needsUpdate=true
        done.set(mesh,saved)
      }
      // 解放済みの近景を持ち続けない。
      for(const mesh of done.keys())if(!mesh.parent&&!list.includes(mesh)){done.delete(mesh);hidden.delete(mesh)}
    },
    restore(){
      live=false
      for(const [mesh,saved] of done){
        if(!saved?.length)continue
        const index=mesh.geometry.index
        if(!index?.array?.length)continue
        for(let i=0;i<saved.length;i+=3){index.array[saved[i]+1]=saved[i+1];index.array[saved[i]+2]=saved[i+2]}
        index.needsUpdate=true
      }
      for(const mesh of hidden)mesh.visible=true
      done.clear();hidden.clear()
    },
    get count(){let n=0;for(const s of done.values())n+=(s?.length||0)/3;return n}
  }
}
