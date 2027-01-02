// フィリピン館の正面の前に並ぶ、角3.0mの白い組み立て式テント8張（4張が2列、すき間なし）。
// 協会の360度実写 177-1 と 179-1 の2方向から、撮影位置と一緒に位置、向き、高さを解いた。2025年の空中写真（会期の前半）には無く、後から置かれた物。
import {workbench} from './facility-kit.js'
import {popupTents} from './ext-common-p-tent.js'
const X=194,Z=-82,A=168.8*Math.PI/180
export const queueTents=[[198.34,-84.19],[195.4,-83.61],[192.45,-83.02],[189.51,-82.44],[198.92,-81.25],[195.98,-80.66],[193.04,-80.08],[190.09,-79.49]]
export const queueTentAngle=A
// 当たりは支柱の足元の重り。隣り合う張の角は同じ場所なので1つにまとめる。
const posts=[]
for(const [x,z]of queueTents)for(const [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const u=1.45*i,v=1.45*j,q=[x+u*Math.cos(A)-v*Math.sin(A),z+u*Math.sin(A)+v*Math.cos(A)],same=posts.find(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<.2)
  if(!same)posts.push(q)
}
export const queueTentBlocks=posts.map(([x,z])=>({points:[[-.13,-.13],[.13,-.13],[.13,.13],[-.13,.13],[-.13,-.13]].map(([a,b])=>[x+a,z+b]),h:.4}))
export function philippineQueue(scene,light,ground){
  const set=workbench(scene,light,'フィリピン館の前の白いテント',X,Z,12,ground).end()
  popupTents(set.group,light,queueTents.map(([x,z])=>[x-X,ground(x,z),z-Z,A]),'フィリピン館の前・組み立て式テント')
  return set
}
