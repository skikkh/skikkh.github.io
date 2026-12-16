// 長手の7区画に接する妻面と反対側の妻面。曲線状の上端は元の折点に合わせる。
import {edgeFrames} from './edge-frames.js'
const ends=[
 {pose:[-18.204243,-208.601303,-.008156865,.999966732],runs:[[346,370]],base:-.021,y:.165,door:2.522,
  top:[[0,9.002],[1,8.158],[2.032,7.355],[3.105,6.606],[4.227,5.934],[5.4,5.354],[6.61,4.856],[7.842,4.416],[9.094,4.039],[10.362,3.712],[11.413,3.502]],
  xs:[0,1.16,2.28,3.39,4.538,5.587,6.750,7.799,8.95,10.13,11.413],
  // 既存の奥まった二つの扉はそのまま残す。
  rows:[[2.522,3.98,5.425,6.94],[1.26,2.522,3.98,5.425],[2.522,3.98],[2.522,3.98,5.425],[2.522,3.98],[2.522,3.98],[2.522,3.98],[2.522,3.98],[1.26],[2.522]]},
 {pose:[-8.734381,-270.326599,.008296352,-.999965585],runs:[[290,291],[469,492]],base:-.025,y:.142,door:2.410,
  top:[[0,3.671],[.182,3.696],[1.473,3.994],[2.75,4.349],[4.011,4.758],[5.251,5.226],[6.465,5.755],[7.65,6.35],[8.798,7.012],[9.904,7.742],[10.965,8.536],[11.974,9.396],[12.929,10.314],[13.835,11.281],[14.698,12.287],[15.528,13.32]],
  xs:[0,1.16,2.35,3.54,4.69,5.79,6.92,8.04,9.11,10.2,11.21,12.229,13.29,14.351,15.528],
  rows:[[2.41],[.9],[2.41],[.9,3.94],[2.41],[.9,3.94],[2.41],[.9,3.94],[2.41],[.9,3.94,6.9],[2.41,5.41],[2.41,3.94,6.9,9.86],[2.41,3.94,6.9,9.86],[2.41,5.41,8.38,11.35]]}
]
export function thaiEnds(meshes,light){
 const frame=[.214,.220,.221],lightEdge=[.43,.42,.381],sill=[.292,.282,.256]
 const faces=ends.map(({pose,runs,base,y,door,top,xs,rows},side)=>{
  const width=xs.at(-1)
  const height=u=>{
   const i=top.findIndex(p=>p[0]>=u)
   if(!i)return top[0][1]
   const [a,b]=top[i-1],[c,d]=top[i]
   return b+(d-b)*(u-a)/(c-a)
  }
  return {pose,runs,range:[0,width,base,Math.max(top[0][1],top.at(-1)[1])],glass:[.092,.113,.135],ribs(strip){
   strip(0,width,base,y,sill,.012)
   let prev=0
   for(let j=0;j<xs.length;j++){
    const x=xs[j],l=Math.max(0,x-.031),r=Math.min(width,x+.031)
    const full=side===1&&j>=11&&j<=13
    if(full){
     strip(l,r,y,door,lightEdge,.038)
     strip(l,r,door,height,frame)
    }else strip(l,r,y,height,frame)
    if(j)for(const v of rows[j-1]){
     if(v+.03>Math.min(height(prev),height(l)))continue
     const pale=full&&j!==11&&v===door
     strip(prev,l,v-.028,v+.028,pale?lightEdge:frame,pale?.033:.019)
    }
    prev=r
   }
  }}
 })
 edgeFrames(meshes,light,'3-7-0','C12 両妻のガラス枠',7,faces)
}
