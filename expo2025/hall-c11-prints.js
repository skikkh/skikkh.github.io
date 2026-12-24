// C11 館内の文字と図柄。会期の来場写真で読めた文言だけを描き直す。写真の画素は使わない。
// 判読できない説明文は、確認できた行数・行長・濃淡を線で残す。文言は補わない。
import * as T from './lib/three.module.min.js'

const heavy='"Arial Rounded MT Bold","Hiragino Maru Gothic ProN","Arial Black","Noto Sans JP",sans-serif'
const jp='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
const areas={}
// 描く場所。[左,上,幅,高さ]、全体は2048四方。
const place={
 logo:[0,0,620,420],welcome:[630,0,430,300],ship:[1070,0,700,250],title:[0,430,900,440],
 thy:[1070,260,700,230],bird:[1780,0,260,260],line2:[630,310,430,110],
 qunai:[910,500,330,480],tablet:[1250,500,330,530],stamp:[1590,500,440,620],
 kilim:[0,880,620,420],carpet:[0,1310,430,560],horse:[630,990,560,420],
 exit:[1780,270,260,130],staff:[1780,410,260,80],price:[1210,1050,150,90],
 plateA:[440,1420,250,250],plateB:[700,1420,250,250],tileA:[960,1420,250,250],tileB:[1220,1160,250,250],
 bag:[1220,1420,300,300],balloon:[1530,1130,240,700],paisley:[1780,1130,260,420],shawl:[1780,1560,260,300],
 suzani:[440,1680,520,360],lace:[970,1730,250,250],sheet:[1230,1730,290,300],flagTR:[0,1880,210,140],flagEX:[220,1880,210,140],
 discount:[1530,1840,230,200],white:[2000,2000,40,40]
}
for(const [k,[x,y,w,h]] of Object.entries(place))areas[k]=[(x+2)/2048,1-(y+h-2)/2048,(x+w-2)/2048,1-(y+2)/2048]
export {areas}

export function prints(mobile){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas'),size=mobile?1024:2048
 canvas.width=canvas.height=size
 const g=canvas.getContext('2d')
 g.scale(size/2048,size/2048)
 for(const [k,[x,y,w,h]] of Object.entries(place)){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)
  draw[k](g,w,h);g.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=mobile?4:8
 map.name='C11 館内の文字と図柄'
 return map
}
// 字面を指定した幅と高さへ合わせる。端末ごとの代替字体でも版面の位置が変わらない。
function text(g,s,x,y,w,h,font=heavy,weight=900,style=''){
 g.save();g.font=`${style} ${weight} 200px ${font}`;g.textBaseline='alphabetic';g.textAlign='left'
 const m=g.measureText(s),a=m.actualBoundingBoxAscent||150,d=m.actualBoundingBoxDescent||0
 const l=m.actualBoundingBoxLeft||0,r=m.actualBoundingBoxRight||m.width
 g.translate(x,y);g.scale(w/(l+r),h/(a+d));g.fillText(s,l,a);g.restore()
}
const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
function star(g,x,y,r,a=-Math.PI/2){
 g.beginPath()
 for(let i=0;i<10;i++){const k=i%2?r*.382:r,t=a+i*Math.PI/5;g.lineTo(x+Math.cos(t)*k,y+Math.sin(t)*k)}
 g.closePath();g.fill()
}
// HEYDAY OF CIVILIZATIONS TÜRKiYE。扉・映像・案内端末に共通する組み方。
function logo(g,w,h,swirl='#fff',ball='#fff',cut=true){
 g.save();g.scale(w/620,h/420);g.lineCap='round';g.strokeStyle=swirl;g.lineWidth=4.2
 for(let i=0;i<11;i++){
  const k=i*6.6
  g.beginPath();g.moveTo(178+i*2.4,66+k*.35)
  g.bezierCurveTo(70+k*.9,92+k*.7,18+k*1.5,218+k*.25,78+k*1.02,320-k*.10)
  g.bezierCurveTo(130+k*.72,404-k*.55,214+k*.1,392-k*.62,272,330-k*.12)
  g.bezierCurveTo(312,292,364,276,392,292+k*.10)
  g.bezierCurveTo(398,322-k*.1,350,344-k*.18,286,336-k*.08);g.stroke()
 }
 g.fillStyle=ball;g.beginPath();g.arc(296,58,46,0,7);g.fill()
 if(cut){g.globalCompositeOperation='destination-out';star(g,296,58,34);g.globalCompositeOperation='source-over'}
 else{g.fillStyle='#fff';star(g,296,58,34)}
 g.fillStyle='#fff'
 text(g,'HEYDAY',176,104,218,58);text(g,'OF',412,122,54,38)
 text(g,'CIVILIZATIONS',176,178,432,60)
 text(g,'TÜRKiYE',356,252,252,68);g.restore()
}
function horse(g,x,y,s,c){
 g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.beginPath();g.moveTo(-62,-8)
 g.bezierCurveTo(-40,-30,8,-26,30,-32);g.bezierCurveTo(44,-54,56,-68,74,-72);g.lineTo(76,-82);g.lineTo(84,-70)
 g.bezierCurveTo(94,-62,102,-50,106,-42);g.lineTo(98,-36);g.bezierCurveTo(86,-42,80,-44,74,-42)
 g.bezierCurveTo(66,-26,64,-10,54,4);g.bezierCurveTo(66,14,84,14,92,26);g.lineTo(84,46);g.lineTo(78,44);g.lineTo(80,30);g.lineTo(44,18)
 g.bezierCurveTo(24,26,-6,20,-22,20);g.bezierCurveTo(-34,32,-52,32,-62,46);g.lineTo(-80,60);g.lineTo(-86,56);g.lineTo(-70,40)
 g.bezierCurveTo(-58,22,-62,10,-62,-8);g.fill()
 // なびく鬣と尾
 g.beginPath();g.moveTo(76,-80);g.bezierCurveTo(46,-74,30,-58,6,-52);g.bezierCurveTo(26,-46,40,-42,52,-30);g.lineTo(72,-60);g.fill()
 g.beginPath();g.moveTo(-60,-8);g.bezierCurveTo(-84,-30,-104,-20,-126,-26);g.bezierCurveTo(-108,-6,-84,2,-62,6);g.fill();g.restore()
}
function tulip(g,x,y,s,c='#c3372f',leaf='#3a7a55'){
 g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=leaf;g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(0,34);g.stroke()
 g.fillStyle=leaf;for(const k of [-1,1]){g.beginPath();g.moveTo(0,32);g.quadraticCurveTo(k*22,20,k*20,-2);g.quadraticCurveTo(k*7,12,0,32);g.fill()}
 g.fillStyle=c;g.beginPath();g.moveTo(0,4);g.bezierCurveTo(-20,-4,-14,-26,-12,-34);g.lineTo(-4,-20);g.lineTo(0,-38);g.lineTo(4,-20);g.lineTo(12,-34);g.bezierCurveTo(14,-26,20,-4,0,4);g.fill();g.restore()
}
function plate(g,w,h,ground,ink,second){
 fill(g,ground,0,0,w,h);const c=w/2
 g.strokeStyle=ink;g.lineWidth=11;g.beginPath();g.arc(c,c,c-9,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.arc(c,c,c-32,0,7);g.stroke()
 for(let i=0;i<8;i++){g.save();g.translate(c,c);g.rotate(i*Math.PI/4);tulip(g,0,-c*.55,.9,i%2?second:ink,i%2?ink:'#3d8a78');g.restore()}
 g.fillStyle=second;for(let i=0;i<8;i++){g.save();g.translate(c,c);g.rotate(i*Math.PI/4);g.beginPath();g.ellipse(0,-17,7,17,0,0,7);g.fill();g.restore()}
 g.fillStyle=ink;g.beginPath();g.arc(c,c,9,0,7);g.fill()
}
function rows(g,x,y,w,h,list,c='#7c7f91'){
 // 判読できない文章。実物の行頭・行末と段の間だけを示す。
 g.fillStyle=c;const p=h/list.length
 list.forEach((k,i)=>{if(k)for(let a=0;a<w*k-6;a+=13+((i*7+a)%9))g.fillRect(x+(w-w*k)*.5*(k<.7)+a,y+i*p,8+((a+i*3)%5),Math.max(1.6,p*.30))})
}
const draw={
 white(g,w,h){fill(g,'#fff',0,0,w,h)},
 logo(g,w,h){logo(g,w,h)},
 welcome(g){g.fillStyle='#fff';text(g,'HOŞ GELDiNiZ',4,20,422,80);text(g,'WELCOME',58,122,316,60);text(g,'ようこそ',102,204,226,64,jp,700)},
 ship(g){g.fillStyle='#fff';text(g,'Ertuğrul',22,14,652,220,'"Snell Roundhand","Brush Script MT","Segoe Script","Dancing Script",cursive',700,'italic')},
 title(g){g.fillStyle='#fff';text(g,'HEYDAY OF',20,16,850,178);text(g,'CULTURE',20,238,690,178)},
 thy(g){g.fillStyle='#fff';text(g,'TURKISH',14,14,664,92,'"Helvetica Neue",Arial,sans-serif',800);text(g,'AIRLINES',14,124,664,92,'"Helvetica Neue",Arial,sans-serif',800)},
 // 銅色の円内にある渡り鳥の抜き形。
 bird(g){g.fillStyle='#fff';g.beginPath();g.moveTo(82,10);g.bezierCurveTo(150,38,176,96,150,152);g.quadraticCurveTo(146,170,170,176);g.lineTo(240,198);g.lineTo(22,192);g.lineTo(14,176);g.bezierCurveTo(86,170,116,100,82,10);g.fill()},
 line2(g){g.fillStyle='#fff';text(g,'未来を築き続ける人々の物語である。',8,20,414,30,jp,600)},
 qunai(g,w,h){
  fill(g,'#e9ebf6',0,0,w,h);g.strokeStyle='#555a78';g.lineWidth=7;g.beginPath();g.arc(98,34,22,.35,2.8);g.stroke()
  g.fillStyle='#555a78';g.beginPath();g.arc(98,28,8,0,7);g.fill();text(g,'QUNAI',138,20,108,25,jp,500)
  rows(g,24,74,w-48,h-92,[.92,.55,0,.95,.6,0,.9,.97,.5,0,.96,.93,.62,0,.9,.96,.93,.5,0,.94,.7,0,.96,.55,0,.92,.95,.4])
 },
 tablet(g,w,h){
  const b=g.createLinearGradient(0,0,w,h);b.addColorStop(0,'#0b0b46');b.addColorStop(.55,'#071124');b.addColorStop(1,'#0a1630');g.fillStyle=b;g.fillRect(0,0,w,h)
  g.strokeStyle='#164a6b';g.lineWidth=1;for(let i=0;i<26;i++){g.beginPath();g.moveTo((i*97)%w,(i*61)%h);g.lineTo((i*53+80)%w,(i*127+40)%h);g.stroke()}
  g.strokeStyle='#fff';g.lineWidth=2.4;box(g,20,20,36,38,9);g.beginPath();g.moveTo(45,46);g.lineTo(34,46);g.moveTo(31,34);g.lineTo(43,34);g.arc(43,40,6,-1.57,1.57);g.stroke()
  g.save();g.translate(66,36);logo(g,196,133,'#e0262f','#e0262f',false);g.restore()
  g.fillStyle='#fff';g.fillRect(40,172,w-80,2)
  const q=[['トルコの人口と人口構成はどのようになっ','ていますか？'],['トルコの政治体制と統治の仕組みについ','て、一般的な情報を教えてください。'],['トルコで祝われている主な祭りや祝日は何','ですか？'],['「トルコ世紀」とは何ですか？'],['5月19日とは何か、なぜ祝われるのか？']]
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff'
  q.forEach((s,i)=>{box(g,26,184+i*68,w-52,60,12);g.font='700 14.5px '+jp;s.forEach((v,j)=>g.fillText(v,w/2,184+i*68+30+(j-(s.length-1)/2)*20,w-68))})
 },
 // NFTスタンプの掲示。会場外の読取り先を再現しないため、符号の升目は読めない間引きにする。
 stamp(g,w,h){
  fill(g,'#1d3f9f',0,0,w,h);g.fillStyle='#fff';text(g,'スタンプラリー',150,12,270,62,jp,900)
  g.fillStyle='#e2788e';g.beginPath();g.ellipse(42,34,60,34,-.3,0,7);g.fill()
  fill(g,'#cf1f35',28,92,w-56,430);fill(g,'#e9e2f4',42,106,w-84,402)
  g.fillStyle='#2b2230'
  for(let i=0;i<22;i++)for(let j=0;j<22;j++){
   if(i>7&&i<16&&j>8&&j<14||(i*13+j*29+i*j*3)%7>2)continue
   g.fillRect(70+i*13.6,134+j*15.6,13,8)
  }
  for(const [x,y] of [[70,134],[70,418],[312,134]]){fill(g,'#2b2230',x,y,58,58);fill(g,'#e9e2f4',x+9,y+9,40,40);fill(g,'#2b2230',x+18,y+18,22,22)}
  fill(g,'#f2ecf8',172,268,150,96);g.fillStyle='#d3202f';text(g,'GET',178,276,54,22,jp,900);text(g,'THE',178,306,54,22,jp,900);text(g,'STAMP !',178,336,112,22,jp,900)
  g.fillStyle='#e8ebf7';text(g,'大阪・関西万博公式キャラクターミャクミャク　©Expo 2025',44,536,190,11,jp,500)
  text(g,'C11トルコ館 Republic of Türkiye Pavilion',44,560,150,10,jp,500)
  text(g,'Powered by',246,540,72,15,jp,700);text(g,'SBI GROUP',326,536,96,24,jp,900)
 },
 kilim(g,w,h){
  fill(g,'#9c1420',0,0,w,h);for(let y=0;y<h;y+=14){fill(g,'#2a2546',2,y,22,8);fill(g,'#2a2546',w-24,y,22,8);fill(g,'#d7c7a8',7,y+3,9,4);fill(g,'#d7c7a8',w-18,y+3,9,4)}
  fill(g,'#241d3a',24,h-26,w-48,14);fill(g,'#241d3a',24,12,w-48,14);for(let x=30;x<w-36;x+=18){fill(g,'#c98a4a',x,h-22,9,5);fill(g,'#c98a4a',x,17,9,5)}
  const c=['#b9311f','#d98a2b','#51306a','#7c1c22','#c9a24a','#3e5a45','#a83a20','#5a2436']
  for(let i=0,y=62;y<h-66;i++){const k=5+(i*5)%9;fill(g,c[i%8],96,y,w-192,k);if(i%3===0)for(let x=98;x<w-100;x+=16)fill(g,c[(i+4)%8],x,y+1,8,k-2);y+=k}
 },
 carpet(g,w,h){
  fill(g,'#a99bb0',0,0,w,h);fill(g,'#8c7d9c',18,18,w-36,h-36);fill(g,'#b7a8b6',30,30,w-60,h-60);fill(g,'#a393ab',74,74,w-148,h-148)
  g.fillStyle='#e0d3cf';for(let y=48;y<h-20;y+=26)for(let x=48;x<w-20;x+=26){const edge=x<80||x>w-90||y<80||y>h-90;g.beginPath();g.ellipse(x,y,edge?8:5,edge?4:7,(x+y)*.05,0,7);g.fill();if(!edge&&(x+y)%3===0){g.fillStyle='#74506f';g.fillRect(x+9,y+9,5,5);g.fillStyle='#e0d3cf'}}
 },
 // 三頭の馬が駆ける織物。写真の題材と配色に合わせた略図。
 horse(g,w,h){
  fill(g,'#3a0f12',0,0,w,h);g.strokeStyle='#a2502c';g.lineWidth=4;for(let x=8;x<w;x+=24){g.strokeRect(x,6,12,12);g.strokeRect(x,h-18,12,12)}for(let y=8;y<h;y+=24){g.strokeRect(6,y,12,12);g.strokeRect(w-18,y,12,12)}
  const b=g.createLinearGradient(0,26,0,h);b.addColorStop(0,'#a8341d');b.addColorStop(.45,'#dc7c3c');b.addColorStop(.62,'#8b3222');b.addColorStop(1,'#d08a58');g.fillStyle=b;g.fillRect(28,28,w-56,h-56)
  g.fillStyle='rgba(74,18,22,.5)';for(let i=0;i<9;i++){g.beginPath();g.ellipse(60+i*56,92+(i*37)%50,58,9,-.1,0,7);g.fill()}
  horse(g,196,236,1.02,'#4a1512');horse(g,404,232,1.08,'#571a14');horse(g,300,262,1.36,'#2c0a0c')
  g.fillStyle='rgba(222,164,112,.72)';for(let i=0;i<22;i++){g.beginPath();g.ellipse(50+i*22,350+(i*31)%28,30,9,0,0,7);g.fill()}
 },
 exit(g,w,h){fill(g,'#e9ede8',0,0,w,h);fill(g,'#0c9b62',86,10,120,h-20);g.fillStyle='#f3fff8';g.beginPath();g.arc(160,32,10,0,7);g.fill();g.lineWidth=11;g.lineCap='round';g.strokeStyle='#f3fff8';for(const p of [[[153,46],[136,72],[152,88],[142,112]],[[136,72],[112,84],[98,78]],[[150,48],[128,46],[116,60]],[[152,50],[170,64],[184,56]]]){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}fill(g,'#8b908c',22,40,38,46)},
 staff(g,w,h){fill(g,'#c5242a',0,0,w,h);g.fillStyle='#fff';text(g,'STAFF ONLY',20,24,w-40,30,jp,800)},
 price(g,w,h){fill(g,'#f4f2ec',0,0,w,h);g.strokeStyle='#4c4a48';g.lineWidth=2;g.strokeRect(8,8,w-16,h-16);rows(g,28,20,w-56,18,[.7],'#77736e');g.fillStyle='#4d4843';text(g,'¥3,000',34,40,w-68,24,'Georgia,serif',500)},
 plateA(g,w,h){plate(g,w,h,'#efe9dc','#1f3f8e','#c2362d')},
 plateB(g,w,h){plate(g,w,h,'#2b5790','#dfe9f2','#7fc4d6')},
 tileA(g,w,h){fill(g,'#1c3f86',0,0,w,h);fill(g,'#f0ece0',12,12,w-24,h-24);for(const [x,y] of [[62,70],[188,70],[125,132],[62,196],[188,196]])tulip(g,x,y,1.25,x===125?'#2a62a8':'#c6402d')},
 tileB(g,w,h){fill(g,'#123a78',0,0,w,h);for(const [x,y] of [[62,66],[188,66],[125,128],[62,190],[188,190]])tulip(g,x,y,1.25,'#59b2c8','#e7ecf0')},
 bag(g,w,h){fill(g,'#e9e2d2',0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=38+i*75,y=42+j*75;g.fillStyle=['#a4303a','#2f5a8c','#c98634','#47705a'][(i+j*3)%4];g.beginPath();g.moveTo(x,y-32);g.bezierCurveTo(x+32,y-14,x+22,y+20,x,y+30);g.bezierCurveTo(x-22,y+20,x-32,y-14,x,y-32);g.fill();g.fillStyle='#f3ecdc';g.beginPath();g.ellipse(x,y,7,15,0,0,7);g.fill()}},
 // 柱に掛かる気球柄の長布。
 balloon(g,w,h){fill(g,'#eee6dc',0,0,w,h);for(let j=0;j<13;j++)for(let i=0;i<4;i++){const x=32+i*58,y=34+j*53,c=['#b7353b','#31566d','#7c4a6c','#c56a3a'][(i+j)%4];g.fillStyle=c;g.beginPath();g.ellipse(x,y,17,18,0,0,7);g.fill();g.beginPath();g.moveTo(x-13,y+11);g.lineTo(x+13,y+11);g.lineTo(x+4,y+24);g.lineTo(x-4,y+24);g.fill();g.fillStyle='#eee6dc';g.fillRect(x-16,y-4,32,4);g.fillStyle='#6a4a35';g.fillRect(x-4,y+27,8,6)}},
 paisley(g,w,h){fill(g,'#34222e',0,0,w,h);g.strokeStyle='#b48a4c';g.lineWidth=3;g.strokeRect(12,12,w-24,h-24);for(let k=7;k>0;k--){g.fillStyle=k%2?'#4a2c3a':'#8a5c3c';g.beginPath();for(let i=0;i<=64;i++){const a=i/64*Math.PI*2,r=(k*17)*(1+.10*Math.cos(a*12));g.lineTo(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r*1.35)}g.fill()}g.fillStyle='#c9a666';for(let i=0;i<24;i++){const a=i/24*6.283;g.beginPath();g.arc(w/2+Math.cos(a)*84,h/2+Math.sin(a)*114,4,0,7);g.fill()}},
 shawl(g,w,h){const c=['#7a6858','#a9b6c6','#b3423c','#93763d','#a39f92','#b6a474','#5b3245','#7f4a26'];c.forEach((k,i)=>{fill(g,k,i*w/8,0,w/8-3,h);g.strokeStyle='rgba(240,225,190,.55)';g.lineWidth=2;for(let y=14;y<h;y+=26){g.beginPath();g.ellipse(i*w/8+15,y,5,10,.5,0,7);g.stroke()}})},
 suzani(g,w,h){fill(g,'#d8cfa0',0,0,w,h);fill(g,'#40548e',70,0,w-140,h);for(let y=30;y<h;y+=58)for(let x=30;x<w;x+=52){g.strokeStyle=x>70&&x<w-70?'#c6cfe4':'#8f8436';g.lineWidth=3;g.beginPath();g.ellipse(x+(y%116>58?24:0),y,15,22,0,0,7);g.stroke();g.beginPath();g.ellipse(x+(y%116>58?24:0),y,6,11,0,0,7);g.stroke()}},
 lace(g,w,h){fill(g,'#7f2230',0,0,w,h);fill(g,'#e6d9c4',22,22,w-44,h-44);fill(g,'#294a63',40,40,w-80,h-80);g.fillStyle='#d2a14f';for(let i=0;i<5;i++)for(let j=0;j<5;j++){g.beginPath();g.ellipse(60+i*32,60+j*32,8,11,(i+j)*.7,0,7);g.fill()}g.fillStyle='#b9453a';g.beginPath();g.ellipse(w/2,h/2,34,46,0,0,7);g.fill();g.fillStyle='#e8dfc9';g.beginPath();g.ellipse(w/2,h/2,17,26,0,0,7);g.fill()},
 // レジ脇の青い目の紙。文章は判読できない。
 sheet(g,w,h){fill(g,'#e7e8ea',0,0,w,h);for(const [r,c] of [[42,'#1d56a8'],[30,'#e9f2f6'],[20,'#63b7dc'],[10,'#0c1826']]){g.fillStyle=c;g.beginPath();g.arc(110,62,r,0,7);g.fill()}rows(g,34,126,w-68,150,[.9,.95,.8,0,.92,.88,.95,.5])},
 flagTR(g,w,h){fill(g,'#c8171e',0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(78,70,38,0,7);g.fill();g.fillStyle='#c8171e';g.beginPath();g.arc(88,70,30,0,7);g.fill();g.fillStyle='#fff';star(g,130,70,18,Math.PI)},
 // 国旗の隣の白い小旗。中央の絵柄は赤と青の配色まで確認。
 flagEX(g,w,h){fill(g,'#efeff2',0,0,w,h);g.lineWidth=10;g.strokeStyle='#c8202c';g.beginPath();g.arc(105,58,24,2.6,6.6);g.stroke();g.strokeStyle='#28509c';g.beginPath();g.arc(105,58,24,.4,2.5);g.stroke();rows(g,56,100,98,22,[.9,.6],'#777a88')},
 discount(g,w,h){fill(g,'#f4f3ee',0,0,w,h);g.fillStyle='#2f2f33';text(g,'STUDENT',58,14,114,17,jp,800);text(g,'DISCOUNT',58,38,114,17,jp,800);g.fillStyle='#f3c93c';g.beginPath();g.arc(76,104,36,0,7);g.fill();g.fillStyle='#2f2f33';text(g,'20%',48,90,58,28,jp,900);text(g,'20% 学割',58,158,118,24,jp,700)}
}
function box(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);g.stroke()}
