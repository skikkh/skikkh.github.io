// 黒い事務棟（会場 X62〜94、Z-160〜-145）の西の壁いっぱいに張られた、森の木の絵の幕。
// 元の3Dでは、薄れた写真が壁に当たり灰色のにじみになっていた。
// 木の位置と太さは元の画像の正射影（同じ柄が2回くり返す）から読み、色は協会の360度実写361番（方位97）と元の画像の両方で確かめた。
// 下端は植え込みに隠れて見えず、高さ0.6mは推定。
import * as T from './lib/three.module.min.js'
const REPEAT=812,X0=12,X1=1571,Y0=-20,Y1=793 // 元の正射影の画素。横130画素/m、縦116画素/m
const green=[82,146,52],lime=[120,165,62],deep=[42,92,54],yellow=[204,184,66],blue=[62,150,224],navy=[42,48,82],ink=[34,36,56],plum=[96,76,118],pale=[214,212,232],teal=[62,146,160],tan=[206,170,88],black='rgb(20,22,28)'
// [色, [x,y,幅]…] の順に下から重ねる。xは紫の太い幹の左端からの画素。
const trunks=[
 [navy,[105,-30,46],[106,300,44],[100,520,62]],[ink,[570,-30,58],[590,200,62],[598,450,48]],[navy,[400,-30,70],[420,60,60]],
 [navy,[525,130,38],[530,330,46],[532,520,54]],[navy,[655,-30,40],[670,140,34],[690,400,40]],[navy,[735,-30,40],[748,200,40],[754,560,46]],
 [navy,[115,60,26],[168,190,46],[172,420,52],[176,735,80]],
 [plum,[222,-30,60],[222,60,54],[232,220,44],[242,392,44]],
 [green,[292,60,20],[296,250,28],[300,420,38],[306,640,50],[318,760,96]],
 [navy,[342,88,46],[348,240,52],[356,440,56],[374,680,78]],
 [green,[474,-30,24],[478,260,24],[480,560,34],[482,760,44]],
 [lime,[505,-30,20],[530,70,24],[556,250,24],[566,440,34]],
 [teal,[618,60,16],[640,250,20],[650,430,30],[655,560,44]],[teal,[690,-30,22],[694,200,24],[702,400,28],[706,520,52]],
 [teal,[748,70,38],[750,300,36],[752,450,44],[754,586,84]],
 [green,[786,370,34],[790,480,36],[794,600,42]],
 [yellow,[376,-30,24],[380,100,36],[392,280,42],[412,476,60]],
 [pale,[184,70,20],[188,200,28],[202,390,34],[222,584,54]]]
const strokes=[
 [green,16,[[120,92],[172,142]]],[tan,16,[[246,124],[330,202]]],[green,14,[[240,212],[290,256]]],[lime,18,[[306,-20],[352,60]]],
 [yellow,18,[[254,68],[318,50],[372,74]]],[yellow,15,[[302,4],[340,50]]],[yellow,14,[[396,118],[470,88],[546,62]]],
 [pale,17,[[132,-24],[182,78]]],[pale,17,[[228,-24],[188,80]]],[teal,16,[[694,116],[738,62],[790,16]]],[teal,12,[[640,250],[612,170]]]]
const patches=[
 [blue,64,50,24,100],[blue,66,190,20,130],[blue,124,215,30,100],[blue,142,60,26,60],[blue,258,205,28,136],[blue,412,84,42,80],[blue,420,180,44,150],[blue,505,130,34,130],[blue,446,-10,24,60],
 [blue,612,-10,30,150],[blue,616,260,18,110],[blue,664,-10,22,170],[blue,714,-10,26,110],[blue,776,120,28,180],[blue,590,60,20,60],[blue,268,40,20,70],
 [pale,55,150,26,36],[pale,104,166,46,42],[tan,76,364,16,36],[tan,134,360,14,50],[yellow,580,14,26,24],[tan,246,436,24,40],[tan,390,508,38,38],[tan,794,328,48,40],[teal,650,680,120,32]]
const css=(c,k=1)=>`rgb(${c.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join()})`
function paint(){
 const W=1536,H=800,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d')
 const kx=W/(X1-X0),ky=H/(Y1-Y0);g.setTransform(kx,0,0,ky,-X0*kx,-Y0*ky);g.lineJoin='round';g.lineCap='round'
 const sky=g.createLinearGradient(0,250,0,520);sky.addColorStop(0,css([44,60,78]));sky.addColorStop(1,css(deep));g.fillStyle=sky;g.fillRect(0,Y0,1600,Y1-Y0)
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 for(const left of [28-REPEAT,28,28+REPEAT,28+2*REPEAT]){
  // 下草の色の塊
  seed=7;for(let i=0;i<22;i++){g.fillStyle=css([deep,[52,112,58],[58,112,60],[34,70,60]][i%4],.8+.3*rnd());const x=left+(i*151)%REPEAT+rnd()*20,y=400+rnd()*200,w=26+rnd()*34;g.beginPath();g.moveTo(x-w*.4,y);g.lineTo(x+w*.35,y-14+rnd()*30);g.lineTo(x+w*.6,y+150);g.lineTo(x+w*.8,820);g.lineTo(x-w*.8,820);g.lineTo(x-w*.55,y+130);g.closePath();g.fill();g.strokeStyle=black;g.lineWidth=3;g.stroke()}
  // 倒れた幹
  g.beginPath();g.moveTo(left+622,590);g.lineTo(left+826,650);g.lineTo(left+822,696);g.lineTo(left+626,632);g.closePath();g.fillStyle=css(tan);g.fill();g.strokeStyle='rgb(150,70,44)';g.lineWidth=5;g.stroke()
  const blob=([col,x,y,w,h],i)=>{g.beginPath();g.moveTo(left+x+w*.3,y);g.quadraticCurveTo(left+x+w*1.05,y+h*.04,left+x+w,y+h*.45);g.quadraticCurveTo(left+x+w*.98,y+h*.95,left+x+w*.55,y+h);g.quadraticCurveTo(left+x-w*.06,y+h*.92,left+x,y+h*.5);g.quadraticCurveTo(left+x-w*.02,y+h*.08,left+x+w*.3,y);g.fillStyle=css(col,.94+.1*((i*37%10)/10));g.fill();g.strokeStyle=black;g.lineWidth=4;g.stroke()}
  patches.filter(p=>p[0]===blue).forEach(blob)
  const trunk=([col,...q])=>{
   // 手描きの幹。縁を少しずつ揺らす
   const L=[],R=[];for(let i=0;i<q.length-1;i++){const [x,y,w]=q[i],[X,Y,Z]=q[i+1],n=Math.max(1,Math.round((Y-y)/70));for(let k=0;k<n+(i===q.length-2?1:0);k++){const t=k/n,c=left+x+(X-x)*t,h=(w+(Z-w)*t)/2,v=y+(Y-y)*t;L.push([c-h+(rnd()-.5)*7,v]);R.unshift([c+h+(rnd()-.5)*7,v])}}
   const p=new Path2D(),line=a=>{for(let i=1;i<a.length-1;i++)p.quadraticCurveTo(a[i][0],a[i][1],(a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2);p.lineTo(...a.at(-1))}
   p.moveTo(...L[0]);line(L);p.quadraticCurveTo((L.at(-1)[0]+R[0][0])/2,L.at(-1)[1]+9,...R[0]);line(R);p.closePath();g.fillStyle=css(col);g.fill(p)
   g.save();g.clip(p);g.globalAlpha=.13;for(let i=0;i<9;i++){const [x,y]=q[i%q.length];g.strokeStyle=i%2?'#fff':'#000';g.lineWidth=3+rnd()*4;g.beginPath();g.moveTo(left+x-20+rnd()*40,y-60);g.lineTo(left+x-20+rnd()*40,y+170);g.stroke()}g.restore();g.strokeStyle=black;g.lineWidth=5;g.stroke(p)}
  const stroke=([col,w,q])=>{for(const [s,l]of [[black,w+7],[css(col),w]]){g.strokeStyle=s;g.lineWidth=l;g.beginPath();g.moveTo(left+q[0][0],q[0][1]);for(const p of q.slice(1))g.lineTo(left+p[0],p[1]);g.stroke()}}
  trunks.slice(0,-2).forEach(trunk);strokes.filter(s=>s[0]!==yellow&&s[0]!==pale).forEach(stroke)
  patches.filter(p=>p[0]!==blue).forEach(blob)
  strokes.filter(s=>s[0]===yellow).forEach(stroke);trunk(trunks.at(-2));strokes.filter(s=>s[0]===pale).forEach(stroke);trunk(trunks.at(-1))
 }
 for(const left of [28,28+REPEAT,28-REPEAT,28+2*REPEAT]){ // くり返しの境に立つ紫の太い幹
  g.beginPath();g.moveTo(left-8,-30);g.quadraticCurveTo(left+4,250,left+20,560);g.lineTo(left-2,745);g.lineTo(left+82,745);g.lineTo(left+70,560);g.quadraticCurveTo(left+62,250,left+66,-30);g.closePath();g.fillStyle=css(plum,1.02);g.fill();g.strokeStyle=black;g.lineWidth=5;g.stroke()}
 const t=new T.CanvasTexture(c);t.anisotropy=8;return t
}
export function treeMural(scene,light){
 const N=[-.99592,-.0902],D=-48.325,z0=-159.56,z1=-147.56,x=z=>(D-N[1]*z)/N[0]
 const yT=7.44+20/116,yB=.60,vB=1-(7.44-yB)*116/(Y1-Y0)-20/(Y1-Y0)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x(z0),yB,z0,x(z1),yB,z1,x(z1),yT,z1,x(z0),yT,z0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,2,3].flatMap(()=>[N[0],0,N[1]]),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,vB,1,vB,1,1,0,1],2));g.setIndex([0,1,2,0,2,3])
 const m=light.material(10,paint(),[1,1,1]);m.side=T.DoubleSide
 const o=new T.Mesh(g,m);o.name='黒い事務棟・西の壁の森の絵';o.castShadow=o.receiveShadow=true;scene.add(o)
}
