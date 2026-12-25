// P08 モザンビーク館の平面と通行。u=通りから見て右、d=奥行き、yは会場の高さ(m)。
// 扉の開口(幅2.39・高さ2.93)と外周は既存モデル。室内は設計者の写真5枚(2025-03-27～05-20)の
// 同時逆算(207点、残差中央値1.3px)。奥行きの誤差は手前±0.25m、奥壁±0.6m。2階映像室の平面は推定。
export const OX=160.82603,OZ=-79.11242,CU=.977292,SU=.211899
export const world=(u,d)=>[OX-CU*u+SU*d,OZ+SU*u+CU*d]
export const local=(x,z)=>[-CU*(x-OX)+SU*(z-OZ),SU*(x-OX)+CU*(z-OZ)]
// 床・一段高い展示床・踊り場・2階
export const F=.08,P=.16,L=1.94,M=3.8
export const HC=3.39,DM=11.82,DB=22.92,TOP=6.98,EDGE=2.28
export const RISERS=11,D0=1.3,D1=4.6
export const flight=d=>F+(L-F)*Math.min(1,Math.max(0,(D1-d)/(D1-D0)))
export const flight2=d=>L+(M-L)*Math.min(1,Math.max(0,(d-D0)/(D1-D0)))
// 船形の腰掛け。中心線u=6.75、外縁の半幅を写真E・B・Fの測点で合わせた。
const HULL=[[10.2,1.42],[11,1.86],[12,2.13],[13,2.28],[14,2.37],[15,2.42],[16,2.41],[17,2.28],[18,1.98],[19,1.56],[20,1.06],[20.8,.6],[21.3,.27],[21.55,0]]
export function hull(d){
 if(d<HULL[0][0]||d>21.55)return 0
 let i=1;while(HULL[i][0]<d)i++
 const [a,p]=HULL[i-1],[b,q]=HULL[i],t=(d-a)/(b-a)
 return p+(q-p)*t
}
export const AXIS=6.75,SEAT=.44,STERN=10.2,BOW=21.55,MAST=[6.68,17.87]
// 卓と腰掛け。写真Eの逆投影と6月以降の写真で共通する配置。
export const tables=[[5.47,16.27],[8,13.95],[7.52,17.4],[7.1,12.35]]
export const stools=[[6.11,15.96],[5.4,15.45],[7.2,18.2],[7.3,16.6],[5.78,13.62],[7.45,13.45],[7.42,14.45],[6.5,12],[7.5,12.95],[6.55,12.75]]
// 帆の下端の綱を床へ留めた位置。写真Eで(6.72,13.72)、写真Aで(6.48,13.62)。
export const tie=[6.6,13.67]
// 什器の平面 [u0,d0,u1,d1]。表示と通行で同じ値を使う。
export const blocks={
 隔壁:[5.66,2.1,5.78,8.55],
 受付台:[8.41,2.1,9.16,6.25],受付台奥:[8.41,5.55,11.07,6.25],事務側:[9.16,2.1,10.66,5.55],
 柱:[11.62,12.48,11.96,12.72],
 棚柱奥:[2.06,13.35,2.24,13.53],棚柱手前:[2.06,4.72,2.24,4.9],
 台一:[1.62,11.65,2.18,12.78],台二:[1.6,8,2.16,9.1],会計台:[1.55,3.7,2.16,4.55],
 投影台一:[.1,9.1,.6,11.5],投影台二:[.1,5.55,.6,7.7],木琴:[1.36,5.75,2.04,7.55],
 物販長台左:[.1,.1,2.75,.5],物販長台右:[.1,.1,.5,3.2],物販棚:[.1,3.42,.46,4.12],
 芝台:[.1,14.28,.95,14.92],街の台:[.1,14.98,1.12,16.52],
 海の卓:[.1,17.18,.98,18.34],数の卓:[.45,19.2,1.1,19.86],健康の卓:[.5,20.5,1.22,21.18],船の台:[.1,21.45,1.2,22.5],
 枠柱一:[2.0,16.92,2.2,17.12],枠柱二:[2.0,20.25,2.2,20.45],
 椅子:[10.72,15.95,11.5,16.75],黒卓:[11.12,15.05,11.62,15.8],敷物:[10.3,17.35,11.5,19.15],発光帯:[10.35,21.75,11.95,22.92]
}
export const disc=[10.95,13.78,.84]
export const ropes=[[[5.72,8.72],[5.55,9.95]]]
// 入口の敷居の右寄りに立つ「1階のメイン展示へ／2階シアターへ」の札。左側の約1.1mを通る。
export const guide=[7.72,.3]
// 2階映像室。スクリーンは u=0 側。席は5人5列。
export const HALL2=[9.36,4.6,11.9,5.98],THEATRE=[.12,.12,9.2,5.98],DOOR2=[4.78,5.72]
export const seats=[]
for(let r=0;r<5;r++)for(let k=0;k<5;k++)seats.push([3.75+r*.98,1.06+k*.7+(r%2)*.05])
const solid=Object.values(blocks)
const box=(u,d,[a,b,c,e],r)=>u>a-r&&u<c+r&&d>b-r&&d<e+r&&Math.hypot(u-Math.max(a,Math.min(c,u)),d-Math.max(b,Math.min(e,d)))<r
function segment(u,d,[a,b],[c,e]){
 const x=c-a,z=e-b,t=Math.max(0,Math.min(1,((u-a)*x+(d-b)*z)/(x*x+z*z)))
 return Math.hypot(u-a-t*x,d-b-t*z)
}
// 開いた扉の内側だけを通す。扉の間の柱と左右の戸板は通さない。
const lane=u=>u>3.56&&u<5.29||u>6.17&&u<7.9
function lower(u,d,outside){
 if(d<2.35){
  if(d<0)return lane(u)?.073+(outside-.073)*Math.min(1,-d/.5):undefined
  if(box(u,d,[guide[0]-.33,guide[1]-.03,guide[0]+.33,guide[1]+.03],.16))return false
  if(lane(u))return .073+(F-.073)*Math.min(1,d/2.1)
  if(u<.3||u>2.92||d<.3)return false
 }
 if(u<.3||u>11.76||d>22.6)return false
 if(d>13.6&&u<.42||d>5.2&&d<12.4&&u>11.76||d>12&&u>11.62||d>22.52&&u>5)return false
 for(const b of solid)if(box(u,d,b,.16))return false
 if(Math.hypot(u-disc[0],d-disc[1])<disc[2]+.15)return false
 for(const [a,b] of ropes)if(segment(u,d,a,b)<.17)return false
 // 帆の下端は床から1.2～1.7mで目の高さより低い。布と下端の綱を横切らせず、左右に分けて歩かせる。
 if(segment(u,d,[6.68,14.42],[6.68,21.5])<.16||segment(u,d,tie,[6.68,14.42])<.14)return false
 if(d>STERN-.16&&d<BOW+.16){
  const h=hull(Math.max(STERN,Math.min(BOW,d))),off=Math.abs(u-AXIS)
  if(off<h+.14&&off>h-SEAT-.14)return false
  if(d>20.1&&off<h+.16)return false
  if(off<h){
   if(Math.hypot(u-MAST[0],d-MAST[1])<.34)return false
   for(const [a,b] of tables)if(Math.hypot(u-a,d-b)<.47)return false
   for(const [a,b] of stools)if(Math.hypot(u-a,d-b)<.31)return false
  }
 }
 return u<EDGE&&(d>2.35||u<2.92)||d<2.35?P:F
}
function upper(u,d){
 const [a,b,c,e]=HALL2
 if(u>a+.2&&u<c-.18&&d>=b&&d<e-.18){
  // 一続きの吹抜けへ落ちないよう、上り口以外の手すりを残す。
  if(d<b+.2&&u>10.46)return false
  return M
 }
 if(u<=a+.2&&u>THEATRE[2]-.2&&d>DOOR2[0]+.17&&d<DOOR2[1]-.17)return M
 if(u>.5&&u<=THEATRE[2]-.2&&d>.32&&d<THEATRE[3]-.2){
  if(u<1.95&&d<1.05)return false
  for(const [x,z] of seats)if(Math.hypot(u-x,d-z)<.36)return false
  return M
 }
 return false
}
// 目の高さから階を選ぶ。範囲外はundefined、障害物はfalse。
export function level(u,d,eye,outside=0){
 if(u<-.05||u>12.1||d<-.5||d>23)return undefined
 const y=eye-1.67
 if(u>9.36&&d<D1&&d>0){
  if(u>11.74||u<9.56||d<.28)return false
  let h=false
  if(d<=D0-.02)h=L
  else if(u>10.84)h=flight(d)
  else if(u<10.46)h=flight2(d)
  return h!==false&&Math.abs(h-y)<.62?h:false
 }
 if(y>2.7)return u<0||d<0||d>12?undefined:upper(u,d)
 if(u<0)return undefined
 return lower(u,d,outside)
}
