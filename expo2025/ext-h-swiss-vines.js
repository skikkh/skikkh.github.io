// スイス館。手前の2つの球に掛かる綱の向きを実物へ合わせ、綱に沿って伸びたつる（アサガオ）と、最小の球の2本目の綱を足す。
// 根拠: 協会の360度実写の高精細 30（向き44度。球の輪郭6か所で立ち位置を合わせ直し、誤差は約0.15m）と、大阪市の空中写真。
// 2つの資料の綱の向きは、最小の球で45.6度と40.8度、中の球で43.0度と41.7度。直す前の3Dは19.3度と10.2度だった。
// つるの種類は、設計者の説明を載せた dezeen と architecturephoto の記事（アサガオが球を覆って育つ）。葉の数、葉のひだ、一枚ごとの位置は描画近似。
// 色は共通の色の表の「低い緑」(.350,.432,.170) に濃淡だけを付け、写真の夕方の色や枯れ色は使わない。
import * as T from './lib/three.module.min.js'
const TIED={
 shell:['ee5 2 j 2 z 2 8 2 d 2 d 1 2 1 c 1 t 1 w 2 i 2 b 2 f 1 3 1 c 2 13 1 2 1 9 1 v 1 3 1 1y 1 2w 1 k 1 a 1 6 1 z 1 1 1 9 1 h 1 29 1 t 1 x 1 w 1 b 1 3 1 12 1 6 1 b 1 c 1 2h 1 i 1 14 1 i 1 a 1 5 1 15 2 3 1 7 1 1z 1 8 1 2q 1 h 1 2 1 4 1 x 2 c 1 a 1 1q 1 1 1 3j 1 9 2 3 1 z 3 b 1 1z 1 7 1 4n 1 n 2 1 1 19 4 1e 1 4 1 54 1 e 1 3 2 o 4 13 2 5g 1 a 1 4 2 c 1 5 1 2 2 17 1 u 1 68 1 3 1 1 1 5 1 6 1 4 1 1 1 3 1 o 1 b 1 9i 1 2 1 1 1 9 1 2 1 3 1 a 2 r 1 l 1 a0 1 6 1 2 1 8 1 8 1 r 1 p 2 m 1 u 1 ae 2 6 1 9 1 d 1 4 1 9 2 4 1 g 1 7f 1 1 1 5 2 r 1 2 1 a 1 3 1 4 1 r 1 6x 1 9 1 2 2 b 1 1 1 6 1 8 2 5 1 6q 1 8 1 6 1 1 1 4 2 3 1 1 2 2 1 5n 1 j 1 4 1 5 1 3 1 5 1 9 1 3 2 b 1 62 1 g 1 3 1 1 1 6 2 7 1 5 2 h 1 64 1 m 1 5 1 4 1 9 2 9 1 3 2 3 1 7f 1 j 1 h 1 1 1 d 1 6 1 a 1 a 2 5 1 7v 1 k 1 t 1 6 1 3 1 d 2 e 2 4 1 3u 1 6 1 4 1 1 1 1 2 2 1 2 1 1 1 1 1 2z 1 7 1 7 1 7 1 7 1 2 1 2 1 4 2 b 1 2o 1 7 1 f 1 2 3 9 1 2 1 2 1 9 1 2b 1 1 1 v 1 3 1 1 2 5 1 1 1 2 1 6 1 2o 1 b 1 v 1 4 1 1 1 2 1 o 1 2 1 1 1 g 1 1z 2 j 1 3 3 c 1 1 2 8 1 r 1 1 1 s 1 5 2 1 1 f 1 1 2 a 1 a 2 14 1 b 2 5 2 j 1 m 2 5 1 k 1 3 2 1 1 h 1 9 2 a 1 4 1 8 1 9 1 4 1 3 1 7 2 1 1 3 1 d 1 2 4 9 1 d 1 6 1 3 1 4 2 9 2 1 1 2 1 1 1 3 1 3 1 3 2 3 1 7 1 3 1 9 1 4 1 3 2 a 1 7 1 7 2 8 1 b 2 1 1 5 2 2 2 3 2 5 1 2 1 3 4 m 2 4 1 5 2 1 6 9 2 5 1 8 6 8 1 2 2 1 2 c 2 1 1 1 1 2 3 7 1 1 1 2 1 2 1 6 4 8 1 f 1 d 1 1 2','fnw 1 1 2 9 1 3 2 5 1 1 2 b 1 2 2 d 2 1 1 3 2 3 1 3 2 2 1 3 1 3 3 2 1 1 1 a 1 2 1 3 1 3 1 3 1 1 3 1 3 5 1 5 1 1 1 1 1 1 3 1 2 3 1 2 2 1 1 3 1 3 3 2 2 2 1 b 1 5 1 7 1 2 1 6 1 4 1 1 1 1 1 1 1 3 2 6 1 9 1 1 1 2 1 3 1 3 1 3 1 6 1 6 1 1 1 9 1 1 1 3 1 8 1 b 1 c 1 3 1 4 1 5 1 2 1 7 1 4 2 2 1 1 1 2 1 1 1 1 1 7 1 1 2 2 2 2 2 g 1 3 1 u 1 2 1 6 1 6 1 1 1 1 1 9 1 k 1 4 1 3 1 b 1 4 1 8 1 4 1 5 1 1 1 1 1 1 1 k 1 b 1 4 1 f 1 1 1 3 1 4 1 4 1 9 1 1 1 1 1 2 1 e 1 b 1 h 1 o 1 o 1 5 1 p 1 j 2 9 1 k 1 n 1 e 1 m 1 1a 1 6 1 x 1 9 1 1 1 9 1 d 1 c 1 j 1 1b 1 24 1 1 1 d 1 2 1 1 1 3 1 9 1 9 1 d 1 h 1 5h 1 1 1 r 1 7 1 3 1 3 1 f 1 d 1 f 1 e 1 2x 1 3 1 c 1 d 1 m 1 8 1 11 1 l 1 d 1 l 1 4h 1 2 1 8 1 4 1 o 1 3 1 w 1 r 1 e 1 1n 1 6e 2 e 1 6 1 j 2 l 1 c 2 y 1 57 2 h 2 r 2 k 1 6 1 1 1 14 1 4e 1 9 1 9 1 1 1 2 1 1 1 l 1 9 1 4 1 g 1 4r 1 1 2 4 1 k 1 3 1 8 1 2 1 i 1 b 1 58 1 5 1 3 1 2 1 a 1 4 1 2 2 7 1 9 1 43 1 1 1 9 1 3 1 6 1 4 1 1 1 1 1 c 1 8 1 4v 1 8 1 8 1 3 1 4 1 5 1 1 2 l 1 i 1 58 1 6 1 7 2 8 2 1 1 2 1 6 1 h 1 63 1 e 1 6 2 2 1 2 1 e 1 3 1 i 2 7k 1 f 1 f 1 2 1 5 1 8 1 q 2 8 2 7b 1 9 1 2 1 4 1 4 2 b 2 1 2 3o 1 9 2 2 1 2 1 3 1 a 1 1 1 1 1 1 1 3q 1 8 1 6 1 1 1 1 1 7 1 7 1 2 1 4 1 7 1 2r 1 5 1 d 1 1 1 4 1 b 3 2 1 2 1 41 1 8 1 q 1 4 2 6 1 1 1 2 1 a 1 1 1 48 1 2 1 a 1 3 2 9 2 1 1 2 2 2z 2 g 1 1 1 5 1 8 1 3 1 a 1 i 2 5t 1 2 1 v 1 3 1 4 1 4 1 f 2 h 1 6 1 82 2 u 2 9 2 t 2 5 1 2 1 5b 1 6 1 1j 1 2 1 6 1 a 1 u 1 4 1 8 1 d 1 5p 1 a 1 y 1 3 2 9 1 5 1 4 1 9 1 3 1 1x 1 3 1 v 2 1 1 1 1 5 1 1 1 2 1 4 1 1b 1 8 1 n 2 9 1 3 1 6 1 4 1 1 1 7 1 14 1 d 1 o 1 1 1 2 2 5 1 8 2 3 1 11 1 6 1 e 1 3 1 3 1 8 1 3 1 1 1 3 1 6 1 f 1 9 1 g 1 4 1 b 1 3 1 d 1 7 2 b 1 j 1 a 1 q 1 3 1 4 1 2 1 8 1 7 1 3 1 5 1 1 1 b 1 g 1 2 1 a 1 3 1 7 1 i 1 8 1 2 1 6 1 a 1 k 1 9 1 a 1 2 3 1 1 5 1 4 1 2 1 2 1 k 1 3 1 2 2 2 2 3 1 3 1 1 1 2 1 2 1 1 1 5 3 4 1 1 1 b 1 2 1 2 1 3 1 1 1 a 1 4 2 9 1 1 1 5 1 2 3 1 1 5 2 1 2 6 1 1 7 c 1 1 1 2 5 3 1 1 3 5 1 4 1 4 2 7 1 1 2 3 1 3 2 2 2 2 2 3 2 3 4 1 2 3 1 1 4 6 2 e 3 k 1 2 1 1 1 1 1 a 4 2 2 3 1 1 3 7 1 2 1 b 2 z 1 2 1'],
 small:['3ff 1 7 2 e 8 k 2 8 1 a 1 l 2 2 1 5 2 n 5 8 1 5 4 2 1 1 4 8 1 7 9 3 1 a 2 8 1 38 3 j 1 3 2 8 1 5 2 3 6 1 2 f 2 8 1 3 2 e 3 9 3 3 1 4 1 4 5 5 1 3 2 1 3 5 b 2 2 9 2 f 2 4 4 9 1 a 9 5 2 2 7 2 2 a 1 4 1 2 1 a 3 3q 1 4 2 d 8 i 2 3 1 4q 1 a 2 u 8 b 2 5 1 b 1 6 1 n 1 5 1 1p 1 6 2 g 8 9 2 5 1 1o 1 c 2 18 8 h 2 3 1 j 3 7 1 9 1 4 1 4 6 2 1 1 3 3 1 2 2 8 1 1 1 g 2 2 1 5 1 d 2 1 8 4 2 9 2 b 2 2 1 9 1 7 2 j 1 2 6 1 1 i 1 7 1 6 3 3d 1 4 2 3 8 5 2 a 1 80 1 7 2 a 8 c 2 d 1 5k 1 f 1 e 1 g 1 5d 2 q 1 1 1 p 3 1 1 2 2 2 2 8 1 2 1 7 1 1 1 5 1 3 1 2 1 2 1 2 2 6 2 2 c a 1 3 8 5 2 1 4 2 2 2 2 2 5 1 1 1 1 2 1 8 1 g 1 1 1 1s 1 2 2 9 8 4 2 3 1 55 3 3 b v 2 d 1 a 2 3 3 1 1 1 5 1 p 5 2 1 5 1 1 1 1 8 1 5 1 c 1 1 1 r 3 2 8 2 3 r 1 8 1 1 2 25 e 2f 3 b 1b 6 1 9 1 8 1 1 2 1 1 2 1 2 2 2 2 1 6 d 2 3 3 1h 1 9 2 3 8 2 2 1 5 3x 1 2 2 1 1r 1 2 1 b 1 4 1 3 3 1 1 2 3 8 b 3 d 4 2 2 2 b 1 1 1 2 2 2 1 1 1 p 1 7 2 w 1 p 2 4 3 1 1 3 2 1 1 3 1 1 4 7 2 9 2 3 2 1 9 3 4 2 3 1 3 6 1 1 4 1 1 d 1 1 1 1 5 1 1 1 1 1 6 3 i 1 b 1 9 1 a 1','425 1 b 1 c 3 d 1 4 2 1 1 5 1 6 1 1 1 5 2 b 1 3 1 1 7 2 1 1 2 4 2 g 1 1 1 c 1 3 2 4 2 f a f 1 b 3 1 1 2 1 1 1 9 1 1 1 3 3 2 1 1 1 1 2 1 9 1 2 1 6 6 2 1 1 3 2 2 2 1 1 1 b 2 1 4 2 9 1 1 8 1 8 5 2 7 2 1 2 2 2 1 1 1 1 c 5 3 2 3 1 2 9 1 1 2 2 4 1 1 1 4 1 2 4 d 2 1 1 9 9 1 1 2 8 1 1 7 6 c 2 1 3 d 1 5 1 2 1 g 1 8 3 1a 1 2 1 5 3 6 8 4 1 1 2 2 2 3 2 2 1 3 8 j 2 3 1 3g 3 c 1 3 2 3 1 4 8 7 1 5 1 1 2 2 1 5 1 2 6 6 3 5 2 a 3 1 1 7 1 a 2 2 1 3 9 1 1 1 2 2 1 3 1 6 1 2 1 5 3 2 1 1 7 f 2 e 3 1c 1 1 2 2 8 2 2 1 1 52 1 6 1 j 1 1 1 2 1 a 2 a 8 8 3 66 3 x 1 7 1 t 8 1 1 2 1 3 1 2 3 1 1 1 1 4 1 4 1 6 1 8 1 c 1 3 1 4 9 4 1 4 1 7 3 2 2 3 8 1 1 2 1 3 3 1 1 2 2 1 1 1 7 r 1 2 1 s 3 42 3 3 b q 1 2 1 2 1 1 1 1m 1 1 2 2 b 9 2 c 1 4 1 1 3 1 1 1 3 1 4 1 1 2 5 9 1 3 a 1 8 1 2 2 4 1 1 1 1 b 2 3 1 1 1 o 1 1 d 4l 1 2 2 1 8 1 3 36 1 8 2 2 8 1 3 3d 1 2 2 b 8 d 2 9 1 3j 3 8 8 3 2 1 1']
}
const O=[173.813,127.539]
// 球の中心と半径、綱の面の法線（直す前、直した後）
const S=[
 [[167.81,1.09,139.92],3.33,[.327,.130,-.936],[.671,.008,-.742]],
 [[173.47,1.42,136.54],4.23,[.177,-.092,-.980],[.654,.247,-.715]]
]
const SECOND=[.880,.326,.344]
const V=(a)=>new T.Vector3(...a).normalize()
// 法線と、その面の水平の向きをそろえる回転。綱の足元の高さが変わらない。
function basis(n){const h=new T.Vector3(0,1,0).cross(n).normalize();return new T.Matrix4().makeBasis(n,h.clone().cross(n),h)}
const toLocal=new T.Matrix4().makeRotationY(Math.atan2(.745,.667)).multiply(new T.Matrix4().makeTranslation(-O[0],0,-O[1]))
export function turnSwissCords(shell,small){
 // 元の形が違えば触らない。頂点の番号は形の点数と組で決まる。
 if(shell.geometry.attributes.position.count!==29939||small.geometry.attributes.position.count!==9368)return false
 for(const [mesh,list] of [[shell,TIED.shell],[small,TIED.small]]){
  const p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal,v=new T.Vector3()
  list.forEach((text,k)=>{
   const [c,,a,b]=S[k],q=text.split(' ').map(s=>parseInt(s,36))
   const spin=basis(V(b)).multiply(basis(V(a)).transpose())
   const world=new T.Matrix4().makeTranslation(...c).multiply(spin).multiply(new T.Matrix4().makeTranslation(-c[0],-c[1],-c[2]))
   const m=toLocal.clone().multiply(world).multiply(toLocal.clone().invert())
   let at=0
   for(let i=0;i<q.length;i+=2){
    const from=at+=q[i],to=at+=q[i+1]
    for(let j=from;j<to;j++){
     v.fromBufferAttribute(p,j).applyMatrix4(m);p.setXYZ(j,v.x,Math.max(0,v.y),v.z)
     v.fromBufferAttribute(n,j).transformDirection(m);n.setXYZ(j,v.x,v.y,v.z)
    }
   }
  })
  p.needsUpdate=n.needsUpdate=true
  mesh.geometry.computeBoundingSphere()
 }
 return true
}
export function swissVines(scene,light,mobile){
 const P=[],C=[],J=[];let seed=2206
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const put=(v,m)=>{P.push(v.x,v.y,v.z);C.push(.350*m,.432*m,.170*m);return P.length/3-1}
 // a は足元から頂を越えて反対の足元までの角度。n の面と球の交わりに沿う。
 function arc(k,normal){
  const [c,r]=S[k],n=V(normal),h=new T.Vector3(0,1,0).cross(n).normalize(),u=n.clone().cross(h);if(u.y<0)u.negate()
  const low=Math.asin(Math.min(1,c[1]/r/u.y))
  return {c:new T.Vector3(...c),r,n,h,u,low}
 }
 const spot=(o,a,side,lift)=>{const d=o.h.clone().multiplyScalar(Math.cos(a)).addScaledVector(o.u,Math.sin(a));const out=d.clone().addScaledVector(o.n,side/o.r).normalize();return [out.clone().multiplyScalar(o.r+lift).add(o.c),out]}
 // width(t): t=0 が始まり、1 が終わり。葉の帯の半分の幅
 function vine(o,a0,a1,width,count){
  const steps=Math.max(8,Math.round(Math.abs(a1-a0)*o.r/.09)),dir=new T.Vector3()
  // 葉の隙間から見える茎と奥の葉
  let last=null
  for(let i=0;i<=steps;i++){
   const t=i/steps,a=a0+(a1-a0)*t,w=width(t)*(.42+.3*rand()),row=[]
   for(const s of [-1,-.35,.35,1])row.push(put(spot(o,a,s*w,Math.abs(s)>.9?.012:.05)[0],.30+.12*rand()))
   if(last)for(let q=0;q<3;q++)J.push(last[q],row[q],last[q+1],last[q+1],row[q],row[q+1])
   last=row
  }
  const n=mobile?Math.round(count*.45):count,big=mobile?1.45:1
  for(let i=0;i<n;i++){
   const t=rand(),w=width(t);if(rand()>w/.30+.12)continue
   const a=a0+(a1-a0)*t,side=(rand()+rand()-1)*w,[p,out]=spot(o,a,side,.045+.075*rand())
   if(p.y<.05)continue
   // 葉先は下へ垂れ、面は外を向く
   dir.set(rand()-.5,-.55-.5*rand(),rand()-.5).addScaledVector(out,.15).normalize()
   const face=out.clone().add(new T.Vector3(rand()-.5,rand()*.6,rand()-.5).multiplyScalar(.75)).normalize()
   const x=dir.clone().cross(face).normalize(),l=(.075+.05*rand())*big,m=.55+.62*rand()
   const at=(u,v,f)=>p.clone().addScaledVector(dir,u*l).addScaledVector(x,v*l).addScaledVector(face,f*l)
   const root=put(at(0,0,0),m*.8),L=put(at(-.16,-.36,.05),m),R=put(at(-.16,.36,.05),m),l2=put(at(.28,-.47,.1),m),r2=put(at(.28,.47,.1),m),tip=put(at(1,0,-.12),m*1.08),mid=put(at(.42,0,-.02),m*.86)
   J.push(root,L,l2,root,l2,mid,mid,l2,tip,mid,tip,r2,root,mid,r2,root,r2,R)
  }
 }
 // 最小の球の2本目の綱。頂から入口の右の足元まで。
 const second=arc(0,SECOND),first=arc(0,S[0][3]),middle=arc(1,S[1][3])
 const south=o=>o.h.z>0?0:Math.PI
 {
  const s=south(second),a0=Math.PI/2,a1=s?Math.PI+second.low:-second.low,n=30;let last=null
  for(let i=0;i<=n;i++){
   const a=a0+(a1-a0)*i/n,row=[]
   for(let j=0;j<6;j++){const b=j*Math.PI/3,[p]=spot(second,a,.018*Math.cos(b),.02+.018*Math.sin(b));p.y=Math.max(0,p.y);P.push(p.x,p.y,p.z);C.push(.72,.72,.70);row.push(P.length/3-1)}
   if(last)for(let j=0;j<6;j++){const e=(j+1)%6;J.push(last[j],row[j],last[e],last[e],row[j],row[e])}
   last=row
  }
  vine(second,a0,a1,t=>.10+.20*Math.min(1,t*1.5)-(t>.8?.35*(t-.8):0),mobile?1500:1700)
 }
 // 1本目。入口の左の足元（西）から頂まで。頂の先は細い。
 {
  const w=first.h.x<0,a0=w?-first.low:Math.PI+first.low,end=w?Math.PI+first.low:-first.low
  vine(first,a0,Math.PI/2,t=>t<.7?.20:.20-.42*(t-.7),1150)
  vine(first,Math.PI/2,end,()=>.075,420)
 }
 // 中の球。両端の低い所に茂り、頂には小さな株だけ。
 {
  const w=middle.h.x<0,a0=w?-middle.low:Math.PI+middle.low,end=w?Math.PI+middle.low:-middle.low
  vine(middle,a0,a0+(Math.PI/2-a0)*.6,t=>.13-.07*t,560)
  vine(middle,end,end+(Math.PI/2-end)*.55,t=>.13-.07*t,560)
 }
 // 後ろの棟の正面の丸い窓3つ。来場者の写真（Phibeatrice、2025-09-01）の、壁の左端と上端からの割合。直径0.42m。
 {
  const c=Math.cos(-42*Math.PI/180),s=Math.sin(-42*Math.PI/180),q=(d,U,Y)=>[177+d*c-(U-19)*s,Y,126+d*s+(U-19)*c]
  const v=(p,k)=>{P.push(...p);C.push(...k);return P.length/3-1},rim=[.09,.07,.06],pane=[.035,.04,.045]
  for(const [U,Y]of [[13.7,12.55],[14.9,13.15],[16.4,12.6]]){
   const ring=(r,d,k)=>Array.from({length:21},(_,i)=>v(q(d,U+r*Math.cos(i*Math.PI/10),Y+r*Math.sin(i*Math.PI/10)),k))
   const rows=[ring(.23,6.45,rim),ring(.23,6.30,rim),ring(.17,6.30,rim),ring(.17,6.34,rim)],glass=ring(.17,6.34,pane),mid=v(q(6.34,U,Y),pane)
   for(let k=1;k<4;k++)for(let i=0;i<20;i++)J.push(rows[k-1][i],rows[k][i],rows[k-1][i+1],rows[k-1][i+1],rows[k][i],rows[k][i+1])
   for(let i=0;i<20;i++)J.push(mid,glass[i+1],glass[i])
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setIndex(J);g.computeVertexNormals()
 const mat=light.material(9,null,[1,1,1],true);mat.side=T.DoubleSide
 const mesh=new T.Mesh(g,mat);mesh.name='スイス館の球のつる';scene.add(mesh)
 return mesh
}
