// 1階3店の外側。自分の間口にある面だけを外し、窓・戸・足元を実際の奥行きで作る。
// D102・D103 の躯体の正面は両店の間口だけの一枚。D105 は既設の窓割りをそのまま使い、閉じた戸と窓の奥だけを開ける。
import {names,drop,fromWorld,fromLocal,sash,leafDoor} from './market-west-visit-deck.js'
import {F1,kyo} from './market-west-visit-plan.js'
import {K} from './market-west-visit-kit.js'
import {FRONT,PITCH,mark,doors,CEIL,roen} from './hall-n04-plan.js'
const near=(a,b,e=.05)=>Math.abs(a-b)<e,DARK=0x35363c,FRAME=0x8f8078,T0=FRONT-.02
// 取付の時点で既にある面。躯体の下の壁と、平らに焼き込んだ店先の絵。
export function openFront(meshes){
  const block=meshes.find(m=>m.userData?.label===names.block),baked=meshes.find(m=>m.name===names.baked)
  return {
    block:drop(block,fromWorld,(a,b)=>near(a[2],FRONT)&&near(b[2],FRONT)&&a[0]>-9.6&&b[0]<8.46&&b[1]<4.65),
    baked:drop(baked,fromLocal,(a,b)=>near(a[2],FRONT-.04,.03)&&near(b[2],FRONT-.04,.03)&&a[0]>-9.55&&b[0]<8.4&&b[1]<3.4)
  }
}
// 後から取り付く西市場の部材。D102・D103 の平らな窓枠、D105 の閉じた戸、窓の奥に見せていた隣の客席を外す。
// 隣の京の小路まで続く足元の一本は、京の小路の側を残して端だけを詰める。まだ取り付いていなければ null。
export function openLate(meshes){
  const find=n=>meshes.find(m=>m.name==='西市場 '+n),front=find('隣棟の外廊下の手すりと外壁'),porch=find('デッキ・手すり・建具'),street=find('京の小路の店内'),shade=find('什器の接地影'),print=find('京の小路の文字と図'),panes=find('建具のガラス')
  if(!front||!porch||!street||!panes)return null
  const d=doors[2],leaf=(a,b)=>a[0]>d.l+.02&&b[0]<d.r-.02&&a[1]>.02&&b[1]<2.345&&a[2]>kyo.front-.14&&b[2]<kyo.front+.12
  const inner=(a,b)=>a[0]>26.3&&b[0]<31.275&&b[1]<5.21&&a[2]>kyo.front-.02&&b[2]<9.1
  const out={
    front:drop(front,fromWorld,(a,b)=>a[0]>-9.56&&b[0]<8.42&&a[2]>FRONT-.5&&b[2]<FRONT-.008&&b[1]<3.4),
    leaf:drop(porch,fromWorld,leaf),pane:drop(panes,fromWorld,leaf),
    street:drop(street,fromWorld,inner),shade:drop(shade,fromWorld,inner),print:drop(print,fromWorld,inner),sill:0
  }
  const p=porch.geometry.attributes.position,L=d.r
  for(let i=0;i<p.count;i++){
    const [s,y,t]=fromWorld(p.getX(i),p.getY(i),p.getZ(i))
    if(near(s,26.4,.004)&&(near(y,-.02,.003)||near(y,F1+.03,.003))&&(near(t,kyo.front-.08,.003)||near(t,kyo.front+.02,.003))){
      const [x,z]=slide(p.getX(i),p.getZ(i),L-26.4);p.setXYZ(i,x,p.getY(i),z);out.sill++
    }
  }
  if(out.sill)p.needsUpdate=true
  return out
}
// 棟の長手に沿って動かす。
import {world} from './market-west-visit-plan.js'
const [o,e]=[world(0,0,0),world(1,0,0)]
const slide=(x,z,d)=>[x+(e[0]-o[0])*d,z+(e[2]-o[2])*d]

export function outside(ext,room,glass){
  const top=3.28,rail=2.62,l=mark(0),r=mark(18),marks=Array.from({length:19},(_,j)=>j*PITCH),[a,b,c]=doors
  const opt={top,rail,sill:.12,out:.08,back:.06,col:FRAME,clear:.015}
  sash(ext,glass,[l,T0],[r,T0],F1,marks,{...opt,gates:[[a.l-l,a.r-l],[b.l-l,b.r-l]]})
  // 窓の上は、2階の床の小口まで隣の棟と同じ折板。両端は柱形で納める。
  ext.box((l+r)/2,T0-.02,F1+top,F1+top+.05,r-l+.1,.14,DARK);ext.folded([-9.555,FRONT],[8.415,FRONT],F1+top+.04,4.6)
  for(const s of [-9.525,8.385])ext.box(s,T0,-.02,F1+top,.07,.14,0x5b5c62)
  for(const [x,y] of [[-9.55,a.l],[a.r,b.l],[b.r,8.41]])ext.box((x+y)/2,T0-.03,-.02,F1+.03,y-x,.1,DARK)
  for(const d of [a,b])for(const [q,s] of [[d.l,1],[d.r,-1]])leafDoor(room,glass,[q+.035*s,T0+.07],Math.PI/2,.93,F1+.015,F1+rail-.05,FRAME)
  // 段差のない敷居と、外の細い格子蓋。
  for(const d of [a,b]){ext.box(d.m,T0-.02,-.01,F1+.004,d.r-d.l,.2,0x9a9b9b);grate(ext,d.m,d.t-.42,2.2)}
  // 店内側。窓の上の下がり壁。
  for(const [x,y] of [[-9.5,mark(9)],[mark(9),8.36]])room.quad([y,F1+top-.02,FRONT+.05],[x,F1+top-.02,FRONT+.05],[x,CEIL,FRONT+.05],[y,CEIL,FRONT+.05],0x8f9092)
  // D105。足元の残り、内へ開いた二枚の戸、敷居。
  const f=c.t;ext.box((26.4+c.l)/2,f-.03,-.02,F1+.03,c.l-26.4,.1,DARK);ext.box(c.m,f-.02,-.01,F1+.004,c.r-c.l,.2,0x9a9b9b);grate(ext,c.m,f-.4,2.2)
  for(const [q,s] of [[c.l,1],[c.r,-1]])leafDoor(room,glass,[q+.035*s,f+.07],Math.PI/2,.93,F1+.015,F1+2.31,FRAME)
  room.quad([roen.r,F1+2.96,f+.07],[26.4,F1+2.96,f+.07],[26.4,CEIL,f+.07],[roen.r,CEIL,f+.07],0x8f9092)
}
function grate(b,s,t,w){b.box(s,t,-.01,.012,w,.34,0x77787b,K.metal);for(let i=0;i<8;i++)b.box(s,t-.14+i*.04,.012,.016,w-.06,.014,0x4b4c50)}
