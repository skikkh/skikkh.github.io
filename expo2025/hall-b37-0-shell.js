// EARTH TABLE の殻。外装の閉じた正面を店内が見える硝子へ替え、六つの一般口の扉を外へ開く。
// 外す面は、この棟の正面・両側面の硝子と、既に描かれた扉の板だけ。上枠・欄間の看板・庇・軒灯・搬入面は触らない。
import * as T from './lib/three.module.min.js'
import {K,M} from './hall-b37-0-kit.js'
import {CEIL,FLOOR as F,LINES,SHOPS,toLocal} from './hall-b37-0-plan.js'
const {abs,max,min}=Math
const NORTH=22.11,SOUTH=-22.11,NBACK=-2.34,SBACK=-1.11,TOP=3.07
export function openFront(meshes){
 const out={wall:0,door:0},v=new T.Vector3()
 const read=(mesh,p)=>i=>{v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);const [u,d]=toLocal(v.x,v.z);return [u,v.y,d]}
 for(const mesh of meshes){
  const front=mesh.userData?.label==='3-37-0',added=mesh.name==='一般施設195',g=mesh.geometry
  if(!front&&!added||!g?.attributes?.position)continue
  mesh.updateWorldMatrix(true,false)
  const p=g.attributes.position,ix=g.index?.array,n=ix?ix.length:p.count,at=read(mesh,p)
  let hit=0
  for(let i=0;i<n;i+=3){
   const id=ix?[ix[i],ix[i+1],ix[i+2]]:[i,i+1,i+2],t=id.map(at)
   if(front?!closed(t):!shut(t))continue
   if(ix)ix[i+1]=ix[i+2]=ix[i]
   else for(const j of [1,2])p.setXYZ(id[j],p.getX(id[0]),p.getY(id[0]),p.getZ(id[0]))
   hit++
  }
  if(!hit)continue
  if(ix)g.index.needsUpdate=true;else p.needsUpdate=true
  out[front?'wall':'door']+=hit
 }
 return out
}
const all=(t,f)=>f(t[0])&&f(t[1])&&f(t[2])
function closed(t){
 if(!all(t,q=>q[1]<TOP))return false
 return all(t,q=>abs(q[2]-6.82)<.02&&abs(q[0])<22.2)||all(t,q=>abs(q[0]-NORTH)<.02&&q[2]>NBACK)||all(t,q=>abs(q[0]-SOUTH)<.02&&q[2]>SBACK)
}
// 描き足し済みの扉のうち、左右の縦枠と上枠を残して板・中央の縦材・横框・引手を外す。
function shut(t){
 // テラスニチレイの欄間の暗い板と細い字。光る字（ext-g-nichirei-sign.js）に替える。
 if(all(t,q=>q[0]>-11.70&&q[0]<-9.93&&q[1]>2.40&&q[1]<3&&q[2]>6.815&&q[2]<6.90))return true
 return SHOPS.some(({c,w})=>{
  const l=c-w/2,r=c+w/2
  if(!all(t,([u,y,d])=>u>l-.06&&u<r+.06&&y>-.05&&y<2.365&&d>6.79&&d<7.08))return false
  if(all(t,q=>q[1]>2.3))return false
  return !(all(t,q=>abs(q[0]-l)<.052&&q[2]>6.822)||all(t,q=>abs(q[0]-r)<.052&&q[2]>6.822))
 })
}
// 会場共通の材質で描く金属の枠と扉。builder は棟の座標(s=u)で使う。
const silver=M(0xaaa59d),bright=M(0xaaa59d),pull=M(0x34353a),black=M(0x24252a)
export function frames(A,mobile){
 const side=(u,from,to,n)=>{
  const step=(to-from)/n
  for(let i=0;i<=n;i++)A.box(u-.035,u+.035,F,3.05,from+step*i-.026,from+step*i+.026,silver,{cell:9})
  for(const [y0,y1] of [[0,.10],[2.33,2.39],[2.99,3.06]])A.box(u-.03,u+.03,y0,y1,from,to,silver,{cell:9})
 }
 side(NORTH-.02,-.02,9.12,9);side(SOUTH+.02,-.02,7.89,8)
 // 欄間の開閉窓。扉の両隣の二枚ずつに細い内枠を付ける。
 for(const {c,w,l,r} of SHOPS)for(const e of [-1,1]){
  const edge=c+e*w/2,limit=c+(e<0?l:r),step=(limit-edge)/3
  for(let i=0;i<2;i++){const a=min(edge+step*i,edge+step*(i+1))+.05,b=max(edge+step*i,edge+step*(i+1))-.05
   for(const y of [2.42,2.95])A.box(a,b,y-.014,y+.014,.005,.035,silver,{cell:9,skip:'sS'})
   for(const s of [a,b])A.box(s-.014,s+.014,2.42,2.95,.005,.035,silver,{cell:9,skip:'yY'})}
 }
 // 外へ直角に開いた両開きの扉。写真の框の高さと引手の位置に合わせる。
 for(const {c,w} of SHOPS)for(const e of [-1,1]){
  const s=c+e*(w/2-.047-.024),wide=w/2-.06,at=(a,b,y0,y1,t=.022,m=bright)=>A.box(s-t,s+t,y0,y1,-.10-b,-.10-a,m,{cell:9})
  at(0,.09,.035,2.30);at(wide-.09,wide,.035,2.30);at(.09,wide-.09,.035,.235);at(.09,wide-.09,2.195,2.30)
  for(const f of [-1,1]){
   const q=s+f*.058;A.box(q-.012,q+.012,.846,1.467,-.10-wide+.030,-.10-wide+.056,pull,{cell:9})
   for(const y of [.885,1.43])A.box(min(s,q),max(s,q),y-.012,y+.012,-.10-wide+.032,-.10-wide+.054,pull,{cell:9})
  }
  A.box(s-.035,s+.035,2.24,2.36,-.13,-.03,black,{cell:9})
 }
}
// 正面・側面・扉の硝子。
export function panes(C,mobile){
 const g=M([.115,.10,.078],1),cell=mobile?2.4:1.6
 let last=SOUTH+.05
 for(const {c,w} of SHOPS){
  const l=c-w/2,r=c+w/2
  C.face(.02,last,l,.02,3.04,-1,g,{cell});C.face(.02,l,r,2.36,3.04,-1,g,{cell});last=r
  for(const e of [-1,1]){const s=c+e*(w/2-.071);C.side(s,.235,2.195,-w/2-.04+.09,-.19,e,g,{cell})}
 }
 C.face(.02,last,NORTH-.05,.02,3.04,-1,g,{cell})
 C.side(NORTH-.02,.10,3.0,0,9.12,1,g,{cell});C.side(SOUTH+.02,.10,3.0,0,7.89,-1,g,{cell})
}
// 遠くから見たときだけ扉口を塞いで見せる暗い板。店内を描かない距離でだけ出す。
export function backing(B){for(const {c,w} of SHOPS)B.face(.10,c-w/2,c+w/2,F,2.36,-1,M([.035,.03,.026]),{cell:9})}
// 店ごとの床・側壁・奥・天井の縁。right/left に面の仕上げ、null は硝子の側。
export function room(B,p,{deep,floor,left,right,back,ceiling,top=CEIL,cell=.6}){
 const {l,r}=p
 if(floor)B.flat(l,r,0,deep,F,1,floor,{cell})
 if(left)B.side(l,F,top,0,deep,1,left,{cell});if(right)B.side(r,F,top,0,deep,-1,right,{cell})
 if(back)B.face(deep,l,r,F,top,-1,back,{cell})
 if(ceiling)B.flat(l,r,0,deep,top,-1,ceiling,{cell})
 // 敷居と、硝子の上端から天井までの見切り。
 B.box(-p.w/2,p.w/2,-.01,F+.004,-.16,.05,M(0x8f8d8a,K.steel),{cell:3})
 if(top>CEIL)B.face(.09,l,r,CEIL-.02,top,1,M(0xd9d6d0),{cell});B.box(l,r,CEIL-.03,CEIL+.08,.03,.09,M(0xa8a6a3),{cell:3,skip:'Y'})
}
// 区画の境の壁の小口。硝子越しに見える柱型。
export function posts(B){for(const u of LINES)B.box(u-.21,u+.21,F,CEIL+.06,.08,.50,M(0xe4e1db),{cell:1.2,skip:'yY'})}
