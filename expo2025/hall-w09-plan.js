// W09 PASONA NATUREVERSE 館内の平面と通行域。描画に依存しない座標だけを置く。
// 壁の芯は公式の館内配置図（areamap02_jp.png、約15.05px/m）を既設外壁の四つの角へ相似変換して拾った。残差は最大0.5m。
// 展示の並びは来場者の360度動画（iVmSyn5sft4、0:00〜3:40）の左右関係と照合。単位m、X東・Z南の会場座標。
export const FLOOR=.063
const pi=Math.PI,rad=pi/180
export const door={x:-388.97,z:-141.07,n:[-.38800335187843416,-.9216579620071104]}
// 入口棟（巻貝）の座標。uは正面に向かって右、vは手前。
export const conch=(u,v)=>[door.x+door.n[1]*u+door.n[0]*v,door.z-door.n[0]*u+door.n[1]*v]
export const inConch=(x,z)=>{const a=x-door.x,b=z-door.z;return [door.n[1]*a-door.n[0]*b,door.n[0]*a+door.n[1]*b]}
// いのちの歴史トンネル。sは奥、nは進行方向の左（東）。
export const tunnel={o:[-378.5,-128.5],d:[.5495,.8355],n:[.8355,-.5495],from:-4.4,to:7.6,half:2.5,height:4.05}
export const inTunnel=(x,z)=>{const a=x-tunnel.o[0],b=z-tunnel.o[1];return [a*tunnel.d[0]+b*tunnel.d[1],a*tunnel.n[0]+b*tunnel.n[1]]}
export const T0=(s,n)=>[tunnel.o[0]+s*tunnel.d[0]+n*tunnel.n[0],tunnel.o[1]+s*tunnel.d[1]+n*tunnel.n[1]]
// 南の三区画。aは東、bは南（奥）。建物軸は16.5度。
export const booths={o:[-394.2,-93.8],c:Math.cos(16.5*rad),s:Math.sin(16.5*rad)}
export const B0=(a,b)=>[booths.o[0]+booths.c*a-booths.s*b,booths.o[1]+booths.s*a+booths.c*b]
export const inBooth=(x,z)=>{const a=x-booths.o[0],b=z-booths.o[1];return [booths.c*a+booths.s*b,-booths.s*a+booths.c*b]}

export const ring={x:-393.6,z:-113.7,r:11.4,t:.72}
export const heart={x:-380.4,z:-105.7,r:5.2,t:.36}
export const column={x:-394.3,z:-112.6,r:2.45,bench:2.92}
export const stage={x:-393.4,z:-102.4,r:4.5,rail:4.92}
export const tree={u:-2.1,v:-7.7,r:1.95,glass:2.72}
export const treeAt=conch(tree.u,tree.v)
const polar=(c,r,deg)=>[c.x+r*Math.cos(deg*rad),c.z+r*Math.sin(deg*rad)]
export const arc=(c,r,from,to,step=5)=>{
  const n=Math.max(1,Math.ceil(Math.abs(to-from)/step)),out=[]
  for(let i=0;i<=n;i++)out.push(polar(c,r,from+(to-from)*i/n))
  return out
}
export const ringPoint=(deg,r=ring.r)=>polar(ring,r,deg)
export const heartPoint=(deg,r=heart.r)=>polar(heart,r,deg)
// 心臓展示室の出入口と幕の付いた壁龕。角度は東0度、南90度。
export const heartDoors={entry:18,exit:189,niches:[84,276],half:12.5}
// 展示棟の外形（既設PLATEAU、Y1.28の断面）。口から時計回り。
export const shell=[[-366.2,-133.61],[-365.17,-129.2],[-365.2,-125.1],[-366.2,-118.37],[-367.1,-115.48],[-369.08,-109.08],[-372.23,-102.9],[-375.28,-98.13],[-376.2,-97.4],[-383.14,-74.07],[-399.9,-79.07],[-399.1,-81.8],[-407.98,-84.42],[-408.79,-81.72],[-417.66,-84.4],[-412.7,-100.9],[-411.5,-100.6],[-412.32,-102.04],[-413.26,-105.54],[-413.53,-109.64],[-413,-113.4],[-412,-116.2],[-411.2,-117.4],[-409.8,-119.65],[-408.6,-121.05],[-406.7,-122.7],[-405.2,-123.65],[-402.85,-124.8],[-401.4,-125.4],[-398.9,-126],[-394.53,-126.05],[-390.59,-125.24],[-387.26,-123.59],[-383.71,-120.41]]
// 既設の四つの開口。conch.js の windows と同じ点。
export const arches=[[15.33,-12.34,17.89,-11.95],[18.74,-11.82,21.43,-12.15],[22.39,-12.38,24.78,-13.4],[26.4,-13.59,28.64,-14.89]].map(([a,b,c,d])=>[conch(a,b),conch(c,d)])

// 開口ごとの座標。sは開口に沿う向き、dは外向き。
export const gateway=arches.map(([a,b])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]];return {l,u,n,at:(s,d)=>[(a[0]+b[0])/2+u[0]*s+n[0]*d,(a[1]+b[1])/2+n[1]*d+u[1]*s]}})
const E=heartPoint
export const rooms={
  porch:[conch(-2.3,1.55),conch(2.3,1.55),conch(2.3,-1.6),conch(-2.3,-1.6)],
  vestibule:[conch(-2.5,-1.3),conch(2.5,-1.3),conch(2.5,-3.9),conch(-2.5,-3.9)],
  // 東側は巻貝の下端が床へ降りてくるため狭い。
  tree:Array.from({length:28},(_,i)=>{const c=Math.cos(i*pi/14);return conch(-2.1+(c<0?2.95:3.4)*c,-7.35+4.1*Math.sin(i*pi/14))}),
  // 樹の部屋から枠までの短い床
  link:[conch(-6.0,-8.4),conch(-.6,-9.6),T0(-4.1,-2.5),T0(-4.1,2.5)],
  tunnel:[T0(-4.5,-2.5),T0(-4.5,2.5),T0(8,2.5),T0(8,-2.5)],
  birth:[[-371.9,-123.6],[-368.05,-126.3],[-368.35,-118.4],[-369.45,-114.7],[-371.3,-113.6],[-373,-112.9],[-376.2,-111.9],[-380.9,-111.9],[-381.4,-115.4],[-382.4,-119],[-377.5,-120.9]],
  corridor:[[-372.9,-113.4],[-369.5,-115],[-370.75,-109.6],[-372.5,-105.1],[-374.1,-102.0],[-377.2,-101.2],[-375.2,-105.6],[-374.1,-106.8],[-374.9,-109],[-375.8,-110.8]],
  // 心臓の部屋の出口で隣の広場と同じ弧を使い、細い歩行不可の帯を残さない。
  heart:[...arc(heart,heart.r,52,262,8),...arc(heart,heart.r,262,412,8).slice(1,-1)],
  hall:[...arc(ring,ring.r,8,-218,6),[-401.7,-103.5],[-401,-99.5],[-400.4,-96.4],[-398.4,-94.5],B0(-.6,.3),B0(.4,-.5),B0(7.8,-3.7),B0(16.2,-8.6),[-376.6,-101.6],...arc(heart,heart.r,52,262,8),[-380.9,-112.1]],
  passage:[[-403.05,-107.3],[-400.85,-103.6],[-401,-99.5],[-400.7,-96.9],[-404.2,-97.8],[-408.0,-101.1],[-409.3,-101.9],[-411.0,-102.2],[-408.2,-103.4],[-404.2,-102.2]],
  shop:[[-404.3,-101.7],...arc(ring,ring.r+.36,144,191,6),[-411.35,-115.2],[-411.85,-113.2],[-412.3,-109.6],[-412.05,-105.6],[-411.25,-102.3],[-409.3,-102.0]],
  corridorOut:[...arc(ring,ring.r+.36,189,244,6),arches[0][0],arches[0][1],[-401.0,-124.2],[-402.9,-123.6],arches[1][0],arches[1][1],[-405.0,-122.4],[-406.4,-121.8],arches[2][0],arches[2][1],[-408.1,-119.9],arches[3][0],arches[3][1],[-410.6,-115.1]],
  gate:[[-.86,-.2],[.86,-.2],[.86,2.75],[-.86,2.75]].map(q=>gateway[2].at(...q)),
  self:[B0(-4.25,.2),B0(-.2,-.25),B0(-.2,5.35),B0(-4.25,5.35)],
  sleep:[B0(.2,-.9),B0(7.95,-4),B0(7.95,4.85),B0(.2,4.85)],
  medical:[B0(8.4,-4.6),B0(15.7,-8.6),B0(15.2,-3.5),B0(9.8,-3.5),B0(8.4,-3.6)]
}
// 壁。poly の芯線、厚さt、gaps は [中心までの距離, 開口幅]（芯線の始点から）。描画と通行で同じ値を使う。
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const length=p=>p.slice(1).reduce((v,b,i)=>v+span(p[i],b),0)
const ringArc=arc(ring,ring.r,8,-218,4)
const boothFront=[B0(-4.4,.75),B0(-.15,-.1)],sleepFront=[B0(.15,-.55),B0(8.05,-3.9)],medicalFront=[B0(8.35,-4.1),B0(16.3,-8.75)]
export const walls={
  vestL:{poly:[conch(-2.62,-1.55),conch(-2.62,-3.95)],t:.16},
  vestR:{poly:[conch(2.62,-1.55),conch(2.62,-3.95)],t:.16},
  vestBack:{poly:[conch(.15,-3.95),conch(2.62,-3.95)],t:.16},
  vestSide:{poly:[conch(-2.62,-4.0),conch(-4.1,-4.0)],t:.16},
  tunnelW:{poly:[T0(tunnel.from,-2.66),T0(tunnel.to,-2.66)],t:.32},
  tunnelE:{poly:[T0(tunnel.from,2.66),T0(tunnel.to,2.66)],t:.32},
  tunnelEnd:{poly:[T0(tunnel.to,-2.5),T0(tunnel.to,2.5)],t:.22,gaps:[[3.2,3.1]],arch:2.72},
  birthNE:{poly:[[-371.9,-123.75],[-367.9,-126.45]],t:.3},
  screen1:{poly:[[-367.9,-126.45],[-368.2,-118.4]],t:.4},
  birthE:{poly:[[-368.2,-118.4],[-369.3,-114.95]],t:.24},
  arch1:{poly:[[-369.3,-114.95],[-373.0,-113.1]],t:.6,gaps:[[2.05,2.45]],arch:2.86},
  screen2:{poly:[[-373.0,-113.1],[-376.2,-112.1],[-380.95,-112.1],[-382.3,-112.1]],t:.44},
  birthW:{poly:[[-382.5,-119.05],[-376.8,-120.6]],t:.26},
  ring:{poly:ringArc,t:ring.t},
  arcIn:{poly:[[-376.9,-111.9],[-375.8,-110.6],[-374.9,-109],[-374.25,-107],[-375.25,-106.0]],t:.26},
  corridorOut:{poly:[[-369.45,-114.8],[-370.75,-109.6],[-372.5,-105.1],[-373.9,-102.35],[-376.6,-101.75]],t:.2},
  heart:{poly:arc(heart,heart.r,heartDoors.entry,heartDoors.entry+360,4),t:heart.t,round:true,gaps:[
    [0,2.05],[(heartDoors.exit-heartDoors.entry)*rad*heart.r,2.05],[2*pi*heart.r,2.05]],arch:2.6},
  hallE:{poly:[[-376.7,-101.75],[-375.45,-98.6]],t:.24},
  hallW:{poly:[[-401.7,-103.5],[-401.0,-99.5],[-400.4,-96.4],B0(-4.4,.75)],t:.3},
  exitArch:{poly:[ringPoint(142),[-401.7,-103.5]],t:.7,gaps:[[1.66,1.9]],arch:2.5},
  spur:{poly:[ringPoint(142),[-404.5,-101.9]],t:.5},
  passageS:{poly:[[-400.55,-96.9],[-404.2,-97.7],[-408.0,-101.0],[-409.3,-101.8],[-411.35,-102.1]],t:.24},
  shopW:{poly:[[-411.2,-100.9],[-411.45,-102.3],[-412.2,-105.6],[-412.45,-109.6],[-412,-113.2],[-411.45,-115.2]],t:.2},
  shopEnd:{poly:[ringPoint(191,ring.r+.3),[-411.45,-115.2]],t:.16,gaps:[[2.25,2.3]],arch:2.45},
  // 開口0の奥はリング壁が迫る。開口3は桃色の壁板で内側を塞ぐ（会期写真 expopasona-b14/b23b）。
  arch3back:{poly:[[-411.1,-116.7],[-408.55,-117.75]],t:.12,top:4.1},
  shipS:{poly:[ringPoint(162.5),[-399.5,-110.9]],t:.24,gaps:[[2.9,1.85]],arch:2.35},
  shipE:{poly:[[-399.5,-110.9],[-398.3,-119.95]],t:.24},
  shipN:{poly:[[-398.3,-119.95],ringPoint(222)],t:.24},
  self:{poly:boothFront,t:.34,gaps:[[2.13,3.05]],arch:3.3,booth:true},
  sleep:{poly:sleepFront,t:.34,gaps:[[4.3,6.1]],arch:3.45,booth:true},
  medical:{poly:medicalFront,t:.34,gaps:[[4.55,6.3]],arch:3.35,booth:true},
  selfW:{poly:[B0(-4.4,.75),B0(-4.4,5.5)],t:.14},
  part1:{poly:[B0(0,-.2),B0(0,5.5)],t:.26},
  part2:{poly:[B0(8.15,-3.9),B0(8.15,5.5)],t:.24},
  back:{poly:[B0(-4.4,5.5),B0(8.15,5.5)],t:.14},
  medW:{poly:[B0(8.15,-3.35),B0(9.7,-3.3)],t:.14},
  medBack:{poly:[B0(9.7,-3.3),B0(15.35,-3.3)],t:.14},
  medE:{poly:[B0(15.35,-3.3),B0(16.0,-8.6)],t:.14},
  // 洞窟の外周から出る根と岩の張り出し
  earthRoots:{poly:arc(ring,10.75,-22,-112,6),t:.36},
  // Wonder Earth の内壁、入口と出口の袖
  earthIn:{poly:[[-389.6,-114.7],[-391.0,-116.2],[-393.0,-117.05],[-395.1,-117.05],[-396.5,-116.5]],t:.7},
  earthGateL:{poly:[[-389.6,-114.7],[-388.0,-115.35]],t:.62},
  earthGateR:{poly:[[-385.5,-116.4],ringPoint(-20)],t:.62},
  earthOut:{poly:[[-398.35,-118.75],[-398.2,-119.6]],t:.4}
}
export {length,span}
// 展示台など。円は [x,z,r]、箱は [x,z,幅,奥行,角]。角は会場のX軸からZ軸へ。
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
const boothYaw=16.5*rad,tunnelYaw=Math.atan2(tunnel.d[1],tunnel.d[0])
export const solids={
  tree:[...treeAt,tree.r+.02],
  column:[column.x,column.z,column.bench],
  stage:[stage.x,stage.z,stage.rail],
  tower1:[-400.15,-101.9,.3],tower2:[-398.35,-108.9,.3],tower3:[-384.85,-99.1,.3],tower4:[-385.55,-110.95,.3],
  heartCase:[heart.x-.75,heart.z-1.15,.62],sheetCase:[heart.x+.55,heart.z+1.15,.62],
  bush:[-389.1,-113.35,.78],
  tardigrade:[-394.97,-123.97,.42],
  stools:[2.35,5.55].map((a,i)=>[...B0(a+(i?1:.95),1.85),.22]),
  flutes:[heartDoors.entry,heartDoors.exit,...heartDoors.niches].flatMap(a=>[-1,1].map(s=>[...heartPoint(a+s*heartDoors.half*1.16,heart.r-.42),.16])),
  piers:[[-401.3,-123.9,.52],[-404.45,-122.1,.55],[-407.45,-119.65,.55]],
  // 開口のあいだの脚から斜めに出る骨組
  legs:[[-402.2,-123.5,.42],[-404.95,-121.3,.32],[-405.75,-121.75,.36],[-406.4,-119.75,.1]],
  pole:[-371.45,-109,.2],
  // 売店の門形の柱
  posts:[[-103.6,-404.55,-411.3],[-106.9,-404.4,-411.75],[-110.3,-404.95,-411.95],[-113.6,-405.1,-411.55]].flatMap(([z,a,b])=>[[a,z,.17],[b,z,.17]])
}
export const boxes=[
  // トンネルの棚とアンモライトのケース
  [...T0(.15,2.19),4.5,.46,tunnelYaw],[...T0(-1.75,-1.12),.92,.92,tunnelYaw],[...T0(.25,-1.2),.92,.92,tunnelYaw],[...T0(2.15,-1.28),.92,.92,tunnelYaw],[...T0(1.2,-2.32),1.7,.4,tunnelYaw],
  [...T0(5.15,2.06),.62,.62,tunnelYaw],[...T0(6.75,2.06),.62,.62,tunnelYaw],
  // 閉じた右扉と、引き寄せた左扉
  [...conch(1.34,-1.4),2.68,.16,Math.atan2(-door.n[0],door.n[1])],[...conch(-2.47,-1.4),.36,.16,Math.atan2(-door.n[0],door.n[1])],
  // 大画面の台座と待機の仕切り
  [-368.42,-122.4,.62,7.3,-.037],
  [-369.35,-122.65,.24,5.3,0],
  // 整理券の端末三台
  [-374.15,-114.25,.52,.5,-.3],[-375.05,-113.85,.52,.5,-.24],[-375.95,-113.6,.52,.5,-.18],
  // 未来のわたし：奥の曲面台と装着人台、机
  [...B0(-3.1,4.35),1.9,1.75,boothYaw],[...B0(-1.4,4.95),2.05,1.7,boothYaw],[...B0(-.62,2.8),.62,1.0,boothYaw],
  // 未来の眠り：ベッド二台、柱状の画面、案内板
  [...B0(2.35,3.35),1.6,2.7,boothYaw],[...B0(5.55,3.35),1.6,2.7,boothYaw],[...B0(4.0,-.15),1.55,.34,boothYaw],[...B0(7.25,-2.85),.7,.2,boothYaw-.2],
  // 未来の医療：壁の体験台、空飛ぶ手術室の寝台
  [...B0(14.9,-5.25),.62,1.15,boothYaw],[...B0(13.75,-3.85),1.25,.72,boothYaw],[...B0(12.1,-3.85),.95,.72,boothYaw],[...B0(9.55,-4.2),.82,1.35,boothYaw],
  // 売店：中央の棚、東の壁棚、西の棚と服掛け、レジ
  [-408.2,-106.3,.72,2.5,.06],[-408.35,-110.2,.72,2.4,-.02],[-405.6,-107.4,.55,3.4,-.12],[-405.75,-111.9,.55,3.0,.1],
  [-411.2,-104.4,.62,1.9,.18],[-411.45,-111.7,.6,1.7,-.1],[-411.75,-109.0,.86,4.0,0],[-411.1,-113.3,.75,1.9,-.18]
]
// 四つの開口の内側に立つ骨組。歩いて抜けられるのは三番目の開口で、ほかは骨組が塞ぐ。
for(const [i,g]of gateway.entries())for(const s of i===2?[-.405,.405]:[0])boxes.push([...g.at(s*g.l,-.42),(s?.17:.96)*g.l,1.05,Math.atan2(g.u[1],g.u[0])])
export function inside(p,x,z){
  let c=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[u,v]=p[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c
  }
  return c
}
const body=.24
// 開口を除いた区間へ壁を分ける。
export function pieces(w){
  const out=[],p=w.poly
  let at=0
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],l=span(a,b)
    let cuts=[[0,l]]
    for(const [c,q]of w.gaps||[]){
      const lo=c-q/2-at,hi=c+q/2-at
      cuts=cuts.flatMap(([s,e])=>hi<=s||lo>=e?[[s,e]]:[[s,lo],[hi,e]].filter(([s1,e1])=>e1-s1>.001))
    }
    for(const [s,e]of cuts)out.push([[a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l],[a[0]+(b[0]-a[0])*e/l,a[1]+(b[1]-a[1])*e/l]])
    at+=l
  }
  return out
}
const barriers=[]
for(const w of Object.values(walls))for(const [a,b]of pieces(w))barriers.push([a[0],a[1],b[0]-a[0],b[1]-a[1],(w.t/2+body)**2])
// 樹の部屋の手すり。玄関とトンネルの口だけ開ける。
export const railing=[]
for(let i=0;i<72;i++){
  const a=i*pi/36,u=-2.1+(Math.cos(a)<0?3.02:3.48)*Math.cos(a),v=-7.35+4.15*Math.sin(a),[x,z]=conch(u,v)
  const [s,n]=inTunnel(x,z)
  if(Math.abs(u)<3.0&&v>-5||s>-7.2&&Math.abs(n)<3.1)continue
  railing.push([x,z,i])
}
const circles=Object.values(solids).flatMap(v=>typeof v[0]==='number'?[v]:v)
const crates=boxes.map(([x,z,w,d,a])=>[x,z,w/2+body-.04,d/2+body-.04,Math.cos(a),Math.sin(a)])
const areas=Object.values(rooms).map(p=>{
  const X=p.map(v=>v[0]),Z=p.map(v=>v[1])
  return [Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z),p]
})
const annexDoor=[rooms.porch,rooms.gate]
const conchBase=Array.from({length:30},(_,i)=>conch(-2.1+4.9*Math.cos(i*pi/15),-7.3+5.0*Math.sin(i*pi/15)))
const tunnelBase=[T0(-4.6,-3),T0(-4.6,3),T0(8,3),T0(8,-3)]
const vestBase=[conch(-2.8,-1.3),conch(2.8,-1.3),conch(2.8,-5),conch(-2.8,-5)]
// 数値は床の世界Y、false は壁・什器・裏方、undefined は館外。
export function level(x,z,eye){
  if(!(x>-418&&x<-365&&z>-143&&z<-74)||!(eye<FLOOR+3.2))return undefined
  const outside=!inside(shell,x,z)&&!inside(conchBase,x,z)&&!inside(tunnelBase,x,z)&&!inside(vestBase,x,z)
  if(outside&&!annexDoor.some(p=>inside(p,x,z)))return undefined
  if(!areas.some(([a,b,c,d,p])=>x>=a&&x<=b&&z>=c&&z<=d&&inside(p,x,z)))return false
  for(const [a,b,u,v,r]of barriers){
    const p=x-a,q=z-b
    if(Math.abs(p)>Math.abs(u)+1&&Math.abs(p-u)>Math.abs(u)+1)continue
    const t=Math.max(0,Math.min(1,(p*u+q*v)/Math.max(1e-6,u*u+v*v)))
    if((p-t*u)**2+(q-t*v)**2<r)return false
  }
  for(const [a,b,r]of circles)if((x-a)**2+(z-b)**2<(r+body-.06)**2)return false
  for(const [a,b,w,d,c,s]of crates){
    const p=x-a,q=z-b
    if(Math.abs(p*c+q*s)<w&&Math.abs(-p*s+q*c)<d)return false
  }
  return outside&&!inside(rooms.porch,x,z)&&z< -121.9?0:FLOOR
}
// 屋外の入口前から、館内を一巡して屋外の出口先まで。曲がり角のすべて。
export const route=[
  conch(-1.2,4.2),conch(-1.2,1.4),conch(-1.2,-2.7),conch(-1.6,-4.55),conch(-4.55,-6.7),conch(-4.6,-8.7),
  T0(-4.6,.9),T0(-3.2,.55),T0(3.1,.55),T0(4.6,.35),T0(6.2,.35),T0(8.6,.45),
  [-373.6,-119.4],[-371.35,-116.0],[-371.05,-113.2],[-372.0,-109.6],[-373.55,-106.0],[-373.95,-104.1],[-375.4,-104.05],
  [-377.2,-104.9],[-378.7,-105.8],[-382.6,-106.0],[-385.55,-106.5],[-387.3,-105.9],[-387.35,-101.2],[-386.4,-98.1],
  [-383.2,-98.5],[-381.3,-96.6],[-381.0,-95.8],[-381.3,-96.6],[-383.2,-98.5],[-386.4,-98.1],
  [-389.3,-96.6],[-389.8,-95.2],[-390.15,-93.6],[-389.8,-95.2],[-393.4,-96.0],[-396.0,-95.6],[-396.35,-93.9],[-397.15,-92.0],[-396.35,-93.9],[-396.0,-95.6],
  [-398.9,-97.6],[-399.3,-100.2],[-398.95,-104.2],[-396.6,-108.35],[-392.2,-108.55],[-389.6,-110.4],[-387.0,-114.4],[-386.75,-116.0],
  [-386.9,-118.0],[-389.6,-120.1],[-393.6,-120.9],[-396.5,-120.2],[-397.35,-118.6],[-397.55,-117.3],[-398.05,-114.0],[-398.6,-110.6],
  [-400.7,-109.2],[-401.45,-110.55],[-401.45,-113.4],[-401.45,-110.55],[-400.7,-109.2],
  [-400.6,-106.7],[-402.55,-104.75],[-403.05,-103.2],[-403.2,-100.6],[-405.3,-100.6],[-407.0,-102.5],[-406.9,-105.0],[-406.95,-109.2],[-407.0,-113.4],
  [-407.0,-115.6],[-406.0,-117.05],gateway[2].at(0,-1.4),gateway[2].at(0,0),gateway[2].at(0,2.9)
]
