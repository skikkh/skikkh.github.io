// 地上の販売窓。価格は会期の店頭表示。手描きの紙面を窓、列と陳列札で共有する。
import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {fixedPrint} from './static-memory.js'

const foods=[
 ['CROISSANT ROUGE','クロワッサンルージュ','702',['Red-colored, butter-rich flavored croissant filled','with sweet raspberry cream','クロワッサン生地に甘酸っぱい','フランボワーズクリームを挟んだパン']],
 ['PAIN SWISS','パン・スイス','1,080',['クロワッサン生地に、濃厚なカスタードクリームと','チョコチップを包み込んだパン']],
 ['CROISSANT MATCHA','クロワッサン抹茶','702',['Croissant with green tea aroma','and a rich taste of French butter','フランス産バターを使用したクロワッサン生地に','香り高い抹茶クリームを挟んだパン']],
 ['CROISSANT','クロワッサン','594'],
 ['PAIN AU CHOCOLAT','パンオショコラ','648'],
 ['PAIN AUX RAISINS','パンオレザン','648',['Bread stuffed with raisins and custard cream','レーズンとカスタードクリームを巻き込んだパン']],
 ['HAM AND CHEESE SANDWICH','パリジャンサンド（ハム・チーズ）','1,620'],
 ['TOMATO, MOZZARELLA,|AND BASIL CHICKEN SANDWICH','モッツァレラとバジルチキンのサンド','1,620'],
 ['AVOCADO TOMATO SANDWICH','ベジタリアンサンド','1,620'],
 ['CANELÉ','カヌレ','702',['カスタードとラム酒を練り込んだ','フランスの伝統焼菓子']],
 ['DIAMANT FRAISE|COOKIE','ディアマン フレーズ','432'],
 ['DIAMANT EARL|GREY COOKIE','ディアマン アールグレイ','432'],
 ["DIAMANT POMME|D’AMOUR","ディアマン ポムダムール",'432'],
 ['JANAT EARL GREY TEA','JANAT　アールグレイ','2,160'],
 ['JANAT “JE T’AIME”','JANAT　ジュテーム','2,160',['いちごのフレーバーティー']],
 ['JANAT “POMME D’AMOUR” TEA','JANAT　ポムダムール','2,160',['焼きりんごのフレーバーティー']]
]
// 読めない商品説明の箇所のみ、店頭写真の行位置と画線の濃淡を4階調で保存。
// 各行を3段に分ける。全文の判読ができた札から foods の組版に戻す。
const traces={
  1:[82,92,'AECVVVVVpaYGAAAAAAAAAAAAAOT/v/qv/v8HAAAAAAAAAAAAAEBVAUUFEBQAAAAAAAAAAAAAAGRVVVCVVVVVppaqpRoAAAAAAPnvr/76+v/+67//+n8AAAAAAABBAVRUUBlVERVVUBUAAAAA'],
  3:[85,109,'AAEAEAAAQVBRCmVVFVUAAAAAAGmpaqmqWuqmWqqqpaoAAAAAABBVFQEVAFQAAAQAAAAAAAAAAIVCBBSaBpE5QQABBAAAAAAAAO+Xna3vR+d+m21mXgEAAAAAAOoHCWibVuZ5RRQhRAAAAAAA'],
  4:[83,107,'QKmqammlBgAAAAAAAAAAAAAAQP7/////GwAAAAAAAAAAAAAAAJWqaqlqAQAAAAAAAAAAAAAAAKlaAVVVqlZqAQAAAAAAAAAAQPm/mur///+/AQAAAAAAAAAAAJVWRVVVVVVVAAAAAAAAAAAA'],
  6:[95,110,'AAAAAAAAAFT6v/77/wcAAAAAAAAAQFWVrvv//6uWagEAAAAAAKSZqq+qr6paVQAAAAAAAAAAAAAAAAAAUBmk7/+qqmoBAAAAAAAAUFWq6q76/69WVQUAAAAAAFBV5ar+q1qqWgYAAAAAAAAA'],
  7:[94,119,'AQAAAAAAAEBVVf6qulqVagEAAAAAUAAAAND//////7+qrgEAAAAAAAAAAJCvqqqvpapWVQEAAFAVAAAAAKT6WlVVFaWuVWkFAJWqqlZVVf7/v1alFVRqBVUAAFWpqqpVVaq6qlVVBQAAAAAA'],
  8:[76,88,102,116,'AQAAAAAAAADQVv76/+tvAAAAARAAAYBBVVDhv/7//+u/AQAAAFBVBUBFEACAarSqpQFVAQAAAAAAAKmBVbkGAAAAAAAAAAAAAFWAVvnWavkaAAAAAAAAAAAAQKlWFqSBFVAVAAAAAAAAAAAAAAAAAAAQQJUGFaSm/+ur+gIAAAAQQAG0qqpbqZWq/69WqQYAAEBlAAX0qlYWVUFW5RYAQAUAAFUQqYEGAAAAAAAAAAAAAAAAAOlS+UIGAAAAAAAAAAAAAAAAAJQClAEAAAAAAAAAAAAAAAAA'],
  10:[89,101,116,'AAAFVAFFllpVZaoaAAAAAAAAAOSv/6vv/6qq+qtvAAAAAAAAAJBqpVZVVVEFVEEVAAAAAAAAAEBVVlWpqlq6KgAAAAAAAAAAQOn//6v+/6q/KgAAAAAAAAAAAFVWaVBVBVQFAAAAAAAAAAAAAFRVVgUAAAAAoGmAqkFlpRYAAP3//5sGEAAA9L7p/5FqqhYAAP6/6loFAAAAoGmVVVUVVQAA'],
  11:[89,100,116,'AFAFAEBRkAFUAQABAAAAAAAAAPmvqurm+lb+quoPAAAAAAAAAFRVVVVUVQBtquoPAAAAAAAAUFVlVFUVUFBAAAAAAAAAAAAAkPq/qapa+ebmqwIAAAAAAAAAAEARFEBVZaGlpgEAAAAAAAAAQPqraRkABACeF2QBAFAABAAAgP+/vlpQWmXvr/6mFammawAAQKVaVQEQVVWuq76lWZbqawAA'],
  12:[86,97,114,'AEABQEEBAAVAAAAAAAAAAAAAAJBWlaq6larlDwAAAAAAAAAAAAAAAFFkUGTlCgAAAAAAAAAAAGQFFVkFUAEAAAAAAAAAAAAAAJVGVf5vpaoBAAAAAAAAAAAAAAAAAFUZQFQBAAAAAAAAAAAAAP7/ur6qBEAAQEDWZm8KBAEFAKqqpb6qWVFVQIHrv/8vWWdaAAAAAFRBVAAFAEDlZ69rmqpa']
}
const sections={
 bread:[0,0,724,1004],macaron:[730,0,724,1004],drink:[1460,0,580,819],
 gift:[0,1011,410,575],shake:[416,1011,205,285],ice:[416,1301,205,285],
 queue:[629,1011,764,502],bag:[1400,1011,420,296],tin:[1827,1011,215,249],
 earl:[1400,1319,203,46],aime:[1613,1319,203,46],pomme:[1826,1319,203,46],
 campaign:[1412,1371,152,213],logo:[1669,826,208,181]
}
for(let i=0;i<foods.length;i++)sections[i]=[2+i%8*256,1595+Math.floor(i/8)*178,252,174]
const blue='#195191',red='#c72b47',ink='#192641',white='#fffeff'
function layout(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=2048
 const g=canvas.getContext('2d')
 g.lineCap=g.lineJoin='round'
 function zone(k,fn,bg=white){
   const [x,y,w,h]=sections[k]
   g.save();g.translate(x,y)
   g.beginPath();g.rect(0,0,w,h);g.clip()
   rect(0,0,w,h,bg);fn(w,h);g.restore()
 }
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function text(t,x,y,size,w,col=ink,bold=600,align='left',family='Arial,"Hiragino Sans","Yu Gothic",sans-serif'){
   g.textAlign=align;g.fillStyle=col;g.font=bold+' '+size+'px '+family;g.fillText(t,x,y,w)
 }
 function oval(x,y,w,h,c){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()
 }
 function line(d,c,w){
   g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d))
 }
 function monogram(x,y,s,c){
   g.save();g.translate(x,y);g.scale(s,s)
   g.lineWidth=1.25;g.strokeStyle=c;g.beginPath();g.ellipse(0,0,26,33,0,0,Math.PI*2);g.stroke()
   line('M-8 -24 Q-5 -13 -8 13 Q-9 22 -13 16 M9 -21 L-6 3 Q4 7 8 14 L13 18 M14 -9 Q2 -3 8 0 L13 -1 Q4 2 7 7 Q9 9 14 4',c,1.7)
   text('MAISON KAYSER',0,46,10,87,c,500,'center')
   text('— P A R I S —',0,53,6,65,c,500,'center');g.restore()
 }
 function price(p,x,y,s,color=ink){
   text('¥'+p,x,y,s,6*s,color,600,'right')
   text('（税込）',x,y,s*.43,2*s,color,500)
 }
 function band(x,y,w,h,t,color,sz=50){
   rect(x,y,w,h,color);text(t,x+w*.08,y+h*.67,sz,w*.81,white,700)
 }
 function special(x,y,w){
   g.save();g.translate(x,y)
   g.beginPath();g.moveTo(-w,0);g.lineTo(0,0);g.lineTo(0,w);g.closePath()
   g.fillStyle=red;g.fill();g.translate(-w*.31,w*.31);g.rotate(Math.PI*.25)
   for(const [i,t] of ['OSAKA EXPO','SPECIAL PRODUCT','万博限定商品'].entries())
     text(t,0,(i-1)*w*.119,(i===2?.116:.091)*w,w*(.47+.25*i),white,700,'center')
   g.restore()
 }
 function pastry(i,x,y,s,turn=0){
   g.save();g.translate(x,y);g.rotate(turn);g.scale(s,s)
   oval(0,24,59,15,'#5826122f')
   if(i===5){
     oval(0,11,60,37,'#a84f1c');oval(0,2,60,37,'#e38b49')
     g.beginPath()
     for(let j=0;j<93;j++){
       const a=j*.21
       g.lineTo((a*2.8+2)*Math.cos(a),(a*1.69+2)*Math.sin(a))
     }
     g.lineWidth=6;g.strokeStyle='#773319';g.stroke()
     for(let j=0;j<9;j++)oval(38*Math.cos(j*1.42),21*Math.sin(j*1.42),4,3,'#442011')
   }else if(i===1||i===4){
     rect(-52,-29,104,61,'#ce6a22')
     oval(0,16,55,26,'#a34916');oval(0,19,43,16,'#ffbe67')
     for(const p of [-1,1])oval(p*20,15,13,9,'#461f13')
     for(let j=0;j<26;j++)rect(-51+j*4,-30,3,34,i===1&&j>7&&j<21?'#fff0db':j%3?'#eca564':'#f6ca86')
     if(i===1)for(let j=0;j<3;j++)oval(30*(j-1),j%2?-7:-25,11,7,'#522f22')
   }else{
     for(let j=5;j>=0;j--)for(const sign of j?[-1,1]:[1]){
       const r=32-j*4.42,a=sign*(5-j)*.121
       g.save();g.translate(j*11*sign,j*j*.68);g.rotate(a)
       const color=g.createLinearGradient(0,-r,0,r)
       color.addColorStop(0,'#c66c25');color.addColorStop(.29,'#ffdc90')
       color.addColorStop(.64,'#df8132');color.addColorStop(1,'#873612')
       oval(0,0,r*.49+4,r,color)
       if(i!==3&&j%2)oval(0,0,5,r,i===2?'#9ea254':'#c13232')
       g.restore()
     }
   }
   g.restore()
 }
 zone('bread',()=>{
   band(8,9,708,162,'BREAD',blue,62);monogram(637,80,1,white)
   for(let i=0;i<6;i++){
     const x=(i<3?170:217)+(i%3)*(i<3?201:146),y=i<3?211:481
     if(i<3)rect(x-100,y,200,201,i===1?'#f9faff':'#ebedf1')
     pastry(i,x,y+(i<3?98:62),i<3?1.3:.92,[ -.53,.38,-.4,.44,.47,0][i])
     if(i<3){
       special(x+100,y,103)
       text('FRANCE',x-93,y+186,7,36,blue)
       line('M'+(x-89)+' '+(y+177)+'v-19m5 19v-22m5 22v-22m5 22v-19',blue,1.4)
     }
     const [en,jp,p]=foods[i]
     const b=y+(i<3?188:135),r=x+(i<3?91:66)
     text(en,r,b,10.7,i<3?139:129,ink,700,'right')
     text(jp,r,b+(i<3?35:23),13,139,ink,700,'right')
     price(p,r-18,b+(i<3?54:42),15)
   }
   band(10,687,704,119,'SANDWICH',red,56)
   for(let i=0;i<3;i++){
     const [en,jp,p]=foods[i+6],y=851+43*i
     text(jp,90,y,12,242)
     en.split('|').forEach((t,j)=>text(t,345,y+j*12,11,176))
     price(p,576,y,14)
   }
 })
 zone('macaron',()=>{
   band(8,9,708,232,'MACARON','#18377a',61)
   monogram(638,80,1,white)
   g.save();g.translate(66,218);g.rotate(-.25)
   rect(0,0,214,41,white);rect(0,0,14,44,blue);rect(29,0,14,44,red)
   text('MADE IN FRANCE',51,28,17,160);g.restore()
   const tones=['#af376f','#f9e9de','#eca27e','#fbd0c8','#b5daba','#f5c671','#bd8d76','#f0a8bf','#f4e898','#e1b695','#983453','#e6d7ac']
   for(let j=0;j<12;j++){
     const a=(j-1)*Math.PI/3,x=190+329*(j>5)+109*Math.sin(a),y=385-73*Math.cos(a)
     for(const [dy,c] of [[13,tones[j]],[9,'#793b3299'],[2,tones[j]]])oval(x,y+dy,42,31,c)
     for(let k=0;k<26;k++)oval(x+31*Math.sin(k*9)*Math.sin(k),y+20*Math.cos(k*9),1.3,.98,'#51303341')
   }
   rect(8,531,708,465,'#1a3975')
   const sets=[
    ['フランスの恵み','フランス各地の豊かな恵みを詰め込んだ','華やかなマカロン 6個セット','マンゴーパッション','梨とアーモンド','カシス','ピスタチオ','ローズマリーアプリコット','ラズベリーローズライチ'],
    ['フレンチデザート','フランスの伝統的なデザートをイメージした','洗練されたマカロン 6個セット','ラズベリーローズライチ','ダークチョコレート','シチリアレモン','塩バターキャラメル','カシス','マンゴーパッションローズライチ']
   ]
   sets.forEach(([head,a,b,...flavors],i)=>{
     const x=68+323*i
     text(head,x+125,587,23,260,white,600,'center')
     text(a,x,633,14,296,white);text(b,x,657,14,296,white)
     flavors.forEach((t,k)=>text('- '+t,x,703+k*24,14,283,white))
   })
   text('各 ¥2,800（税込）',537,896,22,146,white)
 })
 function cup(x,y,s,ice,outline){
   g.save();g.translate(x,y);g.scale(s,s)
   g.fillStyle=ice?'#d0a66b':white
   const box=new Path2D(ice?'M-38 0H38L29 32H-29Z':'M-33 0H33L24 62H-24Z')
   g.fill(box);g.strokeStyle=outline;g.lineWidth=1.5;g.stroke(box)
   if(ice){
     for(let j=0;j<5;j++){
       const w=34-j*5.6,a=-j*8.3
       const tr=new Path2D('M-'+w+' '+a+'q0 -13 '+w+' -14t'+w+' -12q9 23 -16 23Z')
       g.fillStyle=white;g.fill(tr);g.stroke(tr)
     }
   }else line('M4 -2L12 -37','#dfaaab',7)
   rect(-38,-3,76,6,ice?'#e6bc79':white)
   g.strokeRect(-38,-3,76,6);g.restore()
 }
 zone('drink',()=>{
   band(7,7,566,132,'DRINK',blue,46);monogram(508,67,.73,white)
   const drinks=[['アロンジェ','ALLONGE','702'],['エスプレッソ','ESPRESSO','810'],['カフェラテ','CAFFE LATTE','810'],['カプチーノ','CAPPUCCINO','810'],['ティー','TEA','648']]
   drinks.forEach(([jp,en,p],j)=>{
     const y=195+j*51
     text(jp,73,y,17,132);text(en,214,y,15,137);price(p,439,y,20)
   })
   rect(7,451,566,361,red);text('SWEETS',45,522,46,461,white)
   for(let i=0;i<2;i++){
     const x=87+i*265
     cup(x,i?632:673,1.16,!i,'#a2554d')
     text(i?'SHAKE':'SOFT CREAM',x+56,651,14,139,white)
     text(i?'シェイク':'ソフトクリーム',x+53,684,16,155,white)
     price('864',x+149,710,19,white)
   }
 })
 zone('gift',()=>{
   rect(8,7,394,415,'#1d3659')
   monogram(342,57,.61,white);text('GIFT',39,74,34,200,white)
   rect(45,105,320,245,'#fff9ee')
   pastry(2,205,190,1.45,-.45);pastry(0,275,245,1.31,.34);pastry(1,141,260,1.23,.37)
   text('万博セット（ボックス入り）',40,389,13,198,white)
   price('2,484',329,389,17,white)
   text('パン スイス ／ クロワッサン抹茶 ／ クロワッサンルージュ',205,474,11,367,ink,600,'center')
   rect(15,517,380,47,'#b3253e')
 })
 for(const ice of [false,true])zone(ice?'ice':'shake',()=>{
   oval(4,0,33,46,'#fcb974');oval(191,280,47,32,'#ed934c')
   monogram(80,24,.34,'#79614c')
   g.save();g.translate(119,24);g.scale(.24,.24)
   line('M-31 19 Q3 -5 30 17 M-31 -11 Q6 -33 30 -12 Q35 -1 -28 4 M-30 29 Q4 43 29 27','#33303c',5)
   g.restore();cup(103,ice?159:104,1.28,ice,'#4a3937')
   text(ice?'SOFT CREAM':'VANILLA SHAKE',102,223,13,148,ink,700,'center')
   price('864',180,272,12,white)
 },'#fff0d6')
 zone('queue',(w)=>{
   rect(92,45,193,29,'#23438c');rect(479,45,193,29,'#ce283e')
   text('FRANCE PAVILION BOULANGERIE',w/2,93,15,406,ink,500,'center')
   text('THE END OF THE LINE',w/2,129,32,514,ink,500,'center')
   for(const x of [192,382,572]){
     g.save();g.translate(x,202)
     line('M-38 8 C-67 23 -62 37 -44 28 Q-21 15 5 16 L13 -21 Q15 -30 5 -30 H-7 Q-18 -30 -16 -21 L-10 9 Q-9 20 -20 20 L-30 21 L-38 -1 Q-41 -11 -33 -15 Q-28 -18 -23 -13 M-3 -19 Q30 -20 33 -14 Q41 -12 37 -2 L30 21 H16 Q10 20 10 16 M40 4 Q75 25 55 30 L34 23',ink,2.5)
     g.restore()
   }
   text('フランス館のパン屋さん',w/2,323,39,544,ink,500,'center')
   text('お 待 ち 列',w/2,429,73,509,ink,600,'center')
 })
 zone('campaign',()=>{
   rect(89,11,57,18,blue)
   text('13:00〜17:00',117,22,8.6,51,white,600,'center')
   line('M19 44L17 36L28 19L33 15L45 30 M47 18L54 11L66 14L64 32M58 20L61 27L74 37','#505258',1.3)
   rect(20,9,12,21,red);rect(52,13,15,15,'#e3e0db')
   text('MACARON',10,60,22,116,red,800);text('CAMPAIGN',10,83,22,115,red,800)
   g.save();g.translate(118,77);g.rotate(.245)
   rect(0,0,19,22,'#d7d1c9');rect(2,2,14,13,'#42281e');rect(5,7,12,3,'#f4e9da');g.restore()
   // 4行の項目はキャンペーン告知の画線。文字列は未確認。
   const fine=atob('AAAAAAAAAAAAAAAAAAAAAABAAAAAHQAAAAAAAAAAAAAAAAAAAAAAABAAAEAvAAQREBAAAAAAAAAAAAAAAAAAYAAAQB8ABXU5Z2VYgkUAAAAAAAAAAAAAVAQQLwAAEhEUVWlB2VlVmmkhIFIDAACAARALAAAAAAAAAABARFBFaWVy1xcAAAAAAAcAAAAAAAAAAAAAAAAAARGmFwAUAAAABwAAAAAAAAAAAAAAAAAAAAAAAFQEAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWEQERBEFAAAAAAAAAAAAAAAAAAAAAAFYXVlZem/WQQFUSoAAAAAAAAAAAAAAAQQEBRV2K7ZWVm2vwAAAAAAAAAAAAAAAAAAAAAABEBQRKG/AAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFEAEiQFQGAAAAAAAAAAAAAAAAAAAAAAVlZTeRZBtRRAEFEQAAAAAAAAAAAAAAABAQAUBUG6EEERkZUUCEEAEAAAAAAAAAAAAAAAAFAAAQBAhhRYAkVgQYVRQBEQAAAAAAAAAAAAAAAABAQBBRRFyW+FJ/AAAAAAAAAAAAAAAAAAAAAAAABESUkr8Fu2tREAAAAAAAAAAAAAAAAAAAAAAAJUb/v5N4YHilE0FAAQAAAAAAAAAAAAAAAKV7UmRguPpnV+nvSUBVAQAAAAAAAAAAAAAAAAAQZRNB1d+d0OuZWSERRQAAAAAAAAAAAAAAAAAARURQlllZtWalZREAAAAAAAAAAAAAAAAAAAAABABQEWBhEQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKQaAAAAAAAAABQAAAAAAAAAAAAAAABAWr0AAAAAAABUlQEAAAAAAAAAAAAAAJBVuQIAAAAAUAUACgAAAAAAAAAAAA==')
   for(let i=0;i<fine.length*4;i++){
     const a=fine.charCodeAt(i>>2)>>(i%4*2)&3
     if(a)rect(9+(i%92)*1.456,94+Math.floor(i/92)*1.285,1.46,1.29,'rgba(25,38,65,'+(.2*a)+')')
   }
   for(let k=0;k<13;k++){
     const x=9+k%5*33+(k>=5&&k<10?-6:1),y=151+Math.floor(k/5)*24
     g.save();g.translate(x,y);g.rotate(.64*Math.sin(k*9))
     oval(0,0,14,10,['#c39075','#f599b3','#5ccad6','#9697c5'][k%4])
     rect(-14,-1,28,2,'#ffe6d7');g.restore()
   }
 })
 zone('bag',()=>{
   g.save();g.translate(38,164);g.rotate(-.045)
   text('1872',80,-60,15,63,'#442a22')
   for(const x of [72,89]){
     oval(x,-86,7,12,ink);oval(x,-98,5,5,ink)
     line('M'+x+' -77q-16 -5 -12 -10',ink,2)
   }
   text('Janat',0,0,67,199,'#281c20',500,'left','"Snell Roundhand",serif')
   text('P A R I S',100,18,14,102,ink,600,'center')
   text('Lucky cats tea since 1872',96,56,16,213,ink,500,'center','cursive')
   line('M222 -85 V45 M2 14 H56 M141 14 H198','#492820',1)
   monogram(303,-39,1.41,'#482817')
   g.restore()
 },'#f4ad16')
 zone('tin',()=>{
   for(let j=0;j<28;j++)rect(9+7*j,0,1.3,55+12*Math.sin(j*1.1),'#787e91')
   text('F R A N C E',107,108,21,181,blue,500,'center')
   text('EXPO 2025 OSAKA',107,127,12,178,blue,500,'center')
   text('un hymne à l’amour',107,164,17,204,'#a06043',400,'center','cursive')
   for(let i=-3;i<=3;i++)line('M107 88 L'+(107+i*12)+' '+(63+2*i*i),'#445588',1.2)
 },'#eee9e1')
 for(const [key,title,base,col] of [
   ['earl','EARL GREY','#193b85',white],['aime',"JE T’AIME",white,'#a9765c'],['pomme',"POMME D’AMOUR",'#be443e',white]
 ])zone(key,()=>text(title,101,32,25,185,col,500,'center'),base)
 zone('logo',()=>monogram(104,80,1.43,'#ac8d71'))
 for(const [i,[en,jp,p,body]] of foods.entries())zone(i,()=>{
   rect(0,0,252,174,'#bbb7b0');rect(3,3,246,168,white)
   const lines=en.split('|')
   const width=i<3?132:i<6||i>=10&&i<13?151:219
   lines.forEach((t,j)=>text(t,14,29+j*16,16,width,'#172130',650))
   text(jp,14,35+lines.length*16,13,i<3?157:219,ink,700)
   if(i<3)special(249,3,66)
   if(i<6||i>=10&&i<13){
     g.save();g.translate(i<3?157:190,22)
     for(let j=0;j<2;j++){
       g.lineWidth=1.9;g.strokeStyle='#a22b39';g.beginPath();g.arc(0,0,9,0,Math.PI*2);g.stroke()
       line(j?'M-5 -4L5 4 M-2 2Q3 -6 5 -1 Q5 2 1 3 L-1 5':'M-6 -6L6 6 M-5 3V-2Q0 -6 5 -2V3 M-4 0H4','#a22b39',1.4)
       g.translate(22,0)
     }
     g.restore()
   }
   if(body)body.forEach((t,j)=>text(t,14,(i===1?106:74)+j*13,i>=13?12:9.5,222,ink,500))
   if(traces[i]){
     const rows=traces[i],levels=atob(rows[rows.length-1])
     for(let j=0;j<levels.length*4;j++){
       const tone=levels.charCodeAt(j>>2)>>(j%4*2)&3
       if(tone)rect(11+j%72*3.08,rows[Math.floor(j/216)]-4+Math.floor(j/72)%3*3,3.1,3.02,'rgba(25,38,65,'+(.165*tone)+')')
     }
   }
   if(i<=5||i===9){
     text('ALLERGEN',13,142,8,47,ink,500)
     g.save();g.translate(76,145)
     line('M0 7 V-7 M-5 -2L0 2L5 -2 M-5 2L0 6L5 2 M-4 -6L0 -2L4 -6',ink,1.6)
     text('WHEAT',0,15,6,24,ink,600,'center')
     for(const [j,k] of (i===9?['EGG','MILK']:['MILK','EGG']).entries()){
       g.translate(26,0)
       line(k==='EGG'?'M0 -8 C-12 9 12 9 0 -8Z':'M-4 -6H2L5 -3V5H-4Z M2 -4V5',ink,1.4)
       text(k,0,15,6,24,ink,600,'center')
     }
     g.restore()
   }
   if(i>=13)text('ALLERGEN',13,151,8,47,ink,500)
   text('（税込）',165,153,8,39,ink,500,'right')
   text('¥'+(i>=13?p.replace(',',''):p),234,154,20,68,ink,500,'right')
 })
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=4;fixedPrint(map)
 return map
}

// 1回の描画で傾斜した札とカウンターに寝かせたメニューも貼り分ける。
export function printed(root,light){
 const position=[],uv=[],index=[],tone=[],paper=wrap(null)
 function page(k,x,y,z,w,h,pitch=0,yaw=0,exposure=1){
   const [l,t,a,b]=sections[k],base=position.length/3
   const q=new T.Euler(pitch,yaw,0,'YXZ')
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
     const p=new T.Vector3((u-.5)*w,(.5-v)*h,0).applyEuler(q)
     position.push(x+p.x,y+p.y,z+p.z)
     uv.push((l+1+u*(a-2))/2048,1-(t+1+v*(b-2))/2048)
     tone.push(exposure,exposure,exposure)
   }
   index.push(base,base+3,base+2,base,base+2,base+1)
 }
 function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setAttribute('color',new T.Float32BufferAttribute(tone,3))
   geo.setIndex(index)
   const mat=new T.ShaderMaterial({
     uniforms:{...light.uniforms,paper},vertexColors:true,vertexShader:vert,fragmentShader:varying+air+`
       uniform sampler2D paper;
       uniform float captureFloor;
       void main(){
         if(P.y<captureFloor)discard;
         vec3 px=texture2D(paper,U).rgb;
         vec3 warmth=mix(vec3(1.),vec3(1.,.93,.810),night);
         vec3 color=px*warmth*col*mix(.965,.87,night);
         gl_FragColor=vec4(haze(color,P),1.);
       }`})
   const m=new T.Mesh(geo,mat)
   m.name='パンと菓子の値札・メニュー・待ち列の案内'
   m.onBeforeRender=()=>{if(!paper.value)paper.value=layout()}
   root.add(m)
 }
 function release(){
   if(paper.value){paper.value.dispose();paper.value=null}
 }
 return {page,finish,release}
}
