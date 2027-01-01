// P21 コロンビア館の印刷面と投影面。会期の来場写真で読めた文字だけを組み、読めない行は濃淡の線で残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
export const atlasSize=2048
// 円柱の天面。写真で中身と札を読めた9種と、記事に名があり中身も写る3種。残る6本は確認できず、札を無地にする。
export const tops=['Salt','Snow','Blank','Sand','Cacao','Blank','Chumbes','Mola','Blank','Coffee','Emerald','Blank','Palm','Fruit','Blank','Wayuu','Cane','Blank']
const kinds=['Salt','Snow','Sand','Cacao','Chumbes','Mola','Coffee','Emerald','Palm','Fruit','Wayuu','Blank']
export const areas={
 mural:['A',0,0,1180,860],solitude:['A',1190,0,500,560],marquez:['A',1190,570,840,480],
 solitudeTitle:['A',1720,0,320,132],marquezTitle:['A',1720,140,320,156],
 bookEs:['A',1720,305,110,160],bookJa:['A',1840,305,110,160],exitSign:['A',1720,480,170,85],
 enterJa:['A',1190,1060,150,110],enterEn:['A',1345,1060,150,110],exitEn:['A',1500,1060,150,110],exitJa:['A',1655,1060,150,110],
 stampSign:['A',1820,1060,120,170],coast:['A',0,870,560,560],portal:['A',570,870,360,565],
 touchA:['A',0,1440,520,316],touchB:['A',530,1440,520,316],menu:['A',1060,1180,300,857],maker:['A',1370,1180,300,289],
 juanLogo:['A',1680,1240,220,220],coffeeMenu:['A',1370,1480,570,400],lechona:['A',0,1766,640,154],
 species1:['A',0,1930,200,100],
 wrap:['B',0,0,2048,108],species:['B',0,112,2048,160],country:['B',0,276,1024,98],sea:['B',0,380,2048,352],
 disk:['B',0,740,700,700],floor:['B',710,740,640,1126],wing:['B',0,1450,300,300],
 hat0:['B',310,1450,190,190],hat1:['B',505,1450,190,190],hat2:['B',310,1645,190,190],hat3:['B',505,1645,190,190],
 plate0:['B',0,1842,200,200],plate1:['B',205,1842,200,200],plate2:['B',410,1842,200,200],
 palenke:['B',1360,1652,480,169],juan:['B',1360,1826,680,219],
 discs:[[.721,.311,.125],[.258,.52,.087],[.468,.273,.045],[.484,.505,.054],[.159,.782,.074],[.376,.755,.03],[.616,.735,.096],[.878,.638,.112]]
}
kinds.forEach((k,i)=>{areas['top'+k]=['B',1360+(i%3)*226,740+Math.floor(i/3)*226,220,220]})
// 種数盤は細字を読める寸法で別に確保する。
areas.species0=['A',650,1768,404,202]
const jp='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',en='"Helvetica Neue",Arial,sans-serif',round='"Avenir Next","Nunito","Trebuchet MS",sans-serif'
const pi=Math.PI

export function prints(mobile){
 const scale=mobile?.5:1
 const sheet=size=>{const c=document.createElement('canvas');c.width=c.height=size*scale;const g=pen(c.getContext('2d'),letters);g.scale(scale,scale);return [c,g]}
 const [ca,A]=sheet(2048),[cb,B]=sheet(2048),[cc,C]=sheet(1024)
 let seed=731
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 let g=A
 const at=(name,fn)=>{const [side,x,y,w,h]=areas[name];g=side==='A'?A:B;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();fn(w,h);g.restore()}
 const fill=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
 const oval=(x,y,a,b,k,r=0)=>{g.fillStyle=k;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
 const path=(d,k,w=0)=>{const p=new Path2D(d);if(w){g.strokeStyle=k;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(p)}else{g.fillStyle=k;g.fill(p)}}
 const pill=(x,y,w,h,r,k)=>{g.fillStyle=k;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function text(s,x,y,size,k,o={}){
  g.font=`${o.style||''} ${o.weight||400} ${size}px ${o.font||jp}`;g.fillStyle=k;g.textAlign=o.align||'left';g.textBaseline=o.base||'alphabetic'
  if(o.space!==undefined&&'letterSpacing' in g)g.letterSpacing=o.space+'px'
  if(o.fit){const w=g.measureText(s).width;g.save();g.translate(x,y);g.scale(o.fit/w,1);g.fillText(s,0,0);g.restore()}else g.fillText(s,x,y,o.max)
  if('letterSpacing' in g)g.letterSpacing='0px'
 }
 const lines=(list,x,y,step,size,k,o)=>list.forEach((s,i)=>text(s,x,y+i*step,size,k,o))
 const blurLines=(x,y,w,n,step,k,h=2)=>{/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
 function arcText(s,x,y,r,from,step,size,k){g.save();g.translate(x,y);[...s].forEach((c,i)=>{g.save();g.rotate(from+i*step);text(c,0,-r,size,k,{weight:700,align:'center'});g.restore()});g.restore()}
 // 角の丸いCO標章。
 function co(x,y,s,ink='#fff'){
  g.save();g.translate(x,y);g.beginPath();g.roundRect(0,0,s,s,s*.24);g.clip()
  for(const [k,a,b]of [['#f4b223',0,0],['#e4572e',.5,0],['#1d70b7',0,.5],['#c4203c',.5,.5]])fill(k,a*s,b*s,s*.51,s*.51)
  oval(s*.5,s*.09,s*.42,s*.17,'#57a83c');text('CO',s*.5,s*.68,s*.47,ink,{weight:900,align:'center',font:round});g.restore()
 }
 // ---- 生き物の輪郭（±50）。切り絵の天井、床、投影で共用。 ----
 const glyph={
  butterfly(c){for(const m of [1,-1]){c.save();c.scale(m,1);c.fill(new Path2D('M2,-6 C10,-38 40,-50 49,-34 C52,-14 26,2 3,3 Z'));c.fill(new Path2D('M3,5 C22,4 40,14 34,30 C27,46 8,34 2,14 Z'));c.restore()}c.beginPath();c.ellipse(0,2,2.6,16,0,0,7);c.fill()},
  lizard(c){c.lineWidth=9;c.stroke(new Path2D('M-22,14 C-12,-6 4,8 22,-14'));c.lineWidth=4;c.stroke(new Path2D('M-22,14 C-34,30 -46,22 -46,8'));c.stroke(new Path2D('M-14,6 L-26,-10 M-10,6 L-4,26 M12,-4 L2,-20 M16,-6 L32,8'));c.beginPath();c.ellipse(27,-20,9,6,-.8,0,7);c.fill()},
  snake(c){c.lineWidth=8;c.stroke(new Path2D('M-44,18 C-40,-26 -20,-26 -14,4 C-8,36 14,34 18,2 C22,-24 36,-28 43,-16'));c.beginPath();c.ellipse(46,-12,7,5,.8,0,7);c.fill()},
  parrot(c){c.fill(new Path2D('M-12,-46 C6,-52 16,-38 12,-24 C24,-4 14,16 2,24 L-10,50 L-14,26 C-26,10 -26,-16 -18,-30 L-26,-32 C-26,-42 -18,-44 -12,-46 Z'));c.lineWidth=3;c.stroke(new Path2D('M4,24 L10,32 M0,26 L4,36'))},
  bird(c){c.fill(new Path2D('M-48,8 C-30,0 -20,-16 0,-17 C10,-30 28,-30 32,-18 L50,-12 L33,-8 C30,10 10,20 -10,16 L-46,28 L-22,10 Z'));c.lineWidth=2.6;c.stroke(new Path2D('M0,16 L-2,34 L6,34 M10,14 L10,32 L18,32'))},
  heron(c){c.fill(new Path2D('M-34,8 C-14,-12 8,-6 12,-20 C14,-36 4,-42 12,-48 C22,-52 26,-44 46,-42 L24,-37 C18,-32 28,-14 14,4 C0,16 -20,10 -38,16 Z'));c.lineWidth=2.4;c.stroke(new Path2D('M-4,10 L-6,48 M4,8 L8,48'))},
  fish(c){c.fill(new Path2D('M-46,-15 C-36,-4 -20,-18 8,-18 C30,-18 44,-6 48,0 C44,6 30,18 8,18 C-20,18 -36,4 -46,15 L-38,0 Z'))},
  shark(c){c.fill(new Path2D('M-50,-20 L-34,-3 C-20,-10 -4,-12 2,-12 L10,-30 L18,-11 C34,-9 46,-3 50,2 C40,8 26,9 14,8 L2,23 L2,8 C-16,8 -28,4 -36,2 L-46,13 L-42,0 Z'))},
  frog(c){c.beginPath();c.ellipse(0,0,15,20,0,0,7);c.fill();c.lineWidth=5;c.stroke(new Path2D('M-10,-10 L-28,-18 L-34,-34 M10,-10 L28,-18 L34,-34 M-10,12 L-32,4 L-24,30 L-38,38 M10,12 L32,4 L24,30 L38,38'));for(const m of [-1,1]){c.beginPath();c.arc(m*8,-19,5,0,7);c.fill()}},
  monkey(c){c.beginPath();c.ellipse(0,2,13,20,.25,0,7);c.fill();c.beginPath();c.arc(9,-24,10,0,7);c.fill();c.lineWidth=6;c.stroke(new Path2D('M4,-10 L30,-28 L34,-48 M-4,-6 L-22,-22 M-6,18 L-20,34 L-10,46 M8,16 L24,26 L20,42'));c.lineWidth=4;c.stroke(new Path2D('M-12,14 C-40,20 -46,-10 -34,-20 C-26,-26 -20,-12 -28,-8'))},
  jaguar(c){c.fill(new Path2D('M-44,-6 C-30,-18 10,-16 24,-16 C30,-26 44,-24 46,-14 C46,-4 36,-2 30,0 L33,27 L24,27 L20,6 C6,10 -10,8 -20,6 L-22,27 L-31,27 L-32,4 L-36,0 C-46,6 -50,20 -42,28 C-60,22 -56,0 -44,-6 Z'))},
  flower(c){for(let i=0;i<13;i++){c.save();c.rotate(i*2*pi/13);c.fill(new Path2D('M0,-9 C5,-20 4,-36 0,-46 C-4,-36 -5,-20 0,-9 Z'));c.restore()}c.beginPath();c.arc(0,0,6,0,7);c.fill()},
  orchid(c){for(let i=0;i<5;i++){c.save();c.rotate(i*2*pi/5);c.beginPath();c.ellipse(0,-25,i%2?14:10,19,0,0,7);c.fill();c.restore()}},
  leaf(c){for(const m of [-1,1]){c.save();c.scale(m,1);for(let i=0;i<6;i++){c.beginPath();c.ellipse(17-i,-30+i*13,15-i,4.4,-.6,0,7);c.fill()}c.restore()}},
  beetle(c){for(const m of [-1,1]){c.beginPath();c.ellipse(m*7.5,6,6.6,21,m*.06,0,7);c.fill()}c.beginPath();c.ellipse(0,-20,11,7,0,0,7);c.fill();c.lineWidth=3;c.stroke(new Path2D('M-12,-6 L-28,-16 L-32,-28 M12,-6 L28,-16 L32,-28 M-14,6 L-32,6 M14,6 L32,6 M-12,18 L-28,28 L-30,40 M12,18 L28,28 L30,40'))}
 }
 function stampGlyph(c,name,x,y,s,a,k){c.save();c.translate(x,y);c.rotate(a);c.scale(s/100,s/100);c.fillStyle=c.strokeStyle=k;c.lineCap=c.lineJoin='round';glyph[name](c);c.restore()}

 // ---- 壁画。題字と地平線の高さは141120.jpgの撮影位置から逆算。人の頭で隠れる下半分は草地だけを敷く。 ----
 at('mural',(w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#d9d2ca');sky.addColorStop(.22,'#efd3b1');sky.addColorStop(.46,'#f3cfa4');sky.addColorStop(1,'#d2b685');g.fillStyle=sky;g.fillRect(0,0,w,h)
  // 雪を頂く山と岩峰
  g.save();g.translate(0,20);g.scale(1,.56);path('M455,705 L520,620 L556,560 L590,528 L615,500 L640,522 L668,560 L702,602 L735,650 L790,705 Z','#cfc3b6')
  path('M615,500 L596,545 L604,590 L570,640 L590,705 L510,705 L556,610 L556,560 Z','#b3a698');path('M640,522 L632,570 L650,620 L640,705 L700,705 L682,625 Z','#e7dccf')
  path('M610,705 L668,628 L712,600 L750,618 L800,660 L838,705 Z','#a29486');path('M712,600 L700,650 L720,705 L760,705 L742,640 Z','#ddd0c1')
  for(let i=0;i<150;i++){const x=510+rnd()*290,y=560+rnd()*140;path(`M${x},${y} l${4+rnd()*9},${10+rnd()*20}`,['#8d8175','#efe6da'][i%2],1.1)}
  g.restore();g.save();g.translate(-24,-28);g.scale(1,.62)
  for(const [x,t,b,ww]of [[838,625,720,48],[890,618,716,38],[930,624,720,46],[982,644,722,30]]){path(`M${x-ww/2},${b} L${x-ww/2+4},${t+10} L${x-ww/4},${t} L${x+ww/3},${t+3} L${x+ww/2},${t+14} L${x+ww/2-3},${b} Z`,'#a7673c');path(`M${x},${t+4} L${x+3},${b}`,'#6f4326',4);oval(x,t+3,ww*.5,8,'#42642a');oval(x,b,ww*.72,12,'#35542a')}
  g.restore()
  const land=g.createLinearGradient(0,400,0,h);land.addColorStop(0,'#a08a5a');land.addColorStop(.4,'#7d6c42');land.addColorStop(1,'#4f4c2e');g.fillStyle=land;g.fill(new Path2D('M0,420 C250,398 420,424 640,418 C850,412 1010,428 1180,404 L1180,860 L0,860 Z'))
  for(let i=0;i<900;i++){const t=i/900,x=rnd()*w,y=424+t*t*436,z=.35+t*1.25;path(`M${x},${y} q${(rnd()*8-4)*z},-${(10+rnd()*14)*z} ${(rnd()*18-9)*z},-${(14+rnd()*19)*z}`,['#b8984a','#c9a64e','#76853f','#4f6a34'][i%4],1+t*1.6)}
  g.save();g.translate(0,-300)
  // 左の高地植物、黄色い花、紫と緑のハチドリ
  for(let i=0;i<27;i++){const a=-pi*.98+i/26*pi*.96,r=125+45*Math.sin(i*2.3)**2,x=236,y=704,c=Math.cos(a),s=Math.sin(a);path(`M${x},${y} Q${x+c*r*.55-s*15},${y+s*r*.55+c*15} ${x+c*r},${y+s*r} Q${x+c*r*.55+s*15},${y+s*r*.55-c*15} ${x},${y}`,['#a99a39','#c0ae4e','#7f8336','#8f9340'][i%4])}
  for(const [x,y]of [[318,548],[352,560],[334,582],[371,590],[300,570],[350,602]]){path(`M285,690 L${x},${y}`,'#7c8437',4);for(let i=0;i<11;i++){const a=i*.571;path(`M${x},${y} L${x+15*Math.cos(a)},${y+12*Math.sin(a)}`,'#e7b829',5)}oval(x,y,5,4,'#a06b1d')}
  path('M392,640 C402,626 420,628 424,642 C444,652 462,690 478,730 L452,712 C428,718 404,700 402,668 Z','#8f3f77');path('M402,650 C420,648 428,672 434,700 C416,704 402,688 402,666 Z','#5f8a37');path('M394,640 L376,634','#3a2d2b',3);oval(401,637,2,2,'#111');path('M330,744 L470,730','#6b4b2b',7);g.restore();g.save();g.translate(64,-46)
  // ナマケモノの枝と上端の葉
  path('M-70,300 C40,190 130,132 235,96','#6a4c2d',34);path('M-70,296 C40,186 130,130 235,92','#8b6a43',9)
  for(let i=0;i<26;i++){const a=i*.243;path(`M125,36 L${125+118*Math.cos(a)},${36+70*Math.sin(a)}`,['#29401f','#46602a','#5d7434'][i%3],7)}
  oval(262,120,64,42,'#a9977b',.35);oval(214,96,28,25,'#c0ae8f');oval(208,100,15,11,'#e1cfaa');oval(203,97,3,3,'#231a14');oval(213,96,3,3,'#231a14');oval(208,104,4,3,'#36261c')
  path('M288,140 C330,120 344,84 338,34','#a6937a',22);path('M250,152 C262,188 292,186 306,162','#94836a',20);path('M236,98 C200,64 176,70 160,84','#a89578',17);for(let i=0;i<190;i++){const x=214+rnd()*100,y=88+rnd()*66;path(`M${x},${y} l${rnd()*12-3},${7+rnd()*7}`,['#c8b698','#86745a'][i%2],1.2)}
  path('M334,0 C352,42 330,86 346,122','#c0602a',15);oval(150,92,13,9,'#cf3b57');oval(140,84,9,9,'#e2597a')
  for(let i=0;i<360;i++){const t=rnd(),x=330+t*350,y=rnd()*rnd()*(118-70*Math.abs(t-.35));path(`M${x},${y} q8,-8 15,0 q-7,8 -15,0`,['#24361c','#344b25','#4d6430'][i%3])}
  g.restore();g.save();g.translate(-24,-318)
  // 赤い実の椰子
  path('M1024,745 C1030,680 1026,610 1022,540','#6b5130',15);path('M1020,745 C1026,680 1022,610 1019,540','#9b7b4c',4)
  for(let i=0;i<15;i++){const a=-pi*1.08+i/14*pi*1.16,r=118+14*Math.sin(i*5.1),x=1022,y=536,c=Math.cos(a),s=Math.sin(a),mx=x+c*r*.6,my=y+s*r*.6-28,ex=x+c*r,ey=y+s*r*.55+30;path(`M${x},${y} Q${mx},${my} ${ex},${ey}`,'#5d7a2b',4);for(let j=2;j<15;j++){const t=j/15,px=(1-t)**2*x+2*(1-t)*t*mx+t*t*ex,py=(1-t)**2*y+2*(1-t)*t*my+t*t*ey;for(const m of [-1,1])path(`M${px},${py} l${m*11+c*9},${24-6*t}`,['#6e8c30','#8aa342','#4c6a27'][(i+j)%3],2.6)}}
  for(const [x,y]of [[976,578],[998,562],[1040,560],[1066,570],[1050,640]])for(let i=0;i<38;i++)oval(x+(rnd()-.5)*22,y+rnd()*48,3.6,3.6,['#c12a1d','#e04a2d','#92180f'][i%3])
  for(const [x,y,s,a]of [[892,588,52,.6],[922,556,27,-.3]])stampGlyph(g,'butterfly',x,y,s,a,'#efa51f')
  g.restore();g.save();g.translate(-4,-207)
  text('ようこそ！',318,412,31,'#25354f',{weight:300,fit:150});text('コロンビア',502,412,33,'#20315e',{weight:800,fit:160});co(666,383,36);text('美を生きる国',713,412,25,'#20315e',{weight:800,fit:142})
  text('WELCOME TO',330,455,22,'#3a4356',{font:round,weight:400,fit:146});text('COLOMBIA',488,455,23,'#20315e',{font:round,weight:900,fit:126});co(619,437,20);text('THE COUNTRY OF BEAUTY',646,455,18,'#20315e',{font:round,weight:700,fit:182});g.restore()
 })
 // ---- 『百年の孤独』の橙の背面、ガラスの見出し、二冊の表紙 ----
 at('solitude',(w,h)=>{
  const k=g.createRadialGradient(w*.55,20,30,w*.5,200,560);k.addColorStop(0,'#f3a02a');k.addColorStop(.5,'#dc7f14');k.addColorStop(1,'#a9560c');g.fillStyle=k;g.fillRect(0,0,w,h)
  lines(['ガブリエル・ガルシア・マルケス氏は、コロンビアの美しい生物多様性','と文化に影響を受け『百年の孤独』を執筆したが、驚くことに同作が','世界文学の古典となった。','ここに展示されているのは、マルケス氏の一番お気に入りの書版であ','る、三宅瑠人作のイラスト付き日本語版『百年の孤独』だ。','この空間を通して、日本及び世界中の人々は、コロンビアの独特な魅','力を味わうことができる。','QRコードをスキャンし、この傑作が影響を受けたコロンビア - 美を生','きる国を探索しよう。'],40,212,17.5,11.8,'#ffe8c8',{weight:500,max:430})
  lines(['Gabriel García Márquez wrote “One Hundred Years of Solitude”','inspired by the biodiversity and culture of the country of beauty,','unaware that it would become a classic of world literature.','Here, you can see Gabo’s favorite edition of the novel—the one that','inspired the Japanese edition, illustrated by Ryuto Miyake,','displayed alongside it. Welcome to this space that brings the best','of Colombia to Japan and the world.','Scan to explore the beauty of Colombia that inspired this literary','masterpiece.'],40,384,14,10.6,'#f6d6a8',{font:en,max:430})
  text('SPECIAL EDITION',250,520,25,'#b8650f',{font:en,weight:700});text('ONE HUNDRED YEARS OF SOLITUDE',36,548,25,'#b8650f',{font:en,weight:700,fit:440})
 })
 at('solitudeTitle',()=>{text('百年の孤独',10,48,32,'#0e0c0b',{weight:900});text('Special edition of',10,72,19,'#0e0c0b',{font:en,weight:600,fit:150});text('One Hundred Years of Solitude',10,94,19,'#0e0c0b',{font:en,weight:500,style:'italic',fit:246})})
 at('marquezTitle',()=>{lines(['ガブリエル','ガルシア','マルケス'],11,29,31,25.5,'#17130f',{weight:900});text('Gabriel García Márquez',11,117,24,'#17130f',{font:en,weight:800,fit:240})})
 at('marquez',(w,h)=>{
  const k=g.createLinearGradient(0,0,w,h);k.addColorStop(0,'#25799d');k.addColorStop(.6,'#1e6a8b');k.addColorStop(1,'#123c51');g.fillStyle=k;g.fillRect(0,0,w,h)
  // 網点の肖像は人物を描き起こさず、写真の明暗の塊と網点の向きだけを残す。
  const hill=(x,y,a,b,c,d)=>Math.exp(-(((x-a)/c)**2+((y-b)/d)**2))
  for(let y=2;y<h;y+=5)for(let x=440+(y/5&1)*2.5;x<w;x+=5){const hair=hill(x,y,715,52,120,70)*(.62+.25*Math.sin(x*.21+Math.sin(y*.17)*2)),face=hill(x,y,632,196,118,190),hand=hill(x,y,618,330,84,120)*(.72+.28*Math.cos((x-618+(y-330)*.12)*.17)),eye=hill(x,y,570,198,40,15)+hill(x,y,692,202,42,15)+.6*hill(x,y,628,262,36,20),dark=hill(x,y,790,350,95,170)+hill(x,y,838,120,46,170);const v=Math.max(0,Math.min(1,.12+hair*.6+face*.62+hand*.42-eye*.42-dark*.75)),fade=Math.min(1,(x-440)/90),r=.6+2*Math.sqrt(v);oval(x,y,2.6-1.5*v,2.6-1.5*v,`rgba(10,38,54,${(.6*(1-v)**2*fade).toFixed(2)})`);oval(x,y,r*.92,r*.92,`rgba(134,200,220,${(.8*Math.max(0,v-.1)**1.15*fade).toFixed(2)})`)}
  lines(['ガブリエル・ガルシア・マルケスはこのタイプライターで、『百','年の孤独』を執筆し、コロンビアの幻想的リアリズムを象徴す','る文学世界を創り上げた。コロンビアの息を呑むような風景','と豊かな文化遺産にインスパイアされた彼の言葉は、創造性','や才能における無限の可能性を映しだしている。','QRコードをスキャンして、マコンドの町にインスピレーション','を与えたコロンビア - 美を生きる国を探索しよう。'],40,196,15.5,12,'#d4ecf2',{weight:500,max:330})
  lines(['With this typewriter, Gabriel García Márquez wrote “One Hundred','Years of Solitude”, creating a literary world that made Colombia a','symbol of magical realism. Inspired by the breathtaking','landscapes and rich cultural heritage of our regions, his words','reflect a nation of endless possibility—one that welcomes the','world with its creativity, talent, and boundless opportunities.'],40,320,13,10.4,'#b5d9e2',{font:en,max:330})
 })
 at('bookEs',(w,h)=>{fill('#ece6d6',0,0,w,h);text('GABRIEL GARCIA MARQUEZ',w/2,14,8.4,'#c8462f',{font:en,weight:800,align:'center',max:100});text('CIEN AÑOS DE SOLEDAD',w/2,24,8.4,'#c8462f',{font:en,weight:800,align:'center',max:100});fill('#2d68ad',4,34,w-8,110);for(let j=0;j<4;j++)for(let i=0;i<3;i++){pill(8+i*32,38+j*26,29,23,6,'#ece6d6');for(let q=0;q<4;q++)oval(16+i*32+(q%2)*13,45+j*26+(q>1?9:0),2.4,2.4,j===1?'#c8462f':'#2d68ad')}text('EDITORIAL SUDAMERICANA',w/2,155,6.8,'#24406c',{font:en,weight:700,align:'center',max:100})})
 at('bookJa',(w,h)=>{fill('#141311',0,0,w,h);g.strokeStyle='#b79a45';g.lineWidth=2;g.strokeRect(4,4,w-8,h-8);text('百年の孤独',w/2,28,17,'#efe7cd',{weight:700,align:'center'});for(const [n,x,y,s]of [['butterfly',28,56,22],['parrot',55,60,32],['leaf',84,58,28],['jaguar',30,82,26],['orchid',82,84,20]])stampGlyph(g,n,x,y,s,.1,['#c7a94f','#6b8f4b','#a54b36'][s%3]);fill('#d8c91f',0,100,w,h-100);blurLines(12,110,w-24,4,10,'#4c4408',4)})
 at('exitSign',(w,h)=>{fill('#12a45c',0,0,w,h);fill('#effff5',w*.60,9,w*.31,h-18);oval(w*.40,18,6.5,6.5,'#f4fff8');path(`M${w*.38},30 L${w*.34},50 L${w*.24},68 M${w*.34},50 L${w*.45},58 L${w*.44},74 M${w*.37},33 L${w*.5},42 M${w*.36},32 L${w*.24},40`,'#f4fff8',7);path(`M${w*.62},${h*.5} l12,-9 v18 Z`,'#12a45c')})
 for(const [name,rows]of [['enterJa',[['コロンビア',1],['美を生きる国',0],['入口',0]]],['exitJa',[['コロンビア',1],['美を生きる国',0],['出口',0]]],['enterEn',[['COLOMBIA',1],['THE COUNTRY',0],['OF BEAUTY',0]]],['exitEn',[['COLOMBIA',1],['THE COUNTRY OF BEAUTY',0],['EXIT',0]]]])
  at(name,w=>{const latin=name.endsWith('En');rows.forEach(([s,mark],i)=>{text(s,5,26+i*32,i===0?21:latin?16:19,'#f6f4ef',{font:latin?en:jp,weight:800,max:mark?108:136});if(mark)co(w-31,8,22)})})
 at('stampSign',(w,h)=>{fill('#f7f5f0',0,0,w,h);fill('#c31f35',0,0,w,30);oval(w/2,15,9,9,'#fff');text('スタンプ',w/2,46,11,'#27304d',{weight:700,align:'center'});fill('#2a9a53',10,54,w-20,18);text('コロンビア館',w/2,67,11.5,'#fff',{weight:800,align:'center'});g.strokeStyle='#c2354c';g.lineWidth=2;g.beginPath();g.arc(w/2,113,31,0,7);g.stroke();g.beginPath();g.arc(w/2,113,28,0,7);g.stroke();stampGlyph(g,'butterfly',w/2,113,31,0,'#c2354c');text('EXPO 2025',w/2,97,6.5,'#c2354c',{font:en,weight:700,align:'center'});text('COLOMBIA CO',w/2,135,5,'#c2354c',{font:en,weight:700,align:'center'});blurLines(20,152,w-40,2,7,'#8d8d90')})
 // ---- 通路の映像。海へ突き出す岩、二つの砂浜、茅葺きの小屋を静止画として描く。 ----
 at('coast',(w,h)=>{
  const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#a8c9bd');k.addColorStop(.25,'#5d9b83');k.addColorStop(.5,'#2f9a8b');k.addColorStop(1,'#1f6d74');g.fillStyle=k;g.fillRect(0,0,w,h)
  for(let i=0;i<900;i++)oval(rnd()*w,rnd()*150,6+rnd()*18,4+rnd()*9,['#29493a','#3c6148','#52785a','#8db0a0'][i%4])
  path('M60,168 C160,142 240,190 296,232 C350,176 420,150 540,152 L540,184 C440,196 370,240 330,284 L270,288 C220,232 150,204 60,204 Z','#dcc59a');path('M60,190 C160,172 236,216 284,268','#f3efe2',8);path('M340,268 C396,214 450,192 540,178','#f3efe2',8)
  path('M292,262 C350,270 380,300 430,322 C450,350 430,402 390,420 C330,448 260,470 190,492 C130,500 70,470 60,440 C110,420 150,400 184,362 C214,322 246,282 292,262 Z','#6b5a41')
  for(let i=0;i<420;i++){const t=rnd(),x=90+t*330+rnd()*24-12,y=462-t*190+rnd()*88-30;path(`M${x},${y} l${12+rnd()*20},${-7-rnd()*9} l${9+rnd()*8},${14+rnd()*9} Z`,['#86704f','#9f8660','#54442f','#b79c72'][i%4])}
  for(let i=0;i<330;i++)oval(230+rnd()*180,285+rnd()*95-(rnd()*30),4+rnd()*8,3+rnd()*6,['#3c6a34','#54813d','#2b4f2b'][i%3])
  path('M322,284 L352,252 L386,286 Z','#8d6a46');for(let i=0;i<9;i++)path(`M352,253 L${325+i*7.2},285`,'#b08b60',2);fill('#4e3a28',334,286,40,13)
  for(let i=0;i<1300;i++){const a=rnd()*6.28,r=1+rnd()*.24;const x=236+Math.cos(a)*215*r,y=398+Math.sin(a)*106*r;if(y>250)oval(x,y,1+rnd()*5,1+rnd()*3,`rgba(238,248,246,${.25+.6*rnd()})`)}
  for(let i=0;i<120;i++){const x=rnd()*w,y=300+rnd()*250;path(`M${x},${y} q14,-5 30,0`,'#79bcb4',1.1)}
  for(const [x,y,s]of [[78,440,27],[96,398,17]])stampGlyph(g,'butterfly',x,y,s,.4,'#e6b52c')
  for(const [x0,y0,x1,y1]of [[0,0,70,0],[w,0,w-60,0],[0,0,0,60],[0,h,0,h-110]]){const e=g.createLinearGradient(x0,y0,x1,y1);e.addColorStop(0,'rgba(196,214,216,.92)');e.addColorStop(.4,'rgba(188,208,214,.45)');e.addColorStop(1,'rgba(180,204,212,0)');g.fillStyle=e;g.fillRect(0,0,w,h)}
  for(let i=0;i<240;i++)oval(rnd()*w,488+rnd()*72,20+rnd()*34,3+rnd()*7,'rgba(196,220,232,.10)');text('蝶はより力強く上空を舞い、岩に打ち付ける波は生命のリズムを',14,518,17,'#f7fcfd',{weight:600,fit:474});fill('rgba(247,252,253,.7)',492,511,54,3);text('The butterfly soars high with strength, as waves crash against the rock',14,541,13,'#f0f8f8',{font:en,weight:600,fit:430});fill('rgba(240,248,248,.6)',449,536,92,2.4)
 })
 // ---- 木扉の間の縦長映像。協会写真にある緑の渓谷と政府名の場面。 ----
 at('portal',(w,h)=>{
  const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#c6dbe0');k.addColorStop(.17,'#6fa4c4');k.addColorStop(.3,'#5b8f6a');k.addColorStop(1,'#456d2d');g.fillStyle=k;g.fillRect(0,0,w,h)
  path('M0,86 C80,62 150,96 220,78 C290,64 330,92 360,82 L360,190 L0,190 Z','#4f86a8');path('M0,110 C90,120 170,140 250,176 C300,186 340,178 360,170 L360,565 L0,565 Z','#4f7d3b');path('M360,150 C310,170 260,220 210,250 C160,290 170,350 210,420 L360,480 Z','#3f6b32')
  for(let i=0;i<2300;i++){const y=130+Math.pow(rnd(),.8)*430,x=rnd()*w,s=1.5+(y-120)/95;oval(x,y,s*1.5,s,['#365f28','#5c8b3c','#7aa04b','#29491f','#91ae5c'][i%5])}
  for(let i=0;i<60;i++)path(`M${70+rnd()*210},${470+rnd()*50} l${14+rnd()*16},${-10-rnd()*8} l12,12 Z`,['#b6a48b','#9a8a74','#d1c1a9'][i%3])
  for(let i=0;i<22;i++){const x=i*17+rnd()*8;path(`M${x},0 q${rnd()*20-10},${20+rnd()*16} ${rnd()*34-17},${34+rnd()*22}`,'#d7e6e8',3)}
  // 国章は細部を描き起こさず、写真にある色の位置と外形だけを示す。
  oval(w/2,232,25,27,'#c23a2c');oval(w/2,232,20,22,'#e8c235');oval(w/2,234,13,16,'#2d62a5');path(`M${w/2-24},214 q24,-22 48,0`,'#3a3733',6)
  text('Gobierno de',w/2,292,24,'#fff',{font:round,weight:500,align:'center'});text('Colombia',w/2,319,30,'#fff',{font:round,weight:800,align:'center'})
  fill('#f2c51f',w/2-32,332,32,6);fill('#1f4d9d',w/2,332,16,6);fill('#c9252c',w/2+16,332,16,6)
 })
 // ---- 環状台の操作画面。151143.jpgと151145.jpgの場面。 ----
 at('touchA',(w,h)=>{
  const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#8fc7ea');k.addColorStop(.44,'#cfe5ee');k.addColorStop(.46,'#3f87b0');k.addColorStop(1,'#0c3a60');g.fillStyle=k;g.fillRect(0,0,w,h)
  for(let i=0;i<620;i++){const y=148+Math.pow(rnd(),1.4)*166,x=rnd()*w;path(`M${x},${y} q${4+y*.03},-${1+y*.012} ${9+y*.05},0`,['#6da7c6','#1b5480','#0a3050'][i%3],1)}
  text('コロンビア',14,24,11,'#1d3365',{weight:800});co(72,13,14);text('美を生きる国',90,24,9.5,'#1d3365',{weight:700});lines(['ナトゥラル・','ウトリア 国立公園'],446,18,10,7,'#fff',{weight:600,max:70})
  text('1平方メートル当たりの',w/2,56,19,'#fff',{weight:800,align:'center'});text('生物多様性が世界1位',w/2,79,20,'#fff',{weight:800,align:'center'})
  for(const [s,x,ww,on]of [['動植物',146,50,1],['鳥類',204,42,0],['ラン',254,40,0],['アンデスロウヤシ',302,88,0]]){pill(x,92,ww,17,8,on?'#1d8adb':'#7c97ab');text(s,x+ww/2,104,9.5,'#fff',{weight:700,align:'center'})}
  for(const [x,y,a,b,c]of [[76,152,'哺乳類の','多様性において','世界2位'],[168,214,'鳥類、ラン、蝶の','多様性において','世界1位'],[382,214,'両生類、淡水魚、','ヤシ、コウモリの多様性','世界2位'],[446,160,'世界に知られる動植物','10種のうち1種','がコロンビアに生息']]){oval(x,y,37,37,'rgba(213,233,241,.75)');g.strokeStyle='#eaf6fb';g.lineWidth=1.5;g.beginPath();g.arc(x,y,34,0,7);g.stroke();text(a,x,y-10,6.6,'#295d7d',{align:'center',weight:600,max:60});text(b,x,y,6.6,'#295d7d',{align:'center',weight:600,max:62});text(c,x,y+16,c.length>5?7:12.5,'#1a4f73',{align:'center',weight:800,max:62})}
  path('M228,204 C244,168 262,172 272,178 C286,166 306,172 318,206 C304,190 288,188 280,196 L282,216 L262,216 L266,196 C254,188 242,192 228,204 Z','#1c2f3b');for(let i=0;i<60;i++)oval(272+(rnd()-.5)*64,216+rnd()*12,2+rnd()*3,2,'rgba(236,248,252,.8)')
  oval(366,297,9,9,'#c9dde6');oval(392,297,9,9,'#c9dde6');pill(408,287,98,20,10,'rgba(205,226,235,.75)');text('● 日本語',420,301,10,'#fff',{weight:700})
 })
 at('touchB',(w,h)=>{
  const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#1d7fd0');k.addColorStop(.25,'#a9d3ee');k.addColorStop(.42,'#1f6fae');k.addColorStop(1,'#2d6a34');g.fillStyle=k;g.fillRect(0,0,w,h)
  for(let i=0;i<70;i++)oval(rnd()*w,180+rnd()*140,20+rnd()*36,10+rnd()*20,`rgba(${i%2?'40,98,150':'92,140,62'},.24)`)
  text('コロンビア',14,24,11,'#12306b',{weight:800});co(72,13,14);text('美を生きる国',90,24,9.5,'#12306b',{weight:700});lines(['ココラ渓谷','国立公園'],452,18,10,7.5,'#fff',{weight:600})
  text('保護地域',w/2,55,21,'#fff',{weight:800,align:'center'});pill(w/2-62,66,124,17,8,'#1d7fd0');text('保護地域のネットワーク',w/2,78,9.5,'#fff',{align:'center',weight:700})
  for(const [x,a,b]of [[88,'122','国立保護区'],[196,'318','地域保護区'],[296,'1270','ローカル保護区']]){oval(x,130,36,36,'rgba(214,234,244,.82)');text(a+'の',x,132,19,'#286486',{font:round,align:'center',weight:700,max:56});text(b,x,146,8,'#286486',{align:'center',weight:600})}
  pill(30,196,306,92,9,'rgba(214,232,240,.62)');lines(['国家自然保護地域システム（SNAP）は、国立自然公園','システム（SPNN）から構成され、1,710の保護地域を','含み、国土の24.1%を占めています。'],44,222,23,12,'#214a60',{weight:600,max:280})
  g.save();g.beginPath();g.roundRect(352,102,134,188,10);g.clip();const s=g.createLinearGradient(0,102,0,290);s.addColorStop(0,'#f0d8bb');s.addColorStop(.3,'#8aa9d0');s.addColorStop(.6,'#cfdff0');s.addColorStop(1,'#23381f');g.fillStyle=s;g.fillRect(352,102,134,188);path('M352,156 L390,140 L420,150 L456,138 L486,154 L486,180 L352,184 Z','#3f5c8f');for(let i=0;i<60;i++)oval(352+rnd()*134,190+rnd()*46,10+rnd()*13,4+rnd()*5,'rgba(244,248,252,.7)');for(const x of [382,420]){path(`M${x},262 L${x+1},218`,'#1b2516',2);for(let i=0;i<8;i++)path(`M${x+1},218 q${8*Math.cos(i*.785)},-6 ${15*Math.cos(i*.785)},${9*Math.sin(i*.785)}`,'#1d2f18',2)}for(let i=0;i<90;i++)oval(352+rnd()*134,258+rnd()*34,6,5,['#182a13','#2e481e'][i%2]);g.restore()
  oval(366,303,9,9,'#c9dde6');oval(392,303,9,9,'#c9dde6');pill(408,293,98,20,10,'rgba(205,226,235,.75)');text('● 日本語',420,307,10,'#fff',{weight:700})
 })
 // ---- 種数の盤。数値は150146.jpgで読める値。 ----
 at('species0',(w,h)=>{
  g.scale(w/820,h/410);fill('#f4f3f0',0,0,820,410)
  text('生物多様性が極めて豊富な国―コロンビア',37,64,21,'#17191c',{weight:900,fit:396});text('MEGADIVERSE COUNTRY, COLOMBIA',37,80,10,'#17191c',{font:en,weight:700,fit:172});lines(['コロンビアでは豊かな自然が生物多様性を育み、独特で','美しい魅力を放っている。'],37,97,11,9.4,'#3a3d40',{max:252});lines(['Colombia’s natural diversity is a collection of treasures,','environments, and species, which make the country unique'],37,121,9,7.4,'#5c5f63',{font:en,max:212})
  for(const [n,ja,eng,x,y,k,own]of [['524','哺乳類','Mammal species',298,104,'#d49a4c',58],['4,270','ラン科','Orchid species',452,131,'#a4549b',1572],['1,954','鳥類','Bird species',102,200,'#6f8f4a',82],['743','爬虫類','Reptile species',298,195,'#c08a54',168],['850','両生類','Amphibian species',31,315,'#48a052',375],['209','コウモリ','Bat species',246,317,'#c0846b',8],['4,013','魚類','Fish species',380,296,'#3d76b5',392],['4,059','蝶','Butterfly species',589,258,'#c8553f',350]]){text(n,x,y,21,k,{font:en,weight:800,fit:n.length*9.8});text(ja,x,y+12,8.5,'#2a2c2f',{weight:800});text('登録されているコロンビア固有種',x,y+20,5.6,'#4c4f53',{max:78});if(own)text('固有種'+own+'種類',x,y+28,5.8,'#2a2c2f',{weight:700});text(eng,x,y+40,7,'#2a2c2f',{font:en,weight:600});text('Registered in Colombia',x,y+48,5.8,'#5c5f63',{font:en});if(own)text(own+' endemic.',x,y+56,5.8,'#5c5f63',{font:en})}
  text('登録されているコロンビア固有種',667,350,9,'#1c1e21',{weight:800,fit:112});text('Species Registered in Colombia',671,361,7.5,'#1c1e21',{font:en,weight:600,fit:92});fill('#7e7f82',14,392,792,1.4);fill('#7e7f82',14,397,792,1)
  const pal=[['#c93f9a','#f08a2c','#8a3fc0','#f2d35a'],['#c62828','#2f9a4a','#e7e2d4','#2a66b0'],['#cdb99a','#8d6c4a'],['#c9ab78','#8a6b48'],['#46a03a','#e0b52c','#d2562a'],['#b98a6a','#5f3b30'],['#3b93c4','#5cb06a','#c0392b','#dfe6e4'],['#1b1b1f','#2b63c4','#f1b72b','#d3462a']]
  const names=['orchid','parrot','jaguar','lizard','frog','monkey','fish','butterfly']
  areas.discs.forEach(([px,py,r],i)=>{const x=px*820,y=py*410,rr=r/1.24*820*1.03;g.save();g.beginPath();g.ellipse(x,y,rr,rr*410*1.24/(.62*820),0,0,7);g.clip();fill(pal[i][0],x-rr,y-rr*1.2,rr*2,rr*2.4);for(let j=0;j<16;j++)stampGlyph(g,names[i],x+(rnd()-.5)*rr*1.7,y+(rnd()-.5)*rr*1.7,rr*(.6+rnd()*.5),rnd()*6.28,pal[i][j%pal[i].length]);g.restore()})
 })
 at('species1',(w,h)=>{fill('#f2f1ee',0,0,w,h);fill('#9b9c9f',6,h-9,w-12,1.4)})
 // ---- 環状台の説明帯。読めた見出しと導入文、読めない段は行の位置だけ。 ----
 const portrait=(i,x,y,k)=>{
  g.save();g.translate(x,y)
  if(i===0){oval(0,10,19,25,k);oval(9,-20,11,10,k);oval(2,-28,4,4,k);oval(16,-28,4,4,k);oval(13,-17,5,4,'#c9b38f');path('M-8,22 l-14,10 M8,26 l14,6',k,9)}
  else if(i===1){oval(0,4,31,18,k);for(let j=-4;j<5;j++)path(`M${j*5.6},${-13+Math.abs(j)*1.2} q3,16 0,${33-Math.abs(j)*2.4}`,'#7c5a38',1.5);oval(33,9,10,6,k,.35);path('M-28,8 q-16,6 -22,14 M-14,18 v9 M14,18 v9',k,4)}
  else if(i===2)path('M-42,-20 C-20,-14 -12,-26 6,-22 C26,-16 34,6 30,28 L40,40 L22,36 L8,44 L16,26 C12,8 2,-4 -14,-6 C-26,-8 -36,-14 -42,-20 Z',k)
  else if(i===3){stampGlyph(g,'jaguar',0,0,74,0,k);for(let j=0;j<20;j++)oval(-26+j*2.9,-7+((j*7)%5)*2.2,1.5,1.2,'#3a2614')}
  else{oval(-2,4,29,19,k);oval(27,-7,14,10,k);path('M-18,18 v10 M12,18 v10',k,7)}
  g.restore()
 }
 at('species',(w,h)=>{
  fill('#f0eeea',0,0,w,h)
  const cards=[['メガネグマ','Andean bear','Tremarctos ornatus','#262422'],['アルマジロ','Armadillo','Dasypodidae','#a7835a'],['アマゾンピンクイルカ','The pink dolphin','Inia geoffrensis','#c08a86'],['ジャガー','Jaguar','Panthera onca','#c2904a'],['カピバラ','Capybara','','#93704a']]
  for(let i=0;i<10;i++){
   const x=i*204.8+8,c=i<5?cards[i]:null
   fill('#8c8d90',x-6,8,1.2,h-18)
   if(c){text(c[0],x+4,26,15,'#1c1d1f',{weight:800,max:186});text(c[1]+(c[2]?' / '+c[2]:''),x+4,40,9,'#4c4e52',{font:en,style:'italic',max:186});portrait(i,x+146,92,c[3]);pill(x+4,82,92,40,3,'#c9ad85')}
   if(i===1)lines(['これらの掘削能力のある「大物」は、','かれらの生態系において極めて重要','であり、コロンビアの生物多様性と','地下世界のつながりとなっています。'],x+4,52,8,6.7,'#34363a',{max:126});else blurLines(x+4,50,c?120:180,4,7,'#9a9b9e',1.6)
   blurLines(x+4,130,184,3,6,'#a6a7aa',1.4)
  }
  fill('#c7c6c3',312,6,94,15);text('コロンビア在来種　哺乳類 Mammals',316,16.5,7.2,'#3e4044',{weight:700,max:86})
 })
 // ---- 軽食の表示 ----
 at('lechona',(w,h)=>{
  for(const [x,ww]of [[0,216],[219,196],[418,222]])fill('#cbdce2',x,2,ww,h-4)
  path('M98,28 q10,-20 20,0 Z','#d9a127');oval(108,30,15,5,'#29406b');text('LECHONA',108,66,31,'#23375f',{font:en,weight:900,align:'center',space:2});text('(COLOMBIAN ROAST PORK DISH)',108,82,11,'#23375f',{font:en,weight:700,align:'center',max:200});text('レチョナ（コロンビア',108,106,18,'#23375f',{weight:700,align:'center',max:204});text('のローストポーク)',108,130,18,'#23375f',{weight:700,align:'center'})
  g.strokeStyle='#23375f';g.lineWidth=2;for(const x of [252,317,382]){g.beginPath();g.ellipse(x,58,21,12,x===382?-.6:0,0,7);g.stroke()}path('M232,56 l-5,-9 M238,69 v9 M264,69 v9','#23375f',2);text('+',285,64,20,'#23375f',{weight:700,align:'center'});text('+',350,64,20,'#23375f',{weight:700,align:'center'})
  for(const [x,a,b]of [[252,'PORK','豚肉'],[317,'RICE','米'],[382,'YELLOW PEAS','エンドウ豆']]){text(a,x,96,11,'#23375f',{font:en,weight:800,align:'center',max:60});text(b,x,111,11,'#23375f',{weight:600,align:'center'})}
  g.strokeStyle='#c2a259';g.lineWidth=2.5;for(const r of [26,18]){g.beginPath();g.arc(464,76,r,0,7);g.stroke()}text('1',464,86,25,'#c2a259',{font:en,weight:800,align:'center'})
  lines(['TASTE ATLAS 2024/2025','WINS #1','100 BEST DISHES','IN THE WORLD'],504,46,14,11,'#b69044',{font:en,weight:800,max:128});lines(['「世界で最も美味しい料理','ランキングトップ100」1位'],504,108,14,10,'#23375f',{weight:600,max:130})
 })
 at('menu',(w,h)=>{
  fill('#0c1324',0,0,w,h);for(let i=0;i<900;i++)oval(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3,'rgba(38,62,112,.28)')
  for(const y of [285,570])fill('#04060c',0,y,w,3)
  for(const [x,y,s]of [[30,150,80],[34,214,90],[272,400,80],[276,480,60],[30,680,90],[44,790,90]]){g.save();g.globalAlpha=.65;g.strokeStyle='#1f8a93';g.lineWidth=1.6;for(let i=0;i<5;i++){g.beginPath();g.ellipse(x+(i-2)*s*.1,y+(i-2)*s*.17,s*.27,s*.13,.6*(i%2?1:-1),0,7);g.stroke()}g.restore()}
  for(const [s,x,y,f]of [['FOOD',64,62,60],['DRINKS',50,346,88],['SWEETS',28,628,94]]){text(s,x,y,32,'#fff',{font:en,weight:900,fit:f});fill('#fff',x+f*.28,y-30,f*.44,1.2);fill('#fff',x+f*.28,y+5,f*.44,1.2)}
  const item=(n,k,y,a,b,c,p,x=192,ww=80)=>{oval(x,y,17,17,k);g.strokeStyle='#f1f2ee';g.lineWidth=1.4;g.beginPath();g.ellipse(x,y+3,10,6.5,0,0,7);g.stroke();oval(x+12,y-14,7.5,7.5,'#bfe0ee');text(String(n),x+12,y-10.6,9,'#0c1324',{font:en,weight:800,align:'center'});const l=x+23;a.forEach((s,i)=>text(s,l,y-8+i*9,8.8,'#d9ecf3',{font:en,weight:800,max:ww}));const z=y-8+a.length*9;b.forEach((s,i)=>text(s,l,z+i*8.6,7.4,'#f1f2ee',{weight:600,max:ww}));const q=z+b.length*8.6;if(c)text(c,l,q,6.4,'#f1f2ee',{font:en,weight:700,max:ww});text('¥ '+p,l,q+9.5,8,'#f1f2ee',{font:en,weight:700})}
  item(1,'#cf2f45',44,['LECHONA'],['レチョナ（コロンビア','のローストポーク)'],'Pork with rice and yellow peas','1,680');item(2,'#e5a51c',128,['EMPANADA','DE POLLO'],['チキン エンパナーダ'],'Chicken Empanada','590');item(3,'#2f8ccc',222,['PANDEBONO'],['パンデボノ（コロン','ビアのチーズパン）'],'Cheesebread','590')
  item(4,'#cf2f45',337,['LIMONADA','DE PANELA'],['パネラレモネード'],'Sugarcane Lemonade','600');item(5,'#e5a51c',422,['CERVEZA CLUB','COLOMBIA'],['コロンビアのビール','クラブ・コロンビア'],'Colombian Beer','900');item(6,'#2f8ccc',526,['PONY MALTA'],['ノンアルコールの','麦芽飲料'],'Colombian Malt drink','700')
  text('CHEESECAKE',150,634,10,'#9fd0e0',{font:en,weight:800,fit:62});text('ICE CREAM',240,624,9,'#9fd0e0',{font:en,weight:800,fit:46})
  item(7,'#cf2f45',662,['AVOCADO','& MATCHA'],['アボカドと抹茶','のチーズケーキ'],'','972',128,64);item(8,'#e5a51c',742,['CHOCOLATE','CHEESECAKE'],['コロンビアのチョコ','レートチーズケーキ'],'','972',128,64);item(9,'#2f8ccc',812,['COFFEE','CHEESECAKE'],['コロンビアコーヒ','ーのチーズケーキ'],'','972',128,64)
  item(10,'#8cc3dc',652,['CHOCOLATE'],['チョコレートの','ジェラート'],'','945',229,46)
  g.save();g.translate(250,768);g.rotate(.32);pill(-46,-27,92,54,12,'#f3f4f2');text('SOLD OUT',0,-4,16,'#c62a3b',{font:en,weight:900,align:'center'});text('完売',0,18,19,'#c62a3b',{weight:900,align:'center'});g.restore()
 })
 // 看板の筆文字は153251.jpgの筆画を中心線と太さで写し取り、右下がりの撮影角を戻す。
 const brush=(list,k,ox=0)=>{for(const [d,ww]of list)ww?path(d,k,ww+ox):(path(d,k),ox&&path(d,k,ox))}
 const palenke=[['M232,132 L300,112 C262,220 196,360 116,530 C98,512 76,492 54,482 C120,390 188,250 232,132 Z'],['M128,158 C190,112 330,82 396,112 C452,140 438,226 372,276 C330,304 262,320 208,316',46],['M556,268 C500,252 404,332 386,430 C378,498 420,500 462,456 C510,404 566,336 600,290',50],['M592,300 C560,384 516,440 532,478 C540,492 556,488 572,482',44],['M800,46 L866,86 C780,250 692,420 656,536 C630,516 610,490 612,455 C650,330 730,170 800,46 Z'],['M748,436 C850,408 930,338 902,272 C880,240 802,292 762,370 C722,450 742,506 800,500 C850,492 882,462 904,436',44],['M1032,236 L1086,290 C1040,370 980,450 950,522 C930,510 915,480 925,450 Z'],['M990,436 C1062,350 1142,286 1192,292 C1226,306 1130,402 1122,450 C1114,494 1150,492 1190,476',46],['M1420,66 L1486,100 C1400,230 1290,400 1240,530 C1215,500 1220,450 1250,380 C1290,280 1350,170 1420,66 Z'],['M1300,380 C1362,316 1430,286 1500,292',36],['M1306,388 C1370,404 1402,480 1440,546 C1482,612 1556,632 1622,584',44],['M1494,446 C1590,420 1668,356 1642,288 C1618,250 1542,302 1507,380 C1468,460 1482,516 1540,514 C1588,508 1626,482 1648,458',42]]
 const valdez=[['M172,102 L378,42',30],['M304,72 C300,180 302,250 262,304 C222,346 130,326 74,246',32],['M360,160 C355,230 350,290 370,298 C400,306 430,250 446,176',30],['M448,168 L448,298',30],['M604,176 C560,162 502,232 502,290 C512,328 572,288 600,204',30],['M602,176 C600,230 590,280 600,304',30],['M664,172 L668,308',30],['M668,232 C690,182 738,164 758,202 C774,232 760,280 764,316',30],['M848,96 L940,342 L1030,102',32],['M1124,192 C1080,180 1022,250 1027,310 C1042,342 1100,298 1122,222',30],['M1122,192 C1115,250 1108,300 1125,332',30],['M1187,126 L1187,328',30],['M1344,216 C1300,202 1242,260 1247,315 C1262,348 1320,308 1344,230',30],['M1345,126 C1345,200 1335,290 1345,332',30],['M1406,284 C1470,278 1504,240 1474,207 C1430,192 1396,250 1399,305 C1412,346 1460,346 1488,325',30],['M1546,250 L1670,210 L1532,368 L1724,302',30]]
 const lettering=(list,x,y,q,slope,ink,edge)=>{g.save();g.translate(x,y);g.scale(q,q);g.transform(1,-slope,0,1,0,0);if(edge)brush(list,edge,34);brush(list,ink);g.restore()}
 at('maker',(w,h)=>{fill('#0c1324',0,0,w,h*.53);fill('#f4f3f0',0,h*.53,w,h*.47);lettering(palenke,48,24,.124,.028,'#2fa9b8');lettering(palenke,44,20,.124,.028,'#f4f8f7');text('FOOD PRODUCED BY :',w/2,140,12,'#e6ecee',{font:en,weight:600,align:'center'});lines(['CACAO','HUNTERS'],22,208,25,23,'#5d5a5b',{font:en,weight:800,max:80});text('MEAT EXPRESS',w/2,184,12,'#b8322c',{font:en,weight:900,align:'center',max:74});path(`M${w/2-20},205 q-14,-8 -12,-16 M${w/2+20},205 q14,-8 12,-16`,'#2a2726',3);oval(w/2,216,14,21,'#2a2726');text('LET’S MEAT!',w/2,258,11,'#2a2726',{font:en,weight:700,align:'center'});lines(['MEETS','CHEESE'],212,208,26,21,'#4d4a4a',{font:en,weight:300,max:72})})
 at('coffeeMenu',(w,h)=>{
  fill('#c3dbe8',0,0,w,h);fill('#88989f',w/2-1,0,2,h)
  for(const [x,y,a,b,k]of [[20,68,26,15,'#275d99'],[30,58,12,20,'#c62632'],[264,14,30,14,'#c62632'],[300,18,22,24,'#275d99'],[560,20,16,40,'#c62632'],[270,285,20,14,'#275d99']])oval(x,y,a,b,k,.4)
  for(const [x,s,j]of [[10,'DRINKS WITH COFFEE','コーヒー入りの飲み物'],[296,'COLD DRINKS WITH COFFEE','コーヒー入りの冷たい飲み物']]){pill(x-14,8,186,36,8,'#c62632');text(s,x,24,12.5,'#fff',{font:en,weight:900,max:166});text(j,x,37,9,'#fff',{weight:500})}
  const row=(x,y,a,b,p,sub)=>{text(a,x,y,sub?7.6:9.2,'#2b3440',{font:en,weight:sub?500:800,max:122});if(b)text(b,x,y+9,6,'#4d5a66',{});if(p){fill('#b66a70',x+126,y-3,18,.8);pill(x+148,y-10,34,13,6,'#eef3f5');text('¥'+p,x+165,y,8.6,'#2b3440',{font:en,weight:700,align:'center'})}}
  ;[['AMERICANO','アメリカーノコーヒー','789'],['CAPPUCCINO','カプチーノ','810'],['ESPRESSO','エスプレッソ',''],['・REGULAR ESPRESSO','','648',1],['・DOUBLE ESPRESSO','','702',1],['FLAT WHITE','フラットホワイト','810'],['LATTE','カフェラテ','810'],['FLAVOURED LATTES','','',1],['・VAINILLA','','900',1],['・CINNAMON','','900',1],['MOCCA','カフェモカ','950'],['JUAN VALDEZ® COFFEE','','756'],['COFFEE WITH MILK','','756']].forEach((v,i)=>row(94,62+i*17.6,...v))
  ;[['ICED AMERICANO','アイスアメリカーノ','920'],['ICED FLAVORED LATTE','アイスフレーバーラテ','1100'],['ICED LATTE','アイスフレーバーラテ','950'],['ICED ESPRESSO','アイスエスプレッソ','850'],['ICED MOCCA','アイスモカコーヒー','1100'],['NEVADOS','ネバドス',''],['AREQUIPE NEVADO','','1200',1],['CHOCOLATE NEVADO','','1200',1],['COFFEE NEVADO','','1200',1],['SLUSHY','スラッシー','1200']].forEach((v,i)=>row(378,62+i*18.6,...v))
  pill(-6,300,176,33,8,'#c62632');text('DRINKS WITHOUT COFFEE',10,315,11.5,'#fff',{font:en,weight:900,max:152});text('コーヒーなしの飲み物',10,328,8.5,'#fff');row(10,350,'HOT CHOCOLATE','','900')
  for(const [x,y,s]of [[48,110,46],[36,206,38],[62,222,38]]){path(`M${x-s*.42},${y-s*.5} L${x+s*.42},${y-s*.5} L${x+s*.3},${y+s*.62} L${x-s*.3},${y+s*.62} Z`,'#bd2531');oval(x,y-s*.5,s*.44,s*.1,'#6b3a22');fill('#f1e7da',x-6,y-5,12,12)}
  path('M318,140 L362,140 L354,214 L326,214 Z','#8a5636');for(let i=0;i<16;i++)oval(340+(rnd()-.5)*36,124+rnd()*18,8,7,['#f3e9dc','#dfcbb2'][i%2])
  text('WE ARE',430,268,13,'#eef4f6',{font:en,weight:800,align:'center'});lettering(valdez,372,274,.066,.034,'#bd2531');text('The premium brand',430,310,10,'#bd2531',{font:en,weight:700,align:'center'});text('of the Colombian coffee growers',430,322,9,'#bd2531',{font:en,align:'center'});pill(406,328,50,44,6,'#f4f4f2');g.strokeStyle='#9da4a8';g.strokeRect(413,333,35,34)
  path(`M0,${h} L0,${h-19} L50,${h-28} L110,${h-14} L170,${h-31} L240,${h-16} L330,${h-29} L420,${h-13} L500,${h-29} L${w},${h-18} L${w},${h} Z`,'#bd2531')
 })
 at('juanLogo',(w,h)=>{
  fill('#b23a50',0,0,w,h);const m=40,s=w-2*m;fill('#e9ece4',m,m,s,s);g.save();g.beginPath();g.rect(m,m,s,s);g.clip();g.translate(m,m);g.scale(s/310,s/300)
  const k='#8e2f42';path('M100,0 C96,40 112,70 130,98 C124,140 100,190 78,236 C62,232 70,190 52,186 C36,184 10,180 0,196',k,9);path('M130,98 C160,120 180,150 196,186 M196,186 C220,176 244,140 282,122 M282,122 C300,106 306,96 310,92',k,9);path('M205,300 C200,240 214,212 232,190 C260,210 290,240 306,206 M160,300 C176,250 196,220 226,196 M258,300 C262,250 280,216 310,196',k,9)
  path('M156,4 C132,30 146,74 164,82 C154,54 158,26 178,6 Z',k);path('M252,2 C284,20 284,62 262,86 C268,58 262,28 244,8 Z',k);path('M176,44 h28 M224,40 h28 M182,92 C204,78 220,78 240,96',k,9);path('M10,60 C24,30 50,10 74,0 L56,0 C30,8 8,34 10,60 Z',k);oval(86,104,11,11,k);oval(28,252,8,11,k);g.restore()
 })
 at('palenke',w=>lettering(palenke,-8,0,.279,.028,'#fff','#0b0b0c'))
 at('juan',(w,h)=>{lettering(valdez,-10,4,.39,.034,'#fff','#0b0b0c');text('Colombian Coffee',164,180,42,'#fff',{font:round,weight:700,fit:374})})
 at('country',()=>{const k='#10132a';text('COLOMBIA',4,77,56,k,{font:round,weight:900,fit:288});pill(304,30,53,53,12,'#7d2a22');text('CO',330.5,69,31,'#1c1216',{font:round,weight:900,align:'center'});text('THE COUNTRY OF BEAUTY',381,77,48,k,{font:round,weight:800,fit:621})})
 at('wrap',(w,h)=>{
  fill('#000',0,0,w,h);const q=w/8.7
  // 線の太い詰め書体に合わせ、字幅を決めてから輪郭を太らせる。
  for(const [t,x,f]of [['COLOMBIA',.13,2.7],['THE COUNTRY',3.13,2.44],['OF BEAUTY',5.87,2.7]]){g.font='900 '+h*1.14+'px "Helvetica Neue",Arial,sans-serif';g.save();g.translate(q*x,h*.92);g.scale(q*f/g.measureText(t).width,1);g.textAlign='left';g.fillStyle=g.strokeStyle='#fff';g.lineWidth=5;g.lineJoin='miter';g.fillText(t,0,0);g.strokeText(t,0,0);g.restore()}
 })
 // ---- 海中の投影。協会や来場映像を写さず、光、岩礁、魚群、亀を独自に描いた静止画。 ----
 at('sea',(w,h)=>{
  const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#1c78c8');k.addColorStop(.32,'#0d4db0');k.addColorStop(.72,'#082a86');k.addColorStop(1,'#071452');g.fillStyle=k;g.fillRect(0,0,w,h)
  for(let i=0;i<9;i++){const x=w*(.06+i*.118),s=g.createRadialGradient(x,-20,8,x,-20,270);s.addColorStop(0,'rgba(180,236,255,.55)');s.addColorStop(1,'rgba(60,150,230,0)');g.fillStyle=s;g.fillRect(x-270,0,540,270)}
  for(let i=0;i<90;i++){const x=rnd()*w,a=(rnd()-.5)*90;path(`M${x},0 L${x+16},0 L${x+a+30},${170+rnd()*130} L${x+a-12},${190+rnd()*120} Z`,'rgba(130,210,250,.045)')}
  for(let q=0;q<3;q++){let d=`M0,${h}`;for(let x=0;x<=w;x+=22)d+=` L${x},${h-26-q*-9-(28-q*7)*(1+Math.sin(x*.006+q*2)+.6*Math.sin(x*.019+q))-rnd()*11}`;path(d+` L${w},${h} Z`,['#0a2f77','#0a1f5a','#07143c'][q])}
  for(let i=0;i<230;i++){const x=rnd()*w,y=h-4-rnd()*46,s=12+rnd()*30,c=['#5a2a86','#8f2f66','#285aa8','#247c86','#8f5638','#3b3a98'][i%6];for(let j=0;j<7;j++){const a=-pi/2+(j-3)*.26;path(`M${x},${y} q${Math.cos(a)*s*.4+4},${Math.sin(a)*s*.6} ${Math.cos(a)*s},${Math.sin(a)*s}`,c,2.4)}}
  for(let i=0;i<150;i++){const c=i%3,x=[.21,.55,.83][c]*w+(rnd()+rnd()-1)*170,y=[150,110,170][c]+(rnd()+rnd()-1)*58;stampGlyph(g,'fish',x,y,9+rnd()*9,(rnd()-.5)*.35,['#8fc4ec','#5b93d2','#d9eef9'][i%3])}
  for(const [x,y,s,a]of [[330,120,96,-.2],[1010,176,72,.25],[1490,96,110,-.1]])turtle(x,y,s,a)
  for(const [x,y,s]of [[700,70,130],[1720,210,96]])stampGlyph(g,'shark',x,y,s,.08,'#12357e')
  for(let i=0;i<700;i++)oval(rnd()*w,rnd()*h,.7+rnd()*1.1,.7+rnd()*1.1,`rgba(210,240,255,${.15+.5*rnd()})`)
 })
 function turtle(x,y,s,a){
  g.save();g.translate(x,y);g.rotate(a);g.scale(s/100,s/100)
  for(const d of ['M20,-22 C44,-50 58,-52 52,-34 C46,-20 34,-12 24,-8 Z','M20,22 C44,50 58,52 52,34 C46,20 34,12 24,8 Z','M-30,-18 C-48,-34 -56,-28 -46,-14 Z','M-30,18 C-48,34 -56,28 -46,14 Z'])path(d,'#8fb7d8')
  oval(46,0,13,8,'#a9cbe4');oval(0,0,37,27,'#3b5f9c');g.strokeStyle='#bfe0f2';g.lineWidth=2.6;g.beginPath();g.ellipse(0,0,37,27,0,0,7);g.stroke();g.lineWidth=1.4;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){g.beginPath();for(let q=0;q<=6;q++){const b=q*pi/3,px=i*18+(j%2?9:0)+10*Math.cos(b),py=j*15+9*Math.sin(b);q?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()}g.restore()
 }
 at('disk',(w,h)=>{
  const k=g.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.52);k.addColorStop(0,'#0c3f8f');k.addColorStop(.5,'#0c62ac');k.addColorStop(1,'#0b2c86');g.fillStyle=k;g.fillRect(0,0,w,h)
  for(let i=0;i<260;i++){let x=rnd()*w,y=rnd()*h,d=`M${x},${y}`;for(let j=0;j<5;j++)d+=` q${rnd()*26-13},${rnd()*26-13} ${rnd()*46-23},${rnd()*46-23}`;path(d,`rgba(130,226,240,${.10+.24*rnd()})`,1.3)}
  for(let i=0;i<270;i++){const a=2.0+rnd()*1.9,r=205+rnd()*125,x=w/2+Math.cos(a)*r,y=h/2+Math.sin(a)*r,s=22+rnd()*38,c=['#5a37c9','#3a35d6','#2f6be2','#7d3dc0','#4bb0e6'][i%5];for(let j=0;j<6;j++){const b=a+pi+(j-2.5)*.27;path(`M${x},${y} q${Math.cos(b)*s*.5+5},${Math.sin(b)*s*.5} ${Math.cos(b)*s},${Math.sin(b)*s}`,c,3)}}
  for(const [x,y,r]of [[600,470,74],[552,590,62]])for(let i=0;i<90;i++){const a=i*.0698;path(`M${x+Math.cos(a)*r*.4},${y+Math.sin(a)*r*.4} L${x+Math.cos(a)*r},${y+Math.sin(a)*r}`,i%2?'#2a86f0':'#9fd8f8',3)}
  for(let i=0;i<50;i++)oval(505+rnd()*60,430+rnd()*90,8,7,['#b02a78','#d2407e','#7d2f8d'][i%3])
  turtle(215,430,235,-.3);turtle(520,235,170,-2.5);turtle(300,95,110,.5)
  for(const [s,i,step,z]of [['Pacific heart product',12,.088,17],['Nature’s coastal refuge',16,.084,17],['海洋の恵みを感じる植物',3,.17,18]]){const a=2*pi*(i+.5)/18,x=350+371*Math.cos(a),y=350-371*Math.sin(a);arcText(s,x,y,112,Math.atan2(350-y,350-x)+pi/2-step*([...s].length-1)/2,step,z,'#f2fbff')}
  for(let i=0;i<360;i++)oval(rnd()*w,rnd()*h,.8+rnd()*1.4,.8+rnd()*1.4,`rgba(226,248,255,${.2+.6*rnd()})`)
 })
 // ---- 茶色の敷物、曲がる灰色の道、二色の境を越える生き物の意匠。 ----
 at('floor',(w,h)=>{
  fill('#553718',0,0,w,h);for(let i=0;i<900;i++)oval(rnd()*w,rnd()*h,10+rnd()*32,8+rnd()*20,`rgba(${i%2?'112,74,34':'48,29,12'},.10)`)
  path('M-40,190 C250,215 70,470 128,650 C200,860 20,960 80,1160','#8d8576',128);path('M150,640 C330,560 480,600 690,520','#8d8576',112)
  const tan='#dcae66'
  const sn='M52,770 C70,640 150,640 165,742 C182,850 268,842 262,742 C258,660 204,640 236,580';path(sn,tan,31);path(sn,'#6a4722',23);g.save();g.setLineDash([13,15]);path(sn,tan,23);g.restore();oval(238,574,14,10,tan,1.1);path('M243,562 l5,-14 M243,562 l12,-10',tan,2.5)
  g.save();g.translate(392,590);g.rotate(.42);g.scale(2,2)
  for(const m of [-1,1]){g.save();g.scale(m,1);path('M2,-6 C12,-42 46,-54 58,-36 C60,-14 30,2 3,3 Z',tan);path('M3,5 C24,4 44,14 38,32 C30,50 9,36 2,14 Z',tan);for(const d of ['M4,-6 L48,-38','M4,-4 L54,-26','M4,-2 L46,-12','M5,8 L34,16','M5,10 L32,30','M4,12 L18,38','M30,-30 L40,-15'])path(d,'#5e3f1d',2.4);for(let i=0;i<9;i++)oval(54-i*1.6,-35+i*4.1,1.7,1.4,'#5e3f1d');g.restore()}
  oval(0,2,3.4,17,tan);path('M-1,-14 C-4,-26 -10,-32 -16,-34 M1,-14 C4,-26 10,-32 16,-34',tan,1.4);g.restore()
  for(const [n,x,y,s,a]of [['parrot',150,1000,190,.7],['lizard',500,95,210,.3],['heron',120,330,190,-.3],['frog',560,1035,150,.4],['orchid',60,560,90,0],['jaguar',330,190,190,-.2],['leaf',330,1050,140,.7],['fish',560,730,150,.3],['bird',520,300,170,-.3]]){stampGlyph(g,n,x,y,s,a,tan);g.save();g.translate(x,y);g.rotate(a);for(let i=-3;i<4;i++)path(`M${i*s*.09},${-s*.13} l${s*.05},${s*.2}`,'#6a4722',2.6);g.restore()}
 })
 // ---- 円柱の天面。外側半分の白い札は写真と同じく文字二段と点字の点列。 ----
 const labels={Salt:['ジパキラ塩','Zipaquirá salt'],Snow:['雪','Snow'],Sand:['赤砂','Red sand'],Cacao:['カカオ豆','Cacao beans'],Chumbes:['チュンベス','Chumbes'],Mola:['モラ織物','Mola fabric'],Coffee:['コーヒー豆','Coffee beans'],Emerald:['エメラルド','Emerald'],Palm:['パーム油','Palm oil'],Fruit:['アマゾンフルーツ','Amazonian fruits'],Wayuu:['ワユウ織物','Wayuu fabric'],Cane:['',''],Blank:['','']}
 kinds.push('Cane');areas.topCane=['B',1845,1652,195,169]
 for(const kind of kinds)at('top'+kind,(w,h)=>{
  fill('#e6e4e2',0,0,w,h);g.save();g.beginPath();g.ellipse(w/2,h/2,w*.44,h*.44,0,pi,2*pi);g.lineTo(w*.95,h*.55);g.lineTo(w*.05,h*.55);g.clip()
  const scatter=(n,ks,fn)=>{for(let i=0;i<n;i++)fn(w*(.04+.92*rnd()),h*(.04+.54*rnd()),ks[i%ks.length],rnd()*6.28)}
  if(kind==='Salt'||kind==='Snow'){fill('#cdd2d6',0,0,w,h);scatter(1500,kind==='Salt'?['#f7f8f9','#d9c9c6','#b9c0c8']:['#ffffff','#eef3f7','#d7e0e8'],(x,y,k)=>oval(x,y,2.1,1.7,k))}
  else if(kind==='Sand'){fill('#6d3216',0,0,w,h);scatter(1700,['#8c4622','#5a2810','#a45a30','#7a3a1b'],(x,y,k)=>oval(x,y,1.3,1.1,k));for(let i=0;i<9;i++)path(`M${w*.05+rnd()*140},${h*.1+rnd()*90} q24,-14 52,4`,'rgba(48,18,6,.5)',7)}
  else if(kind==='Coffee'||kind==='Cacao'||kind==='Fruit'){const big=kind==='Coffee'?6.4:10;fill('#1d0f0a',0,0,w,h);scatter(kind==='Coffee'?420:210,{Coffee:['#3a2017','#2a1610','#4b2c1e'],Cacao:['#6b3a22','#8a5030','#54291a','#79422a'],Fruit:['#7a3a16','#9a5522','#5c2a10']}[kind],(x,y,k,a)=>{oval(x,y,big,big*.63,k,a);g.save();g.translate(x,y);g.rotate(a);path(`M${-big*.7},0 q${big*.7},${big*.22} ${big*1.4},0`,'rgba(20,8,4,.7)',1);oval(-big*.1,-big*.28,big*.5,big*.1,'rgba(236,190,150,.25)');g.restore()});if(kind==='Fruit')for(const [x,y]of [[70,55],[120,44],[150,84],[96,90]])for(let i=0;i<8;i++){const a=i*.785;path(`M${x},${y} L${x+17*Math.cos(a)},${y+15*Math.sin(a)}`,'#b06a30',5)}}
  else if(kind==='Chumbes'){fill('#4b0f2a',0,0,w,h);for(let i=0;i<9;i++){const x=i*28-10;path(`M${x},140 L${x+44},0`,['#a3195b','#7a1244','#c22a6d'][i%3],17);g.save();g.setLineDash([3,4]);path(`M${x+12},140 L${x+56},0`,i%2?'#e3d9a8':'#d4569a',4);g.restore()}}
  else if(kind==='Mola'){fill('#131512',0,0,w,h);for(const [x,y]of [[52,46],[122,30],[180,62],[96,104],[22,112],[166,122]])for(let r=8;r<43;r+=11){g.strokeStyle='#7da24a';g.lineWidth=5;g.save();g.translate(x,y);g.rotate(.55);g.strokeRect(-r,-r,2*r,2*r);g.restore()}}
  else if(kind==='Emerald'){fill('#c99a72',0,0,w,h);for(let i=0;i<34;i++){const x=w*(.08+(i%7)*.14)+rnd()*8,y=h*(.06+Math.floor(i/7)*.115)+rnd()*7,r=11+rnd()*5;let d='';for(let j=0;j<7;j++){const a=j*.9,q=r*(.75+rnd()*.4);d+=(j?'L':'M')+(x+q*Math.cos(a))+','+(y+q*Math.sin(a))+' '}path(d+'Z',['#2f5a4c','#1f3f36','#4a7565','#2a4d45','#16302b'][i%5]);path(`M${x-5},${y-4} l9,-3 l-2,7 Z`,'rgba(160,205,190,.35)')}}
  else if(kind==='Palm'){fill('#e0ae45',0,0,w,h);for(let i=0;i<130;i++){const x=rnd()*w,y=rnd()*h*.6;path(`M${x},${y} q9,-5 20,1`,['rgba(255,232,160,.6)','rgba(190,130,40,.45)'][i%2],2)}}
  else if(kind==='Wayuu'){fill('#d9bd76',0,0,w,h);for(let r=8;r<125;r+=12){g.strokeStyle='#33241a';g.lineWidth=5.6;g.beginPath();g.ellipse(w*.5,h*.33,r*1.1,r*.86,0,0,7);g.stroke()}}
  else if(kind==='Cane'){fill('#3b3420',0,0,w,h);for(let i=0;i<13;i++){path(`M${6+i*16},${6+rnd()*14} L${-2+i*16+rnd()*16},${h*.56}`,['#e3cf7c','#cdb45c','#efe0a0'][i%3],11);path(`M${3+i*16},${h*.3} l11,2`,'#8c7a3a',2)}}
  else fill('#77706a',0,0,w,h)
  g.restore();fill('#e6e4e2',0,h*.55,w,h*.45);fill('#a9a6a4',w*.05,h*.545,w*.9,2)
  const [a,b]=labels[kind];if(a)text(a,w/2,h*.70,a.length>6?18:21,'#1c1c1e',{weight:600,align:'center',max:w*.7});if(b)text(b,w/2,h*.80,15,'#1c1c1e',{font:en,weight:500,align:'center'})
  if(['Coffee','Cacao','Palm'].includes(kind))for(let i=0;i<10;i++)oval(w*(.31+i*.042),h*.87-Math.abs(i-4.5)*.8,2.4,2.4,'#2a2a2c')
  g.strokeStyle='#cfccca';g.lineWidth=5;g.beginPath();g.ellipse(w/2,h/2,w*.475,h*.475,0,0,7);g.stroke()
 })
 // ---- 橙の樹脂の羽根一枚。切り口と彫り線が明るく見える。 ----
 at('wing',(w,h)=>{
  g.clearRect(0,0,w,h);g.save();g.translate(4,h*.47);g.scale(5.6,5.4)
  for(const d of ['M0,-3 C8,-20 34,-28 50,-24 C52,-12 34,2 0,2 Z','M0,3 C18,1 36,6 38,16 C36,25 12,24 0,9 Z']){path(d,'#d2660a');path(d,'#ff9a26',1.5)}
  for(const d of ['M2,-3 L44,-21','M2,-2 L46,-14','M2,-1 L36,-7','M16,-10 C22,-6 24,-4 22,-1','M30,-16 C36,-12 36,-8 32,-5','M3,5 L34,12','M3,6 L30,20','M3,7 L16,21'])path(d,'#ffb03c',.8)
  g.restore()
 })
 // ---- 帽子と編み皿 ----
 const rounds=(name,ks,n,teeth=0)=>at(name,(w,h)=>{fill(ks[0],0,0,w,h);for(let i=n;i>0;i--)oval(w/2,h/2,w*.5*i/n,h*.5*i/n,ks[i%ks.length]);if(teeth)for(const q of [.42,.3])for(let i=0;i<teeth;i++){const a=i*2*pi/teeth,r=w*q;path(`M${w/2+r*Math.cos(a-.09)},${h/2+r*Math.sin(a-.09)} L${w/2+(r+13)*Math.cos(a)},${h/2+(r+13)*Math.sin(a)} L${w/2+r*Math.cos(a+.09)},${h/2+r*Math.sin(a+.09)} Z`,ks[1])}for(let i=0;i<500;i++){const a=rnd()*6.28,r=rnd()*w*.5;path(`M${w/2+r*Math.cos(a)},${h/2+r*Math.sin(a)} l${-4*Math.sin(a)},${4*Math.cos(a)}`,'rgba(60,38,20,.22)',1)}})
 rounds('hat0',['#ece3cf','#1c1917'],13);rounds('hat1',['#d9be8b','#cba66d','#d4b57e'],18);rounds('hat2',['#d9b98b','#a63a35','#8c2c2a','#d9b98b'],15);rounds('hat3',['#d6b982','#2a211a','#d6b982','#cba96c'],14)
 at('plate0',(w,h)=>{fill('#1d5b8f',0,0,w,h);for(let i=0;i<3;i++){const a=i*2.094-1.57;oval(w/2+44*Math.cos(a),h/2+44*Math.sin(a),50,36,'#c62d26',a);oval(w/2+44*Math.cos(a),h/2+44*Math.sin(a),39,27,'#3aa445',a)}for(let r=10;r<100;r+=7){g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=2;g.beginPath();g.arc(w/2,h/2,r,0,7);g.stroke()}})
 rounds('plate1',['#d9b986','#1c1714','#d9b986'],9,22);rounds('plate2',['#e9dfcb','#231a15','#e9dfcb'],8,18)

 // ---- 天井の切り絵。繰り返しの継ぎ目をまたいで同じ形を置く。 ----
 C.fillStyle='#fff';C.fillRect(0,0,1024,1024)
 const names=Object.keys(glyph),placed=[],wrapD=(a,b)=>{const d=Math.abs(a-b);return Math.min(d,1024-d)}
 for(let i=0,k=0;i<5200&&placed.length<(mobile?210:330);i++){
  const s=i<260?150:i<900?104:i<2300?70:42,x=rnd()*1024,y=rnd()*1024
  if(placed.some(([p,q,r])=>Math.hypot(wrapD(x,p),wrapD(y,q))<(r+s)*.41))continue
  placed.push([x,y,s]);const a=rnd()*6.28,name=names[k++%names.length]
  for(const dx of [-1024,0,1024])for(const dy of [-1024,0,1024])if(x+dx>-90&&x+dx<1114&&y+dy>-90&&y+dy<1114)stampGlyph(C,name,x+dx,y+dy,s*.92,a,'#000')
 }
 const map=(c,repeat)=>{const t=new T.CanvasTexture(c);t.anisotropy=mobile?2:8;t.premultiplyAlpha=true;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
 return {A:map(ca),B:map(cb),C:map(cc,true)}
}
