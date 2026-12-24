// P04 ヨルダン館の館内。建物19の近景と一緒に取り付け、同じ棟の他館と外装には触れない。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {hallLevel,toHall,toWorld,stoneLine,FL} from './hall-p04-plan.js'
import {build} from './hall-p04-build.js'
import {skin} from './hall-p04-skin.js'
import {printing} from './hall-p04-print.js'
// 二つの扉口の突き当たりだけを開く。側壁、床、庇、隣館の面は残す。
export function openDoors(mesh){
 const p=mesh.geometry.attributes.position,index=mesh.geometry.index,a=index.array,cut=[]
 for(let i=0;i<index.count;i+=3){
  if(a[i]===a[i+1]&&a[i]===a[i+2])continue
  let inside=true
  for(let j=i;j<i+3&&inside;j++){
   const y=p.getY(a[j]),[u,d]=toHall(p.getX(a[j]),p.getZ(a[j]))
   inside=u>51.8&&u<56.92&&d>1.94&&d<2.6&&y>-.12&&y<3.12
  }
  if(!inside)continue
  cut.push(i/3);a[i+1]=a[i+2]=a[i]
 }
 index.needsUpdate=true
 return cut
}
// 既設の入口造作は暗い背板で終わる。館内を開いている間だけ、扉の線より奥の部材を畳む。
export function foldThreshold(scene){
 const group=scene?.children.find(o=>o.name==='庇と入口　P04')
 if(!group)return null
 const saved=[]
 for(const m of group.children){
  if(!m.isInstancedMesh)continue
  const a=m.instanceMatrix.array
  for(let i=0;i<m.count;i++){
   const k=i*16,u=a[k+12],y=a[k+13],z=a[k+14]
   if(u>51.7&&u<57.02&&z<-2.17&&z>-4.9&&y<3.2){saved.push([m,k,a.slice(k,k+12)]);a.fill(0,k,k+12)}
  }
  m.instanceMatrix.needsUpdate=true
 }
 return ()=>{for(const [m,k,v] of saved){m.instanceMatrix.array.set(v,k);m.instanceMatrix.needsUpdate=true}saved.length=0}
}
export function installHall({meshes,light,renderer,mobile}){
 const owner=meshes.find(m=>m.userData.label==='3-19-0')
 if(!owner)throw Error('P04 の建物を確認できません')
 const cut=openDoors(owner)
 const ink=printing(),strike={value:0},{m,glass}=build(mobile)
 const room=m.mesh(skin(light,ink,strike),'館内'),clear=glass.mesh(skin(light,ink,strike,true),'硝子')
 clear.renderOrder=3
 room.material.addEventListener('dispose',()=>ink.dispose())
 for(const part of [room,clear])attachDetail(owner,part)
 let restore=null,last=0
 return {
  cut,parts:[room,clear],
  floor(x,z,eyeY){
   if(x<97||x>118||z<-71||z>-36)return undefined
   const [u,d]=toHall(x,z)
   return hallLevel(u,d,Number.isFinite(eyeY)?eyeY-1.67:FL)
  },
  update(camera,seconds){
   const {x,y,z}=camera.position,[u,d]=toHall(x,z),out=Math.hypot(Math.max(0,49-u,u-61),Math.max(0,-d,d-26),Math.max(0,y-8))
   room.visible=clear.visible=out<(mobile?42:70)
   // 館内を描く間だけ既設の背板を畳む。遠くでは戻し、扉口が素通しに見えないようにする。
   if(room.visible){if(!restore&&owner.parent)restore=foldThreshold(owner.parent)}
   else if(restore){restore();restore=null}
   // 音石の前に立つと、投影の語が切り替わり背壁の灯が寄る。
   let touch=0
   if(out<=0&&y<2.4)for(const [a,b] of stoneLine)if((u-a)**2+(d-b)**2<.84**2){touch=1;break}
   const step=Math.min(.1,Math.max(0,seconds-last));last=seconds
   strike.value+=(touch-strike.value)*Math.min(1,step*3.4)
  },
  dispose(){
   restore?.();restore=null
   strike.value=0
  }
 }
}
export {toWorld}
