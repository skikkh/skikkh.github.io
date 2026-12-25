// W01 テーマウィークスタジオの平面。協会報告書p.82の線図を既設外壁の角に合わせ、0.0653m/ptで換算。
// u は正面の壁沿い、v は正面から手前向き。奥の舞台側を −v、LEDを +u に置く。単位はm。
export const O=[-73.13008,-347.21962],N=[-.2855622857039913,.9583601520219379]
export const FLOOR=.03,STAGE=.48,CEILING=3.73,MID=-30.02
export const world=(u,y,v)=>[O[0]+u*N[1]+v*N[0],y,O[1]-u*N[0]+v*N[1]]
export const local=(x,z)=>{const a=x-O[0],b=z-O[1];return [a*N[1]-b*N[0],a*N[0]+b*N[1]]}
// 外壁と平行な内側の間仕切り。協会写真の透視と線図の扉袖で、外壁から約0.5m内側と確認。
export const D=[.664,.7476],E=[.7476,-.664]
export const west=v=>-9.7+(v+11.9)*.8882
export const door=(e,d)=>[-9.7+E[0]*e+D[0]*d,-11.9+E[1]*e+D[1]*d]
const p=(...q)=>q
// 共用通路。正面の開口から扉までの折れ方は現地写真で一部だけ確認でき、推定を含む。
export const passage=[p(3.71,-3.69),p(west(-3.69),-3.69),door(0,0),door(2.45,0),p(-.78,-5.55),p(5.3,-5.55),p(5.3,-3.69)]
export const foyer=[door(0,-.1),p(west(-23.48),-23.48),p(-13.92,-23.48),p(-13.92,-19.53),p(-11.42,-16.66),p(-8.27,-16.66),p(-8.27,-13.29)]
export const seating=[p(west(-23.6),-23.6),p(west(-31.93),-31.93),p(-27.58,-32.67),p(-27.58,-36.62),p(-12.62,-36.62),p(-12.62,-36.12),p(-13.9,-34.84),p(-13.9,-25.24),p(-12.62,-23.98),p(-12.62,-23.6)]
export const counter=[p(-11.34,-16.67),p(-9.45,-14.54),p(-9.27,-14.63),p(-9.22,-15.46),p(-10.32,-16.67)]
export const entrance=[.03,1.89],inner=[-15.89,-14.07]
// 受付台の内側は係員の場所。扉側の隙間から先を止める。
const staff=[p(-9.45,-14.54),p(-8.27,-14.1),p(-8.27,-16.67),p(-11.3,-16.67),p(-9.3,-14.8)]
// 105席の中心。線図の図形をそのまま読んだ列と行。
const cols=[-25.49,-24.49,-23.52,-22.55,-21.58,-20.61,-19.64,-18.68,-17.71,-16.74]
export const seats=[]
for(const [v,n]of [[-35.72,5],[-34.96,10],[-34.19,10],[-33.43,10],[-32.67,10],[-31.9,10],[-31.14,10],[-29.15,8],[-28.39,7],[-27.63,6],[-26.86,6],[-26.1,5],[-25.34,4],[-24.57,4]])
  for(const u of cols.slice(-n))seats.push([u,v])
export const column=[-22.9,-35.62,.45]
// 立ち入りを止める家具。[u最小,u最大,v最小,v最大]
const solid=[
  ...seats.map(([u,v])=>[u-.27,u+.42,v-.25,v+.31]),
  [column[0]-.225,column[0]+.225,column[1]-.225,column[1]+.225],
  [-14.62,-14.05,-32.35,-31.02],[-14.62,-14.05,-29.02,-27.69],
  [-13.86,-12.62,-36.62,-35.4],[-13.86,-12.62,-24.66,-23.6],
  [-18.0,-16.62,-23.48,-22.54],[-15.05,-14.75,-30.17,-29.87]
]
// 扉を直角に開いた状態。各線分の両側と、傘立てを避けて通る。
const leaf=(e,d0,d1)=>[door(e,d0),door(e,d1)]
const panels=[
  leaf(.0,.05,.95),leaf(1.93,.05,.95),
  [p(inner[0],-23.4),p(inner[0],-22.54)],[p(inner[1],-23.4),p(inner[1],-22.54)],
  leaf(.24,-1.02,-.6),leaf(2.12,1.25,2.75)
]
const edges=[]
for(const [poly,gap]of [[passage,[6,2]],[foyer,[6]],[seating,[]]])poly.forEach((a,i)=>{
  if(!gap.includes(i))edges.push([a,poly[(i+1)%poly.length]])
})
counter.forEach((a,i)=>edges.push([a,counter[(i+1)%counter.length]]))
// 扉枠の袖。開口以外の壁をつなぐ。
edges.push([door(1.92,0),door(2.45,0)],[door(1.92,-.1),p(-8.27,-13.29)])
function inside(u,v,poly){
  let hit=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j]
    if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)hit=!hit
  }
  return hit
}
function distance(u,v,[[a,b],[c,d]]){
  const x=c-a,y=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/(x*x+y*y)))
  return Math.hypot(u-a-x*t,v-b-y*t)
}
// 会場の一般の地面から玄関に入る最初の一歩までを含む。外は undefined、室内の壁と家具は false。
export function floorAt(x,z,eye=1.7){
  const [u,v]=local(x,z)
  if(u< -28.2||u>12.05||v>.86||v< -36.95||eye>3.9)return
  if(v>-.36){
    // 既設の二枚戸の幅だけを開く。両袖のガラスは既設の判定に任せる。
    if(u>3.92&&u<5.36)return v>.3?.015:FLOOR
    if(v>.24)return
    return u>2.6&&u<12.05?false:undefined
  }
  if(v>-3.42){
    if(v>-1.08&&(Math.abs(u-3.786)<.15||Math.abs(u-5.49)<.15))return false
    if(u<2.75)return u>v*.8882?false:undefined
    // 正面内側の既設案内板の脚だけ避ける。
    if(u>3.36&&u<4.02&&v>-2.3&&v<-1.98)return false
    return u>3.14&&u<11.62&&v>-3.31?FLOOR:u>3.91&&u<5.1?FLOOR:false
  }
  if(u<v*.8882-.35)return
  if(v>-3.75)return u>3.91&&u<5.1?FLOOR:false
  const a=u+9.7,b=v+11.9,e=a*E[0]+b*E[1],d=a*D[0]+b*D[1]
  if(Math.abs(d+.05)<.36)if(e>-.2&&e<2.7)return e>.24&&e<1.68?FLOOR:false
  if(u>-16.2&&u<-13.75&&Math.abs(v+23.54)<.3)return u>inner[0]+.21&&u<inner[1]-.21?FLOOR:false
  if(!inside(u,v,passage)&&!inside(u,v,foyer)&&!inside(u,v,seating)){
    // 楽屋・事務室・舞台裏は立入不可。同じ棟の他の区画には判定を返さない。
    if(u< -8.05&&v< -13.2)return false
    return edges.some(s=>distance(u,v,s)<.5)?false:undefined
  }
  if(inside(u,v,counter)||inside(u,v,staff))return false
  for(const s of edges)if(distance(u,v,s)<.2)return false
  for(const s of panels)if(distance(u,v,s)<.17)return false
  for(const [a,b,c,d]of solid)if(u>a-.12&&u<b+.12&&v>c-.12&&v<d+.12)return false
  return FLOOR
}
