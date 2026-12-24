// C12 タイ館の館内。近景の外殻は残し、妻のガラスを透過へ替え、入口と出口の戸だけを開ける。
// 造形は hall-c12-rooms.js、通行は hall-c12-plan.js、掲示は hall-c12-print.js。
import * as T from './lib/three.module.min.js'
import {builder,printer,rgb,GLOW,METAL} from './hall-c12-kit.js'
import {items} from './hall-c12-print.js'
import {rooms} from './hall-c12-rooms.js'
import {floor,local,entry,exits,LOBBY,NORTH} from './hall-c12-plan.js'

// 凸多角形を f(点)>=0 の側だけ残す。点は [u,y,d]。
function keep(poly,f){
 const out=[]
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],a=f(p),b=f(q)
  if(a>=0)out.push(p)
  if(a>=0!==b>=0){const t=a/(a-b);out.push(p.map((v,k)=>v+(q[k]-v)*t))}
 }
 return out
}
// 矩形の穴を除いた残り。
function without(poly,{u:[l,r],top}){
 return [keep(poly,p=>l-p[0]),keep(poly,p=>p[0]-r),keep(keep(keep(poly,p=>p[0]-l),p=>r-p[0]),p=>p[1]-top)].filter(p=>p.length>2)
}

export function installHall({meshes,light,mobile}){
 const shell=meshes.find(m=>m.userData.label==='3-7-0'),gable=meshes.find(m=>m.name==='C12 両妻のガラス枠')
 const print=printer(items,mobile),{batch,owned}=builder(meshes,light,print)
 const zones=rooms({batch,print,mobile}),built=[]
 const pane=batch('外周のガラス','glass'),frame=batch('戸と窓の枠')
 const holes=[{u:entry.u,top:entry.top,north:true},...exits.map(u=>({u,top:2.40,north:false}))]

 // 妻のガラス。元の面を同じ位置の透過面へ移し、戸の分だけ抜く。枠は残す。
 if(gable){
  const g=gable.geometry,p=g.attributes.position,uv=g.attributes.uv,I=g.index.array
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1]||I[i]===I[i+2]||I[i+1]===I[i+2])continue
   const tri=[0,1,2].map(k=>{const j=I[i+k],[u,d]=local(p.getX(j),p.getZ(j));return [u,p.getY(j),d]})
   const north=tri[0][2]>30,glass=uv.getX(I[i])>.5
   if(glass){
    let parts=[tri]
    for(const h of holes)if(h.north===north)parts=parts.flatMap(q=>without(q,h))
    for(const q of parts)for(let k=2;k<q.length;k++)pane.tri(q[0],q[k-1],q[k],0x7f8c90,1,0)
    I[i+1]=I[i+2]=I[i]
   }else if(north){
    // 閉じた戸の中央の縦枠と沓摺だけを外す。両脇と上の光る枠は残す。
    const us=tri.map(v=>v[0]),ys=tri.map(v=>v[1])
    if(Math.max(...ys)<entry.top+.02&&Math.min(...us)>entry.u[0]+.07&&Math.max(...us)<entry.u[1]-.07)I[i+1]=I[i+2]=I[i]
    else if(Math.max(...ys)<.20&&Math.max(...us)>entry.u[0]+.07&&Math.min(...us)<entry.u[1]-.07){
     for(const q of without(tri,holes[0]))for(let k=2;k<q.length;k++)frame.tri(q[0],q[k-1],q[k],0x4a4841)
     I[i+1]=I[i+2]=I[i]
    }
   }
  }
  g.index.needsUpdate=true
 }
 // 広間の東面（平面図で3枚の戸を持つガラス）と南の戸の奥。外殻の該当面だけを抜く。
 if(shell){
  const g=shell.geometry,p=g.attributes.position,I=g.index.array
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1]||I[i]===I[i+2]||I[i+1]===I[i+2])continue
   const tri=[0,1,2].map(k=>{const j=I[i+k],[u,d]=local(p.getX(j),p.getZ(j));return [u,p.getY(j),d]})
   const all=f=>tri.every(f)
   const lobby=all(([u,y,d])=>Math.abs(u-8.97)<.05&&d>LOBBY-.05&&d<NORTH+.05&&y<3.75)
   const recess=all(([u,y,d])=>Math.abs(d-.29)<.03&&y<2.60&&exits.some(([a,b])=>u>a-.06&&u<b+.06))
   // 戸の奥に残る高さ0.16mの敷居。室内の床と前の舗装をそのままつなぐ。
   const sill=all(([u,y,d])=>y<.18&&d>-.06&&d<.35&&exits.some(([a,b])=>u>a-.06&&u<b+.06))
   if(lobby||recess||sill)I[i+1]=I[i+2]=I[i]
  }
  g.index.needsUpdate=true
 }
 {
  // 広間の東面。桟の位置は平面図の柱4本と戸3枚。
  const E=8.97,top=3.55,grey=0x3d3f40,posts=[LOBBY,55.21,56.69,58.54,60.21,61.72]
  for(const d of posts)frame.box(E-.05,E+.03,0,top,d-.035,d+.035,grey)
  for(const [y,h] of [[0,.10],[2.38,.055],[top-.06,.12]])frame.box(E-.045,E+.025,y,y+h,LOBBY,61.74,grey)
  for(let i=1;i<posts.length;i++)pane.quad([E,.10,posts[i-1]],[E,.10,posts[i]],[E,top-.05,posts[i]],[E,top-.05,posts[i-1]],0x7f8c90,1,0)
  for(const d of [55.95,57.6,59.4])for(const s of [-.055,.035])frame.pipe([E+s,.85,d],[E+s,1.35,d],.013,0xb9bdc0,METAL,6)
  // 引き戸。開いた葉は両脇の固定ガラスの内側へ重なる。
  const leaf=(a,b,d,h)=>{pane.quad([a,.06,d],[b,.06,d],[b,h,d],[a,h,d],0x7f8c90,1,0);for(const u of [a,b])frame.box(u-.022,u+.022,.03,h,d-.018,d+.018,0x4a4d4e);for(const y of [.03,h-.05])frame.box(a,b,y,y+.05,d-.018,d+.018,0x4a4d4e)}
  const [l,r]=entry.u;leaf(l-1.0,l+.02,NORTH-.17,2.34);leaf(r-.02,r+1.0,NORTH-.17,2.34);frame.box(l-1.0,r+1.0,2.35,2.47,NORTH-.24,NORTH-.08,0x5a5d5e)
  for(const [a,b] of exits){leaf(b-.02,Math.min(b+.92,8.75),.36,2.30);frame.box(a-.06,b+.95,2.32,2.44,.30,.42,0x5a5d5e);for(const u of [a,b])frame.box(u-.03,u+.03,0,2.42,.02,.33,0x4a4d4e)}
  // 戸口の床。外の舗装と室内を段差なくつなぐ。
  frame.quad([l,.026,NORTH-.12],[r,.026,NORTH-.12],[r,.026,NORTH+.10],[l,.026,NORTH+.10],0x55585a);for(const [a,b] of exits)frame.quad([a,.026,-.10],[b,.026,-.10],[b,.026,.34],[a,.026,.34],0x55585a)
  // 南妻の内側。戸の無い部分は枠なりの腰壁だけ。
  frame.box(.05,4.50,0,.16,.10,.16,grey);frame.box(5.64,6.76,0,.16,.10,.16,grey);frame.box(7.84,11.2,0,.16,.10,.16,grey)
 }
 for(const z of zones)built.push([z.name,z.finish()])
 frame.finish();pane.finish()
 const reach={広間:60,上映室:0,公衆衛生:0,医療施設:0,施術室:0,料理:0,食と体験:22,物販:48}
 const inside=(u,d)=>u>-13&&u<11.6&&d>-.4&&d<NORTH+.3
 function update(camera){
  const {x,y,z}=camera.position,[u,d]=local(x,z)
  const near=inside(u,d)&&y<8,out=Math.hypot(Math.max(0,-13-u,u-11.6),Math.max(0,-d,d-NORTH),Math.max(0,y-8))
  for(const [name,parts] of built){
   // 館内では仕切り2枚以上を隔てた区画を描かない。館外からはガラス越しに見える両端だけ。
   const show=near?visible(name,d,u):out<reach[name]
   for(const m of parts)m.visible=show
  }
 }
 function visible(name,d,u){
  const [a,b]={広間:[38.5,70],上映室:[24,70],公衆衛生:[17,62],医療施設:[10,55],施術室:[17,42],料理:[-2,42],食と体験:[-3,32],物販:[-3,30]}[name]
  return d>a&&d<b
 }
 return {floor,update,dispose(){print.free();built.length=0;owned.length=0}}
}
