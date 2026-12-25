// E09 ウーマンズ パビリオン　館内の平面と歩行。造形側と同じ数値を共有する。
// 局所座標は women-house.js と同じ u(東), y(床からの高さ), d(南)。床は会場の -0.714m。
// 根拠: 設計者寄稿 No.011 図3(2階平面)、Arupの断面、上庭の植え込みに残る天窓の穴。
// 1階の間仕切りは平面図が公表されていないため、天窓・階段・外壁の間に写真の比率で割り付けた推定。
const axis=.004955,C=Math.cos(axis),S=Math.sin(axis)
export const base=-.714,upper=3.87
export const place=(u,y,d)=>[382.98+C*u+S*d,y+base,30.13-S*u+C*d]
export const local=(x,z)=>[C*(x-382.98)-S*(z-30.13),S*(x-382.98)+C*(z-30.13)]
export const {PI,sin,cos,hypot,abs,min,max,sqrt,floor}=Math
export const at=(e,t,g=0)=>[e.c[0]+(e.a+g)*cos(t),e.c[1]+(e.b+g)*sin(t)]
export const rate=(e,t)=>hypot(e.a*sin(t),e.b*cos(t))
// 外壁と開口。入口の位置は推定、階段前の開口は2階平面の階段の真下。
export const south=-4.225,lining=-4.55,north=-15.7
export const entrance=[-10,-8.4,2.3],exit=[34.2,36.5,2.6]
// 受付。鏡のある西壁は外の鏡面壁と平行。
export const nameRoom=[[-14.15,lining],[-10.95,-12.3],[-7.1,-12.3],[-7.1,lining]]
export const nameRing=nameRoom.flatMap((p,i)=>{
 const a=nameRoom[(i+3)%4],b=nameRoom[(i+1)%4],k=[.5,1.1,.9,.5][i],to=q=>{const l=hypot(q[0]-p[0],q[1]-p[1]);return [p[0]+(q[0]-p[0])*k/l,p[1]+(q[1]-p[1])*k/l]},A=to(a),B=to(b)
 return Array.from({length:7},(_,j)=>{const t=j/6,m=(x,y,z)=>(1-t)*(1-t)*x+2*t*(1-t)*y+t*t*z;return [m(A[0],p[0],B[0]),m(A[1],p[1],B[1])]})
})
// 映像室。三つの楕円扉の間隔と窪みは公式写真の比率から。
export const film={c:[-2.3,-10.2],a:4,b:5.2,t:.16}
export const gate={half:.875,mid:.753,rise:1.447}
export const gates=[-Math.asin(3.25/5.2),0,Math.asin(3.25/5.2)]
export const filmDoor=.125
// 「間」。中心は天窓の実測、室幅はArup断面の約5.7m。
export const ma={c:[16.16,-11.02],a:2.85,b:3.4,t:.28}
export const well={c:[16.16,-11.02],a:1.564,b:.944,r:.9252}
export const table={c:[16.16,-11.02],a:.9,b:1.28}
export const stools=Array.from({length:18},(_,i)=>{const t=PI/18+i*PI/9;return [16.16+1.56*cos(t),-11.02+2.02*sin(t)]})
export const sectors=18,maOpen=[0,7,9,11]
// 三つの道を分ける壁。[北側の面, 南側の面]
export const splitN=[[1.45,13.25],-12.17,-12]
export const splitS={red:[[1.62,-8.693],[13.24,-9.93]],gold:[[1.55,-8.52],[13.22,-9.76]]}
export const puzzle=[[19.55,-11.62],[19.55,-12.1],[20.6,-13.6],[23.2,-14.6],[26,-14.6],[27.1,-13.3],[27.1,-10.3],
 [27.1,-8.9],[27.1,-6.9],[25.7,-5.3],[22.4,-5],[20.5,-6.2],[19.55,-8.4],[19.55,-10.42]]
export const pillar=[23.35,-8.9]
// 梁を受ける側柱。[位置, 梁の向き]
export const posts=[[23.23,-14.4],[20.62,-6.35],[26.95,-8.05],[23.7,-5.25],[20.3,-13.0],[23.23,-12.75],[26.95,-11.6]]
export const hand={c:[30.35,-9.6],a:2.8,b:4.7},facets=20,handOpen=[10,3]
// 階段。2階平面の踏面線を採寸し、下18段・5段・2段で3.87mを上がる。
export const flight={west:34.9,east:36.6,foot:-6.9,run:.305,rise:upper/25,north:-14.95,inner:-13.2,turn:[34.65,-13],R:1.95,
 risers:[34,33.7,33.37,33.05,32.7,31.35,31]}
export const store=[[30.9,-13.2],[34.3,-13.2],[34.6,-13.12],[34.82,-12.9],[34.9,-12.6],[34.9,-6.6],[33,-6.6],[33,-11.88],[32.47,-12.5],[31.6,-13.05]]
export function stairHeight(u,d){
 const {west,foot,run,rise,risers}=flight
 if(u>=west-.35&&d>foot-17*run)return rise*min(18,max(0,floor((foot-d)/run)+1))
 let n=18
 for(const r of risers)if(u<r)n++
 return n*rise
}
export function inside(q,u,d){
 let on=false
 for(let i=0,j=q.length-1;i<q.length;j=i++){
  const [a,b]=q[i],[e,f]=q[j]
  if(b>d!==f>d&&u<(e-a)*(d-b)/(f-b)+a)on=!on
 }
 return on
}
const within=(e,u,d,g)=>((u-e.c[0])/(e.a+g))**2+((d-e.c[1])/(e.b+g))**2<1
export function edge(u,d,a,b){
 const x=b[0]-a[0],y=b[1]-a[1],k=max(0,min(1,((u-a[0])*x+(d-a[1])*y)/(x*x+y*y)))
 return hypot(u-a[0]-k*x,d-a[1]-k*y)
}
const near=(q,u,d,r)=>q.some((a,i)=>edge(u,d,a,q[(i+1)%q.length])<r)
const rect=(u,d,a,b,c,e)=>u>=a&&u<=b&&d>=c&&d<=e
// 開口を法線方向に抜ける通路。
function passage(e,t,half,lo,hi,u,d){
 const p=at(e,t),nx=cos(t)/e.a,nd=sin(t)/e.b,l=hypot(nx,nd),x=u-p[0],y=d-p[1]
 const along=(x*nx+y*nd)/l,side=(-x*nd+y*nx)/l
 return along>=lo&&along<=hi&&abs(side)<=half
}
// 道の中に張り出す展示台。[u0,u1,d0,d1]
export const stands={
 house:[5,6.9,-15.55,-14.55],glasses:[8.3,9.8,-13.1,-12.17],album:[11,11.9,-15.55,-14.75],
 road:[7.2,9.6,-10.35,-9.1],leaf:[3.6,4.2,-12,-11.3]
}
// 右の道の折れ壁。歩ける幅を残し、展示の凹みは折れ壁の外側に置く。
export const pleatN=[[2.2,-8.1],[6,-8.3],[9.6,-8.7],[12.3,-9.35]],pleatS=[[1,-5.65],[5.4,-5.65],[10.8,-5.75],[13.55,-7.75]]
const goldWay=[[1.3,-7.3],[2.4,-7.65],[6,-7.85],[7.7,-7.95],[9.4,-8.1],[9.7,-8.25],[12.5,-8.95],[13.7,-9],[13.6,-8.45],[13.2,-8.02],[10.65,-6.24],[5.4,-6.05],[1.1,-6.05],[.9,-6.4]]
const r=.24
const screenN=[[23.2,-14.6],[23.27,-12.75]]
export const partition=screenN
function lower(u,d){
 if(rect(u,d,entrance[0]+r,entrance[1]-r,-5.1,-3.95))return true
 if(u<-6&&inside(nameRing,u,d)&&!near(nameRing,u,d,r))return true
 if(rect(u,d,-7.5,-5.9,film.c[1]-.42,film.c[1]+.42))return true
 if(u<3){
  if(within(film,u,d,-.26))return true
  if(gates.some(t=>passage(film,t,.47,-.5,.75,u,d)))return true
 }
 if(u>-.2&&u<14.6&&!within(film,u,d,film.t+.22)&&!within(ma,u,d,ma.t+.22)){
  const clear=k=>{const [a,b,c,e]=stands[k];return !rect(u,d,a-r,b+r,c-r,e+r)}
  if(rect(u,d,.3,14.6,-15.3,splitN[1]-r)&&clear('house')&&clear('glasses')&&clear('album'))return true
  if(d>splitN[2]+.42&&u>1.4&&u<13.4){
   const [a,b]=splitS.red,k=(u-a[0])/(b[0]-a[0])
   if(d<a[1]+k*(b[1]-a[1])-.4&&clear('road')&&clear('leaf'))return true
  }
  if(inside(goldWay,u,d))return true
 }
 if(u>12&&u<20.4){
  if(within(ma,u,d,-.26))return !within(table,u,d,.27)&&!stools.some(p=>hypot(u-p[0],d-p[1])<.36)
  for(const i of maOpen)if(passage(ma,i*PI/9,.33,-.5,i?.75:.9,u,d))return true
 }
 if(u>19.3&&u<27.3&&inside(puzzle,u,d)&&!near(puzzle,u,d,r))
  return !(abs(u-pillar[0])<.45&&abs(d-pillar[1])<.45)&&edge(u,d,...screenN)>.32&&!posts.some(p=>hypot(u-p[0],d-p[1])<.47)
 if(rect(u,d,18.9,20.1,ma.c[1]-.34,ma.c[1]+.34)||rect(u,d,26.6,28.2,hand.c[1]-.46,hand.c[1]+.46))return true
 if(u>27.4&&u<33.6&&within(hand,u,d,-.26))return true
 if(u>31&&u<33.8&&(passage(hand,.3*PI,.3,-.5,.4,u,d)||inside([[32.1,-5.5],[32.45,-6.04],[33.7,-6.04],[33.7,-4.96],[33.4,-4.97]],u,d)))return true
 return rect(u,d,33.6,36.36,-6.95,lining-.2)&&(d>-6.36||u>35.14)||rect(u,d,exit[0]+r,exit[1]-r,-4.9,-3.95)
}
function onStair(u,d){
 const f=flight
 if(d<-6.89&&d>f.turn[1]&&u>f.west+r&&u<f.east-r)return true
 if(u>f.turn[0]&&d<=f.turn[1]){const l=hypot(u-f.turn[0],d-f.turn[1]);return l>.48&&l<f.R-r}
 return u>30.86&&u<=f.turn[0]&&d>f.north+r&&d<f.inner-r
}
function garden(u,d,bed){
 if(u<10.28||u>36.42||d<(u>29.9?-14.7:-14.9)||d>-2.9)return false
 if([10.52,19.32,28.33,36.61].some(x=>hypot(u-x,d+4.528)<.33))return false
 if(u>30.86&&d<f0)return false
 if(u>30.6&&(inside(store,u,d)||near(store,u,d,r)))return false
 if(u>32.7&&d<-6.33)return false
 return !bed()
}
const f0=flight.inner-.02
// 目の高さで階を選ぶ。false は壁や展示、undefined はこの館の外。
export function hallFloor(x,z,eye,bed){
 if(x<364||x>424||z<12.6||z>28.2)return
 const [u,d]=local(x,z),stand=eye-1.67-base
 if(d< -16.3||u>40.05||u< -16.19-.414*d)return
 if(onStair(u,d)&&(u>33.2||stand>1.9))return stairHeight(u,d)+base
 if(stand>2.2){
  if(d>-2.3)return
  return garden(u,d,()=>bed(x,z))?upper+base:false
 }
 if(d>-4.06&&!(u>entrance[0]+r&&u<entrance[1]-r&&d< -3.95)&&!(u>exit[0]+r&&u<exit[1]-r&&d< -3.95))return
 return lower(u,d)?base:false
}
