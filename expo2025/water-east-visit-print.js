// 2階フードコートと1階共用通路の印刷面。文言は2025年4月18日の来場写真（GIGAZINE 15〜22）で読めたものだけを描く。
// 料理は写真を貼らず、器と具の図形で描き起こす。読めない細字は行の濃淡に留める。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {shopCells} from './water-east-visit-shop-print.js'
const jp='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',serif='"Hiragino Mincho ProN","Yu Mincho",serif',brush='"Hiragino Mincho ProN","HGS行書体","Yu Mincho",serif',latin='Arial,"Helvetica Neue","Hiragino Sans",sans-serif',tau=Math.PI*2
const fill=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
function text(c,s,x,y,size,f='#fff',{w=700,face=jp,align='center',max,line=0,edge,turn}={}){
 c.save();c.translate(x,y);if(turn)c.rotate(turn);c.font=w+' '+size+'px '+face;c.textAlign=align;c.textBaseline='middle'
 if(line){c.lineJoin='round';c.lineWidth=line;c.strokeStyle=edge||'#fff';c.strokeText(s,0,0,max)}
 c.fillStyle=f;c.fillText(s,0,0,max);c.restore()
}
const tall=(c,s,x,y,size,f,o={})=>Array.from(s).forEach((t,i)=>text(c,t,x,y+i*size*(o.step||1.05),size,f,o))
const oval=(c,x,y,a,b,f,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fillStyle=f;c.fill()}
function round(c,x,y,w,h,r,f,s,l=2){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
const lines=(c,x,y,w,n,f='rgba(40,34,30,.5)',h=2,gap=5)=>{for(let i=0;i<n;i++)rnd()/* 読めない行。文字に見せかけないため描かない（未確認） */}
// 料理の絵。kind ごとに器と主な具だけを描く。
export function dish(c,x,y,r,kind){
 c.save();c.translate(x,y);c.scale(r/50,r/50)
 const strands=(f,n=40,a=30,b=20)=>{c.lineWidth=2.4;for(let i=0;i<n;i++){c.strokeStyle=f[i%f.length];const s=rnd()*tau,q=.25+rnd()*.7;c.beginPath();c.arc(Math.cos(s)*a*q*.6,Math.sin(s)*b*q*.6,8+rnd()*13,s,s+1.4+rnd());c.stroke()}}
 const bits=(f,n,a,b,m=2.6,cx=0,cy=0)=>{for(let i=0;i<n;i++){const s=rnd()*tau,q=Math.sqrt(rnd());oval(c,cx+Math.cos(s)*a*q,cy+Math.sin(s)*b*q,m*(.6+rnd()*.7),m*(.5+rnd()*.5),f[i%f.length],rnd()*3)}}
 const cutlet=(x,y,n=5,t=0)=>{c.save();c.translate(x,y);c.rotate(t);for(let i=0;i<n;i++){round(c,-24+i*9.6,-13,8.6,27,4,'#b86a26');round(c,-23+i*9.6,-11,6.4,22,3,'#d6903f');bits(['#e8b062','#9a5218'],6,3,9,1.3,-20+i*9.6,0)}c.restore()}
 const cabbage=(x,y)=>{c.save();c.translate(x,y);strands(['#e7efc2','#cfe19a','#f6f7e0'],34,24,16);bits(['#ef8a3a'],10,9,5,2,0,-8);c.restore()}
 if(kind==='udon'||kind==='nikuudon'||kind==='tenudon'||kind==='kakiage'||kind==='curryudon'){
  oval(c,0,0,50,41,'#f4f3ef');c.strokeStyle='#4d78b8';c.lineWidth=5;c.beginPath();c.ellipse(0,0,45,36,0,0,tau);c.stroke();oval(c,0,2,39,30,kind==='curryudon'?'#b5631c':'#c98f45');strands(['#fbf3df','#f0e2bf','#fffaf0'],46,34,25)
  if(kind==='nikuudon')bits(['#7a4a32','#935c3e','#5f3825'],46,20,13,6,4,-4)
  if(kind==='kakiage'){oval(c,4,-4,25,19,'#d98a2b');bits(['#f0b654','#b9621b','#e9793a','#8fae4c'],60,23,17,4,4,-4)}
  if(kind==='tenudon'){c.save();c.rotate(-.6);round(c,-34,-9,60,15,8,'#dba04a');bits(['#f2c878','#c98330'],40,28,6,2.6,-4,-1);c.restore();c.save();c.rotate(-.35);round(c,-22,6,46,13,7,'#e0a854');c.restore();oval(c,33,-24,6,4,'#d5482e')}
  bits(['#4f9b3a','#79bb4d'],22,10,7,2.8,-20,10)
 }else if(kind==='katsu'||kind==='mixfry'){
  oval(c,0,4,51,40,'#20211f');oval(c,0,2,46,35,'#2d2e2c');cabbage(2,-14);cutlet(-2,12,5,-.12);if(kind==='mixfry'){oval(c,26,4,12,9,'#c97b2d');bits(['#e9b565','#a55a1d'],22,11,8,2,26,4)}oval(c,34,14,8,5,'#f3dc4a',.6)
 }else if(kind==='hamburg'){
  oval(c,0,3,51,40,'#f7f6f1');c.strokeStyle='#365a9c';c.lineWidth=2.2;c.beginPath();c.ellipse(0,3,46,35,0,0,tau);c.stroke();cabbage(-6,-14);oval(c,4,12,27,16,'#5b2c17');oval(c,2,8,23,12,'#74391d');oval(c,-3,4,10,3.4,'rgba(255,240,215,.35)');bits(['#e9ce76'],8,8,3,3,6,4)
 }else if(kind==='curry'||kind==='katsucurry'){
  oval(c,0,2,53,37,'#a9aaa8');oval(c,0,1,48,32,'#d3d4d1');oval(c,-10,3,34,25,'#7d3d12');oval(c,-14,-1,24,15,'#94501c');oval(c,22,-1,21,21,'#fbfaf4');bits(['#ffffff','#ece9dd'],44,18,17,2.2,22,-1);if(kind==='katsucurry')cutlet(3,2,5,-.2)
 }else if(kind==='bolognese'){
  oval(c,0,2,51,39,'#fbfaf6');strands(['#efc25e','#f7d98b','#e2ad42'],60,36,26);oval(c,0,-3,21,15,'#8d2a18');bits(['#b13d22','#7a2212','#cf5a34'],58,20,14,3,0,-3);bits(['#5a8f3a'],7,6,4,2,0,-7)
 }else if(kind==='rice'){
  oval(c,0,4,50,38,'#fbfaf6');oval(c,0,-2,37,28,'#e3b45b');bits(['#f1cf83','#d79a3a','#fbe6b0','#c66a3a','#6fa845'],150,35,26,2.7,0,-2)
 }else if(kind==='mapo'||kind==='ramen'||kind==='tantan'){
  oval(c,0,2,51,42,kind==='mapo'?'#7d1e18':'#8e1f1b');oval(c,0,1,44,35,kind==='ramen'?'#c98b4a':'#b63c16');if(kind!=='mapo')strands(['#f3dfa2','#e7c877'],34,32,23);else bits(['#f6ead2','#ecdcbb'],34,34,25,5)
  bits(['#7a2c16','#9c3a1a'],34,17,11,3.4);if(kind==='ramen'){for(const [a,b]of[[-14,-8],[8,-13],[17,6]]){oval(c,a,b,13,10,'#c98f73');oval(c,a,b,8,6,'#e5b9a0')}}else oval(c,2,-4,8,7,'#f6b62d');bits(['#5da03f','#8cc65b'],22,14,8,2.6,-12,14)
 }else if(kind==='karaage'||kind==='kushi'){
  oval(c,0,4,50,38,'#fbfaf6');cabbage(-6,-14);if(kind==='karaage')for(const [a,b]of[[-14,8],[2,14],[16,6],[4,0]]){oval(c,a,b,13,10,'#a95a1e',a);bits(['#d48a3c','#8a4514','#c07227'],18,11,8,2.6,a,b)}else for(let i=0;i<5;i++){c.save();c.translate(-22+i*11,10);c.rotate(-.35);fill(c,-1,-34,2,24,'#d9b27a');round(c,-5,-14,10,31,5,'#c47e33');bits(['#e2a458','#985019'],14,4,13,1.7);c.restore()}
 }else if(kind==='takoyaki'){
  round(c,-46,-22,92,48,7,'#2b2421');for(let i=0;i<6;i++){const a=-30+(i%3)*30,b=-9+Math.floor(i/3)*22;oval(c,a,b,14,11,'#a35a22');oval(c,a-2,b-3,11,7,'#6b2f12')}c.strokeStyle='#fbf3d2';c.lineWidth=2.6;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-42+i*13,-20);c.lineTo(-34+i*13,24);c.stroke()}bits(['#5d8f39','#d9a878'],34,40,20,2.2)
 }else if(kind==='yakisoba'||kind==='okonomi'){
  oval(c,0,4,51,38,'#26211f');if(kind==='yakisoba')strands(['#8d4d22','#a8622d','#6f3a18'],64,38,27);else{oval(c,0,1,38,29,'#9b5223');oval(c,0,-1,34,25,'#5f2b14');c.strokeStyle='#f7efcf';c.lineWidth=2.3;for(let i=0;i<8;i++){c.beginPath();c.moveTo(-30+i*8,-20);c.lineTo(-26+i*8,20);c.stroke()}}bits(['#d9a27c','#e8bd98','#5a9339'],36,30,20,3.2);bits(['#c23a3a'],7,6,4,2.4,12,8)
 }else if(kind==='don'){
  oval(c,0,2,50,41,'#f1f0ec');c.strokeStyle='#4d78b8';c.lineWidth=5;c.beginPath();c.ellipse(0,2,45,36,0,0,tau);c.stroke();oval(c,0,1,39,30,'#f0c85a');bits(['#f8e29a','#d98f35','#fbf3e0','#b9652a'],80,36,27,4.4);bits(['#4f9b3a','#79bb4d'],20,10,7,2.7,2,-4)
 }
 c.restore()
}
// 仕切り罫のある献立板。項目は [番号, 料理名, 値段, 絵]
const menus={
 gifuya:{size:[960,700],draw(c,w,h){
  fill(c,0,0,w,h,'#eadfc9');for(let i=0;i<900;i++)fill(c,rnd()*w,rnd()*h,2,2,'rgba(150,120,80,.07)')
  const band=(x,y,a,b,s)=>{fill(c,x,y,a,b,'#4a2d25');c.beginPath();c.moveTo(x,y+b);c.lineTo(x+a/2,y+b+16);c.lineTo(x+a,y+b);c.fillStyle='#4a2d25';c.fill();tall(c,s,x+a/2,y+30,30,'#f6ead2',{face:brush})}
  band(16,18,46,132,'定食');band(16,468,46,158,'ボロネーゼ')
  const list=[['ヒレカツ定食','1,800','katsu'],['ヒレ&エビフライ定食','1,780','mixfry'],['ヒレ&クリームコロッケ定食','1,580','mixfry'],['ヒレ&唐揚げ定食','1,580','karaage'],['ミックスフライ定食','1,680','mixfry'],['ハンバーグ定食','1,680','hamburg'],['チーズハンバーグ定食','1,880','hamburg'],['おろしハンバーグ定食','1,780','hamburg'],['ハンバーグエビフライ定食','1,880','hamburg'],['ハンバーグヒレカツ定食','1,880','hamburg'],['ハンバーグクリームコロッケ定食','1,580','hamburg'],['ハンバーグ唐揚げ定食','1,580','hamburg']]
  list.forEach(([n,p,k],i)=>{const x=76+(i%4)*147,y=14+Math.floor(i/4)*150;fill(c,x,y,137,92,k==='hamburg'?'#6b1622':'#51141d');dish(c,x+70,y+47,44,k);oval(c,x+10,y+84,9,9,'#2c2320');text(c,String(i+1),x+10,y+85,12);text(c,n,x+68,y+103,13,'#241a16',{max:135});text(c,p+'円',x+94,y+121,17,'#c0212f');lines(c,x+4,y+116,48,3,'rgba(60,45,35,.35)',1.4,5)})
  ;[['淡路牛ボロネーゼ','1,280'],['&ヒレカツ','1,680'],['&エビフライ','1,780'],['&ハンバーグ','1,680'],['&クリームコロッケ','1,480'],['&カレー','1,780']].forEach(([n,p],i)=>{const x=76+i*98,y=474;fill(c,x,y,92,76,'#d9c39a');dish(c,x+46,y+38,36,'bolognese');text(c,n,x+46,y+90,11,'#241a16',{max:92});text(c,p+'円',x+56,y+108,14,'#c0212f');lines(c,x+4,y+122,80,3,'rgba(60,45,35,.35)',1.3,5)})
  fill(c,672,20,196,40,'#4a2d25');text(c,'カレーライス',758,41,27,'#f6ead2',{face:brush});c.beginPath();for(let i=0;i<6;i++)c.lineTo(912+28*Math.cos(i*tau/6+tau/12),42+28*Math.sin(i*tau/6+tau/12));c.closePath();c.fillStyle='#211917';c.fill();text(c,'ぎふや',912,42,15,'#fff',{face:brush})
  ;[['カレー','850','curry'],['甘口カレー','850','curry'],['カツカレー','1,480','katsucurry'],['クリームコロッケカレー','1,280','katsucurry'],['ハンバーグカレー','1,480','katsucurry'],['唐揚げカレー','1,280','katsucurry'],['エビフライカレー','1,780','katsucurry']].forEach(([n,p,k],i)=>{const x=672+(i%2)*142,y=74+Math.floor(i/2)*112;fill(c,x,y,134,74,'#b98652');dish(c,x+67,y+37,37,k);text(c,n,x+52,y+84,12,'#241a16',{max:100});text(c,p+'円',x+104,y+99,15,'#c0212f')})
  round(c,672,528,274,112,8,null,'#4a2d25',2);text(c,'お飲み物',720,552,22,'#4a2d25',{face:brush});text(c,'生ビール 580円　ハイボール 580円',812,582,13,'#241a16');text(c,'サワー 480円　ソフトドリンク 300円から',812,604,13,'#241a16');text(c,'ノンアルビールテイスト 550円',800,625,13,'#241a16')
  text(c,'※20歳未満飲酒防止のため身分証明書等での年齢確認を実施しております。',360,655,14,'#a32026',{max:650});lines(c,40,670,840,3,'rgba(60,45,35,.4)',1.5,7)}},
 udon:{size:[560,790],draw(c,w,h){
  fill(c,0,0,w,h,'#f3f1ec');fill(c,0,0,w/2,212,'#1d3f7d');fill(c,w/2,0,w/2,212,'#7f1f2a');fill(c,0,h-200,w,200,'#7a1a26')
  const ring=(x,y,s,f)=>{c.strokeStyle=f;c.lineWidth=3;c.beginPath();c.arc(x,y,31,0,tau);c.stroke();text(c,s,x,y+2,42,f,{face:brush})}
  ring(w/4,40,'冷','#66b9ae');ring(w*.75,40,'温','#e2684f')
  ;[['肉玉ぶっかけうどん','1,380','nikuudon',0],['かき揚げぶっかけうどん','1,280','kakiage',1],['黒毛和牛肉うどん','1,350','nikuudon',2],['万博スペシャルうどん','1,800','tenudon',3]].forEach(([n,p,k,i])=>{const x=i*140+70;dish(c,x,132,58,k);const a=n.slice(0,5),b=n.slice(5);tall(c,a,x+(i%2?50:-52),18,15,'#fff',{face:brush});tall(c,b,x+(i%2?34:-36),24,13,'#fff',{face:brush});text(c,'¥'+p,x+22,197,20,'#ffd95a')})
  text(c,'冷',44,260,46,'#2f8f86',{face:brush});text(c,'温',326,260,46,'#d4553c',{face:brush})
  const L=[['冷やしかけうどん','780'],['ぶっかけうどん','780'],['おろしぶっかけうどん','930'],['きつねぶっかけうどん','980'],['とり天ぶっかけうどん','1,150'],['冷やしカレーうどん','1,180'],['明太ぶっかけうどん','1,350'],['海老天ぶっかけうどん','1,380']],R=[['かけうどん','780'],['わかめうどん','950'],['きつねうどん','980'],['とり天うどん','1,150'],['カレーうどん','1,180'],['かき揚げうどん','1,280'],['かすうどん','1,280'],['海老天ぷらうどん','1,380']]
  const put=(list,x0)=>list.forEach(([n,p],i)=>{const row=i<2?0:i<5?1:2,col=i<2?i+1:(i-2)%3,x=x0+44+col*88,y=258+row*112;dish(c,x,y,33,/海老|とり/.test(n)?'tenudon':/カレー/.test(n)?'curryudon':/かき/.test(n)?'kakiage':'udon');text(c,n,x,y+42,10.5,'#222',{max:84});text(c,'¥'+p,x,y+58,14,'#b8202c')});put(L,4);put(R,286)
  ;[['親子丼','980'],['かつ丼','1,180'],['天丼','1,180'],['天とじ丼',''],['油かす丼','1,280'],['黒毛和牛丼','1,480'],['牛・天ぷら相盛り丼','1,570'],['おにぎり','180']].forEach(([n,p],i)=>{const x=50+(i%4)*132,y=h-154+Math.floor(i/4)*84;dish(c,x,y,29,'don');text(c,n,x+60,y-12,12,'#fff',{max:66});if(p)text(c,'¥'+p,x+60,y+8,14,'#ffe08a')})}},
 yokozuna:{size:[960,690],draw(c,w,h){
  const g=c.createLinearGradient(0,0,w/2,h);g.addColorStop(0,'#f5d84a');g.addColorStop(1,'#d8422a');fill(c,0,0,w,h,'#fbf7ee');fill(c,0,0,w*.5,h,g);fill(c,12,54,w*.5-20,h-70,'#fbf7ee');fill(c,0,0,w,46,'#b81f2b')
  text(c,'日本一の串かつ 横綱',138,24,24,'#fff',{face:brush});text(c,'The best kushikatsu in Japan, YOKOZUNA',w-220,24,17)
  text(c,'定食・丼メニュー',240,86,42,'#231815',{face:brush});c.fillStyle='#2f6fae';c.beginPath();c.moveTo(16,110);c.quadraticCurveTo(20,58,70,64);c.quadraticCurveTo(48,76,60,92);c.quadraticCurveTo(70,106,96,110);c.fill();oval(c,424,86,24,26,'#e9bd92');oval(c,424,64,10,8,'#241a18')
  ;[['串かつ5本盛り定食','1,480','kushi'],['鶏の唐揚げ定食','1,480','karaage'],['焼きそば定食','1,580','yakisoba'],['カツカレー定食','1,680','katsucurry'],['大阪満喫定食','1,800','yakisoba'],['ミックスフライ定食','1,800','mixfry']].forEach(([n,p,k],i)=>{const x=20+(i%3)*150,y=120+Math.floor(i/3)*182;fill(c,x,y,143,174,'#40246b');fill(c,x+3,y+3,137,112,'#d99a56');dish(c,x+71,y+60,52,k);text(c,(i+1)+' '+n,x+71,y+130,15,'#fff',{max:136});text(c,p+'円',x+104,y+157,19,'#ffd93b')})
  ;[['牛丼','980','don'],['豚キムチ丼','980','don'],['牛カルビビビンバ丼','1,280','don'],['うな丼','1,480','don']].forEach(([n,p,k],i)=>{const x=20+i*112,y=488;fill(c,x,y,107,176,'#4a1f16');fill(c,x+3,y+3,101,108,'#c98c54');dish(c,x+53,y+58,46,k);text(c,(i+7)+' '+n,x+53,y+128,14,'#fff',{max:100});text(c,p+'円',x+64,y+154,18,'#ffd93b')})
  text(c,'大阪お好み焼き',590,72,24,'#7b2a86',{face:brush});text(c,'揚げたこ焼き(6個)',596,212,24,'#e2501f',{face:brush});text(c,'ハラール・ヴィーガンメニュー',628,478,22,'#1f7a3a',{face:brush,max:290});text(c,'横綱焼きそば',868,478,20,'#c0212f',{face:brush})
  const row=(x,y,b,n,p,f,k)=>{fill(c,x,y,b,44,f);fill(c,x,y,58,44,'#e8d3b5');dish(c,x+29,y+22,23,k);text(c,n,x+66,y+15,14,'#fff',{align:'left',max:b-76});text(c,p+'円',x+b-34,y+33,15,'#ffe35a');lines(c,x+66,y+27,60,2,'rgba(255,255,255,.5)',1.4,5)}
  ;[['お好み焼き(豚玉)','1,180'],['お好み焼き(ねぎぶっかけ)','1,280'],['お好み焼き(チーズ)','1,280'],['たこのみ焼き','1,400']].forEach(([n,p],i)=>row(500+(i%2)*226,90+Math.floor(i/2)*52,218,n,p,'#7a2f86','okonomi'))
  ;[['たこ焼き(ソース)','700'],['たこ焼き(塩マヨ)','800'],['たこ焼き(ネギ塩ダレ)','800'],['たこ焼き(ピリ辛マヨ)','800'],['たこ焼き(ポン酢マヨ)','800'],['たこ焼き(チーズ)','850'],['たこ焼き(明太マヨ)','850'],['たこ焼き(カレーチーズ)','850']].forEach(([n,p],i)=>row(500+(i%2)*226,230+Math.floor(i/2)*56,218,n,p,'#e2622c','takoyaki'))
  ;[['インドチキンカレー','2,200'],['キーマカレー','1,780'],['ほうれん草カレー','1,780']].forEach(([n,p],i)=>row(500,498+i*56,250,n,p,'#1f7a3a','curry'))
  fill(c,764,496,182,86,'#c0212f');dish(c,808,538,38,'yakisoba');text(c,'新世界焼きそば',896,520,14,'#fff',{max:92});text(c,'1,280円',896,556,20,'#ffe35a');fill(c,764,590,86,74,'#2b97cf');text(c,'おにぎり(2個)',807,610,13,'#fff',{max:80});text(c,'420円',807,642,18,'#ffe35a');fill(c,858,590,88,74,'#d9589a');text(c,'横綱アイス',902,610,14,'#fff');text(c,'400円',902,642,18,'#ffe35a')
  for(let i=0;i<24;i++)fill(c,i*40,h-14,40,14,['#40246b','#e2622c','#1f7a3a','#b81f2b'][i%4])}},
 hiyoko:{size:[960,650],draw(c,w,h){
  fill(c,0,0,w,h,'#b3161f');round(c,14,14,w-28,h-28,4,null,'#f2c74a',3);fill(c,30,40,w-60,390,'#f7d51f')
  ;[['五目炒飯定食','1,480','rice'],['天津飯定食','1,580','mapo'],['麻婆豆腐定食','1,680','mapo'],['唐揚げ定食','1,480','karaage'],['醤油ラーメン半チャンセット','1,800','ramen'],['豚骨ラーメン半チャンセット','1,800','ramen'],['葱ワンタンメン半チャンセット','1,880','ramen'],['ひよこ担々麺半チャンセット','1,880','tantan']].forEach(([n,p,k],i)=>{const x=38+(i%4)*194,y=48+Math.floor(i/4)*192;c.strokeStyle='#b3161f';c.lineWidth=3;c.strokeRect(x,y,188,184);oval(c,x+14,y+14,12,12,'#c81d26');text(c,String(i+1),x+14,y+15,15);if(i<4)fill(c,x+28,y+18,134,78,'#7d1218');dish(c,x+88,y+58,46,k);if(i>3)dish(c,x+148,y+82,23,'rice');for(let j=0;j<7;j++)oval(c,x+52+(j%4)*24+(j>3?12:0),y+112+(j>3?14:0),6,6,'#c8501c');fill(c,x+8,y+134,172,22,'#c81d26');text(c,n,x+94,y+146,16,'#fff',{max:166});text(c,'¥'+p,x+136,y+171,19,'#b3161f')})
  ;[['五目炒飯','980','rice'],['天津飯','1,080','mapo'],['麻婆豆腐','1,380','mapo'],['唐揚げ','980','karaage']].forEach(([n,p,k],i)=>{const x=822,y=50+i*94;fill(c,x,y,102,58,'#f8f3e2');dish(c,x+51,y+29,27,k);text(c,n,x+30,y+72,13,'#241a16',{max:62});text(c,'¥'+p,x+80,y+72,13,'#b3161f')})
  ;[['醤油ラーメン 1,300','9'],['豚骨ラーメン 1,300','10'],['葱ワンタンメン 1,380','11'],['ひよこ担々麺 1,380','12']].forEach(([n],i)=>{fill(c,38+i*194,440,188,28,'#f7d51f');text(c,n,132+i*194,455,15,'#b3161f',{max:180})})
  fill(c,30,476,w-60,126,'#f2c31c');fill(c,44,488,118,100,'#3b2a14');text(c,'お飲み物',103,528,24,'#f7e08a');lines(c,70,552,66,4,'rgba(255,240,190,.6)',2,8);text(c,'ソフトドリンク',250,494,18,'#b3161f');text(c,'アルコール',560,494,18,'#b3161f');lines(c,186,512,180,9,'rgba(70,40,10,.6)',2.4,9);lines(c,400,512,300,9,'rgba(70,40,10,.6)',2.4,9);oval(c,760,574,11,11,'#c81d26');text(c,'ひよこ飯店',824,574,24,'#b3161f',{face:serif})}}
}
export function atlas(mobile){
 const W=4096,H=5120,k=mobile?.375:.75,canvas=document.createElement('canvas');canvas.width=W*k;canvas.height=H*k
 const c=pen(canvas.getContext('2d'),letters),cells={};c.scale(k,k)
 const list=[],cell=(name,w,h,draw)=>list.push({name,w,h,draw})
 for(const [n,m]of Object.entries(menus))cell(n,...m.size,m.draw)
 // --- 店の看板。4月18日の並び
 cell('hiyokoSign',900,560,(c,w,h)=>{fill(c,0,0,w,h,'#c4202e');fill(c,34,34,w-68,h-68,'#fbfaf7');c.strokeStyle='#c4202e';c.lineWidth=6;c.strokeRect(62,62,w-124,h-124)
  for(const [a,b,s,t]of[[62,62,1,1],[w-62,62,-1,1],[62,h-62,1,-1],[w-62,h-62,-1,-1]]){c.lineWidth=5;for(const r of [34,68]){c.beginPath();c.moveTo(a+s*r,b);c.lineTo(a+s*r,b+t*(102-r));c.lineTo(a,b+t*(102-r));c.stroke();c.beginPath();c.moveTo(a+s*r,b);c.lineTo(a+s*r,b+t*r);c.lineTo(a,b+t*r);c.stroke()}}
  round(c,w/2-54,90,108,h-180,30,'#fbfaf7','#c4202e',5);tall(c,'ひよこ飯店',w/2+8,142,66,'#c4202e',{face:serif,step:1.08});tall(c,'中華食堂',w/2-36,150,19,'#c4202e',{face:serif,step:1.4})})
 cell('gifuyaBox',420,240,(c,w,h)=>{fill(c,0,0,w,h,'#f4f7fa');text(c,'ぎふや',w/2,h/2+4,108,'#1b1715',{face:brush,w:900});for(const a of [22,w-34])lines(c,a,52,12,17,'rgba(40,40,44,.55)',4,8)})
 cell('gifuyaSign',900,360,(c,w,h)=>{fill(c,0,0,w,h,'#eef3f8');fill(c,196,0,w-392,150,'#f8f8f6');for(const [x0,k]of[[24,'katsu'],[w-172,'hamburg']])for(let i=0;i<3;i++){fill(c,x0,14+i*114,148,104,i%2?'#a3261f':'#6d1a1b');dish(c,x0+74,66+i*114,46,i===1?'curry':k)}dish(c,360,74,66,'mixfry');dish(c,520,74,66,'hamburg');text(c,'新世界',w/2,184,52,'#1b1715',{face:brush});text(c,'ぎふや',w/2-6,282,142,'#1b1715',{face:brush,w:900});fill(c,w/2+226,282,38,38,'#b3202a');text(c,'大阪',w/2+245,302,16)})
 cell('returnSign',760,280,(c,w,h)=>{fill(c,0,0,w,h,'#eaf4fb');round(c,24,44,180,190,12,'#1d2a33');oval(c,114,142,60,40,'#eaf4fb');fill(c,54,100,120,34,'#1d2a33');text(c,'返却口',470,118,122,'#1b1b1d',{w:800,max:500});text(c,'Tray return',470,216,34,'#4a4f55',{w:500,face:latin})})
 cell('trayReturn',420,230,(c,w,h)=>{fill(c,0,0,w,h,'#fdfdfb');text(c,'トレー返却台',w/2,48,54,'#1b1b1d',{max:400});lines(c,70,84,280,1,'rgba(40,40,44,.6)',4);round(c,130,120,160,84,8,'#efe3b4','#c9b56e',3);for(const a of [68,352]){fill(c,a-13,112,26,50,'#e02424');c.beginPath();c.moveTo(a-34,158);c.lineTo(a+34,158);c.lineTo(a,206);c.fillStyle='#e02424';c.fill()}})
 cell('yokozunaMenu',620,560,(c,w,h)=>{fill(c,0,0,w,h,'#f7f9fb');const k=['kushi','karaage','yakisoba','katsucurry','takoyaki','okonomi'],n=['串かつ5本盛り定食','鶏の唐揚げ定食','焼きそば定食','カツカレー定食','大阪満喫定食','ミックスフライ定食'],p=['1,480','1,480','1,580','1,680','1,800','1,800'];k.forEach((d,i)=>{const x=12+(i%2)*302,y=8+Math.floor(i/3)*0+Math.floor(i/2)*184;dish(c,x+150,y+66,70,d);oval(c,x+34,y+34,22,17,'#1d1b1b');fill(c,x+6,y+138,284,36,'#5b2f92');text(c,n[i],x+110,y+157,20,'#fff',{max:196});text(c,p[i]+'円',x+246,y+157,22,'#ffe35a')})})
 cell('yokozunaMenu2',620,560,(c,w,h)=>{fill(c,0,0,w,h,'#f7f9fb');fill(c,0,0,w,92,'#2f6fae');text(c,'大阪名物',w/2,48,52,'#fff',{face:brush});['takoyaki','okonomi','yakisoba','don','kushi','curry'].forEach((d,i)=>{const x=12+(i%2)*302,y=98+Math.floor(i/2)*153;dish(c,x+122,y+60,56,d);if(i%2)round(c,x+206,y+18,80,64,4,'#c0212f');fill(c,x+6,y+120,284,28,'#5b2f92');text(c,['たこ焼き','お好み焼き','焼きそば','牛丼','串かつ','カレー'][i],x+146,y+135,20)})})
 cell('screenKushi',760,440,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#8c6a4c');g.addColorStop(1,'#3d1c12');fill(c,0,0,w,h,g);fill(c,60,60,340,250,'#dfe3e4');round(c,110,110,250,150,14,'#f4f1ea');for(let i=0;i<5;i++){c.save();c.translate(430+i*62,300);c.rotate(-.6);fill(c,-3,-170,6,110,'#d9b27a');round(c,-24,-80,48,150,22,'#a85f22');for(let j=0;j<40;j++)oval(c,(rnd()-.5)*40,-70+rnd()*130,4,3,j%2?'#e2a458':'#8a4514');c.restore()}oval(c,90,330,90,40,'#e6b592',-.4)})
 cell('yokozunaName',1000,170,(c,w,h)=>{c.clearRect(-2,-2,w+4,h+4);text(c,'日本一の串かつ',300,98,78,'#241c1a',{face:brush,w:900,line:8,edge:'#cfcac2',max:540});text(c,'横綱',790,86,150,'#241c1a',{face:brush,w:900,line:10,edge:'#cfcac2'})})
 cell('crest',160,160,(c,w,h)=>{c.clearRect(-2,-2,w+4,h+4);oval(c,80,80,77,77,'#d8dadb');oval(c,80,80,68,68,'#55585b');for(let i=0;i<8;i++){c.save();c.translate(80,80);c.rotate(i*tau/8);oval(c,0,-38,15,25,'#e6e7e8');c.restore()}oval(c,80,80,13,13,'#d8dadb')})
 cell('osakaLantern',220,620,(c,w,h)=>{fill(c,0,0,w,h,'#f0dfb6');for(let i=0;i<31;i++)fill(c,0,i*20,w,3,'rgba(150,116,66,.42)');tall(c,'大阪',w/2,270,142,'#201815',{face:brush,w:900,step:.98});tall(c,'好きやねん',w/2,72,34,'#201815',{face:brush,step:1.02});text(c,'フードコート',w/2,520,28,'#201815',{max:180})})
 cell('udonMenuA',760,460,(c,w,h)=>{fill(c,0,0,w,h,'#123a72');fill(c,0,0,w*.52,h,'#f5efe2');dish(c,200,190,175,'nikuudon');text(c,'肉うどん',210,396,92,'#a71f28',{face:brush,w:900,line:10});['udon','kakiage','tenudon','curryudon'].forEach((k,i)=>{dish(c,490+(i%2)*178,100+Math.floor(i/2)*208,78,k);text(c,['きつねうどん','かき揚げうどん','とり天うどん','カレーうどん'][i],490+(i%2)*178,196+Math.floor(i/2)*208,24,'#fff')})})
 cell('screenUdon',760,430,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#bfe5f4');g.addColorStop(1,'#4aa6d2');fill(c,0,0,w,h,g);dish(c,500,220,205,'udon');tall(c,'おろし',250,70,52,'#0f4d86',{face:brush});tall(c,'ぶっかけ',176,82,78,'#0f4d86',{face:brush,w:900,step:.98});tall(c,'うどん',92,190,54,'#0f4d86',{face:brush});oval(c,268,300,38,38,'#2b9ed6');text(c,'冷',268,302,46)})
 cell('udonMenuB',920,430,(c,w,h)=>{fill(c,0,0,w,h,'#17325f');const n=['親子丼','かつ丼','天丼','天とじ丼','黒毛和牛丼','とり天うどん','かすうどん','明太ぶっかけうどん','肉玉ぶっかけうどん','万博スペシャルうどん'];n.forEach((s,i)=>{const a=94+(i%5)*183,b=96+Math.floor(i/5)*212;dish(c,a,b,82,i<5?'don':i===5||i===9?'tenudon':i===8?'nikuudon':'udon');text(c,s,a,b+94,23,'#fff',{max:176})})})
 cell('manpuku',980,230,(c,w,h)=>{c.clearRect(-2,-2,w+4,h+4);round(c,6,40,80,170,34,'#2a221f');tall(c,'さぬき',46,78,40,'#efe4cc',{face:brush});text(c,'万福',330,126,206,'#2a1a12',{face:brush,w:900,line:9,edge:'#9b7450'});tall(c,'うどん',600,66,56,'#2a1a12',{face:brush,w:900});c.save();c.translate(780,130);c.rotate(-.12);oval(c,0,0,92,54,'#b3202a');c.beginPath();c.moveTo(66,0);c.lineTo(130,-52);c.lineTo(122,44);c.fillStyle='#b3202a';c.fill();c.beginPath();c.moveTo(-24,-46);c.quadraticCurveTo(12,-96,56,-36);c.fillStyle='#8d1620';c.fill();oval(c,-58,-10,11,11,'#fff');oval(c,-60,-10,5,5,'#1a1210');c.strokeStyle='#e9a8a0';c.lineWidth=4;for(let i=0;i<4;i++){c.beginPath();c.arc(-20+i*24,0,20,-1,1);c.stroke()}c.restore()})
 for(const [n,s,e]of[['order','ご注文口','ORDER HERE'],['pickup','お渡し口','PICK UP HERE']])cell(n,360,210,(c,w,h)=>{fill(c,0,0,w,h,'#fdfdfb');text(c,s,w/2,88,70,'#1b1b1d',{max:330});text(c,e,w/2,156,28,'#3a3a3c',{w:500,face:latin})})
 // --- 壁の料理の大判。8枚
 const plates=[['ramen','#9e1c1f'],['katsu','#a3261f'],['mapo','#f2efe9'],['bolognese','#e2943c'],['tantan','#26211f'],['rice','#a3261f'],['hamburg','#e9b25c'],['udon','#8c1f28']]
 plates.forEach(([k,f],i)=>cell('plate'+i,300,400,(c,w,h)=>{fill(c,0,0,w,h,f);fill(c,0,h*.78,w,h*.22,i%2?'#c9822f':'#3a201a');dish(c,w/2,h/2,166,k)}))
 // --- 注意・案内
 cell('share',300,800,(c,w,h)=>{fill(c,0,0,w,h,'#fbfbfa');fill(c,0,0,w,14,'#27409a');round(c,24,30,252,180,16,null,'#27409a',6);for(const a of [88,150,212]){oval(c,a,86,17,17,'#27409a');round(c,a-17,106,34,56,8,'#27409a')}fill(c,48,150,204,11,'#27409a');text(c,'満席時は',w/2,256,64,'#d7213a',{max:270});fill(c,28,296,186,74,'#27409a');text(c,'相席',120,334,64,'#fde23a');text(c,'の',246,340,50,'#27409a');text(c,'ご協力を',w/2,412,52,'#27409a');text(c,'お願いします。',w/2,474,46,'#27409a',{max:270});fill(c,0,520,w,280,'#27409a');text(c,'Please cooperate',w/2,562,32,'#fde23a',{face:latin,max:270});text(c,'with table sharing',w/2,600,32,'#fde23a',{face:latin,max:270});text(c,'when full.',w/2,638,32,'#fde23a',{face:latin});text(c,'客满时请拼桌',w/2,698,34);text(c,'만석 시 합석 부탁드립니다',w/2,752,28,'#fff',{max:270})})
 cell('noFood',420,260,(c,w,h)=>{fill(c,0,0,w,h,'#c4202e');text(c,'飲食物の持ち込みは',160,58,31,'#fff',{max:290});text(c,'禁止です。',120,104,40);lines(c,24,146,240,5,'rgba(255,255,255,.7)',5,20);c.strokeStyle='#fff';c.lineWidth=13;c.beginPath();c.arc(338,138,56,0,tau);c.moveTo(298,98);c.lineTo(378,178);c.stroke();fill(c,318,104,20,68,'#fff')})
 cell('restroom',240,240,(c,w,h)=>{fill(c,0,0,w,h,'#1d1e22');const p=(x,skirt)=>{oval(c,x,56,17,17,'#f5f5f4');c.fillStyle='#f5f5f4';c.beginPath();if(skirt){c.moveTo(x-13,80);c.lineTo(x+13,80);c.lineTo(x+34,156);c.lineTo(x-34,156)}else c.roundRect(x-25,80,50,76,9);c.fill();fill(c,x-13,150,11,56,'#f5f5f4');fill(c,x+3,150,11,56,'#f5f5f4')};p(74,false);p(166,true)})
 cell('liftSign',200,200,(c,w,h)=>{fill(c,0,0,w,h,'#f4f4f2');round(c,34,52,132,120,8,null,'#222',9);for(const a of [68,100,132]){oval(c,a,92,11,11,'#222');fill(c,a-11,106,22,50,'#222')}for(const [a,s]of[[80,-1],[120,1]]){c.beginPath();c.moveTo(a-13,34-s*0);c.lineTo(a+13,34);c.lineTo(a,34+s*18);c.fillStyle='#222';c.fill()}})
 for(const n of [1,2])cell('floor'+n,220,220,(c,w,h)=>{fill(c,0,0,w,h,'#34363a');text(c,n+'F',w/2,h/2+6,128,'#f4f4f2',{face:latin})})
 // --- 窓の帯と吊り幕
 cell('seat550',900,300,(c,w,h)=>{fill(c,0,0,w,h,'#f4e028');round(c,18,22,170,256,22,'#d9213c');text(c,'SEAT',103,62,44,'#fff',{face:latin});fill(c,64,96,22,120,'#fff');fill(c,64,166,78,22,'#fff');fill(c,122,186,20,56,'#fff');fill(c,64,206,20,36,'#fff');text(c,'フードコート総席数',540,64,60,'#d9213c',{max:640});text(c,'550',430,196,206,'#d9213c',{face:latin,w:900,line:14});text(c,'席以上!!',742,212,84,'#d9213c',{w:900,max:290,line:10})})
 cell('foodCourt',860,300,(c,w,h)=>{fill(c,0,0,w,h,'#f4e028');fill(c,0,0,190,h,'#c4202e');text(c,'2F',94,60,72,'#fff',{face:latin});dish(c,96,196,86,'ramen');text(c,'FOOD',440,92,132,'#1f1a18',{face:latin,w:900,line:16,edge:'#fff'});text(c,'COURT',440,214,132,'#1f1a18',{face:latin,w:900,line:16,edge:'#fff'});dish(c,742,150,112,'katsu')})
 cell('takeout',860,300,(c,w,h)=>{fill(c,0,0,w,h,'#f4e028');round(c,16,22,250,256,20,'#d9213c');text(c,'TAKE OUT',141,64,44,'#fff',{face:latin,max:230});round(c,62,118,64,130,8,null,'#fff',10);round(c,150,164,92,84,6,null,'#fff',10);text(c,'テイクアウト',556,112,98,'#d9213c',{w:900,max:560,line:12});text(c,'もご利用頂けます!!',556,222,60,'#d9213c',{max:540})})
 for(const [n,s,p,k]of[['bandUdon','うどん','780円〜','tenudon'],['bandYoshoku','洋食','850円〜','hamburg'],['bandChuka','中華食堂','','ramen']])cell(n,980,400,(c,w,h)=>{fill(c,0,0,w,h,'#f6e61f');dish(c,190,205,196,k);text(c,s,p?560:610,p?138:200,p?200:170,'#d92a24',{face:brush,w:900,line:18,max:p?430:600});if(p)text(c,p,580,318,126,'#d92a24',{w:900,line:14,max:430});lines(c,820,88,130,7,'rgba(50,40,30,.55)',5,20)})
 cell('courtBoard',480,760,(c,w,h)=>{fill(c,0,0,w,h,'#f6e61f');fill(c,0,0,w,126,'#fff');text(c,'テイクアウトOK!!',w/2,62,58,'#d9213c',{max:450});fill(c,0,126,w,250,'#1f1a18');text(c,'FOOD',w/2,196,112,'#f6e61f',{face:latin,w:900});text(c,'COURT',w/2,304,112,'#f6e61f',{face:latin,w:900,max:440});text(c,'2F',58,346,46,'#fff',{face:latin});text(c,'うどん',w/2,430,64,'#d92a24',{face:brush});dish(c,130,590,102,'udon');dish(c,350,590,102,'katsu');dish(c,240,690,70,'curry')})
 cell('drinkBoard',520,840,(c,w,h)=>{const g=c.createLinearGradient(0,120,0,h);g.addColorStop(0,'#6fc4ea');g.addColorStop(.42,'#dff0f3');g.addColorStop(.5,'#f8ea74');g.addColorStop(1,'#f4d52c');fill(c,0,0,w,h,g);fill(c,0,0,w,126,'#df3a2c');c.beginPath();c.moveTo(0,0);c.lineTo(124,0);c.lineTo(0,126);c.fillStyle='#f6dd2c';c.fill();text(c,'2F',40,40,52,'#2a2320',{face:latin});text(c,'フードコート',184,46,32,'#fff',{max:170});text(c,'店内にて',184,86,32);text(c,'販売中!',392,66,76,'#fff06a',{max:230});text(c,'ビール',170,196,100,'#ee5a45',{line:12,max:290});text(c,'各種',382,196,54,'#ee5a45',{line:8});text(c,'Beer／啤酒／맥주',160,266,28,'#6b4a34');text(c,'500',150,356,128,'#ee4a5a',{face:latin,w:900,line:12});text(c,'円〜',306,376,62,'#4a3a32',{line:7});round(c,372,238,128,240,14,'#c9d3da','#8a97a1',3);text(c,'生',436,354,76,'#27406e');c.setLineDash([5,7]);c.strokeStyle='#c98a4a';c.lineWidth=5;c.beginPath();c.moveTo(20,432);c.lineTo(500,432);c.stroke();c.setLineDash([]);text(c,'ドリンク・',150,512,76,'#ee5a45',{line:10,max:270});text(c,'フード各種',190,606,76,'#ee5a45',{line:10,max:340});text(c,'150',130,752,128,'#ee4a5a',{face:latin,w:900,line:12});text(c,'円〜',284,772,62,'#4a3a32',{line:7});oval(c,412,700,66,48,'#9a5224');oval(c,440,762,64,44,'#7d3b18');round(c,388,506,52,122,12,'#58b5dd');round(c,452,512,52,118,12,'#3b9a4a')})
 cell('lanternRed',256,256,(c,w,h)=>{fill(c,0,0,w,h,'#fdf6e6');for(let i=0;i<17;i++)fill(c,0,i*15.6,w,2.4,'rgba(170,140,100,.34)');for(const a of [64,192]){oval(c,a,128,29,82,'#d8202c');c.save();c.translate(a,129);c.scale(.35,1);text(c,'コカ・コーラ',0,0,34,'#fff',{w:900,max:150});c.restore()}})
 cell('lanternBlue',256,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a55c4');g.addColorStop(.3,'#8ea2ee');g.addColorStop(.7,'#f6f6fc');g.addColorStop(1,'#dfe4fb');fill(c,0,0,w,h,g);for(let i=0;i<17;i++)fill(c,0,i*15.6,w,2.4,'rgba(70,80,150,.28)');for(const a of [64,192]){c.save();c.translate(a,134);c.scale(.35,1);text(c,'生',0,0,150,'#2b3f9e',{w:900});c.restore()}})
 const snacks=['焼きそば','アメリカンドッグ','唐揚げ','メンチカツ','たこ焼き','フランクフルト','フライドポテト','カレーパン']
 snacks.forEach((s,i)=>cell('snack'+i,110,300,(c,w,h)=>{fill(c,0,0,w,h,'#fdfcf8');c.strokeStyle='#c4202e';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);if(i!==3&&i!==7)dish(c,w/2,46,32,['yakisoba','kushi','karaage','','takoyaki','kushi','karaage',''][i]);const n=s.length;if(n>5){tall(c,s.slice(0,4),72,106,31,'#1b1715',{step:1.02});tall(c,s.slice(4),32,132,31,'#1b1715',{step:1.02})}else tall(c,s,w/2,i===3||i===7?56:108,i===3||i===7?36:34,'#1b1715',{step:1.06});text(c,(['400','500','500','350','500','350','500','500'][i])+'円',w/2,276,22,'#c4202e')}))
 cell('cashless',220,260,(c,w,h)=>{fill(c,0,0,w,h,'#f6d81f');text(c,'CASHLESS',w/2,42,38,'#1b1715',{face:latin,w:900,max:200});text(c,'ONLY',w/2,82,38,'#1b1715',{face:latin,w:900});round(c,44,112,56,38,5,null,'#1b1715',5);round(c,132,104,32,54,5,null,'#1b1715',5);text(c,'クレジットカード',w/2,184,21,'#1b1715',{max:200});text(c,'スマホ決済等で',w/2,210,21,'#1b1715',{max:200});text(c,'お支払いください。',w/2,236,21,'#1b1715',{max:200})})
 shopCells(cell,{fill,text,tall,oval,round,lines,rnd,dish,serif,latin,tau})
 // 高い面から順に、上端の低い所へ詰める
 const sky=[[0,W,0]];let used=0
 for(const {name,w,h,draw}of list.sort((p,q)=>q.h-p.h||q.w-p.w)){
  const ww=w+8,hh=h+8;let best=null
  for(let i=0;i<sky.length;i++){
   const x=sky[i][0];if(x+ww>W)break
   let y=0;for(let j=i;j<sky.length&&sky[j][0]<x+ww;j++)y=Math.max(y,sky[j][2])
   if(!best||y<best[1])best=[x,y]
  }
  if(!best||best[1]+hh>H)throw Error('東水辺の印刷面が不足 '+name)
  const [bx,by]=best,next=[]
  for(const [l,r,t]of sky){if(l<bx)next.push([l,Math.min(r,bx),t]);if(r>bx+ww)next.push([Math.max(l,bx+ww),r,t])}
  next.push([bx,bx+ww,by+hh]);next.sort((p,q)=>p[0]-q[0]);sky.splice(0,sky.length,...next);used=Math.max(used,by+hh)
  const x=bx+4,y=by+4
  cells[name]=[(x+1)/W,(y+1)/H,(x+w-1)/W,(y+h-1)/H];c.save();c.beginPath();c.rect(x-2,y-2,w+4,h+4);c.clip();c.translate(x,y);draw(c,w,h);c.restore()
 }
 const tex=new T.CanvasTexture(canvas);tex.flipY=false;tex.anisotropy=mobile?2:8;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
 return {tex,cells,used:used/H}
}
