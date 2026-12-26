// リングサイドマーケットプレイス東の西側4区画（C-101〜C-104）。寸法と什器の配置、歩ける範囲。
// u は東、v は手前（大屋根リング側）、単位は m。市場の店構え market-bays.js と同じ原点と向きを使う。
// 間仕切りは協会「営業参加店舗資料集」C棟平面図（14.4m×2、9.0m×2）を、実測済みの戸と方立の位置に合わせた。
export const X=182.858,Z=-305.846,C=.95794036,S=.28696737
export const at=(x,z)=>[C*(x-X)+S*(z-Z),C*(z-Z)-S*(x-X)]
export const toWorld=(u,y,v)=>[X+C*u-S*v,y,Z+S*u+C*v]
export const F=.018,WEST=-4.49,EAST=4.597,LIMIT=4.40
// 店の境。韓国市場と隣のトイレ、カレー店、ソウル、うどん。最後の境から東は別の担当。
export const edges=[-42.27,-28.645,-13.63,-4.035,LIMIT]
export const doors=[[-37.84,WEST],[-30.56,WEST],[-18.13,WEST],[-8.6,EAST],[.53,EAST]]
export const half=.96

// 讃岐うどんの撮影位置は戸口（東1.8、手前4.4）。消失点と腰壁の高さから卓・立食台・開口の位置を求めた。
export const udon={
  wall:-5,small:[-3.81,-2.39],main:[-1.95,2.91],head:2.75,counter:[-1.95,3.3,-9.52,-8.9],
  rows:[2.35,.47,-1.3,-3.1],cols:[[-3.32,1.17],[-1.18,1.25]],depth:.78,
  stand:[[1.72,4.34,-2.3,-1.8],[1.42,4.34,-4.05,-3.6]],
  ice:[2.55,3.85,3.1,4.28],steel:[3.62,4.34,1.75,3.05],high:[[3.98,.42],[3.98,1.2]],
}
// ソウル Live！の境の梁は平面図の柱列（手前から9.6m）と一致する。
export const seoul={
  band:-5,rows:[1.7,0,-1.7,-3.4],centre:[-10.1,-8.75],size:[1.34,.75],side:-4.95,
  wall:[2.7,1.1,-.5,-2.1,-3.7],back:[-6.4,-7.9],inner:[[-9.7,-6.3],[-8.36,-6.3]],
  fridge:[-13.52,-12.75,-5,-3.2],rack:[-13.5,-12.9,-2.6,-1.2],stools:[-13.45,-12.95,-.95,-.35],
  posts:[[-11.4,-5],[-6.25,-5],[-9.2,-9.24]],desk:[-13.55,-12,-9.95,-6.1],till:[-12,-6.1,-9.95,-9.3],tray:[-5.95,-5.05,-9.55,-9.08],
}
export const curry={
  wall:-9.2,bench:[-28.45,-21.05,-9.2,-8.62],tables:[-27.65,-26.05,-24.45,-22.85,-21.25],line:-8.02,
  pairs:[-27.4,-25.5,-23.6,-21.7],window:-5.16,counter:[-19.3,-13.8,-7.5,-6.85],
  poles:[[-22.9,-3.52],[-21.2,-3.52],[-19.72,-3.52],[-15.05,-3.62]],
}
export const mart={
  racks:[[-42.18,-41.7,-6.15,-5.15],[-42.18,-41.7,-7.17,-6.17]],fridge:[-42.18,-41.42,-8.13,-7.4],
  sill:[-41.4,-39.6,-5.2,-4.74],deck:[-35.15,-34.35,-7.9,-5.5],tier:[-34.35,-33.85,-7.9,-5.5],
  noodles:[-39.1,-37.6,-9.4,-8.5],box:[-32.6,-31.4,-9.3,-8.5],desk:[-36.2,-33.6,-11.3,-10.7],chairs:[[-29.3,-10.6],[-29.3,-11.3]],
}
const near=(c,w,d)=>[c[0]-w/2,c[0]+w/2,c[1]-d/2,c[1]+d/2]
// 卓は、背もたれまで含めた椅子の占める幅で止める。
const blocks=[
  [...mart.racks,mart.fridge,[-42.27,-39.6,-5.2,-4.74],[-35.15,-33.85,-7.9,-5.5],mart.noodles,mart.box,[-36.2,-33.6,-14,-10.7],...mart.chairs.map(p=>near(p,.52,.5))],
  [curry.bench,[-19.3,-13.7,-9.3,-6.85],
    ...curry.tables.map(u=>[u-.575,u+.575,-8.6,-7.08]),...curry.pairs.map(u=>[u-.8,u+.8,-5.5,-4.6])],
  [seoul.fridge,seoul.rack,seoul.stools,seoul.desk,[-12,-6.05,-14,-9.3],seoul.tray,[-6.32,-4,-5.06,-4.94],
    ...seoul.posts.map(p=>near(p,.16,.16)),
    ...seoul.rows.map(v=>[-10.78,-8.07,v-.78,v+.78]),...seoul.inner.map(p=>near(p,1.34,1.56)),
    ...[...seoul.wall,...seoul.back].map(v=>[-5.55,-4.1,v-.74,v+.74])],
  [...udon.stand,[2.55,LIMIT,3.1,EAST],udon.steel,...udon.high.map(p=>near(p,.56,.56)),
    ...udon.rows.flatMap(v=>udon.cols.map(([u,w])=>[u-w/2,u+w/2,v-.8,v+.8]))],
]
export {blocks}
// 客が入れる室内だけ。厨房、カウンターの内側、壁の裏は含めない。
const rooms=[
  [[-42.2,-28.72,-14.02,WEST]],
  [[-28.57,-13.78,curry.wall,WEST]],
  [[-13.55,-4.11,-9.6,EAST]],
  [[-3.96,4.35,udon.wall+.08,EAST],[-1.95,2.91,udon.counter[3],udon.wall+.3]],
]
const M=.19
export function access(x,z,eye){
  if(x<137||x>192||z<-335||z>-296||eye>3.4)return
  const [u,v]=at(x,z)
  if(u<edges[0]||u>=LIMIT||v<-14.15)return
  const east=u>edges[2],g=east?EAST:WEST
  if(v>g+1.75)return
  const door=doors.find(d=>d[1]===g&&Math.abs(d[0]-u)<half-.15)
  if(v>g+.3){
    if(!east&&curry.poles.some(p=>Math.hypot(p[0]-u,p[1]-v)<.24))return false
    if(!east&&u>-22.95&&u<-19.7&&Math.abs(v+3.52)<.13)return false
    return door?0:undefined
  }
  if(v>g-.26)return door?(v>g+.06?0:F):false
  const k=u<edges[1]?0:u<edges[2]?1:u<edges[3]?2:3
  if(!rooms[k].some(([a,b,c,d])=>u>a+M&&u<b-M&&v>c+M&&v<d))return false
  for(const [a,b,c,d]of blocks[k])if(u>a-M&&u<b+M&&v>c-M&&v<d+M)return false
  return F
}
