// U04 分担B: 中央南西の離れて見る形（29-1、30-6、36-0）。色は元の写真面の平均（画素の値÷255）を基準にし、写真の影やむらは写さない。
// 既に別の部品が張り替えた面は範囲から外す: 29-1の屋上の床と機械（techDeck）、32-3の布と黒い壁と屋根（indiaPetals）、36-0の煉瓦（uzbekBrick）、36-2の図柄（serbiaTop）と裏の壁（C06）。
import {skin} from './ext-common-u-skin.js'
const glass=(l,b,r,t,a,b2)=>[l,b,r,t,{kind:skin.glass,color:[.20,.25,.30],a,b:b2,c:.05}]

// 29-1 TECH WORLD（テックワールド）。段の踏み面の平均(70,85,98)、立ち上がりの平均(91,105,114)、東の壁の平均(90,104,114)、西の壁の平均(100,115,124)。
// 段は高さ約0.6mごと。板の幅2.4m、足元の開口の桟と高さは推定。
const techTread={kind:skin.panel,color:[.275,.333,.384],a:2.4,b:.62,c:.006}
const techRise={kind:skin.panel,color:[.357,.412,.447],a:2.4,b:.61,c:.008}
const techEast={kind:skin.panel,color:[.353,.408,.447],a:2.4,b:1.22,c:.008}
const techWest={kind:skin.panel,color:[.392,.451,.486],a:2.4,b:1.22,c:.008}
const techUnder={kind:skin.paint,color:[.24,.29,.33]}
// 屋上は techDeck が高さ17.3mより上を描く。
const techDone=({u,v,y})=>y>17.3&&u>-12.1&&u<9.6&&v>-14.9&&v<7.1
const techFace=(spec,rects)=>f=>techDone(f)?null:rects&&f.y<4?{...spec,rects}:spec

// 36-0 ウズベキスタン館の上の階。床の平均(133,132,128)、大きい箱の天端(102,108,109)、小さい箱の天端(138,141,144)、小さい箱の壁(143,118,92)。
// 大きい箱の木の壁は、手前の柱と一緒に平均した値(153,111,77)から。床の60cmの目地、羽目板の幅12cm、天端の割りは推定。
const uzBig=({u,v})=>u>-2.3&&u<6.1&&v>-5&&v<3.4
const uzSmall=({u,v})=>u>13.5&&u<17.7&&v>8.4&&v<12.6
// 箱の壁だけを拾う（細い柱と格子屋根の材は外す）。
const wide=P=>Math.max(...P.map((a,k)=>Math.hypot(a[0]-P[(k+1)%3][0],a[2]-P[(k+1)%3][2])))
const uzWall=f=>f.hi>9.6||f.y<4.7||wide(f.P)<1.2||f.area<2.5?null:uzBig(f)?{kind:skin.slat,color:[.600,.435,.302],a:.12,b:.95,c:.01}:uzSmall(f)?{kind:skin.slat,color:[.561,.463,.361],a:.12,b:.95,c:.01}:null

// 30-6 飯田グループ館の扇形の庇。ひだは要(-142.15,-344.8)から放射状に8つ、開き約48度（元の写真面の輪郭から読んだ）。色は庇の平均(169,123,125)。
// 継ぎ目を角度に沿わせるため、座標を角度×15mと要からの距離で渡す。
const fanAt=[-142.15,-344.8],fanStep=48.4/8*Math.PI/180*15
const fan=({P})=>({ball:[-142,-9999,-345],kind:skin.seam,color:[.663,.482,.490],a:fanStep,uv:P.map(([x,,z])=>[Math.atan2(x-fanAt[0],z-fanAt[1])*15+fanStep*4,Math.hypot(x-fanAt[0],z-fanAt[1])])})
const iidaTop=f=>f.n[1]<0?null
 :f.y>12.3&&f.u<0&&f.v<0?{kind:skin.panel,color:[.620,.635,.639],a:1,b:2,c:.006}
 :f.y>3.4&&f.y<4.8&&f.u>7.5&&f.v>-2.4?fan(f):null
// 塔屋の壁の平均(91,102,109)。高さ9.5〜12.5mの、塔屋のまわりだけ。
const iidaWall=f=>f.y>9.8&&f.hi>12.2&&f.u<1&&f.v<1?{kind:skin.panel,color:[.357,.400,.427],a:1.2,b:3,c:.008}:null

export const rowsB=[
 {g:'29',ven:84,far:1,x:-96,z:-361,a:-23.63,u:[-17,17],v:[-14.95,21.95],half:[17,22],
  up:f=>techDone(f)?null:f.n[1]<0?techUnder:techTread,
  s:techFace(techRise,[glass(9.9,0,15.5,2.5,1.4,2.5),glass(21.6,0,30,2.5,1.4,2.5)]),
  n:techFace(techRise,[glass(5.6,0,12,2.5,1.4,2.5),glass(18,0,24,2.5,1.4,2.5)]),
  e:techFace(techEast),w:techFace(techWest)},
 {g:'36',ven:17,far:1,x:-200,z:-209,a:0,u:[-24,24],v:[-18,18],half:[24,18],all:uzWall,
  up:f=>f.n[1]<.9||f.area<1.2?null:f.y>4.4&&f.y<4.95?{kind:skin.panel,color:[.522,.518,.502],a:.6,b:.6,c:.006}
   :f.y>8.8&&f.y<9.2&&uzBig(f)?{kind:skin.panel,color:[.400,.424,.427],a:1,b:2,c:.006}
   :f.y>8.3&&f.y<8.7&&uzSmall(f)?{kind:skin.panel,color:[.541,.553,.565],a:1,b:2,c:.006}:null},
 {g:'30',ven:87,far:1,x:-160,z:-335,a:0,u:[-28,28],v:[-18,18],half:[28,18],all:iidaWall,up:iidaTop},
]
