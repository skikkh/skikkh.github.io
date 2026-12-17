// 30-0、三角形の別棟。既存の6区画は周囲の白い壁と同一面だった。
// 上下の小窓を実測輪郭の位置で奥に入れる。色付きの演出や文字は足さない。
import {edgeFrames} from './edge-frames.js'
export function brocadeRear(meshes,light){
 const pose=[-159.79578952,-382.87057495,-.83915914,-.54388595]
 const alloy=[.367,.389,.407],border=[.788,.792,.78],shade=[.269,.287,.309]
 const frames=[]
 for(const [i,l,r,b,h] of [
  [2495,3.384,4.681,8.479,9.755],
  [2497,3.383,4.681,5.948,7.225],
  [2499,8.343,9.661,8.417,9.694],
  [2501,10.421,11.739,8.417,9.694],
  [2503,8.343,9.661,5.886,7.164],
  [2505,10.421,11.739,5.886,7.164]]){
  frames.push({pose,runs:[[i,i+1]],range:[l,r,b,h],glass:shade,depth:.068,ribs(strip){
    for(const u of [l,r-.067])strip(u,u+.067,b,h,border,.006,-.072)
    for(const y of [b,h-.069])strip(l+.067,r-.067,y,y+.069,border,.006,-.072)
    for(const u of [l+.067,r-.112])strip(u,u+.045,b+.069,h-.069,alloy,-.027,-.074)
    for(const y of [b+.069,h-.114])strip(l+.112,r-.112,y,y+.045,alloy,-.027,-.074)
  }})
 }
 edgeFrames(meshes,light,'3-30-0','第17便174 別棟の上段・下段の開口',30,frames)
}
// 30-0の3辺。元の歩行データでは背面側の3地点で壁の向こうへ進めた。
export function brocadeRearBlocked(x,z){
 if(x< -172||x> -150||z< -384||z> -364)return false
 const a=x+159.79579,b=z+382.870575
 const u=-.54388595*a+.83915914*b,d=-.83915914*a-.54388595*b
 return d<.21&&u+.6323*d>-.249&&u-.5554*d<20.622
}
