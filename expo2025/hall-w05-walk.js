// 宴の館内の通行域。面の外周と什器を館の軸で持ち、目の高さで1階・階段・2階を選ぶ。
import {front,local,F1,F2,arc} from './hall-w05-parts.js'
const RISE=(F2-F1)/26,LANDING=F1+8*RISE,BODY=.2
// 段鼻の手前3分の1だけで次の段へ移る。平らな踏面では床の高さをそのまま返す。
function treads(s,n){
 const t=s+.32,i=Math.floor(t),f=Math.min(1,(t-i)/.32)
 return Math.max(0,Math.min(n,i+f*f*(3-2*f)))
}
const inside=(poly,b,d)=>{
 let hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [x,y]=poly[i],[u,v]=poly[j]
  if(y>d!==v>d&&b<(u-x)*(d-y)/(v-y)+x)hit=!hit
 }
 return hit
}
const gap=(b,d,[x,y],[u,v])=>{
 const p=u-x,q=v-y,t=Math.max(0,Math.min(1,((b-x)*p+(d-y)*q)/(p*p+q*q||1)))
 return Math.hypot(b-x-p*t,d-y-q*t)
}
// 1階の客席側。店の天板、奥壁、エレベーター、階段の脇を外周とする。
const hall1=[
 front(2.75,-.28),[2.95,3.95],[4.55,3.95],[4.55,5.95],[4.75,6.07],[3.2,6.45],[5.52,7.66],[4.9,8.95],[3.74,8.95],
 [3.74,23.62],[6.97,25.36],[7.05,25.56],[12.24,25.56],[12.4,26],[14.98,26],[14.98,4.16],[16.42,4.12],[17.5,4.12],front(17.5,-.28)
]
// 外周のうち実際には壁がない辺の始点番号。2は階段の上り口、外壁側の2つの扉は floor で扱う。
const open1=new Set([2])
// 2階。右回りに階段口、黒い壁、映像壁、正面通路、宴ボックス、カフェ、SDGs、調理体験、沿革、茶室。
export const film=circle([5,4.4],[5.45,6.86],[6.9,8.9])
export function circle(a,b,c){
 const A=b[0]-a[0],B=b[1]-a[1],C=c[0]-a[0],D=c[1]-a[1],E=A*(a[0]+b[0])+B*(a[1]+b[1]),F=C*(a[0]+c[0])+D*(a[1]+c[1]),G=2*(A*(c[1]-b[1])-B*(c[0]-b[0]))
 const p=[(D*E-B*F)/G,(A*F-C*E)/G],r=Math.hypot(a[0]-p[0],a[1]-p[1]),deg=q=>Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI
 let s=deg(a),e=deg(c)
 const m=((deg(b)-s)%360+360)%360,t=((e-s)%360+360)%360
 e=m<t?s+t:s+t-360
 return {p,r,s,e,line:(k,w=0)=>arc(p,r+w,s,e,k)}
}
export const goals={c:[11.2,3.9],r:5.4,s:85.8,e:20.8}
const hall2=[
 [.42,10.59],[2.1,10.59],[2.12,10.98],[2.45,10.96],[6.98,9.16],...film.line(8,-.02).reverse(),[2.98,4.36],[2.98,.95],
 [8.14,1.72],[8.14,3.95],[12.06,3.95],[12.1,3.66],[17.6,3.66],[17.6,4.6],
 ...arc(goals.c,goals.r-.02,goals.e,goals.s,9),[11.55,9.68],...arc(goals.c,goals.r+.34,goals.s,43,6),[15.45,7.95],[17.58,9.5],
 [17.58,19.3],[16.95,20.22],[13.02,21.9],[10.94,19.02],[3.62,14.82],[3.36,14.8],[3.36,16.22],[5.1,16.22],[5.1,21.5],[.58,21.5],
 [.58,16.22],[2.39,16.22],[2.39,14.5],[1.98,14.38],[1.12,12.8],[.42,12.25]
]
const open2=new Set([0])
export function walkway(){
 // 什器。[階, 半径, 点列]。点列は連続する中心線。
 const stops=[]
 const stop=(level,r,...line)=>stops.push([level,r,line.length===1?[line[0],line[0]]:line])
 for(const b of [6.327,12.39])for(const d of [3.666,11.264,17.33,23.46])stop(1,.24,[b-.05,d],[b+.05,d])
 function clear(level,b,d){
  const poly=level===1?hall1:hall2,open=level===1?open1:open2
  if(!inside(poly,b,d))return false
  for(let i=0;i<poly.length;i++)if(!open.has(i)&&gap(b,d,poly[i],poly[(i+1)%poly.length])<BODY)return false
  for(const [k,r,line]of stops)if(k===level)for(let i=1;i<line.length;i++)if(gap(b,d,line[i-1],line[i])<r+BODY*.8)return false
  return true
 }
 const doors=[[6.2,8.17],[14.77,16.57]]
 function floor(X,Z,eye){
  const [b,d]=local(X,Z)
  if(b< -.6||b>19.5||d< -.6||d>33)return
  // 立面の x,z。正面の法線は館の軸から約9度ずれる。
  const t=Math.atan2(44,281),x=Math.cos(t)*b+Math.sin(t)*d,z=Math.sin(t)*b-Math.cos(t)*d
  const y=eye-1.67
  if(y<3.4){
   for(const [l,r]of doors)if(x>l+BODY&&x<r-BODY&&z<.5&&z>-.75)return F1
   if(z>.3)return
   if(z>-.28)return false
  }else if(z>.2)return
  if(!Number.isFinite(y))return
  // 階段。踏面.30の8段、踊場、踏面.27の18段。
  if(d>3.95&&d<10.62&&b<4.55&&(d<6||b<2.2)){
   if(d>=6){
    if(b<.52||b>1.9)return y>4.3&&d>10.59&&b>.6&&b<1.9?F2:false
    const h=LANDING+RISE*treads((d-6)/.27,18)
    if(Math.abs(h-y)<.62)return h
    return false
   }
   if(y<3.4){
    if(b<.52||d<4.17||(d>5.76&&!(b>.52&&b<1.9)))return false
    const h=F1+RISE*treads((4.55-b)/.3,8)
    return Math.abs(h-y)<.62?h:false
   }
  }
  if(y>4.45)return clear(2,b,d)?F2:false
  if(y<1.1)return clear(1,b,d)?F1:false
  return false
 }
 return {stop,floor,stops,hall1,hall2}
}
export {RISE,LANDING}
