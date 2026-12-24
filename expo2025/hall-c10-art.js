// C10 モナコ館の掲示・画面・壁画の図版。会期中の映像と写真で読めた文だけを文字で描き直す。
// 読めない行は文字を作らず、行の位置を示す細い線にする。上映と壁画は独自の線画で、原画や実写は使わない。
import * as T from './lib/three.module.min.js'

const SANS='"Avenir Next","Montserrat","Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
const JP='"Hiragino Sans","Noto Sans JP","Yu Gothic","Meiryo",sans-serif'
const BRUSH='"HGGyoshotai","HG行書体","YuKyokasho","Klee One","Hiragino Mincho ProN","Yu Mincho",serif'
const pi=Math.PI
const random=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}

// 図版の置き場所。左上原点の画素で、2048角を基準にする。
export const cells={
 haiku0:[0,0,200,376],haiku1:[200,0,200,376],haiku2:[400,0,200,376],haiku3:[600,0,200,376],
 haiku4:[800,0,200,376],haiku5:[1000,0,200,376],haiku6:[1200,0,200,376],haiku7:[1400,0,200,376],
 captions:[1608,0,432,372],
 guide:[0,380,330,830],partners:[340,380,560,810],
 reel0:[910,380,460,188],reel1:[1376,380,460,188],reel2:[910,572,460,188],reel3:[1376,572,460,188],
 reel4:[910,764,460,188],reel5:[1376,764,460,188],reel6:[910,956,460,188],
 words0:[1848,380,56,560],words1:[1912,380,56,560],
 poster:[1376,956,300,250],scope:[1684,956,250,250],
 port0:[0,1215,330,330],port1:[335,1215,330,330],port2:[670,1215,330,330],port3:[1005,1215,330,330],port4:[1340,1215,330,330],port5:[1675,1215,330,330],
 title:[0,1550,900,145],film:[0,1700,600,338],leaflet:[606,1700,294,338],
 noteJ:[910,1550,330,490],noteE:[1250,1550,330,490],
 exit:[1590,1550,220,110],wait:[1820,1550,220,110],noentry:[1590,1670,300,200],paper:[1900,1670,140,200],
 visit:[1590,1880,220,160],scan:[1820,1880,200,160]
}
export const plates={ground:[0,0,1000,1840],upper:[1024,0,1000,1840],mural:[0,1850,2048,190]}
const rect=([x,y,w,h],size,inset=1.5)=>[(x+inset)/size,1-(y+h-inset)/size,(x+w-inset)/size,1-(y+inset)/size]
export const uv=name=>rect(cells[name],2048)
// 大きな館名板は別の画布に置く。横位置へ2を足した値で材質側が見分ける。
export const plate=name=>{const r=rect(plates[name],2048);return [r[0]+2,r[1],r[2]+2,r[3]]}
// 硝子に刷った絵。上段と下段で円筒を二つに分ける。
export const film=row=>[.0005,row?.002:.502,.9995,row?.498:.998]

function kit(g){
 const font=(size,weight=400,family=SANS)=>{g.font=`${weight} ${size}px ${family}`}
 const type=(s,x,y,size,color='#fff',weight=400,align='left',family=SANS)=>{font(size,weight,family);g.fillStyle=color;g.textAlign=align;g.fillText(s,x,y)}
 // 字間を指定した一行。
 const spaced=(s,x,y,size,gap,color,weight=400,family=SANS)=>{font(size,weight,family);g.fillStyle=color;g.textAlign='left';for(const c of s){g.fillText(c,x,y);x+=g.measureText(c).width+gap}return x}
 function para(s,x,y,width,size,lead,color='#fff',weight=400,family=SANS){
  font(size,weight,family);g.fillStyle=color;g.textAlign='left'
  const words=/[ぁ-んァ-ヶ一-龠]/.test(s)?[...s]:s.split(/(?<= )/)
  let line=''
  for(const w of words){
   if(line&&g.measureText(line+w.trimEnd()).width>width&&!/^[、。，．」』）]$/.test(w)){g.fillText(line.trimEnd(),x,y);y+=lead;line=''}
   line+=w
  }
  if(line){g.fillText(line.trimEnd(),x,y);y+=lead}
  return y
 }
 // 判読できない文の行の位置。
 function rows(x,y,widths,lead,color,weight=1.4){
  g.strokeStyle=color;g.lineWidth=weight
  for(const w of widths){g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.stroke();y+=lead}
  return y
 }
 const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const ring=(x,y,r,c,w=1.5,a=0,b=2*pi)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
 const line=(p,c,w=1.5,close=false)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));if(close)g.closePath();g.stroke()}
 const blob=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath();g.fill()}
 const grade=(x0,y0,x1,y1,stops)=>{const k=g.createLinearGradient(x0,y0,x1,y1);for(const [t,c] of stops)k.addColorStop(t,c);return k}
 return {font,type,spaced,para,rows,fill,ring,dot,line,blob,grade}
}
function region(g,[x,y,w,h],draw){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.textBaseline='alphabetic';draw(w,h);g.restore()}

// 半円を重ねた波紋。館名板の下と階案内に共通する図柄。
function ripples(g,k,cx,cy,r,n,color,w,a=0,b=2*pi){for(let i=1;i<=n;i++)k.ring(cx,cy,r*i/n,color,w,a,b)}

function boards(g){
 const k=kit(g)
 const white='#f3f6fa'
 function base(w,h){
  g.fillStyle=k.grade(0,0,w*.3,h,[[0,'#2768a8'],[.62,'#1c548f'],[1,'#123c6d']]);g.fillRect(0,0,w,h)
  for(const [cx,cy,r,n] of [[270,1790,300,9],[640,1760,330,10],[850,1810,190,6]]){
   g.save();g.beginPath();g.rect(0,1400,w,h);g.clip()
   ripples(g,k,cx,cy,r,n,'rgba(230,241,250,.52)',2.2,pi,2*pi);g.restore()
  }
  for(const [x,y] of [[48,44],[w-48,44],[48,h-44],[w-48,h-44]]){k.dot(x,y,17,'#7f8c97');k.dot(x-2,y-3,12,'#d9dee1');k.ring(x,y,16,'#5d6972',2)}
 }
 function head(){
  k.spaced('モナコ',62,150,58,7,white,300,JP);k.spaced('パビリオン',62,222,58,7,white,300,JP)
  k.spaced('自然の奇跡を守る',64,280,29,4,white,700,JP)
  k.spaced('MONACO',470,150,72,8,white,300);k.spaced('PAVILION',470,224,72,8,white,300)
  k.spaced('TAKE CARE OF WONDER',473,280,29,3.2,white,700)
 }
 region(g,plates.ground,(w,h)=>{
  base(w,h);head()
  // 和文は長文のため、映像から確実に読める見出しだけを文字にする。
  const pale='rgba(235,242,250,.62)'
  let y=k.rows(64,348,[350,346,352,349,170],21,pale)
  y=k.rows(64,y+16,[351,347,350,352,346,349,351,240],21,pale)
  y=k.rows(64,y+16,[349,352,346,351,349,347,120],21,pale)
  y=k.rows(64,y+16,[350,347,352,349,346,290],21,pale)
  k.spaced('感覚体験',64,y+34,20,3,white,700,JP);k.spaced('自然の奇跡を守る',164,y+34,20,2,white,400,JP)
  y=k.rows(64,y+68,[351,348,352,346,350,347,180],21,pale)
  y=k.rows(64,y+16,[349,352,347,351,205],21,pale)
  // 二次元コードは読み取り先を持たせず、枠と三隅の目印だけを描く。
  k.fill('#eef3f8',66,y+24,112,112);for(const [a,b] of [[74,32],[136,32],[74,94]]){k.fill('#1d4f86',a,y+b,34,34);k.fill('#eef3f8',a+6,y+b+6,22,22);k.fill('#1d4f86',a+11,y+b+11,12,12)}
  const p=[
   "The Principality of Monaco's participation at Expo 2025 Osaka is structured around a noble, universal yet highly individual claim: TAKE CARE OF WONDER.",
   '"Take care of wonder" means taking care of nature, that same nature in which we are immersed and of which we are an intimate part. At the same time, "Take care of wonder" also means taking care of the sense of wonder that nature engenders in every one of us. As a human family, we can only take care of what we value, what we fall in love with. It is only when we kindle this spark that we can take responsibility for caring.',
   "Awareness of our responsibility to protect the earth's ecosystem has always guided the activities of the Principality of Monaco. It is an awareness that has its origins in the figure of Prince Albert I of Monaco and his deep love of nature. The Prince Explorer was the first, at the end of the 19th century, to realise the importance of studying the oceans, establishing the discipline of oceanographic science.",
   'Its history, together with a willingness to invest in understanding the complex relationship between human development and environmental protection, has made the Principality of Monaco the benchmark for the international community on the issues of ocean care, marine fauna, land and sustainable development. This commitment begins with safeguarding the beauty of the Monegasque territory and the quality of life of its citizens.',
   "The design of the Principality of Monaco Pavilion at Osaka is a physical representation of the beauty of the territory and its international vocation for environmental protection. It is a space in which to nurture one's perception and rediscover that sense of awe for life on this wonderful but fragile planet of which we are an integral part and not simply spectators. TAKE CARE OF WONDER."]
  y=348;for(const s of p)y=k.para(s,473,y,470,17.4,22.5,white,500)+11
  y+=16;const e=k.spaced('TAKE CARE OF WONDER',473,y,18,.8,white,700);k.spaced('SENSORY EXPERIENCE',e+10,y,18,.4,white,300);y+=32
  for(const s of ['The installation describes the relationship between the wonder of nature and our own sense of wonder.',
   'We all tend to interact with what surrounds us through the sense that we usually consider "primary": sight; only then do we activate hearing or taste and, ultimately, touch. In this room you are taken on a journey that reverses this progression: you start with touch, the most powerful and engaging of the senses, and only then do you use sight and hearing to lose yourself as you move through the installation.',
   'You will be accompanied on this journey by Japanese haiku verses, in which the poet, in just a few words, removes the veil of everyday life, revealing the light of wonder and beauty that surrounds us.'])y=k.para(s,473,y,470,17.4,22.5,white,500)+9
 })
 region(g,plates.upper,(w,h)=>{
  base(w,h);head()
  k.spaced('ディスカバー・モナコ',64,372,34,1.5,white,300,JP);k.spaced('DISCOVER MONACO',490,372,36,1,white,300)
  let y=k.para('「ディスカバー・モナコ」は、モナコの魅力を伝えるインタラクティブな体験です。この没入型デジタル体験では、モナコの中心部に足を踏み入れ、美しい街並みや自然の中を歩いているような気分になれます。',64,420,384,17,26,white,500,JP)
  k.para('ご自分をスキャンしてアバターを作成し、モナコの街を散策する擬似体験をお楽しみください。パノラマビューで実際の街並みが細部まで忠実に再現され、モナコの観光名所や自然の美しさを現地にいるような感覚で楽しみ、その魅力を存分に感じることができます。',64,y+18,384,17,26,white,500,JP)
  y=k.para('"Discover Monaco" is an interactive experience that illustrates the beauty of the Monegasque territory. This immersive digital journey gives you the feeling of entering the very heart of the Principality and visiting its most beautiful corners and hideaways.',490,420,455,17.5,23,white,500)
  k.para('After the process of scanning, and creating your own avatar, you will enjoy the experience of finding yourself in the streets of Monaco. Each corner of this hyper-realistic digital universe has been meticulously crafted to offer you an exceptional adventure through iconic locations and natural beauty, allowing you to feel the essence of this extraordinary place.',490,y+18,455,17.5,23,white,500)
  const gold='#e6cf9c'
  // 三つの手順の図記号。人とコード、双眼の観測器、モナコの輪郭。
  k.fill(gold,150,850,112,112);k.dot(206,890,17,'#1b5590');g.fillStyle='#1b5590';g.beginPath();g.ellipse(206,938,33,22,0,pi,2*pi);g.fill()
  for(const [a,b] of [[138,838],[252,838],[138,952],[252,952]]){k.fill(gold,a,b,22,22);k.fill('#1b5590',a+6,b+6,10,10)}
  g.strokeStyle=gold;g.lineWidth=13;g.beginPath();g.roundRect(438,838,112,128,24);g.stroke();g.lineWidth=7;g.beginPath();g.roundRect(461,875,66,52,14);g.stroke();k.dot(480,900,8,gold);k.dot(508,900,8,gold)
  k.blob([[823,832],[846,826],[850,858],[838,880],[834,905],[813,920],[806,944],[790,951],[783,976],[757,984],[744,968],[760,945],[751,930],[770,912],[784,884],[806,866]],gold)
  for(const [x,n,j,jn,e,en] of [
   [206,'1','QRコードをスキャンする','説明に従ってご自分のアバターを作成します。','SCAN THE QR CODE','Follow the instructions to create your avatar'],
   [494,'2','双眼鏡に移動する','QRコードをスキャンしてアバターを読み込みます。','GO TO THE BINOCULARS','Scan the QR code to load your avatar'],
   [782,'3','散策を始める','','START YOUR JOURNEY','Look through the binoculars and use the pointer to navigate. Focus for five seconds to select a location and your avatar will be transported there instantly']]){
   k.type(n,x,1080,62,gold,300,'center')
   const block=(s,y,size,lead,weight,family=SANS)=>{
    k.font(size,weight,family);g.fillStyle=white;g.textAlign='center'
    const words=/[ぁ-ん]/.test(s)?[...s]:s.split(/(?<= )/);let l=''
    for(const q of words){if(l&&g.measureText(l+q).width>232){g.fillText(l.trim(),x,y);y+=lead;l=''}l+=q}
    if(l){g.fillText(l.trim(),x,y);y+=lead}return y
   }
   let y=block(j,1130,16,23,700,JP);y=jn?block(jn,y+2,14.5,21,400,JP):y+44;y=block(e,Math.max(y+14,1218),16,20,700);block(en,y+2,14.5,18.5,400)
  }
 })
 // 階段外壁の青い水彩調の掲示。文は映像から読めないため絵だけを描く。
 region(g,plates.mural,(w,h)=>{
  k.fill('#eef3f4',0,0,w,h);const r=random(71)
  g.globalAlpha=.09
  for(let i=0;i<230;i++){const x=r()*w,y=h*(.35+.55*r());g.fillStyle=['#2b77a8','#3c97b9','#17507f','#66b4c4'][r()*4|0];g.beginPath();g.ellipse(x,y,50+r()*150,12+r()*42,r()*.5-.25,0,2*pi);g.fill()}
  g.globalAlpha=1
 })
}

function signs(g){
 const k=kit(g)
 // 溝の画面の脇に立つ俳句の金属板。映像で全句を確かめられたのは三枚。
 const verse=[
  {j:['清滝や','波に塵なき','夏の月'],e:['Clear waterfall','In the waves no speck','The summer moon'],n:''},
  {j:['春の海','ひねもすのたり','のたりかな']},
  {j:['赤き日の','海に落込む','暑さかな']},
  {},{},{},{},{}]
 verse.forEach((v,i)=>region(g,cells['haiku'+i],(w,h)=>{
  g.fillStyle=k.grade(0,0,w,h,[[0,'#a9a396'],[.45,'#b9b3a6'],[1,'#918c81']]);g.fillRect(0,0,w,h)
  const r=random(900+i);g.globalAlpha=.05
  for(let q=0;q<160;q++){g.fillStyle=r()<.5?'#fff':'#4d4a44';g.beginPath();g.ellipse(r()*w,r()*h,12+r()*42,2+r()*22,r()*3,0,2*pi);g.fill()}
  g.globalAlpha=1
  const cols=[[140,52],[94,96],[53,166]]
  if(v.j)v.j.forEach((s,c)=>{const [x,y]=cols[c];[...s].forEach((q,n)=>{const z=y+n*(s.length>6?20:22.5);k.type(q,x+1,z+1.3,20,'rgba(62,59,52,.75)',400,'center',BRUSH);k.type(q,x,z,20,'#f4f1e8',400,'center',BRUSH)})})
  // 未判読の句は、刻字の位置だけを細い縦の溝で残す。
  else cols.forEach(([x,y],c)=>k.line([[x,y-12],[x,y+[78,112,82][c]]],'rgba(238,234,222,.42)',1.3))
  if(v.e)v.e.forEach((s,q)=>k.type(s,26,284+q*12.5,9.6,'#f1eee5',500))
  else k.rows(26,281,[62,70,56],12.5,'rgba(241,238,229,.7)',1.2)
  k.rows(110,331,[62],12,'rgba(241,238,229,.7)',1.2)
 }))
 // 縦窓の映像に重なる題字。三面を一枚にまとめ、発光面の材質が読み出す。
 region(g,cells.captions,(w,h)=>{
  k.fill('#000',0,0,w,h)
  const c=w/3
  const letters=(s,x,y,size,gap,family=SANS)=>[...s].forEach((q,i)=>{if(q!==' ')k.type(q,x,y+i*gap,size,'#fff',600,'center',family)})
  letters('TAKE CARE',c*.5,62,34,34);letters('自然の奇跡を守る',c*1.5,72,34,37,JP);letters('OF WONDER',c*2.5,62,34,34)
 })
 region(g,cells.guide,(w,h)=>{
  const ink='#23262a',red='#b5222c'
  k.fill('#e9eae7',0,0,w,h)
  g.strokeStyle=ink;g.lineWidth=2.4
  k.ring(165,150,142,ink,2.4)
  g.save();g.beginPath();g.arc(165,150,142,0,2*pi);g.clip();ripples(g,k,165,8,140,8,ink,1.9);g.restore()
  // 下の長円。上端は波紋の円と重なる。
  g.strokeStyle=ink;g.lineWidth=2.4;g.beginPath();g.moveTo(23,360);g.arc(165,335,142,pi,2*pi);g.lineTo(307,680);g.arc(165,680,142,0,pi);g.closePath();g.stroke()
  k.ring(165,268,114,ink,2)
  k.type('1',165,322,150,red,500,'center','"Avenir Next Condensed","Arial Narrow",'+SANS)
  const cut=[384,460,568,664,772];for(const y of cut){const e=y>680?Math.sqrt(Math.max(0,142*142-(y-680)**2)):142;k.line([[165-e,y],[165+e,y]],ink,2)}
  const big='"Avenir Next Condensed","Arial Narrow",'+SANS
  for(const [n,y,c] of [['4',438,ink],['3',536,ink],['2',640,ink],['1',740,red]])k.type(n,58,y,58,c,600,'center',big)
  const l=(s,y,z,wt,c=ink,f=SANS)=>k.type(s,88,y,z,c,wt,'left',f)
  l('展望ラウンジ',414,16,400,ink,JP);l('BELVEDERE',439,17,700)
  l('ワインバー',482,14,400,ink,JP);l('オテル・ド・パリ・モンテカルロ',500,12,400,ink,JP);l('WINE CELLAR',527,16,700);k.type("LES CAVES DE L'HÔTEL DE PARIS MONTE-CARLO",88,545,7.4,ink,600)
  l('ディスカバー・モナコ',591,14.5,400,ink,JP);l('体験型展示',609,12.5,400,ink,JP);l('DISCOVER MONACO',634,16.5,700);l('EXPERIENCE',650,8.6,600)
  l('自然の奇跡を守る',689,14.5,500,red,JP);l('体験型展示',707,12.5,500,red,JP);l('TAKE CARE OF WONDER',732,15.2,700,red);l('EXPERIENCE',748,8.6,600,red)
  // 杯と瓶、眺望の放射の小さな図記号。
  k.line([[272,474],[290,474],[281,488],[272,474]],ink,2);k.line([[281,488],[281,500],[274,500],[288,500]],ink,2);k.line([[277,520],[277,508],[279,503],[284,503],[286,508],[286,528],[277,528],[277,520]],ink,2)
  for(let i=0;i<7;i++){const a=-.9+i*.3;k.line([[262+9*Math.cos(a),424+9*Math.sin(a)],[262+22*Math.cos(a),424+22*Math.sin(a)]],ink,2)}
 })
 region(g,cells.partners,(w,h)=>{
  const ink='#30343a',red='#b8323c'
  k.fill('#dfe5ea',0,0,w,h)
  k.type('PARTNERS & DESIGN TEAM',150,48,15,ink,600);k.type('協賛 & デザインチーム',360,48,13,ink,500,'left',JP)
  // 公国政府の冠と菱形の盾。
  k.blob([[150,92],[158,112],[168,90],[178,112],[187,92],[187,124],[150,124]],red);k.dot(150,89,4,red);k.dot(168,86,4,red);k.dot(187,89,4,red)
  for(let y=0;y<4;y++)for(let x=0;x<3;x++)if((x+y)%2)k.fill(red,151+x*12,130+y*10,12,10);k.line([[150,129],[188,129],[188,156],[169,172],[150,156]],red,2,true)
  k.type('Gouvernement Princier',204,128,24,red,500,'left','"Didot","Bodoni 72",Georgia,serif');k.type('PRINCIPAUTÉ DE MONACO',205,153,13.5,red,500)
  const mid=(s,x,y,z,wt=600,c=ink,f=SANS)=>k.type(s,x,y,z,c,wt,'center',f)
  const thin='rgba(60,65,72,.55)'
  k.line([[60,190],[500,190]],thin,1)
  mid('CMB',88,264,40,700);mid('MONACO',88,282,9,600)
  k.fill(red,185,214,50,58);k.fill('#dfe5ea',189,230,42,7);mid('SMEG',210,259,13,800,'#fff');mid('smeg.energy',210,290,13,700)
  k.ring(332,240,27,thin,1.6);k.line([[318,252],[318,236],[332,222],[346,236],[346,252]],thin,1.4);mid('LES CAVES 1874',332,282,9,600);mid('HÔTEL DE PARIS',332,294,8,500)
  mid('MONTE-CARLO',462,246,21,700);mid('SOCIÉTÉ DES BAINS DE MER',462,263,9,600)
  mid('think.green',78,384,18,500);k.ring(182,372,30,ink,2.2);mid('Chelini',182,378,17,400,ink,'"Didot",Georgia,serif');mid('Somodif',270,384,19,500);mid('CAFFÈ',368,362,13,600);mid('COSTADORO',368,381,17,700);mid('TORINO',368,394,8,500)
  k.line([[462,346],[462,384],[472,384],[472,356],[480,340],[480,384]],ink,1.6);mid('EXCLUSIVE BRANDS',474,400,8.6,600);mid('TORINO',474,411,8.6,600)
  k.ring(78,494,28,red,2);k.ring(78,494,21,red,1.2);mid('MCB',78,500,15,800,red);mid('CHAMPAGNE',182,476,8,500);mid('V',182,510,34,300,ink,'"Didot",Georgia,serif');mid('LES CINQ FILLES',182,526,8,500)
  for(const [a,b] of [[288,466],[302,474],[296,488],[310,494],[290,500]])k.dot(a,b,8,red);k.type('MONACO',322,486,13.5,red,700);k.type('ECONOMIC BOARD',322,500,8.2,red,700);mid('SOGEDA',472,492,20,500,ink,'"Didot",Georgia,serif');mid('MONACO',472,507,8,500)
  k.line([[40,566],[520,566]],thin,1.2)
  // 罫線より下は小さく、読めた名だけを文字にする。
  k.rows(44,612,[70],10,ink,5);k.blob([[182,588],[200,574],[218,588],[210,612],[190,612]],'#4d8c86');mid('Julien Rossignol',262,612,10.5,500,ink,'Georgia,serif');k.dot(334,602,10,'#c9a24f');k.ring(366,602,12,thin,1.5)
  k.line([[398,616],[398,586],[412,586],[412,616]],ink,4);k.line([[420,616],[420,586],[436,586],[436,616]],ink,4);k.line([[470,618],[482,586],[494,618]],ink,2.4)
  k.line([[40,660],[520,660]],thin,1)
  for(const x of [70,176,282,388,474])k.rows(x-28,690,[56,44,50],11,'rgba(50,55,62,.6)',1.2)
  k.rows(210,742,[60],10,'rgba(50,55,62,.6)',1.2)
 })
 reels(g,k)
 // 光る管に入る縦書きの語。読めた二本だけ。欧文は横倒し、和文は縦に並ぶ。
 ;[['words0',[['CREATIVITY',40,0],['エコ・ツーリズム',196,1]]],['words1',[['VISION',40,0],['LEGACY',190,0],['機会',318,1],['レガシー',402,1]]]].forEach(([name,list])=>region(g,cells[name],(w,h)=>{
  k.fill('#c3d6de',0,0,w,h)
  for(const [s,y,jp] of list){if(jp)[...s].forEach((q,i)=>{if(q==='ー')k.line([[w/2,y+i*23-17],[w/2,y+i*23+1]],'#3b4a52',2);else k.type(q,w/2,y+i*23,20,'#3b4a52',500,'center',JP)});else{g.save();g.translate(w/2+8,y+122);g.rotate(-pi/2);k.spaced(s,0,0,22,1.5,'#3b4a52',500);g.restore()}}
 }))
 region(g,cells.poster,(w,h)=>{
  k.fill('#f1f3f2',0,0,w,h);const r=random(33);g.globalAlpha=.16
  for(let i=0;i<120;i++){g.fillStyle=['#1f6ea6','#59a9c6','#164b7c'][r()*3|0];g.beginPath();g.ellipse(r()*w,h*(.32+.5*r()),20+r()*42,8+r()*26,r()*3,0,2*pi);g.fill()}
  g.globalAlpha=1;k.rows(26,38,[190,146],18,'rgba(35,76,119,.75)',2);k.rows(26,h-34,[248,220],13,'rgba(35,76,119,.6)',1.3)
 })
 region(g,cells.scope,(w,h)=>harbour(g,k,w,h))
 ports(g,k)
 region(g,cells.title,(w,h)=>{
  // 紺の壁へ直接載る題字。地は前室の壁と同じ明るさにそろえ、薄い波紋を敷く。
  k.fill('#0b1322',0,0,w,h);for(const [x,y,q] of [[120,150,190],[560,10,240],[860,140,170]])ripples(g,k,x,y,q,8,'#142a44',1.6)
k.spaced('海を守る',26,25,18,3,'#eceed4',700,JP);k.spaced('海を知り、愛し、保護する',25,65,34,3,'#aab58f',400,JP)
  k.spaced('TAKE CARE OF OUR OCEAN',26,91,17,1,'#eceed4',700);k.spaced('KNOW IT, LOVE IT, PROTECT IT',25,130,37,1.6,'#aab58f',400)
 })
 region(g,cells.film,(w,h)=>{
  // 大型画面。国際会議の記録映像は人物を写さず、式典の壇と客席の配置だけを描く。
  g.fillStyle=k.grade(0,0,0,h,[[0,'#d6d0c5'],[.6,'#b6ab9b'],[1,'#7a7069']]);g.fillRect(0,0,w,h)
  for(let i=0;i<6;i++){k.fill('#c7beb0',16+i*100,18,72,196);k.fill('#a59b8d',26+i*100,34,52,180);k.fill('#5c6670',32+i*100,42,40,150)}
  for(let i=0;i<5;i++)k.fill(['#968a7d','#a69a8c','#8d8175','#b0a495','#84796e'][i],0,214+i*17,w,17)
  k.fill('rgba(20,58,112,.93)',0,254,418,50);k.type('同会議は、「モナコオーシャンウィーク」の一環として毎年開催されています。',12,274,11.6,'#fff',500,'left',JP);k.type('The initiative takes place annually during the Monaco Ocean Week global event.',12,293,10.8,'#fff',400)
 })
 region(g,cells.leaflet,(w,h)=>{k.fill('#ccd4d3',0,0,w,h);k.fill('#1b5e8d',0,0,w,76);k.type('MONACO',w/2,50,34,'#fff',500,'center');ripples(g,k,w/2,h+20,190,9,'#23699b',2,pi,2*pi)})
 for(const [name,head,widths] of [
  ['noteJ'],
  ['noteE',[['INSPIRING OCEAN','AWARENESS IN CHILDREN',58,88],['GIVING A VOICE','TO THE OCEAN',282,312]],[272,262,276,258,270,266,150]]])
  region(g,cells[name],(w,h)=>{
   k.fill('#1b2220',0,0,w,h);k.line([[8,8],[w-8,8],[w-8,h-8],[8,h-8]],'#59635b',2,true)
   for(const [x,y] of [[22,22],[w-22,22],[22,h-22],[w-22,h-22]])k.dot(x,y,7,'#8d948d')
   const c='#dfe0b9',f=SANS,z=20
   // 和文は見出し二つが一行ずつ。本文は読めないので、段落ごとの行数と長さだけを線で示す。
   if(!head){
    const line=(y,l)=>k.rows(38,y,l,10.2,'rgba(223,224,185,.8)',2.6)
    k.type('子どもたちの心に海を',38,52,18,c,700,'left',JP);k.type('海の声に耳を傾けて',38,268,18,c,700,'left',JP)
    line(70,[250,106]);line(100,[250,250,24]);line(140,[250,250,58]);line(180,[250,250,126])
    line(286,[224]);line(306,[250,250,250,250,52]);line(366,[250,250,250,180]);line(416,[250,250,190]);return
   }
   for(const [a,b,y,q] of head){k.type(a,28,y,z,c,700,'left',f);k.type(b,28,q,z,c,700,'left',f)}
   k.rows(28,122,widths,18,'rgba(223,224,185,.72)',1.5);k.rows(28,344,widths.slice().reverse(),18,'rgba(223,224,185,.72)',1.5)
  })
 region(g,cells.exit,(w,h)=>{
  k.fill('#0c8f4d',0,0,w,h);k.fill('#f3faf4',116,10,92,90)
  // 避難口の走る人と戸口。
  k.line([[186,18],[186,92],[126,92]],'#0c8f4d',7);k.dot(158,30,8,'#0c8f4d');k.line([[156,42],[148,62],[160,72],[156,90]],'#0c8f4d',8);k.line([[148,62],[136,74],[124,72]],'#0c8f4d',7);k.line([[136,52],[154,46],[168,58]],'#0c8f4d',6)
  k.line([[92,55],[30,55]],'#f3faf4',12);k.blob([[16,55],[46,32],[46,78]],'#f3faf4')
 })
 region(g,cells.wait,(w,h)=>{k.fill('#f5f5f1',0,0,w,h);k.line([[4,4],[w-4,4],[w-4,h-4],[4,h-4]],'#274f7e',3,true);k.type('2階VR体験',w/2,34,20,'#1e2b3a',700,'center',JP);k.type('待ち時間',62,62,17,'#1e2b3a',500,'center',JP);k.type('Wait time',62,84,14,'#1e2b3a',500,'center');k.type('30分',158,82,40,'#b5262f',700,'center',JP)})
 region(g,cells.noentry,(w,h)=>{k.fill('#17191a',0,0,w,h);k.fill('#8d3f8c',9,9,w-18,h-18);k.type('再入場不可',w/2,68,42,'#fff',800,'center',JP);k.type('EXIT ONLY',w/2,122,38,'#fff',800,'center');k.type('NO RE-ENTRY',w/2,166,33,'#fff',800,'center')})
 region(g,cells.paper,(w,h)=>{k.fill('#f4f4ef',0,0,w,h);k.type('出口',w/2,72,42,'#1d2428',700,'center',JP);k.type('EXIT',w/2,116,36,'#1d2428',700,'center');k.line([[28,154],[104,154]],'#168a52',11);k.blob([[116,154],[90,134],[90,174]],'#168a52')})
 region(g,cells.visit,(w,h)=>{k.fill('#f3f3ee',0,0,w,h);k.type('ご見学は',w/2,42,20,'#22282c',700,'center',JP);k.type('引き続き行われます',w/2,68,20,'#22282c',700,'center',JP);k.type('The Visit',w/2,106,24,'#22282c',600,'center');k.type('Continues',w/2,134,24,'#22282c',600,'center')})
 region(g,cells.scan,(w,h)=>{k.fill('#f3f4f1',0,0,w,h);k.type('SCAN ME',w/2,36,26,'#1e4f86',700,'center');k.fill('#1e4f86',58,50,86,86);k.fill('#f3f4f1',66,58,70,70);for(const [a,b] of [[70,62],[110,62],[70,102]])k.fill('#1e4f86',a,b,22,22)})
}

// 手前の溝に並ぶ七つの画面。映像で見えた題材ごとに独自の絵を描く。
function reels(g,k){
 const black=(w,h)=>{g.fillStyle=k.grade(0,0,w,h,[[0,'#06070b'],[.55,'#020306'],[1,'#070a11']]);g.fillRect(0,0,w,h)}
 const draw=(i,f)=>region(g,cells['reel'+i],(w,h)=>{black(w,h);f(w,h,random(410+i))})
 const petal=(x,y,s,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s*.72);g.fillStyle=c;g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(-.7,-1.1,.7,-1,1,-.1);g.bezierCurveTo(.8,.85,-.6,1,-1,0);g.fill();g.restore()}
 // 青く光る幹と桃紫の花。
 draw(0,(w,h,r)=>{
  const grow=(x,y,a,l,t)=>{const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l;g.lineCap='round';k.line([[x,y],[u,v]],'rgba(14,96,255,.5)',t*2.6);k.line([[x,y],[u,v]],t>1.6?'#4fc4ff':'#9fe3ff',t);if(l>9){grow(u,v,a-.24-.4*r(),l*.76,t*.68);grow(u,v,a+.2+.45*r(),l*.74,t*.66)}}
  for(let i=0;i<5;i++)k.line([[212+i*9,h],[205+i*13+8*r(),h-34],[226+i*2,h-66]],'#36a8ff',2.6)
  grow(231,h-58,-1.72,36,7);grow(231,h-62,-1.2,34,6)
  for(let i=0;i<520;i++){const a=r()*2*pi,q=.35+.65*Math.sqrt(r()),x=232+Math.cos(a)*190*q,y=66+Math.sin(a)*70*q;k.dot(x,y,.8+r()*2.1,r()<.7?'rgba(222,122,226,.88)':'rgba(255,198,244,.9)')}
  for(let i=0;i<60;i++)k.dot(r()*w,h*.5+r()*h*.5,.8+r(),'rgba(210,110,220,.75)')
 })
 // 水色の網目。
 draw(1,(w,h,r)=>{
  // 不揃いな六角の目を、隣と頂点を共有しながらつなぐ。中央ほど明るい。
  const at=(i,j)=>{const q=random(i*131+j*977+7);return [230+(i-8)*21+(j%2)*10.5+9*(q()-.5),94+(j-5)*17+8*(q()-.5)]}
  for(let j=0;j<11;j++)for(let i=0;i<17;i++){
   const a=at(i,j),links=(i+j)%3===0?[[i+1,j]]:[[i,j+1]];if((i+j*2)%3!==1)links.push([i+(j%2),j+1])
   for(const [u,v] of links){const b=at(u,v),m=[(a[0]+b[0])/2+4*(r()-.5),(a[1]+b[1])/2+4*(r()-.5)],d=Math.hypot((m[0]-230)/178,(m[1]-94)/82),e=Math.max(0,1.12-d);if(e<.05)continue
    k.line([a,m,b],`rgba(10,120,160,${(.5*e).toFixed(2)})`,7);k.line([a,m,b],`rgba(40,205,214,${Math.min(1,e*1.1).toFixed(2)})`,2.6);k.line([a,m,b],`rgba(190,250,246,${(.7*e).toFixed(2)})`,.9)}
  }
  for(let i=0;i<46;i++)k.dot(230+(r()-.5)*430,94+(r()-.5)*180,.6+r(),'rgba(60,150,220,.6)')
 })
 // 桃色の花と垂直に落ちる青い光。
 draw(2,(w,h,r)=>{
  for(let i=0;i<46;i++){const x=w*(.13+.76*r())+(r()<.6?24*(r()-.5):0),v=r();k.line([[x,0],[x,h*(.5+.5*r())]],v<.5?'rgba(25,92,255,.7)':v<.82?'rgba(44,196,235,.72)':'rgba(170,40,190,.6)',.8+2.6*r()*r())}
  for(const [x,y,s] of [[98,136,20],[196,118,34],[322,138,22],[392,150,15]]){for(let i=0;i<210;i++){const a=r()*2*pi,q=s*Math.sqrt(r()),t=.18*s*(1-q/s*.6);k.line([[x+Math.cos(a)*q,y+Math.sin(a)*q],[x+Math.cos(a+.24)*(q+t),y+Math.sin(a+.24)*(q+t)]],r()<.65?'rgba(238,52,142,.72)':'rgba(255,160,215,.8)',1.1)}for(let i=0;i<36;i++){const a=r()*2*pi,q=s*(1+.7*r());k.dot(x+Math.cos(a)*q,y+Math.sin(a)*q,.8,'#f58bc5')}}
 })
 // 青い林と水辺の光。
 draw(3,(w,h,r)=>{
  for(let i=0;i<52;i++){const x=120+r()*230,y=26+r()*46;k.line([[x,h*.62],[x+3*(r()-.5),y]],'rgba(20,72,205,.55)',.8+1.8*r())
   for(let j=0;j<5;j++)k.line([[x,y+12*j],[x+(r()-.5)*26,y+12*j-7]],'rgba(25,82,225,.42)',.8)}
  g.fillStyle='rgba(26,130,255,.55)';g.beginPath();g.ellipse(262,122,52,9,0,0,2*pi);g.fill();g.fillStyle='#9ad7ff';g.beginPath();g.ellipse(262,120,24,4,0,0,2*pi);g.fill()
  for(let i=0;i<190;i++)k.dot(90+r()*330,96+r()*76,.5+1.1*r(),r()<.5?'#3a8dff':'#9fd6ff')
 })
 // 赤い花びらと金色の環。
 draw(4,(w,h,r)=>{
  for(let i=0;i<7;i++){g.strokeStyle=i%2?'rgba(170,60,190,.7)':'rgba(236,150,52,.75)';g.lineWidth=1.4;g.beginPath();g.ellipse(232,82,34+i*22,12+i*9,-.08,0,2*pi);g.stroke()}
  g.fillStyle=k.grade(208,58,256,106,[[0,'#ffe373'],[.5,'#e58d18'],[1,'#4a1808']]);g.beginPath();g.arc(232,80,22,0,2*pi);g.fill();k.ring(232,80,27,'#ffd257',2.4)
  for(let i=0;i<150;i++){const a=r()*2*pi,q=74+130*r();petal(232+Math.cos(a)*q*1.35,90+Math.sin(a)*q*.8,5+11*r()*r(),r()*6,r()<.8?`rgb(${190+60*r()|0},${14+30*r()|0},${28+30*r()|0})`:'#ff78ad')}
 })
 // 青い水しぶき。
 draw(5,(w,h,r)=>{for(let i=0;i<210;i++){let x=r()*w*1.1-24,y=h*(.52+.24*Math.sin(x*.011+1.2)+.44*(r()-.5)*(r()+.3)),a=.9*Math.sin(x*.021+y*.05);const p=[[x,y]];for(let j=0;j<7;j++){a+=.62*(r()-.42)+.25*Math.sin(y*.09);const l=3+7*r();x+=Math.cos(a)*l;y+=Math.sin(a)*l*.8;p.push([x,y])}k.line(p,r()<.62?'rgba(16,92,232,.62)':r()<.7?'rgba(64,164,255,.72)':'rgba(176,226,255,.8)',.7+2.8*r()*r())}for(let i=0;i<120;i++){const x=r()*w,y=r()*h;k.line([[x,y],[x+4*(r()-.5),y+5*r()]],'#e2f5ff',1.5)}})
 // 水色の鱗。
 draw(6,(w,h,r)=>{for(let y=8;y<h;y+=17)for(let x=-10;x<w;x+=23){if(r()<.1)continue;const u=x+(y/17&1)*11,v=.35+.65*Math.max(0,1-Math.abs(u-230)/260);g.strokeStyle=`rgba(32,${168+50*r()|0},214,${v.toFixed(2)})`;g.lineWidth=1.2+2.2*r();g.beginPath();g.arc(u,y,10,.35,2.1);g.stroke()}})
}

// 観測器の奥に見えるモナコの港。来場者が写した画面の構図を手がかりにした略図。
function harbour(g,k,w,h){
 const r=random(77)
 g.fillStyle=k.grade(0,0,0,h,[[0,'#7fb2d8'],[.3,'#bcd8e8'],[.55,'#3f7da7'],[1,'#1a4b78']]);g.fillRect(0,0,w,h)
 k.blob([[0,74],[38,48],[92,34],[140,52],[188,40],[250,66],[250,130],[0,130]],'#54728a')
 for(let i=0;i<150;i++){const x=r()*w,y=82+r()*52,q=5+r()*10;k.fill(['#dfe3df','#c8d2d6','#ede6d6','#aebcc6'][r()*4|0],x,y,q,7+r()*13);k.fill('#5b7387',x+1.6,y+3,q-3.4,1.3);k.fill('#5b7387',x+1.6,y+7,q-3.4,1.3)}
 for(let i=0;i<90;i++){const x=70+r()*180,y=140+r()*62;k.fill('#eef4f6',x,y,7+r()*9,2.4);k.line([[x+5,y],[x+5,y-8-r()*8]],'#dfe9ef',.8)}
 k.fill('#8ba4b8',0,70,74,118);for(let y=76;y<184;y+=13)for(let x=3;x<70;x+=16){k.fill('#33536e',x,y,12,6);k.fill('#d7e2e8',x,y+7,12,2)}
 k.blob([[0,214],[84,196],[150,250],[0,250]],'#5f8099')
}

const oceans=[
 {t:'地中海における生物多様性の保全',s:['繊細な地中海の生態系は、その全体的な健康とバランスを維持するために、多様な海洋生物に大きく依存しています。','しかし、17,000種以上の生物が生息するこの海域でも生物多様性が失われつつあり、このままでは、今世紀末までに30種以上の固有種が姿を消す可能性があります。','モナコ公アルベール2世財団は、長年にわたり生物多様性の保全を活動の中心に据え、絶滅危惧種の保護を目的としたプロジェクトを世界中で支援しています。']},
 {t:'サンゴ礁の保全',s:['サンゴ礁は地球にとってかけがえのない資源であり、人間の健全で豊かな生活にとって極めて重要な役割を果たしています。','サンゴ礁の面積は海底の1%にも満たないものの、海洋生物の25%以上と10億人の人々がサンゴ礁に依存して生きています。','低海抜の島しょ国など、気候変動の影響に対して脆弱な国々の安全・気候変動適応策は、こうした海洋生態系と密接に結びついています。','世界サンゴ礁基金は19ヶ国で活動しており、サンゴ礁を守るための現地に根ざした取り組みを促進することで沿岸地域を支援しています。']},
 {t:'海洋哺乳類の保護区'},{},{},{}]
function ports(g,k){
 oceans.forEach((o,i)=>region(g,cells['port'+i],(w,h)=>{
  const r=random(60+i),deep=i===1
  g.fillStyle=k.grade(0,0,0,h,deep?[[0,'#86b9d6'],[.22,'#e9d9a8'],[.28,'#2c8fe0'],[.5,'#0b42d8'],[1,'#0a5ae6']]:[[0,'#7fb0d4'],[.2,'#e6cfae'],[.25,'#1c61e0'],[.55,'#0c8df0'],[1,'#25c6f4']]);g.fillRect(0,0,w,h)
  if(i===0){
   // 崖の上の海洋博物館の輪郭。
   k.fill('#c9b18f',66,26,44,42);for(let x=0;x<5;x++)for(let y=0;y<3;y++)k.fill('#6f6250',70+x*8.4,31+y*11,4.6,7);k.fill('#bfa586',110,44,40,22);k.blob([[40,72],[60,58],[150,64],[172,74]],'#54604d');k.blob([[150,66],[206,48],[262,68]],'#6c8aa5')
   k.line([[226,64],[270,50]],'#e6942a',5)
  }else if(i===1){
   k.dot(78,50,16,'#fff0ad');for(let q=0;q<70;q++){const x=108+q*2.4;k.line([[x,62],[x+5*(r()-.5),30+18*r()]],r()<.5?'#5f8a34':'#7c9d3c',2.2)}
   for(const [x,y,s] of [[214,283,19],[262,240,13],[160,293,11]])fish(g,k,x,y,s)
  }else{
   k.blob([[60,68],[110,48],[180,56],[250,44],[290,66]],'#58809a')
   if(i===2)for(const [x,y,s] of [[210,235,1],[150,268,.7]]){g.fillStyle='#17335f';g.beginPath();g.ellipse(x,y,46*s,12*s,-.18,0,2*pi);g.fill();k.blob([[x+34*s,y-7*s],[x+64*s,y-24*s],[x+56*s,y-4*s]],'#17335f')}
   else{g.globalAlpha=.6;for(let q=0;q<46;q++){const a=q*.34+i,x=165+Math.cos(a)*(44+q*1.5),y=214+Math.sin(a)*(18+q*.7);k.blob([[x-7,y],[x,y-2.6],[x+6,y],[x,y+2.6]],'#0d3f8f')}g.globalAlpha=1}
  }
  g.fillStyle='rgba(180,228,255,.75)';g.beginPath();g.moveTo(0,72);g.bezierCurveTo(90,84,170,58,330,70);g.lineTo(330,76);g.bezierCurveTo(170,66,90,92,0,80);g.fill()
  g.globalAlpha=.09;for(let q=0;q<9;q++)k.blob([[90+q*18,80],[98+q*18,80],[70+q*26,330],[40+q*26,330]],'#d6f4ff');g.globalAlpha=1
  if(o.t)k.type(o.t,w/2,120,o.t.length>10?16.5:19,'#fff',700,'center',JP)
  if(o.s){let y=142;for(const s of o.s)y=k.para(s,66,y,180,7.4,10.1,'#fff',500,JP)}
  else k.rows(80,146,[178,170,176,128,0,174,180,96].filter(Boolean),12,'rgba(255,255,255,.62)',1.1)
  // 言語と頁送りの指示。
  k.dot(282,136,8,'#123a86');k.ring(282,136,8,'#e4f3ff',1.3);k.line([[278.5,134.5],[282,138],[285.5,134.5]],'#fff',1.4)
  // 丸い縁の網点。中心から外へ大きくなる。
  g.fillStyle='rgba(4,10,30,.92)'
  for(let y=0;y<h;y+=5.2)for(let x=0;x<w;x+=5.2){const q=Math.hypot(x-165,y-165);if(q>136){const s=Math.min(5.2,(q-136)/24*5.2);g.fillRect(x-s/2,y-s/2,s,s)}}
 }))
}
function fish(g,k,x,y,s){
 g.save();g.translate(x,y);g.scale(s/30,s/30)
 g.save();g.beginPath();g.ellipse(0,0,28,18,-.08,0,2*pi);g.clip();k.fill('#dceaf2',-30,-24,60,48);k.fill('#e8df35',-22,-24,8,48);for(const a of [-28,-13,4,18])k.fill('#141b2c',a,-24,a<-20?6:9,48);g.restore()
 k.blob([[24,-4],[40,-15],[36,0],[41,12],[24,5]],'#e6dc4b');k.blob([[-8,-15],[14,-27],[17,-13]],'#1b2333');k.blob([[-6,16],[8,26],[10,14]],'#e6dc4b');k.dot(-21,-2,2,'#05070c')
 g.restore()
}

// グリーンラボの硝子に刷られた絵。濃い色の円と菱形の網点の手前に、銅版画調の建物と庭が島のように並ぶ。
// 実物の原画は写さず、映像で確認できた主題（宮殿、賭博場、海洋博物館、日本庭園、帆船、サボテン）を略図で描き直す。
function glass(g){
 const k=kit(g)
 g.clearRect(0,0,2048,1024)
 const ink='rgba(38,44,42,.95)',stone='rgba(172,166,142,.95)',shade='rgba(108,104,88,.95)',leaf='rgba(48,60,46,.95)'
 const hatch=(x,y,w,h,step,c)=>{for(let q=0;q<h;q+=step)k.line([[x,y+q],[x+w,y+q-2]],c,.9)}
 // 植え込みと岩で不揃いにした島の下端。
 function ground(r,x,y,w){
  for(let i=0;i<w*.42;i++){const u=x+r()*w,e=1-Math.abs((u-x)/w*2-1),v=y-6+r()*(16+40*e);g.fillStyle=r()<.7?leaf:'rgba(92,98,76,.95)';g.beginPath();g.ellipse(u,v,5+r()*13,3+r()*7,r()*3,0,2*pi);g.fill()}
  for(let i=0;i<w*.5;i++){const u=x+r()*w,v=y+r()*34*(1-Math.abs((u-x)/w*2-1));k.line([[u,v],[u+5*(r()-.5),v-4-7*r()]],'rgba(176,180,148,.8)',.9)}
 }
 function facade(x,y,w,h,floors,bays){
  k.fill(stone,x,y-h,w,h);hatch(x+w*.86,y-h,w*.14,h,4,shade);k.fill(shade,x-4,y-h-5,w+8,6)
  for(let f=0;f<floors;f++){const v=y-h+(f+.16)*h/floors,t=h/floors
   k.line([[x-2,v+t*.84],[x+w+2,v+t*.84]],ink,1.3)
   for(let i=0;i<bays;i++){const u=x+(i+.5)*w/bays,q=w/bays*.24;g.fillStyle=ink;g.beginPath();g.moveTo(u-q,v+t*.68);g.lineTo(u-q,v+q);g.arc(u,v+q,q,pi,2*pi);g.lineTo(u+q,v+t*.68);g.fill();k.line([[u,v+2],[u,v+t*.68]],stone,1);k.line([[u-w/bays*.42,v],[u-w/bays*.42,v+t*.84]],shade,1.5)}}
  for(let u=0;u<w;u+=7)k.line([[x+u,y-h-5],[x+u,y-h-11]],shade,2)
 }
 const tower=(x,y,w,h)=>{facade(x,y,w,h,Math.max(2,h/42|0),2);k.blob([[x-3,y-h-9],[x+w/2,y-h-w*.95],[x+w+3,y-h-9]],shade);k.line([[x+w/2,y-h-w*.95],[x+w/2,y-h-w*.95-16]],ink,2)}
 function palm(r,x,y,h){k.line([[x,y],[x+3,y-h*.5],[x+1,y-h]],ink,4);for(let j=0;j<15;j++){const a=-pi*1.08+j*pi*1.16/14,q=h*(.27+.1*r());g.strokeStyle=leaf;g.lineWidth=2.8;g.beginPath();g.moveTo(x+1,y-h);g.quadraticCurveTo(x+Math.cos(a)*q*.7,y-h+Math.sin(a)*q-9,x+Math.cos(a)*q,y-h+Math.sin(a)*q*.4+13);g.stroke()}}
 function pine(r,x,y,h){k.line([[x,y],[x-6,y-h*.45],[x+4,y-h*.8]],ink,6);for(let i=0;i<66;i++){const a=r()*2*pi,q=Math.sqrt(r());g.fillStyle=r()<.7?leaf:'rgba(88,98,74,.95)';g.beginPath();g.ellipse(x+4+Math.cos(a)*h*.46*q,y-h*.86+Math.sin(a)*h*.22*q,9,4.5,0,0,2*pi);g.fill()}}
 const draw={
  casino(r,x,y){facade(x+44,y,300,92,2,9);facade(x+126,y,136,126,2,4);tower(x+96,y,36,150);tower(x+254,y,36,150);k.dot(x+194,y-140,17,shade);k.ring(x+194,y-140,11,stone,3);palm(r,x+20,y,136);palm(r,x+366,y,120)
   for(let i=0;i<5;i++){g.strokeStyle=['#8f8c6d','#5f6950'][i%2];g.lineWidth=7;g.beginPath();g.ellipse(x+194,y+22,204-i*30,31-i*5,0,0,pi);g.stroke()}},
  palace(r,x,y){facade(x+20,y,330,76,2,12);tower(x+6,y,40,112);tower(x+172,y,46,124);tower(x+330,y,40,104);for(let i=0;i<4;i++)palm(r,x+70+i*74,y+4,54+12*r())},
  museum(r,x,y){facade(x+40,y-40,250,132,3,8);facade(x+118,y-40,94,166,3,3);k.blob([[x,y+10],[x+34,y-40],[x+300,y-40],[x+338,y+4],[x+300,y+58],[x+210,y+78],[x+80,y+66]],'rgba(98,94,78,.95)');for(let i=0;i<120;i++){const u=x+20+r()*290,v=y-32+r()*92;k.line([[u,v],[u+10*(r()-.3),v+8+12*r()]],r()<.5?ink:stone,1.3)}},
  garden(r,x,y){pine(r,x+50,y,112);pine(r,x+276,y+4,86);k.blob([[x+92,y-66],[x+168,y-104],[x+248,y-66],[x+226,y-60],[x+114,y-60]],ink);k.fill(stone,x+116,y-60,108,42);for(let i=0;i<8;i++)k.line([[x+120+i*14,y-60],[x+120+i*14,y-18]],ink,1.8);k.fill(shade,x+104,y-20,132,8);k.line([[x+10,y+26],[x+130,y+6],[x+250,y+28]],stone,7);k.line([[x+10,y+20],[x+130,y],[x+250,y+22]],ink,2)},
  cactus(r,x,y){for(const [u,h] of [[30,112],[74,152],[118,88],[250,118]]){k.line([[x+u,y],[x+u,y-h]],leaf,15);k.line([[x+u-4,y],[x+u-4,y-h]],'rgba(142,154,112,.9)',1.5);k.line([[x+u,y-h*.45],[x+u+20,y-h*.55],[x+u+20,y-h*.8]],leaf,10)}facade(x+150,y,82,102,3,3);pine(r,x+300,y,102)},
  yacht(r,x,y){k.blob([[x,y],[x+132,y-7],[x+112,y+18],[x+22,y+18]],stone);k.line([[x,y],[x+132,y-7],[x+112,y+18],[x+22,y+18]],ink,2,true);k.line([[x+62,y],[x+62,y-140]],ink,3.5);k.blob([[x+57,y-134],[x+57,y-12],[x+8,y-9]],'rgba(214,210,190,.95)');k.blob([[x+67,y-124],[x+67,y-14],[x+124,y-16]],'rgba(196,192,170,.95)');for(let i=0;i<4;i++)k.line([[x-10+i*12,y+26+i*5],[x+138-i*8,y+24+i*5]],'rgba(70,92,96,.8)',1.8)}}
 const pink='rgba(226,68,146,.86)',lime='rgba(178,202,34,.88)',teal='rgba(58,190,182,.84)'
 const plan=[
  [[190,232,116,pink,'palace',20,322],[560,204,128,teal,'casino',392,318],[952,262,96,lime,'garden',812,330],[1310,196,112,pink,'cactus',1120,322],[1688,232,132,teal,'museum',1496,318],[1950,300,74,lime,'yacht',1872,372]],
  [[170,204,122,lime,'garden',22,326],[520,250,104,pink,'museum',352,310],[940,198,136,teal,'palace',772,322],[1296,254,92,pink,'yacht',1238,374],[1640,214,126,lime,'casino',1452,320],[1944,238,92,pink,'cactus',1816,326]]]
 for(let row=0;row<2;row++){
  g.save();g.beginPath();g.rect(0,row*512+1,2048,510);g.clip();g.translate(0,row*512)
  const r=random(1200+row*7)
  // 細い等高線。
  for(let i=0;i<7;i++){const p=[];for(let x=-10;x<=2060;x+=18)p.push([x,82+i*58+30*Math.sin(x*.0052+row+i*.7)+12*Math.sin(x*.0151+i*1.3)]);k.line(p,'rgba(232,238,236,.55)',1.5)}
  for(const [x,y,s,c,name,u,v] of plan[row]){
   // 円の脇へ散る菱形の網点。
   for(let j=0;j<14;j++)for(let i=0;i<15;i++){const a=x-s*1.5+i*13+(j%2)*6.5,b=y-s*.9+j*11,q=5.2*(1-i/17)*(1-Math.abs(j-7)/9);if(q>1)k.blob([[a-q,b],[a,b-q],[a+q,b],[a,b+q]],c)}
   k.dot(x,y,s,c)
   draw[name](r,u,v);if(name!=='yacht')ground(r,u-8,v,name==='casino'?392:350)
  }
  g.restore()
 }
}

// 円形室の壁画。赤い層は珊瑚と甲殻類、緑の層は魚、青い層は外洋の大きな生き物。
// 実物の三色を重ねる見せ方だけを受け継ぎ、生き物の形と配置は独自に描く。左右端はつながる。
function fresco(g){
 const S=2048,k=kit(g)
 g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,S,S)
 g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round'
 // 端をまたぐ図は両側へ描く。
 const both=(x,y,s,a,flip,reach,draw)=>{for(const o of [-S,0,S])for(const v of [-S,0,S]){if(x+o<-reach||x+o>S+reach||y+v<-reach||y+v>S+reach)continue;g.save();g.translate(x+o,y+v);g.rotate(a);g.scale(flip?-s:s,s);draw();g.restore()}}
 const curve=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++){const u=(p[i][0]+p[i+1][0])/2,v=(p[i][1]+p[i+1][1])/2;g.quadraticCurveTo(p[i][0],p[i][1],u,v)}g.lineTo(p[p.length-1][0],p[p.length-1][1]);g.stroke()}
 // 青い層。鯨・鮫・えい・くじらの腹の溝。
 const B=(a,l=1)=>`rgba(0,${18*l|0},255,${a})`
 const whale=()=>{g.fillStyle=B(.62);g.beginPath();g.moveTo(-300,10);g.bezierCurveTo(-280,-110,-60,-130,130,-66);g.bezierCurveTo(220,-40,280,-30,330,-90);g.bezierCurveTo(350,-60,340,-20,322,4);g.bezierCurveTo(350,34,352,62,330,86);g.bezierCurveTo(280,40,210,30,130,54);g.bezierCurveTo(-40,120,-250,110,-300,10);g.fill();for(let i=0;i<9;i++)curve([[-286+i*4,20+i*8],[-160,40+i*9],[-20,46+i*5]],B(.85),3);g.strokeStyle=B(1);g.lineWidth=5;g.beginPath();g.arc(-214,-14,9,0,7);g.stroke();g.fillStyle=B(.7);g.beginPath();g.moveTo(-90,64);g.quadraticCurveTo(-30,150,60,176);g.quadraticCurveTo(20,110,-20,56);g.fill()}
 const shark=()=>{g.fillStyle=B(.58);g.beginPath();g.moveTo(-220,0);g.bezierCurveTo(-120,-60,60,-52,180,-8);g.lineTo(240,-74);g.lineTo(222,0);g.lineTo(246,46);g.lineTo(180,12);g.bezierCurveTo(60,40,-120,42,-220,0);g.fill();g.beginPath();g.moveTo(-40,-46);g.lineTo(16,-122);g.lineTo(36,-44);g.fill();g.beginPath();g.moveTo(-70,28);g.lineTo(-10,100);g.lineTo(-12,28);g.fill();for(let i=0;i<5;i++)curve([[-120+i*13,-22],[-126+i*13,0],[-120+i*13,20]],B(1),4)}
 const ray=()=>{g.fillStyle=B(.55);g.beginPath();g.moveTo(0,-90);g.quadraticCurveTo(150,-70,230,30);g.quadraticCurveTo(90,20,0,110);g.quadraticCurveTo(-90,20,-230,30);g.quadraticCurveTo(-150,-70,0,-90);g.fill();curve([[0,100],[14,190],[-12,280],[10,360]],B(.9),6);for(let i=0;i<6;i++){curve([[-180+i*26,16-i*3],[-90+i*12,-28-i*3],[0,-60+i*12]],B(.9),2.5);curve([[180-i*26,16-i*3],[90-i*12,-28-i*3],[0,-60+i*12]],B(.9),2.5)}}
 // 緑の層。輪郭・鱗・ひれを持つ魚。
 const G=(a,l=0)=>`rgba(${l},255,0,${a})`
 const swim=(long,high,stripe)=>()=>{
  g.fillStyle=G(.46);g.beginPath();g.moveTo(-long,0);g.bezierCurveTo(-long*.5,-high*1.25,long*.4,-high,long*.72,-high*.16);g.lineTo(long*1.08,-high*.72);g.quadraticCurveTo(long*.92,0,long*1.08,high*.72);g.lineTo(long*.72,high*.16);g.bezierCurveTo(long*.4,high,-long*.5,high*1.25,-long,0);g.fill()
  g.strokeStyle=G(.95);g.lineWidth=4;g.stroke()
  g.save();g.clip()
  if(stripe)for(let i=0;i<9;i++){g.lineWidth=long*.055;g.strokeStyle=G(.55);g.beginPath();g.moveTo(-long*.7+i*long*.17,-high);g.quadraticCurveTo(-long*.62+i*long*.17,0,-long*.7+i*long*.17,high);g.stroke()}
  else{g.lineWidth=2;g.strokeStyle=G(.7);for(let y=-high;y<high;y+=13)for(let x=-long*.52;x<long*.7;x+=17){g.beginPath();g.arc(x+(Math.round((y+high)/13)&1)*8.5,y,8,-1.2,1.2);g.stroke()}}
  g.restore()
  g.fillStyle=G(.5);g.beginPath();g.moveTo(-long*.36,-high*.78);g.quadraticCurveTo(0,-high*1.75,long*.42,-high*.6);g.fill();for(let i=0;i<8;i++)curve([[-long*.3+i*long*.085,-high*.8],[-long*.22+i*long*.085,-high*1.08],[-long*.14+i*long*.085,-high*1.22+Math.abs(i-3)*high*.07]],G(.9),2.5)
  g.beginPath();g.moveTo(-long*.3,high*.3);g.quadraticCurveTo(-long*.05,high*.9,long*.16,high*.42);g.fillStyle=G(.8);g.fill()
  g.lineWidth=4;g.strokeStyle=G(1);g.beginPath();g.arc(-long*.7,-high*.2,Math.min(13,high*.16),0,7);g.stroke();curve([[-long*.5,-high*.62],[-long*.42,0],[-long*.5,high*.6]],G(.95),4)
 }
 // 赤い層。枝珊瑚・海星・えび・かに・蛸の腕。
 const R=a=>`rgba(255,0,${12},${a})`
 const coral=seed=>()=>{const r=random(seed),grow=(x,y,a,l,t)=>{const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l;curve([[x,y],[(x+u)/2+l*.12*(r()-.5),(y+v)/2],[u,v]],R(.8),t);if(l>17){const n=r()<.35?3:2;for(let i=0;i<n;i++)grow(u,v,a+(i-(n-1)/2)*.62+(r()-.5)*.35,l*(.7+.14*r()),t*.68)}else{g.fillStyle=R(.9);g.beginPath();g.arc(u,v,t*.7+2,0,7);g.fill()}};for(let i=0;i<3;i++)grow(0,0,-pi/2+(i-1)*.55,74,19)}
 const star=()=>{g.fillStyle=R(.6);g.beginPath();for(let i=0;i<=80;i++){const a=i/80*2*pi,q=46+72*Math.pow(.5+.5*Math.cos(a*5),1.7);g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill();for(let i=0;i<5;i++)for(let j=1;j<9;j++){g.beginPath();g.fillStyle=R(1);g.arc(Math.cos(i*2*pi/5)*j*12,Math.sin(i*2*pi/5)*j*12,4.6-j*.3,0,7);g.fill()}}
 const prawn=()=>{for(let i=0;i<8;i++){const a=-2.6+i*.4;g.fillStyle=R(.62);g.beginPath();g.ellipse(Math.cos(a)*74,Math.sin(a)*62,30-i*1.8,24-i*1.4,a,0,7);g.fill();g.strokeStyle=R(1);g.lineWidth=3;g.stroke();curve([[Math.cos(a)*58,Math.sin(a)*46],[Math.cos(a)*30,Math.sin(a)*24+12],[Math.cos(a)*22-8,Math.sin(a)*14+30]],R(.9),4)}for(let i=0;i<3;i++)curve([[-74,-38],[-150,-90-i*22],[-240,-60-i*50],[-300,30-i*70]],R(.9),3);g.fillStyle=R(.75);g.beginPath();g.moveTo(66,30);g.lineTo(122,54);g.lineTo(104,84);g.lineTo(56,52);g.fill()}
 const crab=()=>{g.fillStyle=R(.62);g.beginPath();g.ellipse(0,0,92,60,0,0,7);g.fill();g.lineWidth=4;g.strokeStyle=R(1);g.stroke();for(const s of [-1,1]){for(let i=0;i<4;i++)curve([[s*70,8+i*12],[s*(126+i*5),-22+i*26],[s*(148-i*4),36+i*28]],R(.9),9-i);curve([[s*72,-26],[s*138,-66],[s*110,-112]],R(.95),15);g.fillStyle=R(.8);g.beginPath();g.ellipse(s*104,-134,30,19,s*-.7,0,7);g.fill()}for(let i=0;i<14;i++){g.fillStyle=R(1);g.beginPath();g.arc(-60+i%7*20,-18+(i/7|0)*30,4.5,0,7);g.fill()}}
 const arms=()=>{for(let i=0;i<6;i++){const p=[];for(let j=0;j<=26;j++){const a=i*1.05+j*.045*(i%2?1:-1)+.42*Math.sin(j*.3+i*1.7),q=16+j*11.5;p.push([Math.cos(a)*q,Math.sin(a)*q])}for(let j=0;j<p.length-1;j++){g.strokeStyle=R(.6);g.lineWidth=27-j*.94;g.beginPath();g.moveTo(...p[j]);g.lineTo(...p[j+1]);g.stroke();if(j%2){g.fillStyle=R(1);g.beginPath();g.arc(p[j][0],p[j][1],6.4-j*.19,0,7);g.fill()}}}g.fillStyle=R(.75);g.beginPath();g.ellipse(0,0,64,78,0,0,7);g.fill()}
 // 地の海藻と岩肌。黒い隙間を残さないよう、三色を別々の形で敷く。
 const bed=random(8080)
 for(let i=0;i<132;i++){const x=bed()*S,y=bed()*S,z=.7+1.1*bed(),c=[R,G,B][i%3];both(x,y,z,bed()*6.3,false,190,()=>{g.fillStyle=c(.15+.13*(i%4)/3);g.beginPath();g.moveTo(-150,0);g.bezierCurveTo(-90,-96,70,-110,158,-22);g.bezierCurveTo(96,26,40,96,-34,70);g.bezierCurveTo(-80,52,-96,24,-150,0);g.fill();for(let j=0;j<5;j++)curve([[-140+j*6,-2+j*3],[-40,-64+j*27],[60,-58+j*22],[146,-24+j*5]],c(.34),2.4)})}
 // 高さごとに層を重ねる。同じ高さでも色ごとに置き方をずらす。
 const place=(list,draws,reach)=>list.forEach(([x,y,s,a,f],i)=>both(x,y,s,a,f,reach*s,draws[i%draws.length]))
 place([[360,420,1.24,-.12,0],[1330,240,1.05,.16,1],[1850,820,1.3,-.1,0],[800,980,1.12,.22,1],[260,1360,1.18,.08,1],[1290,1440,1.36,-.16,0],[1900,1800,1.05,.2,1],[700,1830,1.16,-.08,0]],[whale,shark,ray],380)
 place([[180,130,1,.1,0],[660,250,1.18,-.18,1],[1120,90,.8,.12,0],[1560,470,1.24,.1,1],[1960,300,.9,-.2,0],[980,560,1,.2,0],[460,760,1.3,-.08,1],[1250,850,1.1,.14,0],[1700,1130,1.18,-.16,1],[120,1040,.94,.16,0],[840,1290,1.22,.04,1],[1480,1720,1.18,-.1,0],[420,1640,1.08,.18,1],[1040,1700,.92,-.22,0],[1890,1500,1.02,.08,1],[90,1900,1.04,-.04,0]],[swim(190,86,false),swim(150,104,true),swim(222,60,false),swim(132,82,true)],250)
 place([[540,560,1.1,.1,0],[1010,340,1,-.2,0],[1700,180,1.16,.3,1],[120,720,1.12,0,0],[1450,720,1.24,-.1,0],[760,1540,1.3,.08,0],[1150,1130,1.05,.5,1],[1640,1430,1.2,0,0],[320,1840,1.24,-.12,0],[1180,1930,1.1,.12,0],[1960,1130,1.1,-.3,1],[880,80,1,.4,0],[570,1130,1.1,-.4,1],[1900,2010,1.16,.05,0]],[coral(3),arms,prawn,coral(8),star,crab],360)
 // 大きな生き物の間を、小さな個体で埋める。
 const r=random(5005),small=[swim(120,54,false),swim(92,66,true),swim(138,38,false)],red=[star,crab,prawn,coral(15)]
 for(let i=0;i<46;i++)both(r()*S,r()*S,.42+.4*r(),(r()-.5)*.9,r()<.5,250,small[i%3])
 for(let i=0;i<30;i++)both(r()*S,r()*S,.36+.34*r(),(r()-.5)*1.4,r()<.5,360,red[i%4])
 for(let i=0;i<16;i++)both(r()*S,r()*S,.34+.26*r(),(r()-.5)*.7,r()<.5,380,[whale,shark,ray][i%3])
 // 海藻の細い線と泡を三色で重ねる。
 for(let i=0;i<150;i++){const x=r()*S,y=r()*S,c=[R(.55),G(.42),B(.7)][i%3];both(x,y,1,r()*6,false,130,()=>{for(let j=0;j<4;j++)curve([[j*8,0],[18+j*11,-36],[-6+j*13,-74],[22+j*14,-112]],c,2.6)})}
 for(let i=0;i<420;i++){const x=r()*S,y=r()*S,c=[R(.8),G(.6),B(.9)][i%3];g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.arc(x,y,3+r()*9,0,7);g.stroke()}
 g.globalCompositeOperation='source-over'
}

export function gallery(mobile){
 const ratio=mobile?.625:1
 const make=(w,h,draw,{repeat=false,clear=false}={})=>{
  const canvas=document.createElement('canvas');canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  const t=new T.Texture(canvas)
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=mobile?4:8
  t.premultiplyAlpha=clear
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
  return {t,draw(){const g=canvas.getContext('2d');g.save();g.scale(ratio,ratio);draw(g);g.restore();t.needsUpdate=true}}
 }
 const all=[make(2048,2048,signs),make(2048,2048,boards),make(2048,1024,glass,{clear:true}),make(2048,2048,fresco,{repeat:true})]
 const queue=all.slice()
 return {signs:all[0].t,boards:all[1].t,film:all[2].t,fresco:all[3].t,
  // 一度に描かず、入館直後の数コマへ分ける。
  step(){const q=queue.shift();if(q)q.draw();return queue.length},
  dispose(){queue.length=0;for(const {t} of all){t.dispose();const c=t.image;if(c){c.width=c.height=0}}}}
}
