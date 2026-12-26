// E11 EXPOホール「シャインハット」　館内の取付。
// 外装は shine-porch.js の一枚のメッシュ。三つの入口の中央の戸と、翼壁の内側の外壁だけを開ける。
// 座席・舞台・吊物は会期で変わるため、2025年7月17日掲載の記事の写真（03_001〜03_005）の一状態に絞る。
import * as T from './lib/three.module.min.js'
import {O,gates,mouth,local,hallFloor,hypot,min,max,abs,sin,cos,rad} from './hall-e11-plan.js'
import {K,tone,batch,turn} from './hall-e11-parts.js'
import {vert,fragment,clearFragment} from './hall-e11-shade.js'
import {build} from './hall-e11-build.js'
import {cloth} from './hall-e11-cloth.js'
import {items} from './hall-e11-items.js'
export {hallFloor}
const wall=y=>31.493-.319*y
// 戸口の座標。a=間口、c=奥行き（正が屋外）。
const frame=g=>{const [x,z,h,s]=g.at,C=cos(h),S=sin(h);return {
 to:(a,y,c)=>[x+a*C-c*s*S,y,z+a*S+c*s*C],from:([X,y,Z])=>{const a=X-x,b=Z-z;return [a*C+b*S,y,s*(b*C-a*S)]}}}
// 該当する面だけを外す。外壁は開口の形で切り、残りの片を同じ色のまま戻す。
export function openShell(mesh){
 const g=mesh.geometry,names=['position','uv','color','normal'],src=names.map(k=>g.attributes[k]),ix=g.index,count={},idx=[],extra=names.map(()=>[])
 let n0=src[0].count
 const raw=i=>src.map(a=>Array.from({length:a.itemSize},(_,j)=>a.array[i*a.itemSize+j]))
 const emit=poly=>{const i=n0;for(const v of poly){v.forEach((a,k)=>extra[k].push(...a));n0++}for(let j=2;j<poly.length;j++)idx.push(i,i+j-1,i+j)}
 const list=gates.map(g=>{const a=g.t+g.way*mouth[0],c=g.t+g.way*mouth[1],[l,h]=[min(a,c),max(a,c)],plane=t=>{const w=t*rad-turn;return [sin(w),cos(w)]};return {g,l,h,head:g.head,L:plane(l),H:plane(h),f:frame(g),stops:g.stops}})
 const cut=(poly,s)=>{const inside=[],out=[];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],a=s(p[0]),b=s(q[0]);(a>=0?inside:out).push(p);if(a*b<0){const t=a/(a-b),m=p.map((r,k)=>r.map((z,j)=>z+(q[k][j]-z)*t));inside.push(m);out.push(m)}});return [inside,out]}
 const note=k=>{count[k]=(count[k]||0)+1}
 const sill=new Map()
 tri:for(let i=0;i<ix.count;i+=3){
  const v=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)],p=v.map(k=>[src[0].getX(k),src[0].getY(k),src[0].getZ(k)])
  if(p.every(q=>q[1]<5.2)){
   const r=p.map(q=>hypot(q[0]-O[0],q[2]-O[1])),kind=Math.round(src[1].getX(v[0]))
   if(r.some(q=>q<38))for(const o of list){
    const s=p.map(o.f.from),c=[0,1,2].map(k=>(s[0][k]+s[1][k]+s[2][k])/3),[a,d]=[o.stops[3],o.stops[5]]
    // 戸。ガラスは三組とも透ける材へ置き換え、中央の組は枠ごと外す。
    if(abs(c[2])<.2&&c[0]>-.4&&c[0]<6.4&&(kind===4||kind===10||kind===11)){
     if(kind===4){note('戸のガラス');continue tri}
     if(s.every(q=>q[1]<.13&&q[0]>o.stops[0]-.01&&q[0]<o.stops[8]+.01)&&max(...s.map(q=>q[0]))-min(...s.map(q=>q[0]))>4){sill.set(o,raw(v[0])[2]);note('下枠');continue tri}
     if(kind===11&&s.every(q=>q[1]<.13&&q[1]>.005&&q[2]>-.14&&q[2]<.034&&(abs(q[0]-o.stops[0])<.002||abs(q[0]-o.stops[8])<.002))){note('下枠');continue tri}
     if(s.every(q=>q[0]>a+.036&&q[0]<d-.036&&q[1]>.11&&q[1]<2.4)){note('中央の戸');continue tri}
    }
    // 翼壁の端が外壁の内側へ出ていた面。
    const t=p.map(q=>{const [u,w]=local(q[0],q[2]);return Math.atan2(w,-u)/rad})
    if(t.every(q=>q>o.l-3&&q<o.h+6)&&p.every((q,j)=>q[1]<4.5&&r[j]<wall(q[1])-.07)){note('内側へ出た翼壁の端');continue tri}
    // 外壁と巾木。
    if(p.every((q,j)=>abs(r[j]-wall(q[1]))<.1)&&max(...t)>o.l&&min(...t)<o.h&&min(...p.map(q=>q[1]))<o.head){
     let rest=v.map(raw)
     for(const s2 of [q=>sideOf(q,o.L),q=>-sideOf(q,o.H),q=>o.head-q[1]]){const [q,w]=cut(rest,s2);if(w.length>2)emit(w);rest=q;if(rest.length<3)break}
     if(rest.length>2)note('外壁の開口')
     continue tri
    }
   }
  }
  idx.push(...v)
 }
 function sideOf(q,[s,c]){return s*0+((q[0]-O[0])*s+(q[2]-O[1])*c)}
 const next=new T.BufferGeometry()
 names.forEach((k,i)=>{const a=src[i],w=new a.array.constructor(a.array.length+extra[i].length);w.set(a.array);w.set(a.array instanceof Float32Array?extra[i]:extra[i].map(Math.round),a.array.length);next.setAttribute(k,new T.BufferAttribute(w,a.itemSize,a.normalized))})
 next.setIndex(new T.BufferAttribute(n0>65535?new Uint32Array(idx):new Uint16Array(idx),1));next.computeBoundingSphere()
 g.dispose();mesh.geometry=next
 return count
}
// 外した戸の代わり。両脇の組はその場、中央の組は屋外へ開いた姿で留める。
function doors(solid,glass,cover){
 const ink=tone(0x1b191e),metal=tone(0x584f50),bright=tone(0xc0b9ae)
 for(const g of gates){
  const f=frame(g),p=(a,y,c)=>{const [x,,z]=f.to(a,y,c),[u,v]=local(x,z);return [u,y,v]},s=g.stops
  for(const [a,b] of [[s[0],s[3]+.035],[s[5]-.035,s[8]]])solid.box(p,a,b,.007,.124,-.133,.033,K.black,metal)
  for(const k of [0,6])for(const [a,b] of [[s[k],s[k+1]],[s[k+1],s[k+2]]])glass.poly([p(a+.029,.114,-.055),p(b-.029,.114,-.055),p(b-.029,2.398,-.055),p(a+.029,2.398,-.055)],K.glass,[1,1,1])
  cover.poly([p(s[3]+.03,.01,-.055),p(s[5]-.03,.01,-.055),p(s[5]-.03,2.398,-.055),p(s[3]+.03,2.398,-.055)],K.glass,[1,1,1])
  for(const [e,w,k] of [[s[3]+.045,s[4]-s[3]-.05,1],[s[5]-.045,s[5]-s[4]-.05,-1]]){
   const q=(a,y,c)=>p(e+k*c,y,.06+a),B=(a,b,y,Y,c,d,h=ink)=>solid.box(q,a,b,y,Y,c,d,K.black,h)
   B(0,.05,.03,2.38,-.022,.022);B(w-.05,w,.03,2.38,-.022,.022);B(.05,w-.05,.03,.13,-.022,.022,metal);B(.05,w-.05,2.3,2.38,-.022,.022,metal)
   for(const c of [-.07,.055])B(w-.12,w-.092,.777,1.541,c,c+.018,bright)
   for(const y of [.818,1.497])B(w-.114,w-.098,y-.012,y+.012,-.055,.055,metal)
   glass.poly([q(.05,.13,0),q(w-.05,.13,0),q(w-.05,2.3,0),q(.05,2.3,0)],K.glass,[1,1,1])
  }
 }
}
export function installHall({meshes,light,mobile}){
 const shell=meshes.find(m=>m.name==='一般施設058')
 if(!shell)throw Error('E11 の外装が見つかりません')
 const opened=openShell(shell),far11={value:0},uniforms={...light.uniforms,far11},b=build(mobile),cover=batch()
 doors(b.main,b.glass,cover)
 const make=(vertexColors,clear)=>new T.ShaderMaterial({vertexShader:vert,fragmentShader:clear?clearFragment:fragment,uniforms,vertexColors,side:T.DoubleSide,transparent:!!clear,depthWrite:!clear})
 const solid=make(true),fabric=make(false),pane=make(true,true)
 const add=(m,zone)=>{m.userData.group=46;m.userData.zone=zone;meshes.push(m);return m}
 const mesh=(d,mat,name)=>{const m=new T.Mesh(d.geometry(),mat);m.name=name;return m}
 const near=[add(mesh(b.main,solid,'E11 館内'),'館')],hall=[add(mesh(b.hang,solid,'E11 吊物'),'客席')],ringSide=[]
 for(const m of items(solid,mobile))add(m,m.userData.corridor?'回廊':'客席')&&(m.userData.corridor?ringSide:hall).push(m)
 for(const m of cloth(fabric,mobile))add(m,m.userData.corridor?'回廊':'客席')&&(m.userData.corridor?ringSide:hall).push(m)
 const clear=add(mesh(b.glass,pane,'E11 戸のガラス'),'戸'),lid=add(mesh(cover,pane,'E11 遠景の戸'),'戸')
 clear.renderOrder=lid.renderOrder=2;lid.visible=false
 return {
  opened,floor:hallFloor,
  update(camera){
   const {x,y,z}=camera.position,[u,v]=local(x,z),r=hypot(u,v),t=abs(Math.atan2(v,-u))/rad
   const inside=r<wall(max(0,min(17,y)))&&y<17.4,porch=!inside&&y<8&&gates.some(g=>hypot(x-g.at[0],z-g.at[1])<(mobile?24:34))
   // 回廊の奥では、内側の壁に隠れる椅子と吊物を描かない。
   const ringed=inside&&r>27.05&&y<4.2&&t<64
   for(const m of near)m.visible=inside||porch
   for(const m of ringSide)m.visible=inside||porch
   for(const m of hall)m.visible=inside&&!ringed
   lid.visible=!inside&&!porch;far11.value=lid.visible?1:0
  }
 }
}
