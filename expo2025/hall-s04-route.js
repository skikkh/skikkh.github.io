// S04 カンボジア館の間取りと通行。a は正面に向かって右、d は正面外壁から奥（m）。
// 外壁・扉の凹みは既存の建物 b38 の面、内側は夜の映像 zggDMsQGhTU と昼の映像 V43q8kqaPGo の
// 見え方から割り出した推定。隣館との境は両隣の看板の中間 a24.33 と a36.06 に収める。
export const site={x:-167.85186,z:-89.5786,n:[.2846072,-.9586442]}
export function toWorld(a,d){
 const [u,v]=site.n
 return [site.x+v*a-u*d,site.z-u*a-v*d]
}
export function toHall(x,z){
 const [u,v]=site.n,p=x-site.x,q=z-site.z
 return [v*p-u*q,-u*p-v*q]
}
export const room={left:24.4,right:36,front:.36,rear:25.92,screen:24.62,level:.02}
export const doors=[[26.48,28.98],[29.2,31.7]]
export const doorLine=2.015
export const columns=[7.5,10,12.5,15,17.5,20].map(d=>[27.1,d])
export const post=[25.72,12.9]
// 稲田は四つ。青い床の四隅で内側へ張り出し、中ほどに左右の通路が開く。
export const beds=[
 [[27.5,7.24],[29.72,7.24],[29.72,8.9],[29.4,8.9],[29.4,13.1],[27.5,13.1]],
 [[27.5,14.3],[29.4,14.3],[29.4,18.2],[29.8,18.2],[29.8,20.6],[27.5,20.6]],
 [[31.78,7.24],[33.5,7.24],[33.5,13.1],[32,13.1],[32,8.9],[31.78,8.9]],
 [[32,14.3],[33.5,14.3],[33.5,20.6],[31.6,20.6],[31.6,18.2],[32,18.2]]
]
export const water=[29.4,8.72,32,18.2]
// 稲田の角に立つ結界石。18秒・22秒・昼91秒で見える位置の組。
export const stones=[[29.2,12.86],[29.46,8.72],[29.2,14.54],[29.18,18.02],[29.58,20.36],[32.2,12.86],[32.04,8.72],[32.2,14.54],[32.22,18.02],[31.82,20.36]]
export const model=[29.86,7.36,31.64,8.56]
export const table=[27.95,7.52,29.42,8.2]
export const statues=[[27.1,8.75],[27.1,18.72]]
// 夜の映像18秒で、結界石の間隔と裾の幅・頂部の高さの比から割り出した寸法。
export const temple={mid:30.7,half:3.3,front:22.5}
export const counter=[31.95,2.66,33.55,3.2]
export const tower=[31.24,6.32,31.84,6.94]
// [左, 手前, 右, 奥]。壁、棚、台、展示の張り出し。体の半幅は判定側で加える。
export const solids=[
 [23.9,0,24.4,26.1],[24.4,6.1,24.62,17.1],[24.4,17.1,24.5,26.1],
 [36,0,36.5,26.1],[23.9,25.7,36.5,26.3],
 [23.9,-.05,26.48,.36],[26.4,0,26.48,2.02],[28.98,-.05,29.2,2.06],[31.7,0,31.78,2.02],[31.7,-.05,36.5,.36],
 // 風除けの間。牛の芝と石、漁師の水面、仕切り壁、寺院風の門の両脇。
 [24.4,.3,26.02,3.24],[28.95,3.2,29.25,7.2],[26.55,5.3,29.25,7.2],[24.4,5.96,24.66,6.3],[26.5,6,26.98,7.24],
 [26.98,4.3,28.95,5.3],[28.05,3.3,28.95,4.4],
 // 物販。
 [29.25,7,31.9,7.24],[29.2,3.3,29.64,7],[29.6,6.6,31.24,7],tower,[31.78,.3,32.56,2.05],[32.56,.3,36,.78],[35.56,.7,36,6.9],counter,
 [35.08,7.1,36,7.46],
 model,table,
 // 工芸の壁の棚。下段の箱が通路に出る分だけを止める。
 [35.6,17.5,36,18.9],[35.62,13.1,36,14.55],[35.55,8.62,36,9.86],[35.2,10.35,35.75,10.85],
 [34.7,21.1,36,21.9],[24.5,19.9,24.98,21.2],[25.15,22.28,25.85,22.66],
 // コー・ケー寺院と両側の木。
 [27.15,22.28,34.25,26.1],[30.05,21.98,31.35,22.4],[24.4,23.5,25.35,26.1],[34.05,23.35,36,26.1],[26.75,23.3,27.4,26.1]
]
const inside=(poly,x,y,r)=>{
 let hit=false,near=1e9
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
  const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)))
  near=Math.min(near,Math.hypot(x-a-t*u,y-b-t*v))
 }
 return hit||near<r
}
export const body=.19
export function hallFloor(x,z,eye){
 const [a,d]=toHall(x,z)
 if(a<24.34||a>36.06||d<-1.72||d>26.08)return
 if(eye!==undefined&&Math.abs(eye-1.69)>1.4)return
 if(d<0){
  // 扉の前だけを引き取り、建物の外側の通行は会場の判定に戻す。
  if(a<26.3||a>31.9)return
  return 0
 }
 for(const [l,n,r,f] of solids){
  const u=Math.max(l-a,0,a-r),v=Math.max(n-d,0,d-f)
  if(u*u+v*v<body*body)return false
 }
 for(const [u,v] of columns)if(Math.max(Math.abs(a-u),Math.abs(d-v))<.25+body)return false
 for(const [u,v] of statues)if(Math.hypot(a-u,d-v)<.36+body)return false
 if(Math.hypot(a-post[0],d-post[1])<.07+body)return false
 for(const bed of beds)if(inside(bed,a,d,body))return false
 return d<.4?0:room.level
}
