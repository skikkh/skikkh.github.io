// P04 の文字と版面。会期写真と映像で読めた文言だけを組み、風景は実写を使わず輪郭から描き起こす。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
export const SIZE=2048
export const cells={
 welcome:[0,0,288,500],amman:[292,0,288,500],ajloun:[584,0,288,500],salt:[876,0,288,500],jerash:[1168,0,288,500],petra:[1460,0,288,500],ghazal:[1752,0,288,500],
 door:[0,508,760,620],menu:[768,508,480,620],box:[1256,508,200,300],card:[1464,508,200,260],exit:[1672,508,240,120],spa:[1672,636,196,136],cloth:[1256,816,256,192],bottle:[1520,776,320,232],notice:[1256,1014,784,134],tea:[1848,840,190,140]
}
// 織物に映る語。左がアラビア語、右が石を叩いた後の表示。読めた語だけを用いる。
export const words=[['الأردن','ヨルダン'],['مستقبلية','FUTURE'],['ممتعة','ENJOYABLE'],['اليابان','JAPAN'],['المعرض العالمي','WORLD FAIR'],['الأفضل!','最高！'],['مرحبًا','HELLO'],['صباح الخير','おはよう'],['مساء الخير','こんばんは'],['جميلة','美しい'],['حبيبي','حبيبي'],['التوقع','التوقع']]
export const wordCell=(i,side)=>[side*512+(i%2)*1024,1152+Math.floor(i/2)*150,504,142]
export function printing(){
 const board=document.createElement('canvas');board.width=board.height=SIZE
 const c=pen(board.getContext('2d'),letters)
 let seed=904;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sans='"Noto Sans JP","Hiragino Sans","Yu Gothic",Arial,sans-serif'
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const poly=(v,k)=>{c.beginPath();for(const p of v)c.lineTo(...p);c.closePath();c.fillStyle=k;c.fill()}
 const text=(t,x,y,size,k='#fff',w=700,al='left',max)=>{c.font=w+' '+size+'px '+sans;c.fillStyle=k;c.textAlign=al;c.direction=/[\u0600-\u06ff]/.test(t)?'rtl':'ltr';c.fillText(t,x,y,max)}
 const shade=(x,y,w,h,a,b)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x,y,w,h)}
 function emblem(x,y,s,k){
  c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle=k
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(i||j)c.fillRect(i*s*.36-s*.13,j*s*.36-s*.13,s*.26,s*.26)
  c.fillRect(-s*.07,-s*.07,s*.14,s*.14);c.restore()
 }
 function clip(cell,f){const [x,y,w,h]=cell;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);f(w,h);c.restore()}
 function title(jp,en){jp.forEach((t,i)=>text(t,28,72+i*42,38));text(en,29,72+jp.length*42-10,15,'#fff',600)}
 clip(cells.welcome,(w,h)=>{shade(0,0,w,h,'#c5213c','#a5152f');text('時空の王国へ',28,66,31);text('ようこそ',28,102,31);text('Welcome to',29,134,14,'#fff',500);text('the Kingdom of Time',29,152,14,'#fff',500);emblem(236,442,44,'#f3d9d6')})
 clip(cells.amman,(w,h)=>{
  shade(0,0,w,h*.7,'#1f6e9c','#8ed0dc')
  for(let i=0;i<9;i++)rect(8+i*33,250-[60,96,20,118,74,132,30,88,50][i],27,300,['#b9c6c4','#8fb1bd','#d5cbb4','#a3bcc2'][i%4])
  for(let i=0;i<9;i++)for(let j=0;j<13;j++)rect(12+i*33,262-[60,96,20,118,74,132,30,88,50][i]+j*12,18,4,'rgba(52,84,98,.5)')
  c.beginPath();c.arc(170,292,38,Math.PI,0);c.fillStyle='#2f9fb0';c.fill();rect(130,292,80,40,'#e4dbc4');rect(222,190,9,140,'#e9dfc8');rect(218,215,17,6,'#c6b796');poly([[219,190],[226.5,168],[234,190]],'#2f9fb0')
  for(let j=0;j<7;j++)for(let i=0;i<9;i++){const x=i*36-12+r()*12,y=322+j*28;rect(x,y,33,30,['#d8c39c','#c3a57b','#e6d6b6','#b7966c'][Math.floor(r()*4)]);for(let k=0;k<2;k++)rect(x+6+k*13,y+9,6,9,'#6d5a43')}
  title(['アンマン'],'AMMAN')
 })
 clip(cells.ajloun,(w,h)=>{
  shade(0,0,w,h,'#9cc3d8','#e4ece8');poly([[0,260],[70,236],[150,226],[230,240],[288,262],[288,500],[0,500]],'#8c9a6c')
  poly([[84,236],[84,186],[104,186],[104,172],[132,172],[132,186],[158,186],[158,164],[186,164],[186,190],[212,190],[212,238]],'#cdbd9c')
  for(let i=0;i<13;i++)rect(88+i*9,196+(i%3)*11,3,6,'#8b7a5c')
  for(let i=0;i<230;i++){const y=248+r()*250,s=5+(y-240)*.07;c.beginPath();c.arc(r()*288,y,s,0,7);c.fillStyle=['#40562f','#566c39','#6e8150','#344826'][Math.floor(r()*4)];c.fill()}
  title(['アジュルーン'],'AJLOUN')
 })
 clip(cells.salt,(w,h)=>{
  shade(0,0,w,h*.4,'#74a3b8','#c4d2cf');poly([[0,190],[90,138],[190,160],[288,210],[288,500],[0,500]],'#57633f')
  for(let j=0;j<10;j++)for(let i=0;i<8;i++){const x=i*40-16+r()*18,y=192+j*30+Math.abs(i-2)*7,k=['#cdb58b','#a98c62','#dcc9a4','#8d7450'][Math.floor(r()*4)];rect(x,y,34,27,k);rect(x,y,34,3,'#69543a');for(let q=0;q<3;q++)rect(x+5+q*10,y+9,5,10,'#41362b');if(r()<.24){c.beginPath();c.arc(x+30,y+18,9,0,7);c.fillStyle='#32462b';c.fill()}}
  title(['サルト'],'AS-SALT')
 })
 clip(cells.jerash,(w,h)=>{
  shade(0,0,w,250,'#6ea2bb','#d8e2dd');rect(0,232,w,300,'#b4aa84');poly([[118,232],[170,232],[330,500],[-40,500]],'#cfc09b')
  for(let j=0;j<12;j++){const t=j/12,y=234+266*t*t;rect(0,y,w,1.5+t*3,'rgba(105,88,60,.45)')}
  for(let i=0;i<13;i++){const y=236+i*21;c.strokeStyle='rgba(105,88,60,.4)';c.beginPath();c.moveTo(144,232);c.lineTo(-40+i*31,500);c.stroke()}
  for(let j=0;j<5;j++){const s=1-j*.17;for(const q of [-1,1]){const x=144+q*(26+118*s*s),b=234+72*s*s,H=170*s*s;rect(x-7*s,b-H,14*s,H,'#d8c8a1');rect(x-10*s,b-H-8*s,20*s,9*s,'#c2ae84');rect(x+2*s,b-H,3*s,H,'#a18e67')}}
  title(['ジェラシュ'],'JERASH')
 })
 clip(cells.petra,(w,h)=>{
  shade(0,0,w,h,'#94604a','#c28b62');for(let i=0;i<32;i++){c.strokeStyle='rgba(76,36,27,.26)';c.lineWidth=2+r()*5;c.beginPath();const y=i*17;c.moveTo(0,y);c.quadraticCurveTo(140,y+r()*34-12,288,y+r()*20);c.stroke()}
  poly([[38,500],[38,214],[250,214],[250,500]],'#d8a67a')
  for(let i=0;i<6;i++){const x=54+i*36;rect(x,338,15,162,'#eec79a');rect(x-3,330,21,9,'#f2d2aa');rect(x+11,340,4,160,'#99643f')}
  rect(118,364,52,136,'#38211b');rect(34,308,222,21,'#e7bd8e');poly([[80,308],[144,270],[208,308]],'#dcae82')
  for(const x of [52,206])for(let k=0;k<2;k++)rect(x+k*19,232,10,74,'#efc99c')
  for(const x of [118,134,150,164])rect(x,218,7,88,'#f0cb9f');poly([[106,216],[144,158],[182,216]],'#e9bf93');c.beginPath();c.arc(144,150,11,0,7);c.fillStyle='#efcda2';c.fill();rect(44,216,56,13,'#e7bd8e');rect(188,216,56,13,'#e7bd8e')
  title(['ペトラ'],'PETRA')
 })
 clip(cells.ghazal,(w,h)=>{
  rect(0,0,w,h,'#05070b');const g=c.createRadialGradient(150,330,10,150,330,150);g.addColorStop(0,'#4a4637');g.addColorStop(1,'rgba(5,7,11,0)');c.fillStyle=g;c.fillRect(0,170,w,330)
  c.fillStyle='#d9cda5';for(const x of [122,176]){c.beginPath();c.ellipse(x,254,17,25,0,0,7);c.fill();rect(x-7,272,14,34,'#c8bb92')}
  poly([[92,318],[112,300],[186,300],[208,318],[205,430],[194,458],[106,458],[95,430]],'#d2c59b');poly([[180,302],[208,318],[205,430],[194,458],[178,458]],'#a89a72')
  for(const x of [115,129,170,183]){c.beginPath();c.ellipse(x,252,4,2.6,0,0,7);c.fillStyle='#2b2519';c.fill()}
  text('10000年前 | 10,000 years ago',29,30,10.5,'#fff',600);title(['アイン','ガザル'],'AIN GHAZAL');emblem(236,456,26,'#9c9a90')
 })
 clip(cells.door,(w,h)=>{
  rect(0,0,w,h,'#666a71');const m=w/2
  text('時空の王国へようこそ',m,52,31,'#fff',700,'center');text('一歩進むごとに、時をさかのぼる旅が始まります。',m,94,28,'#fff',500,'center',730);text('時代を映す窓をひとつずつ越えて',m,132,28,'#fff',500,'center')
  text('مرحباً بكم في مملكة الزمن',m,232,32,'#fff',700,'center');text('لننطلق في رحلة عبر الزمن. مع كل خطوة إلى الأمام',m,276,30,'#fff',500,'center',740);text('نعود بها أكثر نحو الماضي — نافذة تلو الأخرى',m,318,30,'#fff',500,'center',740)
  text('Welcome to the Kingdom of Time',m,424,28,'#fff',700,'center');text('Step into a journey through time. As you walk',m,464,27,'#fff',500,'center',730);text('forward, each step takes you deeper into the past',m,502,27,'#fff',500,'center',740);text('— one window at a time.',m,540,27,'#fff',500,'center')
 })
 clip(cells.menu,(w,h)=>{
  rect(0,0,w,h,'#f3f1ec');const cup=(x,y,k,lid)=>{poly([[x-26,y-44],[x+26,y-44],[x+19,y+38],[x-19,y+38]],'#d8bd94');c.beginPath();c.ellipse(x,y-44,26,8,0,0,7);c.fillStyle=k;c.fill();if(lid){c.beginPath();c.arc(x,y-54,17,Math.PI,0);c.fillStyle='#f2e7d3';c.fill()}}
  const item=(i,j,price,jp,k,drink,lid)=>{const x=18+i*153,y=56+j*286;[].concat(jp).forEach((t,q,l)=>text(t,x,y-12-(l.length-1-q)*17,15,'#292522',700,'left',138));rect(x,y,140,214,k);text(price,x+9,y+30,24,'#fff',700);drink?cup(x+70,y+136,drink,lid):(()=>{for(const q of [0,1,2]){c.beginPath();c.arc(x+44+q*28,y+132+(q%2)*17,19,0,7);c.fillStyle='#b57328';c.fill()}})()}
  item(0,0,'950¥','Ice Herb Tea','#6f8d33','#93201f');item(1,0,'950¥','Date Shake','#e07a29','#c9a27c');item(2,0,'750¥',['Jordanian Coffee','(with Cardamom)'],'#c9632a','#32170e')
  item(0,1,'300¥','スイーツセット','#d5722d');item(1,1,'1250¥','デーツアイス','#c85a25','#f0e2c4',true);item(2,1,'1000¥','レモンミントジュース','#83a53a','#dce79a')
 })
 clip(cells.box,(w,h)=>{shade(0,0,w,h,'#273157','#6a3266');text('SOULT',w/2,96,38,'#e9e2ef',500,'center');rect(60,112,80,2,'#c8bad1');rect(62,260,76,3,'#e08d54')})
 clip(cells.card,(w,h)=>{rect(0,0,w,h,'#f4f1ea');text('砂アート',w/2,74,34,'#28211d',500,'center');text('コーナー',w/2,116,34,'#28211d',500,'center');text('Sand Art',w/2,184,34,'#28211d',700,'center');text('Corner',w/2,222,34,'#28211d',700,'center')})
 // 階段の脇に立つ、二階の死海スパの案内。読めた六行。
 clip(cells.spa,(w,h)=>{rect(0,0,w,h,'#2b2b2e');const m=w/2;text('死海のスパは２階にございます。',m,43,8.4,'#f1efea',600,'center');text('完全予約制',m,55,7,'#f1efea',600,'center');text('ご予約は１階カフェカウンターまでお尋ねください。',m,67,7,'#f1efea',600,'center');text('（事前予約は５月より運用開始いたします。）',m,78,6.6,'#d9d6d0',400,'center');text('Dead Sea Spa Cave on the 2nd floor',m,96,8.6,'#f1efea',600,'center',142);text('Please reserve from the Counter in the Ground floor',m,104,6.4,'#d9d6d0',400,'center',142)})
 clip(cells.exit,(w,h)=>{rect(0,0,w,h,'#0a9a5f');rect(142,14,82,92,'#eefcf4');c.strokeStyle='#eefcf4';c.lineWidth=11;c.lineCap='round';c.lineJoin='round';c.beginPath();c.arc(97,28,8,0,7);c.fillStyle='#eefcf4';c.fill();c.beginPath();c.moveTo(91,46);c.lineTo(80,72);c.lineTo(55,92);c.moveTo(80,72);c.lineTo(103,83);c.lineTo(99,106);c.moveTo(91,48);c.lineTo(117,58);c.moveTo(89,47);c.lineTo(63,53);c.stroke();poly([[148,60],[170,42],[170,54],[214,54],[214,66],[170,66],[170,78]],'#0a9a5f')})
 clip(cells.cloth,(w,h)=>{c.scale(1,h/256);h=256;rect(0,0,w,h,'#f0e7e1');for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=i*32,y=j*32;poly([[x,y+6],[x+16,y+6],[x+25,y+16],[x+16,y+26],[x,y+26],[x+9,y+16]],'#b51e2b');rect(x+16,y,3,32,'#c8303a')}})
 clip(cells.bottle,(w,h)=>{
  c.scale(1,h/300);h=300
  for(let i=0;i<9;i++){c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=10)c.lineTo(x,i*34+10*Math.sin(x*.0393+i*1.7)-8);c.lineTo(w,h);c.closePath();c.fillStyle=['#e9b13a','#c33f36','#eee0c1','#2f79b4','#e3762f','#f1c750','#7b2f58','#d9a24e','#efd9a8'][i];c.fill()}
  text('EXPO',w/2,132,50,'#1d1b22',700,'center');text('2025',w/2,178,50,'#1d1b22',700,'center')
  for(const x of [38,150,262]){c.fillStyle='#231a18';c.beginPath();c.ellipse(x,236,21,11,0,0,7);c.ellipse(x-4,224,9,8,0,0,7);c.fill();for(const q of [-15,-9,9,15])rect(x+q,240,4,26,'#231a18');rect(x+18,212,5,25,'#231a18');rect(x+18,209,14,7,'#231a18')}
 })
 // 劇場の手前の黒い壁に白で刷られた入替えの案内。和文二行の読めない字は描かない（未確認。読めたら字を入れる）。乱数の順番だけ進める。
 clip(cells.notice,(w,h)=>{
  rect(0,0,w,h,'#0c0b0c');const k='#ddd8d0'
  for(const [x,y,n] of [[14,8,9],[14,40,14]])for(let i=0;i<n;i++)for(let j=0;j<5;j++)void[r(),r(),r(),r()]
  text('This is a timed experience',14,92,18,k,500,'left',330);text('Please wait here until the next entry',14,118,18,k,500,'left',330)
  text('هذه تجربة محددة بالوقت',654,58,18,k,600,'right',290);text('يرجى الانتظار هنا حتى موعد الدخول التالي',654,80,18,k,600,'right',290)
  c.strokeStyle=k;c.fillStyle=k;c.lineCap='round'
  for(let i=0;i<4;i++){c.lineWidth=2;c.beginPath();c.arc(544+i*31,107,12.5,0,7);c.stroke()}
  // 丸の中は写った明るい形だけ。何を示すかは読めていない。
  poly([[536,104],[543,104],[552,108],[552,112],[536,112]],k);rect(571,101,8,13,k);rect(573,97,4,5,k)
  c.lineWidth=2.6;c.beginPath();c.moveTo(599,99);c.lineTo(613,115);c.moveTo(612,100);c.lineTo(603,113);c.stroke()
  for(const [x,y] of [[632,102],[638,101],[643,106],[631,109],[637,112]]){c.beginPath();c.arc(x,y,2.6,0,7);c.fill()}
  c.lineWidth=6;c.beginPath();c.arc(716,72,48,-1.22,4.55);c.stroke();poly([[704,14],[728,25],[705,37]],k)
  c.lineWidth=5;c.beginPath();c.moveTo(716,44);c.lineTo(716,72);c.lineTo(690,72);c.stroke();c.lineWidth=3
  for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1]]){c.beginPath();c.moveTo(716+x*36,72+y*36);c.lineTo(716+x*40,72+y*40);c.stroke()}
 })
 clip(cells.tea,(w,h)=>{rect(0,0,w,h,'#efe9dd');text('ミントティー',w/2,58,24,'#3a322b',500,'center');emblem(95,98,46,'#a8263a')})
 words.forEach((pair,i)=>pair.forEach((t,side)=>{const [x,y,w,h]=wordCell(i,side);c.clearRect(x,y,w,h);text(t,x+w/2,y+100,88,'#fff',700,'center',w-20)}))
 const map=new T.CanvasTexture(board);map.flipY=false;map.anisotropy=4
 map.onUpdate=()=>{map.onUpdate=null;board.width=board.height=1}
 return map
}
