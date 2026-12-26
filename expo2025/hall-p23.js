// P23 オーストリア館。1階は前室から音楽・技術・合奏の三室を通り、左の扉から前庭へ戻る。
// 3階は外階段の踊り場からカフェ・レストランへ入り、同じ扉から戻る。
import * as T from './lib/three.module.min.js'
import {level,world,entry,exit,local,cafeDoor,CAFE} from './hall-p23-plan.js'
import {kit,materials} from './hall-p23-kit.js'
import {artwork} from './hall-p23-print.js'
import {build,lamps,notices,cafe,cafeLamps,daylight,threshold} from './hall-p23-rooms.js'
import {platform,piano,chandelier} from './hall-p23-piano.js'

// 近景は閉じた外壁。入口は独立した二枚扉の面を外し、出口と3階の入口は一枚の壁から開口だけを切り抜く。
const holes=[{left:exit.left,right:exit.right,v:4.735,low:-1,high:exit.h},{left:cafeDoor.left,right:cafeDoor.right,v:cafeDoor.outer,low:CAFE,high:CAFE+cafeDoor.h}]
export function doors(mesh){
 const g=mesh.geometry,p=g.attributes.position,index=g.index
 if(!index||mesh.userData.austriaDoors)return 0
 const at=i=>[...local(p.getX(i),p.getZ(i)),p.getY(i)],keep=[],cut=[]
 for(let i=0;i<index.count;i+=3){
  const t=[index.getX(i),index.getX(i+1),index.getX(i+2)]
  const x=p.getX(t[0])-157.8,z=p.getZ(t[0])-107.2
  if(x*x+z*z>900){keep.push(...t);continue}
  const q=t.map(at)
  if(q.every(([u,v,y])=>u>.46&&u<2.2&&v>6.49&&v<6.89&&y>-.06&&y<2.4)&&Math.max(...q.map(k=>k[2]))-Math.min(...q.map(k=>k[2]))>1)continue
  const span=k=>[Math.min(...q.map(p=>p[k])),Math.max(...q.map(p=>p[k]))],[u0,u1]=span(0),[y0,y1]=span(2)
  const hole=holes.find(h=>q.every(([,v])=>Math.abs(v-h.v)<.03)&&u0<h.right&&u1>h.left&&y0<h.high&&y1>h.low)
  if(hole){cut.push([t,hole]);continue}
  keep.push(...t)
 }
 if(keep.length===index.count)return 0
 const names=Object.keys(g.attributes),extra=Object.fromEntries(names.map(k=>[k,[]]))
 let count=p.count
 const mix=(a,b,t)=>Object.fromEntries(names.map(k=>[k,a[k].map((v,i)=>v+(b[k][i]-v)*t)]))
 const side=(list,f)=>{
  // f が 0 以上の側と残りへ分ける。色・建物番号・図柄座標も辺上で補間する。
  const yes=[],no=[]
  list.forEach((a,i)=>{
   const b=list[(i+1)%list.length],m=f(a),n=f(b)
   ;(m>=0?yes:no).push(a)
   if(m>=0!==n>=0){const c=mix(a,b,m/(m-n));yes.push(c);no.push(c)}
  })
  return [yes,no]
 }
 for(const [t,hole] of cut){
  let rest=t.map(i=>Object.fromEntries(names.map(k=>{const a=g.attributes[k];return [k,Array.from({length:a.itemSize},(_,j)=>a.getComponent(i,j))]})))
  const U=a=>local(a.position[0],a.position[2])[0]
  for(const f of [a=>U(a)-hole.left,a=>hole.right-U(a),a=>hole.high-a.position[1],a=>a.position[1]-hole.low]){
   if(rest.length<3)break
   const [yes,no]=side(rest,f)
   if(no.length>2){const s=count;for(const a of no){for(const k of names)extra[k].push(...a[k]);count++}for(let i=2;i<no.length;i++)keep.push(s,s+i-1,s+i)}
   rest=yes
  }
 }
 // 先に取り付いた他館の部材が同じ形状を参照しているため、形状は入れ替えず属性と索引だけを延ばす。
 const old=p.count
 for(const k of names){
  const a=g.attributes[k],list=new a.array.constructor(count*a.itemSize)
  if(a.isInterleavedBufferAttribute)for(let i=0;i<old*a.itemSize;i++)list[i]=a.getComponent(i/a.itemSize|0,i%a.itemSize)
  else list.set(a.array.subarray(0,old*a.itemSize))
  const scale=!a.normalized?1:list instanceof Uint8Array?255:list instanceof Uint16Array?65535:list instanceof Int8Array?127:list instanceof Int16Array?32767:1
  extra[k].forEach((v,i)=>list[old*a.itemSize+i]=list instanceof Float32Array?v:Math.round(v*scale))
  g.setAttribute(k,new T.BufferAttribute(list,a.itemSize,a.normalized))
 }
 g.setIndex(keep);mesh.userData.austriaDoors=true
 return (index.count-keep.length)/3
}
// 展望デッキの部材に含まれる3階の閉じた扉・幕・奥の板だけを畳む。取り外すときに undo から戻す。
export function openCafe(scene,undo){
 const deck=scene.getObjectByName('カフェ前と展望デッキの開口')
 if(!deck)return false
 const m=new T.Matrix4(),none=new T.Matrix4().makeScale(0,0,0),{left,right}=cafeDoor
 const closed=(u,y,v)=>y>CAFE&&y<CAFE+2.5&&(Math.abs(u-10.98)<.01&&Math.abs(v-2.036)<.003||u>left-.01&&u<right+.01&&v>2.09&&v<2.2)
 for(const mesh of deck.children){
  if(!mesh.isInstancedMesh){
   if(mesh.isMesh&&closed(mesh.position.x,mesh.position.y,mesh.position.z)){undo.push(()=>{mesh.visible=true});mesh.visible=false}
   continue
  }
  if(!mesh.instanceMatrix.array?.length)continue
  let changed=false
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m);const [x,y,z]=m.elements.slice(12,15)
   if(!m.elements[0]&&!m.elements[1]&&!m.elements[2]||!closed(x,y,z))continue
   const before=m.clone();undo.push(()=>{if(mesh.instanceMatrix.array?.length){mesh.setMatrixAt(i,before);mesh.instanceMatrix.needsUpdate=true}})
   mesh.setMatrixAt(i,none);changed=true
  }
  if(changed)mesh.instanceMatrix.needsUpdate=true
 }
 return undo.length>0
}
export function installHall({meshes,light,mobile}){
 for(const mesh of meshes)if(mesh.userData.label==='3-52-0')doors(mesh)
 const art=artwork(mobile),paint=materials(light,art.print,art.screen),shade=lamps()
 const solid=kit(shade),ink=kit(shade),image=kit(shade),yard=kit(()=>[1,1,1]),label=kit(()=>[1,1,1])
 build(solid,ink,image,yard,art);notices(yard,label,art);threshold(yard,label,art)
 platform(solid);chandelier(solid)
 const chords=piano(solid,ink,image,art).map((list,i)=>{
  const k=kit(shade).in('第1室');for(const key of list)key(k)
  return k.finish('自動演奏の鍵 '+(i+1),paint.plain)
 })
 // 3階は床・壁・家具、版面、硝子の三つにまとめる。
 const lamp=cafeLamps(),room=kit(lamp,daylight()),words=kit(lamp),clear=kit(()=>[1,1,1])
 cafe(room,words,clear,art)
 const upstairs=[room.finish('3階のカフェの床と壁と家具',paint.cafe),words.finish('3階のカフェの版面',paint.ink),clear.finish('3階の窓とグラス',paint.pane)]
 upstairs[1].renderOrder=2;upstairs[2].renderOrder=3
 const inside=[solid.finish('館内の壁と什器',paint.plain),image.finish('画面と屋根裏の大波',paint.image),ink.finish('館内の版面',paint.ink),...chords]
 inside[2].renderOrder=2
 const outside=[yard.finish('開いた扉',paint.yard),label.finish('扉の掲示',paint.ink)]
 outside[1].renderOrder=2
 // 遠くでは室内を描かず、開口の奥だけを暗く塞ぐ。
 const plug=kit(()=>[1,1,1]),dark=[.018,.016,.017]
 plug.quad([[entry.a[0],-.02,6.72],[entry.b[0],-.02,6.42],[entry.b[0],entry.h,6.42],[entry.a[0],entry.h,6.72]],[0,0,1],dark)
 plug.quad([[exit.left,-.02,4.6],[exit.right,-.02,4.6],[exit.right,exit.h,4.6],[exit.left,exit.h,4.6]],[0,0,1],dark)
 const far=plug.finish('扉の奥',paint.plain),block=kit(()=>[1,1,1]),{left,right,h}=cafeDoor
 block.quad([[left,CAFE,1.96],[right,CAFE,1.96],[right,CAFE+h,1.96],[left,CAFE+h,1.96]],[0,0,1],[.075,.05,.04])
 const shut=block.finish('3階の扉の奥',paint.plain)
 for(const mesh of [...inside,...outside,...upstairs,far,shut]){mesh.frustumCulled=true;mesh.matrixAutoUpdate=false;meshes.push(mesh)}
 for(const mesh of chords)mesh.matrixAutoUpdate=true
 // 1階と3階は互いに見えないため、片方だけを描く。外階段を上がる間は両方の扉の奥を見せる。
 let shown,lit
 const show=(low,high)=>{
  if(low!==shown){shown=low;for(const mesh of inside)mesh.visible=low;far.visible=!low}
  if(high!==lit){lit=high;for(const mesh of upstairs)mesh.visible=high;shut.visible=!high}
 }
 show(true,false)
 const undo=[]
 let opened=false,wait=0
 const middle=world(0,0,-3)
 return {
  floor:level,
  update(camera,seconds=0){
   const p=camera.position,d=Math.hypot(p.x-middle[0],p.z-middle[2])
   if(!opened&&wait--<=0){let root=far.parent;while(root?.parent)root=root.parent;if(root)opened=openCafe(root,undo);wait=30}
   const [u,v]=local(p.x,p.z),near=d<34&&p.y<13,dining=p.y>CAFE&&p.y<CAFE+3.4&&u>2.4&&u<13&&v>-8.8&&v<4.55
   show(near&&!dining,d<34&&p.y>3.2&&p.y<8.7)
   if(!shown)return
   // 自動演奏は二つの和音が交互に沈むだけ。音や曲は再現しない。
   chords.forEach((mesh,i)=>{const t=Math.sin(seconds*1.7+i*Math.PI);mesh.position.y=t>.1?-.009:0})
  },
  dispose(){for(const back of undo.splice(0))back();opened=false;art.dispose()}
 }
}
