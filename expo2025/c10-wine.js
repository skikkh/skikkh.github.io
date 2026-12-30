// C10 モナコ館3階のワインバー。1階の昇降機から上がり、受付台、窓際の客席を回って同じ昇降機で戻る。
// 外から見た姿は変えない。3階にいる間だけ、張り出しと凹みの窓の写真面を透ける硝子へ替える。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {core,cove,F1,CEIL,on,polar,rad,mat} from './hall-c10-kit.js'
import {glazing} from './hall-c10-light.js'
import {F3,EYE,cab,axis,shaft,elevator,level3} from './c10-wine-plan.js'
import {wineLight,METAL} from './c10-wine-light.js'
import {prints} from './c10-wine-print.js'
import {structure,bar,lattice,wine,lounge,clear,car,carDoor,leaf,threshold} from './c10-wine-room.js'

// 外壁の写真面のうち、3階の張り出しの硝子と、凹みの窓。
const wall=v=>{const [a,b,c]=v,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n);return l>1e-9&&Math.abs(n[1])/l<.2}
export const skin=v=>v.every(([x,y,z])=>Math.abs(polar(cove,x,z)[0]-3.975)<.05&&y>5.6&&y<8.85)&&wall(v)||
 v.every(([x,y,z])=>{const [r,a]=polar(core,x,z);return Math.abs(r-6)<.12&&a>202.5&&a<215&&y>5.9&&y<8.6})&&wall(v)
// 1階の扉、扉の後ろの白い壁、かごが通る天井。いずれも c10 主棟の内装の面で、開口を残して張り直す。
const k0=219.8+70.3/15*9-.05,k1=219.8+70.3/15*14+.05
export const shaftFaces=v=>{
 const q=v.map(([x,y,z])=>[...polar(core,x,z),y])
 if(q.every(([r,a,y])=>Math.abs(r-3.88)<.004&&a>264.2&&a<282.8&&y>F1-.01&&y<F1+2.12))return true
 if(q.every(([r,a,y])=>Math.abs(r-3.9)<.004&&a>k0&&a<k1&&(Math.abs(y-F1)<.01||Math.abs(y-CEIL)<.01)))return true
 return q.every(([r,a,y])=>Math.abs(y-CEIL)<.002&&(r<.01||Math.abs(r-4.44)<.004&&a>259.9&&a<290.1))&&q.filter(([r])=>r>4).length===2
}
// 退けた面と同じ材質・頂点で、出し入れできる一枚を作る。
function copyFaces(mesh,faces){
 const g=mesh.geometry,out=new T.BufferGeometry(),seen=new Map(),idx=[]
 for(const [,...n] of faces)for(const i of n){if(!seen.has(i))seen.set(i,seen.size);idx.push(seen.get(i))}
 for(const [name,a] of Object.entries(g.attributes)){
  if(!a.array)return null
  const s=a.itemSize,array=new a.array.constructor(seen.size*s)
  for(const [i,j] of seen)for(let e=0;e<s;e++)array[j*s+e]=a.array[i*s+e]
  out.setAttribute(name,new T.BufferAttribute(array,s,a.normalized))
 }
 out.setIndex(idx);out.computeBoundingSphere()
 const m=new T.Mesh(out,mesh.material);m.name='C10 3階の窓の外側';m.userData.group=5;m.onBeforeRender=mesh.onBeforeRender
 return m
}

export function installWine({main,shell,paint,light,mobile,retire}){
 const lift=elevator(),own=[],sheet=prints(mobile),look=wineLight(light,sheet),glass=glazing(light,null)
 const place=m=>{m.matrixAutoUpdate=true;attachDetail(main,m);own.push(m);return m}
 // 開口。退けられなかった時は既存の壁を残し、昇降機も閉じたままにする。
 const opened=retire(main,shaftFaces),usable=!!opened&&opened.faces.length>=16
 if(!usable)opened?.restore()
 const metal=mat(0xb4b7b9,4),edge=mat(0x6f7476,4),white=mat(0xf1efe9)
 const doors=[],fixed=usable?threshold(white,metal,edge)('1階の扉口',paint):null
 if(fixed){main.add(fixed);own.push(fixed)}
 if(usable)for(const [i,y] of [F1,F3].entries())for(const s of [-1,1]){
  const m=leaf(s,y,i?mat(0xa9acae,METAL):metal)('昇降機の扉 '+(i?'3階':'1階'),i?look:paint)
  m.position.set(core[0],0,core[1]);if(i)place(m);else{m.matrixAutoUpdate=true;main.add(m);own.push(m)}
  doors.push({m,i,s})
 }
 const cage=place(car()('昇降機のかご',look)),inner=[-1,1].map(s=>({s,m:place(carDoor(s)('かごの扉',look))}))
 // 外側の写真面は、索引を一度だけ退けて別の一枚に写す。階の行き来では見せる面を替えるだけにする。
 const cut=retire(shell,skin),cover=cut?.faces.length?copyFaces(shell,cut.faces):null
 if(cover)main.add(cover);else cut?.restore()
 // 3階の部材は、昇降機に近づくか3階に立つまで組まない。
 const upper=[],jobs=[()=>structure(mobile)('3階の躯体',look),()=>bar(mobile)('3階の受付台',look),()=>lattice(mobile)('3階のワイン棚',look),()=>wine(mobile)('3階のワイン',look),()=>lounge(mobile)('3階の客席',look),()=>clear()('3階の硝子',glass)]
 let gone=false,shown=null
 const build=()=>{const m=place(jobs.shift()());m.visible=!!shown;upper.push(m)}
 const show=up=>{if(up===shown)return;shown=up;for(const m of upper)m.visible=up;if(cover)cover.visible=!up}
 const t=[-Math.sin(axis*rad),Math.cos(axis*rad)]
 function pose(){
  const s=lift.state,here=Math.abs(s.y-F1)<.01?0:Math.abs(s.y-F3)<.01?1:-1,wide=here<0?0:s.open[here]
  for(const {m,i,s:side} of doors)m.rotation.y=-side*9.1*rad*s.open[i]
  cage.position.y=s.y
  for(const {m,s:side} of inner)m.position.set(t[0]*side*cab.door*wide,s.y,t[1]*side*cab.door*wide)
 }
 show(false);pose()
 return {
  lift,skinned:cut?.faces.length||0,opened:opened?.faces.length||0,own,
  floor(x,z,eye){
   const h=eye-EYE
   if(usable){const y=lift.floor(x,z,h);if(y!==undefined)return y}
   if(h>F3-1.2&&h<F3+1.2)return level3(x,z)
  },
  update(camera,seconds){
   if(gone)return
   const {x,y,z}=camera.position,d=Math.hypot(x-core[0],z-core[1])
   if(usable)lift.update(x,z,y-EYE,seconds)
   const up=d<9.6&&y>F3+.35&&y<CEILING,s=lift.state,moving=s.phase!=='rest'||s.open[0]>0
   if(up)while(jobs.length)build()
   else if(jobs.length&&(moving||y<3&&Math.hypot(...shaft(x,z).map((v,i)=>v-(i?0:3.5)))<4.5))build()
   show(up)
   const near=d<9.6&&(moving||s.open[1]>0||up)
   cage.visible=near;for(const {m} of inner)m.visible=near
   for(const {m,i} of doors)if(i)m.visible=up
   pose()
  },
  dispose(){
   if(gone)return;gone=true;jobs.length=0
   if(cover){cover.removeFromParent();cover.geometry.dispose()}
   cut?.restore();if(usable)opened.restore()
   for(const m of own){m.removeFromParent();m.geometry.dispose()}
   look.dispose();glass.dispose();sheet.dispose();const c=sheet.image;if(c)c.width=c.height=0
   own.length=upper.length=doors.length=0
  }
 }
}
const CEILING=F3+2.75
