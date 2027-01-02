// 円形の広場の北の門の両脇。柄入りの白い幕の囲い2つ、網の扉、門へ垂れる黒い幕、敷地の柵の続き、低木と草の帯。
// 協会の360度実写 309-2、310-1、311-1・2、312-1、313-0 と、大阪市の2025年の空中写真から。帯と柵は空中写真を中心からの距離で測り、誤差は0.4m前後。
// 植物の種類、囲いの中、案内板の文字は確かめていない。案内板は設備の担当が置く。
import * as T from './lib/three.module.min.js'
import {arenaBackLevel,local,rings} from './arena-back-plan.js'
import {meshLine,screens} from './arena-west-plan.js'
import {posts} from './arena-back-berm.js'
import {at as ringAt,world} from './arena-back-plan.js'
import {frontArea} from './arena-west-print.js'
import {drape,lace,skirt,skirtTop} from './ext-arena-cover.js'
const {hypot,atan2,sin,cos,PI,max,min}=Math
const K=hypot(.8328,.5535),kitAt=(x,y,z)=>{const [u,v]=local(x,z);return [u/K,y,v/K]}
const C=[-752.03,-401.9],white=0xe9e9e8,pipe=0x9ea5ad,wire=0x17191c,weight=0x9c2f2b
const span=([x,z],[X,Z])=>{const w=hypot(X-x,Z-z),u=(X-x)/w,v=(Z-z)/w;return {w,at:(s,h,d=0)=>kitAt(x+u*s-v*d,h,z+v*s+u*d)}}
const round=(r,a)=>[C[0]+r*cos(a),C[1]+r*sin(a)],turnOf=([x,z])=>atan2(z-C[1],x-C[0]),far=([x,z])=>hypot(x-C[0],z-C[1])
const rad=PI/180
// 囲い。[通路側の角（東→西）, 奥行き, 枚数]
const covers=[[[-736.3,-483.6],[-745.2,-484.3],1.55,2],[[-761.55,-476.3],[-765.6,-475.1],2,1]]
function cover(kit,near,[a,b,deep,n]){
  const {at,w}=span(a,b),low=skirtTop+.02,top=3.24,p=w/n,[x,z,X,Z]=frontArea,uv=[[x,Z],[X,Z],[X,z],[x,z]]
  skirt(kit,at,w,deep,near)
  for(let i=0;i<n;i++){
    const l=p*i+.04,r=p*(i+1)-.04
    if(near)lace(kit,at,l+.02,r-.02,low,top)
    kit.quad('print',at(l,low,.008),at(r,low,.008),at(r,top,.008),at(l,top,.008),0xffffff,uv)
    kit.quad('paint',at(r,low,-.008),at(l,low,-.008),at(l,top,-.008),at(r,top,-.008),white)
  }
  for(const s of [0,w]){
    kit.quad('paint',at(s,low,-deep),at(s,low,0),at(s,top,0),at(s,top,-deep),white);kit.quad('paint',at(s,low,0),at(s,low,-deep),at(s,top,-deep),at(s,top,0),white)
    kit.pipe('paint',at(s,0,-deep),at(s,top+.03,-deep),.024,pipe,near?8:5);kit.pipe('paint',at(s,top,-deep),at(s,top,0),.02,pipe,5)
  }
  for(let i=0;i<=n;i++)for(const s of i&&i<n?[-.03,.03]:[0])kit.pipe('paint',at(p*i+s,0),at(p*i+s,top+.03),.024,pipe,near?8:5)
  for(const h of [low,top])kit.pipe('paint',at(0,h),at(w,h),.02,pipe,5)
  if(near)for(const d of [-.35,-deep+.3])for(let s=.55;s<w-.4;s+=.85){
    const l=s-.36,r=s+.36,h=.3,q=d-.13,Q=d+.13
    kit.quad('paint',at(l,h,Q),at(r,h,Q),at(r,h,q),at(l,h,q),weight);kit.quad('paint',at(r,0,q),at(l,0,q),at(l,h,q),at(r,h,q),weight);kit.quad('paint',at(l,0,Q),at(r,0,Q),at(r,h,Q),at(l,h,Q),weight)
  }
}
// 柵。既にある区間の両端から、北の門と東の囲いまで続ける。
const step=1.985,run=(r,a,b)=>{const n=Math.max(1,Math.round(r*Math.abs(b-a)/step));return Array.from({length:n+1},(_,i)=>round(r,a+(b-a)*i/n))}
const world0=turnOf(world(...ringAt(rings.yard,0))),old=Math.floor(.262/(1.985/rings.yard))*1.985/rings.yard
const westR=a=>75.5+(a/rad+106.2)*.2229
const westRail=[-103.4,-101.95,-100.5,-99.05,-97.35].map(d=>round(westR(d*rad),d*rad))
const doorLine=[round(rings.yard,-86.35*rad),[-746.93,-480.3],[-746.88,-479.3],[-746.82,-478.3],[-746.74,-476.75],[-746.68,-475.4]]
const lines=[run(rings.yard,-86.35*rad,world0-old),run(rings.yard,world0+old,-32.9*rad),[meshLine.at(-1),...westRail,[-761.5,-476.5]],doorLine]
function fence(kit,near){
  for(const line of lines)line.forEach((p,i)=>{
    kit.pipe('paint',kitAt(p[0],-.02,p[1]),kitAt(p[0],1.22,p[1]),.03,wire,near?8:5)
    if(!i)return
    const {at,w}=span(line[i-1],p)
    kit.quad('net',at(0,.05),at(w,.05),at(w,1.19),at(0,1.19),wire,[[0,.05],[w,.05],[w,1.19],[0,1.19]]);kit.pipe('paint',at(0,1.19),at(w,1.19),.012,wire,5)
    // 309-2。扉の二枚だけ、中ほどに横桟がある。
    if(line===doorLine&&(i===2||i===3))for(const h of [.07,.62])kit.pipe('paint',at(0,h),at(w,h),.018,wire,5)
  })
}
const eastEnd=world(...ringAt(rings.fence,-posts.at(-1))),westEnd=screens.at(-1)[0]
export function arenaNorth(kit,near){
  for(const c of covers)cover(kit,near,c)
  fence(kit,near)
  const under=(a,b)=>arenaBackLevel(a,b)??0
  drape(kit,kitAt,near,eastEnd,[-746.75,-468.9],3.6,1.9,under);drape(kit,kitAt,near,westEnd,[-761.0,-468.6],3.75,1.9,under)
}
export const northBlocks=[
  ...lines.map(points=>({points,h:1.2})),
  ...covers.map(([a,b,d])=>{const w=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/w*d,-(b[0]-a[0])/w*d];return {points:[a,b,[b[0]+n[0],b[1]+n[1]],[a[0]+n[0],a[1]+n[1]],a],h:3}})
]
function random(seed){let s=seed>>>0;return ()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// 帯。[始まりの角度, 終わりの角度, 柵の半径]。草だけの縁を外側に残す。
const rows=[[-86.2,-83.3,()=>rings.yard],[-78.2,-33.4,()=>rings.yard],[-119,-97.6,a=>a<-106.2*rad?meshAt(a):westR(a)]]
const meshPolar=meshLine.map(p=>[turnOf(p),far(p)])
function meshAt(a){let i=1;while(i<meshPolar.length-1&&a>meshPolar[i][0])i++;const [b,r]=meshPolar[i-1],[c,s]=meshPolar[i];return r+(s-r)*min(1,max(0,(a-b)/(c-b)))}
// 描くのは seedbed.js の側（ext-common-s-arena.js）。会場の共通の草と低木の形と材質を使う。
export let northSeats
// 低木の外側の短い芝（311-1・2、312-1）。幅約0.9m。
export function northMargin(ground,mobile){
  const r=random(4311),out=[]
  for(const [from,to,rail]of rows)for(let a=from*rad;a<to*rad;a+=mobile?.0052:.0034)for(const t of mobile?[.25,.75]:[.12,.38,.63,.88]){
    const [x,z]=round(rail(a)+1.45+.9*(t+(r()-.5)*.2),a+(r()-.5)*.003);out.push([x,ground(x,z)-.01,z])
  }
  return out
}
export function northShrubs(scene,light,ground,mobile){
  const root=new T.Group(),r=random(4310),sets=[[],[],[]];root.name='アリーナ北の植え込み';scene.add(root)
  for(const [from,to,rail]of rows)for(let a=from*rad;a<to*rad;a+=.0052)for(const t of [.2,.5,.8]){
    const p=r(),d=rail(a)+.18+1.25*(t+(r()-.5)*.3),[x,z]=round(d,a+(r()-.5)*.004)
    if(r()>(mobile?.5:.8))continue
    const k=t>.7?0:p<.5?1:p<.86?2:0,h=k===0?.24+.3*r():k===1?.45+.5*r():.4+.4*r(),w=k===0?.28+.2*r():.4+.3*r()
    sets[k].push([x,ground(x,z)-.01,z,w,h,r()*6.283])
  }
  northSeats={root,sets,ground}
  return {update(p){root.visible=hypot(max(-792-p.x,0,p.x+685),max(-484-p.z,0,p.z+445),p.y)<(mobile?50:90)}}
}
