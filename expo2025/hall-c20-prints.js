// C20　壁面・見出し・画面の版下。会期中の公式360度映像と来場者写真で読めた文だけを組む。
// 読めない小字は行の位置と長さだけを細線で残し、文言は作らない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
// 見出し・白壁・布に共通する織柄。「クレイの感触」の見出しから起こした鏡映の一要素（52×52）。
const weave='AeAP/B8PgDwA/4Dx8AfAH/gH/gDwAD8AP8AeBgPgAfgDwHA4HB8AeAeAA8PhjwP8AHx8HOA/4A+HgewL/wH58B+B//g//gHwH+fD/8EeBfw+A/gZwP+B8D8B2AfwDwfgHgB+AHgAAeAHwYPAAhwQfDweADGDA8Hg8AOQeB4PB4A+D8Dx8PgDwf4H/h8COD7wP8PgMwfPgfh8A7D8PA8PgDwf4+Bh8AOD7z4APgY4fHfAB8BjD4P4APgH4fAfAR8AfD4B4BvgB4PgDAH8DHB+MACfgOYH/wAP8A/Af/AA/gD4B/4Ab8APACfBJ/gA4EB4Pn8MDBwPB+fgwAHA4PB8HEA8BB8Dh9wHwAPIAH/AAAB4gA/8AAAPAAH/wAAB4PA8/AAA/B4Hj4A//4PA8PgB//h8Hh8AD/4fA8HgAD/h8HwMAAP8Dg/gA+A/AAH/AH4H4AA='
export const N=52
export function weaveBits(){
 const raw=atob(weave),out=new Uint8Array(N*N)
 for(let i=0;i<N*N;i++)out[i]=raw.charCodeAt(i>>3)>>(7-(i&7))&1
 return out
}
export function weaveTexture(){
 const bits=weaveBits(),px=new Uint8Array(N*N*4)
 for(let i=0;i<N*N;i++)px.fill(bits[i]?0:255,i*4,i*4+4)
 const t=new T.DataTexture(px,N,N)
 t.wrapS=t.wrapT=T.MirroredRepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 return t
}
export const W=4096,H=3456
// 版の割付。[左,上,幅,高さ]。壁は約230px/m、見出しは約300px/m。
export const area={}
{
 let x=0
 const row=(y,h,list)=>{x=0;for(const [k,w]of list){area[k]=[x,y,w,h];x+=w+4}}
 row(0,596,[['green',724],['tea',360],['clay',724],['tech',360],['craft',724],['saving',724],['agri',360]])
 row(600,596,[['well',360],['land',724],['innov',360],['heritage',724],['art',360],['golden',724],['excel',360],['hub',360]])
 row(1200,180,[['Hgreen',908],['Hclay',908],['Hcraft',908],['Hsaving',908]])
 row(1384,180,[['Htea',446],['Htech',446],['Hagri',446],['Hwell',446],['Hinnov',446],['Hart',446],['Hexcel',446],['Hhub',446]])
 row(1568,180,[['Hland',908],['Hbeauty',908],['Hheritage',908],['Hgolden',908]])
 row(1752,400,[['p0',228],['p1',228],['p2',228],['p3',228],['p4',228],['p5',228],['p6',228],['p7',228]])
 for(let i=0;i<14;i++)area['tv'+i]=[1860+(i%7)*312,1752+(i/7|0)*180,308,174]
 row(2160,575,[['youth',940],['redefine',690],['advance',940],['friend',552],['graffiti',430],['mat',230],['rug',250]])
 row(2740,520,[['welcome',1700],['screen',900],['kiosk0',560],['kiosk1',560],['scarf',250]])
 for(let i=0;i<3;i++){area['noteL'+i]=[3652+i*104,1200,100,372];area['noteR'+i]=[4000,i*330,94,326]}
 row(3264,188,[['mural',1000],['flagB',290],['flagJ',290],['stop',126],['r1',126],['r2',126],['r3l',126],['r3r',126],['entry',126],['exit',126],['run',260],['plaque',330],['strip',60],['tab',220],['out',200],['camo',200],['poster',134]])
}
const jp='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif'
const en='"DIN Condensed","Barlow Condensed","Arial Narrow","Helvetica Neue",sans-serif'
const rnd=s=>()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
export function prints(scale){
 const cv=document.createElement('canvas')
 cv.width=W*scale;cv.height=H*scale
 const g=pen(cv.getContext('2d'),letters)
 g.scale(scale,scale)
 const tile=document.createElement('canvas')
 tile.width=tile.height=N*2
 {
  const c=tile.getContext('2d'),im=c.createImageData(N*2,N*2),b=weaveBits()
  for(let y=0;y<N*2;y++)for(let x=0;x<N*2;x++){
   const i=x<N?N-1-x:x-N,j=y<N?N-1-y:y-N
   if(b[i+N*j])im.data[(x+y*N*2)*4+3]=255
  }
  c.putImageData(im,0,0)
 }
 // 柄は一つの色で刷る。period は1周期の画素数。
 function pattern(w,h,period,color,alpha=1){
  const o=document.createElement('canvas');o.width=o.height=N*2
  const c=o.getContext('2d');c.drawImage(tile,0,0);c.globalCompositeOperation='source-in';c.fillStyle=color;c.fillRect(0,0,N*2,N*2)
  g.save();g.globalAlpha=alpha;g.imageSmoothingEnabled=true
  for(let y=-period*.3;y<h;y+=period)for(let x=-period*.35;x<w;x+=period)g.drawImage(o,x,y,period+.5,period+.5)
  g.restore()
 }
 function put(key,fn){
  const [x,y,w,h]=area[key]
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();fn(w,h);g.restore()
 }
 const box=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
 const oval=(x,y,a,b,k,r=0)=>{g.fillStyle=k;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
 const poly=(p,k)=>{g.fillStyle=k;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 const line=(p,k,w,round=true)=>{g.strokeStyle=k;g.lineWidth=w;g.lineCap=g.lineJoin=round?'round':'butt';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 const curve=(p,k,w)=>{g.strokeStyle=k;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(...p.at(-1));g.stroke()}
 // 指定した幅に合わせて字面を組む。w を省くと自然な字幅。
 function text(s,x,y,h,k='#fff',align='center',w=0,font=0,weight='bold'){
  g.save();g.translate(x,y);g.fillStyle=k
  g.font=weight+' '+h+'px '+(font===1?jp:font===2?'"Snell Roundhand","Brush Script MT",cursive':/[\u3000-\u9fff\uff00-\uffef]/.test(s)?jp:en)
  g.textBaseline='middle';g.textAlign=align
  const m=g.measureText(s).width
  if(w&&m>0)g.scale(w/m,1)
  g.fillText(s,0,0);g.restore()
 }
 // 判読できない小字。行の長さと濃度だけを残す。
 const lines=(x,y,w,n,step,k,align=0,a=.55)=>{/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
 const tone=(w,h,list,dir=0)=>{const v=dir?g.createLinearGradient(0,0,w,h):g.createLinearGradient(0,0,0,h);list.forEach((k,i)=>v.addColorStop(i/(list.length-1),k));g.fillStyle=v;g.fillRect(0,0,w,h)}
 const glow=(x,y,r,k,a=1)=>{g.save();g.globalAlpha=a;const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,k);v.addColorStop(1,k+'00');g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}

 // ---- 見出し
 const heads={
  Hgreen:[['グリーン成長：共に改善創出に向けて'],['GREEN GROWTH: TOGETHER WE CREATE BETTER'],600,535],
  Hclay:[['クレイの感触'],['TOUCH OF CLAY'],236,194],
  Hcraft:[['心を込めたクラフト'],['CRAFTED WITH CARE'],312,232],
  Hsaving:[['未来の世代に向けて資源の節約'],['SAVING RESOURCES FOR FUTURE GENERATION'],480,505],
  Htea:[['新鮮なお茶'],['TEA FOR FRESHNESS'],196,250],
  Htech:[['テクノロジーによる暮らしの','トランスフォーメーション'],['TRANSFORMING LIVES THROUGH','TECHNOLOGY'],356,290],
  Hagri:[['健康的な生活のための農業'],['AGRICULTURE FOR HEALTHY LIFE'],348,302],
  Hwell:[['より良く生きるための','ウェルネス'],['WELLNESS FOR BETTER LIFE'],296,260],
  Hinnov:[['革新的なバングラデシュ：','未来のためのより良い生活'],['INNOVATIVE BANGLADESH:','BETTER LIFE FOR THE FUTURE'],330,276],
  Hart:[['生活技術と','クラフトマンシップ'],['THE ART OF LIVING & CRAFTMANSHIP'],216,290],
  Hexcel:[['卓越したグローバルサービス'],['EXCELLENCE IN GLOBAL SERVICE'],330,266],
  Hhub:[['バングラデシュ新興ITハブ'],['BANGLADESH: THE EMERGING IT HUB'],316,276],
  Hland:[['夢の国とオポチュニティーの国'],['LAND OF DREAMS & OPPORTUNITIES'],470,384],
  Hbeauty:[['美しいバングラデシュ'],['BEAUTIFUL BANGLADESH'],384,314],
  Hheritage:[['遺産をサステナビリティへ'],['HERITAGE TO SUSTAINABILITY'],412,330],
  Hgolden:[['ゴールデンファイバー：持続性と循環性'],['GOLDEN FIBER: SUSTAINABILITY & CIRCULARITY'],596,506]
 }
 for(const [k,[ja,e,wj,we]]of Object.entries(heads))put(k,(w,h)=>{
  box(0,0,w,h,'#0b7f5b');pattern(w,h,154,'#075b43',.86)
  const n=ja.length+e.length,big=ja.length>1?31:44,small=e.length>1?21:ja.length>1?21:28
  let y=h*.5-(ja.length*big*1.16+e.length*small*1.16)/2
  const most=Math.max(...ja.map(s=>s.length)),long=Math.max(...e.map(s=>s.length))
  for(const s of ja){y+=big*.58;text(s,w/2,y,big,'#f4f1e8','center',wj*s.length/most,1);y+=big*.58}
  for(const s of e){y+=small*.58;text(s,w/2,y+2,small,'#f4f1e8','center',we*s.length/long);y+=small*.58}
 })

 // ---- 左壁
 // 図記号は現物と同じ題材の輪郭。
 const icon={
  chart(x,y){for(let i=0;i<4;i++)box(x-24+i*13,y+18-i*9,9,16+i*9,'#fff');line([[x-28,y+8],[x-10,y-8],[x+2,y-2],[x+26,y-26]],'#fff',4);poly([[x+30,y-32],[x+30,y-16],[x+15,y-30]],'#fff')},
  worker(x,y){oval(x,y-18,10,12,'#fff');box(x-14,y-26,28,5,'#fff');g.beginPath();g.arc(x,y-26,11,Math.PI,0);g.fill();poly([[x-20,y+20],[x-16,y],[x+16,y],[x+20,y+20]],'#fff');gear(x+24,y+6,11)},
  basket(x,y){poly([[x-32,y-4],[x+32,y-4],[x+24,y+26],[x-24,y+26]],'#fff');for(let i=-2;i<3;i++)oval(x+i*11,y-10,8,9,'#fff');for(let i=-2;i<3;i++)line([[x+i*10,y+2],[x+i*8,y+20]],'#c33',2.4)},
  net(x,y){for(const [a,b]of [[-24,-14],[26,-24],[24,16],[-22,18],[2,28]]){line([[x,y],[x+a,y+b]],'#fff',3.4);oval(x+a,y+b,6,6,'#fff')}oval(x,y,11,11,'#fff')},
  road(x,y){poly([[x+10,y-22],[x+38,y-10],[x+44,y+22],[x+4,y+22],[x+14,y+2],[x-4,y-12]],'#fff');line([[x+16,y-14],[x+28,y+2],[x+24,y+18]],'#c22',2.4);box(x-30,y-20,24,4,'#fff');for(const u of [-27,-12])box(x+u,y-26,4,20,'#fff')},
  pin(x,y){oval(x,y-14,15,16,'#fff');poly([[x-13,y-8],[x+13,y-8],[x,y+14]],'#fff');oval(x,y-15,6,6,'#d01f2c');for(const [a,b]of [[-32,24],[30,20],[12,34]]){line([[x,y+12],[x+a,y+b]],'#fff',3);oval(x+a,y+b,6,6,'#fff')}},
  shop(x,y){box(x-26,y-8,54,34,'#fff');poly([[x-32,y-28],[x+34,y-28],[x+36,y-8],[x-34,y-8]],'#fff');for(let i=-2;i<3;i++)line([[x+i*13,y-27],[x+i*14,y-9]],'#bb2430',2.6);box(x-8,y+4,13,22,'#b0313c');box(x+11,y+4,11,10,'#b0313c')},
  leaf(x,y){g.fillStyle='#fff';g.beginPath();g.moveTo(x-30,y+20);g.quadraticCurveTo(x-28,y-28,x+32,y-24);g.quadraticCurveTo(x+18,y+26,x-30,y+20);g.fill();line([[x-32,y+24],[x+12,y-12]],'#0b7455',3)},
  hands(x,y,f){for(const s of [-1,1]){poly([[x+s*14,y+30],[x+s*40,y+22],[x+s*44,y-8],[x+s*36,y-8],[x+s*30,y+8],[x+s*12,y+16]],'#fff')}f(x,y-12)}
 }
 function gear(x,y,r){for(let i=0;i<8;i++){const a=i*Math.PI/4;line([[x,y],[x+Math.cos(a)*r*1.28,y+Math.sin(a)*r*1.28]],'#fff',r*.42)}oval(x,y,r,r,'#fff');oval(x,y,r*.42,r*.42,'#cf2430')}
 put('green',(w,h)=>{
  box(0,0,w,h,'#0a6f50')
  g.fillStyle='#d5141f';g.beginPath();g.moveTo(0,0);g.lineTo(434,0);g.quadraticCurveTo(434,150,350,280);g.quadraticCurveTo(250,430,0,470);g.fill()
  text('INVESTMENT IN BANGLADESH TO BE A PARTNERSHIP IN PROGRESS',344,26,17,'#fff','center',284)
  text('バングラデシュへの投資は共に前進するパートナーシップ',344,41,11.5,'#fff','center',246)
  line([[46,37],[190,36]],'#eee',1);line([[500,31],[648,29]],'#eee',1)
  const t=(a,b,x,y,align,w1)=>{a.forEach((s,i)=>text(s,x,y+i*10,10.6,'#fff',align));b.forEach((s,i)=>text(s,x,y+a.length*10+1+i*8.6,8,'#fff',align,s.length*(s.length>16?5.7:s.length>11?6:7)))}
  g.save();g.translate(0,0)
  const at=(fn,x,y,s=.5)=>{g.save();g.translate(x,y);g.scale(s,s);fn(0,0);g.restore()}
  at(icon.chart,64,86);t(['GROWING','ECONOMY'],['成長を続ける経済'],86,74,'left')
  at(icon.worker,212,84);t(['SKILLED AND','AFFORDABLE MANPOWER'],['熟練した手頃な人材'],234,72,'left')
  at(icon.basket,390,82);t(['GROWING','CONSUMER MARKET'],['成長を続ける消費者市場'],412,70,'left')
  at(icon.net,568,78);t(['REGIONAL','CONNECTIVITY'],['地域の連結性'],630,66,'right')
  at(icon.road,118,130);t(['EMPOWERING','INFRASTRUCTURE'],['発展を支えるインフラ'],52,126,'left')
  at(icon.pin,214,130);t(['THRIVING','MANUFACTURING HUB'],['活気あふれる','マニュファクチャリングハブ'],300,116,'right')
  at(icon.shop,390,132);t(['BOOMING','DOMESTIC MARKET'],['好調な国内市場'],412,120,'left')
  at(icon.leaf,546,122);t(['ENERGY AND','SUSTAINABILITY FOCUS'],['エネルギーとサステナビリティへの注力'],630,116,'right')
  text('A NATION ON THE RISE',330,163,16,'#fff','center',96);text('飛躍する国',330,178,12,'#fff','center',48)
  line([[44,171],[276,169]],'#eee',1);line([[388,164],[644,163]],'#eee',1)
  at((x,y)=>icon.hands(x,y,(a,b)=>gear(a,b,13)),262,204);t(['SKILL AND ENTREPRENEURSHIP','DEVELOPMENT INITIATIVES'],['能力開発と起業家精神開発の取り組み'],342,200,'center')
  at((x,y)=>icon.hands(x,y,(a,b)=>{oval(a,b,11,17,'#fff')}),500,203);t(['ENVIRONMENT FRIENDLY','BUSINESS INITIATIVES'],['環境に優しいビジネスの取り組み'],584,199,'center')
  g.restore()
 })
 const r=rnd(20)
 put('tea',(w,h)=>{
  tone(w,h,['#4a4646','#3a3839','#4b4646'])
  for(let i=0;i<900;i++){g.globalAlpha=.16;box(r()*w,r()*h,2+r()*5,1+r()*3,r()<.5?'#8b8380':'#1d1c1d')}g.globalAlpha=1
  // 茶葉と素焼きの器。正面の映像で確認した八つの位置。
  for(const [x,y,n]of [[70,52,2],[150,40,9],[196,40,5],[282,52,6],[92,146,8],[200,146,8],[262,132,9]])for(let i=0;i<n*7;i++)oval(x+(r()-.5)*70,y+(r()-.5)*44,6,2.6,['#3f7a28','#5d9d37','#2d5f21'][i%3],r()*3)
  for(const [x,y,k]of [[60,50,'#d98a67'],[150,48,'#d98a67'],[206,36,'#d98a67'],[290,50,'#d98a67'],[84,136,'#d98a67'],[150,138,'#c8cdd6'],[212,130,'#d98a67'],[300,134,'#d98a67']]){oval(x,y,14,12,k);oval(x,y-1,10,8,'#f0b192')}
  text('2.20 MILLION KG',146,92,15,'#fff','center',74);text('9TH LARGEST',236,92,15,'#fff','center',62)
  lines(146,101,66,1,6,'#ddd',1);lines(236,101,70,1,6,'#ddd',1)
  text('220万キログラム',146,112,11,'#fff','center',74);text('世界第9位',236,112,11,'#fff','center',50);lines(146,121,58,1,5,'#ddd',1);lines(236,121,58,1,5,'#ddd',1)
  g.fillStyle='#5dab35';for(const [a,s]of [[-.5,1],[.35,.8],[1.05,.7]]){g.save();g.translate(330,268);g.rotate(a);g.beginPath();g.ellipse(18*s,-10,28*s,10*s,-.4,0,7);g.fill();g.restore()}
  for(let i=0;i<620;i++){const x=r()*w,y=h-190+r()*190;if(x<30||y>h-170+18*Math.sin(x*.05))line([[x,y],[x+(r()-.5)*8,y-6-r()*8]],['#5d8a2b','#79a538','#446d20','#93b94d'][i%4],2.2)}
 })
 put('clay',(w,h)=>{
  tone(w,h,['#c9c1b7','#b3a99e','#8f857b'],1)
  for(let i=0;i<26;i++){g.globalAlpha=.2;g.strokeStyle=i%2?'#efe8de':'#887f76';g.lineWidth=5+i%5*3;g.beginPath();g.ellipse(362,322,150+i*15,138+i*14,.05,0,7);g.stroke()}
  g.globalAlpha=1
  oval(362,326,118,112,'#e6d8c9');oval(362,326,94,90,'#c5b19f');oval(362,326,90,86,'#eadfd2');oval(362,326,74,71,'#bfae9f');oval(362,326,71,68,'#efe6da')
  // 絵付けの筆と両手
  line([[286,222],[404,10]],'#6b3d22',17);line([[286,222],[300,196]],'#3b2c25',15);poly([[262,282],[278,214],[296,224],[272,288]],'#d9cbb9')
  const skin='#c98a66',dark='#a5694a'
  g.fillStyle=skin;g.beginPath();g.moveTo(724,0);g.lineTo(446,0);g.quadraticCurveTo(372,28,366,70);g.quadraticCurveTo(380,96,430,88);g.quadraticCurveTo(540,60,610,60);g.lineTo(724,40);g.fill()
  g.beginPath();g.moveTo(724,28);g.quadraticCurveTo(590,60,520,74);g.quadraticCurveTo(462,82,470,108);g.quadraticCurveTo(540,122,560,176);g.quadraticCurveTo(568,280,552,330);g.quadraticCurveTo(510,392,478,398);g.quadraticCurveTo(464,410,486,420);g.quadraticCurveTo(596,404,640,300);g.quadraticCurveTo(676,180,724,150);g.fill()
  g.fillStyle=skin;g.beginPath();g.moveTo(330,0);g.lineTo(308,38);g.lineTo(322,88);g.lineTo(344,66);g.lineTo(352,0);g.fill()
  curve([[560,170],[590,230],[572,330],[520,398]],dark,4);curve([[470,104],[560,96],[640,70]],dark,4);oval(382,76,16,10,'#e4b59a',.5)
  text('26%',122,54,14,'#4a4440');text('AVERAGE ANNUAL GROWTH',122,65,8,'#4a4440');text('RATE OF EXPORT MARKET',122,73,8,'#4a4440');text('26%',122,86,12,'#4a4440');text('輸出市場の年間平均成長率',122,96,6.6,'#4a4440')
  text('20%',238,52,14,'#4a4440');text('AVERAGE ANNUAL GROWTH RATE',238,63,8,'#4a4440');text('OF THE DOMESTIC MARKET',238,71,8,'#4a4440');text('20%',238,84,12,'#4a4440');text('国内市場の年間平均成長率',238,94,6.6,'#4a4440')
 })
 put('tech',(w,h)=>{
  tone(w,h,['#b9b3ad','#938c87','#5a5553']);glow(270,80,150,'#ece5dd',.6)
  g.fillStyle='#d9d3cc';g.beginPath();g.moveTo(40,150);g.quadraticCurveTo(96,102,132,128);g.lineTo(146,176);g.lineTo(100,214);g.lineTo(34,220);g.fill();g.beginPath();g.moveTo(0,250);g.quadraticCurveTo(96,190,160,220);g.lineTo(168,300);g.lineTo(0,330);g.fill()
  for(let i=0;i<5;i++)box(120+i*20,300+i*20,250,9,i%2?'#3a3838':'#777170')
  text('AT A 14% CAGR',104,48,13,'#3d3936','center',62);text('MANUFACTURING SECTOR IN BANGLADESH GROWING RAPIDLY',104,58,6.6,'#3d3936','center',122);text('14%のCAGR',104,74,11,'#3d3936','center',50);text('バングラデシュの製造業部門が急成長中',104,84,5.4,'#3d3936','center',86)
  text('600000 PEOPLE',268,46,13,'#3d3936','center',66);text('EMPLOYED BY 40000 LE COMPANIES',268,56,6.6,'#3d3936','center',71);text('600,000人',268,72,11,'#3d3936','center',44);text('主要企業40,000社により雇用',268,82,5.4,'#3d3936','center',64)
 })
 put('craft',(w,h)=>{
  tone(w,h,['#4a4544','#5f5653','#92765f','#a07f66'],1);glow(150,250,190,'#1f1c1d',.8);glow(420,300,120,'#d59a7a',.9);glow(690,90,170,'#1e1b1c',.7)
  g.fillStyle='#d99d7d';g.beginPath();g.ellipse(424,282,50,40,.5,0,7);g.fill();g.fillStyle='#efc2a6';g.beginPath();g.ellipse(436,300,24,17,.4,0,7);g.fill()
  g.strokeStyle='#e8d6c0';g.lineWidth=3;g.setLineDash([12,8]);g.beginPath();g.moveTo(190,360);g.quadraticCurveTo(300,430,610,380);g.stroke();g.setLineDash([])
  for(let i=0;i<9;i++)oval(196+i*7,330+i*14,6,8,'#5b4030')
  text('5%',470,54,13);text('COMPOUNDED',470,64,6.5);text('ANNUAL GROWTH',470,71,6.5);text('5%',470,84,11);text('年平均成長率',470,93,6.5)
  text('250+',532,52,13);text('TANNERS',532,62,6.5);text('250社以上',532,83,10.5);text('タンナーの数',532,92,6.5)
  text('3500+',602,51,13);text('SMALL & MEDIUM',602,61,6.5);text('MANUFACTURING UNITS',602,68,6.5);text('3,500社以上',602,82,10.5);text('中小製造企業の数',602,91,6.5)
  text('90+',680,50,13);text('LARGE',680,60,6.5);text('MANUFACTURERS',680,67,6.5);text('90社以上',680,81,10.5);text('大手製造業者',680,90,6.5)
  for(const x of [504,562,644])line([[x,44],[x,98]],'#ddd',1)
 })
 put('saving',(w,h)=>{
  tone(w,h,['#a79d96','#8d817a','#7d6c61'],1);glow(560,60,240,'#e7ded6',.8)
  // ミシンの曲面と金具
  g.fillStyle='#d9d1ca';g.beginPath();g.moveTo(400,0);g.quadraticCurveTo(620,40,724,210);g.lineTo(724,0);g.fill()
  curve([[640,0],[618,110],[560,190],[520,230]],'#3b4254',18);curve([[640,0],[620,110],[562,188]],'#6f7688',5)
  box(560,150,36,76,'#6d6461');oval(540,300,110,60,'#c7a98c',.3)
  text('THREADING TOGETHER',150,52,8);text('EVERY-WEAR',150,63,14,'#fff','center',56);text('HERE IN BANGLADESH',150,74,7);text('あらゆるウェア',150,88,10);text('をバングラデシュ国内で縫製',150,98,6.6)
  text('233',430,86,66,'#5d9b36','center',110)
  box(492,56,120,62,'#5d9b36')
  ;["UNITED STATES GREEN BUILDING COUNCIL’S",'(USGBC) LEADERSHIP IN ENERGY AND','ENVIRONMENTAL DESIGN (LEED) CERTIFIED GREEN','READYMADE GARMENT (RMG) FACTORIES'].forEach((s,i)=>text(s,502,65+i*10.4,7.2,'#fff','left',[76,66,87,71][i]))
  text('233米国グリーン ビルディング評議会(USGBC)の',502,106,4.7,'#fff','left',81);text('LEED認証を受けた環境配慮型既製服(RMG)工場',502,113,4.7,'#fff','left',80)
  oval(644,88,38,38,'#f1f3ea');oval(644,88,36,36,'#5d9b36');oval(644,88,26,26,'#f1f3ea')
  g.fillStyle='#5d9b36';for(const a of [-.9,-.45,0,.45,.9]){g.save();g.translate(644,100);g.rotate(a);g.beginPath();g.ellipse(0,-14,4.6,11,0,0,7);g.fill();g.restore()}
  box(616,98,56,10,'#5d9b36');text('LEED CERTIFIED',644,103,7,'#fff','center',50)
  const ring=(s,R,a0,step)=>[...s].forEach((c,i)=>{g.save();g.translate(644,88);g.rotate(a0+i*step);text(c,0,-R,7.4,'#fff');g.restore()})
  ring('U.S. GREEN BUILDING COUNCIL',31,-1.72,.132);text('USGBC',644,119,7.4,'#fff')
 })
 put('agri',(w,h)=>{
  tone(w,h,['#4a4647','#3b3839','#575152']);for(let i=0;i<50;i++){g.globalAlpha=.18;line([[0,40+i*8],[w,-20+i*8]],i%3?'#666':'#222',2)}g.globalAlpha=1
  box(0,268,w,328,'#a59b91');glow(180,330,160,'#d8d0c4',.6)
  text('BANGLADESH HAS THE MOST',214,42,17,'#fff','center',170);text('FERTILE LAND IN THE WORLD',214,59,17,'#fff','center',170);text('バングラデシュは世界で最も肥沃な土地を持つ国',214,78,11,'#fff','center',206)
  const f=(x,y,a,b,c)=>{text(a,x,y,14,'#fff');b.forEach((s,i)=>text(s,x,y+12+i*8,7.4,'#fff'));text(c,x,y+14+b.length*8,7,'#fff')}
  f(150,106,'3RD LARGEST',['RICE, VEGETABLE AND ONION','PRODUCER IN THE WORLD'],'世界第3位の米、野菜、玉ねぎの生産')
  f(286,102,'2ND LARGEST',['JUTE PRODUCER IN THE WORLD'],'世界第2位ジュートの生産')
  f(150,150,'7TH LARGEST',['POTATO HARVEST IN THE WORLD'],'世界第7位ジャガイモ収穫量')
  f(286,146,'7TH LARGEST',['MANGO HARVEST IN THE WORLD'],'世界第7位マンゴー収穫量')
  // 五枚の葉形に収めた農産物
  const leaf=(x,y,s,a,k,dots)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-46*s,-70*s,0,-150*s);g.quadraticCurveTo(46*s,-70*s,0,0);g.fillStyle=k;g.fill();g.strokeStyle='#f4efe4';g.lineWidth=5;g.stroke();g.clip();for(let i=0;i<60;i++)oval((r()-.5)*90*s,-r()*150*s,4,6,dots[i%dots.length],r()*3);g.restore()}
  leaf(214,470,.62,-1.05,'#8b9560',['#a8a276','#cfd0a6']);leaf(214,470,.62,1.05,'#7d8752',['#a4b06a','#d9dec0']);leaf(214,470,.88,-.55,'#c9a62d',['#e5c840','#8c9a2a']);leaf(214,470,.88,.55,'#5f8d3b',['#c4302c','#8bb352','#db4a3a']);leaf(214,470,1,0,'#a9b13e',['#7d9b2f','#d9c978','#e9dfa0'])
 })
 put('well',(w,h)=>{
  tone(w,h,['#36373b','#303740','#3d5662','#58808d','#2e4a56']);for(let i=0;i<34;i++){g.globalAlpha=.1;box(r()*w,r()*h,30+r()*60,16+r()*40,'#a7d2dd')}g.globalAlpha=1
  text('100+',114,38,14);text('EXPORT DESTINATIONS',114,49,8);text('100か国以上',114,64,11);text('輸出先国の数',114,74,7)
  text('15% LOWER',238,32,14);text('PRODUCTION COST THAN INDIA/CHINA',238,43,7.4);text('15%',238,58,13);text('インドや中国よりも15%低い生産コスト',238,70,7)
  box(150,340,62,24,'#e9e8e4');g.fillStyle='#184b3c';g.beginPath();g.roundRect(142,362,78,62,14);g.fill();box(142,384,78,28,'#dfe6e2')
  oval(262,382,26,36,'#d7e2e4');oval(262,360,15,15,'#eef3f3');for(let i=0;i<16;i++){box(204+(i%8)*14,446+(i>>3)*14,9,20,i%3?'#e5e2da':'#2d6d50');box(204+(i%8)*14,442+(i>>3)*14,9,6,i%3?'#b32c2c':'#d0d6d4')}
 })

 // ---- 右壁
 put('land',(w,h)=>{
  box(0,0,w,h,'#eae6df');pattern(w,h,116,'#cfcac2',.9)
  // 赤帯の図柄。凧、独立記念碑、国花の睡蓮、国会議事堂などを現物の並び順に描く。
  for(const [x0,flip]of [[0,0],[w-48,1]]){
   box(x0,0,48,h,'#c2101f');g.save();g.translate(x0,0)
   poly([[24,18],[40,34],[20,46],[8,30]],'#f1c22a');poly([[38,40],[47,48],[36,56],[30,48]],'#f1c22a')
   for(const [a,b,c]of [[2,18,9],[15,30,18],[35,18,9]])box(a,120-b,c,b,'#f0eceb');box(19,94,10,24,'#c2101f')
   g.fillStyle='#46497c';for(const a of [-.8,-.4,0,.4,.8]){g.save();g.translate(24,178);g.rotate(a);g.beginPath();g.ellipse(0,-12,5,12,0,0,7);g.fill();g.restore()}line([[4,184],[44,184]],'#ece9ea',4)
   box(0,206,48,54,'#d9a3a0');for(let i=0;i<7;i++)line(Array.from({length:7},(_,j)=>[4+i*7+(j%2)*3,206+j*9]),'#c2101f',2);box(8,238,32,22,'#8c8a99');box(16,222,16,18,'#54557e');oval(24,222,8,8,'#54557e')
   oval(20,300,9,10,'#f3c02c');poly([[8,326],[14,306],[30,306],[36,326]],'#e6eef0');for(let i=0;i<20;i++)oval(14+r()*32,326+r()*14,4,3,'#5ab23a')
   box(6,380,36,24,'#e9b62d');for(let i=0;i<4;i++)box(9+i*9,386,5,18,'#a33620');oval(24,378,8,9,'#e9b62d')
   oval(14,446,10,10,'#e9a53c');oval(36,446,10,10,'#4aa093');oval(14,446,4,4,'#b92a26');oval(36,446,4,4,'#f3e2a4')
   oval(24,540,17,17,'#e6742a');oval(24,548,10,8,'#fff');oval(18,536,2.4,3,'#222');oval(30,536,2.4,3,'#222');for(const a of [-9,0,9])line([[24+a,524],[24+a*.7,530]],'#33201a',3);oval(4,560,9,16,'#2f8b3d',.5);oval(44,560,9,16,'#2f8b3d',-.5)
   g.restore()
  }
  text('WELCOME TO',324,98,15,'#2c2a2b','center',84,0,'normal')
  text('Bangladesh',350,126,92,'#d3122c','center',284,2);text('EXPLORE & ENGAGE',406,164,17,'#25543f','center',146,0,'normal');for(let i=0;i<3;i++)line([[484+i*6,158],[488+i*6,164],[484+i*6,170]],'#d3122c',2.4)
 })
 put('innov',(w,h)=>{
  tone(w,h,['#c9c4be','#a8a29c','#6d6966','#3a3838']);oval(54,120,42,42,'#38332f');box(14,150,90,160,'#8f8b89');oval(110,184,28,34,'#2b2625');g.fillStyle='#d9d6d3';g.beginPath();g.roundRect(84,220,72,170,26);g.fill()
  line([[186,92],[262,56],[330,84]],'#e4e1dd',26);line([[186,92],[186,150],[232,170]],'#dcd8d4',22);for(const [x,y]of [[186,92],[262,56],[232,170]])oval(x,y,15,15,'#8d8884')
  for(let i=0;i<60;i++)line([[250+r()*100,150+r()*240],[250+r()*100,150+r()*240]],i%2?'#4a4644':'#c1bbb5',1.6)
  const c=(x,y,a,b,d,e)=>{text(a,x,y,11);text(b,x,y+8.5,5.6);text(d,x,y+82,8.6);if(e)text(e,x,y+91,5.6)}
  c(76,112,'ONNESHA','THE FIRST MICRO SATELLITE INVENTION','ONNESHA','初の超小型人工衛星発明');c(180,112,'AI-POWERED LANGUAGE','SOFTWARE FOR INCLUSIVE GROWTH','AIを活用した言語モデル');c(286,114,'UIU MARS ROVER','THE FIRST MARS ROVER INVENTION','UIU火星探査機','初の火星探査機発明')
  text('RICE',76,216,11);text('ANTDRONE',180,217,11);text('DUBOTECH',286,217,11);lines(76,223,60,1,5,'#eee',1);lines(180,224,80,1,5,'#eee',1);lines(286,224,80,1,5,'#eee',1)
 })
 put('heritage',(w,h)=>{
  tone(w,h,['#3a3637','#4b4545','#5d5450'],1)
  for(let i=0;i<60;i++){g.globalAlpha=.8;line([[120+i*9,h],[250+i*2.6,300+r()*20]],['#d98e32','#a8462c','#6b4469','#c9a03b','#8c2f37','#b7a89a'][i%6],5)}g.globalAlpha=1
  g.fillStyle='#8a8482';g.beginPath();g.moveTo(170,130);g.quadraticCurveTo(290,120,336,220);g.quadraticCurveTo(344,300,280,306);g.quadraticCurveTo(200,280,170,240);g.fill();curve([[200,170],[270,180],[312,250]],'#4a4544',6);curve([[190,210],[250,220],[288,280]],'#4a4544',6)
  for(let i=0;i<14;i++)line([[500,360+i*17],[724,330+i*18]],['#b53f56','#d9b69b','#7c3f4e','#d7c7ae'][i%4],8)
  text('A HISTORY OF FINEST CRAFTMANSHIP',256,42,12.5,'#fff','center',150);text('最高のクラフトマンシップの歴史',256,57,9.5,'#fff','center',126)
  text('FROM THE LAND OF RICH CULTURE',596,40,12.5,'#fff','center',140);text('豊かな文化の国から',596,55,9.5,'#fff','center',74)
 })
 put('art',(w,h)=>{
  tone(w,h,['#5c5552','#756a63','#4b4543']);g.fillStyle='#c58a64';g.beginPath();g.moveTo(360,60);g.quadraticCurveTo(250,70,208,150);g.quadraticCurveTo(250,190,360,176);g.fill();line([[196,190],[286,30]],'#b77a35',9);poly([[188,204],[192,182],[204,190]],'#e4e0d8')
  curve([[208,150],[260,140],[330,150]],'#8d5a3e',4);for(let i=0;i<9;i++)curve([[20+i*36,300+i*7],[60+i*30,270],[120+i*26,320]],'#a4968a',5)
  text('CRAFTED WITH CARE AND PASSION',232,40,13,'#fff','center',150);text('心と熱意を込めたクラフト',232,56,10,'#fff','center',102)
 })
 put('golden',(w,h)=>{
  tone(w,h,['#a39b92','#bdb4a9','#6c6762'],1)
  for(let i=0;i<150;i++){const x=r()*w;g.globalAlpha=.5;curve([[x,0],[x+60*r()-90,130],[x-160+r()*60,300]],['#ded6ca','#857d74','#c5bbae','#efe8dc'][i%4],3+r()*5)}g.globalAlpha=1
  for(let i=0;i<9;i++)curve([[724,30+i*14],[600+i*4,90+i*10],[724,190+i*8]],['#c0aa86','#8f7c60','#dccaa7'][i%3],6)
  // ジュート畑の葉
  for(let i=0;i<1500;i++){const x=r()*w,y=290+r()*306;const s=.6+(y-290)/500;oval(x,y,7*s,2.6*s,['#5f5d59','#7b7772','#97928b','#504e4b','#aaa39a'][i%5],r()*3.1)}
  for(let i=0;i<70;i++){const x=r()*w;line([[x,596],[x+4,430+r()*60]],'#aaa39a',2.4)}
  text('FROM GOLDEN AGETO GOLDEN OPPORTUNITIES',504,44,14,'#292625','center',190);text('黄金時代を経て黄金の機会へ',504,59,10.5,'#292625','center',108)
  const f=(x,y,l)=>l.forEach(([s,z],i)=>text(s,x,y+i*9.4,z,'#292625'))
  f(456,82,[['2ND',11.5],['LARGEST JUTE PRODUCER IN THE WORLD',6],['世界第2位',9],['のジュート生産国',6]]);f(550,82,[['TOP EXPORTER',11.5],['OF JUTE PRODUCTS IN THE WORLD',6],['世界トップ',9],['のジュート製品の輸出国',6]])
  f(456,128,[['PRODUCER OF THE',6],['FINEST QUALITY',11.5],['OF JUTE',6],['最高品質',9],['ジュートの生産者',6]]);f(550,128,[['BANGLADESHI RESEARCHERS',10],['HAVE SUCCESSFULLY DECODED',6],['THE JUTE PLANT GENOME',6],['バングラデシュの研究者が',8.4],['ジュート植物のゲノム解読に成功',6]])
 })
 put('excel',(w,h)=>{
  tone(w,h,['#7e7d80','#8c8a8d','#a3938a','#b08767','#6b5a52'])
  g.fillStyle='#c9c4c0';g.beginPath();g.ellipse(292,90,54,46,0,0,7);g.fill();box(226,96,132,10,'#a9a4a1');oval(300,140,38,46,'#a88f82');oval(258,176,30,40,'#6b4d40');poly([[236,176],[280,168],[276,206],[244,210]],'#f0efec');g.fillStyle='#d59a78';g.beginPath();g.roundRect(236,220,124,250,40);g.fill()
  // 映像では数値と見出しを読み切れない。読めない字は描かない（未確認。読めたら字を入れる）。
  for(const [y,p,q]of [[38,46,34],[68,48,38],[98,56,44]]){lines(42,y+7,p*1.02,y>90?1:2,6,'#eee');lines(108,y+(y===68?-8:7),y===68?66:26,1,6,'#eee')}
 })
 put('hub',(w,h)=>{
  tone(w,h,['#262528','#3b393c','#59565a','#a5a4a6']);for(let i=0;i<70;i++){g.globalAlpha=.35;line([[150+r()*200,170+r()*30],[150+r()*200,300+r()*60]],'#c9c9cc',1.4)}g.globalAlpha=1
  // 光点を結んだ世界地図。右端から約1mの幅
  const cont=[[[150,52],[176,34],[214,28],[206,48],[190,72],[166,70]],[[182,84],[204,92],[196,124],[184,130]],[[222,56],[240,40],[256,58],[248,86],[226,78]],[[226,86],[254,90],[250,118],[238,126]],[[262,50],[292,34],[334,38],[352,54],[330,72],[304,92],[276,78]],[[318,102],[340,98],[346,116],[326,120]]]
  for(const c of cont)for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){line([c[i],c[j]],'#d7d7da',1.3);oval(...c[i],2.4,2.4,'#fff')}
  for(const [x,y,n]of [[26,52,2],[106,48,1],[26,78,2],[106,76,1],[26,104,2],[106,104,2]]){lines(x,y,44,1,7,'#fff',0,.95);lines(x,y+8,54,n,5.6,'#ddd',0,.7)}
  oval(292,330,30,44,'#232021');g.fillStyle='#3f7fbd';g.beginPath();g.roundRect(236,380,118,190,34);g.fill()
  lines(70,372,120,2,9,'#fff',0,.85);for(let i=0;i<3;i++){oval(84+i*40,410,8,8,'#dedee0');lines(70+i*40,424,28,2,6,'#ddd')}
 })

 // ---- 前室の煉瓦壁
 function brick(w,h){
  box(0,0,w,h,'#ece9e2')
  for(let y=0,j=0;y<h;y+=16,j++)for(let x=-(j%2)*24;x<w;x+=48){g.globalAlpha=.5;box(x+1,y+1,46,14,['#f7f5ef','#e6e3dc','#f1eee7'][(x*7+j*13&15)%3]);g.globalAlpha=.55;box(x,y+15,48,1.2,'#bfbab1');box(x+47,y,1.2,16,'#c6c1b8')}g.globalAlpha=1
 }
 // 会場で判読できた標語は同じ区画に置く。人物画は色面だけにし、描き足さない。
 function wallArt(list){
  for(const [x,y,w,h,bg,lines_,ink='#fff']of list){
   box(x-2,y-2,w+4,h+4,'#2a2828');box(x,y,w,h,bg)
   if(lines_.length){const s=Math.min((h-6)/lines_.length,24);lines_.forEach((t,i)=>text(t,x+w/2,y+h/2+(i-(lines_.length-1)/2)*s,Math.min(s*.98,22),ink,'center',Math.min(w-10,t.length*s*.5)))}
   else for(let i=0;i<7;i++){g.globalAlpha=.75;oval(x+w*(.12+.76*r()),y+h*(.3+.6*r()),w*.09,h*.17,['#e8e2d7','#262324','#2f6b4e','#c0272d'][i%4]);g.globalAlpha=1}
  }
 }
 put('youth',(w,h)=>{
  brick(w,h);text('REFLECTION OF YOUTH SPIRIT',470,40,29,'#1c6a4e','center',330);text('若者による不屈の精神',470,68,18,'#1c6a4e','center',170)
  wallArt([[60,92,150,100,'#e4d9d2',["IT'S BETTER",'TO STAND AND','FIGHT.','IF YOU RUN,','YOU WILL','ONLY DIE TIRED'],'#2b2829'],[218,92,72,100,'#d3b524',['FREEDOM','OF','SPEECH'],'#1e1c1c'],[298,92,84,100,'#cfc4cd',['GEN-Z','ROCKS','EVERYONE','SHOCKS'],'#cf2d3e'],[390,92,110,100,'#ddd5dc',['DREAM','BANGLADESH','OUR COUNTRY','OUR PRIDE'],'#a32a2e'],[508,92,120,100,'#1e1d20',['IDEAS','ARE','BULLETPROOF']],[636,92,100,100,'#c9d4df',['FREEDOM'],'#cf2d3e'],
   [60,204,72,92,'#d2b53c',[]],[140,204,86,92,'#cfc7c3',[]],[234,204,56,92,'#c9402e',[]],[298,204,84,92,'#cc2a30',['RAGE','AGAINST','THE','MACHINE'],'#1c1a1b'],[390,204,110,92,'#c8202a',['WAKE UP','TO REALITY']],[508,204,120,54,'#d8d2d4',['REBIRTH','36 JULY'],'#2a2728'],[636,204,100,92,'#cdc3bd',[]],
   [60,308,80,96,'#d9d4d4',[],'#222'],[148,308,72,44,'#222022',['REBIRTH','36th July','VICTORY OF TALENT']],[148,360,72,44,'#c32630',['TO EXIST','IS TO RESIST']],[228,308,154,96,'#d6d0cf',[]],[390,308,110,96,'#cfccd2',['WHOEVER','IS IN POWER','POLICE MUST','SERVE THE PUBLIC'],'#2a2728'],[508,266,120,138,'#3d617e',[]],[636,308,100,96,'#c6373c',[]]])
 })
 put('redefine',(w,h)=>{
  brick(w,h);text('REDEFINE NEW BANGLADESH',345,40,29,'#1c6a4e','center',310);text('新生バングラデシュの再定義',345,68,18,'#1c6a4e','center',196)
  wallArt([[28,92,116,92,'#b4333c',[]],[152,92,54,92,'#8f3a35',[]],[214,92,82,92,'#ddd8d3',[]],[304,92,150,92,'#2561a8',['HERE','WE BORN','AGAIN'],'#e8c33a'],[462,92,200,92,'#cfc9cd',['For Your','Tomorrow','We Sacrificed','Our Today'],'#2e7a52'],
   [28,196,54,74,'#d9d3cc',[]],[90,196,60,56,'#2b2624',[]],[158,196,50,74,'#b7252d',['শোক','নয়,','দ্রোহ']],[216,196,80,74,'#d8d3d1',['It is Time to','REFORM','Bangladesh'],'#b8262f'],[304,196,150,86,'#cf2831',['PEACE','IS','PRECIOUS']],[462,196,200,76,'#d9d32e',[]],
   [28,282,54,74,'#c6302f',[]],[90,262,60,44,'#cfd4d2',[]],[90,314,60,42,'#3f7f96',[]],[158,282,138,82,'#cbc7d3',['EQUALITY','HURTS NO ONE'],'#3a4660'],[304,292,150,92,'#c8c5c8',['','','ENOUGH'],'#b8262f'],[462,282,200,126,'#9fa5ae',[]]])
  text('REDEFINE NEW BANGLADESH',592,440,8,'#2a5a47','center');lines(552,450,86,6,6,'#555')
 })
 put('advance',(w,h)=>{
  brick(w,h);text('ADVANCING PEOPLE, ACCELERATING TRANSFORMATION',470,42,26,'#b3202c','center',560);text('前進する国民と加速するトランスフォーメーション',470,68,16,'#b3202c','center',330)
  const cols=['#c92659','#7fae30','#edab1f','#7853b0','#6d9bd0','#db7b34','#e5ab27','#ad4ba6','#4ea1d5','#e9892f','#8cb92e','#a7519f','#59a2d6','#de7331','#76ad35','#c545a0','#e6862c','#c62f6b']
  cols.forEach((k,i)=>{const x=66+(i%6)*136,y=96+(i/6|0)*106;box(x,y,126,96,k);const s=r()*20;oval(x+48+s,y+36,10,12,'#5e4336');g.fillStyle=['#e9e2d6','#2a2a33','#d7d9df'][i%3];g.beginPath();g.roundRect(x+30+s,y+48,38,46,9);g.fill();lines(x+82,y+22,34,4,6,'#fff',0,.8)})
 })
 put('friend',(w,h)=>{
  brick(w,h);text('LONG LIVE FRIENDSHIP',276,44,30,'#c02435','center',290);text('末長い友好',276,74,21,'#c02435','center',92)
  box(36,104,194,440,'#c62434');box(48,116,170,416,'#ebe5dc');box(260,104,256,440,'#c62434');box(274,118,228,412,'#ebe5dc')
  tone&&box(100,128,66,84,'#8d8a87');oval(133,158,12,15,'#d9d5d1');box(116,174,34,38,'#2b292a')
  text('Justice Radhabinod Pal',56,226,9,'#333','left');lines(56,234,152,9,6.2,'#444');text('“As long as there will be in Japan…”',56,300,7.6,'#333','left');lines(56,308,150,4,6.2,'#444');box(56,342,56,44,'#77726e');lines(118,352,90,4,6,'#666');lines(56,400,154,13,6.2,'#555')
  for(const s of [-1,1]){line([[388-s*18,196],[388+s*30,140]],'#a98a47',2.4);box(388+s*32-(s<0?34:0),136,34,24,s<0?'#0d6b4e':'#f7f5f2');oval(388+s*49,148,7.5,7.5,'#d3202e')}
  text('Celebrating Japan-Bangladesh Relations',388,214,11.5,'#b3202c','center',178);lines(288,224,200,6,6.4,'#444')
  text('Major Operational Projects',288,274,9,'#b3202c','left');['Matarbari Ultra Super Critical Coal-Fired Power project','Dhaka Mass Rapid Transit Development project','Matarbari Port Development project','Jamuna Railway Bridge Construction project','Hazrat Shahjalal International Airport Expansion Project'].forEach((s,i)=>text('・'+s,288,286+i*8,6.6,'#444','left',Math.min(200,s.length*3.5)))
  text('Japanese Companies in Bangladesh',288,334,9,'#b3202c','left');lines(288,342,200,4,6.2,'#444')
  text('日本とバングラデシュの関係を祝福',388,378,10.5,'#b3202c','center',140);lines(288,388,200,5,6.2,'#444');text('主な事業プロジェクト',288,428,8,'#b3202c','left');['マタバリ超々臨界圧石炭火力発電事業','ダッカ都市交通整備事業','マタバリ港開発事業','ジャムナ鉄道専用橋建設事業','ハズラット・シャージャラール国際空港拡張事業'].forEach((s,i)=>text(s,288,438+i*8,6.2,'#444','left'))
  text('在バングラデシュ日系企業',288,486,8,'#b3202c','left');lines(288,494,200,4,6.2,'#444')
 })
 put('graffiti',(w,h)=>{box(0,0,w,h,'#1d6350');text('グラフィティ',215,64,20,'#fff','center',112);text('自由のためのアート',215,90,20,'#fff','center',150);text('若者のアート',215,116,20,'#fff','center',100);text('GRAFFITI',215,152,18,'#fff','center');text('ART FOR FREEDOM',215,172,18,'#fff','center');text('ART OF THE YOUTH',215,192,18,'#fff','center');lines(60,216,310,22,11,'#dfe9e3',0,.8)})

 // ---- 中央の展示台の説明。題名は写真で読めたもの、本文は行だけ
 const note=(key,e,j,t)=>put(key,(w,h)=>{box(0,0,w,h,'#f5faff');const L=t?5:9,z=t?6.6:8.6;e.forEach((s,i)=>text(s,L,12+i*z*1.12,z,'#33454c','left'));const y=16+e.length*z*1.12,m=t?3.6:3.7,n=Math.floor((h*.5-y-6)/m);lines(L,y,w-2*L,n,m,'#4d5b61',0,.42);j.forEach((s,i)=>text(s,L,h*.53+i*z*1.1,z*.92,'#33454c','left',Math.min(w-2*L,s.length*z*.92)));const v=h*.53+j.length*z*1.1+2;lines(L,v,w-2*L,Math.floor((h-v-8)/m),m,'#4d5b61',0,.42)})
 note('noteL0',['The largest delta','on Earth'],['世界最大級の','デルタ地帯'],0);note('noteL1',['Land of Rivers','& Fertility'],['川と豊かさの国'],0);note('noteL2',['Muslin: The Woven','Heritage of Bangladesh'],['モスリン：バングラ','デシュの織物遺産'],0)
 note('noteR0',['1952 – July Revolution 2024:','Indomitable Youth Spirit'],['1952年から2024年7月革命へ：','若者たちの不屈の精神'],1);note('noteR1',['Culture & Festivity'],['文化と祝祭'],1);note('noteR2',['Industrial Progress','of Bangladesh'],['バングラデシュの産業発展'],1)

 // ---- 縦型画面八面。題名と添え書きは7月の実写と同じ。
 const cap=(a,b,w,h,k='rgba(20,24,28,.72)')=>{box(0,h-38,w,38,k);text(a,w/2,h-24,14,'#fff','center',Math.min(w-20,a.length*7.4));if(b)text(b,w/2,h-10,8,'#fff','center',Math.min(w-20,b.length*4.4))}
 const crowd=(w,y0,y1,n,ks)=>{for(let i=0;i<n;i++){const x=r()*w,y=y0+(y1-y0)*i/n;oval(x,y+7,6,7,ks[i%ks.length]);oval(x,y,3.6,4.4,'#5b3a2a')}}
 const seal=(x,y,k)=>{oval(x,y,15,15,'#f5f3ee');g.strokeStyle=k;g.lineWidth=2;g.beginPath();g.arc(x,y,13,0,7);g.stroke();g.strokeRect(x-6,y-6,12,12);g.save();g.translate(x,y);g.rotate(.785);g.strokeRect(-6,-6,12,12);g.restore()}
 put('p0',(w,h)=>{box(0,0,w,h,'#77787f');crowd(w,8,h,520,['#c73a3b','#e9e6df','#33426b','#d98e31','#efefef']);const mask=(x,y,a,b,k,f)=>{oval(x,y,a,b,k);oval(x,y,a*.8,b*.82,f);for(const s of [-1,1]){oval(x+s*a*.32,y-b*.12,a*.2,b*.11,'#fff');oval(x+s*a*.32,y-b*.12,a*.08,b*.08,'#111')}oval(x,y+b*.4,a*.26,b*.08,'#a01e22')}
  for(const [x,y]of [[110,112],[144,96],[110,322],[92,370]]){for(let i=0;i<9;i++){const a=i*.698;oval(x+13*Math.cos(a),y+13*Math.sin(a),9,5,'#f6f3ec',a)}oval(x,y,5,5,'#e9a93a')}
  mask(100,190,34,52,'#c72025','#26493a');mask(38,216,26,42,'#3d6fa5','#e0ab6c');mask(40,300,44,64,'#c51f33','#efc05a');for(let i=0;i<14;i++){const a=i*.449;oval(150+42*Math.cos(a),266+42*Math.sin(a),13,7,'#eeb32c',a)}mask(150,266,34,34,'#d9402d','#dd4a2c');seal(206,340,'#c22');cap('MANGAL SHOBHAJATRA','AN INCLUSIVE EVENT OF BENGALI NEW YEAR',w,h)})
 put('p1',(w,h)=>{box(0,0,w,h,'#2f6d25');for(let i=0;i<1500;i++)oval(r()*w,r()*h,4+r()*3,3,['#3f8a2f','#1f5419','#58a03b'][i%3],r()*3);for(let i=0;i<560;i++){const x=r()*w;if(Math.abs((x*.0175+.25)%1-.5)>.12)oval(x,r()*h,3,3,i%3?'#f0871d':'#f6b02a')}
  const pick=(x,y,k,hat)=>{poly([[x-16,y+62],[x-13,y+12],[x+18,y+10],[x+24,y+62]],k);oval(x,y,22,14,hat);oval(x,y-2,9,6,'#fff');oval(x-26,y+36,20,17,'#c89554');oval(x-26,y+34,16,13,'#f2861b')};pick(70,190,'#c83a3a','#ead9b8');pick(158,146,'#eef0f0','#2d8fd0');cap('MARIGOLD FLOWER FIELD','',w,h)})
 put('p2',(w,h)=>{tone(w,h,['#1d3b1d','#24462a','#1c3a40']);poly([[96,60],[150,60],[176,250],[190,330],[70,330],[92,210]],'#7fb3cf');glow(120,130,70,'#d5e8f0',.8);for(let i=0;i<900;i++){const x=r()*w,y=r()*280;if(x<92+20*Math.sin(y*.04)||x>146+y*.1)oval(x,y,6,4,['#2c5b26','#4b8a35','#18351a','#6aa34a'][i%4],r()*3)}poly([[0,250],[80,230],[92,330],[0,340]],'#2c2a24');poly([[228,220],[170,266],[168,330],[228,340]],'#6d685a');oval(122,320,14,4,'#c9a777');box(118,306,5,12,'#352b27');cap('AMIYAKHUM','ONE OF THE MOST REMOTE AREA OF BANGLADESH',w,h)})
 put('p3',(w,h)=>{tone(w,h,['#78b04b','#6bbf3c','#4aa52b']);for(let i=0;i<9;i++)oval(20+i*26,18,14,12,'#2f6d2a');const st=(y,a,b,hh,k)=>{poly([[114-a,y],[114+a,y],[114+b,y+hh],[114-b,y+hh]],k);line([[114-b,y+hh],[114+b,y+hh]],'#5d3527',3)};st(60,20,52,44,'#7d4c38');st(104,62,84,34,'#99604a');st(138,60,72,54,'#8b5440');st(196,52,86,40,'#a4664d');st(240,86,110,60,'#94573f');box(88,108,52,58,'#6b3f31');box(100,118,28,46,'#43271f');box(92,214,44,60,'#5aa83a');for(let i=0;i<5;i++)line([[114-86-i*5,248+i*10],[114+86+i*5,248+i*10]],'#6d3e2e',2);box(104,220,20,50,'#7d4a37');seal(204,340,'#543');cap('PAHARPUR BUDDHIST MONASTERY','A HISTORICAL LANDMARK IN BANGLADESH',w,h)})
 put('p4',(w,h)=>{tone(w,h,['#9cc3da','#4c9aa8','#17707c']);poly([[44,84],[228,60],[228,400],[190,360],[110,200],[60,120]],'#dccfb2');poly([[90,84],[228,70],[228,160],[150,130]],'#4b7d46');poly([[60,84],[140,62],[228,66],[228,84]],'#8fa9b3');curve([[60,130],[140,150],[150,230],[228,290]],'#a7cadb',16);for(let i=0;i<5;i++)curve([[30+i*6,110],[70+i*10,210],[130+i*12,310],[196+i*8,380]],i%2?'#f3f7f6':'#bfe0df',7-i);seal(202,336,'#2676b8');cap("COX'S BAZAR",'THE LONGEST UNBROKEN NATURAL SEA BEACH IN THE WORLD',w,h)})
 put('p5',(w,h)=>{tone(w,h,['#5a678a','#2d3a58','#141b2e']);for(let i=0;i<300;i++){g.globalAlpha=.25;line([[r()*w,r()*h],[r()*w*.05+r()*w,r()*h*.01+r()*h]].map(p=>p),'#7f8cad',.6)}g.globalAlpha=1;g.strokeStyle='#cfd6de';g.lineWidth=3;g.beginPath();g.arc(104,232,36,0,7);g.stroke();line([[96,192],[168,162]],'#8c5a4a',9);line([[120,184],[146,212]],'#2f73c4',10);glow(178,216,40,'#c9cfb6',.5);cap('THE FISHERMEN','ARE USING THEIR HUGE NET TO CATCH FISHES',w,h)})
 put('p6',(w,h)=>{tone(w,h,['#7fb2c4','#8ea793','#8a9a72']);for(const [y,k,c]of [[40,'#2a5fb0','#3c7fd0'],[118,'#1f7f6a','#28926d'],[196,'#2f74b8','#e6b626'],[300,'#c8a22e','#b93636']]){g.save();g.translate(0,y);g.rotate(.2);poly([[-10,16],[250,10],[250,20],[-10,28]],k);for(let i=0;i<22;i++){oval(8+i*11,4,5,8,c);oval(8+i*11,-6,3.4,4,'#4b3024');line([[8+i*11,6],[2+i*11,34]],'#c9a26a',1.6)}g.restore()}cap('NAUKA BAICH','A TRADITIONAL BOAT RACE OF BANGLADESH',w,h)})
 put('p7',(w,h)=>{tone(w,h,['#3f7d2a','#2e6428','#24383e']);for(let i=0;i<1100;i++){const y=r()*230;oval(r()*w,y,6,4,['#5fae35','#7dc548','#2f6d22','#9ad65c'][i%4],r()*3)}for(let i=0;i<34;i++)curve([[r()*w,190],[r()*w,280],[r()*w,366]],['#5d6a68','#2b3a3b','#8d9690'][i%3],3);g.save();g.translate(104,280);g.rotate(-1.35);oval(0,0,48,17,'#b5723c');oval(52,-6,15,9,'#b5723c');for(let i=0;i<22;i++)oval(-40+r()*76,-10+r()*20,2.4,2.4,'#f3e6cd');g.restore();line([[112,240],[116,206]],'#a9683a',10);line([[90,322],[78,372]],'#8b5631',6);line([[108,324],[112,372]],'#8b5631',6);for(let i=0;i<40;i++)line([[r()*w,372],[r()*w,352]].map((p,j)=>[i*5.8,372-j*12]),'#6f9a4b',2);seal(204,338,'#543');cap('THE SUNDARBANS',"WORLD'S LARGEST MANGROVE FOREST",w,h)})
 // ---- 横型画面。実写で読めた字幕を使う一枚絵。
 const tv=(i,fn)=>put('tv'+i,fn),sub=(a,x,y,s=13)=>text(a,x,y,s,'#eaf3ff')
 const sea=(w,h)=>{tone(w,h,['#7d9cc0','#6b8fba','#1f4d82','#163a63']);for(let i=0;i<40;i++)box(r()*w,90+r()*80,20,1,'#5b86b2')}
 tv(0,(w,h)=>{tone(w,h,['#12352c','#0d2430']);g.fillStyle='#7fd035';g.beginPath();g.moveTo(56,10);g.quadraticCurveTo(190,40,190,110);g.quadraticCurveTo(110,96,56,10);g.fill();curve([[60,14],[130,60],[186,106]],'#c9f28e',3);sub('FINEST TEA VARIETIES',78,128)})
 tv(1,(w,h)=>{tone(w,h,['#1c3f68','#20518a','#173457']);for(let i=0;i<7;i++){oval(30+i*42,52+i%2*8,11,13,'#6b4432');box(18+i*42,62+i%2*8,25,42,['#b32452','#e8ebf2'][i%2])}for(let i=0;i<8;i++)oval(24+i*38,126+i%3*8,17,5,'#eef2f5');sub('CERAMICS',86,104);sub('IN BANGLADESH',98,117)})
 tv(2,(w,h)=>{tone(w,h,['#0d1f49','#123c86','#0c1d3c']);for(let i=0;i<26;i++)line([[60+r()*190,30+r()*110],[60+r()*190,30+r()*110]],['#5e8fd8','#1b2c50','#9cc0f0'][i%3],7);sub('',0,0)})
 tv(3,(w,h)=>{tone(w,h,['#101318','#141a22','#4d7a22','#86b52f']);poly([[92,0],[118,0],[102,104],[78,104]],'#7fb4e6');for(const x of [172,196,220])box(x,8,15,66,'#23272e');box(160,30,82,26,'#2c313a');oval(200,86,10,14,'#4aa2e2');sub('CRAFTED WITH CARE',92,122,12)})
 tv(4,(w,h)=>{tone(w,h,['#4a78b4','#6c9dd6','#2c568c']);for(let i=0;i<10;i++)line([[0,18+i*12],[w,8+i*13]],'#a5c8ee',1.6);oval(170,40,70,15,'#33547f');oval(170,37,58,11,'#5b88bd');sub('LOCATED IN BANGLADESH',152,96,15);text("WORLD’S HIGHEST RATED LEED CERTIFIED",152,111,10,'#d9ea48');sub('DENIM MANUFACTURING PLANT',152,138,15)})
 tv(5,(w,h)=>{tone(w,h,['#56a4a0','#3d8a66','#4d8c2f']);for(let i=0;i<4;i++){oval(46+i*70,46,9,11,'#53382c');box(34+i*70,56,24,42,['#1e2f45','#d7dfe6'][i%2])}poly([[0,150],[200,60],[230,74],[60,174],[0,174]],'#cfd8d3');for(let i=0;i<9;i++)box(20+i*20,138-i*8,13,9,'#eee6c8');text('ABOUT 700',40,140,13,'#eaf3ff','left');lines(82,137,60,1,6,'#eaf3ff')})
 tv(6,(w,h)=>{sea(w,h);poly([[62,76],[190,64],[176,92],[74,100]],'#27356b');for(let i=0;i<9;i++)box(82+i*11,58-i%3*4,9,14+i%3*4,['#b4443c','#d8dde2','#3a5ea0'][i%3]);sub('EXPORTING AFFORDABLE',214,112,13);sub('LIFESAVING MEDICINES TO',214,124,13);sub('AROUND 157 COUNTRIES',212,140,17)})
 tv(7,(w,h)=>{tone(w,h,['#a9dcee','#8fd0ea','#7cc3e2']);[[-1.05,'#2a3f3b'],[-.72,'#5a7d74'],[-.38,'#374440'],[.38,'#8a5a3c'],[.72,'#5e5c58'],[1.05,'#b53a45']].forEach(([a,k])=>{g.save();g.translate(154,100);g.rotate(a);g.beginPath();g.ellipse(0,-42,13,38,0,0,7);g.fillStyle=k;g.fill();g.restore()});oval(154,58,15,42,'#35b34c');oval(154,60,5,24,'#136a35');text('BANGLADESH PAVILION',154,124,19,'#205a78','center',178);oval(142,144,5,5,'#c0262e');box(156,139,24,10,'#1d5b46')})
 tv(8,(w,h)=>{tone(w,h,['#18345e','#244b83','#13294c']);for(const [x,y,s]of [[86,70,38],[190,110,44],[250,48,30]]){oval(x,y,s,s,'#b03655');oval(x,y,s*.72,s*.72,'#23549b');oval(x,y,s*.4,s*.4,'#d9576f')}})
 tv(9,(w,h)=>{tone(w,h,['#0d141f','#3c5f86','#122238']);g.save();g.rotate(-.12);box(-20,86,350,26,'#e9ecd2');box(-20,138,350,24,'#5da4de');g.restore();for(let i=0;i<20;i++)line([[i*18,0],[i*18-20,60]],'#0a0f18',8)})
 tv(10,(w,h)=>{tone(w,h,['#2a6ea9','#2f86c8','#1b4c7d']);for(let i=0;i<6;i++)box(120+i*32,0,12,100,'#8fc6ec');oval(74,52,20,24,'#c5dff0');box(48,76,54,98,'#223a5e');oval(74,56,11,14,'#80604f')})
 tv(11,(w,h)=>{tone(w,h,['#2f7fae','#3a93c4','#7cb8d8']);oval(110,50,18,22,'#4d372c');box(82,74,58,100,'#3f79a8');/* 読めない行。文字に見せかけないため描かない（未確認） */})
 // 触れて選ぶ案内画面
 put('kiosk0',(w,h)=>{tone(w,h,['#9cd3f2','#86c4ec','#7abce8']);const food=['#a9502c','#6d8f34','#d08c3a','#4a7f58','#caa06a','#8c3a34','#d9c496','#476e92'];for(let i=0;i<150;i++){const t=i/150,x=96+150*t+52*Math.sin(t*9)*(.4+t),y=54+330*t;oval(x+(r()-.5)*(60+80*Math.sin(t*3.1)),y+(r()-.5)*42,12+r()*9,9+r()*7,food[i%8],r()*3)}
  text('Bangladesh',404,92,38,'#7a2a6d','center',116,2);box(414,38,72,14,'#1b7a5a');for(let i=0;i<7;i++){box(346+(i>1?22:0),132+i*37+(i>1?22:0),158,26,'#1b7a5a');lines(364+(i>1?22:0),143+i*37+(i>1?22:0),62,1,9,'#d6ece2',0,.9)}lines(150,60,70,2,9,'#334',0,.7)})
 put('kiosk1',(w,h)=>{box(0,0,w,h,'#173f9b');box(58,0,430,h,'#a9d8f4');text('農業ビジネスと農産物加工',264,30,15,'#17315f','center',150);lines(80,56,388,6,10,'#1e3b62');lines(80,126,388,16,11,'#1e3b62');box(446,18,34,13,'#2aa184');box(484,18,34,13,'#e3cf33');box(66,342,92,64,'#3a5672');for(let i=0;i<6;i++)line([[70,350+i*9],[154,352+i*9]],'#a33',3);box(170,404,120,100,'#4d8fcf');box(290,342,140,h-342,'#13765c');text('AGRIBUSINESS AND',360,366,14,'#e4f2e9','center',104);text('AGRO-PROCESSING',360,384,14,'#e4f2e9','center',100);text('3rd',330,440,12,'#f1e36a');text('3rd',392,452,12,'#f1e36a')})
 // ---- 舞台
 put('welcome',(w,h)=>{
  box(0,0,w,h,'#6c4d47')
  // 舞台正面の写真から写した一単位。[文,左,右,中心の高さ,字の高さ]。左右の単位は約1m下がる
  const F='Fáilte go dtí an Bhanglaidéis',B='বাংলাদেশে স্বাগতম',I='बांग्लादेश में आपका स्वागत',J='バングラデシュへようこそ',D='Добро пожаловать в Бангладеш',Z='Bangladeşə xoş gəlmisiniz',Q='Бангладеша хапăл туса кӗтетпӗр',M='Selamat datang ke Bangladesh',G='Willkommen in Bangladesch',Y='ยินดีต้อนรับสู่บังคลาเทศ',X='Dobrodošli u Bangladeš',C='Cuɔŋ kɛ ji Bangladesh',K='방글라데시에 오신 것을 환영합니다'
  const row=[['欢迎来到孟加拉国',640,1070,225,46],[F,1110,1410,222,20],[I,597,885,263,27],[D,897,1422,263,31],[K,597,1422,327,54],[B,600,920,388,40],['Bem-vindo ao Bangladesh',950,1420,388,33],['WELCOME TO BANGLADESH',610,1405,457,84],[J,597,1408,535,68],[Q,592,1095,587,28],[F,1138,1425,590,20],[M,590,905,631,21],[I,915,1410,634,44],[D,590,1108,669,32],[Z,1142,1412,675,20],['Vítejte v Bangladéši',590,805,707,21],[G,830,1408,714,40],['Sveiki atvykę į Bangladešą',590,1087,753,40],['Velkommen til Bangladesh',1103,1408,753,24],[G,1142,1400,776,17],[X,588,920,798,32],[C,942,1415,806,43],[J,588,1058,855,42],[Y,1062,1410,858,31],[F,583,893,896,21],[M,915,1402,901,33],[Q,592,1095,942,28],[Z,592,1080,977,30],[G,592,860,1012,24],[F,880,1410,1012,26],[Y,592,1030,1050,38],[J,592,1230,1107,46],[D,592,1300,1154,34]]
  const px=x=>850+(x-1015)*.69,py=y=>(y-215)*.69
  g.save()
  for(let c=-1;c<2;c++)for(let k=-1;k<2;k++)for(const [t,l,r,y,z]of row){
   const v=y+(c?-422:0)+k*952,u=l+c*822
   if(v<190||v>1010||px(u)>w||px(u+r-l)<0)continue
   g.globalAlpha=z<25?.72:.92
   text(t,px(u),py(v),z*.69,'#c9b0a6','left',(r-l)*.69,t.startsWith('WELCOME')?0:1,z>50?'bold':'normal')
  }
  g.restore()
 })
 put('screen',(w,h)=>{
  // 7月25日の来場映像と同じ、青地の織柄に赤い円の場面。
  box(0,0,w,h,'#1379ac');pattern(w,h,200,'#0a5c8d',.95);oval(w*.52,h*.49,w*.205,w*.205,'#d9112f')
 })
 put('mural',(w,h)=>{
  const a='#e6d3bb',b='#8c5b3a',c='#5f3b26',d='#c39a72';box(0,0,w,h,a)
  const cell=(x,ww,k)=>{box(x,0,ww,h,k);line([[x,0],[x,h]],c,2)}
  cell(0,120,d);cell(120,220,a);cell(340,170,b);cell(510,200,a);cell(710,290,d)
  for(const [x,y]of [[168,72],[252,62]]){oval(x,y,27,34,'#4a2c1d');oval(x,y+6,19,25,'#d8b896');box(x-34,y+38,68,100,x<200?'#b78e6b':'#efe3d2')}
  for(let i=0;i<9;i++){line([[270+i*8,188],[288+i*7,96]],c,3);line([[8+i*13,188],[14+i*12,90+i%3*18]],b,4)}
  oval(424,46,58,18,d);for(let i=0;i<9;i++)line([[380+i*11,32],[384+i*11,60]],c,3);oval(478,34,15,13,d);line([[366,46],[346,30]],d,6);box(346,96,160,5,c);oval(424,126,14,15,d);box(406,140,38,48,'#4a2c1d');for(let i=0;i<4;i++)box(352+i*12,110+i*4,9,70,'#4a2c1d')
  for(let i=0;i<10;i++)box(520+i*19,0,7,34,b);curve([[540,60],[566,48],[590,70],[560,80]],b,7);curve([[618,52],[650,44],[680,68],[640,84],[616,70]],b,7);oval(560,170,50,34,'#e3b99a');for(let i=0;i<5;i++)oval(618+i*20,126+i*9,26,13,d,.3);for(let i=0;i<16;i++)line([[600+i*7,112+i*3],[606+i*7,124+i*3]],c,2.4)
  for(let j=0;j<5;j++){curve([[712,20+j*36],[800,8+j*36],[900,26+j*36],[1000,10+j*36]],a,8);for(let i=0;i<13;i++){oval(724+i*22,14+j*36+(i%2)*7,7,8,j%2?b:c);line([[724+i*22,20+j*36],[724+i*22,34+j*36]],c,2)}}
  for(let i=0;i<5;i++)box(884+i*16,124,9,48,a)
 })
 put('flagB',(w,h)=>{box(0,0,w,h,'#07412f');oval(w*.45,h/2,h*.333,h*.333,'#e02a1f')})
 put('flagJ',(w,h)=>{box(0,0,w,h,'#eee9df');oval(w*.5,h/2,h*.3,h*.3,'#c01a2c')})
 put('stop',(w,h)=>{box(0,0,w,h,'#efefef');g.strokeStyle='#1a1a1c';g.lineWidth=5;g.strokeRect(2,2,w-4,h-4);text('DO NOT ENTER',w/2,44,17,'#222','center',88);text('立ち入り禁止',w/2,62,11,'#222','center',46);oval(w/2,118,33,33,'#c32430');oval(w/2,118,26,26,'#efefef');oval(w/2,100,5,5,'#222');box(w/2-8,107,16,18,'#222');box(w/2-6,124,5,15,'#222');box(w/2+1,124,5,15,'#222');line([[w/2-20,98],[w/2+20,138]],'#c32430',7)})
 const disc=(k,a,b,dir)=>put(k,(w)=>{oval(w/2,w/2,w/2-1,w/2-1,'#15181b');const x=dir<0?18:20;line([[x,64],[x+22,64]],'#fff',4);line(dir<0?[[x+9,55],[x,64],[x+9,73]]:[[x+13,55],[x+22,64],[x+13,73]],'#fff',4);text(a,b?68:80,b?66:64,b?17:25,'#fff','center',b?38:54,0,'normal');if(b)text(b,100,62,36,'#fff')})
 disc('r1','Route','1',1);disc('r2','Route','2',1);disc('r3l','Route','3',-1);disc('r3r','Route','3',1);disc('entry','Entry','',-1);disc('exit','Exit','',-1)
 put('run',(w,h)=>{box(0,0,w,h,'#e8f3ee');box(78,16,104,156,'#20b2a4');box(150,24,24,140,'#f4fffb');oval(122,46,11,11,'#f4fffb');line([[118,62],[106,100],[130,124],[122,152]],'#f4fffb',12);line([[106,100],[88,132]],'#f4fffb',11);line([[116,70],[142,86]],'#f4fffb',8);line([[112,72],[92,92]],'#f4fffb',8)})
 put('plaque',(w,h)=>{box(0,0,w,h,'#17231b');const fl=(x,y,s,k)=>{for(let i=0;i<8;i++){const a=i*.785;oval(x+s*.6*Math.cos(a),y+s*.6*Math.sin(a),s*.42,s*.3,k,a)}oval(x,y,s*.3,s*.3,'#f3c43a')};for(let i=0;i<30;i++)oval(r()*w,r()*h,20,6,i%2?'#2c8a45':'#58b45b',r()*3);for(const [x,y,s,k]of [[40,50,30,'#e2455e'],[92,28,24,'#2e6fc0'],[92,110,26,'#ee8a9f'],[238,28,24,'#e2455e'],[238,110,26,'#2e6fc0'],[290,50,30,'#e2455e'],[165,166,26,'#c22a3e'],[130,152,18,'#ee8a9f'],[200,152,18,'#ee8a9f']])fl(x,y,s,k);oval(28,142,38,20,'#e9c98f',-.4);oval(302,142,38,20,'#e9c98f',.4);oval(165,82,50,50,'#d5282f');oval(165,82,45,45,'#cfe3ec');oval(165,86,34,34,'#e88b2e');oval(165,98,18,14,'#fff');for(const s of [-1,1]){oval(165+s*24,58,10,10,'#e88b2e');oval(165+s*13,80,5,5,'#fff');oval(165+s*13,80,2.4,3,'#111');line([[165+s*30,82],[165+s*19,86]],'#26180f',3);line([[165+s*28,94],[165+s*18,95]],'#26180f',3)}oval(165,92,5,3.6,'#3a2018')})
 put('strip',(w,h)=>box(0,0,w,h,'#c2101f'))
 put('tab',(w,h)=>{box(0,0,w,h,'#17191c');box(12,12,w-24,h-24,'#2e5d93');for(let i=0;i<3;i++){box(22,24+i*48,60,38,['#c9b18a','#7d99b8','#a35a4a'][i]);lines(92,30+i*48,104,3,10,'#e8eef6')}})
 put('out',(w,h)=>{box(0,0,w,h,'#f3f2ee');text('出口',w/2,h*.28,58,'#1c1c1e','center',110);text('EXIT',w/2,h*.56,26,'#c0202b');line([[40,h*.76],[160,h*.76]],'#c0202b',9);poly([[24,h*.76],[56,h*.66],[56,h*.86]],'#c0202b')})
 put('mat',(w,h)=>{for(let i=0;i<72;i++)box(i*3.2,0,3.4,h,['#7b4a4c','#b98f7f','#5b3f4d','#c9ab94','#94616a','#3e3240','#a87468'][(i*31+i*i*7)%7]);g.globalAlpha=.25;for(let y=0;y<h;y+=5)box(0,y,w,1.6,'#2b2022');g.globalAlpha=1})
 // 渦巻きの編み敷物
 put('rug',(w,h)=>{box(0,0,w,h,'#cdb691');['#33353a','#c9b489','#2c5a3f','#b9a54a','#22456f','#2d5d95','#22456f','#c4ae73','#2c5a3f'].forEach((k,i)=>oval(w/2,h/2,(1-i*.105)*w/2,(1-i*.105)*h/2,k))})
 put('scarf',(w,h)=>{box(0,0,w,h,'#f0ece4');const c=['#c93f46','#3c7fb8','#7a4a8d','#2c3035'];const st=(p,k)=>{g.setLineDash([5,3]);curve(p,k,2.2);g.setLineDash([])};for(let i=0;i<34;i++){const x=r()*w,y=r()*h,k=c[i%4];for(let j=0;j<4;j++){g.strokeStyle=k;g.lineWidth=2;g.setLineDash([4,3]);g.beginPath();g.ellipse(x,y,5+j*6,4+j*5,i,0,7);g.stroke()}st([[x,y],[x+30,y-24],[x+58,y+6]],c[(i+1)%4])}g.setLineDash([])})
 put('camo',(w,h)=>{box(0,0,w,h,'#3f4d3a');for(let i=0;i<260;i++){const x=r()*w,y=r()*h;poly([[x,y],[x+18,y+4],[x+7,y+15]],['#9aa36c','#2e3c4b','#c0bd86','#5c6d4a','#26302a'][i%5])}})
 // 前室の額入りポスター。花の縁取りと館名だけを読めた範囲で刷る
 put('poster',(w,h)=>{box(0,0,w,h,'#1a2620');for(let i=0;i<44;i++){const e=i/44*2*(w+h),x=e<w?e:e<w+h?w-6:e<2*w+h?2*w+h-e:6,y=e<w?6:e<w+h?e-w:e<2*w+h?h-6:2*w+2*h-e;oval(x,y,8,7,['#c8323a','#e8e3d5','#2f7f4e','#d98a2e'][i%4])}box(16,16,w-32,h-32,'#20332a');text('BANGLADESH',w/2,34,17,'#f2efe6','center',84);box(24,50,w-48,74,'#8d6a3f');for(let i=0;i<12;i++)oval(30+r()*(w-60),56+r()*62,7,5,['#c8a35e','#5d7b43','#a83b32'][i%3]);lines(34,136,66,4,8,'#dfe6df')})
 const tex=new T.CanvasTexture(cv)
 tex.anisotropy=8;tex.needsUpdate=true
 return tex
}
