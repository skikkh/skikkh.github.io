// 正面の軸に沿う座標と、館内向きを正とする奥行き。立体と通行判定で共有する。
export const brazilPose=[109.868526,84.299022,.95455247,-.29804293]
export const bulgariaPose=[-286.45,15.12,.07565,-.997132]
export const displays=[[-6.48,3.86],[-6.07,2.8],[-5.55,2.48],[-4.6,2.32],[-3.85,2.25],[-3.28,2.35],[-2.95,2.5],[-2.55,2.8],[-2.23,3.2],[-1.85,4],[-1.35,5],[-.75,6],[-.25,6.85],[.08,7.43],[.35,8.05],[.53,8.9],[.55,9.75],[.52,10.8]]
// 24〜30秒の扉と奥の丸い投影面。点群が届かない閉じた部分の曲率は近似。
// 開口端以外は投影壁の前で止め、通行方向を既存の二つの壁の間に限る。
export const futureWall=[[.13,11.37],[.13,9.55],[-.08,8.08],[-.68,6.89],[-1.58,5.29],[-2.38,4.37],[-3.18,3.91],[-4.17,3.93],[-4.94,4.19],[-5.57,4.79],[-5.99,5.66],[-6.15,6.85],[-6.15,11.9],[-5.92,13.13],[-5.35,14.02],[-4.19,14.67],[-2.39,14.91],[-.86,14.91],[-.29,14.63],[.05,14.12],[.13,13.6],[.13,12.91]]
export const futureDoor=[[.52,11.37],[1.32,11.48]]
export const seats=[[5.18,7.24],[4.32,10.62],[5.45,3.85]]
export const stools=[[3.95,4.72],[4.62,5.42],[5.36,5.6]]
// 触知図の三角形12か所。図の歪みを四隅で補正した概略の中心。
export const figures=[[.39,22.04],[-4.79,19.54],[3.05,16.66],[4.74,14.08],[.19,13.91],[-1.7,13.76],[3.48,9.27],[-.65,7.81],[-8.15,16.53],[-7.02,14.18],[-5.55,10.16],[-7.56,6.93]]
export const baffles=[
 [[7.63,18.43],[-1.22,18.37]],[[-10.18,9.28],[-4.36,9.34]],
 [[7.63,23.3],[5.05,27.53]],[[1.91,27.6],[1.91,26.69],[3.95,23.25],[-6.5,23.32],[-4.43,26.59],[-4.43,27.6]],
 [[-7.62,27.6],[-7.62,26.9],[-10.18,23.42]]
]
export const cinema=[[[-4.33,31.5],[-1.21,38.07]],[[-4.33,31.5],[-7.49,38.15]],[[-8.25,40.4],[6.3,40.4]]]
export const guidance=[[[3.16,.3],[3.16,2.65],[2.05,2.65],[2.09,7.38],[2.2,11.22],[2.76,14.44],[-2.28,17.73],[-2.23,19.8],[5.89,19.97],[5.92,21.1]],[[3.2,23.16],[3.2,32.35],[3.2,39.45],[-8.2,39.45],[-8.2,38.85],[-5.77,32.4],[-5.77,25.25]],[[-8.14,21.01],[-3.19,9.77],[-3.89,7.46],[-5.797,2.59],[-5.797,.3]]]
function near(x,z,path,r){
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  if((x-a-t*dx)**2+(z-b-t*dz)**2<r*r)return true
 }
 return false
}
function brazil(u,d){
 if(d< -1.36||d>42||u< -10.4||u>7.8)return
 const door=Math.min(Math.abs(u-3.161),Math.abs(u+5.797))
 if(d<-.24){
  if(door>.86)return door<1.46?false:undefined
  return 0
 }
 if(d<.64)return door<.78?.063*Math.min(1,(d+.24)/.5):false
 if(u< -9.53||u>6.98||d>40.1)return false
 if(d>27.28&&d<31.73)return door<.68?.166:false
 if(d>31.6){
  if([.4,5.42].some(a=>Math.abs(u-a)<.63&&[33.42,35.46,37.5].some(b=>Math.abs(d-b)<.63)))return false
  if(cinema.some(p=>near(u,d,p,.32)))return false
  return .166
 }
 if(baffles.some(p=>near(u,d,p,.36)))return false
 if(figures.some(([a,b])=>(a-u)**2+(b-d)**2<.88**2))return false
 if(u>5.6&&d<2.1)return false
 return .063+.103*Math.max(0,Math.min(1,(d-25)/2))
}
export function forecourt(u,d){
 // 入口、4〜11m帯と路面端の点群。格子の鉛直分解能は15cm。敷居に接続する。
 const r=Math.max(0,-d)
 return .011+.134*Math.min(1,Math.max(0,(15.32-r)/6.1))+.125*Math.max(0,1-r/5.4-Math.max(0,Math.abs(u-1.85)-1.71)*.15)
}
function bulgaria(u,d){
 if(u< -7.21||u>7.32||d< -1.45||d>21.5)return
 const opening=Math.min(Math.abs(u-1.12),Math.abs(u-2.61))<.448
 if(d<-.21&&!(u>.14&&u<3.59))return d> -1.37?false:undefined
 if(d<.68){
  if(d>-.25&&!opening)return false
  return forecourt(u,d)
 }
 if(u< -5.85||u>6.38||d>14.56||near(u,d,displays,.58)||near(u,d,futureDoor,.29))return false
 if(d>11.78&&d<12.61&&u>-.52&&u<1.34)return .27
 if(u<.13&&d>4.1){
  let inside=false
  for(let i=0,j=futureWall.length-1;i<futureWall.length;j=i++){
   const [x,y]=futureWall[i],[a,b]=futureWall[j]
   if((y>d)!==(b>d)&&u<x+(a-x)*(d-y)/(b-y))inside=!inside
  }
  if(inside)return near(u,d,futureWall,.36)?false:.27
 }
 if(d>13.45)return false
 for(let i=1;i<displays.length;i++){
  const [a,b]=displays[i-1],[c,e]=displays[i]
  if(u>=a&&u<c&&d>b+(e-b)*(u-a)/(c-a))return false
 }
 if((d>8.5&&u<1.12)||(d>3.8&&u< -3))return false
 if(seats.some(([a,b])=>Math.hypot(u-a,d-b)<1.43)||stools.some(([a,b])=>Math.hypot(u-a,d-b)<.5)||near(u,d,[[3.65,5.6],[3.14,8.64]],.68))return false
 return .27
}
export function approachHeight(x,z){
 if(x< -303||x> -286||z<7||z>24)return
 const u=.07565*(x+286.45)+.997132*(z-15.12),d=.997132*(x+286.45)-.07565*(z-15.12)
 if(u>=-6.35&&u<=6.93&&d<0&&d>=-15.32)return forecourt(u,d)
}
export function exhibitLevel(x,z){
 const p=x>98&&x<131&&z>40&&z<90
 if(!p&&!(x> -290&&x< -263&&z>5&&z<23))return
 const [a,b,c,s]=p?brazilPose:bulgariaPose
 const u=c*(x-a)-s*(z-b),d=-s*(x-a)-c*(z-b)
 return p?brazil(u,d):bulgaria(u,d)
}
