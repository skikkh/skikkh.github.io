// E09 ウーマンズ パビリオン　館内の取付。
// 既設の外殻は women-house.js が作る一枚のメッシュ。戸口・天窓・階段の部分だけを開け、内装を足す。
import * as T from './lib/three.module.min.js'
import {womenCourtBed} from './women-courts.js'
import {place,local,upper,south,entrance,exit,flight,store,at,film,inside,hallFloor} from './hall-e09-plan.js'
import {vert,fragment,clearFragment} from './hall-e09-shade.js'
import {buildHall} from './hall-e09-rooms.js'
import {prints} from './hall-e09-print.js'
const near=(a,b,e=.004)=>Math.abs(a-b)<e
const lip=-2.48,back=-16.04,front=-4.26,last=39.975
// 閉じた箱・上庭の床板・仮の階段だけを、面の座標が一致する場合に限って外す。
function belongs(t){
 const every=f=>t.every(f),y=v=>every(p=>near(p[1],v)),edges=(...d)=>every(p=>d.some(q=>near(p[2],q)))
 if(every(p=>near(p[2],front)&&(near(p[1],-1.39)||near(p[1],3.245))))return '南の閉鎖面'
 if((y(-1.39)||y(3.245))&&edges(front,back))return '閉じた箱の上下'
 if((y(3.245)||y(upper))&&edges(lip,back)&&every(p=>near(p[0],last)||p[0]<-11))return '上庭の床板'
 if(every(p=>near(p[2],-4.225)&&(near(p[1],-.155)||near(p[1],3.244))))return '通り庭の壁'
 if(every(p=>(near(p[1],-.165)||near(p[1],.089))&&(near(p[2],-4.225)||near(p[2],-4.212))))return '通り庭の巾木'
 if(every(p=>(near(p[0],33.66)||near(p[0],35.17))&&p[2]>-13.49&&p[2]< -8))return '仮の階段'
 if(every(p=>(near(p[0],33.47)||near(p[0],33.637))&&(near(p[1],upper)||near(p[1],7.946))))return '仮の仕切り'
 if(every(p=>(near(p[0],33.43)||near(p[0],36.77))&&(near(p[1],upper)||near(p[1],7.946))&&(near(p[2],-15.862)||near(p[2],-14.89))))return '階段の北の厚い壁'
 if(every(p=>(near(p[0],33.49)||near(p[0],36.76))&&(near(p[1],upper)||near(p[1],4.94))&&(near(p[2],-6.8)||near(p[2],-6.65))))return '仮の腰壁'
}
export function openShell(mesh,wellHole){
 const g=mesh.geometry,p=g.attributes.position,c=g.attributes.color,u=g.attributes.uv,ix=g.index
 const pos=Array.from(p.array),col=Array.from(c.array),uv=Array.from(u.array),idx=[],count={}
 for(let i=0;i<ix.count;i+=3){
  const v=[0,1,2].map(j=>ix.getX(i+j)),t=v.map(k=>{const [a,b]=local(p.getX(k),p.getZ(k));return [a,p.getY(k)+.714,b]}),name=belongs(t)
  if(name)count[name]=(count[name]||0)+1
  else idx.push(...v)
 }
 const add=(q,tone)=>{const i=pos.length/3;for(const a of q){pos.push(...place(...a));col.push(...tone);uv.push(0,0)}return i}
 const quad=(q,tone)=>{const i=add(q,tone);idx.push(i,i+1,i+2,i,i+2,i+3)}
 const panel=(a,b,y,Y,d,tone)=>quad([[a,y,d],[b,y,d],[b,Y,d],[a,Y,d]],tone)
 const sand=[.723,.619,.511],eaves=[.795,.697,.583],earth=[.642,.552,.466],west=-16.19-.414*front
 // 通り庭の壁。入口と、階段前の開口を抜く。
 let x=west-.012
 for(const [a,b,h] of [entrance,exit]){
  panel(x,a,-.155,3.244,south,sand);panel(a,b,h,3.244,south,sand);x=b
 }
 panel(x,last,-.155,3.244,south,sand)
 x=west
 for(const [a,b] of [entrance,exit,[last]]){
  panel(x,a,-.165,.089,-4.212,earth);quad([[x,.089,south],[a,.089,south],[a,.089,-4.212],[x,.089,-4.212]],earth)
  for(const e of [x,a])quad([[e,-.165,south],[e,-.165,-4.212],[e,.089,-4.212],[e,.089,south]],earth)
  x=b
 }
 // 上庭の床板。天窓と階段の二つの穴を抜く。
 const wall=d=>-18.138-d*.414,ring=[[wall(lip),lip],[wall(back),back],[last,back],[last,lip]]
 const f=flight,corner=Array.from({length:13},(_,i)=>[f.turn[0]+f.R*Math.sin(i*Math.PI/24),f.turn[1]-f.R*Math.cos(i*Math.PI/24)])
 const stair=[[31,f.north],...corner,[f.east,-6.8],[f.west,-6.8],...store.slice(1,5).reverse(),[31,f.inner]]
 const V=q=>q.map(([a,b])=>new T.Vector2(a,b)),flat=[...ring,...wellHole,...stair],tris=T.ShapeUtils.triangulateShape(V(ring),[V(wellHole),V(stair)])
 for(const y of [3.245,upper]){const i=add(flat.map(([a,b])=>[a,y,b]),eaves);for(const t of tris)idx.push(...t.map(k=>k+i))}
 // 北の厚い壁は、階段の丸い角より張り出していた6cmを下げて作り直す。
 quad([[33.43,upper,-15.862],[33.43,upper,f.north],[33.43,7.946,f.north],[33.43,7.946,-15.862]],sand)
 quad([[33.43,7.946,f.north],[36.77,7.946,f.north],[36.77,7.946,-15.862],[33.43,7.946,-15.862]],sand)
 const next=new T.BufferGeometry()
 next.setAttribute('position',new T.Float32BufferAttribute(pos,3));next.setAttribute('color',new T.Float32BufferAttribute(col,3));next.setAttribute('uv',new T.Float32BufferAttribute(uv,2));next.setIndex(idx)
 next.computeBoundingSphere()
 g.dispose();mesh.geometry=next
 return count
}
// 1階床は会場の地面より0.714m低い。館を読み込んでいる間だけ、共有の地面から建物の内側を抜く。
// 元の形状は変更せず保持し、離れたら同じ形状へ戻す。
export const footprint=[[-14.4,front],[-9.55,-16],[36.75,-16],[36.75,front]].map(([u,d])=>{const [x,,z]=place(u,0,d);return [x,z]})
export function openGround(land){
 const g=land?.geometry,p=g?.attributes.position
 if(!p?.array||g.index&&!g.index.array)return
 const names=Object.keys(g.attributes),size=names.map(k=>g.attributes[k].itemSize),out=names.map(k=>Array.from(g.attributes[k].array)),idx=[]
 // ShapeGeometry は (x, -z)。凸な外形の辺ごとに、外側の片だけを残す。
 const ring=footprint.map(([x,z])=>[x,-z]),area=ring.reduce((a,q,i)=>{const n=ring[(i+1)%4];return a+q[0]*n[1]-n[0]*q[1]},0),turn=Math.sign(area)
 const box=[0,1].map(k=>[Math.min(...ring.map(q=>q[k])),Math.max(...ring.map(q=>q[k]))])
 const read=i=>names.map((k,a)=>Array.from({length:size[a]},(_,j)=>g.attributes[k].array[i*size[a]+j])),P=names.indexOf('position')
 const emit=poly=>{const i=out[P].length/3;for(const v of poly)v.forEach((a,k)=>out[k].push(...a));for(let j=2;j<poly.length;j++)idx.push(i,i+j-1,i+j)}
 const n=g.index?g.index.count:p.count;let cut=0
 for(let i=0;i<n;i+=3){
  const v=[0,1,2].map(j=>g.index?g.index.array[i+j]:i+j),q=v.map(k=>[p.array[k*3],p.array[k*3+1]])
  if([0,1].some(k=>q.every(a=>a[k]<=box[k][0])||q.every(a=>a[k]>=box[k][1]))){idx.push(...v);continue}
  let rest=v.map(read);const parts=[]
  for(let e=0;e<4&&rest.length>2;e++){
   const [a,b]=[ring[e],ring[(e+1)%4]],s=w=>turn*((b[0]-a[0])*(w[P][1]-a[1])-(b[1]-a[1])*(w[P][0]-a[0]))
   const keep=[],drop=[]
   rest.forEach((w,j)=>{
    const o=rest[(j+1)%rest.length],A=s(w),B=s(o)
    if(A>=0)keep.push(w);if(A<=0)drop.push(w)
    if(A*B<0){const t=A/(A-B),m=w.map((r,k)=>r.map((z,l)=>z+(o[k][l]-z)*t));keep.push(m);drop.push(m)}
   })
   if(drop.length>2)parts.push(drop)
   rest=keep
  }
  if(rest.length<3){idx.push(...v);continue}
  cut++;parts.forEach(emit)
 }
 if(!cut)return
 const next=new T.BufferGeometry()
 names.forEach((k,a)=>next.setAttribute(k,new T.Float32BufferAttribute(out[a],size[a])));next.setIndex(idx)
 next.boundingSphere=g.boundingSphere?.clone()||null
 land.geometry=next
 return ()=>{if(land.geometry===next)land.geometry=g;next.dispose()}
}
export function installHall({meshes,light,mobile}){
 const shell=meshes.find(m=>m.name==='E09 外壁・軒・天窓・上庭')
 if(!shell)throw Error('E09 の外殻が見つかりません')
 const hall=buildHall(mobile),page=prints(),gate09={value:0}
 const opened=openShell(shell,hall.marks.wellHole)
 const uniforms={...light.uniforms,print09:{value:page},gate09}
 function mesh(d,name,shader,clear){
  const g=new T.BufferGeometry()
  for(const [k,v,n] of [['position',d.pos,3],['color',d.color,3],['uv',d.uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
  g.setIndex(d.index);g.computeVertexNormals()
  const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:vert,fragmentShader:shader,uniforms,vertexColors:true,side:T.DoubleSide,transparent:clear,depthWrite:!clear}))
  m.name=name;m.userData.group=46;meshes.push(m);return m
 }
 const solid=mesh(hall.solid,'E09 館内',fragment(),false)
 mesh(hall.clear,'E09 館内の霧とガラス',clearFragment(),true).renderOrder=2
 const bed=(x,z)=>womenCourtBed(x,z,'upper')
 let restore,tried=false,before,seen
 return {
  opened,
  floor:(x,z,eye)=>hallFloor(x,z,eye,bed),
  update(camera,seconds){
   if(!tried&&solid.parent){tried=true;restore=openGround(solid.parent.getObjectByName('夢洲の地面'))}
   // 映像の終わりに三つの扉が開く。進んだ来場者の位置を合図にし、奥の道からは開いたまま見せる。
   const [u,d]=local(camera.position.x,camera.position.z),y=camera.position.y
   const inHall=y<2.6&&u>-15&&u<20&&d< -4&&d>-16.2,want=inHall&&(u>(gate09.value>.5?-4.7:-3.7))?1:0
   const step=before===undefined||!Number.isFinite(seconds)?1/60:Math.min(.1,Math.max(0,seconds-before));before=seconds
   // 初回と、歩行ではない大きな移動（直行・静止画）では、動きを挟まず目標の状態にする。
   const jump=!seen||Math.hypot(u-seen[0],y-seen[1],d-seen[2])>1.5;seen=[u,y,d]
   gate09.value=jump?want:Math.max(0,Math.min(1,gate09.value+(want?1:-1)*step/1.1))
  },
  dispose(){restore?.();restore=null;page?.dispose()}
 }
}
