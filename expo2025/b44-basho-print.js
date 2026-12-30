// 芭蕉堂の献立・掲示・布・石の肌。印刷面は1枚（2048角、携帯は半分）。
// 文字は会期中の写真で読めたものだけを描く。店内献立＝2025-10-04、持ち帰り献立＝2025-10-09、案内札＝2025-08-14。
// 読めない札・額・小さな説明は、濃淡と形だけに留める。
import {fill,words,shape,dot,curve,jp} from './convenience-kit.js?v=171a'
const ink='#231f1e',pale='#cfdccf',green='#2c6b48',W='#f4f1ea'
let seed=1
const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
const mid=(c,s,x,y,size,max,color=W,weight=500)=>words(c,s,x,y,size,color,{align:'center',weight,max,face:jp})
// アレルギーなどの小さな絵札。絵柄は判別できないので色だけ。
const tag=(c,x,y,s)=>{fill(c,x,y,s,s,'#eec873');fill(c,x+s*.36,y+s*.2,s*.28,s*.6,'#8a4a24')}
// rows: [番号, 高さの比, [[文,大きさ],...], 値段の行（文字か配列）, 絵札の数]
function table(c,x,y,w,h,rows,{rule='#e9ebe6',num=.085,price=.2,back=ink,size=1}={}){
 fill(c,x,y,w,h,back)
 const sum=rows.reduce((s,r)=>s+r[1],0),a=x+w*num,b=x+w*(1-price)
 let t=y
 for(const [no,k,lines,cost,tags=0] of rows){
  const e=h*k/sum,total=lines.reduce((s,l)=>s+l[1]*1.22,0)*size,fit=Math.min(1,(e-3)/total)
  mid(c,no,x+w*num/2,t+e/2+5*size,13*size,w*num-3,W,700)
  let u=t+(e-total*fit)/2
  for(const [s,z]of lines){const q=z*size*fit;mid(c,s,(a+b)/2-(tags?w*.02:0),u+q*1.0,q,b-a-8-(tags?15*size:0));u+=q*1.22}
  for(let i=0;i<tags;i++)tag(c,b-(i+1)*15*size-2,t+e*.5-8*size,14*size)
  const p=[].concat(cost)
  p.forEach((s,i)=>mid(c,s,(b+x+w)/2,t+e/2+(i-(p.length-1)/2)*15*size*Math.min(1,e/(p.length*15*size))+5*size,(p.length>2?11:14)*size,w*price-6))
  t+=e
  if(t<y+h-1)fill(c,x,t-.75,w,1.5,rule)
 }
 for(const v of [a,b])fill(c,v-.75,y,1.5,h,rule)
 c.strokeStyle=rule;c.lineWidth=2.5;c.strokeRect(x,y,w,h)
}
const head=(c,x,y,w,h,color,lines)=>{fill(c,x,y,w,h,color);let u=y;for(const [s,k]of lines){mid(c,s,x+w/2,u+h*k*.83,h*k*.8,w-8,W,700);u+=h*k}}
const yen=n=>'¥ '+String(n).replace(/(\d)(\d{3})$/,'$1,$2')

function store(c,w,h){
 fill(c,0,0,w,h,'#2f7a52');fill(c,7,7,w-14,h-14,pale)
 const g='#2f8a57',one=(s,e,k,p,t)=>[s,k,e,p,t]
 // 1列目：石臼体験とスィーツ
 fill(c,24,22,372,92,'#3a2019');mid(c,'お勧め、石臼体験',210,64,34,290);mid(c,'Recommended: Stone mill experience',210,98,19,280)
 for(const x of [52,368]){c.strokeStyle=W;c.lineWidth=3;c.strokeRect(x-15,50,30,24);c.beginPath();c.ellipse(x,88,22,8,0,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(x-19,60);c.lineTo(x-19,30);c.stroke()}
 table(c,20,122,380,290,[
  one('1',[['本造り 笑来美餅（わらびもち） セット',19],['【抹茶又はコーヒー付 ホット or コールド】',16],['Warabi-Mochi Set',17],['You can grind your own fresh soybean flour',11],['and taste it with Warabi-Mochi',11],['Warabi-Mochi Set with drink (Matcha or Coffee (Hot or cold))',10]],1.12,['セット（飲物付）','Set (with drink)','¥ 2,000','単 品 Single','¥ 1,800','(Drinks not included)']),
  one('2',[['究極 笑来美餅（わらびもち）セット',19],['【抹茶又はコーヒー付 ホット or コールド】',16],['Ultimate Warabi-Mochi Set',17],['The ultimate Warabi-Mochi',11],['With drink (Matcha or Coffee (Hot or cold))',11]],1,['セット（飲物付）','Set (with drink)','¥ 3,800'])
 ],{rule:g,price:.27})
 head(c,100,424,210,58,green,[['ス ィ ー ツ',.5],['Sweets',.5]])
 table(c,20,492,380,290,[
  one('3',[['お や つ セ ッ ト',19],['【抹茶又はコーヒー又は紅茶付（ホットorコールド）】',12],['Japanese Sweets set',18],['with drink (Matcha/Coffee/Tea (Hot or cold))',11],['（みたらし団子/白玉/季節の和菓子）',13],['(Dango/Shiratama/Seasonal Japanese sweets)',11]],1,['¥ 1,800','飲物付','With drink']),
  one('4',[['笑来美（わらび）チョコフォンデュ',19],['【抹茶又はコーヒー又は紅茶付（ホットorコールド）】',12],['Warabi Chocolate Fondue',18],['with drink (Matcha/Coffee/Tea (Hot or cold))',11]],1.1,['¥ 2,500','飲物付','With drink'],1)
 ],{rule:g,price:.25})
 // 2列目
 fill(c,418,20,440,72,'#d6402f');fill(c,423,25,430,62,'#1e1a1a');mid(c,'店内メニュー  In-store menu',638,68,34,410)
 head(c,470,100,220,56,green,[['ス ィ ー ツ',.5],['Sweets',.5]])
 table(c,416,164,330,618,[
  one('5',[['抹 茶 パフェ  Matcha Parfait',16]],.55,yen(1600),1),
  one('6',[['ぜ ん ざ い（栗入） Zenzai',16],['Sweet red-bean soup with mochi',14]],.82,yen(1300)),
  one('7',[['クリーム あんみつ Cream Anmitsu',17],['A fruit cocktail with agar-agar cubes sweet azduki',10],['and ice cream topping',10]],1.75,yen(1600),1),
  one('8',[['笑来美（わらび）しらたま Warabi Shiratama',15],['Cold dumpling and sweet azduki topping',13]],1.2,yen(1500)),
  one('9',[['ところてん (Tokoroten)',17],['Seaweed with Vinegar or brown syrup',11]],1.1,yen(1000)),
  one('10',[['バニラ（きな粉）又は',16],['抹茶アイスクリーム',16],['Vanilla ice cream with Black bean powder',10],['or Green tea ice cream',10]],1.25,yen(800),1),
  one('11',[['みたらし団子（2本入）',16],['Mitarashi dango (2 pieces )',15],['Rice-flour dumpling',14]],1.25,yen(800)),
  one('12',[['芭蕉あられ（飲物付）',16],['Basho baked rice crackers with drink',14],['Delight of this crisp, delicious and unique traditional',10],['Japanese treats brought to you',10]],1.25,yen(1200))
 ],{rule:g})
 // 3列目：酒類とドリンク
 head(c,830,100,176,30,'#dd4a36',[['酒 類 Alcohol',1]])
 const plain={num:.08,price:.2}
 table(c,762,136,300,196,[['1',1,[['生ビール Draft beer',12]],yen(850),1],['2',1,[['ノンアルコールビール Non-alcoholic beer',12]],yen(650)],['3',1,[['ハイボール Highball (Whisky and soda)',12]],yen(750),1],['4',1,[['レモンチュウハイ Lemon Chuhai',12]],yen(750),1],['5',1,[['ウイスキー（シングル）Whisky (single)',12]],yen(800),1],['6',1,[['ウイスキー（ダブル）Whisky (double)',12]],yen(1000),1],['7',1.5,[['おつまみ ナッツ類&スモークチーズ',12],['Snacks Nuts & Smoked Cheese',11]],yen(600),1],['8',1,[['おつまみ ウインナーソーセージ Sausage',12]],yen(750),1]],plain)
 head(c,824,340,170,46,'#39369e',[['ド リ ン ク',.5],['DrInks',.5]])
 table(c,762,392,300,390,[['1','ホット コーヒー  Hot Coffee',800],['2','アイスコーヒー  Iced Coffee',800],['4','紅茶（アイス） Iced Tea',800],['5','アイスグリーンティ Iced Green Tea',900],['6','緑茶（煎茶） Green tea (Sencha)',800],['7','抹茶フロート Matcha Float',1000,1],['8',['冷やしあめ  Hiyashi - Ame','Japanese Ginger Ale'],800],['9',['わらびドリンク Warabi Drink','Iced milk tea with warabi mochi'],950,1],['10','オレンジジュース Orange juice',700],['11','ミックスジュース Fruit mix juice',1000,1],['12','コーラ  Cola',700],['13','ウーロン茶 Oolong tea',700],['14','アップルジュース Apple juice',700],['15','メロンソーダー Melon soda',700]].map(([n,s,p,t])=>[n,Array.isArray(s)?1.45:1,[].concat(s).map(v=>[v,13]),yen(p),t]),plain)
 // 4列目：モーニング、食事、かき氷
 head(c,1130,20,230,60,'#5a2c22',[['モーニングセット',.36],['Morning Set',.32],['提供時間（09：00～11：30）',.32]])
 table(c,1078,88,300,208,[['1',1,[['モーニングセット A',12],['あんバタードック',14],['Morning Set A : Bean jam butter dog',11],['salad, mini warabi-mochi, and drink',11],['(choose from the drink menu)',10]],yen(1800),2],['2',1,[['モーニングセット B',12],['ウインナードック',14],['Morning Set B: Wiener dog,',11],['salad, mini warabi-mochi, and drink',11],['(choose from the drink menu)',10]],yen(1800),2]],{num:.09})
 head(c,1148,304,190,36,'#75341f',[['食 事  Meal',1]])
 table(c,1078,346,300,204,[['1',1,[['カレーライス定食',14],['Curry rice set meal',13],['【サラダ/オニオンスープ/デザート/飲物付】',10],['[Salad/onion soup/dessert/drink included ]',9],['Drink (choose from the drink menu)',9]],yen(2500),1],['2',1,[['冷し中華定食',14],['Cold noodle set meal',13],['【サラダ/オニオンスープ/デザート/飲物付】',10],['[Salad/onion soup/dessert/drink included ]',9],['Drink (choose from the drink menu)',9]],yen(2500),3]],{num:.09,price:.24})
 head(c,1124,558,212,36,'#4a49b4',[['かき氷 Shaved ice',1]])
 table(c,1078,600,300,182,[['13',1,[['イチゴミルクかき氷',14],['Strawberry Milk Shaved Ice',12]],'¥1,650',1],['14',1.2,[['笑来美（わらび）かき氷',14],['Warabi Shaved ice',12],['Shaved ice with Warabi-Mochi',11]],'¥2,000'],['15',1.4,[['宇治金時ミルクかき氷',14],['Uji Kintoki Milk Shaved Ice',12],['Matcha syrup, red beans,',11],['milk shaved ice',11]],'¥2,150',1],['16',1,[['フルーツ盛りかき氷',14],['Fruit Shaved Ice',12]],'¥2,500']],{num:.1,rule:'#5550b4',price:.23})
}

function flag(c,x,y,w,h){
 fill(c,x,y,w,h,'#f2f2ec')
 for(let i=0;i<4;i++)curve(c,[[x,y+h*(.78+.055*i)],[x+w*.25,y+h*(.7+.055*i),x+w*.5,y+h*(.78+.055*i)],[x+w*.75,y+h*(.86+.055*i),x+w,y+h*(.77+.055*i)]],'#2459a8',h*.022)
 words(c,'氷',x+w/2,y+h*.66,Math.min(w*.92,h*.6),'#d2232c',{align:'center',weight:900})
}
function cone(c,x,y,r,top,swirl=top){
 shape(c,[[x-r*.62,y],[x+r*.62,y],[x,y+r*2.1]],'#c98a45')
 for(let i=0;i<3;i++)curve(c,[[x-r*(.5-.15*i),y+r*(.25+.45*i)],[x+r*(.4-.12*i),y+r*(.55+.45*i)]],'#a5672d',r*.06)
 for(let i=0;i<4;i++)dot(c,x+(i%2?r*.06:-r*.04),y-r*.38*i,r*(.8-.19*i),r*.34,i%2?swirl:top)
}
function take(c,w,h){
 fill(c,0,0,w,h,'#2f6b4a');fill(c,6,6,w-12,h-12,pale)
 const unit=(w-16)/5.19,x=[0,1,2,2.88,3.6,4.31,5.19].map(v=>8+v*unit),wide=i=>x[i+1]-x[i]-8,rule={rule:'#4f7a62',price:.17,num:.08}
 // スィーツ
 fill(c,x[0],12,wide(0)-90,62,'#23533a');mid(c,'スィーツ',x[0]+(wide(0)-90)/2,40,28,wide(0)-110,W,700);mid(c,'Sweets',x[0]+(wide(0)-90)/2,68,25,wide(0)-110,W,700)
 fill(c,x[1]-94,12,86,62,'#f1f1ec');['（税込）','Price','Tax','included'].forEach((s,i)=>mid(c,s,x[1]-51,26+i*15,13,80,'#222'))
 table(c,x[0],80,wide(0),h-92,[['10','ソフトクリーム（バニラ）','Vanilla soft serve ice cream','¥800',1],['11','ソフトクリーム（抹茶）','Matcha soft serve ice cream','¥800',1],['12','ソフトクリーム（バニラ&チョコ）','Vanilla & Chocolate soft serve ice Cream','¥800',1],['13','ソフトクリーム（ストロベリー）','Strawberry soft serve ice cream','¥800',1],['14','アイスわらび大福 （こしあん）','Iced Daifuku','¥ 350'],['15','アイスわらび大福 （抹茶あん）','Iced Daifuku','¥ 350'],['16','アイス モナカ わらび大福（こしあん）','Iced Monaka Daifuku','¥400'],['17','アイス モナカ わらび大福（抹茶あん）','Iced Monaka Daifuku','¥400'],['18','わらびアイス マンゴ','Iced Warabi Mango','¥ 450'],['19','わらびアイス 抹 茶','Iced Warabi Matcha','¥ 450'],['20','わらびアイス 黒蜜きな粉','Iced Warabi brown sugar','¥ 450']].map(([n,a,b,p,t])=>[n,1,[[a,17],[b,14]],p,t]),rule)
 table(c,x[1],12,wide(1),h-24,[['1','わらび餅 きな粉','Warabimochi with Kinako',750],['2','わらび餅 抹茶','Warabimochi with Matcha',750],['3','アイスクリーム わらびもち きな粉','Warabimochi Kinako flavor with ice cream',850,1],['4','アイスクリーム わらびもち 抹 茶','Warabimochi Matcha flavor with ice ream',850,1],['5','抹 茶 パフェ','Matcha Parfait',1500,1],['6','笑来美餅(わらびもち) (小箱)きな粉','Warabi-Mochi Kinako (Small box)',1000],['7','笑来美餅(わらびもち) (小箱) 抹 茶','Warabi-Mochi Matcha (Small box)',1000],['8','笑来美餅(わらびもち) (大箱) きな粉','Warabi-Mochi Kinako (Big box)',1800],['9','笑来美餅(わらびもち) (大箱) 抹 茶','Warabi-Mochi Matcha (Big box)',1800]].map(([n,a,b,p,t])=>[n,1,[[a,18],[b,16]],yen(p),t]),rule)
 // 表題と写真の帯
 const l=x[2],r=x[4]-8
 fill(c,l,12,r-l,132,'#c1272d');fill(c,l+7,19,r-l-14,118,'#1f1b1b');mid(c,'テイクアウトメニュー',(l+r)/2,70,46,r-l-40,W,700);mid(c,'Take out Menu',(l+r)/2,124,50,r-l-40,W,700)
 fill(c,l,148,r-l,106,'#d9e3d3')
 for(const [i,col]of ['#cdb765','#e3a23c'].entries())shape(c,[[l+20+i*88,164],[l+92+i*88,158],[l+64+i*88,248],[l+34+i*88,248]],'#f3e3bd'),dot(c,l+57+i*88,178,30,18,col)
 cone(c,l+222,196,34,'#7f9a3a');cone(c,l+300,196,34,'#e4a0ac')
 dot(c,l+392,216,40,28,'#efe7de');dot(c,l+392,190,20,24,'#bb2130');dot(c,l+478,212,36,26,'#879a5b');for(let i=0;i<3;i++)dot(c,l+562,176+i*30,24,18,'#cf7d23')
 table(c,x[2],260,wide(2),h-272,[['21',1.5,[['みたらし団子(2本入)',19],['MitarashiDango(2pieces)',18],['rice-flourdumpling',17]],'¥600'],['22',.85,[['季 節 の 和 菓 子（(2個入)',13],['Seasonal Japanese sweets (2 pieces)',12]],yen(600)],['23',1.2,[['いちご大福',14],['Strawberry Daifuku',13],['Strawberry rice cake stuffed with',12],['sweetened bean jam',12]],yen(600)],['24',1,[['あんみつ',14],['Anmitsu',13],['A fruit with agar-agar cubes sweet adzuki',12]],'¥850'],['25',1,[['ところてん',14],['Tokoroten',13],['Seaweed with vinegar brown syrup',12]],'¥550']],rule)
 head(c,x[3],260,wide(3),44,'#27356f',[['ドリンク Drinks',1]])
 const drink=l=>l.map(([n,a,b,p,t])=>[n,1,[[a,14],...[].concat(b).map(s=>[s,13])],yen(p),t]),bar={price:.25,num:.09}
 table(c,x[3],308,wide(3),h-320,drink([['1','ホットコーヒー','Hot Coffee',600],['2','アイスコーヒー','Iced Coffee',600],['3','紅茶(アイス)','Iced Tea',600],['4','アイスグリーンティー','Iced Green Tea',600],['5','抹茶フロート','Matcha Float',700,1],['6','冷やしあめ Hiyashi - Ame','Japanese style ginger ale',600]]),bar)
 head(c,x[4],12,wide(4),36,'#4b221c',[['食 事  Meal',1]])
 table(c,x[4],50,wide(4),204,[['1',.8,[['おこわセット',13],['Onigiri (Okowa) Set',12],['steamed rice with red beans rice',10]],'¥700'],['2',1,[['カレーライス',13],['Curry rice',12],['飲物付 with drink',12],['(choose from the drink menu)',10]],['単品 single','¥ 1,350','飲物付','¥ 1,650']],['3',1,[['冷し中華',13],['Cold noodle set meal',12],['飲物付 with drink',12],['(choose from the drink menu)',10]],['単品 single','¥ 1,350','飲物付','¥ 1,650']]],{price:.27,num:.09})
 table(c,x[4],260,wide(4),h-272,drink([['7','わらびドリンク',['Warabi Drink','Iced milk tea with warabi mochi'],800,1],['8','オレンジジュース','Orange juice',500],['9','コーラ Mサイズ','Cola Medium size',500],['10','コーラ Lサイズ','Cola Large size',700],['11','ウーロン茶','Oolong tea',500],['12','アップルジュース','Apple juice',500],['13','メロンソーダー','Melon soda',500]]),bar)
 head(c,x[5],12,wide(5),44,'#4b221c',[['モーニング サービス',.5],['Morning service',.5]])
 table(c,x[5],58,wide(5),196,[['1',1,[['モーニング セット A',13],['・あんバタードック・飲物付',12],['Morning Set A',12],['(choose from the drink menu)',10]],['飲物付','(with drink)','¥ 1,200'],1],['2',1,[['モーニング セット B',13],['・ウインナードック',12],['・ザワークラウト・飲物付',12],['Morning Set B',12],['(choose from the drink menu)',10]],['飲物付','(with drink)','¥ 1,200'],1]],{price:.27,num:.08})
 flag(c,x[5]+8,266,82,150);for(const [a,b,q,e,k]of [[48,470,38,42,'#f0eeea'],[38,452,14,10,'#cf3346'],[62,476,16,11,'#cf3346'],[50,520,30,44,'#dfe7ee']])dot(c,x[5]+a,b,q,e,k);words(c,'氷',x[5]+50,532,34,'#cf2f3c',{align:'center',weight:900})
 const s=x[5]+100,k=wide(5)-100
 head(c,s,260,k,34,'#27356f',[['かき氷 Shaved ice',1]])
 table(c,s,298,k,h-310,[['1',1,[['イチゴミルク かき氷',13],['Strawberry Milk',12],['Shaved Ice',12]],'¥1,200',1],['2',1,[['わらび かき氷',13],['Warabi Shaved ice',12],['Shaved ice with warabi mochi',10]],'¥1,300'],['3',1.35,[['宇治金時ミルクかき氷',13],['Uji Kintoki Milk',12],['Shaved Ice',11],['Matcha syrup, red beans, milk',10],['shaved ice',10]],'¥1,450',1],['4',.85,[['フルーツ盛りかき氷',13],['Fruit Shaved Ice',12]],'¥1,800']],{price:.24,num:.09})
}

// 御影石。黒・灰・薄茶の粒を散らす。
function granite(c,w,h){fill(c,0,0,w,h,'#a79f93');for(let i=0;i<2600;i++)fill(c,random()*w,random()*h,1.5+random()*3.5,1.5+random()*3,['#3c3a3a','#6d6863','#d9d2c6','#c1ab90','#565252','#e6e0d6'][i%6])}
// 茶色い染みが残る打ち放しの床
function floor(c,w,h){
 fill(c,0,0,w,h,'#a8987f')
 for(let i=0;i<90;i++){c.globalAlpha=.05+.1*random();const x=random()*w,y=random()*h,r=14+random()*60;for(const a of [0,w,-w])for(const b of [0,h,-h])dot(c,x+a,y+b,r,r*(.4+.5*random()),i%3?'#6d5232':'#d0c4ae',random()*3)}
 c.globalAlpha=.22;for(let i=0;i<500;i++)fill(c,random()*w,random()*h,1+random()*5,1+random()*2,i%2?'#5d4526':'#d8ccb6');c.globalAlpha=1
}
function mat(c,w,h){fill(c,0,0,w,h,'#d9c280');for(let i=0;i<w;i+=4)fill(c,i,0,2,h,i%8?'#cdb571':'#e3cf92');for(let i=0;i<h;i+=9)fill(c,0,i,w,1.4,'#bfa562')}
// 簀の子に下げた札の列。札の字は読めないので、白い札の濃淡だけ。
function blind(c,w,h){
 fill(c,0,0,w,h,'#6f4524');for(let y=0;y<h;y+=5)fill(c,0,y,w,2.4,y%10?'#8c5a30':'#573418')
 for(let x=w/8;x<w;x+=w/8)fill(c,x,0,2,h,'#4a2c14')
 for(let r=0;r<4;r++)for(let i=0;i<22;i++){if(random()<.12||r===3&&i>13)continue;const x=12+i*(w-24)/22,y=14+r*h*.2;fill(c,x,y,(w-24)/22*.62,h*.15,random()<.8?'#e6ddca':'#c9a26a');fill(c,x+3.4,y+6,2,h*.09,'#6b5a48')}
}
const strokes=(c,w,h,n,color)=>{for(let i=0;i<n;i++){const x=w*(.1+.8*i/n),z=w/n;for(let k=0;k<4;k++)curve(c,[[x+random()*z*.6,h*(.2+.16*k)],[x+random()*z*.8,h*(.25+.16*k),x+random()*z*.7,h*(.32+.14*k)]],color,2+random()*3)}}
export function print(cell){
 seed=207
 // 1枚に収めるため、大きい面は描く寸法のまま縮めて置く。並びは高さの近い順。
 const small=(name,w,h,k,draw)=>cell(name,Math.round(w*k),Math.round(h*k),c=>{c.scale(k,k);draw(c,w,h)})
 small('take',2030,584,0.9,take)
 cell('card',160,220,(c,w,h)=>{fill(c,0,0,w,h,'#ece5d6');fill(c,8,8,w-16,24,'#7b3127');for(let i=0;i<6;i++){fill(c,12+(i%2)*72,42+Math.floor(i/2)*58,62,36,['#c99a55','#9aa35a','#b65c4a','#d9c7a4','#7f6a55','#c7b06a'][i]);fill(c,14+(i%2)*72,82+Math.floor(i/2)*58,48,4,'#6e665c')}})
 small('store',1390,800,0.85,store)
 cell('floor',512,512,floor)
 cell('back',200,400,(c,w,h)=>{for(let y=0;y<8;y++)for(let x=0;x<4;x++)fill(c,x*50,y*50,50,50,(x+y)%2?'#6d5670':'#9d8b9c');fill(c,0,h*.8,w,h*.2,'#3f5a35');for(let i=0;i<9;i++)fill(c,i*24,h*.8,3,h*.2,'#2c4527')})
 // 畳の縁。黒と金の小紋。
 cell('hem',60,240,(c,w,h)=>{fill(c,0,0,w,h,'#2a2620');for(let y=8;y<h;y+=16)for(const [x,o]of [[15,0],[45,8]])dot(c,x,y+o,5,5,'#cdb36a'),dot(c,x,y+o,2,2,'#2a2620');fill(c,w/2-1,0,2,h,'#14110e')})
 // 店内献立の右端に続く料理の写真。品の形だけ。
 small('dish',300,420,0.82,(c,w,h)=>{fill(c,0,0,w,h,'#2f7a52');fill(c,7,7,w-14,h-14,'#efe9da');for(let j=0;j<4;j++)for(let i=0;i<2;i++){const x=80+i*140,y=60+j*100,k=['#6f8f3a','#8a3b2c','#e7d7b4','#4a2f20','#d8a03a','#c7cf9a','#a8622f','#d9c3a2'][j*2+i];fill(c,x-62,y-40,124,80,'#8f6a46');dot(c,x,y,46,28,'#f6f1e6');dot(c,x,y-4,34,19,k)}})
 // 窓ぎわの三角の幕。字は読めないので紋の位置の色だけ。
 cell('pennant',200,340,(c,w,h)=>{fill(c,0,0,w,h,'#ddc48c');fill(c,14,14,w-28,8,'#b48a45');dot(c,w/2,h*.33,w*.27,w*.27,'#c4a15a');dot(c,w/2,h*.33,w*.2,w*.2,'#e8d7a8');fill(c,w*.2,h*.55,w*.6,9,'#a9843f');fill(c,w*.28,h*.61,w*.44,7,'#a9843f')})
 cell('mango',200,330,(c,w,h)=>{fill(c,0,0,w,h,'#2f7fc4');fill(c,5,5,w-10,h-10,'#7db7dc');words(c,'マンゴかき氷',w/2,38,29,'#d8332d',{align:'center',weight:900,max:180,line:'#fff',width:4});words(c,'Mango Shaved Ice',w/2,58,17,'#d8332d',{align:'center',weight:700,max:170});dot(c,w/2,140,52,58,'#e8a52c');dot(c,w/2-14,112,28,22,'#f4cf6a');dot(c,w/2+20,164,20,15,'#f6ecd8');dot(c,w/2,216,40,26,'#dfe9f0');[...'トロピカルかき氷'].forEach((s,i)=>words(c,s,22,88+i*25,22,'#1f4f9a',{align:'center',weight:700,line:'#fff',width:3}));words(c,'氷',w/2,300,70,'#d8332d',{align:'center',weight:900,line:'#fff',width:4})})
 cell('ice',200,300,(c,w,h)=>{flag(c,0,0,w,h);c.strokeStyle='#2459a8';c.lineWidth=12;c.strokeRect(6,6,w-12,h-12)})
 cell('ame',200,300,(c,w,h)=>{fill(c,0,0,w,h,'#2a6aa8');fill(c,12,12,w-24,h-24,'#f1efe6');[...'冷やし'].forEach((s,i)=>words(c,s,w*.68,86+i*78,72,'#cf2a2a',{align:'center',weight:900}));[...'あめ'].forEach((s,i)=>words(c,s,w*.31,140+i*92,78,'#cf2a2a',{align:'center',weight:900}))})
 // 冷凍庫の前。2025年9月の夜の写真で読める表題だけ。品の並びは色の位置に留める。
 cell('frozen',420,300,(c,w,h)=>{fill(c,0,0,w,h,'#2f6fb4');fill(c,8,70,w-16,h-104,'#a9d4ea');words(c,'フローズン わらび',18,34,30,'#fff',{weight:900,max:280});words(c,'Frozen Warabi-Mochi',18,60,20,'#ffe9a0',{weight:700,max:270});dot(c,356,38,54,34,'#d8322d');words(c,'万博',356,34,24,'#fff',{align:'center',weight:900});words(c,'初登場',356,60,24,'#fff',{align:'center',weight:900})
  for(const [x,y,a,b,k]of [[62,120,36,22,'#e9dccb'],[142,112,34,20,'#7a4a2c'],[214,124,34,22,'#e6d3a6'],[70,190,38,24,'#5d6d33'],[156,192,40,24,'#efe6d6'],[232,196,32,22,'#c89a52']])dot(c,x,y+5,a+6,b+5,'#fdfaf2'),dot(c,x,y,a,b,k)
  for(let i=0;i<12;i++)dot(c,296+i%3*42,102+Math.floor(i/3)*40,15,13,['#c8452f','#8aa23c','#e0a93a'][i%3]);for(let i=0;i<6;i++)words(c,'Frozen',18+i*68,h-10,17,'#d8ecf7',{weight:700,max:60})})
 cell('blind',480,300,blind)
 small('brand',600,280,0.9,(c,w,h)=>{fill(c,0,0,w,h,'#5c2a72');fill(c,0,h*.7,w,h*.3,'#2c6a3f');fill(c,0,h*.69,w,5,'#dcc46a');words(c,'創業 明治元年 菓匠 芭蕉堂',300,34,24,'#fff',{align:'center',weight:700,max:420})
  const g=[['笑',92,102],['来',150,88],['美',112,164],['餅',172,152]];for(const [t,x,y]of g)words(c,t,x,y,62,'#fff',{align:'center',weight:900});dot(c,300,122,62,62,'#2f7a4a');dot(c,300,122,48,48,'#5c2a72');words(c,'芭',300,144,60,'#fff',{align:'center',weight:900})
  words(c,'Since 1868',470,118,26,'#fff',{align:'center',weight:600,face:'Georgia,serif',max:200});words(c,'Bashodo',470,154,34,'#fff',{align:'center',weight:700,face:'Georgia,serif',max:220});words(c,'Warabi-Mochi',150,h*.7+46,32,'#fff',{align:'center',weight:600,face:'Georgia,serif',max:240})})
 cell('sign',360,230,(c,w,h)=>{fill(c,0,0,w,h,'#f1eee8');fill(c,6,6,w-12,h-12,'#6b2a78');words(c,'お持ち帰り',218,72,50,'#fff',{align:'center',weight:900,max:240});shape(c,[[96,100],[270,100],[270,86],[338,116],[270,146],[270,132],[96,132]],'#fff');shape(c,[[100,104],[274,104],[274,94],[326,116],[274,138],[274,128],[100,128]],'#d5322b');words(c,'TAKE OUT',212,204,50,'#fff',{align:'center',weight:800,max:250});fill(c,34,82,30,70,'#28251f');dot(c,49,66,16,18,'#e9c7a0');fill(c,30,150,38,52,'#b8923f')})
 cell('soft',330,230,(c,w,h)=>{fill(c,0,0,w,h,'#e8e4e2');fill(c,0,0,w,46,'#24232c');words(c,'ソフトクリーム',w/2,27,27,'#fff',{align:'center',weight:800,max:300});words(c,'SoftServeIceCream',w/2,42,14,'#fff',{align:'center',max:200});cone(c,140,100,30,'#8f9f39');cone(c,226,96,30,'#efe8e2','#5b2f2a');cone(c,64,158,30,'#f3ede4');cone(c,292,150,28,'#e6a3ae');for(const [s,x,y]of [['抹茶',70,82],['バニラ&チョコレート',276,72],['ストロベリー',236,222]])words(c,s,x,y,13,'#333',{align:'center',weight:700,max:96})})
 cell('reco',330,230,(c,w,h)=>{fill(c,0,0,w,h,'#e9d9a8');fill(c,0,0,w,50,'#c8312c');words(c,'おすすめ',w/2,38,36,'#fff',{align:'center',weight:900});for(const [x,y,k]of [[70,110,'#8f9f39'],[150,96,'#5c4a45'],[232,108,'#d8a12e'],[110,170,'#dcc9b0'],[200,176,'#c9a35e'],[280,150,'#9aa648']])dot(c,x,y,38,28,'#f4ecda'),dot(c,x,y-7,29,20,k)})
 cell('ship',70,250,(c,w,h)=>{fill(c,0,0,w,h,'#f2ece2');fill(c,5,5,w-10,h-10,'#c5252b');[...'発送承ります'].forEach((t,i)=>words(c,t,w/2,42+i*39,36,'#fff',{align:'center',weight:900}))})
 cell('mat',220,220,mat)
 // 額の右側の小さな字は写真で読めないので入れない。
 cell('gaku',150,218,(c,w,h)=>{fill(c,0,0,w,h,'#8a6636');fill(c,5,5,w-10,h-10,'#cba76a');[['笑',.31,46],['来',.475,34],['美',.62,38],['餅',.81,50]].forEach(([t,y,z])=>words(c,t,w*.38,h*y+z*.36,z,'#241c14',{align:'center',weight:900}));c.fillStyle='#b8402c';c.beginPath();c.arc(w*.2,h*.5,7,0,7);c.fill()})
 cell('notice',330,100,(c,w,h)=>{fill(c,0,0,w,h,'#c5232b');fill(c,4,4,w-8,h-8,'#d02f33');for(const [i,s]of ['お持ち帰り商品のみのお客様は','店内でのお召し上がりはご遠慮ください','Please refrain from eating takeaway items in the store.'].entries())words(c,s,12,31+i*27,[20,17,13][i],'#fff',{weight:700,max:270});fill(c,298,22,16,34,'#2b3a30');dot(c,306,17,9,9,'#ecc9a4');fill(c,299,56,14,26,'#b8923f')})
 // 銀縁の書。読み取れないので筆の濃淡だけ。
 cell('writing',330,94,(c,w,h)=>{fill(c,0,0,w,h,'#b9b9b6');fill(c,6,6,w-12,h-12,'#efeae0');strokes(c,w,h,8,'#2a2725')})
 cell('hemp',160,130,(c,w,h)=>{fill(c,0,0,w,h,'#2d4a74');c.save();for(let y=-1;y<5;y++)for(let x=-1;x<6;x++){const a=x*32+(y%2?16:0),b=y*28;for(let i=0;i<6;i++){const t=i*Math.PI/3;curve(c,[[a,b],[a+18*Math.cos(t),b+18*Math.sin(t)]],'#dfe4e6',1.6)}}c.restore()})
 cell('red',120,100,(c,w,h)=>{fill(c,0,0,w,h,'#c4574a');for(let i=0;i<5;i++)fill(c,12,14+i*16,w*(.5+.3*random()),5,'#f0ddd0')})
 cell('frame',100,90,(c,w,h)=>{fill(c,0,0,w,h,'#5a4527');fill(c,5,5,w-10,h-10,'#d9cf8e');fill(c,14,14,w-28,h-28,'#cbbf76');for(let i=0;i<4;i++)fill(c,24,24+i*11,w-48,3,'#8c8048')})
 cell('safe',110,64,(c,w,h)=>{fill(c,0,0,w,h,'#f0ece6');words(c,'消火器',w/2,42,32,'#c3202a',{align:'center',weight:900,max:100})})
 cell('gift',220,150,(c,w,h)=>{fill(c,0,0,w,h,'#262122');fill(c,0,0,w,34,'#c9a24a');dot(c,60,92,34,34,'#e8dccb');dot(c,60,92,26,26,'#c0392b');words(c,'これやねん',150,76,22,'#fff',{align:'center',weight:900,max:120});words(c,'大阪みやげ',150,106,22,'#ffe08a',{align:'center',weight:900,max:120})})
 cell('omiyage',220,64,(c,w,h)=>{fill(c,0,0,w,h,'#f4efe4');words(c,'おみやげ',70,44,28,'#b5262a',{align:'center',weight:900,max:120});words(c,'souvenir',168,42,22,'#333',{align:'center',weight:700,max:90})})
 cell('exit',150,75,(c,w,h)=>{fill(c,0,0,w,h,'#f4f7f2');fill(c,4,4,w-8,h-8,'#19994f');fill(c,88,14,34,48,'#f4f7f2');dot(c,66,20,6,6,'#fff');for(const l of [[[64,28],[56,44]],[[60,30],[76,36],[84,30]],[[60,30],[46,34],[44,42]],[[56,44],[70,50],[68,64]],[[56,44],[44,54],[32,54]]])curve(c,l,'#fff',6)})
 cell('granite',160,160,granite)
}
