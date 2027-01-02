// ベルギー館〔Belgium〕の北の壁の館名3行。元はぼやけた写真の字だった（ext-c-belgium.js が残していた暗い所）。
// 文面、字の幅、行の位置は協会の360度実写81と84を壁の真正面へ直した図から測った。大きさは壁の縦の継ぎ目0.628mで決めた。
// 場所は、元の写真の字の面があった所。実写82と84から出した2つの値の間にある。
// 英字は幾何学的な太さのそろった書体。手元の書体に無いので、直線と円弧で同じ形を起こした。
import {fit} from './ext-l-serbia.js'
import {outline} from './ext-l-ink.js'
const W=.15,ink='#33373d'
// 1字の形。大文字の高さを1、上端を0、下端を1とする。[幅, 道筋]
const quad=(...q)=>{let a=0;q.forEach(([x,y],i)=>{const [u,v]=q[(i+1)%q.length];a+=x*v-u*y});if(a<0)q.reverse();return q.map(([x,y],i)=>(i?'L':'M')+x.toFixed(4)+' '+y.toFixed(4)).join('')+'Z'}
const box=(x,y,w,h)=>quad([x,y],[x+w,y],[x+w,y+h],[x,y+h])
const slope=(x,y,u,v,w)=>quad([x,y],[x+w,y],[u+w,v],[u,v])
const half=(x0,y0,x1,y1)=>{const r=(y1-y0)/2,s=r-W;return `M${x0} ${y0}H${x1-r}A${r} ${r} 0 0 1 ${x1-r} ${y1}H${x0}ZM${x0+W} ${y0+W}V${y1-W}H${x1-r}A${s} ${s} 0 0 0 ${x1-r} ${y0+W}Z`}
const ring=(x0,x1)=>{const a=(x1-x0)/2,c=x0+a,b=.52,s=a-W,t=b-W;return `M${c} ${.5-b}A${a} ${b} 0 0 1 ${c} ${.5+b}A${a} ${b} 0 0 1 ${c} ${.5-b}ZM${c} ${.5-t}A${s} ${t} 0 0 0 ${c} ${.5+t}A${s} ${t} 0 0 0 ${c} ${.5-t}Z`}
// 中心の線を、同じ太さの帯にする。
function ribbon(line){
  const l=[],r=[]
  line.forEach(([x,y],i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],h=Math.hypot(dx,dy),p=-dy/h*W/2,q=dx/h*W/2;l.push([x+p,y+q]);r.push([x-p,y-q])})
  return quad(...l,...r.reverse())
}
const arc=(cx,cy,a,b,from,to)=>Array.from({length:37},(_,i)=>{const t=(from+(to-from)*i/36)*Math.PI/180;return [cx+a*Math.cos(t),cy+b*Math.sin(t)]})
function through(p){
  const out=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)]
    for(let k=0;k<8;k++){const t=k/8,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);out.push([f(0),f(1)])}}
  return [...out,p.at(-1)]
}
const stem=x=>box(x,0,W,1)
const form={
  B:[.78,()=>stem(0)+half(0,0,.72,.54)+half(0,.54-W+.02,.78,1)],
  E:[.68,()=>stem(0)+box(0,0,.67,W)+box(0,.425,.6,W)+box(0,1-W,.68,W)],
  F:[.66,()=>stem(0)+box(0,0,.66,W)+box(0,.47,.58,W)],
  L:[.56,()=>stem(0)+box(0,1-W,.56,W)],
  I:[W,()=>stem(0)],
  G:[.88,()=>ribbon(arc(.5,.5,.425,.445,-44,-318))+box(.88-W,.5,W,.36)],
  U:[.82,()=>box(0,0,W,.6)+box(.82-W,0,W,.6)+ribbon([[W/2,.57],...arc(.41,.6,.41-W/2,.335,180,0),[.82-W/2,.57]])],
  M:[1.02,()=>stem(0)+stem(1.02-W)+slope(0,0,.51-W*.55,.74,W*1.1)+slope(1.02-W*1.1,0,.51-W*.55,.74,W*1.1)],
  R:[.8,()=>stem(0)+half(0,0,.78,.68)+slope(.4,.6,.8-W*1.2,1,W*1.2)],
  S:[.82,()=>ribbon(through([[.75,.15],[.61,.09],[.43,.07],[.22,.12],[.11,.27],[.19,.4],[.4,.47],[.6,.54],[.73,.69],[.64,.86],[.41,.93],[.21,.9],[.05,.81]]))],
  A:[.98,()=>slope(.49-W*.55,0,0,1,W*1.08)+slope(.49-W*.55,0,.98-W*1.08,1,W*1.08)+box(.2,.63,.58,W*.92)],
  N:[.84,()=>stem(0)+stem(.84-W)+slope(0,0,.84-W*1.25,1,W*1.25)],
  D:[.9,()=>stem(0)+(()=>{const a=.42,b=.5;return `M0 0H.48A${a} ${b} 0 0 1 .48 1H0ZM${W} ${W}V${1-W}H.48A${a-W} ${b-W} 0 0 0 .48 ${W}Z`})()],
  O:[1.04,()=>ring(0,1.04)],
  W:[1.46,()=>slope(0,0,.36,1,W*1.05)+slope(.73-W*.52,0,.36,1,W*1.05)+slope(.73-W*.52,0,1.46-.36-W*1.05,1,W*1.05)+slope(1.46-W*1.05,0,1.46-.36-W*1.05,1,W*1.05)],
}
// 語を、左端 l から右端 r まで、字の間をそろえて置く。
// at を渡すと、字ごとの左端をその値にする。
export function latinWord(c,text,l,r,base,cap,at){
  const list=[...text].map(ch=>form[ch]),gap=(r-l-list.reduce((s,f)=>s+f[0]*cap,0))/(list.length-1);let x=l
  for(const [i,[w,path]]of list.entries()){const x0=at?.[i]??x;outline(c,path(),ink,{map:(a,b)=>[x0+a*cap,base-cap+b*cap]});x+=w*cap+gap}
}
const dot=(c,x,y,r)=>outline(c,`M${x-r} ${y}A${r} ${r} 0 0 1 ${x+r} ${y}A${r} ${r} 0 0 1 ${x-r} ${y}Z`,ink)
// 壁の面。N は外向き、D は基準の点から壁までの距離。画素は実写81の図と同じで、1画素が約3.6mm。
const N=[.1112,-.9938],D=.142,R=[N[1],-N[0]],k=.939/260,L=.162,TOP=7.62
const plate=(at,[a,b])=>({at,right:[a*1586*k,0,b*1586*k],down:[0,-442*k,0],size:[1586,442],draw(p){
  const {c}=p
  latinWord(c,'BELGIUM',62,907,180,109,[62,196,326,426,580,646,794]);fit(p,'ベルギー',1013,1522,176,120,ink,500)
  latinWord(c,'BRUSSELS',62,472,277,56);latinWord(c,'FLANDERS',566,988,279,56);latinWord(c,'WALLONIA',1076,1508,279,56);dot(c,517,251,7);dot(c,1031,251,7)
  fit(p,'ブリュッセル・フランダース・ワロン地域',225,1344,372,58,ink,600)
}})
export const belgiumName=plate([-241.5+N[0]*(D+.012)+R[0]*L,TOP,-118.3+N[1]*(D+.012)+R[1]*L],R)
// 西の壁の館名。実写561と563で、北と同じ書体の同じ3行と分かった。元の立体の字は別の書体（太い角張った字）だった。
// 場所と大きさは元の立体の字の範囲（幅5.32m、上端9.569m）。字の幅は北（5.27m）とほぼ同じなので、中心と上端を合わせて同じ大きさにする。
const E=[-.286344,.958127],face=[-.958127,-.286344],mid=(62+1522)/2*k,west=(u,s)=>[-274.23+E[0]*u+face[0]*s,-93.96+E[1]*u+face[1]*s]
const edge=west(.274-mid,-.03)
export const belgiumWest=plate([edge[0],9.569+71*k,edge[1]],E)
// 近い形にある、元の立体の字（厚さ5cm）だけを、側面と裏まで畳む。後ろの壁は大きな面なので残る。
export function dropWestLetters(meshes){
  const m=meshes.find(m=>m.userData.label==='3-40-0'),p=m?.geometry?.attributes.position,I=m?.geometry?.index
  if(!p?.array||!I?.array)return 0
  const inside=i=>{const x=p.getX(i)+274.23,z=p.getZ(i)+93.96,y=p.getY(i),u=x*E[0]+z*E[1],s=x*face[0]+z*face[1];return u>-2.6&&u<3.1&&y>8.3&&y<9.7&&s>-.055&&s<.02}
  let n=0
  for(let j=0;j<I.count;j+=3){const a=I.getX(j);if(inside(a)&&inside(I.getX(j+1))&&inside(I.getX(j+2))){I.setX(j+1,a);I.setX(j+2,a);n++}}
  if(n)I.needsUpdate=true
  return n
}
