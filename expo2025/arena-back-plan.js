// EXPOアリーナ「Matsuri」FOH棟（事務所等）。PLATEAU bldg_85c063f5、近景27-8。
// 協会360° Kaze-67・68・85・86・89の会期写真を同じ平面幅へ合わせた測点。単位は会場座標のm。
// uはアリーナ側から見て右、vはアリーナ側、yは風の広場側の土間を0とする高さ。
import {westLevel,westBlocked} from './arena-west-plan.js'
export const origin=[-717.6,-453.7],axisU=[.8328,.5535],axisV=[-.5535,.8328]
export const turn=Math.atan2(-axisU[1],axisU[0])
export const local=(x,z)=>{
  const a=x-origin[0],b=z-origin[1]
  return [a*axisU[0]+b*axisU[1],a*axisV[0]+b*axisV[1]]
}
export const world=(u,v)=>[origin[0]+u*axisU[0]+v*axisV[0],origin[1]+u*axisU[1]+v*axisV[1]]
// 園路、塀、芝の擁壁、敷地境界の柵は、競技面の中心から同心の円弧に並ぶ。
export const centre=62.2
export const rings={path:51.6,fence:70,turf:76.3,yard:81.2}
export const at=(r,angle)=>[r*Math.sin(angle),centre-r*Math.cos(angle)]
export const radius=(u,v)=>Math.hypot(u,centre-v)
// 関係者区域の判定は従来の塀の線を保持。築山だけを門ごとの舗装端まで引く。
const corner=[24.5,16.3],lean=8.5/13,unit=Math.hypot(1,lean)
const fenceEdge=(u,v)=>(corner[0]+lean*(corner[1]-v)-Math.abs(u))/unit
// 331-3・334-1,2、06OC95762E。北門東と反対側の門のFOH寄り。正が芝側。
function gateEdge(u,v){
  const [x,z]=world(u,v)
  return u<0 ? x+746.13-.02274*(z+476) : -.3353*x-.9421*z-639.92
}
export const inside=(u,v)=>Math.min(fenceEdge(u,v),gateEdge(u,v))
export const half=11.27,wing=[11.18,11.53]
export const floor=2.9,base=2.06,roofTop=6.39
// 舞台側は0.77m、塀の根元は1.65m、広場側の芝の擁壁は1.79m。
export function mound(u,v){
  const r=radius(u,v),s=Math.max(0,r-rings.path)
  const slope=s<18.4?s*(.0407+.00266*s):1.6494+(Math.min(r,rings.turf)-70)*.0223
  // 北門は支柱下の高さを保って41断面に合わせた緩い裾。反対側は81断面から門へ勾配を緩める。
  const d=gateEdge(u,v)
  const grade=u<0 ? .384+.0693*Math.max(0,d) : .54+.06*Math.min(1,Math.max(0,(66.5-r)/4))
  return Math.max(0,Math.min(slope,.46*fenceEdge(u,v),d*grade))
}
const covered=(u,v)=>Math.abs(u)<half&&v<.087&&v>-13.4
// 歩ける高さ。建物の下と塀の裏は対象にしない。
export function arenaBackLevel(x,z){
  if(x< -760){
    const y=westLevel(x,z)
    if(y!==undefined)return y
  }
  if(x< -772||x> -674||z< -490||z> -420)return undefined
  const [u,v]=local(x,z),r=radius(u,v)
  if(r<rings.path||r>rings.fence||v>30||inside(u,v)<0||covered(u,v))return undefined
  return mound(u,v)
}
// FOH棟と塀の内側は関係者区域。塀の表面と柵の両面に人の半径を残す。
export function arenaBackBlocked(x,z){
  if(westBlocked(x,z))return true
  if(x< -772||x> -674||z< -490||z> -420)return false
  const [u,v]=local(x,z),r=radius(u,v)
  if(v>30)return false
  if(Math.abs(u)<half+.24&&v<.36&&v>-13.6)return true
  const a=Math.abs(Math.atan2(u,centre-v))
  if(r>rings.fence-.26&&r<rings.turf+.22&&fenceEdge(u,v)>-.1)return true
  return r>rings.yard-.24&&r<rings.yard+.24&&a<yardAngle
}
// 柵は写真で連続を確かめた区間だけ。両端の先は別の仮設物に隠れ、未確認。
export const yardAngle=.262
