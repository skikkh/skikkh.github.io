// ヤマト運輸 宅配・手荷物預かり東ゲート店（E32＝東ゲート東棟2の南西の面、建築物0-3）。店先と、受付までの店内。
// 店先は会期中の来場者写真（2025年6月）の方立、店内は同年5月6日の来場者写真の床・壁・天井の線から撮影位置を解いて寸法にした（残差3.2画素・2.3画素）。
// 読める文字は写真のとおりに書き、読めない文は行の位置だけを示す。受付より奥の業務区画は、間仕切りの上から見える天井の灯だけを置く。
import {serviceKit,frame,line,rounded,round} from './service-kit.js'
import {yamatoMark,nekosapoMark,cloud,paw,rows,arrow} from './service-marks.js'
import {yamato} from './visitor-walk.js'
import {slate,hours,sliding,hollow,ribbon,downlights,battens} from './visitor-kit.js'
import {eastFront} from './east-rooms.js'
const TAU=2*Math.PI,{cos,sin,PI,min,max}=Math
export const {place,pitch,left,mural,back,ceiling,columns,counter}=yamato,open=[9,21]
const name='東ゲート 宅配・手荷物預かり',steel=0xbbb4a8,yellow=0xeeb50c,ink='#1b1b1e',latin='"Avenir Next",Avenir,"Hiragino Sans",Arial,sans-serif'
const X0=-5*pitch,X1=5*pitch,[[mx,mz],[nx,nz]]=mural,mlen=Math.hypot(nx-mx,nz-mz)
// 注意喚起シール。写真で読める品名と文だけを使う。
const goods=['もも','いちご','人形','くだもの','すいか','酒','陶器','ワレモノ','お菓子','メロン','ナマモノ','ぶどう','たまご','お花','なし','パソコン','精密機器','ワイン','冷蔵','冷凍','取扱注意','液もれ注意','水濡れ注意','天地無用','下積厳禁','午前中','16-18','18-20','この面を上に','割物注意']
function sticker(c,x,y,w,h,k){
  const word=goods[k%goods.length],tone=['#dc3327','#dc3327','#f3efe2','#f0a81c','#dc3327','#1f7ac0','#f3efe2','#2f8a55','#dc3327','#f3d21f'][k*7%10],light=tone==='#f3efe2'||tone==='#f3d21f',fg=light?'#c8281e':'#fff'
  c.fillStyle=tone;c.fillRect(x+1,y+1,w-2,h-2);const wide=w>h*1.25
  if(k%6===4){c.fillStyle='#1b1b1e';for(let i=-1;i<w/14+1;i++){c.save();c.beginPath();c.rect(x+1,y+1,w-2,8);c.clip();c.beginPath();c.moveTo(x+i*14,y+9);c.lineTo(x+i*14+7,y+9);c.lineTo(x+i*14+14,y);c.lineTo(x+i*14+7,y);c.closePath();c.fill();c.restore()}}
  const art=(a,b,r)=>{c.fillStyle=light?'#d8402f':'#fbf3e4';if(k%5===0){c.beginPath();c.arc(a,b,r,0,TAU);c.fill();c.fillStyle='#4c9a4e';c.beginPath();c.ellipse(a+r*.35,b-r,r*.5,r*.22,-.5,0,TAU);c.fill()}else if(k%5===1){c.beginPath();c.moveTo(a-r,b-r*.5);c.quadraticCurveTo(a,b-r*1.2,a+r,b-r*.5);c.quadraticCurveTo(a+r*.5,b+r,a,b+r*1.1);c.quadraticCurveTo(a-r*.5,b+r,a-r,b-r*.5);c.fill()}else if(k%5===2){c.fillRect(a-r*.45,b-r*.4,r*.9,r*1.4);c.fillRect(a-r*.18,b-r,r*.36,r*.7)}else if(k%5===3){c.lineWidth=2.5;c.strokeStyle=light?'#d8402f':'#fbf3e4';c.strokeRect(a-r*.8,b-r*.7,r*1.6,r*1.4);c.beginPath();c.moveTo(a-r*.8,b-r*.7);c.lineTo(a+r*.8,b+r*.7);c.moveTo(a+r*.8,b-r*.7);c.lineTo(a-r*.8,b+r*.7);c.stroke()}else{c.beginPath();c.ellipse(a,b,r*1.1,r*.6,.4,0,TAU);c.fill()}}
  if(wide){art(x+h*.42,y+h*.52,h*.22);line(c,word,x+h*.8+(w-h*.85)/2,y+h*.42,min(h*.34,20),fg,{weight:900,width:w-h*.95});c.fillStyle=fg;c.fillRect(x+h*.85,y+h*.7,w-h*1.05,3)}
  else{line(c,word,x+w/2,y+h*.2+3,min(w*.3,24),fg,{weight:900,width:w-8});art(x+w/2,y+h*.56,min(w,h)*.19);if(h>44)line(c,k%3?'取扱注意!!':'下積厳禁',x+w/2,y+h*.87,11,fg,{weight:900,width:w-8})}
}
function hand(c,x,y,w,h,flip){
  c.save();c.translate(x+(flip?w:0),y);c.scale(flip?-w:w,h);c.beginPath();c.moveTo(0,.06);c.bezierCurveTo(.05,-.02,.32,-.02,.36,.1);c.lineTo(.42,.58);c.bezierCurveTo(.55,.66,.75,.6,.95,.62);c.bezierCurveTo(1.02,.72,.98,.92,.86,.95);c.lineTo(.4,1);c.bezierCurveTo(.12,.96,.02,.8,0,.6);c.closePath();c.restore();c.fillStyle='#fdfdfb';c.fill();c.strokeStyle=ink;c.lineWidth=3;c.stroke()
}
function prints(b){
  const C={},cell=b.cell,white='#e9eaea'
  C.cats=cell(420,330,(c,w)=>{nekosapoMark(c,38,14,330,{left:'#f6c51c',right:'#f6c51c',tail:'#eef0f0',dark:'#1f1f23',light:'#f3f4f4'});line(c,'nekosapo',200,276,80,'#f0f1f1',{weight:600,width:372,font:latin})})
  C.store=cell(900,210,(c,w,h)=>{line(c,'ヤマト運輸',w/2,34,46,white,{weight:500});line(c,'宅配・手荷物預かり東ゲート店',w/2,92,52,white,{weight:500,width:w-20});line(c,'YAMATO TRANSPORT Delivery & Baggage',w/2,146,32,white,{weight:500,font:latin,width:w-80});line(c,'storage East Gate Store',w/2,184,32,white,{weight:500,font:latin})},.8)
  const door=(ja,en)=>cell(520,200,(c,w,h)=>{c.strokeStyle='#cfd2d3';c.lineWidth=4;rounded(c,4,4,w-8,h-8,24);c.stroke();line(c,ja,w/2,74,62,white,{weight:500,width:ja.length*62});line(c,en,w/2,144,32,white,{weight:500,font:latin})},.7)
  C.courier=door('宅配便','Courier service');C.baggage=door('手荷物預かり','Baggage storage')
  const push=l=>cell(210,150,(c,w,h)=>{c.fillStyle='#f6f6f3';c.fillRect(0,0,w,h);line(c,'手動です',w/2,34,30,ink,{weight:700,width:112});c.fillStyle=ink;arrow(c,30,98,w-60,52,l)},.8)
  C.pushL=push(true);C.pushR=push(false)
  const parcel=(c,x,y,s)=>{c.fillStyle='#f4c914';c.fillRect(x,y,s*1.35,s);c.fillStyle='#1c1c1f';c.fillRect(x+s*.5,y,s*.35,s*.3);c.fillRect(x+s*.5,y+s*.72,s*.35,s*.28)},bag=(c,x,y,s,strap='#f4c914')=>{c.fillStyle='#1c1c1f';c.beginPath();c.moveTo(x,y+s*.26);c.lineTo(x+s*.25,y+s*.34);c.lineTo(x+s*.75,y+s*.34);c.lineTo(x+s,y+s*.26);c.lineTo(x+s,y+s);c.lineTo(x,y+s);c.closePath();c.fill();c.strokeStyle=strap;c.lineWidth=s*.09;c.lineCap='butt';c.beginPath();c.moveTo(x+s*.24,y+s);c.lineTo(x+s*.24,y+s*.24);c.quadraticCurveTo(x+s*.24,y+s*.05,x+s*.42,y+s*.05);c.lineTo(x+s*.58,y+s*.05);c.quadraticCurveTo(x+s*.76,y+s*.05,x+s*.76,y+s*.24);c.lineTo(x+s*.76,y+s);c.stroke()}
  C.parcel=cell(180,140,(c)=>parcel(c,2,2,130),.7);C.bag=cell(170,170,(c)=>bag(c,2,0,164),.7)
  C.seal=cell(330,340,(c)=>{yamatoMark(c,50,0,230,{ground:'#f7d417'});line(c,'YAMATO',56,220,44,'#f0f1f1',{weight:700,align:'left',font:latin,width:220});line(c,'TRANSPORT',56,274,44,'#f0f1f1',{weight:700,align:'left',font:latin,width:268})},.7)
  C.flag=cell(330,900,(c,w,h)=>{c.fillStyle='#f0a40c';c.fillRect(0,0,w,h*.84);c.fillStyle='#eceded';c.fillRect(0,h*.84,w,h);[...'宅急便'].forEach((q,i)=>{c.save();c.translate(w*.66,h*(.25+.215*i));c.transform(1,-.05,0,1,0,0);line(c,q,0,0,176,'#231d18',{weight:900});c.restore()});[...'ここから、送れる'].forEach((q,i)=>line(c,q,46,h*(.3+.064*i),42,'#231d18',{weight:700}));yamatoMark(c,w*.34,h*.855,w*.34);line(c,'ヤマト運輸',w/2,h*.965,34,ink,{weight:700,width:w*.5})},.7)
  C.time=cell(400,390,(c,w,h)=>{c.fillStyle='#f0b51c';c.fillRect(0,0,w,h);c.fillStyle='#f8f7f2';c.fillRect(30,30,w-60,h-56);c.fillStyle=ink;c.fillRect(0,34,w,50);line(c,'営業時間のお知らせ',w/2,60,34,'#f4c226',{weight:800,width:270});line(c,'Open',104,140,46,ink,{weight:600,font:'Arial,sans-serif'});line(c,'9 : 00',272,140,46,ink,{weight:600,font:'Arial,sans-serif'});line(c,'▼',w/2,184,24,ink);line(c,'Close',104,232,46,ink,{weight:600,font:'Arial,sans-serif'});line(c,'21 : 00',272,232,46,ink,{weight:600,font:'Arial,sans-serif'});line(c,'Shipping cut off time',130,276,16,ink,{weight:500,font:'Arial,sans-serif'});line(c,'当日発送 18:00 まで',w/2,308,32,ink,{weight:700,width:300})},.8)
  C.fee=cell(400,360,(c,w,h)=>{c.fillStyle='#f8f7f2';c.fillRect(0,0,w,h);c.fillStyle='#f2b32c';c.fillRect(14,16,w-28,22);c.fillRect(14,104,w-28,168);c.fillRect(14,322,w-28,20);line(c,'Baggage storage',w/2,54,17,'#444',{weight:500,font:'Arial,sans-serif'});line(c,'手荷物預かり',w/2,80,32,ink,{weight:600,font:round});line(c,'9:00-21:00',146,142,42,ink,{weight:600,width:220,font:'Arial,sans-serif'});line(c,'(当日限り)',318,144,26,ink,{weight:600,font:round});line(c,'Sサイズ（3辺120cm以下）￥700',w/2,192,24,ink,{weight:600,font:round,width:340});line(c,'Mサイズ（3辺140cm以上）￥1200',w/2,234,24,ink,{weight:600,font:round,width:350});[['#f0c83a',.24],['#b9bcc2',.36],['#26262a',.5],['#f0efec',.63],['#d9b47c',.76]].forEach(([t,x])=>{c.fillStyle=t;c.beginPath();c.arc(w*x,292,16,0,TAU);c.fill();c.fillRect(w*x-11,300,22,26)})},.8)
  // 床の丸い案内。
  const round_=(w,h,ring,draw)=>cell(w,h,(c)=>{c.fillStyle='#f6f6f4';c.strokeStyle=ring;c.lineWidth=20;c.beginPath();c.ellipse(w/2,h/2,w/2-12,h/2-12,0,0,TAU);c.fill();c.stroke();draw(c,w,h)},.6)
  C.f1=round_(520,430,'#6cb22c',(c,w)=>{parcel(c,w/2-88,58,130);line(c,'宅配便受付',w/2,246,66,'#4b9a22',{weight:800,width:330});line(c,'Courier service',w/2,308,36,'#4b9a22',{weight:500,font:latin});line(c,'reception',w/2,350,36,'#4b9a22',{weight:500,font:latin})})
  C.f2=round_(560,480,'#ee7a1a',(c,w)=>{bag(c,w/2-85,46,170);line(c,'手荷物預かり',w/2,282,66,'#ee6a12',{weight:800,width:390});line(c,'Baggage storage',w/2,346,36,'#ee6a12',{weight:500,font:latin});line(c,'reception',w/2,390,36,'#ee6a12',{weight:500,font:latin})})
  C.f3=round_(480,300,'#6cb22c',(c,w)=>{line(c,'送り状発行',w/2,128,74,'#4b9a22',{weight:800,width:360});rows(c,112,186,256,2,30,{t:9,color:'#79a865'})})
  C.f4=round_(480,300,'#f6f6f4',(c,w)=>rows(c,96,110,290,2,46,{t:24,color:'#5f9ccf'}));C.f5=round_(480,300,'#f6f6f4',(c,w)=>rows(c,96,110,290,2,46,{t:24,color:'#7db25d'}));C.f6=round_(480,300,'#f6f6f4',(c,w)=>rows(c,96,110,290,2,46,{t:24,color:'#e59a62'}))
  C.paw=cell(110,100,paw,.6);C.pawdisc=cell(150,130,(c,w,h)=>{c.fillStyle='#f2f2f0';c.beginPath();c.ellipse(w/2,h/2,w/2-3,h/2-3,0,0,TAU);c.fill();c.translate(28,20);paw(c,94,88)},.6)
  // 水色から桃色へ移る床と、同じ色調の絵の壁の地。
  const mist=(c,w,h,list)=>{for(const [x,y,r,t]of list){const g=c.createRadialGradient(x*w,y*h,0,x*w,y*h,r*h);g.addColorStop(0,t+'d8');g.addColorStop(1,t+'00');c.fillStyle=g;c.fillRect(0,0,w,h)}}
  C.floor=cell(360,1200,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfb4dc');g.addColorStop(.35,'#c9b9e2');g.addColorStop(.62,'#aecbee');g.addColorStop(1,'#8fd3e6');c.fillStyle=g;c.fillRect(0,0,w,h);mist(c,w,h,[[.3,.12,.1,'#e49ccb'],[.8,.2,.13,'#e7b6e0'],[.2,.36,.1,'#e49ccb'],[.75,.42,.1,'#d9b4ea'],[.3,.58,.07,'#c7b0ee'],[.85,.75,.1,'#d58fd0'],[.45,.86,.07,'#cf9bdc'],[.1,.7,.07,'#a7d8f0']])},.45)
  C.mist=cell(1500,340,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#c3b2dc');g.addColorStop(.35,'#b5dcd6');g.addColorStop(.55,'#d9bfe0');g.addColorStop(.8,'#e3cfe8');g.addColorStop(1,'#9fdce6');c.fillStyle=g;c.fillRect(0,0,w,h);mist(c,w,h,[[.06,.5,.5,'#e29ac6'],[.16,.85,.5,'#f3e07a'],[.27,.35,.5,'#a4dfcf'],[.4,.2,.45,'#a9e2d6'],[.47,.95,.55,'#e6a0cf'],[.58,.9,.5,'#e7a9d4'],[.66,.1,.5,'#f2dcea'],[.74,.62,.35,'#f2e58a'],[.96,.9,.7,'#7fdbe6'],[.9,.1,.5,'#bfe9ee']])},.5)
  C.blue=cell(300,480,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#8fc7dd');g.addColorStop(.6,'#8fc0d8');g.addColorStop(1,'#b7a9d6');c.fillStyle=g;c.fillRect(0,0,w,h);mist(c,w,h,[[.3,.78,.22,'#e8df86'],[.8,.2,.4,'#7fd3e6']])},.4)
  // 夢見るクロネコの世界。灰色の猫、題字、惑星のような円。
  C.cat=cell(700,740,(c,w,h)=>{
    c.save();c.beginPath();c.arc(350,370,330,0,TAU);c.clip();const g=c.createLinearGradient(40,40,620,700);g.addColorStop(0,'#e79acb');g.addColorStop(.45,'#cf9fd8');g.addColorStop(1,'#59c4d6');c.fillStyle=g;c.fillRect(0,0,w,h);c.restore()
    const fur=c.createRadialGradient(440,360,40,440,400,330);fur.addColorStop(0,'#8d8799');fur.addColorStop(1,'#55505f');c.fillStyle=fur
    c.beginPath();c.moveTo(300,250);c.lineTo(188,236);c.quadraticCurveTo(170,300,262,380);c.quadraticCurveTo(286,540,420,566);c.quadraticCurveTo(470,640,560,636);c.lineTo(690,560);c.lineTo(690,250);c.quadraticCurveTo(640,180,560,176);c.quadraticCurveTo(540,80,500,56);c.quadraticCurveTo(440,96,420,200);c.closePath();c.fill()
    c.fillStyle='#b58fa6';c.beginPath();c.moveTo(500,84);c.quadraticCurveTo(462,120,452,190);c.quadraticCurveTo(500,170,540,176);c.closePath();c.fill();c.beginPath();c.moveTo(204,250);c.quadraticCurveTo(210,300,262,340);c.lineTo(290,268);c.closePath();c.fill()
    for(const [x,y]of [[352,400],[506,300]]){c.fillStyle='#2c2730';c.beginPath();c.ellipse(x,y,46,42,-.3,0,TAU);c.fill();c.fillStyle='#e8a92c';c.beginPath();c.ellipse(x,y,37,35,-.3,0,TAU);c.fill();c.fillStyle='#141216';c.beginPath();c.ellipse(x,y,17,23,-.3,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+9,y-10,5,0,TAU);c.fill()}
    c.fillStyle='#4a3f4c';c.beginPath();c.ellipse(462,394,18,12,-.4,0,TAU);c.fill();c.strokeStyle='#4a3f4c';c.lineWidth=5;c.beginPath();c.moveTo(466,404);c.quadraticCurveTo(476,440,508,430);c.moveTo(466,404);c.quadraticCurveTo(464,446,430,450);c.stroke()
    c.strokeStyle='#efe9f2';c.lineWidth=2;for(const [x,y,u,v]of [[430,420,300,560],[436,430,340,610],[500,392,640,420],[500,400,650,470],[424,412,270,500]]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)/2+16,(y+v)/2-10,u,v);c.stroke()}
    c.fillStyle='#a39db0';c.beginPath();c.ellipse(520,610,120,52,-.25,0,TAU);c.fill();c.strokeStyle='#6b6474';c.lineWidth=4;for(const x of [470,520,570]){c.beginPath();c.moveTo(x,590);c.lineTo(x-6,640);c.stroke()}
  },.62)
  C.dream=cell(860,740,(c,w,h)=>{
    const t='#The dreaming world of Kuroneko.',R=330,X=w/2,Y=400;for(let i=0;i<t.length;i++){const a=(i-(t.length-1)/2)*.0565;c.save();c.translate(X+R*sin(a),Y-R*cos(a));c.rotate(a);line(c,t[i],0,0,32,'#2a2a30',{weight:600,font:round});c.restore()}
    line(c,'#夢見る',X,158,86,'#25252b',{weight:500,font:round,width:280});line(c,'クロネコの世界',X,252,86,'#25252b',{weight:500,font:round,width:500})
    const g=c.createLinearGradient(130,0,730,0);g.addColorStop(0,'#e9c73c');g.addColorStop(.5,'#ecc05a');g.addColorStop(1,'#e8a0a8');c.fillStyle=g;cloud(c,110,326,640,300);c.fill()
    line(c,'ここはクロネコの空想の世界。',X,400,24,'#3a2a14',{weight:600,font:round});line(c,'自由気ままに「あったらいいな、こんな宅急便」を考えている',X,434,24,'#3a2a14',{weight:600,font:round,width:480});line(c,'夢見るクロネコの世界を、一緒にのぞいてみよう。',X,468,24,'#3a2a14',{weight:600,font:round,width:400});rows(c,X-170,502,340,3,24,{color:'#6a4a1c',t:4})
    line(c,'PROVIDED by YAMATO TRANSPORT CO., LTD.',X,690,26,'#2a2a30',{weight:600,font:'Arial,sans-serif',width:370})
  },.72)
  const orb=(s,a,z)=>cell(260,260,(c,w)=>{const g=c.createLinearGradient(30,20,230,240);g.addColorStop(0,a);g.addColorStop(1,z);c.fillStyle=g;c.beginPath();c.arc(130,130,122,0,TAU);c.fill();if(s){c.fillStyle='#4f5672c8';c.beginPath();for(let i=0;i<=48;i++){const t=i/48*TAU,r=74+7*cos(8*t);c[i?'lineTo':'moveTo'](130+r*cos(t),130+r*sin(t))}c.fill()}else rows(c,72,92,118,4,24,{t:6,color:'#41505a'})},.5)
  C.orbs=[orb(1,'#c9cfe4','#aab6d4'),orb(0,'#6fd0b0','#8fdcd2'),orb(0,'#e8a6d0','#efd46a'),orb(0,'#8fd2ea','#b8a4e0'),orb(0,'#f0dc7a','#e8b0c4')]
  C.flash=cell(330,130,(c,w,h)=>{c.fillStyle='#242227';cloud(c,4,4,w-8,h-8);c.fill();line(c,'フラッシュをONにして撮影してみてね！',w/2,56,17,'#f2f2f2',{weight:600,font:round,width:240});line(c,'Try taking pictures with the flash on!',w/2,82,14,'#d8d8d8',{weight:500,font:round,width:220})},.7)
  // 左の黄色い壁。
  C.labels=cell(1420,800,(c,w,h)=>{
    // 縦6段を、写真のように大小の札で埋める。
    const S=302,x0=(2.68-2.34)/2*S,y0=16,W=2.34*S,H=1.29*S,kx=1420/(2.68*S);c.scale(kx,kx);let k=3
    for(let y=0;y<H-2;){const row=[62,46,74,52,66,58,32][k%7],hh=min(row,H-y);for(let x=0;x<W-2;){let ww=[52,40,66,48,78,34,58][(k*3+(y|0))%7];if(W-x-ww<26)ww=W-x;if(hh>56&&k%4===1){sticker(c,x0+x,y0+y,ww,hh/2,k);sticker(c,x0+x,y0+y+hh/2,ww,hh/2,k+11)}else sticker(c,x0+x,y0+y,ww,hh,k);x+=ww;k++}y+=hh;k+=2}
    hand(c,4,y0+H*.66,126,H*.44,false);hand(c,x0*2+W-130,y0+H*.66,126,H*.44,true)
  },.9)
  C.words=cell(1180,700,(c,w,h)=>{
    const L=(t,x,y,s,o={})=>line(c,t,x,y,s,ink,{align:'left',weight:700,font:round,...o});['これらは、お荷物の特徴に合わせた','注意喚起シールです。','ヤマトは、これまでも、','これからも大切にお届けします。'].forEach((t,i)=>L(t,16,40+i*50,34,{width:i?undefined:520}));['We have always delivered parcels','with great care. We use stickers to','show how to handle each parcel.'].forEach((t,i)=>L(t,606,30+i*33,24,{weight:500,font:latin,width:380}))
    c.strokeStyle=ink;c.lineWidth=7;c.fillStyle='#f7f8f8';c.beginPath();c.arc(54,278,34,0,TAU);c.fill();c.stroke();c.lineWidth=13;c.beginPath();c.moveTo(76,306);c.lineTo(104,352);c.stroke()
    L('実在しないシールが一つあるよ。',106,246,18);L('探してみてね！',106,270,18);L("Let's find the sticker",106,294,14,{weight:500,font:latin});L('which is not real!',106,312,14,{weight:500,font:latin})
    line(c,'ミニ注意喚起シールがもらえるよ！',470,346,33,ink,{weight:700,font:round,width:450});line(c,'シールの裏面の2次元コードを読み込むと、',470,386,25,ink,{weight:700,font:round,width:420});line(c,'公式キャラクターのクロネコ・シロネコとARで一緒に写真が撮れるよ。',470,420,25,ink,{weight:700,font:round,width:680})
    line(c,'You can get a sticker for free!',470,448,14,ink,{weight:500,font:latin});line(c,'By reading the 2D code on the back of the sticker,',470,466,14,ink,{weight:500,font:latin});line(c,'you can take an AR photo with our company’s official characters, Kuroneko and Shironeko.',470,484,14,ink,{weight:500,font:latin,width:600})
    for(let i=0;i<10;i++){const x=106+(i%5)*112,y=508+(i/5|0)*80;hand(c,x,y,34,50,false);hand(c,x+62,y,34,50,true);sticker(c,x+30,y+2,38,38,i*7+1)}
    c.strokeStyle=ink;c.lineWidth=5;c.fillStyle='#f3c40f';rounded(c,694,512,172,128,22);c.fill();c.stroke();c.beginPath();c.moveTo(742,514);c.lineTo(736,494);c.lineTo(768,514);c.fill();c.stroke();line(c,'おひとりさま',780,556,24,ink,{weight:700,font:round});line(c,'2枚まで',780,588,24,ink,{weight:700,font:round});line(c,'Up to 2 stickers per person',780,616,13,ink,{weight:500,font:latin,width:150})
  },.85)
  C.phone=cell(1660,400,(c,w,h)=>{
    const card=(x,hex,list,big,small)=>{
      c.fillStyle=ink;for(const a of [x+148,x+206]){c.beginPath();c.moveTo(a,46);c.lineTo(a+15,14);c.lineTo(a+30,46);c.closePath();c.fill()}
      c.fillStyle=hex;rounded(c,x+4,44,508,300,18);c.fill();c.beginPath();c.moveTo(x+66,340);c.lineTo(x+130,340);c.lineTo(x+84,390);c.closePath();c.fill();c.fillStyle=ink;c.beginPath();c.ellipse(x+334,44,26,23,0,0,TAU);c.fill()
      c.fillStyle='#f7f7f5';c.strokeStyle=hex;c.lineWidth=6;c.beginPath();c.arc(x+576,154,106,0,TAU);c.fill();c.stroke();c.beginPath();c.moveTo(x+512,70);c.lineTo(x+490,8);c.lineTo(x+560,50);c.closePath();c.fill();c.stroke()
      c.fillStyle=ink;c.beginPath();c.ellipse(x-60,152,20,24,0,0,TAU);c.fill();rounded(c,x-56,64,102,182,14);c.fill();c.fillStyle='#f4f4f2';c.fillRect(x-46,90,82,130);c.fillStyle=ink;for(let i=0;i<49;i++)if((i*i*5+i*3)%7<4)c.fillRect(x-33+(i%7)*8,126+(i/7|0)*8,7.4,7.4)
      list.forEach(([t,y])=>line(c,t,x+78,y,27,'#fff',{align:'left',weight:700,font:round,width:t.length>17?370:undefined}));big.forEach((t,i)=>line(c,t,x+576,154+(i-(big.length-1)/2)*39-(small?18:0),36,hex==='#0f79d0'?'#1d4f9c':'#5a8a16',{weight:700,font:round,width:182}));if(small){line(c,'Only Japanese',x+576,216,20,'#5a8a16',{weight:500,font:latin});line(c,'is available',x+576,236,20,'#5a8a16',{weight:500,font:latin})}
    }
    card(110,'#87a91c',[['・送り状を手書きせず、',114],['　スマホ上で作成可能！',148],['・お支払いは',212],['　オンライン決済',246],['　または現地決済が選べます。',280]],['宅急便は','スマホで','送れる'],true)
    card(970,'#0f79d0',[['• You can create/prepare',104],['  a invoice(shipping label)',132],['  on your smartphone.',160],['• Supported in',204],['  Japanese, English, Chinese',232],['  and Korean.',258],['• On-site payment only',300]],['Enjoy','Hands-Free','Travel'],false)
  },.7)
  C.box=cell(260,190,(c,w,h)=>{c.fillStyle='#c08d58';c.fillRect(0,0,w,h);c.fillStyle='#a97a49';c.fillRect(0,h*.1,w,4);yamatoMark(c,80,60,100,{ground:'#c08d58',ink:'#2a2320'})},.5)
  C.send=cell(330,280,(c,w,h)=>{c.fillStyle='#f3c60f';c.fillRect(0,0,w,h);c.fillStyle='#fbfaf4';rounded(c,18,18,w-36,h-36,14);c.fill();c.fillStyle='#f3c60f';c.fillRect(24,112,w-48,138);line(c,'全国発送',w/2,54,60,ink,{weight:900,width:260});line(c,'承ります',118,102,34,ink,{weight:900});rows(c,40,136,150,5,16,{t:5,color:'#6a5420'});yamatoMark(c,196,120,96,{ground:'#f3c60f'})},.6)
  C.board=cell(520,540,(c,w,h)=>{for(const x of [6,266]){c.fillStyle='#e9eae8';c.fillRect(x,6,248,528);c.fillStyle='#e7a33a';c.fillRect(x+16,24,216,40);rows(c,x+22,92,204,8,24,{t:6,color:'#8d8f92'});c.fillStyle='#d9dbd9';c.fillRect(x+22,300,92,84);c.fillRect(x+130,300,92,84);rows(c,x+22,410,204,4,24,{t:6,color:'#8d8f92'})}},.5)
  C.pillar=cell(220,900,(c,w,h)=>{c.fillStyle='#25262b';c.fillRect(0,0,w,h);line(c,'WELCOME!',w/2,70,36,'#eceef0',{weight:600,font:latin,width:170});rows(c,40,104,140,2,16,{t:5,color:'#a9adb4'});[...'夢見るクロネコの世界へようこそ！'].forEach((t,i)=>line(c,t,w/2,170+i*42,38,'#eceef0',{weight:600,font:round}))},.6)
  C.charge=cell(300,760,(c,w,h)=>{c.fillStyle='#e9eaec';c.fillRect(0,0,w,h);c.strokeStyle='#e2762b';c.lineWidth=5;c.fillStyle='#fbfbf9';rounded(c,30,30,240,96,14);c.fill();c.stroke();line(c,'各種電子マネー',w/2,60,29,'#d8332a',{weight:800,width:210});line(c,'チャージできます!!',w/2,98,29,'#d8332a',{weight:800,width:218});c.strokeStyle='#e2a28f';c.lineWidth=3;c.strokeRect(34,150,232,240);const t=['#6db13c','#3a78c2','#e08a2c','#6f56a8','#36a0b0','#c23a6a','#4aa24a','#d84a35'];for(let i=0;i<12;i++){c.fillStyle=t[i%8];rounded(c,52+(i%3)*68,172+(i/3|0)*52,56,36,8);c.fill()};c.fillStyle='#d83a33';for(let i=0;i<20;i++){c.fillStyle=i%3?'#d83a33':'#2c5fae';c.beginPath();c.arc(30+(i%10)*26,460+(i/10|0)*24,11,0,TAU);c.fill()}},.5)
  return C
}
// 既存の仮の壁と窓を外し、枠だけの窓列と開口に作り替える。
function shell(meshes,light,mobile){
  const s0=meshes.length,label=name+' 外壁',b=serviceKit(meshes,light,label,frame(...place),{kind:5,mobile}),s=b.skin,{O,R,F}=b,uz=(x,z)=>[(x-O[0])*R[0]+(z-O[1])*R[1],(x-O[0])*F[0]+(z-O[1])*F[1]]
  const wall=0x58575a,parent=eastFront.far?.parent,W=-.066,dummy={geometry:{addEventListener(){}}},own=[]
  const axis=([x,,z])=>uz(x,z)[0],hit=(q,kind)=>{const L=q.map(([x,y,z])=>[...uz(x,z),y]),a=min(...L.map(v=>v[0])),c=max(...L.map(v=>v[0]));return L.every(v=>v[1]>-.21&&v[1]<.2&&v[2]<(kind==='外壁'?2.95:2.66))&&c>X0+.06&&a<X1-.06||kind==='鋼板'&&L.every(v=>v[1]>-.21&&v[1]<.2&&v[2]<2.66)&&c>X0-.05&&a<X1+.05}
  s.panel(X0,X1,2.6,2.9,W+.057,wall);b.done();slate(meshes,label);own.push(...meshes.slice(s0))
  const got=hollow(parent,['外壁','窓','鋼板'],hit,axis,own[0]||dummy)
  // 外した長い面のうち、店の外にかかっていた部分を戻す。
  const k=serviceKit(meshes,light,label+' 続き',frame(...place),{kind:5,mobile}),e=got['外壁'];if(e){if(e[0]<X0-.05)k.skin.panel(e[0],X0,0,2.9,W+.057,wall);if(e[1]>X1+.05)k.skin.panel(X1,e[1],0,2.9,W+.057,wall)}
  k.done();slate(meshes,label+' 続き');return {rest:got['窓']?.[1]>X1+.1?got['窓'][1]:null}
}
export function yamatoEast(meshes,light,mobile){
  const {rest}=shell(meshes,light,mobile),b=serviceKit(meshes,light,name,frame(...place),{size:2048,mobile}),{skin:s,room:q,glass,print,on,P}=b,C=prints(b),inside={outside:false}
  const bar=(l,r,y,h,z0=-.045,z1=.045)=>s.box(l,r,y,h,z0,z1,steel,{back:true}),px=i=>X0+i*pitch
  // 窓列。扉の左右1枚ずつを含む4枚の上に、引戸の太い上枠が通る。
  for(let i=0;i<=10;i++)if(i!==5)bar(px(i)-.026,px(i)+.026,.0,2.6);bar(px(5)-.026,px(5)+.026,2.19,2.6);bar(X0,X1,2.55,2.6);for(const [l,r]of [[0,3],[7,10]]){bar(px(l),px(r),2.0,2.07);bar(px(l),px(r)+(l?0:pitch),.0,.1)}bar(px(6),px(7),0,.1);bar(px(3),px(7),2.03,2.2,-.06,.06);s.box(-pitch,pitch,0,.018,-.05,.05,0x8b867f)
  for(let i=0;i<10;i++){const l=px(i)+.026,r=px(i+1)-.026,head=i>2&&i<7;glass(l,r,head?2.2:2.07,2.55,0,{mirror:.8,film:.05,tint:0x596064});if(i<4||i>5)glass(l,r,.1,head?2.03:2.0,0,{mirror:.7,film:.05,tint:0x596064})}
  if(rest){const n=max(1,Math.round((rest-X1)/pitch));s.panel(X1,rest,2.226,2.532,.02,0x364048);for(let i=1;i<=n;i++){const x=X1+(rest-X1)*i/n;bar(x-.026,x+.026,2.195,2.563,.01,.07)}for(const y of [2.166,2.534])bar(X1,rest+.02,y,y+.058,.01,.07)}
  // 軒下の黒い庇。前端に明るい灰色の見切り。
  s.box(-1.78,1.74,2.74,2.8,-.02,.47,0x141518,{back:true});s.box(-1.8,1.76,2.74,2.81,.47,.5,0x6d7275)
  // 扉の前の誘導。横に3枚、手前へ一列。
  for(const [u,z]of [[-.29,.41],[0,.41],[.29,.41],...Array.from({length:4},(_,i)=>[-.06,.71+i*.3])]){s.slab(u-.147,u+.147,.012,z-.147,z+.147,0xd9ae58);const dots=z<.5||z>1.5;for(let i=0;i<(dots?5:4);i++)for(let j=0;j<(dots?5:1);j++)dots?s.slab(u-.12+i*.06-.012,u-.12+i*.06+.012,.017,z-.12+j*.06-.012,z-.12+j*.06+.012,0xc99c46):s.slab(u-.105+i*.07-.013,u-.105+i*.07+.013,.017,z-.13,z+.13,0xc99c46)}
  // 硝子の掲示。
  on(1.0,.85);print(C.cats,[-1.63,-1.0,1.44,1.935,.008]);print(C.store,[-1.68,-.94,.89,1.063,.008]);print(C.seal,[1.12,1.49,1.42,1.8,.008]);print(C.time,[-2.52,-2.1,1.02,1.43,.008]);print(C.fee,[-2.52,-2.1,1.44,1.818,.008])
  // 店内の箱。左の壁は手前が黄、奥が白。
  const L=left,H=ceiling,white=0xdedddA,D=back,E=-24,day=1.14,wx=z=>mx+(nx-mx)*(z-mz)/(nz-mz)
  on(day*.98,.96,1);q.slab(L,5.1,.014,E,-.045,0xb3b3b1);on(day*.96,.94);q.slab(L,5.1,H,E,-.05,0xe3e2de);on(day*1.16,1.14)
  q.quad(P(L,.014,-.05),P(L,.014,-7.5),P(L,H,-7.5),P(L,H,-.05),yellow);on(day*1.02,1.02);q.quad(P(L,.014,-7.5),P(L,.014,E),P(L,H,E),P(L,H,-7.5),white);q.panel(L,5.1,.014,H,E,0xbdbcb8);q.quad(P(5.1,.014,E),P(5.1,.014,-12.9),P(5.1,H,-12.9),P(5.1,H,E),0xcac9c5)
  q.quad(P(L,2.6,-.05),P(X1+.3,2.6,-.05),P(X1+.3,H,-.05),P(L,H,-.05),white);q.box(L,L+.012,.014,.06,E,-.05,0xc9c9c6);q.quad(P(X1,0,-.06),P(X1+.6,0,-.06),P(X1+.6,H,-.06),P(X1,H,-.06),white)
  // 絵の壁と、窓との間の白い面・筋かい・柱。
  const M=(z,y,d=.004)=>P(wx(z)-d,y,z),wallPrint=(c,za,zb,y,h,d)=>print(c,[M(za,y,d),M(zb,y,d),M(zb,h,d),M(za,h,d)],inside)
  q.quad(M(nz,.014,0),M(mz,.014,0),M(mz,H,0),M(nz,H,0),0xd9cfe2);q.quad(P(mx,.014,mz),P(5.05,.014,mz),P(5.05,H,mz),P(mx,H,mz),0xe6e6e3);q.quad(P(5.05,.014,mz),P(5.05,.014,-.05),P(5.05,H,-.05),P(5.05,H,mz),0xe6e6e3)
  on(.94,.92);wallPrint(C.mist,nz,mz,.014,H,.006);wallPrint(C.cat,-3.18,-.93,.1,2.48,.012);wallPrint(C.dream,-5.65,-3.05,.3,2.54,.012)
  for(const [k,z,y,r]of [[0,-6.35,1.42,.36],[1,-5.55,1.06,.2],[2,-5.95,.62,.2],[3,-6.95,1.05,.22],[4,-5.75,1.78,.22],[1,-7.7,1.5,.3],[2,-8.5,.95,.26],[3,-9.3,1.6,.3],[4,-10.2,1.0,.24],[1,-11.0,1.62,.26],[2,-12.2,.95,.26]])wallPrint(C.orbs[k],z-r,z+r,y-r,y+r,.012);wallPrint(C.flash,-6.72,-6.12,.74,.98,.016)
  on(day,1);q.box(3.2,wx(-12.9),.014,2.0,-13.05,-13,0x8fb9cf);on(.92,.9);print(C.blue,[3.2,wx(-12.95),.014,2.0,-12.994],inside)
  for(const [u,z]of columns)s.box(u-.05,u+.05,.0,H,z-.05,z+.05,0xe4e4e1,{back:true});for(const u of [-2.6,1.12])s.box(u-.05,u+.05,1.9,H,-17.05,-16.95,0xdcdcd9,{back:true})
  s.tube([[2.95,.3,-.32],[4.4,2.6,-.32]],.012,0xe4e4e1,6);s.tube([[4.4,.3,-.32],[2.95,2.6,-.32]],.012,0xe4e4e1,6)
  // 床。水色の面、色の帯、丸い案内、足跡、玄関マット、誘導帯。
  const lay=(c,u,z,w,d,y=.022,a=0)=>{const at=(i,j)=>P(u+cos(a)*i-sin(a)*j,y,z+sin(a)*i+cos(a)*j);print(c,[at(-w/2,d/2),at(w/2,d/2),at(w/2,-d/2),at(-w/2,-d/2)],inside)}
  on(.94,.92);print(C.floor,[P(.65,.017,-.12),P(4.12,.017,-.12),P(4.72,.017,-12.95),P(.65,.017,-12.95)],inside);on(day,.97);q.slab(-.82,.8,.021,-1.2,-.1,0x3a3d42)
  const bend=(a,c,d,n=8)=>Array.from({length:n+1},(_,i)=>{const t=i/n,m=1-t;return [m*m*a[0]+2*m*t*c[0]+t*t*d[0],m*m*a[1]+2*m*t*c[1]+t*t*d[1]]}),green=0x69b324,orange=0xf0831c,blue=0x2f86d3
  ribbon(q,P,[[-1.32,-1.6],[-1.3,-6.4],...bend([-1.3,-6.6],[-1.28,-8.2],[-2.35,-8.6]),[-3.0,-8.75]],.28,.0185,green);q.quad(P(-2.95,.0186,-8.5),P(-3.35,.0186,-8.85),P(-3.35,.0186,-8.85),P(-3.0,.0186,-9.05),green)
  ribbon(q,P,[[-1.16,-6.9],[-1.12,-8.2],...bend([-1.12,-8.4],[-1.15,-10.1],[-3.0,-10.35])],.24,.0182,blue)
  ribbon(q,P,[[-.52,-1.6],[-.47,-5.2],...bend([-.47,-5.2],[-.45,-6.1],[-.1,-6.3],4),...bend([-.1,-6.3],[.17,-6.5],[.17,-6.9],4),[.2,-12.3]],.29,.0185,orange)
  for(const [c,u,z,w,d]of [[C.f1,-1.34,-1.45,.68,.58],[C.f2,-.5,-1.42,.76,.66],[C.f3,-1.31,-3.94,.72,.5],[C.f4,-1.22,-8.31,.66,.42],[C.f5,-2.24,-8.45,.66,.42],[C.f6,.17,-7.5,.66,.42],[C.f6,.2,-12.2,.6,.4]])lay(c,u,z,w,d)
  q.slab(-.02,.28,.0195,-4.66,-1.22,0xf0a116);q.slab(-.29,.6,.0195,-4.96,-4.66,0xf0a116);for(let i=0;i<12;i++)for(let j=0;j<5;j++)q.slab(-.26+i*.075,-.238+i*.075,.023,-4.93+j*.058,-4.908+j*.058,0xd98c0c);for(let i=0;i<4;i++)q.slab(.02+i*.07,.045+i*.07,.023,-4.62,-1.26,0xdb910e)
  for(const [u,z]of [[-3.35,-2.2],[-3.37,-2.5],[-2.57,-2.33],[-3.38,-3.01],[-2.58,-3.16],[-3.4,-3.85],[-3.37,-4.12],[-2.59,-3.97]])lay(C.pawdisc,u,z,.2,.17,.022,(u*7+z*3)%1.2);lay(C.pawdisc,.98,-1.38,.46,.36)
  for(const [u,z]of [[1.03,-3.97],[1.46,-4.23],[.95,-3.4],[1.12,-2.95],[.92,-2.42],[2.2,-4.7],[2.5,-5.4],[2.15,-6.1]])lay(C.paw,u,z,.21,.19,.022,-.15)
  // 左の壁の掲示、記帳台、消火器、広報紙の台。
  const V=(z,y)=>P(L+.008,y,z),wl=(c,za,zb,y,h)=>print(c,[V(za,y),V(zb,y),V(zb,h),V(za,h)],inside);on(.98,.96)
  wl(C.labels,-1.76,-4.44,1.1,2.61);wl(C.words,-4.44,-7.2,.86,2.497);wl(C.phone,-7.62,-11.75,1.2,2.195)
  const desk=(za,zb,d,h,hex=0xd2b48a)=>{q.box(L+.02,L+d,h-.03,h,zb,za,hex,{back:true});q.box(L+.04,L+d-.05,h-.24,h-.03,zb+.03,za-.03,0x1e1f22,{back:true});for(const z of [za-.05,(za+zb)/2,zb+.05])for(const u of [L+.08,L+d-.06])q.box(u-.03,u+.03,.014,h-.03,z-.03,z+.03,0x1e1f22,{back:true})}
  on(day,.98);desk(-1.93,-4.42,.55,1.03);for(const z of [-1.95,-3.4])q.box(L+.12,L+.2,1.03,1.13,z-.1,z-.02,0x222327,{back:true})
  s.lathe(L+.17,-4.68,[[.075,.03],[.08,.05],[.08,.46],[.05,.52],[.02,.54],[.02,.6]],0xc3202a,12);q.box(L+.01,L+.03,.014,.66,-4.82,-4.54,0xe6e6e4);q.box(L+.03,L+.32,.014,.03,-4.82,-4.54,0xe6e6e4)
  for(const y of [.18,.42,.66])q.box(-3.85,-3.42,y,y+.015,-5.0,-4.62,0x4a3a30);for(const [u,z]of [[-3.85,-5],[-3.44,-5],[-3.85,-4.64],[-3.44,-4.64]])q.box(u,u+.02,.02,.68,z,z+.02,0x1e1f22,{back:true});for(let i=0;i<5;i++)q.box(-3.8+i*.07,-3.75+i*.07,.435,.62,-4.95,-4.72,[0xc7432f,0xe2e2de,0x3f6fa8,0xe0b93a,0xd9d6cf][i])
  // 電子マネーの入金機、送り状の印字機の机。
  on(day,1);q.box(L+.05,L+.5,.014,1.02,-7.2,-6.88,0xe6e7e8);q.quad(P(L+.5,1.02,-6.88),P(L+.5,1.02,-7.2),P(L+.36,1.4,-7.2),P(L+.36,1.4,-6.88),0x26303c);q.box(L+.05,L+.36,1.02,1.4,-7.2,-6.88,0xe6e7e8);q.box(L+.5,L+.53,.62,1.0,-7.18,-6.9,0x1f58a8);q.box(L+.5,L+.66,.56,.62,-7.16,-6.92,0xe6e7e8);print(C.charge,[P(L+.05,.1,-6.875),P(L+.5,.1,-6.875),P(L+.44,1.24,-6.875),P(L+.05,1.24,-6.875)],inside)
  on(day,.98);desk(-7.7,-9.55,.62,.98);desk(-9.58,-11.45,.62,.98)
  for(const z of [-7.98,-9.05]){q.box(L+.1,L+.5,.98,1.23,z-.24,z+.24,0xe8e8e6,{back:true});q.box(L+.5,L+.505,1.12,1.2,z-.2,z+.2,0x303338);q.box(L+.5,L+.51,1.0,1.09,z-.14,z+.12,0x3a3c40)}for(const z of [-8.45,-9.5]){q.quad(P(L+.42,1.0,z+.16),P(L+.42,1.0,z-.16),P(L+.3,1.24,z-.16),P(L+.3,1.24,z+.16),0x17181b);q.box(L+.2,L+.4,.98,1.02,z-.13,z+.13,0x222327)}
  for(const z of [-10.1,-11.1])q.box(L+.12,L+.46,.98,1.22,z-.14,z+.14,0x2a2b2f,{back:true});for(const z of [-10.5,-10.62])q.box(L+.2,L+.34,.98,1.1,z-.05,z+.05,0xe5dfcf)
  // 梱包の卓と箱、掲示板。
  q.box(-3.95,-2.92,.9,2.0,-13.0,-12.96,0xd7d8d6);print(C.board,[-3.94,-2.93,.92,1.98,-12.955],inside);q.box(-3.25,-1.98,.7,.74,-12.75,-12.05,0xd3d2ce);for(const [u,z]of [[-3.2,-12.7],[-2.07,-12.7],[-3.2,-12.12],[-2.07,-12.12]])q.box(u,u+.04,.03,.7,z,z+.04,0x8f9193,{back:true})
  const carton=(l,r,y,h,a,d)=>{q.box(l,r,y,h,a,d,0xbf8c57,{back:true});print(C.box,[l,r,y,h,d+.004],inside)};carton(-3.0,-2.6,.03,.33,-12.6,-12.25);carton(-2.52,-2.12,.03,.3,-12.6,-12.22);carton(-2.45,-2.1,.74,1.05,-12.6,-12.3)
  // 受付台と黄色い間仕切り。
  const [c0,c1,cz,cf]=counter;q.box(c0,c1,.03,.94,cz,cf,0x26282d,{back:true});q.box(c0-.03,c1+.03,.94,.97,cz-.02,cf+.03,0xd2b48a,{back:true});print(C.send,[-.05,.28,.7,.98,cf+.036],inside)
  for(const u of [-1.2,-.35,.75])for(const [a,w,h,z]of [[0,.26,.26,-14.2],[.3,.16,.12,-14.05]])q.box(u+a-w/2,u+a+w/2,.97,.97+h,z-.08,z+.04,a?0x2a2b2f:0x1c1d20,{back:true})
  on(day*1.16,1.14);q.box(-2.95,3.5,.014,1.96,D-.06,D,yellow);q.quad(P(-2.95,.014,D),P(-2.95,.014,D-1.6),P(-2.95,1.96,D-1.6),P(-2.95,1.96,D),yellow);on(day,1);print(C.parcel,[-.33,-.02,1.52,1.76,D+.006],inside);print(C.bag,[.55,.8,1.5,1.75,D+.006],inside)
  for(const u of [-1.75,2.15]){q.box(u-.02,u+.02,1.78,1.82,D,D+.07,0x55575a);q.turned(u,D+.11,.42,.16,1.4,1.72,0,0x2b332c);q.tube([[u-.14,1.7,D+.11],[u,1.82,D+.07],[u+.14,1.7,D+.11]],.012,0x2b332c,5)}
  // 柱を包んだ案内。文字は二面に入れる。
  {const [u,z]=columns[3],r=.17;q.box(u-r,u+r,.014,1.55,z-r,z+r,0x25262b,{back:true});print(C.pillar,[u-r,u+r,.04,1.53,z+r+.005],inside);print(C.pillar,[P(u-r-.005,.04,z-r),P(u-r-.005,.04,z+r),P(u-r-.005,1.53,z+r),P(u-r-.005,1.53,z-r)],inside)}
  // のぼり。窓の内側に立ち、外へ向く。
  s.lathe(2.76,-.5,[[.2,.014],[.19,.05],[.06,.12],[.03,.16]],0xe7e7e4,4);s.tube([[2.76,.12,-.5],[2.74,2.02,-.5]],.012,0xe7e7e4,6);s.tube([[2.74,2.0,-.5],[2.12,1.94,-.5]],.007,0xe7e7e4,5);on(.98,.9);print(C.flag,[P(2.13,.33,-.49),P(2.71,.33,-.49),P(2.71,1.95,-.49),P(2.13,1.9,-.49)],inside)
  // 天井。空調、点検口、埋込灯、直管灯、壁を照らす灯。
  on(day*.9,.9);for(const [u,z,w,d]of [[-.35,-3.75,1.7,.62],[.22,-7.68,1.5,.3],[.2,-11.4,1.5,.3]]){q.box(u-w/2,u+w/2,H-.03,H,z-d/2,z+d/2,0xd6d5d1,{back:true});for(const k of [-.28,.28])q.slab(u-w*.45,u+w*.45,H-.032,z+d*k-.035,z+d*k+.035,0x55565a)}q.slab(-1.85,-1.4,H-.004,-5.85,-5.42,0x8f8f8d);q.slab(-1.83,-1.42,H-.006,-5.83,-5.44,0xe0dfdb)
  downlights(b,[[-.96,-3.72],[1.32,-5.98],[-3.24,-3.77],[-.94,-6.03],[-3.24,-1.6],[1.32,-2.4],[3.3,-4.2],[-3.24,-6.1]],H)
  battens(b,[-9.4,-13.2,-16.95,-20.6].flatMap(z=>[-3.32,-.93,1.42,3.72].map(u=>[u-.035,u+.035,z-.62,z+.62])),H)
  on(day*.95,.9);for(const [u,za,zb,k]of [[-3.05,-.6,-11.6,-1],[3.0,-.6,-12.2,1]]){q.box(u-.018,u+.018,H-.03,H,zb,za,0xe3e2df);const n=k<0?6:5;for(let i=0;i<n;i++){const z=za-.9-i*(za-zb-1.4)/(n-1);q.tube([[u,H-.03,z],[u,H-.1,z],[u+k*.13,H-.24,z]],.035,0xe7e6e3,8)}}
  b.done()
  // 引き分けの扉。営業時間内に近づくと開く。
  for(const [i,d]of [[0,-1],[1,1]]){
    const k=serviceKit(meshes,light,`${name} 扉${i+1}`,frame(...place),{size:640,mobile}),c=prints2(k,i),l=i?.002:-pitch-.012,r=i?pitch+.012:-.002,e=(l,r,y,h)=>k.skin.box(l,r,y,h,.066,.106,steel,{back:true})
    e(l,l+.065,.02,2.02);e(r-.065,r,.02,2.02);e(l+.065,r-.065,1.9,2.02);e(l+.065,r-.065,.02,.4);k.glass(l+.065,r-.065,.4,1.9,.086,{mirror:.7,film:.05,tint:0x596064})
    k.skin.tube([[d*.052,.75,.15],[d*.052,1.18,.15]],.012,0xd2d2cf,8);for(const y of [.78,1.15])k.skin.tube([[d*.052,y,.106],[d*.052,y,.15]],.009,0xd2d2cf,6)
    k.on(1,.85);const m=.092;i?(k.print(c.icon,[.345,.515,1.35,1.52,m]),k.print(c.name,[.165,.675,.955,1.15,m]),k.print(c.push,[.09,.285,.82,.96,m])):(k.print(c.icon,[-.56,-.38,1.36,1.5,m]),k.print(c.name,[-.715,-.205,.955,1.15,m]),k.print(c.push,[-.32,-.125,.83,.97,m]));k.done()
  }
  sliding(meshes,light,[P(0,0)[0],P(0,0)[2]],open,[0,1].map(i=>[`${name} 扉${i+1}`,b.R.map(v=>v*(i?1:-1)),pitch-.08]))
  hours(meshes,light,open,{dim:[name+' 室内',name+' 室内の掲示']})
}
// 扉に貼る印だけの小さな原稿。
function prints2(k,i){const all=prints({cell:(w,h,draw,fine)=>({w,h,draw,fine})}),make=c=>k.cell(c.w,c.h,c.draw,c.fine);return i?{icon:make(all.bag),name:make(all.baggage),push:make(all.pushR)}:{icon:make(all.parcel),name:make(all.courier),push:make(all.pushL)}}
