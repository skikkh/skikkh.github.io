import {look} from './chuo-build.js'
import {flange,pierced} from './chuo-parts.js'
import {doorX} from './chuo-trip.js'

// 客室の内装。寸法は第1編成の車内写真を消失点と扉の間隔で割り戻したもの。
const chrome=0xcfd2d4,black=0x15171a,lining=0xcfcdc9,half=Math.PI/2
export const seat={leaf:[.377,1.04,1.233],wide:[1.44,.745,1.39],small:[.663,.745,1.39]}
// 荷棚の上から天井へ続く斜めの面。u は車内から見て右、v は斜面の上向き、off は手前。
const incline=Math.atan2(.235,.35)
export function slant(x,s,u,v=0,off=0){
 const c=Math.cos(incline),d=Math.sin(incline)
 return [x-s*u,2.015+v*c-off*d,s*(1.0975-v*d-off*c)]
}
export const slantTurn=s=>[s>0?Math.PI:0,incline]
export function cabinFinish(){
 const wide=pierced(3.2,0,1.85,[[0,1.39,1.474,.779,.10]]),small=pierced(1.6,0,1.85,[[0,1.39,.697,.779,.09]])
 const trim=flange(1.516,.821,.112,.027,.018),trimSmall=flange(.739,.821,.105,.027,.018)
 const seal=flange(1.462,.767,.092,.014,.085,0),sealSmall=flange(.685,.767,.086,.014,.085,0)
 const plate=pierced(.646,.012,1.862,[[0,1.233,.389,1.052,.098]],.036)
 const inner=pierced(.646,.012,1.862,[[0,1.233,.389,1.052,.098]])
 const rubber=flange(.401,1.064,.103,.013,.052)
 // 天井。中央の送風口（溝の奥行きは描画側で表す）、両脇の金属板、吊手棒の内側の照明帯、外側の細かな通気孔。
 function ceiling(b,x0,x1,arms){
   const {box,sheet,bar}=b,l=x1-x0,m=(x0+x1)/2
   sheet(m,2.196,0,l,.356,0x56595c,look(42,21),0,half)
   for(const s of [-1,1]){
     sheet(m,2.196,s*.326,l,.296,0x777a7e,look(127,1,56,255),0,half)
     box(m,2.192,s*.178,l,.010,.008,0x35383b,'半艶');box(m,2.192,s*.479,l,.014,.010,0x2a2c2e,'半艶')
     let prev=x0
     for(const x of [...arms,x1]){
       const a=prev+.03,c=x-.03
       box((a+c)/2,2.176,s*.535,c-a,.016,.074,0xf8fffc,'灯')
       prev=x
     }
     for(const k of [-1,1])box(m,2.180,s*(.535+k*.043),l,.028,.008,0x8d9194,'梨地')
     sheet(m,2.190,s*.80,l,.42,0x393c40,look(30),0,half)
     box(m,2.186,s*.735,l,.006,.052,0x2b2d30,look(40,10,17,150,0))
     // 通気口は車幅方向に長く、左右で半周期ずれる。
     for(let x=s>0?-7.9:-6.78;x<x1-.2;x+=2.25){
       box(x,2.193,s*.326,.105,.006,.24,0x7f8286,'梨地');box(x,2.190,s*.326,.050,.004,.118,0x1b1d1f,look(46,3,3,7,0))
       for(const t of [-1,1])bar([x,2.189,s*.326+t*.108],[x,2.187,s*.326+t*.108],.008,0x5a5d60,'金属')
     }
     const [,y,z]=slant(0,s,0),[a,t]=slantTurn(s)
     sheet(m,y,z,l,.424,0x3b3d3f,look(27,1,56,255),a,t)
     box(m,1.842,s*1.255,l,.012,.10,0x3b3d3f,'半艶')
     for(const x of arms){
       // 棒を抱える白い腕と座
       box(x,2.150,s*.622,.034,.075,.155,0xe6e6e3,look(28));box(x,2.183,s*.585,.075,.014,.26,0xe6e6e3,look(28))
       bar([x-.028,2.10,s*.65],[x+.028,2.10,s*.65],.046,0xdcdcd9,look(28))
     }
   }
 }
 function floor(b,x0,x1){
   b.sheet((x0+x1)/2,0,0,x1-x0,2.62,0x676467,look(31,9,0,0,0),0,-half)
   // 乗降口は下の敷居と同じ幅だけ空け、左右の壁際にだけ幅木を残す。
   function skirting(a,d){
     for(const s of [-1,1])b.box((a+d)/2,.047,s*1.297,d-a,.094,.014,0x7f8386,'梨地')
   }
   let start=x0
   for(const x of doorX){
     skirting(start,x-.65)
     start=x+.65
   }
   skirting(start,x1)
 }
 // 窓の入る腰板。外板との間に黒いゴムと金属枠の段を見せる。
 function window(b,panes,x,s,big){
   const a=s>0?Math.PI:0,[w,h,y]=big?seat.wide:seat.small
   b.detail(big?wide:small,look(33),x,0,s*1.302,lining,a)
   b.detail(big?trim:trimSmall,'梨地',x,y,s*1.296,0xb4b7b9,a)
   b.detail(big?seal:sealSmall,look(48),x,y,s*1.35,black,a)
   panes.box(x,y,s*1.385,w+.004,h+.004,.006,0x4c5f5c,look(16,0,0,0,0,'側窓'))
 }
 // 扉の1枚。x は戸の中心。外側は塗り分け、内側は白。2枚の間に黒いゴムと窓の二重の縁。
 function leaf(ext,inn,panes,x,s,t,tint){
   const a=s>0?Math.PI:0,[w,h,y]=seat.leaf
   for(const g of [ext,inn,panes])g.move(t<0?1:2)
   ext.detail(plate,look(22),x,0,s*1.357,tint,a)
   inn.detail(inner,look(33,20),x,0,s*1.336,0xcfcdc9,a)
   ext.detail(rubber,look(46),x,y,s*1.356,black,a)
   panes.box(x,y,s*1.359,w+.018,h+.018,.006,0x4c5f5c,look(16,0,0,0,0,'側窓'))
   inn.box(x-t*.3185,.94,s*1.357,.013,1.85,.046,black,look(56))
   inn.box(x,.045,s*1.332,.640,.062,.008,chrome,'金属')
   // 楕円の手掛けと下端の小把手
   inn.bar([x+t*.235,.33,s*1.337],[x+t*.235,.33,s*1.331],.050,0x9b9ea1,'金属')
   inn.box(x+t*.235,.33,s*1.3315,.030,.115,.006,0x7f8285,look(130))
   for(const k of [-1,1])inn.bar([x+t*.235,.33+k*.057,s*1.332],[x+t*.235,.33+k*.057,s*1.3305],.03,0x7f8285,'金属')
   ext.box(x-t*.265,.11,s*1.381,.014,.12,.010,0xd8dadb,'金属')
   for(const k of [-1,1])inn.bar([x+.29*k,.045,s*1.329],[x+.29*k,.045,s*1.327],.008,0x6d7073,'金属')
   for(const g of [ext,inn,panes])g.move(0)
 }
 // 扉まわり。鴨居の2画面、音声孔、防犯カメラ、縦の掴み棒、足元の色帯と敷居。
 function doorway(b,px,s){
   const {box,bar}=b,turn=-s*incline
   const put=(u,v,off,w,h,d,c,type)=>{const [x,y,z]=slant(px,s,u,v,off);box(x,y,z,w,h,d,c,type,0,turn)}
   put(0,.0,.008,1.46,.425,.016,0x383b3f,look(24))
   for(const u of [-.42,.10])put(u,.02,.022,.508,.306,.014,0x0b0c0e,look(12))
   put(.48,.02,.018,.10,.11,.004,0x33363a,look(40,10,14,120,0))
   put(.49,-.13,.018,.12,.09,.004,0x5c5f63,'半艶');for(const k of [-1,1])put(.49+k*.05,-.13,.021,.007,.007,.003,chrome,'金属')
   box(px,1.856,s*1.232,1.44,.016,.16,chrome,'金属');box(px,1.846,s*1.30,1.33,.03,.05,0x2a2d30,'半艶')
   for(const k of [-1,1]){
     box(px+k*.683,.925,s*1.300,.052,1.85,.014,0xc3c6c8,look(136,14))
     box(px+k*.655,.925,s*1.322,.012,1.85,.040,0x2b2e31,look(50))
     const u=px+k*.745,z=s*1.222
     bar([u,.70,z],[u,1.44,z],.030,chrome,'鏡面')
     for(const y of [.72,1.07,1.42])bar([u,y,z],[u,y,s*1.302],.020,chrome,'金属')
   }
   box(px,.0025,s*1.045,1.30,.005,.33,0x00955a,look(44,0,0,0,1))
   box(px,.0030,s*1.253,1.30,.006,.085,0xf3b81d,look(44,0,0,0,1))
   box(px,-.004,s*1.348,1.30,.016,.105,0x9fa2a4,look(134,3,2,4,2))
 }
 return {ceiling,floor,window,leaf,doorway}
}
