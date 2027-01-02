// ルーマニア館の入口（食堂）と大窓の間の前に立つ、角3.0mの白い組み立て式テント1張。
// 来場者の写真2枚（2025年8月31日と9月1日、別の人。どちらもリングの上から）で同じ所に立つ。館の角、窓、コモンズD、英国館の角から撮影位置を解き、2枚に同時に合う位置と向きを求めた。
import {workbench} from './facility-kit.js'
import {popupTents} from './ext-common-p-tent.js'
const A=66.4*Math.PI/180
// [X,Z,高さの倍率]。頂が共通の型より低く写るので、高さだけ0.95倍。
export const romaniaTent=[-206.58,79.35,.95]
export const romaniaTentAngle=A
const [X,Z,H]=romaniaTent
export const romaniaTentBlocks=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
  const x=X+1.45*(i*Math.cos(A)-j*Math.sin(A)),z=Z+1.45*(i*Math.sin(A)+j*Math.cos(A))
  return {points:[[-.13,-.13],[.13,-.13],[.13,.13],[-.13,.13],[-.13,-.13]].map(([a,b])=>[x+a,z+b]),h:.4}
})
export function romaniaFrontTent(scene,light,ground){
  const set=workbench(scene,light,'ルーマニア館の前の白いテント',X,Z,3,ground).end()
  popupTents(set.group,light,[[0,ground(X,Z),0,A,1,H]],'ルーマニア館の前・組み立て式テント')
  return set
}
