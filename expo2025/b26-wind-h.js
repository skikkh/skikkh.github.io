// 風の広場 H棟「好きやねん大阪 フードコート WEST SIDE」の店内。会期前期（2025年4月〜7月の店の交代より前）の姿。
// 4つの引戸から入り、6店の注文と受け取り、共用の客席、給水と返却を通って、どの戸からも出られる。
// 正面の建具・献立・外壁は既存のまま使い、近い間だけ暗い窓の面と戸の中央の部材を隠して内側を見せる。
import {X,Z,F,doors,floorAt} from './b26-wind-h-plan.js'
import {kit} from './b26-wind-h-kit.js'
import {facade,shell,frame,ceiling,posts} from './b26-wind-h-shell.js'
import {shops} from './b26-wind-h-shops.js'
import {seating,fittings,lanterns} from './b26-wind-h-hall.js'
const name='一般施設158',FRONT=8.056,HEAD=2.228
// 既存の正面のうち、店内が見える間は隠す三角形を選ぶ。形の数が違えば何も変えない。
export function pickFront(geometry){
 const p=geometry.attributes.position,out={glass:[],sill:[],post:[],rail:[],mull:[]}
 if(geometry.index||p.count%3)return
 const near=(a,b,e=.004)=>Math.abs(a-b)<e
 for(let i=0;i<p.count;i+=3){
  const x=[],y=[],z=[];for(let k=0;k<3;k++){x.push(p.getX(i+k));y.push(p.getY(i+k));z.push(p.getZ(i+k))}
  const lo=o=>Math.min(...o),hi=o=>Math.max(...o),inY=(a,b)=>lo(y)>a-.004&&hi(y)<b+.004,inZ=(a,b)=>lo(z)>a-.004&&hi(z)<b+.004
  if(z.every(v=>near(v,FRONT,.017))&&hi(y)-lo(y)>2.5&&hi(x)-lo(x)>40)out.glass.push(i)
  else if(inY(.058,.146)&&inZ(8.154,8.178)&&lo(x)>-16.99&&hi(x)<24.95&&x.every(v=>near(v,-16.982,.01)||near(v,24.94,.01)))out.sill.push(i)
  else for(const d of doors){
   if(inY(.04,2.184)&&inZ(8.064,8.208)&&lo(x)>d.m-.052&&hi(x)<d.m+.052&&y.every(v=>near(v,.04)||near(v,2.184))){out.post.push(i);break}
   if(inY(.048,2.923)&&inZ(8.05,8.154)&&lo(x)>d.m-.033&&hi(x)<d.m+.033&&y.every(v=>near(v,.048)||near(v,2.923))){out.mull.push(i);break}
   if(inY(.03,.227)&&inZ(8.208,8.233)&&x.every(v=>near(v,d.l-.047)||near(v,d.r+.047))){out.rail.push(i);break}
  }
 }
 return out.glass.length===2&&out.sill.length===10&&out.post.length===40&&out.rail.length===40&&out.mull.length===40?[...out.glass,...out.sill,...out.post,...out.rail,...out.mull]:undefined
}
function frontDoors(meshes){
 const mesh=meshes.find(m=>m.name===name),g=mesh?.geometry,picked=g?.attributes?.position&&pickFront(g)
 if(!picked)return {open:false,show(){}}
 const a=g.attributes.position,o=a.array,keep=new Float32Array(picked.length*9),away=new Float32Array(picked.length*9)
 picked.forEach((i,n)=>{for(let k=0;k<9;k++){keep[n*9+k]=o[i*3+k];away[n*9+k]=o[i*3+k%3]}})
 // 窓の面2枚は棟の両端の壁まで続く。窓の外側に当たる端だけを同じ材質で残し、外壁の色を変えない。
 for(let n=0;n<2;n++){
  const v=[0,3,6].map(k=>keep.slice(n*9+k,n*9+k+3)),lone=v.findIndex((p,i)=>v.every((r,j)=>i===j||r[0]*p[0]<0)),ends=v.filter((_,i)=>i!==lone),top=ends[0][1]>ends[1][1]?ends[0]:ends[1]
  v[lone]=[top[0],Math.min(ends[0][1],ends[1][1]),top[2]];away.set(v.flatMap(p=>[...p]),n*9)
 }
 // 外へ向く部材は会場の灯で照らすため、自前の部品で置き換えずに隠した三角形を使い回す。
 // 下の横桟（2〜11番）は戸口を抜いた5本にする。足りない面は戸の縦框（12〜51番）から借り、色も横桟にそろえる。
 // その下と床の間から店内の灯がもれないよう、下框（52〜91番）を窓の面と同じ暗い色の帯にする。
 const nor=g.attributes.normal,c=g.attributes.color.array,slots=[[],[],[],[]],tint=[]
 for(let n=2;n<92;n++){
  const i=picked[n],w=Math.abs(nor.getZ(i))>.5?0:Math.abs(nor.getX(i))>.5?1:2;if(n<52)slots[w].push(n);else if(w===2)slots[3].push(n)
  if(n>11)for(let k=0;k<9;k++)tint.push([i*3+k,c[i*3+k],c[picked[n<52?2:0]*3+k%3]])
 }
 const axis=k=>{const v=[];for(let i=2*9+k;i<12*9;i+=3)v.push(keep[i]);return [Math.min(...v),Math.max(...v)]},[[x0,x1],[y0,y1],[z0,z1]]=[0,1,2].map(axis)
 const quad=(w,a,b,d,e)=>{for(const t of [[a,b,d],[d,e,a]])away.set(t.flat(),slots[w].shift()*9)}
 let from=x0;const low=-.026
 for(const [to,next] of [...doors.map(d=>[d.l,d.r]),[x1]]){
  quad(0,[from,y0,z1],[to,y0,z1],[to,y1,z1],[from,y1,z1]);quad(2,[from,y1,z0],[to,y1,z0],[to,y1,z1],[from,y1,z1]);quad(3,[from,low,FRONT],[to,low,FRONT],[to,y0+.02,FRONT],[from,y0+.02,FRONT])
  for(const x of [from,to])quad(1,[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0])
  from=next
 }
 // 戸の中央の縦桟は、欄間の部分だけを残す。
 for(let i=92*9;i<132*9;i++)away[i]=i%3===1?Math.max(keep[i],HEAD):keep[i]
 let hidden=false
 return {open:true,mesh,count:picked.length,
  // 戸の部材は1点へつぶし、窓・横桟・縦桟は残る部分だけに縮める。離れたら同じ値を書き戻す。
  show(inside){
   if(hidden===inside)return
   hidden=inside
   picked.forEach((i,n)=>{for(let k=0;k<9;k++)o[i*3+k]=(inside?away:keep)[n*9+k]})
   for(const [i,was,now] of tint)c[i]=inside?now:was
   a.needsUpdate=g.attributes.color.needsUpdate=true
  }
 }
}
export function installHall({meshes,light,mobile}){
 const front=frontDoors(meshes),q=kit(mobile)
 shell(q);frame(q);posts(q);q.emit('床と壁と屋根裏')
 facade(q);q.emit('正面の内側')
 ceiling(q);q.emit('天井の設備')
 shops(q);q.emit('6店の看板と台')
 fittings(q);q.emit('給水と返却の台');seating(q);lanterns(q)
 const made=q.finish(light),list=made.list,reach=mobile?48:75
 meshes.push(...list)
 let near=null
 function look(on){
  if(near===on)return
  near=on;for(const m of list)m.visible=on
  front.show(on)
 }
 look(false)
 return {
  floor:(x,z,eye)=>floorAt(x,z,eye,front.open),
  opened:front.open,hidden:front.count??0,used:made.used,sets:made.sets,counts:q.counts,lanterns:q.lanterns,list,
  update(camera){
   const p=camera.position,[u,v]=[p.x-X,p.z-Z]
   // 棟の長さが50mあるので、正面の線分からの距離で切り替える。
   const a=u*-.55385924+v*.83261032,b=u*.83261032+v*.55385924,d=Math.hypot(Math.max(0,Math.abs(a)-25.4),Math.max(-b,0,b-19))
   look(front.open&&d<reach-(near?0:3)&&p.y<40)
  },
  dispose(){look(false);made.dispose()}
 }
}
