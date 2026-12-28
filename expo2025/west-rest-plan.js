// 団体休憩所 西（L78）の配置。描画と通行判定が同じ数値を使う。
// 局所座標は group-roofs.js と同じ。uは長手で北向き、vは低い軒（通路側）へ増加。単位m。
// 協会VR Kaze-32・36・38・39を10m間隔の柱芯から標定し（残差0.3〜1.5画素）、座面と天板の高さの水平面へ投影して測った。
// 「推定」と書いた列は、測った列の間隔を写真で続きが見える範囲へ延ばしたもの。
export const roofs={
  // 中心、長手軸、屋根下面の切片と勾配（group-roofs.js の現行値）、海側と通路側の柱芯
  A:{id:166,key:'27',at:[-794.091,-473.793,.554176,-.832399],h:5.6285,s:-.14176,eave:5.62,
    back:[-4.59,-4.56,-4.61,-4.57,-4.61,-4.55,-4.61,-4.56,-4.75,-4.73],front:[4.50,4.53,4.49,4.51,4.52,4.52,4.49,4.53,4.34,4.35]},
  B:{id:154,key:'25',at:[-739.841,-555.381,.554176,-.832399],h:6.078,s:-.1515,eave:5.55,
    back:[-4.66,-4.62,-4.66,-4.65,-4.66,-4.64,-4.67,-4.66,-4.79,-4.80],front:[4.42,4.46,4.41,4.46,4.44,4.46,4.44,4.41,4.28,4.29]},
  C:{id:156,key:'25',at:[-685.437,-636.955,.554178,-.832398],h:6.3165,s:-.15146,eave:5.58,
    back:[-4.67,-4.66,-4.68,-4.70,-4.66,-4.64,-4.70,-4.68,-4.84,-4.84],front:[4.42,4.45,4.41,4.42,4.39,4.44,4.41,4.44,4.26,4.27]}
}
export const columnU=i=>(i-4.5)*10
const row=(us,v)=>us.map(u=>[u,v])
const steps=(from,to,n)=>Array.from({length:n},(_,i)=>+(from+(to-from)*i/(n-1)).toFixed(2))

// 実物の床は通路側の柱から海側の柱へ約0.2m下がる（海側の柱の足元の見かけの高さから）。この地形は平らなので、
// 座面の高さをその分だけ下げて投影し直した平面位置を使う。補正すると隣り合うVR2地点の列が0.3m以内で揃う。
// A：屋根の下は長椅子だけの列、柱列の線上に卓の組。
const aWest=[-43.4,-40.8,-38.1,-35.4,-32.8,-30.1,-27.5,-24.8]           // 推定（Kaze-39の西向きに列の続きが見える）
const aNear=[-22.2,-19.4,-16.6,-13.5,-10.45,-7.7]                       // Kaze-39
const aMiddle=[-5,-2.05,1.2,4.1,7.3,10.5,13.8]                          // Kaze-38
const aLink=[16.2,18.5]                                                // 推定
const aEast=[20.85,23.5,25.95,29.15,31.95,34.65,37.8,40.5,43.2]         // Kaze-36。40.5と43.2は推定
const aAll=[...aWest,...aNear,...aMiddle,...aLink,...aEast]
const benchA=[
  ...row(aAll,-1.63),...row(aAll,-.62),...row(aAll,.52),...row(aAll,1.37),
  ...row(aAll,2.72) // 南端は2025年8月30日の写真で五列と分かる
]
// 卓の組 [u, v, 白い折り畳み卓か]。長椅子2台を含む。VRで天板の上に横倒しの長椅子が載るのは閉場中の姿なので床へ下ろす。
const seaA=[
  -43.4,-41.1,-38.8,-36.4,-33.5,-31.2,-28.9,-26.4,-23.4,-21,-18.7, // 推定
  -16.45,-12.15,-8.9,-6.7,-2.2,1.9,3.92,7.8,10,12.6,17.2,          // Kaze-38・39（17.2は推定）
  20.35,22.7,26.7,29.8,31.85,33.9,36.1,38.6,41.2,43.7              // Kaze-36（38.6から先は推定）
].map(u=>[u,-4.42,u<-33?0:1]) // 南端の五組は8月30日の写真で木の卓
// B：卓1台と長椅子2台の組が四列。海側から二列目と三列目の間が通り抜けの通路（来場者の夕景で幅約1.7m）。
// 通路側の2.4、7.1、10.35 と海側の3.95、7.25 は Kaze-32 の実測、残りは同じ間隔の推定。
const bU=[-43.2,-39.9,-36.6,-33.3,-30,-26.7,-23.4,-20.1,-16.8,-13.5,-10.2,-6.9,-3.6,-.9,2.4,7.1,10.35,13.6,16.9,20.2,23.5,26.8,30.1,33.4,36.7,40,43.2]
// 柱列の線上に置く組は、10mの柱間に三つ。
const bays=Array.from({length:9},(_,i)=>[-3.05,0,3.05].map(k=>+((i-4)*10+k).toFixed(2))).flat()
// 光る像の正面（u=0）は2025年9月1日の写真で床が空いているので、海側の組を置かない。
const setB=[...bU.map(u=>[u,3.12,1]),...bU.map(u=>[u,.85,1]),...bU.map(u=>[u,-2.35,0]),...bays.filter(u=>u).map(u=>[u,-4.5,0])]
// C：Kaze-07の南向き（残差1.0画素）で測った列。通路側と海側の二列が卓の組、その間に長椅子が一列。長手の間隔は推定。
const cU=steps(-43.2,43.2,28)
const setC=[...[2.15,-1.68].flatMap(v=>cU.map(u=>[u,v,0])),...bays.map(u=>[u,-3.98,0])]
export const seats={
  A:{benches:benchA,sets:seaA},
  B:{benches:[],sets:setB},
  C:{benches:row(cU,.3),sets:setC}
}
// 卓と長椅子の寸法。東の団体休憩所の同型品と、VRの投影（長さ1.71〜1.75、座面の奥行0.33〜0.36）から。
export const size={bench:[1.8,.35,.44],table:[1.8,.6,.72],reach:.58}

// 番号札。[文字, u, v, 面の向き(rad、0で通路側を向く、正で北寄り)]。
// 通路側はVRの足元の位置、海側は柱列の線上。A-1は位置が推定。面は通路に沿う向きで、A-4〜A-8は写真3枚、A-2はKaze-36の左右の高さの差から。
// 南端の三枚は裏だけが写り、番号を読めない。
const inland=1.27,south=-1.41
export const boards={
  A:[['A-1',42.4,4.6,south],['A-2',33.9,4.6,south],['A-4',17.4,4.4,inland],['A-5',8.6,4.4,inland],['A-6',-2.1,4.3,inland],['A-7',-8.8,4.4,inland],['A-8',-17.3,4.4,inland],['',-39.5,4.4,inland],
    ['A-2',32.4,-5.42,0],['A-3',23.4,-5.42,0],['A-4',16,-5.42,0],['A-5',6.6,-5.42,0],['A-7',-11.1,-5.42,0],['A-8',-20,-5.42,0],['',-30.1,-5.42,inland],['',-39.5,-5.42,inland]],
  B:[['B-4',14.4,4.4,-.25],['B-5',5.75,4.2,inland],['B-6',-3.2,4.4,inland],['B-7',-12,4.4,inland],
    ['B-4',11.25,-5.42,0],['B-5',4.7,-5.42,0],['B-6',-4.8,-5.42,0]],
  // Cは札の裏面だけが写り、番号を読める資料がない。番号を書かずに置く。
  C:[['',43.6,4.42,south],['',33.6,4.42,south],['',23.6,4.42,south],['',13.6,4.42,south]]
}
// 自立する縦型の案内。[区画の文字, u, v, 向き]
export const pillars={A:[['A',34.8,5.5,0]],B:[['B',5.3,5.85,0]],C:[]}

// 銀色の柵。通路側は柱の外0.3m。VRは開場前で全て閉じている。
// Bの gates は開場中の2025年9月1日の写真（案内の南隣と、柵2枚を挟んだ北側が開く）。Aは8月30日の写真で27.3から北が開く（北の端は推定）。
// Aの35.4、Bの-34.4、Cの二つは、案内の隣が開くBの並びに倣った推定。ends は端を閉じる横柵、sea は海側の銀色の柵。
export const rails={
  A:{v:4.86,from:-46.1,to:45.6,gates:[[27.3,31.4],[35.4,38.2]],ends:[[-46.1,-5.75,4.86]],sea:[[-46.1,-23.2,-5.75],[25,45.4,-5.75]]},
  B:{v:4.86,from:-45.6,to:45.6,gates:[[2.2,4.8],[9.2,13.4],[-34.4,-31.8]]},
  C:{v:4.86,from:-45.6,to:45.6,gates:[[-40.6,-38],[1.4,4]],ends:[[45.6,-5.75,4.86]],sea:[[-45.6,45.6,-5.75]]}
}
export const panel=2
// 柵1枚ずつの両端 [u,v,u,v]
export function panels(k){
  const {v,from,to,gates,ends=[],sea=[]}=rails[k],out=[],cuts=[from,...[...gates].sort((a,b)=>a[0]-b[0]).flat(),to]
  const run=(u,w,U,W)=>{
    const n=Math.max(1,Math.round(Math.hypot(U-u,W-w)/panel))
    for(let i=0;i<n;i++)out.push([u+(U-u)*i/n,w+(W-w)*i/n,u+(U-u)*(i+1)/n,w+(W-w)*(i+1)/n])
  }
  for(let i=0;i<cuts.length;i+=2)run(cuts[i],v,cuts[i+1],v)
  for(const [u,a,b]of ends)run(u,a,u,b)
  for(const [a,b,w]of sea)run(a,w,b,w)
  return out
}
// 白い柱と鎖。海側の植え込みの手前に続く。Bの中ほどは光る像の囲いで途切れ、Aの両端とCは銀色の柵になる。
// VRではAの通路側 v≒3 にも鎖が張られているが、閉場中の姿。開場中の8月30日の写真には無いので置かない。
const edge=(from,to,v)=>{const n=Math.max(2,Math.round((to-from)/2.15)+1);return steps(from,to,n).map(u=>[u,v])}
export const chains={
  A:[edge(-22.6,24.0,-5.7)],
  B:[edge(-48.5,-2.1,-5.7),edge(1.5,48.5,-5.7)],
  C:[]
}
// 植え込みの範囲と黒い網の柵。柵の天端は歩く面から約0.73m（足元は一段低い）。
export const hedge={from:-49,to:49,near:-5.95,far:-7,fence:-7.15,top:.73}
// 監視カメラの付いた暗色の柱。A・Bそれぞれ2地点の方位の交点から。
export const poles={A:[[-38,-7.55],[9.1,-7.55]],B:[[10.95,-7.55]],C:[]}
// 排水蓋。縦樋のある柱から北へ1.55m、柵の外側。
// 西Aの幕前の2枚は285-4・284-1と06OC95762Dの暗い約0.45m角の中心で補正。
export const grates=k=>roofs[k].front.map((_,i)=>{
  if(k==='A'&&(i===2||i===3))return [columnU(i)-.78,5.61]
  return [columnU(i)+1.55,5.46]
}).filter(([u])=>u<45.5)

// EXPOサンセットビアテラス（2025年7月19日〜10月13日）の門と、夜に光るミャクミャクの像。どちらもBの前。
// 門は Kaze-32 の足元三点と天端から。u=左右の足の内外、v=足の前後、h=足の台・桁下・天端。
export const arch={left:[4,4.86],right:[9.73,10.6],foot:[15,17.3],pier:[15.95,16.4],h:[.4,2.74,3.65]}
// 像は Kaze-32 の方位と2025年9月1日の写真。囲いは [u0,u1,v0,v1]。
export const figure={at:[-.55,-6.12],pen:[-1.6,.5,-6.75,-5.55]}
// 通行を塞ぐ範囲 [u0,u1,v0,v1]。体の半幅として0.12mを足す。
const M=.12
export function solids(k){
  const r=roofs[k],{benches,sets}=seats[k],out=[],[L,D]=size.bench
  const add=(u,v,a,b)=>out.push([u-a-M,u+a+M,v-b-M,v+b+M])
  for(let i=0;i<10;i++){add(columnU(i),r.back[i],.1,.1);add(columnU(i),r.front[i]+.02,.1,.32)}
  for(const [u,v]of benches)add(u,v,L/2,D/2)
  // 卓と座面の間は0.1mほどしかなく通れないので、組ごとに一つの範囲にする。
  for(const [u,v]of sets)add(u,v,L/2,size.reach+D/2)
  for(const [,u,v]of boards[k])add(u,v,.24,.24)
  for(const [,u,v]of pillars[k])add(u,v,.3,.3)
  for(const [u,v,U,V]of panels(k))out.push([Math.min(u,U)-M,Math.max(u,U)+M,Math.min(v,V)-M,Math.max(v,V)+M])
  for(const line of chains[k])for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i]
    out.push([Math.min(a,c)-M,Math.max(a,c)+M,Math.min(b,d)-M,Math.max(b,d)+M])
  }
  // 植え込みと網の柵。
  out.push([hedge.from-M,hedge.to+M,hedge.fence-M,hedge.near+.1])
  if(k==='B'){
    for(const [a,b]of [arch.left,arch.right])out.push([a-M,b+M,arch.foot[0]-M,arch.foot[1]+M])
    const [a,b,c,d]=figure.pen;out.push([a-M,b+M,c-M,d+M])
  }
  return out
}
