// S22 英国館の掲示と静止画面。会期中の実写で読めた文言だけを描き直す。写真や配信用の画像は使わない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const sans='"Hiragino Sans","Yu Gothic UI","Noto Sans JP","Noto Sans CJK JP",sans-serif'
const latin='"Avenir Next","Montserrat","Hiragino Sans","Noto Sans JP",sans-serif'
// 2048px の一枚に集約する。[x,y,幅,高さ]
export const regions={
 welcome:[0,0,1180,560],nessie:[1180,0,500,600],eden:[1680,0,368,520],
 nations:[0,560,620,500],beep:[620,560,420,340],film:[1040,606,240,500],mei:[1290,620,380,560],
 great:[1680,520,368,200],pub:[1680,730,368,220],
 playing:[0,1060,560,560],sea:[1560,1762,480,280],finale:[560,1190,700,403],guide:[1260,1190,360,330],totem:[1640,1190,200,560],
 gift:[1860,1190,180,180],card:[1860,1380,180,120],
 mural:[0,1650,900,390],bar:[900,1650,500,130],line1:[900,1790,640,105],line2:[900,1900,640,105]
}
export function at(name,s,t){
 const [x,y,w,h]=regions[name]
 return [(x+1+(w-2)*s)/2048,1-(y+1+(h-2)*(1-t))/2048]
}
const red='#e5352b',navy='#0a3a86',white='#fff'
export function printAtlas(mobile){
 if(typeof document==='undefined'){
  const t=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);t.needsUpdate=true;return t
 }
 const c=document.createElement('canvas');c.width=c.height=mobile?1024:2048
 const g=pen(c.getContext('2d'),letters);g.scale(c.width/2048,c.width/2048)
 g.textBaseline='alphabetic'
 function open(name,paint){
  const [x,y,w,h]=regions[name]
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);paint(w,h);g.restore()
 }
 const fill=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 function text(s,x,y,size,col=white,weight=400,width,face=sans){
  g.fillStyle=col;g.font=weight+' '+size+'px '+face
  width?g.fillText(s,x,y,width):g.fillText(s,x,y)
 }
 const shape=(col,p)=>{g.fillStyle=col;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 // 会期8月の正面、二方向の写真。英文は像に隠れて読めない語を空けたままにする。
 open('welcome',(w,h)=>{
  fill('#083777',0,0,w,h);g.strokeStyle='#062b62';g.lineWidth=5;g.strokeRect(2,2,w-4,h-4)
  text('英国パビリオンへようこそ！',36,72,40,white,700,490)
  ;['これからイギリス全国を旅して、すばらしい','アイデアが、いつでも、どこでも、誰からでも','生まれる可能性があることを見ていきましょう。','','積み木と同じで、たとえひとつひとつは小さな','アイデアでも、やがて大きな発明に成長する','可能性を秘めています。イ','アイデアをまとめるには','さあ、一緒にイギリスのあちこちを訪ねて、','より良い未来を作るアイデアを見ていきましょう。']
   .forEach((s,i)=>s&&text(s,36,128+i*41,22.6,white,500,520))
  text('Welcome to the UK Pavilion!',600,72,41,white,700,540,latin)
  text('The journey you are about to experience',600,128,27,white,500,510,latin)
  text('amazing ideas can come',806,169,27,white,500,300,latin)
  text('at any time.',884,210,27,white,500,160,latin)
  text('spark of',1010,292,27,white,500,110,latin);text('into',1060,333,27,white,500,54,latin)
  text('brilliant',990,374,27,white,500,120,latin);text('together.',960,415,27,white,500,130,latin)
  text('across the UK and',870,475,27,white,500,240,latin);text('build a better future!',846,516,27,white,500,270,latin)
 })
 const card=(w,h,lines,size,gap,x=26,y=size*1.5)=>lines.forEach(([s,latinFace,skip=0],i)=>text(s,x,y+i*gap+skip,size,white,500,w-x*1.6,latinFace?latin:sans))
 open('nations',(w,h)=>{
  fill(red,0,0,w,h);fill('#c42823',0,h-6,w,6)
  ;['イギリスには、イングランド、','スコットランド、ウェールズ、','北アイルランドの4つの国が','あります。'].forEach((s,i)=>text(s,50,84+i*55,39.5,white,500,552))
  ;['The UK has 4 nations:','England, Scotland, Wales','& Northern Ireland.'].forEach((s,i)=>text(s,50,322+i*62,45,white,500,530,latin))
 })
 open('beep',(w,h)=>{
  fill(red,0,0,w,h);fill('#b9251f',0,154,w,4)
  ;['プップー！　日本もイギリスも、','ほかの国とちがって車は左側','通行です。'].forEach((s,i)=>text(s,20,44+i*42,26.5,white,500,392))
  ;['Beep, beep! Unlike many','other countries, both Japan','and the UK drive on the left','side of the road.'].forEach((s,i)=>text(s,20,200+i*39,29,white,500,382,latin))
 })
 open('nessie',(w,h)=>{
  fill(red,0,0,w,h);fill('#b9251f',0,276,w,4)
  ;['天皇陛下は、1980年代に','スコットランドを訪問され、','ネス湖の「かいじゅう」の','伝説をお聞きになりました。','ネッシーのことです！'].forEach((s,i)=>text(s,24,54+i*50,36,white,500,452))
  ;['Emperor Naruhito visited','Scotland in the 1980s to','learn more about the','legend of the Loch Ness','‘Monster’…but I call her','Nessie!'].forEach((s,i)=>text(s,24,328+i*50,37,white,500,452,latin))
 })
 // 施工会社の会期写真で英文の一部は来場者に隠れる。読めた語だけ行の位置を守って置く。
 open('eden',(w,h)=>{
  fill(red,0,0,w,h);fill('#b9251f',0,262,w,4)
  ;['コーンウォールの','エデンプロジェクトには、','世界最大の屋内熱帯雨林','があります。'].forEach((s,i)=>text(s,24,54+i*56,27.5,white,500,328))
  ;[['The Eden',206],['Cornwall',210],['largest',240],['rest in',246]].forEach(([s,x],i)=>text(s,x,312+i*52,29,white,500,344-x,latin))
 })
 open('film',(w,h)=>{
  fill('#c92d25',0,0,w,h)
  ;[['映画',126],['」が',126],['から',126],['だと',126]].forEach(([s,x],i)=>text(s,x,66+i*56,44,white,500,100))
  ;[['film,',126],['The',142],['by',164]].forEach(([s,x],i)=>text(s,x,338+i*54,38,white,500,96,latin))
 })
 open('mei',(w,h)=>{
  fill('#fffdf6',0,0,w,h);fill('#6f7f53',36,28,42,42);fill('#3d3b4d',42,34,30,16);fill('#e6bd98',44,48,26,18)
  text('Mei メイ',88,42,17,'#24304f',700);text('Wales Millennium Centre, Cardiff, Wales',88,58,14,'#24304f',500,226,latin)
  text('カーディフにある',88,73,14,'#24304f',500);text('ウェールズ・ミレニアム・センター',88,88,14,'#24304f',500,230)
  fill('#cfe0ea',0,98,w,280);const sky=g.createLinearGradient(0,98,0,200);sky.addColorStop(0,'#9dc0dc');sky.addColorStop(1,'#e8edee');g.fillStyle=sky;g.fillRect(0,98,w,120)
  shape('#c9862d',[[14,150],[120,120],[300,112],[380,122],[380,268],[180,276],[30,286]])
  g.strokeStyle='#8a5315';g.lineWidth=1
  for(let i=0;i<11;i++){g.beginPath();g.moveTo(16+i*36,144-i*2.6);g.lineTo(26+i*36,284-i*1.6);g.stroke()}
  for(let i=1;i<9;i++){g.beginPath();g.moveTo(16,136+i*16);g.lineTo(380,118+i*16);g.stroke()}
  text('CREU GWIR IN THESE',42,170,30,'#3f6b5e',700,324,latin);text('FEL GWYDR',42,208,32,'#37604f',700,250,latin);text('O FFWRNAIS AWEN',70,246,30,'#3a281b',700,300,latin)
  fill('#3b5f5a',40,284,340,46);for(let i=0;i<14;i++)fill('#9fbdb1',46+i*24,288,14,38)
  text('WNO',150,318,24,'#e8efe9',500);fill('#d9b98a',0,330,w,48);for(let i=0;i<6;i++)fill('#c8a474',0,336+i*8,w,1)
  shape('#e8472f',[[60,404],[72,394],[84,404],[72,420]]);fill('#8fb6cd',104,396,18,18);fill('#8fb6cd',142,396,18,18)
  text('821',44,446,18,'#24304f',700);text('Life was made for sharing these experiences!',44,472,15.4,'#24304f',500,324,latin);text('すてきな体験は、シェアしなきゃ！',44,494,16.5,'#24304f',500)
 })
 open('great',(w,h)=>{
  fill('#86cfc2',0,0,w,h);fill('#173a6d',120,14,226,82)
  text('COME BUILD',136,50,31,white,700,196,latin);text('THE FUTURE',136,85,31,white,700,196,latin)
  const col=['#e5352b','#173a6d','#45a9c9','#f1f5f2']
  for(let i=0;i<26;i++){const x=216+(i*53%146),y=102+(i*37%86),r=5+i*7%11;shape(col[i%4],[[x,y-r],[x+r,y-r/2],[x+r,y+r/2],[x,y+r],[x-r,y+r/2],[x-r,y-r/2]])}
  fill(red,14,136,190,46);text('EXPO 2025',22,157,15,white,700,88,latin);text('Osaka, Kansai',22,173,11,white,500,84,latin);text('GREAT',132,166,18,white,700,64,latin)
 })
 // 英国各地の暮らしの映像。会期写真の、窓・丸卓・暖炉のある酒場の配置だけを拾った独自の静止画。
 open('pub',(w,h)=>{
  fill('#5b3a1f',0,0,w,h);fill('#f0c46a',0,30,w,96);for(let i=0;i<9;i++)fill(i%2?'#e9b556':'#f4cf7e',i*42,30,42,96)
  // 窓と空、壁の額、棚の瓶
  fill('#3a2413',14,38,96,86);for(let i=0;i<3;i++)for(let j=0;j<2;j++)fill(j?'#8fc3e8':'#cfe9f7',19+i*30,43+j*40,26,35)
  fill('#3a2413',126,44,88,70);for(let j=0;j<3;j++){fill('#7a4d26',129,64+j*22,82,4);for(let i=0;i<9;i++)fill(['#2f6b43','#c98a2b','#7b2a20','#d9c27c'][(i*5+j)%4],132+i*9,50+j*22,5,14)}
  for(const [x,y,a,c]of [[228,44,'#b9442f','#f3e2bd'],[228,78,'#2d5f7e','#e7d3a4']]){fill('#3a2413',x,y,30,28);fill(c,x+3,y+3,24,22);fill(a,x+8,y+10,14,12)}
  fill('#2f1c0e',0,126,w,94);for(let i=0;i<11;i++){g.strokeStyle='#6d4524';g.lineWidth=1.6;g.beginPath();g.moveTo(184+(i-5)*22,126);g.lineTo(184+(i-5)*62,h);g.stroke()}
  // 暖炉と火、手前の丸卓と丸椅子、敷物の犬
  fill('#6f2d1c',270,40,98,142);for(let y=0;y<9;y++)for(let x=0;x<5;x++)fill(y%2?'#8a3a24':'#7d331f',272+x*19+(y%2?6:0),42+y*15.4,17,13);fill('#d8b98a',262,84,106,9);fill('#1a0d08',290,108,60,70);shape('#f26a1f',[[298,176],[304,136],[314,154],[322,122],[332,152],[340,138],[344,176]]);shape('#ffd25e',[[308,176],[314,152],[322,140],[330,158],[334,176]])
  const stool=(x,y,r)=>{fill('#2a180c',x-r*.55,y,3,r*1.2);fill('#2a180c',x+r*.45,y,3,r*1.2);g.fillStyle='#b5722f';g.beginPath();g.ellipse(x,y,r,r*.34,0,0,7);g.fill()}
  const table=(x,y,r)=>{fill('#1f120a',x-3,y,6,r*1.15);g.fillStyle='#1f120a';g.beginPath();g.ellipse(x,y+r*1.15,r*.5,r*.14,0,0,7);g.fill();g.fillStyle='#c98338';g.beginPath();g.ellipse(x,y,r,r*.36,0,0,7);g.fill();fill('#f6e3b0',x-9,y-15,7,14);fill('#c46a1c',x-9,y-11,7,10);fill('#f6e3b0',x+6,y-13,7,12)}
  table(84,142,30);stool(44,160,15);stool(124,164,16);table(188,152,38);stool(146,184,18);stool(228,186,19)
  g.fillStyle='#d9a35a';g.beginPath();g.ellipse(286,196,22,9,0,0,7);g.fill();fill('#d9a35a',302,180,14,14);shape('#7a4a20',[[304,182],[308,173],[311,182]])
  // 上端の青い見出し帯。文字は写真で読めないので入れない。
  fill('#1c57a8',20,6,328,24)
 })
 // 遊びの終わりに二面へ出る国旗。会期写真と同じ8本×6段で、上の見出しも同じ場面のもの。
 open('playing',(w,h)=>{
  fill('#1a56b4',0,0,w,h);const stone=['#1c5fbd','#2468c6','#1b55ad','#2f74cd'];let k=0
  for(let y=0;y<h;y+=46)for(let x=-(y*7%60);x<w;){const z=50+(k*37%62);fill(stone[k++%4],x+2,y+2,z-3,43);x+=z}
  shape('#e2552f',[[34,26],[530,26],[502,134],[34,134]]);shape('#f7964a',[[34,26],[524,26],[496,130],[34,130]])
  text('ご参加ありがとうございました',98,72,27,white,800,370);text('THANK YOU FOR PLAYING!',98,110,28,white,800,370,latin)
  const X=36,Y=152,W=488,H=270
  g.save();g.beginPath();for(let i=0;i<8;i++)g.rect(X+i*61+4,Y,51,H);g.clip()
  fill('#2350c4',X,Y,W,H);g.lineWidth=54;g.strokeStyle=white;g.beginPath();g.moveTo(X,Y);g.lineTo(X+W,Y+H);g.moveTo(X+W,Y);g.lineTo(X,Y+H);g.stroke()
  g.lineWidth=20;g.strokeStyle='#f0703a';g.stroke();fill(white,X+W/2-52,Y,104,H);fill(white,X,Y+H/2-46,W,92);fill('#f0703a',X+W/2-31,Y,62,H);fill('#f0703a',X,Y+H/2-28,W,56)
  for(let i=0;i<7;i++)fill('rgba(30,50,110,.5)',X,Y+i*45-1,W,2);g.restore()
  for(let i=0;i<8;i++){fill([1,4,7].includes(i)?'#ffb09a':'#e8f3f7',X+i*61+6,430,47,50);text(String(i+1),X+i*61+21,466,31,'#26315a',500,30,latin)}
  fill('#4a4d86',0,508,w,52)
 })
 // 立体壁と画面をつなぐ波。色は面ごとに重ねるので、ここでは明暗と泡だけを描く。
 const swell=(x0,y0,w,h,n,seed)=>{
  let r=seed;const q=()=>(r=(r*16807)%2147483647)/2147483647
  for(let i=0;i<n;i++){
   const t=q(),x=x0+q()*w,y=y0+t*h,l=(12+q()*46)*(.5+t*.8),e=(q()-.5)*9
   g.strokeStyle=['rgba(255,255,255,.72)','rgba(255,255,255,.42)','rgba(44,66,104,.55)','rgba(30,46,84,.42)'][i%4];g.lineWidth=(.8+q()*2.6)*(.5+t*.7)
   g.beginPath();g.moveTo(x-l/2,y);g.bezierCurveTo(x-l*.2,y-5-e*.4,x+l*.15,y+5+e*.3,x+l/2,y+e);g.stroke()
  }
 }
 open('sea',(w,h)=>{
  let r=4711;const q=()=>(r=(r*16807)%2147483647)/2147483647
  fill('#757575',0,0,w,h)
  for(let i=0;i<460;i++){
   const x=q()*w,y=q()*h,l=26+q()*92,e=(q()-.5)*16,dark=i<230
   g.strokeStyle=dark?['rgba(20,20,20,.38)','rgba(60,60,60,.45)'][i%2]:['rgba(255,255,255,.85)','rgba(255,255,255,.4)','rgba(190,190,190,.5)'][i%3];g.lineWidth=dark?3+q()*8:.8+q()*q()*6
   for(const ox of [-w,0,w])for(const oy of [-h,0,h]){if(x+ox<-60||x+ox>w+60||y+oy<-20||y+oy>h+20)continue;g.beginPath();g.moveTo(x+ox-l/2,y+oy);g.bezierCurveTo(x+ox-l*.2,y+oy-9-e,x+ox+l*.1,y+oy+8+e*.5,x+ox+l/2,y+oy+e);g.stroke()}
  }
 })
 // 浮体風車の海を進む船の場面。会期写真の配置をもとにした独自の静止画で、映像の画は使わない。
 open('finale',(w,h)=>{
  const sky=g.createLinearGradient(0,0,0,216);sky.addColorStop(0,'#a08ab0');sky.addColorStop(.3,'#f6bf74');sky.addColorStop(.75,'#ffe6a6');sky.addColorStop(1,'#fff3cc');g.fillStyle=sky;g.fillRect(0,0,w,216)
  for(let i=0;i<13;i++){g.fillStyle='rgba(255,246,214,.34)';g.beginPath();g.ellipse(60+i*173%w,74+i*29%90,60+i*17%50,5+i%4*2,0,0,7);g.fill()}
  const sea=g.createLinearGradient(0,214,0,h);sea.addColorStop(0,'#f3cf8c');sea.addColorStop(.35,'#c9a98c');sea.addColorStop(1,'#6f93b4');g.fillStyle=sea;g.fillRect(0,214,w,h-214)
  g.save();g.beginPath();g.rect(0,216,w,h-216);g.clip();swell(0,218,w,h-222,420,31);g.restore()
  const mill=(x,y,s,a)=>{g.strokeStyle='#fffaf0';g.lineWidth=4.4*s;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-120*s);g.stroke();g.lineWidth=3.2*s;for(let i=0;i<3;i++){const t=a+i*2.0944;g.beginPath();g.moveTo(x,y-120*s);g.lineTo(x+58*s*Math.sin(t),y-120*s-58*s*Math.cos(t));g.stroke()}}
  mill(78,240,1.18,.5);mill(203,220,.92,.15);mill(531,222,.95,.8);mill(634,238,1.12,.25)
  // 正面から見た作業船。三層の白い上屋、窓、両舷の張り出し、帆柱。
  shape('#51618f',[[262,268],[446,268],[432,318],[276,318]]);shape('#3c4a74',[[276,318],[432,318],[420,330],[288,330]])
  shape('#f3efe9',[[268,216],[440,216],[446,268],[262,268]]);fill('#fdf9f1',280,186,148,32);fill('#fdf9f1',286,152,136,36);fill('#e4574a',282,150,144,7)
  for(let i=0;i<9;i++)fill('#384a68',292+i*14,161,10,15);for(let i=0;i<8;i++)fill('#5a6a86',290+i*17,196,9,9);for(let i=0;i<7;i++)fill('#6d7b96',281+i*22,232,11,10)
  fill('#c9d0dc',272,216,164,4);fill('#e8e4de',334,232,40,34);fill('#dfe3ea',256,262,196,6)
  g.strokeStyle='#5c5148';g.lineWidth=3;g.beginPath();g.moveTo(354,150);g.lineTo(354,98);g.moveTo(336,116);g.lineTo(372,116);g.moveTo(342,130);g.lineTo(366,130);g.moveTo(312,150);g.lineTo(312,130);g.moveTo(396,150);g.lineTo(396,130);g.stroke()
  shape('#3f8fe0',[[446,126],[506,138],[500,178],[440,166]]);g.strokeStyle=white;g.lineWidth=7;g.beginPath();g.moveTo(449,129);g.lineTo(497,175);g.moveTo(503,141);g.lineTo(443,164);g.stroke()
  for(let i=0;i<46;i++){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(268+i*41%172,332+i*17%26,7+i*5%13,2.4,0,0,7);g.fill()}
  // 画面の両脇へ散る角片と、空いた角枠。
  const tone=['#e0532f','#f08a3c','#c8452f','#f5a65a']
  for(let i=0;i<40;i++){const side=i%2,t=(i*61%97)/97,x=8+(i*37%Math.round(40+84*Math.abs(t-.5)*2)),z=9+i*7%22,y=56+t*320;fill(tone[i%4],side?w-x-z:x,y,z,z*.92);fill('rgba(110,30,30,.35)',side?w-x-z:x,y+z*.74,z,z*.18)}
  g.lineWidth=7;for(const [x,y,z,c]of [[66,26,48,'#e0532f'],[128,28,38,'#f3ead8'],[176,64,54,'#3a2f6e'],[520,62,50,'#3a2f6e'],[572,20,52,'#e0532f'],[592,70,44,'#5a3a5a']]){g.strokeStyle=c;g.strokeRect(x,y,z,z*.86)}
  fill('#1f3f9c',168,6,364,48);text('My Dad told me that the world’s',254,26,16.5,white,600,230,latin);text('first floating wind farm was in Scotland.',222,46,16.5,white,600,300,latin)
 })
 open('guide',(w,h)=>{
  fill('#f4f3ed',0,0,w,h);text('ジョニー・ウォーカー',34,62,31,'#1d2c43',500,284);text('バー',34,98,31,'#1d2c43',500)
  text('Johnnie Walker',34,150,31,'#1d2c43',700,270,latin);text('Bar',34,186,31,'#1d2c43',700,80,latin)
  g.strokeStyle='#1d2c43';g.lineWidth=7;g.beginPath();g.moveTo(34,264);g.lineTo(116,264);g.moveTo(88,238);g.lineTo(116,264);g.lineTo(88,290);g.stroke()
  g.lineWidth=4;g.strokeRect(236,246,20,48);g.strokeRect(241,222,10,24);g.beginPath();g.moveTo(266,250);g.lineTo(292,250);g.lineTo(279,272);g.closePath();g.moveTo(279,272);g.lineTo(279,294);g.moveTo(268,294);g.lineTo(290,294);g.stroke();g.strokeRect(300,264,26,30)
 })
 open('totem',(w,h)=>{
  fill('#23265f',0,0,w,h);text('ようこそ',18,82,37,white,700,160);text('Welcome!',18,154,36,white,700,164,latin)
  ;[['3F','IHG ホスピタリティ・スイート'],['','(イベント時のみ)'],['2F','ジョニー・ウォーカー バー'],['1F','レストラン'],['','ギフトショップ'],0,['L3','IHG Hospitality Suite'],['','(Events Only)'],['L2','Johnnie Walker Bar'],['L1','Restaurant'],['','Gift Shop']]
   .forEach((r,i)=>{if(!r)return;text(r[0],18,300+i*21,12,white,600,20,latin);text(r[1],44,300+i*21,i?12:10.2,white,500,150,i>5?latin:sans)})
 })
 open('gift',(w,h)=>{
  fill('#f3f1ec',0,0,w,h);const col=['#e5352b','#1f3f77','#4f8fb5','#ef8a6d','#89a9bd']
  for(let i=0;i<13;i++){const x=22+(i*67%150),y=22+(i*43%142),r=11+i*5%12;g.fillStyle=col[i%5];g.beginPath();for(let j=0;j<6;j++)g.lineTo(x+r*Math.sin(j*1.0472),y-r*Math.cos(j*1.0472));g.closePath();g.fill()}
  fill(red,60,68,62,46);text('GREAT',66,97,16,white,700,50,latin)
 })
 open('card',(w,h)=>{
  fill('#c9d3cb',0,0,w,h);const col=['#e5352b','#1f3f77','#7fb0c8'];for(let i=0;i<8;i++){const x=14+(i*47%112),y=14+(i*29%62);shape(col[i%3],[[x,y-9],[x+8,y-4],[x+8,y+5],[x,y+9],[x-8,y+5],[x-8,y-4]])}
  fill(red,128,88,42,22);text('GREAT',132,104,11,white,700,34,latin)
 })
 // 退場ロビーの広告壁。鳥瞰の緑と花、大きな二言語の言葉。
 open('mural',(w,h)=>{
  fill('#30533f',0,0,w,h);const leaf=['#24462f','#3c6b47','#51805a','#6c5b86','#94588f','#c77da0','#7d6a4d']
  for(let i=0;i<900;i++){const x=(i*197.3)%w,y=(i*89.7+(i%7)*31)%h,r=5+(i*13%19),far=x/w;g.fillStyle=leaf[(i*5+Math.floor(far*4))%7];g.globalAlpha=.52;g.beginPath();g.ellipse(x,y,r*1.3,r,i,0,7);g.fill()}
  g.globalAlpha=1;g.strokeStyle='#b9b5a5';g.lineWidth=16;g.beginPath();g.moveTo(330,h);g.bezierCurveTo(420,300,560,330,690,190);g.bezierCurveTo(740,130,800,120,900,90);g.stroke()
  const shade=g.createLinearGradient(0,0,430,0);shade.addColorStop(0,'rgba(22,48,40,.62)');shade.addColorStop(.6,'rgba(22,48,40,.46)');shade.addColorStop(1,'rgba(22,48,40,0)');g.fillStyle=shade;g.fillRect(0,0,430,h)
  text('AstraZeneca',36,50,27,white,500,170,latin);text('ALEXION',228,50,21,white,500,92,latin)
  text('つながりあって',36,112,29,white,500,220);text('もっと健康な未来へ',36,148,29,white,500,250)
  ;['Our health','is better','when we’re','connected.'].forEach((s,i)=>text(s,36,206+i*46,45,white,700,250,'Georgia,"Times New Roman",serif'))
  text('Ueno Park',52,378,12,white,500,90,latin)
 })
 open('bar',(w,h)=>{
  fill('#25272b',0,0,w,h);g.strokeStyle='#b17a42';g.lineWidth=7;g.strokeRect(4,4,w-8,h-8)
  text('JOHNNIE',38,84,45,'#e9e4da',500,186,'"Copperplate","Times New Roman",serif');text('WALKER',278,84,45,'#e9e4da',500,186,'"Copperplate","Times New Roman",serif')
  g.strokeStyle='#e9e4da';g.lineWidth=5;g.beginPath();g.moveTo(253,36);g.lineTo(249,66);g.lineTo(236,100);g.moveTo(249,66);g.lineTo(266,98);g.moveTo(252,48);g.lineTo(268,60);g.stroke();fill('#e9e4da',243,22,18,7)
 })
 open('line1',(w,h)=>{fill('#1c1c7c',0,0,w,h);text('And the UK is a place that',116,46,31,white,500,410,latin);text('helps small sparks of inspiration',86,86,31,white,500,470,latin)})
 open('line2',(w,h)=>{fill('#3a1f8a',0,0,w,h);text('Please choose a spot,',166,46,31,white,500,310,latin);text('there’s lots to see!',186,86,31,white,500,270,latin)})
 const t=new T.CanvasTexture(c)
 t.anisotropy=mobile?4:8;t.colorSpace=T.NoColorSpace
 // 転送後は描画用の紙面を手放す。再接近時は館ごと描き直す。
 t.onUpdate=()=>{t.onUpdate=null;c.width=c.height=1}
 return t
}
