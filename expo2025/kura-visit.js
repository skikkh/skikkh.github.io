// 169、くら寿司 大阪・関西万博店の客席と待合。位置・歩ける範囲・近づいたときの読込だけを置く。
// 座標は建物中央が原点。x は正面から見て右、k は正面の外壁面から室内への奥行き（m）。
// 間取りは公式の館内写真5枚の撮影位置を、外観で実測した裏の高窓と前後の壁を基準に逆算した復元。残差は統合.md に記録。
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
const version='d3d7ef0075',X=-728.809,Z=-524.317,A=.55555464,B=.83148003,face=9.7545
// 共通の什器キットと同じ並び（原点x,z と右方向の単位ベクトル）
export const at=[X+B*face,Z+A*face,A,-B]
export const kuraLocal=(x,z)=>{const u=x-X,v=z-Z;return [A*u-B*v,face-B*u-A*v]}
export const kuraWorld=(u,k)=>{const d=face-k;return [X+A*u+B*d,Z-B*u+A*d]}

export const plan={
 // 店の内法。left は提灯の壁
 left:-5.85,right:20.15,front:.2,back:20,ceil:4.36,dark:4.2,
 door:[15.655,2.04],inner:[17.1,1.8],vestibule:[13.5,18.4,2.95],
 // 客席6列。6.02m ごとのレーン3本を挟む。side は通路の向き（+1 は奥、-1 は手前）。
 pitch:1.815,near:12.3,deep:1.68,
 rows:[
  {k:3.55,side:-1,first:10,step:-1},{k:4.5,side:1,first:11,step:1},
  {k:9.57,side:-1,first:30,step:-1},{k:10.52,side:1,first:31,step:1},
  {k:15.6,side:-1,first:50,step:-1},{k:16.55,side:1,first:51,step:1,count:4}
 ],
 lanes:[[3.55,4.5],[9.57,10.52],[15.6,16.55]],
 counter:{near:5.04,far:-5.85,k:16.55,deep:.42,seats:14,first:55},
 discs:[13.9,3.97,-5.9],disc:4.2,strip:[5.6,14.75],
 till:[14.6,19.83,10,10.7,1.04],navy:[14.3,11.87],pillar:[13.7,14.25,7.6,8.45],sign:[14.5,8.66],
 benches:[[14.05,14.55,4.7,7.4],[16.3,17.55,5.3,8.05],[19.66,20.12,5.4,8.75]],
 niche:[5.3,8.85,19.83,20.13],covers:[7.07,.4,3.34,.5],shelves:[[8.05,9.35],[9.9,10.98],[11.02,12.1]]
}
const body=.2
// 什器・壁・店員区域。[x0,x1,k0,k1]
const stops=[
 [plan.left-1,12.35,1.87,6.18],[plan.left-1,12.35,7.89,12.2],[plan.left-1,12.35,13.92,16.55],[5.04,12.35,16.55,18.23],[plan.left-1,5.04,16.55,17.14],
 [12.35,12.65,8.05,12.1],
 [14.3,21,10,21],[...plan.pillar],[14.27,14.73,8.53,8.81],
 ...plan.benches,[19.83,21,2.9,11],
 [13.38,13.5,-.05,3.05],[13.38,16.2,2.89,3.05],[18,21,2.89,3.05],[18.4,21,-.05,3.05]
]
// 店先の帯と柱、立て看板、壁に立て掛けた幕（305-0・305-1 から逆投影。±0.3m）。
// 実写は閉店中で左端の帯が張られている。営業中の入口として、柱0と柱2の間だけ開けておく。
export const posts=[[14.08,-1.68],[13.62,-.3],[14.32,-.3],[16.1,-1.85],[17.9,-2.45],[18.15,-.87],[19.3,-2.95],[20.8,-3.55],[21.05,-1.5]]
export const belts=[[0,3],[3,4],[4,5],[4,6],[6,7],[7,8]]
export const boards=[[12.08,-.99,.78,.62],[10.83,-.55,2.3,.62]]
let failed=false
const near=(x,k,[a,b,c,d],r)=>x>a-r&&x<b+r&&k>c-r&&k<d+r
function barred(x,k){
 if(posts.some(([a,b])=>(x-a)**2+(k-b)**2<.075))return true
 if(boards.some(([a,b,w,d])=>Math.abs(x-a)<w/2+body&&Math.abs(k-b)<d/2+body))return true
 return belts.some(([i,j])=>{const [a,b]=posts[i],[c,d]=posts[j],u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(k-b)*v)/(u*u+v*v)));return (x-a-t*u)**2+(k-b-t*v)**2<.036})
}
function way(x,k){
 const {door,inner,left,right,front,back}=plan
 if(k<=front+.12){
  const gate=Math.abs(x-door[0])<door[1]/2-body-.02
  if(gate&&k>-1.75)return !barred(x,k)
  // 庇の下と待ち列の内側（左の端から戸口まで）は店の舗装で、元の歩行格子が壁際を塞いでいても通れる。
  if(k<=-.22&&k>-2.45&&x>12.25&&x<18.2)return !barred(x,k)
  // 店の外は従来の歩行格子へ返し、帯・立て看板だけを避ける。
  if(k>-.22&&x>-20.6&&x<20.6)return false
  return barred(x,k)?false:undefined
 }
 if(x<left+body||x>right-body||k>back-body)return x>-20.6&&x<20.6&&k<21.1?false:undefined
 // 風除室の内戸は、開口の幅だけ壁を抜く。
 if(k>2.6&&k<3.35&&Math.abs(x-inner[0])<inner[1]/2-body-.02)return true
 return !stops.some(s=>near(x,k,s,body))
}
export function kuraWay(x,z){
 if(failed)return
 const u=x-X,v=z-Z
 if(u*u+v*v>900)return
 const [a,k]=kuraLocal(x,z)
 if(k<-4.4||Math.abs(a)>24)return
 return way(a,k)
}
export const kuraFloor=.03
export function kuraHeight(x,z){
 if(kuraWay(x,z)!==true)return
 const k=kuraLocal(x,z)[1]
 if(k>-.62)return kuraFloor*Math.min(1,(k+.62)/.5)
}

// ---- 近づいたときだけ館内を組み立てる ----
export function kuraVisit(meshes,light){
 if(meshes.kuraView)return
 let made=null,busy=false,retry=0,last=0,wanted=false,small=false
 const shut=()=>meshes.filter(m=>m.userData.kuraClosed)
 function leave(renderer){
  renderer?.releaseDetails?.(made.parts)
  for(const m of made.parts){
   const i=meshes.indexOf(m);if(i>=0)meshes.splice(i,1)
   m.removeFromParent();m.geometry.dispose();m.material.dispose()
  }
  made=null
  for(const m of shut())m.visible=true
 }
 async function enter(base,mobile){
  busy=true
  try{
   const [kit,room]=await Promise.all([import(new URL('./kura-visit-kit.js?v=4306e8ffb3',import.meta.url).href),import(new URL('./kura-visit-room.js?v='+version,import.meta.url).href)])
   if(!wanted||!base.parent)return
   const shop=room.kuraRoom(T,kit,{light,mobile,air,shade,vert,varying},{at,plan,posts,belts,boards})
   for(const m of shut())m.visible=false
   meshes.push(...shop.parts);base.parent.add(...shop.parts)
   made=shop;failed=false
  }catch(error){
   console.warn('くら寿司の店内を読み込めませんでした',error)
   retry=performance.now()+8000;failed=true
  }finally{busy=false}
 }
 meshes.kuraView=(pos,mobile=false,renderer)=>{
  small=mobile
  const [x,k]=kuraLocal(pos.x,pos.z),range=made||busy?(small?48:76):(small?38:62)
  wanted=x*x+(k-5)**2+pos.y*pos.y<range*range
  if(made){
   if(!wanted)return leave(renderer)
   const now=performance.now()*.001
   // 裏と店員側の外、高い上空からは見えないので描かない。+側面では店先の柱と看板が見えるうちは残す。
   const seen=k<0?pos.y<16:k<20.3&&x>-6.1&&(x<20.4||k<14)
   for(const m of made.parts)m.visible=seen
   made.update(x,k,Math.min(.1,now-last));last=now
  }else if(wanted&&!busy&&performance.now()>retry){
   const base=meshes.find(m=>m.userData.label==='3-27-0')
   if(base?.parent)enter(base,mobile)
  }
 }
 meshes.kuraView.state=()=>({open:!!made,busy,failed,parts:made?.parts,stats:made?.stats})
}
