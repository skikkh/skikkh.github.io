// SUNTORY PARK CAFE（ウォータープラザマーケットプレイス西1階、会場番号84-0）の寸法と通行。
// a は正面を外から見て左→右、q は敷居から店内へ。単位m。基準は event-walls.js の watersideWest と同じ（奥行の符号だけ逆）。
// 柱は協会の募集図19頁、窓割りは測量モデル、什器は会期中の写真を窓割りから解いた撮影位置で測った。
const OX=-243.431496,OZ=134.889445,DX=.28496595,DZ=-.95853374
export const POSE=[OX,OZ,DX,DZ]
export const FLOOR=.03,DECK=3.70,HEAD=3.03,WIDE=19.944,SIDE=14.56
export const toWorld=(a,q)=>[OX+DX*a+DZ*q,OZ+DZ*a-DX*q]
export const toLocal=(x,z)=>{x-=OX;z-=OZ;return [DX*x+DZ*z,DZ*x-DX*z]}
// 2025年3月の開業前の姿（編んだ丸い座と樽の受付台）は true。会期後半は淡い青の円筒の座。両方は置かない。
export const SPRING=false
// 正面の二つの両開き戸。[左の枠, 幅]。左が店内、右が持帰り。
export const DOORS=[[4.215,1.83],[14.088,1.83]]
// 向きの付いた基準線。o は原点、t は a→q の回転。x は線に沿い、z は線の左手(店の奥または壁の裏)。
const line=(o,t)=>{const c=Math.cos(t),s=Math.sin(t);return {o,t,c,s,at:(x,z=0)=>[o[0]+c*x-s*z,o[1]+s*x+c*z],of:(a,q)=>[c*(a-o[0])+s*(q-o[1]),c*(q-o[1])-s*(a-o[0])]}}
// 奥の調理場と壁画の線。左の壁画の角から右へ。z<0 が客席。
export const PASS=line([6.9,26.9],Math.atan2(-16.09,12.92))
// 階段の仕切りの壁画。左の壁から右奥へ。z<0 が客席。
export const MURAL=line([.3,21.6],Math.atan2(5.30,6.60))
export const PASS_LONG=20.63,MURAL_LONG=8.465
// 水色の波板の箱。角から右奥へ。z>0 が客席。持帰りの台の背もこの箱。
export const TEAL=line([12.9,6.67],MURAL.t),TEAL_LONG=8.0,BOX=[12.9,18.62,5.52],TEAL_TOP=2.62
// 客が入れる床の外形。壁の仕上げ面で閉じる。
export const ROOM=[[.10,.10],[19.74,.10],[19.74,3.95],[12.9,3.95],[12.9,6.67],TEAL.at(TEAL_LONG),[6.9,26.9],[.33,21.6],[.33,14.56],[.10,14.56]]
// 床の仕上げを張る外形。裏方の床まで含む。
export const SLAB=[[.02,.02],[19.86,.02],[19.86,10.80],[6.9,26.9],[.3,21.6],[.3,14.56],[.0,14.56]]
// 人工芝。磨いた床との境の曲線は、館内の写真2方向から。
export const TURF=[[.10,.10],[3.95,.10],[4.12,1.3],[4.25,2.6],[4.6,3.9],[6.1,5.0],[6.55,5.8],[7.3,6.9],[8.05,7.35],[8.5,7.85],[8.46,9.1],[8.1,10.0],[7.8,10.8],[7.67,11.45],[7.8,12.1],[8.15,12.7],[8.75,13.1],[9.5,13.6],[9.85,14.35],[9.72,15.1],[8.75,16.4],[7.75,17.65],[6.76,18.95],[5.9,19.4],[4.6,18.9],[2.6,18.1],[.33,17.75],[.33,14.56],[.10,14.56]]
// 白い縁の庭。
export const GARDEN=[[2.78,1.80],[2.50,2.25],[2.36,2.97],[2.29,3.98],[2.36,4.50],[2.53,4.96],[2.83,5.31],[3.30,5.52],[4.20,5.70],[5.20,5.92],[5.95,5.78],[6.36,5.28],[6.30,4.62],[5.75,4.14],[4.85,3.72],[4.10,3.22],[3.66,2.62],[3.42,2.05],[3.12,1.76]]
// 芝を巻いた腰掛け。天板の輪郭。裾は全周へ広がる。
export const BANK=[[6.55,14.78],[5.30,14.92],[4.50,15.06],[4.74,15.56],[2.98,15.98],[3.20,16.50],[2.20,16.80],[1.30,16.93],[1.30,17.36],[2.97,17.20],[3.55,17.05],[3.77,16.72],[3.56,16.41],[5.06,16.10],[5.18,15.85],[5.02,15.51],[5.30,15.43],[6.52,15.18]]
export const SKIRT=.20
// 柱。r は丸柱、h は四角柱の半幅。
export const ROUND=[[.37,.39],[.39,5.80],[.42,15.40],[9.90,.38],[19.64,.38]],ROUND_R=.215
export const SQUARE=[[9.23,12.78],[12.62,8.54],[4.70,18.45]],SQUARE_H=.235
// 窓際の高い台。[始まり,終わり]。椅子は台の下へ半分入る。
export const LEDGE=[[.45,5.50],[6.05,14.15]],LEDGE_A=[.30,.86],LEDGE_Y=1.06
export const PERCH=[1.30,1.95,2.70,3.45,4.02,4.55,5.18,6.45,6.95,7.45,8.05,8.60,9.20,9.80,10.40,11.00,11.60,12.20,12.80,13.45],PERCH_A=.86
// 樽の席。中心、軸の向き、長さ、胴の半径。
export const CASK={o:[2.60,14.00],t:Math.atan2(.518,.856),long:1.20,r:.775,base:.09}
// 屋号の看板。支柱の芯。
export const SIGN={o:[4.20,4.73],t:Math.atan2(.656,.755),half:.8725}
// 円筒の座。白い低い卓の周り、箱卓の周り。
export const DRUMS=[[3.12,6.18],[4.38,6.32],[4.48,7.36],[3.14,7.42],[4.36,8.36],[4.62,9.26],[2.98,9.90],[3.92,11.02]]
export const PUFFS=[[2.85,6.60],[3.20,5.95],[4.40,6.60],[4.05,7.45]]
export const LOWTABLE=[3.72,6.80],DRUM_R=.225,PUFF_R=.30
// 天板が木、胴がOSBの低い卓。[a,q,幅,奥行,向き]
export const CHESTS=[[5.26,8.72,.52,1.18,-.22],[3.42,10.42,.56,.92,.30],[8.52,11.28,.46,.46,.62],[5.86,6.92,.86,.52,.12]]
// 木口を並べた塊の卓と、透明に膨らんだ座。
export const BLOCKS=[[4.98,13.36,.37,.56,-.72],[5.66,12.62,.37,.56,-.60]],BUBBLES=[[6.42,13.42],[6.52,11.92],[4.72,12.36],[7.36,8.80],[6.86,9.62]],BUBBLE_R=.40
// 荷物を入れる茶色の吊り籠。
export const BASKETS=[[5.41,12.25,-.60],[5.27,13.69,-.72]]
// 木の縁台（背付き）。芝の縁に背を向ける。
export const SEATS=[[8.98,6.98,1.32,-1.20],[8.52,5.46,1.32,-1.31]]
// 木立の土盛り。
export const GROVE=[[6.05,10.05,.42]]
// 鉢。[a,q,半径]
export const POTS=[[11.92,3.18,.24],[11.62,4.42,.26],[7.28,5.62,.24],[3.90,20.20,.22],[5.25,18.70,.18]]
// 長い木の卓は調理場の線に平行。[v始,v終,z始,z終]
export const LONG=[6.70,10.85,-6.65,-5.82]
export const BOXES=[[6.98,-7.02],[7.48,-7.02],[7.98,-7.02],[8.48,-7.02],[7.10,-5.42],[7.62,-5.42],[8.14,-5.42],[8.66,-5.42],[9.18,-5.42],[9.70,-5.42]],BOX_H=.215
// 黒い脚の丸い高い卓。椅子の向きは卓ごと。
export const HIGH=[[...PASS.at(3.60,-2.30),PASS.t,[0,180,270]],[...PASS.at(6.25,-2.30),PASS.t,[0,180,270]],[...PASS.at(9.00,-2.30),PASS.t,[0,180,270]],[11.42,11.42,.3,[20,110,200,290]],[7.62,1.50,0,[20,100,180]],[9.42,1.78,0,[0,85,180]],[11.28,1.52,0,[-12,192]]],HIGH_R=.45,HIGH_Y=1.0,HIGH_SEAT=.70
// 食卓と黒い椅子。[a,q,幅,奥行,向き]
export const DINING=[[2.10,15.92,.74,.60,.05],[2.10,19.30,1.20,.74,.68]]
export const SIDETABLE=[3.72,14.98,.58,.58,.55]
// 受取の台と二つの開口。v は壁画の角からの距離。
export const COUNTER={from:1.75,to:8.66,deep:.55,y:.92,open:[[1.75,5.14],[5.36,8.60]]}
// 持帰りの台。
export const TAKE={a:[12.9,19.80],q:[3.95,4.68],y:.95}
export const MONITOR={q:[13.88,15.02],y:[2.32,2.96],a:.46},CALL={v:[4.02,5.30],y:[2.30,3.00]}
// ---- 通行 ----
const BODY=.19
// 腰掛けと卓に挟まれた足元。写真05(訪問者の広角)では芝の腰掛けのすぐ前に卓があり、座った人の膝が入る幅しかない。
// 立って通り抜けられず、主通路からも届かないので、家具の一部として閉じる。
const NOOK=[[4.13,15.265],[2.66,16.24],[2.66,15.93]]
const inside=(p,a,q)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [x,y]=p[i],[u,v]=p[j];if((y>q)!==(v>q)&&a<(u-x)*(q-y)/(v-y)+x)hit=!hit}return hit}
const gap=(p,a,q)=>{let r=9;for(let i=0,j=p.length-1;i<p.length;j=i++){const [x,y]=p[j],u=p[i][0]-x,v=p[i][1]-y,t=Math.min(1,Math.max(0,((a-x)*u+(q-y)*v)/(u*u+v*v||1)));r=Math.min(r,Math.hypot(a-x-t*u,q-y-t*v))}return r}
const slab=(a,q,w,d,t=0)=>({o:[a,q],w:w/2,d:d/2,c:Math.cos(t),s:Math.sin(t),r:Math.hypot(w,d)/2})
const disc=(a,q,r)=>({o:[a,q],r,round:true})
const onPass=([v0,v1,z0,z1])=>slab(...PASS.at((v0+v1)/2,(z0+z1)/2),v1-v0,z1-z0,PASS.t)
export const KEEP=[
 ...ROUND.map(([a,q])=>disc(a,q,ROUND_R)),...SQUARE.map(([a,q])=>slab(a,q,SQUARE_H*2,SQUARE_H*2,PASS.t)),
 ...LEDGE.map(([x,y])=>slab(.53,(x+y)/2,.90,y-x)),...PERCH.map(q=>slab(PERCH_A,q,.42,.40)),
 slab(...CASK.o,CASK.long+.10,CASK.r*2,CASK.t),slab(...LOWTABLE,.62,.62),
 ...(SPRING?PUFFS.map(([a,q])=>disc(a,q,PUFF_R)):DRUMS.map(([a,q])=>disc(a,q,DRUM_R))),...(SPRING?[disc(3.36,.80,.32)]:[]),
 ...CHESTS.map(q=>slab(...q)),...BLOCKS.map(q=>slab(...q)),...BUBBLES.map(([a,q])=>disc(a,q,BUBBLE_R)),...BASKETS.map(([a,q,t])=>slab(a,q,.40,.30,t)),
 ...SEATS.map(([a,q,w,t])=>slab(a,q,w,.66,t)),...GROVE.map(q=>disc(...q)),...POTS.map(q=>disc(...q)),
 onPass(LONG),...BOXES.map(([v,z])=>onPass([v-BOX_H,v+BOX_H,z-BOX_H,z+BOX_H])),
 ...HIGH.flatMap(([a,q,t,list])=>[disc(a,q,HIGH_R),...list.map(e=>{const k=t+e*Math.PI/180;return disc(a+HIGH_SEAT*Math.cos(k),q+HIGH_SEAT*Math.sin(k),.17)})]),
 ...DINING.map(([a,q,w,d,t],i)=>slab(a,q,w,i?d+1.0:d,t)),slab(...SIDETABLE),
 ...NOOK.map(([a,q])=>disc(a,q,.05)),
 onPass([COUNTER.from-.06,COUNTER.to+.06,-COUNTER.deep,.3])
]
// 家具の間が鋭く狭まる先端。体の中心が1点しか入れないので、先を丸めて閉じる。
const TIPS=[[10.24,1.44],[10.48,1.715],[4.65,5.995],[6.45,15.595],[3.85,10.61],[4.83,8.90],[6.07,12.93]]
export function taken(a,q,body=BODY){
 for(const [x,y] of TIPS)if((a-x)**2+(q-y)**2<.0036)return true
 for(const k of KEEP){
  const x=a-k.o[0],y=q-k.o[1];if(x*x+y*y>=(k.r+body)**2)continue
  if(k.round)return true
  const u=Math.max(0,Math.abs(k.c*x+k.s*y)-k.w),v=Math.max(0,Math.abs(k.c*y-k.s*x)-k.d)
  if(u*u+v*v<body*body)return true
 }
 if(a>2&&a<6.7&&q>1.5&&q<6.2&&(inside(GARDEN,a,q)||gap(GARDEN,a,q)<body))return true
 return a>.9&&a<7.1&&q>14.3&&q<17.9&&(inside(BANK,a,q)||gap(BANK,a,q)<SKIRT+body)
}
// 店先で取り次ぐ範囲。開いた戸の葉の間から、既存の通行へつなぐところまで。
// 主入口の左は会場共通の40cm格子が水際として閉じるため、戸の正面だけ舗装の続きを通す。
export const PORCH=[-3.05,-1.30]
const RISE=[-1.10,-.10]
// 持帰りの台の内側と波板の箱の中。
export const STAFF=[[12.9,3.95],[19.80,3.95],[19.80,10.83],TEAL.at(TEAL_LONG),[12.9,6.67]]
// 数値は床の世界Y、false は壁・什器・硝子・裏方、undefined はこの店が決めない範囲。
export function floor(x,z,eye=1.7){
 if(x<-271||x>-234||z<107||z>137||!(eye<3.3)||eye<0)return undefined
 const [a,q]=toLocal(x,z)
 if(a<-.12||a>WIDE+.12||q<PORCH[0]||q>27.2)return undefined
 for(const [i,[x0,w]] of DOORS.entries())if(a>x0-.10&&a<x0+w+.10&&q<.42){
  // 戸の葉は外へ直角に開き、左右の枠に重なる。その間だけが入口。
  const s=Math.min(a-x0,x0+w-a)
  if(q<PORCH[i])return undefined
  if(s>.07+BODY)return q<RISE[1]?FLOOR*Math.max(0,(q-RISE[0])/(RISE[1]-RISE[0])):FLOOR
  return q> -1.17?false:undefined
 }
 if(q<.04)return q> -.10?false:undefined
 if(inside(ROOM,a,q)&&gap(ROOM,a,q)>=BODY)return taken(a,q)?false:FLOOR
 // 壁の厚みと裏方は通さない。右隣のセブン、奥の階段・通路・便所は、それぞれの判定に返す。
 return inside(ROOM,a,q)||inside(STAFF,a,q)||gap(ROOM,a,q)<.16?false:undefined
}
