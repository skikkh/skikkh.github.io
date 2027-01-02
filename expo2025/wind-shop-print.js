import {record} from './ext-l-ink.js'
import {shopping} from './store-imprint.js'
// 風の広場。3店舗の表側。左端からの方立番号は測量とKaze-70〜72による。
// 一つの建物だが、物販の面は食堂から折れている。レジ側の売場・別の支店とは区別。
import {artist,windFoodSheet} from './wind-food-print.js'

export const windShopPanes=[0.445,1.411,2.527,3.593,4.66,5.726,6.782,7.969,9.065,10.031,11.157,12.204,13.119,14.155,15.141,16.157,17.263,18.178,19.325,20.381,21.457,22.473,23.489,24.455,25.531,26.638,27.553,28.7,29.756,30.822,31.788,32.834,33.93,34.946,36.022,37.038,38.104,39.161,40.156,41.253,42.309,43.436,44.522,45.437,46.594,47.67,48.837]
const maroon='#a62921',navy='#101d39',black='#241f21',deep='#112143',gold='#ffcf32',white='#fffefe',paper='#f8f7ef',blue='#006abb',red='#c90f2c'
function makeBoard(scale,n,draw){
 const a=document.createElement('canvas')
 a.width=a.height=512*n*scale
 // 丸善の2枚（official、glazing）は内装制作室の担当なので、字の描き方を変えない。
 const g=a.getContext('2d',{alpha:false}),c=draw===official||draw===glazing?g:record(a,g)
 c.scale(scale,scale)
 const f=artist(c)
 f.box(0,0,512*n,512*n,'#373941')
 function cell(i,paint,w=500,h=500){
   f.tile((i%n)*512+6,Math.floor(i/n)*512+6,500,500,()=>{
     c.scale(500/w,500/h)
     paint(w,h)
   })
 }
 function vertical(s,x,y,w,h,col,bold=700){
   const letters=[...s]
   for(const [i,t]of letters.entries())f.upright(t,x,y+h*i/letters.length,w,h*.93/letters.length,col,bold)
 }
 draw({...f,c,cell,vertical})
 return a
}

function souvenir({c,cell,box,oval,line,shape,grad,text,vertical}){
 function fan(x,y,a){
   c.save();c.translate(x,y);c.rotate(a)
   shape('#ca834c','M-74,-59Q0,-148 74,-59L0,27Z')
   shape('#68412d','M-67,-57Q0,-136 67,-57L0,13Z')
   for(let k=-5;k<=5;k++){
     c.save();c.rotate(k*.163);box(-2,-92,4,114,'#d5a479')
     oval(0,-77,4,11,k%3?'#f5c7a1':'#9f302c');c.restore()
   }
   oval(0,17,5,5,'#593623');c.restore()
 }
 function mount(x,y,m,color){
   c.save();c.translate(x,y);c.scale(m,m)
   shape(color,'M-90 53L-19 -35L15 -35L91 53Z')
   shape(paper,'M-45 -2L-19 -35L15 -35L40 -1L14 -17L10 -6L-6 -22L-15 -5L-26 -13Z')
   c.restore()
 }
 for(const [j,label] of ['MAGNET','CHOPSTICKS','Bamboo','PINS'].entries()){
   cell(j,()=>{
     box(0,0,500,580,grad(36,0,94,573,'#db8ab4','#fbc9dc','#efb0cc'))
     if(j===2){
       for(let k=0;k<4;k++)fan(75+k*116,149-k%2*52,k*.36-.45)
     }else if(j===1){
       for(let k=0;k<12;k++){
         c.save();c.translate(20+40*k,20+10*(k%3));c.rotate(-.14+.019*k)
         box(0,0,8,155,['#503626','#eaa778','#d4bb86','#bf3e33'][k%4])
         box(13,0,8,155,['#dfa545','#e0b08b','#9d7b5b','#833325'][k%4])
         for(let m=0;m<4;m++)box(-5,m*9,30,2,'#ffffc8')
         c.restore()
       }
     }else for(let k=0;k<7;k++){
       const x=54+(k*71)%435,y=45+(k%2)*84
       c.save();c.translate(x,y);c.rotate(Math.sin(2*k)*.36)
       if(j===0){
         box(-47,-35,94,70,'#d4bc8b')
         box(-44,-32,88,64,k%3?'#2d5463':'#882624')
         oval(23,-18,10,10,'#ef6953')
         mount(0,3,.45,'#d8cfb9')
       }else{
         oval(0,0,31,32,'#fbd787')
         oval(0,0,27,28,[navy,'#492e1d','#984536'][k%3])
         mount(0,-1,.27,'#d2ad6c')
       }
       c.restore()
     }
     text(label,[28,12,58,116][j],[290,212,174,280][j],[440,476,404,250][j],[88,82,92,100][j],'#252032',600)
     if(j===2)text('folding fan',8,280,484,100,'#241e34',600)
     if(j===1)text('5P SET',150,312,224,76,'#252032',600)
     text('¥'+[550,880,1400,440][j],[85,75,50,80][j],418,[335,335,425,305][j],113,'#ad2434',600)
   },500,580)
 }
 function emblem(){
   box(0,0,500,500,paper)
   oval(250,250,193,193,grad(71,118,159,293,'#c5172f','#d52d37','#af1e2a'))
   shape('#efe4d4','M148 344L187 290L244 268L244 232L279 224L267 187L320 165L304 117L342 107L398 140L350 157L333 188L319 240L284 260L255 308L189 313L161 361Z')
   for(const [word,start,span]of [['MAGNET',-2.45,.88],['FAN',-1.4,.47],['CHOPSTICKS',-.79,1.38],['KEYCHAIN',.77,1.21],['PINS',2.15,.56]]){
     c.save();c.translate(250,250)
     const chars=[...word]
     for(const [i,ch] of chars.entries()){
       c.save();c.rotate(start+Math.PI/2+(i+.5)*span/chars.length)
       text(ch,-13,-236,25,35,black,500);c.restore()
     }
     oval(217*Math.cos(start-.066),217*Math.sin(start-.066),4,4,black)
     c.restore()
   }
   c.save();c.translate(252,250);c.rotate(.052)
   text('Souvenir',-171,-88,343,82,black,900,paper,7)
   text('JAPAN',-139,17,278,97,black,900,paper,8)
   c.restore()
 }
 cell(4,emblem)
 cell(5,()=>{
   box(0,0,500,400,paper)
   text('ピンバッジ',34,18,411,70,black,700)
   text('PINS',113,121,267,76,black,500)
   shape('#473b31','M261 278H393V247L465 302L393 356V324H261Z')
   for(let j=0;j<4;j++)oval(51+j*31,231+j*27,14,17,[navy,maroon,'#926a1b',black][j])
 })
 cell(6,()=>{
   box(0,0,500,500,'#efb2a8')
   box(22,18,456,464,'#983331')
   text('AED',73,34,354,116,white,900)
   shape(white,'M250 426Q-40 242 119 184Q198 159 250 222Q340 127 410 216Q461 310 250 426Z')
   shape('#a93933','M259 205L190 310L245 310L220 386L309 270H260Z')
 })
 cell(7,()=>{
   box(0,0,500,500,'#ececeb')
   for(let j=0;j<4;j++){
     c.save();c.translate(81+j%2*320,61+(j>>1)*273);c.rotate(j%2?.29:-.29)
     box(-60,-37,120,90,'#7a8577')
     mount(0,7,.56,'#a2ac98');c.restore()
   }
   c.save();c.translate(250,202);c.scale(.55,.55);c.translate(-250,-250)
   c.beginPath();c.arc(250,250,249,0,Math.PI*2);c.clip();emblem();c.restore()
   c.save();c.font='900 30px Georgia,"Times New Roman",serif';c.fillStyle='#514a48';c.textAlign='center'
   c.fillText('The souvenir JAPAN',250,425,300);c.fillText('EAST EXPO store !',250,458,280);c.restore()
 })
}

function asia({c,cell,box,oval,shape,line,text,grad,vertical,upright}){
 function trade(y,dark){
   const col=dark?black:white
   text('As',21,y,134,107,col,800)
   text('i',164,y+29,32,78,dark?blue:col,900)
   oval(180,y+9,13,13,red)
   text('a',205,y,75,107,col,900)
   text('物産',286,y+12,193,94,col,800)
   if(dark)text('Asia products',134,y+115,232,37,col,800)
   else{text('Asia',118,y+116,84,38,col,800);text('products',178,y+153,178,42,col,800)}
   if(dark){
     box(10,y+133,114,4,col);box(376,y+133,114,4,col)
   }
 }
 cell(0,()=>{
   box(0,0,500,500,'#1569b4');oval(250,250,236,236,white);oval(250,250,231,231,'#1270be');trade(168,false)
 })
 cell(1,()=>{
   box(0,0,500,178,paper);trade(10,true)
 },500,178)
 for(const [j,[jp,en]] of [['バッグ','Exclusive Hand Bag'],['民芸家具','Folk craft furniture'],['美術工芸','Fine art and craft'],['螺鈿家具','Mother of pearl inlaid furniture']].entries()){
   cell(2+j,()=>{
     box(0,0,500,233,'#f3f1ee')
     text(jp,j===0?91:58,48,j===0?318:381,85,'#b12520',900)
     text(en,30,151,440,j===3?29:39,'#202326',500)
   },500,233)
 }
 cell(6,()=>{
   box(0,0,500,697,paper)
   box(5,4,490,687,grad(21,83,99,607,'#9e2320','#c53221','#be5140'))
   text('2025.10.13まで',54,30,392,57,white,800)
   box(5,104,490,91,'#ffcf1c')
   text('感謝御礼',96,116,308,69,'#901516',900)
   text('展示品',63,217,374,116,'#1d1015',900,'#ffcf99',5)
   text('処分',113,356,274,115,'#1c0d0c',900,'#ffd49d',5)
   box(5,499,490,81,'#ffc81a')
   text('SALE',109,501,282,76,maroon,500)
   text('Asia物産',32,615,192,48,paper,700)
   text('EXPOSTORE',246,619,225,44,paper,600)
 },500,697)
 cell(7,()=>{
   box(0,0,500,500,'#ca3024')
   c.save();c.translate(380,72);c.rotate(-.25)
   box(-107,-27,214,54,'#f1cd33');text('GOOD PRICE',-92,-21,184,41,maroon);c.restore()
   c.save();c.translate(263,271);c.rotate(-.22)
   text('30',-212,-185,266,344,white,900)
   text('%',75,-90,119,97,white,900)
   text('OFF',69,31,143,100,white,900)
   c.restore()
 })
 cell(8,()=>{
   box(0,0,500,500,white)
   box(0,0,500,84,grad(0,0,500,0,blue,red))
   text('ASIA FAIR',20,10,460,65,white,500)
   text('アジア',41,112,273,83,black,800)
   text('フェア',170,194,284,86,black,800)
   shape(blue,'M0 372L500 288V500H0Z')
   shape(maroon,'M0 294L500 405V500H0Z')
   text('民芸家具',34,402,405,83,white)
 })
 cell(9,()=>{
   box(0,0,168,500,white);vertical('営業中',32,30,104,438,maroon,650)
 },168,500)
 for(const j of [0,1]){
   cell(j+10,()=>{
     box(0,0,500,285,white)
     c.save()
     if(j){c.translate(500,0);c.scale(-1,1)}
     shape('#bf382f','M39 142L199 22V86H462V198H199V263Z')
     c.restore()
   },500,285)
 }
 cell(12,()=>{
   box(0,0,500,940,grad(0,0,30,851,'#eee8db','#eedec2','#ddcfaf'))
   shape('#423934','M0 171L239 0L460 236L253 166L0 242Z')
   for(let x=0;x<410;x+=29){
     const y=239-Math.abs(x-250)*.27
     box(x,y,16,592-y,'#362523');box(x+2,y,4,466-y,'#874f30')
   }
   shape('#7a4625','M0 550L319 481L413 539L76 681Z')
   box(152,773,193,126,'#44261e')
   shape('#2e1d18','M115 772L273 713L386 770L266 829Z')
   for(const x of [48,409]){
     for(let j=0;j<3;j++)box(x+j*17,680,8,223,'#31231f')
     box(x-12,769,69,30,'#332420')
   }
   // 右端の縦の題。「『和』と『輪』にこだわる家具」。実物は白く抜いた帯の上にある。
   box(368,0,132,640,paper)
   for(const [s,x,y,w,h]of [['『',398,-20,74,42],['和',386,14,98,74],['』',398,82,74,42],['と',404,124,62,46],['『',398,158,74,42],['輪',386,192,98,74],['』',398,260,74,42],
     ['に',406,300,58,44],['こ',406,344,58,44],['だ',406,388,58,44],['わ',406,432,58,44],['る',406,476,58,44],['家',382,524,106,56],['具',382,582,106,56]])upright(s,x,y,w,h,black)
   vertical('美術工芸品',20,342,61,325,paper)
   text('Fine Art and Craft',156,900,266,32,black,500)
 },500,940)
 cell(13,()=>{
   box(0,0,500,940,paper)
   text('Mother of pearl inlay',23,45,317,34)
   text('Korean Traditional Crafts',23,89,317,30)
   box(24,177,365,446,'#443c3b')
   for(let j=0;j<36;j++){
     oval(86+273*(.5+.5*Math.sin(j*3.81)),200+407*(j/36),58,19,[paper,'#c5b485','#ece3d2','#977b64'][j%4],.31*Math.sin(j))
   }
   box(24,628,276,223,'#30231d')
   for(let j=0;j<252;j++)oval(29+263*(.5+.5*Math.sin(j*4.125)),634+207*(j/252),4,5,j%2?paper:'#dd916e')
   vertical('螺鈿細工',348,39,117,503,'#292428',900)
 },500,940)
 cell(14,()=>{
   box(0,0,500,933,'#f4ebe4')
   oval(197,356,174,220,'#301c1a')
   box(22,367,350,277,'#38211e')
   oval(194,383,120,167,'#dfb199')
   for(const x of [151,243])oval(x,358,20,6,'#3c2320')
   line('#a74c41',9,'M153 438Q202 469 237 438')
   shape('#e4b69f','M117 493H266L296 553L371 599H1L84 550Z')
   c.save();c.translate(474,121);c.rotate(Math.PI/2)
   text('K-Beauty',8,0,493,98,'#512539',500)
   c.restore()
   box(164,482,184,104,'#af5149')
   text('全品',262,488,70,34,paper,700);text('10',176,518,78,60,paper,800);text('%',258,524,34,28,paper,800);text('Off',258,554,72,28,paper,800)
   text('韓国最新の人気コスメ',14,40,466,62,'#92584d',700)
   box(4,601,492,68,'#8fbb79')
   text('65 Brands 集合',98,609,284,45,'#154615')
 },500,933)
 cell(15,()=>{
   box(0,0,500,457,'#d4d5d4')
   shape('#56423c','M51 216Q215 107 446 206L429 395H31Z')
   line('#382316',19,'M116 245C116 -1 381 3 374 227')
   vertical('バッグ',17,20,61,193,black)
   box(120,328,360,79,white)
   text('Exclusive Bag',154,348,292,43,black,500)
 },500,457)
}

function official({c,cell,oval,line,text,box,grad,shape}){
 function storeMark(w,h){
   text('MARUZEN',.04*w,.18*h,.453*w,.668*h,'#101c49',900)
   c.save();c.translate(w*.739,h*.53)
   c.font='500 48px "Times New Roman",serif'
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#182839'
   c.scale(w*.457/c.measureText('JUNKUDO').width,h*.68/37)
   c.fillText('JUNKUDO',0,0)
   c.restore()
 }
 cell(0,()=>{
   box(0,0,900,274,grad(0,82,833,21,paper,'#def1f4',white))
   text('EXPO2025',289,18,322,57,'#171d24',800)
   text('OFFICIAL',58,91,424,77,'#db1733',800)
   text('STORE',506,91,339,77,'#0468b3',800)
   c.save();c.translate(46,182);storeMark(806,75);c.restore()
 },900,274)
 cell(1,()=>{
   box(0,0,500,240,'#ebf3f4')
   text('MARUZEN',29,29,443,80,'#102146',900)
   c.save();c.translate(247,166);c.font='68px "Times New Roman",serif'
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#16202b'
   c.scale(443/c.measureText('JUNKUDO').width,1.47);c.fillText('JUNKUDO',0,0);c.restore()
 },500,240)
 for(let j=0;j<3;j++)cell(2+j,()=>{
   box(0,0,500,265,grad(6,0,471,211,navy,'#092249','#103566','#0c2548'))
   line('#154070',9,'M5 219L322 82M226 219L423 139')
   if(!j){
     oval(185,105,101,91,'#cc142e');oval(254,68,57,56,'#cc142e')
     oval(322,161,82,83,'#f6d518');oval(170,210,24,24,'#f6d518')
     oval(199,239,13,13,'#ce1131')
     c.save();c.translate(182,108);c.rotate(-.14)
     text('ハズレ',-69,-53,127,38,gold,900);text('なし！',-50,-5,107,37,gold,900);c.restore()
     c.save();c.translate(321,163);c.rotate(-.19)
     text('NO-LOSE',-65,-34,130,26,red,900);text('LOTTERY!',-70,-2,140,31,red,900);c.restore()
   }else if(j===1){
     c.save();c.translate(235,116);c.rotate(-.33)
     text('“ WAKU-',-189,-58,270,54,white,900);c.restore()
     c.save();c.translate(329,138);c.rotate(-.09)
     text('WAKU” も',-135,-7,273,56,white,900);c.restore()
   }else{
     c.save();c.translate(250,135)
     const chars=[...'一緒に持ち帰る♪']
     for(const [k,z]of chars.entries()){
       c.save();c.translate((k-3.5)*56,10-1.54*(k-3.5)**2);c.rotate(-(k-3.5)*.056);text(z,-26,-28,51,56,white,900);c.restore()
     }
     c.restore()
   }
 },500,265)
 function stuffed(x,y,r,a){
   c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
   const darkBlue=grad(-120,-97,163,202,'#004c97','#063378','#021d58')
   for(const j of [-1,1]){
     oval(85*j,142,72,93,darkBlue,-j*.46)
     oval(109*j,170,48,68,darkBlue,-j*.47)
     oval(159*j,-41,79,73,darkBlue,j*.31)
     oval(123*j,-103,73,128,darkBlue,j*.51)
   }
   oval(0,64,167,163,darkBlue)
   const angles=[[-144,0,54],[-160,-87,57],[-102,-156,50],[-25,-128,42],[56,-143,61],[136,-99,54],[164,-24,49],[137,63,58],[49,111,55],[-42,116,49],[-122,81,54]]
   for(const [k,[u,v,w]]of angles.entries()){
     const base=grad(u-21,v-35,23,82,'#eb2843','#cb1131','#8f0921')
     oval(u,v,w,w*1.08,base,.21*k)
     if([0,2,4,7,9].includes(k)){
       oval(u-3,v-9,w*.48,w*.51,'#c7e7f8')
       oval(u+4,v-17,w*.26,w*.27,blue)
       oval(u+8,v-22,3,3,white)
     }
   }
   oval(3,-19,107,88,grad(-40,-100,23,173,'#0160bc','#073978','#001d5b'),-.25)
   shape('#cbeaf8','M-70 -8Q4 3 58 -74Q91 67 -70 -8Z')
   c.restore()
 }
 function prize(n,x,y,s){
   c.save();c.translate(x,y);c.scale(s,s)
   for(let j=0;j<20;j++){
     const a=j*Math.PI/10
     oval(44*Math.cos(a),44*Math.sin(a),9,9,'#c0112d')
   }
   oval(0,0,46,46,'#c8112e')
   text(''+n,-29,-28,32,53,gold,900);text('等',4,-5,25,26,gold,900);c.restore()
 }
 function stitch(s,x,y,w,h,col){
   c.save();c.setLineDash([8,8])
   text(s,x,y,w,h,'#ddf3f6',900,'#284887',25)
   c.setLineDash([])
   text(s,x,y,w,h,col,900,'#e3f5f8',15)
   c.restore()
 }
 for(let j=0;j<3;j++)cell(j+5,()=>{
   box(0,0,500,1050,grad(0,170,53,963,'#eef7fb','#bbdcf3','#5790c5','#00347d'))
   c.save();c.translate(-j*508,0)
   stuffed(249,666,1.46,-.21)
   stuffed(841,786,.936,.095)
   stuffed(1188,935,.648,.23)
   c.restore()
   if(j===0){
     for(const [i,t]of [...'ミャクミャク'].entries()){
       c.save();c.translate(62+i%3*93+(i>2?113:0),66+(i>2?78:0));c.rotate(Math.sin(i*2)*.29)
       text(t,-41,-44,84,78,[0,1,3,5].includes(i)?blue:red,900)
       c.restore()
     }
     stitch('ぬ',41,213,190,131,blue);stitch('い',273,235,192,115,blue)
   }else if(j===1){
     text('LOTTERY SALE FOR',12,45,477,40,blue,900)
     text('MYAKU-MYAKU',11,104,478,56,blue,900)
     stitch('ぐ',37,219,183,135,blue);stitch('る',272,219,183,142,blue)
   }else{
     box(46,14,394,63,'#f2e276')
     oval(46,45,26,31,'#f2e276');oval(440,45,26,31,'#f2e276')
     text('1回',60,25,59,39,'#ba184b',900)
     text('for',152,23,33,18,black);text('1 time',149,45,54,17,black)
     text('¥2,200',233,24,171,42,'#ae1442',900)
     text('STUFFED TOYS',17,103,472,54,blue,900)
     stitch('み',22,231,151,127,blue);stitch('く',203,215,108,135,red);stitch('じ',343,267,112,126,red)
     text('全長約',12,464,113,39,red,900);text('80',129,426,114,76,red,900)
     text('cm',252,466,61,39,red)
     box(6,512,322,5,red);text('超BIGサイズ！',18,535,287,43,red,900)
     prize(1,403,503,1.36);prize(2,189,652,1)
     text('全長 約46cm',250,640,206,35,red,900)
     prize(3,389,914,.947)
     text('全長 約',259,895,76,19,white)
     text('23',254,924,57,37,white,900);text('cm',311,941,33,21,white)
   }
 },500,1050)
 cell(8,()=>{
   box(0,0,500,287,'#5a6261')
   text('営業時間',16,12,111,24,white)
   text('Store hours',136,16,123,21,white)
   text('9:00 - 21:30',19,44,241,42,white,800)
   text('最終入店は21時まで',17,91,207,22,white)
   text('Entry until 21:00',235,92,216,21,white)
   for(let j=0;j<2;j++){
     oval(43,159+j*67,27,27,white);oval(43,159+j*67,22,22,red);oval(43,159+j*67,18,18,white)
     line(red,5,'M26 '+(142+j*67)+'l34 34')
   }
   shape('#ececed','M153,259 149,260 148,262 153,262ZM291,259 288,258 277,262 291,262ZM237,258 236,262 238,262ZM323,258 326,262 326,257ZM128,254 126,257 130,258 131,255ZM172,251 183,252 185,255 194,255 208,251 205,248 198,248 195,251 189,251 184,248 173,249ZM90,249 90,253 102,250 116,253 118,255 120,255 123,250 129,250 129,252 141,250 145,252 170,251 168,248 160,247 145,249 141,246 139,248 132,248 129,246 126,249 116,250 115,246 109,246 104,249ZM321,240 319,249 323,251 326,249 323,248 323,240ZM119,240 118,242 120,244 121,241ZM317,248 313,244 308,248 303,249 299,244 299,239 295,241 292,240 295,243 295,248 292,249 282,246 275,246 273,243 273,245 271,247 270,245 268,250 265,251 263,249 258,249 255,245 248,245 247,243 251,241 249,240 247,245 243,248 236,249 234,246 230,245 221,250 221,252 230,253 235,250 249,252 251,250 258,250 267,254 292,251 300,252 304,250 315,252ZM99,240 101,243 105,243 106,241 104,239ZM127,238 126,241 130,243 127,242 130,238 131,239ZM278,238 282,240 290,239 282,239 281,237ZM209,237 209,241 211,242 210,247 216,248 217,246 215,245 215,239ZM263,232 264,235 274,234 274,231 265,230ZM216,228 217,232 219,232 218,228ZM302,227 304,230 308,228ZM235,227 233,227 228,234 222,233 221,236 227,238 230,233 234,233ZM321,226 317,230 319,230 319,233 322,231ZM104,227 102,226 99,228 103,229ZM282,227 290,228 293,231 295,228 289,226 287,223ZM121,219 111,220 109,224 120,222ZM97,217 94,219 95,222 98,220ZM293,215 295,217 294,218 296,218 296,222 298,222 297,224 300,225 299,221 296,220 298,216 296,218ZM253,216 249,214 247,216 245,215 242,217 241,224 237,225 244,224 246,221 252,219ZM232,211 229,212 230,214 228,216 227,215 227,219 233,219ZM206,215 209,216 214,212 211,209 207,209ZM263,208 259,208 256,211 261,213ZM123,209 106,209 103,211 113,213 122,211ZM90,208 91,213 92,210ZM317,205 316,207 318,209 319,206ZM285,205 287,208 291,206ZM236,202 235,207 238,208 240,204ZM305,200 300,202 304,205 303,211 306,207 307,209 308,204ZM267,207 266,200 256,201 253,203 263,203ZM313,197 310,199 313,202 316,200ZM90,198 90,202 97,201 98,203 123,200 144,202 147,200 146,198 142,197 104,197 100,199ZM326,189 322,192 326,192ZM250,190 243,189 238,194 239,193 242,196 245,196 249,193ZM310,189 310,191 313,193 319,190 315,188ZM142,187 143,189 147,190 149,194 150,193 149,188ZM266,186 264,186 262,191 267,190ZM90,186 90,192 98,193 106,191 107,186 101,185 99,189 97,189 95,185ZM296,186 293,184 291,185 291,191 284,194 281,191 281,193 279,192 278,187 279,188 276,191 277,198 279,199 279,197 283,196 285,193 289,198 294,194 291,191ZM321,183 326,184 326,182ZM180,181 178,183 180,187 178,195 180,197 180,202 182,196 181,189 183,184ZM110,181 111,184 114,183 113,181ZM157,181 160,181 162,184 163,183 166,185 170,184 160,180ZM121,189 129,189 134,183 138,181 144,181 145,183 150,182 144,181 142,179 130,180 133,183 127,185ZM255,178 255,181 264,180 261,178ZM222,177 225,174 227,176 226,178ZM167,178 172,178 173,176 168,175ZM219,175 220,174 222,178 229,176 245,176 244,174 236,176 232,173ZM126,171 122,171 122,175 124,175ZM293,170 291,176 294,179 299,181 303,181 305,178 306,180 307,179 295,179 295,171ZM135,165 128,165 132,165 133,167ZM207,163 208,169 212,166 215,166ZM323,161 317,164 314,170 308,171 306,176 317,174 316,173 323,162 324,163ZM225,162 233,161 236,167 243,167 246,163 245,164 243,161 235,163 234,161ZM254,160 256,163 263,161ZM283,158 284,160 290,159 293,162 295,157ZM319,156 317,155 314,158 318,158ZM144,155 144,158 149,156 151,159 153,158 148,154ZM185,155 196,156 198,154 191,152ZM137,155 135,152 107,155 93,154 90,155 90,159 133,159ZM206,155 224,155 227,153 228,155 248,154 249,151 235,153 232,152 230,154 214,154 209,151ZM322,148 320,149 320,154 323,153ZM135,172 140,174 149,174 151,178 153,178 156,173 164,172 168,169 177,170 178,167 174,163 181,155 178,155 178,157 171,160 166,157 167,154 163,150 162,146 149,146 149,148 155,149 159,155 169,163 168,166 165,168 154,168 152,174 149,170 141,168 137,169 137,167ZM259,145 258,149 263,151 264,154 270,154 274,152 270,150 264,150 262,146ZM90,142 90,148 96,149 102,147 110,148 112,146 115,149 121,149 128,146 119,143 97,143 94,145ZM201,143 203,146 207,143 232,142 243,144 239,142 239,140 205,140ZM160,140 165,140 172,143 176,141 177,145 175,147 175,151 177,153 178,148 183,146 183,143 179,140ZM127,140 135,143 139,143 145,140 149,141Z')
 },500,287)
}


function glazing({c,cell,oval,line,text,shape,box,grad}){
 const glass=grad(0,0,511,251,'#505458','#313540','#595e65')
 for(const j of [0,1,2,3])cell(j,()=>{
   box(0,0,500,904,glass)
   shape('#838787','M0 337L500 235V485L0 639Z')
   for(let k=0;k<4;k++)line('#d2d6d0',7,'M0 '+(40+k*31)+'l500 -43')
   box(0,810,500,94,'#5a5754')
   const colors=['#016ab6','#d40e37','#8cc133','#ef9218','#8a4e91']
   if(j===1){
     c.save();c.translate(231,407);c.rotate(.08)
     const base=grad(-57,-156,89,401,'#0583bd','#0448a1','#012d67')
     for(const u of [-1,1]){
       oval(u*103,249,65,113,base,-u*.22)
       oval(u*182,64,49,111,base,-u*.36)
     }
     oval(0,145,163,137,base);oval(0,-15,150,172,base)
     for(let k=0;k<11;k++){
       const a=k*Math.PI*2/11
       const u=155*Math.cos(a),v=-64+140*Math.sin(a)
       oval(u,v,66,64,'#cd102a')
       if(k%2===0&&k>0){
         oval(u,v-10,32,31,white);oval(u+5,v-19,14,15,'#0965aa')
       }
     }
     shape(white,'M-67 -48Q2 -28 56 -62Q15 1 -67 -48Z')
     c.restore()
   }else for(let k=0;k<6;k++){
     const x=86+k%2*273,y=161+126*k+(k%2)*61
     const color=colors[(k+j*2)%5]
     c.save();c.translate(x,y);c.rotate(k*1.86+.45)
     for(let m=0;m<9;m++){
       const a=m*Math.PI*2/9
       oval(56*Math.cos(a),56*Math.sin(a),26,26,color)
     }
     oval(1,-51,17,18,paper);oval(3,-57,8,8,blue)
     c.restore()
   }
   if(j===0){
     box(0,141,500,83,'#dddedc')
     text('EXPO2025',71,148,358,28,black,700)
     text('OFFICIAL',74,181,186,28,red,900)
     text('STORE',264,180,155,28,blue,900)
   }
 },500,904)
}


function fascia(scale){
 const a=document.createElement('canvas')
 a.width=2048*scale;a.height=448*scale
 const c=a.getContext('2d',{alpha:false});c.scale(scale,scale)
 const {box,oval,text,shape,grad}=artist(c)
 box(0,0,2048,448,grad(46,0,0,448,'#eae9eb','#ffffff','#f9fafa'))
 text('EXPO2025',395,159,517,124,'#222831',700)
 text('OFFICIAL',961,158,547,126,'#ce0c26',800)
 text('STORE',1531,158,446,126,'#006dbb',800)
 // 風の広場だけの横一段。欄間の文字やくじの窓とは異なる。
 shopping(c,42,54,323)
 return a
}

export function windShopPrint(meshes,light,frame,venue){
 const panes=windShopPanes
 const center=panes[42]
 windFoodSheet(meshes,light,frame,venue,'風の広場・軒上の公式ストア',2048,448,fascia,
   [[center-2.12,center+2.12,3.948,4.884,2,2,2044,444,.054]])
 function section(name,n,draw,configure,detailed=true){
   const rows=[]
   function put(slot,j,b,h,w=0,offset=0,z=.039,round=false,count=1){
     const l=panes[j],r=panes[j+count],x=(l+r)*.5+offset
     const half=w>0?w/2:(r-l-.083)/2
     rows.push([x-half,x+half,b,b+h,slot%n*512+6,Math.floor(slot/n)*512+6,500,500,z,round])
   }
   configure(put)
   windFoodSheet(meshes,light,frame,venue,'風の広場・'+name,512*n,512*n,
     s=>makeBoard(s,n,draw),rows,detailed)
 }
 section('Souvenir JAPANと四つの土産',3,souvenir,put=>{
   for(let j=0;j<4;j++)put(j,j,.137,1.058)
   put(4,9,1.097,.817,.817,0,.047,true)
   put(5,6,.533,.45,.572,.017)
   put(6,5,1.293,.185,.146,.243,.073)
   put(7,9,.35,.642,.526,0,.048)
 })
 section('Asia物産と店頭の札',4,asia,put=>{
   put(0,18,.971,.792,.792,0,.046,true)
   put(1,21,1.265,.252,.732)
   for(const [j,k]of [[10,2],[18,3],[21,4],[23,5]])put(k,j,2.16,.447)
   for(const j of [10,14,15,17,19,20]){
     put(6,j,.905,.801,.573,j===19?-.12:j===20?.12:0,.048)
     if(j!==10&&j!==14)put(7,j,.468,.426,.432,j===19?-.12:j===20?.12:0,.047)
   }
   put(8,21,.345,.55,.526,-.063)
   for(const [j,offset]of [[19,.319],[20,-.319]]){
     put(9,j,1.185,.406,.138,offset,.076)
     put(j===19?10:11,j,1.018,.113,.187,offset,.075)
   }
   put(12,22,.528,1.535)
   put(13,23,.528,1.535)
   put(14,12,.365,1.682)
   put(15,11,1.25,.812)
 })
 section('MARUZEN JUNKUDOとぬいぐるみくじ',3,official,put=>{
   put(0,41,2.16,.477,0,0,.052,false,2)
   put(1,40,1.258,.439,.875)
   put(8,40,.486,.333,.588,-.119)
   for(let k=0;k<3;k++){
     put(k+2,43+k,2.16,.469)
     put(k+5,43+k,.144,1.903)
   }
 })
 section('丸善の連続窓',2,glazing,put=>{
   for(let j=24;j<40;j++){
     const k=j===24?0:j%3===2?1:j%2===1?2:3
     put(k,j,.14,1.918)
   }
 })
}
