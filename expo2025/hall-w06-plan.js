// W06 BLUE OCEAN DOME の館内平面と床。立体と通行判定が同じ数値を使う。
// 日本建築総合試験所「パビリオン・施設の紹介 No.14」図-1（坂茂建築設計、縮尺入り）を各棟中心からのmに直した。
// X は図の右（A→B→C）、Y は図の下（入口橋の側）。角度は図の右を0度、下を90度とする。
import {profiles,worldOcean,oceanCoords} from './inlet.js'
const rad=Math.PI/180
export const [A,B,C]=profiles
// 床の基準。既設の橋の上端 A 0.213m、C 0.227m に続ける。
export const baseA=.22,baseB=.222,baseC=.238
export const local=(D,X,Y)=>[D.x-X,D.z-Y]
export const place=(D,X,y,Y)=>worldOcean(D.x-X,y,D.z-Y)
export const polar=(r,a)=>[r*Math.cos(a*rad),r*Math.sin(a*rad)]
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t))
const turn=a=>((a%360)+360)%360
export const angleOf=(X,Y)=>turn(Math.atan2(Y,X)/rad)

// ドームA。斜路は図の折れ線の間を1/15で結ぶ。公式写真2枚の手すりの傾きから求めた頂部0.85〜0.87mと合う。
export const RISE=.88
export const rampA={first:[65.5,25.8,.33],second:[25.8,123.5],flat:184.7,end:325.7}
export const glassA=3.73
// ガラス柵。目地の角度と上端・手すりの高さは会期写真4枚の逆算が揃った値。右端は図の右で切れ、S字の壁との間が空く。
export const fence={r:3.78,from:127,to:360.5,panes:10,top:.96,rail:.80,railR:3.86}
export const wallsA={
  // 入口正面の低い曲面壁と、その左端の折れ
  front:[...arc(5.92,130.7,26.1,24),],
  frontEnd:[[-3.89,4.52],[-5.18,6.03]],
  // 右の外壁から折返しを回り、水盤の縁の壁に続くS字の壁
  outer:[[3.36,7.42],...arc(8.13,64.5,19.5,14),[7.48,2.2],[7.3,1.5],[6.88,.83],[6.23,.42],[5.42,.36],[4.6,.62],[3.95,1.12],[3.45,1.66],...arc(3.73,28,124,28)],
  // 建築の解説を掲げた曲面壁。右端は丸く折れてドームBの膜へ
  panel:[[-1.39,-7.28],[.5,-7.42],...arc(7.4,277,318,18),[5.86,-4.42],[6.03,-4.0],[6.32,-3.87],[6.62,-3.93],[7.64,-4.48]]
}
function arc(r,a,b,n){return Array.from({length:n+1},(_,i)=>polar(r,a+(b-a)*i/n))}
export {arc}
// 折返しの踊場。S字の壁の内側だけが高い。
const landing=[...wallsA.outer.slice(12,24),[3.86,2.0],[7.24,3.64]]
// 壁の上端。手前の壁と水盤の縁の壁は内側の斜路の床から1.07m、公式写真の逆算で0.95〜1.1m。
export const topFrontA=a=>1.07+RISE*mix(.375,1,(a-25.8)/97.7)
export const panelTop=2.55

// ドームB。待機側と退場側は左右対称。25度前後の斜路を1/15で3本、踊場を挟んで上る。
export const seatRise=1.68
const slope=[[231.5,0],[198.7,.56],[191.8,.56],[159.2,1.12],[152.2,1.12],[119.3,seatRise]]
export const rampB=a=>{
  a=turn(a);if(a<90)a=180-a;if(a>270)a=540-a
  if(a>=slope[0][0])return 0
  for(let i=1;i<slope.length;i++)if(a>=slope[i][0])return mix(slope[i-1][1],slope[i][1],(slope[i-1][0]-a)/(slope[i-1][0]-slope[i][0]))
  return seatRise
}
export const slopeMarks=slope.map(s=>s[0])
export const ringB={shell:21,outer:18.66,middle:[15.52,15.83],inner:[13.2,13.48],rear:[17.05,17.4]}
// 小ドームの軸と中央棟の軸は9cmと11cmずれる。棟をつなぐ扉は中央棟の軸に揃える。
export const axisA=A.z-B.z,axisC=C.z-B.z
export const doorB={half:1.04,A:[-21,-18.66],C:[18.66,21]}
// 客席。壁の開きと、列ごとの円弧。座面は床から0.42m、列差0.28m。
export const seat={rows:6,pitch:.865,bench:.43,height:.42,step:.28,front:8.28}
export const parapetX=Y=>3.64+(Y-7.43)*(5.41-3.64)/(12.42-7.43)
export const screenB={Y:-2.06,base:-7.07,r:5,ring:6.56,h:6.74}

// ドームC。中心を共有する曲面壁、15度ごとの木の柱、折れ線の壁。
// h は壁の上端、screen は映像面の両端の角度と下端・上端。会期写真2枚の逆算が1度・0.03m以内で揃った値。
export const wallC={r:[5.56,5.83],a:[167.3,285.3],h:3.23,screen:[186.9,284.4,.755,3.225]}
export const baysC=[ // 展示のくぼみの奥壁。図の折れ点
  [2.5,-7.86],[4.08,-6.96],[5.18,-6.1],[6.62,-4.7],[7.4,-3.15],[8.05,-1.68],[8.26,0],[8.05,1.68],[7.4,3.2],[6.5,4.85],[5.24,6.3],[4.1,7.18],[2.6,7.86],[1.1,8.18]
]
export const finsC=[[[4.98,-5.68],[5.25,-5.98]],[[6.88,-2.98],[7.36,-3.12]],[[7.58,0],[8.26,0]],[[6.88,2.97],[7.36,3.14]],[[5.08,5.98],[5.36,6.32]],[[2.42,7.65],[2.54,7.95]]]
export const headerC=[[-2.32,-7.05],[-.61,-7.35],[.98,-7.42],[2.33,-7.2],[3.56,-6.6],[5.12,-5.64],[6.1,-4.2],[6.95,-2.95],[7.35,-1.5],[7.58,0],[7.35,1.5],[6.95,2.95],[6.1,4.25],[5.12,5.8],[3.9,6.7],[2.5,7.55],[.98,7.45],[.1,7.42]]
export const closedC=[ // 白い扉と物入れの面
  [[-2.32,-7.05],[-.61,-7.35],[.98,-7.42],[2.33,-7.2],[2.5,-7.86]],
  [[-6.8,3.09],[-6.2,4.39],[-5.17,5.47],[-4.39,5.83]],
  [[.98,7.45],[.1,7.42]]
]
// 横架材の下端。紙管の骨組みと同じ72度の周期で上下する。写真4枚で読めた16か所を角度の折れ線にした。
const wave=[[0,1.55],[10.5,1.72],[17,1.87],[23.5,1.95],[34.5,2.05],[36,2.05]]
export const beamDepth=.225
export const beamC=(X,Y)=>{const d=Math.abs(((Math.atan2(Y,X)/rad+396)%72)-36);let i=1;while(i<5&&wave[i][0]<d)i++;return wave[i-1][1]+(wave[i][1]-wave[i-1][1])*(d-wave[i-1][0])/(wave[i][0]-wave[i-1][0])}
// 節の間はまっすぐな材。角度から材の下端を返し、材のない出口と壁の裏は72度周期の波のままにする。
const spans=[headerC,closedC[1].slice().reverse()].map(l=>l.map(p=>[angleOf(...p),beamC(...p)]))
export const beamAt=(X,Y)=>{const a=angleOf(X,Y);for(const l of spans)for(let i=1;i<l.length;i++){const p=l[i-1],w=turn(l[i][0]-p[0]),t=turn(a-p[0]);if(t<=w)return p[1]+(l[i][1]-p[1])*t/w}return beamC(X,Y)}
// 映像の下の低い壇。前縁は壁の両端を結ぶ直線で、右寄りに一段下がる。
export const stageC={from:[-5.36,-.52],step:[.30,-4.56],to:[1.42,-5.36],h:[.26,.13]}
export const counterC=[[3.77,4.39],[5.05,6.03],[1.0,8.1],[.77,5.76]]
export const doorC={left:[-5.53,7.7],right:[0,9.42],half:1.2,mid:[-2.8,8.55]}
// 出口の白いアーチ。会期写真の逆算で、内縁は幅5.4m・高さ2.80mの放物線、奥のガラスの面で少し広い。
// 値は [高さ,半幅,曲線の次数]。u は出口に向かって横、v はドームの中心からの奥行。
export const archC={v:[7.42,9.0],front:-.13,rear:-.25,inner:[2.80,2.68,2],rim:[3.07,2.83,2.4],back:[2.85,2.80,2.5]}
export const archPoint=(u,v)=>[.9548*u-.2974*v,.2974*u+.9548*v]
export const archTop=([H,W,p],u)=>H*Math.max(0,1-Math.abs(u/W)**p)
// ドームAの入口の内側の額。山形の [頂部の高さ,半幅] を内縁と外縁で持つ。会期写真1枚の逆算と、図面の壁の端の位置。
export const hoodA={v:7.42,inner:[3.08,3.4],rim:[3.48,3.9]}
export const hoodTop=([H,W],u)=>H*Math.max(0,1-.552*Math.abs(u/W)-.448*(u/W)**2)
export const entryA={leftGlass:[[-3.2,8.62],[0,7.8]],mid:[[0,7.8],[0,9.92]],rightGlass:[[0,9.92],[3.36,9.16]]}
// 丸椅子20脚。間隔1.38mの直線4列を半分ずつずらす。3番目の値は三角の頂点の向きで、映像へ向けてわずかに開く。
export const stools=Array.from({length:20},(_,i)=>{const row=Math.floor(i/5),m=i%5-2,u=(m+.5*(row%2))*1.384,v=row*.856,c=Math.cos(-36.5*rad),s=Math.sin(-36.5*rad);return [-.343+u*c-v*s,-.213+u*s+v*c,(233.5-[11,6,3.5,2.5][row]*m)*rad]})
function segment(X,Y,p,q){
  const dx=q[0]-p[0],dy=q[1]-p[1],t=Math.max(0,Math.min(1,((X-p[0])*dx+(Y-p[1])*dy)/(dx*dx+dy*dy)))
  return Math.hypot(X-p[0]-t*dx,Y-p[1]-t*dy)
}
export function near(X,Y,path,r){
  for(let i=1;i<path.length;i++)if(segment(X,Y,path[i-1],path[i])<r)return true
  return false
}
export function inside(X,Y,ring){
  let k=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j]
    if((b>Y)!==(d>Y)&&X<a+(c-a)*(Y-b)/(d-b))k=!k
  }
  return k
}
const body=.24
// 面としての床。壁や什器を含まない高さだけを返し、床の描画にも使う。
export function levelA(X,Y){
  const a=angleOf(X,Y),r=Math.hypot(X,Y)
  // 折返しの外側の通路と内側の通路は、正面の壁の内外で分ける
  if(a<=123.5&&a>25.8&&r<5.92)return RISE*(.375+.625*(a-25.8)/97.7)
  if(a<=65.5&&a>25.8)return .33*(65.5-a)/39.7
  if(inside(X,Y,landing))return .33
  if(r>=5.92&&a>65.5&&a<=130.7)return 0
  if(a>123.5&&a<=184.7)return RISE
  if(a>184.7&&a<325.7)return RISE*(325.7-a)/141
  return 0
}
export function floorA(X,Y){
  const r=Math.hypot(X,Y),{front,frontEnd,outer,panel}=wallsA
  // 橋から折れたガラスの扉を通る。左半分から入り、中央の開いた扉を右へ抜ける。
  if(Y>7.3){
    if(Y>10.35||Math.abs(X)>3.62)return Y<8.9&&r<9.75?false:undefined
    if(Math.abs(X)>3.12)return false
    if(segment(X,Y,...entryA.leftGlass)<body||segment(X,Y,...entryA.rightGlass)<body)return false
    if(Math.abs(X)<.17&&(Y<8.12||Y>9.62))return false
    // 開いた2枚の扉は中央の軸の外側へ90度開く
    if(X<.1&&X>-1.02&&(Math.abs(Y-7.86)<.2||Math.abs(Y-9.86)<.2))return false
    return 0
  }
  if(r>9.75)return
  if(r<glassA+.32)return false
  // 入口の額の裾は目の高さより低い
  if(Math.abs(Y-hoodA.v)<.2&&Math.abs(X)>2.15&&X<3.4&&X>-3.2)return false
  if(near(X,Y,outer,body+.04)||near(X,Y,front,body+.04)||near(X,Y,frontEnd,body)||near(X,Y,panel,body+.04))return false
  // S字の壁の袋の中と、壁の裏は来場者の範囲外
  if(X>7.3&&Math.abs(Y-axisA)>.9)return false
  const a=angleOf(X,Y)
  if(r>8&&!(Math.abs(Y-axisA)<.9&&X>0))return false
  if(a>=270&&a<=330&&r>7.2)return false
  if(a>=130&&a<270&&r>7.18)return false
  if(X>7.3&&Math.abs(Y-axisA)<.9)return 0
  return levelA(X,Y)
}

// 客席は全てBの中心を共有する円弧。前縁の半径8.66mから0.865m間隔、奥行0.43m。
export const benchR=k=>8.66+seat.pitch*k
export const rowFloor=k=>seatRise-(5-k)*seat.step
export const benchSpan=19.8
export const parapetB=[[3.64,7.43],[5.41,12.42]]
const stairWall=[[6.1,14.4],[6.52,15.66],[6.75,16.2]]
export function stepLevel(r){
  // 両脇と中央の切れ目。座面の前後の縁に0.14mずつ段がある
  if(r<benchR(0))return rowFloor(0)
  if(r>=benchR(4)+seat.bench)return seatRise
  const k=Math.floor((r-benchR(0))/seat.pitch)
  return r<benchR(k)+seat.bench?rowFloor(k)+seat.step/2:rowFloor(k+1)
}
function seating(X,Y,r){
  const x=Math.abs(X),side=Math.atan2(x,Y)/rad,q=.24
  if(r<benchR(0)-.42+q||near(x,Y,parapetB,q))return false
  if(r<13.6&&x>parapetX(Y))return false
  if(r>13.2&&near(x,Y,stairWall,q))return false
  for(let k=0;k<6;k++){
    const front=benchR(k),gap=k===4?.47:k===5?1.51:0
    if(r>front-.05&&r<front+seat.bench+.05&&side<benchSpan+.6&&x>gap-.12)return false
  }
  // 車椅子の区画の前の手すり
  if(r>12.4&&r<12.88&&x<1.76&&x>.24)return false
  if(r>15.52){
    if(r>16.78||x>5.5)return false
    if(r<15.76)return seatRise
    if(r<16.3)return x<.3?seatRise+.14:false
    return seatRise+seat.step
  }
  return stepLevel(r)
}
export const endB={left:262.1,right:294.3,divide:[270,286.5]}
export function floorB(X,Y){
  const r=Math.hypot(X,Y),a=angleOf(X,Y),q=.26,{outer,middle,inner}=ringB
  if(r>21.05)return
  // 風除室は壁の線まで。開いた扉の厚みを除いた幅
  if(r>outer-q)return Math.abs(Y-.02)<doorB.half-.2&&Math.abs(X)>outer-1?0:false
  const left=a<270&&a>=90
  // 奥は左右の回廊が仕切りで分かれる
  if(Y<0&&Math.abs(X)<6){
    if(X>-.38&&X<.3||near(X,Y,[[5.28,-17.86],[3.8,-12.99]],q)||X>=.3&&a<286.5)return false
  }
  const end=left?endB.left:endB.right
  const wall=left?a<end+.95&&a>=90:a>end-.95||a<90
  if(r>middle[0]-q&&r<middle[1]+q){
    if(Y>14&&Math.abs(X)<6.6)return seating(X,Y,r)
    if(wall)return false
    return 0
  }
  if(r>=middle[1]+q){
    if(Y>14&&Math.abs(X)<6.6)return seating(X,Y,r)
    // 来場者側の回廊。係員側の扉の手前まで
    if(left)return a>154.6?0:false
    return a>286.5||Y<.8?0:false
  }
  if(r>inner[1]+q){
    if(a>60.7&&a<119.3)return seating(X,Y,r)
    return rampB(a)
  }
  if(Y>7.4)return seating(X,Y,r)
  return false
}

export function floorC(X,Y){
  const r=Math.hypot(X,Y),a=angleOf(X,Y)
  const nx=-.2974,ny=.9548,d=X*nx+Y*ny,s=X*ny-Y*nx
  // 出口。白い壁の間を抜けて既設の橋へ
  const exit=X>-5.6-(Y-7.6)*.76&&X<0&&Y>6.2
  if(exit&&d>7.0){
    if(d>9.75)return
    if(X>-.28||X<-4.39-(Y-5.83)*.76+.3)return false
    // アーチの裾は目の高さで内側へ傾く
    if(d<9.1&&Math.abs(X*ny-Y*nx-archC.front)>1.5)return false
    const span=X-doorC.mid[0]
    if(Math.abs(d-9)<.26&&Math.abs(span)>1.02)return false
    return 0
  }
  if(r>9.75)return
  // ドームBの扉側
  if(X<-7.4)return Math.abs(Y-axisC)<.84&&X>-9.8?0:false
  const w=wallC
  if(r>w.r[0]-.28&&r<w.r[1]+.28&&a>w.a[0]-2.6&&a<w.a[1]+2.6)return false
  // 曲面壁の裏は非常口側の裏動線
  if(r>=w.r[1]+.28&&a>196&&a<283)return false
  if(inside(X,Y,counterC)||near(X,Y,[...counterC,counterC[0]],.24))return false
  if(near(X,Y,closedC[1],.27)||near(X,Y,closedC[0],.27))return false
  if(finsC.some(f=>near(X,Y,f,.28)))return false
  if(racksC.some(([u,v])=>Math.hypot(X-u,Y-v)<.58)||tablesC.some(t=>near(X,Y,t,.42)))return false
  if(near(X,Y,baysC,.27))return false
  if(stools.some(([u,v])=>Math.hypot(X-u,Y-v)<.33))return false
  // 壇の前縁から奥は壁まで立ち入らない
  if(r<w.r[0]&&(X-stageC.from[0])*(stageC.to[1]-stageC.from[1])-(Y-stageC.from[1])*(stageC.to[0]-stageC.from[0])>-.24*Math.hypot(stageC.to[0]-stageC.from[0],stageC.to[1]-stageC.from[1]))return false
  if(!inside(X,Y,roomC))return false
  return 0
}
// 書架は中心と、棚の並ぶ向き(度)
export const racksC=[[6.0,3.6,76],[5.07,4.17,69]]
export const tablesC=[[[2.77,-7.05],[4.49,-6.31]]]
const roomC=[[-9.5,-1.1],[-7.3,-1.1],[-5.9,-2.4],[-4,-5],[1.6,-5.8],[2.33,-7.2],...baysC.slice(0,-1),[.1,7.42],[-.02,7.9],[-4.75,6.42],[-4.39,5.83],[-5.17,5.47],[-6.2,4.39],[-6.8,3.09],[-7.6,1.1],[-9.5,1.1]]

// 世界座標での床。扉の前後は二棟の床を短くすり合わせる。
export function hallFloor(x,z,eye){
  if(x<-300||x>-248||z<-292||z>-210)return
  const [u,v]=oceanCoords(x,z)
  const bx=B.x-u,by=B.z-v
  const rb=Math.hypot(bx,by)
  let h,base
  // 風除室はドームBの円の内側にある。A・Cの円とも重なるため、壁の線で受け持ちを分ける。
  if(rb<20.9){h=floorB(bx,by);base=baseB}
  else if(bx<0){h=floorA(A.x-u,A.z-v);base=baseA}
  else{h=floorC(C.x-u,C.z-v);base=baseC}
  if(h===undefined||h===false)return h
  const y=base+h
  if(Number.isFinite(eye)&&Math.abs(eye-1.67-y)>1.25)return
  return y
}
