// のり結び 大森屋のおむすび専門店（西ゲート K棟の右端）の取付け。
// ここには店先の切り替え、歩ける範囲、読み込みと破棄だけを置く。什器と印刷面は近づいてから b44-nori-room.js を読む。
// 既存の外壁は、店内を取り付ける直前に自店の面だけを外し、離れるとき同じ順番の逆で元へ戻す。共通の原本は変更しない。
import * as T from './lib/three.module.min.js'
import {openFront} from './convenience.js'
import {left,right,door,leaf,shop,toLocal,toWorld,way} from './b44-nori-plan.js'
import {gate} from './b44-nori-gate.js'
const name='一般施設206',z=5.018
// 外す面。a, 高さ, q（店内が正。solid は外向きを正とする距離）。
export const cuts=[
 {name,flat:[left,right,-.03,3.2],at:.055},                       // 硝子の奥5.5cmの下地
 {name:name+' 店内の見える硝子',flat:[left,right,-.03,3.3],at:.012},  // 疑似的な店内を映す面
 {name,solid:[41.64,43.84,.02,2.36,.005,.19]},                   // 区画の数え違いで1.04m右にあった戸
 {name,solid:[door.c-.035,door.c+.035,.04,3.29,-.01,.11]}          // 実物に無い、戸の中央の方立
]
// 棟の全幅を通る下の横桟を、間口の分だけ途切れさせる。左半分は元の頂点の右端を縮め、右の残りを足す。
export const rail={y:[.05,.155],z:[z+.095,z+.125],from:leaf.l,to:leaf.r}
function splitRail(meshes){
 const mesh=meshes.find(m=>m.name===name),g=mesh?.geometry,p=g?.attributes.position
 if(!p?.array||g.index)return
 const hit=[],inside=(v,[a,b])=>v>a&&v<b
 for(let i=0;i<p.count;i+=3){let ok=true;for(let k=0;k<3;k++)ok&&=inside(p.getY(i+k),rail.y)&&inside(p.getZ(i+k),rail.z)&&abs(abs(p.getX(i+k))-right)<.02;if(ok)hit.push(i,i+1,i+2)}
 if(hit.length!==30)return
 const rest=new T.BufferGeometry()
 for(const [n,a]of Object.entries(g.attributes)){
  const b=new T.BufferAttribute(new a.array.constructor(hit.length*a.itemSize),a.itemSize,a.normalized)
  hit.forEach((i,j)=>{for(let k=0;k<a.itemSize;k++)b.setComponent(j,k,a.getComponent(i,k))});rest.setAttribute(n,b)
 }
 const q=rest.attributes.position,old=hit.map(i=>p.getX(i))
 hit.forEach((i,j)=>{if(old[j]<0)q.setX(j,rail.to);else p.setX(i,rail.from)})
 p.needsUpdate=true
 const m=new T.Mesh(rest,mesh.material);m.name='のり結び 右の下枠';m.userData={group:mesh.userData.group,shared:true}
 m.position.copy(mesh.position);m.quaternion.copy(mesh.quaternion);m.scale.copy(mesh.scale);m.onBeforeRender=mesh.onBeforeRender
 return {mesh:m,close(){hit.forEach((i,j)=>p.setX(i,old[j]));p.needsUpdate=true}}
}
const {abs,min,max}=Math
export function openShop(meshes){
 const front=openFront({id:'のり結び',cuts,local:toLocal},meshes)
 if(!front)return
 const low=splitRail(meshes)
 if(!low){front.close();for(const m of front.patches)m.geometry.dispose();return}
 for(const m of front.patches)m.name='のり結びまわりの既存外壁'
 return {patches:[...front.patches,low.mesh],close(){low.close();front.close()}}
}
export function installHall({meshes,light,renderer,mobile}){
 const [cx,cz]=toWorld(...shop),reach=mobile?[38,48]:[60,72]
 let made=null,front=null,busy=false,closed=false,retry=0,last=0,near=false,slide=0,inside=false
 const base=()=>meshes.find(m=>m.name===name)
 const hours=()=>(light.uniforms.after?.value??0)<.5
 function leave(){
  if(!made)return
  front.close();renderer?.releaseDetails?.(made.list)
  for(const m of [...front.patches,...made.list]){const i=meshes.indexOf(m);if(i!==-1)meshes.splice(i,1);m.removeFromParent()}
  for(const m of front.patches)m.geometry.dispose()
  made.dispose();made=front=null;slide=0;inside=gate.open=false
 }
 async function enter(){
  busy=true
  try{
   const {buildRoom}=await import('./b44-nori-room.js')
   // 読込中に離れたか棟ごと解放されたら、店先には触れない。
   const at=base();if(closed||!near||!at?.parent)return
   const room=buildRoom({light,mobile}),swap=openShop(meshes)
   if(!swap){room.dispose();retry=Infinity;console.warn('のり結びの店先が想定と違うため、閉じたままにします');return}
   made=room;front=swap;const parts=[...front.patches,...made.list];meshes.push(...parts);at.parent.add(...parts);gate.open=true
  }catch(error){console.warn('のり結びの店内を読み込めませんでした',error);retry=performance.now()+8000}
  finally{busy=false}
 }
 return {
  floor(x,z,eye){
   if(eye!==undefined&&eye>3.1)return
   const [a,q]=toLocal(x,z)
   // 閉店後も、店内に残った人は同じ戸から出られる。
   return way(a,q,!!made&&(hours()||inside),!!made)
  },
  update(camera,seconds){
   const {x,y,z}=camera.position,d=Math.hypot(x-cx,z-cz,y)
   near=d<reach[made||busy?1:0]
   if(!made){if(near&&!busy&&performance.now()>retry&&base()?.parent)enter();return}
   if(!near)return leave()
   const [a,q]=toLocal(x,z);inside=y<3.1&&q>.05&&q<9&&a>left&&a<right
   // 手で引く戸。3.2m 以内に来たら開き、離れたら閉じる。
   const want=y<3.1&&Math.hypot(a-door.c,q)<3.2&&(hours()||inside)?1:0,step=min(.1,max(0,seconds-last))*2.2
   last=seconds;slide=want>slide?min(want,slide+step):max(want,slide-step);made.slide.value=slide*slide*(3-2*slide)
  },
  state:()=>({open:!!made,busy,slide}),
  dispose(){closed=true;leave()}
 }
}
