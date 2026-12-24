// C21 セネガル館の平面。u は正面に沿って右、w は扉側から奥、単位は m。
// 扉2か所は既存モデルの開口。室内は2025年8月の全周映像16地点の方位と俯角から交会した値（残差0.72度）。
// 隣館との境は正面の桟 12.101 と 24.702。ここから外の面と通行には触れない。
const X=-206.18493,Z=-152.87009,C=.9968391,S=.0794468
export const world=(u,w)=>[X+C*u+S*w,Z+S*u-C*w]
export const local=(x,z)=>{const a=x-X,b=z-Z;return [C*a+S*b,S*a-C*b]}
export const floorLevel=.012
export const room={left:12.26,right:24.6,front:2.2,back:21.8,roof:7.2}
export const doors=[[15.7672,18.2675],[18.4674,20.9677]] // 左が出口、右が入口
export const leaf=1.17

// 二点と中央の張出しから円弧に近い折れ線を作る。
export function arc(a,b,bulge,n=14){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),out=[]
  for(let i=0;i<=n;i++){
    const t=i/n,h=bulge*4*t*(1-t)
    out.push([a[0]+dx*t+h*dz/l,a[1]+dz*t-h*dx/l])
  }
  return out
}
// 右の展示壁は緩く波打つ。床際の読取り16点を通す。
const wave=[[2.2,24.12],[3.6,24.02],[5,24.3],[6.1,24.26],[7.21,24.42],[8.4,24.45],[9.4,24.3],[10.24,24.22],[11.3,24.16],[12.64,24.3],[13.9,24.48],[15.44,24.38],[16.9,24.18],[18,24.3],[19.1,24.48],[20.1,24.42]]
export function aisleAt(w){
  let i=1;while(i<wave.length-1&&w>wave[i][0])i++
  const [a,p]=wave[i-1],[b,q]=wave[i],t=Math.max(0,Math.min(1,(w-a)/(b-a)))
  return p+(q-p)*(.5-.5*Math.cos(Math.PI*t))
}
export function aisle(a,b){
  const n=Math.max(2,Math.ceil((b-a)/.24)),out=[]
  for(let i=0;i<=n;i++){const w=a+(b-a)*i/n;out.push([aisleAt(w),w])}
  return out
}
// 入口右の解説から奥へ。境目は映像の版面境界の交会値。
export const sections={overview:[2.3,4.97],film1:[4.97,7.21],deal:[7.21,10.24],film2:[10.24,12.64],teranga:[12.64,15.44],health:[15.44,17.96],red:[17.96,20.1]}
export const film3=[[24.42,20.1],[24.28,20.56],[23.98,20.95],[23.55,21.2],[23.05,21.38],[22.56,21.47]]
export const redEnd=[[22.56,21.47],[21.95,21.57]]

export const flagWall=[[18.36,2.2],[18.97,6.07]] // 扉側の約1mは暗い壁、その先を三等分して国旗の三色
export const oceanWall=[[18.24,2.2],[18.23,6.32]]
export const baobab=arc([18.97,6.07],[21.06,8.47],.47)
export const saintLouis=arc([18.23,6.32],[20.77,8.47],.62)
export const palace=arc([19.93,12.29],[19.88,16.76],.75)
export const drum=arc([20.06,17.23],[19.98,11.8],1.05,18)
export const lintelShop={inner:arc([20.77,8.47],[19.98,11.8],.42),outer:arc([21.06,8.47],[19.98,12.29],.5)}
export const lintelBack={inner:arc([24.31,17.76],[19.93,16.76],.72),outer:arc([24.31,18.03],[20.06,17.23],.74)}

export const greenWall=[[15.87,14.53],[15.87,18.9],[16.0,19.45],[16.3,19.81]]
export const film4=[[16.3,19.81],[16.72,20.27],[17.2,20.62],[17.75,20.86],[18.2,20.97],[18.63,21.01]]
export const greenEnd=[[18.63,21.01],[19.46,20.96],[19.5,21.8]]
export const columns=[[16,11.37],[19.93,11.36],[16,14.62],[16.02,17.8],[19.97,17.73],[19.97,20.87]]
export const caseFront=saintLouis.map(([u,w],i,p)=>{
  const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=i/(p.length-1)
  // 出口側の端は壁の小口から少し内側、通路側の端は柱の手前で止まる。
  const k=.56*Math.min(1,Math.min(t,1-t)*9+.35)
  return [u-k*(b[1]-a[1])/l,w+k*(b[0]-a[0])/l]
})
// 民族布を貼った案内卓。中心線と半幅。
export const kiosk={line:[[17.62,8.86],[17.98,9.2],[18.28,9.66],[18.47,10.2]],half:.4,top:1.0}
export const bench={u:15.6,w:7.3,r:1.05,h:.43}
export const reception=[[22.62,2.74],[23.32,3.42],[23.95,3.7]]
export const backDesk=[[13.32,12.32],[14.22,12.72],[14.46,13.35],[14.42,13.95]]
export const stands=[[23.62,4.95],[23.86,10.3],[23.98,15.42],[23.92,18.55]]
export const hand=[18.06,3.45] // 出口脇の壁の前に立つ黒い飾り
export const rope=[[20.62,8.86],[20.3,9.9],[19.93,11.2]]
export const racks=[[[16.42,17.05],[16.42,18.65]],[[16.95,16.7],[17.35,17.75]]]

const segments=[],rounds=[]
function line(path,r=.24,closed=false){
  for(let i=1;i<path.length;i++)segments.push([...path[i-1],...path[i],r])
  if(closed)segments.push([...path.at(-1),...path[0],r])
}
line([[room.left,room.front],[doors[0][0],room.front]]);line([[doors[1][1],room.front],[room.right,room.front]])
line([[room.left+.9,room.front],[room.left+.9,10.9]],.1) // 投影面の前の低い黒い台
line([[room.left,10.9],[room.left,14.53],[15.87,14.53]]);line(greenWall);line(film4);line(greenEnd);line([[19.5,21.8],[21.95,21.8]])
line(redEnd);line(film3);line(aisle(2.2,20.1),.24)
line(flagWall,.2);line(oceanWall,.2);line(baobab);line(saintLouis,.2);line(caseFront,.22);line(palace);line(drum,.2)
line(drum.slice(1,-1).map(([u,w])=>[u-.44,w]),.24)
line(kiosk.line,kiosk.half+.2);line(reception,.5);line([[22.35,2.2],[22.35,2.74]],.42);line(backDesk,.47)
line(rope,.16);for(const r of racks)line(r,.45)
for(const [a,b] of doors)for(const u of [a+.105,b-.105])line([[u,.8],[u,2.2]],.25)
line([[13.25,2.45],[14.95,2.45]],.38) // 正面左の低い黄色い腰掛け
for(const c of columns)rounds.push([...c,.46])
rounds.push([bench.u,bench.w,bench.r+.2],[...hand,.34])
for(const [u,w] of stands)line([[u-.03,w-.32],[u-.03,w+.32]],.27) // 傾いた板の幅まで避ける

function clear(u,w){
  for(const [a,b,r] of rounds){const x=u-a,y=w-b;if(x*x+y*y<r*r)return false}
  for(const [a,b,c,d,r] of segments){
    if(u<Math.min(a,c)-r||u>Math.max(a,c)+r||w<Math.min(b,d)-r||w>Math.max(b,d)+r)continue
    const x=c-a,y=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(w-b)*y)/(x*x+y*y||1)))
    if((u-a-t*x)**2+(w-b-t*y)**2<r*r)return false
  }
  return true
}
// 展示の島や閉鎖区画の内側。辺から離れた点にも床を返さない。
const solids=[
  [...flagWall,...baobab,...[...saintLouis].reverse(),...[...oceanWall].reverse()],
  [...palace,...drum],
  [[room.left-.2,14.53],...greenWall,...film4,...greenEnd,[room.left-.2,22]],
  // 投影面の低い台、波打つ壁の裏、陳列台と二つの受付の内側。見た目の部材で囲まれ、歩く場所ではない。
  [[room.left-.2,room.front],[room.left+.9,room.front],[room.left+.9,10.9],[room.left-.2,10.9]],
  [...aisle(2.2,20.1),...film3.slice(1),...redEnd.slice(1),[21.95,22],[room.right+.2,22],[room.right+.2,2.2]],
  [...caseFront,...[...saintLouis].reverse()],
  [...reception,[24.2,3.7],[24.2,2.2],[22.62,2.2]],
  [...backDesk,[14.42,14.53],[room.left-.2,14.53],[room.left-.2,12.32]]
]
function inside(poly,u,w){
  let hit=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j]
    if((b>w)!==(d>w)&&u<(c-a)*(w-b)/(d-b)+a)hit=!hit
  }
  return hit
}
export function floor(x,z,eye){
  if(x< -196||x> -178||z> -150||z< -176)return
  const [u,w]=local(x,z)
  if(w<-.95||w>room.back||u<room.left||u>room.right)return
  if(Number.isFinite(eye)&&(eye<.9||eye>3.1))return // 上空や中2階の視点には関わらない
  if(w<2.2){
    // 庇から扉まで。二つの開口の外は従来の外壁と舗装の判定に任せる。
    const gate=doors.find(([a,b])=>u>a-.02&&u<b+.02)
    if(gate)return w<.55||clear(u,w)?floorLevel*Math.max(0,Math.min(1,(w+.4)/.5)):false
    return u>doors[0][1]&&u<doors[1][0]&&w>-.2?false:undefined
  }
  if(!clear(u,w)||solids.some(p=>inside(p,u,w)))return false
  return floorLevel
}
export {inside}
