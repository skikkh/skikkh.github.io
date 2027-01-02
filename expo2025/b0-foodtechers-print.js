// 4台の幕、丸い品書き、掲示、立て看板、切文字。会期中の写真で読めた文字だけを組み、読めない文は行の濃淡に留める。
// 品名と値段は2025年8月8日の写真に合わせた。きこりけーきの車は8月の写真がないため、品名は4月の写真、値段は事業者の6月1日時点の表による
// （この表は、8月8日に写る他の車の同じ品の値段と一致する）。表にないバウムシェイクの値段は空ける。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
const W=2048,H=1344
const jp='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',latin='"Helvetica Neue",Arial,sans-serif',plate='"Copperplate","Copperplate Gothic Light",Optima,Georgia,serif',script='"Snell Roundhand","Brush Script MT",cursive',dot='"Menlo","Courier New",monospace'
const {PI,sin,cos}=Math
export const COLORS={orange:'#ea8a2e',green:'#3f9149',yellow:'#f2bd22',blue:'#a9ccd6',red:'#c3272d',gold:'#c79a4b'}
const fill=(g,c,x,y,w,h,r=0)=>{g.fillStyle=c;if(!r){g.fillRect(x,y,w,h);return}g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
const disc=(g,x,y,r,c,s=1)=>{g.beginPath();g.ellipse(x,y,r,r*s,0,0,2*PI);g.fillStyle=c;g.fill()}
const ring=(g,x,y,r,c,w,s=1)=>{g.beginPath();g.ellipse(x,y,r,r*s,0,0,2*PI);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
const poly=(g,c,p)=>{g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
const path=(g,c,w,p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
const rows=(g,x,y,w,n,step,h,c)=>{/* 読めない行。文字に見せかけないため描かない（未確認） */}
// 指定の幅へ文字を納める。align 0 左、.5 中央、1 右。
function words(g,s,x,y,size,to,color,font=latin,weight=500,align=0){
 g.save();g.font=weight+' '+size+'px '+font;g.fillStyle=color;g.textBaseline='middle';g.textAlign='left'
 const w=g.measureText(s).width||1;g.translate(x-align*to,y);g.scale(to/w,1);g.fillText(s,0,0);g.restore()
}
// 社名の帯。上端に赤と黒の短い印が並ぶ。
function brand(g,x,y,w,h,marks=20){
 fill(g,'#f3f1ed',x,y,w,h)
 for(let i=0;i<marks;i++){const a=x+(i+.35)*w/marks;fill(g,COLORS.red,a,y,w/marks*.13,h*.17);fill(g,'#20201f',a+w/marks*.18,y,w/marks*.13,h*.17)}
}
const maker=(g,x,y,h)=>{words(g,'ユーハイム',x-h*2.7,y,h*.62,h*2.5,COLORS.red,jp,800);words(g,'Juchheim',x+h*.1,y,h*.8,h*2.5,'#1e1d1c',script,700)}
// 機械の名札になっている顔。まる目と笑った目。
function face(g,x,y,w,h,happy=false,frame='#1b1a1d'){
 fill(g,frame,x,y,w,h,h*.2);const a=w*.1,b=h*.14;fill(g,'#f08a4b',x+a,y+b,w-2*a,h-2*b,2)
 for(const k of [.33,.67]){if(!happy)disc(g,x+w*k,y+h*.47,h*.09,frame);else{g.beginPath();g.arc(x+w*k,y+h*.53,h*.1,PI*1.05,PI*1.95);g.strokeStyle=frame;g.lineWidth=h*.045;g.stroke()}}
}
// 幕に描かれた焼成機。黒い箱、赤い火の窓、首の先の顔。
function machine(g,x,y,w,h){
 path(g,'#17161a',w*.05,[[x-w*.06,y+h*.55],[x-w*.06,y-h*.16],[x+w*.32,y-h*.16]]);face(g,x+w*.3,y-h*.27,w*.42,h*.22)
 fill(g,'#17161a',x,y,w,h,w*.07);fill(g,'#5b4a4e',x+w*.14,y+h*.16,w*.72,h*.5,3);fill(g,'#e88a62',x+w*.16,y+h*.36,w*.68,h*.19,h*.05);fill(g,'#c9502f',x+w*.16,y+h*.58,w*.68,h*.06)
 words(g,'THEO',x+w*.56,y+h*.86,h*.09,w*.32,'#e0a77c',latin,600,.5);ring(g,x+w*.3,y+h*.86,h*.035,'#e0a77c',1.5)
}
// 幕の人物は、服の色と立つ位置だけの簡単な図形で置く。
function figure(g,x,y,h,top,legs,skin='#e9a98a',hat){
 disc(g,x,y+h*.09,h*.075,skin,1.15);if(hat)fill(g,hat,x-h*.07,y-h*.05,h*.14,h*.11,3);else disc(g,x,y+h*.05,h*.085,'#33211f',.62)
 poly(g,top,[[x-h*.12,y+h*.19],[x+h*.12,y+h*.19],[x+h*.135,y+h*.56],[x-h*.135,y+h*.56]]);fill(g,legs,x-h*.105,y+h*.55,h*.09,h*.43);fill(g,legs,x+h*.015,y+h*.55,h*.09,h*.43)
}
const hello=(g,x,y,k,c)=>{words(g,'HELLO',x,y,k*88,k*250,c,plate,700);words(g,'I AM THEO!',x,y+k*86,k*88,k*428,c,plate,700)}
const foot=(g,x,y,c)=>{words(g,'FOODTECHERS',x,y,10,70,c,plate,600);words(g,'by ユーハイム',x+74,y,8,44,c,jp,500)}
const banners={
 // 橙。機械の口上が横に繰り返される。
 baumBanner:(g,w,h)=>{
  fill(g,'#dd8a3c',0,0,w,h);const s=['THEO IS THE WORLD\'S FIRST BAUMKUCHEN AI CRAFTSMAN. ','テレポーテーション ','THEO\'S NEW JOURNEY BEGINS! ','イツデモ ドコデモ ダレデモ オイシイ ']
  for(let r=0;r<9;r++){g.save();g.globalAlpha=.86;words(g,(r%4===2?s[3]+s[0]+s[2]:r%4===0?s[0]+s[1]+s[2]:s[2]+s[0]+s[2]).slice(r*3%14)+s[0],-r*37%160-10,62+r*30,20,w*1.28,'#f7e3c8',dot,700);g.restore()}
  hello(g,38,120,.92,'#1d1817');figure(g,590,84,212,'#5d2f33','#1f1b1e','#e9a98a');fill(g,'#8f97a0',536,150,44,28);figure(g,866,128,190,'#1c1a1d','#1c1a1d');poly(g,'#1c1a1d',[[838,138],[866,126],[896,138],[866,148]]);disc(g,906,268,26,'#f3efe8',.7)
  brand(g,0,0,w,46);maker(g,w*.5,26,19);foot(g,30,h-12,'#4a2c14')},
 // 黄。年輪の年表と菓子、右に機械と家族。
 dogBanner:(g,w,h)=>{
  fill(g,'#f0d02c',0,0,w,h);for(const [r,c] of [[150,'#7fa545'],[176,'#7fa545'],[108,'#d9b11f']]){g.beginPath();g.arc(505,250,r,PI*.85,PI*2.1);g.strokeStyle=c;g.lineWidth=2;g.stroke()}
  for(const [a,b,c] of [[8,80,-.5],[40,206,.35],[6,250,.3],[70,296,-.4]]){g.save();g.translate(a,b);g.rotate(c);fill(g,'#e79a3c',0,0,74,9);g.restore()}
  hello(g,36,106,.9,'#1b1a17')
  for(let i=0;i<11;i++){const e=PI*(.9+i*.11);disc(g,505+128*cos(e),250+128*sin(e),10,['#8c5a34','#c98f4a','#e9e2d2','#6b4630'][i%4],.7)}
  words(g,'2024',392,120,11,28,'#8f6a1c',latin,600);words(g,'2025',446,86,11,28,'#8f6a1c',latin,600)
  for(const [c,x,y,r] of [['N',470,262,.5],['T',492,236,-.6],['E',524,226,-.2],['H',462,212,.4]]){g.save();g.translate(x,y);g.rotate(r);words(g,c,0,0,22,15,'#b06a2a',latin,500,.5);g.restore()}
  figure(g,606,84,214,'#5d2f3b','#1f1b1e');machine(g,664,118,140,170);figure(g,842,150,150,'#c2483a','#5d2f3b');figure(g,884,96,204,'#6b2f33','#28202a');figure(g,926,130,170,'#a83a38','#5d2f3b');figure(g,968,84,214,'#3a2a34','#1f1b1e')
  brand(g,0,0,w,44);maker(g,w*.56,25,18);foot(g,26,h-12,'#6c5310')},
 // 緑。層と温度の数値、機械、職人。
 kikoriBanner:(g,w,h)=>{
  fill(g,'#129a5a',0,0,w,h);const s=g.createRadialGradient(505,110,20,505,150,250);s.addColorStop(0,'rgba(24,186,214,.95)');s.addColorStop(.55,'rgba(22,176,170,.6)');s.addColorStop(1,'rgba(18,154,90,0)');g.fillStyle=s;g.fillRect(230,42,560,h-42)
  poly(g,'#2c7a4c',[[0,42],[350,42],[330,92],[180,104],[0,76]]);g.save();g.globalAlpha=.45;poly(g,'#b9f0f2',[[478,58],[498,64],[446,170],[392,150]]);g.restore();disc(g,487,56,13,'#f2f6f4');disc(g,549,56,13,'#f2f6f4')
  const wave=(x,y,n,k)=>path(g,'#d9d84a',2,Array.from({length:n},(_,i)=>[x+i*5,y+k*i+(i%2?3:-3)]));wave(28,92,20,-2.3);wave(365,44,14,.9);wave(606,58,18,-.4)
  path(g,'#e3e34e',2,[[0,126],[378,126],[378,h-8]])
  words(g,'1st LAYER',26,151,21,118,'#eef6e6',latin,500);for(const [t,y,to,c] of [['ROTATION SPEED / 自動速度 / SEARCH',173,292,'#bfe9d4'],['BAKING TEMPERATURE 焼成温度 / 200~300',193,346,'#e3ea55'],['BAKING TIME 1層の焼成時間 X / 70~80 sec',212,322,'#e9f0c0']])words(g,t,20,y,15,to,c,dot,500)
  words(g,'HELLO',26,108,66,278,'#f6f8f4',plate,700);words(g,'I AM THEO!',26,188,72,444,'#f6f8f4',plate,700)
  ring(g,830,142,102,'#d9e04e',2);for(let i=0;i<26;i++){const a=i*PI/13;disc(g,830+84*cos(a),142+84*sin(a),2.6,'#dff5e6')}
  words(g,'BAKING',798,100,15,54,'#f0f6e0',latin,500);words(g,'TEMPERATURE',798,115,15,100,'#f0f6e0',latin,500);words(g,'焼成温度',798,138,22,94,'#f0f6e0','"Hiragino Mincho ProN",serif',600);words(g,'200~300',806,161,15,78,'#f0f6e0',latin,700)
  poly(g,'#f0f6e0',[[710,113],[727,122],[710,131]]);machine(g,574,158,142,h-164);fill(g,'#3a3436',744,226,86,h-230);disc(g,787,222,45,'#efe9dc',.3);disc(g,787,206,29,'#7d2438',.5);disc(g,787,196,29,'#e8926a',.36)
  poly(g,'#f0efec',[[884,118],[904,152],[860,150],[840,134],[846,124],[866,132]]);disc(g,842,124,9,'#e9a98a');figure(g,906,78,236,'#f0efec','#1f1b1e','#c98a62','#f4f3f0')
  brand(g,0,0,w,42);maker(g,w*.5,24,18)},
 // 切り絵調の多色。橙から緑、紫へ移り、櫛形と波線が並ぶ。
 crepeBanner:(g,w,h)=>{
  const s=g.createLinearGradient(0,0,w,0);[[0,'#d9a04a'],[.13,'#b89a55'],[.25,'#4f8a80'],[.36,'#3d5c86'],[.48,'#5b4a86'],[.68,'#7a3f7c'],[.84,'#a5456a'],[1,'#e08a4a']].forEach(([a,c])=>s.addColorStop(a,c));g.fillStyle=s;g.fillRect(0,0,w,h)
  for(let i=0;i<7;i++)fill(g,['#6fa58c','#c95e45','#3e7f8d','#b9503f','#4b6fa0','#7f9d5a','#a23f58'][i],150+i*34,52,15,100+i%3*26)
  fill(g,'#e6a748',390,76,180,58);fill(g,'#e6a748',368,92,226,26);fill(g,'#34548a',360,176,250,30);fill(g,'#7a3f86',590,150,150,40)
  for(let i=0;i<34;i++){const x=(i*173+20)%w,y=54+(i*61)%74;if(x>330&&x<640&&y>70)continue;ring(g,x,y,8,'#f0cf86',5)}
  for(const [x0,n,y,c] of [[44,13,232,'#e9b45a'],[70,12,274,'#3d4c8c']]){fill(g,c,x0,y+16,n*27,16);for(let i=0;i<n;i++)fill(g,c,x0+i*27,y,15,34,7)}
  for(let j=0;j<4;j++){const p=[];for(let i=0;i<=64;i++)p.push([424+i*3.1,236+j*20+6*sin(i*.75)]);path(g,j%2?'#e8b45e':'#f0d9a6',2.2,p)}
  for(const [x,y] of [[250,150],[8,120],[640,96],[746,104]]){path(g,'#f0cf86',2,[[x+20,y],[x+20,y+12],[x+34,y+12],[x+34,y+24],[x+10,y+24],[x+10,y+36],[x,y+36]])}
  disc(g,868,250,44,'#b03a34');disc(g,944,286,40,'#eab04e');for(let i=0;i<9;i++)poly(g,'#eab04e',[[944,286],[944+54*cos(i*.7),286+54*sin(i*.7)],[944+54*cos(i*.7+.34),286+54*sin(i*.7+.34)]])
  hello(g,34,118,.92,'#f2f1ec');machine(g,648,150,136,150);brand(g,0,0,w,46);maker(g,w*.47,26,19);foot(g,30,h-14,'#53402a')}
}
// 丸い品書き。上の色、値段、品名、英字、絵の色と形。
const round=(tone,price,name,en,art)=>(g,w,h)=>{
 const r=w/2;g.save();g.beginPath();g.arc(r,r,r-.5,0,2*PI);g.clip();fill(g,'#f7f6f2',0,0,w,h);fill(g,tone,0,0,w,h*.43)
 if(price){const a=h*.066*price.length;words(g,price,r-a*.5-h*.06,h*.125,h*.13,a,'#2b2118',latin,600);words(g,'yen',r+a*.5-h*.045,h*.138,h*.08,h*.12,'#2b2118',latin,500)}
 if(name)words(g,name,r,h*.23,h*.082,Math.min(w*.78,h*.08*name.length),'#2b2118',jp,700,.5);fill(g,'rgba(43,33,24,.45)',w*.14,h*.287,w*.72,1);words(g,en,r,h*.355,h*.075,Math.min(w*.8,h*.046*en.length),'#fff',plate,700,.5)
 for(let i=0;i<4;i++)fill(g,'#d9a63a',w*(.66+.065*i),h*.49,w*.045,w*.045,1)
 art(g,w,h);g.restore()
}
const cup=(top,mid,low)=>(g,w,h)=>{poly(g,'#e6e4de',[[w*.38,h*.52],[w*.62,h*.52],[w*.585,h*.88],[w*.415,h*.88]]);poly(g,top,[[w*.39,h*.52],[w*.61,h*.52],[w*.6,h*.62],[w*.4,h*.62]]);poly(g,mid,[[w*.4,h*.62],[w*.6,h*.62],[w*.595,h*.76],[w*.405,h*.76]]);poly(g,low,[[w*.405,h*.76],[w*.595,h*.76],[w*.585,h*.87],[w*.415,h*.87]])}
const cone=c=>(g,w,h)=>{poly(g,'#d3a267',[[w*.36,h*.6],[w*.64,h*.6],[w*.55,h*.93],[w*.45,h*.93]]);disc(g,w*.5,h*.585,w*.15,'#e6b25a',.42);disc(g,w*.53,h*.56,w*.08,c,.6)}
const ice=c=>(g,w,h)=>{poly(g,'#c79c68',[[w*.37,h*.66],[w*.63,h*.66],[w*.59,h*.88],[w*.41,h*.88]]);disc(g,w*.5,h*.66,w*.13,'#f1ece1',.4);disc(g,w*.54,h*.64,w*.07,c,.7);poly(g,'#e8c77c',[[w*.36,h*.52],[w*.47,h*.5],[w*.46,h*.67],[w*.38,h*.66]])}
const cake=(g,w,h)=>{g.beginPath();g.arc(w*.38,h*.84,w*.24,-PI/2,0);g.lineTo(w*.38,h*.84);g.fillStyle='#e9c877';g.fill();fill(g,'#dcb35e',w*.38,h*.84,w*.24,h*.06)}
const stack=c=>(g,w,h)=>{for(let i=0;i<5;i++)poly(g,i%2?c:'#b9763f',[[w*(.42+.02*(i%2)),h*(.5+i*.08)],[w*(.6-.02*(i%2)),h*(.5+i*.08)],[w*.58,h*(.58+i*.08)],[w*.43,h*(.58+i*.08)]])}
const dog=c=>(g,w,h)=>{g.save();g.translate(w*.52,h*.74);g.rotate(-.35);fill(g,'#d9a35c',-w*.27,-h*.06,w*.54,h*.15,h*.07);fill(g,'#8e3f24',-w*.29,-h*.075,w*.58,h*.08,h*.04);for(let i=0;i<7;i++)disc(g,-w*.22+i*w*.075,-h*.04,w*.022,c);g.restore()}
const {orange,green,yellow,blue}=COLORS
const crepe=(p,n,en,c)=>round(yellow,p,'バウムクレープ '+n,'Baumkuchen Crepe',cone(c)),shott=(t,n,en,c)=>round(t,'750','SHOTT（'+n+'）','SHOTT '+en,cup(...c))
const berry=['#b9484a','#f0d9d6','#b3252d'],peach=['#e2a24c','#f3ead8','#e9a04a'],mixed=['#c46a4a','#e9b9a0','#c8502f']
const discs={
 crepe1:crepe('1,000','メープルシュガー','', '#d9993c'),crepe2:crepe('1,000','シナモンシュガー','', '#a8692f'),crepe3:crepe('1,000','レモンシュガー','', '#efdc6a'),crepe4:crepe('1,300','マンゴー','', '#f0a22c'),crepe5:crepe('1,300','パイナップル','', '#f3e7a0'),
 crepe6:shott(yellow,'イチゴ','Strawberry',berry),crepe7:shott(yellow,'ピーチ','Peach',peach),crepe8:shott(yellow,'イチゴピーチ','Strawberry & Peach',mixed),
 crepe9:round(yellow,'1,650','バウムクレープドリンクセット','Baumkuchen Crepe & Shott Set',cone('#d9993c')),crepe10:round(yellow,'1,950','バウムクレープドリンクセット','Baumkuchen Crepe & Shott Set',cone('#f0a22c')),
 baum1:round(orange,'450','バウムクーヘン','Baumkuchen',cake),baum2:round(orange,'900','バウムクーヘンフリット','Baumkuchen Fritto',stack('#8a5228')),
 baum3:round(orange,'750','アイスwithバウム ストロベリー','Ice Cream with Baumkuchen',ice('#c23b3f')),baum4:round(orange,'750','アイスwithバウム チョコレート','Ice Cream with Baumkuchen',ice('#4a2c20')),baum5:round(orange,'750','アイスwithバウム 抹茶','Ice Cream with Baumkuchen',ice('#6d9440')),
 baum6:shott(orange,'イチゴ','Strawberry',berry),baum7:shott(orange,'ピーチ','Peach',peach),baum8:shott(orange,'イチゴピーチ','Strawberry & Peach',mixed),
 dog1:round(green,'1,050','','Cheese',dog('#f0dfa0')),dog2:round(green,'1,600','ホットドッグドリンクセット','Hot Dog & Shott Set',dog('#e9c66a')),dog3:round(green,'1,700','ホットドッグドリンクセット','Hot Dog & Shott Set',dog('#f0dfa0')),dog4:shott(green,'イチゴ','Strawberry',berry),
 kikori1:round(blue,'450','バウムクーヘン','Baumkuchen',cake),kikori2:round(blue,'900','きこりけーき（コーヒー）','Kikori Cake Coffee',stack('#5a3a22')),kikori3:round(blue,'900','きこりけーき（抹茶）','Kikori Cake Matcha',stack('#7f9a3c')),kikori4:round(blue,'','バウムシェイク','Baumkuchen Shake',cup('#efe6d2','#f0e8d6','#eadfc8')),kikori5:shott(blue,'ピーチ','Peach',peach)
}
// 巻上げ式の立て看板。上が社名、menu、読取り用の印、品の絵、下に英字。
const code=(g,x,y,s)=>{fill(g,'#1c1b1a',x,y,s,s);for(let j=0;j<9;j++)for(let i=0;i<9;i++)if((i*7+j*5+i*j)%3===0)fill(g,'#f6f3ea',x+s*(i+.3)/9.6,y+s*(j+.3)/9.6,s/10,s/10)}
const stand=(tone,ink,title,art)=>(g,w,h)=>{
 fill(g,tone,0,0,w,h);art(g,w,h);words(g,'menu',w/2,h*.145,h*.038,w*.34,ink,latin,700,.5);code(g,w*.35,h*.175,w*.3)
 title.forEach((s,i)=>words(g,s,w/2,h*(title.length>1?.835+.06*i:.88),h*.058,w*(s.length>5?.8:.5),'#fff',plate,700,.5));words(g,'FOODTECHERS',w*.24,h*.96,h*.016,w*.32,ink,plate,600);words(g,'by ユーハイム',w*.58,h*.96,h*.014,w*.22,ink,jp,500);brand(g,0,0,w,h*.1,9);maker(g,w/2,h*.055,h*.03)}
const slice=(g,x,y,r,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.arc(0,0,r,0,PI*.62);g.arc(0,0,r*.42,PI*.62,0,true);g.closePath();g.fillStyle='#e9c98a';g.fill();for(const k of [.55,.68,.8,.92]){g.beginPath();g.arc(0,0,r*k,0,PI*.62);g.strokeStyle='#c99a55';g.lineWidth=1.5;g.stroke()}g.restore()}
const stands={
 baumStand:stand('#e0662a','#8a2f16',['BAUM','KUCHEN!'],(g,w,h)=>{fill(g,'rgba(150,38,24,.35)',0,h*.45,w,h*.55);slice(g,w*.55,h*.36,w*.33,.5);fill(g,'#ddb267',w*.16,h*.46,w*.36,h*.1,3);slice(g,w*.42,h*.62,w*.3,-.6)}),
 dogStand:stand('#2f8a4e','#c23a2c',['HOT DOG!'],(g,w,h)=>{[[.42,'#e9c66a'],[.54,'#f0dfa0'],[.67,'#e39a3a']].forEach(([y,c],i)=>{g.save();g.translate(w*(.42+.08*(i%2)),h*y);g.rotate(-.42);fill(g,'#d79a4e',-w*.36,-h*.022,w*.72,h*.062,h*.03);fill(g,'#9b3d22',-w*.38,-h*.03,w*.76,h*.036,h*.018);for(let k=0;k<8;k++)disc(g,-w*.3+k*w*.085,-h*.014,w*.03,c,.8);g.restore()})}),
 kikoriStand:(g,w,h)=>{fill(g,'#a9ccd6',0,0,w,h);brand(g,0,0,w,h*.1,9);maker(g,w/2,h*.055,h*.03);words(g,'menu',w/2,h*.145,h*.038,w*.34,'#4a7480',latin,700,.5);code(g,w*.35,h*.175,w*.3)}
}
const signIn=(tone,name)=>(g,w,h)=>{fill(g,'#17171a',0,0,w,h);fill(g,tone,w*.05,h*.04,w*.9,h*.92);if(name){fill(g,'#f7efe6',w*.24,h*.12,w*.52,h*.14,h*.07);words(g,name,w/2,h*.19,h*.1,w*.36,tone,jp,700,.5)}words(g,'IN',w/2,h*.62,h*.34,w*.46,'#fff',latin,700,.5)}
const drink=(g,w,h)=>{
 fill(g,'#f6f4ee',0,0,w,h);fill(g,'#ecd68a',0,0,w,h*.27);words(g,'ドリンクメニュー',w/2,h*.075,h*.075,w*.6,'#2b2118',jp,700,.5);words(g,'COLD DRINK MENU',w/2,h*.14,h*.045,w*.5,'#6b5524',plate,600,.5);fill(g,'#cf2e2b',w*.18,h*.175,w*.64,h*.075,3);words(g,'シロップ・ミルクの追加+20yen',w/2,h*.212,h*.042,w*.56,'#fff',jp,600,.5)
 ;[['550','アイスコーヒー','#3a251b'],['550','アイスティー','#d98b2c'],['550','オレンジジュース','#f2a71f'],['700','カフェオレ','#a77b54'],['700','','#8aa85a']].forEach(([p,n,c],i)=>{const x=w*(.18+.32*(i%3)),y=h*(i<3?.32:.68);words(g,p+'yen',x,y,h*.045,w*.15,'#2b2118',latin,600,.5);if(n){words(g,n,x,y+h*.042,h*.032,w*.24,'#2b2118',jp,600,.5);words(g,['ICED COFFEE','ICED TEA','ORANGE JUICE','ICED CAFÉ AU LAIT'][i],x,y+h*.074,h*.022,w*[.17,.12,.19,.24][i],'#2b2118',plate,600,.5)}poly(g,c,[[x-w*.055,y+h*.09],[x+w*.055,y+h*.09],[x+w*.042,y+h*.25],[x-w*.042,y+h*.25]])})
 fill(g,'#cf2e2b',w*.44,h*.74,w*.24,h*.23,2);words(g,'SOLD',w*.56,h*.8,h*.08,w*.18,'#fff',latin,700,.5);words(g,'OUT',w*.56,h*.9,h*.08,w*.14,'#fff',latin,700,.5)}
const rally=(g,w,h)=>{
 fill(g,'#f5f3ee',0,0,w,h);words(g,'THEO(テオ)とトモダチキャンペーン！',w/2,h*.06,h*.042,w*.88,'#1f1d1b',jp,700,.5);words(g,'モバイル de スタンプラリー',w/2,h*.105,h*.03,w*.6,'#1f1d1b',jp,600,.5)
 for(const x of [.3,.7])fill(g,'#1b1a1d',w*(x-.05),h*.2,w*.1,h*.1,2);fill(g,'#1b1a1d',w*.4,h*.22,w*.2,h*.09,2);face(g,w*.43,h*.14,w*.14,h*.055);fill(g,'#1b1a1d',0,h*.315,w,h*.035);words(g,'開催期間 2025年3月4日(火)〜2026年3月31日(火)',w/2,h*.333,h*.021,w*.86,'#fff',jp,600,.5)
 fill(g,'#f3c98a',0,h*.35,w,h*.13);words(g,'スタンプを集めると',w/2,h*.385,h*.034,w*.56,'#5d2f16',jp,700,.5);words(g,'プレゼントが当たる！',w/2,h*.44,h*.045,w*.72,'#5d2f16',jp,800,.5);[['参加',.09,.512,.07],['方法',.09,.538,.07],['1 参加登録QRを読み取り、',.29,.512,.28],['スタンプラリーに参加',.30,.538,.24],['2 スタンプ用QRを',.57,.512,.20],['スキャン',.57,.538,.10],['3 スタンプ GET!',.83,.525,.21],['参加登録 QR',.44,.625,.12]].forEach(([s,x,y,q])=>words(g,s,w*x,h*y,h*.020,w*q,'#3a332c',jp,600,.5));code(g,w*.24,h*.58,w*.13);fill(g,'#f2df4a',w*.52,h*.59,w*.26,h*.07);words(g,'スタンプ獲得はこちら！',w*.65,h*.611,h*.022,w*.23,'#26241f',jp,600,.5);words(g,'めくってね',w*.65,h*.640,h*.022,w*.12,'#26241f',jp,600,.5);for(const x of [.05,.52]){fill(g,'#1b1a1d',w*x,h*.7,w*.18,h*.026);fill(g,'#efe27a',w*x,h*.73,w*.33,h*.05);words(g,x<.3?'スタンプ1個で':'スタンプ3個で',w*(x+.09),h*.713,h*.018,w*.15,'#fff',jp,600,.5);words(g,x<.3?'THEOバウムクーヘン（リング）':'THEOバウムクーヘン1本焼き',w*(x+.155),h*.755,h*.022,w*.28,'#26241f',jp,700,.5);disc(g,w*(x+.37),h*.75,w*.055,'#2b2320')}
 disc(g,w*.12,h*.86,w*.05,'#c3272d');disc(g,w*.86,h*.87,w*.1,'#c3272d',.8);[['FOODTECHERS',.850,.15],['by ユーハイム',.871,.12],['東ゲートエリア',.892,.14]].forEach(([s,y,q])=>words(g,s,w*.86,h*y,h*.018,w*q,'#fff',jp,600,.5));rows(g,w*.22,h*.84,w*.46,3,h*.022,h*.008,'#a7a198')}
const present=(g,w,h)=>{
 fill(g,'#f6f4ee',0,0,w,h);machine(g,w*.08,h*.13,w*.17,h*.13);words(g,'THEO\'S CAFE',w*.62,h*.085,h*.045,w*.5,'#5b3a1c',latin,700,.5);words(g,'by ユーハイム',w*.62,h*.135,h*.034,w*.36,'#5b3a1c',jp,600,.5);words(g,'プレゼントキャンペーン',w*.62,h*.185,h*.04,w*.62,'#c3472d',jp,700,.5)
 fill(g,'#7fb13f',0,h*.27,w,h*.09);words(g,'THEO\'S CAFE by ユーハイム ペア割引券',w*.6,h*.315,h*.028,w*.66,'#fff',jp,700,.5);disc(g,w*.12,h*.31,w*.09,'#fff');words(g,'特賞',w*.12,h*.31,h*.036,w*.12,'#e0662a',jp,700,.5);fill(g,'#d8d4cb',w*.04,h*.4,w*.42,h*.2);disc(g,w*.72,h*.5,w*.19,'#ece7dc',.7);disc(g,w*.72,h*.5,w*.12,'#e0b661',.6)
 disc(g,w*.14,h*.72,w*.11,'#e8803a');words(g,'スイーツ賞',w*.14,h*.7,h*.024,w*.18,'#fff',jp,700,.5);words(g,'5名様',w*.14,h*.74,h*.026,w*.12,'#fff',jp,700,.5);disc(g,w*.4,h*.7,w*.09,'#dcae5c',.7);fill(g,'#e9cf8e',w*.54,h*.66,w*.2,h*.1);code(g,w*.8,h*.68,w*.14);words(g,'応募期間 2025.8.8(Fri)〜8.24(Sun)',w/2,h*.93,h*.03,w*.8,'#4a443b',jp,600,.5)}
const reuseTop=(g,w,h)=>{fill(g,'#f7f7f5',0,0,w,h);words(g,'リユース食器はエコステーションに捨てず、',w/2,h*.09,h*.075,w*.88,'#2a62a8',jp,700,.5);words(g,'リユース食器返却所へ返却してください。',w/2,h*.21,h*.08,w*.88,'#2a62a8',jp,700,.5);rows(g,w*.07,h*.3,w*.86,2,h*.05,h*.018,'#a9bdd6');ring(g,w*.16,h*.62,h*.16,'#d8322f',h*.05);path(g,'#d8322f',h*.055,[[w*.5,h*.46],[w*.66,h*.76]]);path(g,'#d8322f',h*.055,[[w*.66,h*.46],[w*.5,h*.76]]);for(let i=0;i<4;i++)fill(g,'#2a6fc0',w*(.52+.11*i),h*.68,w*.09,h*.22,2);fill(g,'#2a6fc0',w*.06,h*.8,w*.36,h*.1,2)}
const reuseLow=(g,w,h)=>{fill(g,'#f7f7f5',0,0,w,h);g.beginPath();g.moveTo(w*.17,h*.42);g.bezierCurveTo(w*.0,h*.2,w*.12,h*.06,w*.17,h*.18);g.bezierCurveTo(w*.22,h*.06,w*.34,h*.2,w*.17,h*.42);g.strokeStyle='#2a6fc0';g.lineWidth=h*.03;g.stroke();words(g,'リ ユ ー ス',w*.64,h*.15,h*.12,w*.5,'#2a5fae',jp,800,.5);words(g,'食器使用店',w*.64,h*.32,h*.15,w*.54,'#2a5fae',jp,800,.5);words(g,'Use Reusable Eco-Foodware',w*.64,h*.44,h*.055,w*.5,'#2a5fae',latin,500,.5);fill(g,'#2370b8',0,h*.52,w,h*.4);words(g,'食べ終わった食器は',w/2,h*.63,h*.12,w*.72,'#fff',jp,700,.5);words(g,'リユース食器返却所へ',w/2,h*.79,h*.12,w*.8,'#fff',jp,700,.5);fill(g,'#d8322f',0,h*.92,w,h*.08)}
const cells={
 ...Object.fromEntries(Object.entries(banners).map(([k,f])=>[k,[1012,340,f]])),
 ...Object.fromEntries(Object.entries(stands).map(([k,f])=>[k,[190,448,f]])),
 ...Object.fromEntries(Object.entries(discs).map(([k,f])=>[k,[118,118,f]])),
 present:[132,184,present],rally:[132,184,rally],drink:[138,142,drink],reuseTop:[164,112,reuseTop],reuseLow:[164,112,reuseLow],
 pickup:[128,86,(g,w,h)=>{fill(g,'#f7f6f3',0,0,w,h);fill(g,'#bdbab4',w/2-.5,h*.05,1,h*.9);words(g,'お渡し口',w*.25,h*.22,h*.16,w*.36,'#26241f',jp,600,.5);words(g,'お会計',w*.75,h*.22,h*.16,w*.28,'#26241f',jp,600,.5);words(g,'←',w*.25,h*.52,h*.28,w*.2,'#26241f',latin,700,.5);words(g,'→',w*.75,h*.52,h*.28,w*.2,'#26241f',latin,700,.5);words(g,'Pick up',w*.25,h*.81,h*.15,w*.28,'#26241f',latin,500,.5);words(g,'Cashier',w*.75,h*.81,h*.15,w*.3,'#26241f',latin,500,.5)}],
 face:[136,82,(g,w,h)=>face(g,0,0,w,h)],smile:[136,82,(g,w,h)=>face(g,0,0,w,h,true)],
 inBaum:[96,120,signIn('#dd6a34','FT1号')],inDog:[96,120,signIn('#3a8a55','')],
 blank:[60,80,(g,w,h)=>{fill(g,'#17171a',0,0,w,h);fill(g,'#e9e8e4',w*.06,h*.05,w*.88,h*.9)}],
 noTray:[112,70,(g,w,h)=>{fill(g,'#e0592f',0,0,w,h);words(g,'トレイや袋のご用意は',w/2,h*.25,h*.17,w*.8,'#fff',jp,600,.5);words(g,'ありません。',w/2,h*.46,h*.17,w*.46,'#fff',jp,600,.5);words(g,'No trays or bags provided.',w/2,h*.76,h*.14,w*.84,'#fff',latin,500,.5)}],
 card:[64,90,(g,w,h)=>{fill(g,'#f7f6f3',0,0,w,h);words(g,'CASHLESS',w/2,h*.12,h*.09,w*.6,'#26241f',latin,600,.5);for(let j=0;j<4;j++)for(let i=0;i<4;i++)fill(g,['#c0392b','#2f6db3','#3f9a57','#d88a2a','#5a5f66'][(i*3+j)%5],w*(.12+.2*i),h*(.26+.16*j),w*.14,h*.075,1)}],
 theoCard:[132,86,(g,w,h)=>{fill(g,'#f3b98c',0,0,w,h);machine(g,w*.1,h*.38,w*.24,h*.44);words(g,'僕の名前は THEO(テオ)！',w*.7,h*.15,h*.09,w*.5,'#4b2b18',jp,700,.5);words(g,'バウムクーヘンを焼いているよ！',w*.7,h*.26,h*.08,w*.54,'#4b2b18',jp,600,.5);fill(g,'#fbf4ea',w*.53,h*.34,w*.32,h*.08,3);words(g,'詳しくはこちら',w*.69,h*.38,h*.055,w*.24,'#4b2b18',jp,600,.5);words(g,'HELLO!',w*.22,h*.24,h*.075,w*.20,'#d9714a',latin,600,.5);code(g,w*.55,h*.46,w*.28)}],
 insta:[122,172,(g,w,h)=>{fill(g,'#efd3c6',0,0,w,h);fill(g,'#1b1a1d',w*.07,h*.03,w*.86,h*.08,h*.04);words(g,'@theo_foodtechers',w/2,h*.07,h*.05,w*.7,'#fff',latin,700,.5);rows(g,w*.1,h*.15,w*.8,1,h*.05,h*.022,'#b0583c');words(g,'Follow us and We\'ll present you a button badge!',w*.08,h*.21,h*.032,w*.84,'#26241f',latin,600);rows(g,w*.1,h*.26,w*.8,3,h*.045,h*.018,'#b0583c');machine(g,w*.36,h*.47,w*.3,h*.1);fill(g,'#fbf9f6',w*.26,h*.55,w*.48,h*.32,3);code(g,w*.35,h*.6,w*.3);words(g,'THEO_FOODTECHERS',w/2,h*.845,h*.034,w*.4,'#b0583c',latin,700,.5)}],
 cooler:[70,64,(g,w,h)=>{fill(g,'#26262a',0,0,w,h);words(g,'Suiden',w*.36,h*.16,h*.2,w*.52,'#f1f1ee',latin,700,.5);rows(g,w*.08,h*.36,w*.84,5,h*.12,h*.04,'#8a8a8c')}]
}
// 切文字。背景を透かし、色は置く側で決める。
const LOGO=(g,x,y,s,c)=>{path(g,c,s*.075,[[x+s*.5,y+s*.03],[x+s*.93,y+s*.27]]);path(g,c,s*.075,[[x+s*.5,y+s*.03],[x+s*.08,y+s*.27],[x+s*.08,y+s*.74],[x+s*.36,y+s*.9]]);path(g,c,s*.075,[[x+s*.28,y+s*.36],[x+s*.93,y+s*.36]]);path(g,c,s*.075,[[x+s*.34,y+s*.36],[x+s*.34,y+s*.98]]);path(g,c,s*.075,[[x+s*.34,y+s*.58],[x+s*.6,y+s*.58]]);path(g,c,s*.075,[[x+s*.68,y+s*.36],[x+s*.68,y+s*.92],[x+s*.93,y+s*.76],[x+s*.93,y+s*.52]])}
const cuts={
 door:[148,84,(g,w,h)=>{LOGO(g,w*.5-28,2,54,'#fff');words(g,'FOODTECHERS',w/2,h*.85,17,w*.94,'#fff',plate,700,.5)}],
 mark:[66,60,(g,w,h)=>LOGO(g,4,1,58,'#fff')],emblem:[72,48,(g,w,h)=>{ring(g,w/2,h/2,h*.42,'#fff',5);fill(g,'#fff',0,h*.4,w,h*.2,2)}],
 wide:[500,112,(g,w,h)=>{LOGO(g,4,4,104,'#fff');words(g,'FOODTECHERS',128,h*.52,56,w-136,'#fff',plate,700)}],
 small:[118,34,(g,w,h)=>{words(g,'FOODTECHERS',2,h*.28,15,w-6,'#fff',plate,700);words(g,'by ユーハイム',2,h*.76,12,w*.62,'#fff',jp,600)}],
 fiamma:[150,24,(g,w,h)=>{words(g,'FIAMMA',2,h/2,20,w*.5,'#fff','"Arial Narrow",Arial,sans-serif',800);words(g,'F45S',w*.55,h/2,20,w*.38,'#fff',latin,800)}]
}
export const names=[...Object.keys(cells),...Object.keys(cuts)]
function layout(){
 const at={},gap=4,put=(k,x,y,w,h)=>{if(x+w>W||y+h>H||at[k]||Object.values(at).some(([a,b,c,d])=>x<a+c&&a<x+w&&y<b+d&&b<y+h))throw Error('印刷表に収まりません '+k);at[k]=[x,y,w,h]}
 let i=0;for(const k in banners){put(k,i%2*1018,(i>>1)*346,1012,340);i++}
 i=0;for(const k in stands)put(k,(i++)*196,696,190,448)
 i=0;for(const k in discs){put(k,594+i%12*121,696+Math.floor(i/12)*122,118,118);i++}
 let x=0;for(const k in cells)if(!at[k]){const [w,h]=cells[k];put(k,x,1150,w,h);x+=w+gap}
 let y=944;x=1086;for(const k in cuts){const [w,h]=cuts[k];if(x+w>W-4){x=1086;y=1060}put(k,x,y,w,h);x+=w+gap}
 return at
}
export function prints(mobile){
 const k=mobile?.5:1,page=document.createElement('canvas');page.width=W*k;page.height=H*k
 const g=pen(page.getContext('2d'),letters),spots=layout(),used=new Set(),at={}
 g.scale(k,k)
 // 右下の白い角は、絵のない面が色だけを受け取るために空ける。左下から測る座標に合わせて置く。
 g.fillStyle='#fff';g.fillRect(W-24,H-24,24,24)
 for(const n in spots){
  const [x,y,w,h]=spots[n],draw=(cells[n]??cuts[n])[2]
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(g,w,h);g.restore()
  const e=.6/k;at[n]={get x(){used.add(n);return (x+e)/W},y:1-(y+e)/H,w:(w-2*e)/W,h:(h-2*e)/H,ratio:w/h}
 }
 const map=new T.CanvasTexture(page);map.anisotropy=mobile?2:8;fixedPrint(map)
 return {at,used,map,spots,dispose(){map.dispose()}}
}
