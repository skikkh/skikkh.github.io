// リングサイドマーケットプレイス西の1階。D102 Kebab Lab、D103 K-Restaurant & Café、D105 魯園菜館。
// 近景の3番と一緒に作り、一緒に捨てる。共通の面は自分の間口だけを外し、2階・外階段・隣の店は触らない。
import * as T from './lib/three.module.min.js'
import {plan,kyo} from './market-west-visit-plan.js'
import {builder,press,shadows} from './market-west-visit-kit.js'
import {roomAt} from './market-west-visit-brew-plan.js'
import {names} from './market-west-visit-deck.js'
import {access,within,doors,FRONT} from './hall-n04-plan.js'
import {surfaces,furniture} from './hall-n04-kit.js'
import {openFront,openLate,outside} from './hall-n04-shell.js'
import {kebabPrints,tablePrints} from './hall-n04-print.js'
import {kebabRoom} from './hall-n04-kebab.js'
import {koreaRoom} from './hall-n04-korea.js'
import {roenRoom} from './hall-n04-roen.js'
export {access}
export function installHall({meshes,light,mobile}){
  const mat=surfaces(light),own=[],opened=openFront(meshes);let late=null
  const add=(g,m,name,order,room)=>{const o=g.isMesh?g:new T.Mesh(g,m);if(name)o.name='西市場1階 '+name;o.matrixAutoUpdate=false;if(order)o.renderOrder=order;if(room)o.userData.room=room;o.updateMatrix();meshes.push(o);own.push(o);return o}
  const ext=builder(),porch=builder(),glass=builder(),solid=mat.solid(),panel=mat.glass(),shade=mat.shade()
  outside(ext,porch,glass)
  // 正面の部材は、既存の正面と同じ材質・建物番号で照らす。
  const shell=meshes.find(m=>m.name===names.shell),venue=shell?.geometry.attributes.venue?.getX(0)
  add(ext.geometry(venue??0),shell?light.material(0,null,[1,1,1],true,true,3):solid,'三店の正面');add(porch.geometry(),solid,'開いた戸と下がり壁')
  const first=press(2048,mobile),second=press(2048,mobile),A=kebabPrints(first),B=tablePrints(second),rooms={}
  const build=(room,name,make,p,art)=>{const b=builder(),g=builder(),fx=shadows();make(b,g,p,art,fx,mobile);const ink=p.cut();rooms[room]={b,ink,parts:[add(b.geometry(),solid,name+'の店内',0,room),add(fx.geometry(),shade,name+'の接地影',1,room)]};if(g.size)rooms[room].parts.push(add(g.geometry(),panel,name+'の硝子',3,room))}
  build('ケ','Kebab Lab',kebabRoom,first,A);build('韓','K-Restaurant',koreaRoom,second,B);build('魯','魯園菜館',roenRoom,second,B)
  const [t1,t2]=[first,second].map(p=>{const {geometry,texture}=p.finish();geometry.dispose();return texture}),k1=mat.print(t1),k2=mat.print(t2)
  for(const [room,q] of Object.entries(rooms))q.parts.push(add(q.ink,room==='ケ'?k1:k2,'文字と図 '+room,2,room))
  add(glass.geometry(),panel,'三店の建具の硝子',3)
  const kit=furniture(solid,mobile);for(const m of kit.meshes)add(m,null,'')
  const kinds=['ケ','韓','魯'],fit=Object.fromEntries(kinds.map(k=>[k,kit.meshes.filter(m=>m.userData.room===k)]))
  // 部屋ごとの範囲。[左,右,手前,奥]。
  const span={ケ:[-9.5,-.57,FRONT,5],韓:[-.57,8.4,FRONT,5],魯:[25.4,31.2,kyo.front,9]}
  let cue=null
  function update(camera){
    // 西市場の本体は、この館の後に取り付く。最初の描画の前に、自分の間口に残る部材だけを外す。
    if(!late)late=openLate(meshes)
    const {x,y,z}=camera.position,[s,t]=plan(x,z),at=within(s,y,t),other=!at&&(y>5.2&&t>-24&&t<13&&s>-19&&s<54?'上':roomAt(s,y,t))
    const target=at?1:.9*Math.max(0,...doors.map(d=>y<5&&Math.abs(s-d.m)<1.2?1-Math.abs(t-d.t)/1.1:0));cue=cue===null?target:cue+(target-cue)*.12;mat.cue.within.value=cue
    for(const k of kinds){
      const [l,r,a,b]=span[k],d=Math.hypot(Math.max(0,l-s,s-r),Math.max(0,a-t,t-b),y>30?y-30:0)
      // 店の中では、壁の向こうの店を描かない。2階や隣の店内からも見えない。北側からは閉じた壁。
      const show=at?at===k:!other&&t<b+1
      for(const o of rooms[k].parts)o.visible=show&&(o===rooms[k].parts[0]||o===rooms[k].parts.at(-1)||d<(mobile?30:60))
      for(const o of fit[k])o.visible=show&&d<(at===k?99:mobile?34:74)
    }
    kit.sort(s,t)
  }
  // 形と材質は区画の後始末が返す。画像と繰り返しの配置だけをここで返す。
  function dispose(){t1.dispose();t2.dispose();kit.dispose()}
  const faces=g=>(g.index?g.index.count:g.attributes.position.count)/3
  return {floor:access,update,dispose,stats:()=>({opened,late,rooms:Object.fromEntries(kinds.map(k=>[k,rooms[k].parts.map(o=>faces(o.geometry))])),chairs:kit.chairs,furniture:kit.meshes.map(m=>[m.name,faces(m.geometry),m.count,m.visible]),meshes:own.length})}
}
