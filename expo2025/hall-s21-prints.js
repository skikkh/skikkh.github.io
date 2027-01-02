// S21 の版面。読める文言だけを文字に起こし、絵と帯は実写の構図を線と面で描く。写真は貼らない。
// 読めない品名・解説・二次元コードは位置と濃淡だけを残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const N=2048
const px={
 face:[0,0,820,700],swan:[830,0,600,700],sea:[1440,0,600,760],
 welcome:[0,710,640,360],mountain:[650,710,640,360],logo:[1440,770,300,300],portrait:[1750,770,280,300],
 menu:[0,1080,480,300],plates:[490,1080,300,300],haru:[800,1080,400,220],exit:[1210,1080,180,180],leave:[1400,1080,360,180],guide:[1770,1080,270,220],
 sauna:[800,1310,360,140],obi:[1170,1310,420,220],crane:[1600,1310,360,400],stitch:[0,1390,300,300],jar:[800,1460,360,200],bag:[0,1700,420,300]
}
export const rect=Object.fromEntries(Object.entries(px).map(([k,[x,y,w,h]])=>[k,[(x+2)/N,(y+2)/N,(x+w-2)/N,(y+h-2)/N]]))
const sans='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'

export function prints(mobile){
 if(typeof document==='undefined')return new T.DataTexture(new Uint8Array([128,128,128,255]),1,1)
 const canvas=document.createElement('canvas'),scale=mobile?.5:1
 canvas.width=canvas.height=N*scale
 const g=pen(canvas.getContext('2d'),letters)
 g.scale(scale,scale)
 let seed=21
 const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 function area(name,draw){
  const [x,y,w,h]=px[name]
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);draw(w,h);g.restore()
 }
 const fill=(c,...r)=>{g.fillStyle=c;g.fillRect(...r)}
 function path(points,c,w){
  g.beginPath();g.moveTo(...points[0])
  for(let i=1;i<points.length;i++){const p=points[i];p.length===2?g.lineTo(...p):p.length===4?g.quadraticCurveTo(...p):g.bezierCurveTo(...p)}
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}
 }
 const oval=(x,y,a,b,c,w,t=0)=>{g.beginPath();g.ellipse(x,y,a,b,t,0,7);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}}
 function text(s,x,y,size,c='#fff',weight=600,align='left',max){
  g.font=`${weight} ${size}px ${sans}`;g.fillStyle=c;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(s,x,y,max)
 }
 // 館のロゴ: ROMANIA / LA ND / TOMORROW / EXPO 2025 OSAKA。中央の4字は縞で組まれる。
 function logo(x,y,s,c){
  g.save();g.translate(x,y);g.scale(s,s)
  text('ROMANIA',4,40,43,c,900,'left',205)
  g.save();g.translate(232,48);g.rotate(Math.PI/2);text('TOMORROW',0,0,38,c,900,'left',212);g.restore()
  g.lineWidth=5;g.inkShapes=1
  for(let i=0;i<5;i++){
   const q=i*9
   path([[8+q,52],[8+q,146-q],[92,146-q]],c,5)
   path([[104+q,150],[104+q,96],[104+q,56+q,154,56+q],[204-q,56+q,204-q,96],[204-q,150]],c,5)
   path([[8+q,254],[8+q,160+q],[52,160+q,92-q,204],[92-q,254]],c,5)
   path([[104,160+q],[150,160+q],[204-q,164+q,204-q,207],[204-q,250-q,150,254-q],[104,254-q]],c,5)
  }
  g.inkShapes=0;text('EXPO 2025 OSAKA',4,284,24,c,800,'left',205)
  g.restore()
 }
 area('logo',(w,h)=>{fill('#000',0,0,w,h);logo(22,6,1,'#fff')})
 area('welcome',(w,h)=>{
  fill('#07150f',0,0,w,h)
  for(let i=0;i<620;i++){const x=rnd()*w,y=rnd()*h,k=x>340?1:.45;oval(x,y,3+rnd()*14,2+rnd()*7,`rgba(${18+rnd()*60*k|0},${50+rnd()*110*k|0},${18+rnd()*34|0},.42)`,0,rnd()*3)}
  path([[350,0],[372,120,356,220],[372,300,330,360],[640,360],[640,300],[520,250,470,190],[430,120,440,0]],'rgba(8,22,26,.75)')
  for(let i=0;i<34;i++)path([[438+rnd()*36,132],[430+rnd()*30,190,404+rnd()*60,250]],'rgba(205,226,232,.34)',1.4)
  logo(26,12,.235,'#fff')
  text('WELCOME TO THE ROMANIAN',26,122,25,'#fff',900,'left',300);text('MAGIC BOX!',26,150,25,'#fff',900,'left',130)
  ;['Where nature, innovation, and tradition awake your senses.','A multisensory journey through Romania, Land of Tomorrow.','Feel. Discover. Connect.'].forEach((s,i)=>text(s,28,174+i*12.6,10.6,'#f4f7f4',500,'left',312))
  text('Entry in groups of 50 persons every 40 minutes.',28,220,11,'#fff',800,'left',262);text('Thank you for your understanding',28,233,11,'#fff',800,'left',190)
  ;['ルーマニアのマジックボックスへようこそ！','多感覚の経験は興味とイマジネーション目覚めさせます。','ご案内は40分ごとに50名ずつのグループで行っております。','ご理解とご協力のほど、よろしくお願いいたします。','楽しみください！','旅は、今から始めます。'].forEach((s,i)=>text(s,28,262+i*13.4,10.6,'#f4f7f4',600,'left',290))
 })
 area('mountain',(w,h)=>{
  const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#1d86c9');s.addColorStop(1,'#8fd0ea');g.fillStyle=s;g.fillRect(0,0,w,h)
  for(let l=0;l<3;l++){
   const p=[[0,h]],y0=[130,190,265][l];for(let x=0;x<=w;x+=16)p.push([x,y0-[92,62,40][l]*Math.abs(Math.sin(x*.0052*(l+1)+l*1.7))-rnd()*17]);p.push([w,h])
   path(p,['#4c5568','#5d5348','#3c4231'][l])
   for(let i=0;i<150;i++){const x=rnd()*w,y=y0+rnd()*90;path([[x,y],[x+8+rnd()*22,y+16+rnd()*30]],`rgba(${l?170:205},${l?150:208},${l?110:215},.2)`,2)}
  }
 })
 area('menu',(w,h)=>{
  // 来場者の写真（2025年9月3日）で読めた飲み物の画面。値段は卓上の献立とも合う。値段の見出しは読めないので空ける。
  fill('#05081c',0,0,w,h);const cyan='#3aa7e6'
  logo(11,18,.16,'#e8ecf6')
  text('Expo 2025 Osaka',60,38,22,cyan,800,'left',175);text('| MENU',244,38,22,'#fff',900,'left',78);text('万博メニュー',60,71,20,cyan,400,'left',115)
  ;[[16,105,'Drinks | ドリンク','Lemon Squash','レモンスカッシュ'],[170,101,'Drinks | ドリンク','Frappe','フラッペ']].forEach(([x,y,...s])=>s.forEach((t,i)=>text(t,x,y+i*10.3,9,cyan,i?400:700)))
  const item=(x,p,y,en,jp,yen)=>{en.forEach((t,i)=>text(t,x,y+i*9,9.4,'#fff',800,'left',88));text(jp,x,y+en.length*9.6,8.8,'#dfe5f2',400,'left',88);text(yen,p,y+4,12.5,'#fff',800,'left',36)}
  item(17,115,141,['Lemon Squash'],'レモンスカッシュ','¥1,090');item(17,115,166,['Red Lemon Squash'],'レッドレモンスカッシュ','¥1,210')
  item(17,115,191,['Blue Lemon Squash'],'ブルーレモンスカッシュ','¥1,210');item(17,115,216,['Romanian (three-color)','squash'],'ルーマニア三色スカッシュ','¥1,450')
  item(172,273,138,['Lemon Frappe'],'レモンフラッペ','¥1,210');item(172,273,163,['Red Frappe'],'レッドフラッペ','¥1,210')
  item(172,273,188,['Blue Frappe'],'ブルーフラッペ','¥1,210');item(172,273,214,['Romanian three-color','frappe'],'ルーマニア三色フラッペ','¥1,820')
  // 右の波の飾り。窓の映り込みで見えない右端は、卓上の献立の同じ飾りに合わせて画面の端まで延ばす。色は元の画面にあった生成りのまま（卓上の献立でも白）。
  g.lineCap='round'
  for(const p of [[[353,91],[372,46,414,19],[446,0,480,-14]],[[340,143],[366,142,380,102],[402,44,480,8]],[[328,182],[364,184,386,138],[410,76,480,40]],[[331,233],[374,226,396,166],[420,104,480,74]],[[393,300],[392,214,424,166],[448,128,480,110]],[[421,300],[420,236,444,196],[460,168,480,152]],[[446,300],[446,250,462,224],[470,208,480,198]]]){
   path(p,'#f1e8d8',10)
  }
  g.lineCap='butt'
 })
 area('plates',(w,h)=>{
  fill('#5a5c86',0,0,w,h);for(let i=0;i<7;i++)fill('rgba(30,30,66,.35)',i*46,0,3,h)
  oval(150,152,62,64,'#cfd2e6');oval(150,152,45,46,'#e6e8f2');oval(150,152,32,33,'#6b1f16');for(let i=0;i<120;i++){const t=rnd()*7,r=rnd()*29;oval(150+r*Math.cos(t),152+r*Math.sin(t),3,2,rnd()>.5?'#8f3220':'#4a120f')}
  for(const [x,y,c] of [[84,52,'#dfe3f4'],[190,36,'#e8e6e2'],[262,120,'#dcdff0'],[240,232,'#9aa07a'],[128,268,'#d8d4c4'],[44,164,'#eceef6']]){oval(x,y,50,51,'#c6cae2');oval(x,y,40,41,c)}
 })
 // 銀色の金属板に白い文字。左は暗く、右は明るい店内が映る。
 area('haru',(w,h)=>{const s=g.createLinearGradient(0,0,w,h);s.addColorStop(0,'#241f1f');s.addColorStop(.55,'#5d5a5a');s.addColorStop(1,'#a9adb0');g.fillStyle=s;g.fillRect(0,0,w,h);text('HARU',18,120,120,'#f4f6f7',500,'left',350);text('RESTAURANT',20,186,52,'#f4f6f7',600,'left',350)})
 const runner=(x,y,s,flip,c)=>{
  g.save();g.translate(x,y);g.scale(s*(flip?-1:1),s)
  oval(8,-34,8,8,c);path([[2,-22],[-10,-4],[-4,12],[-20,34]],c,9);path([[-6,8],[12,18],[8,38]],c,9);path([[0,-20],[18,-12],[24,2]],c,7);path([[-2,-20],[-20,-16],[-24,0]],c,7);g.restore()
 }
 area('exit',(w,h)=>{fill('#e9f5ee',0,0,w,h);fill('#0a9a55',8,8,w-16,h-16);fill('#eefaf2',100,24,56,132);runner(84,96,1.3,false,'#eefaf2')})
 area('leave',(w,h)=>{fill('#eef2ef',0,0,w,h);fill('#0a9a55',12,12,168,156);runner(122,94,1.25,true,'#eefaf2');path([[70,90],[24,90]],'#eefaf2',13);path([[50,62],[20,90],[50,118]],'#eefaf2',13)})
 area('guide',(w,h)=>{
  fill('#0b0c0e',0,0,w,h);const c='#dfe2e4',code=(x,y)=>{fill('#8d9195',x,y,40,40);fill('#6c7074',x+4,y+4,32,32)}
  text('EXIT',112,44,24,c,700);path([[190,52],[190,20]],c,5);path([[178,32],[190,18],[202,32]],c,5);code(220,12)
  code(10,84);path([[96,118],[96,94],[74,94]],c,5);path([[84,82],[70,94],[84,106]],c,5);oval(128,96,6,9,c);path([[128,96],[128,124]],c,5);path([[144,84],[144,124]],c,5);path([[139,84],[139,98],[149,98],[149,84]],c,3)
  text('レストラン',166,104,18,c,700);text('RESTAURANT',168,120,11,c,500)
  text('展示',44,176,25,c,700);text('EXHIBITION',34,196,13,c,500);g.strokeStyle=c;g.lineWidth=4;g.strokeRect(126,156,38,25);path([[122,190],[168,190]],c,5)
  path([[188,190],[188,162],[188,150,197,150],[206,150,206,162],[206,186]],c,5);path([[197,178],[206,190],[215,178]],c,4);code(224,152)
 })
 area('sauna',(w,h)=>{const s=g.createLinearGradient(0,0,w,h);s.addColorStop(0,'#d98a3a');s.addColorStop(.5,'#c0702a');s.addColorStop(1,'#d58238');g.fillStyle=s;g.fillRect(0,0,w,h);logo(14,8,.42,'#4b3d86');text('Small-scale',130,48,35,'#38306a',700,'left',214);text('salt sauna',130,84,35,'#38306a',700,'left',200);text('小型の塩サウナ',130,121,30,'#38306a',600,'left',214)})
 const ivory='#e3dac6',ink='#171a22',blue='#3c5561'
 area('obi',(w,h)=>{
  fill(ink,0,0,w,h)
  for(let i=0;i<120;i++)oval(rnd()*w,rnd()*h,6+rnd()*9,5+rnd()*7,`rgba(72,100,112,${.25+rnd()*.4})`,0,rnd()*3)
  for(const y of [0,h-26]){fill(ink,0,y,w,26);for(let x=8;x<w;x+=30){for(let i=0;i<2;i++){g.beginPath();g.arc(x+12,y+13,10-i*4.5,i,i+5);g.strokeStyle=ivory;g.lineWidth=3;g.stroke()}path([[x+18,y+22],[x+30,y+4]],ivory,3)}}
  const diamond=(x,y,a,b,c,l)=>path([[x-a,y],[x,y-b],[x+a,y],[x,y+b],[x-a,y]],c,l)
  for(const x of [30,262]){
   for(let i=-7;i<=7;i++)for(const s of [-1,1])path([[x+i*17-9,h/2+s*(82-Math.abs(i)*9.5)],[x+i*17,h/2+s*(100-Math.abs(i)*9.5)],[x+i*17+9,h/2+s*(82-Math.abs(i)*9.5)]],ivory)
   diamond(x,h/2,122,74,ink);for(let i=0;i<5;i++)diamond(x,h/2,112-i*23,66-i*13.5,ivory,i%2?3:7)
   for(const s of [-1,1])for(const t of [-1,1]){diamond(x+s*46,h/2+t*26,24,14,ink);diamond(x+s*46,h/2+t*26,19,11,ivory,4)}
  }
  fill(blue,116,24,64,h-48)
  for(let y=48;y<h-20;y+=42){diamond(148,y,30,20,ivory);diamond(148,y,19,12,ink);diamond(148,y,10,6,ivory);path([[118,y-19],[130,y-13],[118,y-7]],ivory,4);path([[178,y-19],[166,y-13],[178,y-7]],ivory,4)}
 })
 area('crane',(w,h)=>{
  fill('#10151d',0,0,w,h)
  for(let i=0;i<900;i++)oval(rnd()*w,rnd()*h,4+rnd()*6,3+rnd()*5,`rgba(${70+rnd()*40|0},${98+rnd()*40|0},${116+rnd()*40|0},.5)`,0,rnd()*3)
  oval(182,150,140,136,'#111722');oval(182,150,140,136,ivory,3)
  for(const [x,y,r] of [[128,48,30],[215,44,26],[66,120,24],[136,96,20],[252,64,18]])for(let i=0;i<4;i++)oval(x,y,r*(1-i*.24),r*(1-i*.24),'#6f8b99',2.4)
  path([[44,152],[90,146,142,120],[180,82,238,74]],'#b98a3f',5);path([[72,96],[84,128,96,142]],'#b98a3f',4);path([[176,96],[176,60,168,34]],'#b98a3f',4)
  for(const [x,y] of [[168,30],[92,112],[66,152],[142,150],[110,176]]){for(let i=0;i<5;i++)oval(x+9*Math.cos(i*1.257),y+9*Math.sin(i*1.257),7,7,ivory,2);oval(x,y,3,3,ivory)}
  oval(206,118,31,31,ivory,3);oval(206,118,20,20,ivory,2);for(let i=0;i<12;i++)path([[206,118],[206+29*Math.cos(i*.5236),118+29*Math.sin(i*.5236)]],ivory,1.6)
  // 翼を大きく広げた鶴。首は左上、尾は下。
  const wing=(x,y,t,l,k)=>{for(let i=0;i<k;i++){const q=t+i*.105,m=l*(1-.05*Math.abs(i-k*.3));path([[x,y],[x+m*.55*Math.cos(q-.1),y+m*.55*Math.sin(q-.1),x+m*Math.cos(q),y+m*Math.sin(q)],[x+m*.6*Math.cos(q+.09),y+m*.6*Math.sin(q+.09),x,y]],ivory);path([[x,y],[x+m*Math.cos(q),y+m*Math.sin(q)]],'#12161f',1.6)}}
  wing(214,196,-.98,178,8);wing(192,212,2.05,186,9)
  path([[104,100],[150,116,176,150],[196,180,214,196],[206,218,186,214],[160,168,146,140],[128,116,104,100]],ivory)
  for(let i=0;i<9;i++){const q=.35+i*.17;path([[204,210],[204+118*Math.cos(q),210+118*Math.sin(q)]],ivory,9);path([[204,210],[204+118*Math.cos(q),210+118*Math.sin(q)]],'#12161f',1.6)}
  fill('#c3c0b2',0,286,w,4)
 })
 // 青い壁画。渦の中の胎児と水、右下へ流れる線。
 area('sea',(w,h)=>{
  const s=g.createLinearGradient(0,0,w*.3,h);s.addColorStop(0,'#5aa9c4');s.addColorStop(.45,'#1c6f97');s.addColorStop(1,'#0b3a58');g.fillStyle=s;g.fillRect(0,0,w,h)
  for(let i=0;i<340;i++){const x=rnd()*w,y=rnd()*h,l=40+rnd()*120,b=.4+.9*y/h;path([[x,y],[x+l*.3,y+l*b*.6,x+l*.12-22,y+l*b]],`rgba(${rnd()>.55?'196,232,232':rnd()>.4?'30,120,140':'12,52,92'},${.14+rnd()*.3})`,2+rnd()*8)}
  for(let i=0;i<14;i++)oval(276,196,74+i*12,90+i*13,`rgba(200,236,238,${.42-i*.024})`,5,-.2)
  oval(282,198,72,88,'#123f5a');path([[246,150],[286,112,316,156],[340,216,300,258],[262,282,250,240],[238,214,272,206],[296,200,288,176],[268,162,252,184],[232,176,246,150]],'#e6ddd0');oval(272,150,26,24,'#ece4d8')
  path([[150,330],[236,300,286,346],[300,420,226,458],[150,470,132,402],[130,360,150,330]],'rgba(126,164,66,.92)');for(let i=0;i<6;i++)path([[150+i*18,346],[164+i*16,390,150+i*14,446]],'rgba(42,86,52,.75)',4)
  path([[330,280],[420,360,396,470],[372,590,250,690],[330,560,322,430],[300,350,330,280]],'rgba(150,196,186,.55)')
  for(let i=0;i<26;i++)path([[320+rnd()*90,260],[430+rnd()*80,440,300+rnd()*230,760]],`rgba(214,238,232,${.12+rnd()*.25})`,3+rnd()*4)
  for(let x=0;x<w;x+=34)path([[x,70+rnd()*46],[x+18,22+rnd()*44,x+46,60+rnd()*40]],'rgba(235,244,240,.7)',12)
 })
 // 大きな瞳、翼を持つ像、色分けされた顔、緑の横顔、白黒の波線。
 area('face',(w,h)=>{
  fill('#8a3a22',0,0,w,h)
  for(let i=0;i<260;i++)path([[rnd()*w,rnd()*h],[rnd()*w,rnd()*h,rnd()*w*.9,rnd()*h]],`rgba(${rnd()>.5?'206,118,52':rnd()>.5?'70,32,30':'232,170,92'},.16)`,4+rnd()*14)
  path([[0,0],[300,0],[420,40,520,34],[430,120,330,110],[180,170,0,150]],'#b8703a')
  oval(122,118,118,92,'#c9d6dc');oval(122,122,84,82,'#3f82bd');for(let i=0;i<48;i++)path([[122+24*Math.cos(i*.131),122+24*Math.sin(i*.131)],[122+80*Math.cos(i*.131),122+78*Math.sin(i*.131)]],i%2?'#8fc0dc':'#25608f',3);oval(122,122,30,34,'#14171c');oval(108,104,9,10,'#fff')
  // 翼のある像
  for(const s of [-1,1])for(let i=0;i<13;i++){const t=-.95+i*.13;path([[214,270],[214+s*(90+i*3)*Math.cos(t),270+110*Math.sin(t),214+s*(188-i*8)*Math.cos(t),270+(196-i*6)*Math.sin(t)],[214+s*70*Math.cos(t+.2),290+80*Math.sin(t+.2),214,300]],i%2?'#c9c9c6':'#8c8f90')}
  path([[180,250],[214,216,250,250],[270,420,290,640],[150,640],[158,430,180,250]],'#b9b9b4');for(let i=0;i<13;i++)path([[184+i*5.5,262],[176+i*9,430,152+i*11,640]],i%2?'#6b6d6c':'#dedcd4',3.2);oval(214,216,27,34,'#a9a9a4');path([[186,212],[214,168,244,212]],'#77797a',9)
  // 正面の顔
  path([[476,60],[556,28,648,72],[694,190,672,330],[650,440,566,500],[486,440,450,330],[424,170,476,60]],'#d9a35c')
  path([[560,42],[648,72],[694,190,672,330],[650,440,566,500],[574,300,560,42]],'#6f83b8');path([[476,60],[520,44,560,44],[566,150,540,206],[476,214,446,200],[440,120,476,60]],'#e7b23c');path([[450,330],[500,290,556,340],[566,420,566,500],[486,440,450,330]],'#c46f55');path([[600,250],[660,236,672,330],[640,400,596,376],[584,300,600,250]],'#79a36c')
  for(const x of [506,632]){oval(x,226,44,23,'#e9e6dc');oval(x,227,20,20,'#3b7fb4');oval(x,227,9,9,'#111');path([[x-50,226],[x,186,x+48,222]],'#2a1b1b',7);path([[x-56,178],[x,150,x+52,176]],'#33211f',9)}
  path([[568,220],[554,310,544,346],[570,364,598,346]],'#6e3f34',6);path([[510,424],[546,396,566,408],[590,396,622,420],[570,462,510,424]],'#b84f52');path([[510,424],[566,430,622,420]],'#5b2026',4)
  // 緑の横顔
  path([[690,20],[820,0],[820,330],[742,300,706,250],[676,140,690,20]],'#3f6b57');oval(764,96,52,22,'#b9cbb9');path([[708,100],[764,130,814,100]],'#1c2b25',6);path([[716,226],[752,206,794,232],[750,256,716,226]],'#8fae98');path([[742,120],[720,180,738,196]],'#28443a',5)
  // 右下と裾の波線
  path([[820,290],[700,330,640,470],[560,560,430,610],[200,640,60,700],[820,700]],'#e9e4d6')
  for(let i=0;i<34;i++){const y=316+i*15;path([[820,y],[740,y+22+14*Math.sin(i),690-i*6,y+110],[600-i*14,y+190,360-i*16,y+230]],'#15161a',6)}
  for(let i=0;i<16;i++)path([[150+i*8,640],[90+i*14,670,40+i*22,700]],'#15161a',5)
  path([[430,540],[470,500,540,540],[556,600,500,640],[430,620,430,540]],'#e6ded0');for(let i=0;i<9;i++)path([[436+i*13,528],[446+i*11,580,452+i*9,632]],'#24191b',4)
  for(const [x,y] of [[40,330],[46,420],[52,500],[60,580]])for(let i=0;i<7;i++)path([[x,y],[x+(i-3)*9,y-22,x+(i-3)*12,y+24]],'#e7e2da',2.4)
 })
 // 白鳥と流れる布。布は橙・紫・緑・青の順に右へ重なる。
 area('swan',(w,h)=>{
  fill('#6c7276',0,0,w,h)
  for(let i=0;i<70;i++)path([[-10,i*10.5],[120,i*10.5-46+30*Math.sin(i*.5),300,i*10+20*Math.sin(i*.3)],[430,i*10+40,620,i*9]],i%3?'#c9cccb':'#23272b',4)
  path([[250,300],[330,280,370,330],[330,440,300,500],[250,440,250,300]],'#c4522b');path([[330,330],[430,380,470,470],[450,580,420,640],[340,600,310,500]],'#8c4aa0');path([[440,360],[540,470,570,610],[520,640,480,660],[430,540,440,360]],'#6f9a32');path([[540,300],[600,360],[600,660],[566,640],[540,480,540,300]],'#2f86a4')
  for(let i=0;i<30;i++)path([[270+i*10,320+rnd()*40],[320+i*8,430,300+i*10,560+rnd()*70]],'rgba(20,18,30,.35)',3)
  path([[210,110],[330,60,470,110],[560,180,540,300],[430,360,330,300],[230,240,210,110]],'rgba(214,220,216,.72)');for(let i=0;i<28;i++)path([[214+i*12,110+rnd()*20],[260+i*9,200,280+i*9,310]],'rgba(120,130,134,.5)',3)
  path([[262,176],[300,150,330,190],[372,196,392,212],[340,232,286,220]],'#a8bc3a');oval(520,150,54,42,'#d6a199');oval(508,190,30,36,'#dfb59a');for(let i=0;i<40;i++)oval(480+rnd()*90,112+rnd()*46,9,7,'#c98f8f')
  // 白鳥
  path([[150,300],[146,240,176,226],[214,226,212,276],[196,330,226,372],[300,400,366,470],[330,560,226,566],[140,540,120,450],[126,380,164,356],[186,320,176,280],[166,262,160,300]],'#f1efe9');path([[150,300],[132,316],[158,316]],'#d6632c')
  // 広げた両翼。奥の列から手前へ、幅のある羽を重ねる。
  for(const [x,y,f,n] of [[160,392,-1,13],[292,404,1,13]])for(const [r,l,w] of [[96,92,15],[64,74,14],[34,52,13]])for(let i=0;i<n;i++){const t=-1.22+i*.165,q=f>0?t:Math.PI-t,u=x+r*Math.cos(q),v=y+r*Math.sin(q);oval(u,v,l*.62,w,i%2?'#f5f3ee':'#e6e4dd',0,q);oval(u,v,l*.62,w,'rgba(120,122,126,.55)',1.6,q)}
  fill('#1c2024',0,h-26,w,26)
 })
 area('portrait',(w,h)=>{fill('#14151a',0,0,w,h);fill('#e9e9e6',12,12,w-24,h-24);fill('#2e2a2c',26,30,92,120);oval(72,82,22,28,'#c49a80');path([[34,150],[72,104,110,150]],'#17161a');/* 読めない行。文字に見せかけないため描かない（未確認） */})
 // 八弁花の刺し子。橙と黒の図案、方眼を描いてから花を置く。
 area('stitch',(w,h)=>{
  fill('#ece7d9',0,0,w,h);const q=10,put=(x,y,c)=>fill(c,x*q,y*q,q-1,q-1)
  for(let u=0;u<2;u++)for(let v0=0;v0<2;v0++){const cx=7+u*15,cy=7+v0*15;for(let x=-7;x<=7;x++)for(let y=-7;y<=7;y++){const a=Math.abs(x),b=Math.abs(y);if(a+b===7)put(cx+x,cy+y,'#1b1b1d');else if((a<=5&&b<=5)&&(Math.min(a,b)<Math.max(a,b)&&Math.min(a,b)>0&&a+b<=6))put(cx+x,cy+y,'#d4481f');else if(a+b===0)put(cx+x,cy+y,'#1b1b1d')}}
 })
 area('jar',(w,h)=>{fill('#2c5f9a',0,0,w,h);fill('#d8cdb4',26,24,130,150);oval(92,84,30,38,'#6a4d3a');path([[46,172],[92,118,140,172]],'#2b2220');fill('#e6dcc4',190,40,144,46);fill('#c4a55c',190,100,144,60)})
 area('bag',(w,h)=>{fill('#d8cab0',0,0,w,h);for(let i=0;i<9;i++)oval(210+i*3,150+i*2,92-i*9,80-i*8,['#c0262c','#eee4d2'][i%2]);for(let i=0;i<14;i++)path([[30+i*8,60+rnd()*20],[110,130+rnd()*60,160,140]],'#1b1b20',7);path([[250,60],[330,90,392,60]],'#1b1b20',12)})
 const t=new T.CanvasTexture(canvas)
 t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
 return t
}
