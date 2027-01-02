// 北欧館3階の文字と印刷面。会期写真で読めた文だけを新しく組む。料理は写真を使わず、皿と具の色だけの図にする。
// 未読: 壁の大きな品書きの本文、立札の本文、右の窓口の上の白い板、VIP の部屋の和文と下段。これらは行の濃淡だけか無地にする。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
export const size=[2048,1024]
export const at={
 menu:[0,0,700,1000],drink:[708,0,420,594],
 en:[708,668,840,84],ja:[708,756,840,84],arrow:[1556,668,240,120],
 logo:[1136,0,400,330],order:[1136,338,400,96],vip:[1136,442,200,113],winter:[1136,562,200,79],note:[1344,442,190,216],
 boardLeft:[1544,0,460,520],boardRight:[1800,528,240,252]
}
const face='"Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
// [皿, 見出しと英文, 和文, 価格]。北訪05（8月9日撮影）の黒枠の品書きから。
const left=[
 ['skagen',['1. Toast Skagen, yuzu kosho, vendace roe, milk bread,','shrimps, yuzu kosho mayonnaise, dill, lemon','(lactose, egg, gluten, mustard, shellfish)'],['北欧風えびとディルのマヨネーズ和え 伝統料理「スター','ゲン」に柚子胡椒をきかせました。香ばしいトーストに','のせて、北欧と日本のフュージョンをお楽しみください。','（乳 卵 小麦 マスタード えび 甲殻類 魚卵）'],'¥ 2600'],
 ['waffle',['2. Nordic waffle','caviar, sour cream, red onion, dill, lemon, black pepper.','Choose your caviar topping.','(gluten, lactose, egg, fish)'],['北欧風ワッフル','キャビア、サワークリーム、赤玉ねぎ、ディル、レモン、ブラッ','クペッパーがアクセント。お好みのトッピングを3つの中から','お選びください。（小麦 乳 卵 魚卵 ）'],''],
 ['',['Kalix vendace roe'],['カーリックス産シロマスの卵'],'¥ 3900'],
 ['',['Icelandic lumpfish roe'],['アイスランド産ランプフィッシュの卵'],'¥ 2600'],
 ['beet',['3. Smørrebrød, meatballs, beetroot salad,','Danish rye bread, roasted onion, sansho pickled cucumber','(Gluten, pork, beef, egg, lactose, sesame)'],['ミートボールのスモーブロー','デンマークライ麦パンにミートボールとビーツサラダを','トッピング。ローストオニオン、山椒入りキュウリのピクル','スと共に。（ 小麦 豚 牛 卵 乳 ごま）'],'¥ 2600'],
 ['gravlax',['4. Gravlax, miso-hovmästar-sauce, potatoes, cured salmon,','pickled mustard seeds, kavring croutons, sesame, crisp bread','(Fish, mustard, gluten, sesame, egg, soy)'],['北欧風サーモンマリネ　－白味噌仕立て','白味噌の豊潤な味わいとマスタードシードの心地よい食感','がアクセント。ポテト、クリスピーブレッドを添えて。','（さけ マスタード 小麦 ごま 卵 大豆）'],'¥ 4600'],
 ['blue',['5. Smørrebrød, blue cheese, blueberries, Danish rye bread,','salad, roasted nuts, blueberry jam, shiso','(Vegetarian, Gluten, lactose, walnuts, sesame, pectin)'],['ブルーチーズとブルーベリーのスモーブロー','ローストナッツの食感と紫蘇の風味がトッピングと調和した、','デンマークライ麦パンのオープンサンド。','（ベジタリアン　小麦　乳　くるみ　ごま　ペクチン）'],'¥ 2600'],
 ['sushi',['6. Sushi rice, furikake, selection of fish, pickled chanterelle,','forest mushroom mayonnaise, seaweed, soy sauce','(Egg, fish, shellfish, sesame, soy)'],['北欧風ちらし寿司','監修シェフのフリーダ・ロンゲ氏によって再構築されたちらし','寿司には、北欧産厳選魚を使用。アンズタケの酢漬け、','森のきのこマヨネーズを添えて。','（卵 魚 さけ 鯖 いくら 甲殻類 ごま 大豆 ）'],'¥ 4500'],
 ['herring',['7. Pickled Herring Smörrebröd','Traditional Nordic open-faced sandwich on rye bread,','topped with pickled herring, wasabi sour cream, potatoes,','pickled red onions, and fresh herbs.','(gluten, lactose, fish, egg)'],['ニシン・スモーブロー','ライ麦パンに、マリネしたニシン、ワサビサワークリーム、','じゃがいも、赤玉ねぎのピクルス、ディルやシソなどのハ','ーブをのせた北欧伝統のオープンサンド。','（小麦、乳、魚、卵）'],'¥2600'],
 ['meat',['8. 12 meatballs, potatoes, cream sauce, lingonberry,','pickled cucumber','(Gluten, pork, beef, egg, lactose, soy )'],['北欧風ミートボール　(12個)','コクのあるクリームソースと甘ずっぱいリンゴンベリー','ピクルスを添えた、北欧の家庭の味。','（小麦 豚 牛 卵 乳 大豆）'],'¥ 4500']]
const right=[
 ['meat',['9. 7 meatballs, potatoes, cream sauce,','lingonberry, pickled cucumber','(Gluten, pork, beef, egg, lactose, soy)'],['北欧風ミートボール（7個）','こくのあるクリームソースと甘ずっ','ぱいリンゴンベリー、ピクルスを添えた、','北欧の家庭の味。','（小麦 豚 牛 卵 乳 大豆）'],'¥ 1950'],
 ['dog',['10. Hot Dog','Sausage, ketchup, roasted onion','(Gluten, pork, egg, lactose)'],['ホットドッグ','トッピング：ケチャップ、ローストオニオン','（小麦　豚　卵　乳）'],'¥ 850'],
 ['sweet',['11. Nordic Sweet Waffle','Raspberry Jam, whipped cream','(Vegetarian, gluten, egg, lactose, pectin)'],['北欧風スイートワッフル','ラズベリージャム、ホイップクリームをトッピン','グした定番ワッフル。','（ ベジタリアン　小麦　卵　乳　ペクチン）'],'¥ 1350'],
 ['#',['NORDIC FIKA'],[],''],
 ['sweet',['12. Sweet waffle','Raspberry Jam, whipped cream','(Gluten, egg, lactose, pectin)'],['スイートワッフル ラズベリージャム、ホイップクリーム','（小麦　卵　乳　ペクチン）'],'¥ 1350'],
 ['sweet',['13. Sweet Waffle','Norwegian brown cheese, raspberry jam,','skyr (Gluten, egg, lactose, pectin)'],['スイートワッフル ノルウェー産ブラウンチーズ、ラズベリー','ジャム、アイスランド産ヨーグルト（小麦　卵　乳　ペクチン）'],'¥ 1550'],
 ['semla',['14. Semla','Whipped cream & almond cream','(Gluten, egg, lactose, almond)'],['セムラ（アーモンド）カルダモン入りの生地にホイップクリ','ームとアーモンドペーストをはさんだ伝統菓子。','（小麦　卵　乳　アーモンド ）'],'¥ 1450'],
 ['semla',['15. Semla','Whipped cream & raspberry jam','(Gluten, egg, lactose, pectin)'],['セムラ（ラズベリー）ホイップクリーム、ラズベリー','ジャム　（小麦　卵　乳　ペクチン）'],'¥ 1450'],
 ['pie',['16. Karjalanpiirakka','A traditional Finnish rye pastry filled with creamy rice porridge.','(Gluten, egg, lactose)'],['カレリアンピーラッカライ麦粉と小麦粉の生地を薄','くのばし、ミルク粥を包んで焼いたフィンランド・カレリア地方のパイ。','（小麦　卵　乳）'],'¥ 1280'],
 ['bun',['17. Nordic cinnamon bun','(Gluten, egg, lactose)'],['シナモンロール','シナモンとバター、生地に練りこんだ粗挽きカルダモンの豊かな香り。','（小麦　卵　乳）'],'¥ 1100'],
 ['cone',['18. Soft ice cream','(Gluten, lactose, egg)'],['ソフトクリーム','（小麦　乳 卵）'],'¥ 850']]
// 北訪06（8月9日撮影）の卓上の飲み物の表。貼紙で隠れた1行は描かず、貼紙の手書きだけを置く。
const drinks=[['ソフトドリンク / Soft Drinks',[['チェリージュース＆トニック（デンマーク）','Cherry Juice & Tonic (DENMARK)','900 YEN'],['アップルジュース','Apple Juice','400 YEN'],['なっちゃんオレンジ','Natchan Orange','350 YEN'],['SOLD'],['レモンスカッシュ','Lemon Squash','350 YEN'],['レモネード','Lemonade','350 YEN'],['ペプシ','Pepsi','350 YEN'],['ウーロン茶','Oolong Tea','350 YEN'],['緑茶','Green Tea','350 YEN（グラス）/ 450 YEN（ペットボトル）'],['トニックウォーター','Tonic Water','350 YEN（グラス）/ 545 YEN（ペットボトル）'],['ジンジャエール','Ginger Ale','350 YEN（グラス）/ 545 YEN（ペットボトル）'],['いろはす','Still water (Irohasu)','380 YEN'],['アイスパーク','Sparkling water (Icy Spark)','545 YEN']]],
 ['',[['コカ・コーラ','Coca-Cola（ペットボトル）','545 YEN'],['コカ・コーラゼロ','Coca-Cola Zero（ペットボトル）','545 YEN'],['スプライト','Sprite（ペットボトル）','545 YEN'],['ファンタグレープ','Fanta Grape（ペットボトル）','545 YEN'],['ファンタオレンジ','Fanta Orange（ペットボトル）','545 YEN'],['#','コーヒー / Coffee'],['フグレン・コーヒー（ホット）','Fuglen Coffee (Hot)','850 YEN'],['フグレン・コーヒー（水出しコーヒー）','Fuglen Coffee (Cold Brew)','850 YEN']]],
 ['日本酒 / SAKE',[['梅乃宿 あらごし梅酒 720ml 瓶','Coarsely Strained Plum Sake','3900 YEN'],['梅乃宿 あらごしもも720ml瓶','Coarsely Strained Peach Sake','4500 YEN'],['梅乃宿 あらごしれもん720ml瓶','Coarsely Strained Lemon Sake','4700 YEN'],['梅乃宿 あらごしゆず720ml瓶','Coarsely Strained Yuzu Sake','4500 YEN'],['梅乃宿 あらごしりんご720ml瓶','Coarsely Strained Apple Sake','4500 YEN'],['#','ウイスキー & ジン / Whiskey & Gin'],['サントリーワールドウイスキー 碧Ao 43°30ml','AO World Whiskey','1500 YEN'],['サントリーウイスキー角 40°30ml','Suntory Whisky (Kaku)','700 YEN'],['サントリージン翠（スイ）40°30ml','Sui Gin','600 YEN'],['サントリージャパニーズクラフトジン ROKU 47°30ml','Japanese Craft Gin ROKU','800 YEN']]]]
export function printing(mobile){
 const board=document.createElement('canvas'),ratio=mobile?.5:1
 board.width=size[0]*ratio;board.height=size[1]*ratio
 const c=pen(board.getContext('2d'),letters);c.scale(ratio,ratio)
 let seed=5936
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const text=(t,x,y,h,o={})=>{c.font=(o.weight??500)+' '+h+'px '+face;c.fillStyle=o.ink??'#24262a';c.textAlign=o.align??'left';c.textBaseline='alphabetic';o.fit&&c.measureText(t).width>o.fit?c.fillText(t,x,y,o.fit):c.fillText(t,x,y)}
 const disc=(x,y,r,col,s=r)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,s,0,0,7);c.fill()}
 const paper=([x,y,w,h],col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const line=(points,col,width)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=width;c.lineJoin='miter';c.stroke()}
 const fill=(points,col)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
 // 店名の題字。3行と、下段の左に短い線。
 const logo=(x,y,h,ink)=>{['THE','NORDIC','FOOD BAR'].forEach((t,i)=>text(t,x,y+h*(.9+i*.93),h,{ink,weight:800}));c.fillStyle=ink;c.fillRect(x,y+h*3.02,h*1.62,h*.13)}
 // 皿の図。黒い皿と、写真で分かる具の色と並びだけ。
 const spots=(x,y,n,cols,R,s)=>{for(let i=0;i<n;i++){const q=i*2.4,d=R*Math.sqrt((i+.5)/n);disc(x+d*Math.cos(q),y+d*Math.sin(q),s*(.7+.6*rnd()),cols[i%cols.length])}}
 function dish(kind,x,y,r){
  const tray=['skagen','blue','pie'].includes(kind),low=['beet','herring'].includes(kind)
  if(tray)paper([x-r*1.12,y-r*.66,r*2.24,r*1.32],'#1d1f22')
  else if(low)disc(x,y+r*.42,r*1.12,'#24262a',r*.2)
  else if(!['dog','cone'].includes(kind)){disc(x,y,r,'#1b1d20');disc(x,y,r*.86,'#25282c')}
  if(kind==='skagen'){disc(x-r*.6,y,r*.13,'#e5c94c',r*.3);disc(x-r*.1,y,r*.25,'#efe3d8',r*.4);disc(x-r*.08,y+r*.04,r*.14,'#e08a55');fill([[x+r*.2,y-r*.4],[x+r*.95,y-r*.1],[x+r*.62,y+r*.55]],'#c9854a')}
  if(kind==='blue')spots(x,y,16,['#5d4634','#d8cba2','#3b3a55','#6e7a43','#8a6a48'],r*.52,r*.13)
  if(kind==='pie'){disc(x,y,r*.6,'#9a6a37',r*.36);disc(x,y,r*.42,'#ead9a4',r*.22)}
  if(low)for(let i=0;i<20;i++)disc(x-r*.6+rnd()*r*1.2,y+r*(.26-.6*rnd()),r*.13,(kind==='beet'?['#b02a4c','#5c3527','#7e8a43','#d65b77']:['#cdb79a','#6b8a3c','#d88b9b','#87613f'])[i%4])
  if(kind==='dog')for(const i of [-1,0,1]){const a=x+i*r*.42,b=y+i*r*.36;line([[a-r*.4,b-r*.42],[a+r*.4,b+r*.42]],'#d79a55',r*.36);line([[a-r*.42,b-r*.44],[a+r*.42,b+r*.44]],'#8d3a22',r*.14)}
  if(kind==='cone'){fill([[x-r*.75,y+r*.8],[x+r*.1,y-r*.3],[x+r*.4,y+r*.1]],'#d9a05a');disc(x+r*.42,y-r*.32,r*.36,'#e4e8ee');disc(x+r*.68,y-r*.52,r*.2,'#f4f6f8')}
  if(kind==='sweet'||kind==='waffle'){
   for(let i=0;i<6;i++)disc(x+r*.27*Math.cos(i*1.047),y+r*.27*Math.sin(i*1.047),r*.42,'#cf8a3c')
   for(let i=-4;i<5;i++)for(const s of [-1,1]){const h=Math.sqrt(Math.max(0,.36-(i*.107)**2))*r,a=x+i*r*.088,b=y-s*i*r*.06;line([[a-s*.563*h,b-.826*h],[a+s*.563*h,b+.826*h]],'#a9662a',Math.max(.6,r*.025))}
   if(kind==='sweet'){disc(x-r*.1,y+r*.1,r*.2,'#f3efe8');disc(x+r*.2,y-r*.1,r*.18,'#7d1f35')}else spots(x,y,24,['#f0e6da','#c33b2e','#7f3d5b','#e2ae4b','#5a7a3a'],r*.6,r*.085)
  }
  if(kind==='meat'){disc(x-r*.18,y+r*.16,r*.42,'#c9a585');for(let i=0;i<5;i++)disc(x+r*(.05+.2*(i%3)),y-r*(.52-.2*Math.floor(i/3)),r*.15,'#dcb64a');for(let i=0;i<6;i++)disc(x+r*(.3+.18*(i%2)),y+r*(.06+.2*Math.floor(i/2)),r*.13,'#6b3a22');disc(x+r*.08,y-r*.03,r*.15,'#6d1b36');disc(x-r*.5,y-r*.22,r*.18,'#9aab4c')}
  if(kind==='sushi')spots(x,y,44,['#e07a54','#f0e4d4','#c23a36','#e9b89a','#7d9148'],r*.72,r*.1)
  if(kind==='gravlax')spots(x,y,30,['#dc7f52','#d9b34a','#7d9a44','#efe2c8','#4c3b63'],r*.66,r*.12)
  if(kind==='semla'){disc(x,y+r*.08,r*.46,'#b87a44');disc(x-r*.03,y,r*.38,'#e9d6cf')}
  if(kind==='bun')for(let i=4;i>0;i--)disc(x,y,r*.1*i,i%2?'#7a4420':'#c98947')
 }
 {// 黒枠の品書き。
  const [x,y]=at.menu;paper(at.menu,'#eef1f5')
  text('NORDIC MENU',x+112,y+88,14,{weight:700});text('KIDS MENU',x+440,y+82,14,{weight:700});text('(Only kids 12 and under　12歳以下のお子様専用)',x+440,y+93,8.6,{weight:600})
  const column=(list,X,Y,gap,fit)=>{for(const [kind,en,ja,price] of list){
   if(kind==='#'){text(en[0],X,Y+16,14,{weight:700});Y+=30;continue}
   if(kind)dish(kind,X-48,Y+30,kind==='dog'?30:34)
   for(const t of en){text(t,X,Y+8,8.7,{weight:700,fit});Y+=9.6}
   Y+=4.5;for(const t of ja){text(t,X,Y+8,8.9,{fit});Y+=9.9}
   if(price){text(price,X,Y+8,9.4);Y+=10}
   Y+=gap}}
  column(left,x+112,y+104,7.6,238);column(right,x+440,y+104,10.6,254);logo(x+536,y+878,27,'#202226')
 }
 {// 卓上の飲み物の表。
  const [x,y]=at.drink;paper(at.drink,'#f2f3f5')
  text('ドリンクメニュー',x+22,y+24,8.6,{weight:700});text('DRINK MENU',x+22,y+35,7);logo(x+306,y+14,14,'#202226')
  drinks.forEach(([head,list],i)=>{
   const X=x+22+i*130;let Y=y+66
   const bar=t=>{paper([X,Y,120,8],'#232a28');text(t,X+2,Y+6.6,6,{ink:'#d5dad8',fit:116});Y+=14}
   if(head)bar(head)
   for(const r of list){
    if(r[0]==='SOLD'){paper([X-6,Y-1,130,21],'#d9d6cb');text('Sold Out',X+16,Y+15,15,{ink:'#1c1c22'});Y+=25;continue}
    if(r[0]==='#'){Y+=8;bar(r[1]);continue}
    text(r[0],X,Y+6,6.2,{weight:700,fit:122});text(r[1],X,Y+13.4,6,{fit:122});text(r[2],X,Y+20.4,5.8,{fit:124});Y+=27
   }
  })
  text('無料のお水のご提供は行っておりませんのでご了承ください。',x+210,y+526,8,{align:'center',weight:700,fit:330});text('Please note that we do not provide complimentary water.',x+210,y+537,7.4,{align:'center',fit:330})
  text('外部からの飲み物や食べ物の持ち込みは禁止です。',x+210,y+556,8,{align:'center',weight:700,fit:330});text('No outside food and drinks allowed.',x+210,y+567,7.4,{align:'center',fit:330})
 }
 // 正面回廊の左端の壁に付く白い立体文字。横に組み、立体側で右へ90度回す。
 text('The Nordic Food Bar',at.en[0]+4,at.en[1]+64,82,{ink:'#fff',weight:700,fit:832});text('ノルディック・フードバー',at.ja[0]+4,at.ja[1]+66,72,{ink:'#fff',weight:600,fit:832})
 {const [x,y]=at.arrow;for(let i=0;i<3;i++)line([[x+66+i*76,y+14],[x+16+i*76,y+60],[x+66+i*76,y+106]],'#fff',13)}
 paper(at.logo,'#191a1c');logo(at.logo[0]+24,at.logo[1]+40,68,'#f6f4ee')
 {const [x,y]=at.order;paper(at.order,'#f4f5f4');text('ORDER',x+26,y+44,36);text('注文',x+26,y+84,36)}
 {const [x,y]=at.vip,[a,b]=at.winter;paper(at.vip,'#f1ece6');paper(at.winter,'#f1ece6');text('VIP Meeting Room',x+8,y+84,20,{ink:'#4b4542',fit:160});paper([x+8,y+20,84,20],'rgba(75,69,66,.42)');text('Winter',a+100,b+53,33,{ink:'#4b4542',align:'center',fit:98})}
 // 読めない版面は、文字にせず行の濃淡だけを残す。
  // 読めない文の場所の控え。線や点で文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。
 const lines=()=>{},faint=''
 {const [x,y,w]=at.note;paper(at.note,'#ece9df');lines(x+16,y+20,w-32,12,14,6,'rgba(150,120,60,.38)')}
 {const [x,y]=at.boardLeft;paper(at.boardLeft,'#f4f1ec');logo(x+16,y+18,30,'#23262b')
  ;['skagen','waffle','beet','gravlax','blue','sushi','herring','meat','dog','sweet'].forEach((k,i)=>{dish(k,x+216,y+38+i*48,17);lines(x+246,y+22+i*48,86,5,7,3,faint)})
  ;['sweet','sweet','semla','semla'].forEach((k,i)=>{dish(k,x+352,y+44+i*42,14);lines(x+374,y+34+i*42,72,3,8,3,faint)});lines(x+374,y+212,72,14,11,3,faint)
  ;['pie','bun','cone'].forEach((k,i)=>dish(k,x+352,y+384+i*42,13))}
 {const [x,y]=at.boardRight;paper(at.boardRight,'#f4f1ec');for(let i=0;i<9;i++){disc(x+52,y+26+i*25,6,['#b9814a','#7d3b33','#caa45c'][i%3]);lines(x+68,y+20+i*25,56,2,8,3,faint)}for(let i=0;i<4;i++){disc(x+156,y+30+i*30,6,'#b98d5c');lines(x+170,y+24+i*30,52,2,8,3,faint)}}
 const map=new T.CanvasTexture(board);map.anisotropy=mobile?4:8
 return map
}
