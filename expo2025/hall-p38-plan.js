// P38 チェコ館の平面と床高。設計者 Apropos Architects の各階平面・断面A（1mが32.33画素）を、
// 既設モデル 3-60-1 の柱・円筒・外殻に重ねて 17° 回転で合わせた値。角度は図の上（北）を0として時計回り。
// 一周 360° ごとに上の階へ続く通し角 f を使う。高さは1階床を0とし、会場の Y は +BASE。
export const CX=17.94,CZ=157.15,TURN=17,BASE=.85,RAD=Math.PI/180
// 断面Aの北側 1.14・4.20・7.23・10.32、南側 2.59・5.68・8.68・11.93 と、
// 既設の登り口の上面 1.29(-90°)・1.56(-70°)・1.70(-52°) を結ぶ。
const nodes=[[-121,.02],[-117,.05],[-90,.48],[-70,.75],[-52,.89],[0,1.14],[90,1.86],[180,2.59],[270,3.4],[360,4.2],[450,4.94],[540,5.68],[630,6.46],[720,7.23],[810,7.96],[900,8.68],[990,9.5],[1080,10.32],[1170,10.96],[1260,11.9],[1350,12.65],[1440,13.45],[1500,13.9]]
export function level(f){
 let i=1
 while(i<nodes.length-1&&f>nodes[i][0])i++
 const [a,b]=nodes[i-1],[c,d]=nodes[i]
 return b+(d-b)*(f-a)/(c-a)
}
// 目線の高さ付近で既設の外殻に当てた光線の半径。-70°から10°ごと、1030°まで。
const shell=[12.03,12.02,12.02,12.02,12.02,12.02,12.02,12.02,12.03,12.03,12.04,12.04,12.05,12.06,12.06,12.07,12.07,12.08,12.08,12.09,12.1,12.12,12.11,12.11,12.11,12.14,12.1,12.09,12.09,12.09,12.07,12.06,12.05,12.04,12.03,12.05,12.07,12.15,12.22,12.3,12.39,12.46,12.49,12.52,12.49,12.46,12.39,12.31,12.23,12.17,12.09,12.08,12.07,12.22,12.39,12.66,13.01,13.45,13.89,14.27,14.54,14.65,14.5,14.22,13.83,13.39,12.96,12.6,12.34,12.19,12.15,12.15,12.21,12.32,12.54,12.73,12.96,13.14,13.25,13.34,13.24,13.14,12.95,12.74,12.54,12.33,12.23,12.18,12.19,12.34,12.6,13.06,13.73,14.6,15.55,16.45,17.15,17.43,17.09,16.37,15.47,14.52,13.66,12.99,12.54,12.32,12.27,12.27,12.3,12.41,12.62]
export function outer(f){
 if(f<-70)return 12.05+Math.min(.65,Math.max(0,-90-f)*.021)
 if(f>=1030)return 11.72
 const t=(f+70)/10,i=Math.min(shell.length-2,Math.floor(t))
 return shell[i]+(shell[i+1]-shell[i])*(t-i)
}
// 屋上の外周。ガラスの手すりの内側。
const crown=[14.37,14.21,13.9,13.52,12.74,12.54,12.33,12.23,12.18,12.19,12.34,12.6,13.06,13.73,14.6,15.55,16.45,17.15,17.3,17.09]
export function terraceEdge(f){
 const t=(f-1080)/10,i=Math.max(0,Math.min(crown.length-2,Math.floor(t)))
 return crown[i]+(crown[i+1]-crown[i])*(t-i)-.18
}
export const CORE=10.07
// 角[度]と半径の頂点を直線で結ぶ輪郭。
export function facet(list,q){
 let i=1
 while(i<list.length-1&&q>list[i][0])i++
 const [a,r]=list[i-1],[b,R]=list[i],S=x=>Math.sin(x*RAD)
 return r*R*S(b-a)/(r*S(q-a)+R*S(b-q))
}
// 屋上のCTPラウンジ。既設外殻の内側・外側の折れ点と、外側デッキのガラス手すりの内面。
export const loungeIn=[[128.1,7.32],[138.4,7.32],[148.7,7.32],[159,7.32],[169.3,7.34],[179.5,7.36],[189.7,7.38],[199.8,7.41],[209.9,7.44],[219.9,7.46]]
export const loungeOut=[[128.9,12.69],[140,13.18],[149.8,13.62],[159.4,14],[169.4,14.29],[179.5,14.38],[189.4,14.24],[199.1,13.95],[209,13.59],[218.6,13.14],[228.5,12.68],[238.7,12.29]]
export const parapet=[[124.9,13.3],[135.1,14.08],[144.7,15.02],[153.8,15.85],[162.5,16.61],[171.1,17.14],[179.6,17.34],[188.2,17.14],[196.8,16.6],[205.5,15.83],[214.6,15],[224.1,14.07],[234.5,13.28]]
export const loungeLevel=q=>level(q+1080)
export const HEAD=2.36
// 東の端の壁に沿う位置。r は中心からの距離。両開き戸の実寸は平面図で 9.83〜11.61。
export const endWall=r=>128.1+.8*(r-7.32)/5.37
export const loungeDoor=[9.83,11.61]
// 最上階平面の卓。[角,半径,椅子の向き(0 放射方向の二人 / 1 円周方向の二人 / 2 円周方向の四人)]
export const loungeSets=[[135.2,8.76,0],[144.9,8.72,0],[154.5,8.85,0],[164.4,8.76,0],[174.5,8.75,0],[184.7,8.76,0],[145,12,1],[154.9,12.63,2],[174.9,13.23,2],[185,13.22,2],[195,13.1,2]]
export const loungeBar={a:[196.6,8],b:[197.7,11.24],w:.82}
export const cart=[133.8,11.67]
// 会期中の写真の立て札と仕切り。[角,半径,避ける半径]
export const boards={menu:[114.5,9.35,.42],big:[121.5,8.55,.6],posts:[[125.3,11.5],[118.6,11.55]]}
// 立て札の面。順路の手前から読める向きに、少し後ろへ倒す。x は外向き、n は面の向き。
export function boardFace(name){
 const [g,r]=boards[name],a=(g+TURN)*RAD,small=name==='menu'
 return {p:point(g,r,deckAt(g,r)),x:[Math.sin(a),0,-Math.cos(a)],n:[-Math.cos(a),0,-Math.sin(a)],...(small?{w:.23,h:.62,lo:.80,lean:.14}:{w:.46,h:.70,lo:.55,lean:.12})}
}
// 屋上の高さ。外周の坂は90°付近で広場と同じ高さになり、その先は内側7.4mの腰掛けまで一段高い。
export const tip=[71.4,7.2]
export const BENCH=[73.5,128.2,6.95,7.42,11.37]
export function deckAt(q,r){
 const L=level(q+1080)
 if(q<70)return r>9.94?L:DISC
 if(q<92){const t=Math.max(0,Math.min(1,(r-8.4)/1.6));return DISC+(L-DISC)*t}
 return r>=BENCH[3]-.08?L:DISC
}
export const outerDeck=q=>loungeLevel(q)-.08*Math.max(0,Math.min(1,(q-128)/12))
// 大末ホール。床と、30°ごとに一段上がる客席、時計回りに続く通路の坂。通し角は -105.6〜345。
export const STAGE=3.29
export const HALL=7.44
export const AISLE=[-105.6,345]
export const aisle=f=>Math.max(STAGE,4.17+Math.min(344,f)/120)
export const block=f=>Math.floor((f+51.4)/30)
export const tier=k=>3.53+.264*k
// 1階の出口脇からホールへ上る階段。[始角,終角,下の高さ,上の高さ,段数]
export const climb=[[129,177.5,.02,2.94,18],[192.3,199.5,2.94,STAGE,3]]
export const CLIMB=[5.72,7.5]
export function climbLevel(q){
 if(q<129)return .02
 if(q>199.5)return STAGE
 for(const [a,b,l,h]of climb)if(q>=a&&q<=b)return l+(h-l)*(q-a)/(b-a)
 return 2.94
}
export const piano=[16,3.15,1.3]
// 円筒側に入り込む展示の区画。[始角,終角,奥の壁の半径,柱の角度]
export const bays=[[-39.6,0,8.33,[-30,-20,-10]],[281,299,8.4,[290]],[311,329,8.4,[320]],[490,590,8.12,[500,510,520,530,540,550,560,570,580]],[641,659,8.4,[650]],[812,948,8.12,[820,830,840,850,860,870,880,890,900,910,920,930,940]]]
export const bay=f=>bays.find(([a,b])=>f>a&&f<b)
export const inner=f=>bay(f)?.[2]??CORE
// 3階平面の二つの吹き抜け。南東に桜の枝、南西にウランガラスの薔薇。[始角,終角]
export const voids=[[860,890],[910,940]]
export const voidIn=10.02
export function voidOut(f){
 const d=Math.abs(f-900)
 return d<=20?14+(d-10)*-.02:d<=30?13.8-(d-20)*.04:13.4-(d-30)*.04
}
export const inVoid=(f,r)=>voids.some(([a,b])=>f>a&&f<b)&&r>voidIn&&r<voidOut(f)
// 屋上から1階への出口階段。平面の段の始終と踊り場、断面の床から。[上の角,下の角,上の高さ,下の高さ]
export const DISC=11
export const stairs=[[-64,-19,DISC,7.1],[-8,26,7.1,4.6],[45,80,4.6,1.8],[91,113,1.8,0.02]]
export const landings=[[-79,-64,DISC],[-19,-8,7.1],[26,45,4.6],[80,91,1.8],[113,120,.02]]
export const RING=[7.86,9.62]
export function stairLevel(f){
 for(const [a,b,h,l]of stairs)if(f>=a&&f<=b)return h+(l-h)*(f-a)/(b-a)
 for(const [a,b,h]of landings)if(f>=a&&f<=b)return h
}
export function point(f,r,y=0){
 const a=(f+TURN)*RAD
 return [CX+r*Math.sin(a),y+BASE,CZ-r*Math.cos(a)]
}
// 平面図の右u・下v（m）から会場座標へ。
export function fromPlan(u,v,y=0){
 const c=Math.cos(TURN*RAD),s=Math.sin(TURN*RAD)
 return [CX+u*c-v*s,y+BASE,CZ+u*s+v*c]
}
export function toPlan(x,z){
 const c=Math.cos(TURN*RAD),s=Math.sin(TURN*RAD),a=x-CX,b=z-CZ
 return [a*c+b*s,b*c-a*s]
}
// 1階平面の什器。[u,v,半径]。円卓と4本柱、厨房台、客席。
export const cafe={table:[0,0,1.72],posts:[[1.84,-1.55],[-1.84,-1.55],[1.84,1.55],[-1.84,1.55],[-4.95,5.9],[-2.63,7.24]],
 sets:[[-1.98,-6.6,-15],[-3.9,-5.65,-33],[-5.5,-4.2,-50],[-6.5,-2.25,-70],[-1.4,-4.7,-14],[-3.2,-3.75,-38],[-4.45,-2.1,-65],[-5,.45,0],[-4.6,2.15,24]],
 bar:[[-1.05,3.55],[1.35,4],[.95,4.35],[-.75,4.35],[-2.15,8.65],[-3.2,9.15]]}
// 前庭の段状の座席。[始角,終角,内半径,外半径]
export const tiers=[[140,200,13.9,15.9],[140,190,15.9,17.9],[150,180,17.9,19.9],[150,170,19.9,21.9]]
export const trunks=[[-8.88,13.24],[-6.96,15.22],[-9.96,16.42]]

const near=(a,b,c,d)=>Math.hypot(a-c,b-d)
export const polar=(q,r)=>[r*Math.sin(q*RAD),-r*Math.cos(q*RAD)]
// 立て札、仕切り、腰掛けの端の木の柱、屋外側へ開いたラウンジの二枚の扉。
const blocked=(u,v,q,r)=>[boards.menu,boards.big,[...tip,.42]].some(([q,r,w])=>near(u,v,...polar(q,r))<w)||boards.posts.some(([q,r])=>near(u,v,...polar(q,r))<.3)||q>122.4&&loungeDoor.some(k=>Math.abs(r-k)<.27)
// 目の高さから同じ平面にある階を選ぶ。通れる床は会場Y、壁や什器はfalse、館の外はundefined。
export function floorAt(x,z,eye){
 const dx=x-CX,dz=z-CZ,r=Math.hypot(dx,dz)
 if(!(r<27)||!Number.isFinite(eye))return
 const [u,v]=toPlan(x,z),h=eye-1.67-BASE
 const site=u<13.05&&v<21.95&&v>-14.8&&u>-12.88-.083*Math.max(0,v+1)
 if(!site)return
 let t=Math.atan2(u,-v)/RAD
 let best,gap=1.25
 const offer=(y,ok)=>{
  const d=Math.abs(y-h)
  if(!ok){if(d<gap&&best===undefined)best=false;return}
  if(typeof best!=='number'||d<Math.abs(best-h)){if(d<1.25)best=y}
 }
 // 上り回廊。柱はガラスから0.42m内側、壁の手すりの分も身体の幅を空ける。
 for(let f=t-360;f<1101;f+=360){
  if(f<-121.8)continue
  const y=level(f)
  if(Math.abs(y-h)>1.25)continue
  const R=outer(f),b=bay(f)
  let ok=r>(b&&b[1]-b[0]>19?b[2]+.5:CORE+.28)&&r<R-(f>=1030?.42:.76)
  if(b){
   if(f<b[0]+1.6||f>b[1]-1.6)ok=ok&&r>CORE+.3
   for(const g of b[3])if(Math.abs(f-g)<4&&near(r*Math.sin((f-g)*RAD),r*Math.cos((f-g)*RAD),0,9.9)<.4)ok=false
   // 下の吹き抜けでは壁際の歩廊と広い側を、二つの手すりの切れ目で行き来する。
   if(b[0]===490&&f>499&&f<581&&Math.abs(r-9.9)<.36)ok=false
   if(b[0]===812&&f>859&&f<941&&!(f>891&&f<909)&&Math.abs(r-9.95)<.3)ok=false
   for(const [a,c]of voids)if(f>a-2.2&&f<c+2.2&&r>voidIn-.3&&r<voidOut(Math.max(a,Math.min(c,f)))+.3)ok=false
  }
  if(f>=1022.5&&f<1031.8&&(r<10.68||r>11.35))ok=false
  if(f>1096)ok=r>10.7&&r<11.36
  for(const [g,s,w]of stops)if(Math.abs(f-g)<10&&near(r*Math.sin((f-g)*RAD),r*Math.cos((f-g)*RAD),0,s)<w)ok=false
  offer(y,ok)
 }
 // 出口階段と踊り場。同じ円筒の中の別の段は高さで分かれる。
 const q=t>180?t-360:t
 if(r>6.8&&r<10.9){
  const y=stairLevel(q)
  if(y!==undefined)offer(y,r>RING[0]+.3&&r<RING[1]-.3&&q>-78&&(q<116.5||(r>8.6&&r<9.12)))
 }
 if(q>-79.5&&q<-59&&r>5.5&&r<8.2)offer(DISC,q<-62?(r>6.05&&r<7.4&&q>-77||r>=7.4&&q>-77&&q<-71.5):r>6.36&&r<6.92)
 // 屋上。北側の扉から外周を時計回りに上がり、腰掛けの切れ目から中央の円い床へ入る。
 const wall=endWall(r)
 if(q>20.6&&q<wall-1.45&&r>(q<22.5?10.78:q<69?10.36:q<112?7.78:q<117.5?7.62:7.36))offer(deckAt(q,r),r<(q<29?11.28:(q<124.9?terraceEdge(q+1080):facet(parapet,q))-(q<37?.95:.42))&&!blocked(u,v,q,r))
 if(r<10.3){
  // 坂の内側の柵は70°の手前で切れ、腰掛けは73.5°から始まる。そこで坂と広場を行き来する。
  const R=q>=24.5&&q<128?(q<69?9.4:q<72?8.4:6.65):q>-60&&q<24.5?(q>-51?6.62:7.05):q<=-60&&q>-124?5.2:7
  // 前室の扉は屋上側へ開いたまま。扉板の所は通れない。
  offer(DISC,r<R&&near(u,v,-4.8,-3.1)>.56&&near(u,v,...polar(...tip))>.42&&!roofItems.some(([a,b,w])=>near(u,v,a,b)<w))
 }
 // 屋上のラウンジ。東の端の両開き戸から入る。戸口の外に開いた扉板の分は幅から除く。
 {const g=(q+360)%360
  if(g>=wall-1.45&&g<=wall+1.45&&r>9.4&&r<12)offer(loungeLevel(g),r>loungeDoor[0]+.27&&r<loungeDoor[1]-.27)
  else if(g>wall+1.45&&g<220&&r>7.3&&r<facet(loungeOut,g)){
   let ok=r>facet(loungeIn,g)+.62&&r<facet(loungeOut,g)-.55&&!(g>189&&r<8.35)&&g<217.4
   for(const [a,b,k]of loungeSets){
    const s=(g-a)*RAD*b,d=r-b
    if(Math.abs(s)<(k?k>1?1.12:1.06:.58)&&Math.abs(d)<(k?k>1?.86:.6:1.02))ok=false
   }
   if(near(u,v,...polar(...cart))<.84)ok=false
   if(g>192.6&&r<11.62)ok=false
   offer(loungeLevel(g),ok)
  }
  // ラウンジの外側を回る細いデッキ。
  if(g>=wall-1.45&&g<240&&r>12&&r>facet(loungeOut,g)&&r<facet(parapet,g)+.4)offer(outerDeck(g),r>(g<129.4?12.98:facet(loungeOut,g)+.3)&&r<facet(parapet,g)-.3&&g<234)
 }
 // 1階の出口脇の前室と、大末ホールへ上る階段、踊り場、ホール前。
 {const g=(q+360)%360
  if(g>100&&g<222&&r>5.5&&r<8.7){
   const door=g>122.6&&g<126.6&&r>7&&r<8.75,leaf=g>216
   if(door)offer(.02,true)
   else if(r<CLIMB[1]+.1)offer(climbLevel(g),r>CLIMB[0]+.28&&r<CLIMB[1]-.28&&g>102.6&&(!leaf||r>6.2&&r<7.14))
  }
  // 大末ホールの床。段床の下と客席、舞台の楽器は避ける。
  if(r<HALL){
   const low=g>222&&g<308.6
   let ok=low?r<HALL-.32&&!(g>255.2&&r>4.72):r<4.36
   if(near(u,v,...polar(piano[0],piano[1]))<piano[2]||near(u,v,...polar(-9.2,3.5))<.56)ok=false
   offer(STAGE,ok)
   for(const f of [g-360,g])if(f>AISLE[0]&&f<AISLE[1]+4)offer(aisle(f),r>6.62&&r<HALL-.3&&f<AISLE[1])
  }
 }
 // 1階のレストラン。南の開いた二枚戸から入る。
 if(r<10.46&&!(q>113&&q<160&&r>8.2)){
  const g=(q+360)%360
  let ok=r<7.3
  if(g>160&&g<227.4)ok=r<9.4
  if(cafeDoors.some(([a,b])=>g>a+3&&g<b-2.4))ok=true
  if(g>96.5&&g<162&&r>5.3)ok=false
  if(near(u,v,...cafe.table.slice(0,2))<cafe.table[2]+.28)ok=false
  for(const [a,b]of cafe.posts)if(near(u,v,a,b)<.4)ok=false
  for(const [a,b]of cafe.sets)if(near(u,v,a,b)<1.06)ok=false
  if(u>-3.45&&v>3.1&&u>-1.42-(v-3.3)*.42||u>1.5&&v>2)ok=false
  if(g>158&&g<167&&(r>5.3||g<163))ok=false
  offer(.02,ok)
 }
 // 前庭と庇の下。登り口、東の出口、南の道路をつなぐ。
 const covered=q>119&&q<160&&r>8.2
 if(v>5.6||covered||r>=10.3&&v>3.8){
  const y=.02-.0787*Math.max(0,v-10.9)
  const g=(q+360)%360
  // 回廊の下は軒裏が1.86mより低い東側へは入れない。
  let ok=r>10.45&&!(g<142.5&&r<12.4)||covered&&r>8.45&&(r<10.05||g>142.5)
  if(g>=121&&g<=250)for(const k of [9.95,11.7]){
   const a=Math.round(g/10)*10
   if((k>11||a<=150)&&near(r*Math.sin((g-a)*RAD),r*Math.cos((g-a)*RAD),0,k)<.44)ok=false
  }
  if(q>119&&q<128.5&&r<10.2)ok=r>8.6&&r<9.12
  if(g>157&&g<161.5&&r<10.3)ok=false
  for(const [a,b,i,o]of tiers)if(g>a-1.6&&g<b+1.6&&r>i-.3&&r<o+.55)ok=false
  for(const [a,b]of trunks)if(near(u,v,a,b)<.85)ok=false
  if(g>239&&g<244&&r>12)ok=false
  if(r<11.2&&[200,210,220].some(a=>Math.abs(g-a)<2.4))ok=false
  if(f0(u,v))ok=false
  offer(Math.max(-.84,y),ok)
 }
 if(best===undefined)return r<outer(t+720)&&h>1.6&&h<13.5?false:undefined
 return typeof best==='number'?best+BASE:false
}
// 登り口の両脇の手すり。前庭とは下端の開口だけでつながる。
function f0(u,v){return v<5.75&&v>-2&&u<-7&&u>-12.9}
export const cafeDoors=[[200,210],[210,220]]
// 終盤の展示台。[通し角,半径,避ける半径]
export const stops=[[962,10.62,.66],[976,10.62,.66],[1012,10.55,.84]]
export const roofItems=[[-3.2,4.4,1.18],[.2,5.2,1.18],[3.4,3.9,1.18],[4.6,.6,1.18],[5,-3.4,1.12]]
