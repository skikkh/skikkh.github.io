// E13 ギャラリー EAST。2025年5月20〜25日の Craft x Tech 展示の状態だけを置く。
// 寸法は建物の軸 (a,b)。a は西（ポップアップステージ南側）へ、b は広場側へ正。
// 室の輪郭は竣工平面と府の催事資料、展示の位置は会期中の写真3枚から測った。写真からの位置は±0.2〜0.3m。
const tilt=.06223,C=Math.cos(tilt),S=Math.sin(tilt)
export const floorY=.02,low=3.45,high=4.35,slabY=4.586
export const east=13.78,south=-5.1,north=14.3
// 会場座標 → [a,b,u,v]。v は E12 と共通の、正面ガラスに平行な座標。
export function toPlan(x,z){
 const p=x-286.008,q=z-253.556,u=-.88448605*p+.46656664*q,w=-.46656664*p-.88448605*q
 return [u*C+w*S,w*C-u*S,u,w-.06235*u]
}
// (u,v) → (a,b)。正面と西面の既存の枠は (u,v) で並んでいる。
export const skew=(u,v)=>{const w=v+.06235*u;return [u*C+w*S,w*C-u*S]}
// (a,b) → 会場座標
export function world(a,b){
 const u=a*C-b*S,w=a*S+b*C
 return [286.008-.88448605*u-.46656664*w,253.556+.46656664*u-.88448605*w]
}
// 室の外周。東壁、南のガラス、楽屋との白い間仕切り、西のガラス、正面のガラス。
export const room=[[13.78,-5.1],[21.68,-5.1],[21.68,-3.62],[32.46,4.67],[32.83,14.3],[13.78,14.3]]
export const screen=[[21.68,-5.1],[21.68,-3.62],[32.46,4.67]]
// 開けている戸。正面は二組のうち西の組、東は二組のうち南の組、海側は南東角の一組。
export const frontDoor=[16.09,17.64],eastDoor=[10.33,12.31],seaDoor=[13.85,15.3]
// 丸柱 [a,b,上端での a のずれ]。北西の一本だけ傾く。
export const columns=[[20.1,-.3,0],[26.4,4.7,0],[20.1,9.65,0],[26.4,9.7,-1.15]]
export const columnR=.205
// 白い台 [a,b,幅,奥行]。高さは 6.5cm。上には乗れない。
export const plinths=[[19.4,2.3,1.65,1.65],[20.92,2.68,.9,.9]]
export const plinthH=.065
// 木枠。柱二本、布の幅、卓の側（+1/-1）、卓の奥行、刷り物の番号。
export const frames=[
 {p:[21.31,-.44],q:[22.14,.80],cloth:.82,side:1,deep:.48,print:0},
 {p:[23.47,2.14],q:[22.35,3.06],cloth:.70,side:-1,deep:.50,print:1},
 {p:[21.67,4.88],q:[20.28,4.92],cloth:.72,side:-1,deep:.50,print:2},
 {p:[27.02,3.22],q:[27.04,4.12],cloth:.74,side:0,deep:0,print:3},
 {p:[19.60,-2.65],q:[20.20,-1.30],cloth:.82,side:1,deep:.50,print:4}
]
export function along({p,q}){
 const x=q[0]-p[0],z=q[1]-p[1],m=Math.hypot(x,z)
 return {t:[x/m,z/m],n:[-z/m,x/m],m}
}
// 独立した卓・台 [a,b,幅,奥行,向き,高さ]
export const tables=[[21.62,6.26,1.12,.52,.98,.56],[26.18,3.66,.62,1.06,0,.42]]
export const pallets=[[24.4,7.2,1.2,.9,.16,.14],[30.3,7.95,1.35,1.95,.03,.14]]
export const crate=[24.88,1.90,.44,.62,.10,.42]
export const darkBox=[19.3,10.3,1.30,.90,.05,2.0]
export const monitor=[22.16,-2.66,.655]
// 織物を掛けた四本柱の枠と、薄い枠。
export const looms=[
 [[24.56,-.17],[25.35,1.23],[26.45,1.11],[25.66,-.29]],
 [[25.52,1.34],[27.13,1.13],[27.19,1.72],[25.58,1.93]],
 [[22.45,8.32],[23.52,8.62]],
 [[27.62,10.02],[28.42,10.62]]
]
// 天井の配線ダクト [b,端,端]
export const tracks=[[-1.86,14.4,21.2],[.6,14.2,19.5],[.6,21,26.6],[3.07,14.2,19.5],[3.07,21,27],[5.55,14.2,19.5],[5.55,21,27],[5.55,28.4,31.5],[8.05,14.2,19.5],[8.05,21,27],[8.05,28.4,31.5]]
// ダクトに沿う灯具の組。展示の側へ向ける。
let pairs
export function lamps(){
 if(pairs)return pairs
 pairs=[]
 for(const [b,s,e] of tracks){
  const n=Math.max(1,Math.round((e-s-.9)/1.42))
  for(let i=0;i<=n;i++)pairs.push([s+.45+(e-s-.9)*i/n,b])
 }
 return pairs
}
// 扉の開いた位置。[蝶番の a,b, 先端の a,b]
export const leaves={
 front:[[16.15,14.40,16.12,15.13],[17.58,14.40,17.61,15.13]],
 east:[[13.86,10.38,14.82,10.33],[13.86,12.26,14.82,12.31]],
 sea:[[13.89,-5.16,13.87,-5.86],[15.26,-5.16,15.28,-5.86]]
}
const gap=(a,b,x,z,X,Z)=>{
 const p=X-x,q=Z-z,t=Math.max(0,Math.min(1,((a-x)*p+(b-z)*q)/(p*p+q*q)))
 return Math.hypot(a-x-p*t,b-z-q*t)
}
const solid=[
 [13.78,-5.1,13.78,10.33],[13.78,12.31,13.78,14.3],
 [13.5,14.3,16.09,14.3],[17.64,14.3,32.83,14.3],
 [15.3,-5.1,21.68,-5.1],
 [21.68,-5.1,21.68,-3.62],[21.68,-3.62,32.46,4.67],[32.46,4.67,32.83,14.3]
]
const flaps=[...leaves.front,...leaves.east,...leaves.sea]
// 四角い什器 [a,b,半幅,半奥行,cos,sin]
const blocks=[]
const block=(a,b,w,d,r=0)=>blocks.push([a,b,w/2,d/2,Math.cos(r),Math.sin(r)])
for(const [a,b,w,d] of plinths)block(a,b,w,d)
for(const f of frames){
 const {t,n,m}=along(f),s=f.side*f.deep,half=Math.max(.07,Math.abs(s)/2)
 block((f.p[0]+f.q[0]+n[0]*s)/2,(f.p[1]+f.q[1]+n[1]*s)/2,m+.12,half*2,Math.atan2(t[1],t[0]))
}
for(const [a,b,w,d,r] of [...tables,...pallets,crate,darkBox])block(a,b,w,d,r)
block(monitor[0],monitor[1],1.16,.52,monitor[2])
for(const l of looms){
 const [p,q]=l,r=Math.atan2(q[1]-p[1],q[0]-p[0]),far=l[2]||q,near=l[3]||p
 block((p[0]+q[0]+far[0]+near[0])/4,(p[1]+q[1]+far[1]+near[1])/4,Math.hypot(q[0]-p[0],q[1]-p[1])+.1+(l[2]?Math.abs((near[0]-p[0])*Math.cos(r)+(near[1]-p[1])*Math.sin(r)):0),l[2]?Math.hypot(near[0]-p[0],near[1]-p[1])+.1:.12,r)
}
// 正面ガラスの両端に束ねた幕
export const bundles=[[14.14,13.95],[32.34,13.92]]
for(const [a,b] of bundles)block(a,b,.40,.34)
export function within(a,b){
 let inside=false
 for(let i=0,j=room.length-1;i<room.length;j=i++){
  const [x,z]=room[i],[X,Z]=room[j]
  if((z>b)!==(Z>b)&&a<(X-x)*(b-z)/(Z-z)+x)inside=!inside
 }
 return inside
}
const body=.2
// 地上階の目高だけに答える。二階のダイニング、外階段、劇場側には値を返さない。
export function hallFloor(x,z,eye){
 if(!(eye<2.85&&eye>.6)||x<249||x>287||z<235||z>275)return
 const [a,b]=toPlan(x,z)
 if(a<12.4||a>33.2||b<-6.3||b>20.4)return
 // 正面の軒下。撤去した仮囲いの当たりだけが旧来の歩行面に残るため、戸口の幅を通す。
 if(b>14.62){
  if(flaps.some(f=>f[1]>14&&gap(a,b,...f)<.16))return false
  return a>15.7&&a<19.1&&b>17.6&&b<20.35?0:undefined
 }
 // 海側の戸の前も、旧来の歩行面では建物の一部として塞がれている。
 if(b<south-.24){
  if(leaves.sea.some(f=>gap(a,b,...f)<.16))return false
  return a>seaDoor[0]+.14&&a<seaDoor[1]-.14?0:undefined
 }
 if(solid.some(s=>gap(a,b,...s)<body))return false
 if(!within(a,b)){
  if(b>north-.05)return a>frontDoor[0]&&a<frontDoor[1]?floorY:undefined
  if(b<south+.05)return a>seaDoor[0]&&a<seaDoor[1]?floorY:undefined
  return a>13.3&&a<14.2&&b>eastDoor[0]&&b<eastDoor[1]?floorY:undefined
 }
 if(flaps.some(f=>gap(a,b,...f)<.16))return false
 // 傾いた柱は、足元から頭の高さまでの範囲を通さない。
 if(columns.some(([p,q,d])=>gap(a,b,p,q,p+d*.42+1e-6,q)<columnR+body))return false
 for(const [p,q,w,d,c,s] of blocks){
  const x=a-p,z=b-q
  if(Math.abs(x*c+z*s)<w+.18&&Math.abs(z*c-x*s)<d+.18)return false
 }
 return floorY
}
