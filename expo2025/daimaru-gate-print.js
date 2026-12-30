import {shopping} from './store-imprint.js'
// 東ゲート店の文字と絵。公式写真と来場者写真で読めた文言だけを組み、読めない細字は行の位置だけを残す。
const {PI,sin,cos}=Math,TAU=2*PI
export const sans='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif',latin='Helvetica,Arial,"Liberation Sans",sans-serif',impact='Impact,"Arial Black","Hiragino Sans",sans-serif'
const red='#d9232e',blue='#1787d0',ink='#3b3c44'
export function text(c,t,x,y,size,color=ink,{weight=600,font=sans,align='center',width,spread=0,rot=0}={}){
 c.save();c.translate(x,y);c.rotate(rot);c.font=`${weight} ${size}px ${font}`;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
 if('letterSpacing'in c)c.letterSpacing=spread+'px'
 if(width)c.fillText(t,0,0,width);else c.fillText(t,0,0);c.restore()
}
export const column=(c,t,x,y,size,color,o={})=>[...t].forEach((s,i)=>{const long='ー〜'.includes(s);text(c,s,x,y+(i+.5)*size*(o.step||1.06),size,color,{...o,rot:long?PI/2:0})})
const rows=(c,x,y,w,n,step,h=5,color='#9a9da3')=>{c.fillStyle=color;for(let i=0;i<n;i++)c.fillRect(x,y+i*step,w*(1-.23*((i*7)%4)/4),h)}
const fill=(c,w,h,color)=>{c.fillStyle=color;c.fillRect(0,0,w,h)}
const disc=(c,x,y,r,color,ry=r,a=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,a,0,TAU);c.fill()}
const path=(c,p,color,line)=>{c.beginPath();p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.closePath();if(color){c.fillStyle=color;c.fill()}if(line){c.strokeStyle=line[0];c.lineWidth=line[1];c.stroke()}}
const curve=(c,p,color,w)=>{c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length-1;i++){const m=i<p.length-2?[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2]:p[i+1];c.quadraticCurveTo(...p[i],...m)}c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}
// 折れ点の角だけを丸めた閉じた形。布や手足の輪郭に使う。
const soft=(c,p,color,line)=>{const n=p.length,m=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];c.beginPath();p.forEach((q,i)=>{const a=m(q,p[(i+n-1)%n],.36),b=m(q,p[(i+1)%n],.36);c[i?'lineTo':'moveTo'](...a);c.quadraticCurveTo(...q,...b)});c.closePath();if(color){c.fillStyle=color;c.fill()}if(line){c.strokeStyle=line[0];c.lineWidth=line[1];c.lineJoin='round';c.stroke()}}
// 筆の入りと抜きを持つ線。
const brush=(c,p,color,w)=>{for(let i=0;i<p.length-1;i++)for(let j=0;j<30;j++){const t=(i+j/30)/(p.length-1),k=j/30,x=p[i][0]+(p[i+1][0]-p[i][0])*k,y=p[i][1]+(p[i+1][1]-p[i][1])*k;disc(c,x,y,w*(.25+.75*sin(PI*Math.min(1,t*1.15+.08))),color)}}
// 大丸の「大」と松坂屋の「いとう」丸。線の太さと余白は暖簾の写真に合わせた。
export function daimaru(c,x,y,r,color='#1f2024'){
 c.save();c.translate(x,y);c.scale(r/100,r/100);c.strokeStyle=color;c.lineWidth=15;c.beginPath();c.arc(0,0,92,0,TAU);c.stroke()
 c.fillStyle=color
 path(c,[[-12,-70],[14,-66],[9,-40],[8,-22],[62,-34],[66,-12],[10,0],[18,22],[34,42],[62,58],[50,66],[44,60],[40,72],[32,62],[26,72],[14,48],[2,20],[-10,46],[-26,72],[-31,62],[-40,71],[-43,59],[-52,64],[-60,56],[-34,40],[-18,18],[-12,2],[-62,10],[-64,-14],[-10,-20],[-8,-42]],color)
 c.restore()
}
export function matsuzakaya(c,x,y,r,color='#1f2024'){
 c.save();c.translate(x,y);c.scale(r/100,r/100);c.strokeStyle=color;c.lineWidth=15;c.beginPath();c.arc(0,0,92,0,TAU);c.stroke()
 for(const a of [0,1,2,3]){c.save();c.rotate(PI/4+a*PI/2);c.fillStyle=color;c.fillRect(-60,-56,120,15);c.restore()}
 text(c,'藤',0,2,52,color,{weight:800,font:'"Hiragino Mincho ProN","Yu Mincho",serif'});c.restore()
}
// ミャクミャク。赤い輪に目が五つ、青い顔と体。白黒は暖簾用。
export function myaku(c,x,y,s,{mono=false,bags=false,sit=false}={}){
 const r=mono?'#24252a':red,b=mono?'#f2f0ec':blue,w='#f7f8fa',e=mono?'#24252a':'#1d62ae'
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 c.fillStyle=mono?r:b
 if(sit){disc(c,0,62,34,c.fillStyle,34);disc(c,-30,88,17,c.fillStyle);disc(c,30,88,17,c.fillStyle)}
 else{path(c,[[-30,34],[30,34],[34,78],[46,116],[18,118],[6,92],[-6,92],[-16,118],[-46,116],[-34,78]],c.fillStyle);path(c,[[-28,38],[-78,34],[-86,52],[-30,62]],c.fillStyle);path(c,[[28,38],[78,34],[86,52],[30,62]],c.fillStyle)}
 for(let i=0;i<11;i++){const a=i/11*TAU;disc(c,52*cos(a),-18+50*sin(a),i%3?23:27,r)}disc(c,0,-18,52,r,50)
 disc(c,0,-14,37,b,33);path(c,[[-25,-26],[-8,-32],[8,-32],[25,-26],[22,4],[0,16],[-22,4]],b)
 c.fillStyle=w;c.beginPath();c.moveTo(-20,-14);c.quadraticCurveTo(0,-4,20,-14);c.quadraticCurveTo(14,14,0,14);c.quadraticCurveTo(-14,14,-20,-14);c.fill()
 for(const [X,Y,R,A,B]of [[4,-78,15,3,-4],[-46,-52,14,-3,-3],[56,-26,14,5,2],[-60,2,12,-3,3],[36,30,14,3,4]]){disc(c,X,Y,R,w);disc(c,X+A,Y+B,R*.5,e)}
 if(bags)for(const q of [-1,1]){c.save();c.translate(q*96,56);c.rotate(q*-.22);path(c,[[-24,-20],[24,-20],[24,30],[-24,30]],red);path(c,[[q*24,-20],[q*24,30],[q*2,30]],blue);curve(c,[[-10,-20],[-8,-38],[8,-38],[10,-20]],red,4);c.restore()}
 c.restore()
}
export const words=['あめ','うちわ','えんぴつ','おかし','おもちゃ','かさ','かすてら','がちゃがちゃ','かっぱ','かばん','かみかざり','ぐいのみ','くつした','けしごむ','こうげいひん','ざっか','じしゃく','じんべい','すいとう','せんす','せんぷうき','せんべい','ちゃわん','つまみ','てちょう','てぬぐい','にんぎょう','ぬいぐるみ','はぶらし','はんこ','ばんそうこう','ひがさ','びじゅつひん','ふうせん','ふうりん','ぶんぐ','ぼうし']
// 窓の提灯。上から下、左から右。来場者の接写の並び。
export const windowWords=[[21,22,23,24,25,26,27,28,29],[10,11,12,13,14,15,16,17,18],[11,0,1,2,3,4,5,6,7],[28,29,30,31,32,33,34,35,36],[17,18,19,20,21,22,23,24,25]]
// 会計の提灯。右の列から五十音順に7段。
export const wallWords=[[28,29,30,31,32,33,34],[21,22,23,24,25,26,27],[14,15,16,17,18,19,20],[7,8,9,10,11,12,13],[0,1,2,3,4,5,6]]

export function prints(b){
 const C={},cell=b.cell
 C.white=cell(8,8,(c,w,h)=>fill(c,w,h,'#fff'))
 // 東ゲート店。袋と片脚を上げた姿。入口板は10月、暖簾は店舗の右端の接写の単色刷り。
 C.sign=cell(1402,414,(c,w,h)=>{
  fill(c,w,h,'#eef0f3');shopping(c,148,49,272)
  const type=(t,x,y,w,h,color)=>{
   c.save();c.font='700 120px '+latin;c.textBaseline='alphabetic';c.textAlign='left'
   const m=c.measureText(t);c.translate(x,y);c.scale(w/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
   c.fillStyle=color;c.fillText(t,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);c.restore()
  }
  type('EXPO2025',440,122,473,72,'#595757')
  c.fillStyle='#0068b6';c.fillRect(440,215,816,2.3)
  type('OFFICIAL',440,236,451,76,'#e60012');type('STORE',912,236,335,76,'#0068b6')
 },.8)
 C.entrance=cell(420,580,(c,w,h)=>{
  const ink='#202124',paper='#edeef1'
  fill(c,w,h,paper);c.strokeStyle=ink;c.lineWidth=9;c.beginPath();c.moveTo(188,96);c.lineTo(51,96);c.moveTo(121,31);c.lineTo(51,96);c.lineTo(121,161);c.stroke()
  text(c,'入口',298,69,65,ink,{weight:500,spread:6});text(c,'Entrance',299,136,31,ink,{weight:400,font:latin,spread:2})
  text(c,'大丸松坂屋百貨店',210,185,20,ink,{weight:500,spread:1})
  shopping(c,131,208,158,{ink,paper})
  text(c,'EXPO2025',210,388,22,ink,{weight:700,font:latin})
  c.fillStyle=ink;c.fillRect(141,403,138,1.8)
  text(c,'OFFICIAL',210,424,29,ink,{weight:700,font:latin});text(c,'STORE',210,458,29,ink,{weight:700,font:latin})
 })
 // 大暖簾は8枚。両端の縦書きと二つの紋。
 C.noren=cell(1640,600,(c,w,h)=>{
  fill(c,w,h,'#f1efea');const p=w/8;for(let i=0;i<26;i++){c.fillStyle=`rgba(120,112,100,${.008+.008*((i*5)%3)})`;c.fillRect((i*67)%w,0,8+(i*13)%22,h)}
  daimaru(c,2*p,330,112);matsuzakaya(c,6*p,330,112)
  text(c,'THE',100,336,25,'#27282c',{weight:800,font:impact});text(c,'PERFECT',100,364,25,'#27282c',{weight:800,font:impact});text(c,'うれしい',100,396,25,'#27282c',{weight:900});hare(c,102,452,.36,false);text(c,'SOU',100,532,24,'#27282c',{weight:800,font:impact});text(c,'VENIRS',100,558,24,'#27282c',{weight:800,font:impact})
  const mid=7*p+100
  column(c,'大丸松坂屋百貨店',mid,229,20,'#2b2c30',{weight:500,step:1.12})
  shopping(c,mid-36,420,72,{ink:'#242322',paper:'#f1efea'})
  text(c,'EXPO2025',mid,504,10,'#26272b',{weight:700,font:latin})
  c.fillStyle='#26272b';c.fillRect(mid-32,511,64,1)
  text(c,'OFFICIAL',mid,521,13,'#26272b',{weight:700,font:latin});text(c,'STORE',mid,538,13,'#26272b',{weight:700,font:latin})
 },.92)
 // 出口の暖簾。遠景では白地と丸い印1つまで。印の中身は読めないため、塗りの濃淡だけを置く。
 C.norenOut=cell(420,300,(c,w,h)=>{fill(c,w,h,'#ebe9e4');c.strokeStyle='#3a3b40';c.lineWidth=12;c.beginPath();c.arc(236,170,58,0,TAU);c.stroke();disc(c,236,170,30,'rgba(58,59,64,.55)')})
 C.hours=cell(560,398,c=>{const q='rgba(245,246,248,.96)';text(c,'営業時間',12,34,32,q,{weight:500,align:'left'});text(c,'Open Hours',156,36,25,q,{weight:400,font:latin,align:'left'});text(c,'9:00−21:30',10,84,52,q,{weight:500,font:latin,align:'left'});text(c,'最終入店は21時まで',12,130,26,q,{weight:500,align:'left'});text(c,'Entry until 21:00',282,130,21,q,{weight:400,font:latin,align:'left'})
  ;[[42,196,1,'お支払いに現金は','ご使用になれません','Cash is not Accepted'],[42,274,1,'店内は飲食禁止','','Do not eat'],[318,196,0,'現金チャージ機が','店内にございます','Charge Machine'],[318,274,0,'防犯カメラ作動中','','CCTV in Operation']].forEach(([x,y,no,a,e,f],i)=>{disc(c,x,y,30,'#eef0f2');c.fillStyle='#2b2c30';i===2?text(c,'CHARGE',x,y-8,11,'#2b2c30',{weight:800,font:latin}):c.fillRect(x-14,y-10,28,18);if(no){c.strokeStyle='#cf2430';c.lineWidth=6;c.beginPath();c.arc(x,y,28,0,TAU);c.moveTo(x-20,y-20);c.lineTo(x+20,y+20);c.stroke()}text(c,a,x+42,y-16,17,q,{weight:500,align:'left'});if(e)text(c,e,x+42,y+3,17,q,{weight:500,align:'left'});text(c,f,x+42,y+(e?22:5),13,q,{weight:400,font:latin,align:'left'})});text(c,'Daimaru Matsuzakaya',60,360,20,q,{weight:500,font:latin,align:'left'});disc(c,36,360,12,q)})
 C.notice=[0,1,2].map(i=>cell(200,144,(c,w,h)=>{fill(c,w,h,'#eceef0');rows(c,24,22,150,1,1,13,'#4a4d54');rows(c,24,52,150,4,18,5);if(i===1){c.strokeStyle='#5a5d64';c.lineWidth=4;c.strokeRect(74,70,48,48)}}))
 C.cashier=cell(620,152,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e9dfc9');g.addColorStop(.5,'#fff6e2');g.addColorStop(1,'#e2d5bb');fill(c,w,h,g);disc(c,176,76,38,'#1c1d20');text(c,'¥',176,78,54,'#fff4df',{weight:700,font:latin});text(c,'CASHIER',382,78,66,'#26272a',{weight:500,font:'"Gill Sans","Avenir Next",Optima,Helvetica,sans-serif',width:310})})
 C.number=Array.from({length:10},(_,i)=>cell(66,78,(c,w,h)=>{fill(c,w,h,'#eceded');text(c,String(i+1),33,41,58,'#1d1e21',{weight:500,font:latin})}))
 C.bag=cell(200,254,(c,w,h)=>{fill(c,w,h,'#e9ebee');for(let i=0;i<10;i++)disc(c,(i*61)%200,20+((i*37)%90),10+(i*7)%17,i%2?red:'#2461b8',8+(i*5)%19,i);c.fillStyle='#e9ebee';c.fillRect(14,118,172,82);text(c,'EXPO2025',100,146,30,ink,{weight:700,font:latin});text(c,'OFFICIAL STORE',100,176,19,red,{weight:700,font:latin})})
 C.thanks=cell(620,142,(c,w,h)=>{c.shadowColor='rgba(255,240,205,.9)';c.shadowBlur=16;text(c,'ありがとう',310,72,108,'#fff8e8',{weight:600,spread:12,width:580})})
 // 塗り壁に線で刻んだ風神。写真は右下が切れるため、見えた渦・頭・腕の線の流れだけを写す。
 C.relief=cell(700,760,c=>{
  // 来場者写真の線を画素座標でなぞり、同じ流れで組む。溝の暗い線の下に光る縁を添える。
  const lines=[[[500,215],[492,160],[530,100],[610,65],[700,62],[780,98],[830,150],[850,192]],[[590,150],[640,122],[720,128],[782,165],[802,200]],[[845,182],[850,140],[896,112]],[[790,46],[830,66],[862,48]],[[490,200],[512,242],[556,258]],[[600,172],[648,140],[704,150]],[[606,204],[648,168],[694,168]],[[614,236],[640,196],[676,186]],[[598,258],[622,262],[640,240]],[[676,226],[668,200],[690,186],[714,200],[712,230],[686,240],[680,220],[694,208]],[[728,192],[780,184],[822,200],[862,190]],[[862,200],[892,242],[902,282],[928,302]],[[850,216],[872,262],[902,302]],[[760,232],[792,220],[816,246],[800,282],[760,302],[748,334]],[[740,250],[772,250],[784,270],[752,290],[738,320]],[[830,222],[842,262],[820,302],[780,312]],[[566,240],[600,282],[642,302],[664,288]],[[640,250],[632,278],[652,290],[668,270]],[[560,312],[592,342],[642,352],[684,330]],[[550,342],[572,318],[590,330]],[[650,362],[700,382],[742,350],[792,330],[842,340],[892,372]],[[680,392],[732,412],[782,400],[832,420],[800,442],[760,432],[700,402]],[[842,342],[872,330],[896,360],[880,382],[862,362]],[[720,340],[752,372],[802,360],[832,378]],[[770,352],[784,340],[800,352]],[[610,300],[618,326],[640,330]],[[700,270],[716,300],[706,330]],[[820,120],[800,100],[806,84]]]
  for(let k=0;k<6;k++)lines.push([[596+7*k,196+15*k],[646+5*k,160+13*k],[712+3*k,162+11*k]],[[806+8*k,206+11*k],[830+8*k,248+9*k],[846+9*k,300+5*k]],[[676+25*k,372+5*(k%2)],[690+25*k,400-4*(k%3)],[716+25*k,384]])
  const at=([x,y])=>[(x-478)*1.5+8,(y-36)*1.72+8]
  for(const [q,dx,w]of [['rgba(244,226,176,.62)',4.5,8],['rgba(44,34,18,.92)',0,7.5]])lines.forEach((l,i)=>curve(c,l.map(p=>at(p).map(v=>v+dx)),q,w*(i%3?.8:1.2)))
 })
 // 屏風。金の縁、かすんだ雲、下に里の情景。
 C.screen=Array.from({length:6},(_,i)=>cell(180,500,(c,w,h)=>{
  // 金の押さえの内に生成りの紙。中ほどに霞の細い帯がたなびく。
  fill(c,w,h,'#b39c70');for(let j=0;j<60;j++){c.globalAlpha=.10;disc(c,(j*67)%w,(j*43)%h,9,j%2?'#e8cf9c':'#7a5c2c',4)}c.globalAlpha=1;fill2(c,9,66,w-18,h-100,'#eae5dc')
  for(let j=0;j<26;j++){const q=[196,214,262,276,344,430][j%6]+(j*5)%17;c.globalAlpha=.13;disc(c,20+(j*61+i*37)%(w-40),q,34+(j*13)%26,'#c98f5c',4+(j%3)*2)}c.globalAlpha=1
  const y=330;curve(c,[[12,y+60-i*4],[70,y+16+i*3],[130,y+40],[166,y+12]],'#a3bfb4',11);curve(c,[[14,y+92],[80,y+60],[166,y+74]],'#c3d2c4',9)
  if(i%2){path(c,[[60,y+30],[104,y-6],[156,y+24],[156,y+34],[60,y+40]],'#6d5747');for(const x of [72,96,120,144])fill2(c,x,y+34,4,56,'#7b6350');fill2(c,62,y+88,96,6,'#b9a27e')}else{path(c,[[40,y+70],[120,y+40],[166,y+66],[84,y+104]],'#7fa287',['#4f7a5d',3]);for(let j=0;j<4;j++)curve(c,[[52+j*28,y+68-j*4],[52+j*28,y+30-j*4]],'#5a7f61',4)}
  for(let j=0;j<4;j++){const x=30+((j*47+i*31)%120),z=y+104+(j%2)*15;path(c,[[x,z-14],[x+7,z],[x-7,z]],['#b8443c','#3f6fa6','#4c8a7c','#2d2f3a'][j]);disc(c,x,z-17,4,'#d9b594')}
  if(i<3)for(let j=0;j<16;j++)disc(c,20+(j*37)%130,y-26+(j*17)%44,7,j%3?'#c98a92':'#a65a55',5)
  else for(let j=0;j<11;j++)disc(c,120+(j*19)%56,y-8+(j*13)%60,9,'#5f8468',5)
 }))
 C.masks=[['ほな','Good Bye'],['げんきでな','Stay Well'],['きーつけてやー','Take Care'],['またあおな','See You'],['おおきに','Thank You']].map(([a,e])=>cell(210,72,c=>{text(c,a,105,24,29,'#e8d9b9',{weight:500,width:200});text(c,e,105,56,16,'#cbbd9f',{weight:400,font:latin})}))
 // 力士の背の発光文字板。同じ文を縦に重ねる。
 C.neon=cell(700,170,(c,w,h)=>{fill(c,w,h,'#303339');c.shadowColor='#ff2a42';c.shadowBlur=7;text(c,'ようこそ',366,90,142,'#ff5560',{weight:200,spread:20,width:660})})
 C.yagura=cell(120,520,c=>{c.shadowColor='#dfe9ff';c.shadowBlur=9;column(c,'ようこそ',60,8,112,'#f6f9ff',{weight:300,step:1.1})})
 C.crest=cell(330,160,c=>{daimaru(c,80,80,70,'#eceded');matsuzakaya(c,246,80,70,'#eceded')})
 C.gallery=cell(300,220,c=>{text(c,'G A L L E R Y',150,34,20,'#eceded',{weight:500,font:latin});text(c,'01',150,130,150,'#eceded',{weight:800,font:latin})})
 C.g01=cell(100,70,c=>text(c,'01',50,36,56,'#eceded',{weight:700,font:latin}));C.g02=cell(150,150,(c,w,h)=>{fill(c,w,h,'#1c3f94');text(c,'02',75,78,78,'#f2f4f8',{weight:700,font:latin})})
 C.gelato=cell(560,120,(c,w,h)=>{fill(c,w,h,'#eceae6');text(c,'GELATO PIQUE',280,62,50,'#5a5450',{weight:400,font:'Optima,"Avenir Next",Helvetica,sans-serif',spread:7,width:500})})
 C.creators=cell(560,120,(c,w,h)=>{fill(c,w,h,'#eceae6');rows(c,60,34,440,1,1,20,'#6c6864');text(c,"Japan Creator's Directions",280,86,24,'#5a5450',{weight:500,font:latin})})
 C.windPanel=cell(300,430,(c,w,h)=>{fill(c,w,h,'#26282c');text(c,'風神雷神',150,62,58,'#f0efe9',{weight:700,font:'"Hiragino Mincho ProN","Yu Mincho",serif'});rows(c,40,116,220,3,24,8,'#a6a49e');for(const x of [48,166]){fill2(c,x,216,86,86,'#eceae4');for(let i=0;i<36;i++)if((i*7+x)%3)fill2(c,x+7+(i%6)*12,223+Math.floor(i/6)*12,11,11,'#26282c')}rows(c,60,338,180,2,22,7,'#a6a49e')})
 C.license=cell(620,190,(c,w,h)=>{fill(c,w,h,'#f0c62e');text(c,'2025大阪・関西万博公式ライセンス商品',310,30,26,'#2b2a26',{weight:700,width:560});for(let i=0;i<6;i++){const x=62+i*100,y=110+(i%2)*16;for(let j=0;j<8;j++)disc(c,x+27*cos(j/8*TAU),y+25*sin(j/8*TAU),12,[red,'#9ed6c6','#c92a3a','#eea3b2','#8c78b8','#c53a3a'][i]);disc(c,x,y,22,'#f7efe2');disc(c,x-8,y,3,'#33302c');disc(c,x+8,y,3,'#33302c')}})
 // 大提灯。右の一つは「にっぽん」と兎、もう一つは「大阪」。
 C.lampNippon=cell(300,420,c=>{const k='#24252a';text(c,'THE',150,40,42,k,{weight:800,font:impact});text(c,'PERFECT',150,84,42,k,{weight:800,font:impact});text(c,'にっぽん',150,138,50,k,{weight:900,width:210});disc(c,146,214,46,'#d8242c');hare(c,150,250,.95,true);text(c,'SOU',150,330,48,k,{weight:800,font:impact});text(c,'VENIRS',150,382,48,k,{weight:800,font:impact})})
 C.lampOsaka=cell(300,420,c=>{const k='#24252a';text(c,'THE',150,40,42,k,{weight:800,font:impact});text(c,'PERFECT',150,84,42,k,{weight:800,font:impact});text(c,'大阪',150,196,100,'#c9242c',{weight:900});text(c,'SOU',150,330,48,k,{weight:800,font:impact});text(c,'VENIRS',150,382,48,k,{weight:800,font:impact})})
 // 会計上の輪の提灯。読めた文言のみ。
 const lamp=(t,mix)=>cell(110,300,c=>{let y=16;for(const [s,q]of mix){column(c,s,55,y,58,q,{weight:900,step:1.02});y+=s.length*59}})
 C.open=lamp('',[['営業中','#201a18']]);C.patch=cell(110,300,c=>{column(c,'必死の',55,4,46,'#cf2730',{weight:900,step:1});column(c,'パッチで',55,146,38,'#201a18',{weight:900,step:1})});C.nanya=cell(110,300,c=>{column(c,'なんや',55,2,48,'#cf2730',{weight:900,step:1});column(c,'かんや',55,150,48,'#201a18',{weight:900,step:1})})
 C.words=words.map(t=>cell(58,150,c=>{const n=t.length,s=Math.min(38,144/n);column(c,t,29,(150-s*1.02*n)/2,s,'#33302b',{weight:500,step:1.02})},.8))
 // 風神雷神、雲、力士。立体の正面へ平行に投影する原画。
 C.raijin=cell(560,420,(c,w,h)=>figure(c,w,h,'#d3281c','#f0532d','#4a0e08'));C.fujin=cell(560,420,(c,w,h)=>figure(c,w,h,'#1657b8','#2f8fe0','#081c46'))
 C.raiface=cell(380,360,(c,w,h)=>face(c,w,h,'#d3281c','#f0532d','#4a0e08',1));C.fuface=cell(380,360,(c,w,h)=>face(c,w,h,'#1657b8','#2f8fe0','#081c46',0))
 C.cloud=cell(620,320,(c,w,h)=>{
  fill(c,w,h,'#8f8474');for(let i=0;i<60;i++){c.globalAlpha=.20;disc(c,(i*97)%w,(i*53)%h,50,i%3?'#15110d':'#d8cbb4',34)}c.globalAlpha=1
  // 渦の内は明るく、外へ墨がにじむ。縁を抜いた太い巻きを一つずつ重ねる。
  for(const [x,y,r,e]of [[60,60,70,1],[560,60,72,-1],[310,52,66,1],[180,112,84,-1],[436,120,86,1],[70,196,78,1],[560,206,80,-1],[306,196,92,1],[180,268,72,-1],[430,276,76,1],[40,300,54,1],[590,306,50,-1]]){
   const g=c.createRadialGradient(x,y,r*.10,x,y,r*1.12);g.addColorStop(0,'rgba(214,202,178,.95)');g.addColorStop(.45,'rgba(140,128,110,.88)');g.addColorStop(.86,'rgba(28,23,18,.94)');g.addColorStop(1,'rgba(20,16,12,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r*1.12,0,TAU);c.fill()
   const p=[];for(let i=0;i<20;i++){const t=i/19,a=e*(t*1.42*TAU+x*.013),q=r*(1-t*.80);p.push([x+q*cos(a),y+q*.88*sin(a)])}curve(c,p,'#16110d',9);curve(c,p,'#efe6d2',4.4)
  }
 })
 // 髪の一枚。根元は墨の細い筋、先は白い和紙で尖る。
 C.spike=cell(110,260,(c,w,h)=>{
  const o=[[32,258],[10,190],[8,140],[26,86],[62,4],[70,70],[96,128],[100,190],[80,258]];c.save();c.beginPath();c.moveTo(...o[0]);for(let i=1;i<o.length;i++){const a=o[i-1],b=o[i];i===4?c.quadraticCurveTo(30,60,...b):i===5?c.quadraticCurveTo(60,40,...b):c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}c.lineTo(80,258);c.closePath();c.clip()
  fill(c,w,h,'#f4efe4');const g=c.createLinearGradient(0,h,0,40);g.addColorStop(0,'rgba(18,14,12,1)');g.addColorStop(.24,'rgba(24,19,16,.62)');g.addColorStop(.50,'rgba(60,52,46,.08)');g.addColorStop(1,'rgba(255,255,255,0)');fill(c,w,h,g)
  for(let i=0;i<15;i++){const x=12+i*6;curve(c,[[x*.72+14,258],[x+(i%3)*3-4,196-(i*29)%50],[x*.7+20,140-(i*37)%60]],'#17120f',i%3?1.8:3.6)}c.restore()
 })
 C.sash=cell(360,60,(c,w,h)=>{fill(c,w,h,'#2f8450');for(let i=0;i<9;i++){disc(c,20+i*42,30,15,'#f0e6c8');disc(c,20+i*42,30,8,i%2?'#d5432e':'#2a5da8');fill2(c,38+i*42,0,5,60,'#f1d469')}fill2(c,0,0,w,6,'#1b1713');fill2(c,0,54,w,6,'#1b1713')});C.sashFu=cell(360,60,(c,w,h)=>{fill(c,w,h,'#e8dcbc');for(let i=0;i<9;i++){path(c,[[i*42,54],[i*42+22,8],[i*42+42,54]],i%2?'#d5432e':'#4a9b5a')}fill2(c,0,0,w,6,'#1b1713');fill2(c,0,54,w,6,'#1b1713')})
 C.rikishi=cell(1100,560,sumo);C.kuma=cell(340,380,kumadori)
 C.flag=cell(250,330,(c,w,h)=>{fill(c,w,h,'#f3f4f6');path(c,[[0,0],[w,0],[w,150],[w*.55,40]],'#1e6bc0');path(c,[[0,h],[0,h-70],[w,h-40],[w,h]],red);myaku(c,96,84,.50);text(c,'OSAKA,KANSAI,JAPAN',26,232,15,ink,{weight:700,font:latin,align:'left',width:176});text(c,'EXPO2025',24,196,42,red,{weight:700,font:latin,align:'left',width:206})})
 // 紺の法被。黒い衿に白抜き、袖口に白い角つなぎ。
 C.happi=cell(400,240,(c,w,h)=>{fill(c,w,h,'#27347c');for(let i=0;i<30;i++){c.globalAlpha=.12;disc(c,(i*83)%w,(i*47)%h,26,i%2?'#151d4e':'#3c4ca0',15)}c.globalAlpha=1
  path(c,[[172,0],[228,0],[206,150],[204,240],[196,240],[194,150]],'#8f9196');for(const s of [-1,1]){const X=x=>200+s*x;path(c,[[X(26),0],[X(54),0],[X(34),150],[X(32),240],[X(2),240],[X(6),150]],'#17181d');for(let i=0;i<4;i++){const x=70+i*32,y=212-(i%2)*10;path(c,[[X(x),y-20],[X(x+22),y],[X(x),y+20],[X(x-22),y]],null,['#eceef4',6]);path(c,[[X(x+4),y-9],[X(x+13),y],[X(x+4),y+9]],null,['#eceef4',4])}}
  column(c,'大阪関西',165,20,24,'#f0f1f5',{weight:700,step:1.12});text(c,'EXPO',232,66,24,'#f0f1f5',{weight:700,font:latin,rot:PI/2+.12});disc(c,157,10,7,'#f0f1f5');disc(c,243,10,7,'#f0f1f5')})
 C.pouch=cell(120,160,(c,w,h)=>{fill(c,w,h,'#eceef1');myaku(c,60,58,.46);text(c,'OSAKA,KANSAI,JAPAN',60,124,9,'#8a5a5e',{weight:600,font:latin,width:92});text(c,'EXPO2025',60,140,19,'#2b2c33',{weight:700,font:latin,width:92})})
 C.happiRed=cell(300,280,(c,w,h)=>{fill(c,w,h,'#b3202b');disc(c,150,120,84,'#e9ebf0');myaku(c,150,118,.62);for(let i=0;i<7;i++)path(c,[[i*46,262],[i*46+23,236],[i*46+46,262],[i*46+23,278]],null,['#e9ebf0',5]);text(c,'EXPO 2025',150,24,27,'#e9ebf0',{weight:700,font:latin})})
 // 額装。ギャラリー02は黄色地に赤い羽織と青い裾の人物、他は同じ壁の色面。
 C.hime=cell(300,390,(c,w,h)=>{const path=soft;
  // 帽子の人物が膝を抱える構図。輪郭の折れ点は展示写真の画素比で置いた。
  const k='#17171a',s='#ece7e2',L=[k,4];fill(c,w,h,'#e3dc1c')
  path(c,[[186,176],[222,158],[238,240],[262,330],[214,344],[196,300],[150,250]],'#22516f',L);path(c,[[10,284],[66,262],[112,280],[114,372],[12,362]],'#22516f',L)
  path(c,[[56,134],[92,98],[124,96],[132,150],[106,182],[90,240],[142,250],[140,292],[114,296],[106,262],[60,268],[12,282],[54,244],[56,212],[32,214]],'#d0241f',L)
  for(const l of [[[74,128],[66,190],[74,250]],[[98,112],[92,170],[80,236]],[[40,210],[58,160],[84,116]],[[108,252],[122,290]]])curve(c,l,k,3.5)
  path(c,[[128,126],[164,136],[196,160],[184,186],[136,214],[100,180]],k)
  path(c,[[134,82],[140,116],[126,122],[132,76]],'#22516f',L);disc(c,164,106,29,s,35,.25);path(c,[[186,78],[204,96],[204,132],[188,146],[196,112],[176,88]],'#22516f',L)
  path(c,[[136,82],[146,60],[172,50],[196,58],[208,84],[190,86],[166,82],[148,92]],k);for(const x of [190,202]){disc(c,x,74,7,red);disc(c,x,74,3.4,'#f3f3f4')}
  path(c,[[98,178],[116,170],[136,212],[196,158],[214,170],[140,220],[120,216]],s,L);path(c,[[204,136],[160,138],[132,158],[124,184],[132,190],[146,168],[208,164]],s,L)
  curve(c,[[150,100],[158,95],[167,99]],k,4);curve(c,[[176,112],[184,109],[190,114]],k,4);disc(c,159,103,4,k);disc(c,183,117,4,k);curve(c,[[158,126],[168,132],[176,130]],k,3);curve(c,[[150,94],[160,88],[170,94]],red,4)
  path(c,[[122,312],[142,290],[160,316],[170,346],[148,346],[118,322]],'#f0efec',L);curve(c,[[134,304],[150,336]],k,4);path(c,[[176,322],[206,318],[216,350],[190,352]],'#f0efec',L);curve(c,[[184,326],[204,346]],k,4)
 })
 C.hime2=cell(260,320,(c,w,h)=>{const path=soft;
  const k='#1a1a1c',s='#ece5da';fill(c,w,h,'#f0dc1a')
  path(c,[[126,142],[160,146],[188,150],[232,216],[244,320],[14,320],[26,214],[58,172],[122,168]],s,[k,5]);path(c,[[46,166],[108,164],[118,204],[218,250],[240,320],[26,320]],k);path(c,[[48,170],[102,168],[110,232],[122,320],[84,320]],'#dd3422');curve(c,[[122,186],[146,196],[162,214]],k,4)
  path(c,[[62,70],[52,116],[62,138],[126,150],[190,142],[190,98],[168,60]],k);path(c,[[96,66],[166,66],[172,108],[154,140],[134,136],[106,112]],s)
  path(c,[[88,58],[166,58],[162,78],[146,70],[132,80],[116,70],[104,84],[90,80]],k)
  path(c,[[44,94],[60,76],[66,112],[52,116]],'#2670c0',[k,4]);path(c,[[186,78],[214,98],[206,122],[190,116]],'#2670c0',[k,4])
  path(c,[[58,24],[78,6],[122,3],[162,12],[182,58],[216,92],[190,82],[126,52],[66,72],[44,98],[60,62]],k);curve(c,[[48,94],[72,66],[126,50],[188,80],[214,96]],'#f3f0ea',3)
  for(const x of [110,154]){curve(c,[[x-11,90],[x,83],[x+11,90]],k,5);disc(c,x,93,6,k);disc(c,x+2,91,2,'#fff')}curve(c,[[130,120],[140,116],[152,119]],k,3.5);curve(c,[[136,127],[146,127]],k,3);disc(c,138,106,1.8,k);disc(c,145,106,1.8,k);myaku(c,232,150,.30)
 })
 C.art=[['#f0e27a','#c8443a','#2c6fae'],['#d8483c','#f3e8d6','#f0c62e'],['#2b4f93','#f1d9b0','#d8483c'],['#efe6d2','#3a8a6c','#c8443a']].map((q,i)=>cell(150,180,(c,w,h)=>{fill(c,w,h,q[0]);myaku(c,75,82,.46);for(let j=0;j<5;j++)disc(c,20+j*28,160-(j%2)*9,9,q[1+j%2])}))
 C.gold=[0,1].map(i=>cell(180,130,(c,w,h)=>{fill(c,w,h,'#c7a14c');if(i){path(c,[[0,92],[60,40],[96,92]],'#e8dcc0');curve(c,[[0,104],[40,44],[92,34],[116,70],[96,84]],'#26406b',15);curve(c,[[92,110],[134,84],[180,104]],'#26406b',11)}else{path(c,[[14,112],[84,28],[104,28],[168,112]],'#a5362a');path(c,[[72,42],[84,28],[104,28],[114,44],[96,38]],'#efe5cf')}fill2(c,0,112,180,18,'#4a5a45')}))
 // 商品。写真で見えた色と版面の割り、名称が読めた物だけ文字を入れる。
 const pack=(w,h,bg,draw)=>cell(w,h,(c,W,H)=>{fill(c,W,H,'#e9eaec');fill2(c,0,0,W,H*.16,'#f7f8fa');disc(c,W/2,H*.08,4,'#6c6f75');fill2(c,W*.07,H*.18,W*.86,H*.76,bg);draw(c,W,H)},.8)
 C.pack=[pack(90,128,'#f4f5f7',(c,w,h)=>myaku(c,w/2,h*.5,.27)),pack(90,128,'#1e5cae',(c,w,h)=>myaku(c,w/2,h*.5,.27)),pack(90,128,'#d9232e',(c,w,h)=>{disc(c,w/2,h*.52,24,'#f2f3f5');myaku(c,w/2,h*.5,.18)}),pack(90,128,'#26282e',(c,w,h)=>{for(let i=0;i<6;i++)disc(c,24+(i%3)*21,h*.38+(i>2?26:0),9,i%2?red:blue)}),pack(90,128,'#f2c9d3',(c,w,h)=>myaku(c,w/2,h*.5,.25)),pack(90,128,'#8fcabf',(c,w,h)=>myaku(c,w/2,h*.5,.25))]
 C.sweet=[cell(160,90,(c,w,h)=>{fill(c,w,h,'#f0c42c');myaku(c,42,40,.28);rows(c,78,28,66,2,17,8,'#5b4715')}),cell(160,90,(c,w,h)=>{fill(c,w,h,'#3f6b45');fill2(c,18,20,56,50,'#e9ecdf');text(c,'茶の菓',118,46,22,'#eef0e2',{weight:600})}),cell(160,90,(c,w,h)=>{fill(c,w,h,'#c92a35');text(c,'HI-CHEW',80,38,28,'#fff',{weight:800,font:latin});rows(c,36,60,88,1,1,9,'#ffd9d4')}),cell(160,90,(c,w,h)=>{fill(c,w,h,'#e9e4d8');for(let i=0;i<14;i++)disc(c,14+(i*23)%134,16+(i*31)%60,7,[red,blue,'#f0c42c','#8fcabf'][i%4])})]
 C.fold=[['#f3f3f1','#d9232e'],['#1d2f63','#e9ebf0'],['#e9e2cf','#1e5cae'],['#2b2c30','#e9ebf0']].map(([a,e])=>cell(130,110,(c,w,h)=>{fill(c,w,h,a);myaku(c,65,50,.3);fill2(c,0,h-8,w,8,'rgba(0,0,0,.16)')}))
 C.shirt=[['#f1f0ec',''],['#1b1c1f','MYAKU'],['#f1f0ec','MYAKU'],['#1d2f63','25']].map(([a,t])=>cell(190,210,(c,w,h)=>{path(c,[[62,6],[78,18],[112,18],[128,6],[184,38],[168,84],[146,74],[148,206],[42,206],[44,74],[22,84],[6,38]],a);if(t)text(c,t,95,96,t==='25'?60:34,a[1]==='f'?'#26272b':'#eceded',{weight:800,font:impact});else myaku(c,95,100,.4);if(t==='MYAKU')text(c,'EXPO2025',95,134,24,a[1]==='f'?'#26272b':'#eceded',{weight:800,font:impact})}))
 C.jersey=cell(230,230,c=>{path(c,[[78,6],[115,30],[152,6],[224,44],[206,104],[180,92],[182,226],[48,226],[50,92],[24,104],[6,44]],'#1d2c66',['#d9cfae',6]);myaku(c,115,92,.42);text(c,'M',115,170,52,red,{weight:900,font:impact})})
 C.card=cell(90,54,(c,w,h)=>{fill(c,w,h,'#f1f1ee');rows(c,10,12,64,2,13,5,'#6b6e74');text(c,'¥',18,42,15,red,{weight:700,font:latin});rows(c,30,38,38,1,1,7,'#3a3c42')})
 C.rack=cell(150,150,(c,w,h)=>{fill(c,w,h,'#f4f5f2');text(c,'X-4',75,78,62,'#26272b',{weight:500,font:latin})})
 return C
}
function fill2(c,x,y,w,h,q){c.fillStyle=q;c.fillRect(x,y,w,h)}
function swirl(c,x,y,r,color,w,shade){if(shade){c.globalAlpha=.5;disc(c,x+4,y+6,r*1.05,shade,r*.92);c.globalAlpha=1}const p=[];for(let i=0;i<22;i++){const t=i/21,a=t*2.2*TAU+x;p.push([x+r*(1-t*.86)*cos(a),y+r*(1-t*.86)*.86*sin(a)])}curve(c,p,color,w)}
// 跳ねる兎。鳥獣戯画風の線画。
function hare(c,x,y,s,filled){
 c.save();c.translate(x,y);c.scale(s,s);const o=[[-74,34],[-46,8],[-24,-12],[8,-18],[34,-26],[48,-44],[66,-40],[76,-28],[62,-18],[48,-12],[40,4],[70,22],[52,24],[24,12],[-8,18],[-34,20],[-58,42]]
 path(c,o,filled?'#fbfaf5':null,['#24252a',5]);curve(c,[[48,-44],[24,-62],[2,-58],[30,-44]],'#24252a',5);curve(c,[[56,-46],[40,-72],[16,-74],[40,-50]],'#24252a',5);disc(c,62,-32,3,'#24252a');c.restore()
}
function figure(c,w,h,a,b,k){
 fill(c,w,h,a);for(let i=0;i<30;i++){c.globalAlpha=.20;disc(c,(i*89)%w,(i*61)%h,52,i%2?b:k,30)}c.globalAlpha=1
 for(const s of [-1,1]){const x=n=>w/2+s*n;brush(c,[[x(10),130],[x(70),118],[x(128),150]],k,7);brush(c,[[x(18),205],[x(76),232],[x(122),200]],k,9);brush(c,[[x(14),262],[x(58),282],[x(96),258]],k,7);brush(c,[[x(140),110],[x(190),150],[x(206),214]],k,9);brush(c,[[x(168),196],[x(220),236],[x(262),222]],k,8);brush(c,[[x(226),130],[x(262),168],[x(270),236]],k,7);for(let j=0;j<4;j++)brush(c,[[x(150+j*26),246-j*9],[x(168+j*25),270-j*8]],k,5)}
 brush(c,[[w/2,196],[w/2+3,318]],k,6);c.globalAlpha=.5;disc(c,w/2-56,176,44,'#ffb27c',22);disc(c,w/2+56,176,44,'#ffb27c',22);c.globalAlpha=1
}
function face(c,w,h,a,b,k,open){
 fill(c,w,h,a);c.globalAlpha=.4;disc(c,w/2,210,110,b,96);c.globalAlpha=1;const X=(s,n)=>w/2+s*n
 for(const s of [-1,1]){
  path(c,[[X(s,18),124],[X(s,58),92],[X(s,122),88],[X(s,136),112],[X(s,84),120],[X(s,40),148]],k);path(c,[[X(s,24),152],[X(s,60),132],[X(s,106),146],[X(s,70),174]],'#f6efda',[k,6]);disc(c,X(s,62),154,13,'#c49a2e');disc(c,X(s,62),154,6,'#141110')
  brush(c,[[X(s,34),196],[X(s,92),190],[X(s,132),232]],k,6);brush(c,[[X(s,108),240],[X(s,120),290],[X(s,72),334]],k,8);path(c,[[X(s,128),70],[X(s,150),20],[X(s,164),84]],'#c89038',[k,5]);path(c,[[X(s,140),160],[X(s,184),136],[X(s,176),214],[X(s,144),214]],b,[k,6])
 }
 path(c,[[w/2-34,176],[w/2-14,122],[w/2+14,122],[w/2+34,176],[w/2+20,204],[w/2-20,204]],b,[k,6]);disc(c,w/2-14,192,6,k);disc(c,w/2+14,192,6,k)
 path(c,[[w/2-86,226],[w/2-40,214],[w/2,224],[w/2+40,214],[w/2+86,226],[w/2+62,open?292:270],[w/2,open?306:280],[w/2-62,open?292:270]],'#2a0c0a',[k,8]);path(c,[[w/2-50,open?284:266],[w/2,open?270:258],[w/2+50,open?284:266],[w/2,open?300:276]],'#d85045')
 for(let i=-4;i<=4;i++)path(c,[[w/2+i*16-7,224],[w/2+i*16+7,224],[w/2+i*16+5,240],[w/2+i*16-5,240]],'#f4ecd2');for(const s of [-1,1]){path(c,[[X(s,60),224],[X(s,78),226],[X(s,64),262]],'#f4ecd2');path(c,[[X(s,34),open?296:276],[X(s,50),open?292:272],[X(s,44),250]],'#f4ecd2')}
}
// 白い体に赤い隈取。腕・胸・腿の線の位置は正面写真から取った。
function sumo(c,w,h){
 fill(c,w,h,'#f7f5f6');const M=(s,[x,y])=>[w/2+s*x*480,h-y*480],r='#c01f2c',k='#3a1b20'
 // 立体の正面と同じ縮尺（1m=480画素、足元が下端）。
 const lines=[[[[.20,.96],[.19,.84],[.125,.71]],10],[[[.29,1.02],[.36,.90],[.46,.81]],12],[[[.42,.73],[.62,.725],[.78,.685],[.90,.70]],9],[[[.03,.655],[.12,.635],[.215,.69]],9],[[[.19,.475],[.32,.485],[.47,.52]],13],[[[.47,.49],[.525,.42],[.555,.16]],9],[[[.645,.45],[.70,.31],[.655,.13]],10],[[[.21,.62],[.185,.55],[.165,.49]],6]]
 for(const s of [-1,1]){
  c.globalAlpha=.24;for(const [x,y,a,b]of [[.16,.70,66,20],[.42,.46,96,20],[.60,.69,76,14],[.62,.30,30,70]])disc(c,...M(s,[x,y]),a,'#7b6a78',b);c.globalAlpha=1
  for(const [p,t]of lines){brush(c,p.map(q=>{const [x,y]=M(s,q);return [x+s*3,y+5]}),k,t*.72);brush(c,p.map(q=>M(s,q)),r,t)}
 }
 curve(c,[M(1,[0,.92]),M(1,[.004,.80])],'#b9aeb2',4);disc(c,...M(1,[0,.60]),6,'#a3949a')
}
function kumadori(c,w,h){
 fill(c,w,h,'#f7f5f6');const X=(s,n)=>w/2+s*n,r='#c5202f',b='#2f7fae'
 for(const s of [-1,1]){
  // 目元の赤い帯は、目玉を散らした粒の連なり。額へ二筋の炎が上がる。
  for(const p of [[[40,120],[56,86],[52,40]],[[78,112],[104,82],[108,46]]])brush(c,p.map(([x,y])=>[X(s,x),y]),r,9)
  for(const [x,y,q]of [[22,150,14],[42,134,17],[68,124,18],[94,128,17],[116,146,15],[112,172,14],[88,184,14],[62,186,13],[36,176,14]])disc(c,X(s,x),y,q,r)
  path(c,[[X(s,34),158],[X(s,62),144],[X(s,92),152],[X(s,64),168]],'#f4f2f1',['#1b1a1d',4]);disc(c,X(s,62),156,8,'#1b1a1d')
  for(const [x,y]of [[44,130],[92,124],[116,160],[52,188],[90,186],[20,152]]){disc(c,X(s,x),y,7,'#f7f7f8');disc(c,X(s,x)+1.5,y,3.2,'#1d62ae')}
  brush(c,[[X(s,26),216],[X(s,58),236],[X(s,88),282]],b,8);brush(c,[[X(s,120),190],[X(s,112),240],[X(s,128),286]],'#8f1a26',6);brush(c,[[X(s,14),312],[X(s,34),322],[X(s,30),350]],b,8);brush(c,[[X(s,26),218],[X(s,20),232]],'#a79aa0',4)
 }
 path(c,[[w/2-40,276],[w/2-10,264],[w/2,268],[w/2+10,264],[w/2+40,276],[w/2,292]],b);curve(c,[[w/2-40,276],[w/2,280],[w/2+40,276]],'#1c3f5c',4);fill2(c,0,0,w,34,'#17171b')
}
