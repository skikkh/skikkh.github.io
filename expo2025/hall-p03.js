// P03 コモンズ-A の館内。会期中の案内図(2025-07-20 撮影)と公開映像・写真から起こした29か国の共同展示館。
import * as T from './lib/three.module.min.js'
import {local,gates,wide,rear,level,walkway} from './hall-p03-plan.js'
import {kit} from './hall-p03-kit.js'
import {artwork} from './hall-p03-art.js'
import {props} from './hall-p03-props.js'
import {shell} from './hall-p03-shell.js'
import {roomKit} from './hall-p03-rooms.js'
import {east} from './hall-p03-east.js'
import {west} from './hall-p03-west.js'
import {back} from './hall-p03-back.js'
import {centre} from './hall-p03-islands.js'

const reach=1.9 // 戸口の外側で床高を受け持つ奥行

// 会期中と同じく、入口と出口の両開き戸を外へ開いた形で作る。
function leaves(k){
 const {part,box,rod,print,cyl}=k
 part('開いた戸')
 for(const g of gates)for(const s of [-1,1]){
  const u=s<0?g.a+.07:g.b-.08,d=-.92,c=0x676d73
  box(u,d,.05,.046,1.66,2.93,c);box(u,d-.36,.62,.05,.13,.46,0x35505f)
  for(const e of [-1,1]){rod([u+e*.06,.8,-1.6],[u+e*.06,1.28,-1.6],.014,0xb4babb);for(const y of [.84,1.24])rod([u,y,-1.6],[u+e*.06,y,-1.6],.011,0xb4babb)}
  for(const y of [.2,1.5,2.8])cyl(u,-.08,y,.022,.022,.12,0x8a9096,7)
  k.solids.push({a:[u,-.1],b:[u,-1.72],h:.03})
 }
}

// 既設の閉じた戸だけを、館内を読み込んでいる間だけ外す。戻せるよう元の値を控える。
function openDoors(scene){
 const undo=[],v=new T.Vector3(),m=new T.Matrix4()
 const inside=p=>gates.some(g=>p.x>g.a-.085&&p.x<g.b+.085)&&p.y<3.03&&p.y>-.05&&p.z>-.15&&p.z<.125
 for(const g of scene.children){
  if(g.name!=='コモンズ-A　正面'&&g.name!=='庇と入口　P03')continue
  g.traverse(o=>{
   if(!o.isMesh||!o.geometry?.attributes.position)return
   // 群の内側の座標。x が東、y が高さ、z が正面から外向き。
   o.updateMatrix();const chain=new T.Matrix4();for(let n=o;n&&n!==g;n=n.parent){n.updateMatrix();chain.premultiply(n.matrix)}
   const P=o.geometry.attributes.position
   if(o.isInstancedMesh){
    o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,old=[]
    for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,m);const full=chain.clone().multiply(m);let all=true
     for(let c=0;c<8&&all;c++)all=inside(v.set(c&1?b.max.x:b.min.x,c&2?b.max.y:b.min.y,c&4?b.max.z:b.min.z).applyMatrix4(full))
     if(!all)continue
     old.push([i,m.clone()]);o.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0))
    }
    if(old.length){o.instanceMatrix.needsUpdate=true;undo.push(()=>{for(const [i,q] of old)o.setMatrixAt(i,q);o.instanceMatrix.needsUpdate=true})}
    return
   }
   const I=o.geometry.index;if(!I)return
   const flag=new Uint8Array(P.count);for(let i=0;i<P.count;i++)flag[i]=inside(v.fromBufferAttribute(P,i).applyMatrix4(chain))?1:0
   const a=I.array,old=[]
   for(let i=0;i<a.length;i+=3)if(flag[a[i]]&&flag[a[i+1]]&&flag[a[i+2]]&&!(a[i]===a[i+1]&&a[i]===a[i+2])){old.push(i,a[i+1],a[i+2]);a[i+1]=a[i+2]=a[i]}
   if(old.length){I.needsUpdate=true;undo.push(()=>{for(let i=0;i<old.length;i+=3){a[old[i]+1]=old[i+1];a[old[i]+2]=old[i+2]}I.needsUpdate=true})}
  })
 }
 return undo.length?()=>undo.splice(0).forEach(f=>f()):null
}

export function installHall({meshes,light,renderer,mobile,terrainMap}){
 const art=artwork(renderer,mobile)
 let own
 const k=kit(art.slots,mobile)
 try{
  const p=props(k)
  shell(k,p);leaves(k)
  const x=roomKit(k,p,art.slots)
  east(k,p,x);west(k,p,x);back(k,p,x);centre(k,p,x)
  own=k.meshes(light,art.textures)
 }catch(e){art.dispose();throw e}
 meshes.push(...own)
 const {blocked}=walkway(k.solids)
 const ranged=own.filter(m=>m.userData.range).map(m=>{const c=m.geometry.boundingSphere;return {m,c:c.center,r:c.radius}})
 let close=null,done=false
 const ground=(x,z)=>{const y=terrainMap?.ground?.(x,z);return Number.isFinite(y)?y:0}

 // 数値は床の高さ、false は壁と什器、undefined は館の外。
 function floor(x,z,eyeY){
  const [u,d]=local(x,z)
  if(u<.1||u>wide-.1||d<-reach||d>rear+.2)return undefined
  // 屋根へ上がる視点や上空からの判定には応じない
  if(Number.isFinite(eyeY)&&(eyeY>5||eyeY<-2))return undefined
  if(d<.24){
   const g=gates.find(g=>u>g.a-.02&&u<g.b+.02)
   if(!g)return d>-.02?false:undefined
   if(blocked(u,d))return false
   if(d>=0)return level
   const t=Math.min(1,-d/.34),low=ground(x,z)
   return level+(low-level)*t
  }
  return blocked(u,d)?false:level
 }
 function update(camera){
  if(done)return
  if(!close){
   const scene=own[0]?.parent
   if(scene)close=openDoors(scene)||(()=>{})
  }
  const e=camera.position
  for(const {m,c,r} of ranged)m.visible=Math.hypot(e.x-c.x,e.y-c.y,e.z-c.z)<r+m.userData.range*(mobile?.75:1)
 }
 function dispose(){
  if(done)return
  done=true;close?.();close=null;art.dispose()
 }
 return {floor,update,dispose}
}
