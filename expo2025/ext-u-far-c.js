// 離れて見る形（2-…）の屋根と壁。分担C: 5-2 トルコ館、3-0 リングサイドマーケットプレイス西、13-0 マレーシア館、19-5 コモンズA、19-4 休憩所4。
// 色は、近くの既存部品の値か、元の写真面の中央値（画素÷255）だけを使う。影や夕日の色は写さない。
import {skin} from './ext-common-u-skin.js'
// 白い折板。ext-d-skins.js がトルコ館とマーケットプレイス西の近くの屋根に使う値 ribs(white,.45)。
const white=[.70,.715,.72],cap=[.76,.775,.78]
const pt=color=>({kind:skin.paint,color})
const far=f=>i=>i.near?null:f(i) // 近くの形は各区域の部品が受け持つ
// 上向きの面は center を付けると、切り込みの座標が棟の u,v（m）になる
const flat=(l,b,r,t,spec)=>[l,b,r,t,spec]

// マーケットプレイス西。壁の色と波の間隔は ext-ring-markets.js の黒い縦波（西の棟の灰茶、間隔.125）を線形へ直した値。
// 元の写真の青灰色は空の映り込みと、同じ部品の注釈にある。
const black=[0.320,0.315,0.305],ribWall={kind:skin.wave,color:black,a:.125}
const coping3=pt([.60,.645,.665]),fascia3=pt([.636,.68,.695]),inner3={kind:skin.panel,color:[.55,.597,.62],a:1.82,b:2,c:.008}
// 店先。元の写真は明るい所と暗い所が斜めに混じり、割り付けは読めない。硝子の割りは推定。
const shop3={kind:skin.glass,color:[.21,.216,.226],a:1.82,b:1.8,c:.06}

// マレーシア館の屋上庭園。範囲は元の写真面から読んだ。
const deck={kind:skin.wood,color:[.694,.69,.667],a:.15},yard={kind:skin.concrete,color:[.52,.55,.55],a:3,b:3}
const soil={kind:skin.ivy,color:[.36,.41,.33],a:.09,b:.7},path={kind:skin.plaster,color:[.746,.73,.667],a:.01}
const lid={kind:skin.membrane,color:white,a:2}
const roof13={kind:skin.membrane,color:white,a:2.4,center:0,rects:[flat(-20.5,-8.3,-18.3,2.9,{kind:skin.panel,color:[.19,.225,.255],a:2.2,b:1.1,c:.04})]}
const garden13={...deck,center:0,rects:[
 flat(-8.7,-15.6,17.2,-7.7,yard),flat(17.2,-15.6,19.4,-10.2,yard),flat(19.4,-15.6,21.5,-12.5,yard),
 flat(16.6,-7,20.1,-4.8,path),flat(20.1,-7.7,22.2,-4.8,path),flat(20.1,-4.8,21.7,1.3,path),flat(21.4,1.3,22.6,5,path),flat(20.3,5,21.4,11.7,path),flat(16.7,10.7,20.3,12.1,path),
 flat(16.5,-1,19.9,8.1,deck),flat(16.5,-15.6,25.5,14,soil)]}
// 楕円の植え込み（中央に白い天蓋、奥に硝子）と、西の細長い植え込み
const planter13={...soil,center:0,rects:[flat(3.2,-7.3,7.9,-5.9,{kind:skin.glass,color:[.45,.49,.51],a:1.55,b:1.4,c:.05}),
 flat(3.4,-4.9,8.2,-4.1,lid),flat(2.2,-4.1,9.4,-1.9,lid),flat(3.4,-1.9,8.2,-.9,lid)]}
const wall13=far(({tall,y,area})=>tall>4&&y>10.5&&area>3?{kind:skin.panel,color:[.235,.30,.354],a:.91,b:4.3,c:.01}:null)

export const rowsC=[
 // 5-2 トルコ館の屋根。山は短手へ走り、中央に棟の包み（元の写真面）。壁は turkeyFar が済み。
 {g:'5',far:1,ven:10,x:13,z:-277,a:6,u:[-8.6,6.1],v:[-18.8,19.5],half:[9,20],
  up:far(({y,n})=>n[1]<0?null:y>7.2&&y<8.2?{kind:skin.seam,color:white,a:.45,center:90,rects:[flat(-19,.75,19,1.25,pt(cap))]}:y>2.2&&y<2.8?pt([.60,.625,.635]):null)},
 // 3-0 マーケットプレイス西。屋根2枚、縁、庇、段々の南の壁と店先、妻壁、北の笠木の内側。東端の階段（u>62.6）は触らない。
 {g:'3',far:1,ven:121,x:0,z:-350,a:16.6,u:[-125,62.6],v:[-32,32],half:[72,18],
  up:far(({y,n})=>n[1]<0?null:y>9.3&&y<11.2?{kind:skin.seam,color:white,a:.45,center:0}:y>=11.2||y>8.6?coping3:y>3.8&&y<4.8?{kind:skin.panel,color:[.42,.45,.47],a:8.9,b:4,c:.03,center:0}:null),
  s:far(({y,hi,tall})=>tall<.9?(y>10.5?coping3:y>3.8?fascia3:null):hi<4.3?(tall>2?shop3:null):ribWall),
  e:far(({y,tall,area})=>tall<.9?(y>10.5?coping3:null):area>3?ribWall:null),
  n:far(({y,tall})=>tall>4?ribWall:y>9.8?inner3:null),
  w:far(({y,tall})=>tall>4?ribWall:y>9.8?inner3:null)},
 // 13-0 マレーシア館。屋上の板床と庭、植え込み、塔屋の屋根と黒い壁。竹の帯と細い鉄骨は触らない。
 {g:'13',far:1,ven:44,x:219,z:-128.5,a:5,u:[-26,26],v:[-16,16],half:[27,17],
  up:far(({y,n,u})=>n[1]<.98?null:y>10.6&&y<10.67?garden13:y>10.88&&y<10.94&&u>-17&&u<15?planter13:y>14.86&&y<14.92?roof13:null),
  s:wall13,n:wall13,e:wall13,w:wall13},
 // 19-5 コモンズAの屋根。山は短手（v）へ走り、中央に棟の包み。壁は commonsASlate が済み。
 {g:'19',far:1,ven:45,x:139.5,z:-125,a:5,u:[-39,39],v:[-27,26],half:[40,27],
  up:far(({y,n})=>n[1]<0?null:y>7.2&&y<7.8?{kind:skin.seam,color:white,a:.45,center:0,rects:[flat(-40,-.7,40,-.15,pt(cap))]}:null)},
 // 19-4 休憩所4の平らな屋根。元の写真に継ぎ目は写らない。塗りの粒だけを付ける。
 {g:'19',far:1,ven:0,x:88.5,z:-124,a:0,u:[-8,8],v:[-14,14],half:[14,14],
  up:far(({y,n})=>n[1]>.98&&y>2.65&&y<2.76?{kind:skin.plaster,color:[.40,.44,.445],a:.012,center:0}:null)}
]
