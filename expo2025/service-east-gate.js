// 東ゲート西棟（E41、建築物0-11）の南西の面。左がパーソナルモビリティの東ゲート貸出所（東ステーション）、右が郵便局（Play! 郵便局）。
// 公式VR East-039（開場前）の1地点から、既存外形の左右の角を基準に平均0.11°で解き、正対図にして寸法と掲示の位置を取った。
import {serviceKit,frame,line,rounded} from './service-kit.js'
import {rows} from './service-marks.js'
import {eastGate as state} from './family-centres.js'
import {accessEntry} from './ext-w-access-entry.js'
const TAU=2*Math.PI,{PI,min,max}=Math
export const place=[481.1198,-178.8961,.775496,.631353]
// 桟の中心。
export const bars=[-8.97,-8.14,-7.28,-6.37,-5.47,-4.54,-3.65,-2.75,-1.85,-.93,0,.92,1.845,2.74,3.62,4.52,5.42,6.36,7.23,8.09,8.92]
const wall=-.44,pane=-.42,back=-.446
// 正対図の画素（左上が原点）から [左,右,下,上] へ。
const from=(u,s)=>(x0,y0,x1,y1)=>[u+x0/s,u+x1/s,2.9-y1/s,2.9-y0/s],A=from(-9.3,330),B=from(-3.7,330),D=from(1.8,250)
const poly=(c,p,hex)=>{c.fillStyle=hex;c.beginPath();for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],p[i+1]);c.closePath();c.fill()}
const curve=(c,p,hex,w)=>{c.strokeStyle=hex;c.lineWidth=w;c.lineCap='butt';c.lineJoin='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length-2;i+=2)c.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);c.lineTo(p[p.length-2],p[p.length-1]);c.stroke()}
const disc=(c,x,y,r,hex,q=r)=>{c.fillStyle=hex;c.beginPath();c.ellipse(x,y,r,q,0,0,TAU);c.fill()}
// 右の壁の幾何学模様。1画素は約2.6mm。
function pattern(c){
  const X0=23,X1=2167,Y0=1190,W=X1-X0,tile=(step,at,draw)=>{for(let x=at;x<X1+step;x+=step)draw(x)}
  c.translate(-X0,-Y0);const band=(y,h,hex)=>{c.fillStyle=hex;c.fillRect(X0,y,W,h)}
  band(Y0,705,'#d9a9bd');band(1190,56,'#dd607d');tile(127,143,x=>poly(c,[x-30,1246,x,1206,x+30,1246],'#8f3049'))
  band(1246,96,'#cdbdb8');tile(177,120,x=>{poly(c,[x-150,1342,x-60,1246,x+30,1246,x-60,1342],'#e6dcd8');poly(c,[x-60,1342,x+30,1246,x+88,1246,x+10,1342],'#efb14f')})
  band(1342,50,'#b63f70');tile(61,36,x=>disc(c,x,1366,14,'#f3d6e2'))
  band(1392,60,'#b893c4');tile(159,60,x=>{poly(c,[x-46,1392,x+46,1392,x,1452],'#d2689c');poly(c,[x+34,1440,x+80,1392,x+126,1440],'#7f9fc4')})
  c.fillStyle='#ece3e8';c.beginPath();c.moveTo(X0,1500);tile(159,-17,x=>{c.lineTo(x,1420);c.lineTo(x+79.5,1482)});c.lineTo(X1+200,1590);for(let x=60+159*14;x> -100;x-=159){c.lineTo(x+79.5,1590);c.lineTo(x,1642)}c.closePath();c.fill()
  let k=0;for(const [at,y]of [[142,1465],[60,1505],[142,1541],[60,1580]]){let n=0;tile(159,at-159,x=>{const solid=y===1465||(n*7+k)%5<2;if(solid)disc(c,x,y,21,(n*3+k)%4?'#a93744':'#7d4852');else{c.strokeStyle='#8c7f88';c.lineWidth=8;c.beginPath();c.arc(x,y,18,(n*2+k)%6,(n*2+k)%6+PI*1.15);c.stroke()}n++});k++}
  tile(159,-17,x=>poly(c,[x-44,1634,x,1590,x+44,1634],'#8ea2b2'))
  band(1640,56,'#c186bb');tile(159,60,x=>{poly(c,[x-42,1640,x+42,1640,x,1690],'#8a2f55');poly(c,[x+40,1696,x+80,1644,x+120,1696],'#d56aa4')})
  band(1696,48,'#b63f70');tile(61,36,x=>disc(c,x,1720,14,'#f3d6e2'))
  band(1744,92,'#cdbdb8');tile(180,60,x=>{poly(c,[x-60,1744,x+30,1744,x+120,1836,x+30,1836],'#efb14f');poly(c,[x+30,1744,x+100,1744,x+180,1836,x+120,1836],'#e6dcd8')})
  band(1836,60,'#dd607d');tile(127,150,x=>poly(c,[x-32,1836,x+32,1836,x,1872],'#8f3049'))
}
function prints(b,on){
  const C={},put=(box,k,draw)=>{const w=(box[1]-box[0])*k,h=(box[3]-box[2])*k,cell=b.cell(w,h,draw);// 右半分は白い布の手前、ガラスの外側に貼ってある。左半分は室内側。
    const front=box[0]>-.05;return lift=>front?b.print(cell,[...box,pane+.008+lift]):b.print(cell,[...box,back+lift],{outside:false})}
  const list=[],add=(box,draw,k=230,lift=0)=>list.push([put(box,k,(c,w,h)=>{c.scale(w/100,h/100);draw(c,100,100,w/h)}),lift])
  // 掲示は幅100×高さ100の版面に描く。r は縦横比で、文字は横へ縮めて元の比率にもどす。
  const text=(c,r,t,x,y,size,hex,o={})=>{c.save();c.translate(x,y);c.scale(1/r,1);if(o.turn)c.rotate(PI/2);line(c,t,0,0,size,hex,{...o,width:o.width&&o.width*(o.turn?1:r)});c.restore()}
  const lines=(c,x,y,w,n,step,o)=>rows(c,x,y,w,n,step,{t:1.6,color:'#6d7078',...o}),sheet=(c,hex='#dfe2ea')=>{c.fillStyle=hex;c.fillRect(0,0,100,100)}
  const box=(c,x,y,w,h,hex)=>{c.fillStyle=hex;c.fillRect(x,y,w,h)}
  // 1枚目：模型の案内と、青い写真の案内。
  add(A(122,307,376,497),(c,w,h,r)=>{sheet(c);box(c,0,13,100,72,'#e9ebec');c.strokeStyle='#4b4e52';c.lineWidth=1.2;c.strokeRect(1,13,98,72);text(c,r,'NEW!',16,24,12,'#26282c',{weight:800});box(c,48,17,46,13,'#3a3d42');lines(c,53,22,36,1,1,{t:3,color:'#d6d8dc'});box(c,30,23,14,2,'#3a3d42');box(c,30,28,14,2,'#3a3d42');box(c,3,35,94,1,'#5a5d61')
    for(const [x,s]of [[30,.8],[72,1.1]]){poly(c,[x-9*s,72,x-11*s,60,x-4*s,52,x-3*s,45,x+4*s,43,x+7*s,52,x+12*s,62,x+16*s,74,x+6*s,78],'#70786b');poly(c,[x-3*s,58,x+3*s,54,x+8*s,68,x-1*s,72],'#aab0a4');box(c,x-2*s,46,5*s,4,'#3d4339')}lines(c,6,80,46,1,1,{t:1.4})})
  add(A(150,517,353,663),(c)=>{sheet(c);box(c,2,2,96,27,'#33363b');lines(c,8,9,84,2,9,{t:3,color:'#c9ccd1'});box(c,3,30,94,60,'#a9d3e6');box(c,55,32,40,56,'#3f9cc4');poly(c,[55,76,95,60,95,88,55,88],'#58717a');box(c,6,46,46,7,'#d8ecf4');lines(c,12,93,70,1,1,{t:1.6})})
  // 2枚目：GUNDAM NEXT FUTURE PAVILION の2枚。
  add(A(400,300,660,687),(c,w,h,r)=>{sheet(c,'#d9dce5');box(c,1,6.5,98,37.5,'#12262b');for(const [x,y,a,e,t]of [[28,13,24,8,'#3f88b0'],[62,14,18,7,'#58a7cb'],[8,18,14,14,'#1f4b48'],[50,24,40,12,'#24544a'],[84,20,14,16,'#1b4147']])box(c,x,y,a,e,t);for(let i=0;i<9;i++)box(c,24+i*8,12+(i%3)*4,1.2,20,'#0c1a1e')
    ;['GUNDAM','NEXT FUTURE','PAVILION'].forEach((t,i)=>text(c,r,t,3,32.4+i*4.4,4.6,'#dfe9ee',{weight:800,align:'left',width:44}));lines(c,66,38,28,2,3,{t:1.1,color:'#aebfc4'})
    box(c,1,55.5,98,38,'#0e1b2c');disc(c,19,62.5,11,'#9fb53a',7);text(c,r,'45',14,64,7,'#f1f4e8',{weight:800});const g=c.createRadialGradient(66,76,1,66,76,34);g.addColorStop(0,'#58b4e6');g.addColorStop(1,'rgba(14,27,44,0)');c.fillStyle=g;c.fillRect(30,56,69,36);poly(c,[38,79,62,74,68,66,72,74,97,78,70,81],'#8fd0ee')
    ;['GUNDAM','NEXT','FUTURE'].forEach((t,i)=>text(c,r,t,7,73+i*4.4,4.8,'#e8eef4',{weight:800,align:'left',width:38}));lines(c,20,90.5,70,1,1,{t:1.1,color:'#b9c4cf'})})
  // 3枚目：片ひざをつく機体の写真。
  add(A(685,303,958,688),(c)=>{sheet(c,'#d9dde2');const g=c.createLinearGradient(0,0,0,100);g.addColorStop(0,'#1c3533');g.addColorStop(.55,'#2f4a46');g.addColorStop(1,'#46574c');c.fillStyle=g;c.fillRect(3,3,94,93)
    for(const [x,y,a,e]of [[10,12,18,22],[62,8,30,20],[34,16,10,12]])disc(c,x+a/2,y+e/2,a/2,'#29453f',e/2)
    poly(c,[46,20,48,20,49,46,46,46],'#c4d2ce');poly(c,[48,46,56,42,66,45,76,42,90,48,92,58,84,64,88,76,80,86,64,88,56,80,50,70,44,60],'#93aaa6');poly(c,[52,44,60,40,63,47,55,52],'#dbe6e3');poly(c,[4,68,30,54,46,60,52,72,48,82,20,86,5,84],'#a8bdb8');poly(c,[8,70,30,58,34,66,12,78],'#d3e0dc');poly(c,[66,56,84,54,86,70,72,74],'#5e7774');poly(c,[12,82,46,76,58,84,56,94,16,95],'#b9c8c0');poly(c,[62,84,84,80,92,92,64,95],'#7d918a');box(c,80,6,14,2,'#c9d4d1')})
  // 欄間の「東ステーション」。
  add(A(993,97,1248,210),(c,w,h,r)=>{sheet(c,'#dfe6e3');c.strokeStyle='#2f7a52';c.lineWidth=2.2;rounded(c,5,14,32,74,7);c.stroke();text(c,r,'東',21,51,62,'#c4212f',{weight:900});text(c,r,'Personal mobility',70,18,13,'#3d8c62',{weight:600,width:54});text(c,r,'パーソナル モビリティ',70,33,11,'#3d8c62',{weight:600,width:50});text(c,r,'ステーション',69,56,21,'#c4212f',{weight:800,width:57});text(c,r,'EAST station',73,80,18,'#1f4f3c',{weight:800,width:46})},300)
  add(A(1040,360,1187,465),(c,w,h,r)=>{sheet(c,'#e6e8ee');c.fillStyle='#5b6cae';for(let i=0;i<22;i++){c.fillRect(4+i*4.2,5,1.6,2.4);c.fillRect(4+i*4.2,93,1.6,2.4)}[['ぬ','#c23a34'],['り','#a4442c'],['え','#3b62b4']].forEach(([t,k],i)=>text(c,r,t,26+i*26,34,34,k,{weight:800}));},260)
  add(A(1038,467,1180,573),(c,w,h,r)=>{sheet(c,'#e6e8ee');for(let i=0;i<9;i++)box(c,8,8+i*10,i%2?5:9,2.6,'#c5343a');box(c,14,35,14,4,'#c5343a');poly(c,[26,29,36,37,26,45],'#c5343a');text(c,r,'140cm',62,38,24,'#c5343a',{weight:600,width:50});c.strokeStyle='#4d5fa6';c.lineWidth=1.6;rounded(c,24,56,70,34,5);c.stroke();lines(c,38,64,42,1,1,{t:4,color:'#4a5a9a'});lines(c,32,77,54,1,1,{t:4,color:'#4a5a9a'})},260)
  add(A(1083,588,1155,690),c=>{sheet(c,'#d3d6e0');lines(c,18,14,62,9,9,{t:3})},200)
  add(A(1015,703,1125,783),c=>{sheet(c,'#dcd8b8');box(c,62,6,34,14,'#d9b23a');for(const [x,y]of [[14,50],[30,58],[44,48],[62,56],[76,46]])curve(c,[x,y+14,x+4,y-8,x+9,y+10,x+13,y-4],'#5d5a4e',3);lines(c,10,84,70,1,1,{t:3})},220,.002)
  add(A(1118,700,1203,812),c=>{sheet(c,'#dcdde0');box(c,8,8,84,10,'#d98a4e');lines(c,22,30,40,3,9,{t:4,color:'#a05c4a'});c.strokeStyle='#6d7078';c.lineWidth=2;c.strokeRect(12,60,34,28);c.strokeRect(54,60,34,28)},220,.004)
  add(A(1180,430,1237,525),c=>{sheet(c,'#8d9088');c.strokeStyle='#6c6e68';c.lineWidth=3;c.beginPath();c.arc(48,48,22,0,TAU);c.stroke()},120,-.02)
  // 扉の掲示。
  add(A(1303,482,1443,580),c=>{sheet(c,'#d98a66');c.fillStyle='#ece5dd';rounded(c,8,28,48,44,20);c.fill();lines(c,16,48,32,1,1,{t:5,color:'#c08a3f'});disc(c,76,34,11,'#ece5dd',14);poly(c,[66,46,88,46,84,82,70,82],'#ece5dd');box(c,72,12,3,18,'#ece5dd');box(c,80,14,3,16,'#ece5dd');lines(c,10,84,40,1,1,{t:3,color:'#f0dccb'})},260)
  add(A(1703,487,1842,582),c=>{sheet(c,'#d99440');c.fillStyle='#ecebe6';rounded(c,6,14,88,74,8);c.fill();lines(c,40,5,20,1,1,{t:4,color:'#f4ead2'});lines(c,18,26,64,1,1,{t:8,color:'#4a4038'});lines(c,14,42,72,1,1,{t:9,color:'#3c332c'});lines(c,20,60,60,2,12,{t:5,color:'#6b625a'})},260)
  add(A(1740,588,1815,615),c=>{poly(c,[0,24,66,24,66,0,100,50,66,100,66,76,0,76],'#d2312f')},160,-.01)
  // 欄間の乗り物の印。
  add(B(120,110,222,190),(c,w,h,r)=>{c.save();c.scale(1/r,1);const k=r;c.strokeStyle='#dfe3e6';c.lineWidth=5;c.lineCap=c.lineJoin='round';for(const x of [13,88]){c.beginPath();c.arc(x*k,82,13,0,TAU);c.stroke()}c.beginPath();c.moveTo(20*k,6);c.lineTo(34*k,6);c.moveTo(27*k,6);c.lineTo(16*k,68);c.moveTo(26*k,78);c.lineTo(66*k,78);c.lineTo(76*k,48);c.moveTo(56*k,48);c.lineTo(84*k,48);c.lineTo(86*k,16);c.moveTo(66*k,60);c.lineTo(94*k,60);c.stroke();c.restore()},300)
  // 試乗会の時間表。East-039の時刻表と協会の7月29日発表を照合。赤い抹消線が重なる行は元の位置に残す。
  add(B(98,295,240,392),(c,w,h,r)=>{sheet(c);box(c,6,4,88,92,'#cf8a6b');lines(c,38,10,24,1,1,{t:4,color:'#efe0d6'});c.fillStyle='#e6e7ec';rounded(c,10,22,80,66,8);c.fill();lines(c,24,32,52,1,1,{t:6,color:'#4a4c56'});text(c,r,'受付停止しております',50,46,11,'#3f414b',{weight:700,width:72});text(c,r,'→ 試乗会 実施中!',50,64,14,'#2c2e36',{weight:800,width:76});lines(c,14,80,72,1,1,{t:3})},420)
  add(B(98,392,235,772),(c,w,h,r)=>{sheet(c,'#dde1e9');poly(c,[3,3,14,3,9,14,13,30,4,30],'#3f6ea6');poly(c,[4,22,13,22,12,30,4,30],'#b5333c');poly(c,[86,3,97,3,97,30,89,30,92,16],'#4d5158');text(c,r,'パーソナルモビリティ',50,7,2.7,'#4a4d58',{weight:700,width:72});text(c,r,'Personal Mobility',50,11,2,'#6d707a',{weight:600,width:44});lines(c,40,14.5,42,1,1,{t:3.6,color:'#c23340'});disc(c,30,19.5,9,'#3c4048',4);lines(c,48,20.5,30,1,1,{t:3.4,color:'#3c4048'});lines(c,28,27,46,1,1,{t:1})
    for(let i=0;i<11;i++){const y=33.5+i*6.15,H=[9,10,11,12,14,15,16,17,18,19,20][i];disc(c,14,y,3.4,'#c9ced6',1.2);text(c,r,H+':00-'+H+':45',55,y,4.4,'#5a5d66',{weight:700,width:58});if(i<10)poly(c,[36+(i*5)%7,y-1.6,64+(i*3)%8,y-2,70+(i*7)%6,y+1,40+(i*3)%9,y+1.8],'#d3323a')}},420)
  // サンセット&ナイトクルーズの2枚。
  const ring=[['大阪ベイ','サンセット&ナイトクルーズ','oval'],['','Sunset & Night Cruise','oval']]
  ;[B(328,300,592,490),B(330,510,592,710)].forEach((at,i)=>add(at,(c,w,h,r)=>{sheet(c,'#d7dbe4');box(c,1,12,98,75,'#1b2a26');const g=c.createRadialGradient(40,55,4,40,55,60);g.addColorStop(0,'#3b4237');g.addColorStop(1,'rgba(27,42,38,0)');c.fillStyle=g;c.fillRect(1,12,98,75)
    c.save();c.translate(52,48);c.rotate(-.5);c.strokeStyle='#b98442';c.lineWidth=4.5;c.beginPath();c.ellipse(0,2,43,17,0,0,TAU);c.stroke();c.strokeStyle='#e2b46e';c.lineWidth=1.2;c.beginPath();c.ellipse(0,1,41,15,0,PI*.1,PI*1.1);c.stroke();c.restore()
    for(let k=0;k<26;k++)box(c,20+(k*37)%46,42+(k*13)%24,1.4,1.4,k%3?'#d8c08a':'#8fb0a4');for(const [x,y]of [[66,62],[72,60],[78,66],[88,64],[80,74],[70,68]])poly(c,[x-2.4,y,x,y-4,x+3,y-1,x+1,y+4],'#e9ecf2')
    c.save();c.translate(47,46);c.rotate(.42);box(c,-15,-6,30,12,'#eceaf4');c.restore();text(c,r,i?'Sunset & Night Cruise':'サンセット&ナイトクルーズ',50,24,7,'#f0ead8',{weight:700,width:64});lines(c,34,15,34,1,1,{t:2.4,color:'#e0d6ba'});lines(c,24,33,50,1,1,{t:3,color:'#e6dfc8'})
    text(c,r,'EXPO 2025',4.6,15,10,'#e8ece9',{turn:1,weight:800,align:'left',width:62});lines(c,10,77,62,2,4.5,{t:1.8,color:'#cfd2c4'});box(c,27,90,46,7,'#24272a');lines(c,34,93,30,1,1,{t:2.2,color:'#a9adb0'})},330))
  // 案内の紙。青と緑の5枚、白い2枚。
  add(B(692,340,832,435),c=>{sheet(c,'#c3d9d2');lines(c,36,10,28,1,1,{t:4,color:'#6b7a78'});box(c,6,40,44,48,'#a9cfe2');box(c,54,40,40,48,'#cfe0bd');box(c,10,56,22,10,'#2f6db0');box(c,74,42,18,12,'#c94b44');disc(c,80,68,5,'#d9574c')},230)
  ;[[625,440,757,535,0],[768,440,898,535,1],[625,540,757,628,0],[768,540,898,628,1]].forEach(([x,y,p,q,g],i)=>add(B(x,y,p,q),c=>{sheet(c,g?'#b3dba5':'#b9cbe6');c.fillStyle='#e3e9ee';rounded(c,6,18,88,72,6);c.fill();lines(c,20,24,40,1,1,{t:4.5,color:'#b34a4a'});lines(c,14,38,70,i>1?6:4,i>1?8:11,{t:3.4,color:i&1?'#5f7a5c':'#5a6684'})},230))
  add(B(955,372,1058,510),c=>{sheet(c);lines(c,16,8,34,1,1,{t:3,color:'#7b86a8'});lines(c,12,20,74,6,11,{t:2.6})},220);add(B(1062,372,1165,510),c=>{sheet(c);box(c,34,14,34,18,'#6d7378');lines(c,12,40,74,5,11,{t:2.6})},220)
  // 郵便局の品物の案内。題は「大阪 OSAKA」「PLAY!」が読める。
  add(B(1250,305,1495,630),(c,w,h,r)=>{sheet(c,'#ecc37c');const g=c.createLinearGradient(0,0,0,100);g.addColorStop(0,'#e4a07a');g.addColorStop(1,'#efc94f');c.fillStyle=g;c.fillRect(0,0,100,100);poly(c,[0,0,55,0,60,17,0,17],'#c42a3a');poly(c,[55,0,100,0,100,17,60,17],'#4a80bf');c.fillStyle='#e6e2e6';rounded(c,10,2,76,5,2.5);c.fill();lines(c,16,4,62,1,1,{t:2,color:'#6b5a68'});lines(c,18,9,64,1,1,{t:3,color:'#f4e9ea'});text(c,r,'「大阪 OSAKA」',29,14.4,4.8,'#f6eeee',{weight:800,width:48});text(c,r,'「PLAY!」',76,14.4,4.8,'#eef3fa',{weight:800,width:34})
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=4+i*32+(j===2&&i?5:0),y=20+j*24.5,w2=j===2?(i?25:35):29;box(c,x,y,w2,21,j===1?'#ebe6e2':'#e7c69a');box(c,x,y,w2,2.2,'#c97a4e');lines(c,x+w2*.45,y+18.6,w2*.45,1,1,{t:.9});c.strokeStyle='#a9825a';c.lineWidth=.8
      if(j===0){if(i===0)box(c,x+3,y+6,18,9,'#cb9a62');else for(let k=0;k<6;k++)box(c,x+4+(k%3)*7,y+6+(k>2?5:0),i===2&&k%3===2?6:2.4,i===2&&k%3===2?4:3.6,i===2?'#b58d63':'#8f7a66')}
      else if(j===1){if(i===0)for(let k=0;k<4;k++)c.strokeRect(x+3+k*5.6,y+5+(k%2)*3,6,8);else if(i===1)for(let k=0;k<5;k++){c.beginPath();c.ellipse(x+5+(k%3)*8+(k>2?4:0),y+8+(k>2?6:0),3.4,2.6,0,0,TAU);c.stroke()}else box(c,x+7,y+4,14,14,'#cf9a83')}
      else for(let k=0;k<3;k++)disc(c,x+w2*(.25+.25*k),y+8+(k%2)*6,i?1.4:3,'#7d5f4c',i?2:3.4)}
    box(c,45,92,50,6,'#edb82c');lines(c,50,94.5,38,1,1,{t:2.4,color:'#a8661f'})},300)
  // だいだいと赤の線。桟でとぎれる。
  add([.15,4.2,.35,1.95],(c)=>{const X=u=>(u-.15)/4.05*100,Y=y=>(1.95-y)/1.6*100;c.scale(1/1,1);const m=p=>p.flatMap((v,i)=>i%2?[]:[X(v),Y(p[i+1])]),w=3.6,k='#e39c22'
    for(const p of [[.18,.57,.36,.49,.6,.43,.89,.43],[.95,.43,1.24,.6,1.42,.98,1.53,1.24,1.64,1.4,1.8,1.49],[1.87,1.5,2.14,1.48,2.3,1.34,2.38,1.18,2.3,1.04,2.18,1.08,2.13,1.26,2.18,1.5,2.32,1.7,2.48,1.8,2.7,1.81],[2.79,1.79,3,1.7,3.2,1.6,3.4,1.52,3.58,1.51],[3.69,1.53,3.92,1.64,4.13,1.74]])curve(c,m(p),k,w)},150,.003)
  add([4.72,8.92,.7,2],(c)=>{const m=p=>p.flatMap((v,i)=>i%2?[]:[(v-4.72)/4.2*100,(2-p[i+1])/1.3*100]),k='#c4202e'
    for(const p of [[4.98,.98,5.12,.93,5.32,.86],[5.5,.83,5.74,.79,5.96,.81,6.16,.87,6.32,.95],[6.4,1.03,6.54,1.18,6.66,1.4,6.78,1.62,6.94,1.76,7.18,1.79],[7.28,1.62,7.34,1.46,7.46,1.31,7.62,1.35,7.74,1.56,7.86,1.82,8.04,1.93],[8.14,1.94,8.28,1.82,8.42,1.72,8.56,1.71,8.72,1.8,8.87,1.95]])curve(c,m(p),k,4.2)
    for(let i=0;i<14;i++)box(c,6.2+(i*1.13)%7,78+(i*2.9)%8,1.1,1.4,k)},150,.003)
  add(B(1595,412,1730,503),c=>{sheet(c);box(c,4,6,92,88,'#8ea7ad');for(let i=0;i<30;i++)box(c,6+(i*29)%84,40+(i*17)%46,7,9,['#b73a34','#e5e0da','#6c4a41','#c9824f'][i%4])},260)
  add(D(55,500,160,572),c=>{sheet(c);box(c,4,6,45,88,'#c23b4a');box(c,51,6,45,88,'#2f69ae');lines(c,10,24,32,5,13,{t:3.4,color:'#e8b9be'});lines(c,57,24,32,5,13,{t:3.4,color:'#b4c9e4'})},230)
  add(D(260,440,397,500),c=>{sheet(c,'#cfe0da');box(c,0,0,100,22,'#c22f3a');lines(c,8,9,30,1,1,{t:6,color:'#f0d9da'});lines(c,8,38,78,1,1,{t:5});box(c,0,56,100,12,'#8fa0a3');lines(c,8,78,60,1,1,{t:4})},230);add(D(290,507,367,555),c=>{sheet(c,'#e2e4dc');lines(c,14,20,68,4,18,{t:5})},200)
  add(D(925,553,1025,622),c=>{sheet(c,'#b9dcc6');lines(c,16,30,60,3,18,{t:3,color:'#9cc3ab'})},120);add(D(1148,293,1222,343),c=>{sheet(c,'#dbe0da');lines(c,16,26,60,3,20,{t:5})},200)
  add(D(1230,358,1330,390),(c,w,h,r)=>{c.save();c.scale(1/r,1);for(let i=0;i<3;i++){disc(c,(17+i*33)*r,50,46,'#d9dce0');disc(c,(17+i*33)*r,52,20,'#9aa0a8')}c.restore()},200);add(D(1215,390,1342,477),c=>{sheet(c,'#d3dcea');box(c,4,4,92,16,'#4b8cc4');lines(c,10,34,36,5,12,{t:3.4,color:'#5b6f96'});for(let i=0;i<4;i++)box(c,58,32+i*15,34,8,i%2?'#d6a5b0':'#8fb3d6')},230)
  add(D(1390,268,1470,315),c=>{sheet(c,'#a9c6e2');disc(c,34,46,20,'#6f9ccb',28);disc(c,70,52,16,'#dbe6f1',22)},200);add(D(1370,448,1495,487),c=>{sheet(c,'#28405f');lines(c,10,30,74,1,1,{t:14,color:'#c9d3e0'});lines(c,10,66,40,1,1,{t:8,color:'#d08a90'})},220)
  add(D(1372,490,1520,700),c=>{sheet(c,'#d3bfa2');box(c,0,32,100,28,'#dcd7cf');for(let i=0;i<4;i++){disc(c,16+i*23,44,7,'#8f8578',5);box(c,11+i*23,47,10,9,'#a59a8b')}poly(c,[0,92,40,84,100,78,100,100,0,100],'#e0a93a');for(let i=0;i<9;i++)disc(c,10+(i*23)%80,66+(i*7)%16,5,i%2?'#c9b28f':'#e6d8bf',3.4);lines(c,8,8,74,3,8,{t:2.4,color:'#8b7a63'})},220)
  // 郵便帽をかぶった熊の切り抜き。
  add(D(1575,475,1735,695),(c,w,h,r)=>{c.save();c.scale(1/r,1);const R=r;c.fillStyle='#e6e9ee';c.beginPath();c.ellipse(50*R,50,49*R,49,0,0,TAU);c.fill();disc(c,36*R,34,27*R,'#b5804f',18);disc(c,14*R,20,8*R,'#b5804f',6);disc(c,58*R,20,8*R,'#b5804f',6);poly(c,[18*R,16,50*R,16,54*R,24,16*R,24],'#25395c');box(c,26*R,7,18*R,11,'#25395c');disc(c,35*R,14,3*R,'#d8b04a',2);disc(c,26*R,34,2.4*R,'#2b211c',1.8);disc(c,46*R,34,2.4*R,'#2b211c',1.8);disc(c,36*R,40,9*R,'#e2c39d',6);disc(c,36*R,38,2.6*R,'#2b211c',1.6);disc(c,40*R,68,22*R,'#a8754a',20);box(c,30*R,60,30*R,16,'#33476b');disc(c,24*R,88,10*R,'#a8754a',7);disc(c,54*R,88,10*R,'#a8754a',7);c.restore()},260)
  add(D(485,85,665,152),(c,w,h,r)=>{const f={weight:800};text(c,r,'P',11,46,76,'#c51f2f',f);curve(c,[21,66,27,56,33,30,33,12,28,8,25,24,25,60,28,78,34,74],'#3f8a5f',5.5);text(c,r,'a',46,48,80,'#c51f2f',f);text(c,r,'y',68,48,80,'#c51f2f',f);text(c,r,'!',90,44,82,'#c51f2f',f)},300);add(D(702,88,880,142),(c,w,h,r)=>text(c,r,'郵便局',50,50,92,'#c51f2f',{weight:900,width:98}),300)
  return ()=>{on(.92,.82);for(const [p,l]of list)p(l)}
}
const panel=b=>{
  const C={wall:b.cell(1180,388,c=>{c.scale(1180/2144,388/705);pattern(c)}),
    eyes:b.cell(253,150,c=>{c.scale(253/460,150/270);c.translate(-210,-920);poly(c,[222,1190,262,1130,205,1080,292,1052,215,985,300,992,318,938,362,1002,420,915,474,980,548,915,580,972,650,958,622,1012,668,1040,618,1062,668,1112,620,1146,668,1190],'#4b4748');poly(c,[235,1190,262,1130,220,1090,290,1060,240,1000,300,1005,315,960,362,1015,420,928,470,995,540,928,570,985,635,975,605,1020,645,1010,600,1060,660,1110,600,1145,640,1190],'#c3c0c4')
      for(const [x,p]of [[350,335],[507,488]]){disc(c,x,1112,74,'#e6e4e8');disc(c,p,1108,42,'#575052')}},.8),
    plate:b.cell(110,80,c=>{c.fillStyle='#d3d8de';c.fillRect(0,0,110,80);rows(c,8,70,26,1,1,{t:2.4,color:'#7f8790'})},.6)}
  return C
}
// 南東の面。入場券の不具合を受け付ける「チケットエラー 改札室」。u は南の角から右へ。East-005（開場前）から。
export const ticketPlace=[495.591,-167.115,.631353,-.775496]
export const ticketBars=[2.52,3.34,4.25,5.15,6.05,6.96,7.87,8.77,9.69,10.59,11.5,12.42,13.24]
const at=(x0,y0,x1,y1)=>[x0/195,x1/195,3.1-y1/195,3.1-y0/195]
function notices(b){
  const list=[],add=(box,draw,k=300)=>{const w=(box[1]-box[0])*k,h=(box[3]-box[2])*k;list.push([b.cell(w,h,c=>{c.fillStyle='#dfe2ea';c.fillRect(0,0,w,h);draw(c,w,h)}),box])},ink='#4b4f58'
  for(const [q,t]of [[[1192,205,1352,262],'チケット'],[[1367,203,1485,262],'エラー'],[[1268,267,1352,325],'改札'],[[1367,267,1405,325],'室']])add(at(...q),(c,w,h)=>line(c,t,w/2,h*.52,h*.66,ink,{weight:500,width:w*.94}))
  add(at(1232,340,1317,400),(c,w,h)=>{line(c,'TICKET',w/2,h*.3,h*.25,ink,{weight:500});line(c,'ERROR',w/2,h*.7,h*.25,ink,{weight:500})})
  add(at(1400,343,1486,402),(c,w,h)=>['QR code','Confirmation','office'].forEach((t,i)=>line(c,t,w/2,h*(.25+i*.26),h*.2,ink,{weight:500,width:w*.86})))
  add(at(1118,450,1170,525),(c,w,h)=>{c.fillStyle='#4a4d55';disc(c,w*.5,h*.16,h*.05,'#4a4d55');c.fillRect(w*.42,h*.23,w*.16,h*.2);c.fillRect(w*.2,h*.28,w*.6,h*.05);rows(c,w*.14,h*.55,w*.72,3,h*.13,{t:3,color:'#5c606a'})})
  for(const x of [985,1006])add(at(x,352,x+17,368),(c,w,h)=>{c.fillStyle='#4d78c0';c.fillRect(w*.15,h*.15,w*.7,h*.7)},200)
  add(at(1268,450,1315,463),(c,w,h)=>rows(c,w*.1,h*.4,w*.8,1,1,{t:2}),200)
  add([1.1,1.43,.985,1.1],(c,w,h)=>{c.fillStyle='#6d737b';c.fillRect(0,0,w,h);rows(c,w*.12,h*.2,w*.6,1,1,{t:5,color:'#c9ced6'});rows(c,w*.05,h*.62,w*.85,1,1,{t:5,color:'#c9ced6'})},260)
  return list
}
function ticket(b,list){
  const {skin:s,room:q,glass,print,on}=b,metal=0xb9a89c,dark=0x17171b,w=-.472,g=-.452,M=ticketBars
  for(const u of M)s.box(u-.034,u+.034,.03,2.66,w-.05,w+.045,metal)
  for(let i=0;i<12;i++){
    const l=M[i]+.034,r=M[i+1]-.034,door=i===2||i===3||i===8||i===9,wide=i>0&&i<5||i>6&&i<11,look=i<1?{mirror:.36,film:.12,tint:0xd3dedd}:{mirror:.42,film:.1,tint:0xc4b8a8}
    s.box(l,r,2.615,2.66,w-.04,w+.04,metal);s.box(l,r,wide?2.05:2.05,wide?2.24:2.115,w-.04,w+.035,metal);glass(l,r,wide?2.24:2.115,2.615,g,look)
    const pane=(l,r,lo,hi)=>{glass(l,r,lo,.81,g,look);glass(l,r,.81,1.715,g,i<2?look:{mirror:.34,film:.66,tint:0xc2b6a8});glass(l,r,1.715,hi,g,look)}
    if(!door){s.box(l,r,.03,.12,w-.04,w+.04,metal);pane(l,r,.12,2.05)}
    else{const a=l-.02,e=r+.02,k=.075;s.box(a,a+k,.03,2.04,w-.03,w+.035,metal);s.box(e-k,e,.03,2.04,w-.03,w+.035,metal);s.box(a+k,e-k,1.955,2.04,w-.03,w+.035,metal);s.box(a+k,e-k,.03,.37,w-.03,w+.035,0xc4b7ab);pane(a+k,e-k,.37,1.955);const h=i===2||i===8?e-.04:a+.04;s.tube([[h,1.16,w+.035],[h,1.16,w+.09],[h,.75,w+.09],[h,.75,w+.035]],.012,0x8d857e,6)}
  }
  // 室内。明るい板の壁と床、入って左の白い間仕切り、列をつくる銀の柱。奥行は推定。
  on(1.12,1.15);q.panel(2.52,13.2,.02,2.66,-6.5,0xc3b5a3,[.9,.9,1,1]);q.side(2.52,.02,2.66,-6.5,w-.05,0xb9bdb8);q.side(13.22,.02,2.66,-6.5,w-.05,0xa8937f);q.slab(2.52,13.22,.02,-6.5,w-.05,0xb0a495);q.slab(2.52,13.22,2.7,-6.5,w-.05,0xbcae9d);q.panel(2.55,3.72,.02,2.66,-1.05,0xd3e0e1);q.side(3.72,.02,2.66,-3,-1.05,0x9f9282)
  on(1.3,1.8,2);for(const u of [5.4,7.4,9.6,11.6])for(const z of [-2,-4.2])q.box(u-.3,u+.3,2.66,2.68,z-.12,z+.12,0xfff0d8)
  on(.8,.9);for(const p of [[[3.05,2.5],[4.13,.13]],[[3.69,2.5],[2.55,.13]]])q.tube([[p[0][0],p[0][1],-.7],[p[1][0],p[1][1],-.7]],.011,0x3c4144,6);q.box(4.02,4.2,1.09,1.23,-.85,-.72,0x1d1e20)
  for(const [u,z]of [[4.65,-2],[6.2,-1.3],[6.8,-2],[7.4,-1.5],[7.55,-2.4],[8.4,-1.6],[9.05,-2.1],[9.5,-1.4],[10.8,-1.9],[11.8,-1.6]]){q.lathe(u,z,[[.001,.05],[.15,.05],[.16,.02]],0xb9b4ac,14);q.tube([[u,.05,z],[u,.92,z]],.024,0xb5b0a8,8)}
  q.box(12.75,13.1,.9,1.7,-1.6,-1.55,0xb57a4a)
  on(.96,.85);list.forEach(([c,box],i)=>print(c,[...box,i===list.length-1?w+.386:g+.008]))
  // 軒下の灯、監視カメラ、灯、縦樋、格納箱、奥の高窓。
  for(const [l,r]of [[3.36,6.95],[8.8,12.3]])s.box(l,r,2.89,2.955,-.36,-.2,dark)
  s.tube([[.78,2.62,w],[.78,2.62,w+.14]],.05,dark,8);s.tube([[.78,2.6,w+.14],[.95,2.5,w+.3]],.05,dark,10);s.box(.68,.88,1.675,1.87,w,w+.16,dark);s.tube([[1.68,2.95,w+.03],[1.68,1.5,w+.03]],.014,0x2c2c30,6);s.tube([[2.18,2.95,w+.05],[2.18,.02,w+.05]],.034,0x66666a,10)
  s.box(.885,1.667,.1,1.525,w,w+.38,0x6d737b);s.box(.87,1.68,1.525,1.55,w,w+.4,0x5b6169);s.box(.9,1.65,.02,.1,w,w+.34,0x26272b);s.box(.89,1.66,1.245,1.255,w+.38,w+.384,0x4c5158);s.tube([[1.27,1.38,w+.38],[1.27,1.38,w+.43]],.055,0xc23a3a,14);s.box(.93,.955,.62,.76,w+.38,w+.4,0xc3c7cc)
  s.box(13.39,18.69,2.03,2.66,w,w+.03,metal);for(let i=0;i<6;i++)s.box(13.39+i*.883+.08,13.39+(i+1)*.883-.08,2.12,2.57,w+.025,w+.034,0x33302e);s.box(14.4,14.68,1.62,1.86,w,w+.16,dark)
  for(const [l,r]of [[.47,.88],[1.68,2.48],[13.28,19.5]])s.box(l,r,0,.1,w,w+.02,0x26262a)
}
export function eastGate(meshes,light,mobile){
  const b=serviceKit(meshes,light,'東ゲート西棟 貸出所と郵便局',frame(...place),{kind:5,size:2048,mobile}),{skin:s,room:q,glass,print,on}=b
  const draw=prints(b,on),P=panel(b),T=notices(b),metal=0xa89b90,dark=0x17171b,M=bars
  // 桟、欄間、下枠。扉のある2組は横枠が太い。
  for(const u of M)s.box(u-.034,u+.034,.03,2.66,wall-.05,wall+.045,metal)
  for(let i=0;i<20;i++){
    const l=M[i]+.034,r=M[i+1]-.034,door=i===4||i===5||i===14||i===15,wide=i>2&&i<7||i>12&&i<17,milk=i>=10,look=milk?{mirror:.42,film:.36,tint:0xc6cbc6}:{mirror:.75,film:.06,tint:0x24282a}
    s.box(l,r,2.615,2.66,wall-.04,wall+.04,metal);s.box(l,r,wide?2.05:2.075,wide?2.235:2.125,wall-.04,wall+.035,metal);glass(l,r,wide?2.235:2.125,2.615,pane,look)
    if(!door){s.box(l,r,.03,.135,wall-.04,wall+.04,metal);glass(l,r,.135,wide?2.05:2.075,pane,look)}
    else{
      const a=l-.02,e=r+.02,w=.075;s.box(a,a+w,.03,2.045,wall-.03,wall+.035,metal);s.box(e-w,e,.03,2.045,wall-.03,wall+.035,metal);s.box(a+w,e-w,1.955,2.045,wall-.03,wall+.035,metal);s.box(a+w,e-w,.03,.39,wall-.03,wall+.035,metal);glass(a+w,e-w,.39,1.955,pane,look)
      if(i<6){const h=i===4?e-.045:a+.045;s.tube([[h,1.17,wall+.035],[h,1.17,wall+.09],[h,.78,wall+.09],[h,.78,wall+.035]],.012,0x8d857e,6)}
    }
  }
  s.box(4.42,4.7,2.12,2.155,wall+.035,wall+.075,0xc6c2bf)
  // 軒下の黒い灯。右の1本は明るい縁が見える。
  for(const [l,r]of [[-17,-14.65],[-6.33,-2.79],[3,7.05]])s.box(l,r,2.89,2.955,-.36,-.2,dark);on(.75,1.5,2);q.box(3.24,6.96,2.875,2.89,-.33,-.24,0xd9d6d4)
  // 貸出所の室内。奥行は推定。
  on(.42,.8);q.panel(-8.95,-.02,.02,2.66,-5,0x8d8a86,[.6,.6,1,1]);q.side(-8.95,.02,2.66,-5,wall-.05,0xa09c97);q.side(-.02,.02,2.66,-5,wall-.05,0xa7a9a5);q.slab(-8.95,-.02,.02,-5,wall-.05,0x6b6661);q.slab(-8.95,-.02,2.7,-5,wall-.05,0x9b9894)
  on(1.2,1.7,2);for(const u of [-7.4,-4.6,-1.8])q.box(u-.7,u+.7,2.66,2.675,-2.6,-2.45,0xfff3e2)
  on(.72,.85);q.panel(-7.25,-6.9,.02,1.4,-1.6,0x9b958f);q.box(-8.72,-8.55,.02,2.6,-1.1,-.9,0xb9b7b2)
  for(const [u,r,h,k]of [[-8.6,.16,.36,0x9ba0a4],[-8.36,.13,.32,0xa9adb0],[-8.24,.1,.3,0x8d9296]])q.lathe(u,-.72,[[r*.8,.02],[r,h*.4],[r*.8,h*.8],[r*.2,h]],k,9)
  for(let i=0;i<11;i++){const u=-7.1+i*.066;q.tube([[u,.1,-.72-(i%3)*.05],[u+(i%2?.012:-.01),.52,-.72-(i%3)*.05]],.014,0xc9c4ba,5);q.box(u-.03,u+.03,.5,.8,-.8-(i%3)*.05,-.68,i%2?0x7e796c:0x8c8778)}q.box(-6.33,-6.17,.14,1.15,-1.0,-.8,0x857d6e)
  // 椅子2脚と丸い卓、たたんだ日よけ傘。
  for(const [u,z,seat,top]of [[-4.93,-1.5,0xb5a14a,0x9c3f2a],[-4.28,-1.5,0xc4c4bf,0xc9c9c5]]){for(const [a,e]of [[-.17,-.15],[.17,-.15],[-.17,.15],[.17,.15]])q.tube([[u+a*.6,.44,z+e*.6],[u+a*1.15,.03,z+e*1.15]],.018,0xb7a78f,6);q.lathe(u,z,[[.12,.42],[.21,.47],[.23,.62],[.19,.62],[.17,.5]],seat,16);if(top!==0xc9c9c5)q.box(u-.17,u+.17,.6,1.05,z-.22,z-.17,top)}
  q.lathe(-3.95,-1.3,[[.02,.03],[.17,.03],[.03,.06],[.025,.72],[.36,.73],[.36,.76],[0,.76]],0xc9c8c6,20);q.box(-4.03,-3.86,.76,1.02,-1.35,-1.18,0xc9c7c3);q.lathe(-3.98,-2.2,[[.02,.4],[.03,1.35],[.12,1.42],[.05,2.0],[.01,2.05]],0x8d7f6d,10)
  // 案内の台、青い箱、看板の脚、赤いかごの山、傘立て。
  q.box(-3.53,-3.15,.3,.6,-.95,-.9,0xb9c1c0);for(const u of [-3.35,-3.17])q.box(u,u+.03,.05,.3,-.95,-.9,0xc9cdcd);q.box(-2.97,-2.6,.14,.4,-1.05,-.7,0x2a5bb0);q.box(-2.95,-2.62,.42,.72,-1.03,-.72,0x3a62a0)
  for(const u of [-2.44,-2.04])q.lathe(u,-.75,[[.1,.14],[.09,.17],[.014,.19],[.014,.76]],0xc3c6c8,12)
  for(let i=0;i<7;i++)q.box(-1.38,-1.0,.15+i*.05,.185+i*.05,-1,-.65,i%3===2?0x23253a:0xa8252f);q.box(-1.28,-1.08,.52,.78,-.9,-.75,0x7f9a63);q.box(-1.26,-1.1,.76,.95,-.88,-.76,0x35588f)
  q.lathe(-.755,-.75,[[.08,.14],[.1,.4],[.085,.4],[.07,.16]],0xb9c0bd,14);for(let i=0;i<9;i++){const a=i*.7,o=-.755+.045*Math.cos(a),z=-.75+.045*Math.sin(a),e=.26+.03*(i%3);q.tube([[o,.22,z],[o+e*.35,.62,z],[o+e,1.33,z-.05]],.026,[0xd6d1cc,0xb3232f,0xd6d1cc,0x27304f][i%4],6)}
  // 郵便局の窓の内側。白い布と板でほとんどふさがれている。
  on(.95,.95);q.panel(.02,3.05,.02,2.66,-.95,0xb7bcb8);q.panel(3.3,5.0,.02,2.66,-1.1,0xaeb6b8);q.panel(5.02,8.9,.02,2.66,-1.2,0xa3a7a3);q.panel(3.03,3.32,.02,2.66,-1.4,0x2a2e2e);q.side(8.9,.02,2.66,-1.2,wall-.05,0xaaa7a0);q.side(.02,.02,2.66,-1.2,wall-.05,0xaab0ac);q.slab(.02,8.9,.02,-1.4,wall-.05,0x8c8f8c)
  for(const [l,r]of [[1.43,1.48],[2.17,2.2],[2.45,2.5]])q.box(l,r,.14,l<2?2.6:.62,-.72,-.68,l<2?0x33383a:0x70777a);q.box(3.4,3.53,.14,2.04,-.7,-.62,0x3a3633);q.panel(2.78,3.12,.14,1.14,-.7,0x9cc7ae);q.box(3.7,4.39,.4,.525,-.62,-.6,0x24282b);q.box(4.62,4.81,.4,.525,-.62,-.6,0x24282b)
  q.lathe(.75,-.8,[[.2,.15],[.3,.4],[.46,.65],[.4,.88],[.1,.95]],0xc9cdca,16);q.lathe(5.86,-.95,[[.33,1.0],[.36,1.15],[.2,1.35],[.02,1.42]],0xc7c9c8,12);q.box(6.4,6.62,.14,1.25,-1,-.9,0x8b7461);q.box(6.7,6.95,.14,.95,-1.05,-.95,0xa08a74)
  draw()
  // 左右の壁。高窓、扉、監視カメラ、灯、札。
  const high=(l,r,y0,y1,n,warm)=>{s.box(l,r,y0,y1,wall,wall+.03,metal);const w=(r-l)/n;for(let i=0;i<n;i++)s.box(l+i*w+.09,l+(i+1)*w-.09,y0+.1,y1-.1,wall+.025,wall+.034,warm?0xb9a59a:0x24262a)}
  high(-14.575,-12.89,1.99,2.66,2);high(-10.915,-9.26,1.99,2.66,2);high(12.8,14.425,2,2.625,2,1);high(14.6,16.225,2,2.625,2,1)
  s.box(-18.02,-16.55,.925,2.66,wall,wall+.03,metal);for(const l of [-17.9,-17.2])s.box(l,l+.58,2.1,2.55,wall+.025,wall+.034,0x857c74);s.box(-17.83,-17.5,.99,1.92,wall+.025,wall+.034,0x4d5459);s.box(-17.5,-16.87,.99,1.92,wall+.025,wall+.036,0x202329)
  for(const [l,r,slit,k,h]of [[-16.3,-15.31,[-15.84,-15.71],0xc4ccd2,-15.42],[16.875,17.875,[17.28,17.42],0x2c3036,17.0]]){s.box(l,r,.0,2.075,wall,wall+.05,0x68727b);s.box(l-.03,r+.03,2.075,2.1,wall,wall+.07,0x3a3d42);s.box(slit[0],slit[1],.16,1.9,wall+.045,wall+.055,k);s.tube([[h-.07,.9,wall+.09],[h+.07,.9,wall+.09]],.014,0xaeb4ba,6)}
  for(const [l,r,y,e]of [[-15.31,-14.94,1.68,1.86],[16.24,16.575,1.65,1.84],[16.6,16.85,1.19,1.36],[-11.67,-11.4,2.47,2.6]])s.box(l,r,y,e,wall,wall+.16,dark)
  s.box(-14.98,-14.81,1.2,1.36,wall,wall+.02,0x9aa0a0);s.box(-14.95,-14.84,1.22,1.34,wall+.02,wall+.03,dark);s.tube([[-12.3,2.55,wall],[-12.3,2.55,wall+.14]],.06,dark,8);s.tube([[-12.3,2.55,wall+.14],[-12.75,2.5,wall+.26]],.05,dark,10);s.tube([[18.1,2.5,wall],[18.1,2.5,wall+.14]],.06,dark,8);s.tube([[18.1,2.5,wall+.14],[17.65,2.52,wall+.26]],.05,dark,10)
  on(.95,.55);print(P.wall,[10.61,16.185,.135,1.965,wall+.014]);print(P.eyes,[11.1,12.29,1.955,2.66,wall+.012]);print(P.plate,[9.17,9.64,1.26,1.61,wall+.014]);print(P.plate,[16.24,16.475,.7,.885,wall+.014])
  for(const [l,r]of [[-18.85,-16.33],[-15.28,-9.0],[8.96,16.84],[17.9,18.19]])s.box(l,r,0,.1,wall,wall+.02,0x26262a)
  b.aim(frame(...ticketPlace));ticket(b,T)
  b.done()
  const far=state.far,own=meshes[meshes.length-1]
  if(far){far.visible=false;own.geometry.addEventListener('dispose',restoreFar(far))}
  accessEntry(meshes,light,mobile,frame(...ticketPlace))
}

// 遠景を戻す処理には、近景の組立に使った配列を保持させない。
function restoreFar(far){return ()=>{far.visible=true}}
