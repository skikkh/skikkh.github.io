// 27-8の上段開口と27-9・10の既設正面から離れた負側の区画。
import {workbench} from './facility-kit.js'
const centers={"170": [-714.072, -458.971, -0.8334919465900564, -0.5525316054032733], "171": [-686.841, -426.734, 0.36571078148244746, 0.9307285449085021], "172": [-754.265, -471.765, -0.9997414533689974, 0.022738214873746294]}
function make(n){
 const [X,Z,c,s]=centers[n],at=(u,v)=>[X+c*u-s*v,Z+s*u+c*v]
 function build(scene,light,ground){
  const kit=workbench(scene,light,'移管施設 '+n,X,Z,18,ground)
  const f=(a,b,d,y,t,w,color,stop=false)=>kit.strip(at(a,d),at(b,d),y,t,w,color,'普通',stop)
  if(n===170){
   // 屋根の端と下の張出しは元のまま。両側の腰は手前の壁より低い。
   for(const [l,r,b,t] of [[-10.479,-7.601,3.358,5.676],[-1.465,3.634,4.087,5.72],[6.342,10.832,3.255,5.744]]){
    f(l,r,5.708,b,t,.052,0x393b43)
    for(const y of [b,t-.085])f(l,r,5.753,y,y+.085,.144,0x73757b)
    for(const x of [l,r-.085])f(x,x+.085,5.748,b+.085,t-.085,.128,0x64666b)
   }
   f(-11.236,11.236,7.021,3.956,4.035,.081,0x4c4f55)
   f(-10.722,10.911,-7.02,5.588,5.665,.065,0x696b71)
  }else{
   // 柱5本と横桟を持つu正側はwest-bay-pairの担当。u負側に連続する実測面だけを補う。
   const west=n===172,l=west?-6.757:-6.909,r=west?-.421:-.465
   const z=west?.079:-.048,top=west?2.638:2.354,underside=west?2.22:1.93
   f(l,r,z,-.024,underside,.122,west?0x897260:0xa18a6d,true)
   f(l,r,z,underside-.065,underside+.012,.175,0x685849)
   f(l,r,z,top-.102,top+.005,.185,west?0x8a786a:0x9d8b79)
   for(const a of [l,r-.118])f(a,a+.118,z,-.022,top,.218,0x776656)
  }
  const item=kit.end()
  if(n===170)item.update=p=>{item.group.visible=Math.hypot(p.x-X,p.z-Z,p.y)<92}
  return item
 }
 return {build}
}
// 27-8（FOH棟）は arena-back.js が全体を受け持つため、旧い箱に付けた枠と帯は置かない。
export const shadeEdges=[171,172].map(make)
