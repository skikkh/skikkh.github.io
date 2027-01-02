// NTT（エヌ・ティ・ティ）館の裏、設備置場の柵の南に並ぶ箱。区域I。元の3Dには何も無かった。
// 位置、向き、高さは会場の測量点群（誤差0.1m）。屋根の並びは大阪市の2025年の空中写真、東の白い家の窓は協会の360度実写160番。色は推定。
import {workbench} from './facility-kit.js'
// [中心X, 中心Z, 長さ, 幅, 高さ, 長い辺の向き（度、XからZへ）, 色]
export const rearBoxes=[
 [426.72,-198.94,10.31,2.34,3.10,16.5,0xcdcfce],
 [406.71,-203.26,6.25,2.92,3.95,20,0xc6c8c6],
 [414.81,-198.74,7.27,2.43,3.35,19,0xb9b5ab],
 [414.80,-202.49,2.65,1.10,2.48,18,0xc4bba9],
 [418.75,-200.85,.96,2.10,2.30,19,0x9d9a95],
]
// 上の開いた目隠しの囲いと中の機器、波板の庇2つ [中心X, 中心Z, 長さ, 幅, 高さ, 向き]
export const rearScreen=[401.90,-203.60,2.09,4.17,3.35,28.5]
export const rearCanopies=[[423.20,-194.0,3.5,3.9,3.52,-6,0xb7cbd1],[422.65,-196.78,2.8,1.45,3.02,-3,0xb0ca98]]
const rad=t=>t*Math.PI/180
const corners=([x,z,w,d,,t])=>{const c=Math.cos(rad(t)),s=Math.sin(rad(t));return [[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>[x+a*w/2*c-b*d/2*s,z+a*w/2*s+b*d/2*c])}
export const nttRearBlocks=[...rearBoxes,rearScreen].map(q=>({points:corners(q),h:q[4]}))
const SEAM=0x8b8d8c,RIM=0xb3b6b5,STEEL=0x8a8e90,BASE=0x8f8d88,GLASS=0x7fb3aa
export function nttRear(scene,light,ground){
 const set=workbench(scene,light,'NTT館の裏の箱と庇',414,-199,34,ground),low=(x,z)=>Math.min(0,ground(x,z)||0)-.03
 // 棟の向きに沿った座標で箱を置く。a=長い辺、b=短い辺
 const at=([x,z,,,,t])=>{const c=Math.cos(rad(t)),s=Math.sin(rad(t));return (a,y,b,w,h,d,k)=>set.box(x+a*c-b*s,y,z+a*s+b*c,w,h,d,rad(t),k)}
 rearBoxes.forEach((q,i)=>{
  const [x,z,w,d,h,,k]=q,put=at(q),y=low(x,z)
  put(0,(y+.12)/2,0,w-.06,.12-y,d-.06,BASE);put(0,(.12+h-.1)/2,0,w,h-.22,d,k);put(0,h-.05,0,w+.06,.10,d+.06,RIM)
  // 板の継ぎ目。長い面の両側、約0.9m間隔
  if(i<3)for(const side of [-1,1])for(let j=1,n=Math.round(w/.9);j<n;j++)put(-w/2+w*j/n,(.16+h-.14)/2,side*(d/2+.004),.014,h-.32,.010,SEAM)
  if(!i){ // 東の端の面。引き違いの窓2枚（160番）
   for(const b of [-.53,.53]){put(w/2+.005,1.72,b,.02,1.86,.98,RIM);put(w/2+.014,1.72,b,.02,1.74,.86,GLASS)}
  }
 })
 {const q=rearScreen,[x,z,w,d,h]=q,put=at(q),y=low(x,z)
  for(const s of [-1,1]){put(0,(y+h)/2,s*(d/2-.03),w,h-y,.06,0xc1bfb8);put(s*(w/2-.03),(y+h)/2,0,.06,h-y,d-.12,0xc1bfb8)}
  put(0,1.25,0,w-.5,2.5,d-.6,0xaaa79f)}
 rearCanopies.forEach((q,i)=>{
  const [x,z,w,d,h,,k]=q,put=at(q),y=low(x,z),n=Math.round(w/.2)
  for(let j=0;j<n;j++)put(-w/2+(j+.5)*w/n,h-.03+(j%2?.022:0),0,w/n+.004,.022,d,k)
  for(const s of [-1,1]){put(0,h-.10,s*(d/2-.12),w-.1,.07,.05,STEEL);for(const e of [-1,1])put(e*(w/2-.1),(y+h-.13)/2,s*(d/2-.12),.06,h-.13-y,.06,STEEL)}
 })
 return set.end()
}
