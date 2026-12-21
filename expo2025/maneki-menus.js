// 第35区画のまねき食品。4月6日の掲示、7・9・11月の来場記と10月4日夕方の正面を照合。
// 入口を挟む2台で版が違う。料理の絵、すべての文字、アレルゲンの記号を個別に描く。
import * as T from './lib/three.module.min.js'
import {rangePrint} from './east-plaza-posts.js'

function menuPage(right,ratio,mobile){
 const page=document.createElement('canvas')
 const scale=ratio===1?(mobile?1.25:1.625):.25
 page.width=1280*scale;page.height=824*scale
 const c=page.getContext('2d');c.scale(scale,scale)
 const ink='#121315',white='#fcfbef',gold='#f8c244',wine='#c71d22'
 const serif='"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif'
 const sans='"Hiragino Sans","Noto Sans JP",Arial,sans-serif'
 let seed=12564
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function linear(x,y,u,v,...colors){
  const a=c.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>a.addColorStop(i/(colors.length-1),color));return a
 }
 function ball(x,y,r,...colors){
  const a=c.createRadialGradient(x,y,.1,x,y,r)
  colors.forEach((color,i)=>a.addColorStop(i/(colors.length-1),color));return a
 }
 function oval(x,y,w,h,col,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,2*Math.PI);c.fillStyle=col;c.fill()
 }
 function rect(x,y,w,h,col,r=0){
  c.fillStyle=col
  if(!r)c.fillRect(x,y,w,h)
  else {c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 }
 function path(d,col,width=0){
  const p=new Path2D(d)
  if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke(p)}
  else {c.fillStyle=col;c.fill(p)}
 }
 function stamp(t,x,y,w,h,col=white,b=700,f=sans,r=0){
  c.font=b+' 70px '+f;c.textAlign='left';c.textBaseline='alphabetic'
  const q=c.measureText(t)
  c.save();c.translate(x,y)
  c.scale(w/(q.actualBoundingBoxRight+q.actualBoundingBoxLeft),h/(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent))
  const u=q.actualBoundingBoxLeft,v=q.actualBoundingBoxAscent
  if(r){c.lineWidth=r;c.lineJoin='round';c.strokeStyle=col===white?'#0a0909cf':'#fffef6';c.strokeText(t,u,v)}
  c.fillStyle=col;c.fillText(t,u,v);c.restore()
 }
 function region(x,y,w,h,base){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
  if(base)rect(0,0,w,h,base)
 }
 function flakes(x,y,w,h,palette,n){
  for(let j=0;j<n;j++){
   const a=random()*6.283,r=Math.sqrt(random()),b=.75+random()*1.85
   oval(x+r*w*Math.cos(a),y+r*h*Math.sin(a),1.6*b,.79*b,palette[Math.floor(random()*palette.length)],a)
  }
 }
 const fried=['#f8aa1e','#ffe979','#c9710d','#fff4b1','#dc8411']
 function shrimp(x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle)
  path('M-4 -18L-14 -38 -3 -32 1 -24 7 -37 13 -39 6 -20Z','#d96017')
  oval(0,6,9,29,'#dfa01b');flakes(0,5,8,27,fried,58)
  c.restore()
 }
 function beef(x,y,r=1){
  c.save();c.translate(x,y);c.scale(r,r)
  const tint=ball(-5,-6,18,'#d48249','#873222','#2e140d')
  oval(0,0,16,10,tint,-.28)
  path('M-13 0Q-9 -11 -1 -7T13 -3L10 1Q3 -6 -3 -4T-13 0','#eaa871b0')
  flakes(-2,-3,10,5,['#f0ae5c','#501912','#fff1c7','#89331a'],6)
  c.restore()
 }
 function noodles(){
  for(let i=0;i<20;i++){
   const u=random()*55-34,v=random()*15-5
   c.beginPath();c.moveTo(u-22,v+8)
   c.bezierCurveTo(u-22,v-12,u+17,v-15,u+20,v-2)
   c.bezierCurveTo(u+18,v+9,u-20,v+15,u-13,v+8)
   c.lineWidth=1.05+random();c.strokeStyle=['#fff2bb','#d49543','#eec479','#bb692a'][i%4];c.stroke()
  }
 }
 function egg(x,y,soft=false){
  if(soft)oval(x,y,17,15,ball(x-6,y-7,28,'#fff','#e9d3bb','#957a67'))
  oval(x,y+2,12,9,ball(x-4,y,16,'#ffcc5e','#ff6c00','#b33a05'))
  oval(x-4,y-1,4,1.5,'#fff4c990',-.45)
 }
 function bowl(x,y,w,h,type,turn=0){
  c.save();c.translate(x,y);c.rotate(turn);c.scale(w/150,h/100)
  const red=type==='丼'||type==='冷',curry=type==='カレー'
  oval(3,8,74,47,'#0007')
  oval(0,0,74,49,linear(-55,-30,66,22,red?'#ff4c31':'#383238','#eee0d0',red?'#b02018':'#141617'))
  oval(0,0,72.8,47.9,linear(-45,-25,50,25,...(red?['#800e1d','#47101c','#ca1826']:curry?['#efc754','#ba6623','#f5ae24']:['#282122','#0a0a0e','#22212a'])))
  c.save();c.beginPath();c.ellipse(0,2,65,41,0,0,6.284);c.clip()
  if(curry){
   oval(0,3,63,38,'#fff4d9')
   flakes(20,3,47,35,['#ead7b7','#fffefa','#fffced'],143)
   oval(-27,14,43,38,ball(-28,-8,57,'#b86b2b','#753113','#4c1709'))
   beef(-25,-1,.8);beef(-11,12,.84);flakes(15,23,11,9,['#e43310','#ae0f0a'],31)
  }else if(type==='冷'){
   oval(0,6,63,39,'#da7b35');noodles()
   flakes(-24,2,28,31,['#7c351a','#25150e','#b05f26'],164)
   for(let i=0;i<5;i++){
    c.save();c.translate(9+i*8,2);c.rotate(-.45+i*.17)
    oval(0,12,7,27,linear(-6,0,6,0,'#632520','#d95537','#672115'));c.restore()
   }
   flakes(20,-18,19,8,['#47962a','#225825','#849a12'],27)
   egg(1,-18)
  }else if(type==='丼'||type==='牛'){
   if(type==='牛')noodles()
   for(let j=0;j<12;j++)beef((j%4-1.5)*26+random()*7,Math.floor(j/4)*20-16,.9+random()*.4)
   egg(type==='牛'?-31:0,-2,type==='牛')
   for(let j=0;j<5;j++){
    const a=6.283*j/5
    oval(14+Math.cos(a)*8,-17+Math.sin(a)*7,9,3.6,linear(0,-22,12,-14,'#11551b','#78a936'),a)
   }
   if(type==='牛')for(let i=0;i<7;i++){
    const a=21+i*4,b=27-Math.sin(i)*5
    oval(a,b,6,4,'#fff4bf');oval(a,b,3,2,'#9a9759')
   }
  }else{
   oval(0,6,62,39,'#663c1c');noodles()
   if(type==='揚'){
    oval(4,-4,48,21,'#d1a165',-.28)
    flakes(4,-4,46,23,['#c4883c','#f9e1a6','#fff4c5','#b5762a'],166)
   }else{
    shrimp(-8,-6,.8);shrimp(11,-12,-.65)
    if(type==='卸'){oval(-1,21,15,10,'#ede4ce');flakes(-1,23,14,9,['#fff','#f9f5ef','#e2dccc'],44)}
   }
   flakes(-29,15,19,10,['#445510','#184409','#6a8823'],64)
  }
  c.restore();c.restore()
 }
 function allergens(x,y,codes,r=7){
  for(const t of codes){
   c.save();c.translate(x,y);c.scale(r/8,r/8)
   rect(-8,-8,16,16,'#ffda66',5)
   const brown='#67261c'
   if(t==='小')path('M0 6V-6M0 -2L-3 -6M0 1L-4 -3M0 4L-4 0M0 -2L3 -6M0 1L4 -3M0 4L4 0',brown,1.3)
   if(t==='乳')path('M-2 -6H2L2 -3 4 0V6H-4V0L-2 -3ZM-3 0L3 3',brown,1.55)
   if(t==='海')path('M-5 -1C-2 9 8 3 4 -1Q1 -6 -4 -5L-1 0M-3 -1L-6 3',brown,2.2)
   if(t==='卵')for(const [a,b,h]of [[-4,-3,2],[4,-3,2],[0,2,3]])oval(a,b,2.2,h,brown)
   if(t==='蟹'){oval(0,1,4,3,brown);path('M-5 -5L-3 0M5 -5L3 0M-5 5L-3 1M5 5L3 1',brown,1)}
   c.restore();x+=r*2.45
  }
 }
 function rice(x,y,r=14){
  oval(x,y,r+1,r+1,white);oval(x,y,r,r,wine)
  stamp('国産米',x-r*.83,y-r*.62,r*1.66,r*.5);stamp('使 用',x-r*.55,y+r*.09,r*1.1,r*.5)
 }
 function vertical(t,x,y,w,h,col=ink){
  for(const [i,k] of [...t].entries())stamp(k,x,y+h*i,w,h*.92,col,760,serif)
 }
 function setName(j,x,y,w,h=12,col=white){
  stamp(j,x,y,w,h,col,730,sans,8)
 }
 function yen(x,y,net,gross,w,col=white,h=13){
  stamp(net+'円',x,y,w*.48,h,col,760,sans,7)
  stamp('（税込'+gross+'円）',x+w*.48,y+h*.28,w*.52,h*.7,col,720,sans,7)
 }
 function desc(x,y,rows,w,gross,cap=white,sz=8){
  for(const [i,t]of rows.entries())stamp(t,x,y+i*sz*1.12,Math.min(t.length*sz*.55,w),sz,cap,650,sans,6)
  stamp('¥'+gross+'tax-in',x,y+rows.length*sz*1.12,Math.min(76,w*.67),sz*1.11,cap,720,sans,6)
 }
 function beefPanel(){
  region(0,0,406,333,linear(0,0,0,333,'#191819','#111','#f4ebe1','#fffcea'))
  for(let i=0;i<77;i++){
   const y=random()*90
   path('M-15 '+(y+29)+'Q76 '+(y-44)+' '+(149+random()*77)+' '+(y+6),i%2?'#f9c334':'#e6a221',.9+random()*2.1)
  }
  bowl(92,174,227,169,'牛')
  bowl(306,179,212,157,'丼',-.08)
  stamp('究',8,12,61,52,white,840,serif,4)
  stamp('極',73,44,67,58,white,840,serif,4)
  stamp('世界に誇るブランド牛・神戸牛を使った',145,13,244,13)
  stamp('“究極” シリーズ',145,34,105,12)
  for(const i of [0,1]){
   const x=i?220:18
   setName('究極の',x,234,35,11,ink)
   setName(i?'神戸牛すき焼きめし':'神戸牛すき焼きえきそば',x,248,i?107:155,13,ink)
   yen(x,265,'3,500','3,850',142,ink,14)
   rect(x,283,145,.8,'#7a532c')
   desc(x+1,288,['Ultimate',i?'Kobe Beef Sukiyaki Rice':'Kobe Beef Sukiyaki Ekisoba'],145,'3,850',ink,10.8)
   allergens(x+149,315,'小卵')
  }
  rice(351,238,15)
  c.restore()
  region(0,333,406,155,linear(0,0,406,130,'#80b046','#f3ffac','#b5c752','#72ab19'))
  flakes(212,67,277,142,['#fffff63c','#319c323b','#9fc35a5e'],265)
  bowl(134,66,173,119,'冷',-.1);bowl(325,98,133,86,'卸')
  stamp('涼',21,13,49,53,'#f3fffd',830,serif,4)
  vertical('冷たい麺シリーズ',39,79,7.5,9,'#247199')
  setName('冷やし豆乳担々麺',103,96,88,9.5,ink)
  yen(102,108,'1,750','1,925',108,ink,10.2)
  desc(103,121,['Cold Soymilk Spicy Noodle'],108,'1,925',ink,6.7)
  setName('海老天おろしぶっかけそば',261,6,128,10,ink)
  yen(262,19,'1,500','1,650',108,ink,10.2)
  desc(263,33,['Shrimp Tempura Grated Radish','Bukkake Cold Soba'],106,'1,650',ink,6.6)
  allergens(112,145,'小卵乳',5.9);allergens(334,145,'小卵海蟹',6)
  c.restore()
 }
 function midPanel(){
  region(406,0,463,488,'#191718')
  bowl(148,97,249,180,'牛');bowl(376,53,217,169,'冷')
  bowl(110,288,206,139,'揚');bowl(364,236,237,175,'丼',.14)
  rect(0,182,463,76,'#0d0b0d90')
  path('M228 94L262 75 296 94V132L262 151 228 132Z',white)
  path('M229 96L262 77 294 95 262 114Z','#aa1723')
  path('M230 99L260 117V148L230 131ZM264 117L294 99V131L264 148Z','#201a18')
  for(const [t,x,y,u,v,b] of [['ま',238,93,34,16,-.48],['ね',233,104,22,21,.53],['き',265,120,26,22,-.51]]){
   c.save();c.translate(x,y);c.transform(1,b,0,1,0,0);stamp(t,0,0,u,v,white,900,serif);c.restore()
  }
  stamp('MANEKI',183,188,165,26,gold,730,serif)
  stamp('FUTURE STUDIO JAPAN',40,226,401,27,gold,720,serif)
  region(0,322,211,166,linear(0,0,205,120,'#0c0c12','#554435','#d8a875'))
  stamp('酒',7,27,53,49,white,850,serif)
  stamp('Alcohol',11,85,44,10)
  path('M64 82L134 61 200 86 194 139 132 159 72 138Z','#dcac76')
  path('M65 82L134 63 199 86 134 110Z','#ffe2af')
  path('M76 83L134 69 186 86 134 102Z','#77502a')
  path('M85 40H179L158 120Q131 133 106 119Z','#fff8db58')
  oval(132,40,47,17,'#ffefe6')
  oval(132,39,44,14,linear(86,39,166,53,'#985526','#f0c586','#8a4a23'))
  path('M130 -4Q125 20 132 42L138 42 134 -4Z','#fff3d8c2')
  c.restore()
  region(211,322,252,166,'#fff5e3')
  stamp('各有名銘柄の美味しいお酒がお楽しみいただけます。',9,9,202,6.5,ink)
  stamp('日本酒 升酒',9,22,66,11,ink)
  stamp('Japanese Sake (Masu Sake)',81,24,129,8.5,ink)
  for(const [i,name] of ['本田商店','田中酒造場','ヤヱガキ酒造','獺祭'].entries()){
   const x=8+121*(i%2),y=40+47*(i>>1)
   rect(x,y,115,41,linear(x,y,x+73,y+47,'#ffe5bc','#efc98a','#f9d194'))
   for(let a=1;a<10;a++)rect(x+1,y+4*a,113,.53,'#a154161d')
   const w=[58,69,76,32][i]
   stamp(i===3?'〈山口〉':'〈兵庫・姫路〉',x+(i===3?16:39),y+(i===3?18:7),i===3?26:38,6.8,ink,650,serif)
   stamp(name,x+(i===3?48:58-w/2),y+(i===3?12:20),w,13.6,ink,700,serif)
  }
  smallPrint('酒',6,139,239,18)
  c.restore();c.restore()
 }
 function pairPanel(){
  const cells=[
   ['まねきのビーフカレー','天ぷらえきそばセット','1,750','1,925','Maneki Beef Curry Rice with','Tempura Ekisoba Set','乳小卵海'],
   ['神戸牛すき焼き丼','海老天えきそばセット','3,800','4,180','Kobe Beef Sukiyaki Rice with','Shrimp Tempura Ekisoba Set','小卵海'],
   ['まねきのビーフカレー','海老天おろしぶっかけ','2,100','2,310','Maneki Beef Curry Rice with','Shrimp Tempura Grated Radish Cold Soba Set','小卵海蟹'],
   ['神戸牛すき焼き丼','海老天おろしぶっかけ','3,950','4,345','Kobe Beef Sukiyaki Rice with','Shrimp Tempura Grated Radish Cold Soba Set','小卵海蟹'],
   ['まねきのビーフカレー','冷やし豆乳担々セット','2,400','2,640','Maneki Beef Curry Rice with','Cold Soymilk Spicy Noodle Set','小卵乳'],
   ['神戸牛すき焼き丼','冷やし豆乳担々セット','4,300','4,730','Kobe Beef Sukiyaki Rice with','Cold Soymilk Spicy Noodle Set','小卵乳']
  ]
  for(const [i,[u,v,m,n,en,detail,icons]]of cells.entries()){
   region(869+(i%2)*189.5,Math.floor(i/2)*488/3,189.5,488/3,linear(0,0,180,100,'#393b42','#181719'))
   const curry=!(i%2),high=i===2||i===3
   bowl(curry?68:i===5?59:132,curry||i===5?40:78,117,61,curry?'カレー':'丼',-.2)
   bowl(curry||i===5?134:69,curry||i===5?80:51,124,78,['揚','海','卸','卸','冷','冷'][i])
   rice(14,high?65:74,11)
   if(i>=2){rect(27,high?54:63,19,19,'#00accf');stamp('冷',32,high?59:68,9,10)}
   if(i===0){
    rect(4,5,59,21,'#c31b2b')
    stamp('Recommended!',7,7,52,6,gold);stamp('当店のおすすめ',7,15,52,8,gold)
    stamp('えきそば',108,18,68,16,ink,820,serif,10)
   }
   setName(u,6,high?78:88,u.length*9,9.6)
   setName(v,6,high?89:100,v.length*9,9.6)
   if(high)setName('そばセット',6,100,47,9.6)
   yen(6,112,m,n,98,white,11.7)
   rect(6,127,101,.6,'#f7f7f9')
   desc(6,132,[en,detail],111,n,white,6.8)
   allergens(182-14*(icons.length-1),151,icons,5.65)
   if(i===2)allergens(179,136,'乳',5.9)
   c.restore()
  }
 }
 function lunch(x,y,w,h,a,type){
  c.save();c.translate(x,y);c.rotate(a);c.scale(w/150,h/95)
  rect(-72,-40,150,98,'#0403012c',7)
  const round=type==='わっぱ'||type==='おかめ',vegetable=type==='竹'||type==='幕'
  if(round){
   oval(0,5,74,46,'#b5855a');oval(0,0,74,46,'#e6c393');oval(0,0,69,43,'#612a10')
  }else{
   rect(-75,-46,150,98,type==='穴'?'#efe8d6':type==='焼'?'#19191a':'#d5b387',4)
   rect(-75,-49,150,96,type==='穴'?'#f2eee0':'#952315',3)
   rect(-72,-46,144,90,type==='穴'?'#ded0aa':'#2e1d19',3)
  }
  const blocks=(type==='幕'||type==='元')?4:type==='関'?3:1
  if(blocks===1){
   if(round)oval(0,0,67,40,'#f4e9cd');else rect(-69,-43,138,83,type==='焼'?'#201c1c':'#f6f2df',3)
   flakes(0,0,68,41,['#fffdf4','#dfd2ba','#faf4ed'],150)
  }else for(let j=0;j<3;j++)for(let i=0;i<blocks;i++){
   const u=140/blocks-2,v=27,b=-70+i*(u+2),t=-44+j*29
   rect(b,t,u,v,j===2?'#fff4dd':'#e3c39a')
   if(j<2){
    const q=['#ec9223','#bc5d27','#ece1c3','#48702b','#c03026','#f8d065','#cd7d4d','#f3dfac'][(i+4*j+type.charCodeAt(0))%8]
    oval(b+u*.52,t+14,u*.45,12,linear(b,t,b+u,t+v,'#502010',q,'#af5022'))
    flakes(b+u*.52,t+14,u*.42,11,[q,'#fff5be','#471b0c'],18)
    if(j===0&&i%3===0)egg(b+u*.45,t+15)
   }else{
    flakes(b+u*.48,t+14,u*.48,11,['#d66948','#b99c75','#fff','#fffdf8'],38)
    oval(b+u*.5,t+14,5,4,'#9f2730')
   }
  }
  if(type==='穴'){
   for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const b=-69+i*34,t=-42+j*27+(i%2)*2
    rect(b,t,36,27,linear(0,t,0,t+27,'#1c0904','#702008','#e49b44','#7e1903','#350701'),4)
    flakes(b+18,t+10,16,4,['#fff3be','#bf6927','#8b3208'],9)
   }
  }else if(type==='焼'||round){
   for(let i=0;i<10;i++)beef(-43+i%4*25,Math.floor(i/4)*25-25,.75)
   if(type==='焼'){
    for(let j=0;j<3;j++){rect(41,-41+j*27,28,25,'#222',3);flakes(54,-29+j*28,13,10,['#eecb65','#df6d34','#a13731'],17)}
   }else{
    oval(20,9,28,15,'#cf8a25',.44);oval(25,16,14,11,ball(17,7,19,'#a87847','#342112','#231712'))
    oval(-23,27,12,9,'#bb3490');oval(-38,-15,20,3,'#548015',-.55)
    if(type==='おかめ')shrimp(-6,25,1.34)
   }
  }else if(type==='シュ'){
   rect(-72,-45,79,88,'#693622',3)
   for(let i=0;i<5;i++)oval(-52+23*(i%3),21-Math.floor(i/3)*26,13,12,ball(-55+i%3*23,14,30,'#fffbee','#bf8355'))
   flakes(-32,-26,36,14,['#df9a34','#961b17','#fec46d'],65)
   oval(37,1,8,7,'#87231c')
  }else if(type==='富'){
   for(let i=-1;i<=1;i++){
    const u=i*39
    c.save();c.translate(u,0)
    path('M-18 0Q-24 27 0 26T19 0Q0 -48 -18 0','#f8f4dc')
    rect(-19,4,38,17,'#22231d');flakes(0,-8,12,9,['#f1efe5','#c46223','#eedaa4'],31);c.restore()
   }
   flakes(-44,29,23,9,['#e99919','#c05219','#722009','#e6be52'],50)
  }else if(type==='竹'){
   for(let i=-2;i<=2;i++){
    oval(26*i,5,13,34,linear(0,-15,0,25,'#3c260f',['#d78a35','#ebded1','#966126','#625c2f','#c16221'][i+2],'#4e2a10'))
    flakes(26*i,-2,13,15,['#fff9ca','#7f5617','#8f6931'],21)
   }
   oval(-25,20,18,12,'#e77195')
  }
  c.restore()
  if(vegetable){
   oval(x+84,y-34,18,18,'#028832')
   oval(x+80,y-33,6,3,'#9bcc29',.71);oval(x+90,y-34,8,3,'#9bcc29',-.64)
   stamp('Vegetarian',x+70,y-47,29,5)
  }
 }
 function bentoPanel(){
  region(0,0,922,488,'#fbfaf3')
  for(let i=0;i<720;i++)rect(random()*922,random()*488,random()*2.3,random()*2.6,'#cb9c3580')
  for(const [u,v]of [[424,21],[446,177],[665,164],[877,258],[859,85]]){
   for(let j=0;j<3;j++)for(let i=0;i<18;i++)rect(u+(i+j*5)*2.7,v+j*8+(i%2)*1.6,2.45,1.6,'#bc2139')
  }
  path('M0 0H452L468 283H0Z','#191916')
  path('M0 9H50L86 252H0Z','#eee8d9')
  c.save();c.transform(1,0,.137,1,0,0)
  vertical('創業明治21年、元祖幕ノ内駅弁屋が作る',32,20,8.5,11.2)
  vertical('至高の味',1,64,27,35)
  rect(6,213,22,21,wine);vertical('まねき',10,215,13,5.7,white)
  c.restore()
  lunch(190,68,259,110,.018,'穴');lunch(353,211,195,117,.015,'焼')
  oval(611,47,69,51,'#d7c8b3',.21);stamp('おかめ弁当',594,21,72,18,wine,850,serif)
  lunch(544,61,143,101,-.1,'おかめ')
  path('M733 0H916V61L883 70Z','#df391c')
  lunch(810,66,176,99,.41,'シュ')
  oval(623,162,75,17,'#e7cba7',.25);lunch(562,208,145,103,.25,'わっぱ')
  lunch(827,213,155,76,-.86,'富')
  lunch(132,357,203,102,.152,'関');lunch(356,354,196,96,.138,'元')
  lunch(572,357,206,81,.214,'竹');lunch(800,360,191,103,.204,'幕')
  for(let j=0;j<3;j++)rect(0,276+j*2.8,922,.7,'#ba3745')
  path('M408 273Q488 259 484 285Q475 304 429 265L408 285L474 264Q493 270 505 297','#ba3745',1.7)
  const plates=[
   [299,45,['たけだの穴子めし'],'2,000','2,160',["Takeda's Anago Bento"],146,316,24,'小'],
   [85,184,['神戸牛すき焼き×焼肉','あいのせ重'],'1,850','1,998',['Kobe Beef Sukiyaki & Yakiniku','Two Flavors Kobe Beef Bento'],153,90,164,'小'],
   [460,77,['おかめ弁当'],'1,112','1,200',['Okame Bento','Topped with Beef, Shrimp,','Octopus and Vegetables'],127,602,107,'小卵海乳'],
   [707,83,['関西シウマイ弁当'],'1,112','1,200',['Kansai Shumai Bento','(Steamed Pork Dumpling Bento)'],140,856,97,'小卵'],
   [471,234,['牛焼肉わっぱ弁当'],'1,100','1,188',['Beef Yakiniku Bento in Wappa Package'],135,614,233,'小卵乳'],
   [718,236,['おにぎり手箱','小富士'],'920','993',['"Little Fuji" Rice Ball Box'],130,861,242,'小卵'],
   [46,389,['関西まるごと','うまいもんめぐり'],'2,500','2,700',['Kansai Delicious Food Tour Bento'],152,151,393,'小卵海乳'],
   [253,382,['元祖幕ノ内駅弁屋がつくる','アニバーサリー幕の内'],'1,500','1,620',['Anniversary Makunouchi Bento','from Original Makunouchi Station Bento Shop'],179,417,399,'小卵海乳蟹'],
   [491,387,['竹籠ベジタリアン弁当','竹あかり'],'2,150','2,322',['"Takeakari"','Vegetarian Bento in Bamboo Basket'],161,604,403,'小'],
   [724,406,['ベジタリアン幕の内'],'1,400','1,512',['Vegetarian Makunouchi Bento'],148,876,420,'小']
  ]
  for(const [i,[x,y,j,p,n,e,w,a,b,ic]] of plates.entries()){
   const col=i<2?white:ink,s=i===0?16:i===1?14:i===5?9.5:10.4
   for(let k=0;k<j.length;k++)setName(j[k],x,y+k*(s+2),Math.min(w,j[k].length*(s+.7)),i===5&&k===1?11.5:s,col)
   const v=y+(s+2)*j.length
   yen(x+(i===5?36:0),v-(i===5?11.5:0),p,n,i===5?96:w,i<2?white:ink,i<2?15:12)
   desc(x+1,v+(i<2?20:i===5?4:15),e,w>149?w+17:w,n,col,i<2?9.8:8.5)
   rice(a,b,15.7)
   const [u,t]=[[316,120],[255,264],[616,132],[894,128],[632,270],[870,274],[67,461],[273,468],[502,463],[741,475]][i]
   allergens(u,t,ic,6.2)
  }
  c.restore()
 }
 function cone(x,y,h,a,kind){
  c.save();c.translate(x,y);c.rotate(a);c.scale(h/220,h/220)
  path('M-27 -155L0 0L26 -155Z',linear(-23,0,24,0,'#9d561e','#f3c889','#c5221b','#981f16','#edb257'))
  for(let i=0;i<5;i++)path('M-21 '+(-145+i*10)+'l40 -22M19 '+(-145+i*10)+'l-40 -22','#ffecac63',1.27)
  path('M-17 -103L0 0L17 -103Z',linear(-19,0,19,0,'#944b24','#fff6d6','#faeed3','#52433e'))
  for(let i=0;i<75;i++)oval((random()-.5)*16,-45+27*random(),1.7,2,i%2?'#709536':'#fff')
  stamp('Rune',-10,-96,20,8,ink,550,serif)
  oval(-8,-80,4,4,ink);oval(8,-80,4,4,ink)
  oval(0,-68,11,12,'#fffefa');oval(-6,-71,3,3,ink);oval(6,-71,3,3,ink);oval(0,-66,1.4,1,ink)
  for(let i=0;i<7;i++){
   const y=-142-i*8,r=22-i*i*.39
   const q=kind===0||(kind===1&&i%2)?['#aa9277','#fff6da','#fff','#ece5cc','#baa889']:['#586128','#f5eca0','#ccd55b','#b1af43','#536020']
   oval(0,y,r,13,linear(-r,y,r,y,...q),-.28+i*.13)
  }
  path('M-7 -188Q-2 -230 9 -212Q0 -218 6 -183Z',kind===0?'#fff9f1':'#e1e481')
  c.restore()
 }
 function matchaPanel(){
  region(922,0,326,488,linear(0,0,155,488,'#23232a','#111415','#1a1b1b','#323646'))
  rect(0,0,83,235,linear(0,0,82,0,'#e2d455','#b5c12f','#597007','#181a1e'))
  for(let j=0;j<18;j++){c.beginPath();c.ellipse(118,103,98+j*1.3,193+j,0,1.96,3.87);c.strokeStyle='#2836095d';c.lineWidth=.92;c.stroke()}
  oval(43,71,28,36,'#101212');oval(44,81,24,22,ball(41,92,29,'#e7da65','#677218','#162610'))
  flakes(43,83,23,19,['#eeda44','#adc443','#47680f'],160)
  path('M0 164L47 194L34 228L0 186Z','#f2ca76')
  for(let i=0;i<18;i++)path('M11 182L'+(47-.8*i)+' '+(194+i*1.93),'#896539',.58)
  stamp('抹茶',51,5,78,49,'#4aa921',850,serif)
  stamp('京都府産',138,15,25,7);stamp('宇治抹茶',165,14,32,9,'#96c437');stamp('使用',199,15,13,7)
  stamp('スイーツ',136,34,83,22,white,820,serif)
  rect(238,3,88,61,'#efe8d7')
  smallPrint('シェフ',241,4,54,50)
  oval(308,25,10,14,'#d5a075');oval(308,10,11,8,white);oval(308,44,15,18,'#fffaf1')
  path('M119 163L252 222L343 177L240 123Z',linear(147,170,302,161,'#433f38','#fffad9','#36332e'))
  path('M189 169Q215 79 246 80Q287 68 310 185L256 201Z','#262b0d')
  for(let i=0;i<120;i++){
   const k=182+random()*130,l=217+random()*51
   path('M'+k+' '+(182+(k-245)*.26+random()*10)+'Q'+(k+random()*23-17)+' 106 '+l+' '+(80+random()*18),['#909531','#3c4d12','#758025','#a3a73f'][i%4],.95)
  }
  path('M202 171L229 111L263 111L237 187Z','#fbf2b4')
  path('M224 126L253 130L248 144L219 142ZM213 151L243 155L239 166L208 163Z','#e3cd69')
  rect(80,77,38,55,'#10100d')
  for(let i=0;i<13;i++)path('M104 84L'+(93+i*1.85)+' 129',i%2?'#b2b32d':'#506617',.89)
  rect(94,76,21,5,'#dddccb')
  oval(149,112,29,24,'#747779');oval(149,112,28.5,23.5,'#1b1c1f')
  smallPrint('絞り',129,97,42,31)
  setName('しぼりたて',80,139,43,11)
  setName('抹茶モンブラン',80,153,78,13.5)
  yen(80,170,'1,350','1,458',106,white,13)
  desc(81,188,['Matcha Mont Blanc'],86,'1,458',white,8)
  rect(0,235,326,253,linear(0,235,205,449,'#494855','#151415','#171717','#1d1f1f','#404151'))
  path('M46 346Q84 176 134 346Z',linear(45,0,137,0,'#d2d443','#3d510b','#113313','#101206'))
  for(let i=0;i<13;i++)flakes(87,270+i*6,10+i*2.5,9,['#151a07','#354d15','#6b7c18','#374a0a','#677a11'],33)
  oval(71,330,16,23,'#51231c',.25);flakes(72,330,16,22,['#9b6c52','#310a0a','#6b3028','#e0cdc0'],73)
  for(let i=0;i<2;i++)oval(118-i*12,344,10,11,ball(114-i*12,338,17,'#fffded','#e7cb96','#735131'))
  path('M45 347Q92 361 135 347L125 380Q89 392 57 380Z',linear(50,0,132,0,'#ececdc','#fffef5','#ded4b9','#352d26'))
  setName('抹茶かき氷',10,382,63,15.5)
  yen(10,400,'900','972',88,white,13)
  desc(10,418,['Matcha Shaved Ice'],91,'972',white,8.3)
  smallPrint('注意',9,449,133,14.5)
  oval(194,322,31,24,'#888');oval(194,322,30.5,23.5,'#14151a')
  smallPrint('スリーブ',170,307,42,34)
  cone(228,365,132,-.18,0);cone(228,364,121,.29,1);cone(290,471,221,-.03,2)
  setName('抹茶ソフトクリーム',166,355,104,14)
  yen(166,373,'800','864',89,white,13)
  desc(166,390,['Matcha Soft Serve'],89,'864',white,8.1)
  for(let j=0;j<2;j++){
   const t=428+j*23
   setName(j?'ミックスソフトクリーム':'バニラソフトクリーム',166,t,58+j*4,7)
   yen(228+j*4,t,j?'750':'650',j?'810':'702',45,white,6.6)
   stamp(j?'Mix Soft Serve ¥810tax-in':'Vanilla Soft Serve ¥702tax-in',166,t+9,62,4.4)
  }
  c.restore()
 }
 // 低い注記は写真から筆画の明暗だけを4段階に分けたもの。内容を補ってはいない。
 function smallPrint(key,x,y,w,h){
  const [cols,rows,s]=smallLines[key]
  c.save();c.translate(x,y);c.scale(w/cols,h/rows)
  c.fillStyle=key==='酒'||key==='シェフ'?ink:white
  const bits=atob(s)
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const k=i*cols+j,b=bits.charCodeAt(k>>2)>>(2*(k%4))&3
   if(!b)continue
   c.globalAlpha=b/3;c.fillRect(j,i,1.1,1.06)
  }
  c.restore()
 }
 rect(0,0,1280,824,linear(0,0,0,824,'#222326','#3d3e41','#333438'))
 region(16,14,1248,488,ink)
 if(right){bentoPanel();matchaPanel()}else{beefPanel();midPanel();pairPanel()}
 c.restore()
 stamp('まねき',567,524,146,40,white,900,'"Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif',7)
 for(const x of [29,1251])for(const y of [522,799]){
  oval(x,y,4,3.7,'#191919');oval(x-.4,y-.5,3.2,3,'#9a9b9c');rect(x-2.2,y-.6,4.4,.8,'#161719')
 }
 return page
}
const smallLines={
 '酒':[240,14,'AFWUqlUAUAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVFUAABUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQFUFAFUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFQVAFQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAQAAAFBVAFABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVFUARUYBURRkaEAFAQAAAEBVAVAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEQVVBUZBgabkFGUkBRVClvr5p6l9WpRG4KEAAAAAAAAAAAUAAAAAAAAFAABAQVGkUVVoBUBGQoQAAKG1vn/9XkuG1vb5VWkUGRaFlvqpZlkpRVFAUFAEAVEFQFagUaBlZmx9BRZJBASRpvr4p6l9VlFHgoQAAKFpumu9WUZBVaWkABQABAQAAFAAAAAAAAAAAAAAAqZFQFv19vVmarx+URZBBAVRVvlUZlgpBQEFREAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAmlEkFKkVaQRFRQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAVCFFaQVWRkApVVVAABAQQBVAAAAAAAAAAAAAAAAAAAAAAAQFAAAAFAABBBAAFBABVVFUUVFmqWqpqRqhmqFbqiVVR8AAEVBVQBQVQFQAAAAAAAAAAAAAABQBFQAUQUVZAUAZKkGalCWoKqgWmqakUVVWlWlkZBRQVVAFVBAABUAAAAUAQVQFEUVVVBVgQVFVqWqGWSmGplKukoWWQUAZGgGVUBVUFVQVQUEAAAAAAAAAAAAAAAAAAAAAAAAAGC9RlqkFakVqpVVgUWVVlVpFBRVBQQFZQABBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQA'],
 'シェフ':[76,64,'qqr+m66lVr6lqpqqqqqqqqqqqlVp6UdpkAJ+0IIGAAAAAAAAAABaaemHaaQFGoBBAQAAAAAAAAAAWhXtlyloCBpAAAAAAAAAAAAAAFoV7ZZhaEWrkAEAAAAAAAAAAABqVapKkUBBqqQVAAAAAAAAAAAAalUFBUAAAAAAAAAAAAAAAAAAAGpVAAAAAAAAAAAAAAAAAAAAAABqVQVQAAAAAAAAAAAAAAAAAAAAWqUaqUABAAAFVVAFAAAEAAAAAFqlH/5RARBQGb6RHoBBFRAAAABauR7+UhRkABhuoB6gAQBkUBUAWvlvugEZJAAFbuAutAAAYFAVAFqpb6lBBmlAAv6RHlhQFWQAAABaVRUVQQBVQABVQQkFQABUAAAAWhUAAAAAAAAAAAAAAAAAAAAAAFpVFQAAAAAAAAAAAAAAAAAAAABqVRUAAAAAAAAAAAAAAAAAAAAAWlUAAAAAAAAAAAAAAAAAAAAAAFYAAAAAAAAAAAAAAAAAAAAAAABqVUUAAAAAAAAAAAAAAAAAAAAAalUFAAAAAAAAAAAAAAAAAAAAAFpVBQAAAAAAAAAAAAAAAAAAAABaVQEAAAAAAAAAAAAAAAAAAAAAWgEAAAAAAAAAAAAAAAAAAAAAAFoEAAAAAAAAAAAAAAAAAAAAAABavWlluaVQFECllVWgVRVUAAAAGv1lqf35UFQA+apVpVEUBAAAABq5ZGj99WVQAPhGVaVRABQAAABaZWRVuPVUVACkRVVRlQFUAQAAWgAAAAAAAAAAAAAAAAAAAAAAAFoAAAAAAAAAAAAAAAAAAAAAAABaWRUAAABAAVAAAFBQAAAAAAAAGr2pZWhkQKWlpvr2kkEaAFpaERp9ZFVYVED4VpX59pJBCglYGRQavmkUSFVApBWU+fZSQAkFBQUVWlVVEARAAAAAAFABEAAAAQEBQVoAAAAAAAAAAAAAAAAAAAAAAABaAQAAAAAAAAAAAAAAAAAAAAAAWmVlAKSlkIVGAEBFkEZFAAEAABpl/RH8+dHbS0UGlerWX0AaAAAaVbkQ+PnRmgpFAkSV1l9AAQAAGkFaAKSpgFZVQUVBQVoaVRUAAFoBAQAAAAAAAAAAAAABAAAAAABaAAAAAAAAAAAAAAAAAAAAAAAAWhUEAAAAAAAAAAAAAAAAAAAAAFqqqlFkEAAAAAAAAAAAAAAAAAAa6amhEGBUAQAAAAAAAAAAAAAAGqlZZVRUABQAAAAAAAAAAAAAQFpVVAUUVAAEAAAAAAAAAAAAAEBaAQAAAAAAAAAAAAAAAAAAAAAAagEAAAAAAAAAAAAAAAAAAAAAAFplVRUUZFRkUaVRAEBQUVABQAFaFWhpZFSppWX6kQBQpFGllpIFWgUUVEVVqaVV+aEBQKCWYVFhBVpVVVVQVKWlVaShFVClpqFRkAVaAAAAAAAAAAAAAABQAABAAAAAWgAAAAAAAAAAAAAAAAAAAAAAAGoVQAAAAABQAAAAAAAAAAAAAABqZVAAVKmk5AUQUGRVBQEAAAAAWmBkpFW5pPkVpBVkUBUBAAAAAFplFABQZGj5ValRVFAUFQAAAABaRQAAFFBAUFAAAFBQEBQAAAAAWgUAAAAAAAAAAAAAAAAAAAAAAA=='],
 '絞り':[68,50,'AAAAAAAAAAAAAAAAAAAAAFBQVhqQARlQARkAAQFQQQBUQOSbeuRGbqRGL1UGBuWCArQAUJV65UZvtJZvmQsH+dEWVQAAgHrkQi+4lbpZBwdk4GuqAVRVeeBCL3iZbllHB2CgaqoC+Ku+5QpuuFpuWUYLoOBmlQKklqpVGm6oRqpVARqgoAKQAQAAAAAEFAAAUAAABQAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFAAAUAUAFAAUAEAABAAAQBuoRRWkRhUoUCpVkAZpAACAqrSWavmWaihkHqXQR74AAICltEF5uUFlKKQequBHbwAAkGloAGm0AGgopB6q4AYuAACQGqgCGWQAGWikH6XkBh0oAIAGqAIFZAAFtKQaZOQGGWkAAABQAAAAAABQQAUAUAUFFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkAAFUAAUAAAAQAAAUAAAAADkQS/gQWmkAQCpARm4QQFUAOlGb+SWLvkGAPpVHv2GBrgB/YZ/qEcavgoA+qUu/ZZrqQaphm+oAgluGgD/pS+ppqppAqmav/gGCW6aQP5Wb6mmqqoBrVqluhoZVJJBqkdq/eZX6QIEBURVBQQAQABBBgWpVgGUAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABVAAAAAAAAAAAAAAAAAAAoAqpUQYFQBVUUABUAAAAAACkGq7RGxmQLqmgAb0AAAAAAKQbqdAbFFAeqpEBvgAAAAAAqBu65SuQARqqARWuAAAAAACoX77RGqkACqVBCm4AAAAAAKRavoEbbkAGpKAGbQAAAAAAVAVZQBoEQAEUkAB5AAAAAAAAAAAAAAAAAAAAABAAAAABAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAGwBkQRoUQAVQQBUUAAAAAABvALiWbmSAB6SQGmkUAAAAAL8AuZVvJEAGaNAbvSgVAAAA/wFplW8ogBotoBq5KBkAAAD/BmmWbyTgLylkGmVoaAEAAP8LrZZvpORuZGQaamRUAQAA/y9UQWqkUBVgVBppEIACAAD/bwAAAEAAAAAABRQAAAAAAA=='],
 '注意':[208,21,'AAAAAAAAAAAAAAAAAACkuqqqqqqqqqqq+q6qqqqq6ru/quoBAAAAAAAAAAAAAAAAAAAAAABQBFUAAAAAAAAAAAAApKqqqq/qqqqqqrqvqqqqquqrv6rqAQAAAAAAAAAAAAAAAAAAAABQoGq+oQagAAAVqaAaFKiqqqqqqqqqqqq6r5qqqqqqrq+q6gEAAAAAAAAAAAAAAAAAAAAAZKVqvlEGLQCQav61b775r6qq+r+q+q//rq+qqqqqqq67qupCAABAAAAAAAAAAAAAAAAAAFSlbv6CRy+klmr69a+q6q+qqvqv6v7v/+/vu6vq77ru+q/+Z2n+oUYRYEAqGAACVUAAAACkob6+oVotAAAZ7vaumvbqqu7rv//6r//vr/qr6+v77vru/6du/+aLZriWLm2BQq/llhAAAFBZpVEYGABABumirpq56q/u66uq+v///6u6r9vr+7r6r/+rav6lixX42npe0kGr5JewAAAAAAAAAAAAAABUURVQuKqqqqqqqqqu/++rr67q6/u++r//62//tp9quep+ntIBVpSCkQAAAAAAAAAAAAAAAAAAAKiqqqqqqqqqqqrrq6qqqqqq/vq/75ev/6qeqqqabu2CB2akgkcBAAAAAAAAAAAAAAAAAACoqqqqqqqqqqqq+6qqqqqqqur//+8CAAAQBABUARRUAAVkoEICBQAAAAAAAAAAAAAAAAAApKqqqqqqr6qq6v+rqqqqqqqqqqqqAQAAAAAAAAAAAAAAAAAAAAAAUBUAAAAAAAAAAAAAAKSqqqqqqqpqqaqqWlVVVRUAAFBVVQAAAAAAAAAAAAAAAAAAAAAAZKVbRQAEFWmgGgBAQGqkWlVVUAUAUAUAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGSlquuqHq6qpK8aqqlvpFpVpaVbBZUaAACQQQoAAAAVAABAAQAAAAAAAAAAAAAAAAAAAACUoenruhuuu6DqX6u5K7mvr7qkr0vqq6qvlqqrWaqpa1UFlZEaBRQABRkAAAAAAAAAAAAAUBCkqqlKrqqgqguquhq9qrqrpOpL//+q/pKqqq7/vurvS6qhrh+qpq+6KVlVWqoZAAAAAAAAAFAAAFVVUBUFVVUFaKqalqSqRquqmqqSqqpqqr7qrpqroOofqvqq+X6pr++rHgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFVVYCbQVWVVVVqqlpKmqCqC6q6qqp+rK/vq24AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAVgAAAAAAAAAAAAAAAAEAVFVFGVhWWpZqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'],
 'スリーブ':[60,48,'QAEVAAAAAAAAAAAAAAC9UABZFRQVBAEBQAEVAAC4FACZKihZWYai0EZqUEC6BQCWGm2tWYuS5Fu+UZC/AQCWW76pmp+S4JuuUOD6AACWqrr5l66S0JdrUOD2AACWuaL5VqmS0FuvZuCqAABFVEBUEVRRVF7qZlBZAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAApFEVBVABAUAAAQAAAAAAtJJqmZFGFqRBBqlRBRmQ+eZv+eGLa7SRKv2RB33k+eZ+vaCLe3jlO/6RB37k+eZvblDaa7nnOv6iG77o6au/rqXXt7mnOf5mX66olaZWqeCHVuBSKOpmG1l4AAAAAEABAEAAFFQQBQQUAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAEAapEEVBQAABQAAAAQQAIB/+ZIrCgBACgCgAAqkAAB5/eYvGlCVVmSRAAq4AABo6eYfWqlaZrhBFQq4AIA+kOUfflQFaahRCgqoAIAqpKAaLQBAGrSgBhqZAAAAEEABFQAABmSQAR6ZAAAAAAAAAAAAAAAAABRAAAAAAAAAAAAAAAAAAAAAAAAFUFAUBAAAAAAAAAAAAEAe1ZEVGaRBKZQBAFRBAJBv6qVVbuSCL5kBQPrlANAb6qWVv/VGHplVVrrpAJAL5aFKbuhHG5mlGqSgAJALpOAGGuiXKpRRBXiQAAAKZKABBpRSZFAAABnQAAAAAFAAAQAAEBAAAAWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGRRGRRQAAUQAAAAAQAAALimLxygQAqkAAAABQAAALjlLxygQA+5AQAAFQAAAKnWLxyggAu9AQAAZAAAAK3qLxyggAt4EAAAkAEAAK2nL2zggR90ZAAAQAYAAFRRKmSQQhokZAAAABUAAAAAEAAAAAAAEAAAAGQAAAAAAAAAAAAAAAAA']
}

// 店頭の2台は b35 から独立した signs の一部。正面だけを取り出す。
// 集約メッシュの面数とほかの面番号を変えず、背・天端・小口はそのままにする。
const X=-48.117,Z=-156.751,A=.99625432,B=.08647161
const boards=[[-3.1857,-1.3842],[1.423,3.2154]]
export function manekiBlocked(x,z){
 const dx=x-X,dz=z-Z
 if(Math.abs(dx)>5||Math.abs(dz)>12)return false
 const u=dx*A+dz*B,v=-dx*B+dz*A
 return Math.abs(v-10.575)<.261&&boards.some(([l,r])=>u>l-.174&&u<r+.174)
}
export function manekiMenus(scene,light,mobile,ring){
 const base=ring.find(m=>m.userData.group===103&&m.userData.label==='signs')
 const idle=()=>{}
 if(!base||!base.geometry.index||scene.getObjectByName('まねき食品・駅弁と抹茶スイーツ'))return idle
 const {index,attributes:{position:p,uv:atlas}}=base.geometry,I=index.array
 const pages=[[],[]]
 for(let j=0;j<I.length;j+=3){
  const k=I[j],x=p.getX(k)-X
  if(x< -5||x>3)continue
  const z=p.getZ(k)-Z,v=-x*B+z*A
  if(Math.abs(v-10.653)>.008)continue
  const i=x*A+z*B<0?0:1,[l,r]=boards[i]
  let ok=true
  for(let a=j;a<j+3;a++){
   const t=I[a],dx=p.getX(t)-X,dz=p.getZ(t)-Z
   const w=dx*A+dz*B,h=p.getY(t)
   if(Math.abs(-dx*B+dz*A-10.653)>.008||Math.min(Math.abs(w-l),Math.abs(w-r))>.009||Math.min(Math.abs(h+.0069),Math.abs(h-1.3196))>.009)ok=false
  }
  if(ok)pages[i].push(j)
 }
 if(pages.some(a=>a.length!==2))return idle
 const pending=[]
 const pos=[],uv=[]
 for(const [i,starts]of pages.entries()){
  const [l,r]=boards[i],P=[],U=[]
  for(const j of starts)for(let a=j;a<j+3;a++){
   const k=I[a],x=p.getX(k),y=p.getY(k),z=p.getZ(k)
   P.push(x,y,z);pos.push(x,y,z)
   U.push((x-X)*A+(z-Z)*B>(l+r)/2?1:0,y>.6?1:0)
   uv.push(atlas.getX(k),atlas.getY(k))
  }
  const texture=new T.Texture();texture.anisotropy=mobile?4:8
  const face=new T.Mesh(plane(P,U),light.material(10,texture,[1,1,1]))
  face.name=i?'まねき食品・駅弁と抹茶スイーツ':'まねき食品・神戸牛と冷たい麺と升酒'
  face.visible=false;scene.add(face)
  pending.push([(l+r)*.5,rangePrint(texture,face,ratio=>menuPage(i,ratio,mobile),5.5,9)])
 }
 function plane(points,texcoords){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2))
  g.computeVertexNormals()
  return g
 }
 // 遠くの2面は元の共有画像1枚で表示。手前では非表示にして印刷が二重にならないようにする。
 const distant=new T.Mesh(plane(pos,uv),base.material)
 distant.name='まねき食品・遠くからの二面';scene.add(distant)
 for(const starts of pages)for(const j of starts)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true
 let previous=false
 return camera=>{
  const dx=camera.x-X,dz=camera.z-Z
  const u=dx*A+dz*B,v=-dx*B+dz*A-10.653
  const dist=u*u+v*v+(camera.y-.908)**2
  const active=dist<32*32
  if(active||previous){
   distant.visible=!active
   for(const [x,update]of pending)update(dist-2*x*u+x*x,active&&v>-.015)
  }
  previous=active
 }
}
