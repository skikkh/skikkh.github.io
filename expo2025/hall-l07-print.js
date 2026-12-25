// 会期中の写真で読めた文字だけを組み直す。写真そのものは素材に使わない。
const sans='"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif',round='"Hiragino Maru Gothic ProN","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif'
const ink='#1d1b1a',red='#a02a24'
export const sheet=2048
// 各面の位置（x,y,幅,高さ）。1辺2048の一枚にまとめる。
export const cells={
 video:[0,0,1024,584],home:[1040,0,640,360],concrete:[0,600,400,400],future:[410,600,300,300],digits:[720,600,260,260],
 suicom:[990,600,320,320],kt:[1320,600,280,280],cuco:[1610,600,320,320],bench:[0,1010,420,420],stamp:[430,910,280,280],base:[720,930,420,420],
 weight:[1150,930,240,240],injury:[1400,930,360,150],floor:[0,1440,1060,420],strip:[0,1870,1100,170],small:[1400,1090,150,170],exit:[1690,0,200,200],
 drawer:[1160,1430,260,300],tall:[1440,1430,220,240],lift:[1690,1430,180,60],press:[1690,1500,180,60]
}
export const spot=(name,u,v)=>{const [x,y,w,h]=cells[name];return [(x+u*w)/sheet,1-(y+v*h)/sheet]}
export const area=name=>[spot(name,0,1),spot(name,1,1),spot(name,1,0),spot(name,0,0)]
export const circle=name=>{const [x,y,w,h]=cells[name];return [(x+w/2)/sheet,1-(y+h/2)/sheet,w/2/sheet,h/2/sheet]}
export function drawPrints(c,scale){
 const S=(name,paint)=>{const [x,y,w,h]=cells[name];c.save();c.setTransform(scale,0,0,scale,x*scale,y*scale);c.beginPath();c.rect(0,0,w,h);c.clip();c.textAlign='center';c.textBaseline='alphabetic';paint(w,h);c.restore()}
 const text=(t,x,y,size,color=ink,weight=600,font=round,max)=>{c.fillStyle=color;c.font=`${weight} ${size}px ${font}`;max?c.fillText(t,x,y,max):c.fillText(t,x,y)}
 // 黒い縁、白い隙間、細い内線。割合は板ごとの写真から取る。
 const plate=(w,edge=.045)=>{
  const r=w/2;c.fillStyle='#171616';c.beginPath();c.arc(r,r,r,0,7);c.fill()
  c.fillStyle='#e6e9ee';c.beginPath();c.arc(r,r,r*(1-edge),0,7);c.fill()
  c.strokeStyle='#171616';c.lineWidth=w*.0055;c.beginPath();c.arc(r,r,r*(1-edge-.033),0,7);c.stroke()
 }
 // 同じ端に揃う複数行。
 const rows=(list,x,y,step,size,color,weight,font,max,align='center')=>{c.textAlign=align;list.forEach((t,i)=>text(t,x,y+i*step,size,color,weight,font,max));c.textAlign='center'}
 const hazard=(w,h,b)=>{
  c.fillStyle='#f1dc12';c.fillRect(0,0,w,h);c.fillStyle='#1a1917'
  c.save();c.beginPath();c.rect(0,0,w,h);c.rect(b,b,w-2*b,h-2*b);c.clip('evenodd')
  for(let x=-h;x<w+h;x+=b*2.2){c.beginPath();c.moveTo(x,h);c.lineTo(x+b*1.1,h);c.lineTo(x+b*1.1+h,0);c.lineTo(x+h,0);c.fill()}
  c.restore()
 }
 c.fillStyle='#dfe1e2';c.fillRect(0,0,sheet*scale,sheet*scale)
 // 中央映像。2026年1月掲載の写真に写る題名の画面を、静止で置く。縁取りの輪郭は写真を四隅で補正した位置。
 S('video',(w,h)=>{
  c.fillStyle='#f8f9fe';c.fillRect(0,0,w,h)
  // 折点を通る滑らかな縁と、その外側の角を塗る。
  const wave=(p,rest,tone)=>{
   c.fillStyle=tone;c.beginPath();c.moveTo(...p[0])
   for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],d=p[i+1],e=p[Math.min(p.length-1,i+2)];c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}
   for(const q of rest)c.lineTo(...q);c.closePath();c.fill()
  }
  wave([[246,12],[355,28],[410,49],[476,59],[552,48],[630,16]],[[606,0],[246,0]],'#1230b8')
  wave([[604,0],[628,18],[662,34],[738,50],[815,38],[892,29],[969,37],[1024,57]],[[1024,0]],'#dc1626')
  wave([[1024,142],[990,189],[985,228],[1000,283],[998,361],[994,405],[1006,450],[1024,480]],[],'#16c81c')
  wave([[38,190],[38,240],[52,300],[80,350],[86,394],[71,463],[43,537]],[[43,584],[0,584],[0,196]],'#e8161c')
  wave([[43,537],[72,552],[128,556],[194,541],[284,531],[372,546],[470,584]],[[0,584],[0,480]],'#d61430')
  wave([[466,584],[549,555],[627,548],[694,554],[744,562]],[[744,584]],'#d8141e')
  wave([[727,584],[772,549],[838,531],[905,528],[961,511],[1024,480]],[[1024,584]],'#1230b8')
  wave([[318,0],[256,13],[210,36],[168,90],[114,149],[45,187],[0,198]],[[0,0]],'#17d416')
  // 題字は一字ずつ二色の緑。末尾は虫眼鏡、「発」の払いは靴の形で終わる。
  const light='#5cc81e',deep='#12b22c';c.lineJoin='round'
  for(const [t,x,size,tone]of [['世',143,112,light],['界',269,96,deep],['の',372,80,light],['リ',459,96,deep],['ア',560,98,light],['ル',647,94,deep],['発',761,100,deep],['見',863,104,light]]){c.strokeStyle=tone;c.lineWidth=7;c.font=`800 ${size}px ${round}`;c.strokeText(t,x,292+size*.37);text(t,x,292+size*.37,size,tone,800)}
  c.lineCap='round';c.strokeStyle=deep;c.lineWidth=12;c.beginPath();c.moveTo(742,338);c.quadraticCurveTo(728,376,684,370);c.stroke()
  c.fillStyle='#ee4a24';for(const [x,y,a]of [[672,360,-.5],[814,334,.1]]){c.beginPath();c.ellipse(x,y,8,14,a,0,7);c.fill()}
  c.fillStyle='#eef6ff';c.beginPath();c.arc(930,270,24,0,7);c.fill();c.strokeStyle='#3f9fdc';c.lineWidth=5;c.beginPath();c.arc(930,270,24,0,7);c.stroke();c.strokeStyle='#ee4a24';c.lineWidth=9;c.beginPath();c.moveTo(925,300);c.lineTo(921,326);c.stroke()
 })
 // 端末の最初の画面。五つの項目名は来場写真の実文。
 S('home',(w,h)=>{
  c.fillStyle='#f2f3ee';c.fillRect(0,0,w,h)
  for(let i=0;i<70;i++){c.fillStyle=['#dbe8cf','#e3ebd2','#d3e5d4'][i%3];c.beginPath();c.ellipse((i*97)%w,(i*i*31)%h,9,5,i,0,7);c.fill()}
  c.fillStyle='#222';c.fillRect(14,14,66,26);text('日本語',47,33,17,'#fff',600,sans);c.fillStyle='#c2c4c4';c.fillRect(84,14,66,26);text('English',117,33,16,'#fff',600,sans)
  text('ジュニアSDGsキャンプへようこそ！',w/2,86,33,'#222',700,sans);c.fillStyle='#f2c61d';c.fillRect(96,95,300,5)
  text('気になるボタンをタッチしてね！',w/2+12,132,18,'#333',500,sans)
  const b=(x,y,bw,color,...rows)=>{c.fillStyle='#fff';c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.roundRect(x,y,bw,78,8);c.fill();c.stroke();rows.forEach(([t,s,k],i)=>text(t,x+bw/2,y+(rows.length>1?30+i*32:49),s,k,800,sans,bw-14))}
  b(32,166,192,'#1c6fb3',['君は、地球の未来を守る',16,'#1c5fa8'],['ヒーローだ！',29,'#d92732'])
  b(236,166,180,'#1b9b6b',['会場',19,'#1b8d62'],['ガイドマップ',24,'#1b8d62'])
  b(428,166,186,'#2064ab',['SDGsみっけ！',17,'#d23a44'],['万博ものしりクイズ',21,'#2064ab'])
  b(134,258,180,'#2f8a37',['世界のリアル発見',21,'#2f8a37']);b(326,258,190,'#d5413d',['みんなの',20,'#e0682e'],['SDGsアクション！',22,'#c8443e'])
 })
 S('concrete',w=>{plate(w);text('コンクリートの',200,130,40,ink,500,round,280);text('作り方',200,175,38,ink,500);text('How concrete is made',200,204,15,red,700,sans,154)
  rows(['コンクリートは何から作られているか知っているかな？','セメント＋水＋砂＋石を混ぜて','固めることでコンクリートが作られます'],200,232,22,14,ink,600,round,330)
  rows(['Do you know what concrete is made of?','It is created by mixing water, cement, stone','and sand, and then solidifying the mixture'],200,298,16,12.5,red,700,sans,268)
  c.fillStyle='#a5a4a2';c.beginPath();c.moveTo(140,366);c.quadraticCurveTo(152,362,156,347);c.quadraticCurveTo(162,362,174,366);c.fill()
  c.fillStyle='#1d1b1a';c.beginPath();c.moveTo(195,344);c.quadraticCurveTo(210,362,195,367);c.quadraticCurveTo(180,362,195,344);c.fill()
  for(let i=0;i<60;i++){c.fillStyle='#b2afab';c.fillRect(216+(i*37)%30,347+(i*23)%18,1.6,1.6)}for(let i=0;i<10;i++){c.fillStyle='#1d1b1a';c.beginPath();c.arc(258+(i*19)%28,347+(i*13)%17,2,0,7);c.fill()}
 })
 S('future',w=>{plate(w);text('未来のKAJIMA',150,93,30,ink,500,round,206);text('KAJIMA of the future',150,119,12,red,700,sans,108)
  rows(['鹿島の技術によって','身の回りのコンクリートが地球を守る存在になる、','そんな未来を目指しています'],150,143,16.5,12,ink,600,round,222)
  rows(["With KAJIMA's technology,",'we aim for a future where the concrete','around us ultimately','contributes to saving the Earth'],150,195,11.5,10.5,red,700,sans,196)
  c.save();c.beginPath();c.arc(150,150,138,0,7);c.clip();c.fillStyle='#3a3836';c.beginPath();c.arc(150,316,72,0,7);c.fill();c.restore()
 })
 S('digits',w=>{plate(w)
  const seg={0:'abcdef',7:'abcf',3:'abcdg',4:'bcfg'},P={a:[4,0,24,4],b:[27,4,4,20],c:[27,29,4,20],d:[4,49,24,4],e:[0,29,4,20],f:[0,4,4,20],g:[4,25,24,4]}
  ;[...'07734'].forEach((n,i)=>{for(const k in P){const [x,y,a,b]=P[k];c.fillStyle=seg[n].includes(k)?'#191817':'#c7cacc';c.fillRect(38+i*38+x,72+y,a,b)}})
  text('何が読み取れるかな？',130,150,14);text('謎解きMAPをよく見て考えてみよう！',130,168,13,ink,600,round,200)
  ;['What can be deciphered?','Take a good look at the puzzle','map and figure it out!'].forEach((t,i)=>text(t,130,186+i*14,11,red,700,sans))
 })
 S('suicom',w=>{plate(w);text('CO₂-SUICOM®',160,98,35,ink,500,sans,214)
  // 角の立った黒い塊と、上に立つ短い線。
  c.fillStyle='#4a4846';c.beginPath();c.moveTo(32,168);c.lineTo(78,150);c.lineTo(108,158);c.lineTo(108,190);c.lineTo(64,212);c.lineTo(32,198);c.fill();c.strokeStyle='#d9dadb';c.lineWidth=1.6;c.beginPath();c.moveTo(32,168);c.lineTo(64,178);c.lineTo(108,158);c.moveTo(64,178);c.lineTo(64,212);c.stroke()
  text('CO₂',44,141,13,ink,600,sans);c.strokeStyle=ink;c.lineWidth=1.2;c.beginPath();c.moveTo(26,136);c.lineTo(34,156);c.moveTo(60,128);c.lineTo(62,146);c.stroke()
  rows(['コンクリートを作るときに','発生してしまうはずのCO₂を','CO₂-SUICOM®は作っている間に','たくさん吸い込みます'],294,146,17.5,13,ink,600,round,178,'right')
  rows(['CO₂-SUICOM® absorbs a significant','amount of CO₂ that would otherwise','be produced during the cement','manufacturing process'],283,218,12.5,10,red,700,sans,186,'right')
 })
 S('kt',w=>{plate(w);text('KTドーム®',140,84,34,ink,500,sans);text('KT DOME',140,104,12,red,700,sans)
  // 本文は写真で字形だけが見える。読めない行は行数と幅だけを淡い線で残す。図は床、曲面、上がる途中の点線。
  c.fillStyle='#8f8e8c';[70,96,100,92,52].forEach((l,i)=>c.fillRect(36,124+i*12,l,3));c.fillStyle='#b98a86';[84,92,80,96,60].forEach((l,i)=>c.fillRect(44,192+i*9,l,2.4))
  c.strokeStyle=ink;c.lineWidth=4;c.beginPath();c.moveTo(162,196);c.lineTo(246,196);c.quadraticCurveTo(236,142,194,120);c.stroke()
  c.fillStyle=ink;for(let i=0;i<7;i++){const a=i/6;c.beginPath();c.arc(168+50*a*a,184-54*a,1.8,0,7);c.fill();c.beginPath();c.arc(172+60*a,186-8*a,1.8,0,7);c.fill()}c.beginPath();c.arc(214,160,5,0,7);c.fill()
 })
 S('cuco',w=>{plate(w);text('CUCO®',160,88,38,ink,500,sans)
  rows(['NEDO グリーンイノベーション基金事業のもと、','55の企業・大学・研究機関が協力して、','2030年までを目標に、炭素を活用するための','コンクリートを開発'],41,128,15.5,11.5,ink,600,round,236,'left')
  rows(['Supported by the NEDO Green Innovation Fund,','fifty-five companies, universities','and research institutions are collaborating','to develop concrete that utilizes','carbon to meet the goal for 2030'],43,192,15,10.5,red,700,sans,238,'left')
 })
 S('bench',w=>{plate(w);text('KAJIMA',217,55,28,ink,500,sans);text('スイコムベンチ',218,97,31,ink,500,round,201);text('SUICOM BENCH',222,121,12.5,red,700,sans,97)
  rows(['スイコムベンチには','CO₂を吸収するコンクリートが','使われているよ！'],389,163,17,13,ink,600,round,160,'right')
  rows(['SUICOM BENCH','is made of a type of concrete','that absorbs CO₂!'],391,210,11,9.6,red,700,sans,127,'right')
  rows(['同時に3人まで座れます'],393,254,12,13,ink,600,round,116,'right');rows(['The bench can seat up to','three people at once'],391,269,10.5,9.2,red,700,sans,104,'right')
  text('CO₂',124,171,20,ink,500,sans);c.strokeStyle=ink;c.lineWidth=1.4;c.beginPath();c.moveTo(92,171);c.quadraticCurveTo(114,184,130,205);c.moveTo(149,140);c.quadraticCurveTo(150,166,160,189);c.stroke()
  c.fillStyle='#2b2928';c.beginPath();c.ellipse(202,262,74,60,0,0,7);c.fill();c.strokeStyle='#e6e9ee';c.lineWidth=2;c.beginPath();c.ellipse(202,262,64,51,0,0,7);c.stroke()
  // 丸い花、尖った花、丸二つ、葉の三本線。
  c.fillStyle='#e6e9ee';for(let i=0;i<5;i++){c.beginPath();c.arc(176+9.5*Math.cos(i*1.257-1.57),247+9.5*Math.sin(i*1.257-1.57),6,0,7);c.fill()}
  for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(212+4*Math.cos(a-.6),282+4*Math.sin(a-.6));c.lineTo(212+12*Math.cos(a),282+12*Math.sin(a));c.lineTo(212+4*Math.cos(a+.6),282+4*Math.sin(a+.6));c.fill()}
  for(const [x,y,r]of [[181,280,8],[236,267,6]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}
  c.fillStyle='#2b2928';for(const [x,y]of [[176,247],[212,282]]){c.beginPath();c.arc(x,y,3.4,0,7);c.fill()}
  c.strokeStyle='#e6e9ee';c.lineWidth=2.6;c.beginPath();c.moveTo(205,262);c.quadraticCurveTo(210,240,234,236);c.moveTo(208,262);c.quadraticCurveTo(216,246,239,243);c.moveTo(212,262);c.quadraticCurveTo(220,252,238,250);c.stroke()
  // 座面15枚。左の水平から右下まで、内外の楕円の間を割る。
  c.fillStyle='#2b2928';for(let i=0;i<15;i++){const a=t=>[Math.cos(t),Math.sin(t)],t0=(189-i*155/15)*Math.PI/180,t1=t0-.150,q=(t,o)=>{const [x,y]=a(t);return o?[202+152*x,260+126*y]:[202+89*x,260+71*y]};c.beginPath();c.moveTo(...q(t0,1));c.lineTo(...q(t1,1));c.lineTo(...q(t1,0));c.lineTo(...q(t0,0));c.fill()}
 })
 S('stamp',w=>{plate(w,.07);text('KAJIMA',140,64,20,ink,600,sans);text('重すぎる',140,108,34,ink,500);text('スタンプ',140,154,44,ink,500);text('Too-Heavy STAMP',140,190,19,red,700,sans)})
 S('base',w=>{plate(w,.07);text('KAJIMA',210,58,22,ink,600,sans);text('謎解きベース',210,98,37,ink,500)
  c.strokeStyle='#b3262c';c.lineWidth=17;c.beginPath();c.arc(232,232,92,0,7);c.stroke();c.lineWidth=22;c.beginPath();c.moveTo(166,299);c.lineTo(112,352);c.stroke()
  c.fillStyle='#4b4846';c.fillRect(128,276,60,86);text('?',236,280,136,'#242120',800,sans)
 })
 S('weight',w=>{plate(w,.03);text('KAJIMA',120,54,19,ink,600,sans,76);text('11.75kg',120,96,42,ink,700,sans,152);text('CONCRETE',120,121,18,ink,500,sans,114);text('STAMP',120,142,18,ink,500,sans,70)
  rows(['EXPO2025','OSAKA, KANSAI,','JAPAN','KAJIMA','CORPORATION'],48,164,8,6.5,ink,600,sans,54,'left');rows(['CO₂','-100g'],178,164,12,10.5,ink,600,sans,38)
  c.fillStyle='#2a2322';c.fillRect(111,156,39,62);c.beginPath();c.ellipse(130.5,218,19.5,6,0,0,7);c.fill();c.fillStyle='#57504d';c.beginPath();c.ellipse(130.5,156,19.5,6,0,0,7);c.fill()
  c.strokeStyle='#6d6b69';c.lineWidth=1;c.beginPath();c.moveTo(158,158);c.quadraticCurveTo(176,154,190,144);c.moveTo(158,184);c.quadraticCurveTo(178,186,196,182);c.stroke()
 })
 // 吊り看板の横長と、装置の上の縦長。どちらも内側は黄色の無地。
 S('injury',(w,h)=>{hazard(w,h,16);text('重いので',74,94,38,ink,800,sans,104);text('ケガ',173,96,52,'#c3271f',800,sans,82);text('に注意!!',281,95,42,ink,800,sans,124);c.fillStyle='#c3271f';for(const x of [153,193]){c.beginPath();c.arc(x,36,3.6,0,7);c.fill()}text('Heavy Item. Danger of Injury!',192,122,17,'#b3261e',700,sans,204)})
 S('tall',(w,h)=>{hazard(w,h,15);text('重いので',112,64,34,ink,800,sans,130);text('ケ',68,132,62,'#c3271f',800,sans,52);text('ガ',152,132,62,'#c3271f',800,sans,52);text('に',62,178,24,ink,800,sans);text('注意!!',130,178,40,ink,800,sans,100);rows(['Heavy Item.','Danger of Injury!'],112,198,17,14,'#b3261e',700,sans,104)})
 S('lift',(w,h)=>{c.fillStyle='#f3f1ee';c.fillRect(0,0,w,h);text('持ち上げる',90,31,24,ink,600);text('Lift up',90,52,18,'#c3271f',700,sans)})
 S('press',(w,h)=>{c.fillStyle='#f3f1ee';c.fillRect(0,0,w,h);text('押　す',90,31,24,ink,600);text('Press',90,52,18,'#c3271f',700,sans)})
 S('strip',(w,h)=>{hazard(w,h,17);text('重いため体に負担がかかります。',w/2,78,58,ink,800,round,960);text('ご注意ください',w/2-90,132,40,ink,800);text('Please exercise caution.',w-210,140,24,'#b3261e',800,sans)})
 // 操作の床貼り。番号と日英の語句は判読済み。図は手順が分かる線だけ。
 S('floor',(w,h)=>{
  c.fillStyle='#c9cacb';c.fillRect(0,0,w,h);c.strokeStyle='#33312f';c.lineWidth=3
  const list=[['引き出す','Slide it out'],['紙をセット','Place the paper'],['押し込む','Slide it in'],['持ち上げて引く','Lift and pull'],['ゆっくり押す','Press slowly'],['持ち上げて戻す','Lift it back']]
  list.forEach(([a,b],i)=>{const x=208+i*110,y=214;c.beginPath();c.roundRect(x,y,96,112,7);c.stroke();c.fillStyle='#262422';c.fillRect(x,y,26,26);text(String(i+1),x+13,y+21,20,'#fff',800,sans)
   c.lineWidth=2.4;c.strokeRect(x+34,y+36,28,48);if(i<4||i===5){const up=i===2||i===3||i===5;c.beginPath();c.moveTo(x+78,y+(up?78:42));c.lineTo(x+78,y+(up?42:78));c.moveTo(x+71,y+(up?51:69));c.lineTo(x+78,y+(up?42:78));c.lineTo(x+85,y+(up?51:69));c.stroke()}c.lineWidth=3
   text(a,x+48,y+136,15,ink,700,round,104);text(b,x+48,y+154,13,'#b3261e',700,sans,104)})
  for(const x of [28,886]){c.beginPath();c.roundRect(x,120,146,276,10);c.stroke();[['ひとりチャレンジ','Solo Attempt',226],['ふたりチャレンジ','Duo Attempt',360]].forEach(([a,b,y],i)=>{
   for(const dx of i?[-34,34]:[0]){c.beginPath();c.arc(x+73+dx,y-78,10,0,7);c.stroke();c.beginPath();c.moveTo(x+73+dx,y-67);c.lineTo(x+73+dx,y-40);c.lineTo(x+62+dx,y-18);c.moveTo(x+73+dx,y-40);c.lineTo(x+84+dx,y-18);c.stroke()}
   text(a,x+73,y,15,ink,700,round,136);text(b,x+73,y+16,12,'#b3261e',700,sans)})}
 })
 S('drawer',(w,h)=>{c.fillStyle='#c81f1f';c.fillRect(0,0,w,h);c.fillStyle='#f3f1ee';c.fillRect(8,118,244,98);c.fillRect(78,50,108,32);c.fillRect(86,242,84,38)
  rows(['重いのでケガに注意してね','持ち上がらなかったら','大人と一緒に持ち上げてみよう'],130,137,19,16,ink,600,round,178);rows(["It's heavy, so be careful not to hurt yourself.","If you can't lift it, try lifting it with an adult."],130,193,15,12,'#c3271f',700,sans,236)
  text('レバーはゆっくり引きだしてね',132,64,7.6,ink,600,round,92);text('Pull the lever gently',132,75,7,'#c3271f',700,sans,56)
  rows(['レバーはトレイが止まるまで、','ゆっくり押してね'],128,251,8,6.4,ink,600,round,76);rows(['Push the lever gently','until the tray comes to a stop'],128,268,7,5.8,'#c3271f',700,sans,76)})
 // 登り禁止の小札。人物の輪郭と斜線のみ。下の細字は未読なので線で残す。
 S('small',(w,h)=>{c.fillStyle='#eceae6';c.fillRect(0,0,w,h);c.strokeStyle='#4c4a48';c.lineWidth=5;c.beginPath();c.arc(84,40,12,0,7);c.moveTo(76,54);c.lineTo(52,82);c.lineTo(80,96);c.moveTo(58,74);c.lineTo(36,60);c.stroke();c.beginPath();c.arc(50,104,20,0,7);c.stroke();c.strokeStyle='#c3271f';c.beginPath();c.moveTo(20,24);c.lineTo(128,122);c.moveTo(128,24);c.lineTo(20,122);c.stroke();c.fillStyle='#8d8b88';c.fillRect(24,140,102,4);c.fillStyle='#b98a86';c.fillRect(24,150,102,3)})
 S('exit',(w,h)=>{c.fillStyle='#f4fff6';c.fillRect(0,0,w,h);c.fillStyle='#0fae55';c.fillRect(0,0,w,h);c.fillStyle='#f4fff6';c.fillRect(66,22,84,156);c.fillStyle='#0fae55';c.beginPath();c.arc(112,52,12,0,7);c.fill();c.strokeStyle='#0fae55';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(106,72);c.lineTo(96,112);c.lineTo(118,132);c.lineTo(110,160);c.moveTo(96,112);c.lineTo(80,142);c.lineTo(62,146);c.moveTo(106,76);c.lineTo(84,92);c.moveTo(108,76);c.lineTo(132,96);c.stroke()})
}
// 天井の投影。局所座標で横±5.6m、手前-1.0mから奥5.3mまでを1cm単位で描く。
// 題字、宣言文、幹、枝、のぞく空の位置は、来場写真を天井面へ戻した値。投稿者名は載せない。
export const film={half:5.6,near:-1,depth:6.3}
export function drawCeiling(c,w,h){
 const W=film.half*200,H=film.depth*100,X=u=>(u+film.half)*100,Y=v=>(film.near+film.depth-v)*100
 c.setTransform(w/W,0,0,h/H,0,0)
 c.fillStyle='#a87a22';c.fillRect(0,0,W,H)
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 const leaf=(x,y,r,tone,alpha)=>{c.fillStyle=tone;c.globalAlpha=alpha;c.beginPath();c.ellipse(x,y,r,r*.62,rnd()*3,0,7);c.fill()}
 // 幹に近い手前ほど明るい黄、左奥ほど茶、奥ほど黄緑が混じる。
 for(let i=0;i<13000;i++){
  const x=rnd()*W,y=rnd()*H,u=x/100-film.half+(rnd()-.5)*1.6,v=film.near+film.depth-y/100+(rnd()-.5)*1.6,glow=Math.exp(-((u-.6)**2)/7-((v-.1)**2)/3.2)+rnd()*.3,k=i%4
  leaf(x,y,1.8+rnd()*4.6,k===3&&rnd()<.5?'#6b4f22':glow>.75?['#f6d21e','#f0c21c','#ffdf3a','#e0a81c'][k]:u<-1&&v>.9?['#8a6426','#a3782a','#6f5426','#b48a30'][k]:v>1.5?['#b98f2c','#c2ab38','#a67a28','#cdb647'][k]:['#dba524','#e2b83a','#c48a22','#cdb342'][k],.8)
 }
 // 葉の間の空。右手前に淡い大きな抜け、左と手前中央に青い小片。
 for(const [u,v,a,b,n,tone]of [[2.7,.75,.75,.85,420,'#c4d6ec'],[1.6,2.9,.25,.4,70,'#9fc2ea'],[2.9,2.2,.5,.3,90,'#bdd2ec'],[-1.1,2.9,.22,.35,40,'#5a86dc'],[-1.8,1.5,.1,.8,40,'#5a86dc'],[.15,-.12,.12,.25,36,'#6aa8e6'],[.85,-.2,.3,.2,60,'#7fb6ea'],[-2.05,-.2,.12,.3,26,'#5a96e2'],[1.6,1,.12,.35,36,'#a9c8ea']])
  for(let i=0;i<n;i++){const t=rnd()*7,r=1.35*rnd()**.7*(.62+.38*Math.cos(t*3+a*9)*Math.cos(t*5+b*4));leaf(X(u+a*r*Math.cos(t)),Y(v+b*r*Math.sin(t)),2+rnd()*5,tone,.9)}
 c.globalAlpha=1;c.strokeStyle='#5b472c';c.lineCap='round'
 // 折点を通る枝。根元tから先端eへ細くする。
 const line=(t,e,...p)=>{
  let [x,y]=p[0];const n=(p.length-1)*7
  for(let i=1;i<=n;i++){
   const g=Math.min(p.length-2,Math.floor((i-.001)/7)),k=i/7-g,a=p[Math.max(0,g-1)],b=p[g],d=p[g+1],f=p[Math.min(p.length-1,g+2)],q=j=>.5*(2*b[j]+(d[j]-a[j])*k+(2*a[j]-5*b[j]+4*d[j]-f[j])*k*k+(3*b[j]-a[j]-3*d[j]+f[j])*k*k*k),U=q(0),V=q(1)
   c.lineWidth=t+(e-t)*i/n;c.beginPath();c.moveTo(X(x),Y(y));c.lineTo(X(U),Y(V));c.stroke();x=U;y=V
  }
 }
 const twig=(x,y,a,l,t,n)=>{const e=[x+Math.cos(a)*l,y+Math.sin(a)*l];line(t,t*.6,[x,y],[(x+e[0])/2+(rnd()-.5)*l*.25,(y+e[1])/2],e);if(n)for(const d of [-.5,.42])twig(...e,a+d+(rnd()-.5)*.4,l*(.62+rnd()*.2),t*.62,n-1)}
 line(19,12,[-.78,-1],[-.74,-.3],[-.9,.36]);line(9,4,[-.9,.36],[-1.3,1.6],[-1.45,2.9]);line(8,4,[-.9,.36],[-.66,1.2],[-.55,2.4],[-.4,3.6]);line(6,3,[-.9,.36],[-1.45,.55],[-1.9,.8]);line(9,4,[-.76,-.7],[-1.7,-.15],[-2.6,.45],[-3.5,1.3])
 line(5,9,[-.8,0],[.1,.85],[.98,1.66]);line(9,13,[.98,1.66],[1.9,2.1],[3.4,3],[5.2,3.9]);line(6,16,[-1.35,2.3],[-.3,2.6],[.5,2.95]);line(16,20,[.5,2.95],[1.55,3.4],[2.6,4.3]);line(10,6,[1.97,-1],[1.9,.2],[1.8,.96],[2.25,1.96]);line(5,3,[1.8,.96],[1.4,.8],[1,.5])
 for(const q of [[-1.45,2.9,1.7,.6,4,3],[-.4,3.6,1.4,.7,5,4],[-1.9,.8,2.6,.45,3,3],[-3.5,1.3,2.4,.6,3.5,3],[-2.6,.45,2,.4,3,3],[2.25,1.96,1.3,.6,5,3],[3.4,3,1.1,.6,5,4],[2.6,4.3,.8,.5,10,3],[1.55,3.4,-.9,.5,4,3],[2.6,2.5,-1.2,.45,3.5,3],[.7,3.05,-1.4,.5,3,3],[1,.5,3.5,.35,2.5,2],[-1.3,1.6,2.5,.6,4,3],[-.62,1.8,1.1,.5,3,3]])twig(...q)
 // 題字と宣言文。写真の字は横より縦が長いので1.2倍に伸ばす。
 const words=(t,u,v,s,color='#3c3a39',max)=>{c.setTransform(w/W,0,0,1.2*h/H,w/W*X(u),h/H*Y(v));c.font=`800 ${s}px ${sans}`;c.textAlign='center';c.lineJoin='round';c.strokeStyle='#e6ebf0';c.lineWidth=s*.2;max?c.strokeText(t,0,0,max):c.strokeText(t,0,0);c.fillStyle=color;max?c.fillText(t,0,0,max):c.fillText(t,0,0)}
 words('あつ',-.88,1.63,8.5);words('集まれ！みんなの',-.02,1.3,24,'#33312f',192);words('せんげん',.32,1.13,8.5);words('SDGs',-.48,.84,45,'#3b80d2',90);words('宣言！',.4,.87,22,'#33312f',64)
 words('節水する',-.29,3.2,17);words('ぽいすてしない',2.42,2.42,30);words('I will start to use solar energy.',-1.59,1.9,13,'#3c3a39',176);words('蛇口を開きっぱなしにしない',1.44,.26,17);words('食べ物を大事にする。',-1.25,.1,8.6)
 c.setTransform(1,0,0,1,0,0)
}
