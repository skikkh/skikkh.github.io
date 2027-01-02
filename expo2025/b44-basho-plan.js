// 西ゲートJ棟 第2戸（J-103）菓匠芭蕉堂 和スイーツカフェ。2025年10月上旬の営業中の姿。
// 近づく前に必要な位置、戸の開閉、歩ける範囲だけを置く。什器と印刷面は近づいてから読む。
// 座標: a は店先に向かって右が正、q は敷居から店内への奥行き、y は高さ（m）。
// 左右の境は協会のJ棟平面図（2024-05-13、幅16.75m）と2025-10-04の店内写真の撮影位置から決めた。
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
const version='dbba8fca25',X=-627.42219,Z=-218.80315,A=-.83168084,B=-.55525398
export const at=[X,Z,A,B]
export const bashoLocal=(x,z)=>{const u=x-X,v=z-Z;return [A*u+B*v,B*u-A*v]}
export const bashoWorld=(a,q)=>[X+A*a+B*q,Z+B*a-A*q]
export const bashoFloor=.03

// 店の左側は境と奥の壁を、右側は戸口を基準に置いた。既存の戸と右の壁が図面より1.06m左にあるため、
// 差は座敷の端から戸口までの間で吸収している。
export const plan={
 // 店の内法。left は神戸養蜂場との境（a=-31.25）の芭蕉堂側の面。
 left:-31.2,right:-15.55,deep:12.9,ceil:4.45,
 edge:[-31.25,-15.51],
 // 戸は両側へ引いて開けたまま。間口は既存の枠の内側。
 door:{l:-19.8,r:-17.757,top:2.366,center:-18.78,wide:2.14},
 bars:[[-30.908,-29.804,-28.7,-27.596,-26.492,-25.388,-24.284,-23.2],[-23.02,-21.974,-20.909,-19.843,-18.777,-17.711,-16.646,-15.6]],
 column:[-24.35,-23.95,.1,.56],
 // 野点席の座敷。幅0.91m・奥行1.82mの畳1枚ずつの台を10台並べ、低い卓を5つ載せる（2025-04-13の写真で台の脚が1枚ごと）。
 mat:{l:-29.48,r:-20.38,near:1.51,far:3.33,h:.34,table:[1.97,2.72],top:.68,units:5},
 // 間仕切り沿いの木の卓4つ（6人掛け）。backs は長椅子の背の芯。
 row:{backs:[-21.25,-23.5,-25.75,-28,-30.25],near:4.42,far:6.08},
 grey:{q:6.34,l:-31.2,r:-20.9,h:2.72},
 // 間仕切りの端から通路へ出る木目の袖壁と、その右の木目の壁
 wing:[-20.9,-20.8,4.385,6.34],
 wood:{q:5.1,l:-20.8,r:-17.63,h:2.85},
 // 会計と持ち帰りの台。左が冷凍庫、右が紫の台。
 chest:[-18.6,-17.56,1.75,2.42],counter:[-17.5,-15.9,1.82,2.46],
 take:{l:-18.69,r:-15.6,q:1.97,low:1.9,h:.93},
 store:{a:-18.69,near:1.95,far:4.27,low:1.9,h:.99},
 // 赤い布のみやげ台と野点傘
 stand:[-20.33,-19.62,.42,2.5],umbrella:[-19.95,1.9,.875],
 // 店内と持ち帰りの列を分ける支柱と、持ち帰りの案内札
 posts:[[-19.04,.14],[-19.04,.8]],cone:[-17.61,.62],pennants:[-24.8,-26.8,-28.7],board:[-20.32,-19.76,-.62,-.44]
}
export const body=.19
// 客が入れない什器・壁・店員側の外形 [a0,a1,q0,q1]
const m=plan.mat,r=plan.row,stand=plan.stand
export const stops=[
 plan.column,[-24.42,-23.88,.25,.42],[-23.81,-23.69,.32,.45],
 [m.l,m.r,m.near,m.far],[m.r-.01,stand[0]+.01,.42,m.far-.6],stand,
 [r.backs.at(-1)+.04,plan.wing[1],r.near,plan.grey.q],plan.wing,[-31.2,-30.85,5.85,6.34],
 [-20.8,-19.65,4.7,5.1],[plan.take.l,plan.chest[0],plan.take.q-.02,plan.take.q+.03],[plan.chest[0]-.03,plan.right,plan.chest[2],plan.wood.q]
]
export const belts=[[...plan.posts[0],...plan.posts[1]]]
const hit=(a,q,[l,r,n,f])=>a>l-body&&a<r+body&&q>n-body&&q<f+body
function fenced(a,q){
 for(const [u,v]of plan.posts)if((a-u)**2+(q-v)**2<.05)return true
 for(const [u,v,s,t]of belts){
  const x=s-u,y=t-v,k=Math.min(1,Math.max(0,((a-u)*x+(q-v)*y)/(x*x+y*y)))
  if((a-u-k*x)**2+(q-v-k*y)**2<.036)return true
 }
 return (a-plan.cone[0])**2+(q-plan.cone[1])**2<.126||hit(a,q,plan.board)
}
const clear=(a,q)=>!stops.some(s=>hit(a,q,s))&&!fenced(a,q)
// 開いている店の部品。離れたときも、棟ごと解放されたときも親を失うので、歩ける範囲は必ず閉じる。
let live=null
function way(a,q){
 const {left,right,door,grey,wood,wing,deep}=plan
 // 外壁を開ける前、読込の失敗、離れた後は、見えている壁のとおりに閉じる。
 if(!live?.parent)return q> -.28&&q<deep+.2?false:undefined
 const gate=a>door.l+body&&a<door.r-body
 if(q<=.34){
  if(gate&&q> -1.12)return clear(a,q)
  if(q> -.28)return a>left+body&&a<right-body&&q>.12+body?clear(a,q):false
  return fenced(a,q)?false:undefined
 }
 // 間仕切りと木目の壁より奥は厨房。来客は入れない。
 if(a<left+body||a>right-body||q>(a<wing[1]?grey.q:wood.q)-body)return q<deep+.2?false:undefined
 return clear(a,q)
}
function place(x,z){
 const u=x-X,v=z-Z
 if(u*u+v*v>1700)return
 const [a,q]=bashoLocal(x,z)
 if(a>plan.edge[0]&&a<plan.edge[1]&&q> -1.6&&q<plan.deep+.2)return [a,q]
}
export function bashoWay(x,z){const p=place(x,z);if(p)return way(...p)}
// 会場の来場者範囲（visitor-boundary.js）はJ棟の中を斜めに横切る。来客が入る床までを範囲に足す。
// 店を開ける前に止める役目は bashoWay が持つ。
export function bashoZone(x,z){const p=place(x,z);return !!p&&p[1]<plan.grey.q}
export function bashoHeight(x,z){
 const p=place(x,z)
 if(p&&p[1]> -.62&&way(...p)===true)return bashoFloor*Math.min(1,(p[1]+.62)/.5)
}

// ---- 既存の店先の面 ----------------------------------------------------------
const wall='一般施設207',window='一般施設207 店内の見える硝子',tiny=2e-4
const span=(t,k)=>[Math.min(...t.map(p=>p.q[k])),Math.max(...t.map(p=>p.q[k]))]
const flat=(t,d)=>t.every(p=>Math.abs(p.q[2]-d)<.017&&p.q[1]<3.42)
const rail=t=>t.every(p=>p.q[2]> -.21&&p.q[2]<.03)
function locate(meshes,name){
 let mesh=meshes.find(m=>m.name===name)
 if(!mesh)for(const m of meshes)if(mesh=m.children.find(o=>o.name===name))break
 const g=mesh?.geometry
 return g?.attributes.position?.array&&(!g.index||g.index.array)?mesh:undefined
}
function reader(mesh){
 const g=mesh.geometry,pos=g.attributes.position,v=new T.Vector3()
 mesh.updateWorldMatrix(true,false)
 return i=>{v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);const [a,q]=bashoLocal(v.x,v.z);return [a,v.y,q]}
}
// 三角形を縦横の線で分ける。見た目は変えない。最初の一片は元の番号に置き、残りは末尾へ足すので、
// 他店が覚えた番号はずれない。もう一度行っても、またぐ三角形が無いので何も変わらない。
function divide(mesh,cuts){
 const g=mesh.geometry,ix=g.index,names=Object.keys(g.attributes),src=names.map(n=>g.attributes[n]),at=reader(mesh)
 const total=ix?ix.count:src[0].count,id=i=>ix?ix.array[i]:i
 const read=i=>({i,q:at(i),v:src.map(s=>Array.from({length:s.itemSize},(_,k)=>s.getComponent(i,k)))})
 const blend=(x,y,t)=>x.map((v,k)=>v===y[k]?v:v+(y[k]-v)*t)
 const edits=[]
 for(let j=0;j<total;j+=3){
  const first=[id(j),id(j+1),id(j+2)]
  if(first[0]===first[1]&&first[1]===first[2])continue
  const rough=first.map(i=>({q:at(i)}))
  if(!cuts.some(c=>c.use(rough)&&span(rough,c.axis)[0]<c.at-tiny&&span(rough,c.axis)[1]>c.at+tiny))continue
  let pieces=[first.map(read)]
  for(const c of cuts)pieces=pieces.flatMap(p=>{
   const [lo,hi]=span(p,c.axis)
   if(!c.use(p)||lo>=c.at-tiny||hi<=c.at+tiny)return [p]
   return [-1,1].map(side=>{
    const out=[]
    for(let i=0;i<p.length;i++){
     const a=p[i],b=p[(i+1)%p.length],m=(a.q[c.axis]-c.at)*side,n=(b.q[c.axis]-c.at)*side
     if(m>=0)out.push(a)
     if(m>=0!==n>=0){const t=m/(m-n),q=blend(a.q,b.q,t);q[c.axis]=c.at;out.push({q,v:a.v.map((v,k)=>blend(v,b.v[k],t))})}
    }
    return out
   }).filter(p=>p.length>2)
  })
  if(pieces.length<2)continue
  edits.push([j,pieces.flatMap(p=>p.slice(2).map((_,i)=>[p[0],p[i+1],p[i+2]]))])
 }
 if(!edits.length)return 0
 // 索引つきは頂点を、索引なしは三角形を末尾へ足す。
 const extra=[],put=[]
 let next=src[0].count
 const add=p=>{if(p.i!==undefined)return p.i;if(p.n===undefined){p.n=next++;extra.push(p)}return p.n}
 const tail=[]
 for(const [j,list]of edits)for(const [k,t]of list.entries()){
  if(ix){const n=t.map(add);k?tail.push(...n):put.push([j,n])}
  else if(k){for(const p of t)extra.push(p);next+=3}else put.push([j,t])
 }
 g.dispose()
 names.forEach((name,a)=>{
  const old=src[a],size=old.itemSize,array=new old.array.constructor(next*size);array.set(old.array)
  const now=new T.BufferAttribute(array,size,old.normalized);now.usage=old.usage
  const write=(i,p)=>{for(let k=0;k<size;k++)now.setComponent(i,k,p.v[a][k])}
  extra.forEach((p,i)=>write(old.count+i,p))
  if(!ix)for(const [j,t]of put)t.forEach((p,k)=>{if(p.i!==j+k)write(j+k,p)})
  g.setAttribute(name,now)
 })
 if(ix){
  const array=new(next>65535?Uint32Array:ix.array.constructor)(ix.count+tail.length);array.set(ix.array);array.set(tail,ix.count)
  for(const [j,n]of put)array.set(n,j)
  g.setIndex(new T.BufferAttribute(array,1))
 }
 return edits.length
}
export function bashoSeams(meshes){
 const big=locate(meshes,wall),view=locate(meshes,window),{door,edge}=plan
 if(!big||!view)return
 const near=t=>rail(t)&&span(t,1)[0]<door.top-tiny
 return [divide(big,[
  ...edge.map(at=>({axis:0,at,use:t=>flat(t,.055)})),
  {axis:0,at:door.l,use:near},{axis:0,at:door.r,use:near},
  {axis:1,at:door.top,use:t=>near(t)&&span(t,0)[0]>=door.l-tiny&&span(t,0)[1]<=door.r+tiny}
 ]),divide(view,edge.map(at=>({axis:0,at,use:t=>flat(t,.012)})))]
}
// 自店の帯に完全に入る三角形だけを潰し、閉じるときは同じ番号へ元の値を戻す。
export function bashoFront(meshes){
 const {door,edge:[l,r]}=plan,undo=[],count=[]
 const inside=(t,l,r)=>span(t,0)[0]>=l-tiny&&span(t,0)[1]<=r+tiny
 for(const [name,test]of [
  [wall,t=>inside(t,l,r)&&(flat(t,.055)||rail(t)&&inside(t,door.l,door.r)&&span(t,1)[1]<=door.top+tiny)],
  [window,t=>inside(t,l,r)&&flat(t,.012)]
 ]){
  const mesh=locate(meshes,name);let n=0
  if(mesh){
   const g=mesh.geometry,ix=g.index,pos=g.attributes.position,at=reader(mesh),total=ix?ix.count:pos.count
   for(let j=0;j<total;j+=3){
    const ids=[0,1,2].map(k=>ix?ix.array[j+k]:j+k),t=ids.map(i=>({q:at(i)}))
    if(ids[0]===ids[1]&&ids[1]===ids[2]||t.every(p=>p.q.every((v,k)=>v===t[0].q[k]))||!test(t))continue
    n++
    if(ix){undo.push(()=>{ix.array.set(ids,j);ix.needsUpdate=true});ix.array[j+1]=ix.array[j+2]=ids[0]}
    else{
     const old=pos.array.slice(3*j+3,3*j+9);undo.push(()=>{pos.array.set(old,3*j+3);pos.needsUpdate=true})
     for(const k of [3,6])for(let i=0;i<3;i++)pos.array[3*j+k+i]=pos.array[3*j+i]
    }
   }
   if(n)(ix||pos).needsUpdate=true
  }
  count.push(n)
 }
 const close=()=>{for(const f of undo.reverse())f();undo.length=0}
 // 硝子と店内の見える面のどちらかが見つからなければ、何も外さない。
 if(!count[0]||!count[1]){close();return}
 return {close,count}
}

// ---- 近づいたときだけ組み立てる -----------------------------------------------
export function basho(key,meshes,light,mobile=false,renderer){
 if(key!=='44'||meshes.basho)return
 const seams=bashoSeams(meshes),site={key:'44',id:'basho',at,doors:[]},middle=bashoWorld(-23.4,3)
 const reach=mobile?[38,48]:[56,70]
 let parts=null,front=null,busy=false,retry=seams?0:Infinity,near=false,stats
 function leave(){
  live=null;front.close()
  renderer?.releaseDetails?.(parts)
  for(const m of parts){const i=meshes.indexOf(m);if(i>=0)meshes.splice(i,1);m.removeFromParent();m.geometry.dispose();m.material.dispose()}
  parts=front=null
 }
 async function enter(base){
  busy=true
  try{
   const [kit,room]=await Promise.all([import(new URL('./convenience-kit.js?v=0dacb4685f',import.meta.url).href),import(new URL('./b44-basho.js?v='+version,import.meta.url).href)])
   if(!near||!base.parent)return
   const made=kit.storeKit(T,{light,mobile,air,shade,vert,varying},site,room.bashoStore(plan))
   front=bashoFront(meshes)
   if(!front){for(const m of made.parts){m.geometry.dispose();m.material.dispose()}retry=Infinity;return}
   parts=made.parts;stats=made.stats
   parts[0].name='菓匠芭蕉堂 店内';parts[1].name='菓匠芭蕉堂 硝子と接地影'
   meshes.push(...parts);base.parent.add(...parts);live=parts[0]
  }catch(error){
   console.warn('芭蕉堂の店内を読み込めませんでした',error);retry=performance.now()+8000
   if(front&&!parts){front.close();front=null}
  }finally{busy=false}
 }
 meshes.basho=pos=>{
  const range=parts||busy?reach[1]:reach[0]
  near=(pos.x-middle[0])**2+(pos.z-middle[1])**2+pos.y**2<range*range
  if(parts){
   if(!near)return leave()
   // 棟の裏からは見えない。
   const seen=bashoLocal(pos.x,pos.z)[1]<plan.deep
   for(const m of parts)m.visible=seen
  }else if(near&&!busy&&performance.now()>retry){
   const base=meshes.find(m=>m.userData.label==='3-44-0')
   if(base?.parent)enter(base)
  }
 }
 meshes.basho.state=()=>({open:!!parts,busy,seams,removed:front?.count,parts,stats})
}
