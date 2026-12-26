// B35-1 スシロー未来型万博店。位置・寸法・歩ける範囲。
// 店の座標: x は正面から見て右（東）、z は店先の側（南）が正、y は会場の高さ。原点は既存外装 193 の基準点。
// 正面は z=13.593、東のガラスは x=7.601。席の列と番号は会期中の席番号表、間隔は東面の窓割り 1.737m に合わせた。
export const origin=[-63.995,-154.497,.996193,.08717518]
export const toWorld=(x,z)=>[origin[0]+x*origin[2]-z*origin[3],origin[1]+x*origin[3]+z*origin[2]]
export const toHall=(X,Z)=>{const a=X-origin[0],b=Z-origin[1];return [a*origin[2]+b*origin[3],b*origin[2]-a*origin[3]]}
const {abs,min,max,hypot,floor,ceil,round}=Math
// 店先の台と店内の床。実写の蹴上げ2段から求めた推定 0.14m。
export const F=.14
export const front=13.593,east=7.601,pitch=1.737,north=-4.662,south=north+7*pitch
export const ceiling=5.25,rail=[3.575,3.909]
// 正面の窓割り（既存外装の実測）。左から 出口・細長い幕・縦格子・入口・LEDの裏。
export const mullions=[-1.953,-.38,1.237,2.85,4.449,6.016]
export const eastBays=[11.447,9.701,7.529,5.755,4.019,2.283,.55,-1.192,-2.928,-4.662,-6.4,-8.135,-9.835]
// 席の列。x0〜x1 は卓と長椅子の範囲、aisle は通路のある側（+1 は東）。
export const rows=[
 {n:6,x0:-6.35,x1:-5.05,aisle:-1,brown:true},{n:5,x0:-4.25,x1:-2.95,aisle:1},
 {n:4,x0:-1.8,x1:-.5,aisle:-1},{n:3,x0:.3,x1:1.6,aisle:1},
 {n:2,x0:2.75,x1:4.05,aisle:-1},{n:1,x0:4.85,x1:6.15,aisle:1}
]
export const lanes=[[-5.05,-4.25],[-.5,.3],[4.05,4.85]].map(([a,b])=>({a,b,x:(a+b)/2}))
// 卓 k（1〜7）の中心。1 が奥、7 が入口側。
export const boothZ=k=>north+(k-.5)*pitch
export const aisles=[[-7.3,-6.35],[-2.95,-1.8],[1.6,2.75],[6.15,7.2]]
// 杉の柱と梁。柱は卓2組ごと、x は通路側の端かレーン側の端。
export const postX=[-6.29,-4.31,-1.74,1.54,4.0],postZ=[1,3,5,7].map(i=>north+i*pitch)
export const west=-7.35,windowX=7.2
// 入口側の間仕切り、受付、LEDの一角、番号案内の箱、セルフサービスの棚
export const screenZ=8.8,screenX=[-2.2,4.5],gates=[[-2.1,-.9],[2.3,3.7]]
export const counter=[.3,2.1,9.35,10.15]
export const nook={x0:4.5,x1:5.95,z0:10.35,z1:13.15,y0:F+.29,y1:F+2.85}
export const cabinet=[4.05,4.85,7.5,7.85]
export const shelf=[6.12,7.1,11.0,11.42]
export const slats=[-.48,2.8,13.08,13.2]
// セルフサービス棚の脇の子ども用の椅子、庇から下がるくさり樋
export const chair=[6.68,7.08,10.55,10.95],chains=[[-2.84,13.95],[5.32,13.95]]
export const bars=[[5.32,11.0,5.32,11.95],[4.72,12.62,5.45,12.62]]
export const doors={exit:[-1.953,-.38],entrance:[2.85,4.449]}
// 店先。台の縁、下の段、左の斜路。手すりは [x0,z0,x1,z1]。
export const deck={x0:-4.1,x1:8.6,z1:15.7,step:.3,back:11.2,ramp:[-7.7,-4.1,15.6]}
export const rails={
 ramp:[-7.7,15.52,-4.1,15.52],left:[-4.1,15.52,-4.1,16.35],center:[1.3,14.95,1.3,16.35],
 right:[6.05,14.35,6.05,16.35],guard:[6.05,14.35,8.32,14.35],side:[8.32,14.35,8.32,11.35]
}
const body=.2
// 障害物。[x0,x1,z0,z1]。客席と卓はレーンごと一塊で、歩行では入れない。
export const stops=[
 [-6.35,-2.95,north-.2,south+.04],[-1.8,1.6,north-.2,south+.04],[2.75,6.15,north-.2,south+.04],
 cabinet,counter,shelf,slats,chair,
 [west-.4,west+.14,-5,14],[west-.4,-6.35,-5,north+.14],[-7.8,-2.2,8.5,13.7],[west-.4,7.8,-15,north],[7.14,7.8,-5,11.5],
 // ガラスの間仕切りと、LEDの部屋までの折れ
 [-2.2,-2.1,8.76,8.84],[-.9,2.3,8.76,8.84],[3.7,4.5,8.76,8.84],[4.46,4.54,8.76,10.4],
 // LEDの三面と外の表示器の箱
 [4.5,6.05,10.28,10.4],[5.92,6.12,10.28,13.4],[4.5,6.05,13.08,13.6],[5.95,7.65,11.4,13.64],
 // 腰を掛ける横棒
 ...bars.map(([a,b,c,d])=>[min(a,c)-.03,max(a,c)+.03,min(b,d)-.03,max(b,d)+.03]),
 // 正面の壁とガラス。戸口2か所だけ空く。
 [-7.7,-1.9,13.5,13.66],[-.43,2.9,13.5,13.66],[4.4,7.7,13.5,13.66]
]
const thin=([a,b,c,d])=>[min(a,c),max(a,c),min(b,d),max(b,d)]
export const outside=[...Object.values(rails).map(thin),...chains.map(([x,z])=>[x-.04,x+.04,z-.04,z+.04]),[6.05,8.32,13.6,14.35],[7.6,8.32,11.2,14.35]]
const CELL=.1,X0=-10,Z0=-6,NX=201,NZ=236
let grid
function build(){
 grid=new Uint8Array(NX*NZ)
 const mark=([a,b,c,d],r)=>{
  for(let j=max(0,floor((c-r-Z0)/CELL));j<=min(NZ-1,ceil((d+r-Z0)/CELL));j++)
   for(let i=max(0,floor((a-r-X0)/CELL));i<=min(NX-1,ceil((b+r-X0)/CELL));i++){
    const x=X0+i*CELL,z=Z0+j*CELL
    if(hypot(max(a-x,0,x-b),max(c-z,0,z-d))<r-1e-6)grid[j*NX+i]=1
   }
 }
 for(const s of stops)mark(s,body)
 // 手すりは細いので、体の半幅を少し詰める。
 for(const s of outside)mark(s,.16)
}
export function free(x,z){
 if(!grid)build()
 const i=round((x-X0)/CELL),j=round((z-Z0)/CELL)
 return i>=0&&j>=0&&i<NX&&j<NZ&&!grid[j*NX+i]
}
// 通れる面の高さ。店の外で面を持たない所は undefined。
export function level(x,z){
 if(z<front)return x>-7.65&&x<7.65&&z>-14.25?F:(x>=7.65&&z>deck.back?outer(x,z):undefined)
 return outer(x,z)
}
function outer(x,z){
 const {x0,x1,z1,step,ramp}=deck
 if(x>=x0&&x<=x1&&z<=z1)return F
 if(x>=x0&&x<=x1+step&&z<=z1+step)return F/2
 if(x>=ramp[0]&&x<x0&&z<=ramp[2])return F*(x-ramp[0])/(x0-ramp[0])
}
export function access(X,Z,eye){
 const [x,z]=toHall(X,Z)
 if(x<-8||x>9.2||z<-14.4||z>16.6)return
 const y=level(x,z)
 // 上空や別の高さからの問い合わせには答えない。
 if(eye!==undefined&&abs(eye-1.67-(y??0))>.75)return
 if(y===undefined)return x>-7.9&&z>front&&!free(x,z)?false:undefined
 if(z<front&&z<Z0)return false
 return free(x,z)?y:false
}
