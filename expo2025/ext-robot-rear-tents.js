// ロボット＆モビリティステーションの裏（東の壁ぎわ）に並ぶ、3m×6mの棟のある白いテント3張。
// 協会の360度実写 600-0 と 598-0 の2方向から、向きと位置を解いた。2025年の空中写真（会期の前半）には無く、後から置かれた物。
import {workbench} from './facility-kit.js'
import {ridgeTents} from './ext-common-p-tent.js'
const X=295,Z=35,A=-73.4*Math.PI/180
export const rearTents=[[294.15,41.18],[295.97,35.09],[297.74,29.13]]
export const rearTentAngle=A
// 当たりは支柱の足元（1張に6本）
export const rearTentBlocks=rearTents.flatMap(([x,z])=>[-2.9,0,2.9].flatMap(u=>[-1.4,1.4].map(v=>{const p=[x+u*Math.cos(A)-v*Math.sin(A),z+u*Math.sin(A)+v*Math.cos(A)];return {points:[[-.12,-.12],[.12,-.12],[.12,.12],[-.12,.12],[-.12,-.12]].map(([a,b])=>[p[0]+a,p[1]+b]),h:.4}})))
export function robotRear(scene,light,ground){
  const set=workbench(scene,light,'ロボット館の裏の白いテント',X,Z,14,ground).end()
  ridgeTents(set.group,light,rearTents.map(([x,z])=>[x-X,ground(x,z),z-Z,A]),'ロボット館の裏・棟のあるテント')
  return set
}
