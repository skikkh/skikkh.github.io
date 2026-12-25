// C06 の掲示。実写で読めた語だけを文字として組み直す。読めない細部は面と罫の濃淡に留める。
import * as T from './lib/three.module.min.js'
import {lineArt,lineSize} from './hall-c06-line.js'
const sans='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif'
const latin='"Helvetica Neue",Arial,"Hiragino Sans",sans-serif'
const red='#d8394b',violet='#7a3c74',blue='#2867ad',teal='#1f97c4',ink='#3b3d45'
function fade(c,x0,x1,stops){
  const g=c.createLinearGradient(x0,0,x1,0)
  stops.forEach((e,i)=>g.addColorStop(i/(stops.length-1),e))
  return g
}
// 長辺 s に合わせて線画を置く。x,y は左上。
function mark(c,x,y,s,single){
  const k=s/1000
  c.save();c.translate(x,y);c.scale(k,k)
  c.fillStyle=single||fade(c,0,lineSize[0],[red,'#a93a5b',violet,'#2b7db4',teal])
  c.beginPath()
  for(const a of lineArt){
    for(let i=0;i<a.length;i+=2)i?c.lineTo(a[i],a[i+1]):c.moveTo(a[i],a[i+1])
    c.closePath()
  }
  c.fill('evenodd');c.restore()
}
// 正面の妻に印刷された W。一筆の帯と点から成る。幅を s とする。
function logo(c,x,y,s,single){
  const k=s/232
  c.save();c.translate(x,y);c.scale(k,k);c.translate(-824,-38)
  c.strokeStyle=c.fillStyle=single||fade(c,826,1056,['#db3d4c','#b0436c','#5a4488','#2a62a8','#3479bd'])
  c.lineWidth=19;c.lineJoin='round';c.lineCap='butt'
  c.beginPath();c.moveTo(935,95);c.lineTo(908,48);c.lineTo(852,48)
  c.quadraticCurveTo(827,49,837,74);c.lineTo(898,181);c.lineTo(984,48);c.lineTo(1030,48)
  c.quadraticCurveTo(1056,51,1045,76);c.lineTo(983,181);c.lineTo(957,136);c.stroke()
  c.beginPath();c.arc(1008,78,8.5,0,7);c.fill();c.restore()
}
function words(c,text,x,y,size,color=ink,{weight=600,align='left',width,font=sans}={}){
  c.font=`${weight} ${size}px ${font}`;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
  width?c.fillText(text,x,y,width):c.fillText(text,x,y)
}
const plain=(c,w,h,k)=>{c.fillStyle=k;c.fillRect(0,0,w,h)}
function rounded(c,x,y,w,h,r,fill,stroke,line=3){
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function title(c,x,y,w){
  // EXPO2025 / DIGITAL WALLET PARK。下段の幅を w に合わせ、書体が替わっても実物の割付を保つ。
  const line=(text,size,X,Y,width,color)=>{c.save();c.font=`500 ${size}px ${latin}`;c.textAlign='left';c.textBaseline='middle';c.translate(X,Y);c.scale(width/c.measureText(text).width,1);c.fillStyle=color;c.fillText(text,0,0);c.restore()}
  const s=w*.0918,e=w*.48,o=x+(w-e)/2-w*.01
  line('EXPO',s*1.07,o,y,e*.535,'#c4476a');line('2025',s*1.07,o+e*.55,y,e*.45,'#4169a6')
  line('DIGITAL WALLET PARK',s,x,y+s*1.24,w,'#4b4e58')
}
// 読めない細字の段落。文字を作らず、行の濃淡だけを残す。
function rows(c,x,y,w,n,step,color='rgba(70,74,86,.36)',seed=3){
  c.fillStyle=color
  for(let i=0;i<n;i++){const r=((i*37+seed*17)%23)/23;c.fillRect(x,y+i*step,w*(.62+.36*r),step*.34)}
}
const icons={
  video(c,x,y,r){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#d9473c';c.fill();c.fillStyle='#f3f0ee';c.beginPath();c.moveTo(x-r*.32,y-r*.5);c.lineTo(x+r*.56,y);c.lineTo(x-r*.32,y+r*.5);c.fill()},
  photo(c,x,y,r){rounded(c,x-r,y-r*.62,r*2,r*1.5,r*.2,'#d9473c');c.fillRect(x-r*.45,y-r*.9,r*.9,r*.4);c.beginPath();c.arc(x,y+r*.12,r*.52,0,7);c.fillStyle='#f3f0ee';c.fill();c.beginPath();c.arc(x,y+r*.12,r*.34,0,7);c.fillStyle='#d9473c';c.fill()},
  globe(c,x,y,r){c.strokeStyle='#d9473c';c.lineWidth=r*.13;for(const s of [1,.45]){c.beginPath();c.ellipse(x,y,r*s*.94,r*.94,0,0,7);c.stroke()}c.beginPath();for(const h of [-.42,0,.42]){const w=Math.sqrt(1-h*h)*r*.94;c.moveTo(x-w,y+h*r);c.lineTo(x+w,y+h*r)}c.moveTo(x,y-r*.94);c.lineTo(x,y+r*.94);c.stroke()},
  phone(c,x,y,r){rounded(c,x-r*.56,y-r,r*1.12,r*2,r*.2,null,'#d9473c',r*.16);c.fillStyle='#d9473c';c.fillRect(x-r*.09,y-r*.55,r*.18,r*.7);c.beginPath();c.moveTo(x-r*.32,y-.05*r);c.lineTo(x+r*.32,y-.05*r);c.lineTo(x,y+r*.35);c.fill();c.fillRect(x-r*.33,y+r*.5,r*.66,r*.13)}
}
const pieces={
  // 正面の妻。W、施設名、線画の順に並ぶ。
  front:[1090,176,(c)=>{logo(c,14,12,222);title(c,272,58,638);mark(c,938,22,134)}],
  studio:[1000,206,(c,w,h)=>{plain(c,w,h,'#eceae8');logo(c,30,36,162);title(c,206,78,606);mark(c,842,30,142)}],
  boothTop:[760,262,(c,w,h)=>{
    plain(c,w,h,'#ece6e2');logo(c,58,30,104)
    words(c,'EXPO2025',110,122,17,'#b24d6d',{align:'center',font:latin,weight:500});words(c,'DIGITAL WALLET',110,141,16,'#4b4e58',{align:'center',font:latin,weight:500})
    words(c,'大阪・関西万博限定',206,62,58,'#4a4247',{weight:600,width:510});words(c,'LIMITED TO OSAKA/KANSAI EXPO',282,116,25,'#5d5459',{font:latin,weight:500,width:372})
    icons.video(c,56,196,25);icons.photo(c,220,194,24);icons.globe(c,392,196,25);icons.phone(c,566,194,26)
    for(const [x,a,b,l] of [[88,'動画撮影','VIDEO SHOOT',94],[252,'写真撮影','PHOTO SHOOT',94]]){words(c,a,x,186,17,'#7a5f61',{width:l});words(c,b,x,206,14,'#7a5f61',{font:latin,width:l})}
    words(c,'MULTILINGUAL',424,196,17,'#7a5f61',{font:latin,width:112});words(c,'撮影データ1枚無料ダウンロード',592,186,15,'#7a5f61',{width:152});words(c,'DOWNLOAD 1 IMAGE FOR FREE',592,206,13,'#7a5f61',{font:latin,width:152})
    c.fillStyle='#77716f';for(const x of [30,170,320,450,590,730]){c.beginPath();c.arc(x,244,3.4,0,7);c.fill()}
  }],
  boothSide:[360,90,(c,w,h)=>{plain(c,w,h,'#ece6e2');words(c,'公式プリントシール',14,34,34,'#4a4247',{width:332});words(c,'PHOTO STICKER BOOTH',14,68,22,'#6b6166',{font:latin,width:330})}],
  boothArt:[620,700,(c)=>mark(c,14,10,680)],
  boothGuide:[150,560,(c,w,h)=>{
    plain(c,w,h,'#eceae9');rows(c,14,16,120,3,15,'rgba(50,50,60,.5)')
    const cells=['#56605c','#9c8e84','#6b7f8c','#8a7470']
    for(let r=0;r<4;r++){const y=78+r*122;c.fillStyle='#2f6cae';c.fillRect(12,y,26,22);rows(c,44,y+3,88,2,10);for(let i=0;i<4;i++){c.fillStyle=cells[(i+r)%4];c.fillRect(14+(i%4)*32,y+34,26,30)}rows(c,14,y+76,118,3,9)}
  }],
  boothCard:[420,300,(c,w,h)=>{
    plain(c,w,h,'#ebe9e8');words(c,'プリントシール',210,50,52,'#33313a',{align:'center',width:334});words(c,'Photo booth',210,98,28,'#33313a',{align:'center',font:latin})
    words(c,'ミャクミャクリワードプログラム',210,142,20,ink,{align:'center'});words(c,'「PLATINUM」以上のステータスが必要です。',210,170,19,ink,{align:'center',width:374});words(c,'MYAKU-MYAKU Reward Programme PLATINUM〜',210,198,18,ink,{align:'center',width:362,font:latin})
    words(c,'受付でステータスをご提示の上、メダルをお受け取りください。',210,242,16,ink,{align:'center',width:374});words(c,'Please show your App screen to reception staff, and receive medals.',210,266,11,ink,{align:'center',width:330,font:latin})
  }],
  challenge:[420,200,(c)=>{
    rounded(c,14,70,392,120,18,'#dfe3ea','#c7434f',8);rounded(c,24,80,372,100,12,null,'#4b7cb8',4)
    rounded(c,66,8,288,66,32,'#e6e9ee','#4f86bd',6)
    words(c,'ミャクミャク',210,42,42,'#4f86bd',{align:'center',weight:800,width:236})
    c.fillStyle='#4f86bd';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?8:18;c.lineTo(210+Math.cos(a)*r,84+Math.sin(a)*r)}c.fill()
    c.font='800 72px '+sans;c.textAlign='center';c.textBaseline='middle';c.fillStyle=fade(c,40,380,['#c7434f','#c7434f','#8a5a86','#3f78b5']);c.fillText('チャレンジ',210,136,342)
  }],
  // 空間再現ディスプレイの盤面。会期中の画面を、動きの止まった一場面として描く。
  pinball:[768,480,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#17194a');g.addColorStop(.5,'#3b2a5c');g.addColorStop(1,'#5b545f');c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle='rgba(210,225,255,.75)';for(let i=0;i<90;i++){const x=(i*197)%w,y=(i*89)%190,r=.6+(i%5)*.28;c.fillRect(x,y,r*2,r*2)}
    rounded(c,196,14,392,454,26,'#241943','#b04cd0',7);rounded(c,205,23,374,436,20,null,'#f39ae9',2)
    c.save();c.beginPath();c.arc(392,218,176,Math.PI,0);c.lineTo(568,446);c.lineTo(216,446);c.closePath();c.clip()
    const b=c.createRadialGradient(392,190,20,392,220,270);b.addColorStop(0,'#5a3a86');b.addColorStop(.6,'#2a1d55');b.addColorStop(1,'#160f36');c.fillStyle=b;c.fillRect(200,20,400,440)
    c.strokeStyle='rgba(236,186,118,.8)';c.lineWidth=11;c.setLineDash([9,8]);c.beginPath();c.arc(392,218,160,Math.PI*1.02,Math.PI*1.98);c.stroke();c.setLineDash([]);c.restore()
    c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3+.5;c.lineTo(392+Math.cos(a)*42,176+Math.sin(a)*42)}c.closePath();c.fillStyle='#d9d3e4';c.fill()
    for(const [x,y,k] of [[300,150,'#e84b72'],[474,140,'#e84b72'],[270,226,'#62c6ea'],[512,226,'#f2ce55'],[330,268,'#e84b72'],[452,272,'#62c6ea'],[392,262,'#f2ce55'],[288,320,'#e84b72'],[496,322,'#e84b72'],[356,336,'#bfe0f5'],[430,340,'#bfe0f5'],[392,386,'#f07fd0']]){c.beginPath();c.arc(x,y,9,0,7);c.fillStyle=k;c.fill();c.beginPath();c.arc(x-2,y-3,3.4,0,7);c.fillStyle='#fff';c.fill()}
    c.lineWidth=9;c.lineCap='round';for(const [x,y,X,Y,k] of [[256,284,292,300,'#ed5876'],[528,284,492,300,'#ed5876'],[318,206,340,226,'#5ab4e8'],[468,206,446,226,'#5ab4e8']]){c.strokeStyle=k;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
    c.lineCap='butt';const pocket=['#4fa9d8','#e8b740','#7c7388','#59b873','#ce5b8d','#e14b4b']
    ;['2','4','×','5','3','1'].forEach((s,i)=>{c.fillStyle=pocket[i];c.fillRect(224+i*57,408,51,40);words(c,s,249+i*57,428,s==='×'?22:28,'#fff',{align:'center',weight:800});if(s==='×')words(c,'(ハズレ)',249+i*57,443,10,'#fff',{align:'center'})})
    rounded(c,622,96,96,346,12,'rgba(20,16,44,.86)','#8f7cc4',3)
    const p=c.createLinearGradient(0,150,0,420);['#e94c5a','#f0a43b','#ece24b','#5cc46a','#3fa8dc','#5a56c0'].forEach((k,i)=>p.addColorStop(i/5,k));c.fillStyle=p;for(let i=0;i<17;i++)c.fillRect(676,152+i*16,24,10)
    c.save();c.translate(648,278);c.rotate(-Math.PI/2);words(c,'PULL',0,0,38,'#f4f0ff',{align:'center',weight:800,font:latin});c.restore()
  }],
  front2:[190,250,(c,w,h)=>{plain(c,w,h,'#f0f0ef');words(c,'通り抜け',95,48,38,'#2c3e78',{align:'center',weight:700});words(c,'できません',95,92,34,'#2c3e78',{align:'center',weight:700,width:164});rows(c,20,136,150,6,16)}],
  desk2:[300,120,(c,w,h)=>{plain(c,w,h,'#f1f1ef');words(c,'受付②',18,32,30,'#b2414c',{weight:700});words(c,'ミャクポ！テラス',18,82,38,'#34363e',{weight:700,width:264})}],
  desk3:[300,120,(c,w,h)=>{plain(c,w,h,'#f1f1ef');words(c,'受付③',18,32,30,'#2e6aa8',{weight:700});words(c,'レジェンドラウンジ',18,82,36,'#34363e',{weight:700,width:264})}],
  board:[300,430,(c,w,h)=>{plain(c,w,h,'#eef1f3');logo(c,16,16,46);words(c,'EXPO2025',74,26,20,'#b24d6d',{font:latin});words(c,'DIGITAL WALLET PARK',74,48,20,ink,{font:latin,width:206});words(c,'11:00〜18:00',74,70,17,ink,{font:latin});for(const [x,y,k] of [[22,86,'#cfe6f1'],[156,86,'#f3dcd8'],[22,226,'#dbe9d8'],[156,226,'#ece4c9']]){rounded(c,x,y,122,124,8,k);rows(c,x+12,y+16,96,5,20)}rows(c,24,372,250,3,16)}],
  stand:[300,200,(c,w,h)=>{plain(c,w,h,'#eeeef2');words(c,'ミート・ザ・ミャクミャク',150,34,27,'#75666f',{align:'center',width:270});words(c,'Meet The MYAKU-MYAKU',150,60,15,'#77727a',{align:'center',font:latin,width:200});words(c,'次回の受付開始まで',150,112,28,'#33343b',{align:'center',weight:700,width:234});words(c,'しばらくお待ちください',150,152,28,'#33343b',{align:'center',weight:700,width:262})}],
  meetDesk:[240,130,(c,w,h)=>{plain(c,w,h,'#f0f0ee');words(c,'ミート・ザ・ミャクミャク',120,30,20,'#4c4a52',{align:'center',width:214});words(c,'受付',120,76,42,'#33343b',{align:'center',weight:700})}],
  drink:[300,430,(c,w,h)=>{plain(c,w,h,'#eceef0');c.fillStyle=fade(c,0,w,['#c2414c','#c2414c','#3f78b5']);c.fillRect(8,8,w-16,58);words(c,'ミャクポ！テラス',146,37,33,'#fff',{align:'center',weight:700,width:250});words(c,'MYAKU-POI TERRACE',146,82,20,ink,{align:'center',font:latin,width:210});words(c,'Drink',104,142,74,'#c2414c',{align:'center',weight:500,font:latin});words(c,'付き',240,154,38,ink,{align:'center'});words(c,'休憩所',150,240,78,'#2f6cae',{align:'center',weight:600});rounded(c,18,306,264,34,5,'#c2414c');rounded(c,18,350,264,34,5,'#3f78b5');rows(c,40,317,220,1,18,'rgba(255,255,255,.7)');rows(c,40,361,220,1,18,'rgba(255,255,255,.7)');rows(c,24,398,250,2,14)}],
  prizeNote:[420,120,(c,w,h)=>{plain(c,w,h,'#f4f3f1');words(c,'景品のお渡しはその場限りです',210,30,29,'#d5443f',{align:'center',weight:700,width:352});words(c,'もらい忘れ、間違いがないか今一度ご確認下さい',210,66,19,'#3a3b42',{align:'center',width:384});words(c,'一度離れた後でのご対応は致しかねます',210,94,19,'#3a3b42',{align:'center',width:318})}],
  prize5:[240,160,(c,w,h)=>{plain(c,w,h,'#ebdfb6');words(c,'EXPO',78,46,29,'#cf4a4c',{font:latin,weight:700});words(c,'2025',156,46,29,'#3f7fa8',{font:latin,weight:700});c.beginPath();c.arc(40,42,25,0,7);c.fillStyle='#e2593c';c.fill();words(c,'5等',40,43,21,'#fff',{align:'center',weight:700});logo(c,62,74,36);logo(c,118,74,36);for(let i=0;i<3;i++)mark(c,50+i*46,112,36);c.fillStyle='rgba(70,70,80,.55)';c.fillRect(190,78,18,18);c.fillRect(212,78,18,18);rows(c,188,108,42,4,9)}],
  mini:[120,132,(c)=>mark(c,4,4,120)],
  doorNote:[200,280,(c,w,h)=>{plain(c,w,h,'#f1f0ee');words(c,'《撮影時のお願い》',100,30,21,'#34363e',{align:'center',weight:700,width:178});rows(c,20,62,160,11,18)}],
  shirt:[300,400,(c)=>{mark(c,56,8,206);logo(c,44,236,52);words(c,'EXPO',104,246,25,'#dd4457',{font:latin});words(c,'2025',166,246,25,'#2f86c0',{font:latin});words(c,'DIGITAL WALLET',104,272,25,'#4a4a54',{font:latin,width:158});words(c,'Japan Association',150,312,22,'#4a4a54',{font:latin,align:'center',width:172});words(c,'for the 2025 World Exposition',150,338,22,'#4a4a54',{font:latin,align:'center',width:244})}],
  shirtNavy:[300,400,(c)=>{rounded(c,34,0,234,226,80,'#e9e9ee');mark(c,56,8,206);logo(c,44,240,52);words(c,'EXPO',104,250,25,'#e8798a',{font:latin});words(c,'2025',166,250,25,'#63aede',{font:latin});words(c,'DIGITAL WALLET',104,276,25,'#dfe2ea',{font:latin,width:158});words(c,'Japan Association',150,316,22,'#dfe2ea',{font:latin,align:'center',width:172});words(c,'for the 2025 World Exposition',150,342,22,'#dfe2ea',{font:latin,align:'center',width:244})}],
  menu:[620,620,(c,w,h)=>{
    plain(c,w,h,'#e9e8e6');c.fillStyle='#74332f';c.fillRect(0,0,w,64);rounded(c,60,12,500,42,8,'#d9d3c8');words(c,'Drink Menu',310,34,36,'#5a4138',{align:'center',font:'Georgia,serif',weight:500})
    const names=[['COCOA','#4d8c9c'],['いちごオーレ','#d77a8a'],0,0,['いちごオーレ','#c8424f'],['COCOA','#7d4a3a'],['LEMONADE','#ddc84a'],['緑茶','#bfd672'],0,0,['緑茶','#8fbf55'],['LEMONADE','#e3b93f'],['SODA','#273a86'],['','#7eb3cf'],['','#69a7cb'],['','#a5372f'],['','#b5432f'],['','#3e6b46'],['','#dcae4c'],['','#6fb0c6'],['','#b8503f'],['','#a63a31'],['ミルクティ','#93b9c8'],['レモンティ','#d9bf62'],['コーラ','#b02c30'],['オレンジ','#e0a03a'],['オレンジ','#e6b23f'],['','#8b68a8'],['ぶどう','#4e4f96'],['','#4e8c4b']]
    names.forEach((e,i)=>{if(!e)return;const x=8+(i%6)*102,y=74+Math.floor(i/6)*109,hot=i%6>3;rounded(c,x+3,y,94,74,5,e[1]);if(e[0])words(c,e[0],x+50,y+17,17,'#fff',{align:'center',weight:700,width:86});c.fillStyle='rgba(60,34,24,.75)';c.beginPath();c.ellipse(x+50,y+48,26,15,0,0,7);c.fill();c.fillStyle='#efeeea';c.fillRect(x+30,y+64,40,10);words(c,'FREE',x+50,y+69,9,'#333',{align:'center',font:latin,weight:700});c.fillStyle=hot?'#c23237':'#2b5cb4';c.fillRect(x+3,y+78,94,24);c.fillStyle='#22242a';c.fillRect(x+16,y+83,20,13);c.fillRect(x+62,y+83,20,13)})
    c.fillStyle='#201313';c.fillRect(212,74,198,212);c.fillStyle='#34353a';c.fillRect(284,130,64,130)
  }],
  dispenser:[230,620,(c,w,h)=>{
    plain(c,w,h,'#e8e8e7');rounded(c,8,100,214,190,8,'#a9acab');c.fillStyle='#efefee';c.fillRect(24,116,182,158);mark(c,58,126,136)
    c.fillStyle='#d9c49a';c.fillRect(12,304,206,16);rounded(c,12,326,206,16,6,'#34363a');for(let i=0;i<8;i++){c.beginPath();c.arc(26+i*25,360,9,0,7);c.fillStyle=i<3?'#c78d5c':i<6?'#d9c04f':'#5c5f63';c.fill()}
    rounded(c,16,386,96,86,5,'#dededd','#c8c8c7',2);rounded(c,118,386,96,86,5,'#dededd','#c8c8c7',2);c.fillStyle='#1c211c';c.fillRect(16,488,120,34);words(c,'販売中',94,505,24,'#7be36b',{align:'center'})
  }],
  drinks:[300,280,(c,w,h)=>{
    rounded(c,3,3,294,274,12,'#efeeea','#d99b26',6)
    ;[['日本茶','#3f7f56','Japanese tea'],['コーヒー','#7c2f35','Coffee'],['スポーツドリンク','#2c5c9c','Sports drink']].forEach(([s,k,e],i)=>{const x=14+i*92;c.fillStyle=k;c.fillRect(x,14,88,124);words(c,s,x+44,30,18,'#fff',{align:'center',weight:700,width:82});words(c,e,x+44,48,10,'#fff',{align:'center',font:latin});c.beginPath();c.arc(x+66,72,18,0,7);c.fillStyle='#f3f3ee';c.fill();words(c,'Free',x+66,66,12,'#444',{align:'center',font:latin});words(c,'Drink',x+66,79,12,'#444',{align:'center',font:latin});c.beginPath();c.ellipse(x+40,112,28,17,0,0,7);c.fillStyle=['#b9c04d','#3a211a','#9fc3da'][i];c.fill();const y=162+i*36;c.fillStyle=k;c.fillRect(104,y,92,26);words(c,s,150,y+13,15,'#fff',{align:'center',width:84});words(c,'つめたい',72,y+13,12,'#3e6ea4',{align:'center'});if(i<2)words(c,'温かい',222,y+13,12,'#b0494b',{align:'center'});for(const [a,b] of [[30,'#6fb7ea'],[270,'#ea8f8c']]){c.beginPath();c.arc(a,y+13,11,0,7);c.fillStyle=b;c.fill();c.beginPath();c.arc(a,y+13,7,0,7);c.fillStyle='#f4f4f2';c.fill()}})
  }],
  bin1:[240,90,(c,w,h)=>{plain(c,w,h,'#eceae6');words(c,'ペットボトル',120,32,33,'#2f6cae',{align:'center',weight:700});words(c,'Plastic Bottle',120,68,24,'#3b3d45',{align:'center',font:latin})}],
  bin2:[240,90,(c,w,h)=>{plain(c,w,h,'#eceae6');words(c,'燃やすごみ',120,32,35,'#b9413f',{align:'center',weight:700});words(c,'Combustible',120,68,24,'#3b3d45',{align:'center',font:latin})}],
  bin3:[240,90,(c,w,h)=>{plain(c,w,h,'#eceae6');words(c,'プラスチック',120,45,34,'#4b7f4c',{align:'center',weight:700})}],
  thanks:[200,50,(c,w,h)=>{plain(c,w,h,'#d8d8d6');words(c,'THANK YOU',100,26,26,'#6a6c70',{align:'center',font:latin})}],
  gigo:[260,110,(c)=>{words(c,'GiGO',130,58,92,'#2b3a86',{align:'center',weight:800,font:latin})}],
  wait:[240,110,(c,w,h)=>{plain(c,w,h,'#f0f0ee');words(c,'調整中',120,38,50,'#2f3036',{align:'center',weight:700});words(c,'Not ready',120,84,36,'#2f3036',{align:'center',font:latin})}],
  burst:[420,110,(c,w,h)=>{plain(c,w,h,'#1c1b22');words(c,'EXTRA BURST',210,56,58,fade(c,20,400,['#e8b23e','#e4574a']),{align:'center',weight:800,font:latin,width:390})}],
  exit:[180,60,(c,w,h)=>{plain(c,w,h,'#1f9a59');words(c,'非常口',112,32,32,'#f2fff6',{align:'center',weight:700,width:112});c.fillStyle='#f2fff6';c.fillRect(12,10,26,40);c.fillStyle='#1f9a59';c.beginPath();c.arc(26,20,4,0,7);c.fill();c.fillRect(20,26,12,16)}]
}
;[['1等','#e0566e'],['2等','#2c65ad'],['3等','#2d8a4e'],['4等','#e08327']].forEach(([s,k],i)=>{pieces['prize'+(i+1)]=[110,70,(c,w,h)=>{rounded(c,2,2,w-4,h-4,8,k);words(c,s,w/2,h/2+1,44,'#fff',{align:'center',weight:700})}]})
export const names=Object.keys(pieces)

export function printSheet(mobile){
  const size=2048,k=mobile?.5:1,canvas=document.createElement('canvas')
  canvas.width=canvas.height=size*k
  const c=canvas.getContext('2d'),at={}
  c.scale(k,k)
  // 上端の段差に沿って低い所から詰める。余白は8画素。
  let sky=[[0,0,size]],used=0
  const place=(w,h)=>{
    let best
    for(let i=0;i<sky.length;i++){
      const x=sky[i][0];if(x+w>size)break
      let y=0;for(const [a,t,l] of sky)if(a<x+w&&a+l>x)y=Math.max(y,t)
      if(y+h<=size&&(!best||y<best[1]))best=[x,y]
    }
    if(!best)return
    const [x,y]=best,next=[]
    for(const [a,t,l] of sky){if(a<x)next.push([a,t,Math.min(l,x-a)]);if(a+l>x+w)next.push([Math.max(a,x+w),t,a+l-Math.max(a,x+w)])}
    next.push([x,y+h,w]);sky=next.sort((a,b)=>a[0]-b[0]);used=Math.max(used,y+h)
    return best
  }
  for(const name of names.slice().sort((a,b)=>pieces[b][1]-pieces[a][1]||pieces[b][0]-pieces[a][0])){
    const [w,h,draw]=pieces[name],spot=place(w+8,h+8)
    if(!spot)throw Error('C06 掲示の割付が足りません '+name)
    const [x,y]=spot.map(e=>e+4)
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(c,w,h);c.restore()
    at[name]={u0:x/size,u1:(x+w)/size,v0:1-(y+h)/size,v1:1-y/size,ratio:w/h}
  }
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=mobile?2:8
  return {map,at,used}
}
// 掲示の面を集める。右向き・上向きの辺を世界座標で渡す。
export function posters(at){
  const pos=[],nor=[],uv=[],rgb=[],idx=[]
  return {
    // origin は左上から見て左下の角。right と up は辺の全長を含むベクトル。
    put(name,origin,right,up,zone,glow=0,shade=1){
      const r=at[name],a=pos.length/3
      const n=[right[1]*up[2]-right[2]*up[1],right[2]*up[0]-right[0]*up[2],right[0]*up[1]-right[1]*up[0]],l=Math.hypot(...n)
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
        pos.push(...origin.map((e,q)=>e+right[q]*i+up[q]*j+n[q]/l*.0025));nor.push(...n.map(e=>e/l))
        uv.push(i?r.u1:r.u0,j?r.v1:r.v0);rgb.push(zone/8,glow,shade)
      }
      idx.push(a,a+1,a+2,a,a+2,a+3)
    },
    geometry(){
      const g=new T.BufferGeometry()
      for(const [k,v,n] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
      g.setIndex(idx);g.computeBoundingSphere();g.computeBoundingBox();return g
    }
  }
}
