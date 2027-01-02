// 神戸養蜂場カフェ（西ゲート J棟の左端）。近づいたら店先を切り替えて店内を付け、離れたら元の外壁へ戻す。
// 触れるのは自店の帯（店先から見て a≦-31.25m）の面だけ。隣の店の面、棟の外壁、共通の判定は変えない。
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {at,edge,toLocal,toWorld,way,height} from './b44-honey-plan.js?v=240a'

const version='a8175f89bf',wall='一般施設207',view='一般施設207 店内の見える硝子',building='3-44-0'
const middle=toWorld(-39.6,5.5)
let shop=null
const opened=()=>!!(shop?.parts&&shop.base.parent)

/* 歩行の判定。true=通れる、false=通れない、undefined=会場の判定に任せる。
 店が付いている間だけ戸を通す。未読込、失敗、解放のあとは戸の面を閉じ、店内の床だけは残す（直行と付け直しで床が消えない）。
 失敗したときは、店内にいる人だけに床を残し、外から店内へは着地させない。 */
export function honeyWay(x,z){
 const dx=x-middle[0],dz=z-middle[1]
 if(dx*dx+dz*dz>140)return
 const [a,q]=toLocal(x,z),open=opened(),hit=way(a,q,open)
 return hit&&!open&&shop?.failed&&!shop.inside?false:hit
}
export function honeyHeight(x,z){
 if(honeyWay(x,z)!==true)return
 return height(toLocal(x,z)[1])
}

function locate(meshes,name){
 for(const m of meshes){if(m.name===name)return m;let hit;m.traverse(o=>{if(o.name===name)hit??=o});if(hit)return hit}
}
function reader(mesh){
 mesh.updateWorldMatrix(true,false)
 const pos=mesh.geometry.attributes.position,v=new T.Vector3()
 return i=>{v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);const [a,q]=toLocal(v.x,v.z);return [a,v.y,q]}
}
/* 店をまたぐ大きな三角形を、境の線 a=edge で分ける。見た目は変わらない。
 元の三角形の番号は動かさず、増えた分は末尾に足す。すでに分かれていれば何もしない。 */
export function divide(mesh,depth,line=edge){
 const g=mesh?.geometry,pos=g?.attributes.position
 if(!pos?.array||g.index&&!g.index.array)return 0
 const point=reader(mesh),ix=g.index,total=ix?ix.count:pos.count,id=i=>ix?ix.getX(i):i,more=[],swap=[]
 for(let j=0;j<total;j+=3){
  const ids=[id(j),id(j+1),id(j+2)],t=ids.map(point)
  if(!t.every(p=>Math.abs(p[2]-depth)<.006))continue
  const s=t.map(p=>p[0]-line)
  if(Math.min(...s)>-1e-3||Math.max(...s)<1e-3)continue
  const cut=side=>{const out=[];for(let i=0;i<3;i++){const k=(i+1)%3,m=s[i]*side,n=s[k]*side,w=[0,0,0];if(m>=0){w[i]=1;out.push(w)}if(m>=0!==n>=0){const r=m/(m-n),u=[0,0,0];u[i]=1-r;u[k]=r;out.push(u)}}return out}
  const fan=p=>Array.from({length:p.length-2},(_,i)=>[p[0],p[i+1],p[i+2]])
  const [first,...rest]=[...fan(cut(-1)),...fan(cut(1))]
  swap.push([j,ids,first]);for(const p of rest)more.push([ids,p])
 }
 if(!swap.length)return 0
 const names=Object.keys(g.attributes),count=pos.count,room=ix?(swap.length+more.length)*3:more.length*3
 const wide={}
 for(const n of names){const src=g.attributes[n],a=new src.array.constructor((count+room)*src.itemSize);a.set(src.array.subarray(0,count*src.itemSize));wide[n]=new T.BufferAttribute(a,src.itemSize,src.normalized)}
 const old=Object.fromEntries(names.map(n=>[n,g.attributes[n]]))
 const put=(to,ids,w)=>{for(const n of names){const a=old[n],flat=n==='venue'||n==='onShell';for(let k=0;k<a.itemSize;k++)wide[n].setComponent(to,k,flat?a.getComponent(ids[0],k):ids.reduce((v,i,c)=>v+a.getComponent(i,k)*w[c],0))}}
 let next=count
 if(ix){
  const list=new (count+room>65535?Uint32Array:ix.array.constructor)(total+more.length*3);list.set(ix.array.subarray(0,total))
  const add=(slot,ids,p)=>p.forEach((w,k)=>{put(next,ids,w);list[slot+k]=next++})
  for(const [j,ids,p] of swap)add(j,ids,p)
  more.forEach(([ids,p],i)=>add(total+i*3,ids,p))
  g.setIndex(new T.BufferAttribute(list,1))
 }else{
  for(const [ids,p] of more)p.forEach(w=>put(next++,ids,w))
  for(const [j,ids,p] of swap)p.forEach((w,k)=>put(j+k,ids,w))
 }
 for(const n of names)g.setAttribute(n,wide[n])
 return more.length
}
// 自店の帯に全部入る三角形だけを選ぶ。暗い縦材（y=.009から立つ）と、右側の既存の枠は残す。
const ours={
 [wall]:t=>t.every(p=>Math.abs(p[2]-.055)<.006&&p[0]<edge+1e-3)||t.every(p=>p[0]<-34.358&&p[1]>.02&&p[2]>-.2&&p[2]<.0075),
 [view]:t=>t.every(p=>p[0]<edge+1e-3)
}
function fold(meshes){
 const undo=[],count={}
 for(const name in ours){
  const mesh=locate(meshes,name),g=mesh?.geometry,pos=g?.attributes.position
  if(!pos?.array||g.index&&!g.index.array)break
  const point=reader(mesh),ix=g.index,total=ix?ix.count:pos.count;let n=0
  for(let j=0;j<total;j+=3){
   const ids=[0,1,2].map(k=>ix?ix.getX(j+k):j+k);if(ix&&ids[0]===ids[1]&&ids[1]===ids[2])continue
   const t=ids.map(point);if(t[0].every((v,k)=>v===t[1][k]&&v===t[2][k])||!ours[name](t))continue
   n++
   // 戻すときは、そのとき付いている属性へ書く。隣の店が後から面を足していても番号は変わらない。
   if(ix){undo.push(()=>{ids.forEach((v,k)=>g.index.setX(j+k,v));g.index.needsUpdate=true});ix.setX(j+1,ids[0]);ix.setX(j+2,ids[0]);ix.needsUpdate=true}
   else{const was=[1,2].map(k=>[pos.getX(j+k),pos.getY(j+k),pos.getZ(j+k)]);undo.push(()=>{const p=g.attributes.position;was.forEach((v,k)=>p.setXYZ(j+k+1,...v));p.needsUpdate=true});for(const k of [1,2])pos.setXYZ(j+k,pos.getX(j),pos.getY(j),pos.getZ(j));pos.needsUpdate=true}
  }
  count[name]=n
 }
 const back=()=>{for(const f of undo.reverse())f()}
 // 下地2枚以上、枠160枚、戸50枚。数が合わなければ別の形の外壁なので触らない。
 if(!(count[wall]>=212&&count[wall]<=216&&count[view]>=1&&count[view]<=4)){back();return}
 return {count,back}
}

/* 棟の外壁を組んだ直後に一度だけ呼ぶ。面を境で分けておき、近づいたときに店を付ける関数を meshes.honey に置く。 */
export function honeyCafe(meshes,light,mobile,renderer){
 if(meshes.honey)return
 const base=meshes.find(m=>m.userData.label===building),front=locate(meshes,wall)
 if(!base||!front)return
 divide(front,.055);divide(locate(meshes,view),.012)
 const reach=mobile?[34,44]:[52,64],me=shop={base,parts:null,failed:false,inside:false}
 let kit,face,busy=false,near=false,retry=0,last=0
 function leave(){
  face.back();renderer?.releaseDetails?.(me.parts)
  for(const m of me.parts){const i=meshes.indexOf(m);if(i!==-1)meshes.splice(i,1);m.removeFromParent();m.geometry.dispose();m.material.dispose()}
  me.parts=kit=face=null
 }
 async function enter(){
  busy=true
  let made
  try{
   const [tools,form]=await Promise.all(['convenience-kit.js?v=171a','b44-honey-form.js?v='+version].map(f=>import(new URL('./'+f,import.meta.url).href)))
   // 読込中に離れた、または区画が解放されたら付けない。元の外壁は切り替える直前まで残る。
   if(!base.parent||!near)return
   made=tools.storeKit(T,{light,mobile,air,shade,vert,varying},{id:'HONEY',key:'44',at,doors:[]},form)
   face=fold(meshes);if(!face)throw new Error('店先の面が想定と違います')
   made.parts[0].name='神戸養蜂場カフェ 店先と店内';made.parts[1].name='神戸養蜂場カフェ ガラスと接地影'
   kit=made;meshes.push(...made.parts);base.parent.add(...made.parts);me.parts=made.parts;me.failed=false
  }catch(error){
   console.warn('神戸養蜂場カフェの店内を読み込めませんでした',error)
   if(!me.parts){for(const m of made?.parts||[]){m.geometry.dispose();m.material.dispose()}face?.back();face=null}
   me.failed=true;retry=performance.now()+8000
  }finally{busy=false}
 }
 meshes.honey=pos=>{
  const d=(pos.x-middle[0])**2+(pos.z-middle[1])**2+pos.y**2,[a,q]=toLocal(pos.x,pos.z)
  near=d<(me.parts||busy?reach[1]:reach[0])**2;me.inside=q>.2&&way(a,q)===true&&pos.y<3
  if(me.parts){
   if(!near)return leave()
   const now=performance.now()*.001;kit.update([a,q],Math.min(.1,now-last));last=now
  }else if(near&&!busy&&base.parent&&performance.now()>retry)return enter()
 }
 meshes.honey.state=()=>({open:opened(),busy,failed:me.failed,inside:me.inside,parts:me.parts,count:face?.count,stats:kit?.stats})
}
