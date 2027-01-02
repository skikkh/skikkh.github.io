// アリーナ北の販売車の表示。写真で読めた文字と値段だけを描く。基準は2025年5月28日の くくる・らぽっぽ と、
// 4月と7月の写真に共通する クンテープ の表示。写真は貼らず、料理は色と形だけ。
// 電話番号、車の番号、人物、会場のキャラクターの絵は描かない。
const gothic='"Hiragino Kaku Gothic ProN","Noto Sans CJK JP","Yu Gothic",sans-serif',mincho='"HiraMinProN-W6","Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif'
const round='"Hiragino Maru Gothic ProN","Kosugi Maru","Noto Sans CJK JP",sans-serif',latin='"Avenir Next Condensed","Helvetica Neue",Arial,sans-serif',thai='"Thonburi","Leelawadee UI","Noto Sans Thai","Noto Sans CJK JP",sans-serif'
const tau=Math.PI*2,red='#b01d2c',blue='#1f3f94',green='#157a3d',ink='#17130f'
const rect=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const oval=(c,x,y,w,h,k,a=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,Math.abs(w),Math.abs(h),a,0,tau);c.fill()}
const poly=(c,p,k)=>{c.fillStyle=k;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
const stroke=(c,k,w,fn)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();fn(c);c.stroke()}
const plate=(c,x,y,w,h,r,k,edge,t=2)=>{c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();if(k){c.fillStyle=k;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=t;c.stroke()}}
// 1行を枠の幅と高さに合わせる。
function line(c,s,x,y,w,h,k=ink,{font=gothic,bold=700,align='center',edge,thick=.18,slant=0}={}){
 c.save();c.font=bold+' '+h+'px '+font;c.textBaseline='middle';c.textAlign='left'
 const m=Math.max(1,c.measureText(s).width),q=Math.min(1,w/m),o=align==='left'?0:align==='right'?w-m*q:(w-m*q)/2
 c.translate(x+o,y+h*.52);c.transform(q,0,-slant,1,0,0)
 if(edge){c.strokeStyle=edge;c.lineWidth=h*thick;c.lineJoin='round';c.strokeText(s,0,0)}
 c.fillStyle=k;c.fillText(s,0,0);c.restore()
}
// 縦書き。長音は縦へ回す。
function tall(c,s,x,y,h,size,k=ink,{font=mincho,bold=800,edge,thick=.2}={}){
 const n=[...s],p=h/n.length
 c.save();c.font=bold+' '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 for(const pass of edge?[1,0]:[0])n.forEach((g,i)=>{c.save();c.translate(x,y+p*(i+.5));if('ー〜'.includes(g))c.rotate(Math.PI/2);if(pass){c.strokeStyle=edge;c.lineWidth=size*thick;c.strokeText(g,0,0)}else{c.fillStyle=k;c.fillText(g,0,0)}c.restore()})
 c.restore()
}
const scatter=(c,n,x,y,w,h,cols,r=3,seed=1)=>{for(let j=0;j<n;j++){const a=j*2.4+seed,q=Math.sqrt((j+.5)/n);oval(c,x+Math.sin(a)*q*w,y+Math.cos(a)*q*h,r*(.7+.6*((j*7+seed)%5)/5),r*.72,cols[(j+seed)%cols.length],a)}}
// 白縁の「道頓堀くくる たこ家 KUKURU」。
function kukuru(c,x,y,w,{edge='#fff',k=ink,tag=true}={}){
 c.save();c.translate(x,y);c.scale(w/100,w/100)
 tall(c,'道頓堀',9,1,58,17,k,{edge,thick:.34})
 for(const [q,t] of [[edge,12.5],[k,6.4]]){
  stroke(c,q,t,o=>{for(const d of [22,40]){o.moveTo(d+17,3);o.quadraticCurveTo(d+4,16,d,23);o.quadraticCurveTo(d+8,30,d+15,45)}})
  stroke(c,q,t,o=>{o.moveTo(60,8);o.lineTo(81,4);o.quadraticCurveTo(66,17,58,30);o.quadraticCurveTo(76,16,84,32);o.quadraticCurveTo(84,50,67,47);o.quadraticCurveTo(60,42,69,38)})
 }
 line(c,'KUKURU',24,54,54,15,k,{font:latin,bold:800,edge,thick:.36,slant:.2})
 if(tag){c.save();c.translate(92,24);c.rotate(-.1);rect(c,-6.5,-13,13,29,edge);rect(c,-5,-11.5,10,26,'#c4212c');tall(c,'たこ家',0,-10,23,8,'#fff');c.restore()}
 c.restore()
}
// 「食と祭EXPO 大阪のれんめぐり2025」の印。
function noren(c,x,y,w,{edge='#fff',plain=false}={}){
 c.save();c.translate(x,y);c.scale(w/100,w/100)
 const e=plain?undefined:edge
 stroke(c,plain?'#fff':edge,16,o=>{o.moveTo(8,42);o.lineTo(24,72);o.moveTo(93,38);o.lineTo(78,72)})
 stroke(c,plain?red:ink,3,o=>{o.moveTo(8,42);o.lineTo(23,70);o.moveTo(15,38);o.lineTo(27,66);o.moveTo(92,38);o.lineTo(79,70);o.moveTo(85,36);o.lineTo(75,64)})
 plate(c,14,2,72,17,8,plain?'#fff':'#c4212c',e,3);line(c,'食と祭EXPO',18,3,64,14,plain?red:'#fff',{bold:800})
 line(c,'大阪',22,19,56,31,plain?'#fff':ink,{font:mincho,bold:900,edge:e,thick:.3})
 line(c,'のれんめぐり',16,49,68,18,plain?'#fff':ink,{font:mincho,bold:900,edge:e,thick:.4})
 line(c,'2025',34,66,32,13,plain?'#fff':ink,{font:mincho,bold:900,edge:e,thick:.4})
 line(c,'OSAKA FOOD FESTIVAL',18,80,64,8,plain?'#fff':'#c4212c',{font:latin,bold:800,edge:e,thick:.5})
 c.restore()
}
function lapoppo(c,x,y,w,k='#fff',since=true){
 c.save();c.translate(x,y);c.scale(w/100,w/100)
 const s='らぽっぽファーム',size=[17,16,11,16,14,10,13,13],up=[7,3,9,1,5,8,5,5];let o=0
 ;[...s].forEach((g,i)=>{line(c,g,o,up[i],size[i]*.86,size[i],k,{font:mincho,bold:600,align:'left'});o+=size[i]*.66})
 stroke(c,k,.8,q=>{q.moveTo(79,13);q.quadraticCurveTo(83,2,91,1);q.quadraticCurveTo(93,8,88,15);q.quadraticCurveTo(82,17,79,13);q.moveTo(90,9);q.quadraticCurveTo(98,8,100,14);q.quadraticCurveTo(94,17,90,14)})
 line(c,'Natural & Healthy & Beauty',30,20,44,4.6,k,{font:'"Snell Roundhand","Segoe Script",cursive',bold:500})
 if(since)line(c,'Since 1970',58,25,18,4.6,k,{font:mincho,bold:600})
 c.restore()
}
// 芋と葉の線画。らぽっぽの幕と布に繰り返す。
function leaf(c,x,y,s,a,k,t=5){c.save();c.translate(x,y);c.rotate(a);stroke(c,k,t,o=>{o.moveTo(-s,0);o.quadraticCurveTo(-s*.1,-s*.78,s,-s*.12);o.quadraticCurveTo(s*.45,s*.62,-s,0)});c.restore()}
const flag=(c,x,y,w,h)=>{rect(c,x,y,w,h,'#fff');rect(c,x,y,w,h*.17,'#b5202f');rect(c,x,y+h*.83,w,h*.17,'#b5202f');rect(c,x,y+h*.33,w,h*.34,'#24386f')}
function mug(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);stroke(c,'#e6e2d2',5,o=>{o.moveTo(14,-14);o.quadraticCurveTo(30,-10,24,16);o.lineTo(14,22)});poly(c,[[-17,-30],[17,-30],[14,34],[-14,34]],'#e9a51c');poly(c,[[-17,-30],[-6,-30],[-5,34],[-14,34]],'#f4bf3c');rect(c,-18,-36,36,17,'#fbf6e4');line(c,'SUPER "DRY"',-14,-14,28,7,'#8c1f22',{font:latin,bold:900});c.restore()}
// 赤い蛸形の器に入ったたこ焼。器の顔は描かない。
function tray(c,x,y,s,n){c.save();c.translate(x,y);c.scale(s,s);oval(c,-31,-42,20,27,ink);oval(c,-31,-42,17,24,'#c02a2c');for(const [a,b,d,e,f] of [[-54,2,9,25,.2],[50,-14,18,12,.5]]){oval(c,a,b,d+2.5,e+2.5,ink,f);oval(c,a,b,d,e,'#c02a2c',f)}kukuru(c,-43,-54,24,{edge:'#c02a2c',tag:false});poly(c,[[-54,-14],[46,-22],[60,18],[-34,42]],ink);poly(c,[[-50,-11],[43,-19],[55,15],[-32,37]],'#c5332f');for(let i=0;i<n;i++){const q=i%4,r=Math.floor(i/4);oval(c,-32+q*22+r*5,-6+r*15+q*-1.2,12,10,'#8c4a1d');oval(c,-34+q*22+r*5,-9+r*15-q*1.2,9,6,'#c98436')}for(let i=0;i<9;i++)stroke(c,'#f7ecd0',1.8,o=>{o.moveTo(-40+i*10,-8);o.lineTo(-30+i*10,16)});scatter(c,34,6,4,42,16,['#e3b58c','#d19a6c','#5f8a35','#f0d1ac'],3);c.restore()}
function nuggets(c,x,y,w,n=9){oval(c,x,y+w*.1,w,w*.56,'#0003');oval(c,x,y,w,w*.56,'#f4f1ea');oval(c,x,y,w*.84,w*.44,'#e3ded0');scatter(c,n,x,y-w*.06,w*.55,w*.26,['#a5571d','#8b4517','#bf7330'],w*.24,2)}
const balls=(c,x,y,w,h,n)=>{for(let i=0;i<n;i++){const a=(i*.618)%1,b=(i*.383)%1,r=h*.13;oval(c,x+a*w,y+b*h,r,r*.86,'#7a3f18');oval(c,x+a*w-r*.2,y+b*h-r*.24,r*.74,r*.56,['#d9a04a','#e8c377','#c67c2c'][i%3])}}
function ice(c,x,y,w,k,lite){oval(c,x,y+w*.3,w*.98,w*.3,'#0002');oval(c,x,y,w*.86,w*.62,k);scatter(c,46,x,y-w*.08,w*.74,w*.5,[lite,k,'#fff8',k],w*.1,3);poly(c,[[x-w,y+w*.14],[x+w,y+w*.14],[x+w*.6,y+w*.7],[x-w*.6,y+w*.7]],'#f6f4ef');oval(c,x,y+w*.14,w,w*.13,'#fdfcf8');oval(c,x,y+w*.08,w*.86,w*.1,k)}
function soda(c,x,y,w,cream){const h=w*1.9;poly(c,[[x-w,y-h*.5],[x+w,y-h*.5],[x+w*.68,y+h*.5],[x-w*.68,y+h*.5]],'#c9dbe6');poly(c,[[x-w*.9,y-h*.34],[x+w*.9,y-h*.34],[x+w*.66,y+h*.47],[x-w*.66,y+h*.47]],'#dfeaf0');scatter(c,30,x,y+h*.33,w*.6,h*.13,['#3f8fc4','#d8635c','#4fa5d2','#e58377'],w*.13,4);scatter(c,26,x,y,w*.7,h*.28,['#fff','#f4fafc'],w*.03,5);oval(c,x,y-h*.5,w,w*.2,'#eef5f8');oval(c,x,y-h*.5,w*.88,w*.14,'#cfe0ea');if(cream){oval(c,x-w*.2,y-h*.56,w*.62,w*.34,'#fdfaf2');oval(c,x-w*.3,y-h*.66,w*.36,w*.22,'#fff');cake(c,x+w*.4,y-h*.6,w*.5)}}
// 焼き菓子は焼き色の塊まで。形の細部は描かない。
function cake(c,x,y,w){scatter(c,11,x,y,w*.7,w*.6,['#a5602a','#b87236','#8f4f1f'],w*.3,6)}
function bubble(c,x,y,w,h,rows,k='#1d3f8a'){oval(c,x+w/2,y+h/2,w/2+2,h/2+2,k);oval(c,x+w/2,y+h/2,w/2,h/2,'#fff');rows.forEach(([s,q,t,f],i)=>line(c,s,x+w*.1,y+h*q,w*.8,h*t,f??ink,{bold:800,font:round}))}
const boards=(c,w,h,n)=>{rect(c,0,0,w,h,'#e9e9e6');for(let i=0;i<n;i++){rect(c,i*w/n,0,1.4,h,'#c9cac8');rect(c,(i+.3)*w/n,0,w/n*.4,h,'#efefec')}}

export const art={
 // ---- くくる
 // 運転台の横と後ろの戸の幕。戸の幕は下の段のジョッキが1つ。
 kCurtain(c,w,h,single=false){
  rect(c,0,0,w,h,'#1c1a1b');rect(c,0,0,w,h*.165,'#bf2430');noren(c,w*.17,h*.03,w*.29);kukuru(c,w*.5,h*.045,w*.32)
  // 端の折り返し。地と同じ色で、縫い目の線だけが見える。
  c.strokeStyle='#00000057';c.lineWidth=1.3;c.strokeRect(6,6,w-12,h-12)
  const pcs=(s,x,y)=>{oval(c,w*x,h*y,w*.105,h*.026,'#f2b92c');line(c,s,w*(x-.09),h*(y-.017),w*.18,h*.034,ink,{font:mincho,bold:900})},big=y=>{oval(c,w*.096,h*y,w*.075,h*.033,'#c4212c');line(c,'大たこ',w*.035,h*(y-.02),w*.122,h*.019,'#fff',{font:mincho,bold:900});line(c,'入り',w*.045,h*(y+.001),w*.1,h*.019,'#fff',{font:mincho,bold:900})}
  const white={font:mincho,bold:900,align:'left'}
  tray(c,w*.33,h*.315,w*.0047,8);mug(c,w*.74,h*.312,w*.0051);pcs('6pcs',.36,.226)
  line(c,'たこ焼ビールセット',w*.17,h*.39,w*.69,h*.046,'#fff',white);line(c,'Big cut "Octopus" Takoyaki Beer set',w*.17,h*.439,w*.5,h*.013,'#e9e4da',{font:latin,bold:600,align:'left'});big(.41)
  nuggets(c,w*.63,h*.53,w*.18,8);tray(c,w*.33,h*.617,w*.0052,12);for(const x of single?[.82]:[.72,.87])mug(c,w*x,h*.616,w*.0043);pcs('12pcs',.37,.53)
  line(c,'たこ焼・たこの唐揚げ',w*.16,h*.695,w*.74,h*.042,'#fff',white);line(c,'ビールセット',w*.16,h*.742,w*.45,h*.038,'#fff',white);big(.712)
  c.save();c.beginPath();c.moveTo(w*.12,h);c.lineTo(w*.24,h*.87);c.lineTo(w*.5,h*.79);c.lineTo(w,h*.775);c.lineTo(w,h);c.clip();rect(c,0,h*.77,w,h*.23,'#4a2415');balls(c,w*.1,h*.79,w*.8,h*.2,34);scatter(c,60,w*.78,h*.91,w*.24,h*.08,['#f2dcae','#e6b7a0','#b9695a'],8);c.restore()
  line(c,'※写真はイメージです',w*.04,h*.975,w*.24,h*.012,'#d9d4ca',{align:'left'})
 },
 kCurtain2(c,w,h){art.kCurtain(c,w,h,true)},
 kMeister(c,w,h){
  rect(c,0,0,w,h,'#17191a')
  // 銀枠の内側へ寄せる。絵と文字は、車の上での位置を変えない。
  c.translate(-.0763*w,0);c.scale(1.1144,1)
  for(const x of [w*.075,w*.545]){
   poly(c,[[x,h*.02],[x+w*.105,h*.02],[x+w*.12,h*.97],[x+w*.012,h*.97]],'#f3efe5');c.save();c.beginPath();c.rect(x+w*.006,h*.08,w*.106,h*.84);c.clip();rect(c,x,0,w*.12,h,'#6b3315');balls(c,x,h*.05,w*.12,h*.95,22);c.restore()
   oval(c,x+w*.133,h*.42,h*.36,h*.36,'#2c1a18');line(c,'TAKO-YAKI',x+w*.105,h*.27,w*.056,h*.13,'#d9b45a',{font:mincho});line(c,'MEISTER',x+w*.108,h*.42,w*.05,h*.12,'#d9b45a',{font:mincho})
   line(c,'たこ焼',x+w*.163,h*.1,w*.08,h*.38,'#fff',{bold:900});line(c,'Meister',x+w*.243,h*.04,w*.155,h*.5,'#e0b73f',{font:latin,bold:900});line(c,'実演中',x+w*.163,h*.51,w*.1,h*.4,'#fff',{bold:900})
   stroke(c,'#3a3d3c',1.3,o=>{for(let i=0;i<4;i++){o.moveTo(x+w*(.29+i*.022),h*.62);o.quadraticCurveTo(x+w*(.28+i*.026),h*.86,x+w*(.302+i*.028),h*.84)}})
  }
 },
 kPanel(c,w,h){
  rect(c,0,0,w,h,'#121112')
  // 左端は道頓堀の看板のモノクロ写真。両手を上げた走者は輪郭だけにとどめる。
  rect(c,0,0,w*.128,h,'#77757a');rect(c,w*.006,h*.03,w*.116,h*.9,'#a2a0a4');oval(c,w*.066,h*.44,w*.045,h*.33,'#c7c5c8');for(const x of [.02,.045,.085,.112])poly(c,[[w*.066,h*.5],[w*x-2,h*.93],[w*x+2,h*.93]],'#ecebec')
  stroke(c,'#f7f7f6',w*.012,o=>{o.moveTo(w*.022,h*.06);o.lineTo(w*.052,h*.29);o.lineTo(w*.066,h*.27);o.lineTo(w*.082,h*.29);o.lineTo(w*.112,h*.12);o.moveTo(w*.067,h*.28);o.lineTo(w*.067,h*.56);o.lineTo(w*.07,h*.88);o.moveTo(w*.067,h*.56);o.lineTo(w*.08,h*.7)});oval(c,w*.067,h*.17,w*.009,h*.055,'#f7f7f6')
  const g=c.createLinearGradient(w*.128,0,w*.3,0);g.addColorStop(0,'#8c8a8d');g.addColorStop(1,'#121112');rect(c,w*.128,0,w*.17,h,g);for(let i=0;i<5;i++)rect(c,w*(.136+i*.026),h*(.06+.05*(i%2)),w*.018,h*.17,['#59565a','#b9b7ba','#6d6a6d'][i%3]);rect(c,w*.17,h*.62,w*.09,h*.3,'#3b383a')
  line(c,'CHINTAI',w*.172,h*.68,w*.085,h*.15,'#fff',{font:latin,bold:900});line(c,'道頓堀の味！',w*.16,h*.18,w*.18,h*.24,ink,{font:mincho,bold:900,edge:'#fff',thick:.22,slant:-.12})
  laurel(c,w*.468,h*.5,h*.42)
  // 右は大きなたこ焼の写真。
  oval(c,w*.67,h*.56,w*.105,h*.5,'#5b2b14');balls(c,w*.6,h*.3,w*.17,h*.62,16);scatter(c,70,w*.665,h*.36,w*.09,h*.2,['#e9c39b','#f3dcc0','#cf8e5f'],5)
  poly(c,[[w*.765,h*.3],[w*.94,h*.16],[w*.985,h*.1],[w*.95,h*.32],[w*.78,h*.46]],'#a91c27');line(c,'大たこ入り',w*.775,h*.24,w*.135,h*.19,'#fff',{font:mincho,bold:900});line(c,'たこ焼',w*.77,h*.47,w*.215,h*.42,'#fff',{font:mincho,bold:900})
 },
 kFlap(c,w,h){rect(c,0,0,w,h,'#161617');kukuru(c,w*.415,h*.1,w*.22);stroke(c,'#6c6d6e',1.2,o=>{for(let j=0;j<4;j++){o.moveTo(w*.01,h*(.5+j*.06));o.quadraticCurveTo(w*.09,h*(.7+j*.05),w*.17,h*(.56+j*.05));o.quadraticCurveTo(w*.24,h*(.5+j*.07),w*.3,h*(.74+j*.04))}})},
 kVisor(c,w,h){rect(c,0,0,w,h,'#4a4947');stroke(c,'#656564',1.4,o=>{for(let j=0;j<3;j++){o.moveTo(w*.05,h*(.3+j*.12));o.quadraticCurveTo(w*.16,h*(.7+j*.06),w*.28,h*(.45+j*.1))}});c.save();c.translate(w*.285,h*.02);c.scale(1.9,1);kukuru(c,0,0,w*.165);c.restore()},
 kTill(c,w,h){rect(c,0,0,w,h,'#262527');noren(c,w*.04,h*.33,w*.44);kukuru(c,w*.6,h*.36,w*.37)},
 kMenu(c,w,h){
  rect(c,0,0,w,h,'#151313');rect(c,0,0,w,h*.16,'#a51f2b');line(c,'MENU',w*.36,h*.03,w*.28,h*.11,'#fff',{font:mincho,bold:800});kukuru(c,w*.89,h*.02,w*.09)
  stroke(c,'#e9e4dc',1.4,o=>{o.rect(w*.015,h*.18,w*.97,h*.79);o.moveTo(w*.48,h*.18);o.lineTo(w*.48,h*.69);o.moveTo(w*.015,h*.69);o.lineTo(w*.985,h*.69);o.moveTo(w*.55,h*.69);o.lineTo(w*.55,h*.97)})
  const t=(s,x,y,q,z,k='#fff',o={})=>line(c,s,w*x,h*y,w*q,h*z,k,{align:'left',bold:800,...o})
  tray(c,w*.135,h*.4,w*.0021,8);t('大たこ入り',.25,.21,.13,.05);t('たこ焼',.25,.27,.14,.08);oval(c,w*.42,h*.265,w*.04,h*.045,'#e9b63a');t('6pcs',.392,.24,.06,.05,ink,{font:latin});t('Big cut "Octopus" Takoyaki',.25,.355,.17,.026);t('¥900',.375,.4,.08,.055)
  mug(c,w*.3,h*.61,w*.00052);t('ソフトドリンクセット',.115,.56,.13,.032,'#f1ca5a');t('¥1,280',.15,.62,.08,.045);t('ビールセット',.325,.56,.1,.032,'#f1ca5a');t('¥1,700',.34,.62,.08,.045)
  tray(c,w*.61,h*.42,w*.0021,12);nuggets(c,w*.79,h*.45,w*.06,7);t('大たこ入りたこ焼',.63,.2,.23,.058);oval(c,w*.92,h*.24,w*.05,h*.045,'#e9b63a');t('12pcs',.885,.215,.07,.05,ink,{font:latin});t('&たこの唐揚げセット',.63,.275,.34,.058);t('¥2,500',.87,.39,.1,.05)
  t('ソフトドリンクセット',.63,.56,.12,.032,'#f1ca5a');t('¥3,260',.64,.62,.08,.045);t('ビールセット',.84,.56,.1,.032,'#f1ca5a');t('¥4,100',.85,.62,.09,.045)
  nuggets(c,w*.11,h*.78,w*.07,7);t('たこの唐揚げ',.045,.87,.13,.036);t('¥700',.13,.92,.05,.036);rect(c,w*.24,h*.75,w*.1,h*.06,'#b46a28');t('多幸ねり天串',.23,.865,.13,.036);t('¥500',.32,.915,.05,.036);rect(c,w*.4,h*.73,w*.12,h*.1,'#b9a836');t('たこ焼けんぴ',.4,.85,.13,.036);t('¥600',.485,.905,.05,.036)
  mug(c,w*.6,h*.83,w*.0007);t('アルコール',.57,.71,.08,.03,'#e9584f');t('ビール',.64,.77,.06,.036);t('¥900',.645,.85,.05,.036);t('ソフトドリンク',.73,.71,.11,.03,'#e9584f');t('¥480',.92,.71,.05,.03);oval(c,w*.8,h*.81,w*.032,h*.06,'#d5e4ec');t('EXPOぷちぷちソーダ',.705,.885,.14,.034);t('¥700',.8,.93,.05,.03)
  ;['コカ・コーラ','スプライト','アクエリアス','綾鷹'].forEach((s,i)=>t('●'+s,.865,.76+i*.05,.11,.032))
 },
 // 会場共通のリユース食器の札。
 reuse(c,w,h){rect(c,0,0,w,h,'#f7f8f8');heart(c,w*.17,h*.27,w*.1,'#2c6fb0',3);line(c,'リユース',w*.36,h*.08,w*.56,h*.17,'#2a65a6',{bold:800});line(c,'食器使用店',w*.36,h*.27,w*.56,h*.16,'#2a65a6',{bold:800});line(c,'Use Reusable Eco Foodware',w*.36,h*.45,w*.56,h*.05,'#2a65a6',{font:latin});c.fillStyle='#2f7fbd';c.beginPath();c.moveTo(0,h*.58);for(let i=0;i<8;i++)c.quadraticCurveTo(w*(i+.5)/8,h*(i%2?.62:.53),w*(i+1)/8,h*.58);c.lineTo(w,h*.9);c.lineTo(0,h*.9);c.fill();line(c,'食べ終わった食器は',w*.14,h*.61,w*.72,h*.12,'#fff',{bold:800});line(c,'リユース食器返却所へ',w*.14,h*.745,w*.72,h*.12,'#fff',{bold:800});rect(c,0,h*.9,w,h*.1,'#b3506a');line(c,'After use, please return foodware to the return counter',w*.05,h*.92,w*.9,h*.06,'#fff',{font:latin,bold:500})},
 back(c,w,h){rect(c,0,0,w,h,'#f8f9f9');line(c,'リユース食器は3Rステーションに捨てず、',w*.05,h*.07,w*.9,h*.085,'#27507f');line(c,'リユース食器返却所へ',w*.05,h*.19,w*.47,h*.085,'#27507f');line(c,'返却',w*.53,h*.17,w*.14,h*.12,'#d3303a',{bold:900});line(c,'してください。',w*.68,h*.19,w*.27,h*.085,'#27507f');line(c,'Please don\'t throw away reusable eco foodware at the 3R station,',w*.05,h*.31,w*.9,h*.045,'#4b6a8c',{font:latin,bold:500});rect(c,w*.08,h*.66,w*.4,h*.27,'#2f7fbd');line(c,'リユース食器返却所',w*.1,h*.7,w*.36,h*.07,'#fff');for(let i=0;i<3;i++)rect(c,w*(.6+i*.12),h*.66,w*.105,h*.27,'#2f7fbd');stroke(c,'#d3403f',h*.045,o=>{o.moveTo(w*.27,h*.55);o.arc(w*.16,h*.55,w*.11,0,tau)});stroke(c,'#d3403f',h*.045,o=>{o.moveTo(w*.55,h*.43);o.lineTo(w*.72,h*.68);o.moveTo(w*.72,h*.43);o.lineTo(w*.55,h*.68)})},
 kPoster(c,w,h){rect(c,0,0,w,h,'#eef0f1');poly(c,[[0,h*.12],[w*.55,h*.12],[w*.4,h*.55],[0,h*.6]],'#d8a732');poly(c,[[w*.55,h*.12],[w,h*.12],[w,h*.66],[w*.36,h*.6]],'#27509a');line(c,'ビール',w*.36,h*.025,w*.4,h*.075,ink,{bold:800});mug(c,w*.3,h*.36,w*.0058);oval(c,w*.74,h*.4,w*.13,h*.13,'#cfe0ea');plate(c,w*.22,h*.55,w*.5,h*.065,8,'#c4212c');line(c,'万博限定',w*.26,h*.556,w*.42,h*.05,'#fff');line(c,'ぷちぷちソーダ',w*.3,h*.63,w*.62,h*.075,'#27509a',{bold:800});rect(c,0,h*.75,w,h*.25,'#9c1f2a')},
 // 列の入口の札。写真に写るのは左半分（赤い左向きの矢印、「お並び」「ENTR」）。英字だけは語として閉じる。
 kEntrance(c,w,h){rect(c,0,0,w,h,'#1f211e');kukuru(c,w*.3,h*.035,w*.4,{edge:'#1f211e',k:'#fff',tag:false});poly(c,[[w*.05,h*.33],[w*.24,h*.24],[w*.24,h*.295],[w*.95,h*.295],[w*.95,h*.365],[w*.24,h*.365],[w*.24,h*.42]],'#c8382c');line(c,'お並び',w*.06,h*.46,w*.52,h*.13,'#fff',{bold:900,align:'left'});line(c,'ENTRANCE',w*.06,h*.6,w*.88,h*.1,'#fff',{font:latin,bold:900,align:'left'});oval(c,w*.23,h*.85,w*.13,h*.075,'#b9402c');for(let i=0;i<5;i++)stroke(c,'#b9402c',w*.03,o=>{o.moveTo(w*(.16+i*.035),h*.89);o.quadraticCurveTo(w*(.08+i*.07),h*.94,w*(.06+i*.09),h*.93)});balls(c,w*.42,h*.77,w*.5,h*.19,9)},
 kSide(c,w,h){
  rect(c,0,0,w,h,'#1a191b');const g=c.createLinearGradient(0,0,w*.42,0);g.addColorStop(0,'#c8c6c8');g.addColorStop(.6,'#77757a');g.addColorStop(1,'#1a191b');rect(c,0,0,w*.42,h,g)
  for(let i=0;i<7;i++)rect(c,w*(.02+i*.045),h*(.32+(i%3)*.1),w*.034,h*(.2+.08*(i%2)),['#4f4c50','#dbd9db','#6f6c70'][i%3]);line(c,'道頓堀の味！',w*.08,h*.08,w*.3,h*.15,ink,{font:mincho,bold:900,edge:'#fff',thick:.24,slant:-.1});line(c,'CHINTAI',w*.12,h*.56,w*.16,h*.09,'#fff',{font:latin,bold:900,edge:'#333'});rect(c,w*.16,h*.68,w*.05,h*.08,'#a2242c')
  kukuru(c,w*.36,h*.33,w*.24);oval(c,w*.86,h*.72,w*.17,h*.33,'#5b2b14');balls(c,w*.74,h*.5,w*.24,h*.48,20);scatter(c,60,w*.86,h*.5,w*.12,h*.12,['#e9c39b','#f3dcc0','#cf8e5f'],6);laurel(c,w*.86,h*.2,h*.14)
 },
 kBack(c,w,h){rect(c,0,0,w,h,'#17181a');kukuru(c,w*.16,h*.32,w*.68);stroke(c,'#585a5c',1.4,o=>{for(let j=0;j<4;j++){o.moveTo(w*.02,h*(.12+j*.02));o.quadraticCurveTo(w*.4,h*(.2+j*.02),w*.96,h*(.1+j*.025))}})},
 // ---- らぽっぽファーム
 lCurtain(c,w,h){
  boards(c,w,h,16);rect(c,0,0,w,h*.13,'#a3202f');noren(c,w*.33,h*.012,w*.25);lapoppo(c,w*.61,h*.045,w*.3);const t=(s,x,y,q,z,k=ink,o={})=>line(c,s,w*x,h*y,w*q,h*z,k,{align:'left',bold:800,font:round,...o})
  t('EXPOぷちぷちソーダ',.06,.15,.76,.048,'#a3202f');t('EXPO Soda / EXPO 苏打',.06,.202,.46,.022,'#3b3634',{bold:500})
  soda(c,w*.27,h*.37,w*.21);soda(c,w*.68,h*.385,w*.19,true);bubble(c,w*.69,h*.415,w*.27,h*.09,[['ミャクミャク焼き',.16,.17,'#1d3f8a'],['トッピング',.36,.17],['+¥200',.6,.24]])
  t('かき氷',.04,.56,.28,.055,'#a3202f');t('Shaved ice',.05,.618,.23,.024,'#3b3634',{bold:500});t('刨冰',.05,.645,.1,.026,'#3b3634',{bold:500});bubble(c,w*.32,h*.565,w*.28,h*.1,[['ミャクミャク焼き',.16,.17,'#1d3f8a'],['トッピング',.36,.17],['+¥200',.6,.24]])
  ice(c,w*.79,h*.655,w*.17,'#e79a83','#f7ddd2');t('りんご',.6,.735,.15,.027);t('Apple / 苹果',.6,.762,.18,.016,'#3b3634',{bold:500});ice(c,w*.8,h*.85,w*.17,'#6f9336','#c9d79c');t('抹茶みるく',.6,.93,.24,.027);t('Green tea milk / 抹茶乳',.6,.957,.3,.015,'#3b3634',{bold:500});ice(c,w*.28,h*.83,w*.25,'#d33b52','#f7c3c8');cake(c,w*.28,h*.71,w*.11);t('いちごみるく',.06,.94,.33,.029);t('Strawberry milk / 草莓乳',.06,.971,.36,.016,'#3b3634',{bold:500})
  stroke(c,'#a3202f',5,o=>o.rect(2,2,w-4,h-4))
 },
 lMenu(c,w,h){
  boards(c,w,h,44);const t=(s,x,y,q,z,k=ink,o={})=>line(c,s,w*x,h*y,w*q,h*z,k,{align:'left',bold:800,font:round,...o}),head=(s,x,q)=>{plate(c,w*x,h*.03,w*q,h*.1,8,'#a3202f');line(c,s,w*(x+.01),h*.04,w*(q-.02),h*.08,'#fff',{font:round,bold:800})}
  for(const [x,q] of [[.025,.405],[.45,.32],[.79,.195]])plate(c,w*x,h*.085,w*q,h*.88,8,null,'#a3202f',3)
  head('Food Menu',.045,.19);head('Sweet Menu',.465,.15);head('Drink Menu',.8,.12)
  t('フライセット',.045,.16,.15,.085,'#a3202f');t('単品',.28,.2,.03,.04);t('¥2,200',.31,.165,.1,.075);t('おいもポテト&ポークフリット&おさつボール',.045,.26,.24,.036);nuggets(c,w*.16,h*.5,w*.12,14);scatter(c,24,w*.11,h*.5,w*.05,h*.1,['#d99a2c','#e8b74a'],7)
  plate(c,w*.29,h*.29,w*.135,h*.17,5,'#fff','#a3202f',2);t('ビールセット',.297,.31,.08,.045,'#a3202f');t('¥3,800',.35,.39,.07,.05);mug(c,w*.4,h*.345,w*.00034);plate(c,w*.29,h*.49,w*.135,h*.17,5,'#fff','#a3202f',2);t('ソフトドリンクセット',.297,.51,.1,.04,'#a3202f');t('¥2,960',.35,.59,.07,.05)
  t('おいもフライドポテト',.045,.7,.2,.07,'#a3202f');for(let i=0;i<4;i++){nuggets(c,w*(.075+i*.066),h*.88,w*.028,6)}t('¥800',.255,.725,.045,.05);t('安納黒豚カレーパン',.31,.7,.11,.034);t('¥500',.33,.745,.05,.045);t('おさつどーなつ',.31,.81,.08,.034);t('¥800',.375,.86,.05,.045)
  t('おいモンブラン',.6,.15,.13,.06,'#a3202f');t('アイスクレープ',.6,.225,.13,.06,'#a3202f');t('¥1,200',.692,.3,.065,.06);cone(c,w*.49,h*.36,w*.026,'#e6c867');[['#efe9dc','バニラ'],['#d98ea0','いちご'],['#4b3a38','チョコ'],['#93a868','抹茶']].forEach(([k,s],i)=>{cone(c,w*(.545+i*.045),h*.42,w*.015,k);t(s,.529+i*.045,.545,.036,.034)})
  t('かき氷',.465,.66,.07,.08,'#a3202f');t('¥1,000',.56,.655,.07,.06);ice(c,w*.515,h*.83,w*.034,'#6f9336','#c9d79c');ice(c,w*.6,h*.83,w*.034,'#d33b52','#f7c3c8');ice(c,w*.7,h*.78,w*.045,'#d33b52','#f7c3c8');t('抹茶みるく',.47,.925,.07,.035);t('りんご',.575,.925,.045,.035);t('いちごみるく',.66,.925,.08,.035)
  soda(c,w*.83,h*.3,w*.026,true);soda(c,w*.872,h*.33,w*.02);t('EXPO',.9,.27,.05,.045,'#a3202f');t('ぷちぷちソーダ',.9,.325,.075,.045,'#a3202f');t('¥700',.9,.42,.055,.055);mug(c,w*.82,h*.79,w*.0007);t('Alcohol',.84,.545,.055,.05,'#a3202f');t('SoftDrink',.915,.53,.06,.05,'#a3202f')
  ;[['ビール','¥900'],['ハイボール','¥700'],['レモンチューハイ','¥700']].forEach(([s,p],i)=>{t('●'+s,.843,.62+i*.115,.062,.036);t(p,.868,.665+i*.115,.035,.034)});['コカ・コーラ','スプライト','アクエリアス','綾鷹'].forEach((s,i)=>t('●'+s,.915,.6+i*.085,.06,.034))
  stroke(c,'#a3202f',7,o=>o.rect(3,3,w-6,h-6))
 },
 lCloth(c,w,h){rect(c,0,0,w,h,'#9b1f2e');[[.05,.18,.1,.5],[.36,.12,.09,.7],[.58,.02,.12,1.2],[.83,.04,.13,.3],[.95,.52,.13,1.4],[.04,.86,.1,1.1],[.5,.97,.13,-.1],[.88,.95,.1,-.5]].forEach(([x,y,s,a])=>leaf(c,w*x,h*y,w*s,a,'#f3eeea',w*.011));noren(c,w*.17,h*.27,w*.2);lapoppo(c,w*.43,h*.36,w*.42)},
 lStand(c,w,h){rect(c,0,0,w,h,'#9b1f2e');leaf(c,w*.06,h*.12,w*.3,.6,'#f3eeea',w*.02);leaf(c,w*.5,h*.98,w*.3,-.1,'#f3eeea',w*.02);noren(c,w*.08,h*.34,w*.36);lapoppo(c,w*.5,h*.45,w*.46)},
 lBanner(c,w,h){
  boards(c,w,h,12);rect(c,0,0,w,h*.09,'#a3202f');noren(c,w*.3,h*.004,w*.17);lapoppo(c,w*.55,h*.03,w*.3);const t=(s,x,y,q,z,k=ink,o={})=>line(c,s,w*x,h*y,w*q,h*z,k,{align:'left',bold:800,font:round,...o})
  t('フライセット',.08,.12,.56,.045,'#a3202f');t('Fried food set / 油炸食套餐',.08,.17,.55,.018,'#3b3634',{bold:500});t('おいもフライドポテト',.14,.21,.4,.018);t('おさつボール',.68,.17,.26,.018);nuggets(c,w*.48,h*.31,w*.4,16);scatter(c,24,w*.3,h*.31,w*.14,h*.04,['#d99a2c','#e8b74a','#b8352a'],8)
  t('おいモンブラン',.14,.5,.42,.036,'#a3202f');t('アイスクレープ',.2,.545,.4,.036,'#a3202f');cone(c,w*.32,h*.75,w*.12,'#e6c867');t('バニラ',.3,.915,.24,.03);[['#d98ea0','いちご'],['#4b3a38','チョコ']].forEach(([k,s],i)=>{cone(c,w*(.69+i*.17),h*.68,w*.055,k);t(s,.62+i*.17,.765,.15,.018)});cone(c,w*.6,h*.84,w*.05,'#efe9dc');cone(c,w*.83,h*.85,w*.055,'#93a868');t('抹茶',.77,.93,.12,.018);stroke(c,'#a3202f',4,o=>o.rect(2,2,w-4,h-4))
 },
 lSide(c,w,h){rect(c,0,0,w,h,'#eceae9');rect(c,0,0,w,h*.035,'#c04b57');rect(c,0,0,w*.022,h,'#c04b57');rect(c,0,h*.985,w,h*.015,'#c04b57');rect(c,w*.99,0,w*.01,h,'#c04b57');[[.08,.14,.09,.9],[.33,.17,.075,-2.5],[.28,.47,.065,-.25],[.07,.72,.09,.8],[.42,.83,.05,.6],[.7,.15,.055,1.3],[.9,.17,.075,-.4],[.83,.62,.075,.85],[.96,.72,.08,-1.2],[.72,.93,.05,-1.2]].forEach(([x,y,s,a])=>leaf(c,w*x,h*y,w*s,a,'#c04b57',w*.008));
  // 真ん中の丸い組みの印。芋の葉、店名2段、下の弧。
  const k='#8f3f4d',x=w*.56,y=h*.48;stroke(c,'#8d8790',1.6,o=>{o.moveTo(x-w*.028,y-h*.16);o.quadraticCurveTo(x-w*.01,y-h*.31,x+w*.012,y-h*.24);o.quadraticCurveTo(x+w*.04,y-h*.2,x+w*.006,y-h*.13);o.quadraticCurveTo(x-w*.012,y-h*.13,x-w*.028,y-h*.16);o.moveTo(x-w*.07,y+h*.23);o.quadraticCurveTo(x,y+h*.36,x+w*.075,y+h*.23)})
  ;[...'らぽっぽ'].forEach((g,i)=>line(c,g,x+w*(-.078+i*.04),y-h*(i%2?.13:.09),w*.042,h*(i===2?.15:.2),k,{font:mincho,bold:600}));line(c,'ファーム',x-w*.052,y+h*.09,w*.11,h*.11,k,{font:mincho,bold:600})},
 // ---- クンテープ道頓堀本店
 cCurtain(c,w,h){
  rect(c,0,0,w,h,'#f4f5f6');rect(c,0,h*.5,w,h*.5,'#3a9ed6');const g=c.createLinearGradient(0,h*.5,0,h);g.addColorStop(0,'#22a0e0');g.addColorStop(1,'#a2c6df');rect(c,0,h*.5,w,h*.5,g)
  const t=(s,x,y,q,z,k=ink,o={})=>line(c,s,w*x,h*y,w*q,h*z,k,{align:'left',bold:900,...o}),e={edge:'#fff',thick:.22}
  t('タイ国政府認定レストラン',.05,.115,.56,.075,blue);thaiMark(c,w*.655,h*.06,w*.27);flag(c,w*.022,h*.215,w*.14,h*.125);krungtep(c,w*.17,h*.215,w*.48);t('道頓堀本店',.67,.225,.31,.105,ink);t('タイ人シェフによる本格タイ料理のお店！',.23,.345,.7,.06,'#c22431');t('Thai Restaurant Krungtep Since 1992',.03,.405,.94,.085,blue,{font:latin})
  t('絶品！',.02,.55,.12,.05,'#b8202c',e);t('万博限定！',.02,.605,.2,.05,'#b8202c',e);t('タイフェス大阪で1時間待ちの大行列になった',.22,.53,.3,.022,'#f8d43c',{edge:blue});t('クンテープオリジナル',.22,.555,.16,.022,'#f8d43c',{edge:blue});t('「濃厚マンゴーかき氷」スペシャル！',.22,.58,.3,.026,'#f8d43c',{edge:'#b8202c'})
  mango(c,w*.12,h*.77,w*.1);mango(c,w*.4,h*.87,w*.105);c.save();c.translate(w*.45,h*.74);c.rotate(.95);cone(c,0,0,w*.035,'#efe0b8',true);c.restore()
  t('濃厚！',.235,.635,.08,.032,blue,e);t('マンゴーかき氷',.235,.67,.19,.036,blue,e);t('マンゴーソフトのせ',.235,.71,.23,.036,blue,e);t('マンゴー',.19,.77,.15,.055,'#d42b2b',{...e,slant:-.1});t('づくし!!',.22,.825,.14,.055,'#d42b2b',{...e,slant:-.1});t('濃厚！',.03,.88,.08,.032,blue,e);t('マンゴーかき氷',.04,.915,.17,.036,blue,e);t('1,480円',.1,.957,.1,.036,'#d42b2b',e)
  t('お得！ガパオ・パッタイセット',.55,.522,.25,.034,blue,e);t('Thai Fried Noodle',.595,.565,.17,.026,'#b8202c',{...e,font:latin});t('Fried Pork with Holy Basil',.55,.6,.22,.026,blue,{...e,font:latin});meal(c,w*.89,h*.6,w*.095,0)
  poly(c,[[w*.52,h*.68],[w*.73,h*.68],[w*.71,h*.83],[w*.51,h*.8]],'#f5f3ee');meal(c,w*.62,h*.75,w*.085,1);t('2,280円',.665,.632,.12,.045,'#d42b2b',e);t('ガパオライス',.545,.845,.15,.045,blue,e);t('ใบกระเพราหมูราดข้าวไข่ดาว',.545,.905,.21,.03,ink,{font:thai,bold:600});t('1,880円',.62,.945,.12,.042,'#d42b2b',e)
  t('パッタイ',.75,.735,.09,.045,blue,e);t('Thai Fried Noodle',.845,.75,.1,.022,'#b8202c',{...e,font:latin});t('ผัดไทย',.94,.75,.05,.024,ink,{font:thai,bold:600});meal(c,w*.89,h*.89,w*.095,2);t('1,580円',.735,.785,.11,.042,'#d42b2b',e)
 },
 cAsahi:(c,w,h)=>paper(c,w,h,[['アサヒスーパードライ',.03,.04,.94,.27,blue],['生ビール',.36,.35,.6,.3,'#c22431'],['Draft Beer',.36,.74,.3,.2,blue,latin],['900円',.66,.68,.32,.27,ink]],()=>{poly(c,[[w*.05,h*.42],[w*.28,h*.42],[w*.25,h*.97],[w*.08,h*.97]],'#df9a22');rect(c,w*.045,h*.38,w*.24,h*.15,'#f6efdc')}),
 cLemon:(c,w,h)=>paper(c,w,h,[['レモンサワー',.08,.08,.84,.31,'#c22431'],['Lemon sour',.1,.41,.8,.24,blue,latin],['700円',.3,.68,.42,.27,ink]]),
 cHigh:(c,w,h)=>paper(c,w,h,[['ブラックニッカ',.04,.04,.92,.27,blue],['ハイボール',.12,.33,.78,.31,'#c22431'],['Highball',.05,.7,.52,.25,blue,latin],['700円',.62,.69,.35,.25,ink]]),
 cChang:(c,w,h)=>paper(c,w,h,[['大人気！タイビール',.04,.03,.92,.19,blue],['チャーンビール',.04,.25,.92,.33,green],['Chang Beer',.26,.6,.7,.18,'#c22431',latin],['เบียร์ช้าง',.2,.79,.35,.18,blue,thai],['780円',.6,.78,.36,.2,ink]],()=>can(c,w*.09,h*.79,h*.17,'#2f6a45'),'#a6d7b9'),
 cSingha:(c,w,h)=>paper(c,w,h,[['大人気！タイビール',.04,.03,.92,.19,blue],['シンハービール',.04,.25,.92,.33,'#c22431'],['Singha Beer',.26,.6,.7,.18,'#d3a015',latin],['เบียร์สิงห์',.24,.79,.33,.18,blue,thai],['780円',.62,.78,.35,.2,ink]],()=>can(c,w*.1,h*.79,h*.17,'#d8b85a'),'#a6d7b9'),
 cGapao:(c,w,h)=>paper(c,w,h,[['タイご飯の定番',.5,.04,.48,.17,'#c22431'],['(目玉焼き付き)',.52,.24,.44,.13,ink],['ガパオライス',.03,.72,.6,.26,'#c22431'],['1880円',.66,.72,.32,.24,ink]],()=>meal(c,w*.25,h*.36,w*.2,1)),
 cSet:(c,w,h)=>paper(c,w,h,[['お得！ガパオ・パッタイセット',.03,.03,.94,.17,blue],['Thai Fried Noodle',.5,.23,.46,.13,'#c22431',latin],['Fried Pork with Holy Basil',.5,.38,.46,.12,blue,latin],['2280円',.54,.53,.42,.2,ink],['パッタイ・ガパオライス',.03,.76,.94,.22,'#c22431']],()=>meal(c,w*.25,h*.47,w*.2,0)),
 cPad:(c,w,h)=>paper(c,w,h,[['お米で作った麺',.52,.03,.46,.17,'#c22431'],['タイ式焼きそば',.5,.22,.48,.17,blue],['ผัดไทย',.62,.42,.3,.14,ink,thai],['パッタイ',.03,.68,.56,.3,'#c22431'],['1580円',.63,.74,.35,.23,ink]],()=>meal(c,w*.25,h*.34,w*.2,2)),
 cStop:(c,w,h)=>paper(c,w,h,[['STOP! 飲酒運転',.08,.05,.84,.14,'#d1732b'],['自動車で来店・来場のお客様には、',.08,.28,.84,.085,'#555'],['アルコールの提供をお断りします。',.08,.4,.84,.085,'#555'],['飲酒は20歳になってから。',.08,.58,.84,.1,'#444']]),
 cSilk(c,w,h){rect(c,0,0,w,h,'#d9932a');rect(c,w*.02,h*.02,w*.96,h*.96,'#e9a63a');c.save();c.translate(w*.5,h*.16);c.rotate(-.12);rect(c,-w*.4,-h*.06,w*.8,h*.12,'#b23a22');line(c,'SILK ICE CREAM',-w*.36,-h*.045,w*.72,h*.09,'#fbe9c8',{font:mincho});c.restore();cone(c,w*.24,h*.56,w*.09,'#6c9a35',true);cone(c,w*.5,h*.5,w*.1,'#f6efe0',true);cone(c,w*.77,h*.55,w*.09,'#e99b45',true)},
 cRight(c,w,h){
  rect(c,0,0,w,h,'#eceded');flag(c,w*.06,h*.05,w*.38,h*.075);tall(c,'タイ国政府認定レストラン',w*.86,h*.05,h*.5,h*.034,ink,{font:gothic});tall(c,'クンテープの',w*.64,h*.085,h*.36,h*.05,ink,{font:gothic});tall(c,'本格タイ料理',w*.42,h*.16,h*.4,h*.05,ink,{font:gothic});tall(c,'ただ今参上',w*.18,h*.14,h*.35,h*.062,'#c22431',{font:mincho,bold:900})
  for(const [x,y] of [[.2,.68],[.78,.67]]){c.save();c.translate(w*x,h*y);c.rotate(x<.5?-.08:.1);rect(c,-w*.035,0,w*.07,h*.09,'#7a3f16');poly(c,[[-w*.035,h*.08],[w*.035,h*.08],[w*.1,h*.13],[w*.1,h*.25],[-w*.1,h*.25],[-w*.1,h*.13]],'#8c4a18');rect(c,-w*.09,h*.15,w*.18,h*.07,'#ece2bd');rect(c,-w*.035,-h*.005,w*.07,h*.012,'#d8b04c');c.restore()}
  line(c,'SINGHA BEER',w*.05,h*.95,w*.82,h*.035,'#a07c2a',{font:mincho,bold:900})
 },
 cDoor(c,w,h){rect(c,0,0,w,h,'#dcdedf');plate(c,w*.42,h*.08,w*.42,h*.18,4,'#f4f4f3');flag(c,w*.46,h*.095,w*.34,h*.085);thaiMark(c,w*.46,h*.195,w*.33);krungtep(c,w*.12,h*.29,w*.76);line(c,'道頓堀本店',w*.2,h*.36,w*.68,h*.06,ink,{bold:800});scatter(c,40,w*.66,h*.6,w*.2,h*.1,['#8c2c3f','#e7c74a','#f4f0ea','#a83a28','#4f7a34'],9);line(c,'伝統芸',w*.55,h*.87,w*.4,h*.04,'#c22431');line(c,'カービング',w*.3,h*.92,w*.62,h*.055,green,{bold:900})},
 cSide(c,w,h){
  rect(c,0,0,w,h,'#e6e8ea');line(c,'タイ国政府認定 タイ王国レストラン',w*.1,h*.03,w*.36,h*.05,ink);krungtep(c,w*.1,h*.085,w*.27);line(c,'道頓堀本店',w*.39,h*.095,w*.1,h*.06,ink);line(c,'タイ食材の専門店',w*.6,h*.03,w*.22,h*.045,ink);line(c,'Thai Market',w*.49,h*.075,w*.12,h*.09,green,{font:latin,bold:800});line(c,'タイマーケット',w*.62,h*.075,w*.24,h*.095,green,{bold:900});flag(c,w*.02,h*.05,w*.065,h*.11);flag(c,w*.9,h*.05,w*.085,h*.11)
  mango(c,w*.1,h*.36,w*.055);for(let i=0;i<6;i++)meal(c,w*(.3+(i%3)*.11),h*(i<3?.27:.42),w*.055,i%3);scatter(c,60,w*.82,h*.32,w*.13,h*.14,['#3f7f35','#5da048','#2f6a2c','#c4392c','#e9e2cc'],14);c.save();c.translate(w*.03,h*.42);line(c,'マンゴーづくし!!',0,0,w*.2,h*.06,'#d42b2b',{edge:'#fff',slant:-.1});c.restore()
  for(let i=0;i<5;i++){rect(c,w*(.02+i*.196),h*.55,w*.185,h*.15,['#5c3422','#6d7a3c','#f1efea','#3b3028','#7a2a22'][i]);if(i!==2)scatter(c,24,w*(.11+i*.196),h*.625,w*.08,h*.06,['#c0562c','#d9b04a','#6f8f3a','#e9dfc8'],7,i)}
  thaiMark(c,w*.43,h*.56,w*.13);line(c,'Thai Restaurant KRUNGTEP',w*.42,h*.64,w*.16,h*.045,'#c22431',{font:latin,bold:800});line(c,'タイの事ならなんでもタイのスペシャリスト「クンテープ」にお問い合わせください!!',w*.02,h*.735,w*.96,h*.06,'#c22431',{bold:800});line(c,'クンテープ道頓堀本店',w*.04,h*.83,w*.26,h*.045,ink)
 },
 cLower(c,w,h){rect(c,0,0,w,h,'#e3e5e6');[['ผัดไท','パッタイ',.28],['แกงเขียวหวาน','グリーンカレー',.52],['ข้าวผัดกะเพราหมูราดข้าวไข่ดาว','ガパオライス',.72]].forEach(([a,b,x])=>{line(c,a,w*x,h*.04,w*.2,h*.42,'#b8323c',{font:thai,align:'left'});line(c,b,w*x,h*.55,w*.14,h*.38,'#555',{align:'left'})})},
 cMango(c,w,h){rect(c,0,0,w,h,'#4aa8da');const e={edge:'#fff',thick:.24,align:'left',bold:900};line(c,'絶品！万博限定！',w*.04,h*.06,w*.4,h*.13,'#b8202c',e);line(c,'濃厚！マンゴーかき氷',w*.46,h*.24,w*.48,h*.11,blue,e);line(c,'マンゴーソフトのせ',w*.46,h*.37,w*.44,h*.11,blue,e);mango(c,w*.24,h*.57,w*.17);mango(c,w*.76,h*.74,w*.16);line(c,'マンゴーづくし!!',w*.36,h*.56,w*.32,h*.14,'#d42b2b',{...e,slant:-.1});line(c,'1,480円',w*.24,h*.87,w*.24,h*.11,'#d42b2b',e)},
 // ---- 返却台
 rFront(c,w,h){rect(c,0,0,w,h,'#eef1f2');stroke(c,'#1f5f9c',5,o=>{o.rect(w*.05,h*.24,w*.075,h*.34);o.moveTo(w*.06,h*.4);o.lineTo(w*.115,h*.4)});line(c,'リユース食器返却所',w*.16,h*.2,w*.72,h*.27,'#1f5f9c',{bold:900,align:'left'});line(c,'Return Reusable Eco Foodware Here',w*.16,h*.54,w*.66,h*.12,'#1f5f9c',{font:latin,align:'left'});c.fillStyle='#2f86c4';c.beginPath();c.moveTo(0,h*.86);for(let i=0;i<12;i++)c.quadraticCurveTo(w*(i+.5)/12,h*(i%2?.92:.78),w*(i+1)/12,h*.86);c.lineTo(w,h);c.lineTo(0,h);c.fill()},
 rSide(c,w,h){rect(c,0,0,w,h,'#eef1f2');heart(c,w*.5,h*.42,w*.2,'#1f5f9c',7);line(c,'re-use',w*.32,h*.74,w*.36,h*.13,'#1f5f9c',{font:latin})}
}
function heart(c,x,y,r,k,t){stroke(c,k,t,o=>{o.moveTo(x,y+r*.95);o.bezierCurveTo(x-r*1.5,y,x-r*.95,y-r*1.1,x,y-r*.42);o.bezierCurveTo(x+r*.95,y-r*1.1,x+r*1.5,y,x,y+r*.95)});oval(c,x-r*.34,y-r*.12,r*.1,r*.1,k);oval(c,x+r*.34,y-r*.12,r*.1,r*.1,k);stroke(c,k,t*.8,o=>{o.moveTo(x-r*.36,y+r*.16);o.quadraticCurveTo(x,y+r*.5,x+r*.36,y+r*.16)})}
function laurel(c,x,y,r){for(const s of [-1,1])for(let i=0;i<9;i++){const a=-.5+i*.29,q=x+s*Math.cos(a)*r*1.02,z=y+Math.sin(a)*r;oval(c,q,z,r*.12,r*.055,'#e2c45c',s*(a+.9))}poly(c,[[x-r*.24,y-r*.78],[x-r*.3,y-r*1.12],[x-r*.12,y-r*.94],[x,y-r*1.2],[x+r*.12,y-r*.94],[x+r*.3,y-r*1.12],[x+r*.24,y-r*.78]],'#e2b64a');poly(c,[[x-r*.78,y-r*.68],[x+r*.78,y-r*.68],[x+r*.7,y-r*.3],[x-r*.7,y-r*.3]],'#eceadf');line(c,'粉もん王座決定戦',x-r*.66,y-r*.64,r*1.32,r*.28,ink);line(c,'No.1',x-r*.62,y-r*.26,r*1.24,r*.7,'#e0b040',{font:latin,bold:900,edge:'#fff',thick:.12});line(c,'受賞',x-r*.36,y+r*.44,r*.72,r*.42,'#fff',{font:mincho,bold:900})}
function cone(c,x,y,r,k,soft){poly(c,[[x-r*.72,y],[x+r*.72,y],[x,y+r*2.9]],'#d9a45a');stroke(c,'#b97f39',r*.09,o=>{for(let i=1;i<4;i++){o.moveTo(x-r*.72+i*r*.36,y);o.lineTo(x-r*.2+i*r*.1,y+r*1.9)}});for(let i=0;i<4;i++)oval(c,x,y-i*r*.44,r*(1-i*.21),r*.36,k,-.14);if(!soft){oval(c,x+r*.4,y-r*.7,r*.3,r*.3,'#8f4f1f')}}
function mango(c,x,y,r){oval(c,x,y+r*.32,r*1.1,r*.7,'#0002');oval(c,x,y+r*.2,r*1.08,r*.76,'#f5f1e8');oval(c,x,y,r*.84,r*.92,'#eaa02c');scatter(c,34,x,y+r*.12,r*.8,r*.7,['#f4b83c','#e28a1c','#f9d06a'],r*.15,2);scatter(c,16,x,y-r*.46,r*.42,r*.4,['#fdf6e6','#f6e3bd'],r*.13,3)}
function meal(c,x,y,w,kind){oval(c,x,y+w*.08,w,w*.56,'#0002');oval(c,x,y,w,w*.56,'#f6f4ee');if(kind!==2){oval(c,x+w*.32,y-w*.06,w*.44,w*.26,'#fcfaf3');scatter(c,30,x-w*.34,y,w*.4,w*.27,['#5a2f17','#7a4420','#4a6b2a','#b4362a'],w*.08,1);oval(c,x+w*.28,y-w*.14,w*.26,w*.17,'#fffdf6');oval(c,x+w*.28,y-w*.16,w*.1,w*.08,'#e9a43a')}if(kind===0||kind===2){const k=kind?0:-.42;for(let i=0;i<14;i++)stroke(c,i%2?'#c9793a':'#dda55c',w*.045,o=>{o.moveTo(x+w*(k-.36+i*.05),y-w*.2);o.quadraticCurveTo(x+w*(k+.2-i*.03),y,x+w*(k-.3+i*.05),y+w*.22)});scatter(c,14,x+w*k,y,w*.4,w*.2,['#5d8a34','#c23f2b','#f0dfb0'],w*.07,5);if(kind)oval(c,x+w*.62,y-w*.1,w*.18,w*.13,'#eed24a')}}
const can=(c,x,y,h,k)=>{rect(c,x-h*.3,y-h,h*.6,h*2,k);rect(c,x-h*.3,y-h*.35,h*.6,h*.6,'#efe9d8');rect(c,x-h*.27,y-h*1.08,h*.54,h*.12,'#b9bcbd')}
function paper(c,w,h,rows,fn,band){rect(c,0,0,w,h,'#f5f6f7');if(band)rect(c,0,0,w,h*.24,band);fn?.();for(const [s,x,y,q,z,k,f=round] of rows)line(c,s,w*x,h*y,w*q,h*z,k,{font:f,bold:900,align:'left'})}
// 看板の書体に合わせた「クンテープ」と「กรุงเทพ」。
function krungtep(c,x,y,w){c.save();c.translate(x,y);c.scale(w/100,w/100);for(const [t,k] of [[5.6,'#fff'],[4,green]])stroke(c,k,t,o=>{o.moveTo(9,1);o.lineTo(3,17);o.lineTo(6,18);o.moveTo(8,4);o.lineTo(19,4);o.lineTo(10,20);o.moveTo(26,5);o.lineTo(32,8);o.moveTo(27,20);o.lineTo(38,20);o.quadraticCurveTo(44,18,43,7);o.moveTo(50,5);o.lineTo(64,6);o.moveTo(47,11);o.lineTo(66,12);o.moveTo(60,12);o.quadraticCurveTo(61,22,51,22);o.moveTo(68,14);o.quadraticCurveTo(72,9,76,14);o.quadraticCurveTo(79,18,83,13);o.moveTo(84,7);o.lineTo(96,7);o.lineTo(93,23);o.lineTo(88,23);o.moveTo(100,5);o.arc(98,5,2,0,tau)});c.restore()}
function thaiMark(c,x,y,w){line(c,'กรุงเทพ',x,y,w,w*.24,'#c22431',{font:thai,bold:700,slant:.18})}
