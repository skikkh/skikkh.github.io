// C15。外周は3-31-0、前庭(u,d)はaustralia-archと同じ向き。館内(q,r)は建物側壁に平行。
// Stagekings施工写真、協会映像991、XOmGTT_tYDA。室間の距離は公開図面がなく推定。
// 描画と通行は共通の折れ線を使い、一般客の動線から舞台・スロープ・植込みを除く。
import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {attachDetail,releaseChildren} from './detail-assets.js'
import {vert,varying,air} from './light.js'
import {cueForecourt,surfField,coastFunctions,stagePicture,forecourtFinish} from './australia-scene.js'
import {australiaStage,stageLight} from './australia-stage.js'

const X=-102.96172333,Z=-254.71366882,C=-.99433920747,S=.10625133529
const {sin,cos,hypot,PI}=Math, A=cos(.52),B=sin(.52),tau=2*PI,F=.082
const indoor=(u,d)=>[A*u-B*d,-B*u-A*d]
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const point=(a,h)=>[a[0],h,a[1]]
const frontA=indoor(24.975,-1.912),frontB=indoor(28.677,-3.116)
const outA=indoor(3.308,-2.482),outB=indoor(4.472,-4.705)
const leftDoor=mix(frontA,frontB,.16),rightDoor=mix(frontA,frontB,.84)
const foyer=[leftDoor,[22.15,-5.6],[24.85,-5.6],rightDoor]
const walkL=[[22.15,-5.6],[22.15,-4],[20.8,-2.72],[20.8,1],[20.15,2.9],[20.15,6.28],[20.88,8.2],[20.88,12.65],[20.23,14.65],[18.34,14.65]]
const walkR=[[24.85,-5.6],[24.85,-1.48],[23.19,-1.12],[23.19,3.57],[23.96,5.35],[23.96,9.15],[23.35,11.23],[23.35,14.36],[22.14,17.68],[18.34,17.68]]
const deck=[...walkL,...walkR.slice().reverse()]
const sky=[[18.34,14.65],[17.05,14.65],[17.05,5.1],[13.5,5.1],[13.5,17.68],[18.34,17.68]]
const sea=[[3.5,5.1],[13.5,5.1],[13.5,19],[3.5,19]]
// 海の床灯。輪の中心を(8.5,12.3)に置き、Buchan 1-14、Stagekings 2-25・2-26、公式VRの2地点から求めた折れ線。
// 単位は正面画面の幅を6mとした換算。画面と台はこの線の外側に立つ。
const seaAt=(x,z)=>[8.5+x,12.3+z]
const seaRim=[[-5,-3.44],[-4,-2.76],[-3.53,2.93],[-3.15,3.33],[-3.18,4.63],[-2.08,5.89],[2.08,5.89],[3.18,4.63],[3.15,3.33],[3.53,2.93],[4,-2.76],[5,-3.44]].map(v=>seaAt(...v))
const seaFloor=[sea[0],...seaRim,sea[1]]
const exit=[outA,[2.23,2.22],[2.23,4.04],[3.78,5.1],[6.22,5.1],[6.22,3.31],outB]
const gate=[[25.93,.36],[29.29,.36],[29.315,-2.394],[28.677,-3.116],[24.975,-1.912]]
const apron=[[2.75,0],[2.94,-1.24],[3.31,-2.48],[4.47,-4.7],[5.44,-5.91],[6.45,-6.83],[8.58,-5.54],[9.1,-4.18],[10.67,-2.4],[12.74,-1.87],[14.61,-2.19],[16.56,-3.82],[18,-3.25],[21,-1.33],[23.31,1.02],[24.03,.45],[21.47,-2.93],[19.5,-4.8],[19.58,-6.6],[21.67,-4.81],[24.94,-.86],[25.5,0],[25.5,1.26],[2.75,1.26]]
function inside(u,d,line){
 let hit=false
 for(let i=0,j=line.length-1;i<line.length;j=i++){
  const [x,z]=line[i],[v,w]=line[j]
  if(z>d!==w>d&&u<x+(v-x)*(d-z)/(w-z))hit=!hit
 }
 return hit
}
function distance(x,z,a,b){
 const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)))
 return hypot(x-a[0]-u*t,z-a[1]-v*t)
}
function nearEdge(x,z,line,start=0,end=line.length-1,width=.19){
 for(let i=start;i<end;i++)if(distance(x,z,line[i],line[i+1])<width)return true
 return false
}
const canopyFoot=[[24.83,4.33],[26.37,3.67],[28.26,2.49],[29.14,2.65]]
// 点群06OC95880B/Cの平行な列。店舗前とは別。ベルトの向きと端は測量画像の0.1m単位。
const lines=[
 [[26.14,4.08],[26.52,5.27],[26.95,6.43],[27.98,8.04],[29.08,9.95],[30.43,11.84],[31.62,13.36]],
 [[26.95,6.43],[28.83,5.26],[29.92,7.1],[30.91,8.82],[32.02,10.56]],
 [[29.95,4.01],[31,5.75],[32.07,7.6],[33.22,9.5]],
 [[33.75,8.38],[32.69,6.27],[31.85,4.91],[31.03,3.51],[32.13,2.83],[33.09,4.38],[33.89,5.82]]
]
const shades=[[26.52,5.27],[28.83,5.26],[31.03,3.51],[32.13,2.83]]
const benches=[[-.598,-.31,3.56],[0,.33,3.69],[.74,1.295,3.76],[1.53,2.09,3.76],[2.23,2.81,3.7]]
// 前庭.npy（06OC95880B/C、10cm）の地際と低木の端。陰で欠けたエミュー側の奥は幹と列の間で補間。
// 砂色の舗装の端と通行判定に同じ閉曲線を使う。座標は館の前庭(u,d)。
const bedSteps=3
function bedLine(points){
 const curve=new T.CatmullRomCurve3(points.map(([u,d])=>new T.Vector3(u,0,d)),true,'catmullrom')
 return curve.getPoints(points.length*bedSteps).slice(0,-1).map(p=>[p.x,p.z])
}
const emuBed=bedLine([
 [24.36,8.25],[24.62,7.54],[25.12,6.97],[25.66,6.67],[26.19,6.76],[26.79,7.13],[27.23,7.61],[27.62,8.23],
 [27.78,8.84],[27.63,9.44],[27.22,9.97],[26.59,10.13],[25.98,10],[25.39,9.65],[24.94,9.22],[24.55,8.79]
])
const kangarooBed=bedLine([
 [17.69,14.58],[17.81,13.77],[18.17,12.98],[18.52,12.19],[19.12,11.56],[19.8,11.24],[20.52,11.56],
 [21.34,12.06],[22.08,12.61],[22.69,13.37],[23.12,14.14],[23.42,14.98],[23.62,15.89],[23.62,16.85],
 [23.48,17.56],[23.06,18.21],[22.34,18.72],[21.48,19.08],[20.72,19.14],[19.98,18.91],[19.16,18.45],
 [18.66,18.23],[18.48,17.74],[18.24,17.1],[18.03,16.7],[17.71,15.65]
])
function obstacle(u,d){
 if(u>25&&u<34.4&&d>2.3&&d<13.8){
  for(const path of lines)if(nearEdge(u,d,path,0,path.length-1,.204))return true
  for(const [x,z]of shades)if(hypot(x-u,z-d)<.39)return true
 }
 if(u>12.7&&u<21.8&&d>2.8&&d<10.2){
  const a=Math.atan2(d-5.5,u-17.2),r=hypot(u-17.2,d-5.5)
  for(const [lo,hi,m]of benches)if(a>=lo-.05&&a<=hi+.05&&Math.abs(r-m)<.51)return true
 }
 if(u>24&&u<28&&d>6&&d<11&&inside(u,d,emuBed))return true
 if(u>17&&u<24&&d>11&&d<20&&inside(u,d,kangarooBed))return true
 if(hypot(u-10.8,(d-22.54)*1.23)<1.72)return true
 return false
}
const exitCentre=mix(outA,outB,.49)
const doorLine=[outA,exitCentre]
// 非該当は既存の地面判定に委ねる。床の数値と障害物(false)を混同しない。
export function australiaFloor(x,z){
 if(x< -141||x> -92||z< -285||z> -222)return
 const u=(x-X)*C-(z-Z)*S,d=(x-X)*S+(z-Z)*C
 if(d>0){
  if(obstacle(u,d)||nearEdge(u,d,canopyFoot,0,3,.45))return false
  if(u>29.93&&u<34.04&&d>2.15&&d<10.16)return .034
  if(distance(u,d,[24.56,14.17],[24.6,17.04])<.84||hypot(u-25.31,d-15.27)<.44||distance(u,d,[28.31,10.13],[27.93,11.69])<.55)return false
  if(u>25.89&&u<32.92&&d<2.15&&d>.19)return .034
  if(u>29.29&&u<33.38&&d<=.19)return false
  if(u>4.1&&u<6.42&&d<3.64)return .034
  if(u>7.4&&u<21&&d<1.04)return .034
  if(u>22.2&&u<24.06&&d<1.03)return false
  if(d>1.25)return
 }
 if(inside(u,d,gate)){
  if(nearEdge(u,d,gate,1,3)||distance(u,d,gate[0],gate[4])<.19)return false
  return .034+Math.min(1,Math.max(0,-d*.55))*(F-.034)
 }
 const q=A*u-B*d,r=-B*u-A*d
 if(q<.02||q>29.15)return
 if(distance(q,r,outA,outB)<.32){
  if(nearEdge(q,r,doorLine)||hypot(q-outB[0],r-outB[1])<.17)return false
  return F
 }
 if(distance(q,r,frontA,frontB)<.3)return distance(q,r,leftDoor,rightDoor)<.31&&q>leftDoor[0]+.13&&q<rightDoor[0]-.13?F:false
 // 舞台左のPA、床置きの箱と階段。台座の張り出しを含め、出口からの通路は残す。
 if(hypot(u-8.762,d+3.509)<.67||hypot(u-17.239,d+3.673)<.67)return false
 if(u>7.264&&u<8.725&&d> -5.511&&d< -4.168||u>7.9&&u<9.1&&d> -4.383&&d< -3.406)return false
 if(inside(u,d,apron)){
  if(nearEdge(u,d,apron,4,16,.24)||nearEdge(u,d,apron,0,2)||nearEdge(u,d,apron,17,22))return false
  return .034+Math.max(0,1-distance(q,r,outA,outB)/1.2)*(F-.034)
 }
 if(inside(q,r,foyer))return nearEdge(q,r,foyer,0,1)||nearEdge(q,r,foyer,2,3)?false:F
 if(inside(q,r,deck))return nearEdge(q,r,walkL)||nearEdge(q,r,walkR)?false:F
 if(inside(q,r,sky)){
  if(q<13.72&&r>7.69||q>16.86&&r<14.84||r>17.47||r<5.32)return false
  return F
 }
 if(inside(q,r,sea)){
  if(q<4.07||q>12.87&&r>7.67||r<5.38&&(q<4.07||q>6.02))return false
  if(!inside(q,r,seaFloor)||nearEdge(q,r,seaRim,0,seaRim.length-1,.3))return false
  // 入口側の縦画面だけは床灯の折れより手前へ、腰の高さで張り出す。
  if(distance(Math.abs(q-8.5),r,[3.96,9.07],[4.24,10.06])<.3)return false
  return F
 }
 if(inside(q,r,exit))return nearEdge(q,r,exit,0,3)||nearEdge(q,r,exit,4,6)?false:F
 if(d<0&&r<21)return false
}
function random(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}

// 色、形、表示域を同じジオメトリにまとめる。uv の整数部で面の仕上げを選択。
function builder(outside=false){
 const P=[],K=[],J=[],UV=[],colors=new Map(),shared=new Map()
 function face(ink,points,tag=0,uv){
  const k=P.length/3
  let rgb=colors.get(ink)
  if(!rgb){
   rgb=typeof ink==='number'?[(ink>>16)/255,((ink>>8)&255)/255,(ink&255)/255]:ink
   colors.set(ink,rgb)
  }
  let root,last
  for(let i=0;i<points.length;i++){
   let [q,y,r]=points[i]
   if(!outside&&(tag>=7&&tag<=10||tag===34)){
    // 鏡壁と舞台の曲面の間で枝葉の張り出しを止める。
    q=Math.max(18.36,Math.min(27.97,q))
    r=Math.min(19.01,Math.max(r,-5.58,.25-1.57*(q-18.34)))
   }
   const u=outside?q:A*q-B*r,d=outside?r:-B*q-A*r
   if(tag===23||tag===7||tag===27){
    const key=tag*2e14+Math.round(u*1000)*1e9+Math.round(y*1000)*1e5+Math.round(d*1000)
    const match=shared.get(key),index=match??P.length/3
    if(i===0)root=index
    if(i>=2)J.push(root,last,index)
    last=index
    if(match!==undefined)continue
    shared.set(key,index)
   }
   P.push(X+C*u+S*d,y,Z-S*u+C*d)
   K.push(...rgb)
   const [vx,vy]=uv?.[i]||[+(i===1||i===2),+(i>=2)]
   UV.push(tag*2+vx,vy)
   if(i>=2&&tag!==23&&tag!==7&&tag!==27)J.push(k,k+i-1,k+i)
  }
 }
 function wall(a,b,low,h,ink,tag,uv){
  face(ink,[point(a,low),point(b,low),point(b,h),point(a,h)],tag,uv)
 }
 function floor(poly,h,ink,tag){
  const ids=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const tr of ids)face(ink,tr.map(i=>point(poly[i],h)),tag)
 }
 function beam(a,b,w,y,h,ink,tag){
  const dx=b[0]-a[0],dz=b[1]-a[1],t=w*.5/hypot(dx,dz)
  const p=[a,b,b,a].map(([x,z],j)=>[x+(j<2?1:-1)*dz*t,z-(j<2?1:-1)*dx*t])
  for(let i=0;i<4;i++)wall(p[i],p[(i+1)%4],y,y+h,ink,tag)
  for(const Y of [y,y+h])face(ink,p.map(v=>point(v,Y)),tag)
 }
 function rod(a,b,r,s,ink,tag=0,n=7){
  const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const u=dir.clone().cross(Math.abs(dir.y)>.91?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),v=dir.clone().cross(u)
  const ring=(p,d,i)=>new T.Vector3(...p).addScaledVector(u,d*cos(i*tau/n)).addScaledVector(v,d*sin(i*tau/n)).toArray()
  for(let i=0;i<n;i++)face(ink,[ring(a,r,i),ring(a,r,i+1),ring(b,s,i+1),ring(b,s,i)],tag)
 }
 function disc([x,y,z],r,ink,tag,n=18){
  const p=[]
  for(let i=0;i<n;i++)p.push([x+cos(tau*i/n)*r,y,z+sin(tau*i/n)*r])
  face(ink,p,tag)
 }
 function finish(material,name){
  if(J.length%3||P.length!==K.length||UV.length*3!==P.length*2)throw Error('C15 面の再照合')
  const g=new T.BufferGeometry()
  for(const [key,data,n]of [['position',P,3],['color',K,3],['uv',UV,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
  g.setIndex(J);g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,material)
  m.name='C15 '+name;m.userData.group=31
  return m
 }
 return {face,wall,floor,beam,rod,disc,finish}
}

// 描画時に近景専用の画面を生成。写真や外部の動画ファイルは使わない。
// 991c、Stagekingsの施工写真、XOmGTT_tYDA 104–120秒（天井）・365–416秒（海）。
function printWalls(c,rand){
 const jp='先人の知恵はどう未来を照らすのか？',en='How does the wisdom of our ancestors illuminate the path ahead?'
 c.fillStyle='#173d72';c.fillRect(0,0,1024,768)
 c.save();c.beginPath();c.rect(0,0,512,384);c.clip()
 c.font='bold 18px Arial, sans-serif'
 for(let i=0;i<20;i++){
  const label=[en+' '+jp,jp+' '+en,'illuminate the path ahead? '+jp+' '+en][i%3]
  c.fillStyle='#4a72a8';c.fillText(label,-(i*47)%224,15+i*19)
 }
 const g=c.createLinearGradient(6,0,502,0)
 g.addColorStop(0,'#ffffde');g.addColorStop(1,'#e88239')
 for(const [n,t]of [[8,jp],[11,'How does the wisdom of our ancestors'],[12,'illuminate the path ahead?']]){
  c.fillStyle='#173d72';c.fillRect(0,n*19-2,412,20)
  c.fillStyle=g;c.fillText(t,4,15+n*19)
 }
 c.restore()
 c.save();c.translate(512,0)
 c.fillStyle='#0a2244';c.fillRect(0,0,512,384)
 c.lineWidth=4;c.strokeStyle='#6383a0'
 for(let j=0;j<5;j++){
  c.beginPath();c.moveTo(0,210+j*22)
  c.bezierCurveTo(134,240+j*22,200,389+j*17,512,250+j*18);c.stroke()
 }
 // 映像0秒の大陸の形と光る起伏。実写真の貼り付けは行わない。
 const map=new Path2D('M69 165L84 143L121 136L153 108L154 86L185 72L206 88L210 62L252 55L263 80L278 60L304 66L287 87L334 113L349 91L356 47L368 72L374 104L410 130L422 158L441 190L433 222L416 255L391 271L372 296L331 291L305 278L297 256L282 236L269 258L258 231L219 217L180 223L151 238L106 244L89 217Z M358 311L388 309L376 334L363 329Z')
 c.stroke(map);c.clip(map);c.fillStyle='#783a20';c.fillRect(0,0,512,384)
 for(let j=0;j<5700;j++){
  const x=65+390*rand(),y=45+290*rand()
  c.fillStyle=y<112||x>386?['#517434','#c0c878','#3aa852'][j%3]:['#b66336','#c68958','#8d471e','#e7b364'][j%4]
  c.fillRect(x,y,rand()*9+1,rand()*6+1)
 }
 c.restore()
 function lineText(text,path,x0,x1,size){
  c.font=size+'px Arial, sans-serif'
  const scale=(x1-x0)/c.measureText(text).width
  let x=x0
  for(const ch of text){
   c.save();c.translate(x,path(x));c.rotate(Math.atan(path(x+.5)-path(x-.5)))
   c.scale(scale,1);c.fillStyle='#ccd2ef';c.fillText(ch,0,-5)
   c.restore();x+=c.measureText(ch).width*scale
  }
 }
 lineText(en,x=>275+80*sin((x-512)*.0054),514,1018,13)
 // 公式VRの出口右壁。文言がカーブする2本は文字と同じ曲線を使う。
 c.save();c.translate(0,384)
 c.fillStyle='#102659';c.fillRect(0,0,1024,384)
 c.strokeStyle='#cab575';c.lineWidth=4
 const paths=['M0 121 C224 124 168 181 258 185 S367 235 225 246 S30 235 0 260','M28 178 C49 159 136 141 163 175 S241 225 132 215 S48 203 28 178Z','M0 278 Q180 250 309 288 T563 282 Q601 221 674 273 T833 292 T1030 321','M-10 330Q129 304 298 335T511 348Q625 285 709 329T900 345L1030 371','M366 -1C386 81 573 129 620 60 S745 16 747 -9','M725 157Q699 133 800 116T909 139L855 191Q779 194 725 157Z','M366 242C325 215 436 204 448 229S384 263 366 242Z']
 for(const p of paths)c.stroke(new Path2D(p))
 for(const [label,lo,hi,dy]of [['How can ancient wisdom guide innovation?',75,421,0],['古代の知恵をどう未来のイノベーションに生かすのか？',202,631,-27]]){
  const path=x=>dy+82+(x-lo)*.23+28*sin((x-lo)*.013-2)
  c.beginPath()
  for(let x=0;x<1025;x++)c.lineTo(x,path(x))
  c.stroke();lineText(label,path,lo,hi,15)
 }
 c.restore()
}
// 退場左壁。反射の異なる500.967秒と501.401秒で判読できる部分を重ねて確認した。
function partners(c){
 c.save();c.translate(1024,0)
 c.fillStyle='#f0f2f2';c.fillRect(0,0,512,768)
 c.textAlign='center'
 function label(t,x,y,size,ink='#172336',width=148,bold=false){
  c.font=(bold?'bold ':'')+size+'px Arial, sans-serif';c.fillStyle=ink;c.fillText(t,x,y,width)
 }
 const red='#b51024',white='#fff'
 c.fillStyle='#f8a22d';c.beginPath();c.arc(509,749,86,0,tau);c.fill()
 c.fillStyle=red;c.beginPath();c.arc(551,779,98,0,tau);c.fill()
 c.fillRect(0,0,512,86)
 label('The Australia Pavilion would',256,36,24,white,468,true)
 label('like to thank our Partners',256,65,24,white,468,true)
 for(const [y,t]of [[110,'Gold Partners'],[240,'Bronze Partners'],[344,'Partners'],[448,'Government Official'],[551,'Official Providers']]){
  const large=y===448
  c.fillStyle=red;c.fillRect(0,y,512,1.4);c.fillRect(166,y-(large?20:14),180,large?40:28)
  label(t,256,y+(large?-1:5),15,white,172,true)
  if(large)label('Providers & Supporters',256,y+15,14,white,172,true)
 }
 function icon(x,y,r,ink){
  c.strokeStyle=ink;c.lineWidth=1.5;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
  for(let i=0;i<10;i++){
   const a=i*tau/10
   c.beginPath();c.moveTo(x,y);c.lineTo(x+.81*r*cos(a),y+.81*r*sin(a));c.stroke()
  }
 }
 icon(55,156,16,'#576677');icon(55,201,15,'#30404c')
 label('TRADE',112,149,15,'#122d41',110,true)
 label('INVESTMENT',136,164,15,'#122d41',110,true)
 label('QUEENSLAND',135,178,13)
 label('Invest & Trade',135,203,14,'#151e26',120,true)
 label('WESTERN AUSTRALIA',135,217,10)
 c.fillStyle='#da001c';c.fill(new Path2D('M230 164L270 147L293 163L300 156L311 180L294 196L282 174L258 180L251 195L233 193Z'))
 label('SOUTH',271,207,14,'#101926',80,true);label('AUSTRALIA',271,217,9)
 icon(415,162,17,'#002b56')
 label('Government',415,195,10);label('of South Australia',415,207,10)
 c.fillStyle=red;c.fill(new Path2D('M26 278L58 284L45 302L27 294Z'))
 c.fillStyle='#00508d';c.fill(new Path2D('M44 300L57 283L66 279L59 310Z'))
 label('Investment',105,291,12);label('NSW',85,305,13)
 c.beginPath();c.strokeStyle='#27313c';c.stroke(new Path2D('M187 290L204 277L211 283L217 281L222 298L211 307L203 298L186 303Z'))
 c.fillStyle='#dd3021';c.fillRect(199,280,9,13)
 for(const [i,t]of ["AUSTRALIA'S",'NORTHERN','TERRITORY'].entries())label(t,266,287+12*i,12,'#253047',90,true)
 label('Australian',415,292,17);label('GEOGRAPHIC',415,309,16)
 label('n a u',88,408,40)
 for(const [i,k]of ['#00685a','#008715','#e59613','#ed3424'].entries()){
  c.fillStyle=k;c.beginPath();c.arc(196+i*5,400-i*3,12-i,0,tau);c.fill()
 }
 label('AUSSIE',258,396,12);label('BEEF LAMB',264,408,12)
 c.fillStyle='#f49913';c.fillRect(367,389,19,6);label('mla',417,402,22,'#075e4b',68,true)
 label('T A S M A N I A N',88,505,12)
 icon(227,498,17,'#182534');label('ACT',268,503,20,'#17212c',70,true)
 label('NAA',415,504,30,'#005da4',100,true)
 label('URBAN ROAD',89,621,15,'#657072')
 c.fillStyle='#009c2e';c.fillRect(225,588,62,58);label('Goodman',256,620,13,white,60,true)
 for(let j=0;j<4;j++)for(let i=0;i<[8,4,6,3][j];i++){
  c.fillStyle='#365160';c.fillRect(388+13*j,613-i*3,11,2)
 }
 label('nightlife',415,630,16)
 label('koskela',256,697,18)
 label('BAYSIDE',89,697,14,'#15315a')
 c.restore()
}
// 白い箱と赤く光る輪(公式VR側面の中・退場右)。at(l,o)は壁に沿う向きlと手前oから座標を返す。
function pushButton(b,at,o){
 b.beam(at(-.085,o),at(.085,o),.085,1.1,.36,0xdedcd8)
 const knob=(i,q)=>{const v=at(q*cos(i*tau/18),o+.0445);return [v[0],1.245+q*sin(i*tau/18),v[1]]}
 for(let i=0;i<18;i++){
  b.face(0xff3a26,[knob(i,.034),knob(i+1,.034),knob(i+1,.045),knob(i,.045)],1)
  if(i)b.face(0xa06a5c,[knob(0,.034),knob(i,.034),knob(i+1,.034)])
 }
}
function panels(b){
 // 印刷を入口の斜めの左右壁と出口右壁に沿わせる。
 b.beam([6.194,2.29],[6.194,3.61],.051,.52,1.74,0x191829)
 b.wall([6.164,3.594],[6.164,2.302],.544,2.24,0xffffff,33,[[.669,.006],[.998,.006],[.998,.996],[.669,.996]])
 const uv=(l,t,r,z)=>[[l,z],[r,z],[r,t],[l,t]]
 b.wall(indoor(25.967,-.007),indoor(25.015,-1.926),.08,3.965,0xffffff,24,uv(.001,.998,.499,.501))
 b.wall(indoor(29.272,-2.37),indoor(29.254,-.01),.08,3.965,0xffffff,24,uv(.501,.998,.999,.501))
 b.wall([outA[0]+.029,outA[1]+.034],[2.26,2.243],.107,2.774,0xffffff,24,uv(.001,.499,.999,.001))
 const p=[outA[0]-.075,outA[1]+.22]
 b.beam(p,[p[0]-.14,p[1]+.11],.19,.08,1.02,0x18396a)
 pushButton(b,(l,o)=>[p[0]-.07-.786*l+.618*o,p[1]+.055+.618*l+.786*o],.06)
 b.disc([24.72,3.962,-12.44],.085,0xff9a5c,1)
}

function projection(kind,mobile){
 const canvas=document.createElement('canvas')
 canvas.width=kind==='print'?(mobile?1024:1536):kind==='sea'||kind==='arch'?(mobile?640:1024):mobile?768:1280;canvas.height=canvas.width*.75
 if(kind==='print')canvas.width*=1.5
 const c=pen(canvas.getContext('2d'),inkLetters),rand=random(157),W=1024,H=768
 c.scale(canvas.height/H,canvas.height/H)
 function ellipse(x,y,w,h,ink,a=0){
  c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
 }
 function line(p,tint,w){
  c.strokeStyle=tint;c.lineWidth=w;c.beginPath()
  for(const v of p)c.lineTo(...v)
  c.stroke()
 }
 function glow(x,y,r,ink){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,ink);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 if(kind==='print'){printWalls(c,rand);partners(c)}
 else if(kind==='sky'){
  c.fillStyle='#020527';c.fillRect(0,0,W,H)
  c.globalCompositeOperation='lighter'
  for(let k=0;k<145;k++){
   const x=rand()*W,y=430+121*sin(x*.005)+(rand()-.5)*390
   glow(x,y,rand()*172+27,['#27003e69','#0808b06e','#332bc556','#72056655'][k%4])
  }
  for(let k=0;k<3300;k++){
   const x=rand()*W,y=rand()*H,s=rand()**6
   ellipse(x,y,.24+s,.24+s,'#aacfffbb')
   if(k%55===0)glow(x,y,11,'#92d7ffcb')
  }
  // 協会記事のエミュー。光点の連なりだけを描く。
  c.save();c.translate(512,384);c.rotate(-PI/2);c.scale(.57,1.42);c.translate(-512,-384)
  const paths=[[[210,281],[248,255],[286,262],[312,285],[331,342],[374,366],[455,332],[536,318],[638,334],[706,365],[765,426],[700,411],[727,445],[646,421],[603,447],[512,453],[420,436],[346,413],[312,378],[290,315],[270,283],[240,289],[210,281]],[[472,446],[479,495],[467,532],[516,606],[485,611]],[[559,446],[565,498],[550,536],[586,599],[618,598]],[[366,383],[453,365],[532,357],[634,374],[694,398]],[[428,415],[513,385],[598,401],[653,397]]]
  for(const p of paths){
   line(p,'#4074de77',9);line(p,'#a7f7ff',2.2)
   for(const [x,y]of p){glow(x,y,19,'#42aaff');ellipse(x,y,3,3,'#fff')}
  }
  glow(263,272,9,'#fff');c.restore()
 }else if(kind==='arch'){
  // 401秒の奥の光と海藻、周囲の発光するポリプ。上部と下部で密度を変える。
  c.fillStyle='#062a26';c.fillRect(0,0,W,H)
  c.save();c.beginPath();c.ellipse(512,410,322,223,0,0,tau);c.clip()
  const g=c.createLinearGradient(0,0,0,H)
  g.addColorStop(0,'#06ffff');g.addColorStop(.49,'#11d9fa');g.addColorStop(1,'#084387')
  c.fillStyle=g;c.fillRect(0,0,W,H)
  for(let i=0;i<24;i++){
   const x=rand()*W,y=197+rand()*296,w=rand()*52,h=732-y
   const ink=i%3?'#07479d3b':'#06398090'
   const stem=t=>[x+13*sin(i+8*t),y+t*h]
   const nodes=Array.from({length:33},(_,j)=>stem(j/32))
   line(nodes,ink,2.5)
   for(let j=1;j<33;j++){
    const [a,b]=nodes[j],k=(j%2?-1:1)*w*rand()
    c.fillStyle=ink;c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+k,b-39,a+k*1.43,b-21)
    c.quadraticCurveTo(a+k,b-25,a,b+7);c.fill()
   }
  }
  c.restore()
  const shade=['#f71246','#f78d22','#fe4522','#e93576','#0f7a4a','#258972','#2aa35c','#6e3095','#1d6f8f','#7fc552']
  for(let i=0;i<1290;i++){
   let x=0,y=0,a=0
   do{
    x=rand()*W;y=rand()*H;a=Math.atan2((y-410)/212,(x-512)/311)
   }while(hypot((x-512)/311,(y-410)/212)<.93)
   const w=10+rand()*34,ink=shade[Math.floor(rand()*shade.length)]
   ellipse(x,y,w*1.21,w,'#052234c2',a)
   ellipse(x,y,w,.67*w,ink+'5a',a)
   for(let k=0;k<26;k++){
    const t=rand()*tau,d=w*(.25+rand()*.91)
    const ex=x+cos(t)*d+9*sin(a),ey=y+sin(t)*d*.89-9*cos(a)
    line([[x+(ex-x)*.16,y+(ey-y)*.15],[ex,ey]],ink+'d4',rand()*3+1)
    ellipse(ex,ey,1+rand()*2,rand()*2.7,k%3?'#ffec859c':'#fafffeef',t)
   }
   glow(x,y,w*.87,ink+'56')
  }
 }else if(kind==='sea'){
  const ocean=c.createLinearGradient(0,0,0,H)
  for(const [t,ink]of [[0,'#51fafb'],[.15,'#027ec4'],[.53,'#063992'],[1,'#022851']])ocean.addColorStop(t,ink)
  c.fillStyle=ocean;c.fillRect(0,0,W,H)
  c.globalCompositeOperation='lighter'
  for(let j=0;j<4200;j++){
   const x=rand()*W,y=rand()**2*194
   ellipse(x,y,rand()*17,rand()*2,'#64f6ff24',rand()-.5)
  }
  for(let j=0;j<85;j++){
   const x=rand()*W
   line([[x,0],[x+(x-500)*.46,510]],'#37edff08',2+rand()*28)
  }
  c.globalCompositeOperation='source-over'
  // 奥は青く霞む岩礁の起伏、手前は小さなポリプの群れで海底を隠す(1-14、公式VR後半7〜9)。
  for(let i=0;i<900;i++){
   const t=i/900,x=rand()*W,y=418+t*350-46*Math.abs(sin(.008*x+.6))*(1-t)+rand()*20,r=(7+rand()*15)*(.7+t)
   ellipse(x,y+r*.5,r*1.5,r*.8,'#03163c'+(t<.4?'99':'d0'))
   const ink=t<.33?['#1d4d9c','#2a62a6','#1a3f86','#39709f'][i%4]:['#2c6b7f','#1f7a5c','#8a5a6d','#a0522f','#3b5a94','#7a8a3f'][i%6]
   for(let k=0;k<7;k++)ellipse(x+(rand()-.5)*r*2.3,y+(rand()-.5)*r*1.1,r*(.12+.2*rand()),r*(.1+.16*rand()),ink+(k%3?'c8':'ff'))
  }
  // 層状のサンゴ、枝状のサンゴと小魚を分け、面ごとに異なる位置を切り出す。
  function fan(x,y,size,a,depth,color){
   const u=x+size*cos(a),v=y+size*sin(a)
   line([[x,y],[u,v]],color,depth+.8)
   if(depth>0){
    fan(u,v,size*(.55+rand()*.35),a-.18-rand()*.58,depth-1,color)
    fan(u,v,size*(.55+rand()*.35),a+.18+rand()*.58,depth-1,color)
   }else ellipse(u,v,1.35,1.35,'#ffe4b2')
  }
  for(let i=0;i<380;i++){
   const x=rand()*W,y=505+i*.85-74*Math.abs(sin(.008*x+.6))-rand()*32,s=.47+i/530
   const ink=['#455590','#863f55','#f88145','#d13243','#e0a565','#2f9a63','#7c5692','#e58a94','#b9bf58','#d9482f','#429d8d'][i%11]
   ellipse(x,y+10,56*s,29*s,'#0a2e4fb5')
   if(i%3===0)fan(x,y,12*s+rand()*12,-PI/2,4,ink)
   else{
    const r=(12+rand()*29)*s
    ellipse(x,y,r*1.3,r*.66,ink+'c1')
    for(let k=0;k<38;k++){
     const a=rand()*tau,d=Math.sqrt(rand())
     ellipse(x+r*1.3*d*cos(a),y+r*.64*d*sin(a),rand()*3,rand()*2,k%4?'#060e3170':'#fffba792')
    }
    line(Array.from({length:22},(_,k)=>[x+r*1.26*cos(k*.15),y-r*.62*sin(k*.15)+2*rand()]),'#ffe3a1aa',1.9)
   }
  }
  for(let i=0;i<67;i++){
   const x=rand()*W,y=240+120*rand(),r=rand()*6
   ellipse(x,y,r*1.4,r*.56,'#7dc2ea',-.22);ellipse(x-r*1.5,y+1,r*.36,r*.76,'#4d96cc')
  }
 }else{
  // 会期映像575秒のロゴと波の描画に使うデータを同じテクスチャに収める。
  c.save();c.scale(.5,.5)
  c.fillStyle='#f4f0ef';c.fillRect(0,0,W,H)
  c.save();c.translate(512,0);c.scale(.66,1);c.translate(-512,0)
  const dots=['#e00040','#ff5427','#ffb800','#34b7c8','#143581']
  ellipse(512,253,21,21,dots[0])
  for(let i=0;i<3;i++){
   c.strokeStyle=[dots[1],dots[2],dots[0]][i];c.lineWidth=20+i*3;c.beginPath()
   c.arc(512,253,50+42*i,i===2?.71:0,i===2?5.64:tau);c.stroke()
  }
  for(let i=0;i<16;i++)ellipse(512+184*cos(i*tau/16),253+184*sin(i*tau/16),11+i%3*5,11+i%3*5,dots[i%5])
  c.textAlign='center';c.fillStyle='#30384e';c.font='76px Arial';c.fillText('AUSTRALIA',512,557)
  c.font='34px Arial';c.fillText('EXPO 2025 OSAKA, KANSAI',512,607);c.restore();c.restore()
  surfField(c,rand,benches)
 }
 const t=new T.CanvasTexture(canvas)
 t.wrapS=T.RepeatWrapping
 return t
}

function surface(light,kind,mobile){
 const plate=kind?projection(kind,mobile):null
 const arch=kind==='sea'?projection('arch',mobile):null
 const material=new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,
  uniforms:plate?{...light.uniforms,display:{value:plate},reefArch:{value:arch}}:light.uniforms,
  fragmentShader:varying+air+`
  uniform float captureFloor;
  ${plate?'uniform sampler2D display;':''}
  ${arch?'uniform sampler2D reefArch;':''}
  float seed(vec2 p){
   vec3 v=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
   v+=dot(v,v.yzx+33.33);
   return fract((v.x+v.y)*v.z);
  }
  float field(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(seed(i),seed(i+vec2(1,0)),f.x),mix(seed(i+vec2(0,1)),seed(i+vec2(1)),f.x),f.y);
  }
  ${kind==='stage'?coastFunctions:''}
  ${kind==='sky'?`
  float contour(vec2 k,float h,float d){return d*.95+1.9*field(vec2(k.y*.97+k.x,h*1.35))+.16*field(vec2(k.y*2.3,h*2.9));}
  `:''}
  ${kind==='sea'?`
  float contour(vec2 k,float h){return field(vec2(k.x+.91*k.y,h)*1.35)+.19*field(vec2(k.y,k.x+h)*2.6);}
  float rail(vec2 p,vec2 a,vec2 b){
   vec2 e=b-a;
   return length(p-a-e*clamp(dot(p-a,e)/dot(e,e),0.,1.));
  }
  // 画面の映像。s は画面に沿ったm。写真や映像の画素は使わず、場面ごとの色と動きだけを式にする。
  vec3 surfaceBelow(vec2 s){
   vec2 q=s*vec2(.62,.8);
   float w=field(q+.17*time),v=field(q*1.9+vec2(1.6*w,-.23*time));
   vec2 e=s*vec2(3.4,5.6)+2.2*vec2(v,w)+vec2(.3*time,-.21*time);
   float chop=.62*field(e)+.38*field(e*2.7+1.7*v),glint=smoothstep(.47,.83,.52*w+.27*v+.4*chop);
   vec3 c=mix(vec3(.01,.34,.65),vec3(.05,.64,.86),smoothstep(.2,.8,.5*v+.5*chop));
   return c+vec3(.52,.72,.7)*glint*(.25+1.3*chop*chop);
  }
  vec3 fallingWater(vec2 s,float foam){
   float a=field(vec2(s.x*7.,s.y*.55+time*1.7)),b=field(vec2(s.x*19.,s.y*.9+time*3.1)),d=field(vec2(s.x*47.,s.y*2.1+time*4.7));
   float body=smoothstep(.22,.95,field(vec2(s.x*1.35,s.y*.13+.09*time))+.34*a);
   float streak=pow(b*.62+.38*d,2.)*(.35+1.35*body);
   vec3 c=mix(vec3(.004,.022,.07),vec3(.05,.33,.62),body*.72)+vec3(.31,.72,.95)*streak;
   float spray=field(s*vec2(3.1,4.4)+vec2(.3*time,time))*.6+.4*field(s*13.+time*2.);
   float froth=1.-smoothstep(foam-.22,foam+.16,s.y+.35*spray);
   return mix(c,mix(vec3(.06,.31,.58),vec3(.68,.91,1.),spray),froth*.86);
  }
  vec3 leaves(vec2 s,float bright){
   vec2 q=s+.04*vec2(sin(time*.7+s.y*3.),cos(time*.6+s.x*2.));
   float big=field(q*.9),mid=field(q*3.1+1.3*big),fine=field(q*vec2(11.,8.)+1.2*mid),tip=field(q*vec2(23.,29.)+fine);
   float leaf=.3*mid+.38*fine+.32*tip;
   vec3 c=mix(vec3(.008,.014,.007),vec3(.115,.21,.045),smoothstep(.3,.58,leaf));
   c=mix(c,vec3(.47,.66,.24),smoothstep(.5,.72,leaf+.3*(big-.5)*bright));
   c+=vec3(.6,.72,.46)*smoothstep(.62,.8,.55*big*bright+.45*leaf*bright);
   float bough=abs(fract(s.x*.43+.13*sin(s.y*1.1)+.09*mid)-.5);
   return mix(c,vec3(.055,.038,.022)*(.6+tip),(1.-smoothstep(.012,.022,bough))*smoothstep(.35,.6,mid)*.7);
  }
  vec3 streamBed(vec2 q,float gloss){
   vec2 i=floor(q);float first=9.,second=9.;vec2 own=vec2(0.);
   for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
    vec2 g=i+vec2(x,y),o=g+.5+.36*vec2(seed(g)-.5,seed(g+17.)-.5)*2.;
    float d=length((q-o)*vec2(1.,1.22))/(.72+.5*seed(g+5.));
    if(d<first){second=first;first=d;own=g;}else second=min(second,d);
   }
   float stone=smoothstep(.02,.2,second-first),kind=seed(own+31.),grit=field(q*13.);
   vec3 rock=mix(vec3(.27,.18,.085),vec3(.44,.4,.31),kind);
   rock=mix(rock,vec3(.46,.22,.075),step(.84,kind));
   rock*=(.45+.72*grit)*(1.12-.55*first);
   rock=mix(rock,vec3(.105,.2,.05)*(.5+grit),smoothstep(.55,.2,first)*step(.55,seed(own+47.)));
   vec3 c=mix(vec3(.1,.068,.026),rock,stone);
   float wave=field(vec2(q.x*2.4,q.y*5.2-time*.9)+2.*field(q*1.7+.3*time));
   c+=gloss*vec3(.5,.55,.31)*pow(wave,5.)*2.4;
   return c;
  }
  vec3 cloudGlow(vec2 s,float cool){
   float a=field(s*vec2(.42,.72)+vec2(.018*time,0.)),b=field(s*vec2(1.1,1.9)+1.7*a),d=field(s*vec2(3.1,4.7)+1.6*b);
   float puff=.45*a+.36*b+.19*d;
   vec3 c=mix(mix(vec3(.72,.46,.36),vec3(.19,.36,.72),cool),vec3(.77,.44,.43),smoothstep(.28,.52,puff));
   return mix(c,vec3(.88,.62,.47),smoothstep(.48,.72,puff));
  }
  vec3 screenLight(float id,vec2 uv,float arch,float fall,float creek,float dusk,float phase){
   bool roof=id==14.,inset=id==16.;
   float strip=roof?floor(uv.y*.25):inset?floor(uv.y*.5):0.;
   vec2 s=roof?vec2((uv.x-.5)*6.,uv.y-4.*strip):inset?vec2(uv.x*2.,uv.y-2.*strip):vec2((uv.x-.5)*6.,uv.y*7.7);
   vec2 cell=vec2(uv.x,s.y);
   float ray=field(vec2(uv.x*14.,uv.y*5.)+.27*time),reefPart=max(0.,1.-arch-fall-creek-dusk);
   vec3 c=vec3(0.);
   if(reefPart>.001){
    vec3 v;
    if(roof)v=surfaceBelow(s+vec2(0.,2.7*strip));
    else if(inset&&mod(strip,3.)<.5){
     // 横長画面の接写。先の丸い触手の列が揺れる。個別の魚は描かない。
     v=mix(vec3(.012,.17,.24),vec3(.03,.33,.43),cell.y);
     for(int j=0;j<5;j++){
      float g=float(j),n=19.-1.7*g,x=cell.x*n+.37*g+(.55*sin(time*.8+g+cell.x*5.)+.34*sin(cell.x*9.+g*2.))*cell.y,m=floor(x),e=seed(vec2(m,g+strip));
      float top=1.02-.19*g+.17*e,dx=abs(fract(x)-.5-.2*(e-.5)),y=cell.y-top;
      float on=1.-smoothstep(.23,.3,y<0.?dx:length(vec2(dx,y*n*.5)));
      vec3 ink=(strip>2.5?vec3(.03,.1,.42):vec3(.025,.31,.32))*(.4+.2*g)*(1.3-3.4*dx*dx)*(.5+.6*smoothstep(-.6,.0,y));
      v=mix(v,mix(ink,strip>2.5?vec3(.2,.42,.78):vec3(.34,.67,.57),smoothstep(-.09,.0,y)*(1.-1.6*dx)),on);
     }
    }else{
     vec2 look=inset?vec2(.21+.31*strip+uv.x*.25,.34+cell.y*.16):vec2(uv.x,uv.y);
     look.x+=.028*sin(.27*time)+.0014*sin(time+uv.y*21.);
     v=texture2D(display,look).rgb*(.91+.24*ray)+vec3(.09,.32,.33)*pow(ray,3.);
     v*=.77+.32*mix(.7,field(look*341.),smoothstep(.24,.68,1.-look.y));
     if(!inset)for(int j=0;j<3;j++){
      float i=float(j);
      vec2 f=vec2(fract(uv.x+.045*phase-.173*i),uv.y)-vec2(.72,.565-.084*i);
      f.y+=.017*sin(time*2.+f.x*12.+i);
      f*=1.+.23*i;
      if(length(f*vec2(26.,22.))<1.){
       v=mix(vec3(.022,.03,.085),vec3(.94,.97,.98),smoothstep(-.15,.13,sin(f.x*173.+f.y*55.+sin(48.*f.y))));
       if(length(f+vec2(.03,-.007))<.006)v=vec3(.025);
      }else if(f.x>.027&&f.x<.059&&abs(f.y)<(f.x-.024)*.74)v=vec3(.98,.82,.05);
     }
    }
    c+=v*reefPart;
   }
   if(arch>.001){
    // 天井は中央が明るい水面、両端だけをサンゴが縁取る(2-25)。
    vec2 reef=roof?vec2(.5+(mod(strip,2.)<.5?1.:-1.)*(uv.x-.5)*1.16,.35+.125*s.y):inset?vec2(.06+.31*mod(strip,3.)+cell.x*.24,strip>2.5?.09+cell.y*.16:.78+cell.y*.16):uv;
    reef+=.027*field(reef*18.)+.006*field(reef*91.)+.003*ray;
    vec3 v=texture2D(reefArch,reef).rgb*(.76+.6*ray)*(.77+.32*field(reef*341.));
    if(roof)v=mix(surfaceBelow(s+2.7*strip)*1.08,v,smoothstep(.17,.3,abs(uv.x-.5)+.09*field(s*2.3)));
    c+=v*arch;
   }
   if(fall>.001)c+=fallingWater(roof?s+vec2(0.,9.):inset?cell*vec2(1.1,1.)+vec2(3.*strip,2.4):s,roof||inset?-3.:1.35)*fall;
   if(creek>.001){
    vec3 v;
    if(roof)v=leaves(s+vec2(0.,2.3*strip),1.28);
    else if(inset)v=mod(strip,3.)<.5?mix(streamBed(cell*vec2(2.6,3.1)+7.*strip,.8),vec3(.47,.53,.31)*(.62+.6*field(cell*vec2(3.,17.)+vec2(.5*time,0.))),.58):leaves(cell*vec2(1.3,1.)+5.*strip,.66);
    else{
     // 川面は奥ほど石を小さく、両岸は暗い茂みにする。
     float bank=abs(s.x)-.55-.95*(3.55-s.y)+.7*field(s*1.7),far=max(.45,4.7-s.y);
     float up=smoothstep(3.55,3.8,s.y+.3*field(s*5.)),side=smoothstep(-.1,.24,bank)*smoothstep(1.2,2.2,s.y);
     // 見えない側の計算は省く。
     v=vec3(0.);
     if(up<1.&&side<1.)v=mix(streamBed(vec2(s.x*5.4/far,25./far),1.),vec3(.41,.44,.19)*(.55+.8*field(vec2(s.x*3.,s.y*9.-.4*time))),.62*smoothstep(1.9,3.,s.y));
     if(up>0.&&side<1.)v=mix(v,leaves(s,.7+.75*exp(-.7*s.x*s.x))*mix(.7,1.15,smoothstep(2.6,5.,s.y)),up);
     if(side>0.)v=mix(v,leaves(s+3.,.42)*.72,side);
    }
    c+=v*creek;
   }
   if(dusk>.001){
    vec3 v;
    if(roof)v=cloudGlow(s*vec2(1.,1.15)+vec2(0.,2.4*strip),.62);
    else{
     float level=inset?4.:s.y,x=s.x+3.*strip,near=max(.09,3.36-level);
     vec2 q=vec2(x*.66/near+.21*time,9./near+.05*time);
     float swell=field(inset?vec2(x*.9+.8*time,cell.y*13.):q*vec2(1.,3.1)),streak=field(inset?vec2(x*2.1+1.9*time,cell.y*37.):q*vec2(2.9,11.));
     vec3 sea=mix(vec3(.045,.05,.16),vec3(.6,.39,.57),smoothstep(.27,.72,.5*swell+.5*streak));
     sea+=vec3(.36,.2,.15)*pow(swell*streak,2.);
     if(!inset)sea=mix(sea,vec3(.72,.5,.46),.95*exp(-near*3.6));
     vec3 above=mix(vec3(.84,.57,.42),cloudGlow(s,.12),smoothstep(3.4,5.6,s.y)*.8);
     above*=.72+.5*field(s*vec2(.8,2.1)+.03*time);
     if(abs(s.x)<3.)above+=vec3(.5,.62,.86)*exp(-dot((s-vec2(0.,3.95))*vec2(1.,1.2),(s-vec2(0.,3.95))*vec2(1.,1.2))*13.)+vec3(.24,.17,.08)*exp(-length(s-vec2(0.,3.95))*1.5);
     v=inset?sea:mix(sea,above,smoothstep(3.33,3.37,s.y));
    }
    c+=v*dusk;
   }
   return c;
  }
  `:''}
  void main(){
   if(P.y<captureFloor)discard;
   float id=floor((U.x+.2)*.5),nightfall=max(night,after);
   vec2 uv=vec2(U.x-2.*id,U.y);
   vec2 p=P.xz+vec2(102.96172,254.71367);
   vec2 f=mat2(-.994339,.106251,-.106251,-.994339)*p;
   vec2 k=mat2(.867819,-.49688,-.49688,-.867819)*f;
   vec3 eye=normalize(cameraPosition-P),n=normalize(toolNormal);
   if(dot(n,eye)<0.)n=-n;
   float h=P.y;
   vec3 c=col*(.62+.38*abs(dot(n,normalize(vec3(.5,1.,.6)))));
   if(id==1.)c=col*1.65;
   if(id==2.){
    c=col*mix(.73+.24*abs(n.y),.47,nightfall);
    c+=nightfall*vec3(.22,.029,.074);
   }
   ${kind==='print'||kind==='sky'?`
   if(id==3.||id==4.){
    float t=clamp(h/2.85,0.,1.);
    // 前室と突き当たりは桃→橙→淡い青(公式VR後半4)。森の出口側は濃紺→橙→黄→灰青(Stagekings 2-22、映像94秒)。
    vec3 low=mix(vec3(.035,.09,.15),vec3(.78,.33,.06),smoothstep(.06,.18,t));
    low=mix(mix(low,vec3(.91,.76,.14),smoothstep(.17,.32,t)),vec3(.71,.73,.62),smoothstep(.44,.6,t));
    c=id==3.&&k.y<0.?mix(mix(vec3(.84,.5,.33),vec3(.8,.66,.59),smoothstep(.04,.5,t)),vec3(.4,.61,.88),smoothstep(.55,1.,t)):id==3.?mix(mix(vec3(.88,.63,.52),vec3(.93,.64,.4),smoothstep(.16,.48,t)),vec3(.73,.86,.98),smoothstep(.5,.8,t)):
     mix(low,vec3(.2,.41,.74),smoothstep(.55,.93,t));
    c*=.95+.07*sin(.47*k.y+.22*k.x);
   }
   `:''}
   ${kind==='sky'?`
   if(id==5.||id==25.){
    // uv.y は光る稜線からの高さ(m)。上は壁に広がる返り、下は浮いた板と淡い等高線。
    float d=abs(uv.y);
    if(id==5.){
     c=mix(vec3(.15,.17,.3),vec3(.03,.036,.1),smoothstep(.3,3.4,uv.y))*(.84+.3*field(k*.9+h));
     c+=vec3(.37,.1,.035)*exp(-d*2.9)+vec3(.36,.19,.075)*exp(-d*15.);
    }else{
     float level=contour(k,h,d),grow=length(vec2(contour(k+vec2(0.,.02),h,d),contour(k,h+.02,d-.02))-level)/.02;
     float gap=abs(fract(level*1.35)-.5)/(1.35*grow+.03);
     float hair=1.-smoothstep(.006,.014,gap);
     c=mix(vec3(.21,.115,.09),vec3(.085,.045,.07),smoothstep(.05,1.1,d))*(.86+.28*field(vec2(k.y,h)*7.));
     c+=vec3(.27,.12,.045)*exp(-d*7.)+hair*vec3(.17,.125,.115);
     c+=vec3(.012,.06,.62)*exp(-max(0.,h-.09)*7.);
    }
   }
   `:''}
   ${kind==='print'?`
   if(id==7.){
    // 設計事務所の森の竣工写真。滑らかな明色樹皮の中に、帯状に剥がれた茶色を残す。
    // 樹皮の筋は幹の周に沿わせる。平面座標だけでは向きによって横縞に伸びる。
    vec2 around=mat2(.867819,-.49688,-.49688,-.867819)*mat2(-.994339,.106251,-.106251,-.994339)*n.xz;
    vec2 b=vec2(.44*atan(around.x,around.y+.0001)+col.x*13.,h);
    float warp=field(b*vec2(2.35,.78))-.5;
    b.x+=.068*warp+.024*field(b*vec2(6.,1.6));
    float peel=field(b*vec2(10.5,1.05))*.68+field(b*vec2(18.,2.9))*.24+.08*field(b*31.)+.115-.2*exp(-h*1.25)+.035+.07*smoothstep(1.9,3.1,h);
    float gr=field(b*vec2(91.,7.));
    vec3 wet=mix(vec3(.134,.071,.063),vec3(.424,.243,.194),gr);
    vec3 pulp=mix(vec3(.446,.351,.332),vec3(.811,.792,.714),smoothstep(.37,.86,peel));
    vec3 bark=mix(wet,pulp,smoothstep(.404,.443,peel));
    bark*=.82+.21*gr+.164*col;
    float beam=max(0.,.38+.62*dot(n,normalize(vec3(-.4,-.56,.76))));
    float base=1.-smoothstep(.15,4.25,h+.5*warp);
    vec3 fill=vec3(.257,.215,.245)+vec3(.785,.573,.412)*base;
    vec3 side=vec3(.23,.231,.461)*(.25+.83*smoothstep(.25,3.,h));
    c=bark*(fill*(.508+.83*beam)+side*(.36+.31*abs(n.x)));
    c+=bark*vec3(1.18,.71,.465)*pow(max(dot(n,normalize(vec3(.1,-.34,-1.))),0.),8.)*(base+.22);
    c*=.72+.41*field((k+vec2(h*.2,h*.12))*1.48);
    c+=vec3(.174,.068,.03)*pow(1.-abs(dot(n,eye)),4.)*base;
c*=.48+smoothstep(.03,.55,base+.42*warp+.7*field(k*.92))* .61;
if(k.x<21.86&&h<3.38&&k.y< -3.39){
 vec2 dp=k-vec2(21.21,-3.91);
 float a=abs(dot(dp,vec2(.626,.779))+.009*sin(h*7.));
 float t=1.-smoothstep(.5,1.65,abs(h-1.81));
 float leaf=(1.-smoothstep(.096,.185,a-.025*warp))*smoothstep(.23,.31,dot(dp,vec2(.779,-.626)))*t;
 c*=1.-.49*leaf;
 c+=leaf*mix(vec3(1.02,.36,.1),vec3(.93,.13,.06),smoothstep(1.1,2.5,b.y))*(.87+.43*gr)*(.75+.1*peel);
 c+=.42*leaf*vec3(.92,.5,.3)*smoothstep(.1,.58,b.y)*(1.-smoothstep(.92,1.62,b.y));
}
   }
   if(id==8.){
    float v=abs(uv.x-.5);
    float veins=fract(uv.y*18.-v*2.34);
    if(h<.9&&v>.071&&veins<.29)discard;
    vec3 ref=normalize(vec3(.6,-.48,.53));
    float warm=max(0.,dot(n,ref));
    float b=field(k*vec2(2.1,1.1)+h*.55);
    float det=field(k*13.+vec2(2.,4.)*h);
    c=col*vec3(.68,.71,.71)*(.19+.61*b+.268*det+.52*warm*warm);
    c+=vec3(.239,.118,.051)*warm*det+vec3(.087,.028,.121)*b*smoothstep(2.,5.,h);
    c+=vec3(.07,.046,.017)*pow(1.-abs(dot(eye,n)),2.);
   }
   if(id==27.){
    float rim=pow(1.-abs(dot(eye,n)),3.11);
    float grain=field(vec2(.69*k.x+.91*k.y,h)*89.);
    c=col*vec3(.82,.726,.667)*(.515+.18*abs(n.z)+.43*grain);
    c+=vec3(1.,.86,.69)*(rim*2.04+.051*grain+.028);
 c+=vec3(.16,.065,.026)*pow(1.-smoothstep(1.03,1.87,h),2.);
   }
   if(id==9.){
    // 面の傾きを強く出し、雨染み、割れ目の苔、上の赤い光と前石の黄緑の光を重ねる。
    vec2 w=vec2(k.x+.6*k.y,h);
    float grit=.6*field(w*vec2(17.,23.))+.4*field(w*61.),stain=field(w*vec2(5.5,.9)+field(w*2.));
    float facet=max(0.,dot(n,normalize(vec3(-.62,.55,-.55))));
    float low=1.-smoothstep(.55,1.25,h);
    c=mix(vec3(dot(col,vec3(.36,.5,.14))),col,.8)*(.24+1.12*facet*facet)*(.72+.46*grit)*(.58+.66*stain);
    c*=mix(mix(vec3(.93,.86,.68),vec3(1.3,.82,.6),smoothstep(2.4,5.4,h+1.1*field(w*.7))),vec3(1.,1.02,.68),low);
    float edge=uv.x+.09*(grit-.5);
    c*=.3+.7*smoothstep(.0,.13,edge);
    float moss=(1.-smoothstep(.07,.23,edge+.13*field(w*4.3)))*smoothstep(.33,.5,field(w*vec2(1.1,1.7)+4.));
    moss=max(moss,smoothstep(.62,.9,n.y)*smoothstep(.35,.6,field(w*2.1))*.8);
    c=mix(c,vec3(.17,.185,.03)*(.35+1.25*field(w*vec2(43.,37.)))*(.6+.6*facet),moss*(1.-.45*smoothstep(3.6,5.6,h)));
   }
   if(id==34.){
    // 面ごとに約30枚の細葉。遠くで葉が画素より小さくなると、まとまった濃淡に替えてちらつきを抑える。
    vec2 q=uv*6.1;
    float seen=0.,tone=0.,broad=smoothstep(.28,.75,max(fwidth(q.x),fwidth(q.y)));
    for(int j=0;j<3;j++){
     vec2 o=q+vec2(.5,.37)*float(j)+col.xy*37.,g=floor(o),l=o-g-.5;
     float e=seed(g+11.*float(j)),a=1.15+(e-.5)*2.7;
     vec2 d=vec2(l.x*cos(a)+l.y*sin(a),l.y*cos(a)-l.x*sin(a));
     if(e>.1&&abs(d.y)<.15*(1.-3.6*d.x*d.x)){seen=1.;tone=.35+.65*e-1.6*abs(d.y);}
    }
    float mass=field(uv*7.+col.xy*53.);
    if(length(uv-.5)>.36+.3*mass||mix(seen,step(.47,mass),step(.5,broad))<.5)discard;
    float patchy=field(k*.62+h*.31);
    c=mix(vec3(dot(col,vec3(.3,.5,.2))),col,.72)*(.09+.4*mix(tone,.55,broad))*(.35+1.05*patchy);
    c+=col*vec3(.85,.56,.3)*(1.-smoothstep(2.8,5.8,h))*.31*(.4+tone);
    c+=vec3(.13,.21,.05)*smoothstep(.62,.8,field(k*.47+4.))*tone;
    c+=vec3(.012,.03,.38)*smoothstep(.56,.8,field(k*.58+vec2(9.,h*.3)))*smoothstep(3.4,5.2,h);
   }
   if(id==35.){
    float base=smoothstep(0.,.4,h);
    c=col*(.2+.42*base+.24*field(k*2.3))*mix(vec3(1.),vec3(1.24,.86,.62),smoothstep(2.6,5.,h));
   }
   if(id==36.){
    vec2 v=(uv-.5)*vec2(2.,2.);
    float wob=.09*(field(vec2(uv.y*6.,k.x))-.5),r=length(vec2((v.x+wob)*1.1,v.y*.98));
    if(r>.97)discard;
    float grain=field(vec2(uv.x*9.,uv.y*2.4)),core=exp(-4.5*dot(v*vec2(1.5,.95)-vec2(0.,.14),v*vec2(1.5,.95)-vec2(0.,.14)));
    c=mix(vec3(.88,.3,.075),vec3(.78,.07,.035),smoothstep(-.6,.7,v.y))*(.55+.6*grain)+vec3(.42,.38,.3)*core;
    c=mix(c,vec3(.11,.05,.035)*(.6+grain),smoothstep(.7,.86,r));
   }
   if(id==10.){
    float v=field(vec2(k.x*78.,h*4.+time*5.));
    c=vec3(.26,.27,.28)*(.4+v)+vec3(.61,.59,.55)*smoothstep(.48,.96,v);
   }
   if(id==11.){
    float joint=abs(fract(k.y*7.5)-.5);
    float m=field(k*2.5)+.42*field(6.*k)-.68;
    c=col*(.41+.41*smoothstep(-.15,.29,m)+.12*field(k*vec2(3.,125.)));
    c*=1.-.49*smoothstep(.445,.5,joint);
    c+=.12*vec3(.99,.65,.33)*pow(1.-abs(dot(eye,n)),3.);
   }
   if(id==20.){
    // 側面の鏡。反射方向に奥の幹と下草の層を重ねる。実景全体を映す鏡像は未対応。
    vec3 dir=reflect(-eye,n);
    vec3 along=normalize(vec3(-n.z,0.,n.x));
    float inward=max(.28,abs(dot(dir,n))),slide=dot(dir,along),spot=dot(P,along);
    c=vec3(.035,.024,.043);
    for(int j=3;j>0;j--){
     float depth=1.92*float(j)/inward;
     vec2 p=vec2(spot+slide*depth,h+dir.y*depth);
     p.x+=.27*sin(p.y*.83+float(j))+.432*field(vec2(p.x*.853,p.y*.25));
     float v=fract(p.x*.37+.27*float(j));
     float trunk=1.-smoothstep(.084,.096,abs(v-.5));
     float bush=field(vec2(p.x*.81,p.y)*8.);
     vec3 leaves=vec3(.114,.131,.076)*bush;
     vec3 bark=vec3(.324,.165,.148)*(.19+.54*smoothstep(.39,.58,v))*(.51+.66*bush);
     c=mix(c,bark,trunk*(1.-smoothstep(4.,6.6,p.y)));
     c=mix(c,leaves,smoothstep(4.,5.,p.y+bush)+1.-smoothstep(.32,1.66,p.y-1.25*bush));
     vec2 lamp=vec2(fract(p.x*.21+.31*float(j))-.5,(p.y-4.6-.9*sin(floor(p.x*.21+.31*float(j))*2.3))*.21);
     c+=vec3(.05,.1,1.)*exp(-dot(lamp,lamp)*5200.);
    }
   }
   `:''}
   ${kind==='sea'?`
   if(id==12.){
    // 傾きで割って、線の太さを場所によらず約2.6cmにそろえる(公式VR側面の退場右、2-23)。
    vec2 out2=mat2(.867819,-.49688,-.49688,-.867819)*mat2(-.994339,.106251,-.106251,-.994339)*n.xz,step2=.02*vec2(-out2.y,out2.x);
    float v=contour(k,h),grow=length(vec2(contour(k+step2,h),contour(k,h+.02))-v)/.02;
    float line=abs(fract(v*3.7)-.5)/(3.7*grow+.03);
    c=mix(vec3(.034,.078,.245)+.07*v,vec3(.71,.62,.4),1.-smoothstep(.011,.017,line));
    c+=.24*vec3(.09,.23,1.)*smoothstep(1.,3.,h);
   }
   `:''}
   if(id==15.){
    c=col*(.84+.28*seed(floor(k*143.)));
    c+=vec3(.01,.08,.19)*pow(1.-abs(n.y*eye.y),3.);
   }
   ${kind==='stage'?`
   float showAge=max(0.,time-forecourtStart);
   float redPhase=smoothstep(4.50,8.99,showAge);
   vec3 washTone=mix(vec3(.196,.93,.456),vec3(.974,.142,.451),redPhase);
   ${stageLight}
   ${forecourtFinish}
   if(id==21.){
    // 軒裏と舞台を囲む曲壁。縁に近いほど庭からの光を強くし、夜は膜の照り返しを含める。
    float ambient=smoothstep(-9.,.5,f.y);
    float spot=exp(-.17*pow(abs(mod(f.x-.45,2.)-1.),2.)-abs(h-6.35));
    vec3 soft=col*(.64+.18*ambient+.053*spot);
    // 夜間公演の写真。投光の当たる左右と奥、画面中央の冷色の返りを分ける。
    float pool=1.-smoothstep(1.98,8.22,abs(f.x-12.96));
    float fromScreen=pool*(1.-smoothstep(-5.41,-.52,f.y));
    vec3 pink=vec3(.638,.116,.318)+vec3(.124,.052,.126)*ambient;
    pink=mix(pink,vec3(.641,.548,.785),fromScreen*.92);
    pink+=vec3(.123,.066,.144)*pool*smoothstep(5.13,7.42,h);
    vec3 warmGreen=mix(vec3(.618,.731,.553),vec3(.47,.825,.679),ambient);
    warmGreen=mix(warmGreen,vec3(.445,.629,.838),.91*fromScreen);
    vec3 bounced=mix(warmGreen,pink,redPhase);
    float canopyShade=smoothstep(-7.5,-.3,f.y);
    vec3 porcelain=soft*(.826+.148*canopyShade)+vec3(.063,.074,.089);
    c=mix(porcelain,bounced+washTone*spot*.079,nightfall);
    c*=.75+.25*smoothstep(0.,.65,h);
    // 左右の投影は曲壁の色に加える。壁から離れた円形部材にすると足元に影が出てしまう。
    if(h>3.37&&h<5.53&&abs(n.y)<.4){
     vec2 d=f.x<12.?f-vec2(3.95,-3.38):f-vec2(21.58,-4.62);
     vec2 tangent=f.x<12.?vec2(.464,-.886):vec2(.692,.722);
     vec2 q=vec2(dot(d,tangent),h-4.45)/2.06+.5;
     if(dot(d,d)<1.18&&all(lessThan(abs(q-.5),vec2(.456)))){
      // 隣の白い面が縮小時の補間で入らないよう、投影側だけ読み出す階層を指定する。
      vec3 ring=textureLod(display,vec2(.5)+.5*q,1.7).rgb;
      c+=ring*mix(.098,.94,nightfall);
     }
    }
    if(h>7.42&&abs(n.y)>.98){
     // 平天井の細い板目地。幕・トラスと接するところは光を落とす。
     vec2 grid=abs(fract((f+vec2(.57,.02))/vec2(1.211,2.42))-.5);
     vec2 aa=max(fwidth(f),vec2(.0001));
     vec2 line=vec2(1.)-smoothstep(vec2(.0005),vec2(.0018)+aa,grid);
     c*=1.-.167*max(line.x,line.y)/(1.+57.*max(aa.x,aa.y));
     c*=1.-.11*exp(-abs(f.y+1.14)*4.)-.092*exp(-abs(f.y)*7.);
     c+=vec3(.092,.066,.044)*(1.-nightfall)*smoothstep(-7.,-1.,f.y);
    }
   }
   if(id==22.){
    // アーチ右の水玉。Buchan高所と地上2方向で照合した縦長面を切り抜く。
    vec2 v=vec2(f.x-29.3,h);
    c=vec3(.90,.86,.82);
    float a=length((v-vec2(1.42,6.65))*vec2(1.,1.12));
    if(a<1.64&&a>1.27)c=vec3(.78,.046,.25);
    if(a<1.04&&a>.73)c=vec3(.76,.081,.009);
    if(length((v-vec2(4.9,4.43))*vec2(1.04,.64))<1.63)c=vec3(.89,.025,.313);
    if(length(v-vec2(3.84,7.72))<.68)c=vec3(.97,.64,.027);
    if(length(v-vec2(2.78,5.01))<.24)c=vec3(.93,.052,.022);
    if(length(v-vec2(2.51,4.39))<.33)c=vec3(.066,.24,.47);
    float b=length((v-vec2(1.43,4.07))*vec2(.96,1.08));
    if(b<.58&&b>.218)c=vec3(.81,.096,.046);
    if(length(v-vec2(2.38,3.49))<.421)c=vec3(.96,.63,.021);
    if(length(v-vec2(1.21,2.84))<.712)c=vec3(.08,.232,.46);
    if(length(v-vec2(2.57,2.69))<.266)c=vec3(.8,.051,.009);
    if(length(v-vec2(2.86,2.09))<.277)c=vec3(.15,.35,.53);
    float ring=length(v-vec2(1.83,1.74));
    if(ring<.55&&(ring>.389||ring<.29&&ring>.13))c=vec3(.863,.129,.053);
    if(length((v-vec2(1.52,.714))*vec2(.86,1.68))<.71)c=vec3(.984,.62,.031);
    if(length(v-vec2(3.71,.43))<.98)c=vec3(.819,.079,.052);
    c*=mix(.84,.69,nightfall);
    c+=washTone*.32*nightfall;
   }
   if(id==32.)c=mix(vec3(.69,.72,.75),vec3(1.26,1.65,1.94),nightfall);
   if(id==30.){
    c=col*(.68+.15*abs(n.y)+.085*field(vec2(f.x,f.y)*44.))*(1.-.53*nightfall);
    c+=nightfall*vec3(.12,.023,.04);
   }
   if(id==59.){
    vec2 plank=f-vec2(17.2,5.5);
    float radius=length(plank),across=atan(plank.y,plank.x);
    float fiber=field(vec2(radius*9.,across*731.));
    float growth=sin(across*910.+4.3*fiber+1.2*sin(radius*12.));
    c=col*(.68+.23*abs(n.y)+.067*fiber+.031*growth)+vec3(.117,.081,.069)*abs(n.y);
    c=mix(c,c*(.36+.44*washTone)+vec3(.116,.081,.052),nightfall);
   }
   if(id==23.){
    vec3 refl=reflect(-eye,n);
    float gloss=pow(max(dot(n,normalize(eye+vec3(-.22,.72,.68))),0.),42.);
    c=col*(.45+.48*max(.0,n.y*.59+n.z*-.45+.47))*mix(1.,.48,nightfall)+vec3(.38*gloss);
    c+=.21*atmosphere(refl)*smoothstep(.1,.81,refl.y);
    if(h<1.64&&f.x>16.7&&f.y<1.){
     float stripe=exp(-abs(refl.y-.208)*11.4);
     float ground=.28+.39*smoothstep(-.15,.14,refl.y);
     vec3 steel=mix(vec3(.47,.433,.382),vec3(.782,.862,.951),smoothstep(.0,.48,refl.y));
     c=col*(ground+.24*gloss)+steel*(.163+.417*stripe);
     c=mix(c,c*.36+washTone*(.236+.472*stripe)+vec3(.031,.084,.138)*abs(refl.y),nightfall);
    }
   }
   if(id==61.){
    float chips=.52+.38*field(f*7.)+.37*field(f*33.)+.21*seed(floor(f*112.));
    c=col*chips*mix(.92,.42,nightfall);
   }
   if(id==19.){
    float shade=mix(smoothstep(-3.,8.,f.y),.15,nightfall);
    c=col*(.48+.34*shade+.09*seed(floor(f*106.))+.065*field(f*10.));
    float smallBed=length((f-vec2(10.8,22.54))*vec2(1.,1.23))-1.65;
    if(smallBed<0.)discard;
    float crowns=min(length((f-vec2(20.55,15.23))*vec2(1.18,.92))-3.3,length(f-vec2(26.08,8.42))-1.65);
    c*=.73+.27*smoothstep(.1,1.8,min(crowns,smallBed));
    c*=.79+.21*smoothstep(-5.,5.,f.y);
    float feet=min(length((f-vec2(24.61,15.52))*vec2(1.6,.74)),length((f-vec2(28.11,10.96))*vec2(2.6,1.68)));
    c*=.57+.43*smoothstep(.44,1.48,feet);
    c*=.86+.14*smoothstep(0.,.32,abs(distance(f,vec2(12.84,-6.15))-4.18));

    vec2 stageDist=f-vec2(13.,-2.);
    float bounce=exp(-.013*dot(stageDist,stageDist));
    // 指定写真の影の折れ点 (612,769) を路面に逆投影し、右手と庇側の縁を別々に取る。
    vec2 rim=f-vec2(9.69,2.64);
    float rimDist=min(rim.y-.208*rim.x,rim.x-.125*rim.y);
    float noon=smoothstep(-.046,.045,rimDist)*smoothstep(.01,.56,sun.y);
    float lit=1.-smoothstep(.0,.13,abs(rimDist));
    float resin=.48+.51*field(f*59.)+.15*field(f*145.);
    vec3 ground=mix(c*vec3(1.23,1.32,1.45),vec3(.951,.835,.709)*(.899+.131*resin),.84*noon);
    ground*=.97+.035*resin-.006*lit;
    vec3 fill=mix(vec3(.61,.447,.303),vec3(.714,.167,.348),redPhase);
    c=mix(ground,.137*c+fill*(.399+.77*bounce)*(.865+.23*resin)+vec3(.092,.133,.167)*bounce,nightfall);
    vec2 seat=(f-vec2(11.2,2.))/vec2(12.,9.);
    if(all(greaterThan(seat,vec2(.01)))&&all(lessThan(seat,vec2(.99)))){
     float contact=textureLod(display,vec2(.5+.5*seat.x,.5-.5*seat.y),0.).r;
     c*=.17+.83*contact;
    }
    float toe=length((f-vec2(8.762,-3.51))*vec2(.88,1.));
    toe=min(toe,length((f-vec2(17.239,-3.67))*vec2(.88,1.)));
    c*=.54+.46*smoothstep(.28,.75,toe);
    c*=.59+.41*smoothstep(.06,.32,abs(distance(f,vec2(12.84,-6.15))-4.24));
   }
   `:''}
   ${kind==='print'?`
   if(id==24.)c=texture2D(display,uv*vec2(.666667,1.)).rgb*.91;
   if(id==33.){
    vec3 dir=reflect(-eye,n);
    float glint=pow(1.-abs(dot(n,eye)),2.);
    c=texture2D(display,uv).rgb*vec3(.76,.78,.83);
    c+=glint*vec3(.17,.18,.23)*smoothstep(.4,.58,uv.x-.08*dir.x+.03);
   }`:kind==='sky'?`
   if(id==6.){
    c=texture2D(display,uv).rgb;
    float a=field(12.*uv+.15*time);
    c*=1.03+.41*a;
    c+=vec3(.31,.24,.97)*pow(a,4.);
   }`:kind==='sea'?`
   // 公式VRの進み順のうち、礁→赤いアーチ→滝→渓流→夕日の海。1巡96秒に縮め、実際の長さとは異なる。
   float phase=mod(time-64.,96.);
   float archLight=smoothstep(18.,22.,phase)*(1.-smoothstep(44.,46.5,phase));
   float fallLight=smoothstep(44.,46.5,phase)*(1.-smoothstep(61.,63.,phase));
   float creekLight=smoothstep(61.,63.,phase)*(1.-smoothstep(78.,80.5,phase));
   float duskLight=smoothstep(78.,80.5,phase)*(1.-smoothstep(93.5,96.,phase));
   vec3 guide=mix(vec3(.42,.93,1.22),vec3(1.43,.08,.11),archLight);
   guide=mix(mix(mix(guide,vec3(.3,.86,1.3),fallLight),vec3(.62,1.3,.09),creekLight),vec3(1.4,.66,.17),duskLight);
   if(id==29.){
    vec2 v=vec2((uv.x-.5)/.36,(uv.y-.55)/.39);
    // 公式VR後半15の場面。左上の空、傾いた高層の窓割り、右上から覆う木立、弧を描く路面だけを式にする。
    float r=length(v),leaf=.58*field(v*5.3+3.)+.42*field(v*19.+.05*time);
    vec3 city=mix(vec3(.2,.55,.68),vec3(.47,.8,.87),.5+.5*v.y);
    vec2 b=vec2(v.x+.21-.2*v.y,v.y+.02),w=fract(b*vec2(15.,17.));
    if(v.x>.02&&v.y<.03-.3*(v.x-.1))city=mix(vec3(.17,.12,.11),vec3(.5,.36,.31),step(.4,fract(v.x*19.))*step(.4,fract(v.y*23.)));
    if(abs(b.x)<.29-.24*b.y&&b.y<.34)city=mix(vec3(.12,.12,.17),vec3(.61,.56,.6),step(.3,w.x)*step(.38,w.y));
    if(v.y<-.19)city=mix(city,vec3(.12,.08,.07)*(.6+field(v*31.)),.8);
    if(leaf+.62*clamp(.85*v.y+.62*v.x+.05,0.,.6)>.71)city=vec3(.025,.06,.035)+vec3(.12,.21,.11)*pow(field(v*37.),2.);
    float road=v.y+.42-.2*v.x-.22*v.x*v.x;
    if(road<0.){
     city=mix(vec3(.29,.33,.44),vec3(.15,.19,.33),clamp(-road*1.6,0.,1.))*(.82+.3*field(v*vec2(7.,43.)));
     float track=abs(fract(-road*5.2-.12)-.5);
     if(track<.075&&road>-.5)city*=.36;
    }
    city*=1.12-.35*r*r;
    c=city;
   }
   if(id==28.)c=guide;
   if(id==15.&&k.y>5.1){
    // 床は黒い敷物。光の線のごく近くだけが色づく(1-14、2-25、公式VR後半6〜14)。
    vec2 m=vec2(abs(k.x-8.5),k.y-12.3);
    float edge=min(min(rail(m,vec2(5.,-3.44),vec2(4.,-2.76)),rail(m,vec2(4.,-2.76),vec2(3.53,2.93))),
     min(rail(m,vec2(3.15,3.33),vec2(3.18,4.63)),min(rail(m,vec2(3.18,4.63),vec2(2.08,5.89)),rail(m,vec2(0.,5.89),vec2(2.08,5.89)))));
    float ring=abs(length(m)-2.28);
    c+=guide*(.23*exp(-ring*17.)+.17*exp(-edge*15.)+.011*exp(-min(ring,edge)*1.6));
    c+=guide*.022*pow(1.-abs(n.y*eye.y),4.);
   }
   if(id==13.||id==14.||id==16.)c=screenLight(id,uv,archLight,fallLight,creekLight,duskLight,phase);
   `:kind==='stage'?`
   ${stagePicture}
   `:''}
   gl_FragColor=vec4(haze(c,P),1.);
  }`})
 if(kind==='stage')material.uniforms.forecourtStart={value:0}
 if(plate)material.addEventListener('dispose',()=>{plate.dispose();arch?.dispose()})
 return material
}

// 入口と出口の建具。実際の開き方に合わせ、出口は正面から見て左のガラス戸を残す。
function portals(b){
 const {wall,face,beam,rod,disc}=b
 const frame=0xdad7ce
 function door(a,z,h,entry){
  beam(a,z,.15,h,entry?4.005-h:3.59-h,entry?0x233854:0xb1a898,2)
  for(const p of [a,z])beam(p,[p[0]+.036,p[1]],.125,0,h,frame,2)
  beam(a,z,.127,h-.099,.099,frame,2)
  beam(a,z,.147,.01,.056,0xaba5a0,2)
  for(const [x,t] of entry?[[a,[a[0]-.23,a[1]-1.25]],[z,[z[0]-.23,z[1]-1.25]]]:[[a,exitCentre]]){
   beam(x,t,.07,.05,.22,frame,2)
   beam(x,t,.07,h-.245,.15,frame,2)
   for(const p of [x,t])beam(p,[p[0]+.065,p[1]],.072,.05,h-.19,frame,2)
   if(entry)wall(x,t,.256,h-.24,0x151722)
   const v=mix(t,x,.135)
   rod([v[0]-.066,.8,v[1]],[v[0]-.066,1.49,v[1]],.017,.017,frame,2)
  }
 }
 door(leftDoor,rightDoor,2.56,true)
 door(outA,outB,2.49,false)
 wall(frontA,leftDoor,0,4.005,0x1e4775)
 wall(rightDoor,frontB,0,4.005,0x1e4775)
 const m=mix(outA,outB,.5)
 beam([m[0]-.2,m[1]+.02],[m[0]+.15,m[1]+.24],.096,2.5,.14,0x36a695,1)
 // 出口上の緑の誘導表示。
 const sign=(u,y,l)=>[m[0]+.81*u-.586*l,y,m[1]+.586*u+.81*l]
 function mark(x,y,v,h,ink,l){
  face(ink,[sign(x,y,l),sign(x+v,y,l),sign(x+v,y+h,l),sign(x,y+h,l)],1)
 }
 mark(-.189,2.498,.374,.167,0x229985,.119)
 mark(-.052,2.517,.094,.13,0xd6eade,.123)
 mark(-.016,2.593,.026,.026,0x11816d,.127)
 mark(-.028,2.552,.042,.043,0x11816d,.127)
 mark(-.042,2.518,.017,.043,0x11816d,.127)
 mark(.008,2.518,.016,.04,0x11816d,.127)
 // 前室の照明。入口から少しずつ橙色を増す壁。
 for(let j=0;j<2;j++){
  const p=foyer[j?3:0],q=foyer[1+j]
  wall(p,q,.02,2.78,0xffffff,3)
  beam(p,q,.05,.066,.037,0xc9642a,1)
  if(j){
   const a=mix(p,q,.6),z=mix(p,q,.85)
   for(const v of [a,z])beam(v,[v[0]-.01,v[1]],.016,.091,2.45,0x565456)
   beam(a,z,.016,2.53,.013,0x565456)
   rod([a[0]-.027,.96,a[1]],[a[0]-.027,1.16,a[1]],.017,.017,0x767069)
  }
 }
 b.floor(foyer,F,0x1c1719,15);b.floor(foyer,2.77,0x1c151a)
 // 敷物から木道へ移る手前の明るい床帯、扉上の白い開閉機2台、左の壁際の退避用の丸ボタン(公式VR 2〜6・側面)。
 // ボタン箱の文字は判読できないため入れない。
 const near=t=>mix(foyer[1],foyer[0],t),far=t=>mix(foyer[2],foyer[3],t)
 b.floor([near(0),far(0),far(.13),near(.13)],F+.003,0x7d6d63,15)
 const inside=v=>[v[0]+.075,v[1]+.23]
 for(const [t,e]of [[.07,.46],[.6,.95]])beam(inside(mix(leftDoor,rightDoor,t)),inside(mix(leftDoor,rightDoor,e)),.17,2.585,.13,0xd3d4d2)
 const post=mix(foyer[0],foyer[1],.15),dx=foyer[1][0]-foyer[0][0],dz=foyer[1][1]-foyer[0][1],dl=hypot(dx,dz)
 const lean=(l,o)=>[post[0]+(dx*l+dz*o)/dl,post[1]+(dz*l-dx*o)/dl]
 beam(lean(-.045,.07),lean(.045,.07),.045,F,1.02,0xc9c7c4)
 pushButton(b,lean,.075)
 rod([lean(-.06,.065)[0],1.08,lean(-.06,.065)[1]],[lean(-.36,.06)[0],F,lean(-.36,.06)[1]],.013,.013,0x8f9092,0,5)

 for(let j=0;j<4;j++)disc(point(mix(mix(leftDoor,rightDoor,.5),[23.5,-5.6],.13+.24*j),2.748),.083,0xffbf6a,1)
 // 右アーチ脚の外側を回る。入口上部の塞ぎ、出口の扉脇の継ぎ目。
 for(const a of [outA,outB])beam(a,[a[0]+.04,a[1]],.13,2.41,1.18,frame,2)
}

// 退場時にガラスの向こうの植栽・リングを見通せるようにする。
function doorGlass(light){
 const b=builder()
 b.wall(outA,exitCentre,.256,2.25,0xffffff)
 const mat=new T.ShaderMaterial({
  vertexShader:vert,vertexColors:true,uniforms:light.uniforms,side:T.DoubleSide,
  transparent:true,depthWrite:false,forceSinglePass:true,
  fragmentShader:varying+air+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
    vec3 r=reflect(-v,n);
    float glint=pow(1.-abs(dot(n,v)),3.);
    vec3 c=vec3(.13,.16,.22)+atmosphere(r)*(.17+.21*glint);
    gl_FragColor=vec4(haze(c,P),.49+.31*glint);
   }`
 })
 return b.finish(mat,'出口のガラス')
}
function ellipsoid(b,p,rx,ry,rz,tint,tag=0,n=10,tilt=0){
 function v(i,j){
  const u=PI*(j/6-.5),a=i*tau/n,x=rx*cos(u)*cos(a),y=ry*sin(u)
  return [p[0]+x*cos(tilt)-y*sin(tilt),p[1]+x*sin(tilt)+y*cos(tilt),p[2]+rz*cos(u)*sin(a)]
 }
 for(let i=0;i<n;i++)for(let j=0;j<6;j++)b.face(tint,[v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1)],tag)
}
function land(b,mobile){
 const {wall,rod,face,floor,beam,disc}=b,rand=random(97)
 const room=[[18.34,.25],[28,-5.6],[28,19.03],[18.34,19.03]]
 floor([room[0],walkL[0],...room.slice(1)],.021,0x261917);floor([room[0],walkL[0],...room.slice(1)],7.3,0x130e19)
 wall(room[0],walkL[0],0,7.3,0x170f15,20);wall(walkR[0],room[1],0,7.3,0x170f15)
 wall(walkL[0],walkR[0],2.77,7.3,0x140f1a)
 wall(room[0],walkL.at(-1),0,7.3,0x1b1816,20);wall(room[3],walkR.at(-1),0,7.3,0x1b1816)
 wall(walkL.at(-1),walkR.at(-1),2.79,7.3,0x140f1a)
 wall(room[1],room[2],0,7.3,0x1b1816,20);wall(room[2],room[3],0,7.3,0x171514)
 floor(deck,F,0x987f73,11)
 for(const path of [walkL,walkR])for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i]
  beam(p,q,.107,.018,.083,0x443329)
  // 縁の灯りは公式VRの入口側で橙、2-2と映像82秒の岩壁前で白。
  beam(p,q,.036,.086,.021,p[1]+q[1]<22?0xc9692f:0xc4c9cf,1)
 }
 // 角張った大岩の壁。施工2-1・2-2と映像94秒から、右上がりの層と塊、低い前石、苔の割れ目を作る。
 // uv.x は塊の境目までの近さ。水流の後ろだけは元の奥行きを保つ。
 const crag=random(118),blocks=[],chips=[]
 const spread=(list,w,h,jit)=>{
  for(let j=-1;j*h<7.4;j++)for(let i=-1;i*w<11;i++)
   list.push([(i+(j&1)*.5+(crag()-.5)*jit)*w,(j+(crag()-.5)*jit)*h,crag(),(crag()-.5)*2,(crag()-.5)*2])
 }
 spread(blocks,1.62,.84,.9);spread(chips,.53,.41,.95)
 const nearest=(list,x,y,w,h)=>{
  let a=9,b=9,own
  for(const v of list){
   const d=hypot((v[0]-x)/w,(v[1]-y)/h)
   if(d<a){b=a;a=d;own=v}else if(d<b)b=d
  }
  return [own,b-a]
 }
 const crest=q=>4.35+.27*(q-18.36)+.13*sin(q*3.1)+.09*sin(q*7.7+1)
 const boulder=q=>.74+.15*sin(q*1.9+.4)+.08*sin(q*4.3)
 const cols=mobile?46:66,rows=mobile?24:34
 const skin=Array.from({length:cols+1},(_,i)=>Array.from({length:rows+1},(_,j)=>{
  const q=18.36+9.62*i/cols,h=crest(q)*j/rows,x=q-18.36,y=h-.27*x+2.7
  const [own,edge]=nearest(blocks,x,y,1.62,.84),[chip,gap]=nearest(chips,x,y,.53,.41)
  const foot=h<boulder(q)?1:0
  let d=.1+.27*own[2]+.17*own[3]*(x-own[0])/1.62+.24*own[4]*(y-own[1])/.84+.07*chip[2]+.09*chip[4]*(y-chip[1])/.41
  d-=.13*Math.exp(-edge*9)+.03*Math.exp(-gap*9)
  if(foot)d=.44+.14*chip[2]+.1*sin(q*2.7)-.22*Math.max(0,h/boulder(q)-.62)
  const wet=Math.max(0,Math.min(1,1.9-Math.abs(q-23.1)*2.1))
  d=d*(1-wet)+Math.min(d,h>2.8?.33:.52)*wet
  return {p:[q,h,Math.min(19,Math.max(18.03,18.87-d))],e:foot?Math.min(1,gap*.9+.16):Math.min(1,edge*.62),own,foot,chip}
 }))
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const a=skin[i][j],z=skin[i+1][j],c=skin[i+1][j+1],d=skin[i][j+1]
  const ink=a.foot?[0x6d6248,0x625842,0x776a50][Math.floor(a.chip[2]*3)]:[0x7c4a30,0x664033,0x855a3b,0x584237,0x705039,0x6b4838][Math.floor(a.own[2]*6)]
  const flip=(i+j)&1,uv=v=>[v.e,0]
  for(const t of flip?[[a,z,c],[a,c,d]]:[[a,z,d],[z,c,d]])face(ink,t.map(v=>v.p),9,t.map(uv))
  if(j===rows-1)face(0x4c2c20,[d.p,c.p,[c.p[0],c.p[1]+.03,19],[d.p[0],d.p[1]+.03,19]],9,[[.6,0],[.6,0],[.2,0],[.2,0]])
 }
 // 草の株。上端の稜線、前石の足元と幹の根元に置き、穂は一部だけに付ける。
 function tuft(x,y,z,h,n,inks,ear=0){
  for(let i=0;i<n;i++){
   const a=crag()*tau,l=h*(.6+crag()*.6),w=.0065+.006*crag(),o=.07*crag(),k=.3+.45*crag()
   const f=(t,s)=>[x+cos(a)*(o+l*k*t*t)-sin(a)*w*s,y+l*(1.1*t-.28*t*t),z+sin(a)*(o+l*k*t*t)+cos(a)*w*s]
   const ink=inks[i%inks.length],tip=f(1.2,0)
   if(inside(tip[0],tip[2],deck))continue
   face(ink,[f(0,-1),f(0,1),f(.55,.8),f(.55,-.8)],35);face(ink,[f(.55,-.8),f(.55,.8),f(1,0)],35)
   if(i<ear)face(0xb9a57c,[f(.94,-2.1),f(.94,2.1),f(1.2,1.4),f(1.24,0),f(1.2,-1.4)],35)
  }
 }
 for(let i=0;i<(mobile?17:30);i++){
  const v=skin[Math.floor(crag()*cols)][rows].p
  tuft(v[0],v[1]-.03,v[2]+.03,.2+crag()*.16,mobile?7:12,[0x9a7a30,0xb06a35,0x7c7a2c])
 }
 for(let i=0;i<(mobile?6:11);i++)tuft(18.8+crag()*8.6,.03,17.95+crag()*.1,.26+crag()*.12,mobile?9:16,[0x8a8a3a,0xa39a52,0x5e6c2c])
 // 水流は前回版の形をそのまま使う。岩の作り方に左右されないよう、当時の乱数の位置から始める。
 const spray=random(3739131558)
 for(let i=0;i<19;i++){
  const q=22.7+spray()*.73,r=18.34+spray()*.12,w=spray()*.027+.008
  const route=[[q,5.02,r],[q-.04,3.01,r-.11],[q+.07,2.8,r-.31],[q+.04,.15,r-.46]]
  for(let j=1;j<route.length;j++)rod(route[j-1],route[j],w*.63,w,0xa1bece,10,4)
 }
 // 施工写真の不規則な幹、左右の小枝、木陰と樹皮。位置は通路の折れから推定。
 let first
 const gum=[[21.25,-3.94,.46],[25.62,-4.21,.51],[20,-1.89,.34],[24.33,.24,.42],[19.93,1.65,.27],[25.41,2.4,.48],[19.32,4.66,.43],[24.86,5.03,.32],[19.46,7.4,.39],[25.11,8.28,.47],[20.09,9.27,.34],[24.01,11.82,.26],[19.45,11.48,.36],[24.34,14.25,.44],[19.67,13.27,.43],[26.45,10,.32]]
 function crown(x,y,z,len,up){
  const ink=[0x4c5d2d,0x8f9334,0x4c7033,0x798637,0x808d4d]
  const p=[x,y,z]
  for(let i=0;i<(mobile?11:17);i++){
   const a=rand()*tau,d=len*(.36+rand()*.74),t=.069*d
   const m=[x+d*.57*cos(a),y+d*up*.9,z+d*.57*sin(a)]
   const l=[m[0]-t*sin(a),m[1],m[2]+t*cos(a)],r=[m[0]+t*sin(a),m[1],m[2]-t*cos(a)]
   const end=[x+d*cos(a),y+d*(up+rand()*.42-.49),z+d*sin(a)]
   face(ink[i%5],[p,l,end,r],8,[[.5,0],[0,.54],[.5,1],[1,.54]])
  }
 }
 // ユーカリの葉の房。1枚の面から細い葉を材質側で切り抜き、少ない面で細かい樹冠にする。
 function foliage(x,y,z,size,n){
  for(let i=0;i<n;i++){
   const a=rand()*tau,b=rand()*tau,e=(rand()-.5)*1.5,w=size*(.42+rand()*.3),o=size*Math.sqrt(rand())*.72
   const c=[x+o*cos(b),Math.min(7.05,y+(rand()-.5)*size*.62),z+o*sin(b)]
   const u=[cos(a),.35*(rand()-.5),sin(a)],v=[-sin(a)*sin(e),cos(e),cos(a)*sin(e)]
   const at=(s,t)=>c.map((q,j)=>q+(u[j]*s+v[j]*t)*w)
   face([0x55662f,0x4a5c34,0x6d7238,0x3d5230,0x727a45,0x5d5a30][i%6],[at(-1,-1),at(1,-1),at(1,1),at(-1,1)],34,[[0,0],[1,0],[1,1],[0,1]])
  }
 }
 // 枝は断面の向きを受け渡し、節の折れ目を作らない。
 function limb(points,radii,tint,n,tag=7){
  const line=[]
  for(let i=1;i<points.length;i++){
   const [a,b,c,d]=[points[Math.max(0,i-2)],points[i-1],points[i],points[Math.min(points.length-1,i+1)]]
   for(let j=0;j<(mobile?2:3);j++){
    const t=j/(mobile?2:3)
    line.push([b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))),radii[i-1]+(radii[i]-radii[i-1])*t])
   }
  }
  line.push([points.at(-1),radii.at(-1)])
  let side=new T.Vector3(1,0,.31),last
  for(let i=0;i<line.length;i++){
   const o=new T.Vector3(...line[i][0]),dir=new T.Vector3(...line[Math.min(i+1,line.length-1)][0]).sub(new T.Vector3(...line[Math.max(0,i-1)][0])).normalize()
   side.addScaledVector(dir,-side.dot(dir)).normalize()
   const up=dir.clone().cross(side),ring=[]
   for(let k=0;k<n;k++)ring.push(o.clone().addScaledVector(side,line[i][1]*cos(k*tau/n)).addScaledVector(up,line[i][1]*sin(k*tau/n)).toArray())
   if(last)for(let k=0;k<n;k++)face(tint,[last[k],last[(k+1)%n],ring[(k+1)%n],ring[k]],tag)
   last=ring
  }
 }
 for(const [j,[x,z,r]]of gum.entries()){
  const tint=[0xddb68e,0xf7cfad,0xac7c5c,0xe8b596][j%4],u=rand()-.5,v=rand()-.5
  const axis=[[x,.03,z],[x,.64,z],[x+u*.4,1.7,z+v*.3],[x+u,3.45,z+v],[x+u*.86,4.41,z+v*1.22],[x+u*.72,5.67,z+v*.9],[x+u*2,7.21,z-v]]
  if(j===0){axis[1]=[21.25,.64,-3.94];first=axis[2]=[21.21,1.70,-3.91];axis[3]=[21.19,3.45,-3.93]}
  const radial=[1.39,1.06,1,.92,.81,.58,.41]
  const steps=j===0?72:14
  // 上半分の軸は曲線で補い、幹の折れ角を消す。
  const levels=[0,1,2,2.5,3,3.5,4,4.5,5,6]
  const along=(list,k)=>{
   const n=Math.min(list.length-2,Math.floor(k)),t=k-n,g=m=>[].concat(list[Math.max(0,Math.min(list.length-1,m))])
   const [a,b,c,d]=[g(n-1),g(n),g(n+1),g(n+2)]
   return b.map((v,i)=>v+.5*t*(c[i]-a[i]+t*(2*a[i]-5*v+4*c[i]-d[i]+t*(3*(v-c[i])+d[i]-a[i]))))
  }
  function path(i,step){
   i%=steps
   const k=levels[step],[cx,cy,cz]=along(axis,k),a=i*tau/steps+(j?.032*k:0)
   const near=cos(a+.677), t=sin(a+.677)
   const cut=j||near<.6?0:along([0,.74,1,.75,0,0,0],k)[0]*Math.max(0,Math.min(1,(.62-Math.abs(t))*5.7))
   const size=r*along(radial,k)[0]*(1+.042*sin(a*6.8+j+k*.44)+.032*sin(a*3.1+k*1.33))-.133*cut
   return [cx+size*cos(a),cy,cz+size*sin(a)]
  }
  for(let i=0;i<steps;i++)for(let k=0;k<levels.length-1;k++)face(tint,[path(i,k),path(i+1,k),path(i+1,k+1),path(i,k+1)],7)
  for(let i=0;i<4;i++){
   const a=j+i*2.39+(j?0:.99)
   rod(axis[1],[x+cos(a)*r*2.1,.026,z+sin(a)*r*2.1],.24*r,.034,tint,7)
  }
  // 目線より上で分かれる太い枝(2-1、2-2、映像58・82秒)。先は細かい葉の房にする。
  const forks=r>.4?4:3
  for(let i=0;i<forks;i++){
   const a=j*1.7+i*tau/forks+(j?rand()*.5:.108),h=(j?2.45:3.3)+(j?.62:.42)*i+rand()*.35,t=Math.min(1,(h-1.7)/2.7)
   const o=mix(axis[2],axis[4],t),reach=.8+rand()*.75,turn=(rand()-.5)*1.3,rise=Math.min(2.5,6.95-h)
   const go=(l,b,y)=>[o[0]+l*cos(a+b),Math.min(7,h+y),o[2]+l*sin(a+b)]
   const p=[go(0,0,-.22),go(r*.95,0,.12),go(r+.36*reach,turn*.3,.27*rise),go(r+.95*reach,turn*.7,.56*rise),go(r+1.3*reach,turn,rise)]
   limb(p,[r*.52,r*.44,r*.33,r*.23,r*.085],tint,mobile?6:9)
   for(const [k,v]of [[2,-1],[3,1]]){
    const e=p[k],b=a+turn*.6+v*(.8+rand()*.4),l=.62+rand()*.5
    const twig=[e[0]+l*cos(b),Math.min(6.9,e[1]+.5+rand()*.4),e[2]+l*sin(b)]
    limb([e,mix(e,twig,.5).map((q,n)=>n===1?q-.07:q),twig],[r*.17,r*.11,.014],tint,mobile?4:6)
    foliage(...twig,.82,mobile?4:7)
   }
   foliage(...p[4],1.05,mobile?6:10);foliage(...mix(p[3],p[4],.6),.8,mobile?2:4)
   // 天井近くの青い小灯(映像58・82秒)。
   if(i===j%forks){
    let [u,y,w]=mix(p[3],p[4],.35)
    u=Math.max(18.6,Math.min(27.7,u));w=Math.min(17.9,Math.max(w,.6-1.57*(u-18.34),-5.3))
    for(let m=0;m<4;m++)for(const g of [-.035,.035])face(0x1f3cff,[[u+.035*cos(m*tau/4),y,w+.035*sin(m*tau/4)],[u+.035*cos((m+1)*tau/4),y,w+.035*sin((m+1)*tau/4)],[u,y+g,w]],1)
   }
  }
  // 会期映像の別の幹にも縦長の樹洞が光る。中の絵柄は判読できないので光と縁だけにする。
  if([3,6,9].includes(j)){
   const a=Math.atan2(-.35,x>22?-1:1),R=h=>{
    const heights=[.64,1.7,3.45],k=h<1.7?0:1,t=(h-heights[k])/(heights[k+1]-heights[k])
    return [mix(axis[k+1],axis[k+2],t),r*(radial[k+1]+(radial[k+2]-radial[k+1])*t)*1.075+.012]
   }
   const at=(s,t)=>{const h=1.3+1.25*t,[c,d]=R(h),b=a+(s-.5)*.86;return [c[0]+d*cos(b),h,c[2]+d*sin(b)]}
   for(let i=0;i<5;i++)for(let k=0;k<6;k++)face(0xffffff,[[i,k],[i+1,k],[i+1,k+1],[i,k+1]].map(([u,v])=>at(u/5,v/6)),36,[[i,k],[i+1,k],[i+1,k+1],[i,k+1]].map(([u,v])=>[u/5,v/6]))
  }
  // 目の高さのシダは湾曲した葉軸から小葉を左右へ出す。木道の輪郭を跨がせない。
  const seq=random(108+j*415)
  const kept=(q,r)=>!inside(q,r,deck)&&q>18.47
  const fern=(x,z,h,d,u,ci,y=.057)=>{
   const v=sin(u),w=cos(u)
   const p=(t,l=0)=>[x+w*d*t+v*l,y+h*(1.95*t-1.331*t*t)-.33*Math.abs(l),z+v*d*t-w*l]
   const c=[0x717e3b,0x405b3a,0x92763a,0x5a803d][ci%4]
   const m=mobile?9:13
   for(let i=1;i<=m;i++){
    const q=i/m,k=(i-.52)/m,b=p(q)
    if(!kept(b[0],b[2]))break
    const l=p(q,-.007),r=p(q,.007)
    face(0x8f7132,[p((i-1)/m,-.006),p((i-1)/m,.006),r,l],8)
    if(i<2)continue
    for(const sign of [-1,1]){
     const span=sign*d*(y>.5?.25-.1*k:.18-.11*k)*Math.sqrt(1-k*k)
     const near=p(k-.035),a=p(k+.041,span*.36),e=p(Math.min(1,k+.13),span)
     if(kept(e[0],e[2]))face(c,[near,p(k+.016),e,a],8,[[.5,0],[.62,.14],[.5,1],[.36,.48]])
    }
   }
  }
  for(let j=0;j<(mobile?3:5);j++){
   const a=(x>22?PI:0)+(seq()-.5)*PI*1.14
   const q=x+cos(a)*(r+.43),t=z+sin(a)*(r+.43)
   if(inside(q,t,deck))continue
   const size=.8+seq()*.71
   for(let j=0;j<5;j++)fern(q,t,(1+seq()*.83)*size,(.49+seq()*.45)*size,j*tau/5+a,j)
  }
  if(j<6){
   // 傘状の木生シダ。先頭は岩壁の左端(2-2)、残りは映像58・82秒の並びから幹の間に置く。
   const [u,w,h]=[[18.93,18.12,1.24],[25.4,-1.35,1.2],[19.15,3.15,1.05],[24.95,6.75,1.32],[19.25,9.95,1.12],[24.75,12.75,1.18]][j]
   limb([[u,.03,w],[u+.05,h*.5,w-.03],[u+.02,h,w]],[.115,.074,.083],0x4c3a2a,6,35)
   for(let i=0;i<(mobile?7:10);i++)fern(u+.02,w,.62+seq()*.3,1.02+seq()*.3,i*tau/(mobile?7:10)+seq()*.3,i%2?2:3,h)
  }
  if(j%2===0||r>.44)tuft(x+(x>22?-1:1)*(r+.3),.03,z+(seq()-.5)*.7,.42,mobile?12:22,[0x8b8f4a,0xa7a05e,0x66752f],mobile?3:6)
  // 地際の小さい上向き灯と草、シダ。
  const lx=x+(x>22?-1:1)*r*1.38
  rod([lx,.04,z],[lx,.215,z],.09,.073,0x231619)
  disc([lx,.219,z],.063,0xffb576,1)
  for(let i=0;i<14;i++){
   const a=rand()*tau,d=r+.1+rand()*.75,tx=x+cos(a)*d,tz=z+sin(a)*d
   if(!inside(tx,tz,deck))crown(tx,.05,tz,.19+rand()*.66,1.04)
  }
 }
 for(let j=0;j<140;j++){
  const q=18.64+rand()*9,r=rand()*23.6-5.22
  if(!inside(q,r,deck)&&r<17.9)crown(q,.044,r,.54+rand()*.28,.67)
  if(j%(mobile?3:2)===0)foliage(q,6.35+rand()*.4,Math.min(r,17.6),1.15,mobile?4:6)
 }
 // 岩肌を這う細い枝(映像94秒)。
 for(const p of [[[18.9,3.3,18.36],[20,2.95,18.22],[21.1,3.2,18.3]],[[19.4,4.25,18.44],[20.3,3.6,18.28],[21.7,3.75,18.36]],[[19.9,2.1,18.24],[20.6,2.75,18.2],[21.9,2.6,18.3]]])limb(p,[.034,.024,.011],0x67492f,5,35)
 // 株元の光る樹洞。映像33秒とkAOic-Hvxwo 16秒のコアラ。
 const x=0,y=1.763,z=-.048
 const carving={face:(ink,pts)=>face(ink,pts.map(([dx,h,dz])=>{
  const a=.71*dx+.18*dz+(1.86-h)*.043,d=.343+.363*dz-.13*dx
  return [first[0]+.779*d+.626*a,1.775+(h-1.70)*.782,first[2]-.626*d+.779*a]
 }),27)}
 // 映像36秒の縦長の明部は樹皮に寄せる。
 ellipsoid(carving,[x-.015,y-.098,z+.085],.124,.187,.078,0x9b6249)
 ellipsoid(carving,[x+.012,y-.063,z+.141],.095,.136,.034,0xe9b491)
 for(const d of [-1,1]){
  ellipsoid(carving,[x+.088*d,y-.025,z+.155],.038,.085,.031,0xc58962,27,9,-d*.72)
  ellipsoid(carving,[x+.095*d,y-.133,z+.142],.044,.076,.042,0xae6d54,27,9,d*.83)
 }
 for(const d of [-1,1]){
  ellipsoid(carving,[x+d*.122,y+.165,z+.111],.072,.079,.05,0xe3ba8f)
  ellipsoid(carving,[x+d*.122,y+.164,z+.16],.044,.046,.025,0xa15945)
 }
 ellipsoid(carving,[x,y+.107,z+.111],.145,.126,.093,0xc3927f)
 for(const d of [-1,1])ellipsoid(carving,[x+.066*d,y+.131,z+.203],.014,.017,.009,0x241811)
 ellipsoid(carving,[x,y+.093,z+.205],.032,.042,.026,0x342328)
}

function skyCountry(b){
 const {wall,beam,face,disc,floor}=b
 // 海の手前で床が滑り止めの灰色から敷物へ斜めに替わる。
 floor([sky[0],sky[1],[17.05,5.95],[13.5,7.86],sky[4],sky[5]],F,0x2b2c31,15)
 floor([[17.05,5.95],sky[2],sky[3],[13.5,7.86]],F,0x1b1614,15);floor(sky,5.13,0x0c0813)
 wall(sky[0],sky[1],0,2.82,0xffffff,4)
 wall(sky[5],sky[4],0,2.82,0xffffff,4)
 // 高さの読み取り: 左は公式VR後半4、右は同4と2-22。右のr=9.2〜14.4は写っていないため緩くつなぐ。
 for(const [q,side,line]of [
  [17.05,-1,[[5.1,1.86],[5.6,1.8],[5.95,1.52],[6.26,1.33],[6.44,1.05],[6.9,.78],[7.5,.74],[8.4,.8],[9.9,.95],[11.4,.86],[13,1.02],[14.65,.93]]],
  [13.53,1,[[7.86,2.12],[8.5,1.93],[9.2,1.72],[10.6,1.36],[12.2,1.12],[13.6,.93],[14.35,.83],[15.2,.77],[15.8,.9],[16.4,1.12],[16.65,1.29],[17.1,1.42],[17.36,1.4],[17.68,1.53]]]
 ]){
  const ridge=[]
  for(let i=1;i<line.length;i++){
   const [a,h0]=line[Math.max(0,i-2)],[b,h1]=line[i-1],[c,h2]=line[i],[d,h3]=line[Math.min(i+1,line.length-1)]
   for(let j=0;j<4;j++){
    const t=j/4,m=(h2-h0)/(c-a)*(c-b),n=(h3-h1)/(d-b)*(c-b)
    ridge.push([b+(c-b)*t,(2*t**3-3*t*t+1)*h1+(t**3-2*t*t+t)*m+(3*t*t-2*t**3)*h2+(t**3-t*t)*n])
   }
  }
  ridge.push(line.at(-1))
  const x=q+side*.034
  for(let i=1;i<ridge.length;i++){
   const [r,h]=ridge[i-1],[t,g]=ridge[i]
   face(0xffffff,[[q,h,r],[q,g,t],[q,5.13,t],[q,5.13,r]],5,[[0,0],[1,0],[1,5.13-g],[0,5.13-h]])
   face(0xffffff,[[x,0,r],[x,0,t],[x,g,t],[x,h,r]],25,[[0,h],[1,g],[1,0],[0,0]])
   face(0xb8803f,[[x,h,r],[x,g,t],[q,g+.004,t],[q,h+.004,r]],1)
   face(0xc98a4a,[[x+.001*side,h-.009,r],[x+.001*side,g-.009,t],[x+.001*side,g,t],[x+.001*side,h,r]],1)
  }
 }
 wall(sky[2],sky[3],0,2.82,0xffffff,3)
 wall(sky[2],sky[3],2.82,5.13,0x0f0b1c)
 wall([17.05,17.68],sky[4],2.82,5.13,0x0f0b1c)
 wall([17.05,14.65],[17.05,17.68],2.82,5.13,0x0f0b1c)
 const roof=(a,b,y,l,r,ink,tag)=>face(ink,[[a,y,l],[b,y,l],[b,y,r],[a,y,r]],tag)
 roof(17.05,18.34,2.8,14.65,17.68,0x120b18)
 roof(13.5,17.05,2.8,5.1,7.86,0x1c1b1e)
 roof(13.52,17.03,5.11,7.86,17.68,0xffffff,6)
 // 足元灯は稜線側が青、森の出口側が白、突き当たりが橙。
 for(const [p,t,ink]of [[[16.99,5.1],[16.99,14.65],0x1a50e6],[[13.59,7.86],[13.59,17.68],0x1a50e6],[[17,14.67],[18.34,14.67],0xdce6f0],[[18.34,17.64],[13.54,17.64],0xdce6f0],[[13.54,5.13],[17,5.13],0xc9692f]])
  beam(p,t,.03,.086,.03,ink,1)
 for(const p of [[17.4,16.2],[18.1,16.2],[14.5,6.48],[16.21,6.48]])disc(point(p,2.79),.077,0xffbf78,1)
 // 森側から見て右奥の戸の継ぎ目と引手(2-22)。誘導灯の絵柄は判読できないため無地にする。
 for(const q of [13.92,14.81,14.89])beam([q,17.672],[q+.011,17.672],.012,.1,2.7,0x33383a)
 beam([14.72,17.655],[14.76,17.655],.035,.9,.075,0x4c4a40)
 beam([16.2,5.44],[16.39,5.44],.05,2.585,.18,0xdff3ee,1)
}
function seaCountry(b){
 const {wall,beam,floor,face,rod}=b
 const dark=0x08080f,frame=0x0b0b10
 floor(sea,F,0x0a0b0e,15);floor(sea,6.78,dark)
 wall(sea[3],sea[0],0,6.78,dark);wall(sea[2],sea[3],0,6.78,dark)
 // 星空側の稜線の壁と同じ面に重ねない。
 wall([13.47,7.86],[13.47,19],0,6.78,dark)
 wall([13.5,5.1],[13.5,7.86],2.8,6.78,dark)
 wall([3.78,5.1],[6.22,5.1],2.78,6.78,dark)
 wall(sea[0],[3.78,5.1],0,6.78,dark)
 wall([6.22,5.1],sea[1],0,6.78,dark)
 // 画面は500mm角の倍数。正面3段は上ほど手前に傾き、天井4枚が入口側へ狭まりながら続く。
 // uvは正面・側面が 1=6m・7.7m、天井が 4m刻みの番号＋奥行きm、吊り画面が 2m×1m。
 const span=(w,[z0,h0],[z1,h1],tag,v,t)=>{
  const p=(x,z,h)=>[8.5+x,F+h,12.3+z],e=.5*w,back=(x,z,h)=>p(x,z+(tag===13?.06:.02),h+(tag===13?.02:.06))
  const l=.5-w/12,r=.5+w/12
  face(0xffffff,[p(-e,z0,h0),p(e,z0,h0),p(e,z1,h1),p(-e,z1,h1)],tag,[[l,v],[r,v],[r,t],[l,t]])
  const o=e+.03,q=[back(-o,z0,h0),back(o,z0,h0),back(o,z1,h1),back(-o,z1,h1)]
  const f=[p(-o,z0,h0),p(o,z0,h0),p(o,z1,h1),p(-o,z1,h1)]
  face(frame,q)
  for(let i=0;i<4;i++)face(frame,[f[i],f[(i+1)%4],q[(i+1)%4],q[i]])
 }
 span(6,[6.46,.41],[6.41,2.44],13,.053,.317)
 span(6,[6.4,2.47],[5.43,4.23],13,.321,.582)
 span(6,[5.43,4.35],[4.16,5.8],13,.601,.852)
 span(6.04,[3.46,5.5],[1.77,6.46],14,0,1.94)
 span(5.08,[.78,5.76],[-.76,6.22],14,4,5.61)
 span(3.98,[-1.51,5.82],[-3.48,6.05],14,8,9.98)
 span(3.98,[-3.58,6.38],[-5.55,6.55],14,12,13.98)
 // 立て画面と吊り画面。幅の中央から外へ厚みを取り、縁と背面を黒くする。
 function upright(s,x0,z0,x1,z1,lo,hi,tag,i=0){
  const a=seaAt(s*x0,z0),z=seaAt(s*x1,z1),t=.034/hypot(z[0]-a[0],z[1]-a[1])
  const o=[s*Math.abs(z[1]-a[1])*t,(x1<x0?1:-1)*Math.abs(z[0]-a[0])*t]
  const off=v=>[v[0]+o[0],v[1]+o[1]]
  beam(off(a),off(z),.056,F+lo-.018,hi-lo+.036,frame)
  const n=v=>[v[0]-.0004*o[0],v[1]-.0004*o[1]]
  const uv=tag===16?[[i,0],[i+1,0],[i+1,1],[i,1]].map(([u,v])=>[u-i,v+2*i]):
   [[z0,lo],[z1,lo],[z1,hi],[z0,hi]].map(([u,v])=>[.63+s*.1+(u-z0)*.151+i*.157,v/7.7])
  wall(n(a),n(z),F+lo,F+hi,0xffffff,tag,uv)
  if(tag!==16)return
  // 両端の金具と吊りワイヤー。
  for(const k of [.045,.955]){
   const [q,r]=mix(off(a),off(z),k),y=F+hi
   rod([q,y+.02,r],[q,y+.1,r],.019,.012,0x3a3a3e,0,5)
   rod([q,y+.09,r],[q,6.78,r],.0055,.0055,0x17171b,0,3)
  }
 }
 for(const s of [-1,1]){
  for(const [i,v]of [[3.96,-3.23,4.24,-2.24,1.28,5.19],[4.06,-1.3,4.18,-.37,1.79,5.71],[3.98,.08,3.92,.96,.05,5.92],[4.08,1.24,3.76,1.92,.44,6.2],[4.24,3,3.55,3.7,.07,3.13],[4.24,3,3.55,3.7,3.17,5.94]].entries())
   upright(s,...v,13,[0,1,2,3,4,4][i]-(s>0?2:0))
  for(const [i,v]of [[3.77,-2.87,3.85,-.83,2.04,3.03],[3.47,-.52,3.54,1.47,3.24,4.24],[3.24,1.84,3.29,3.8,2.26,3.27]].entries())
   upright(s,...v,16,i+(s>0?3:0))
  // 四隅の投光・音響の箱。中央へ向けて伏せる。品番と表示は未確認。
  for(const [z,h]of [[-1.76,5.57],[2.55,5.55]]){
   const c=[8.5+s*4.1,F+h,12.3+z],u=new T.Vector3(-s*.72,-.62,-.18*Math.sign(z)).normalize()
   const v=new T.Vector3(0,0,1).cross(u).normalize(),w=u.clone().cross(v)
   const p=(i,j,k)=>[0,1,2].map(n=>c[n]+u.getComponent(n)*i*.2+v.getComponent(n)*j*.3+w.getComponent(n)*k*.175)
   for(const f of [[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]]])face(0x1b1b20,f.map(v=>p(...v)))
   rod(c,[c[0]+s*.1,6.78,c[2]],.018,.018,0x1b1b20,0,4)
  }
 }
 // 入口側の左上に離れて吊る2枚。公式VR後半5と2-25の2方向だけで求めた。
 upright(-1,1.85,-5.45,3.77,-4.86,3.65,4.63,16,2)
 upright(-1,2.8,-4.52,4.23,-3.4,4.3,5.29,16,5)
 // 床灯の外側は低い黒い台。内側の床と画面の足元を分ける。
 const kerb=F+.045
 for(const s of [-1,1]){
  const half=[...(s<0?seaRim.slice(0,6):seaRim.slice(6).reverse()),[8.5,18.19]]
  floor([...half,[8.5,19],[8.5+s*4.97,19]],kerb,0x0b0b0f)
 }
 for(let i=1;i<seaRim.length;i++){
  wall(seaRim[i-1],seaRim[i],F,kerb,0x0b0b0f)
  beam(seaRim[i-1],seaRim[i],.022,F+.004,.02,0x81ceed,28)
 }
 const arc=(r,i)=>[8.5+r*cos(i*tau/96),F+.006,12.3+r*sin(i*tau/96)]
 for(let i=0;i<96;i++)face(0x86c2d8,[arc(2.23,i),arc(2.33,i),arc(2.33,i+1),arc(2.23,i+1)],28)
 // 退場口の上に付く白い誘導灯。絵柄は読み取れないため描かない。
 beam([4.86,5.2],[5.14,5.2],.09,2.93,.2,0xb9e6cf,1)
}
function returnHall(b){
 const {face,wall,floor,disc,beam}=b
 floor(exit,F,0x1e223b,15);floor(exit,2.8,0x151220)
 for(let i=0;i<6;i++)if(i!==3){
  wall(exit[i],exit[i+1],0,2.8,0xffffff,12)
  beam(exit[i],exit[i+1],.029,.088,.023,0xc9692f,1)
 }
 for(const p of [[4.7,4.58],[4.31,4.04],[3.73,3.42],[4.01,2.8],[4.14,2.34]]){
  disc(point(p,2.79),.094,0x3e52ff,1)
  disc(point(p,2.784),.052,0xbbe3ff,1)
 }
 // 退場回廊の斜めの壁にある丸い凹み。XOmGTT_tYDA 498秒。
 const centre=mix(exit[1],exit[2],.51)
 const circ=(i,r,d)=>[centre[0]+d,1.55+r*sin(i*tau/60),centre[1]+r*cos(i*tau/60)]
 for(let i=0;i<60;i++){
  face(0xe1d1ac,[circ(i,.65,.06),circ(i+1,.65,.06),circ(i+1,.691,.06),circ(i,.691,.06)],1)
  face(0xb7b9b6,[circ(i,.65,.06),circ(i+1,.65,.06),circ(i+1,.65,.023),circ(i,.65,.023)])
  const uv=j=>[.5+.36*cos(j*tau/60),.55+.39*sin(j*tau/60)]
  face(0xffffff,[circ(i,.65,.023),circ(i+1,.65,.023),circ(0,0,.023)],29,[uv(i),uv(i+1),[.5,.55]])
 }
}

function canopy(b){
 // 壁端はPLATEAUの断面に合わせる。既存の出入口・舞台・館名には重ねない。
 const profile=[[2.75,0],[2.94,-1.24],[3.308,-2.482],[4.472,-4.705],[4.56,-4.85],[5.44,-5.91],[6.45,-6.83],[7.57,-7.6],[8.76,-8.2],[9.98,-8.62],[11.21,-8.87],[12.38,-8.96],[13.58,-8.92],[14.78,-8.76],[15.97,-8.46],[17.11,-8.06],[18.2,-7.53],[19.22,-6.9],[20.15,-6.18],[20.92,-5.51],[21.67,-4.81],[22.39,-4.07],[23.07,-3.31],[23.73,-2.52],[24.35,-1.7],[24.94,-.86],[25.49,0]]
 b.floor(profile,7.493,0xe4ded5,21)
 for(let i=0;i<profile.length-1;i++){
  const y=i===2?3.59:i>=6&&i<=16?6.12:.035
  const inner=([u,d])=>[u+(u>12?-.031:.031),d+.026]
  b.wall(inner(profile[i]),inner(profile[i+1]),y,7.502,0xe2dfd9,21)
 }
 // 入口アーチの右、鮮やかな円の列。上端は膜の内側。
 b.wall([29.32,.016],[32.04,.016],.036,7.5,0xffffff,22)
 b.face(0xffffff,[[32.04,.036,.016],[33.49,.036,-.248],[33.49,9.43,-.248],[32.04,9.43,.016]],22)
 b.wall([29.95,.016],[32.04,.016],7.492,9.44,0xffffff,22)
}
function stage(b){
 const {face,beam}=b
 // 曲面の鉛直断面。元の舞台、スロープと手すりは残す。
 function curve(points,from,to){
  const out=points.slice(0,from)
  for(let i=from;i<to;i++){
   const a=points[Math.max(i-1,from)],b=points[i],c=points[i+1],d=points[Math.min(i+2,to)]
   out.push(b)
   for(const t of [1/3,2/3])out.push(b.map((v,j)=>
    v+.5*t*(c[j]-a[j]+t*(2*a[j]-5*v+4*c[j]-d[j]+t*(3*(v-c[j])+d[j]-a[j])))))
  }
  return out.concat(points.slice(to))
 }
 const arc=curve([[7.56,-6.25,4.59],[8.13,-6.6,5.21],[8.75,-6.93,5.54],[9.4,-7.2,5.62],[10.08,-7.44,5.68],[10.78,-7.61,5.76],[11.5,-7.74,5.85],[12.24,-7.82,5.86],[12.98,-7.83,5.9],[13.72,-7.78,5.89],[14.45,-7.68,5.85],[15.16,-7.52,5.82],[15.86,-7.3,5.76],[16.52,-7.05,5.68],[17.16,-6.74,5.56],[17.76,-6.4,5.26],[18.33,-6.01,4.59]],0,16)
 let length=0
 const fraction=arc.map(([u,d],i)=>{
  if(i)length+=hypot(u-arc[i-1][0],d-arc[i-1][1])
  return length
 })
 for(let i=1;i<arc.length;i++){
  const a=arc[i-1],z=arc[i]
  function panel([u,d,h],top){return [u,top?h-.099:.697,d+.064]}
  const uv=(j,top)=>[fraction[j]/length,top?(arc[j][2]-.795)/5.12:.003]
  face(0xffffff,[panel(a,0),panel(z,0),panel(z,1),panel(a,1)],17,[uv(i-1,0),uv(i,0),uv(i,1),uv(i-1,1)])
  const rim=([u,d,h])=>[u,h+.025,d+.114]
  face(0xffdf90,[panel(a,1),panel(z,1),rim(z),rim(a)],57)
 }
 // パネルに対し約20〜34cm前に出る縁。PLATEAUの曲面の前端に沿わせる。
 const lip=curve([[6.569,-5.358,.034,4.663],[7.088,-5.739,.034,5.46],[7.54,-6.024,.034,5.89],[7.556,-6.036,4.589,5.9],[7.796,-6.173,4.925,6.04],[8.11,-6.35,5.202,6.2],[8.474,-6.525,5.394,6.29],[8.844,-6.7,5.499,6.39],[9.487,-6.946,5.636,6.511],[10.155,-7.147,5.729,6.604],[10.722,-7.282,5.784,6.66],[11.542,-7.422,5.843,6.722],[12.253,-7.479,5.878,6.761],[12.968,-7.497,5.897,6.78],[13.683,-7.452,5.878,6.757],[14.39,-7.367,5.854,6.71],[15.087,-7.225,5.819,6.639],[15.767,-7.043,5.768,6.557],[16.425,-6.818,5.678,6.46],[17.059,-6.544,5.549,6.354],[17.664,-6.235,5.264,6.241],[18.033,-6.017,4.987,6.13],[18.384,-5.79,4.588,5.94],[18.39,-5.786,.034,5.93],[18.778,-5.52,.034,5.573],[19.283,-5.121,.034,4.662]],3,22)
 for(let i=1;i<lip.length;i++){
  const a=lip[i-1],z=lip[i]
  const outer=([u,d,l,h],t)=>[u,t?7.49:h,d+(t?-1.31:0)]
  face(0xe2dfd9,[outer(a,0),outer(z,0),outer(z,1),outer(a,1)],21)
  const front=([u,d,l,h],k=0)=>[u,k?h+.018:l-.037,d+.046]
  face(0xffefc8,[front(a),front(z),front(z,1),front(a,1)],56)
  const outline=(q,k)=>[q[0],q[3]+k,q[1]+.055]
  face(0xdacfac,[outline(a,-.04),outline(z,-.04),outline(z,-.015),outline(a,-.015)],57)
  if(i>=4&&i<lip.length-3){
   const edge=(q,k)=>[q[0],q[2]+k,q[1]+.056]
   face(0xffedc5,[edge(a,.005),edge(z,.005),edge(z,.042),edge(a,.042)],57)
   const rear=([u,d,l])=>[u,l-.081,d-.356]
   face(0xffcd77,[front(a),front(z),rear(z),rear(a)],57)
  }
 }
 for(const [u,d]of [[7.55,-6.04],[18.38,-5.79]])beam([u,d-.23],[u,d+.05],.082,.06,4.54,0xffdf90,2)
}
// 前庭はa4203の2体の面をそのまま基準にする。見た目の細部は施工写真に合わせる。
// 位置・接地を保持しながら隣接する三角形の稜線を丸め、近景の間だけ元の面を休止。
function figures(ring){
 const g=ring.find(m=>m.userData.group===208)?.geometry
 if(g?.index?.count!==3656*3)return
 const P=g.attributes.position,I=g.index.array
 const spans=[[1434,2078,27.66,28.81,9.74,11.98,0xe3178c],[2550,3524,23.75,25.54,13.92,17.37,0xe44322]]
 const saved=[]
 for(const [from,to,l,r,a,b]of spans){
  for(let j=3*from;j<3*to;j++){
   const i=I[j],x=P.getX(i)-X,z=P.getZ(i)-Z,u=C*x-S*z,d=S*x+C*z
   if(u<l||u>r||d<a||d>b||P.getY(i)>2.39)return
  }
  saved.push(I.slice(from*3,to*3))
 }
 function toggle(show){
  for(const [j,[from,to]]of spans.entries()){
   if(show)for(let i=from*3;i<to*3;i+=3)I[i+2]=I[i+1]
   else I.set(saved[j],from*3)
   g.index.addUpdateRange(3*from,(to-from)*3)
  }
  g.index.needsUpdate=true
 }
 function draw(b){
  for(const [j,ids]of saved.entries()){
   const pts=[],around=[],tris=[],map=new Map()
   function add(i){
    const x=P.getX(i)-X,z=P.getZ(i)-Z,u=C*x-S*z,d=S*x+C*z
    const key=[u,P.getY(i),d].map(x=>Math.round(x*500)).join('/')
    if(!map.has(key)){
     map.set(key,pts.length);pts.push([u,P.getY(i)+.04,d]);around.push(new Set())
    }
    return map.get(key)
   }
   for(let k=0;k<ids.length;k+=3){
    const t=[add(ids[k]),add(ids[k+1]),add(ids[k+2])]
    for(const i of t)for(const j of t)if(i!==j)around[i].add(j)
    tris.push(t)
   }
   const corners=pts.map((p,i)=>{
    const near=around[i]
    if(p[1]<.097||!near.size)return p
    const q=[0,0,0]
    for(const n of near)for(let k=0;k<3;k++)q[k]+=pts[n][k]/near.size
    return mix(p,q,.16)
   })
   function middle(a,b){
    const m=mix(pts[a],pts[b],.5),c=[...around[a]].filter(i=>around[b].has(i))
    if(c.length!==2||m[1]<.095)return m
    return mix(m,mix(pts[c[0]],pts[c[1]],.5),.17)
   }
   for(const [a,z,c]of tris){
    const u=middle(a,z),v=middle(z,c),w=middle(c,a)
    for(const t of [[corners[a],u,w],[corners[z],v,u],[corners[c],w,v],[u,v,w]])b.face(spans[j][6],t,23)
   }
  }
 }
 return {toggle,draw}
}
function outsideQueue(b){
 const {face,beam,rod,disc}=b
 for(const path of lines){
  for(const [i,v]of path.entries()){
   const [x,d]=v
   if(!(path===lines[1]&&i===0)&&!shades.some(p=>x===p[0]&&d===p[1])){
    disc([x,.065,d],.162,0x928773,30,16)
    rod([x,.039,d],[x,.066,d],.17,.162,0x726854,30,12)
    rod([x,.065,d],[x,.982,d],.027,.025,0xb5b4a6,30,9)
    rod([x,.923,d],[x,1.015,d],.036,.037,0x48362e,30,9)
    disc([x,1.015,d],.036,0x34291f,30,10)
   }
   if(i)beam(path[i-1],v,.013,.924,.054,0x231f23,30)
  }
 }
 for(const [x,d]of shades){
  beam([x-.296,d],[x+.296,d],.535,.033,.053,0x4c4744,30)
  rod([x,.08,d],[x,2.68,d],.037,.032,0xbab4a5,30,10)
  const pt=(i,r,h)=>[x+r*cos(i*tau/32),h,d+r*sin(i*tau/32)]
  for(let i=0;i<32;i++){
   const pleat=j=>pt(j,.28+(j%2)*.086,1.01+.035*sin(j*2.19))
   face(i%2?0xeae8de:0xd2ccbf,[pleat(i),pleat(i+1),pt(i+1,.078,2.45),pt(i,.078,2.45)],30)
   face(0xfffdf8,[pt(i,.132,2.41),pt(i+1,.132,2.41),[x,2.64,d]],30)
  }
  disc([x,2.684,d],.041,0xd4d0c7,30,12)
 }
 // a8160の既存脚と上面を残す。Buchanの上空とES Globalの逆側から木の短冊の向きを照合。
 for(const [a,z,r]of benches){
  const n=Math.round((z-a)*r/.093)
  const p=(i,t)=>[17.2+(r+t)*cos(i),5.5+(r+t)*sin(i)]
  for(let i=0;i<n;i++){
   const j=a+(z-a)*(i+.5)/n
   beam(p(j,-.283),p(j,.283),(z-a)*r/n-.009,.868,.027,[0xbc8662,0xcea17c,0xc18d6b,0xab7656][i%4],59)
  }
 }
}
function court(b){
 // 前庭と舞台周囲。09–13秒の入口手前の黒い床は別仕上げ。
 const paving=[[.05,.14],[3,.14],[4.95,-4.3],[7,-6.02],[18.28,-5],[23.72,-2.35],[25.58,0],[33.51,0],[33,12.29],[25.5,21.83],[16,25.11],[9.7,24.38],[3.94,13.98]]
 const beds=[emuBed,kangarooBed],vertices=[paving,...beds].flat()
 const loop=line=>line.map(([u,d])=>new T.Vector2(u,d))
 for(const tri of T.ShapeUtils.triangulateShape(loop(paving),beds.map(loop))){
  b.face(0xe0c39c,tri.map(i=>point(vertices[i],.032)),19)
 }
 // 既存舗装の小口を閉じる。共通の植樹床が実測の縁まで届かない区間だけ、表土を同じ縁までつなぐ。
 for(const bed of beds)for(let i=0;i<bed.length;i++)b.wall(bed[i],bed[(i+1)%bed.length],0,.032,0x33281e,61)
 function soil(bed,from,to,inner){
  const edge=bed.slice(from*bedSteps,to*bedSteps+1)
  b.floor([...edge,...inner.reverse()],.012,0x443829,61)
 }
 soil(emuBed,0,7,[[24.7,8.15],[25.12,8.5],[25.5,8.7],[25.8,8.62],[25.97,8.17],[26.17,7.65],[26.53,7.59],[26.93,7.88]])
 soil(kangarooBed,3,8,[[19.35,11.85],[19.8,11.39],[20.36,11.68],[20.7,12.59]])
 soil(kangarooBed,9,11,[[22.77,14.14]])
 soil(kangarooBed,14,20,[[22.89,18.08],[22.22,18.23],[21.22,18.18],[20.72,18.55],[19.94,18.53]])
 b.floor(gate,.058,0x292634)
}

export function australiaVisit(meshes,light,renderer,mobile,ring){
 const base=meshes.find(m=>m.userData.label==='3-31-0')
 const arch=meshes.find(m=>m.name==='C15 軒下の二連器具')
 if(!base||!arch||meshes.australiaView)return
 const g=base.geometry,I=g.index.array,P=g.attributes.position
 if(I.length!==9725*3)return
 const cuts=[8989,8990,9213,9214,9357,9358]
 for(const i of cuts){
  const id=I[3*i],dx=P.getX(id)-X,dz=P.getZ(id)-Z,u=dx*C-dz*S
  if(Math.abs(u-(i<9300?3.84:24.975))>(i<9300?.69:.02))return
 }
 // 保持したままの建物には開口を残さない。子部材と同時に閉じる。
 const save=cuts.map(i=>I[i*3+2])
 function openings(show){
  cuts.forEach((i,j)=>{I[i*3+2]=show?I[i*3+1]:save[j]})
  g.index.needsUpdate=true
 }
 let shell,tickStage,rooms=false
 function make(parent,name,outside,kind,...steps){
  const b=builder(outside)
  for(const fn of steps)fn(b,mobile)
  const part=b.finish(surface(light,kind,mobile),name)
  if(outside)part.position.y=base.position.y
  attachDetail(parent,part)
  return part
 }
 meshes.australiaView=p=>{
  const x=p.x-X,z=p.z-Z,u=C*x-S*z,d=S*x+C*z
  const q=A*u-B*d,r=-B*u-A*d
  const close=q> -18&&q<48&&r> -47&&r<39&&p.y<48
  if(!close&&!shell)return
  if(close&&!shell){
   const animals=figures(ring)
   // 既設の立体文字の前面を転用。支柱、裏面、側面は元の形と色を維持。
   function letters(b){
    const faces=[]
    for(let j=6655;j<=8460;j++){
     const tri=[]
     for(let k=0;k<3;k++){
      const i=I[3*j+k],x=P.getX(i)-X,z=P.getZ(i)-Z,y=P.getY(i)
      const u=C*x-S*z,d=S*x+C*z
      if(u<25.33||u>31.91||y<12.09||y>13.59||d<.62||d>1.84)return
      tri.push([u,y,d+.009])
     }
     if(tri.every(v=>v[2]>1.745))faces.push(tri)
    }
    if(faces.length===328)for(const t of faces)b.face(0xffffff,t,32)
   }
   // 既存の曲面は局所座標で読み出す。3-31-0 が有効な近景に限り二連灯を入れ替える。
   function equipment(b){
    australiaStage(b,mobile,k=>[0,1,2].map(j=>{
     const i=I[3*k+j],x=P.getX(i)-X,z=P.getZ(i)-Z
     return [C*x-S*z,P.getY(i),S*x+C*z]
    }))
   }
   shell=make(arch,'舞台と軒裏・前庭',true,'stage',stage,equipment,court,canopy,outsideQueue,letters,...(animals?[animals.draw]:[]))
   tickStage=cueForecourt(shell,light)
   if(arch.userData.coarseEnd){
    arch.geometry.setDrawRange(arch.userData.coarseEnd,Infinity)
    shell.material.addEventListener('dispose',()=>arch.geometry.setDrawRange(0,Infinity))
   }
   if(animals){
    animals.toggle(true)
    shell.material.addEventListener('dispose',()=>animals.toggle(false))
   }
   shell.material.addEventListener('dispose',()=>releaseChildren(shell,renderer))
  }
  if(close)tickStage()
  const visit=close&&p.y<11&&r<27&&q> -6&&q<36&&d<(rooms?16:13)
  if(visit&&!rooms){
   make(shell,'前室とユーカリの森',false,'print',portals,land,panels)
   attachDetail(shell,doorGlass(light))
   make(shell,'空の回廊',false,'sky',skyCountry)
   make(shell,'海と退場回廊',false,'sea',seaCountry,returnHall)
   openings(true);rooms=true
  }
  if(!visit&&rooms){
   releaseChildren(shell,renderer);openings(false);rooms=false
  }
  if(!close){releaseChildren(arch,renderer);shell=null;tickStage=null}
 }
}
