// 2025年10月8日の公開で読めた文字と版面だけを描き直した原図。写真の貼込みはしない。
// 人や機体に隠れた語、細字、キャラクターの絵、読取り用の符号は描かず、記録に残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
const W=2048
// [左,上,右,下]。0〜1。画像は上下を反転しない。
const area=(x,y,w,h)=>[x/W,y/W,(x+w)/W,(y+h)/W]
export const tile={
 slide:area(2,2,796,448),          // 三枚を縦に並べる
 taxi:area(808,0,600,850),steps:area(1416,0,600,850),
 plate:area(808,858,1200,275),
 livery:area(808,1141,1200,318),
 dream:area(808,1470,620,92),sky:area(1440,1470,600,190),built:area(808,1572,620,190),
 reg:area(808,1776,420,92),joby:area(1252,1792,290,104),ana:area(1664,1680,208,70),
 anaTail:area(1640,1780,300,96),trial:area(808,1880,300,36),aero:area(808,1924,150,70),
 exit:area(980,1924,170,110),line:area(2,1376,796,664),seven:area(1180,1924,40,56),
 ribbon:area(1640,1890,60,150)
}
export const slideStep=456/W
function font(size,weight=600,style=''){return style+' '+weight+' '+size+'px "Helvetica Neue","Inter","Hiragino Sans","Noto Sans JP",sans-serif'}
function painter(c){
 const box=(x,y,w,h,k,r=0)=>{c.fillStyle=k;c.beginPath();r?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
 function text(s,x,y,size,k='#fff',align='left',weight=600,width){
  c.font=font(size,weight);c.fillStyle=k;c.textAlign=align;c.textBaseline='alphabetic'
  if(width){const m=c.measureText(s).width,t=Math.min(1.25,width/m);c.save();c.translate(x,y);c.scale(t,1);c.fillText(s,0,0);c.restore()}
  else c.fillText(s,x,y)
 }
 const oval=(x,y,a,b,k,rot=0,line)=>{c.beginPath();c.ellipse(x,y,a,b,rot,0,Math.PI*2);if(line){c.strokeStyle=k;c.lineWidth=line;c.stroke()}else{c.fillStyle=k;c.fill()}}
 function poly(k,pts,line,close=true){
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()
  if(line){c.strokeStyle=k;c.lineWidth=line;c.lineJoin='round';c.stroke()}else{c.fillStyle=k;c.fill()}
 }
 // ANA の斜体と二本の帯
 function ana(x,y,h,ink='#1b2f87',band=['#123a8c','#2aa3dd'],outline=false){
  c.save();c.translate(x,y);c.transform(1,0,-.21,1,0,0)
  c.font='800 '+h*1.36+'px "Helvetica Neue",Arial,sans-serif';c.textAlign='left';c.textBaseline='alphabetic'
  const w=c.measureText('ANA').width,s=h*2.35/w
  c.save();c.scale(s,1);c.fillStyle=ink;c.fillText('ANA',0,0);c.restore()
  c.fillStyle=band[0];c.fillRect(h*2.45,-h,h*.62,h);c.fillStyle=band[1];c.fillRect(h*3.07,-h,h*.2,h)
  if(outline){c.strokeStyle='#e9f3ff';c.lineWidth=h*.05;c.strokeRect(h*2.45,-h,h*.82,h)}
  c.restore()
 }
 // Joby の帯の印と社名
 function joby(x,y,h,k='#101828',mark=k){
  c.save();c.translate(x,y-h);c.scale(h/50,h/50)
  c.strokeStyle=mark;c.lineWidth=5.6;c.lineJoin='round';c.lineCap='round'
  c.beginPath();c.moveTo(4,5);c.bezierCurveTo(14,1,25,8,33,25);c.bezierCurveTo(37,34,40,44,46,46);c.bezierCurveTo(57,45,68,21,74,3)
  c.bezierCurveTo(60,4,45,14,35,29);c.bezierCurveTo(27,40,13,40,7,28);c.bezierCurveTo(3,20,2,11,4,5);c.stroke()
  c.restore()
  text('Joby',x+h*1.72,y-h*.04,h*1.03,k,'left',500)
 }
 return {c,box,text,oval,poly,ana,joby}
}
// 上から見た機体の略図。昇降用の六つのプロペラと主翼・尾翼の位置は実機と同じ比率。
function plan(p,x,y,s,turn,body,wing,motor,battery){
 const {c,oval,poly}=p
 c.save();c.translate(x,y);c.rotate(turn);c.scale(s,s)
 const blade=(u,r)=>{c.strokeStyle=body;c.lineWidth=.045;for(let i=0;i<5;i++){const a=i*Math.PI*.4+.3;c.beginPath();c.moveTo(u,r);c.lineTo(u+1.4*Math.cos(a),r+1.4*Math.sin(a));c.stroke()}}
 poly(wing,[[.95,-.6],[1.05,-2.8],[.6,-5.6],[-.1,-5.6],[.05,-2.8],[-.1,-.6],[-.1,.6],[.05,2.8],[-.1,5.6],[.6,5.6],[1.05,2.8],[.95,.6]])
 for(const r of [-1,1])poly(wing,[[-2.2,.12*r],[-1.7,.12*r],[-2.4,2.3*r],[-3.3,2.3*r]])
 c.beginPath();c.moveTo(3.1,0);c.bezierCurveTo(2.7,-.75,1.3,-.85,.1,-.72);c.bezierCurveTo(-1.2,-.55,-2.2,-.2,-3,0);c.bezierCurveTo(-2.2,.2,-1.2,.55,.1,.72);c.bezierCurveTo(1.3,.85,2.7,.75,3.1,0);c.fillStyle=body;c.fill()
 for(const r of [-2.84,2.84]){c.lineWidth=.42;c.strokeStyle=body;c.beginPath();c.moveTo(.1,r);c.lineTo(2.3,r);c.stroke()}
 if(battery)for(const r of [-1,1]){poly(battery,[[.15,.9*r],[.8,.9*r],[.86,2.35*r],[.2,2.35*r]]);poly(battery,[[.9,2.6*r],[2.1,2.6*r],[2.1,3.08*r],[.9,3.08*r]])}
 for(const [u,r] of [[2.63,-2.84],[2.63,2.84],[.2,-5.64],[.2,5.64],[-2.09,-2.2],[-2.09,2.2]]){blade(u,r);oval(u,r,.24,.24,motor)}
 c.restore()
}
// 側面の略図
function sideView(p,x,y,s,body,dark){
 const {c,oval}=p
 c.save();c.translate(x,y);c.scale(s,s)
 c.fillStyle=body
 c.beginPath();c.moveTo(3.2,.05);c.bezierCurveTo(2.6,-.75,1.6,-1.12,.6,-1.15);c.lineTo(-2.7,-.85);c.lineTo(-3.4,-2.1);c.lineTo(-2.5,-2.1);c.lineTo(-1.9,-.95);c.lineTo(-1.4,-.2);c.bezierCurveTo(-.4,.42,1.8,.5,3.2,.05);c.fill()
 c.fillStyle=dark;c.beginPath();c.ellipse(1.1,-.28,1.6,.56,-.08,0,Math.PI*2);c.fill()
 c.strokeStyle=body;c.lineWidth=.24
 for(const [a,b] of [[.2,2.2],[-.4,1.5]]){c.beginPath();c.moveTo(a,-1.2);c.lineTo(b,-1.42);c.stroke()}
 c.lineWidth=.07
 for(const [u,v] of [[2.2,-1.75],[1.4,-1.6],[-2.7,-2.4]]){c.beginPath();c.moveTo(u-1.4,v+.06);c.lineTo(u+1.4,v-.06);c.stroke();oval(u,v+.12,.16,.24,body)}
 for(const u of [2.6,-.2]){c.beginPath();c.moveTo(u-.5,.2);c.lineTo(u,.8);c.stroke();oval(u,.88,.16,.16,dark)}
 c.restore()
}
function slides(p){
 const {c,box,text,oval,poly,ana,joby}=p
 const frame=(n,draw)=>{c.save();c.translate(2,2+456*n);c.beginPath();c.rect(0,0,796,448);c.clip();draw();c.restore()}
 frame(0,()=>{
  const g=c.createLinearGradient(0,0,796,448);g.addColorStop(0,'#0c4fa6');g.addColorStop(.6,'#1763c4');g.addColorStop(1,'#1156ad')
  box(0,0,796,448,g)
  // 右下は弧で切った白と赤
  c.save();c.beginPath();c.moveTo(796,326);c.quadraticCurveTo(738,398,652,448);c.lineTo(796,448);c.closePath();c.clip();box(640,320,156,128,'#eef0f4');box(640,398,156,32,'#c0321f');c.restore()
  ana(222,88,41,'#f1f7ff',['#123a8c','#3fb2e6'],true);joby(414,88,41,'#f4f8ff')
  text('お越しいただきまして、',410,212,44,'#fff','center',600)
  text('誠にありがとうございます。',422,280,44,'#fff','center',600)
  // 左下は白線の機体。輪郭だけを引く。
  c.strokeStyle='#dbe9ff';c.lineWidth=1.7;c.globalAlpha=.86
  for(const [x,y,w] of [[208,346,44],[336,346,46],[478,356,44],[402,370,26],[276,368,24]]){oval(x,y,w,5,'#dbe9ff',-.03,1.6);poly('#dbe9ff',[[x-11,y+3],[x+11,y+3],[x+8,y+40],[x-8,y+40]],1.6)}
  oval(316,412,20,24,'#dbe9ff',0,1.8);poly('#dbe9ff',[[196,352],[240,366],[300,398],[330,392],[420,386],[468,388]],1.8,false)
  poly('#dbe9ff',[[300,430],[262,440]],1.6,false);poly('#dbe9ff',[[332,430],[366,440]],1.6,false)
  c.globalAlpha=1
 })
 frame(1,()=>{
  box(0,0,796,448,'#e6dde3')
  text('空飛ぶクルマの特徴',22,36,21,'#3b3a48','left',500);box(22,48,752,2.4,'#28408f');ana(712,34,18)
   text('空飛ぶクルマ　＝　電動の垂直離着陸できる新しいヒコーキ',72,88,25,'#45434e','left',500)
  const g=c.createLinearGradient(0,150,0,420);g.addColorStop(0,'#c9b3bd');g.addColorStop(.75,'#c5a0a6');g.addColorStop(1,'#b46f78')
  box(22,196,352,212,g);sideView(p,196,318,34,'#474652','#1d1c26')
  for(const [x,k,a,b,line] of [[98,'#d5d62b','電動','Electric'],[198,'#66c6d8','垂直','VTOL'],[300,'#f3eef2','飛行機','Small Aircraft',1]]){
   oval(x,150,49,49,k);if(line)oval(x,150,49,49,'#3a70bd',0,2)
   if(b==='VTOL'){text('垂直',x,143,21,'#2f4a5c','center',600);text('離着陸',x,166,21,'#2f4a5c','center',600)}
   else{text(a,x,154,24,'#35343c','center',600);text(b,x,175,b.length>9?10:13,'#4a4952','center',500)}
  }
  poly('#25242b',[[424,214],[442,268],[424,322]])
  text('地球や人に優しい',472,150,25,'#2f9a55','left',500);text('飛行機',672,150,25,'#3558a8','left',500)
  for(const [y,a,b] of [[208,'静か'],[294,'二酸化炭素ゼロ'],[382,'滑走路不要','No Runway']]){
   oval(632,y,142,40,'#28b534');text(a,632,y+(b?1:9),27,'#1d3320','center',600);if(b)text(b,632,y+24,18,'#1d3320','center',500)
  }
 })
 frame(2,()=>{
  const g=c.createLinearGradient(0,0,796,448);g.addColorStop(0,'#d7c2cd');g.addColorStop(1,'#cbb0bd');box(0,0,796,448,g)
  text('空飛ぶクルマは',24,58,27,'#3a3a44','left',500)
  text('電池',24,112,27,'#0f9b55','left',700);text('と',80,112,27,'#3a3a44','left',500);text('モーター',108,112,27,'#6b3fae','left',600);text('で動く',240,112,27,'#3a3a44','left',500)
  plan(p,434,264,42,-2.23,'#77727d','#dfa9b8','#6a35c4','#18b04b')
  text('モーター→',112,216,25,'#6b3fae','left',600);text('←　電池',532,160,27,'#0f9b55','left',700)
 })
}
function taxi(p){
 const {c,box,text,oval,poly,ana,joby}=p
 const navy='#23346f'
 c.save();c.translate(808,0);box(0,0,600,850,navy)
 text('エアタクシーが使えたら ...',308,74,39,'#f4f5fb','center',500)
 function map(y,h,title,sub,land,water,route,bars,size){
  c.save();c.beginPath();c.roundRect(28,y,544,h,12);c.clip();box(28,y,544,h,'#dfdedb');land();water();c.restore()
  text(title,40,y+31,23,'#1b1e2b','left',800);text(sub,40,y+51,15,'#1b1e2b','left',700)
  text('※仮想のルートであり実際の運航ルートとは異なります。',562,y+20,9.4,'#22242e','right',600)
  c.setLineDash([9,7]);poly('#26377c',route,2.8,false);c.setLineDash([])
  for(const [x,v] of [route[0],route.at(-1)])oval(x,v,6,6,'#26377c')
  bars.forEach(([name,value,w],i)=>{
   const v=y+size+i*24
   text(name,bars.x-6,v+15,15.5,i?'#1b1e2b':'#3d8fcb','right',800)
   box(bars.x,v,w,i?16:18,i?'#25307a':'#3d8fcb');text(value,bars.x+3,v+13.5,13,'#fff','left',700)
  })
 }
 // 東京湾奥の陸と水の境、丘陵の淡い緑。細かな地名は省略し、記録に残す。
 const tokyo=[['eVTOL','21min',62],['電車','63min',182],['タクシー','65min',188],['バス','105min',302]];tokyo.x=256
 map(106,264,'TOKYO','東京都心ー成田空港',()=>{for(const [x,y,a,b] of [[370,140,90,46],[430,250,120,60],[330,170,52,30],[520,320,80,54]])oval(x,y,a,b,'#c7cfc4')},
  ()=>{poly('#93a9a9',[[122,316],[150,290],[178,276],[208,268],[236,274],[262,300],[300,318],[330,340],[330,372],[132,372]])},
  [[128,280],[200,256],[330,222],[430,204],[508,192]],tokyo,172)
 // 都心側の乗降場は枝分かれした点で示される
 for(const [x,y] of [[84,276],[108,304],[122,264],[128,258]]){poly('#26377c',[[128,280],[x,y]],2.6,false);oval(x,y,5,5,'#26377c')}
 const osaka=[['eVTOL','14min',40],['タクシー','49min',142],['バス','52min',152],['電車','54min',158]];osaka.x=410
 map(500,264,'OSAKA','大阪中心地ー関西空港',()=>{for(const [x,y,a,b] of [[90,520,70,20],[250,516,90,22],[520,640,46,110],[470,720,40,60]])oval(x,y,a,b,'#c7cfc4')},
  ()=>{poly('#93a9a9',[[28,570],[70,574],[120,560],[190,548],[250,538],[300,530],[330,560],[356,596],[342,640],[322,690],[296,720],[250,764],[28,764]]);oval(60,650,34,46,'#dfdedb')},
  [[396,540],[372,604],[330,650],[276,700],[228,742]],osaka,162)
 for(const [x,y] of [[396,514],[418,540],[396,566],[418,554]]){poly('#26377c',[[396,540],[x,y]],2.6,false);oval(x,y,5,5,'#26377c')}
 poly('#d9d8d4',[[212,748],[236,736],[242,744],[220,756]])
 sideView(p,304,462,34,'#eceef2','#171b26')
 joby(146,818,34,'#f4f6fc');ana(368,816,31,'#f4f6fc',['#17479a','#3fa9e0'],true);c.restore()
 // 右の五段
 c.save();c.translate(1416,0);box(0,0,600,850,navy)
 text('エアタクシーサービスの使い方',304,72,38,'#f4f5fb','center',500)
 const rows=[[112,118,'Step.1','スマホで簡単に予約。',['スマホアプリで目的地を入力すると、','最適なエアタクシーを選ぶことができます。']],
  [241,126,'Step.2','ポートでスマートに搭乗。',['バーティポート※１に到着後、簡単な手続きで','スムーズにご搭乗いただけます。']],
  [382,120,'Step.3','エアタクシーに乗る。',['エアタクシーの機体に、ご案内いたします。','最大４名まで、ご搭乗いただけます。']],
  [519,122,'Step.4','目的地までひとっ飛び。',['最高時速 320km で目的地まで飛んでいきます。','静かで環境に優しい機体で、快適な空の旅を','お楽しみください。']],
  [654,126,'Step.5','最後までシームレスに。',['到着ポートが目的地から離れていても大丈夫。','一括予約された地上交通で皆様を最終目的地へ','快適に送り届けます。']]]
 const man=(x,y,h)=>{oval(x,y-h*.9,h*.075,h*.095,'#2b2d38');oval(x,y-h*.86,h*.06,h*.07,'#e7c4a8');poly('#2f4b86',[[x-h*.13,y-h*.76],[x+h*.13,y-h*.76],[x+h*.12,y-h*.36],[x+h*.09,y],[x+h*.02,y],[x,y-h*.3],[x-h*.03,y],[x-h*.1,y],[x-h*.12,y-h*.36]]);box(x+h*.13,y-h*.4,h*.2,h*.15,'#20242f')}
 rows.forEach(([y,h,a,b,lines],i)=>{
  const k=i===3?'#eef0f4':'#dedad8'
  poly(k,[[22,y],[578,y],[578,y+h],i<4?[480,y+h]:[300,y+h],...(i<4?[[400,y+h+14],[320,y+h]]:[]),[22,y+h]])
  text(a,242,y+24,21.5,'#2b2f44','left',500);text(b,318,y+24,21.4,'#2b2f44','left',500)
  lines.forEach((s,j)=>text(s,242,y+52+j*25,15.6,'#2c2f3d','left',500))
  c.save();c.beginPath();c.rect(22,y,214,h+6);c.clip()
  if(i===0){man(136,y+h-4,102)}
  if(i===1){box(92,y+62,24,50,'#c9ccd2',4);box(152,y+50,24,58,'#c9ccd2',4);box(97,y+70,14,10,'#7d8896',2);man(138,y+h-14,78)}
  if(i===2){sideView(p,136,y+74,25,'#f7f7f8','#15171d');man(38,y+h-6,48)}
  if(i===3){sideView(p,132,y+80,24,'#f7f7f8','#15171d');for(const x of [84,104,130,178])oval(x,y+48,3.4,34,'#5d5f68',.1)}
  if(i===4){poly('#234f8f',[[34,y+80],[52,y+62],[88,y+58],[112,y+40],[150,y+40],[166,y+60],[180,y+66],[180,y+82],[34,y+84]]);for(const x of [66,152]){oval(x,y+84,14,14,'#22242b');oval(x,y+84,7,7,'#aab0ba')}poly('#cfe0f2',[[96,y+57],[116,y+44],[146,y+44],[156,y+57]]);man(160,y+92,72)}
  c.restore()
 })
 joby(120,824,34,'#f4f6fc');ana(364,822,31,'#f4f6fc',['#17479a','#3fa9e0'],true);c.restore()
}
function plate(p){
 // 撮影用の銘板。1.8×0.41m。
 const {c,box,text,oval,poly,ana,joby}=p
 c.save();c.translate(808,858);c.beginPath();c.rect(0,0,1200,275);c.clip();box(0,0,1200,275,'#f8f9fb')
 const red='#d2232c',blue='#1156b0',grey='#bfc9d6'
 oval(120,18,96,46,grey);oval(40,62,86,72,blue);oval(26,150,56,46,grey);oval(16,250,72,44,blue);oval(96,262,66,34,grey)
 oval(1160,20,92,64,red);oval(1098,30,40,28,blue);oval(1186,120,54,54,blue);oval(1180,206,70,52,red);oval(1098,254,96,50,red);oval(1160,262,42,24,blue)
 ana(405,84,36);joby(583,86,37,'#1f56a8','#1f56a8')
 text('大阪・関西万博 「空飛ぶクルマ」 デモ飛行',600,137,36,'#1d1d22','center',500)
 text('Expo 2025 Osaka, Kansai, Japan eVTOL Demonstration Flight',600,186,31.5,'#1d1d22','center',700)
 text('2 0 2 5 - 1 0 - 0 8',600,230,31,'#1d1d22','center',700)
 text('©Expo 2025',264,264,12,'#333','left',500);c.restore()
}
// 機体側面の塗り分け。u -19.8〜-13.2m、高さ 0.40〜2.10m。
export const paintU=[-19.8,-13.2],paintY=[.4,2.1]
const U=u=>(u-paintU[0])/(paintU[1]-paintU[0])*1200,Y=y=>(paintY[1]-y)/(paintY[1]-paintY[0])*318
function curve(c,pts,closed=true){
 const n=pts.length;c.beginPath()
 for(let i=0;i<(closed?n:n-1);i++){
  const g=j=>pts[closed?(j+n)%n:Math.max(0,Math.min(n-1,j))],a=g(i-1),b=g(i),d=g(i+1),e=g(i+2)
  if(!i)c.moveTo(U(b[0]),Y(b[1]))
  c.bezierCurveTo(U(b[0]+(d[0]-a[0])/6),Y(b[1]+(d[1]-a[1])/6),U(d[0]-(e[0]-b[0])/6),Y(d[1]-(e[1]-b[1])/6),U(d[0]),Y(d[1]))
 }
}
function livery(p){
 const {c,box}=p
 c.save();c.translate(808,1141);c.beginPath();c.rect(0,0,1200,318);c.clip();box(0,0,1200,318,'#d9dcdf')
 // 登録記号より後ろは尾翼と同じ紺
 c.beginPath();c.moveTo(U(-18.97),Y(2.2));c.lineTo(U(-19.0),Y(1.72));c.lineTo(U(-19.12),Y(1.28));c.lineTo(U(-19.2),Y(.4));c.lineTo(-9,330);c.lineTo(-9,-9);c.closePath();c.fillStyle='#16267c';c.fill()
 // 白い縁より前の風防と機首。上端は棟の手前で横一線に切れる。
 curve(c,[[-14.62,1.768],[-14.77,1.782],[-14.85,1.752],[-14.77,1.68],[-14.52,1.565],[-14.24,1.40],[-14.0,1.21],[-13.87,1.04],[-13.845,.93],[-13.90,.82],[-14.05,.71],[-14.23,.635],[-14.5,.52],[-14.62,.3]],false)
 c.lineTo(U(-13),Y(.3));c.lineTo(U(-13),Y(1.768));c.closePath();c.fillStyle='#07080b';c.fill()
 // 側窓を囲む黒い滴形。25番の輪郭の画素を胴の面へ投影し、26番で照合した。
 curve(c,[[-17.2,1.46],[-17.15,1.64],[-17.0,1.75],[-16.68,1.81],[-16.16,1.80],[-15.61,1.77],[-15.25,1.72],[-14.9,1.65],[-14.54,1.495],[-14.27,1.31],[-14.08,1.13],[-13.99,1.0],[-13.985,.90],[-14.09,.79],[-14.33,.69],[-14.9,.615],[-15.43,.595],[-15.84,.60],[-16.13,.645],[-16.47,.76],[-16.81,.95],[-17.05,1.17]])
 c.fillStyle='#08090c';c.fill()
 // 室内が透ける三つの窓と戸の合わせ目
 c.fillStyle='#4b5057'
 for(const w of [[[-14.88,1.56],[-14.77,1.595],[-14.58,1.53],[-14.46,1.27],[-14.39,1.05],[-14.5,.995],[-14.71,1.04],[-14.81,1.25]],[[-15.85,1.58],[-15.70,1.655],[-15.33,1.66],[-15.19,1.48],[-15.07,1.05],[-15.16,.935],[-15.64,.955],[-15.80,1.09]],[[-16.92,1.59],[-16.72,1.665],[-16.49,1.65],[-16.28,1.49],[-16.16,1.09],[-16.25,1.015],[-16.62,1.13],[-16.85,1.35]]]){curve(c,w);c.fill()}
 c.strokeStyle='#23262b';c.lineWidth=2.2
 curve(c,[[-15.98,1.74],[-15.12,1.66],[-14.96,1.3],[-14.98,.86],[-15.3,.74],[-15.86,.78],[-16.02,1.25]]);c.stroke()
 c.strokeStyle='#c2c6cb';c.lineWidth=1.2;for(const u of [-17.45,-18.05]){c.beginPath();c.moveTo(U(u),Y(2));c.lineTo(U(u),Y(.6));c.stroke()}
 c.restore()
}
function marks(p){
 const {c,box,text,oval,poly,ana,joby}=p
 const clear=(x,y,w,h,k)=>box(x,y,w,h,k)
 // 幕の大書き。地色は幕と同じ。
 clear(803,1465,630,102,'#1a62b8');text('Dream of Flight.',818,1540,74,'#dfe6f0','left',600)
 clear(1435,1465,610,200,'#0b1f82');text('The sky was',1450,1540,74,'#dfe6f4','left',600);text('never the limit.',1450,1612,74,'#dfe6f4','left',600)
 // 10月8日の写真で人に隠れた語は空けておく。
 clear(803,1567,630,200,'#0b1f82');text('Built to',812,1624,49,'#dfe6f4','left',600);text('seamlessly into',1067,1624,49,'#dfe6f4','left',600);text('life.',1136,1682,49,'#dfe6f4','left',600)
 clear(808,1776,420,92,'#e9ebee');text('N542JX',1018,1850,88,'#15171c','center',600)
 clear(1240,1776,380,130,'#eceef1');joby(1262,1872,68,'#15171c')
 clear(1640,1670,300,96,'#eceef1');ana(1672,1742,56)
 clear(1640,1780,300,96,'#16267c');c.save();c.translate(1676,1852);c.transform(1,0,-.21,1,0,0);c.font='800 76px "Helvetica Neue",Arial,sans-serif';c.fillStyle='#e8edf6';c.textAlign='left';c.fillText('ANA',0,0);c.restore()
 clear(808,1880,300,36,'#08090c');text('EXPERIMENTAL',958,1908,29,'#e6e8ec','center',500)
 c.save();c.translate(-432,68);clear(1240,1856,150,70,'#e9ebee');poly('#b92530',[[1246,1914],[1256,1866],[1266,1866],[1284,1914]],3);poly('#b92530',[[1256,1866],[1272,1914]],3,false);text('AERO',1292,1886,23,'#3b3d45','left',500);text('TOYOTA',1292,1911,23,'#3b3d45','left',500);c.restore()
 // 非常口。緑地の避難口の図記号。
 c.save();c.translate(-420,68);clear(1400,1856,170,110,'#12924a');box(1494,1868,58,86,'#f3f7f2')
 oval(1476,1880,8,8,'#fff');c.strokeStyle='#fff';c.lineWidth=11;c.lineCap='round';c.lineJoin='round'
 for(const s of [[[1470,1894],[1464,1918],[1482,1932],[1484,1952]],[[1464,1918],[1446,1934],[1426,1938]],[[1470,1896],[1490,1908],[1502,1902]],[[1468,1896],[1448,1904],[1440,1918]]])poly('#fff',s,9,false)
 poly('#12924a',[[1494,1902],[1504,1898],[1504,1908]]);c.lineCap='butt';c.restore()
 clear(1180,1924,40,56,'#eceef1');text('7',1200,1970,44,'#1a1c22','center',500)
 const g=c.createLinearGradient(1640,0,1700,0);g.addColorStop(0,'#b31a24');g.addColorStop(1,'#c92834');box(1640,1890,60,150,g)
 c.save();c.translate(1676,2030);c.rotate(-Math.PI/2);text('REMOVE BEFORE FLIGHT',0,0,11.5,'#f3e5e5','left',700);c.restore()
}
// 大型画面の背後にある濃紺の幕の白い線画。10月8日の写真の画面下で見える線だけ。
function lineArt(p){
 const {c,box,poly,oval}=p
 box(0,1372,802,672,'#0b1f82');c.save();c.translate(2,1376);c.beginPath();c.rect(0,0,796,664);c.clip()
 const k='#d9e2f7',w=2.4,o=(pts,close=false)=>{
  c.beginPath();pts.forEach(([x,y],i)=>{if(!i)return c.moveTo(x,y);const [a,b]=pts[i-1],m=pts[i+1];if(m&&i<pts.length-1)c.quadraticCurveTo(x,y,(x+m[0])/2,(y+m[1])/2);else c.lineTo(x,y)})
  if(close)c.closePath();c.strokeStyle=k;c.lineWidth=w;c.stroke()
 }
 // 左のプロペラの付根とポッド
 o([[0,60],[60,44],[150,48],[214,56]]);for(let i=0;i<5;i++)o([[52+i*15,84],[56+i*15,58],[66+i*13,40]])
 o([[56,96],[128,92]]);o([[120,92],[126,48],[230,34],[330,46],[352,70],[352,132],[250,172],[150,158],[118,132],[112,92]],true)
 o([[352,84],[440,72],[520,92]]);o([[352,128],[452,132],[516,170]])
 // 胴と風防。画面の柱の後ろを通る。
 o([[150,430],[214,322],[322,254],[420,232],[520,250],[600,300],[640,372]]);o([[150,430],[240,452],[420,440],[560,420],[640,372]])
 o([[196,420],[256,338],[340,290],[420,276],[430,430]]);o([[454,276],[540,300],[596,360],[454,424]])
 o([[150,430],[96,500],[60,590]]);o([[176,440],[130,520],[104,610]]);o([[60,590],[104,610]])
 // 右の翼端と尾翼
 o([[520,92],[600,70],[640,20]]);o([[516,170],[640,204],[742,222]]);o([[640,20],[742,222]]);o([[668,16],[760,216],[742,222]]);o([[600,70],[588,132],[606,204]]);o([[606,204],[620,160],[640,20]])
 c.restore()
}
export function hallPrint(mobile){
 const canvas=document.createElement('canvas'),s=mobile?.5:1
 canvas.width=canvas.height=W*s
 const texture=new T.CanvasTexture(canvas)
 texture.flipY=false
 texture.anisotropy=mobile?4:8
 function draw(){
  const c=pen(canvas.getContext('2d',{alpha:false}),letters);c.setTransform(s,0,0,s,0,0)
  c.fillStyle='#fff';c.fillRect(0,0,W,W)
  const p=painter(c)
  slides(p);taxi(p);plate(p);livery(p);marks(p);lineArt(p)
 }
 draw();fixedPrint(texture);texture.needsUpdate=true
 return texture
}
