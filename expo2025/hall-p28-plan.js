// P28 中国館。設計者公表の1階・中間階・2階平面図を、既存外壁の断面へ重ねて得た館内の座標。
// u は東、v は南（前庭側）を正とする館の軸。図の1画素は0.1208m、外壁との重なりの残差は約0.1m。
const C=.9526,S=.3043,O=[68.39,67.02],rad=Math.PI/180
export const toWorld=(u,v)=>[O[0]+C*u-S*v,O[1]+S*u+C*v]
export const toLocal=(x,z)=>{x-=O[0];z-=O[1];return [x*C+z*S,z*C-x*S]}
function plan(x,y){
 const u=(43.9-((y+60)/3-.5))*.1208,v=(x/3-.5-895.25)*.1208
 return [u-.0009*v,v+.0009*u]
}
// 図を左右に分けて読み取った画素。L は北側、R は南側。
export const L=(x,y)=>plan(x+300,y),R=(x,y)=>plan(x+1500,y)

// 高さは世界座標。1階0.20・円形棟1階0.71・円形棟2階5.29・西廊下の終点6.72・階段上端7.13は既存の実測面。
// 2階6.80は図の6.600を1階0.20へ足した値。中間の1.50・3.20・4.40は図の標高表記の読み取り。
export const H={one:.2,drum:.71,a:1.5,mid:3.2,c:4.4,ring:5.29,west:6.72,two:6.8,out:7.134}

// 円弧は [中心u, 中心v, 半径]。角度は v 軸から u 軸へ測る度数。
export const arcs={
 w1:[-8.373,-12.818,13.508],w1o:[-8.371,-12.828,14.349],w2:[-25.691,-21.239,18.874],
 w3:[-5.328,-39.199,16.741],w3o:[-6.726,-38.856,16.304],w4:[-18.498,-45.426,12.786],w4o:[-20.49,-46.491,15.588],
 w5:[-8.985,-57.242,12.38],w5o:[-9.583,-57.404,12.726],w6:[-15.864,-64.882,10.555],w6o:[-17.406,-65.585,12.966],
 w7:[-10.355,-81.509,9.379],stage:[-10.092,-81.606,5.933],
 bOut:[-21.669,-47.082,19.395],midOut:[-21.997,-50.387,22.303],midIn:[-20.19,-46.205,11.589],cIn:[-19.561,-46.579,10.997],
 dOut:[-17.037,-65.514,15.188],westOut:[-9.668,-57.422,14.728],
 drumEdge:[-9.712,-59.697,9.558],hallEdge:[-20.234,-46.859,15.14],southEdge:[-7.75,-8.291,17.982],
 moonBack:[-20.279,-46.461,11.671],moonFront:[-4.157,-48.9,10.431],cityFront:[-25.044,-55.299,8.232],seaFront:[-25.935,-36.159,10.05],
 greet:[-18.15,-11,3.529],aIn:[-17.028,-65.533,7.051],aMid:[-17.144,-65.615,9.098],aOut:[-17.179,-65.535,11.166],
 scroll:[-9.734,-57.43,11.839],low:[-10.092,-81.606,7.17]
}
export const at=(c,a,r=c[2])=>[c[0]+r*Math.sin(a*rad),c[1]+r*Math.cos(a*rad)]
export const polar=(c,u,v)=>[Math.atan2(u-c[0],v-c[1])/rad,Math.hypot(u-c[0],v-c[1])]
// a0 から a1 へ向かう点列。基準の角へ回り込ませて ±180 度をまたぐ。
export function curve(c,a0,a1,r=c[2],step=4){
 const n=Math.max(1,Math.ceil(Math.abs(a1-a0)/step)),out=[]
 for(let i=0;i<=n;i++)out.push(at(c,a0+(a1-a0)*i/n,r))
 return out
}
// 太い柱。図の中心と、内装の見えがかりの半径。
export const columns=[R(1163,443),R(985,443),R(895,300),R(417,300),R(327,360),R(596,480),R(477,525),L(1258,585),L(1168,525),L(690,428),L(1078,248),L(988,308),L(600,248),L(570,442),L(181,185)]
export const columnRadius=.88

// 文字の滝が落ちる曲面の壁（入口の左奥）。
export const letterWall=[R(921,309),R(980,341),R(971,372),R(966,406),R(964,440)]
const hallGate=[L(690,404),L(662,330),L(622,266)]
// 主室の室内側の輪郭（扉の両脇を含む時計回り）。
export const hallLine=[
 ...curve(arcs.w1,-36,-138),R(590,500),R(488,535),
 ...curve(arcs.w3,-54.5,-107.5),L(1246,566),L(1182,530),
 ...curve(arcs.w5,-53.5,-148.5),
 ...hallGate,
 ...curve(arcs.w6,126,43),L(990,286),L(1056,240),
 ...curve(arcs.w4,119.5,38),R(345,345),R(400,312),
 ...curve(arcs.w2,116.5,64),...letterWall,R(985,436),R(1160,436)
]
// 外壁を含む全体。ここに入って床がなければ障害物とする。
export const shell=[
 [-15.2,.1],...curve(arcs.w1o,-34,-141),...curve(arcs.w3o,-50,-113),...curve(arcs.w5o,-48,-153),
 L(596,452),...curve([-10.355,-81.509,10.25],-35,-214,undefined,6),L(176,76),R(898,76),R(898,283),R(984,338),R(984,425),[-14.62,-8.2],[-14.62,.1]
]
export function inside(poly,u,v){
 let on=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j]
  if((a[1]>v)!==(b[1]>v)&&u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0])on=!on
 }
 return on
}
function gap(poly,u,v){
 let best=1e9
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[j],b=poly[i],x=b[0]-a[0],y=b[1]-a[1]
  const t=Math.max(0,Math.min(1,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y||1)))
  best=Math.min(best,Math.hypot(u-a[0]-t*x,v-a[1]-t*y))
 }
 return best
}
export function segment(a,b,u,v){
 const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y||1)))
 return Math.hypot(u-a[0]-t*x,v-a[1]-t*y)
}
const near=(line,r)=>(u,v)=>{for(let i=1;i<line.length;i++)if(segment(line[i-1],line[i],u,v)<r)return true;return false}
const disk=(c,r)=>(u,v)=>(u-c[0])**2+(v-c[1])**2<r*r
const pads=columns.map(c=>disk(c,columnRadius+.24))
const onColumn=(u,v)=>pads.some(f=>f(u,v))
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t))
const turn=(a,lo)=>a<lo?a+360:a

// 展示の位置。
export const spots={
 disc:R(710,283),tree:R(500,372),ding:R(247,487),
 pods:[{at:L(985,404),face:[-.62,.78]},{at:L(1171,344),face:[-1,.05]},{at:L(1346,358),face:[-.93,.36]}],
 moon:L(1235,352),lander:L(1128,372),sea:R(318,548),counter:R(420,708)
}
export const seaAxis=(()=>{const a=R(210,583),b=R(428,522),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l]})()
export const peachWall=[R(297,268),R(294,310),R(299,352),R(314,385),R(342,408),R(368,408),R(400,397),R(436,381)]
export const alcoves=[[R(192,478),R(193,520),R(178,555),R(150,580)],[R(200,478),R(200,540),R(208,580),R(222,604)],[R(318,478),R(328,530),R(322,575),R(306,602)],[R(322,478),R(340,522),R(370,546),R(404,548),R(440,530)]]
export const cases=[R(424,322),R(470,300),R(512,284),R(541,268)]
const lens=(back,b0,b1,front,f0,f1,grow=0)=>[...curve(back,b0,b1,back[2]),...curve(front,f0,f1,front[2]+grow)]
const ang=(c,p)=>polar(c,...p)[0]
export const moonLens=lens(arcs.moonBack,137,60.5,arcs.moonFront,-35.1,-127.3)
export const cityLens=[...curve(arcs.w5,ang(arcs.w5,L(850,575)),ang(arcs.w5,L(1140,535))),...curve(arcs.cityFront,52,143.5)]
export const seaLens=[...curve(arcs.w3,ang(arcs.w3,R(82,575)),ang(arcs.w3,R(452,530))),...curve(arcs.seaFront,47.7,146)]
export const landing=[R(502,528),R(578,503),R(612,512),R(648,566),R(612,604),R(565,574),R(520,648),R(510,664),R(424,606)]
export const shop=[R(424,606),R(510,664),R(509,739),R(325,741),R(325,642),...curve(arcs.w3o,polar(arcs.w3o,...R(325,642))[0],polar(arcs.w3o,...R(424,606))[0],16.32)]
export const drumFloor=[L(182,82),L(449,82),L(455,117),L(540,186),L(552,180),L(612,214),...curve(arcs.drumEdge,154.8,202),L(690,428),L(672,442),L(594,450),...curve(arcs.w7,-36,-215)]
export const upper=[
 ...curve(arcs.w3,-54.5,-107.5),L(1246,566),L(1182,530),...curve(arcs.w5,-53.5,polar(arcs.w5,...L(850,575))[0]),
 ...curve(arcs.hallEdge,181.5,131.5),L(1056,240),...curve(arcs.w4,119.5,38),R(345,345),R(400,312),
 ...curve(arcs.w2,116.5,polar(arcs.w2,...R(535,260))[0]),...curve(arcs.southEdge,179.2,205),R(590,500),R(488,535)
]
// 劇場。円形の客席と、北西へ張り出した舞台の弧。
// 客席の両側の壁の小口。描画側の内外2本の円弧と扉脇の折れ線に合わせる。
const stageEnd=q=>[at(arcs.stage,q,6.12),at(arcs.stage,q,5.82)]
const hallJambs=[[...stageEnd(148),L(215,330),L(172,345)],[...stageEnd(-61),L(415,480),L(415,526)],stageEnd(-39),stageEnd(128.6)]

// 円形棟へ上る3段の側は開いているので、壁の線は段の両脇で切る。
const drumDoor=hallLine.findIndex(p=>p===hallGate[0])
const wallNear=near([...hallLine.slice(drumDoor+2),...hallLine.slice(0,drumDoor+1)],.34)
const greetWall=(u,v)=>{const [a,r]=polar(arcs.greet,u,v);return r>3.2&&r<4.86&&turn(a,0)>98&&turn(a,0)<236}
const alcoveNear=alcoves.map(l=>near(l,.34)),caseNear=near(cases,.62),peachNear=near(peachWall,.4)
const discNear=near([R(603,281),R(817,285)],1.55),scrollNear=(u,v)=>{const [a,r]=polar(arcs.w1,u,v);return r>12.55&&a<-78&&a>-133}
const tables=[R(150,556),R(256,590)]
function podHit(u,v){
 for(const {at:[a,b],face:[x,y]} of spots.pods){
  const f=(u-a)*x+(v-b)*y,s=(u-a)*y-(v-b)*x
  if((f/1.9)**2+(s/2.45)**2<1&&f<1.55)return true
 }
 return false
}
function grounds(u,v){
 // 正面の扉。前庭の舗装から敷居まで、幅の内側だけを短い勾配でつなぐ。
 if(u>-15.5&&u<=-12.4&&v>-5.86&&v<-3.54)return u<-14.45?H.one:mix(0,H.one,(-12.5-u)/1.95)
 if(v>-62&&inside(hallLine,u,v)||v<=-62&&v>-73&&inside(hallLine,u,v)){
  if(wallNear(u,v)||onColumn(u,v)||greetWall(u,v)||caseNear(u,v)||discNear(u,v)||scrollNear(u,v))return
  if(disk(spots.tree,1.86)(u,v)||disk(spots.ding,1.12)(u,v)||podHit(u,v))return
  if(alcoveNear.some(f=>f(u,v))||tables.some(t=>disk(t,1.28)(u,v)))return
  if(segment(L(905,560),L(965,556),u,v)<.7)return
  // 3段の先が円形棟の床。段の前後は足の高さを連続させる。
  const [a,r]=polar(arcs.aMid,u,v)
  if(a>41&&a<126&&r>6.72&&r<11.6){
   if(a>116)return a>121?H.drum:undefined
   return
  }
  const f=polar(arcs.drumEdge,u,v)[1],step=(f-9.15)/.95
  if(step>0&&v<-62)return mix(H.one,H.drum,step)
  return H.one
 }
 // 円形棟1階の曲面壁の前。
 if(v<-66&&v>-76&&inside([L(612,236),L(680,320),L(698,410),L(672,430),L(590,440),L(528,392),L(545,330),L(528,262)],u,v)){
  if(onColumn(u,v)||polar(arcs.low,u,v)[1]<7.5)return
  return mix(H.one,H.drum,(polar(arcs.drumEdge,u,v)[1]-9.15)/.95)
 }
}
function ramps(u,v,add){
 let [a,r]=polar(arcs.aMid,u,v)
 // 1本目。中央の手すりを挟む2列。踊り場から外側の開口へ出る。
 if(a>43.5&&a<124&&r>7.36&&r<10.05&&Math.abs(r-9.1)>.27||a>43.5&&a<59&&r>7.36&&r<11.2)add(mix(H.drum,H.a,(120-a)/58))
 if(a>45.6&&a<52&&r>=10&&r<13.8)add(H.a)
 ;[a,r]=polar(arcs.w4o,u,v)
 const out=polar(arcs.bOut,u,v)[1]
 // 2本目。日中交流の浮き彫りと水墨の映像の間を南へ上り、3.20mの回廊へ出る。
 if(a>37&&a<131&&r>15.95&&out<18.95)add(mix(H.a,H.mid,(110-a)/63))
 const m=polar(arcs.midIn,u,v),o=polar(arcs.midOut,u,v)[1]
 if(m[1]>11.95&&o<21.95&&m[0]<38&&m[0]>-9&&!onColumn(u,v)&&polar(arcs.w3,u,v)[1]<16.4)add(H.mid)
 // 3本目。主室の内側を北へ戻る。
 ;[a,r]=polar(arcs.w4,u,v)
 const c=polar(arcs.cIn,u,v)
 if(a>28&&a<141&&r<12.42&&c[1]>11.34&&!onColumn(u,v))add(mix(H.mid,H.c,(a-60)/57))
 if(inside([L(1008,352),L(1058,312),L(1078,300),L(1056,222),L(1030,196),L(985,206),L(1004,276),L(1010,300)],u,v)&&!onColumn(u,v))add(H.c)
 // 4本目。円形棟の2階へ上る。
 ;[a,r]=polar(arcs.w6o,u,v)
 if(a>41&&a<127&&r>13.32&&polar(arcs.dOut,u,v)[1]<14.84)add(mix(H.c,H.ring,(a-50)/70))
}
// 円形棟の外壁。扉のある南東の柱間は弧に含めない。
function outerDrum(u,v){const [a,r]=polar(arcs.w7,u,v);return r>9.05&&(a<-34||a>144)}
function ring(u,v){
 if(v>-66||v<-92.5||!inside(drumFloor,u,v)||onColumn(u,v))return
 if(polar(arcs.drumEdge,u,v)[1]<9.92)return
 const [a,r]=polar(arcs.stage,u,v)
 // 客席の扉は東の環状通路と、廊下へ出る北西柱の脇。
 if(a>=-39&&a<=128.6&&r>5.59&&r<6.35||hallJambs.some(line=>near(line,.22)(u,v)))return
 if(r>5.4&&r<6.66&&(a>128.6&&a<148||a>-61&&a<-39))return H.ring
 if(r<5.8){
  // 3列の腰掛け。画面の中心（-126度）へ向け、間を通路にする。
  for(const d of [1.1,2.35,3.6]){
   const s=(u+10.092)*.81+(v+81.606)*.59,w=(u+10.092)*.59-(v+81.606)*.81
   if(Math.abs(s-d+.9)<.36&&Math.abs(w)>.62&&Math.abs(w)<3.4-.3*d)return
  }
  return H.ring
 }
 const t=turn(a,0)
 if(t>184&&t<286)return r<6.7?H.ring:undefined
 if(near([L(182,82),L(449,82),L(455,117),L(540,186),L(552,180)],.33)(u,v)||outerDrum(u,v))return
 return a>-62&&a<182?H.ring:undefined
}
const wayOut=[-15.17,-72.29],wayAxis=[.101,.995]
function west(u,v){
 // 円形棟2階の扉から既存の屋外廊下へ。床は既存の面と同じ勾配。
 const s=(u-wayOut[0])*wayAxis[0]+(v-wayOut[1])*wayAxis[1],d=(u-wayOut[0])*wayAxis[1]-(v-wayOut[1])*wayAxis[0]
 if(s>1.16&&s<2.18&&d>-1.6&&d<1)return H.ring
 const [a,r]=polar(arcs.w5o,u,v)
 if(a>-160&&a<-43&&r>13.02&&r<14.42)return mix(5.32,H.west,(a+143)/97)
 // 2階の扉。敷居から館内の床へ0.08m上る。
 const p=[-19.04,-48.41],x=[-.541,.841],e=(u-p[0])*x[0]+(v-p[1])*x[1],f=(u-p[0])*x[1]-(v-p[1])*x[0]
 if(e>.1&&e<1.3&&f>-1.5&&f<1.25)return f<0?H.west:mix(H.west,H.two,f)
}
function second(u,v){
 // 南端の扉は既存階段の上端が7.134mと高い。扉の手前3mで差の0.33mを渡す。
 const p=[-18.07,-27.67],e=(u-p[0])*.297+(v-p[1])*.955,f=(u-p[0])*.955-(v-p[1])*.297
 if(e>1.14&&e<3.1&&f>-.7&&f<3.6)return mix(H.out,H.two,(f-.25)/3)
 if(!inside(upper,u,v)||near([...upper,upper[0]],.34)(u,v)||onColumn(u,v))return
 if(polar(arcs.hallEdge,u,v)[1]>14.7&&v<-51.5&&u>-20.4||polar(arcs.southEdge,u,v)[1]<18.35)return
 if(inside(cityLens,u,v)||polar(arcs.cityFront,u,v)[1]<8.55&&inside(cityLens,u-.25,v))return
 if(disk(spots.moon,1.86)(u,v)||disk(spots.lander,.95)(u,v)||peachNear(u,v))return
 const s=(u-spots.sea[0])*seaAxis[0]+(v-spots.sea[1])*seaAxis[1],d=(u-spots.sea[0])*seaAxis[1]-(v-spots.sea[1])*seaAxis[0]
 if(Math.abs(s-.15)<.5&&d>0&&d<1.75)return H.two
 if((s/3.7)**2+(d/1.6)**2<1)return
 for(const q of [R(541,374),R(553,411),R(566,446)])if(disk(q,.52)(u,v))return
 return H.two
}
// 既存階段の段面を 2度刻みに読み、段の中央を連続させた高さ。
const landingWest=near([[-21.23,-23.489],[-20.628,-24.218],[-19.988,-24.911]],.22)
const landingEast=near([[-18.598,-26.19],[-17.852,-26.77],[-18.131,-27.511]],.22)
const flight=[[-132,7.134],[-130.4,7.1],[-114.8,5.3],[-109.8,5.27],[-92.8,3.6],[-87.2,3.57],[-70.6,1.88],[-65.6,1.86],[-49.8,.2],[-47,0]]
function stairs(u,v){
 const [a,r]=polar(arcs.w1o,u,v)
 if(a>-131.8&&a<-46&&r>14.72&&r<16.2){
  for(let i=1;i<flight.length;i++)if(a<=flight[i][0]){const p=flight[i-1],q=flight[i];return mix(p[1],q[1],(a-p[0])/(q[0]-p[0]))}
 }
 if(inside(landing,u,v)||inside([R(560,512),R(640,520),R(664,574),R(618,606),R(575,566)],u,v)){
  if(polar(arcs.w1o,u,v)[1]<14.72&&v>-24.2||onColumn(u,v))return
  if(inside([R(560,566),R(631,622),R(577,700),R(510,650)],u,v))return
  if(polar(arcs.w3o,u,v)[1]<16.62&&v<-28.5)return
  return a<-128||v<-24?H.out:undefined
 }
 if(inside(shop,u,v)){
  if(near([R(510,664),R(509,739),R(325,741),R(325,642)],.62)(u,v)||polar(arcs.w3o,u,v)[1]<16.95)return
  if(segment(R(388,706),R(452,706),u,v)<1.02)return
  return H.out
 }
}
export function floorP28(x,z,eye){
 const [u,v]=toLocal(x,z)
 if(v<-93||v>1.2||u<-27.6||u>.4)return
 const foot=eye-1.67
 if(foot>6.16&&u< -17.5&&u> -21.5&&v< -23.2&&v> -27.8&&(landingWest(u,v)||landingEast(u,v)))return false
 let best,far=1
 const add=h=>{const d=Math.abs(h-foot);if(h!==undefined&&d<far){far=d;best=h}}
 add(grounds(u,v));ramps(u,v,add);add(ring(u,v));add(west(u,v));add(second(u,v));add(stairs(u,v))
 if(best!==undefined)return best
 // 館の殻の中と、地上に立つ階段・廊下の下以外は共通の判定へ返す。
 if(foot<11&&inside(shell,u,v))return false
 if(foot>1.2&&foot<9&&(u< -14||v< -8))return false
}
export {gap}
