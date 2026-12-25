// S03 チュニジア館の平面。a=正面に沿って西へ、c=正面から外向き（館内は負）。単位m。
// 原点と向きは model/sills.json の S02 共通棟。二つの開口と背面壁は第166回の建物面の実測値。
// 室の割付は studio dodici の写真（2025-04-13、06-06）と現地映像の消失点から換算。誤差は返却資料に記載。
export const origin=[-167.85186,-89.5786],normal=[.2846072,-.9586442]
export const level=.12
export const toWorld=(a,c)=>[origin[0]+normal[1]*a+normal[0]*c,origin[1]-normal[0]*a+normal[1]*c]
export const toLocal=(x,z)=>{const p=x-origin[0],q=z-origin[1];return [normal[1]*p-normal[0]*q,normal[0]*p+normal[1]*q]}

// 室：[a0,a1,c0(奥),c1(手前),天井]
export const rooms={
 outRecess:[15.73,18.17,-2.03,0,3.16],inRecess:[18.42,20.86,-2.03,0,3.16],
 lobby:[12.26,18.17,-3.36,-2.03,3.16],guest:[12.32,15.58,-7.5,-3.46,3.9],
 jasmine:[15.74,18.16,-9.8,-3.36,4.02],shop:[12.26,21.8,-16.8,-9.8,6.62],
 aisle:[12.26,13.73,-17.9,-16.8,6.62],rear:[12.26,16.9,-19.2,-17.9,6.62],
 second:[14.55,21.76,-25.74,-19.36,6.62],desert:[22,24.02,-25.74,-9.66,6.62],
 first:[18.5,24.02,-9.54,-3.68,6.62],entry:[18.42,22.62,-3.5,-2.03,3.26]
}
// 扉と開口：両側の室へ食い込む通行帯。[a0,a1,c0,c1]
export const doors={
 entryRoom:[18.77,20.09,-3.68,-3.5,2.3],firstDesert:[22.12,23.9,-9.66,-9.54,2.35],
 desertSecond:[21.76,22,-25.55,-23.75,2.35],secondRear:[14.75,16.72,-19.36,-19.2,2.35],
 guestDoor:[13.24,14.66,-3.46,-3.36,2.42]
}
// 通行を止める什器。矩形 [a0,a1,c0,c1] と円 [a,c,r]。
export const solids=[
 [14.02,21.8,-15.92,-15.2],            // 長いカウンター
 [13.73,21.8,-17.9,-15.92],            // カウンター内側・白い箱・鏡の裏
 [15.06,16.02,-12.68,-9.8],            // 売り台
 [14.24,15.98,-13.5,-12.86],           // 織物を掛けた実演台
 [12.26,15.06,-12.95,-9.8],            // 棚と売り台の内側（従業員側）
 [12.26,12.86,-13.1,-12.9]             // 棚の袖壁
]
export const table=[19.4,-12.45,1.13]
export const cushions=Array.from({length:10},(_,i)=>{
 const t=(i+.5)*Math.PI/5+.06,r=1.57
 return [table[0]+r*Math.sin(t),table[1]+r*Math.cos(t),t]
})
export const stools=[18.27,19.08,19.9,20.7,21.36].map(a=>[a,-14.86,.17])
export const signStand=[13.66,-18.16,.15]
const circles=[table,...cushions.map(([a,c])=>[a,c,.31]),...stools,signStand]
const body=.24

// 花の回廊は垂れ飾りの内側だけが通れる。中央の空きは映像07:45の人物幅から約1.15m。
const zones=[
 ['outRecess',.24,.24],['inRecess',.24,.24],['lobby',.24,.24],['jasmine',.62,0],['shop',.24,.24],['aisle',.24,0],['rear',.24,.24],
 ['second',.24,.24],['desert',.24,.24],['first',.24,.24],['entry',.24,.24]
].map(([k,side,end])=>{const [a0,a1,c0,c1]=rooms[k];return [a0+side,a1-side,c0+end,c1-end]})
const links=[
 [15.97,17.93,-.5,0],[18.66,20.62,-.5,0],
 [15.97,17.93,-2.4,-1.6],[18.66,20.62,-2.4,-1.6],
 [16.36,17.54,-3.9,-3],[16.36,17.54,-10.2,-9.5],
 [12.5,13.49,-17.3,-16.3],[12.5,13.49,-18.4,-17.5],
 ...['entryRoom','firstDesert','secondRear'].map(k=>{const [a0,a1,c0,c1]=doors[k];return [a0+.24,a1-.24,c0-.3,c1+.3]}),
 [21.4,22.36,-25.31,-23.99]
]
const walk=[...zones,...links]
export function walkable(a,c){
 if(!walk.some(([l,r,b,t])=>a>=l&&a<=r&&c>=b&&c<=t))return false
 for(const [l,r,b,t] of solids){
  const u=Math.max(l-a,0,a-r),v=Math.max(b-c,0,c-t)
  if(u*u+v*v<body*body)return false
 }
 for(const [x,z,r] of circles)if((a-x)**2+(c-z)**2<(r+body)**2)return false
 return true
}
// 正面の外側1.2mまでは、粗い歩行地図の壁の膨らみを開口幅だけ戻す。
const porch=[[15.97,17.93],[18.66,20.62]]
export function floorAt(x,z,eye=1.79){
 const [a,c]=toLocal(x,z)
 if(a<12.1||a>24.2||c<-25.99||c>1.2)return undefined
 if(eye<.6||eye>3.6)return undefined
 if(c>=0)return porch.some(([l,r])=>a>l&&a<r)?0:undefined
 return walkable(a,c)?level:false
}
