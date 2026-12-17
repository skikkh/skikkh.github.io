// 台帳128。小棟の3窓と妻の1窓。既存の階段・踊り場、手すり、庇と扉は変更しない。
import {edgeFrames} from './edge-frames.js'
const x=170.397705,z=-170.21582,s=-.510036536,c=.860152738
export function luxAnnex(meshes,light){
 const frame=[.238,.258,.277]
 const faces=[
  [1391,.306,2.029,3.725,4.735,.067],
  [1401,2.598,4.321,3.725,4.735,.069],
  [1355,9.436,11.16,3.726,4.735,.058],
  [1357,-3.671,-1.982,3.717,4.738,.076]
 ].map(([i,a,b,y,h,depth])=>({
  pose:i===1357?[x,z,-c,s]:[x,z,s,c],
  runs:[[i,i+1]],range:[a,b,y,h],depth,glass:[.039,.056,.085],
  ribs(strip){
   const m=(a+b)*.5
   strip(a,a+.043,y,h,frame,.006)
   strip(b-.043,b,y,h,frame,.006)
   strip(a+.043,b-.043,y,y+.046,frame,.01)
   strip(a+.043,b-.043,h-.05,h,frame,.006)
   strip(m-.019,m+.019,y+.046,h-.05,frame,-.019)
  }
 }))
 edgeFrames(meshes,light,'3-11-0','C02 小棟の上階窓',11,faces)
}

// 小棟の四面。1階に開口がなく、妻から入ると反対側まで通り抜けていた。
export function luxAnnexBlocked(X,Z){
 if(X<169||X>184||Z< -176||Z> -163)return false
 const u=(X-x)*c-(Z-z)*s,d=(X-x)*s+(Z-z)*c
 return u>-.24&&u<11.67&&d> -5.872&&d<.24
}
