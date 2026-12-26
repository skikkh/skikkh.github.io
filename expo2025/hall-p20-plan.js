// P20 ポルトガル館の平面と通行。
// 隈研吾建築都市設計事務所が公開した1階平面図（250402_PP_1F）の画素を、通り芯の寸法
// X1–X14 = 40,350mm、Y1–Y11 = 32,460mm で換算し、既存外殻の柱と扉面に重ねた。
// u は間口（正面に向かって右が正）、d は奥から正面への距離。単位はm。
export const origin=[221.682404,157.840469],axis=[.666623,.745395]
const U=x=>1.45+(x-948)/24,D=y=>(y-328)/24-.25
const px=list=>list.map(([x,y])=>[U(x),D(y)])
// 展示室1の拡大読取り。平面図の(900,440)から3倍に広げた座標。
const near=list=>list.map(([x,y])=>[U(900+x/3),D(440+y/3)])
export const toWorld=(u,d)=>[origin[0]+axis[0]*u-axis[1]*d,origin[1]+axis[1]*u+axis[0]*d]
export const toLocal=(x,z)=>{
  const a=x-origin[0],b=z-origin[1]
  return [a*axis[0]+b*axis[1],b*axis[0]-a*axis[1]]
}
export const FLOOR=.032
// 既存外殻の扉面。面155,156,246,247の両端。
export const doorFace=[[20.76,12.66],[19.27,14.15]]
export const lobby=[[U(1346),D(574)],doorFace[0],doorFace[1],[U(1311),D(609)]]
export const roomOne=px([[965,481],[1020,466.7],[1091.7,460],[1163,467],[1230,487.7],[1266.7,508],[1308,536.7],[1346,574],[1311,609],[1296,595],[1291,599],[1371,677],[1351.7,697],[1305.7,750],[1236.7,785],[1165,798],[1088,785],[1040,760],[1020,748],[955,676.7],[953,580],[971.7,546.7],[996.7,520]])
export const passage=px([[965,481],[996.7,520],[971.7,546.7],[952.5,579],[907,561],[930,515]])
export const roomTwo=px([[907,561],[952.5,579],[948,586.7],[941,626.7],[942.7,660],[942.7,788],[918,807.7],[898,805],[871.7,826.7],[811.7,843],[730,843],[688,820],[666.7,776.7],[657,733],[655,706],[592.7,706],[592.7,525],[630,490.7],[685,467],[750,459],[815,468],[868,490],[905,523]])
export const lobbyTwo=px([[592.7,706],[655,706],[653,782.5],[595.5,782.5]])
// 出口から売店、吹き抜けのピロティまで。右側の端は既存の集会室の曲面壁に接する。
export const shop=[...px([[595.5,782.5],[653,782.5],[657.3,786],[680,828.3],[726.7,856.7],[766.7,857],[766.7,886.7],[812.7,886.7],[948,854],[976.7,849]]),
  [4.28,22.32],[3.78,23.08],[3.38,23.91],[3.08,24.78],[2.9,25.67],[2.83,26.59],[2.88,27.52],[3.03,28.3],[3.42,29.5],[3.95,30.4],
  [-1.24,30.4],[-1.13,29.75],[-1.26,28.95],[-1.73,28.24],[-2.49,27.8],...px([[723,966.7],[650,931.7],[606.7,870],[594,850]])]
// 入口は扉面から既存の袖壁の先まで、出口は綱の丈が高い中央の間口だけを専用の床へつなぐ。
export const porch=[doorFace[0],[21.48,13.34],[22.45,14.2],[21.6,15.95],doorFace[1]]
export const mouth=[[-1.24,30.4],[3.95,30.4],[2.9,31.4],[2.7,33.5],[.35,33.5],[-.05,31.2]]
// ポルトガル料理の飲食店。平面図の間仕切りと内壁の線を、既存外殻の内側へ合わせた。
// 売店とは壁で分かれ、出入口は正面の硝子の左端だけ。15番から先は厨房との受渡し台に面する。
export const tasca=[[-13.3,26.54],[-13.3,32.24],[-2.98,31.465],[-2.26,31.26],[-1.94,31.05],[-1.69,30.79],[-1.47,30.48],[-1.34,30.12],[-1.28,29.75],[-1.405,29],[-1.83,28.36],[-2.55,27.96],[-7.95,26.53],[-11.02,24.955],[-12.84,22.37],[-13.55,22.72],[-13.55,26.54]]
// 正面の硝子面。u に対する外側の d と、開口の左右・上端。三枚割りの左が来店口。
export const front=u=>31.385-.075*u
export const glazing={from:-12.61,to:-8.05,top:3.24,posts:[-11.09,-9.57]}
// 来店口から、屋外の通行格子が開く所まで。
export const hatch=[[-12.61,32],[-11.09,31.9],[-11.09,32.7],[-10.95,33.45],[-12.61,33.45]]
export const galley=[[-18.06,19.62],[-14.99,19.62],[-14.99,21.6],[-13.55,21.6],[-13.55,26.54],[-13.45,26.54],[-13.45,32.17],[-15.2,32.3],[-15.74,32.29],[-16.27,32.17],[-16.77,32],[-17.2,31.68],[-17.55,31.27],[-17.84,30.79],[-18.01,30.26],[-18.06,29.72]]
// 円形の台。平面図の下の輪。欠けは会期前の店内写真二枚から、奥の右寄りへ向くと読んだ。
export const ring={at:[-9.4,29.45],r:1,hole:.46,turn:-1.083,slot:.25}
// 壁沿いの長椅子。[座面の前縁, 背の線]
export const benches=[
  [[[-12.66,26.56],[-12.66,31.46]],[[-13.2,26.56],[-13.2,31.46]]],
  [[[-7.42,27.38],[-4.84,28.07]],[[-7.32,26.82],[-4.76,27.5]]],
  [[[-4.4,28.15],[-2.82,28.57],[-2.32,28.87],[-2.04,29.25],[-2,29.47]],[[-4.3,27.6],[-2.6,28.05],[-1.93,28.45],[-1.52,29.04],[-1.42,29.47]]],
  [[[-4.3,30.9],[-3.06,30.8],[-2.55,30.62],[-2.2,30.33],[-2.05,30.15],[-2,29.93]],[[-4.3,31.46],[-3,31.365],[-2.15,31.08],[-1.66,30.6],[-1.45,30.15],[-1.4,29.93]]],
  [[[-7.25,31.09],[-4.78,30.94]],[[-7.25,31.68],[-4.78,31.5]]]
]
// 卓は [u, d, 向き, 長さ, 奥行]。向きの先の二つの角が丸い。東側の八卓は店内写真、西側の三卓は平面図の位置。
export const tables=[
  [-12.15,27.28,0,.9,.73],[-12.15,28.99,0,.9,.73],[-12.15,30.7,0,.9,.73],
  [-6.72,27.88,3.401,.84,.75],[-5.45,28.22,.259,.84,.75],[-3.88,28.62,3.4,.84,.75],[-2.72,28.98,.55,.84,.75],
  [-6.7,30.68,3.081,.84,.75],[-5.15,30.62,-.06,.84,.75],[-3.75,30.48,3.081,.84,.75],[-2.66,30.22,-.4,.84,.75]
]
export const stools=[[-11.91,26.73],[-12.02,27.88],[-11.88,28.46],[-11.88,29.52],[-12.09,30.1],[-11.9,31.24],
  [-7.2,28.3],[-6.5,28.58],[-5.86,28.76],[-5.13,28.66],[-4.44,29.22],[-3.85,29.25],[-2.96,29.38],[-2.54,29.72],
  [-7.55,30.3],[-6.8,30.11],[-6.3,30.18],[-5.71,30.03],[-5.13,30.05],[-4.34,30.28],[-3.84,30],[-3.3,30.02]]
// 柱 [u, d, 半幅]。平面図の点線の通り芯上にある黒い角。
export const posts=[[-13.54,26.8,.22],[-7.55,26.83,.21],[-4.54,27.61,.19],[-1.5,29.7,.19],[-4.54,31.47,.19],[-7.53,31.58,.25]]
// [壁の部屋, 辺の始点番号, 開口の始まり, 終わり, 開口の高さ]
export const openings=[
  [lobby,1,.08,.94,2.5],[lobby,3,.07,.93,2.4],[roomOne,7,.07,.93,2.4],
  [roomOne,22,.08,.92,2.4],[passage,0,.08,.92,2.4],[passage,3,.06,.94,2.4],[roomTwo,0,.06,.94,2.4],
  [roomTwo,14,.2,.88,2.4],[lobbyTwo,0,.12,.8,2.4],[lobbyTwo,2,.15,.89,2.4],[shop,0,.11,.85,2.4],[tasca,1,.0669,.2141,3.18]
]
export function inside(poly,u,d){
  let hit=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[x,y]=poly[j]
    if((b>d)!==(y>d)&&u<(x-a)*(d-b)/(y-b)+a)hit=!hit
  }
  return hit
}
export function gap(u,d,[a,b],[x,y]){
  const e=x-a,f=y-b,t=Math.max(0,Math.min(1,((u-a)*e+(d-b)*f)/(e*e+f*f||1)))
  return Math.hypot(u-a-t*e,d-b-t*f)
}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
// 部屋の外周から扉の開口を除いた実壁。描画と衝突判定の両方がこの配列を使う。
export function solidWalls(room){
  const out=[]
  room.forEach((a,i)=>{
    const b=room[(i+1)%room.length],cut=openings.find(o=>o[0]===room&&o[1]===i)
    // 売店の正面は扉のない開放部。
    if(room===shop&&i===19)return
    if(!cut)return out.push([a,b])
    out.push([a,mix(a,b,cut[2])],[mix(a,b,cut[3]),b])
  })
  return out
}
// 五つの展示台。背骨の点と半幅。A–Dは平面図、Eは公開写真2方向の方位差からの推定。
// top は天面が一体になる区間の始まり。
const island=(name,at,width,top)=>({name,top,spine:near(at),width:width.map(v=>v/72)})
export const islands=[
  island('海洋技術の画面',[[617,122],[662,152],[692,208],[694,268],[668,322],[640,356],[612,384]],[27,40,44,46,52,56,50],.6),
  island('海の画面',[[240,408],[243,455],[252,512],[286,566],[330,598],[368,618],[392,624]],[36,42,46,52,56,56,46],.58),
  island('日本語になった言葉',[[446,838],[486,866],[530,892],[584,912],[640,922],[682,918],[708,908]],[24,40,50,57,59,56,46],.3),
  island('日葡交流史',[[1232,782],[1226,826],[1190,866],[1118,884],[1046,862],[996,832],[968,808]],[28,40,46,50,56,62,56],.52),
  {name:'地球儀',top:.6,spine:[[11.3,7.1],[11.12,7.75],[11.1,8.4],[11.22,9.05],[11.45,9.6],[11.66,10],[11.8,10.25]],width:[.38,.5,.56,.62,.7,.74,.66]}
]
export function spline(list,n,closed=false){
  const out=[],m=list.length,at=i=>closed?list[(i+m)%m]:list[Math.max(0,Math.min(m-1,i))]
  const spans=closed?m:m-1
  for(let j=0;j<(closed?n:n+1);j++){
    const v=j*spans/n,i=Math.min(spans-1,Math.floor(v)),t=v-i
    const [a,b,c,e]=[at(i-1),at(i),at(i+1),at(i+2)]
    out.push(b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t*t+(3*b[k]-a[k]-3*c[k]+e[k])*t*t*t)))
  }
  return out
}
// 台の輪郭。背骨の from から先端までを左右へ広げ、両端を丸める。点数は from によらず一定。
export function outline(o,from=0,trim=0,to=1){
  const dense=spline(o.spine.map((p,i)=>[...p,o.width[i]]),60),n=22,cap=9,left=[],right=[]
  const pick=t=>{const v=t*60,i=Math.min(59,Math.floor(v)),f=v-i;return dense[i].map((x,k)=>x+(dense[i+1][k]-x)*f)}
  const ring=[]
  for(let i=0;i<=n;i++){
    const t=from+(to-from)*i/n,p=pick(t),a=pick(Math.max(0,t-.02)),b=pick(Math.min(1,t+.02))
    const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(b[0]-a[0])/l,y=(b[1]-a[1])/l,r=Math.max(.05,p[2]-trim)
    left.push([p[0]-y*r,p[1]+x*r]);right.push([p[0]+y*r,p[1]-x*r])
    if(i===0||i===n)ring.push([p,x,y,r])
  }
  const arc=([p,x,y,r],sign)=>Array.from({length:cap-1},(_,k)=>{
    const t=Math.PI*(k+1)/cap,c=Math.cos(t),s=Math.sin(t)*.86*sign
    // 端は円弧より平らな角丸。
    const q=v=>Math.sign(v)*Math.abs(v)**.82
    return [p[0]-y*r*q(c)*sign+x*r*q(s),p[1]+x*r*q(c)*sign+y*r*q(s)]
  })
  return [...left,...arc(ring[1],1),...right.reverse(),...arc(ring[0],-1)]
}
// 映像帯の下端の平面位置。図中の三重線。
export const ribbon=near([[575,95],[640,112],[700,165],[733,235],[725,305],[690,355],[665,400],[666,455],[700,500],[760,520],[820,500],[856,445],[858,380],[846,315],[840,250],[862,200],[912,181],[1000,190],[1080,225],[1142,275],[1170,335],[1162,385],[1128,440],[1100,492],[1096,550],[1122,602],[1190,642],[1240,690],[1262,750],[1250,820],[1218,880],[1160,920],[1080,940],[1000,925],[920,898],[850,885],[795,902],[748,935],[690,972],[630,983],[560,965],[495,925],[448,868],[420,808],[405,745],[402,690],[386,645],[335,612],[272,580],[236,530],[226,478],[232,415],[252,350],[292,272],[360,205],[450,142]])
// 売店の什器。集会室側の棚、階段壁の棚、可動の机と階段前の仕切り。
export const wallShelf=px([[817,892],[944,861.5]]),roundShelf=[[3.62,23.05],[2.98,24.42]]
export const stampDesk=[[-8.86,21.9],[-7.72,22.42]]
export const tableBack=[[.42,24.42],[-.12,24.3],[-.74,24.52],[-1.1,25.08],[-1.06,25.72]]
// 商品台。既設の窓口の背面から裏側まで、最下段の張出しを含む外形。
export const tableFront=[[.42,24.94],[.2,25.1],[-.02,25.45],[-.16,25.85],[-.3,25.92],[-.62,25.86]]
export const tableGrow=(list,k)=>list.map(([u,d])=>[-.32+(u+.32)*k,25.1+(d-25.1)*k])
const table=[...tableGrow(tableBack,1.2),...tableFront.slice().reverse()]
// 開いた両開き戸。[部屋, 辺の番号, 開く側, 大きい方の戸の側]
export const doorSets=[[lobby,3,-1,1],[passage,0,1,1],[passage,3,-1,-1],[lobbyTwo,0,1,1],[shop,0,1,1]]
export function doorLines([room,i,turn,side]){
  const [,,t,s,h]=openings.find(o=>o[0]===room&&o[1]===i),a=room[i],b=room[(i+1)%room.length]
  const x=b[0]-a[0],y=b[1]-a[1],n=Math.hypot(x,y),span=n*(s-t),out=[-y/n*turn,x/n*turn]
  // 平面図の扉は親子。大きい方と小さい方の比は約 5:3。
  const wide=span*.62,small=span-wide,l=mix(a,b,t),m=mix(a,b,s)
  return (side>0?[[l,wide],[m,small]]:[[l,small],[m,wide]]).map(([e,len])=>({e,len,h,out,along:[x/n,y/n],end:[e[0]+out[0]*(len+.05),e[1]+out[1]*(len+.05)]}))
}
// 受付の左壁から約45cm張り出す織物作品と、扉面の前に下がる既設の綱。
const artwork=[[16.99,11.88],[18.62,13.51]],hanging=[20.62,13.32]
const furniture=[[wallShelf[0],wallShelf[1],.47],[roundShelf[0],roundShelf[1],.42],[stampDesk[0],stampDesk[1],.5],
  [[2.385,24.45],[2.385,25.52],.38],[[-6.2,22.3],[-6.2,23.25],.2]]
const zones=[porch,lobby,roomOne,passage,roomTwo,lobbyTwo,shop,mouth,tasca,hatch]
const rooms=[lobby,roomOne,passage,roomTwo,lobbyTwo,shop,tasca]
const walls=rooms.flatMap(solidWalls)
const stands=islands.map(o=>outline(o))
const leaves=doorSets.flatMap(doorLines)
const limit=.25
// 飲食店の什器。人の半幅を約17cm見込み、長椅子・卓・腰掛・台・柱の中へは入れない。
const seats=benches.map(([a,b])=>[a,[...a,...b.slice().reverse()]])
const boards=tables.map(([u,d,a,w,l])=>{const x=Math.cos(a)*(w-l)/2,z=Math.sin(a)*(w-l)/2;return [[u-x,d-z],[u+x,d+z],l/2+.14]})
function dining(u,d){
  if(Math.hypot(u-ring.at[0],d-ring.at[1])<ring.r+.2)return true
  if(stools.some(([a,b])=>Math.hypot(u-a,d-b)<.37)||boards.some(([a,b,r])=>gap(u,d,a,b)<r))return true
  if(posts.some(([a,b,r])=>Math.max(Math.abs(u-a),Math.abs(d-b))<r+.2))return true
  // 来店口の左に床まで下がる既設の綱。
  if(Math.hypot(u+12.75,d-33)<.24)return true
  return seats.some(([edge,area])=>inside(area,u,d)||edge.some((p,i)=>i&&gap(u,d,edge[i-1],p)<.18))
}
// 既存の外殻がつくる館の範囲。この内側で通路に当たらない所は壁の中や事務室。
const shell=[[-18.2,0],[18.05,0],[18.05,4.64],[20.11,4.64],[21.57,13.25],[20.76,12.66],[19.27,14.15],[21.54,16.3],[23,20],[20.9,24.7],[19.5,23.3],[16.8,22.3],[15.5,23],[16.8,26.6],[15.6,30.2],[4.5,31],[3.95,30.4],[-1.24,30.4],[-3,31.6],[-15.2,32.5],[-18.2,29.7]]
export function level(u,d,blocked){
  if(u<-19||u>23.4||d<-.6||d>33.6)return
  const zone=zones.find(o=>inside(o,u,d))
  if(!zone)return inside(shell,u,d)?false:undefined
  for(const [a,b] of walls)if(gap(u,d,a,b)<limit)return false
  for(const l of leaves)if(gap(u,d,l.e,l.end)<.17)return false
  if((zone===lobby||zone===roomOne||zone===porch)&&(gap(u,d,...artwork)<.55||Math.hypot(u-hanging[0],d-hanging[1])<.16))return false
  if(zone===porch&&(gap(u,d,[20.76,12.66],[21.48,13.34])<limit||gap(u,d,[19.27,14.15],[21.54,16.3])<limit))return false
  if(zone===roomOne)for(const o of stands){
    if(inside(o,u,d))return false
    for(let i=0;i<o.length;i++)if(gap(u,d,o[i],o[(i+1)%o.length])<.2)return false
  }
  if(zone===shop||zone===mouth){
    for(const [a,b,r] of furniture)if(gap(u,d,a,b)<r)return false
    if(inside(table,u,d))return false
    for(let i=0;i<table.length;i++)if(gap(u,d,table[i],table[(i+1)%table.length])<.16)return false
    if(blocked?.(u,d))return false
  }
  if((zone===tasca||zone===hatch)&&dining(u,d))return false
  // 来店口の外は屋外の地面の高さ。
  return zone===hatch&&d>front(u)?0:FLOOR
}
