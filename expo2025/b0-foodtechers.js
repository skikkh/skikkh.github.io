// ポップアップステージ東外の西、FOODTECHERS by ユーハイムの4台。見せる日は2025年8月8日、営業は10時から19時。
// 閉店後は、4月の写真にある蓋を下ろした姿に替わる。客が歩けるのは車の外だけで、車内と裏の作業場所は通さない。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {builder,clear,paint} from './b0-foodtechers-kit.js'
import {CENTER,D,LINES,STANDS,THINGS,TABLE,TRUCKS,floor as access,isOpen,toWorld} from './b0-foodtechers-plan.js'
import {prints} from './b0-foodtechers-print.js'
import {body,closed,curtain,front,opened,sheer} from './b0-foodtechers-truck.js'
export function installHall({meshes,light,mobile}){
 const text=prints(mobile),coat=paint(light,text.map),pane=clear(light),own=[]
 const add=(m,name,order=0)=>{
  m.name='B0-FT '+name;m.renderOrder=order;m.userData.group=0
  m.position.set(CENTER[0],0,CENTER[1]);m.updateMatrix();m.matrixAutoUpdate=false
  meshes.push(m);own.push(m);return m
 }
 const each=(part,sheet=text.at)=>{const b=builder(mobile);for(const t of TRUCKS){b.pose(t.x-CENTER[0],t.z-CENTER[1],t.d);part(b,t,sheet)}return b.geometry()}
 // 4台に共通の車体は1つの形を並べる。
 const spread=(part,material,name,order)=>{
  const b=builder(mobile);part(b);const m=new T.InstancedMesh(b.geometry(),material,TRUCKS.length),x=new T.Matrix4()
  TRUCKS.forEach((t,i)=>m.setMatrixAt(i,x.makeRotationY(Math.PI/2-t.turn*Math.PI/180).setPosition(t.x-CENTER[0],0,t.z-CENTER[1])))
  m.computeBoundingSphere();return add(m,name,order)
 }
 spread(body,coat,'車体');add(new T.Mesh(each(front),coat),'窓口の面と列')
 const day=[add(new T.Mesh(each(opened),coat),'営業中の窓口と日除け'),add(new T.Mesh(each(sheer),pane),'窓の硝子',3)]
 const night=add(new T.Mesh(each(closed),coat),'閉店後の蓋')
 day.push(spread(curtain,pane,'後部の透明な幕',3))
 // 車と看板と柱の足元。
 const shade=contacts(new T.Group())
 for(const t of TRUCKS){
  const a=Math.PI/2-t.turn*Math.PI/180,put=(s0,s1,w0,w1,k,r)=>{const [x,z]=toWorld(t,(s0+s1)/2,(w0+w1)/2);shade(x-CENTER[0],z-CENTER[1],s1-s0,w1-w0,k,a,.006,r)}
  put(.1,D.F-.1,.12,D.W-.12,.72,.45)
  for(const k of ['cooler','steps','bench','stool'])if(THINGS[t.id][k])put(...THINGS[t.id][k],.4,.16)
  if(STANDS[t.id]){const [s,w,r]=STANDS[t.id],[x,z]=toWorld(t,s,w);shade(x-CENTER[0],z-CENTER[1],.86,.14,.5,a+r,.006,.14)}
  for(const [s,w] of LINES[t.id].posts)put(s-.12,s+.12,w-.12,w+.12,.42,.12)
  if(t.id==='crepe')put(...TABLE.box,.28,.4)
 }
 add(shade.add(),'足元の影',-7)
 let done=false,open
 const show=()=>{const k=isOpen(light.sceneHour??12);if(k===open)return;const first=open===undefined;open=k;for(const m of day)m.visible=k;night.visible=!k;if(!first)light.refresh?.()}
 show()
 return {
  used:text.used,spots:text.spots,get open(){return open},
  floor:(x,z,eye)=>access(x,z,eye,open),
  update(){if(!done)show()},
  dispose(){if(done)return;done=true;text.dispose();for(const m of own){m.visible=false;if(m.isInstancedMesh)m.dispose()}}
 }
}
