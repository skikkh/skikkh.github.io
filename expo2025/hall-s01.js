// S01 コモンズ-C。11か国の共同館の内部と、正面の開いた扉から出入りする歩行域。
// 外形はPLATEAU 3-37-2と既設の正面、区画割りは会期中の館内図、造形は2025年4〜9月の来場写真による。
import {commonsCLeaf} from './commons-c-open.js'
import {studio,toHall,FLOOR} from './hall-s01-kit.js'
import {drawPrints} from './hall-s01-print.js'
import {buildShell,DOOR} from './hall-s01-shell.js'
import {buildLeft} from './hall-s01-left.js'
import {buildRight} from './hall-s01-right.js'
import {buildCenter} from './hall-s01-center.js'
const {hypot,min,max,abs}=Math
// 壁や什器から離れる幅。視点が面へ入り込まない距離。
const GAP=.2

export function installHall({meshes,light,mobile,terrainMap}){
 const s=studio({meshes,light,mobile})
 drawPrints(s.art.add,s.random);s.art.finish()
 buildShell(s);buildLeft(s);buildRight(s);buildCenter(s);s.publish()

 function blocked(u,v){
  for(const b of s.blocks){
   if(b[4]){if(((u-b[0])/(b[2]+GAP))**2+((v-b[1])/(b[3]+GAP))**2<1)return true}
   else if(u>b[0]-GAP&&u<b[1]+GAP&&v>b[2]-GAP&&v<b[3]+GAP)return true
  }
  return false
 }
 function height(u,v){
  for(const l of s.levels){
   if(l.circle){if(hypot(u-l.circle[0],v-l.circle[1])<l.circle[2])return l.height(u,v)}
   else if(u>l.u0&&u<l.u1&&v>l.v0&&v<l.v1)return l.height(u,v)
  }
  return FLOOR
 }
 // 数値は床の高さ、false は壁と什器、undefined は館の外。
 function floor(x,z,eye=1.7){
  if(x< -162||x> -99||z< -110||z> -62||eye>4.2)return undefined
  const [u,v]=toHall(x,z)
  if(v< -1.95||v>34.4||u<-.1||u>54.8)return undefined
  const way=u>DOOR.in[0]&&u<DOOR.in[1]||u>DOOR.out[0]&&u<DOOR.out[1]
  if(v<.35){
   if(!way)return v> -.12?false:undefined
   if(commonsCLeaf(x,z))return false
   // 外の舗装の高さから館内の床へ、戸の前後で段差なくつなぐ。
   const outside=max(-.08,min(.12,terrainMap?.ground?.(x,z)||0)),t=max(0,min(1,(v+1.6)/1.5))
   return outside+(FLOOR-outside)*t
  }
  if(u<.5||u>54.2)return false
  // 正面の内壁と硝子戸の手前。
  if(v<.53&&!way)return false
  return blocked(u,v)?false:height(u,v)
 }

 // 館内を描く間だけ、入口から覗くための仮の床・天井・行き止まりの壁を畳む。離れる時に元へ戻す。
 let folded=null
 function fold(){
  const scene=s.parts[0].mesh.parent,front=scene?.getObjectByName?.('コモンズ-C　正面')
  if(!front?.getObjectByName('添付11 正面の開口と見込み'))return
  folded=[]
  for(const m of front.children){
   const g=m.geometry,p=g?.attributes.position,index=g?.index
   if(!index?.array||!p?.array)continue
   const keep=index.array.slice();let n=0
   for(let i=0;i<keep.length;i+=3){
    const t=[keep[i],keep[i+1],keep[i+2]]
    if(min(...t.map(j=>p.getZ(j)))< -1&&max(...t.map(j=>p.getY(j)))<4.3){index.array[i+1]=index.array[i+2]=index.array[i];n++}
   }
   if(n){index.needsUpdate=true;folded.push([index,keep])}
  }
 }
 function unfold(){
  for(const [index,keep]of folded||[])if(index.array){index.array.set(keep);index.needsUpdate=true}
  folded=null
 }
 function update(camera){
  const {x,y,z}=camera.position,[u,v]=toHall(x,z)
  const inside=v>-.6&&v<34.4&&u>-.5&&u<55&&y<7.4
  const near=inside||v> -46&&v<=0&&u> -26&&u<81&&y<26
  // 館内を描かない距離では仮の見込みへ戻し、開口の奥が空にならないようにする。
  if(near&&!folded)fold();else if(!near&&folded)unfold()
  for(const {mesh,zone}of s.parts)mesh.visible=zone==='館'?near:zone==='硝子'?inside:inside||near&&v> -26
 }
 function dispose(){unfold();s.dispose()}
 return {floor,update,dispose,parts:s.parts,plan:{blocks:s.blocks,levels:s.levels,gap:GAP}}
}
