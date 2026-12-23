// E06 パナソニックグループパビリオン「ノモの国」の館内。
// 展示エリア「Unlock」四室、返却室、展示エリア「大地」と、二つの出入口の接続だけを受け持つ。
import * as T from './lib/three.module.min.js'
import {nomoFanBlocked} from './nomo-fan.js'
import {materials} from './hall-e06-kit.js'
import {toPlan,toWorld,roomAt,levelAt} from './hall-e06-plan.js'
import {unlockRooms,lamps} from './hall-e06-unlock.js'
import {earthRoom,earthLamps,recessShape} from './hall-e06-earth.js'
import {prints} from './hall-e06-print.js'

// 三頂点とも条件に合う面だけを畳む。頂点列や他の面番号は動かさない。
function fold(mesh,match){
 const p=mesh?.geometry.attributes.position,index=mesh?.geometry.index
 if(!p||!index)return 0
 const I=index.array,q=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 let count=0
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1]||I[i+1]===I[i+2]||I[i]===I[i+2])continue
  for(let k=0;k<3;k++)q[k].fromBufferAttribute(p,I[i+k])
  if(match(...q)){I[i+1]=I[i+2]=I[i];count++}
 }
 if(count)index.needsUpdate=true
 return count
}
// 北の三角の入口。奥を塞ぐ暗い三角形は一枚だけで、両脇の見込みは残す。
function openEntry(meshes){
 const at=(a,h)=>new T.Vector3(504-.851*a+.147,h,-8.69+.525*a+.23828)
 const goal=[at(3.45,-.04),at(4.53,-.04),at(3.63,2.61)]
 return fold(meshes.find(m=>m.name==='添付1 北のアーチ'),(...q)=>goal.every(g=>q.some(p=>p.distanceToSquared(g)<1e-5)))
}
// 西の凹みを平らに塞ぐ二枚の面。屋根や庇は残す。
function openRecess(meshes){
 return fold(meshes.find(m=>m.userData.label==='3-46-0'),(...q)=>
  q.every(p=>p.x>487.18&&p.x<487.64&&p.z>14.47&&p.z<28.99&&p.y<4.97)&&Math.max(...q.map(p=>p.z))-Math.min(...q.map(p=>p.z))>13)
}
// 凹みの天井と前縁の下地。壁の鏡面は nomo-lower.js が受け持つ。
function recessMirror({walls,h},light){
 const P=[],C=[],U=[],J=[]
 const quad=(pts,color,tag,run=[0,0,0,0])=>{
  const j=P.length/3
  pts.forEach(([u,y,v],i)=>{const [x,z]=toWorld(u,v);P.push(x,y,z);C.push(...color);U.push(tag,run[i])})
  J.push(j,j+1,j+2,j,j+2,j+3)
 }
 const plain=[.62,.62,.64]
 const [a,c]=walls[0],d=walls[1][1],e=walls[2][0]
 quad([a,c,d,e].map(([u,v])=>[u,h,v]),plain,0)
 quad([[a[0],h,a[1]],[e[0],h,e[1]],[e[0],4.91,e[1]],[a[0],4.91,a[1]]],plain,0)
 const g=new T.BufferGeometry()
 for(const [key,list,n]of [['position',P,3],['color',C,3],['uv',U,2]])g.setAttribute(key,new T.Float32BufferAttribute(list,n))
 g.setIndex(J)
 const m=light.material(0,null,[1,1,1],true)
 const mesh=new T.Mesh(g,m)
 mesh.name='ノモの国 西の凹みの鏡面';mesh.userData.group=46
 return mesh
}
export function installHall({meshes,light}){
 const opened={entry:openEntry(meshes),recess:openRecess(meshes)}
 // 入口の形が改版で変わった時は黙って閉じたままにせず、記録に残す。
 if(opened.entry!==1||opened.recess!==2)console.warn('ノモの国の開口が想定と異なります',opened)
 const print=prints(),{solid,clear}=materials(light,print,{...lamps,earth:earthLamps})
 const parts=[]
 for(const {name,rooms,b,g}of [...unlockRooms(),...earthRoom()]){
  parts.push([b.mesh(name,solid),rooms])
  if(g?.size()){const m=g.mesh(name+' 霧と光',clear);m.renderOrder=3;parts.push([m,rooms])}
 }
 const nook=recessShape(),paving=nook.b.mesh('西の凹みの床',solid),mirror=recessMirror(nook,light)
 const own=[...parts.map(p=>p[0]),paving,mirror]
 for(const m of own){m.matrixAutoUpdate=false;m.updateMatrix()}
 meshes.push(...own)
 return {
  // 室内と二つの出入口だけを決める。上空や屋根からの視点には影響させない。
  floor(x,z,eye){
   if(!(Math.abs(eye-1.67)<=.6))return
   const [u,v]=toPlan(x,z),level=levelAt(u,v)
   return level===0&&!roomAt(u,v)&&nomoFanBlocked(x,z)?false:level
  },
  update(camera){
   const {x,y,z}=camera.position,[u,v]=toPlan(x,z)
   const here=y<7?roomAt(u,v):''
   // 外からは開いた三角の入口と凹みの扉の奥だけが見える。
   const near=!here&&y<9&&(Math.hypot(u+10.3,v+13.9)<26||Math.hypot(u-16.5,v+3)<26)
   for(const [m,rooms]of parts)m.visible=here?rooms.includes(here):near&&rooms.includes('outside')
  },
  // 形状と材質は近景の共通解放が受け持つ。文字の描画面だけをここで戻す。
  dispose(){print.dispose()}
 }
}
