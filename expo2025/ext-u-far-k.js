// U11 離れて見る形に残っていた面（続き）。5-0 モナコ館の円い棟3つの屋根と、低い円い棟の硝子の壁、奥の円い棟の壁、6-0の銀色の円い棟の屋根、7-0 タイ館の屋根の裏の壁と溝、11-1 ルクセンブルク館の脇の平屋根2つ、40-1 ベルギー館の西の壁。
// 割り付けは近くの形を同じ場所で撮った画面に合わせた（低い棟の屋根は茶の砂利と銀の縁、奥の棟は下が銀の板、上が黒い硝子と白い方立）。屋根の色は写真面の中央値（画素÷255）。
import {skin} from './ext-common-u-skin.js'
const pt=color=>({kind:skin.paint,color}),R=(l,b,r,t,s)=>[l,b,r,t,s]
// 円い壁を1周の長さに開く。継ぎ目をまたぐ面は、面の中心の向きから測る。
const round=(x,z,r,s,tol=.45)=>({c,n,P})=>{
 const X=c[0]-x,Z=c[2]-z;if(Math.abs(n[1])>.2||Math.abs(Math.hypot(X,Z)-r)>tol||n[0]*X+n[2]*Z<0)return null
 const a=Math.atan2(Z,X),T=2*Math.PI
 return {...s,uv:P.map(p=>{let b=Math.atan2(p[2]-z,p[0]-x)-a;b-=T*Math.round(b/T);return [(a+b+T)*r,p[1]]})}}
const silver={kind:skin.panel,color:[.47,.53,.56],a:1.26,b:2.6,c:.012}
// 低い棟は明るい館内が硝子越しに見える。濃い硝子の材質だと黒い壁に見えるので、館内の明るさの面に方立だけを描く。
const low=round(32.45,-256.55,4.1,{...silver,color:[.52,.54,.555],rects:[...Array.from({length:40},(_,i)=>R(i*1.2-.04,0,i*1.2+.04,3.72,pt([.30,.35,.385]))),R(-1,0,60,.55,pt([.62,.63,.63])),R(-1,0,60,3.72,{kind:skin.plaster,color:[.43,.45,.455],a:.05})]},.95)
const back=round(28.9,-264.8,3.8,{...silver,rects:[...Array.from({length:40},(_,i)=>R(i*1.3-.035,5.6,i*1.3+.035,8.75,pt([.80,.81,.80]))),R(-1,5.6,60,8.75,{kind:skin.glass,color:[.05,.06,.07],a:9,b:9,c:0})]})
// ベルギー館の西の壁。上は縦の継ぎ目の外皮、高さ3.3mから下は奥へ引っ込んだ壁（日陰なので暗い白）、その間の通路の暗がり。割り付けは近くの形を (-292,6,-84) から撮った画面を壁へ戻して読んだ。
const shell={kind:skin.panel,color:[.80,.815,.835],a:.9,b:30,c:.008},belgium={...shell,rects:[R(28.3,-1,29.4,3.18,pt([.13,.12,.11])),R(-1,3.18,31,3.3,pt([.30,.31,.32])),R(-1,-1,31,3.18,{kind:skin.panel,color:[.50,.505,.50],a:2.4,b:2.02,c:.012})]}
// 低い棟の屋上の木の床。近くの形（ext-u-near-l.js）と同じ値
const soil={kind:skin.panel,color:[.631,.573,.529],a:.145,b:30,c:.004}
export const rowsK=[
 {g:'5',far:1,ven:9,x:31.5,z:-262.5,a:0,u:[-8,8],v:[-12,12],half:[8,12],up:({n,y,c})=>n[1]<.9?null:y>4.4&&y<5&&Math.hypot(c[0]-32.45,c[2]+256.55)<4.3?null:y>13?{...silver,color:[.86,.885,.885],a:1.2,b:2.4}:y>10&&y<10.6?{...silver,color:[.80,.825,.82],a:1.2,b:2.4}:null,
  all:q=>(q.hi<4.8?low(q):null)||back(q)},
 {g:'40',far:1,ven:30,x:-257.44,z:-105.8,a:16.5,u:[-20,-6],v:[-16,24],half:[20,12],w:({d,hi,n})=>hi>11.1?null:Math.abs(d+12.6)<.8&&n[0]<-.9?belgium:shell,s:({hi,n,c})=>hi<11.1&&n[0]<-.2&&c[0]<-272.5?shell:null},
 {g:'6',far:1,ven:9,x:23.6,z:-240,a:0,u:[-6,6],v:[-6,6],half:[6,6],up:({n,y})=>n[1]>.9&&y>9.9&&y<10.6?{...silver,color:y>10.25?[.70,.73,.75]:[.84,.875,.878],a:1.2,b:2.4}:null},
 {g:'7',far:1,ven:11,x:-24,z:-242,a:0,u:[-7,7],v:[-44,43],half:[7,43],up:({n,y,c})=>n[1]>.9&&y>7.3&&y<7.7&&c[0]<-17?{kind:skin.concrete,color:[.60,.61,.61],a:1.8,b:3.6}:null,
  all:({n,y,c,hi})=>n[0]<-.5||(n[0]>.85&&hi>7.6&&Math.abs(c[0]+29.4-(c[2]+276.7)*.0982)<.7)||(n[2]>.5&&c[2]>-206)?{kind:skin.panel,color:[.53,.573,.592],a:3,b:4.1,c:.02}:null},
 {g:'11',far:1,ven:2,x:176.5,z:-169.5,a:0,u:[-8,8],v:[-7,7],half:[8,7],up:({n,y})=>n[1]>.9&&y>5.2&&y<5.6?{kind:skin.seam,color:[.678,.718,.725],a:.45}:null},
 {g:'11',far:1,ven:2,x:200.5,z:-209.5,a:0,u:[-4,4],v:[-5,5],half:[4,5],up:({n,y})=>n[1]>.9&&y>4.4&&y<4.8?{kind:skin.seam,color:[.455,.455,.44],a:.6}:null}
]
