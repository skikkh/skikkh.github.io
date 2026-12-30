// 好きやねん大阪 WEST SIDE の看板・献立・札。会期前期（7月の店の交代より前）に読めた文字だけを描く。
// 品名と税込価格は、正面の硝子の献立と同じ5月25日の版。値段を確かめられない品には書かない。
// 写真は貼らず、料理は皿と形だけ。店のキャラクター、人物、判別できない細字は描かない。
import {artist} from './wind-food-print.js'
const gothic='"Hiragino Kaku Gothic ProN","Noto Sans CJK JP","Yu Gothic",sans-serif',latin='"Avenir Next","Century Gothic","Helvetica Neue",Arial,sans-serif'
export const brush='"HiraMinProN-W6","Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif'
const ink='#1b1715',cream='#f5efdd'
// 1行を幅と高さの枠に合わせる。
export function line(c,s,x,y,w,h,col=ink,{font=gothic,bold=700,align='center',edge}={}){
 c.save();c.font=bold+' '+h+'px '+font;c.textBaseline='middle';c.textAlign='left'
 const m=Math.max(1,c.measureText(s).width),k=Math.min(1,w/m),o=align==='left'?0:align==='right'?w-m*k:(w-m*k)/2
 c.translate(x+o,y+h*.52);c.scale(k,1)
 if(edge){c.strokeStyle=edge;c.lineWidth=h*.16;c.lineJoin='round';c.strokeText(s,0,0)}
 c.fillStyle=col;c.fillText(s,0,0);c.restore()
}
// 縦書き。長音と小書きは縦の形に置く。
export function tall(c,s,x,y,h,size,col=ink,{font=brush,bold=700}={}){
 const n=[...s],p=h/n.length
 c.save();c.font=bold+' '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col
 n.forEach((g,i)=>{c.save();c.translate(x,y+p*(i+.5));if(g==='ー')c.rotate(Math.PI/2);else if('ゃゅょっャュョッ'.includes(g))c.translate(size*.1,-size*.1);c.fillText(g,0,0);c.restore()})
 c.restore()
}
// 料理。d は中心と大きさだけを受け取る。
function dish(c,kind,x,y,s){
 const {oval,box,shape,line:draw,sweets,bowl}=artist(c)
 c.save();c.translate(x,y);c.scale(s,s)
 const plate=(w=95,h=60)=>{oval(0,6,w,h,'#0003');oval(0,0,w,h,'#f7f5ee');oval(0,1,w*.82,h*.8,'#ebe7da')}
 const dots=(n,w,h,cols,r=4)=>{for(let j=0;j<n;j++){const a=j*2.4,q=Math.sqrt((j+.5)/n);oval(Math.sin(a)*q*w,Math.cos(a)*q*h,r,r*.7,cols[j%cols.length],a)}}
 if(kind==='beef'||kind==='udon'||kind==='western'){c.scale(.38,.38);bowl(kind==='beef'?'bowl':kind)}
 else if(kind==='kake'){oval(0,0,95,62,'#dfe9f2');oval(0,-2,82,51,'#d9a75f');for(let j=0;j<9;j++)draw('#fbf1d8',6,'M'+(-58+j*13)+',-26q-14,26 4,54');dots(18,20,10,['#5f8b36','#8fae4c'],3)}
 else if(kind==='don'){oval(0,0,95,62,'#e3ecf4');oval(0,-3,82,51,'#f3cf6b');dots(34,66,38,['#f8e39a','#d99a35','#c98330','#f6d878'],8);dots(10,22,12,['#5f8b36'],3)}
 else if(kind==='katsu'){plate();for(let j=0;j<5;j++){oval(-46+j*22,8,12,27,'#b8752e');oval(-44+j*22,8,8,23,'#d9994a')}oval(38,-24,30,17,'#c7d98a')}
 else if(kind==='curry'){plate(98,60);oval(-34,-6,42,33,'#fbf7ea');oval(26,8,56,37,'#8a4f1d');dots(16,40,18,['#a4672b','#6d3a14'],6)}
 else if(kind==='curryK'){plate(98,60);oval(-34,-8,42,32,'#fbf7ea');oval(22,12,58,33,'#8a4f1d');for(let j=0;j<4;j++)oval(-12+j*20,-6,10,24,j%2?'#d9994a':'#c17f36')}
 else if(kind==='hamburg'){plate(98,60);oval(-6,8,52,31,'#5a2a14');oval(-10,2,40,20,'#74391c');oval(46,-20,26,16,'#7c9c46');oval(-50,-22,22,14,'#f3e2a0')}
 else if(kind==='karaage'){plate();dots(9,46,24,['#b8702a','#9c5a1e','#cb8437'],17);oval(50,-22,26,15,'#a9c56b')}
 else if(kind==='iron'){oval(0,6,100,58,'#8a5a34');oval(0,0,88,48,'#25211f');oval(0,-3,66,35,'#a4622a');for(let j=0;j<6;j++)draw(j%2?'#f7eed8':'#5b2c17',4,'M'+(-54+j*20)+',-20l14,34');dots(18,48,22,['#e6b99a','#d98d6a'],7)}
 else if(kind==='pasta'){plate(98,60);for(let j=0;j<8;j++)draw('#ecca72',7,'M'+(-66+j*17)+',-18q18,18 4,40');dots(26,38,20,['#a63a22','#8b2c18','#c35a35'],7)}
 else if(kind==='soba'){oval(0,0,95,62,'#e8e2d2');oval(0,-2,80,49,'#7a4a24');for(let j=0;j<8;j++)draw('#d8b27a',6,'M'+(-52+j*14)+',-24q-12,24 4,50');oval(20,-12,30,15,'#b77a58');dots(12,16,9,['#6f9a3d'],3)}
 else if(kind==='zaru'){box(-86,-44,172,88,'#6b4a2c');box(-76,-36,152,72,'#a88a55');for(let j=0;j<12;j++)draw('#8a7a66',6,'M'+(-62+j*11)+',-26q8,24 -4,50')}
 else if(kind==='ramen'){oval(0,0,95,62,'#b8332a');oval(0,-3,82,50,'#d9a04e');for(let j=0;j<7;j++)draw('#f1d694',6,'M'+(-46+j*14)+',-22q-10,22 6,46');oval(-26,-8,27,18,'#c88d6a');oval(28,6,18,13,'#f4c04f');dots(10,14,8,['#6f9a3d'],3)}
 else if(kind==='pizza'){shape('#c98a3e','M-92,-30L78,-46L96,28L-78,48Z');shape('#e9b44f','M-84,-25L73,-40L89,23L-72,42Z');dots(30,70,28,['#c23a24','#f6e3a2','#4f7a34','#d9552f'],8)}
 else if(kind==='pizzaW'){shape('#c98a3e','M-92,-30L78,-46L96,28L-78,48Z');shape('#f2d27a','M-84,-25L73,-40L89,23L-72,42Z');dots(30,70,28,['#fbefc6','#f0c45c','#fff6da'],9)}
 else if(kind==='crepe'){shape('#dca45c','M-62,-34L4,74L66,-34Z');oval(0,-36,60,26,'#fff8ea');dots(9,44,15,['#d8333a','#f4b63c','#6b3a22'],9)}
 else if(kind==='crepeW'){shape('#dca45c','M-62,-34L4,74L66,-34Z');oval(0,-36,60,26,'#fff8ea');dots(9,44,15,['#fff','#5a3420','#fff3d8'],9)}
 else if(kind.startsWith('soft')){const k={softB:['#3f8fd8','#e0445a'],softY:['#f3e29a','#eed98a'],softR:['#df4256','#c93549'],softW:['#fff9ea','#f1e8d2'],softU:['#4aa9e6','#3a93d4']}[kind];shape('#d29b52','M-26,12L0,82L26,12Z');for(let j=0;j<5;j++)oval(0,14-j*19,34-j*6.4,14,k[j%2],-.16)}
 else if(kind==='dog'){oval(0,8,86,30,'#c98a45');oval(0,-2,82,20,'#e4b06a');oval(0,-6,84,13,'#a9462a');for(let j=0;j<8;j++)draw('#f7d95a',5,'M'+(-66+j*17)+',-14l9,16')}
 else if(kind==='dogW'){oval(0,8,86,30,'#c98a45');oval(0,-2,82,20,'#e4b06a');oval(0,-6,84,13,'#a9462a');dots(12,62,9,['#fff4dc','#f2a08c','#4f7a34'],9)}
 else if(kind==='omu'){plate(98,60);oval(0,2,68,36,'#f4c43c');oval(-8,-4,48,20,'#f9d765');draw('#b52c1f',9,'M-42,2q22,-22 44,0t44,-2')}
 c.restore()
}
const yen=n=>n==null?'':n.toLocaleString('ja-JP')+'円'
// 縦横に区切った献立。items は [品名, 値段, 料理]。
function grid(cols,items,{back='#22201f',tile='#2d2a28',name='#fff',price='#ffd84a',bar,cap=.25,gap=3}={}){
 return (c,w,h)=>{
  const {box}=artist(c),lines=Math.ceil(items.length/cols),W=w/cols,H=h/lines
  box(0,0,w,h,back)
  items.forEach(([s,p,k],i)=>{
   const x=(i%cols)*W,y=Math.floor(i/cols)*H,t=H*cap
   box(x+gap/2,y+gap/2,W-gap,H-gap,tile)
   dish(c,k,x+W/2,y+(H-t)*.52,Math.min(W/205,(H-t)/(k.startsWith('soft')?160:k.startsWith('crepe')?140:114)))
   if(bar)box(x+gap/2,y+H-t,W-gap,t-gap/2,Array.isArray(bar)?bar[Math.floor(i/cols)%bar.length]:bar)
   const two=p!=null&&t>20,q=two?t*.52:Math.min(t*.74,W*.13)
   line(c,s,x+W*.05,y+H-t+(two?t*.03:(t-q)/2),W*.9,q,name)
   if(p!=null)if(two)line(c,yen(p),x+W*.05,y+H-t*.45,W*.9,t*.42,price,{bold:800})
  })
 }
}
const screen=(back,draw)=>(c,w,h)=>{const {box}=artist(c);box(0,0,w,h,back);draw(c,w,h,artist(c))}
// 店の上の板には品名だけが入る。値段は店先の立て看板に書く。
const names=(cols,items,o)=>grid(cols,items.map(([s,k])=>[s,null,k]),o)
// 店ごとの左の板・画面・右の板。名門・万福・横綱・LARGO とぎふやの右の板は会期前期の映像、ほかは開業時の写真。
export const menus={
 meimon:[
  names(2,[['ねぎ玉牛丼','beef'],['チーズ牛丼','beef'],['チーズ牛カレー','curry'],['ほうれん草カレー','curry'],['牛＆焼き鯖定食','katsu'],['牛皿定食','beef']],{tile:'#151313',bar:['#151313','#151313','#14409c']}),
  screen('#c9925d',(c,w,h,{box})=>{box(0,h*.72,w*.75,h*.28,'#cfe3ee');box(w*.75,0,w*.25,h,'#6a3524');dish(c,'kake',w*.13,h*.19,.42);dish(c,'don',w*.54,h*.24,.36);dish(c,'beef',w*.34,h*.48,h/175);line(c,'牛皿定食',w*.05,h*.75,w*.38,h*.2,ink,{font:brush});line(c,'Beef plate set meal',w*.46,h*.78,w*.26,h*.08,ink);tall(c,'定食＆',w*.93,h*.04,h*.46,h*.15,'#cfe8f4');tall(c,'セット',w*.82,h*.26,h*.5,h*.17,'#cfe8f4')}),
  screen('#1a1716',(c,w,h,{box})=>{dish(c,'beef',w*.42,h*.22,w/215);tall(c,'牛丼',w*.86,h*.04,h*.4,w*.2,'#fff');box(0,h*.5,w,h*.5,'#f3c531');dish(c,'curry',w*.62,h*.73,w/235);tall(c,'カレー',w*.12,h*.54,h*.38,w*.17,ink);line(c,'肉2倍 牛カレー',w*.34,h*.89,w*.63,h*.08,'#b3261c',{edge:'#fff'})})
 ],
 manpuku:[
  (c,w,h)=>{const a=names(4,[['万博スペシャルうどん','udon'],null,['明太ぶっかけうどん','kake'],['鶏玉ぶっかけうどん','kake'],['きつねうどん','kake'],['カレーうどん','curry'],['かき揚げうどん','udon'],['海老天うどん','udon']].map(o=>o??['','']),{back:'#101a33',tile:'#18284c'}),{box}=artist(c);a(c,w,h);box(0,0,w/2,h/2,'#dce7ec');dish(c,'udon',w*.3,h*.2,h/330);line(c,'万博',w*.02,h*.21,w*.11,h*.1,'#a3231d',{font:brush});line(c,'スペシャルうどん',w*.03,h*.32,w*.44,h*.13,'#a3231d',{font:brush,edge:'#fff'})},
  screen('#cfe0ec',(c,w,h,{oval})=>{oval(w*.2,h*.42,w*.18,h*.4,'#f0c531');tall(c,'カレー',w*.2,h*.08,h*.55,h*.24,ink);tall(c,'うどん',w*.2,h*.62,h*.34,h*.12,ink);dish(c,'curry',w*.66,h*.5,h/140);oval(w*.31,h*.8,h*.085,h*.085,'#e0483a');oval(w*.4,h*.8,h*.085,h*.085,'#2c8ea0');line(c,'温',w*.28,h*.74,w*.06,h*.11,'#fff');line(c,'冷',w*.37,h*.74,w*.06,h*.11,'#fff')}),
  names(4,[['牛・天ぷら相盛り丼','don'],['親子丼','don'],['かつ丼','don'],['黒毛和牛丼','beef'],['肉玉ぶっかけうどん','kake'],['大阪名物かすうどん','kake'],['万博スペシャルうどん','udon'],['なにわうどん','udon']],{back:'#101a33',tile:'#18284c'})
 ],
 gifuya:[
  names(1,[['ハンバーグ定食','hamburg'],['おろしハンバーグ定食','hamburg'],['ハンバーグ唐揚げ定食','hamburg']],{back:'#efe9dc',tile:'#fbf8ef',name:ink,price:'#c22a1e'}),
  screen('#b9d3e4',(c,w,h,{box})=>{dish(c,'pasta',w*.6,h*.42,h/125);tall(c,'淡路牛',w*.17,h*.06,h*.46,h*.15,ink);tall(c,'ボロネーゼ',w*.07,h*.08,h*.72,h*.14,ink);line(c,'1,280円',w*.5,h*.76,w*.45,h*.2,'#c9291c',{bold:900,edge:'#fff'});box(0,h*.985,w,h*.015,'#fff')}),
  names(1,[['中華そば','ramen'],['冷やし担々麺','ramen'],['濃厚つけ麺','zaru']],{back:'#efe9dc',tile:'#fbf8ef',name:ink}),
  // 間仕切りの向こうの1枚は文字を読めないため、料理の形だけにする。
  names(3,[['','ramen'],['','ramen'],['','hamburg'],['','ramen'],['','zaru'],['','omu']],{back:'#efe9dc',tile:'#fbf8ef',cap:.06})
 ],
 yokozuna:[
  names(2,[['和牛肉吸い定食','kake'],['お好み焼き（豚玉）','iron'],['唐揚げ定食','karaage'],['ヒレかつ定食','katsu']],{back:'#f0df9a',tile:'#a62a1f',bar:['#9d1f1a','#4a2b86']}),
  screen('#a3372a',(c,w,h,{box})=>{dish(c,'iron',w*.5,h*.4,h/140);box(0,h*.82,w,h*.18,'#d2355c');line(c,'大阪名物',w*.02,h*.85,w*.12,h*.11,'#fff');line(c,'お好み焼き（豚玉）',w*.15,h*.83,w*.5,h*.15,'#fff',{bold:800});line(c,'Okonomiyaki (Pork)',w*.67,h*.86,w*.3,h*.08,'#fff')}),
  names(2,[['和牛肉カレーそば','soba'],['天ざるそば','zaru'],['クリームコロッケカレー','curryK'],['かつカレー','curryK']],{back:'#f0df9a',tile:'#d8cba4',bar:['#9d1f1a','#c98a1e']})
 ],
 largo:[
  names(5,[['ホイップクリーム','crepeW'],['チョコホイップ','crepeW'],['キャラメルホイップ','crepeW'],['カスタードホイップ','crepe'],['プラリネキャラメル','crepeW'],['マンゴークリームチーズ','crepe'],['チョコバナナ','crepeW'],['りんごキャラメルカスタード','crepe'],['ピーチ＆ピーチ','crepe'],['いちごカスタード','crepe'],['いちごチョコバナナ','crepe'],['いちごピスタチオ','crepe'],['ダブルストロベリー','crepe'],['大阪ミックスジュース','crepe']],{back:'#c9e6dc',tile:'#f8f8f4',name:ink,price:'#b8486a',cap:.3}),
  screen('#36b4dc',(c,w,h,{box})=>[['26','明太マヨ','dogW'],['27','クワトロチーズカレー','dogW'],['28','スパイシーサルサ','dog']].forEach(([n,s,k],i)=>{const x=w*(.03+.32*i),W=w*.3;box(x,h*.12,W,h*.8,'#d9ecf4');box(x,h*.12,W*.24,h*.14,'#ee8a32');line(c,n,x+W*.02,h*.13,W*.2,h*.12,'#fff',{bold:800});line(c,'HOT DOG',x+W*.3,h*.14,W*.6,h*.08,'#5a6a70',{font:latin});dish(c,k,x+W/2,h*.47,W/205);line(c,'ホットドッグ',x,h*.71,W,h*.07,ink);line(c,s,x+W*.03,h*.8,W*.94,h*.1,ink)})),
  names(5,[['万博ソフト','softB'],['バニラ×大阪ミックスジュース','softY'],['バニラ×ベリー','softR'],['大阪ミックスジュース','softY'],['ベリー','softR'],['ブルーハワイ','softU'],['バニラ','softW'],['スタンダード','dog'],['カレーキャベツ','dog'],['フィッシュフライ','dogW'],['クワトロチーズ','dogW'],['明太マヨ','dogW'],['クワトロチーズカレー','dogW'],['スパイシーサルサ','dog']],{back:'#c9e6dc',tile:'#f8f8f4',name:ink,price:'#2f86b4',cap:.3})
 ],
 craftman:[
  names(2,[['マルゲリータ','pizza'],['大阪スパイスカレーピッツァ','pizza'],['ペパロニピッツァ','pizza'],['照焼チキンピッツァ','pizza']],{back:'#e9eef0',tile:'#e9eef0',bar:'#16355c'}),
  names(3,[['マルゲリータ','pizza'],['大阪スパイスカレーピッツァ','pizza'],['ペパロニピッツァ','pizza']],{back:'#bfe0ea',tile:'#191919',cap:.2}),
  names(2,[['海老・蟹ジェノベーゼピッツァ','pizza'],['クワトロフォルマッジ','pizzaW'],['ジャーマンポテトピッツァ','pizzaW'],['ベジタブルピッツァ','pizza']],{back:'#e9eef0',tile:'#e9eef0',bar:'#16355c'})
 ]
}
// 店の右端へ突き出す行灯。正面と側面に同じ文字が入る。
const lamp=draw=>(c,w,h)=>{const {box}=artist(c);box(0,0,w,h,cream);draw(c,w,h,artist(c))}
export const signs={
 meimon:lamp((c,w,h)=>{tall(c,'北新地 肉料理',w*.5,h*.1,h*.42,w*.21);tall(c,'名門',w*.5,h*.54,h*.36,w*.5)}),
 manpuku:lamp((c,w,h)=>{tall(c,'万福うどん',w*.5,h*.1,h*.72,w*.42)}),
 gifuya:lamp((c,w,h)=>{c.strokeStyle=ink;c.lineWidth=w*.03;c.beginPath();for(let i=0;i<7;i++){const t=Math.PI*(i/3+.5);c[i?'lineTo':'moveTo'](w*.5+w*.25*Math.cos(t),h*.16+w*.25*Math.sin(t))}c.stroke();tall(c,'味自慢',w*.5,h*.105,h*.11,h*.034);tall(c,'新世界',w*.67,h*.27,h*.17,w*.17);tall(c,'大阪',w*.33,h*.29,h*.12,w*.17);tall(c,'ぎふや',w*.5,h*.46,h*.46,w*.5)}),
 yokozuna:lamp((c,w,h)=>{tall(c,'日本一の',w*.68,h*.11,h*.27,w*.2);tall(c,'串かつ',w*.34,h*.15,h*.23,w*.2);tall(c,'横綱',w*.5,h*.4,h*.38,w*.6);line(c,'よこづな',w*.2,h*.81,w*.6,h*.05,ink,{font:brush})}),
 largo:lamp((c,w,h)=>{knot(c,w*.5,h*.19,w*.3);c.save();c.translate(w*.5,h*.6);c.rotate(Math.PI/2);line(c,'LARGO',-h*.28,-w*.2,h*.56,w*.4,ink,{font:latin,bold:600});c.restore()}),
 craftman:lamp((c,w,h)=>{c.save();c.translate(w*.5,h*.5);c.rotate(Math.PI/2);line(c,'CRAFTMAN',-h*.4,-w*.36,h*.8,w*.34,ink,{font:latin,bold:800});line(c,'UMAMI',-h*.2,w*.03,h*.46,w*.3,ink,{font:latin,bold:800});c.restore()})
}
// LARGO の、4つの輪を編んだ印。
function knot(c,x,y,r){
 c.save();c.translate(x,y);c.strokeStyle='#79a28c';c.lineWidth=r*.13;c.lineCap='round'
 for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(-r*.1,-r*.08);c.bezierCurveTo(-r*.7,-r*.35,-r*.5,-r*1.1,0,-r*.72);c.bezierCurveTo(r*.42,-r*.42,r*.5,-r*.95,r*.86,-r*.62);c.stroke()}
 c.restore()
}
export const window2=(ja,en,arrow)=>(c,w,h)=>{const {box,shape}=artist(c);box(0,0,w,h,'#f6f4ef');line(c,ja,w*.08,h*.12,w*.84,h*(arrow?.38:.46),ink,{bold:800});line(c,en,w*.2,h*(arrow?.52:.64),w*.6,h*.16,ink,{font:latin});if(arrow)shape('#d4392e','M'+[w*.08,h*.95,w*.24,h*.72,w*.24,h*.8,w*.92,h*.8,w*.92,h*.95].reduce((s,v,i)=>s+(i%2?',':i?'L':'')+v.toFixed(1),'')+'Z')}
const tray=(c,x,y,s,col)=>{const {shape,box}=artist(c);c.save();c.translate(x,y);c.scale(s,s);shape(col,'M-34,-12L34,-12Q30,22 14,26L-14,26Q-30,22 -34,-12Z');box(-42,30,84,6,col);c.strokeStyle=col;c.lineWidth=5;c.strokeRect(-54,-34,108,84);c.restore()}
export const returnSign=(c,w,h)=>{const {box}=artist(c);box(0,0,w,h,'#eef2f6');tray(c,w*.15,h*.46,h/170,'#5b4630');line(c,'返却口',w*.32,h*.14,w*.6,h*.6,'#4b3a28',{bold:800})}
export const returnStand=(c,w,h)=>{const {box}=artist(c);box(0,0,w,h,'#1b1b1c');box(w*.07,h*.015,w*.86,h*.9,'#eef1f3');tray(c,w*.5,h*.1,w/235,ink);tall(c,'返却口',w*.5,h*.2,h*.5,w*.5,ink,{font:gothic,bold:800})}
export const water=(c,w,h)=>{const {box,oval,shape}=artist(c);box(0,0,w,h,'#f4f5f4')
 for(const [y,ja,k] of [[.02,'給水所','#23407e'],[.52,'手洗い所','#5fb2c4']]){
  c.strokeStyle=k;c.lineWidth=w*.045;c.strokeRect(w*.17,h*(y+.03),w*.66,h*.29)
  shape(k,'M'+[w*.28,h*(y+.13),w*.58,h*(y+.13),w*.66,h*(y+.17),w*.66,h*(y+.2),w*.56,h*(y+.2),w*.56,h*(y+.17),w*.28,h*(y+.17)].reduce((s,v,i)=>s+(i%2?',':i?'L':'')+v.toFixed(1),'')+'Z')
  box(w*.42,h*(y+.08),w*.05,h*.05,k);oval(w*.61,h*(y+.235),w*.035,h*.018,k)
  line(c,ja,w*.1,h*(y+.36),w*.8,h*.085,k)
 }}
// 店先の立て看板。読めた見出しと品目だけを、板の色と並びで描く。
const stand=(title,back,cols,items,opt)=>(c,w,h)=>{const {box}=artist(c);box(0,0,w,h,opt?.frame??'#1c1a19');c.save();c.translate(w*.03,h*.02);c.beginPath();c.rect(0,0,w*.94,h*.96);c.clip();box(0,0,w,h,back);line(c,title,w*.05,h*.015,w*.84,h*.075,opt?.head??ink,{bold:800,font:opt?.font??gothic});c.translate(0,h*.1);grid(cols,items,{back,tile:back,name:opt?.name??ink,price:opt?.price??'#b3261c',cap:.34,gap:2})(c,w*.94,h*.86);c.restore()}
export const stands={
 meimon:stand('牛丼 カレー 定食','#262220',2,[['牛丼',800,'beef'],['ねぎ玉牛丼',1000,'beef'],['キムチ牛丼',1000,'beef'],['チーズ牛丼',1000,'beef'],['黒毛和牛 牛カレー',1090,'curry'],['とんかつカレー',1100,'curryK'],['牛皿定食',900,'beef'],['牛＆焼き鮭定食',1100,'katsu']],{head:'#fff',name:'#fff',price:'#ffd84a'}),
 manpuku:stand('冷・温 うどん','#e8d9b8',3,[['ぶっかけうどん',1000,'kake'],['おろしぶっかけ',1150,'kake'],['きつねぶっかけ',1200,'kake'],['鶏玉ぶっかけ',1300,'kake'],['明太ぶっかけ',1570,'kake'],['海老天ぶっかけ',1600,'udon'],['かけうどん',1000,'kake'],['わかめうどん',1170,'kake'],['鶏天うどん',1370,'udon'],['カレーうどん',1400,'curry'],['かすうどん',1570,'kake'],['たぬきうどん',1670,'kake']]),
 gifuya:stand('中華そば 洋食','#ead8b0',2,[['中華そば',1100,'ramen'],['豚骨ラーメン',1180,'ramen'],['チャーシュー麺',1380,'ramen'],['冷やし中華',1000,'ramen'],['ハンバーグ定食',1580,'hamburg'],['ハンバーグ唐揚げ定食',1480,'hamburg'],['淡路牛ボロネーゼ',980,'pasta'],['明太子クリームパスタ',1480,'pasta']]),
 yokozuna:stand('横綱メニュー','#d8672a',3,[['和牛肉吸い定食',1280,'kake'],['お好み焼き（豚玉）',980,'iron'],['新世界焼きそば',1050,'iron'],['唐揚げ定食',980,'karaage'],['ヒレかつ定食',1680,'katsu'],['天ざるそば',1380,'zaru'],['和牛肉そば',1250,'soba'],['韓国冷麺',1150,'soba'],['ビーフカレー',880,'curry'],['唐揚げカレー',1180,'curryK'],['ハンバーグカレー',1280,'curry'],['ヒレかつカレー',1480,'curryK']],{name:'#fff',price:'#ffe27a',head:'#fff'}),
 largo:stand('CREPE / SOFT SERVE ICE CREAM','#d9ecdd',3,[['大阪ミックスジュース',1450,'crepe'],['チョコバナナ',980,'crepeW'],['いちごカスタード',1000,'crepe'],['いちごチョコバナナ',1100,'crepe'],['マンゴークリームチーズ',950,'crepe'],['ピーチ＆ピーチ',1000,'crepe'],['万博ソフト',700,'softB'],['バニラ＆ベリー',660,'softR'],['ブルーハワイ',660,'softU'],['スタンダード',700,'dog'],['クワトロチーズ',900,'dogW'],['スパイシーサルサ',1000,'dog']],{font:latin}),
 craftman:stand('CRAFT PIZZA','#ede7da',3,[['マルゲリータ',980,'pizza'],['大阪スパイスカレーピッツァ',880,'pizza'],['ペパロニピッツァ',null,'pizza'],['照焼チキンピッツァ',880,'pizza'],['クワトロフォルマッジ',null,'pizzaW'],['ジャーマンポテトピッツァ',880,'pizzaW'],['ベジタブルピッツァ',null,'pizza'],['スタンダードオムライス',1000,'omu'],['フライドポテト',500,'karaage']],{font:latin})
}
// ぎふやの台の前の縦長の品書き。左から2〜5枚目の文字が読めた。1枚目は料理だけにする。
export const slips=[['','hamburg'],['チーズハンバーグ定食','hamburg'],['ヒレかつ定食','katsu'],['ハンバーグ定食','hamburg'],['ヒレ＆クリームコロッケ定食','katsu']].map(([s,k])=>(c,w,h)=>{const {box}=artist(c);box(0,0,w,h,'#efe5cf');dish(c,k,w*.5,h*.76,w/205);if(!s)return;const cut=s.length>8?s.lastIndexOf('定食'):s.length;tall(c,s.slice(0,cut),w*.68,h*.05,Math.min(h*.55,h*.075*cut),Math.min(w*.2,h*.55/cut));if(cut<s.length)tall(c,s.slice(cut),w*.3,h*.06,h*.2,w*.21)})
// 抜き文字。背景は透明。
export const cuts={
 meimon:(c,w,h)=>{line(c,'北新地 肉料理',0,h*.3,w*.5,h*.4,'#1d1a18',{font:brush});line(c,'名門',w*.53,0,w*.47,h*.98,'#1d1a18',{font:brush})},
 manpuku:(c,w,h)=>{line(c,'万福うどん',0,0,w,h,'#1d1a18',{font:brush})},
 gifuya:(c,w,h)=>{line(c,'新世界',w*.2,0,w*.6,h*.38,'#2a211b',{font:brush});line(c,'ぎふや',0,h*.36,w,h*.62,'#2a211b',{font:brush})},
 yokozuna:(c,w,h)=>{line(c,'日本一の串かつ',0,h*.22,w*.6,h*.6,'#23262a',{font:brush});line(c,'横綱',w*.63,0,w*.37,h*.98,'#23262a',{font:brush})},
 largo:(c,w,h)=>{knot(c,w*.13,h*.5,h*.4);line(c,'CREPE & SOFT SERVE ICE CREAM',w*.28,h*.02,w*.7,h*.2,'#8a6a34',{font:latin});line(c,'LARGO',w*.28,h*.3,w*.72,h*.68,'#a57a35',{font:latin,bold:600})},
 craftman:(c,w,h)=>{line(c,'CRAFTMAN',0,0,w,h*.52,'#ff7a2c',{font:latin,bold:800});line(c,'UMAMI',w*.14,h*.48,w*.72,h*.5,'#ff7a2c',{font:latin,bold:800})}
}
// 名門ののれん。布ごとの文字と、切れ目。
export const noren=(c,w,h)=>{const {box}=artist(c);box(0,0,w,h,'#f4f1ea');const n=20
 for(let i=1;i<n;i++)box(w*i/n-.6,h*.22,1.2,h*.78,'#c9c3b6')
 for(const [i,s] of [[1,'名門'],[3,'牛丼'],[5,'名門'],[7,'カレー'],[12,'定食'],[14,'名門'],[16,'牛丼'],[18,'名門']])tall(c,s,w*(i+.5)/n,h*.2,h*.7,h*(s.length>2?.23:.33))}
export const lantern=(big,small)=>(c,w,h)=>{const {box}=artist(c);box(0,0,w,h,'#fbf6ea');for(const o of [.25,.75]){if(small){tall(c,small,w*(o+.075),h*.14,h*.6,h*.085);tall(c,big,w*(o-.045),h*.36,h*.5,h*.22)}else tall(c,big,w*o,h*.1,h*.78,h*.32)}}
export const beer=(c,w,h)=>{const {box}=artist(c);box(0,0,w,h,'#ffc21c');for(const o of [.25,.75])tall(c,'一番搾り',w*o,h*.12,h*.76,h*.18,'#3a2a12')}
export const paper=(s,p,k,back='#1b4a8c')=>(c,w,h)=>{const {box}=artist(c);box(0,0,w,h,back);line(c,s,w*.05,h*.04,w*.9,h*.17,'#fff');line(c,yen(p),w*.3,h*.22,w*.65,h*.18,'#ffe06a',{bold:900});dish(c,k,w*.5,h*.7,w/215)}
