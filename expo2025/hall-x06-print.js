// X06 館内の版面。写真は貼らず、判読できた文言と図柄の配置だけを線と面で描き起こす。
import * as T from './lib/three.module.min.js'
const pi=Math.PI
const random=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const sans='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',round='"Futura","Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif'

function sheet(size,mobile){
 const k=mobile?.5:1,c=document.createElement('canvas')
 c.width=c.height=size*k
 const g=c.getContext('2d'),rect={}
 g.scale(k,k)
 return {rect,g,
  tile(name,x,y,w,h,bg,draw){
   g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
   if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}
   draw(g,w,h);g.restore()
   rect[name]=[(x+1)/size,1-(y+h-1)/size,(x+w-1)/size,1-(y+1)/size]
  },
  finish(){
   const t=new T.CanvasTexture(c)
   t.anisotropy=mobile?4:8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
   t.onUpdate=()=>{t.onUpdate=null;c.width=c.height=1}
   return t
  }}
}
const line=(g,color,w,...points)=>{
 g.strokeStyle=color;g.lineWidth=w;g.beginPath()
 points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()
}
const blob=(g,color,x,y,w,h,turn=0)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,turn,0,2*pi);g.fill()}
const shape=(g,color,d,x=0,y=0,s=1,turn=0,flip=1,stroke=0)=>{
 g.save();g.translate(x,y);g.rotate(turn);g.scale(s*flip,s)
 const p=new Path2D(d)
 if(stroke){g.strokeStyle=color;g.lineWidth=stroke/s;g.lineJoin=g.lineCap='round';g.stroke(p)}else{g.fillStyle=color;g.fill(p)}
 g.restore()
}
// 生物多様性超シナプス。公式の展示画面で読めた種名と見分け方。
// [和名,形,主色,副色,見分け方…]
const species=[
 ['ナミアゲハ','蝶','#e9e6d6','#20222a','翅の根本が黒く','塗りつぶされていない'],
 ['キアゲハ','蝶','#e8d06a','#23242a','翅の根元は','黒く塗りつぶされる'],
 ['ドバト（カワラバト）','鳩','#75808f','#4a5562','嘴の根元に','白いこぶがある'],
 ['キジバト','鳩','#c1a592','#7d6a5d','首に縞模様がある','翼に鱗模様がある'],
 ['ツユクサ','青花','#5c74cf','#5f9b3c','葉は細長く先が尖る','内花被片は上２枚が青色'],
 ['マルバツユクサ','青花','#6d80cc','#86ac3f','葉は卵形から楕円形で先は尖らない'],
 ['シマツユクサ','青花','#6f8fd8','#4e9440','内花被片は全て青色'],
 ['ムラサキシジミ','蝶','#3049b7','#17181f','突起がでない'],
 ['ムラサキツバメ','蝶','#7a5aa8','#4a2d24','後翅に突起がある'],
 ['モンシロチョウ','蝶','#dfe9e6','#8e9c98'],
 ['スジグロシロチョウ','蝶','#e8e6cf','#5a5c4a'],
 ['ヤマトスジグロシロチョウ','蝶','#eceadb','#8b8c7c'],
 ['クロメンガタスズメ','蛾','#6b4c2c','#c49a3e'],
 ['メンガタスズメ','蛾','#4b3e3c','#c5a244'],
 ['ヤニサシガメ','虫','#2b2522','#6d5135'],
 ['ナミテントウ（幼虫）','虫','#3b3833','#cf7b2c'],
 ['クリサキテントウ（幼虫）','虫','#434540','#c7852f'],
 ['フタリシズカ','葉','#75a95b','#e8eedd'],
 ['ヒトリシズカ','葉','#6f9f45','#f2f3e8'],
 ['キビヒトリシズカ','葉','#8fb84a','#eef2e4'],
 ['ニュウナイスズメ（雄）','雀','#8c5a3d','#d9c7b3'],
 ['ホタルブクロ','鐘','#eef0ea','#6f9b4d'],
 ['ヤマホタルブクロ','鐘','#c9a0cc','#74a050'],
 ['ハルジオン','菊','#e7c6df','#e6b72f'],
 ['ヒメジョオン','菊','#f4f4ee','#e9bd36'],
 ['ヤマボウシ','十字','#eceadb','#d6476d'],
 ['アメリカヤマボウシ','十字','#f1efe6','#c62f3e'],
 ['トウネズミモチ','実','#3c4657','#7d9a48'],
 ['チチブ','魚','#6b5c40','#4a3f2e'],
 ['ヌマチチブ','魚','#6f6348','#4c4232'],
 ['ヤマタニシ','貝','#6a4a3c','#3b2a24'],
 ['アツブタガイ','貝','#8d6440','#56402c'],
 ['モリアオガエル','蛙','#5e7a3a','#39492a'],
 ['シュレーゲルアオガエル','蛙','#7fa444','#b9b94c'],
 ['イワツバメ','雀','#2c333d','#e2e4e2'],
 ['コマツヨイグサ','菊','#efe88c','#9cc4a0'],
 ['マツヨイグサ','菊','#efcf45','#7c9150']
]
function specimen(g,kind,c,d,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s)
 if(kind==='蝶'){
  for(const f of [-1,1]){
   shape(g,d,'M2,-4C16,-40 48,-44 54,-32C54,-14 34,2 6,6Z',0,0,1,0,f)
   shape(g,d,'M3,3C26,4 38,18 30,34C26,36 24,50 18,42C10,34 5,22 3,8Z',0,0,1,0,f)
   shape(g,c,'M7,-5C20,-32 42,-37 48,-30C47,-15 30,-2 9,3Z',0,0,1,0,f)
   shape(g,c,'M6,6C22,7 32,18 26,29C19,32 11,25 6,12Z',0,0,1,0,f)
   for(let i=0;i<4;i++)line(g,d,1.6,[5*f,-3],[(44-i*8)*f,-32+i*10])
  }
  blob(g,d,0,4,2.6,17);line(g,d,1,[0,-12],[-9,-29]);line(g,d,1,[0,-12],[9,-29])
 }else if(kind==='蛾'){
  for(const f of [-1,1]){shape(g,c,'M2,-22C20,-26 46,16 40,30C26,34 10,16 3,2Z',0,0,1,0,f);line(g,'#92785a',2,[8*f,-12],[33*f,22])}
  blob(g,'#3c2f24',0,0,8,24);for(let i=0;i<5;i++)line(g,d,2.4,[-6,i*5-2],[6,i*5-2])
  blob(g,d,0,-16,5,5)
 }else if(kind==='鳩'){
  shape(g,c,'M-46,34L-14,6C-8,-18 6,-26 14,-42C20,-52 34,-50 34,-39L43,-34L33,-32C36,-8 26,20 2,24Z')
  shape(g,d,'M-41,31L-13,6C0,-10 16,-8 18,2C12,20 -12,22 -41,31Z')
  for(let i=0;i<4;i++)line(g,'#d8cbbd',1.5,[-28+i*9,20-i*3],[-19+i*9,9-i*3])
  blob(g,'#d3652f',27,-42,2.3,2.3);line(g,'#b8443f',2.4,[4,22],[6,37],[14,38]);line(g,'#b8443f',2.4,[12,20],[16,35],[24,36])
 }else if(kind==='雀'){
  shape(g,c,'M-44,20L-14,4C-6,-22 10,-32 22,-30C33,-28 36,-18 42,-15L32,-11C30,12 12,22 -10,18Z')
  shape(g,d,'M8,-6C20,-14 30,-10 31,-6C28,10 14,18 0,15Z');blob(g,'#141414',26,-21,2,2)
  line(g,'#6f5846',2,[2,18],[2,30]);line(g,'#6d5b48',4,[-36,32],[36,27])
 }else if(kind==='青花'){
  shape(g,d,'M-4,8C-38,-24 -56,-26 -60,-24C-50,6 -26,20 -4,12Z');shape(g,d,'M2,8C32,-10 56,20 60,38C32,42 12,28 2,12Z')
  shape(g,d,'M-2,10C-10,30 -24,42 -30,44C-14,48 0,36 4,14Z')
  for(const f of [-1,1])blob(g,c,11*f,-13,11,14,f*.4)
  blob(g,'#f0eed9',0,2,5,6);for(let i=-1;i<2;i++)line(g,'#eed24c',1.6,[0,0],[i*6,-10])
 }else if(kind==='葉'){
  for(const a of [-.8,.8,2.35,3.95]){shape(g,c,'M0,0C8,-24 26,-36 46,-42C46,-20 30,2 0,0Z',0,8,1.05,a);line(g,'#b4cf9a',1,[0,8],[Math.cos(a-.74)*46,8+Math.sin(a-.74)*46])}
  for(let i=0;i<16;i++)line(g,d,1.8,[0,-8-i*1.9],[(i%2?1:-1)*(9+i%5),-15-i*1.9])
 }else if(kind==='鐘'){
  line(g,d,2.4,[-6,-42],[10,-32],[14,-18]);shape(g,d,'M4,-36C-22,-48 -38,-34 -42,-26C-22,-22 -6,-26 4,-32Z')
  shape(g,c,'M4,-20C18,-24 28,-18 28,-6L34,36L25,30L18,39L11,31L3,38L-1,30Z');for(let i=0;i<4;i++)line(g,'#cfc3cf',1,[8+i*5,-14],[4+i*8,28])
 }else if(kind==='菊'){
  line(g,d==='#9cc4a0'?d:'#7d9a5a',2.4,[4,6],[-18,44])
  for(const [u,v,r] of [[0,0,22],[-27,-20,14],[25,-24,15]]){
   for(let i=0;i<22;i++){const t=i*2*pi/22;line(g,c,r*.13,[u+Math.cos(t)*r*.3,v+Math.sin(t)*r*.3],[u+Math.cos(t)*r,v+Math.sin(t)*r])}
   blob(g,'#e6bb35',u,v,r*.34,r*.34)
  }
 }else if(kind==='十字'){
  shape(g,'#6f9450','M0,4C-34,2 -52,22 -54,34C-28,40 -8,26 0,8Z')
  for(let i=0;i<4;i++)shape(g,c,'M0,0C-14,-10 -13,-28 0,-36C13,-28 14,-10 0,0Z',0,-8,1,i*pi/2+.4)
  blob(g,'#9fae5e',0,-8,5,5);blob(g,d,36,24,13,13);for(let i=0;i<9;i++)blob(g,'#e77a92',29+i%3*7,17+Math.floor(i/3)*7,1.4,1.4)
 }else if(kind==='実'){
  for(let i=0;i<7;i++)blob(g,d,Math.cos(i*.9)*36,Math.sin(i*.9)*24,17,8,i*.9)
  const r=random(83);for(let i=0;i<42;i++)blob(g,i%3?c:'#59667d',(r()-.5)*46,(r()-.5)*48,3.6,3.6)
 }else if(kind==='魚'){
  shape(g,c,'M-48,0C-34,-15 8,-16 30,-3L46,-10L44,11L30,4C6,15 -32,13 -48,0Z');shape(g,d,'M-22,-10C-12,-23 6,-22 10,-10Z');shape(g,d,'M14,-8C20,-17 28,-14 30,-5Z')
  blob(g,'#eee',-37,-4,2.6,2.6);blob(g,'#161616',-37,-4,1.4,1.4);for(let i=0;i<6;i++)blob(g,d,-22+i*9,1,3,4)
 }else if(kind==='貝'){
  blob(g,c,4,4,27,22);blob(g,d,4,4,18,14);blob(g,c,0,0,11,9);blob(g,d,-2,-1,5,4);blob(g,'#c7a37c',-22,11,9,13)
 }else if(kind==='蛙'){
  shape(g,c,'M-34,14C-30,-6 -10,-20 14,-20C32,-20 40,-8 34,2C24,14 -8,22 -34,14Z');blob(g,c,-22,12,17,9,-.4)
  line(g,c,6,[-26,16],[-44,22],[-34,28]);line(g,c,5,[20,6],[27,24],[36,25]);blob(g,'#d9b83c',22,-15,5,5);blob(g,'#141414',22,-15,2.4,2.4)
  for(let i=0;i<9;i++)blob(g,d,-24+i*5,-2+(i%3)*5,2,2)
 }else{
  blob(g,c,0,0,8,24);for(let i=0;i<3;i++)for(const f of [-1,1])line(g,c,2.6,[f*5,-9+i*8],[f*20,-17+i*13],[f*25,-6+i*15])
  blob(g,c,0,-25,6,6);for(let i=0;i<4;i++)blob(g,d,i%2?3:-3,-9+i*7,2.4,2.4);line(g,c,1.2,[0,-28],[-9,-43]);line(g,c,1.2,[0,-28],[9,-43])
 }
 g.restore()
}
function network(g,w,h,seed,count,text=true,size=1){
 const r=random(seed)
 for(let i=0;i<64;i++){
  g.strokeStyle=i%3?'#a9aaa8':'#8a8b89';g.lineWidth=1.1;g.beginPath()
  let x=(i%2?r()*w:-20),y=i%2?h+20:r()*h
  g.moveTo(x,y)
  for(let j=0;j<4;j++){const u=x+(r()-.24)*w*.4,v=y-(r()-.2)*h*.42;g.bezierCurveTo(x+(r()-.5)*150,y-r()*190,u-(r()-.5)*170,v+r()*140,u,v);x=u;y=v}
  g.stroke()
 }
 // 実物は大小の標本がすき間なく散らばる。大きい順に、重ならない所へ置く。似た形は近くに集まる。
 const placed=[],kinds=[...new Set(species.map(o=>o[1]))],cells=Array.from({length:kinds.length*3},(_,i)=>i),home=Object.fromEntries(kinds.map(k=>[k,[0,0,0].map(()=>{const [i]=cells.splice(Math.floor(r()*cells.length),1),n=Math.ceil(Math.sqrt(kinds.length*3));return [(i%n+r())/n*w,(Math.floor(i/n)+r())/Math.ceil(kinds.length*3/n)*h]})])),unit=Math.sqrt(w*h/count)/118*size
 for(let i=0;i<count;i++){
  const o=species[(i*7+seed)%species.length],named=text&&i<species.length*2,s=unit*(named?1.02-.3*(i/(species.length*2)):.44+.4*r()),R=named?62*s:46*s
  let best=null,score=1e9
  for(let k=0;k<34;k++){
   const x=R*.8+r()*(w-1.6*R),y=R*.8+r()*(h-1.6*R);let gap=1e9,near=1e9
   for(const q of placed){const u=x-q[0],v=y-q[1],d=Math.sqrt(u*u+v*v)-R-q[2];if(d<gap)gap=d}
   for(const q of home[o[1]])near=Math.min(near,Math.hypot(x-q[0],y-q[1]))
   // 近い仲間を好むが、広い空きがあればそちらを埋める。
   const e=gap<0?1e6-gap:near-Math.min(gap,900)*(i<species.length?.35:1.5)
   if(e<score){score=e;best=[x,y,R,gap]}
  }
  if(best[3]<-R*.3&&i>species.length)continue
  placed.push(best);const [x,y]=best
  g.save();g.translate(x,y-(named?6*s:0));g.rotate((r()-.5)*.5);g.scale(r()<.5&&!named?-1:1,1);specimen(g,o[1],o[2],o[3],0,0,s*.86);g.restore()
  if(!named)continue
  const f=Math.max(8,10.6*s);g.font=`500 ${f}px ${sans}`
  const m=g.measureText(o[0]).width+f*1.1,bx=Math.max(3,Math.min(w-m-4,x-m*.5)),by=y+36*s
  g.fillStyle='#262626';g.fillRect(bx+2,by+2,m,f*1.7);g.fillStyle='#fff';g.fillRect(bx,by,m,f*1.7);g.strokeStyle='#262626';g.lineWidth=1;g.strokeRect(bx,by,m,f*1.7)
  g.fillStyle='#222';g.fillText(o[0],bx+f*.5,by+f*1.22)
  if(o[4]&&i<species.length){
   g.font=`${f*.68}px ${sans}`
   for(let k=4;k<o.length;k++)g.fillText(o[k],bx,y-50*s+(k-4)*f*.86)
   line(g,'#333',.9,[bx+f*3.5,y-52*s+(o.length-4)*f*.8],[x,y-26*s])
  }
 }
}
function synapseSheet(mobile){
 const s=sheet(2048,mobile)
 s.tile('西壁',0,0,1016,1004,'#f6f6f4',(g,w,h)=>network(g,w,h,5,250))
 s.tile('東壁',1030,0,1016,1004,'#f6f6f4',(g,w,h)=>network(g,w,h,17,250))
 s.tile('天井',0,1018,820,1020,'#f4f4f2',(g,w,h)=>network(g,w,h,31,150,false,1.25))
 // 床の生物分類図。円環の外周から枝分かれした線が壁と天井の線に続く。
 s.tile('床',830,1018,820,1020,'#dfe0de',(g,w,h)=>{
  const r=random(9),cx=w/2,cy=h/2
  for(let i=0;i<46;i++){
   const t=i/46*2*pi,R=350;g.strokeStyle='#9a9b99';g.lineWidth=1.3;g.beginPath();g.moveTo(cx+R*Math.cos(t),cy+R*Math.sin(t))
   g.bezierCurveTo(cx+440*Math.cos(t+.25),cy+440*Math.sin(t+.25),cx+(i%2?460:380)*Math.sign(Math.cos(t)),cy+520*Math.sin(t),cx+(200+r()*200)*Math.sign(Math.cos(t)),cy+540*Math.sign(Math.sin(t)));g.stroke()
  }
  const branch=(a,b,q,depth)=>{
   const m=(a+b)/2,Rq=[0,96,168,226,272,318][depth],Rn=[0,96,168,226,272,318][depth+1]
   if(depth===5||b-a<.012)return
   const n=depth===0?12:depth<3?3:2
   for(let i=0;i<n;i++){
    const u=a+(b-a)*(i+.5)/n;g.strokeStyle='#7d7e7c';g.lineWidth=[2.2,1.7,1.2,.9,.7][depth];g.beginPath()
    g.moveTo(cx+q*Math.cos(depth?m:u),cy+q*Math.sin(depth?m:u));g.quadraticCurveTo(cx+(Rq+Rn)*.5*Math.cos(depth?m:u),cy+(Rq+Rn)*.5*Math.sin(depth?m:u),cx+Rn*Math.cos(u),cy+Rn*Math.sin(u));g.stroke()
    branch(a+(b-a)*i/n,a+(b-a)*(i+1)/n,Rn,depth+1)
   }
  }
  branch(0,2*pi,0,0)
  g.strokeStyle='#8b8c8a';g.lineWidth=1;for(const R of [322,350]){g.beginPath();g.arc(cx,cy,R,0,2*pi);g.stroke()}
  for(let i=0;i<432;i++){const t=i/432*2*pi,l=9+r()*15;line(g,'#6f706e',1.1,[cx+325*Math.cos(t),cy+325*Math.sin(t)],[cx+(325+l)*Math.cos(t),cy+(325+l)*Math.sin(t)])}
 })
 // フィールドワーカーの映像面。落葉した斜面を登る背中と青い林。
 s.tile('映像',1662,1018,384,660,'#122332',(g,w,h)=>{
  const r=random(41),sky=g.createLinearGradient(0,0,0,h*.5);sky.addColorStop(0,'#7fa3bb');sky.addColorStop(1,'#29475c');g.fillStyle=sky;g.fillRect(0,0,w,h*.5)
  for(let i=0;i<64;i++){const x=r()*w,y=h*(.3+.17*r()),k=r();line(g,`rgb(${30+k*120},${62+k*118},${88+k*112})`,1.5+r()*8*(y/h),[x,y+30],[x+(r()-.5)*24,-10]);line(g,'#26404f',1.5,[x,y*.5],[x+(r()-.5)*90,y*.5-70])}
  const f=g.createLinearGradient(0,h*.42,0,h);f.addColorStop(0,'#284456');f.addColorStop(1,'#0b1720');g.fillStyle=f;g.beginPath();g.moveTo(0,h*.5);g.lineTo(w,h*.38);g.lineTo(w,h);g.lineTo(0,h);g.fill()
  for(let i=0;i<2600;i++){const y=h*.42+r()*h*.58,k=(y/h-.4),q=r()**2;blob(g,`rgba(${22+q*150},${42+q*150},${60+q*150},.8)`,r()*w,y,1.6+k*7,.8+k*3,r()*3)}
  blob(g,'#101c26',w*.53,h*.525,20,30);blob(g,'#dfe6e4',w*.52,h*.468,12,11);blob(g,'#1d2c33',w*.46,h*.525,16,21);line(g,'#0e1a22',11,[w*.52,h*.56],[w*.54,h*.62]);line(g,'#0e1a22',11,[w*.5,h*.56],[w*.47,h*.61])
 })
 return s
}
const whale='M-90,8C-70,-30 -10,-44 40,-22C66,-12 82,-20 104,-38C102,-22 98,-14 112,-4C94,-6 80,2 66,8C30,30 -44,40 -90,8ZM-84,10C-50,22 -20,20 10,14M-60,18C-40,32 -10,34 14,24M-20,14C-14,40 -36,58 -52,62C-46,44 -42,30 -38,18'
const bison='M-62,16C-66,-14 -44,-34 -20,-34C0,-34 30,-24 52,-18C64,-14 66,0 60,18L58,42L50,42L46,18C24,24 0,22 -16,18L-22,44L-30,44L-32,18L-46,24C-58,28 -62,24 -62,16ZM-52,-20C-62,-30 -62,-40 -54,-46M-48,2L-46,3'
const deer='M-40,10C-20,-8 20,-8 44,-2L54,-30L62,-34L70,-26L62,-18L54,8C48,16 44,16 40,42L36,42L34,16C10,20 -16,18 -28,14L-36,42L-40,42ZM56,-34C46,-50 40,-60 42,-74M56,-34C62,-50 72,-58 72,-72M46,-54L34,-58M66,-52L78,-56'
const bird='M-50,-10C-30,-34 -10,-20 0,-2C14,-26 42,-34 62,-20C40,-14 24,2 8,14C2,30 -8,36 -18,34C-10,24 -10,12 -14,8C-26,0 -36,-6 -50,-10Z'
const hand='M-14,36L-18,2C-30,-6 -38,-18 -34,-22C-26,-20 -20,-12 -14,-10L-20,-42C-18,-48 -12,-46 -11,-42L-4,-14L-4,-50C-2,-56 5,-54 5,-50L6,-14L14,-44C17,-49 23,-46 22,-41L16,-10L28,-28C32,-31 36,-27 34,-23L20,6L16,36Z'
const figure='M-6,-62C4,-70 16,-62 12,-50C10,-44 6,-42 4,-40C20,-34 40,-44 58,-62L62,-56C46,-32 28,-20 16,-16C20,4 14,22 8,38C-2,58 -14,72 -34,82L-38,76C-20,64 -12,48 -12,34C-22,10 -18,-12 -10,-26C-28,-32 -44,-46 -54,-66L-48,-70C-34,-52 -20,-44 -6,-42Z'
const turtle='M-34,8C-30,-20 14,-26 32,-2L46,-6C54,-6 54,6 44,8L30,10C24,18 26,26 18,28L8,16L-14,18L-24,30L-30,24ZM-20,-2L-6,-12L10,-10L18,4L0,12Z'
function lifeGlobe(g,c,s,colors){
 // いのち球の意匠の配置。人、花、鳥、獣、鯨、星形の生物を円の中に収める。
 const [ground,main,accent,deep]=colors
 g.save();g.translate(c,c)
 if(ground){const p=g.createRadialGradient(0,0,s*.2,0,0,s);p.addColorStop(0,deep);p.addColorStop(1,ground);g.fillStyle=p;g.beginPath();g.arc(0,0,s,0,2*pi);g.fill()}
 g.beginPath();g.arc(0,0,s,0,2*pi);g.clip()
 const r=random(23)
 for(let i=0;i<70;i++){const a=r()*2*pi,q=s*Math.sqrt(r());shape(g,i%3?accent:main,'M0,0C6,-10 5,-22 0,-28C-5,-22 -6,-10 0,0Z',q*Math.cos(a),q*Math.sin(a),s/120,r()*6,1,ground?0:s/90)}
 shape(g,main,figure,-s*.3,-s*.1,s/125);for(let i=0;i<5;i++)shape(g,main,'M0,0C20,-16 40,4 64,-14C44,14 22,-4 0,4Z',-s*.26,-s*.6+i*s*.035,s/130,.12*i)
 for(let i=0;i<14;i++)shape(g,main,'M0,-7C5,-18 4,-28 0,-34C-4,-28 -5,-18 0,-7Z',s*.08,s*.22,s/140,i*2*pi/14);blob(g,main,s*.08,s*.22,s*.055,s*.055)
 shape(g,main,bird,s*.36,-s*.42,s/110,.35);shape(g,main,deer,s*.5,s*.02,s/170,1.2);shape(g,main,whale,s*.3,s*.6,s/175,-.35);shape(g,main,turtle,-s*.02,s*.74,s/170);shape(g,main,deer,-s*.68,s*.22,s/190,-.6)
 for(let i=0;i<12;i++)line(g,main,s*.02,[0,s*.55],[Math.cos(i*pi/6)*s*.12,s*.55+Math.sin(i*pi/6)*s*.12])
 g.restore()
 g.strokeStyle=main;g.lineWidth=s*.035;g.beginPath();g.arc(c,c,s*.985,0,2*pi);g.stroke()
}
function mask(g,x,y,k){
 // ANIMA!の映像で確かめられる面。緑の鳥面、赤い角、橙の冠羽、水色と黄の丸面など。
 const o=[['#35c85c','#0b3a24','#d9462f'],['#d83a2a','#f1ede2','#f0b730'],['#ef7a2b','#f7e9cf','#2c7f86'],['#38b6d8','#f3cf39','#1f3a77'],['#b5cf38','#5a2a24','#f0f0e4'],['#e95d6f','#fff3ea','#3a2a4d'],['#8fd6c8','#24383d','#e7762e'],['#f3efe6','#c7352d','#232323']][k]
 g.save();g.translate(x,y)
 if(k%4===0)for(let i=-4;i<5;i++)shape(g,o[0],'M0,0C9,-14 8,-34 0,-44C-8,-34 -9,-14 0,0Z',i*9,-28,1,i*.24)
 if(k===1||k===5)for(const f of [-1,1])shape(g,o[2],'M20,-34C38,-44 44,-62 36,-78C62,-62 58,-34 38,-22Z',0,0,1,0,f)
 if(k===2||k===6)for(let i=0;i<26;i++)shape(g,i%2?o[0]:o[2],'M0,0C10,-8 12,-26 0,-34C-12,-26 -10,-8 0,0Z',Math.cos(i*.25+3.0)*48,Math.sin(i*.25+3.0)*46,.8,i*.25-1.7)
 blob(g,o[0],0,4,52,57);blob(g,o[1],0,14,38,40)
 for(const f of [-1,1]){blob(g,'#0d0d10',f*20,0,14,17);blob(g,'#fff',f*20,0,8,9);blob(g,'#111',f*20,1,4.5,5.5);blob(g,o[2],f*37,24,7,7)}
 if(k===3||k===7){blob(g,o[2],0,40,17,8);for(let i=-2;i<3;i++)g.fillStyle='#fff',g.fillRect(i*6-2,35,4,6)}
 else shape(g,o[2],'M-13,18L13,18L0,46Z')
 g.restore()
}
function exhibitSheet(mobile){
 const s=sheet(2048,mobile)
 s.tile('創造の源',0,0,700,282,'#141312',(g,w)=>{
  g.fillStyle='#f7f6f2';g.textAlign='center';g.font=`600 104px ${sans}`;g.fillText('創造の源',w/2,142);g.font=`500 59px ${round}`;g.fillText('Source of Creation',w/2,228)
 })
 // 原画の版面。構図と色の配置まで。手書きの本文は読めた範囲がなく、行の密度のみを残す。
 const scribble=(g,x,y,w,n,color,seed=3)=>{const r=random(seed);for(let i=0;i<n;i++){let u=x;while(u<x+w*(i===n-1?.6:1)){const l=5+r()*7;line(g,color,1.6,[u,y+i*13],[u+l*.5,y+i*13-6*r()],[u+l,y+i*13+3*r()]);u+=l+4}}}
 s.tile('原画1',706,0,330,470,'#fdfdfb',(g,w,h)=>{
  const a=g.createLinearGradient(0,0,0,220);a.addColorStop(0,'#163e86');a.addColorStop(.7,'#4c8fca');a.addColorStop(1,'#0e2a5a');g.fillStyle=a;g.fillRect(0,0,w,222)
  for(let i=0;i<20;i++){g.save();g.translate(156,44);g.rotate(i*.314);g.fillStyle='rgba(255,250,215,.28)';g.beginPath();g.moveTo(0,0);g.lineTo(280,-9);g.lineTo(280,9);g.fill();g.restore()}
  blob(g,'#fffbe0',156,44,24,20);for(let i=0;i<12;i++)blob(g,'rgba(240,246,255,.7)',i*30,178+(i%3)*9,28,10);line(g,'#fff',3,[150,95],[164,100],[180,94]);line(g,'#fff',3,[130,196],[158,188],[190,197])
  blob(g,'#2a5da0',150,278,126,48);blob(g,'#fff7b8',156,266,34,17);shape(g,'#1b2f1c',bird,150,274,.26)
  blob(g,'#2f6b96',165,390,132,64);blob(g,'#ffef9a',146,360,52,24);shape(g,'#15181c',bird,176,396,1.15,-.5);scribble(g,238,24,80,8,'#fff',5);scribble(g,8,340,38,9,'#50555c',7);scribble(g,284,256,40,14,'#50555c',9)
 })
 s.tile('原画2',1042,0,330,470,'#07070c',(g,w,h)=>{
  const r=random(77);g.globalCompositeOperation='lighter'
  for(let i=0;i<2600;i++){const t=r(),x=150+58*Math.sin(t*2.6+.3)+(r()-.5)*44*Math.sin(t*3),y=40+290*t;blob(g,r()>.35?'rgba(70,230,216,.42)':'rgba(230,120,220,.36)',x,y,2,2)}
  for(let i=0;i<46;i++)shape(g,['#d63fb6','#3fd7c2','#e3713a','#c7cf44'][i%4],i%3?bird:deer,r()*w,r()*330,.14+.1*r(),r()*6,1,1.4)
  g.globalCompositeOperation='source-over'
  const a=g.createLinearGradient(0,360,0,430);a.addColorStop(0,'#c0563a');a.addColorStop(1,'#12243c');g.fillStyle=a;g.fillRect(0,356,w,76);for(let i=0;i<30;i++)line(g,'rgba(210,225,240,.6)',1.2,[r()*w,385+r()*40],[r()*w,386+r()*40]);scribble(g,14,444,300,3,'#f4f4f4',12)
 })
 s.tile('原画3',1378,0,470,470,'#050413',(g,w)=>{
  const a=g.createRadialGradient(w/2,w/2,120,w/2,w/2,235);a.addColorStop(0,'#2a1c8c');a.addColorStop(1,'rgba(6,4,20,0)');g.fillStyle=a;g.fillRect(0,0,w,w)
  lifeGlobe(g,w/2,170,['#23107c','#d9ecff','#6aa8ec','#5a2ab8']);scribble(g,350,430,92,2,'#dfe6ff',4)
 })
 const small=[['#c9828e',g=>{for(let i=0;i<5;i++)blob(g,['#e7a0ac','#a9cdb9','#7f9fd0'][i%3],95,50+i*42,50-i*4,26);blob(g,'#bfe0f0',95,34,34,24)}],['#08080b',g=>{for(let i=0;i<15;i++)shape(g,'#d53cc9','M0,0C14,-24 12,-62 0,-80C-12,-62 -14,-24 0,0Z',95,196,.8,(i-7)*.2);g.strokeStyle='#4b7be0';g.lineWidth=3;g.beginPath();g.arc(95,84,44,pi,0);g.stroke();blob(g,'#e9c23b',95,130,22,10)}],['#5c86c4',g=>{blob(g,'#d9ecf6',95,62,18,24);shape(g,'#bfe3f2','M-46,-6C-20,-30 20,-30 46,-6L56,110L-56,110Z',95,112);blob(g,'#e7863a',95,98,16,12);blob(g,'#2c6fc0',95,180,36,42)}],['#7c4326',g=>{for(let i=0;i<12;i++)shape(g,i%2?'#e98a2c':'#2f6fc4','M0,0L10,-70L-8,-66Z',95,64,1,i*.52);g.fillStyle='#274f9d';g.fillRect(0,126,190,120);for(let i=0;i<12;i++)shape(g,'#9ac1ee','M0,0L8,-60L-8,-56Z',95,186,1,i*.52)}],['#f4f2ee',g=>{for(let i=0;i<5;i++){g.strokeStyle=['#c0687a','#8890a0','#6fae7f'][i%3];g.lineWidth=2.4;g.beginPath();g.ellipse(95,40+i*42,38-i*2,18,0,0,2*pi);g.stroke();line(g,'#77808c',1.4,[95,30+i*42],[95,60+i*42])}}]]
 small.forEach(([bg,draw],i)=>s.tile('原画'+(i+4),i*204,480,190,252,bg,(g,w,h)=>{draw(g);scribble(g,10,20,46,5,i===1?'#eee':'#4a4c55',i+20);scribble(g,140,h-60,40,4,i===1?'#eee':'#4a4c55',i+31)}))
 // ダイジェスト空間の四つの丸窓。花から糸状菌、褐変へ進む四段階。
 for(let i=0;i<4;i++)s.tile('分解'+i,1030+i*250,480,242,242,'#050607',(g,w)=>{
  const r=random(101+i),pal=[['#c91f2c','#e8b32c','#e76a8e','#fff0dc','#7a1438'],['#b8272d','#d99a36','#8f2b56','#e6d9c6','#3f3a24'],['#6c2c4e','#4d7d88','#a26a3c','#cfc7bc','#2b2523'],['#1d3b4a','#2e5a66','#6b4e39','#9aa7a4','#101a20']][i]
  for(let n=0;n<220;n++)shape(g,pal[n%5],'M0,0C10,-10 9,-26 0,-32C-9,-26 -10,-10 0,0Z',r()*w,r()*w,.4+r()*(i===3?.35:.9),r()*6)
  if(i<2){for(let n=0;n<30;n++)shape(g,n%2?'#d8202e':'#b3121f','M0,-8C6,-22 5,-44 0,-52C-5,-44 -6,-22 0,-8Z',w*.56,w*.6,i?.8:1.2,n*2*pi/30);blob(g,'#e8b63c',w*.56,w*.6,16,16);blob(g,'#5d1a1c',w*.56,w*.6,8,8)}
  g.globalAlpha=i*.13;for(let n=0;n<130*i;n++)line(g,'#e9e8e2',.8,[r()*w,r()*w],[r()*w,r()*w].map((v,k)=>v*.06+w*.45*(1+.7*Math.sin(n+k*2))));g.globalAlpha=1
 })
 // 展示の黒い天井に描かれた、循環する生き物の白い線画と中央の丸い灯。
 s.tile('循環図',0,740,640,640,'#141519',(g,w)=>{
  const c=w/2;g.globalAlpha=.86
  for(let i=0;i<8;i++){const t=i*pi/4,x=c+178*Math.cos(t),y=c+178*Math.sin(t);g.strokeStyle='#d6d7d4';g.lineWidth=2;g.beginPath();g.ellipse(x,y,60,38,t,0,2*pi);g.stroke();shape(g,'#dcdcd8',[whale,bird,deer,turtle,bison,figure,hand,bird][i],x,y,[.32,.42,.4,.55,.42,.32,.42,.4][i],0,1,1.8)}
  g.strokeStyle='#b9bab8';g.lineWidth=1.6;for(const R of [92,252,262]){g.beginPath();g.arc(c,c,R,0,2*pi);g.stroke()}
  for(let i=0;i<64;i++){const t=i*pi/32;line(g,'#c9cac7',1.1,[c+(i%4?74:60)*Math.cos(t),c+(i%4?74:60)*Math.sin(t)],[c+(i%4?90:268)*Math.cos(t),c+(i%4?90:268)*Math.sin(t)])}
  g.globalAlpha=1;blob(g,'#fff',c,c,43,43)
 })
 // シアターの壁と床へ照明で投影される線画。
 s.tile('線画',0,1392,2040,330,'#000',(g,w,h)=>{
  g.shadowColor='#fff';g.shadowBlur=7
  const items=[[whale,150,150,1.35,.1],[bird,330,86,.8,0],[bison,420,210,.9,0],[deer,520,96,.8,0],[whale,760,190,1.2,-.15],[whale,900,92,.85,.12],[bird,1010,220,.7,.3],[bison,1290,110,1.1,0],[deer,1420,220,.9,0],[hand,1530,120,.72,0],[bison,1640,230,.75,0],[figure,1760,140,.9,.3],[turtle,1880,220,.9,0],[bird,1950,90,.7,0]]
  for(const [d,x,y,k,t] of items)shape(g,'#fff',d,x,y,k,t,1,5)
  for(const [x,y] of [[1130,130],[1590,70]]){g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();for(let i=0;i<70;i++){const t=i*.24,R=i*.42;g.lineTo(x+R*Math.cos(t),y+R*Math.sin(t))}g.stroke();for(let i=0;i<16;i++){const t=i*pi/8;line(g,'#fff',6,[x+38*Math.cos(t),y+38*Math.sin(t)],[x+58*Math.cos(t),y+58*Math.sin(t)])}}
 })
 s.tile('足跡',650,740,400,400,'#000',(g,w)=>{
  g.shadowColor='#fff';g.shadowBlur=4
  const paw=(x,y,t,k,n)=>{g.save();g.translate(x,y);g.rotate(t);g.scale(k,k);blob(g,'#fff',0,8,13,10);for(let i=0;i<n;i++){const a=-pi/2+(i-(n-1)/2)*.52;blob(g,'#fff',21*Math.cos(a),8+21*Math.sin(a),5,8,a+pi/2)}g.restore()}
  for(let i=0;i<7;i++){paw(60+i*48,90+(i%2?22:-10),1.4,.86,4);paw(40+i*52,250+(i%2?-20:12),-1.5,1.05,i%3?4:3)}
  for(let i=0;i<6;i++)for(const a of [-.5,0,.5])line(g,'#fff',5,[70+i*56,350],[70+i*56+22*Math.sin(a),350-24*Math.cos(a)])
 })
 s.tile('球の投影',1060,740,400,400,'#000',(g,w)=>lifeGlobe(g,w/2,186,[null,'#e6f6ff','#8fc6ff',null]))
 for(let i=0;i<8;i++)s.tile('面'+i,1470+i%2*170,740+(i>>1)*160,160,158,'#000',g=>{g.translate(80,86);g.scale(.82,.82);mask(g,0,0,i)})
 s.tile('題字',650,1150,520,232,'#000',(g,w,h)=>{
  // 終演の投影に出る不揃いな手描き文字。
  g.fillStyle='#fff';g.strokeStyle='#fff'
  const letters=[['A',50,96,-.16],['N',150,104,.1],['I',222,112,-.05],['M',290,104,.09],['A',384,112,-.06],['!',462,96,.12]]
  for(const [c,x,s,t] of letters){g.save();g.translate(x,h*.62);g.rotate(t);g.font=`900 ${s*1.2}px "Futura","Arial Black",sans-serif`;g.textAlign='center';g.fillText(c,0,28);g.lineWidth=7;g.lineJoin='round';g.strokeText(c,0,28);g.restore()}
  line(g,'#fff',13,[36,40],[78,16]);line(g,'#fff',11,[270,42],[314,34])
 })
 s.tile('太陽題',1060,1150,400,120,'#000',(g,w)=>{g.fillStyle='#efe4f2';g.textAlign='center';g.font=`600 42px ${sans}`;g.fillText('今日の太陽',w/2,52);g.font=`500 13.5px ${round}`;g.fillText('Actual videos recorded by SDO over the last 24hours',w/2,88)})
 // 2025年6月25日の写真の看板。QRは内容を確認できないため描かない。
 s.tile('窓の看板',1820,745,216,222,'#f5f6f7',(g,w)=>{
  g.strokeStyle='#8d9296';g.lineWidth=1.6;for(const [x,y,a,b,t] of [[78,36,26,12,.4],[104,30,20,14,-.5],[132,37,28,11,-.25]]){g.beginPath();g.ellipse(x,y,a,b,t,0,2*pi);g.stroke()}
  g.fillStyle='#1c1e21';g.textAlign='center';g.font=`600 37px ${sans}`;g.fillText('宇宙の窓',w/2,108);g.font=`500 12.5px ${round}`;g.fillText('The Window of the Universe',w/2,134)
 })
 s.tile('消火栓',1820,980,190,124,'#c8232b',(g,w)=>{g.fillStyle='#fbf3f0';g.textAlign='center';g.font=`700 44px ${sans}`;g.fillText('消火栓',w/2,56);g.font=`600 25px ${sans}`;g.fillText('ホース格納箱',w/2,98)})
 s.tile('非常口',1176,1280,280,102,'#0c8a4a',(g,w,h)=>{
  g.fillStyle='#f3fbf5';g.fillRect(6,6,88,90);g.fillStyle='#0c8a4a';blob(g,'#0c8a4a',58,24,8,8);line(g,'#0c8a4a',11,[52,40],[44,60],[56,72],[48,88]);line(g,'#0c8a4a',9,[46,58],[26,72]);line(g,'#0c8a4a',7,[52,42],[70,52]);line(g,'#0c8a4a',7,[50,42],[32,46])
  g.fillStyle='#f3fbf5';g.font=`700 42px ${sans}`;g.fillText('非常口',110,54);g.font=`600 25px ${round}`;g.fillText('EXIT',112,86)
 })
 return s
}
// 宇宙の窓の別の二番組。2025年6月25日の写真の題字と、繊毛をもつ細胞・胚の形を描き起こす。
const smooth=(g,points,closed,x=0,y=0,k=1)=>{
 const n=points.length,at=i=>{const [u,v]=points[(i+n)%n];return [x+u*k,y+v*k]},mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
 g.beginPath()
 if(closed){g.moveTo(...mid(at(-1),at(0)));for(let i=0;i<n;i++)g.quadraticCurveTo(...at(i),...mid(at(i),at(i+1)));g.closePath()}
 else{g.moveTo(...at(0));for(let i=1;i<n-1;i++)g.quadraticCurveTo(...at(i),...(i===n-2?at(n-1):mid(at(i),at(i+1))))}
}
function windowSheet(mobile){
 const s=sheet(1024,mobile),serif='Georgia,"Times New Roman",serif',pale='#e6daf0',soft='rgba(214,204,226,.8)'
 const title=(g,w,jp,en,y,size,gap)=>{
  g.fillStyle=pale;g.textAlign='center';g.font=`600 ${size}px ${sans}`;const all=[...jp],W=all.reduce((n,c)=>n+g.measureText(c).width+gap,-gap);let x=w/2-W/2
  for(const c of all){const q=g.measureText(c).width;g.fillText(c,x+q/2,y);x+=q+gap}
  g.font=`700 14.5px ${serif}`;g.fillText(en,w/2,y+36)
 }
 s.tile('海の題',0,0,508,508,'#000',(g,w)=>{
  g.strokeStyle=soft;g.lineWidth=2.2
  const six=[[.25,.22],[.74,.3],[.85,.41],[.59,.74],[.25,.7],[.07,.44]];g.beginPath();six.forEach(([x,y],i)=>i?g.lineTo(x*w,y*w):g.moveTo(x*w,y*w));g.stroke()
  const wave=[];six.slice(0,5).forEach(([x,y],i)=>{const [u,v]=six[i+1],l=Math.hypot(u-x,v-y),n=Math.max(2,Math.round(l/.052));for(let k=0;k<n;k++){const t=(k+.5)/n,d=(k%2?-.012:.038)+.012*Math.sin(i*2+k*3);wave.push([x+(u-x)*t+(v-y)/l*d,y+(v-y)*t-(u-x)/l*d])}})
  smooth(g,[[.07,.41],[.06,.37],[.12,.35],[.17,.22],...wave,[.05,.62],[.04,.5],[.09,.43]],false,0,0,w);g.stroke()
  smooth(g,[[.04,.6],[.1,.68],[.25,.6],[.4,.64],[.46,.55],[.42,.46],[.33,.45],[.26,.52],[.27,.64],[.24,.7]],false,0,0,w);g.stroke()
  title(g,w,'夢洲の海の多様性','Diversity of the Sea at Yumeshima',w*.48,27,8)
 })
 s.tile('卵の題',516,0,508,508,'#000',(g,w)=>{
  g.strokeStyle=soft;g.lineWidth=2.2
  for(const p of [[[.54,.79],[.46,.82],[.32,.75],[.24,.58],[.25,.4],[.32,.24],[.42,.16],[.52,.16],[.61,.22],[.6,.26],[.48,.26],[.38,.31],[.38,.37],[.45,.38],[.44,.44],[.36,.46],[.28,.44],[.27,.46]],[[.65,.27],[.72,.4],[.74,.55],[.7,.7],[.6,.79],[.58,.77],[.66,.62],[.63,.55],[.54,.44],[.5,.35],[.54,.3],[.62,.34],[.65,.27]],[[.33,.64],[.32,.57],[.42,.56],[.54,.6],[.61,.66],[.58,.71],[.51,.7],[.5,.62],[.55,.5],[.56,.38],[.52,.31],[.46,.35],[.41,.48],[.43,.58],[.52,.66]]]){smooth(g,p,false,0,0,w);g.stroke()}
  title(g,w,'いのちが生まれる7日間','The Life Inside an Egg',w*.49,24,8)
 })
 s.tile('繊毛の細胞',0,516,508,508,'#000',(g,w)=>{
  const r=random(61),body=[[.28,.2],[.42,.11],[.56,.12],[.68,.2],[.74,.33],[.83,.46],[.87,.58],[.82,.7],[.69,.8],[.52,.87],[.36,.87],[.24,.77],[.18,.6],[.17,.42],[.2,.29]]
  for(let i=0;i<420;i++){const t=r()*15,k=Math.floor(t),[a,b]=body[k%15],[c,d]=body[(k+1)%15],f=t-k,x=a+(c-a)*f,y=b+(d-b)*f,l=.03+.07*r()*(x>.6||y>.6||x<.25?1:.3),n=Math.atan2(y-.5,x-.5)+(r()-.5)*.7;line(g,`rgba(86,104,214,${.08+.2*r()})`,1.2,[x*w,y*w],[(x+l*Math.cos(n))*w,(y+l*Math.sin(n))*w])}
  smooth(g,body,true,0,0,w);g.save();g.clip()
  const a=g.createRadialGradient(w*.45,w*.47,w*.06,w*.5,w*.5,w*.44);a.addColorStop(0,'#6d6a86');a.addColorStop(.62,'#6a70b4');a.addColorStop(1,'#3b4bb4');g.fillStyle=a;g.fillRect(0,0,w,w)
  for(let i=0;i<5200;i++){const x=r(),y=r(),q=r();blob(g,`rgba(${150+q*90},${158+q*80},${222+q*30},${.08+.22*q})`,x*w,y*w,1+q*3,1+q*3)}
  for(const [x,y,u,v,t] of [[.5,.57,.05,.1,-.5],[.555,.42,.05,.05,0],[.46,.34,.026,.026,0],[.56,.34,.03,.022,.3],[.65,.4,.024,.03,0],[.3,.42,.03,.03,0],[.38,.49,.026,.022,0],[.3,.53,.026,.026,0],[.7,.52,.024,.024,0],[.32,.7,.024,.018,0],[.47,.71,.024,.018,0],[.34,.28,.024,.018,0],[.38,.4,.016,.016,0],[.3,.61,.014,.014,0],[.65,.61,.014,.014,0],[.59,.69,.016,.014,0],[.62,.28,.016,.014,0]]){g.save();g.translate(x*w,y*w);g.rotate(t);const c=g.createRadialGradient(0,0,0,0,0,1);c.addColorStop(0,'rgba(166,112,24,.95)');c.addColorStop(.72,'rgba(176,126,40,.9)');c.addColorStop(1,'rgba(150,120,90,0)');g.scale(u*w,v*w);g.fillStyle=c;g.beginPath();g.arc(0,0,1,0,2*pi);g.fill();g.restore()}
  g.restore();smooth(g,body,true,0,0,w);g.strokeStyle='rgba(196,204,250,.5)';g.lineWidth=2;g.stroke()
 })
 s.tile('胚',516,516,508,508,'#000',(g,w)=>{
  const r=random(29),body=[[.35,.08],[.45,.06],[.6,.14],[.72,.27],[.8,.44],[.82,.6],[.78,.76],[.71,.9],[.67,1.05],[.41,1.05],[.45,.89],[.49,.76],[.42,.75],[.36,.68],[.36,.59],[.44,.53],[.38,.53],[.3,.47],[.25,.35],[.27,.2]]
  for(let i=0;i<130;i++){const y=.1+.88*r(),right=r()>.72,sign=right?1:-1,p=[],edge=right?[[0,.6],[.14,.62],[.27,.72],[.44,.8],[.6,.82],[.76,.78],[.9,.71],[1,.68]]:[[0,.36],[.2,.28],[.35,.26],[.5,.37],[.62,.37],[.75,.44],[.9,.47],[1,.44]],k0=edge.findIndex((q,i)=>i&&y<=q[0]),[e0,x0]=edge[k0-1],[e1,x1]=edge[k0],x=x0+(x1-x0)*(y-e0)/(e1-e0)+.02*(right?-1:1);let u=x,v=y;const slope=(y-.5)*(right?.35:.5)+(r()-.5)*.1;for(let k=0;k<9;k++){p.push([u,v]);u+=sign*(right?.028:.05);v+=slope*.09+(r()-.5)*.024}smooth(g,p,false,0,0,w);g.strokeStyle=`rgba(${78+r()*60},${96+r()*60},${216+r()*34},${.18+.4*r()})`;g.lineWidth=1+r()*1.8;g.stroke()}
  smooth(g,body,true,0,0,w);g.save();g.shadowColor='rgba(120,120,240,.9)';g.shadowBlur=26;g.fillStyle='#5c5aa0';g.fill();g.restore();g.save();smooth(g,body,true,0,0,w);g.clip()
  const a=g.createLinearGradient(w*.25,0,w*.85,w);a.addColorStop(0,'#7b72bd');a.addColorStop(.5,'#9a86c6');a.addColorStop(1,'#a98ac0');g.fillStyle=a;g.fillRect(0,0,w,w)
  const cloud=(x,y,q,c)=>{const e=g.createRadialGradient(x*w,y*w,0,x*w,y*w,q*w);e.addColorStop(0,c);e.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=e;g.fillRect(0,0,w,w)}
  for(const q of [[.42,.2,.14,'rgba(120,70,130,.5)'],[.4,.38,.12,'rgba(70,66,150,.5)'],[.43,.66,.08,'rgba(190,90,120,.8)'],[.58,.5,.13,'rgba(222,190,226,.6)'],[.66,.62,.16,'rgba(196,130,160,.55)'],[.7,.4,.1,'rgba(116,110,200,.5)'],[.56,.86,.12,'rgba(206,150,180,.5)']])cloud(...q)
  smooth(g,[[.47,.06],[.52,.2],[.5,.36],[.55,.52],[.62,.7],[.58,1.05]],false,0,0,w);g.strokeStyle='rgba(96,70,130,.45)';g.lineWidth=13;g.stroke()
  for(let i=0;i<16;i++){const t=i/15;line(g,'rgba(120,84,140,.28)',5,[(.7+.05*Math.sin(t*3))*w,(.34+.6*t)*w],[(.79-.05*t)*w,(.33+.6*t)*w])}
  for(let i=0;i<1500;i++)blob(g,`rgba(236,222,255,${.05+.12*r()})`,r()*w,r()*w,1+r()*2,1+r()*2)
  g.restore();smooth(g,body,true,0,0,w);g.strokeStyle='rgba(214,200,250,.65)';g.lineWidth=3;g.stroke()
 })
 return s
}
export function hallPrints(mobile){
 const a=synapseSheet(mobile),b=exhibitSheet(mobile),c=windowSheet(mobile)
 const shift=r=>[r[0]+2,r[1],r[2]+2,r[3]]
 return {
  textures:[a.finish(),b.finish(),c.finish()],
  // 二枚目は x に2を足した座標で同じ材から引く。
  rect:{...a.rect,...Object.fromEntries(Object.entries(b.rect).map(([k,v])=>[k,shift(v)]))},
  raw:b.rect,window:c.rect
 }
}
// 太陽の映像に重なる観測時刻だけを書き換える小さな面。
export function clockPanel(){
 const c=document.createElement('canvas');c.width=512;c.height=64
 const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=T.LinearFilter
 let last=''
 return {texture:t,write(s){
  if(s===last)return
  last=s;g.fillStyle='#000';g.fillRect(0,0,512,64);g.fillStyle='#fff';g.textAlign='center';g.font='400 40px "Futura","Avenir Next",sans-serif'
  g.fillText(s,256,46,500);t.needsUpdate=true
 }}
}
