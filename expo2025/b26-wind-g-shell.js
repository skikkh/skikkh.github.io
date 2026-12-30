// G棟の殻。外装の閉じた正面と右の側面を、店内の見える硝子と開いた戸へ替える。
// 外すのは、この棟の正面2枚・右側面の硝子と枠、担当161が描いた正面の板・枠・戸・竪樋・がらりだけ。庇、軒、斜材、屋根、裏は触らない。
import {K,M} from './b26-wind-g-kit.js'
import {DOORS,END,FLOOR as F,HEAD,LEAF,LEFT,LOUVRES,MULLIONS,PIPES,RIGHT,TOP,toLocal} from './b26-wind-g-plan.js'
import {Vector3} from './lib/three.module.min.js'
const {abs,max,min}=Math
const all=(t,f)=>f(t[0])&&f(t[1])&&f(t[2])
// 右側面の窓と枠。角の柱、高窓、上の外壁は残す。
function endWall(t){return all(t,([a,y,q])=>abs(a-RIGHT)<.03&&y<3.125&&q>-.02&&q<16.45)&&!t.some(([,y,q])=>q<.1&&y>1)}
const front=t=>all(t,([a,y,q])=>abs(q)<.02&&y<3.03&&a>-17.8&&a<20.83)&&t.some(q=>q[1]<.03)
// 斜材は高さ3.09より上だけにあるため、低い部材と取り違えない。
const drawn=t=>all(t,([,y,q])=>y<3.03&&q>-.5&&q<.1)
export function openShell(meshes){
 const out={front:0,end:0,drawn:0},v=new Vector3()
 for(const mesh of meshes){
  const house=mesh.userData?.label==='3-26-0',added=mesh.name==='一般施設161',g=mesh.geometry
  if(!house&&!added||!g?.attributes?.position)continue
  mesh.updateWorldMatrix(true,false)
  const p=g.attributes.position,ix=g.index?.array,n=ix?ix.length:p.count
  const at=i=>{v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);const [a,q]=toLocal(v.x,v.z);return [a,v.y,q]}
  let hit=0
  for(let i=0;i<n;i+=3){
   const id=ix?[ix[i],ix[i+1],ix[i+2]]:[i,i+1,i+2]
   if(id[0]===id[1]&&id[1]===id[2])continue
   const t=id.map(at),kind=added?drawn(t)&&'drawn':endWall(t)?'end':front(t)?'front':''
   if(!kind)continue
   if(ix)ix[i+1]=ix[i+2]=ix[i]
   else for(const j of [1,2])p.setXYZ(id[j],p.getX(id[0]),p.getY(id[0]),p.getZ(id[0]))
   out[kind]++;hit++
  }
  if(hit){if(ix)g.index.needsUpdate=true;else p.needsUpdate=true}
 }
 return out
}
const silver=M(0xb4b0ab),frame=M(0xa9a5a1),black=M(0x1d1e22),louvre=M(0x8d8a86),dark=M(0x26272b),pull=M(0xc9c9c7),sill=M(0x8b8985)
const fine={cell:9}
const doorAt=q=>DOORS.find(d=>q>d.a0-.01&&q<d.a1+.01)
// 会場共通の材質で描く枠・竪樋・がらり・開いた戸。
export function frames(A,mobile){
 const front=(a0,a1,y0,y1,q0,q1,m)=>A.box(a0,a1,y0,y1,q0,q1,m,fine)
 // 縦枠。戸口の両端は太くする。
 for(const a of [LEFT+.05,...MULLIONS,RIGHT-.05]){const w=DOORS.some(d=>abs(a-d.a0)<.01||abs(a-d.a1)<.01)?.048:.030;front(a-w,a+w,.03,TOP,-.085,.055,frame)}
 front(LEFT,RIGHT,TOP-.05,TOP+.03,-.10,.06,frame);front(RIGHT-.06,RIGHT+.10,0,TOP+.03,-.095,.065,frame)
 // 横枠と下枠は戸口で途切れる。
 const edges=[LEFT,...DOORS.flatMap(d=>[d.a0,d.a1]),RIGHT]
 for(let i=0;i<edges.length;i+=2){front(edges[i],edges[i+1],HEAD-.045,HEAD+.045,-.095,.055,frame);front(edges[i],edges[i+1],0,.135,-.09,.05,frame)}
 for(const d of DOORS)front(d.a0,d.a1,HEAD-.06,HEAD+.05,-.10,.10,silver)
 // 欄間の内枠。
 const cuts=[LEFT+.05,...MULLIONS,RIGHT-.05]
 for(let i=1;i<cuts.length;i++){const a=cuts[i-1]+.045,b=cuts[i]-.045
  if(b-a<.3||LOUVRES.some(l=>abs(l[0]-cuts[i-1])<.01))continue
  for(const y of [HEAD+.075,TOP-.075])A.box(a,b,y-.016,y+.016,-.07,-.03,silver,{cell:9,skip:'aAQ'})
  if(!mobile)for(const s of [a,b])A.box(s-.014,s+.014,HEAD+.075,TOP-.075,-.07,-.03,silver,{cell:9,skip:'yYQ'})}
 for(const [a,b] of LOUVRES){front(a+.03,b-.03,HEAD+.05,TOP-.05,-.01,.02,dark);for(let y=HEAD+.075;y<TOP-.06;y+=mobile?.10:.052)A.block([(a+b)/2,y,-.035],[b-a-.07,.012,.05],louvre,{pitch:-.55})}
 // 黒い竪樋と留め金物。
 for(const a of PIPES){A.tube([a,.06,-.20],[a,TOP+.02,-.20],.041,black,mobile?6:8)
  for(const y of [.30,1.20,2.10])A.box(a-.05,a+.05,y,y+.03,-.20,-.09,dark,{cell:9,skip:'Q'})}
 // 戸。閉じた戸1は両葉を戸口に、開く戸は葉を隣の窓の内側へ引き込み、縁を LEAF だけ残す。
 for(const d of DOORS)for(const e of [-1,1]){
  const wide=(d.a1-d.a0)/2,edge=e<0?d.a0:d.a1,from=d.open?(e<0?edge+LEAF-wide:edge-LEAF):(e<0?d.a0:d.a0+wide),q=d.open?.10:.0
  leaf((a0,a1,y0,y1,q0,q1,m)=>A.box(a0,a1,y0,y1,q0,q1,m,fine),from,from+wide,q,e)
  const u=e<0?from+wide-.05:from+.05;for(const s of [-1,1]){const k=q+s*.075;A.tube([u,.86,k],[u,1.46,k],.014,pull,6);for(const y of [.90,1.42])A.tube([u,y,q],[u,y,k],.010,pull,5)}
 }
 // 右の側面。
 const side=(a0,a1,y0,y1,q0,q1,m)=>A.box(a0,a1,y0,y1,q0,q1,m,fine),R=RIGHT
 for(const q of [.05,...END.mullions]){const w=END.door.includes(q)?.048:.030;side(R-.06,R+.085,.03,TOP+.08,q-w,q+w,frame)}
 side(R-.06,R+.10,TOP-.03,TOP+.12,0,END.last+.03,frame)
 for(const [a,b] of [[0,END.door[0]],[END.door[1],END.last]]){side(R-.055,R+.095,HEAD-.045,HEAD+.045,a,b,frame);side(R-.05,R+.09,0,.135,a,b,frame)}
 side(R-.10,R+.10,HEAD-.06,HEAD+.05,...END.door,silver)
 side(R-.02,R+.01,HEAD+.05,TOP-.04,END.louvre+.03,END.last-.03,dark)
 for(let y=HEAD+.075;y<TOP-.06;y+=mobile?.10:.052)A.block([R+.035,y,(END.louvre+END.last)/2],[.05,.012,END.last-END.louvre-.07],louvre,{roll:-.55})
 for(const e of [-1,1]){const wide=(END.door[1]-END.door[0])/2,from=e<0?END.door[0]+LEAF-wide:END.door[1]-LEAF
  leaf((q0,q1,y0,y1,s0,s1,m)=>A.box(R-s1,R-s0,y0,y1,q0,q1,m,fine),from,from+wide,.10,e)
  const u=e<0?from+wide-.05:from+.05;for(const s of [-1,1]){const k=R-.10+s*.075;A.tube([k,.86,u],[k,1.46,u],.014,pull,6)}}
 // 敷居。
 for(const d of DOORS)A.box(d.a0,d.a1,-.01,F+.004,-.12,.14,sill,{cell:9,skip:'y'})
 A.box(R-.14,R+.12,-.01,F+.004,...END.door,sill,{cell:9,skip:'y'})
}
function leaf(put,a0,a1,q,e){
 for(const [l,r,b,t] of [[a0,a0+.075,.04,HEAD-.05],[a1-.075,a1,.04,HEAD-.05],[a0+.075,a1-.075,.04,.24],[a0+.075,a1-.075,HEAD-.16,HEAD-.05]])put(l,r,b,t,q-.022,q+.022,silver)
}
// 正面・側面・戸の硝子。色は遠くで見せる店内の平均の明るさ。
const amber=M([.24,.135,.055],1),pale=M([.21,.175,.125],1),shut=M([.030,.032,.036],1)
export function panes(C,mobile){
 const cell=mobile?2.4:1.4,cuts=[LEFT+.04,...MULLIONS,RIGHT-.04]
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1]+.03,b=cuts[i]-.03,m=b<-10.1?shut:a<4.1?amber:pale,d=doorAt((a+b)/2),vent=LOUVRES.some(l=>abs(l[0]-cuts[i-1])<.01)
  if(!vent)C.face(-.05,a,b,HEAD+.05,TOP-.05,-1,m,{cell})
  if(!d)C.face(-.05,a,b,.13,HEAD-.05,-1,m,{cell})
 }
 for(const d of DOORS)for(const e of [-1,1]){const wide=(d.a1-d.a0)/2,from=d.open?(e<0?d.a0+LEAF-wide:d.a1-LEAF):(e<0?d.a0:d.a0+wide),m=!d.open?shut:d.open==='katsu'?amber:pale
  C.face(d.open?.10:0,from+.075,from+wide-.075,.24,HEAD-.16,-1,m,{cell})}
 const q=[.08,...END.mullions]
 for(let i=1;i<q.length;i++){
  const a=q[i-1]+.03,b=q[i]-.03,mid=(a+b)/2
  if(mid<END.louvre)C.side(RIGHT+.05,HEAD+.05,TOP-.04,a,b,1,pale,{cell})
  if(mid<END.door[0]||mid>END.door[1])C.side(RIGHT+.05,.13,HEAD-.05,a,b,1,pale,{cell})
 }
 for(const e of [-1,1]){const wide=(END.door[1]-END.door[0])/2,from=e<0?END.door[0]+LEAF-wide:END.door[1]-LEAF;C.side(RIGHT-.10,.24,HEAD-.16,from+.075,from+wide-.075,1,pale,{cell})}
}
// 遠くから見たときだけ戸口を塞いで見せる暗い板。店内を描かない距離でだけ出す。
export function backing(B){
 const m=M([.040,.030,.022],K.plain,0)
 for(const d of DOORS)if(d.open)B.face(.16,d.a0,d.a1,F,HEAD,-1,m,{cell:9})
 B.side(RIGHT-.16,F,HEAD,...END.door,1,m,{cell:9})
}
// 用途の分からない左端の区画は、閉じた硝子の内側を暗い面で閉じる。店内は作らない。
export function closedRoom(B){const m=M([.020,.021,.024]);B.face(.30,LEFT+.1,-10.27,F,3.0,-1,m,{cell:4});B.side(-10.27,F,3.0,.05,.30,-1,m,{cell:4});B.side(LEFT+.1,F,3,.05,.30,1,m,{cell:4});B.flat(LEFT+.1,-10.27,.05,.30,3.0,-1,m,{cell:4});B.flat(LEFT+.1,-10.27,.05,.30,F,1,m,{cell:4})}
