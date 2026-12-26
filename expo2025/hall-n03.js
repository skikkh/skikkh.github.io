// サスティナブルフードコート 大阪のれんめぐり～食と祭EXPO～（西一階 D101）。
// 13店と万博えびす、仕切り台・食卓・高卓、灯籠までを、2か所の入口から一続きに歩ける実構造にする。
// 既存の躯体は、この区画の1階の窓と戸の範囲だけを抜く。上階・外階段・庇・隣の区画には触れない。
import * as T from './lib/three.module.min.js'
import {plan,pin} from './market-west-visit-plan.js'
import {builder,press,shadows} from './market-west-visit-kit.js'
import {names} from './market-west-visit-deck.js'
import {materials} from './hall-n03-light.js'
import {CEIL,room as outline,gates,access} from './hall-n03-plan.js'
import {openFront,trim,shell,track} from './hall-n03-shell.js'
import {signs,menus} from './hall-n03-print.js'
import {stalls} from './hall-n03-shops.js'
import {lanterns,cords} from './hall-n03-lantern.js'
import {fittings,furniture} from './hall-n03-fit.js'
const WEST=-61,EAST=-9.5,FRONT=-21.4
export function installHall({meshes,light,mobile}){
  const mat=materials(light),own=[],opened=openFront(meshes)
  const add=(g,m,name,order)=>{const o=g.isMesh?g:new T.Mesh(g,m);o.name=g.isMesh?o.name:'のれん '+name;o.matrixAutoUpdate=false;if(order)o.renderOrder=order;meshes.push(o);own.push(o);return o}
  const ext=builder(),room=builder(),store=builder(),glow=builder(),glass=builder(),fx=shadows()
  const face=press(2048,mobile),card=press(2048,mobile),A=signs(face),B=menus(card)
  shell(ext,room,glass,mobile)
  // 店先を照らす黒いレール。食卓の上にも2本。
  track(room,[-54.35,-20.6],[-54.35,7],1.55,[-1,0]);track(room,[-52.6,2.72],[-10.4,2.72],1.6,[0,1]);track(room,[-15.55,-15.8],[-15.55,.3],1.5,[1,0]);track(room,[-44.9,-25.1],[-28.7,-25.1],1.6,[0,-1])
  if(!mobile)for(const t of [-4.9,-14.9])track(room,[-51,t-.5],[-25,t-.5],3.2,[0,.4])
  stalls(store,face,card,A,B,fx,mobile);fittings(store,fx,mobile);lanterns(glow,face,A,mobile);cords(glow)
  const base=meshes.find(m=>m.name===names.shell),venue=base?.geometry.attributes.venue?.getX(0)
  // 外の部材は、既存の正面と同じ材質・建物番号で照らす。
  add(ext.geometry(venue??0),base?light.material(0,null,[1,1,1],true,true,3):mat.solid(),'建具と外壁')
  const solid=mat.solid();add(room.geometry(),solid,'会場の床と天井')
  const shops=add(store.geometry(),solid,'店先と仕切り台'),floats=add(glow.geometry(),solid,'灯籠'),seats=furniture(solid,fx,mobile)
  for(const o of seats.list)add(o)
  const ground=add(fx.geometry(),mat.shade(),'什器の接地影',1),s1=face.finish(),s2=card.finish()
  const p1=add(s1.geometry,mat.print(s1.texture),'店名の文字と図',2),p2=add(s2.geometry,mat.print(s2.texture),'品書きの文字と図',2)
  p1.userData.sheet=0;p2.userData.sheet=1
  add(glass.geometry(),mat.glass(),'建具のガラス',3)
  for(const o of own)o.updateMatrix()
  let trimmed=null,within=null
  const inside=(s,y,t)=>y<CEIL&&y>-1&&s<EAST&&pin(outline,s,t)
  function update(camera){
    // 隣棟の組立は後に続くため、旧い窓割りの方立は最初の描画の前に一度だけ外す。
    if(trimmed===null)trimmed=trim(meshes)
    const {x,y,z}=camera.position,[s,t]=plan(x,z),here=inside(s,y,t)
    const target=here?1:y<4?.9*Math.max(0,...gates.map(g=>Math.abs(s-g.m)<(g.r-g.l)/2?1-Math.abs(t-g.t)/1.2:0)):0
    within=within===null?target:within+(target-within)*.12;mat.cue.within.value=within
    // 中が見えるのは館内と、窓のある南側の外だけ。
    const d=Math.hypot(Math.max(0,WEST-s,s-EAST),Math.max(0,FRONT-t),Math.max(0,y-24)),seen=here||t<FRONT+.1
    const near=seen&&d<(mobile?62:92),fine=seen&&d<(mobile?40:62)
    shops.visible=floats.visible=p1.visible=near;ground.visible=p2.visible=fine
    for(const o of seats.list)o.visible=o===seats.hanging?near:fine
    if(fine)seats.sort(s,t)
  }
  function floor(x,z,eye){const [s,t]=plan(x,z);return access(s,t,eye)}
  function dispose(){s1.texture.dispose();s2.texture.dispose();seats.dispose()}
  return {floor,update,dispose,stats:()=>({opened,trimmed,ext:ext.faces,room:room.faces,store:store.faces,glow:glow.faces,glass:glass.faces,seats:Object.fromEntries(seats.list.map(o=>[o.name,[o.count,o.geometry.index.count/3]])),prints:(s1.geometry.index.count+s2.geometry.index.count)/3})}
}
