// ベトナム館の正面、入口の両脇の壁画2枚。協会の360度実写 168-0 の元の細かさの画像を正面に直し、形を読んで描き起こした。
// 左は竹、銅鼓、桃色の雲、波形の屋根の駅舎、右は竜の頭、赤と白の橋の塔、環状の高架と列車。下は両方とも赤・緑・黄土の弧。
// 帯の柵に隠れた所（右の下から2割の細部）は、見える弧の続きとして補った推定。
import * as T from './lib/three.module.min.js'
const OCHRE='#b98a36',RED='#c0202c',GREEN='#2f9a4c',SHADE='#6d5520'
let made
function pen(c){
 const go=(p,close)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(close)c.closePath()}
 const fill=(p,k)=>{go(p,1);c.fillStyle=k;c.fill()}
 // 通る点をなめらかにつなぐ。
 const smooth=(p,close)=>{
  const n=p.length/2,at=i=>close?(i+n)%n:Math.min(n-1,Math.max(0,i)),X=i=>p[2*at(i)],Y=i=>p[2*at(i)+1]
  c.beginPath();c.moveTo(X(0),Y(0))
  for(let i=0;i<(close?n:n-1);i++)c.bezierCurveTo(X(i)+(X(i+1)-X(i-1))/6,Y(i)+(Y(i+1)-Y(i-1))/6,X(i+1)-(X(i+2)-X(i))/6,Y(i+1)-(Y(i+2)-Y(i))/6,X(i+1),Y(i+1))
 }
 const blob=(p,k)=>{smooth(p,1);c.fillStyle=k;c.fill()}
 const line=(p,k,w)=>{smooth(p);c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}
 const disc=(x,y,r,k)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=k;c.fill()}
 const rings=(x,y,list)=>{for(const [r,k]of list)disc(x,y,r,k)}
 const rays=(x,y,a,b,n,k,w)=>{c.strokeStyle=k;c.lineWidth=w;for(let i=0;i<n;i++){const t=i*2*Math.PI/n,d=i%2?.86:1;c.beginPath();c.moveTo(x+a*Math.cos(t),y+a*Math.sin(t));c.lineTo(x+b*d*Math.cos(t),y+b*d*Math.sin(t));c.stroke()}}
 // 弧。x0 が縦の切り口、R が外の半径、dir が開く向き。cut なら片側だけ、無ければ左右に脚が下りる。
 const arch=(x,y,R,dir,step=26)=>{
  const tone=[OCHRE,RED,OCHRE,GREEN,OCHRE,RED,OCHRE,GREEN]
  c.save();c.beginPath();if(dir)c.rect(dir>0?x:x-R-4,0,R+4,1000);else c.rect(x-R-4,0,2*R+8,1000);c.clip()
  for(let i=0,r=R;r>5;i++){
   const w=tone[i%8]===RED?step*1.5:step*.95
   for(const [q,k]of [[r,SHADE],[r-3,tone[i%8]]]){if(q<=0)continue;c.beginPath();c.arc(x,y,q,Math.PI,0);c.lineTo(x+q,1004);c.lineTo(x-q,1004);c.closePath();c.fillStyle=k;c.fill()}
   if(tone[i%8]===RED){c.beginPath();c.arc(x,y,Math.max(1,r-w*.5),Math.PI,0);c.strokeStyle='#d2333c';c.lineWidth=w*.25;c.stroke()}
   r-=w
  }
  c.restore()
 }
 const seeds=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647})()
 const tower=(x,y,w,k,lit)=>{c.fillStyle=k;c.fillRect(x,y,w,760-y);c.fillStyle=lit;for(let b=y+8;b<740;b+=13)for(let a=x+4;a<x+w-5;a+=9)if(seeds()<.6)c.fillRect(a,b,5,7)}
 return {c,go,fill,smooth,blob,line,disc,rings,rays,arch,tower,seeds}
}
function left(){
 const page=document.createElement('canvas');page.width=1360;page.height=1000
 const q=pen(page.getContext('2d')),{c,fill,blob,line,disc,rings,rays,arch}=q
 let g=c.createLinearGradient(0,0,1360,560);g.addColorStop(0,'#4d3f33');g.addColorStop(.62,'#4a3c26');g.addColorStop(.82,'#2f6a3c');g.addColorStop(1,'#3c8a4b')
 c.fillStyle=g;c.fillRect(0,0,1360,1000)
 // 上の桃色の雲
 const cloud=(p,tones)=>{let cx=0,cy=0;for(let i=0;i<p.length;i+=2){cx+=p[i];cy+=p[i+1]}cx/=p.length/2;cy/=p.length/2
  tones.forEach((k,i)=>{const s=1-i*.16;blob(p.map((v,j)=>j%2?cy+(v-cy)*s:cx+(v-cx)*s),k)})}
 cloud([820,-30,1330,-30,1345,70,1290,118,1120,108,1085,160,1000,176,925,172,880,120],['#e7c3cd','#d8697f','#ecccd4','#dd8494','#b86a9c'])
 cloud([1000,-20,1210,-20,1215,62,1130,88,1010,84,950,40],['#f0dbe0','#cfa3c0','#e8d3df'])
 cloud([75,60,300,30,460,80,455,130,390,170,310,235,130,238,72,190],['#ead0d2','#d9788a','#efd9da','#dd97a1'])
 // 赤い鱗と緑の鱗の胴
 blob([250,300,380,250,455,345,420,392,270,390],'#b8161f');for(let i=0;i<9;i++)line([262+i*19,384,280+i*17,330,300+i*15,282],'#df3b3c',4)
 rings(382,372,[[38,'#7b5526'],[26,'#3d2413'],[12,'#a97a3a']])
 blob([890,285,960,300,1050,298,1100,270,1095,212,1160,215,1208,262,1190,322,1110,358,1010,370,930,350],'#c3141f')
 for(let i=0;i<13;i++)line([905+i*22,296-(i>8?(i-8)*18:0),912+i*21,330-(i>8?(i-8)*14:0),925+i*20,356-(i>9?(i-9)*18:0)],'#7d0d16',4)
 blob([1000,392,1130,378,1240,318,1330,300,1340,350,1230,408,1130,425],'#0f6f55')
 for(let i=0;i<16;i++)for(let j=0;j<4;j++)fill([1130+i*13+j*3,408-i*6+j*13-20,1138+i*13+j*3,400-i*6+j*13-20,1146+i*13+j*3,408-i*6+j*13-20,1138+i*13+j*3,417-i*6+j*13-20],j%2?'#d8e6df':'#29a47c')
 blob([1240,210,1300,185,1370,190,1370,340,1310,335,1262,270],'#3b2412')
 for(const [x,y,r]of [[1290,208,22],[1325,262,44],[1285,238,20],[1345,300,30]]){c.beginPath();c.arc(x,y,r,.4,5.6);c.strokeStyle='#b28b45';c.lineWidth=6;c.stroke()}
 fill([1255,430,1370,385,1370,500,1270,470],'#bb1620')
 rings(988,240,[[46,'#77733c'],[33,'#a29a5c'],[22,'#5f5427'],[12,'#b98d43']])
 // 銅鼓
 rings(640,192,[[278,'#d5c8a8'],[268,'#2f2417'],[243,'#cbbf9f'],[232,'#4b3a22'],[226,'#d6cbb0'],[214,'#7c6741'],[208,'#d8cdb4'],[196,'#8d7547'],[186,'#2a1c11'],[126,'#d7ccb2'],[118,'#7a5a28']])
 rays(640,192,246,265,96,'#d9cda9',4)
 for(let i=0;i<8;i++){const a=i*Math.PI/4+.2,x=640+155*Math.cos(a),y=192+155*Math.sin(a);c.save();c.translate(x,y);c.rotate(a+1.57);blob([-34,4,-8,-10,30,-14,10,0,26,14,0,8],'#8a6634');c.restore()}
 g=c.createRadialGradient(640,192,8,640,192,118);g.addColorStop(0,'#e8dcc0');g.addColorStop(.5,'#a07b3f');g.addColorStop(1,'#6b4e20');disc(640,192,114,g)
 for(let i=0;i<14;i++){const a=i*Math.PI/7;fill([640+100*Math.sin(a),192-100*Math.cos(a),640+22*Math.sin(a+.24),192-22*Math.cos(a+.24),640+22*Math.sin(a-.24),192-22*Math.cos(a-.24)],'#efe6d2')}
 disc(640,192,20,'#efe6d2')
 // 中ほどの流れる雲。白と桃色の筋を交互に重ねる。
 const wave=[[150,398,260,385,360,410,520,420,640,400,730,392,800,362,870,352,940,392,1010,410,1090,395,1180,410,1250,450,1262,498]]
 blob([...wave[0],1210,530,960,560,700,548,560,560,300,560,150,540],'#e9d3d8')
 for(let i=0;i<7;i++)line([155,414+i*18,300,400+i*20,460,436+i*14,660,424+i*17,790,398+i*22,890,400+i*22,1000,440+i*15,1110,424+i*16,1200,452+i*11,1242-i*12,496+i*3],i%2?'#efdfe2':'#dc6d80',13)
 rings(790,447,[[28,'#7f7a3a'],[18,'#c4bb79'],[9,'#6c5a28']])
 // 駅舎。灰色の切妻、波の屋根、緑の格子窓、連なる半円の庇。
 fill([150,600,560,322,635,400,740,560,1360,560,1360,820,150,820],'#c4c8d2')
 g=c.createLinearGradient(200,0,560,0);g.addColorStop(0,'#aeb4c0');g.addColorStop(1,'#dcdfe5');fill([160,590,505,322,556,322,556,402,512,402,512,520,420,522,300,600],g)
 fill([556,322,575,350,630,405,556,402],'#9ea4b2')
 fill([535,425,600,425,730,555,860,540,940,560,1070,545,1170,560,1290,530,1360,560,1360,600,150,600,420,560,535,535],'#1c8f63')
 c.save();c.beginPath();c.moveTo(535,425);c.lineTo(600,425);c.lineTo(730,555);c.lineTo(1360,550);c.lineTo(1360,650);c.lineTo(420,650);c.lineTo(420,556);c.lineTo(535,535);c.clip()
 for(let i=0;i<16;i++){c.fillStyle=['#27a877','#2f9f8c','#3fc08a','#1b7d58'][i%4];c.fillRect(420+i*62,420,34,240)}
 c.strokeStyle='#12382f';c.lineWidth=4;for(let x=440;x<1360;x+=38){c.beginPath();c.moveTo(x,420);c.lineTo(x,650);c.stroke()}for(const y of [476,512,548,582]){c.beginPath();c.moveTo(420,y);c.lineTo(1360,y);c.stroke()}c.restore()
 for(const [k,w]of [['#8a92a0',24],['#e8eaee',15]])line([428,525,505,523,518,412,600,412,660,470,735,542,820,522,870,520,935,545,1010,540,1070,518,1165,545,1250,510,1330,530],k,w)
 fill([150,600,1360,600,1360,690,150,690],'#1d9b6a')
 for(let i=0;i<8;i++){const x=175+i*164;c.fillStyle='#0f3f2e';c.fillRect(x-78,640,156,5);c.fillRect(x,600,5,90);
  // 黄土の庇。柱の間を半円に抜く。
  g=c.createLinearGradient(0,592,0,690);g.addColorStop(0,'#c39a4c');g.addColorStop(1,'#8d6a2c');c.beginPath();c.rect(x-82,597,164,66);c.moveTo(x+68,663);c.arc(x,663,68,0,Math.PI,true);c.closePath();c.fillStyle=g;c.fill('evenodd')
  c.beginPath();c.arc(x,663,68,Math.PI,0);c.arc(x+7,668,60,0,Math.PI,true);c.closePath();c.fillStyle='#6b4d20';c.fill()}
 {const p=[];for(let i=0;i<=30;i++){const x=93+i*41;p.push(x,597+14*Math.cos((x-175)*Math.PI/82)*-1)}line(p,'#e9ebee',13)}
 c.fillStyle='#d9dce3';c.fillRect(150,686,1210,140)
 for(let i=0;i<9;i++){const x=93+i*164;c.fillStyle='#f0f1f4';c.fillRect(x-9,655,18,170);c.strokeStyle='#9aa1ad';c.lineWidth=3;c.strokeRect(x-9,655,18,170)
  for(let j=0;j<4;j++){c.fillStyle=j%2?'#4b5460':'#66707c';c.fillRect(x+34+j*27,706,15,68)}}
 rings(240,478,[[60,'#a9c6bd'],[50,'#d6dfdc'],[37,'#5fa294'],[27,'#dbe4e0'],[14,'#b52a32']]);rings(390,533,[[58,'#5f6d2a'],[47,'#a9ad52'],[37,'#dad9a4'],[29,'#c4702f'],[14,'#dd9c5c']])
 // 竹
 for(const [x,w]of [[22,44],[70,26],[122,30],[216,28]]){g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#1d5a35');g.addColorStop(.45,'#5fae78');g.addColorStop(1,'#1f6a3e');c.fillStyle=g;c.fillRect(x-w/2,x===216?210:0,w,840);for(let y=95+x%50;y<840;y+=165){c.fillStyle='#164a2b';c.fillRect(x-w/2-2,y,w+4,5);c.fillStyle='#93cfa0';c.fillRect(x-w/2-2,y+5,w+4,4)}}
 for(const [x,y,a,l]of [[205,120,.4,190],[205,120,.05,170],[205,120,2.7,150],[205,125,1.2,170],[210,120,1.9,160],[320,20,.5,190],[320,20,1.4,110],[330,10,2.3,150],[330,10,.1,240],[215,250,.9,120],[215,250,1.6,90],[215,250,2.2,120]]){c.save();c.translate(x,y);c.rotate(a);blob([0,0,l*.4,-13,l,0,l*.4,13],y>200?'#3f8d56':'#33483a');c.restore()}
 // 右端の、赤い柱と白い台の門。柱に隠れる先は描かない
 fill([1262,690,1300,665,1360,665,1360,812,1262,812],'#a9142a');c.fillStyle='#e6e4e6';c.fillRect(1262,812,98,190);c.fillStyle='#5c1a1f';c.fillRect(1300,840,60,90)
 rings(122,742,[[50,'#c9793f'],[36,'#a9441f'],[22,'#d5652f'],[10,'#8c3517']])
 arch(110,990,102,-1);arch(250,922,132,-1);arch(420,850,168,-1);arch(585,905,216,-1)
 arch(595,915,95,0,24);arch(790,985,236,-1);arch(1025,888,315,-1,30);arch(1025,905,222,-1);arch(1028,850,112,0,25)
 arch(1262,985,200,-1);arch(1360,1050,160,-1)
 c.strokeStyle='#d8d6cf';c.lineWidth=5;c.strokeRect(1,1,1358,998)
 return page
}
function right(){
 const page=document.createElement('canvas');page.width=1500;page.height=1000
 const q=pen(page.getContext('2d')),{c,fill,blob,line,disc,rings,rays,arch,tower}=q
 let g=c.createLinearGradient(0,0,0,700);g.addColorStop(0,'#1f4a2e');g.addColorStop(.5,'#2e7a45');g.addColorStop(1,'#4fae6b');c.fillStyle=g;c.fillRect(0,0,1500,1000)
 // 空の流れる筋
 for(let i=0;i<12;i++)line([790+i*62,-20,770+i*62,130,810+i*62,240,780+i*60,360,800+i*60,520],i%3?'#3f9a59':'#86c998',i%3?16:6)
 // 左の雲
 for(const [x,y,r]of [[80,350,78],[20,430,90],[110,420,62],[180,470,70],[260,400,70],[325,420,62],[240,470,60]])rings(x,y,[[r,'#dfe9e2'],[r*.82,'#b9dcbf'],[r*.6,'#7fc48c']])
 disc(60,52,62,'#8f8f96');disc(46,44,44,'#a7a7ad');disc(5,45,28,'#77777d')
 // ビル
 for(const [x,y,w]of [[130,510,46],[245,480,38],[285,520,60],[350,478,56],[462,450,45],[505,495,40],[560,470,60],[930,455,60],[1000,490,60],[1050,425,45],[1165,415,60],[1240,430,60]])tower(x,y,w,x%4?'#0f4a35':'#2b7f63',x%3?'#6fc2a0':'#1c6b50')
 fill([503,420,512,396,540,396,552,430,570,560,560,680,503,680],'#0d4634');fill([503,440,512,396,540,396,535,430,515,470],'#a9d9cf');for(let i=0;i<14;i++)line([508,470+i*15,535,476+i*15,562,466+i*15],'#6cc0a2',4)
 for(const [x,y,w]of [[1175,236,24],[1198,150,30],[1230,120,24],[1255,20,14],[1270,-5,14],[1285,95,28]]){c.fillStyle='#11402f';c.fillRect(x,y,w,150);c.fillStyle='#5fa58a';for(let i=0;i<10;i++)c.fillRect(x+4,y+8+i*14,w*.35,6)}
 // 花火の円
 rings(1025,32,[[70,'#c9d3d9'],[60,'#8a97b4'],[47,'#c19a3a'],[31,'#aeb9d6'],[18,'#7084b0']]);rays(1025,32,74,108,44,'#7f9a3a',4)
 rings(1058,197,[[52,'#dfd6c8'],[45,'#b4532a'],[27,'#d8b38c'],[14,'#efe9dc']]);rays(1058,197,54,72,30,'#8aa74a',4)
 rings(880,282,[[84,'#e8dfc9'],[76,'#b4582c'],[56,'#cf9b36'],[44,'#e7e4dc'],[34,'#93b1cf'],[17,'#dfe8ee']]);rays(880,282,88,128,56,'#a9b93d',5);for(let i=0;i<40;i++){const a=i*.157;disc(880+140*Math.cos(a),282+140*Math.sin(a),4,'#d7dc7a')}
 rings(672,396,[[42,'#d9c7ad'],[33,'#a4512e'],[23,'#e6dccb'],[13,'#bd2630']]);rays(672,396,46,78,36,'#dfe3c0',4)
 rings(1328,130,[[42,'#e3b59c'],[33,'#b0492f'],[21,'#e0c4ac'],[12,'#a3392a']]);rays(1328,130,46,84,40,'#a98b46',4)
 // 竜の胴の鱗とたてがみ
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){const x=20+i*34+j*14,y=212+j*32+i*5;disc(x,y,24,'#3a2413');disc(x-4,y-4,18,j%2?'#b77a31':'#8f5a22')}
 blob([-20,100,60,140,140,120,130,60,120,35,200,75,250,130,300,70,380,100,470,90,560,40,700,40,740,120,735,280,640,310,520,372,430,368,330,330,240,260,120,190,20,170],'#b5181f')
 blob([215,0,560,0,520,60,400,100,290,70],'#16502f');for(let i=0;i<5;i++)line([300,40+i*9,420,46+i*8,560,26+i*7],i%2?'#2f8d4d':'#8c9a3a',6)
 for(const p of [[430,352,470,372,540,366,600,330],[300,310,360,330,430,318],[440,330,500,340,560,300],[120,150,180,190,250,220],[150,80,210,120,270,190]])line(p,'#e23a35',11)
 for(let i=0;i<8;i++)fill([420+i*36,330,446+i*36,328-i*3,408+i*38,382-i*8],'#b5181f')
 blob([395,175,440,110,520,85,560,120,610,125,700,150,725,135,690,175,600,195,540,225,500,250,420,262,395,240],'#a87a42')
 blob([420,180,470,120,520,95,505,130,450,190],'#e8cf9b');blob([400,245,470,205,545,180,520,215,450,250,400,270],'#efe0b8')
 rings(587,66,[[24,'#d8c89d'],[16,'#1d1510'],[6,'#efe9da']]);rings(571,165,[[23,'#d8c89d'],[15,'#1d1510'],[6,'#efe9da']])
 // 鼻先と巻いたひげ
 for(const [x,y,r]of [[630,108,30],[668,95,32],[706,85,28]])rings(x,y,[[r,'#8d3a35'],[r-5,'#ead9d3']])
 blob([715,40,760,25,798,45,795,90,760,108,720,80],'#c2202a');c.lineCap='round';for(const [x,y,r]of [[748,44,24],[772,84,20]]){c.beginPath();c.arc(x,y,r,1,6.2);c.strokeStyle='#efe6e2';c.lineWidth=11;c.stroke()}
 line([790,115,850,130,908,158],'#c2202a',9)
 // 口
 blob([498,250,530,215,610,205,680,165,728,142,722,180,690,190,735,250,640,262,560,296,510,290],'#e2c3a2');blob([520,252,560,228,630,215,680,185,705,205,725,238,640,250,560,280,528,278],'#8d1219')
 blob([560,256,620,238,700,236,640,250,580,270],'#d2514d');for(const x of [560,592,625,660,692])fill([x,232-(x-560)*.16,x+15,229-(x-560)*.16,x+8,250-(x-560)*.1],'#f3ecdc')
 blob([640,195,680,178,700,200,680,215,650,212],'#c98a62')
 // 赤と白の塔
 const pylon=(x,y,s)=>{const P=p=>p.map((v,i)=>i%2?y+v*s:x+v*s)
  fill(P([-35,0,35,0,170,520,122,520,40,120,0,95,-45,125,-150,535,-205,535,-60,90]),'#dfe2ea');fill(P([-45,30,-8,20,-88,278,-118,275]),RED);fill(P([30,20,52,30,110,275,78,280]),RED)
  line(P([-150,535,-45,125,-20,102,0,95,22,102,40,120,122,520]),'#2c2f38',9*s);fill(P([-40,-6,-12,-6,-10,18,-42,18]),'#eceef3');fill(P([10,-6,38,-6,42,18,8,18]),'#eceef3')}
 pylon(30,352,.68);pylon(328,142,1)
 // 左下の配管と銀色の丸い筒の通路
 for(const x of [0,40]){c.fillStyle='#8f9ba2';c.fillRect(x,540,34,150);c.fillStyle='#d5dde1';c.fillRect(x+8,540,8,150)}line([0,512,20,505,34,530,34,560],'#c7d0d5',12);line([50,690,50,640,75,625],'#b9c4ca',12)
 g=c.createLinearGradient(0,640,60,800);g.addColorStop(0,'#eef2f3');g.addColorStop(.35,'#9fb0b1');g.addColorStop(1,'#33473f');blob([-20,712,140,672,330,616,440,640,530,664,528,770,430,795,310,770,190,806,-20,760],g)
 fill([285,650,340,628,528,668,528,768,440,790,300,760,268,700],'#5fc0b5');for(let i=0;i<11;i++)line([330+i*19,632+i*3.4,322+i*19,700+i*4,330+i*18,775],'#2f8f86',5)
 line([530,668,430,640,330,622,275,650,256,700,280,750,320,768],'#dfeeec',11);fill([285,690,335,690,335,800,300,770],'#4e2e22')
 fill([330,690,435,700,435,795,330,778],'#b81a26');for(const [x,y,r]of [[348,712,15],[385,722,18],[420,716,13],[355,752,17],[398,762,18],[425,750,12],[370,778,9]])disc(x,y,r,'#f0eef0')
 fill([315,778,435,798,435,905,315,905],'#39a996');c.fillStyle='#e4efec';c.fillRect(315,778,15,127);fill([200,800,315,770,315,1000,200,1000],'#3a2c1c')
 // 環状の高架。白緑の縁、褐色の軒裏、太い柱。
 const rim=[594,612,600,545,660,470,770,390,900,335,1040,298,1200,282,1360,282,1510,300]
 q.smooth(rim);c.lineTo(1510,420);c.bezierCurveTo(1300,370,1000,400,840,470);c.bezierCurveTo(740,515,660,570,630,650);c.closePath();g=c.createLinearGradient(600,600,1100,350);g.addColorStop(0,'#2f2414');g.addColorStop(.6,'#8b7347');g.addColorStop(1,'#4a3a22');c.fillStyle=g;c.fill()
 line(rim,'#2f7f70',44);line(rim,'#a5dccf',30);line(rim.map((v,i)=>i%2?v-7:v),'#d9f1ea',9)
 for(const [x,y,w,a,b]of [[755,480,76,'#2c2417','#5f5131'],[1080,378,48,'#8c7c51','#e2d7ac'],[1128,378,32,'#2d2415','#54442a']]){g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,b);g.addColorStop(1,a);c.fillStyle=g;c.fillRect(x,y,w,500)}
 c.fillStyle='#cfd6c4';c.fillRect(738,488,18,130)
 // 列車と桁
 fill([832,600,1080,535,1080,590,832,650],'#cfe2dc');fill([1160,515,1230,490,1290,500,1320,530,1160,570],'#7fb9a6');fill([1165,500,1240,470,1320,478,1290,494,1230,488],'#eef5f3');fill([1225,495,1290,500,1318,528,1250,535],'#1d4a3d')
 for(const x of [850,870,1010,1030])c.fillStyle='#20302b',c.fillRect(x,592-(x-850)*.24,14,30)
 for(let i=0;i<5;i++)line([835,560+i*9,960,530+i*9,1075,500+i*9],i%2?'#8f7a45':'#c9b67a',3)
 fill([832,655,1080,592,1080,618,832,680],'#97d6d0');fill([1160,568,1500,488,1500,516,1160,596],'#97d6d0');line([875,665,918,690,925,740,925,820],'#8fd2cc',20);line([1190,590,1235,610,1240,680,1300,720],'#8fd2cc',20)
 for(let j=0;j<8;j++)for(let i=0;i<4;i++)if(j<3||j>4)fill([1412+i*24+(j%2)*12,410+j*32,1424+i*24+(j%2)*12,426+j*32,1412+i*24+(j%2)*12,442+j*32,1400+i*24+(j%2)*12,426+j*32],(i+j)%3?'#bfe3d4':'#4fa98a')
 rings(876,522,[[24,'#a9b48c'],[18,'#8d1c22'],[13,'#d7463e'],[5,'#eadbd0']]);rings(963,580,[[28,'#a07634'],[19,'#d0a14e'],[11,'#efe3c8'],[6,'#5a2f18']]);rings(1422,665,[[47,'#d9d3c5'],[41,'#b4532a'],[29,'#d5a43f'],[20,'#e8e3da'],[12,'#69b39b']])
 for(const [k,w]of [['#2e8272',36],['#c5e8df',22]])line([1310,745,1390,735,1450,750,1510,785],k,w);fill([1330,800,1465,790,1460,900,1335,900],'#1a5b49');for(let i=0;i<3;i++)line([1330,800+i*18,1400,812+i*18,1465,795+i*18],'#a6dccc',7);for(let i=0;i<14;i++)c.fillStyle=i%2?'#4fa98a':'#113f32',c.fillRect(1340+(i%7)*17,850+(i>6?24:0),15,22)
 line([832,705,870,730,915,735],'#a6dccc',16)
 arch(92,840,100,0);arch(635,775,222,1,30);arch(530,870,200,1);arch(530,880,265,1);arch(800,950,165,1);arch(1165,850,170,1);arch(968,900,185,1);arch(800,985,215,1);arch(1165,830,100,1)
 arch(1268,985,175,1);arch(205,1075,150,1);arch(400,990,150,1)
 c.strokeStyle='#d8d6cf';c.lineWidth=5;c.strokeRect(1,1,1498,998)
 return page
}
// 外壁の印刷板の材質2枚。棟47が近づいた時だけ描く。
export function saigonWalls(light){
 if(!made){made=[left,right].map(f=>{const t=new T.CanvasTexture(f());t.anisotropy=8;return t})}
 return made.map(t=>light.material(10,t,[.94,.945,.95]))
}
export const saigonPages=()=>[left(),right()]
