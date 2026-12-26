// EARTH TABLE～未来食堂～ E棟の寸法と通行。
// u は正面に沿って南→北、d は正面から外向き、店内は扉の中心から見て左(南)が負の s と、硝子から奥へ測る v。単位m。
// 区画は協会の営業参加募集資料10頁の E-101〜E-106（間口7.2m・客席9.0m・厨房5.4m）を、測量モデルの外壁と六つの扉へ合わせた。
const OX=-61.922,OZ=-67.728,DX=-.30770168,DZ=-.95148288
export const POSE=[OX,OZ,DX,DZ]
export const FLOOR=.03,CEIL=3,GLASS=6.8,FRONT=6.82
export const toWorld=(u,d)=>[OX+DX*u-DZ*d,OZ+DZ*u+DX*d]
export const toLocal=(x,z)=>{x-=OX;z-=OZ;return [DX*x+DZ*z,DX*z-DZ*x]}
// 扉の中心、扉の幅、左右の内壁(s)。南端のテオと北端の f fields は側面も硝子。
export const SHOPS=[
 {id:'theo',c:-18.189,w:1.812,l:-3.83,r:3.62},
 {id:'nichirei',c:-10.8155,w:1.811,l:-3.62,r:3.56},
 {id:'ramen',c:-3.5615,w:1.811,l:-3.56,r:3.55},
 {id:'sweets',c:3.673,w:1.812,l:-3.55,r:3.55},
 {id:'noguchi',c:10.9075,w:1.811,l:-3.55,r:3.52},
 {id:'ffields',c:18.0795,w:1.811,l:-3.52,r:3.94}
]
export const LINES=[-14.505,-7.19,.055,7.29,14.49]
// 店ごとの通れない範囲。[s0,s1,v0,v1]、または {o:[s,v],r} の円。
export const KEEP={
 // 既定は客席の奥の線より先(厨房)を全て閉じる。
 theo:{deep:8.95,list:[
  {o:[-.2,3.75],r:[1.54,.72]},[1.24,1.66,3.55,3.95],[.35,3.62,6.05,9.2],[-3.83,.35,8.35,9.2],
  {o:[-2.9,2],r:.43},{o:[-2.9,4.35],r:.43},{o:[-2.9,6.7],r:.43},
  [3.0,3.62,0,.62],...[1.4,2.6,3.75,4.95,6.1,7.3].map(v=>({o:[-2.9,v],r:.24}))]},
 nichirei:{deep:8.1,list:[[3.32,3.56,1.2,7.7]]},
 ramen:{deep:8.75,list:[[-3.56,-.98,1.3,8.75],[1.0,3.55,1.3,8.75]]},
 sweets:{deep:9.05,list:[
  [-3.55,-2.72,.16,2.36],[-3.55,-.92,3.55,9.05],
  [2.95,3.55,.55,1.72],[3.2,3.55,1.72,9.05],[1.3,2.62,8.55,9.05],{o:[1.62,1.42],r:.34},{o:[2.12,1.5],r:.38},
  {o:[.3,2.25],r:[.5,.62]},{o:[2.1,3.25],r:[.68,.78]},{o:[.75,4.7],r:[.6,.72]},{o:[2.25,5.75],r:[.62,.74]},{o:[.95,7.15],r:[.7,.72]}]},
 // 椅子の背から奥はすべて閉じる。木枠の建具は左端だけが通り道。
 noguchi:{deep:4.32,list:[[-2.28,3.52,2.64,2.76],[-2.78,-1.98,.28,.74],[2.0,3.52,.9,2.76]]},
 ffields:{deep:8.62,list:[
  [-3.52,-1.05,0,1.0],[-3.52,-2.52,1.0,7.0],[-.5,.5,2.7,4.4],{o:[0,4.9],r:.68},[-.46,.46,5.2,7.65],
  ...[3.1,3.72,5.75,6.35,6.95].flatMap(v=>[{o:[-.8,v],r:.2},{o:[.8,v],r:.2}]),
  ...[1.7,3.55,5.4,7.25].flatMap(v=>[{o:[2.85,v],r:.37},{o:[2.85,v-.62],r:.22},{o:[2.85,v+.62],r:.22}]),[3.45,3.94,.05,.6]]}
}
// 前庭。傘の柱、卓、腰掛け。[中心u,中心d]。測量済みの立木を避け、庇の先と木立の間に並べる。
export const UMBRELLAS=[[16.6,12.35],[12,12.35],[7.4,12.35],[2.8,12.35],[-1.8,12.35],[-5.9,12.1]]
// 北端の傘の下は舗装のまま(実写02_005)。その南から床板が続く(実写02_018)。
export const DECK=[-7.85,14.3,10.35,14.25]
export const TABLES=UMBRELLAS.flatMap(([u,d],i)=>i===5?[[u,d-.95],[u,d+.9]]:[[u,d-1.05],[u,d+1.05]])
export const TABLE=[1.8,.8],BENCH=[1.32,.42,.76]
const GAP=.2
const zones=TABLES.flatMap(([u,d])=>[[u-TABLE[0]/2,u+TABLE[0]/2,d-TABLE[1]/2,d+TABLE[1]/2],
 [u-BENCH[0]/2,u+BENCH[0]/2,d-BENCH[2]-BENCH[1]/2,d-BENCH[2]+BENCH[1]/2],[u-BENCH[0]/2,u+BENCH[0]/2,d+BENCH[2]-BENCH[1]/2,d+BENCH[2]+BENCH[1]/2]])
export function yard(u,d){
 if(u<-9||u>20||d<10||d>15)return false
 for(const [a,b,e,f] of zones)if(u>a-GAP&&u<b+GAP&&d>e-GAP&&d<f+GAP)return true
 for(const [a,b] of UMBRELLAS)if((u-a)**2+(d-b)**2<.09)return true
 return false
}
export const shopAt=u=>{let i=0;while(i<LINES.length&&u>LINES[i])i++;return i}
export function taken(id,s,v){
 for(const q of KEEP[id].list){
  if(q.o){const r=q.r.length?q.r:[q.r,q.r];if(((s-q.o[0])/(r[0]+GAP))**2+((v-q.o[1])/(r[1]+GAP))**2<1)return true}
  else if(s>q[0]-GAP&&s<q[1]+GAP&&v>q[2]-GAP&&v<q[3]+GAP)return true
 }
 return false
}
// 数値は床の世界Y、false は壁・客席・厨房、undefined はこの施設が決めない範囲。
export function floor(x,z,eye=1.7){
 if(x<-80||x>-38||z<-96||z>-40||!(eye<4.2)||eye<0)return undefined
 const [u,d]=toLocal(x,z)
 if(u<-22.2||u>22.2||d<-8.3||d>15)return undefined
 if(d>8.05)return yard(u,d)?false:undefined
 const shop=SHOPS[shopAt(u)],s=u-shop.c,v=GLASS-d,half=shop.w/2
 if(v<.22){
  // 開いた扉葉は外へ直角に立つ。葉の間だけを一般口として通す。
  if(Math.abs(s)<half-.28)return v<0?FLOOR*Math.max(0,Math.min(1,(8.05-d)/1.05)):FLOOR
  if(Math.abs(s)<half+.26&&d<7.98)return false
  return d<7.0?false:undefined
 }
 if(s<shop.l+GAP||s>shop.r-GAP||v>KEEP[shop.id].deep-GAP)return false
 // 間仕切りの小口の柱型は壁より張り出す。
 if(v<.72&&(s<shop.l+.36||s>shop.r-.36))return false
 return taken(shop.id,s,v)?false:FLOOR
}
