// C09 夜の地球。館座標（X=正面に向かって左、Z=奥、原点は背面の右隅）と通行面。
// 外周と両扉はb6.datの実寸。間仕切りと什器は会期写真・映像からの比例推定で、根拠は調査/返却/根拠.md。
export const origin=[24.303709,-200.0357],cosine=.97171229,sine=.23616767
export const toWorld=(x,z)=>[origin[0]+cosine*x-sine*z,origin[1]+sine*x+cosine*z]
export const toLocal=(X,Z)=>{const a=X-origin[0],b=Z-origin[1];return [a*cosine+b*sine,b*cosine-a*sine]}
export const level=.02
export const shell={x0:0,x1:14.523,z0:-34.357,z1:0}
// 扉の開口。[X最小, X最大]、上端3.016m。
export const doors={entry:[8.976,12.677],exit:[1.807,5.508],top:3.016}
export const inner={x0:.13,x1:14.39,z0:-34.2,z1:-.14}
export const partition=[7.12,7.4],lobby=-32.42,story=[-26.95,-26.55],drape=-16.5
// 開口は [X最小, X最大]。暖簾と幕は人が通る幅だけ開けて留める。
export const gaps={noren:[7.88,9.08],movie:[9.75,12.0],hall:[10.05,11.55],epilogue:[2.95,4.45]}
export const nameWall=[9.5,11.95]
export const vitrine={x:7.26,z:-8.2,half:2.1,top:3.12,base:.15}
// 都市パネル。向きは館内側の法線。北京の位置は東京と対称とした推定。
export const cities=[
  {id:'beijing',x:14.39,z:-2.4,n:[-1,0]},
  {id:'london',x:9.92,z:-.14,n:[0,-1]},
  {id:'newyork',x:4.6,z:-.14,n:[0,-1]},
  {id:'tokyo',x:.13,z:-2.4,n:[1,0]}
]
export const caseWidth=1.62,caseDepth=.62
// 工芸の展示台は間仕切り側に4台。z中心の並びは幕側から出口側。
export const counters=[-20.6,-22.75,-24.9,-27.05],counterSize=[.72,1.55]
export const booth={x:.13,z:-29.6,depth:.62,width:2.1}
const solids=[]
// 布の開口は、寄せたひだの分だけ通行幅を内側に取る。
const inset=([a,b])=>[a+.06,b-.06]
const solid=(x0,x1,z0,z1)=>solids.push([x0,x1,z0,z1])
const wallWithGap=(z0,z1,x0,x1,holes)=>{
  let a=x0
  for(const [l,r] of holes){if(l>a)solid(a,l,z0,z1);a=r}
  if(x1>a)solid(a,x1,z0,z1)
}
solid(partition[0],partition[1],inner.z0,drape)
wallWithGap(lobby-.06,lobby+.06,partition[1],inner.x1,[inset(gaps.noren)])
wallWithGap(story[0],story[1],partition[1],inner.x1,[gaps.movie])
wallWithGap(drape-.09,drape+.09,inner.x0,inner.x1,[inset(gaps.epilogue),inset(gaps.hall)])
solid(vitrine.x-vitrine.half,vitrine.x+vitrine.half,vitrine.z-vitrine.half,vitrine.z+vitrine.half)
for(const {x,z,n} of cities){
  if(n[0])solid(Math.min(x,x+n[0]*caseDepth),Math.max(x,x+n[0]*caseDepth),z-caseWidth/2,z+caseWidth/2)
  else solid(x-caseWidth/2,x+caseWidth/2,z-caseDepth,z)
}
for(const z of counters)solid(partition[0]-counterSize[0],partition[0],z-counterSize[1]/2,z+counterSize[1]/2)
solid(booth.x,booth.x+booth.depth,booth.z-booth.width/2,booth.z+booth.width/2)
// 映像室の奥、幕の手前に立つ仕切り帯の2組。
export const ropes=[[7.75,-17.75,9.35,-17.75],[12.2,-17.75,13.95,-17.75]]
for(const [x0,z0,x1,z1] of ropes)solid(x0,x1,z0-.05,z1+.05)
// 受付で使わない左の暖簾を閉じる帯、映像室の入口に絞った幕、出口の内側の幕。
export const closing=[nameWall[1]+.35,lobby-.42,inner.x1-.25],exitDrape={z:-33.86,x:[1.35,5.95],gap:[2.75,4.75]}
// 展示室から出る幕の脇に立つ矢印の案内台。
export const guidePost={x:2.2,z:-15.75}
solid(guidePost.x-.13,guidePost.x+.13,guidePost.z-.09,guidePost.z+.09)
solid(closing[0],closing[2],closing[1]-.05,closing[1]+.05)
solid(gaps.movie[0],gaps.movie[0]+.36,...story);solid(gaps.movie[1]-.36,gaps.movie[1],...story)
wallWithGap(exitDrape.z-.05,exitDrape.z+.05,...exitDrape.x,[[exitDrape.gap[0]+.16,exitDrape.gap[1]-.43]])
export const obstacles=solids
const body=.26
// 開いた扉板の蝶番X、開く向き、壁に沿う長さと壁から離れる量。
export const leaves=[[doors.entry[0],-1],[doors.entry[1],1],[doors.exit[1],1],[doors.exit[0],-1]],leaf=[1.585,.915]
const within=(v,[a,b],m)=>v>a+m&&v<b-m
const touches=(x,z)=>{for(const [a,b,c,d] of solids)if(x>a-body&&x<b+body&&z>c-body&&z<d+body)return true;return false}
export function hallFloor(X,Z,eye){
  const [x,z]=toLocal(X,Z)
  // 扉前の軒下から敷居まで。既存の40cm格子が外壁の厚みを塞ぐ範囲だけを引き受ける。
  if(z>=-35.7&&z<inner.z0+body){
    const hole=x<7.26?doors.exit:doors.entry
    if(within(x,hole,body))return Number.isFinite(eye)&&eye>3.2?undefined:touches(x,z)?false:z<shell.z0?0:level
    if(x<shell.x0-.05||x>shell.x1+.05)return
    // 外へ150度開いた扉板。板とその裏の隙間には入れない。
    if(z>shell.z0-body-.04)return false
    for(const [hx,dir] of leaves){const m=(x-hx)*dir;if(m>0&&m<leaf[0]+body&&z>shell.z0-.035-leaf[1]*Math.min(1,m/leaf[0])-body*1.16)return false}
    return
  }
  if(x<shell.x0||x>shell.x1||z<shell.z0||z>shell.z1)return
  if(Number.isFinite(eye)&&eye>3.2)return
  if(x<inner.x0+body||x>inner.x1-body||z>inner.z1-body)return false
  return touches(x,z)?false:level
}
