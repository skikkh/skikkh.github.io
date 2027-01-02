import {pen2d} from './ext-l-ink.js'
import * as T from './lib/three.module.min.js'
import {rangePrint} from './east-plaza-posts.js'

// ボーネルンドの納入事例。光の広場の白い二本脚の掲示は緑の床と青の床で表題が違う。
const playRed='#b82135',playBlue='#0b4489',playYellow='#de9f23',playInk='#1b1a26'
function playPaper(quality,mobile,w=840,h=1000){
 const a=document.createElement('canvas')
 a.width=quality===1?(w===768?(mobile?864:1536):(mobile?1344:2184)):294
 a.height=Math.round(a.width*h/w)
 const c=pen2d(a,{alpha:false})
 c.scale(a.width/w,a.height/h)
 c.fillStyle='#fff';c.fillRect(0,0,w,h)
 function box(x,y,W,H,color,r=0){
  c.fillStyle=color
  if(!r){c.fillRect(x,y,W,H);return}
  c.beginPath();c.roundRect(x,y,W,H,r);c.fill()
 }
 function path(data,fill,stroke=null,d=1.3){
  const p=new Path2D(data)
  if(fill){c.fillStyle=fill;c.fill(p,'evenodd')}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=d;c.stroke(p)}
 }
 function dot(x,y,r,color,edge=null,d=1.3,ry=r){
  c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2)
  if(color){c.fillStyle=color;c.fill()}
  if(edge){c.lineWidth=d;c.strokeStyle=edge;c.stroke()}
 }
 function text(s,x,y,W,H,weight=650,color=playInk,font='"Hiragino Sans", "Yu Gothic", sans-serif'){
  c.save()
  c.textAlign='left';c.textBaseline='alphabetic'
  c.font=weight+' 100px '+font
  c.fillStyle=color
  const m=c.measureText(s)
  c.translate(x,y);c.scale(W/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),H/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
  c.fillText(s,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
  c.restore()
 }
 const en=(s,x,y,W,H,weight=600,color=playInk)=>text(s,x,y,W,H,weight,color,'"Helvetica Neue",Arial,sans-serif')
 function mark(X,Y,S){
  c.save();c.translate(X,Y);c.scale(S,S)
  const b='#07539d',l='#f4d956'
  for(const [s,y]of [['あそびから',0],['未来をかえる',15]]){
   Array.from(s).forEach((k,i)=>text(k,i*76/s.length,y,10.7,10.8,720,b))
  }
  box(-1,33,78,81,b,5)
  dot(38,58,12,null,l,1.02,10)
  path('M35 51Q37 47 40 53M32 59Q38 65 44 59M15 65Q13 58 20 59Q24 64 19 67ZM57 59Q63 58 61 65L56 66Q53 63 57 59Z',null,l,1.2)
  dot(34,56,.8,l);dot(42,56,.8,l)
  en('BørneLund',3,77,71,10.6,730,l)
  en('®',67,104,7,7,400,l)
  text('ボーネルンド',1,124,74,12,710,b)
  c.restore()
 }
 return {a,c,box,path,dot,text,en,mark}
}

// 9月5日の接写。左から、しま模様、挙手、三つ編み、車いす等がずれないように個別の外形を置く。
function eightPlayers(p){
 const {c,box,path,dot}=p,ink='#30313b'
 c.save();c.lineCap='round';c.lineJoin='round'
 const edge=(x,fill,s=1.3)=>path(x,fill,ink,s)
 const people=[
  [75,653,787,'#fde6c3','#dc2856','#34a3bb','#89c6a3','#fdf7f7'],
  [175,627,784,'#8f453a','#83ccb7','#502568','#884132','#dd5a40'],
  [275,650,784,'#ffcfb7','#f3d619','#ba2a79','#a0b6d5','#ec7332'],
  [375,639,783,'#ef9f90','#d4dcec','#f7d8d6','#9885c6','#93c8ab'],
  [472,645,783,'#b2b168','#283e73','#312a29','#732047','#fff2f6'],
  [570,638,783,'#f4ac9d','#e3b0d5','#387ec5','#e3dfea','#2c2d35'],
  [677,662,777,'#e1da9c','#a5be53','#87b552','#b97936','#448ec6'],
  [770,654,784,'#cf9c3f','#f1dfa9','#8f4926','#396eb6','#f3b633']
 ]
 for(const [j,[x,y,f,skin,cloth,hair,pants,shoe]]of people.entries()){
  c.save();c.translate(x,y)
  const feet=f-y,B=feet-39-(j===1?-9:j===3?15:j===5?15:j===4?11:0),r=j===3?23:22
  if(j===1)edge('M-3 19H3V30H-3Z',skin)
  if(j===6){
   dot(3,89,29,'#222431',ink,2);dot(3,89,22,'#e5e6e5',ink,1.6)
   edge('M31 92V33H50V36H36V87Z','#242534')
   edge('M-16 58H8L6 68Q-18 68 -23 86V110H-33V85Q-32 65 -16 58Z',pants)
   edge('M-33 108H-23V115H-43Q-44 106 -33 108Z',shoe)
   edge('M-19 60V44Q-20 24 0 24Q24 24 23 53L19 67L10 93L3 90Q12 65 11 52H-10V60Z',cloth)
   edge('M-12 52H10V60H-12Z','#292e32')
   edge('M5 89L12 92L9 99Q0 100 5 89Z',skin)
  }else{
   for(const s of [-1,1]){
    c.save();c.scale(s,1)
    if(j===3)edge('M5 '+(B-5)+'H17Q13 110 18 '+feet+'H7Q1 111 5 '+(B-5)+'Z',pants)
    else {
      edge('M5 '+(B-6)+'H17L15 '+feet+'H6Z',j===2?skin:pants)
      if(j===2)edge('M5 '+(B-1)+'H17V'+(B+11)+'H5Z',pants)
    }
    edge('M5 '+(feet-4)+'H22Q25 '+feet+' 23 '+(feet+2)+'H5Z',shoe)
    if(j===1&&s<0){
     edge('M17 31Q37 17 38 -4L46 -3Q44 24 23 44Z',cloth)
     edge('M38 -4L37 -11L45 -12L46 -3Z',skin)
    }else if(j===4&&s<0){
     edge('M16 33Q33 31 46 6L55 11Q41 40 21 48Z',cloth)
     edge('M46 6L50 1L57 5L55 11Z',skin)
    }else{
     const h=j===1?79:B-8
     edge('M14 32Q34 39 41 '+h+'L33 '+h+'Q26 46 17 46Z',cloth)
     edge('M33 '+h+'H41L42 '+(h+9)+'H34Z',skin)
    }
    c.restore()
   }
   const body=j===1?'M-23 127V53Q-23 27 0 27Q23 27 23 53V127Z':
    j===4?'M-29 52Q-30 24 0 24Q25 24 25 51V89H-23Q-33 89 -38 76Q-42 62 -29 52Z':
    'M-23 '+B+'V49Q-23 23 0 23Q23 23 23 49V'+B+'Z'
   edge(body,cloth)
   if(j===0){
    c.save();c.clip(new Path2D(body))
    for(let t=36;t<B;t+=16)box(-25,t,51,7,'#f68092')
    c.restore();edge(body,null)
   }
  }
  if(j===2)for(let k=0;k<3;k++)dot(19+5*k,13+4*k,4-k*.46,hair,ink)
  if(j===3)for(let k=0;k<15;k++)dot(Math.cos(k*.418)*26,Math.sin(k*.418)*15,5.9,hair,ink,1)
  if(j===5)edge('M-21 -5Q-20 -27 0 -28Q21 -27 21 -5V34Q0 53 -21 34Z',hair)
  if(j===7){
   for(let k=0;k<5;k++){
    dot(-17+8*k,-29,7,hair,ink,1.1)
    dot(-12+8*k,-22,6,hair,ink,1.1)
   }
   box(-20,-32,39,14,hair,4)
  }
  if(j!==5)for(const s of [-1,1])dot(s*r,0,5.5,skin,ink,1.2,7)
  dot(0,0,j===5?18:r,skin,ink,1.3,j===5?18:23)
  if(j===0)edge('M-19 -11Q-11 -25 0 -23Q14 -25 20 -11Q8 -10 0 -20Q-9 -10 -19 -11Z',hair)
  if(j===1)edge('M-18 -14Q-1 -32 17 -14Q0 -7 -18 -14Z',hair)
  if(j===2)edge('M-21 -6Q-12 -36 14 -17L20 -11L14 -8L7 -11L0 -7L-7 -10L-14 -7Z',hair)
  if(j===4)edge('M-15 -17Q12 -35 20 -8Q-1 -7 -15 -17Z',hair)
  if(j===5)edge('M-18 -9Q0 -16 18 -9Q5 -25 -7 -18Z',hair)
  if(j===6)edge('M-21 -5Q-15 -25 0 -23Q14 -23 20 -5H5L0 -14L-3 -5Z',hair)
  if(j===7)edge('M-19 -13Q2 -33 18 -13Q10 -6 4 -11Q-3 -5 -8 -11Q-19 -6 -19 -13Z',hair)
  for(const s of [-1,1]){
   if(j===1||j===4||j===7)dot(8*s,-1,4.8,'#f5f9f9')
   dot(8*s,-1,1.85,ink)
  }
  path('M-4 10Q0 15 4 10M0 2L-1 5H1',null,ink,1.13)
  if(j===4)for(const s of [-1,1])dot(18*s,14,5.3,'#f9c43e',ink)
  c.restore()
 }
 c.restore()
}

// 9月5日9時50分の接写でルビと印刷の改行を確認。英文は大文字の範囲を保つ。
function playTogether(quality,mobile){
 const p=playPaper(quality,mobile),{c,box,dot,path,en,text,mark}=p
 const red=playRed,blue=playBlue,gold=playYellow
 for(const [x,y,u,v,r,k]of [[259,-21,397,106,46,'#f3dde8'],[538,176,595,219,47,'#f3dde8'],[790,341,889,384,48,'#f3dde8'],[-34,364,117,358,51,'#faecd5'],[343,368,680,437,51,'#faecd5'],[787,500,874,533,51,'#faecd5']]){
  c.save();c.lineCap='round';c.strokeStyle=k;c.lineWidth=r*2
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.restore()
 }
 dot(692,294,49,'#f3dde8')
 for(const [s,x,y,w,h,color]of [
  ['P',131,112,44,82,red],['l',181,112,16,82,red],['a',205,134,44,61,blue],['y',255,135,43,82,gold],
  ['t',326,120,27,75,red],['o',359,134,44,62,red],['g',409,134,44,83,gold],['e',460,134,42,62,blue],['t',507,120,26,76,red],['h',541,112,42,83,red],['e',591,134,42,62,gold],['r',642,134,31,61,red],['!',698,113,18,83,blue]
 ])en(s,x,y,w,h,850,color)
 Array.from('みんなで遊ぼう!').forEach((s,i)=>text(s,267+i*41,242,i===7?9:36,35,850,i===3?gold:i===5?blue:red))
 text('あそ',392,224,25,10,760,red)
 text('ここはみんなが集い、交流できるあそび場。',211,331,421,21)
 text('あらゆる年齢、性別、能力や国籍の人たちが集う場所です。',137,368,573,23)
 text('あそびがある暮らしを、地球上のすべての人に。',191,423,465,22)
 for(const [s,x,y,w]of [
  ['つど',370,319,17],['こうりゅう',428,319,39],['ば',615,319,9],
  ['ねんれい',228,356,32],['せいべつ',289,356,32],['のうりょく',344,356,41],['こくせき',413,356,32],['ひと',481,356,17],['つど',573,356,17],['ばしょ',615,356,23],
  ['く',331,411,8],['ちきゅうじょう',430,411,55],['ひと',610,411,17]
 ])text(s,x,y,w,8,620)
 en('PLAYGROUND for everyone!',296,490,260,17.6,670)
 en('People of all ages, genders, abilities, and nationalities.',175,514,500,18.2,670)
 en('Playful living for all.',338,552,178,17.7,670)
 eightPlayers(p)
 mark(389,822,.99)
 return p.a
}

// 会報Vol.2掲載原稿と会場写真。会報だけにある緑の外枠を除き、山と水面を板の端まで描く。
function earthAtPlay(quality,mobile){
 const {a,c,path,dot,text,en,mark}=playPaper(quality,mobile)
 const green='#6bb434'
 en('Earth at play',159,86,537,107,880,green)
 text('地球を、持続可能なあそび場に',127,215,599,41,820,green)
 for(const [s,x,w]of [['ちきゅう',146,47],['じぞく',309,35],['かのう',398,37],['ば',656,12]])text(s,x,200,w,10,760,green)
 for(const [s,x,y,w]of [
  ['子どもたちが元気に遊べる環境と、',219,310,388],
  ['人間や動物がいつまでも暮らすことができる',167,350,497],
  ['海や森、大地を守るために。',260,390,309],
  ['環境に配慮した遊具やあそび場づくりが始まっています。',83,443,665]
 ])text(s,x,y,w,23,690)
 for(const [s,x,y,w]of [
  ['こ',226,298,8],['げんき',386,298,25],['あそ',451,298,16],['かんきょう',531,298,42],
  ['にんげん',176,338,34],['どうぶつ',254,338,34],['く',461,338,8],
  ['うみ',265,378,17],['もり',316,378,17],['だいち',367,378,25],['まも',449,378,17],
  ['かんきょう',86,431,42],['はいりょ',165,431,34],['ゆうぐ',277,431,25],['かんきょう',424,431,42],['はじ',574,431,17]
 ])text(s,x,y,w,8.2,625)
 en('To embrace coexistence with nature, we must adopt sustainable',116,522,602,17,660)
 en('practices that honor the environment and promote biodiversity.',122,546,590,17,660)
 en('Playful living for all',279,584,174,17,660)
 en("Let's go!",475,584,77,17,660)
 c.save()
 c.lineCap='round';c.lineJoin='round'
 const line=(s,fill=null)=>path(s,fill,green,4.7)
 line('M0 727H840M13 727L79 661Q94 646 109 661L166 718M126 676L159 642Q176 626 191 642L275 727M457 727Q462 777 514 785H840')
 for(const x of [311,353,376]){
  line('M'+x+' 715V727')
  dot(x,679,18.7,'white',green,4.7)
  line('M'+x+' 698V727')
 }
 for(const x of [165,227]){
  line('M'+x+' 768v-54l11-11 11 11v54M'+(x-4)+' 720l15-17 15 17')
 }
 line('M182 732H232V750H182ZM165 738L141 767H129')
 for(let i=0;i<5;i++)line('M'+(190+7*i)+' 734v14')
 for(const [x,y]of [[502,755],[567,740],[616,755],[681,740],[730,755],[796,740]]){
  c.save();c.translate(x,y);line('M0 12Q11 12 11 0Q11 12 23 12Q35 12 35 0Q35 12 46 12');c.restore()
 }
 for(const [x,y,r]of [[642,727,-.62],[700,704,0],[751,727,.63]]){
  c.save();c.translate(x,y);c.rotate(r)
  line('M-16 0Q0-15 16 0Q0 15-16 0ZM16 0L28-7V7Z','white')
  c.restore()
 }
 c.restore()
 mark(377,808,1.02)
 return a
}
// 遊具側、Hikari-34。裏面下の細字は読めないので置かない。
function behindEarth(quality,mobile){
 const p=playPaper(quality,mobile)
 p.mark(294,90,3.45)
 return p.a
}
// Hikari-34、青側裏面の見出しと絵は、角度が浅く読めないので置かない。
function behindBlue(quality,mobile){
 const p=playPaper(.125,mobile)
 return p.a
}

// ボーネルンドの展示ケースと KOMPAN の CircularHDPE。数字はこのパネル1kg当たり。
// 商品群全体の排出削減率、鋼柱の繊維率はここに入れない。
function materialCard(quality,mobile){
 const p=playPaper(quality,mobile,768,352)
 const {a,c,path,box,en,text}=p
 const ink='#202619'
 box(0,0,768,352,'#fcfcf9')
 box(0,0,768,352,'#489535',28)
 box(6,6,756,340,'#fff',23)
 box(12,12,744,328,'#f1f3e8',20)
 // 素材札の左にある二枚の青緑のパネルの説明図。
 c.save();c.translate(37,39);c.clip(new Path2D('M0 0H185V152H0Z'))
 box(0,0,185,152,'#d2ccb8')
 for(let j=0;j<6;j++)box(j*17-12,3+(j%2)*8,14,95,j%2?'#a4b347':'#738332')
 path('M0 65L114 0L163 0L2 133Z','#477579')
 for(const [off,col,axis]of [[0,'#025447',-2],[82,'#116862',4]]){
  c.save();c.translate(off,axis)
  path('M1 61L88 0V96L1 156Z M27 68L35 62V117L27 123Z M52 49L60 43V99L52 105Z',col,ink,2.4)
  path('M4 58L88 0',null,'#2a8f8b',5)
  box(80,0,9,139,'#50524b')
  c.restore()
 }
 box(65,40,15,140,'#8c8376')
 c.restore()
 path('M72 280C57 279 57 246 72 240Q84 235 90 222Q110 204 141 217Q165 214 172 242Q190 260 169 280Z','#fff','#376735',5)
 en('CO₂',96,236,61,28,780,'#376735')
 for(const x of [104,123,142])path('M'+x+' 280v14h-6l8 11 8-11h-6v-14Z','#376735')
 const body=[
  ['遊具のパネルは、漁網などの海洋',245],
  ['プラスチックごみを再資源化した',247],
  ['素材が95％以上使用されています。',247],
  ['パネルの製造過程で排出される二酸',249],
  ['化炭素量は、新品のプラスチック',252],
  ['（バージンプラスチック）に比べて、',249],
  ['82％削減しています。',137]
 ]
 for(let i=0;i<body.length;i++)text(body[i][0],243,40+i*32.7,body[i][1],14.8,650,ink)
 for(const [s,x,y,w]of [
  ['ゆうぐ',246,31,25],['ぎょもう',388,31,33],['かいよう',460,31,30],
  ['さいしげんか',392,62,47],['そざい',246,94,22],['いじょう',314,94,26],['しよう',350,94,19],
  ['せいぞう',307,127,30],['かてい',341,127,22],['はいしゅつ',386,127,31],['にさん',461,127,25],
  ['かたんそりょう',247,160,55],['しんぴん',344,160,32],['くら',431,193,14],['さくげん',274,225,26]
 ])text(s,x,y,w,6.2,600,ink)
 for(const [i,s,w]of [[0,'The teal-coloured panel is made',205],[1,'from >95% post-consumer',187],[2,'ocean-recycled waste,',150],[4,'Compared to panels made from',211],[5,'virgin plastic, it reduces carbon',206],[6,'emissions by 82% CO₂e per',187],[7,'kilogram.',63]])en(s,524,40+i*20.3,w,12.3,600,ink)
 en('such as',524,101.5,47,11.5,600,ink);en('fishing nets.',642,101.5,76,12.3,600,ink)
 box(522,234,216,84,'#fbfafb',2)
 return a
}

// 06OC95894B。通路側を -v とする。写真で確認できる透明ケースの縁と中の素材見本。
function materialCase(m,p,d){
 m.box(p(0,.238,0),.404,.476,.405,0xf5f4ef,d)
 m.box(p(0,.482,0),.411,.012,.412,0xe2e7e7,d)
 for(const s of [-1,1]){
  // 通風板は左右の側面。
  m.box(p(.203*s,.24,0),.004,.177,.155,0xadaead,d)
  for(let i=0;i<7;i++)m.box(p(.205*s,.165+i*.025,0),.003,.005,.15,0xd6d5d4,d)
  for(let i=0;i<6;i++)m.box(p(.205*s,.24,-.063+i*.025),.003,.168,.004,0xd6d5d4,d)
  for(const t of [-1,1]){
   m.box(p(.202*t,.900,.202*s),.008,.835,.008,s*t<0?0xe8efed:0xc6d8d8,d)
   m.box(p(.204*t,.904,.205*s),.003,.837,.003,0xfafcfc,d)
  }
  m.box(p(.20*s,1.318,0),.011,.014,.405,0xe7edee,d)
  m.box(p(0,1.318,.201*s),.398,.013,.012,0xe0e5de,d)
 }
 m.box(p(.072,1.31,-.208),.019,.012,.015,0x7f8283,d)
 for(let i=0;i<3;i++)m.pipe(Array.from({length:12},(_,j)=>{
  const a=Math.PI*j/6
  return p(.072+Math.cos(a)*(i===1?.004:.009),1.29-.022*i+Math.sin(a)*.014,-.217+(i===1?Math.cos(a)*.009:0))
 }),.0019,i?0x15725d:0x8b9294,new T.Vector3(-Math.sin(d),0,Math.cos(d)),true,5)
 // 製品の接写で確認した白い容器の成形線と結束帯。
 m.box(p(-.096,.915,-.083),.151,.295,.148,0xe8e9dd,d)
 m.tube(p(-.096,1.059,-.085),p(-.096,1.094,-.085),.072,0xe5e9dc,8,.026)
 m.box(p(-.096,1.100,-.083),.043,.015,.046,0x6897b4,d)
 for(let j=0;j<4;j++){
  const w=.064-.009*j,h=.131-.01*j
  for(const s of [-1,1]){
   m.box(p(-.096,.915+h*s,-.159),2*w,.004,.005,0xd4d8c7,d)
   m.box(p(-.096+w*s,.915,-.159),.004,2*h,.005,0xd4d8c7,d)
  }
 }
 m.box(p(-.096,.925,-.165),.16,.011,.004,0x049fc3,d)
 for(const s of [-1,1])m.box(p(-.096+.079*s,.925,-.086),.004,.011,.16,0x0792be,d)
 // 網の回り込みと、背面から見える衣類の色の分布。個々の繊維の形は近似。
 for(let j=0;j<12;j++){
  const side=j>=6
  m.pipe(Array.from({length:20},(_,i)=>{
   const r=i*Math.PI/10,b=.79+.264*Math.sin(r)+.025*Math.cos(r*3+j)
   const u=.096+.046*Math.cos(r)+.043*Math.sin(r*4+j*.67)
   return side?p(u*.8-.025,b,.02+.023*(j-6)+.018*Math.cos(r*3+j)):p(u,b,-.158+.021*j+.014*Math.cos(r*3+j))
  }),.0045,[0x258d68,0x28ac8d,0x147060,0x48b598][j%4],new T.Vector3(-Math.sin(d),0,Math.cos(d)),true,5)
 }
 for(let k=0;k<2;k++)for(let j=0;j<10;j++){
  const x=k?-.094:-.088+.033*Math.cos(3*j),z=k?-.07:.088
  const h=k?.49+.024*j:.5+.06*j,e=k?.029:.071
  m.tube(p(x,h,z),p(x+.004,h+e,z),k?.091:.084,
    (k?[0xe4e6d5,0xefeedd,0xdedbc7,0xe3cabc,0xdfc2b0]:[0x49414a,0xe3dad5,0x3d3835,0xe26648,0xfaeee9,0xc19070,0x66a665,0xe9e5d3,0x989b95,0xefeeee])[j%(k?5:10)],9,k?.087:.077)
 }
 for(let j=0;j<8;j++){
  const u=.108*Math.sin(j*2.36),w=.128*Math.cos(j*2.36),y=1.086+(j%3)*.044
  m.tube(p(u,y,w),p(u*.88,y+.108,w*.85),.061,j%2?0xf2f1ed:0xe2e2dc,7,.047)
 }
}
export function playgroundPrints(scene,light,frame,m,foot,block,mobile){
 const pieces=[]
 function place(name,p,angle,w,h,paint,near=7){
  const tex=new T.Texture()
  tex.anisotropy=mobile?4:8
  const face=new T.Mesh(new T.PlaneGeometry(w,h),light.material(10,tex,[1,1,1]))
  face.material.side=T.FrontSide
  face.name='光の広場・あそび場・'+name
  face.rotation.y=angle
  face.position.copy(p)
  face.visible=false
  scene.add(face)
  const update=rangePrint(tex,face,q=>paint(q,mobile),near,near*1.58)
  pieces.push([p,update])
 }
 for(const [x,z,d] of [[271.355,-30.321,.43],[289.07,-27.26,.43]]){
  const p=frame(x,z,d)
  for(const s of [-1,1]){
   const a=s*.481,end=p(a,1.618,0)
   m.tube(foot(end),end,.049,0x606363,14)
   m.tube(end,p(a,1.626,0),.05,0x808486,14,.047)
   block(end,.233)
   for(const y of [.539,.958,1.402])m.box(p(.426*s,y,0),.068,.032,.044,0x4a5150,d)
  }
  m.tube(p(-.443,1.536,0),p(.443,1.536,0),.015,0x858f92,10)
  m.box(p(0,1.008,0),.839,1.022,.032,0xf7f6f2,d)
  for(const s of [-1,1]){
   m.box(p(.146*s,1.507,0),.017,.055,.045,0x888c8a,d)
   for(const [u,h]of [[.146,1.481],[.389,1.396],[.389,.959],[.389,.534]]){
    m.tube(p(u*s,h,-.024),p(u*s,h,.024),.014,0x343837,10)
    for(const t of [-1,1])m.tube(p(u*s,h,.024*t),p(u*s,h,.027*t),.011,0x838888,8,.009)
   }
  }
  if(x<275){
   place('地球を、持続可能なあそび場に',p(0,1.008,-.018),Math.PI-d,.837,1.020,earthAtPlay)
   place('ボーネルンド',p(0,1.008,.018),-d,.837,1.020,behindEarth)
  }else{
   place('みんなで遊ぼう',p(0,1.008,-.018),Math.PI-d,.837,1.020,playTogether)
   place('遊具のご案内',p(0,1.008,.018),-d,.837,1.020,behindBlue,3.5)
  }
 }
 const d=.43,p=frame(273.024,-29.552,d)
 materialCase(m,p,d)
 place('素材の説明',p(0,1.167,-.224),Math.PI-d,.264,.121,materialCard,3.45)
 return camera=>{
  for(const [p,update]of pieces){
   const r=(p.x-camera.x)**2+(p.z-camera.z)**2+(p.y-camera.y)**2
   update(r,r<(mobile?45:72)**2)
  }
 }
}
