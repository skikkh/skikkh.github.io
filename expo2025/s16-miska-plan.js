import {thirdFloor} from './s16-community-plan.js'
import {boarding} from './s16-ride.js'
// S16-1 ミシュカ キッチン&バー（ハンガリー館 2階）。位置・寸法・歩ける範囲・昇降機の動き。立体と通行判定が同じ数値を使う。
// 店の座標: a は東（コモンズ館側）が正、b は大屋根リング側の通りが正、y は会場の高さ（m）。棟の傾き 4.25 度に沿う。
// 階段室の芯・2階の窓の折れ線は棟の測量面から、什器と建具は2025年7〜9月の来場者写真12枚の撮影位置を解いて求めた。
const {abs,min,max,hypot,ceil,floor,round}=Math
const k=.0743,n=hypot(1,k)
export const origin=[-137+13*k/n,13-13/n,1/n,k/n]
export const toWorld=(a,b)=>[origin[0]+a*origin[2]-b*origin[3],origin[1]+a*origin[3]+b*origin[2]]
export const toLocal=(X,Z)=>{const u=X-origin[0],v=Z-origin[1];return [u*origin[2]+v*origin[3],v*origin[2]-u*origin[3]]}
export const G=1.185,F2=7.185,F3=11.185,EYE=1.67,RISE=.15,TREAD=.3

// ---- 地上の独立入口 ----
// 奥まった軒下。階段室の壁、正面の壁、曇りガラスの戸、右の引き戸、外壁の角。
export const recess={left:[-2.69,12.87],back:12.98,door:-.62,jamb:13.42,near:14.85,corner:[-1.30,14.85],out:[-1.38,15.33],soffit:3.56,
 wall:[[-1.38,15.33],[-1.73,17.49],[-1.01,18.60]]}
export const pillar=[[-3.13,14.23],[-2.58,14.41],[-2.79,15.01],[-2.91,15.38],[-3.31,14.76]]
// 引き戸の開口。戸は奥（b の小さい側）へ重なる。
export const entrance={a:-.62,b0:14.06,b1:14.80,top:G+2.22,head:3.552}
export const frosted={a0:-1.86,a1:-.91,b:12.98,top:G+2.32}

// ---- 階段室 ----
export const core={w:-1.75,e:1.89,s:7.2,n:14.9,mid0:-.09,mid1:.23,land:9.16,start:11.86,lobby:-.50,hall:-1.84}
// 下の階から [車線の a0,a1, 上り口の b, 向き(-1=奥へ), 下の床, 段数]
export const flights=[
 [core.mid1,core.e,core.start,-1,G,10],
 [core.w,core.mid0,core.land,1,G+1.5,10],
 [core.mid1,core.e,core.start,-1,G+3,10],
 [core.w,core.mid0,core.land,1,G+4.5,10]
]
// 3階へ続く階段。MISKA の客は使わないので、見えるが上がれない。
export const upFlight={a0:core.mid1,a1:core.e,b:12.76,steps:13,rise:4/26}
export const landings=[[core.w,core.e,core.s,core.land,G+1.5],[core.w,core.e,core.start,core.n,G+3],[core.w,core.e,core.s,core.land,G+4.5]]

// ---- 来客用の昇降機（地上・2階・催事時の3階） ----
export const lift={a0:.33,a1:1.73,b0:15.2,b1:16.6,door0:.5,door1:1.55,top:2.13}

// ---- 2階の待合 ----
export const hall={jog:12.55,recess:[-.85,14.9,15.55],door:[-1.84,-2.045,13.30,14.66],head:2.28,ceil:3.72}
export const cooler=[-1.63,-1.05,14.9,15.5,1.84]
export const dispenser=[-1.80,-1.47,12.62,13.06,1.12]
export const standBoard=[-1.42,13.22]

// ---- 2階の店 ----
export const T0=-2.045
// 窓の折れ線（室内側）。A は棟の測量面、F はバーの前面。
export const A=[[-5.73,14.88],[-4.49,5.91],[-7.47,5.58],[-7.43,.67],[-5.55,.38],[-5.70,-2.27],[-6.75,-2.29],[-7.30,-6.31],[-6.48,-9.48]]
const bu=[.1314,.9913]
export const along=(t,off=0)=>[A[0][0]+bu[0]*t+bu[1]*off,A[0][1]+bu[1]*t-bu[0]*off]
export const F1=along(3.81)
export const front=(s,off=0)=>[F1[0]+bu[1]*s-bu[0]*off,F1[1]-bu[0]*s-bu[1]*off]
export const Fb=front(4.28)
export const barBack=-1.0,barStep=15.65
export const frontDoor={s0:.08,mid:1.11,s1:2.10,s2:3.16,s3:4.28}
export const ceilings={main:F2+3.17,rear:F2+3.77,terrace:10.2,transom:3.07}
export const bulkhead=[[-5.70,-2.28],[T0,-3.95]]
export const far={b:-9.48,uprights:[-5.44,-4.38,-3.28,-2.22]}
// 前のテラス（バーの窓の外と通り側）と、奥のテラス（戸は閉じている）。
export const terrace={outer:[[-7.27,15.08],[-6.34,22.07],[-1.24,21.41]],top:8.3}
export const rearTerrace=[[-6.48,-9.48],[-6.02,-11.36],[-1.95,-11.88],[-1.95,-9.48]]

export const register={a0:-4.70,a1:-4.15,b0:13.85,b1:14.70,h:1.11}
export const bar={a0:-3.14,a1:-2.29,b0:15.95,b1:17.55,h:1.25,back:[-1.62,-1.0,15.75,18.0]}
export const roundTable=[-3.30,15.42,.30]
export const pass={b0:-3.55,b1:-.25,face:-2.30,wall:-2.045,h:1.25,top:2.85}
export const jug={a:-4.03,b0:.25,b1:2.30}
export const counter={a0:-5.10,a1:-4.50,b0:-2.25,b1:.18,h:1.06}
// 卓 [中心a, 中心b, 幅a, 奥行b, 高さ, 種類, 向き, 根拠]。根拠 2=2025年8・9月の写真で位置を測った、1=写真に写るが並びから置いた。
export const tables=[]
for(let i=0;i<5;i++){const [a,b]=along(.82+.58*i,.74);tables.push({a,b,w:.52,d:.50,h:1.06,kind:'high',turn:.1318,sure:2})}
const slant=(b,off)=>A[0][0]+(A[0][1]-b)*(A[1][0]-A[0][0])/(A[0][1]-A[1][1])+off
export const slantTurn=-Math.atan2(A[1][0]-A[0][0],A[0][1]-A[1][1])
tables.push({a:slant(12.62,.50),b:12.62,w:.56,d:.60,h:1.06,kind:'high',turn:slantTurn,sure:2})
for(const b of [11.05,9.45,7.85])tables.push({a:slant(b,.50),b,w:.56,d:.60,h:1.06,kind:'high',turn:slantTurn,sure:1})
for(const [a,b] of [[-5.55,4.52],[-6.78,3.50],[-6.72,1.85],[-5.15,1.95]])tables.push({a,b,w:.60,d:.60,h:1.06,kind:'high',turn:0,sure:2})
tables.push({a:-5.35,b:-8.35,w:1.5,d:.80,h:.73,kind:'black',turn:0,sure:2})
for(const [a,b] of [[-6.32,-5.35],[-4.62,-5.55]])tables.push({a,b,w:.72,d:.72,h:.73,kind:'oak',turn:0,sure:1})
// テラスの卓
export const outTables=[{a:-5.30,b:20.75,w:.70,d:.70,h:.73,kind:'terrace',turn:.13,sure:2},{a:-2.55,b:19.92,w:.60,d:.60,h:1.06,kind:'terraceHigh',turn:.13,sure:1}]
// 椅子 [中心a, 中心b, 向き（背もたれのある側）, 種類, 半径]
export const chairs=[]
const put=(t,da,db,face,kind,r)=>{const c=Math.cos(t.turn),s=Math.sin(t.turn);chairs.push({a:t.a+da*c-db*s,b:t.b+da*s+db*c,face:face+t.turn,kind,r,sure:t.sure})}
tables.forEach((t,i)=>{
 if(i<5){put(t,-.40,0,Math.PI,'stool',.17);put(t,.42,0,0,'stool',.17)}
 else if(i<9){put(t,0,-.50,-Math.PI/2,'stool',.17);put(t,0,.50,Math.PI/2,'stool',.17)}
 else if(i<13){put(t,-.43,0,Math.PI,'stool',.17);put(t,.43,0,0,'stool',.17)}
 else if(t.kind==='black'){for(const e of [-.38,.38]){put(t,e,-.62,-Math.PI/2,'round',.25);put(t,e,.62,Math.PI/2,'round',.25)}}
 else{put(t,-.58,0,Math.PI,'pale',.22);put(t,.58,0,0,'pale',.22)}
})
for(const b of [-.10,-.70,-1.30,-1.90])chairs.push({a:-4.14,b,face:0,kind:'stool',r:.17,sure:2})
for(const b of [-.75,-1.55,-2.35,-3.10])chairs.push({a:-2.72,b,face:Math.PI,kind:'stool',r:.17,sure:1})
export const outChairs=[]
for(const [a,b,f] of [[-5.95,20.67,Math.PI],[-4.66,20.84,0],[-5.38,21.39,Math.PI/2]])outChairs.push({a,b,face:f+.13,kind:'arm',r:.25,sure:2})
for(const [a,b,f] of [[-3.08,19.85,Math.PI],[-2.02,19.99,0]])outChairs.push({a,b,face:f+.13,kind:'stool',r:.17,sure:1})
export const coatRack=[-2.48,-8.35,.24]
// 棟の丸太の柱と、窓の内側に立つ黒い太柱
export const terracePosts=[[-7.14,15.20],[-6.24,21.92],[-1.30,21.27]]
export const posts=[[-5.42,-.22,.16],[-5.50,-1.55,.16],...terracePosts.map(p=>[...p,.11])]

// ---- 専用列 ----
// 東側の坂。hungary-posts.js の坂の折れ線と同じ頂点 [左X,左Z,右X,右Z,高さ]。床の高さを同じ式で読む。
const rows=[
 [-141.984,28.43,-137.11,28.99,.01],[-141.675,26.62,-136.48,26.43,.197],[-141.9,25.96,-136.26,25.42,.31],
 [-142.52,25.04,-136.36,24.67,.409],[-143.15,24.05,-136.66,23.89,.483],[-143.48,23.45,-137.29,23.05,.532],
 [-143.58,22.79,-138.42,22.04,.59],[-143.54,21.02,-139.58,21.04,.667],[-143.29,20.23,-140.03,20.26,.727],
 [-143.16,19.64,-140.05,19.8,.776],[-143.02,18.474,-139.84,19.1,.85],[-142.98,17.54,-139.55,18.65,.915],
 [-142.89,15.85,-139.03,17.35,1.02],[-142.702,14.22,-138.47,15.04,1.163],[-141.415,10.718,-139.28,10.95,1.174]
]
const faces=[]
for(let i=1;i<rows.length;i++){const [a,b,c,d,e]=rows[i-1],[f,g,h,j,l]=rows[i];faces.push([[a,e,b],[c,e,d],[f,l,g]],[[c,e,d],[h,l,j],[f,l,g]])}
export function ramp(x,z){
 for(const [a,b,c]of faces){
  const ax=x-a[0],az=z-a[2],u=b[0]-a[0],v=b[2]-a[2],r=c[0]-a[0],s=c[2]-a[2],area=u*s-r*v
  const j=(ax*s-az*r)/area,q=(az*u-ax*v)/area
  if(j>=-.0001&&q>=-.0001&&j+q<=1.0001)return a[1]*(1-j-q)+b[1]*j+c[1]*q
 }
}
// 列を分ける黒い帯の支柱（会場XZ）。坂の右の柵から約1.2m。7月と8月の写真の並びに合わせた推定の位置。
export const queue=[[-140.62,17.42],[-141.02,19.02],[-141.24,20.32],[-140.62,21.62],[-139.36,22.98],[-138.06,24.12],[-137.62,25.52]]
export const hoursBoard=[-138.24,25.98]

// ---- 歩ける範囲 ----
const body=.20
const segment=(p,q,a,b)=>{const u=q[0]-p[0],v=q[1]-p[1],t=max(0,min(1,((a-p[0])*u+(b-p[1])*v)/(u*u+v*v||1)));return hypot(a-p[0]-u*t,b-p[1]-v*t)}
const within=(poly,a,b)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [p,q]=poly[i],[r,s]=poly[j];if((q>b)!==(s>b)&&a<p+(b-q)*(r-p)/(s-q))c=!c}return c}
export {within}
// 2階。[輪郭, 余白]。床の輪郭の内側で、壁と什器から離れた所だけを、緑の戸からつながる格子として持つ。
const [ , , d0,d1]=hall.door
const shop=[A[0],A[1],A[2],A[3],A[4],A[5],A[6],A[7],A[8],[T0,far.b],[T0,barStep],[barBack,barStep],[barBack,Fb[1]],F1]
const wait=[[core.w,core.start],[core.e,core.start],[core.e,core.n],[hall.recess[0],core.n],[hall.recess[0],hall.recess[2]],[core.hall,hall.recess[2]],[core.hall,hall.jog],[core.w,hall.jog]]
const deck=[A[0],terrace.outer[0],terrace.outer[1],terrace.outer[2],[-.80,21.30],[-.80,18.55],Fb,F1]
// 開口。壁を抜いて両側の床をつなぐ矩形（傾いた前面の戸だけは四隅）。
const doorway=[[hall.door[1]-.3,d0],[hall.door[0]+.3,d0],[hall.door[0]+.3,d1],[hall.door[1]-.3,d1]]
const sill=[front(frontDoor.mid+.06,.35),front(frontDoor.s1-.03,.35),front(frontDoor.s1-.03,-.35),front(frontDoor.mid+.06,-.35)]
const edges=[]
const ring=(p,skip=[])=>{for(let i=0;i<p.length;i++)if(!skip.includes(i))edges.push([p[i],p[(i+1)%p.length]])}
const wallAt=(p,q)=>edges.push([p,q])
// 店の輪郭（戸のある東の壁と前面は戸口を除いて足す）
ring(shop,[9,12])
wallAt([T0,far.b],[T0,d0]);wallAt([T0,d1],[T0,barStep])
wallAt(Fb,front(frontDoor.s1-.03));wallAt(front(frontDoor.mid+.06),F1)
wallAt([core.w,core.start],[core.w,hall.jog]);wallAt([core.w,hall.jog],[core.hall,hall.jog]);wallAt([core.hall,hall.jog],[core.hall,d0]);wallAt([core.hall,d1],[core.hall,hall.recess[2]])
wallAt([core.hall,hall.recess[2]],[hall.recess[0],hall.recess[2]]);wallAt([hall.recess[0],hall.recess[2]],[hall.recess[0],core.n]);wallAt([hall.recess[0],core.n],[core.e,core.n])
wallAt([core.e,core.n],[core.e,core.start])
wallAt([core.hall,d0],[T0,d0]);wallAt([core.hall,d1],[T0,d1])
wallAt(terrace.outer[0],terrace.outer[1]);wallAt(terrace.outer[1],terrace.outer[2]);wallAt(terrace.outer[2],[-.80,21.30]);wallAt([-.80,21.30],[-.80,18.55]);wallAt([-.80,18.55],Fb);wallAt(terrace.outer[0],A[0])
// 矩形の固定物 [a0,a1,b0,b1,余白]
export const solids=[
 [core.mid0,core.e,7,upFlight.b,.20],                         // 3階へ続く階段と仕切り
 [...cooler.slice(0,4),.12],[...dispenser.slice(0,4),.12],
 [standBoard[0]-.14,standBoard[0]+.14,standBoard[1]-.33,standBoard[1]+.33,.10],
 [A[0][0]-.2,register.a1,register.b0-.10,register.b1+.12,.16], // 会計台とその内側
 [bar.a0,-.9,bar.b0,18.14,.16],                                 // バーの台の内側
 [T0-.02,-.9,barStep,bar.b0,.10],
 [pass.face-.02,T0+.2,pass.b0-.10,pass.b1+.10,.16],
 [jug.a-.12,jug.a+.12,jug.b0,jug.b1,.20],
 [counter.a0,counter.a1,counter.b0,counter.b1,.12]
]
const CELL=.05,X0=-7.8,Y0=-12.2,NX=204,NY=696
let grid
function build(){
 const open=new Uint8Array(NX*NY),rect=(r,a,b)=>hypot(max(r[0]-a,0,a-r[1]),max(r[2]-b,0,b-r[3]))
 const all=[...tables,...outTables],seats=[...chairs,...outChairs]
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
  const a=X0+i*CELL,b=Y0+j*CELL
  if(!(within(shop,a,b)||within(wait,a,b)||within(deck,a,b)||within(doorway,a,b)||within(sill,a,b)))continue
  if(solids.some(r=>rect(r,a,b)<r[4]-1e-6)||edges.some(([p,q])=>segment(p,q,a,b)<body-1e-6))continue
  if(all.some(t=>{const c=Math.cos(t.turn),s=Math.sin(t.turn),u=a-t.a,v=b-t.b,x=u*c+v*s,y=v*c-u*s;return hypot(max(abs(x)-t.w/2,0),max(abs(y)-t.d/2,0))<.13}))continue
  if(seats.some(t=>hypot(a-t.a,b-t.b)<t.r+.16)||posts.some(t=>hypot(a-t[0],b-t[1])<t[2]+.16))continue
  if(hypot(a-roundTable[0],b-roundTable[1])<roundTable[2]+.13||hypot(a-coatRack[0],b-coatRack[1])<coatRack[2]+.12)continue
  open[j*NX+i]=1
 }
 // 待合からつながる所だけを残す。家具の間に取り残された点には立てない。
 grid=new Uint8Array(NX*NY)
 const s=round((13.95-Y0)/CELL)*NX+round((-1-X0)/CELL),list=[s];grid[s]=open[s]
 for(let q=0;q<list.length;q++){const m=list[q];for(const d of [1,-1,NX,-NX])if(open[m+d]&&!grid[m+d]){grid[m+d]=1;list.push(m+d)}}
}
export function upstairs(a,b){
 if(!grid)build()
 const i=round((a-X0)/CELL),j=round((b-Y0)/CELL)
 return i>=0&&j>=0&&i<NX&&j<NY&&grid[j*NX+i]===1
}
// 階段と踊り場。重なる階は、足の高さに最も近い床を選ぶ。
const side=.22
function stairAt(a,b,foot){
 let found
 const test=y=>{if(abs(y-foot)<1.35&&(found===undefined||abs(y-foot)<abs(found-foot)))found=y}
 for(const [a0,a1,s,way,y,m]of flights){
  const u=(b-s)*way
  if(a>a0+side&&a<a1-side&&u>=0&&u<=m*TREAD)test(y+RISE*min(m,floor(u/TREAD)+1))
 }
 for(const [a0,a1,b0,b1,y]of landings){
  // 踊り場から折り返しの仕切りの端と、壁を除く。
  const inner=b0===core.s
  if(a>a0+side&&a<a1-side&&b>=b0+(inner?side:0)&&b<=b1-(inner?0:side)&&!(a>core.mid0-side&&a<core.mid1+side&&(inner?b>b1-side-.30:b<b0+side+.30)))test(y)
 }
 return found
}
// 地上の広間。引き戸の口、階段の上り口、昇降機の前。
function lobbyAt(a,b){
 if(b>core.start&&b<core.n-.2&&a<core.e-side){
  if(a>core.lobby+.2&&(a>core.mid1+side||b>core.start+side))return true
 }
 return b>entrance.b0+.17&&b<entrance.b1-.17&&a>-1.2&&a<=core.lobby+.2
}
// 軒下から坂へ出る範囲。既存の坂の判定が壁とみなす所だけを引き受ける。
const apron=[[-3.35,12.55],[-2.2,12.55],[-.55,12.9],[-.55,14.95],[-1.2,15.1],[-1.2,16.4],[-4.35,16.4],[-4.35,14.3]]
const outside=[[[-2.427,12.047],recess.left],[recess.left,[-2.35,recess.back]],[[-2.35,recess.back],[-.89,recess.back]],[[-.89,recess.back],[-.89,recess.jamb]],[[-.89,recess.jamb],[-.62,recess.jamb]],
 [[-.62,recess.jamb],[-.62,entrance.b0]],[[-.62,entrance.b1],recess.corner],[recess.corner,recess.out],[recess.out,recess.wall[1]],
 ...pillar.map((p,i)=>[p,pillar[(i+1)%pillar.length]])]
export const apronLine=[[-2.62,12.88],[-2.85,14.30],[-2.86,15.36],[-1.40,15.34]]
function recessAt(a,b,X,Z){
 if(!within(apron,a,b))return undefined
 if(within(pillar,a,b)||outside.some(([p,q])=>segment(p,q,a,b)<.22)||within([recess.out,recess.wall[1],[-.5,17.5],[-.5,14.86],recess.corner],a,b))return false
 if(a>recess.door+.02||b<recess.jamb&&a>-.89||b<recess.back&&a>recess.left[0])return false
 const h=ramp(X,Z)
 return within([recess.left,[-2.35,recess.back],[-.5,recess.back],[-.5,14.95],recess.out,[-2.91,15.38],[-3.13,14.23]],a,b)||h===undefined?G:h
}
// 昇降機。前に立つと来て、乗り切ると動く。
const still=()=>({y:G,door:0,phase:'rest',hold:0,wait:0,going:G,served:false,rider:false,fresh:true,from:G})
export const car=still()
// 人が乗っている間の最後の状態。棟が載せ直されても（resetCar）残し、かごの中へ戻った人の向きに使う。
let ride=null
export function resetCar(){Object.assign(car,still())}
// かごの前の両脇は扉の袖なので、敷居の幅だけを通す。
const inCar=(a,b)=>b>core.n+.28&&b<lift.b1-.22&&(b>lift.b0+.2?a>lift.a0+.2&&a<lift.a1-.2:a>lift.door0+.18&&a<lift.door1-.18)
const inThroat=(a,b)=>a>lift.door0+.18&&a<lift.door1-.18&&b>core.n-.201&&b<=core.n+.28
export const floors=[G,F2,F3]
const level=foot=>foot>(F2+F3)/2?F3:foot>(G+F2)/2?F2:G
// 目の前の階で扉が開き切っているときだけ、敷居を越えられる。
const openAt=y=>car.door>.94&&abs(car.y-y)<.004
// 扉を通らずにかごの中へ現れた人（載せ直し、再読込、地図からの戻り）へ、かごを合わせる。足の高さは動かさない。
function rejoin(foot){
 const y=min(F3,max(G,foot)),nearest=level(y),at=abs(nearest-y)<.02?nearest:null,near=ride&&abs(foot-ride.y)<.6,moving=ride?.phase==='run'
 if(at===null||near&&moving&&ride.going!==at){
  // 階の途中は、乗っていた時の向きへ続ける。向きの記録がない再読込だけは、地上の間際は地上へ、他は直上の階へ向かう。
  Object.assign(car,{y,door:0,phase:'run',hold:0,served:false,from:near&&moving?ride.from:y,going:near&&moving?ride.going:y-G<.3?G:y>F2?F3:F2})
 }else Object.assign(car,{y:at,door:1,phase:'open',hold:0,going:at,served:near&&!moving?ride.served:true})
}
export function stepLift(dt,a,b,foot){
 const aboard=inCar(a,b)&&foot>G-.6&&foot<F3+.6
 if(aboard){
  // 歩いて乗る時は、扉が開き、足とかごの高さが同じ。
  if(car.rider?abs(foot-car.y)>.6:car.fresh||car.door===0||abs(foot-car.y)>.02)rejoin(foot)
 }else if(car.rider?car.door>0:car.fresh&&foot<F3+.3)ride=null // 扉から降りた。または、載せ直した時に外や別の階を歩いている。
 car.fresh=false;car.rider=aboard
 const throat=inThroat(a,b)&&abs(foot-car.y)<.6
 const at=!aboard&&!throat&&a>lift.door0-.05&&a<lift.door1+.05&&b>13.95&&b<core.n&&abs(foot-level(foot))<.4?level(foot):null
 car.wait=at===null?0:car.wait+dt
 if(!aboard)car.served=false
 if(car.phase==='rest'){
  if(aboard){car.phase='opening'}
  else if(car.wait>.45){if(abs(at-car.y)<.01)car.phase='opening';else{car.going=at;car.from=car.y;car.phase='run'}}
 }else if(car.phase==='opening'){
  car.door=min(1,car.door+dt/1.5);if(car.door===1){car.phase='open';car.hold=0}
 }else if(car.phase==='open'){
  car.hold=throat||at===car.y?0:car.hold+dt
  if(aboard&&!car.served){if(car.hold>1.2){car.phase='closing';car.from=car.y;car.going=car.y===G?(boarding()?F3:F2):G}}
  else if(!aboard&&car.hold>3)car.phase='closing',car.going=car.y
  else if(aboard)car.hold=min(car.hold,1)
 }else if(car.phase==='closing'){
  if(throat||at===car.y&&!aboard){car.phase='opening'}
  else{car.door=max(0,car.door-dt/1.5);if(car.door===0){if(aboard&&car.going===car.y)car.phase='opening';else car.phase=car.going===car.y?'rest':'run'}}
 }
 if(car.phase==='run'){
  const left=abs(car.going-car.y),done=min(left,abs(car.going-car.from)-left),v=max(.12,min(1.35,1.5*Math.sqrt(max(0,min(left,done+.02)))))
  car.y=left<=v*dt?car.going:car.y+Math.sign(car.going-car.y)*v*dt
  if(car.y===car.going){car.phase='opening';car.served=aboard}
 }
 if(aboard)ride={y:car.y,from:car.from,phase:car.phase,going:car.going,served:car.served}
 return car
}
// 会場XZと目の高さから床を返す。false は遮断、undefined は既存の判定に任せる。
export function access(X,Z,eye){
 const [a,b]=toLocal(X,Z)
 if(a<-7.85||a>2.35||b<-12.3||b>29.5)return undefined
 const foot=eye-EYE
 if(!Number.isFinite(foot))return undefined
 if(b>16.4&&foot<3){
  // 列の帯と支柱、案内板だけを障害物にし、ほかは坂の既存判定のまま。
  if(b>16.4&&(queue.some((p,i)=>i&&segment(queue[i-1],p,X,Z)<.15)||hypot(X-hoursBoard[0],Z-hoursBoard[1])<.30))return false
 }
 if(b>core.n-.201&&a>lift.door0-.2&&a<2.3&&b<lift.b1+.3){
  if(inCar(a,b)){
   if(foot<G-1.3||foot>F3+1)return undefined
   // 乗っている人にはかごの床。載せ直しや地図からの戻りでは、stepLift がかごを合わせるまで、足の高さをそのまま床とする。
   return car.rider&&abs(foot-car.y)<.6?car.y:min(F3,max(G,foot))
  }
  if(inThroat(a,b)){const y=level(foot);if(abs(foot-y)<1.35)return openAt(y)?y:false}
  if(foot>G-1.3&&a>-.6&&b>core.n-.2)return foot>F3+2?undefined:false
 }
 if(foot>F3+1.4)return undefined
 if(foot>F2+2.2)return thirdFloor(a,b)?F3:false
 if(foot>F2-1.2&&b<22.6){
  if(b<core.start&&b>core.s-.3&&a>core.w-.1&&a<core.e+.1){const y=stairAt(a,b,foot);return y===undefined?false:y}
  if(upstairs(a,b))return F2
  const y=a>core.w-.1&&a<core.e+.1&&b>core.s-.3&&b<core.n?stairAt(a,b,foot):undefined
  return y===undefined||y===F2?false:y
 }
 if(a>core.w-.1&&a<core.e+.35&&b>core.s-.3&&b<core.n+.1){
  const y=stairAt(a,b,foot)
  if(y!==undefined&&y>G+.01&&(abs(y-foot)<.7||!lobbyAt(a,b)))return y
  if(foot<G+1.35&&lobbyAt(a,b))return G
  if(foot>G+1)return false
 }
 if(foot>G+2.6)return undefined
 const r=recessAt(a,b,X,Z)
 if(r!==undefined)return a>-1.2&&lobbyAt(a,b)?G:r
 if(a>core.lobby-.2&&a<core.e+.35&&b>core.s-.3&&b<core.n+.1)return lobbyAt(a,b)?G:false
 return undefined
}
