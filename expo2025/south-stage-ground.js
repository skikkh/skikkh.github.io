// 床の色は大阪市の空中写真（赤÷青1.04〜1.07。隣の車路は0.81〜0.88）と360度実写670-1（縁石との比1.22）の両方に合う灰みの茶。
// 観覧広場の土色の脱色舗装と、歩道との間の芝生。2025年9月と10月頃の写真で見えた範囲だけを、既存の地面の上へ薄く重ねる。
// 外周は写真に写らないので、既存の舗装へ約1.6mかけて溶かす。歩行面の高さは変えない。
import * as T from './lib/three.module.min.js'
import {toWorld,bridge,gravel,pad,rocky,along,slabs,lawnNorth as north,lawnSouth as south,edgeAt as line,sign} from './south-stage-plan.js'
import {kind,tag} from './south-stage-parts.js'
const V=(...p)=>new T.Vector3(...p)
const inner=(p,q)=>{
 // 敷石と割石の外。東端は敷石の西の縁で止める。
 if(p<-4.95)return q>line(north,p)&&q<line(south,p)
 if(p>3.4||q>line(south,p)||rocky(p,q)||p>pad[0]-.03&&p<pad[1]+.03&&q<pad[3]+.03)return false
 return p<pad[0]?q>line(north,p):q>pad[3]&&along(p,q)[1]>slabs.width*.5+(p>pad[1]?.6:.05)
}
let seed
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)/16777216
export function plaza(m){
 const tone=tag(kind.pave,0xaaa6a2),W=-18.6,E=7.2,N=-9.2,S=5.6,dp=.62,dq=.6
 const fade=(p,q)=>{
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
  const wave=.35*Math.sin(p*1.3)+.3*Math.sin(q*1.7+p*.4)
  const [X,Z]=toWorld(p,q),kerb=ease((196.6+.2918*X-Z)/.5) // 車道の縁石の線から先へは出さない
  return ease((p-W+wave)/1.9)*ease((E-p+wave)/1.9)*ease((q-N+wave)/1.7)*kerb
 }
 const nx=Math.ceil((E-W)/dp),nz=Math.ceil((S-N)/dq),id=[]
 const at=(i,j)=>[W+(E-W)*i/nx,N+(S-N)*j/nz]
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const [p,q]=at(i,j);id.push(m.point(V(p,.009,q),tone,0,fade(p,q)))}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const c=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],k=j*(nx+1)+i
  // 橋掛りの下と、床板の南は割石が受け持つ。
  const edge=p=>bridge[0][1]+(p-bridge[0][0])*(bridge[1][1]-bridge[0][1])/(bridge[1][0]-bridge[0][0])
  if(c.every(([p,q])=>p>gravel(q)+.3&&(p<3?q>-2.7:q>edge(p)+.2)))continue
  // 芝生の内側は張らない。縁だけを芝の下へ差し込む。
  if(c.every(([p,q])=>inner(p,q)))continue
  m.ids.push(id[k],id[k+nx+2],id[k+1],id[k],id[k+nx+1],id[k+nx+2])
 }
}
export function lawn(m,f){
 seed=40127
 const soil=()=>tag(kind.soil,[0x7a6848,0x74643f,0x806b49,0x786a44][Math.floor(rand()*4)])
 const step=.2
 for(let p=-19.2;p<3.4;p+=step)for(let q=-.7;q<9;q+=step){
  // 南北の縁にかかる升は、歩道や広場との境の線で切りそろえる。
  const mid=p+step/2,edge=line(south,mid),top=mid<pad[0]?line(north,mid):-9
  if(q>edge||q+step<top||!inner(mid,Math.max(top+.005,Math.min(q+step/2,edge-.005))))continue
  const h=(a,b)=>.027+.007*Math.sin(a*2.1+b)*Math.cos(b*1.7),c=soil(),j=(a,b)=>V(a+.05*Math.sin(a*9+b*5),h(a,b),Math.max(a<pad[0]?line(north,a)+.06*Math.sin(a*5.3):-9,Math.min(b+.05*Math.cos(a*7-b*6),line(south,a))))
  m.quad(j(p,q),j(p,q+step),j(p+step,q+step),j(p+step,q),c)
 }
 // 細い葉を株ごとに。背の高い株は名称柱より西に寄る。
 const greens=[0x5c7a2f,0x6d8a38,0x48652a,0x86924a,0x7b7a45]
 for(let i=0;i<5600;i++){
  const p=-19+22.2*rand(),q=-.6+9.4*rand()
  if(!inner(p,q)||!inner(p+.1,q)||!inner(p,q-.1)||Math.hypot(p-sign[0],q-sign[1])<.42)continue
  const tall=p<-5.5?.26+.24*rand():.05+.09*rand()+(rand()<.07?.14:0),g=tag(kind.leaf,greens[Math.floor(rand()*5)])
  for(let k=0;k<3;k++){
   const a=rand()*6.283,l=tall*(.6+.6*rand()),w=.0035+.003*rand(),x=p+.05*(rand()-.5),z=q+.05*(rand()-.5),dx=Math.cos(a),dz=Math.sin(a),b=.35*l
   const u=f.point(V(x-dz*w,.012,z+dx*w),g),v=f.point(V(x+dz*w,.012,z-dx*w),g),c=f.point(V(x+dx*b*.35+dz*w*.7,l*.62,z+dz*b*.35-dx*w*.7),g),d=f.point(V(x+dx*b,l,z+dz*b),g)
   f.ids.push(u,v,c,u,c,d)
  }
 }
}
