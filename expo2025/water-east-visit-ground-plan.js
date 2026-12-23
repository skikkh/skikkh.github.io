// 1階の三店（M-101 醗酵食堂 Hasshoku、M-102 MARE、M-104 felissimore）と広場の席の平面、床判定。
// 店の仕切りは協会の1階平面（2024.05.13）。家具の列は店内写真の間隔から割り付けた近似。
import {F1,P1,P2,P3,P4,P5,Y,walls,doors,doorSide,inside,gap,body,toWorld,toPlan} from './water-east-visit-plan.js'
const on=(a,b,u)=>[u,a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])]
// 壁に沿う s（m）と外へ出る距離 o から図面座標へ。s と o は会場の実寸。
export function beside(name,s,o){
 const w=walls[name],[ax,az]=toWorld(...w.a),[bx,bz]=toWorld(...w.b),p=(bx-ax)/w.length,q=(bz-az)/w.length
 return toPlan(ax+p*s-q*o,az+q*s+p*o)
}
export const split=on(P5,P4,9.28)                  // 二つの飲食店の境が B 面に当たる点
export const cafe=[P5,on(P1,P5,26.8),[26.8,23.75],[19.62,12],[19.62,15.2],split]
export const mare=[split,[19.62,15.2],[19.62,.2],[P3[0],.2],P3,P4]
export const gift=[[P2[0]-.08,12],[34.55,12],[34.55,.25],[39.85,.25],[39.85,4.86],[P2[0]-.08,4.86]]
export const kitchenLine=[[26.8,23.75],[19.62,12]]
// 醗酵食堂。木桶の席、梁を組んだ中央の台、壁際の長椅子
export const barrels=[[14.5,28.0,1.24],[21.9,31.0,1.24]]
export const pergola={u:20.6,v:24.9,h:2.35}
export const island=[20.6,24.9,.55,1.35]
const poles=[[5.4418,24.5],[12.6418,30.4],[4.85,Y[3]],[10.05,Y[2]],[.4,20.35],[16.9,.3],[19.95,36.0]]
const square=[[12.6418,Y[3]],[19.8418,Y[4]],[19.6,Y[2]]]
const clear=(u,v,a,b)=>![...poles,...square].some(([x,y])=>Math.abs(x-u)<a+.3&&Math.abs(y-v)<b+.3)
const fit=(ring,u,v,a,b,r)=>[[-a,-b],[a,-b],[a,b],[-a,b]].every(([x,y])=>inside(ring,u+x,v+y)&&gap(ring,u+x,v+y)>r)
const way=(n,u,v,r)=>{const [x,z]=toWorld(u,v),[a,t]=doorSide(n,x,z);return Math.abs(a)<doors[n].half+r&&t<4.2}
export const cafeTables=[]
for(let i=0;i<9;i++)for(let j=0;j<16;j++){
 const u=11.4+i*1.98,v=16.6+j*1.32
 if(!fit(cafe,u,v,.86,.4,.16)||!clear(u,v,.6,.4))continue
 if(barrels.some(([a,b,r])=>Math.hypot(a-u,b-v)<r+1.05)||way('food',u,v,.95)||way('foodB',u,v,.85))continue
 if(Math.abs(u-pergola.u)<1.75&&Math.abs(v-pergola.v)<2.35)continue
 // 注文台の前を空ける
 const [a,b]=kitchenLine,l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(Math.abs((b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(u-a[0]))/l<2.9)continue
 cafeTables.push([u,v])
}
// MARE。入口の右に会計台、左の壁に背の高い卓、奥に白い角卓
export const till=[beside('B',19.1,-2.0),beside('B',19.1,-5.4),.42]
export const tall=[]
{const a=split,b=[19.62,15.2],l=Math.hypot(b[0]-a[0],b[1]-a[1]),p=(b[0]-a[0])/l,q=(b[1]-a[1])/l;for(const s of [2.9,5.1,7.3])tall.push([a[0]+p*s+q*.98,a[1]+q*s-p*.98,Math.atan2(q,p)])}
export const partition=[8.9,14.0,.12,1.5]
export const mareTables=[]
for(let i=0;i<9;i++)for(let j=0;j<20;j++){
 const u=2.3+i*1.92,v=2.2+j*1.06
 if(!fit(mare,u,v,.84,.36,.2)||!clear(u,v,.72,.32)||way('mare',u,v,.9))continue
 if(u>16.3&&v<13||Math.abs(v-13.9)<.7&&u>9||Math.abs(u-partition[0])<1.1&&Math.abs(v-partition[1])<1.9)continue
 const [[a,b],[c,d]]=till,l=Math.hypot(c-a,d-b),t=((u-a)*(c-a)+(v-b)*(d-b))/l,n=Math.abs((u-a)*(d-b)-(v-b)*(c-a))/l
 if(t>-1.2&&t<l+1.2&&n<2.1||tall.some(([x,y])=>Math.hypot(x-u,y-v)<1.9))continue
 mareTables.push([u,v])
}
// felissimore。[u,v,半幅u,半幅v,用途]
export const fixtures=[
 [43.6,9.35,1.05,.55,'white'],[41.4,9.35,1.05,.55,'white'],[38.6,9.9,1.1,.45,'rack'],[38.6,7.5,1.1,.45,'rack'],
 [43.2,5.35,2.4,.32,'wall'],[41.5,11.68,4.2,.24,'wall'],[34.9,8.6,.26,2.6,'grid'],[37.3,.72,2.0,.34,'wall'],[34.98,2.6,.26,1.7,'wall'],
 [38.0,4.2,.95,.5,'cat'],[45.9,10.9,.5,.8,'seal'],[36.4,5.6,.75,.45,'till']
]
// ---- 広場の席。公式VR Chowa-38/39 の画素を壁の既知点で較正し、二地点の視線を交差させた。
export const parasols=[['C',13.45,5.5,1],['C',18.4,5.5,1],['C',8.35,5.3,0],['B',-3.2,5.5,1],['B',8.7,5.3,1],['B',13.4,5.3,1],['B',18.6,5.4,1],['B',8.9,11.4,0]].map(([w,s,o,open])=>({at:beside(w,s,o),wall:w,open}))
const span={C:Math.atan2(P5[1]-P1[1],P5[0]-P1[0]),B:Math.atan2(P4[1]-P5[1],P4[0]-P5[0])}
export const benches=[]
for(const s of [12.2,14.7,17.15,19.65])for(const o of [4.35,6.65])benches.push([...beside('C',s,o),span.C])
for(const [s,o] of [[-4.4,4.35],[-2.0,4.35],[-4.4,6.65],[-2.0,6.65]])benches.push([...beside('B',s,o),span.C])
for(const s of [7.6,9.8,12.3,14.5,17.4,19.7])for(const o of [4.0,6.6])benches.push([...beside('B',s,o),span.B+Math.PI/2])
for(const p of parasols)p.turn=span[p.wall]
export const benchSize=[1.8,.75]
const rect=(u,v,[a,b,t],h,w)=>{const c=Math.cos(t),s=Math.sin(t),x=(u-a)*c+(v-b)*s,y=(v-b)*c-(u-a)*s;return Math.abs(x)<h&&Math.abs(y)<w}
const near=(u,v,a,b,c,d)=>Math.abs(u-a)<c&&Math.abs(v-b)<d
export function groundLevel(x,z,eye,ground=0){
 const feet=eye-1.67
 if(feet>1.2)return
 const [u,v]=toPlan(x,z)
 if(u<-16||u>54||v<-1||v>58)return
 for(const n of ['food','foodB','mare','shop']){
  const [a,t]=doorSide(n,x,z)
  if(Math.abs(a)<doors[n].half-body&&t>-1.12&&t<.55)return t<-.62?ground:ground+(F1-ground)*Math.min(1,(t+.62)/.5)
 }
 if(inside(cafe,u,v)){
  if(gap(cafe,u,v)<body+.12)return false
  const [a,b]=kitchenLine,l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(Math.abs((b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(u-a[0]))/l<.92+body)return false
  if([...poles,...square].some(([a,b])=>near(u,v,a,b,.16+body,.16+body)))return false
  if(barrels.some(([a,b,r])=>Math.hypot(u-a,v-b)<r+.08+body))return false
  if(near(u,v,island[0],island[1],island[2]+body,island[3]+body))return false
  for(const s of [-1,1])for(const t of [-1,1])if(near(u,v,pergola.u+s*pergola.h,pergola.v+t*pergola.h,.1+body,.1+body))return false
  if(cafeTables.some(([a,b])=>near(u,v,a,b,.78+body*.55,.35+body*.7)))return false
  return F1
 }
 if(inside(mare,u,v)){
  if(gap(mare,u,v)<body+.12||u>18.62-body&&v<12.3&&v>3.6)return false
  if([...poles,...square].some(([a,b])=>near(u,v,a,b,.18+body,.18+body)))return false
  const [[a,b],[c,d]]=till,l=Math.hypot(c-a,d-b),t=((u-a)*(c-a)+(v-b)*(d-b))/l,n=Math.abs((u-a)*(d-b)-(v-b)*(c-a))/l
  if(t>-body&&t<l+body&&n<till[2]+body||near(u,v,partition[0],partition[1],partition[2]+body,partition[3]+body))return false
  if(tall.some(q=>rect(u,v,q,.95+body,.62+body)))return false
  if(mareTables.some(([a,b])=>near(u,v,a,b,.76+body*.55,.34+body*.55)))return false
  return F1
 }
 if(inside(gift,u,v)){
  if(gap(gift,u,v)<body+.12||fixtures.some(([a,b,c,d])=>near(u,v,a,b,c+body,d+body)))return false
  if(near(u,v,39.6418,Y[2],.16+body,.16+body))return false
  return F1
 }
 // 広場。食卓・腰掛け・日傘の根元
 if(benches.some(q=>rect(u,v,q,benchSize[0]/2+.1+body*.8,.86+body*.6)))return false
 if(parasols.some(p=>rect(u,v,[...p.at,p.turn],.42+body,.42+body)))return false
}
