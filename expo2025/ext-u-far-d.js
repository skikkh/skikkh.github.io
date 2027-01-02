// 分担D: 離れて見る形に残っていた写真面（53-0 の屋根と上の箱、52-3 の屋根と外階段、52-4 の西側の漏れ）。
// 形は元の立体のまま。色はどれも、その面に張ってあった写真の平均（画素÷255）か、並ぶ既存部品の値。新しい色は作っていない。
import {skin} from './ext-common-u-skin.js'
const pt=color=>({kind:skin.paint,color})
const flat=(l,b,r,t,color)=>[l,b,r,t,pt(color)]
const white=[.66,.665,.66] // 区域Uの白い屋根と同じ値
// ---- 53-0 いのちの未来（屋根と、屋根の上の箱だけ。下の水の膜は light.js の担当なので hi<11.95 と下端<11.7 の壁は返さない）
const deck53=[.605,.67,.70],yard53=[.39,.45,.49],rim53=[.42,.475,.515],drum53=[.245,.32,.375],box53=[.33,.40,.455]
const gap=c=>c.map(x=>x*.72) // 板の継ぎ目と羽板の陰
const inDrum=(u,v)=>Math.hypot(u+3.3,v+4.2)<8
export const top53=({y,u,v})=>{
 if(y<11.4)return null
 if(y<11.8)return pt([.333,.392,.435])                                   // 傾いた縁。平均(85,100,111)
 if(y<12)return {kind:skin.seam,color:deck53,a:.9,center:0,rects:[[4.4,-12.6,18.6,4.6,{kind:skin.seam,color:yard53,a:1.2}]]} // 平らな屋根。機械の間は暗い。割りは推定
 if(inDrum(u,v))return y>16.65?{kind:skin.seam,color:[.478,.54,.58],a:2.6}:pt(rim53) // 円い塔の頂と、縁の輪
 if(u>7.4&&u<11&&v>-4.4&&v<-.1&&y>15.3&&y<15.5||u>8.7&&u<11.6&&v>-6.6&&v<-4.1&&y>13.5&&y<13.7)return pt(white) // 白い頂の小さな箱2つ。平均(231,239,244)と(208,218,223)
 if(y>15.9&&y<16.1&&u>6.3&&v<0)return pt([.49,.55,.59])                  // 平均(125,140,150)
 if(y>15.5)return pt(rim53)
 if(v>5&&u<8&&y>14.4&&y<14.85)return pt(white)                           // 白い箱。平均(250,255,253)
 if(u>9.2&&u<14.1&&v>.6&&v<4.8||u>16&&u<20.4&&v>-6.1&&v<-1.1)return {kind:skin.slat,color:v>0?[.314,.38,.424]:[.392,.44,.482],a:.45,b:.8,c:.03} // 写真に羽板の柄がある2つ
 if(y>14.2&&y<14.8&&v<-7.7)return {kind:skin.panel,color:[.533,.592,.631],a:1.7,b:1.9,c:.03}
 return {kind:skin.panel,color:[.35,.41,.455],a:1.5,b:1.5,c:.03}         // ほかの箱の頂。平均(80〜91,97〜107,108〜117)
}
export const wall53=({hi,tall,u,v,area,span})=>{
 if(hi<11.95||hi-tall<11.7)return null
 if(area<.05)return pt(box53)
 if(inDrum(u,v))return {...pt(drum53),cut:[16.3,pt(rim53)]}              // 塔。縦の継ぎ目は約2.6mごとの面の折れ目がそのまま見える
 const c=u>7.5&&u<11.7&&v>-5.2&&v<.9?[.45,.505,.54]:box53
 // 機械の箱。板の割り、足もとの陰、上の縁
 return {kind:skin.panel,color:c,a:1.5,b:hi>14?1.4:9,c:.025,o:[0,11.9],rects:[flat(-60,11.9,90,12.05,gap(c)),flat(-60,hi-.12,90,hi+.05,rim53)]}
}
// ---- 52-3 オーストリア館（壁は ext-h-austria.js が張り替え済み。b軸19.35より先の外階段と、屋根だけ）
const roof52=[.498,.349,.361],step52=[.318,.173,.188]
const rail52=({area,v,hi,tall,u})=>{
 if(v<19.4)return null
 if(area<.02||hi<3.5&&u<16.5&&v<20.7)return pt(step52)                   // 小片と、足もとの暗い赤茶の壁(75,37,36)
 if(tall<.45)return pt(step52)                                           // 段の鼻と踊り場の小口
 return {kind:skin.glass,color:[.515,.54,.605],a:1,b:9,c:.035}           // 手すりの板。大きい面45枚の平均は約(131,138,155)。縦桟は写真で約1mおき
}
// ---- 52-4 クウェート館の箱のうち、ext-g-box-far.js の範囲（重心 X94以上）から外れた西側の三角形。値はその部品と同じ
const wave52={kind:skin.wave,color:[.57,.558,.535],a:.2},upper52={kind:skin.seam,color:[.655,.667,.69],a:.82},pale52={kind:skin.seam,color:[.80,.81,.80],a:.9}
const west52=(u,v)=>97+u*Math.cos(18*Math.PI/180)-v*Math.sin(18*Math.PI/180)<94
export const rowsD=[
 {g:'53',far:1,ven:77,x:23.5,z:54.5,a:-18,u:[-23,28],v:[-22,22],half:[23,19],all:wall53,up:top53},
 {g:'52',far:1,ven:63,x:159.7,z:88,a:47.66,u:[-1,28],v:[-1,32],half:[1,32],all:rail52,
  up:({y,v,n})=>{
   if(n[1]<0)return v>19.4?pt(step52):null
   if(v>19.4&&y<9.8)return {kind:skin.panel,color:step52,a:1.2,b:.3,c:.012}       // 踊り場と段。平均(81,44,48)
   if(y<9.8)return null
   if(y>12)return {kind:skin.seam,color:[.45,.325,.345],a:.9}                    // 階段室の頂。平均(115,83,88)
   if(y>10.6)return pt([.514,.384,.408])                                        // 笠木。平均(131,98,104)
   return {kind:skin.seam,color:roof52,a:.9}                                    // 主な屋根。平均(127,89,92)。継ぎ目の間隔は推定
  }},
 {g:'52',far:1,ven:65,x:97,z:33.6,a:18,u:[-17,17],v:[-45,45],half:[13,40],
  w:({u,v,area})=>area>15&&west52(u,v)?{...wave52,cut:[7.1,upper52]}:null,
  up:({u,v,n})=>n[1]>.3&&west52(u,v)?pale52:null},
]
