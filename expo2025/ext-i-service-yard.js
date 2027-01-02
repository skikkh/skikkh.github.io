// 店舗棟と日本館の裏の間の車路の、白い板塀、高圧受電設備の箱、低い白い塀。区域I。元の3Dには何も無かった。
// 位置と高さは会場の測量点群（塀は0.1mごとに隙間なく点がある板。高さ約2.1m、誤差0.1m）。塀の白は大阪市の2025年の空中写真と点群。
// 箱は点群の外形と、協会の360度実写157番に写る北西の角と両端の方位が0.2度以内で一致。扉の割付、換気口、注意の札は157番の上半分から読み、下半分は写らないので無地。
import {workbench} from './facility-kit.js'
// 板塀の折れ線 [X,Z]。東の塀の途中（Z 44.5〜54）は木の列で、塀は読めない
export const panelFences=[[[418.05,39.1],[422.3,31.55],[427,31.47],[449,31.33]],[[448.45,33.9],[449.5,38.3],[450.1,38.8],[451.25,44.4]],[[453.35,54.6],[453.95,57.5],[454.45,61.9]]]
export const FENCE=2.1
// 低い白い塀。車路の北の縁。高さ0.75m
export const curbWall=[[439.4,2.6],[449.9,2.6]]
// 受電設備 [X0,X1,Z0,Z1,高さ]
export const cubicle=[441.0,443.95,13.2,15.6,2.72]
const WHITE=0xd0d2d0,RIM=0xb4b8b8,IVORY=0xb9b5ae,SEAM=0x7d7a76,SLOT=0x3b3a3a
const lines=(P)=>P.slice(1).map((b,i)=>[P[i],b])
export const serviceYardBlocks=[...panelFences.map(points=>({points,h:FENCE})),{points:curbWall,h:.75},
 {points:[[cubicle[0],cubicle[2]],[cubicle[1],cubicle[2]],[cubicle[1],cubicle[3]],[cubicle[0],cubicle[3]],[cubicle[0],cubicle[2]]],h:cubicle[4]}]
export function serviceYard(scene,light,ground){
 const set=workbench(scene,light,'店舗棟の裏の塀と受電設備',440,32,34,ground),low=(x,z)=>Math.min(0,ground(x,z)||0)-.03
 for(const P of panelFences)for(const [a,b]of lines(P)){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=low(x,z)
  set.box(x,(y+FENCE)/2,z,l+.03,FENCE-y,.04,t,WHITE);set.box(x,FENCE+.015,z,l+.04,.04,.06,t,RIM)
 }
 {const [a,b]=curbWall,x=(a[0]+b[0])/2,y=low(x,a[1]);set.box(x,(y+.75)/2,a[1],b[0]-a[0],.75-y,.12,0,WHITE)}
 const [x0,x1,z0,z1,h]=cubicle,x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0,y=low(x,z)
 set.box(x,(y+.1)/2,z,w+.1,.1-y,d+.1,0,0x94928e)
 set.box(x,(.1+h-.14)/2,z,w,h-.24,d,0,IVORY)
 set.box(x,h-.07,z,w+.12,.14,d+.12,0,0xc9c6c0)
 // 北の面（X の大きい側が実写の左）。扉の継ぎ目2本、換気口、注意の札
 const f=z0-.006
 for(const u of [1.0,1.97])set.box(x1-u,(.16+h-.2)/2,f,.014,h-.42,.012,0,SEAM)
 for(const [u,v]of [[1.50,2.10],[2.45,2.10],[.51,1.87]])set.box(x1-u,v,f-.004,.30,.07,.02,0,SLOT)
 set.box(x1-.54,2.20,f-.004,.24,.17,.012,0,0xd9cbbd)
 return set.end()
}
