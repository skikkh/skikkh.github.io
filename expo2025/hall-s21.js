// S21 ルーマニア館の館内。舞台と階段客席、上階の工芸、1階奥の卵殻作品、食堂と売店。
import * as T from './lib/three.module.min.js'
import {builder} from './hall-s21-build.js'
import {floorAt,toLocal,toWorld} from './hall-s21-plan.js'
import {prints} from './hall-s21-prints.js'
import {shading} from './hall-s21-shade.js'
import {room,entrance} from './hall-s21-room.js'
import {exhibits} from './hall-s21-exhibits.js'

// 既設の建具から、三か所の両開き戸の可動部だけを外す。袖・欄間・固定枠はそのまま残す。
// [軸の種類, 面の位置, 戸の範囲, 戸の高さ]。面の位置と範囲は romania-entries.js の実測枠。
const doors=[['a',8.54,1.90,3.74,2.18],['b',.55,1.05,3.02,2.31],['a',26.05,1.71,3.56,2.18]]
export function openDoors(meshes){
 const m=meshes.find(o=>o.name==='S21 三か所の出入口')
 if(!m)return 0
 const p=m.geometry.attributes.position,I=m.geometry.index.array
 let count=0
 for(let k=0;k<I.length;k+=3){
  const v=[0,1,2].map(j=>{const i=I[k+j],[a,b]=toLocal(p.getX(i),p.getZ(i));return [a,p.getY(i),b]})
  for(const [axis,at,lo,hi,top] of doors){
   const depth=axis==='a'?0:2,side=2-depth
   if(!v.every(q=>Math.abs(q[depth]-at)<.17&&q[1]<top+.07&&q[side]>lo-.09&&q[side]<hi+.09))continue
   I[k+1]=I[k+2]=I[k];count++
   break
  }
 }
 if(count)m.geometry.index.needsUpdate=true
 return count
}

export function installHall({meshes,light,mobile,terrainMap}){
 const shellMesh=meshes.find(m=>m.userData.label==='3-70-0')
 if(!shellMesh)throw Error('S21 の外殻を確認できません')
 openDoors(meshes)
 const solid=builder(),glass=builder()
 room(solid,glass);entrance(solid,glass);exhibits(solid,glass,mobile)
 const texture=prints(mobile),mats=shading(light,texture)
 const parts=[['S21 館内',solid,mats.solid],['S21 館内の透明板',glass,mats.glass]].map(([name,b,mat])=>{
  const m=new T.Mesh(b.geometry(),mat)
  m.name=name;m.userData.group=70
  meshes.push(m)
  return m
 })
 parts[1].renderOrder=2
 const [x,z]=toWorld(14.5,9.5)
 return {
  floor(px,pz,eye){
   if(Math.abs(px-x)>21||Math.abs(pz-z)>21)return
   const [a,b]=toLocal(px,pz)
   return floorAt(a,b,eye,terrainMap?.ground?.(px,pz)??0)
  },
  // 開いた戸から見える距離だけ描く。外壁と既設の窓は不透明なので、離れると見えない。
  update(camera){
   const near=Math.hypot(camera.position.x-x,camera.position.z-z)<62&&camera.position.y<14
   for(const m of parts)m.visible=near
  },
  dispose(){texture.dispose()}
 }
}
