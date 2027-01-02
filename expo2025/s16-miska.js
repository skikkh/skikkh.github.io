import {openDeck} from './s16-deck-opening.js'
import {eventRoom} from './s16-community-room.js'
import {inRoom,depth as roomDepth} from './s16-community-plan.js'
// S16-1 ミシュカ キッチン&バー（ハンガリー館 2階）。近景67に入ったときだけ組み、離れると棟と一緒に返す。
// 既存の外装のうち、地上の入口の口、2階の仮の窓と室内だけを休ませる。棟の面は読込のたびに作り直されるので、外れれば元に戻る。
import * as T from './lib/three.module.min.js'
import {kit} from './s16-miska-kit.js'
import {art} from './s16-miska-print.js'
import {stairs,waiting,outside,line,cabin} from './s16-miska-stair.js'
import {shell,fixtures,seats} from './s16-miska-room.js'
import {access,stepLift,resetCar,car,lift,toLocal,origin,G,F2,F3,EYE} from './s16-miska-plan.js'

// 三角形を選んで閉じる。pick は店の座標の3頂点 [a,b,y] を受ける。
function rest(mesh,pick){
 const {attributes:{position:p},index}=mesh.geometry,I=index.array;let n=0
 for(let t=0;t<I.length;t+=3){
  if(I[t]===I[t+1]&&I[t]===I[t+2])continue
  const v=[0,1,2].map(k=>{const i=I[t+k];return [...toLocal(p.getX(i),p.getZ(i)),p.getY(i)]})
  if(pick(v)){I[t+1]=I[t+2]=I[t];n++}
 }
 if(n)index.needsUpdate=true
 return n
}
const all=(v,f)=>v.every(f),low=(v,k)=>Math.min(v[0][k],v[1][k],v[2][k]),high=(v,k)=>Math.max(v[0][k],v[1][k],v[2][k])
export function openPavilion(meshes){
 const base=meshes.find(m=>m.userData.label==='3-67-0'),named=s=>meshes.find(m=>m.name.startsWith(s)),done={}
 if(base){
  // 入口の口（引き戸の奥の壁）
  done.door=rest(base,v=>all(v,([a,b,y])=>Math.abs(a+.62)<.03&&b>13.38&&b<14.9&&y>1.1&&y<3.6))
  // 2階の窓の面。柱と床裏は残す。
  done.windows=rest(base,v=>low(v,2)>7.2&&high(v,2)<11.06&&high(v,2)-low(v,2)>.5&&all(v,([a,b])=>a>-7.5&&a<-1.88&&b>-9.6&&b<15.25)&&!post(v))
 }
 // テラス側の外壁2面。開口以外は同じ折れ線と上端に戻す。
 if(base)done.deck=openDeck(meshes,base)
 // 短冊の裏。3階正面の室内の仮の奥壁と灯を外し、ガラスと窓枠を残す。
 const back=named('S16 短冊裏')
 if(back){
  done.up=rest(back,v=>low(v,2)>10.985&&all(v,([a,b])=>b>14.04&&a<-1.14)&&v.some(([a,b])=>{const [u,d]=inRoom(a,b);return u>.12&&d<roomDepth-.18}))
  done.rooms=rest(back,v=>low(v,2)>7.2&&low(v,2)<10.96&&high(v,2)<11.06&&all(v,([a,b])=>a>-7.8&&a<-.9&&b>-9.9&&b<22.4))
  // 軒下の奥にあった仮の茶色い両開き戸
  done.shut=rest(back,v=>all(v,([a,b,y])=>a>-2.6&&a<-.6&&b>12.7&&b<13.35&&y<3.6))
  // 売場の天井灯のうち、壁を越えて階段室へ出ている端だけを縮める。
  const p=back.geometry.attributes.position,k=origin[2],s=origin[3];let n=0
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<4.2||y>4.5)continue;const [a,b]=toLocal(p.getX(i),p.getZ(i));if(a>-1.86&&a<1&&b>6&&b<13){const d=-1.86-a;p.setX(i,p.getX(i)+d*k);p.setZ(i,p.getZ(i)+d*s);n++}}
  if(n)p.needsUpdate=true;done.lamps=n
 }
 const glass=named('S16 両階の隅窓')
 if(glass)done.glass=rest(glass,v=>low(v,2)>7.2&&low(v,2)<10.9&&all(v,([a])=>a<-.9))
 // 入口の口をふさぐ位置に立っていた案内板。文字の板は外壁の実際の位置に作り直した。
 const signs=named('S16 二方向')
 if(signs)done.plaque=rest(signs,v=>all(v,([a,b,y])=>a>-2.6&&a<-2.35&&b>13.35&&b<13.8&&y>1.9&&y<3.1))
 return done
}
// 奥のテラスの柱と丸太。細い面は窓ではない。
const post=v=>Math.max(...v.map(p=>Math.max(...v.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1])))))<.5
export function installHall({meshes,light,mobile}){
 const opened=openPavilion(meshes),q=kit(mobile),sheets={},print=name=>sheets[name]||=q.print(...art[name])
 outside(q,print);q.emit('地上の入口');line(q,print);q.emit('専用列')
 stairs(q,print);q.emit('階段室');waiting(q,print,T);q.emit('待合と昇降機の乗り場')
 shell(q,print);q.emit('店内の壁と天井');fixtures(q,print);q.emit('台と飾り');seats(q,print);q.emit('卓と椅子')
 q.emitGlass('窓と手すりの硝子');q.emitCups('卓と椅子の硝子の器');q.still(false);eventRoom(q);cabin(q)
 const {list,dispose:drop,used}=q.finish(light),find=s=>list.filter(m=>m.name.includes(s))
 // 2階の乗り場の扉は地上と同じ形を使う。
 const upper=find('乗り場の扉').map(m=>{const o=new T.Mesh(m.geometry,m.material);o.name=m.name+' 2階';o.userData={...m.userData};return o})
 const cars=[...find('昇降機のかご')],doorsG=find('乗り場の扉')
 const third=doorsG.map(m=>{const o=new T.Mesh(m.geometry,m.material);o.name=m.name+' 3階';o.userData={...m.userData};return o})
 list.push(...upper,...third);meshes.push(...list)
 for(const m of [...cars,...doorsG,...upper,...third])m.frustumCulled=true
 // 硝子は日を通す。太陽の影の地図を描く間だけ休ませる。
 const clear=list.filter(m=>m.material.transparent).map(m=>({m,mat:m.material,cutout:new T.MeshBasicMaterial({visible:false})}))
 light.cutouts?.push(...clear);light.nearChanged?.()
 function dispose(){for(const c of clear){const i=light.cutouts?.indexOf(c)??-1;if(i>=0)light.cutouts.splice(i,1);c.cutout.dispose()}drop()}
 resetCar()
 const W=lift.door1-lift.door0,[,,ux,uz]=origin
 let seen,time,lastY,lastDoor
 const small=find('卓と椅子').concat(find('台と飾り')),core=[...find('階段室'),...find('待合'),...cars,...doorsG,...upper,...third]
 function put(m,y,open){const d=-open*(m.userData.move==='slow'?W*.5:m.userData.move==='fast'?W+.02:0);m.position.set(d*ux,y,d*uz);m.updateMatrix();m.updateMatrixWorld(true)}
 function update(camera,seconds){
  const {x,y,z}=camera.position,[a,b]=toLocal(x,z)
  // 一歩の処理が止まっている間も、かごの動きは一定の刻みまでに抑える。
  const dt=time===undefined?0:Math.min(.11,Math.max(0,seconds-time));time=seconds
  stepLift(dt,a,b,y-EYE)
  if(car.y!==lastY||car.door!==lastDoor){
   lastY=car.y;lastDoor=car.door
   for(const m of cars)put(m,car.y-G,car.door)
   for(const m of doorsG)put(m,0,Math.abs(car.y-G)<.01?car.door:0)
   for(const m of upper)put(m,F2-G,Math.abs(car.y-F2)<.01?car.door:0)
   for(const m of third)put(m,F3-G,Math.abs(car.y-F3)<.01?car.door:0)
  }
  // 外から遠い間は、小物と、壁の中の階段を描かない。
  const d=Math.hypot(Math.max(-7.5-a,0,a-2),Math.max(-9.5-b,0,b-22)),near=d<(seen&1?42:36),close=a>-3.6&&a<2.2&&b>6.5&&b<17.6||Math.hypot(a+2.2,b-15)<(seen&2?21:17)||y>5&&a>-7.8&&a<2.2&&b>-9.8&&b<22.4
  const state=(near?1:0)|(close?2:0)
  if(state===seen)return
  seen=state;for(const m of small)m.visible=near;for(const m of core)m.visible=close
 }
 return {floor:access,update,dispose,opened,used}
}
