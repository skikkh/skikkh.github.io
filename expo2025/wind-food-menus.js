// 風の広場、額に入った縦の献立。印刷の版が読める料理だけを別々の行にする。
// 5月25日更新の7面と実写、公式VR Kaze-73、74の枚数・順序・割引札を区別。
import {artist,windFoodPanes,windFoodSheet} from './wind-food-print.js'

const red='#aa1822',navy='#172945',gold='#fac42c',paper='#fffbeb',ink='#1e1918'
const row=(names,prices)=>names.split('|').map((s,i)=>[s,prices[i]])
const beef=row('牛丼|ねぎ玉牛丼|キムチ牛丼|チーズ牛丼|わさび山かけ牛丼|高菜明太マヨ牛丼|黒毛和牛 牛カレー|カレー|肉2倍 黒毛和牛 牛カレー|温玉カレー|温玉牛カレー|とんかつカレー|ほうれん草カレー|ソーセージカレー|とろ〜りチーズカレー|チーズ牛カレー|チーズほうれん草カレー|チーズ温玉カレー|チーズソーセージカレー',
 [800,1000,1000,1000,1000,1000,1090,800,1290,910,1200,1100,890,1090,990,1280,1080,1100,1280])
const sides=row('玉子|温玉|味噌汁|おしんこ|キムチ|海苔|サラダ|ソーセージ|炙り焼さば|焼鮭|マヨネーズ|わさび',
 [170,170,200,250,270,60,300,300,440,440,50,50])
const set=row('牛皿定食|牛＆焼き鮭定食|牛＆焼き鯖定食|味噌汁・サラダ・おしんこ|味噌汁・温玉・おしんこ|お子様カレーセット|お子様牛丼セット',[900,1100,1100,450,400,780,780])
const udon=row('ぶっかけうどん|冷やしかけうどん|おろしぶっかけ|きつねぶっかけ|鶏玉ぶっかけ|鶏天ぶっかけ|冷やしカレーうどん|かき揚げぶっかけ|明太ぶっかけ|海老天ぶっかけ|黒毛和牛肉玉ぶっかけ|穴子ぶっかけ|かけうどん|わかめうどん|きつねうどん|鶏うどん|鶏天うどん|カレーうどん|かき揚げうどん|かすうどん|黒毛和牛肉うどん|海老天ぷらうどん|たぬきうどん|万博スペシャルうどん',
 [1000,1000,1150,1200,1300,1370,1400,1500,1570,1600,1600,1670,1000,1170,1200,1300,1370,1400,1500,1570,1570,1600,1670,2020])
const ramen=row('中華そば|中華そば チャーシュー丼セット|豚骨ラーメン|豚骨ラーメン チャーシュー丼セット|チャーシュー麺|チャーシュー麺 チャーシュー丼セット|チャーシュー丼から明太子丼に変更|冷やし担々麺|冷やし中華|濃厚つけ麺|大盛り|ハンバーグ定食|おろしハンバーグ定食|ハンバーグ ヒレカツ定食|ハンバーグ クリームコロッケ定食|ハンバーグ唐揚げ定食|淡路牛ボロネーゼ|淡路牛ボロネーゼ＆カツ|明太子クリームパスタ|淡路牛ボロネーゼ＆ヒレカツ|淡路牛ボロネーゼ＆ハンバーグ|淡路牛ボロネーゼ＆クリームコロッケ|淡路牛クリームボロネーゼ',
 [1100,1580,1180,1660,1380,1860,'100円引き',1380,1000,1380,'+250',1580,1480,1680,1480,1480,980,1780,1480,1780,1680,1480,1380])
const yokozuna=row('和牛肉吸い定食|お好み焼き（豚玉）|新世界焼きそば|唐揚げ定食|ヒレかつ唐揚げ定食|ヒレかつクリームコロッケ定食|ヒレかつ定食|ざるそば|大盛り|天ざるそば|大盛り|和牛肉そば|和牛肉そば|和牛肉カレーそば|韓国冷麺|梅しそ冷麺|ビーフカレー|唐揚げカレー|クリームコロッケカレー|ハンバーグカレー|ヒレかつカレー',
 [1280,980,1050,980,1480,1480,1680,980,'+250',1380,'+250',1250,1250,1250,1150,1150,880,1180,1180,1280,1480])
const crepe=row('ホイップクリーム|チョコホイップ|キャラメルホイップ|カスタードホイップ|プラリネキャラメル|マンゴークリームチーズ|チョコバナナ|りんご＆キャラメルカスタード|ピーチ＆ピーチ|いちごカスタード|いちごチョコバナナ|いちごピスタチオ|ダブルストロベリー|大阪ミックスジュース|万博ソフト|バニラ＆大阪ミックスジュース|バニラ＆ベリー|大阪ミックスジュース|ベリー|ブルーハワイ|バニラ|スタンダード|カレーキャベツ|フィッシュフライ|クワトロチーズ|明太マヨ|クワトロチーズカレー|スパイシーサルサ',
 [650,750,750,850,900,950,980,980,1000,1000,1100,1300,1300,1450,700,700,660,720,680,660,650,700,800,850,900,900,1000,1000])
const omelet=row('スタンダードオムライス|チーズオムライス|ハンバーグオムライス|エビフライオムライス|カニクリームコロッケオムライス|チーズハンバーグオムライス|マルゲリータ|大阪スパイスカレーピッツァ|ジャーマンポテトピッツァ|照焼チキンピッツァ|フライドポテト',[1000,1150,1300,1400,1400,1450,980,880,880,880,500])
const snacks='たこ焼き|お好み焼き|やきそば|唐揚げ|フランクフルト|アメリカンドッグ|チーズドッグ|メンチカツ|カレーパン|ハッシュドポテト|フライドポテト|天ぷら各種|小エビ唐揚げ|ゲソ唐揚げ'.split('|').map(s=>[s,null])
const fish=row('ネギトロ丼|海鮮丼|サーモン親子丼|うに丼|うにいくら丼|マグロ■丼|天丼|天ぷら定食|お造り定食|大漁御膳|ごはん大盛り',[980,2080,2580,2880,3080,2380,1480,1580,1680,2080,'+150'])

const cream='#fff9dd'
const menuRows=[beef,udon,ramen,yokozuna,crepe,omelet,fish,snacks]
const part=(a,b)=>Array.from({length:b-a+1},(_,k)=>k+a)
function paint(c,id){
 const {text,grad,oval,box,tile,shape,line}=artist(c)
 const entries=menuRows[id],kind=['curry','udon','ramen','cutlet','crepe','egg','rice','snack'][id]
 const amount=p=>p==null?'':typeof p==='string'&&!p.startsWith('+')?p:p.toLocaleString('ja-JP')+'円'
 const title=(s,x,y,w,h,col=ink)=>text(s,x,y,w,h,col,900)
 function ellipse(x,y,w,h,col,a=0){oval(x,y,w,h,col,a)}
 function sprigs(x,y,w,h,n,col,size=1){
  for(let j=0;j<n;j++){
    const a=j*2.39996,r=Math.sqrt((j+.5)/n)
    ellipse(x+Math.sin(a)*r*w,y+Math.cos(a)*r*h,(1+j%3)*size,(.83+j%2)*size,col[j%col.length],a*1.77)
  }
 }
 function chips(x,y,w,h,col){
   ellipse(x+2,y+3,w,h,'#69381a')
   ellipse(x,y,w,h,col);sprigs(x,y,w*.92,h*.87,44,['#f7c688','#ae421b','#ca872a','#feb94d'],.79)
 }
 function cook(tag,n,x,y,w,h){
   c.save();c.translate(x+w/2,y+h/2);c.scale(w/216,h/146)
   const greens=['#457329','#726e19','#849637','#2c421a'],fruit=['#bb261a','#d56f22','#f8cd34','#f46b29','#d02127']
   const rice=['#fff4d2','#faf3de','#d6b58b'],soup=['#ab582a','#dbab5a','#b56b28','#d7bb96'][n%4]
   ellipse(2,13,96,59,'#301e1550')
   if(tag==='soft'){
     shape('#d58d42','M-39,1H36L0,72Z')
     const first=['#c51e37','#ffe8a2','#f2efe1','#fbdc6f','#d82238','#2f9fcd','#f6eecb'][n-15]
     for(let j=0;j<7;j++){
       const a=n===15?'#2e92c8':n===16?'#fff7ec':n===17?'#be2341':first
       ellipse(0,6-10*j,42-4.2*j,15,grad(-15,-10*j,46,15,'#e9cdac',j%2?first:a,j%2?first:a),-.28)
     }
   }else if(tag==='crepe'){
     shape('#b5662c','M-100,-29L65,-64L99,-32L52,68Z')
     shape(grad(-72,-52,99,119,'#ecb259','#ffd28c','#d48839'),'M-95,-30L71,-62L95,-32L55,59Z')
     for(let j=0;j<10;j++){
       const u=-26+Math.sin(j*1.84)*35+2*j,v=-24+Math.cos(j*1.84)*28
       ellipse(u,v,16,15,cream)
       if(n>3&&n!==14)ellipse(u-6,v-3,11,12,n<8?'#eab54e':n===8||n===9?'#e69c39':n===12?'#477b2b':'#d12d28',j)
     }
     if([2,3,7,8,11].includes(n))for(let j=0;j<6;j++)line([3,8].includes(n)?'#b7752d':'#4c291b',3,'M'+(-63+j*16)+',-47l28,62')
     if(n===14)sprigs(-9,-8,64,36,27,fruit,5)
   }else if(tag==='hotdog'){
     ellipse(0,0,96,48,'#c88439',-.31)
     ellipse(-3,-13,90,30,n===24?'#ba682b':'#a84424',-.32)
     for(let j=0;j<11;j++)line(n%2?'#fff5d7':gold,4,'M'+(-75+j*13)+','+(-7+j*-4)+'l20,33')
     sprigs(25,-48,18,13,26,greens)
   }else if(tag==='pizza'){
     ellipse(0,0,103,66,'#a56028')
     ellipse(0,-2,96,59,'#e6ad56')
     sprigs(0,-4,89,50,266,['#e8a346','#a6371d','#f3cd6f','#fff2c6'],1.92)
     for(let i=0;i<7;i++)ellipse(60*Math.sin(i),38*Math.cos(i),13,9,n===7?'#e6ecc7':'#b24b24',i*1.7)
     sprigs(0,-8,83,46,45,greens,1.52)
   }else if(tag==='udon'||tag==='ramen'||tag==='rice'||tag==='beef'){
     ellipse(0,1,94,70,n%4?'#ece2cf':'#2c2420')
     ellipse(0,1,86,62,tag==='ramen'||tag==='udon'?soup:'#fff5d2')
     if(tag==='udon'||tag==='ramen'){
       for(let j=0;j<12;j++){
         const a=-48+j*9
         line(j%3?'#ffe9ab':'#fff7e0',tag==='udon'?5:3,'M'+a+',-37q-42,15 -3,71')
       }
       sprigs(15,-35,35,14,60,greens,1.6)
       if(tag==='ramen'){
         for(let j=0;j<2+(n%3);j++){
           ellipse(-49+j*17,12-j*9,28,17,'#a85934',.27);ellipse(-49+j*17,12-j*9,22,14,'#e3ab7d',.27)
         }
         ellipse(41,-14,20,18,'#fff0c8');ellipse(42,-14,10,11,'#e48824')
       }else if([4,15].includes(n))chips(-8,7,48,30,'#cd8331')
       else if([5,6,10,12,16,17,22,23,24].includes(n)){
         for(let j=0;j<2;j++){
           c.save();c.translate(16+j*26,2);c.rotate(.58)
           chips(0,4,12,60,'#edb448');shape('#d6612d','M-5,-49L-5,-74L2,-68L9,-73L7,-51Z');c.restore()
         }
       }else if([7,8,11,18,19,20,21].includes(n))sprigs(2,0,57,35,113,['#81401f','#b36c2e','#9f4b26'],3)
     }else if(tag==='rice'){
       for(let j=0;j<10;j++){
         const t=j*Math.PI/5
         ellipse(Math.cos(t)*46,Math.sin(t)*31,27,13,n===1?'#d98378':['#f8b092','#d6794d','#b43224','#ded491'][j%4],t)
       }
       sprigs(0,0,22,13,48,n===3?fruit:greens,1.6)
     }else{
       sprigs(0,0,71,49,157,['#dba467','#b67846','#774223','#845531','#d0a26e'],2.68)
       if(n===2||n===4){ellipse(1,7,36,22,'#fae379');ellipse(6,-1,12,12,'#f4ae31')}
       else if(n===3)sprigs(0,-6,42,27,95,['#b32a21','#d75c31'],2.17)
       else if(n>4)sprigs(0,-2,55,31,92,n===5?rice:greens,2.71)
     }
   }else{
     ellipse(0,0,104,66,tag==='egg'?'#201e1a':'#fcf0cd',-.16)
     if(tag==='curry'){
       ellipse(-20,6,74,46,grad(-12,-31,14,64,'#71371a','#a85025','#7c3d13'),-.17)
       sprigs(51,-7,39,31,116,rice,1.74)
       if([7,9,11,16].includes(n))sprigs(-14,4,45,32,77,['#d7893b','#6b2c0e','#c7773c'],2.5)
       if([10,11,18].includes(n)){ellipse(3,-10,24,17,whiteGold);ellipse(0,-11,12,10,'#f1ae54')}
       if([12,14,19].includes(n))for(let j=0;j<2;j++)chips(-8+j*27,-11,11,31,'#a24f2c')
       if([15,16,17,18,19].includes(n))ellipse(-12,-16,44,24,'#ffda72')
     }else if(tag==='egg'){
       ellipse(-9,5,71,39,'#f5b83d',-.13);ellipse(-6,1,29,36,'#c53718',-.24)
       if(n>2)chips(31,-15,37,19,n%2?'#8b3920':'#c67325')
     }else if(tag==='noodle'){
       ellipse(-5,-8,70,40,'#ce7938');sprigs(-3,-5,59,39,128,['#ffb040','#d08b35','#90371d'],2.2)
       sprigs(10,-19,30,13,35,greens,1.56)
     }else if(tag==='fries'){
       for(let j=0;j<24;j++)line(j%2?'#da9334':'#f9cc5e',7,'M'+(-65+j*5)+',36l'+Math.sin(j)*37+',-84')
     }else{
       for(let j=0;j<3;j++)chips(-47+j*43,9-j%2*31,31,23,n%2?'#c35e27':'#a74524')
       sprigs(31,-33,33,18,56,greens,1.37)
     }
   }
   c.restore()
 }
 const whiteGold='#fff1cc'
 function cells(array,indices,x,y,w,h,cols,style){
   const {bg,fg=ink,tag=kind,pr=red,badge=red,r=0}=style
   const cw=w/cols,ch=h/Math.ceil(indices.length/cols)
   indices.forEach((n,k)=>{
     const pair=array[n-1]
     if(!pair)return
     const [s,v]=pair,price=amount(v)
     const l=x+k%cols*cw,t=y+Math.floor(k/cols)*ch
     tile(l,t,cw,ch,()=>{
       const color=Array.isArray(bg)?bg[k%bg.length]:bg
       const painter=typeof tag==='function'?tag(n):tag
       box(2,2,cw-4,ch-4,color)
       cook(painter,n,7,4,cw-14,ch*(price?.61:.72))
       if(badge){
         const a=Math.min(cw*.115,ch*.105,17)
         oval(a+5,a+5,a,a,badge)
         text(''+(n+r),5+a*.33,5+a*.37,a*1.32,a*1.22,paper)
       }
       if(price){
         const hy=Math.min(19,ch*.146)
         text(s,7,ch*.645,cw-14,hy,fg)
         text(price,cw*.45,ch*.806,cw*.503,Math.min(20,ch*.17),pr,900)
       }else text(s,7,ch*.755,cw-14,Math.min(24,ch*.158),fg,900)
     })
   })
 }
 function bar(y,h,s,x=8,w=704,bg=ink,fg=paper){
   box(x,y,w,h,bg)
   title(s,x+w*.16,y+h*.11,w*.68,h*.76,fg)
 }
 function lead(i,x,y,w,h,tag,titleColor=paper){
   const [s,p]=entries[i-1]
   cook(tag,i,x+w*.15,y+h*.015,w*.79,h*.773)
   title(s,x+10,y+h*.78,w*.62,h*.181,titleColor)
   text(amount(p),x+w*.668,y+h*.796,w*.30,h*.167,titleColor===paper?gold:red,900)
 }
 function gradientPanel(a,b){
   box(0,0,720,1080,grad(0,0,300,1080,a,b))
 }
 function plates(){
   box(0,0,720,1080,'#d5ccc0')
   for(let x=13;x<720;x+=91)line('#efd7b957',2,'M'+x+',1v1078')
 }
 if(id===0){
   gradientPanel('#27221a','#110f11')
   box(0,0,257,534,'#f0ddae')
   title('定食＆',179,17,69,53,ink)
   title('セット',180,72,68,43,ink)
   cells(set,[1],3,4,169,141,1,{bg:'#f7e2aa',r:31})
   cells(set,[2,3,4,5],3,149,251,235,2,{bg:'#f4deb0',r:31})
   cells(set,[6,7],3,386,251,143,2,{bg:red,fg:paper,pr:paper,r:31})
   title('牛丼',583,17,117,64,paper)
   cook('beef',1,353,5,250,146)
   title('黒毛和牛',271,34,85,19,paper)
   text('Beef bowl',589,91,104,18,paper)
   cells(entries,part(1,6),257,151,463,293,3,{bg:'#312920',fg:paper,pr:gold,tag:'beef'})
   title('一品',164,540,78,53,paper)
   text('Side menu',166,596,75,14,paper)
   cells(sides,part(1,4),8,537,150,216,2,{bg:'#211d1b',fg:paper,pr:gold,tag:'cutlet',r:19})
   cells(sides,part(5,8),6,756,246,170,3,{bg:'#201b1c',fg:paper,pr:gold,tag:'cutlet',r:19})
   cells(sides,[11,12],86,842,166,84,2,{bg:'#201b1c',fg:paper,pr:gold,tag:'cutlet',r:19})
   cells(sides,[9,10],82,929,168,142,1,{bg:'#211b19',fg:paper,pr:gold,tag:'cutlet',r:19})
   title('名物',11,944,64,97,'#c29754')
   title('カレー',616,454,91,41,paper)
   text('Curry',621,504,74,17,paper)
   lead(7,266,449,352,144,'curry')
   cells(entries,part(8,19),258,601,457,473,3,{bg:'#2b241c',fg:paper,pr:gold})
 }
 if(id===1){
   gradientPanel(navy,'#15253f')
   box(360,0,360,1080,'#921c1d')
   bar(2,54,'全てのうどんに かやくご飯 or 白ご飯付き',2,606,paper,red)
   box(611,2,108,54,red)
   text('うどん単品',621,5,88,21,gold)
   text('50円引き',620,28,90,22,gold)
   for(const i of [0,1]){
     const x=i*360,fg=i?'#760f14':navy
     box(x,60,360,198,grad(x,60,325,159,i?'#d15230':'#2b85ad',paper))
     cook('udon',i?13:1,x+67,78,249,187)
     text(i?'かけうどん':'ぶっかけうどん',x+20,267,205,34,paper)
     title('¥1,000',x+242,264,106,31,gold)
     title(i?'温':'冷',x+18,312,88,74,paper)
     text(i?'HOT':'COLD',x+25,394,73,18,i?'#ed926f':'#79b4da')
     const opt={bg:fg,fg:paper,pr:gold,badge:i?red:navy}
     cells(entries,[2+12*i,3+12*i],x+120,303,240,187,2,opt)
     cells(entries,part(4+i*12,12+i*12),x+2,492,356,582,3,opt)
   }
 }
 if(id===2){
   plates()
   bar(18,36,'麺',9,79)
   text('Noodles',11,60,78,15,ink)
   for(let i=0;i<3;i++){
     const top=6+i*196
     if(!(i%2))box(94,top,392,190,'#ebd8ae')
     cook('ramen',i*2+1,90,top+3,239,132)
     cook('beef',2,302,top+43,143,89)
     for(let j=0;j<2;j++){
       const k=i*2+j
       title(entries[k][0],100,top+135+j*27,237,20)
       title(amount(entries[k][1]),359,top+135+j*27,104,21,red)
     }
   }
   cells(entries,[8,9,10],492,4,227,576,1,{bg:'#e9c997',tag:'udon',badge:ink})
   bar(585,40,'チャーシュー丼から明太子丼に変更 100円引き',97,391,paper,red)
   bar(585,40,'大盛り +250円',501,216,paper,ink)
   bar(638,36,'定食',4,92)
   cells(entries,part(12,16),97,628,622,189,5,{bg:'#f6e3c8',tag:'cutlet',badge:ink})
   bar(825,36,'パスタ',7,160)
   cells(entries,part(17,23),6,868,709,209,7,{bg:'#f0dbb5',tag:'noodle',badge:ink})
 }
 if(id===3){
   gradientPanel('#432427','#421916')
   title('横綱メニュー',123,15,455,64,paper)
   text('YOKOZUNA MENU',195,82,310,19,paper)
   bar(105,36,'大阪名物   Famous dishes from OSAKA',12,696,red)
   cells(entries,[1,2,3],12,141,696,219,3,{bg:'#ae2425',fg:paper,pr:gold,tag:n=>n===1?'udon':n===3?'noodle':'cutlet'})
   bar(363,34,'定食   Set meal',12,696,'#321e32')
   cells(entries,part(4,7),12,398,696,179,4,{bg:'#452538',fg:paper,pr:gold})
   bar(582,34,'麺とご飯',12,468,'#933c25')
   cells(entries,[8,10],12,617,468,138,2,{bg:'#642819',fg:paper,pr:gold,tag:'udon'})
   for(const [j,i] of [9,11].entries()){
     const x=179+234*j
     box(x,618,64,58,gold)
     text(''+i,x+1,621,17,18)
     text('大盛り',x+19,621,41,17)
     text('+250円',x+4,648,57,22,red,900)
   }
   cells(entries,[12,13,14],12,756,468,129,3,{bg:'#622818',fg:paper,pr:gold,tag:'udon'})
   for(const [x,mode] of [[24,'温'],[180,'冷']]){
     box(x,760,31,29,mode==='温'?red:'#2458a1');text(mode,x+3,762,25,24,paper,900)
   }
   cells(entries,[15,16],12,887,468,129,2,{bg:'#612917',fg:paper,pr:gold,tag:'udon'})
   bar(582,34,'カレーライス',485,221,'#8a3e1b')
   cells(entries,part(17,21),485,617,221,399,1,{bg:'#a85626',fg:paper,pr:gold,tag:'curry'})
   bar(1023,53,'日本一の串かつ 横綱',0,720,red)
 }
 if(id===4){
   gradientPanel('#dbe8d2','#c4dca6')
   box(13,13,694,1051,'#e4ecd2')
   for(let j=0;j<40;j++){
     const x=j<20?j*11:720-(j-20)*11
     ellipse(x,14+19*Math.sin(j),11,5,j%5?'#6e924b':'#b5342a',j)
   }
   title('CREPE',231,31,222,53)
   text('クレープ',466,42,117,21)
   cells(entries,part(1,10),24,101,672,326,5,{bg:'#ffefe2',badge:'#c84463'})
   cells(entries,[11,12,13],24,430,402,165,3,{bg:'#ffefe2',badge:'#c84463'})
   cells(entries,[14],427,430,269,165,1,{bg:'#ffefe2',badge:'#c84463'})
   bar(609,39,'SOFT SERVE ICE CREAM',24,321,paper,ink)
   cells(entries,[15],24,651,127,401,1,{bg:'#9cd8ea',badge:navy,tag:'soft'})
   text('EXPO COLOR',31,877,112,24,red,900,paper,2)
   cells(entries,part(16,21),152,651,194,401,2,{bg:'#b6dbe9',badge:navy,tag:'soft'})
   bar(609,39,'ORIGINAL HOT DOG',351,345,paper,ink)
   cells(entries,part(22,27),351,650,345,266,3,{bg:'#f9d394',tag:'hotdog'})
   cells(entries,[28],351,919,112,133,1,{bg:'#e9ad61',tag:'hotdog'})
   box(465,919,230,133,'#ba642a')
   text('SET  +500円',476,931,199,41,cream)
   text('SET SOFT DRINK MENU',485,991,185,18,ink)
 }
 if(id===5){
   gradientPanel('#e19c50','#ffce70')
   title('OMELET RICE',29,22,298,53,ink)
   text('オムライス',80,83,172,20)
   cook('egg',1,303,4,398,205)
   title('スタンダードオムライス',42,174,424,42,paper)
   title('¥1,000',512,168,173,42,paper)
   cells(entries,[2,3],13,228,694,181,2,{bg:'#f8e2c2'})
   cells(entries,[4,5,6],13,412,694,151,3,{bg:'#f9e5bd'})
   box(6,564,708,505,'#f8f3e6')
   title('CRAFT PIZZA',28,584,274,41)
   text('お好みのピッツァ＋フライドポテトM＋ソフトドリンク',316,582,374,19)
   cells(entries,part(7,10),16,637,686,175,4,{bg:'#242321',fg:paper,pr:gold,badge:'#46743c',tag:'pizza'})
   for(let j=0;j<4;j++)text(j?'¥1,380':'¥1,480',118+j*171,820,62,21,red)
   title('SIDE MENU',31,854,169,23)
   cook('fries',11,34,892,149,102)
   text('フライドポテト',192,862,161,24)
   for(const [j,s]of ['S size   ¥500','M size  ¥750','L size   ¥950'].entries())text(s,208,904+j*25,126,21,red)
   box(375,867,313,107,'#242428')
   text('French fries Choose topping',401,877,264,18,paper)
   bar(1001,30,'SET SOFT DRINK',28,236,paper,ink)
   text('CRAFTSMAN UMAMI',214,1031,295,23)
 }
 if(id===6){
   gradientPanel('#2e4675','#0e1425')
   line(cream,3,'M45,39Q9,39 9,76V185Q9,221 45,221Q81,221 81,185V75Q81,39 45,39Z')
   title('海',21,67,46,52,cream)
   title('鮮',21,124,46,52,cream)
   oval(202,114,96,96,'#ede2d9')
   title('丼',83,33,238,192,'#c6171c')
   title('メニュー',301,102,259,84,paper)
   text('Seafood rice bowl menu ／ 海鮮盖饭菜单 ／ 해산물 덮밥 메뉴',332,57,368,19,paper)
   title('魚',593,111,78,75,gold)
   for(const [x,s]of [[681,'黒門市場'],[564,'新鮮魚介']]){
     for(const [j,z]of [...s].entries())text(z,x,110+20*j,19,19,gold)
   }
   text('新鮮な海の幸を惜しげもなく使用した海鮮丼メニューです。是非この機会にご賞味ください。',304,203,390,15,cream)
   for(const i of [0,1]){
     const x=458+125*i
     shape('#e0ad7f','M'+x+',245h116v102q-58,48 -116,0Z')
     title(i?'ごはん大盛り':'全ての丼ぶり',x+9,251,98,14)
     title(i?'+150円':'みそ汁付き',x+8,270,102,21,red)
     text(i?'Extra large serving of rice':'All bowls come with miso soup',x+10,296,95,9)
     oval(x+58,335,41,27,i?'#517390':'#5e1716')
     oval(x+58,328,40,24,i?paper:'#edc58f')
     sprigs(x+57,325,32,18,34,i?['#f8e8cb','#fffbec']:['#466527','#fff9cb'],1.65)
   }
   function seafoodNumber(n,x,y,col='#a82221'){
     box(x,y,26,25,col);text(''+n,x+3,y+2,20,21,paper,900)
   }
   function seafoodCell(n,x,y,w,h){
     tile(x,y,w,h,()=>{
       const [s,p]=entries[n-1],bw=n===1?.69:n===6?.59:n>7?.59:.56
       const nameHeight=n===1?33:n<8?17:22,top=h-nameHeight-20
       const m=w*bw-9,journal=n===1||n===2||n===6
       if(n>7){
         box(2,4,w-5,top-7,'#cc915e')
         oval(47,30,42,23,paper);oval(122,33,29,28,'#38291b')
         oval(123,29,24,22,'#b8773e');oval(188,43,37,31,paper)
         cook(n===8?'cutlet':'rice',n,12,22,w*.59,top-26)
         box(w*.67,top*.50,w*.29,top*.47,paper)
         oval(w*.81,top*.74,w*.11,top*.15,'#633819')
       }else{
         cook(n===7?'udon':'rice',n,4,4,w-9,top-5)
       }
       seafoodNumber(n,5,5)
       if(journal){
         c.save();c.translate(w-26,13);c.rotate(.13)
         const a=n===1?23:11
         box(-3,-3,a+6,a*6+9,gold)
         for(const [i,z] of [...'本まぐろ使用'].entries())text(z,0,i*a,a,a)
         c.restore()
       }
       if(n===6){
         title('マグロ',5,top,m*.56,nameHeight,cream)
         box(6+m*.56,top-1,m*.31,nameHeight+3,'#100e0e')
         title('丼',6+m*.87,top,m*.15,nameHeight,cream)
       }else title(s,5,top,m,nameHeight,cream)
       title(p.toLocaleString('ja-JP'),w*bw,top,w*(1-bw)-3,nameHeight,'#de463b')
       text('（税込'+Math.round(p*1.1).toLocaleString('ja-JP')+'）',w*bw,top+nameHeight+3,w*(1-bw)-4,11,paper)
     })
   }
   seafoodCell(1,15,248,331,284)
   seafoodCell(2,348,375,171,157)
   seafoodCell(3,521,375,171,157)
   seafoodNumber(11,676,241,'#d1a435')
   for(let j=0;j<4;j++)seafoodCell(j+4,13+174*j,531,172,155)
   bar(689,43,'新鮮！海の幸豊富な海鮮定食',12,684,navy)
   for(let j=0;j<3;j++)seafoodCell(j+8,13+231*j,733,228,169)
   box(14,912,686,11,'#171718');box(17,926,686,147,'#f5ede1')
   text('お食事と',28,937,86,21)
   text('ごいっしょに',28,960,111,19)
   text('ご注文のお客様',28,982,124,20)
   text('Customers ordering with a meal',28,1007,154,11)
   text('おトク',206,935,169,49,'#edce3a',900,ink,6)
   text('¥140',46,1021,121,41,red,900)
   text('¥154',205,1021,103,41,red,900)
   shape('#b61719','M349 968L572 982L543 1072H367Z')
   oval(462,975,112,39,'#482112',.07)
   sprigs(467,968,103,26,62,['#f4bd68','#6d3412','#341403','#f4dfbe'],7)
   text('ORIGINAL TASTE',389,1012,122,17,paper)
   oval(546,1042,42,29,paper)
   text('¥300',521,1021,52,21,ink)
   text('¥330',523,1044,51,18,ink)
   for(const [j,col]of ['#be1816','#256f9d','#f2ecd9','#c5231b','#234966','#e9a626','#732c18','#317354'].entries()){
     box(599+j%2*48,934+31*Math.floor(j/2),43,27,col)
   }
 }
 if(id===7){
   gradientPanel('#1680b3','#f5bd24')
   ellipse(135,75,113,53,gold)
   text('パビリオン',67,39,134,22)
   text('巡りのお供に',53,65,165,23)
   title('ピッタリ!!',54,88,152,28,red)
   title('フードメニュー',239,29,464,99,red)
   cells(entries,[1,2],27,159,666,286,2,{bg:'#f8dda9',badge:null})
   cells(entries,part(3,14),27,451,666,487,4,{bg:'#fff3cb',badge:null,tag:n=>n===11?'fries':n===6?'hotdog':'snack'})
   text('400',65,934,377,137,red,900,paper,9)
   text('円〜',455,988,121,67,ink,900)
   text('（税込）',448,952,111,37,ink)
 }
}

// 上に重ねて取り付けられた割引札。右側の小さなシールは該当する面だけ。
function offer(c,id){
 const {box,text,oval,tile,line,grad,shape}=artist(c)
 c.save();c.translate(62,18);c.scale(.934,.975)
 box(0,0,720,212,paper)
 box(0,0,390,106,gold)
 oval(49,47,24,24,red)
 for(let k=0;k<8;k++){
   const a=k*Math.PI/4
   line(red,4,'M'+(49+32*Math.cos(a))+','+(47+32*Math.sin(a))+'l'+(11*Math.cos(a))+','+(11*Math.sin(a)))
 }
 text('パビリオン周るなら早めの食事が◎',67,7,305,16,red)
 text('朝割',41,26,200,74,navy,900,paper,3.4)
 oval(310,62,40,40,paper)
 text('10:00',286,31,46,16,navy)
 text('〜',302,52,13,12,navy)
 text('11:30',286,69,46,17,navy)
 box(0,106,390,106,red)
 text('学割',33,108,177,94,paper,900)
 for(const [j,s]of ['中学生','高校生','大学生'].entries()){
   box(224,115+j*31,88,27,paper)
   text(s,236,117+j*31,67,23,red)
 }
 oval(404,106,82,108,paper)
 text('20',350,5,256,126,red,900)
 text('%',605,60,86,66,red,900)
 text('OFF!!',365,130,319,75,red,900)
 c.restore()
 if(id!==7){
   c.save()
   c.translate(714,id===3?1176:id===1?207:202);c.rotate(id===3?.58:.22)
   if(id===1)c.scale(.73,.73)
   oval(0,0,106,106,grad(12,-98,-10,195,paper,gold))
   text('キンキンに',-56,-97,96,19,navy)
   text('冷えた',-43,-76,76,20,navy)
   text('生ビール',-92,-56,185,39,ink,900)
   box(-99,-15,99,22,red)
   text('フードご注文で',-97,-12,95,17,paper)
   text('あります!!!',8,-16,85,22,red)
   text('ハイボール',-86,9,83,15,navy)
   text('・サワー',-80,28,71,16,navy)
   text('380円',1,9,84,41,red,900)
   text('ソフトドリンク',-61,56,60,16,navy)
   text('140円',5,55,53,22,red,900)
   c.restore()
 }
 if(id===0){
   c.save();c.translate(97,241);c.rotate(-.185)
   oval(0,0,87,76,ink)
   text('カレー',-64,-57,126,37,paper,900)
   text('800円',-68,3,137,42,'#edbc62',900)
   c.restore()
 }
 if(id===1){
   c.save();c.translate(92,223);c.rotate(.35)
   oval(0,0,91,131,'#fdd844')
   text('うどん',-60,-94,123,45,ink,900)
   text('Cold udon',-51,-45,103,17)
   text('TAKE',-66,-22,132,42,'#772924',900)
   text('OUT',-55,20,110,40,'#782520',900)
   text('できます!!',-48,68,107,21)
   c.restore()
 }
 if(id===2){
   c.save();c.translate(117,169);c.rotate(-.26)
   box(-102,-115,204,272,paper)
   box(-102,-115,204,175,'#af1a2a')
   for(const [j,s] of ['全メニュー','お持ち帰り','できます！'].entries())text(s,-90,-107+j*55,180,44,paper,900)
   box(-80,84,40,52,'#7e201b')
   line('#7e201b',5,'M-73,87q13,-35 27,0')
   shape('#875955','M92,125 88,125 84,128 64,130 54,134 33,135 32,137 22,139 -5,139 -23,142 29,142 34,140 46,140 50,137 56,138 58,136 62,137 62,139 58,142 63,142 63,132 67,134 84,133 90,131 89,130 92,129ZM68,111 67,106 58,106 56,109 45,109 37,112 34,115 31,113 33,112 31,111 26,112 25,114 -9,117 -9,119 -5,119 -3,121 13,119 18,120 32,116 37,117 41,112 46,116 53,116 54,114 52,113 55,111 66,113ZM78,106 80,109 92,108 92,104ZM-23,100 -22,131 -17,130 -18,117 -22,111 -21,103ZM51,96 24,96 19,100 -12,103 -9,107 5,105 13,107 19,105 22,102 29,103 33,101 49,101 51,100ZM92,79 64,79 62,81 38,82 29,85 4,88 -1,87 -7,90 -19,91 -16,93 3,93 20,89 22,90 33,87 42,87 45,85 63,84 64,82 71,84 72,82 78,80Z')
   c.restore()
 }
 if(id===3){
   c.save();c.translate(93,220);c.rotate(-.61)
   box(-102,-33,223,67,red)
   text('全品テイクアウト',-92,-24,202,33,gold)
   text('menu items available for takeout!',-85,10,185,16,paper)
   c.restore()
 }
}
function panel(id,scale){
 const a=document.createElement('canvas')
 a.width=1344*scale;a.height=2048*scale
 const c=a.getContext('2d',{alpha:false})
 c.scale(1.6*scale,1.6*scale)
 const {box,oval,grad,tile}=artist(c)
 box(0,0,840,1280,'#212128')
 const silver=grad(0,0,840,133,'#4b4746','#85827d','#deded1','#908e87','#4e4d50')
 box(35,191,770,1089,silver);box(46,201,748,1069,'#131619')
 tile(60,211,720,1045,()=>{
   c.scale(1,1045/1080);paint(c,id)
 })
 for(const x of [218,618]){
   oval(x,222,14,14,'#343338')
   oval(x,218,13,13,silver)
 }
 offer(c,id)
 return a
}

// 立て札の列。左と右の窓で繰り返すものは同じ画像を使い、近い額だけを上げる。
export function windMenuFrames(meshes,light,frame,venue){
 const panes=windFoodPanes
 const groups=[[17,24],[18,25],[19,26],[20,31],[21,36],[22,37],[23,38]]
 for(const [k,indices] of groups.entries()){
   const sheets=indices.map(j=>{
     const a=panes[j],b=panes[j+1],ctr=(a+b)*.5
     const w=Math.min(b-a-.077,.883)
     return [ctr-w*.5,ctr+w*.5,.149,1.688,1,1,1342,2046,.079]
   })
   windFoodSheet(meshes,light,frame,venue,'風の広場・朝割と献立'+(k+1),1344,2048,
     scale=>panel(k,scale),sheets,true)
 }
}
