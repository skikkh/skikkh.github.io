// C04 韓国館の印刷面・表示画面。会期中の写真と公式VRで読めた文を描き直す。実写や映像の画素は使わない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {knot} from './silk.js'
import {dice} from './hall-c04-parts.js'

const JP='"Noto Sans JP","Hiragino Sans","Yu Gothic UI","Yu Gothic",sans-serif'
const KR='"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif'
const LA='"Helvetica Neue",Arial,sans-serif'
const css=k=>'#'+k.toString(16).padStart(6,'0')
const tau=Math.PI*2

function text(c,s,x,y,size,{font=JP,weight=500,color='#fff',align='left',width=0}={}){
  c.font=weight+' '+size+'px '+font
  c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=color
  const w=c.measureText(s).width
  // 実物の行幅が分かる行は、その幅へ字間ごと合わせる。
  if(width&&w>0){c.save();c.translate(x,y);c.scale(width/w,1);c.fillText(s,0,0);c.restore()}
  else c.fillText(s,x,y)
}
function lines(c,rows,x,y,step,size,options){rows.forEach((s,i)=>s&&text(c,s,x,y+i*step,size,options))}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function round(c,x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
function oval(c,x,y,a,b,color,turn=0){c.beginPath();c.ellipse(x,y,a,b,turn,0,tau);c.fillStyle=color;c.fill()}
function path(c,points,color,width,close=false,fill){
  c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p))
  if(close)c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(color){c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke()}
}
function emblem(c,x,y,size,color){for(const [u,v,w,h,k] of knot)rect(c,x+u*size,y+v*size,w*size,h*size,color||css(k))}
// 文字と確認できるが内容を読めなかった行。語の区切りと長さだけを残す。
function unread(c,x,y,w,h,color,seed){c.fillStyle=color/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
// 飲食の店の表示だけは内装の担当の区画。元の描き方を残す。
function unreadShop(c,x,y,w,h,color,seed){
  const f=dice(seed);let u=0
  c.globalAlpha=.62
  while(u<w){const l=Math.min(w-u,h*(1.4+4.6*f()));round(c,x+u,y-h*.72,l,h*.62,h*.25,color);u+=l+h*.55}
  c.globalAlpha=1
}

// 二次元コードは三隅の目印と占有範囲だけ。読取り用の中身は作らない。
function code(c,x,y,s){
  rect(c,x,y,s,s,'#f4f4f2');rect(c,x+s*.07,y+s*.07,s*.86,s*.86,'#8d8d8c')
  for(const [u,v] of [[.07,.07],[.69,.07],[.07,.69]]){
    rect(c,x+u*s,y+v*s,s*.24,s*.24,'#f4f4f2');rect(c,x+(u+.01)*s,y+(v+.01)*s,s*.21,s*.21,'#101011')
    rect(c,x+(u+.04)*s,y+(v+.04)*s,s*.15,s*.15,'#f4f4f2');rect(c,x+(u+.07)*s,y+(v+.07)*s,s*.09,s*.09,'#101011')
  }
}

// 640×360 の案内画面。左端の織り帯は四頁で共通。
function page(c,x,y,base,tint,draw){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,640,360);c.clip()
  const g=c.createLinearGradient(0,0,640,0)
  base.forEach(([t,k])=>g.addColorStop(t,k));c.fillStyle=g;c.fillRect(0,0,640,360)
  c.globalAlpha=.6
  for(const [u,v,w,h] of [[24,8,22,82],[58,38,46,18],[20,112,28,40],[56,122,40,18],[22,190,26,86],[54,214,48,20],[26,318,18,42],[52,330,34,14]])rect(c,u,v,w,h,tint)
  c.globalAlpha=1
  draw(c);emblem(c,614,334,18,'#e9edf3');c.restore()
}
const pale='#bfe2fb'
function boards(c){
  page(c,0,0,[[0,'#d5b1d8'],[.1,'#9aa0d6'],[.22,'#7d8fc9'],[1,'#5f74b4']],'#e79bb5',c=>{
    text(c,'韓国館のテーマ',110,78,34,{weight:700,color:pale})
    text(c,'Connecting Lives（いのちをつなぐ）',110,128,21,{color:pale})
    lines(c,['韓国館は、「21世紀の大韓民国のアイデンティティ」と「未来技術」の','調和を通じて、国境や世代、技術の枠を超えた未来の理想像を提案します。','展示は3つのゾーンで構成され、それぞれのテーマは以下の通りです：'],110,164,15.5,12.1,{color:'#e7f2fb'})
    lines(c,['・人と人とのつながり','・技術と生命のつながり','・世代と世代のつながり'],110,219,15.5,12.6,{color:'#e7f2fb'})
    lines(c,['韓国館では、来場者自身が空間の中を自由に動き、','積極的に参加することで展示を完成させていきます。','「見る」展示から「感じる」体験へー五感を通じて共感と没入を誘う、','新しい形の展示をお楽しみください。'],110,276,16,12.1,{color:'#e7f2fb'})
  })
  const blue=[[0,'#9fc0f3'],[.09,'#5b62e0'],[.17,'#1420d8'],[.55,'#0514cf'],[1,'#0a2ce4']]
  page(c,640,0,blue,'#c36bd2',c=>{
    text(c,'第1館 展示概要',122,72,32,{weight:700,color:pale})
    text(c,'직조',122,121,19,{font:KR,color:pale});text(c,'織物 Weaving',164,121,19,{color:pale})
    lines(c,['第1館のビジュアルモチーフは、「経糸（たていと）と緯糸（よこいと）」に由来しています。','空間全体の5面に設置された143の照明は、','伝統的な織物を作る際の織りの技法である縦横の糸を象徴しています。','糸と糸がつながり、立体的に編み上げられていくプロセスを通じて、','「言語の壁を越えた人と人とのつながり」という第1館のテーマを視覚的に表現しています。'],122,162,15.5,11.3,{color:'#e3eefc'})
    lines(c,['また、AI技術を活用し、来場者の声がリアルタイムで音楽に変換されるシステムは、','制作チームが独自に開発したものです。','その場でしか体験できない音によって空間が毎回異なる表情を見せ、','再訪時にも新たな体験ができるよう設計されています。'],122,247,15.5,11.3,{color:'#e3eefc'})
  })
  page(c,1280,0,[[0,'#a7bbef'],[.1,'#c25a96'],[.19,'#d30f3a'],[.55,'#d90a3c'],[.72,'#cf4f96'],[1,'#b98be0']],'#e35b83',c=>{
    text(c,'第2館 展示概要',128,84,32,{weight:700,color:pale})
    text(c,'荒廃した都市から、命の再生へ',128,137,20,{color:pale})
    lines(c,['第2館は、韓国の技術によって回復する命をテーマに、','韓国の水素エネルギー技術を用いて演出されています。',,'私たちが日常で使っていた現代の機器は、','化石のようにコンクリートの瓦礫に埋もれています。',,'そこに観覧者の吐息と水素燃料が化学反応を起こして生まれた水（バブル）が降り注ぎ、','命をよみがえらせる源泉水として機能するのであります。'],128,182,14.6,12.1,{color:'#f8e9ee'})
    c.globalAlpha=.55
    path(c,[[452,132],[600,132]],'#7a2f66',1.4);c.strokeRect(492,138,46,30)
    c.beginPath();c.arc(515,210,34,0,tau);c.stroke()
    for(const [u,v,r] of [[466,158,9],[560,186,7],[572,240,8],[474,232,5]]){c.beginPath();c.arc(u,v,r,0,tau);c.stroke()}
    c.globalAlpha=1
  })
  page(c,0,360,blue,'#c36bd2',c=>{
    text(c,'第3館 展示概要',122,82,32,{weight:700,color:pale})
    text(c,'同じ時間の中の旋律',122,133,20,{color:pale})
    lines(c,['第3館では、2025年の祖父と孫娘の物語から始まり、','2040年に女子高生になった「スヨン」が、祖父が残した未完成の楽曲を','未来の先端技術を用いて完成させるという ストーリーが展開されます。',,'私たちが伝えたいことは、','「未来の世代が現代の想いを受け継いでいく」ということです。',,'三面スクリーンを活用した没入型シネマ(Immersive Cinema)の空間で、','祖父の遺品である自動演奏ピアノと、','躍動感あふれるK-POPによる華やかな饗宴を、ぜひご堪能ください。'],122,174,14.4,12,{color:'#e3eefc'})
  })
  // 問いかけの画面。語の位置は写真の並び。
  c.save();c.translate(640,360);c.beginPath();c.rect(0,0,640,360);c.clip()
  rect(c,0,0,640,360,'#0a1630')
  const f=dice(41);for(let i=0;i<900;i++)rect(c,f()*640,f()*360,1.1,1.1,'rgba(190,214,240,'+(.2+.55*f())+')')
  text(c,'What is most precious to you?',320,54,27,{font:LA,weight:700,color:'#9bd3f7',align:'center'})
  text(c,'私たちにとって最も大切なものは？',320,86,20,{weight:600,color:'#9bd3f7',align:'center'})
  for(const [s,x,y,k] of [['きぼう',58,136],['성공',44,162,1],['자식',78,158,1],['家族',70,184],['LOVE',106,180],['Dream',254,184],['かぞく',252,228],['진심',316,198,1],['가족',334,252,1],['화합',420,150,1],['信頼',470,184],['つながり',508,172],['Family',520,208],['Healing',546,118],['Smile',570,138]])text(c,s,x,y,13,{font:k?KR:JP,color:'#a9d8f5'})
  c.shadowColor='#48a7e8';c.shadowBlur=7
  for(const [x,y,s] of [[22,250,.9],[66,214,1.1],[108,262,.95],[150,266,.9],[196,250,.95],[242,278,1],[292,270,.95],[346,272,1],[398,262,.95],[448,246,1],[498,262,.95],[546,236,1.05],[600,222,1.1],[84,318,1.2],[196,320,1.15],[318,326,1.2],[436,318,1.2],[552,316,1.2]]){
    path(c,[[x-36*s,y+90],[x-32*s,y+40],[x-21*s,y+23],[x-8*s,y+19]],'#7fd2f8',2.3)
    path(c,[[x+36*s,y+90],[x+32*s,y+40],[x+21*s,y+23],[x+8*s,y+19]],'#7fd2f8',2.3)
    c.beginPath();c.ellipse(x,y,13*s,17*s,0,2.2,7.2);c.stroke()
  }
  c.shadowBlur=0;c.restore()
  // 待機場所の自立画面
  c.save();c.translate(1280,360);c.beginPath();c.rect(0,0,640,360);c.clip()
  const g=c.createLinearGradient(0,0,640,360);g.addColorStop(0,'#3a4674');g.addColorStop(.55,'#8c93b8');g.addColorStop(1,'#59638d')
  c.fillStyle=g;c.fillRect(0,0,640,360)
  c.globalAlpha=.7
  for(let i=0;i<9;i++)path(c,[[250+i*46,0],[330+i*42,300]],'#4b5273',3)
  for(let i=0;i<6;i++)path(c,[[220,i*50],[640,30+i*50]],'#4b5273',2.4)
  for(let i=0;i<7;i++){path(c,[[i*28,0],[60+i*32,300]],'#d5dbec',5);path(c,[[i*40,0],[i*40-90,220]],'#cfd6e8',3)}
  c.globalAlpha=1;rect(c,0,232,640,128,'rgba(34,64,150,.42)')
  lines(c,['韓国館の待機スペースには、ハンサンカラムシで作られた、『チョロン』という伝統的な提灯で','装飾されており、来場者を温かく迎えるとともに、','自然・人・技術が調和した韓国文化の姿を伝えています。'],54,238,20,13.6,{weight:600})
  lines(c,['The waiting area of the Korea Pavilion offers a warm welcome to visitors, adorned with lanterns','made from Hansan Mosi, which symbolize a culture where nature, humanity,','and technology coexist in harmony.'],54,300,18,12.6,{font:LA,weight:500})
  c.restore()
}
function lump(c,x,y,r,f,tones){
  oval(c,x,y,r,r*.82,tones[0],f()*3)
  for(let i=0;i<16;i++)oval(c,x+(f()-.5)*r*1.5,y+(f()-.5)*r*1.15,r*(.1+.24*f()),r*(.08+.16*f()),tones[1+Math.floor(f()*(tones.length-1))],f()*3)
  oval(c,x-r*.3,y-r*.34,r*.2,r*.07,'rgba(255,226,190,.75)',-.5)
}
// 店頭の縦長看板。料理は写真の構成を面と線で描き起こす。
function banners(c){
  const panel=(x,w,h=620)=>{
    c.save();c.translate(x,722);c.beginPath();c.rect(0,0,w,h);c.clip();rect(c,0,0,w,h,'#c5161d')
    c.strokeStyle='rgba(255,120,110,.16)';c.lineWidth=1.2
    for(let j=0;j<9;j++)for(let i=0;i<5;i++){
      const u=i*66+(j%2)*33,v=j*76
      for(let t=0;t<6;t++){c.beginPath();c.moveTo(u,v);c.lineTo(u+38*Math.cos(t*tau/6),v+38*Math.sin(t*tau/6));c.stroke()}
    }
  }
  const f=dice(77)
  panel(0,244)
  oval(c,122,184,150,172,'#17120f')
  for(const [x,y,r] of [[60,70,42],[140,58,46],[210,96,44],[34,140,44],[106,134,48],[180,160,48],[62,214,48],[138,226,50],[214,236,46],[96,290,44],[172,300,44],[30,268,38]])lump(c,x,y,r,f,['#8d2410','#b63715','#d2581f','#6a180c','#e07a35'])
  for(const [x,y,a] of [[92,108,.8],[146,196,-.5],[74,248,1.1],[184,120,.2]])oval(c,x,y,19,4.5,'#4c8130',a)
  text(c,'CHICKEN',122,438,48,{font:LA,weight:900,align:'center'});round(c,46,458,152,42,7,'#241314');text(c,'チキン',122,489,27,{weight:700,align:'center'});c.restore()
  panel(250,262)
  oval(c,131,126,116,76,'#c36a24');oval(c,131,110,106,58,'#dc9043');oval(c,92,84,46,18,'rgba(255,216,150,.6)',-.25)
  for(let i=0;i<34;i++)oval(c,50+f()*160,72+f()*50,3,1.6,'#f3dfb4',f()*3)
  for(let i=0;i<13;i++)oval(c,14+i*20,178+9*Math.sin(i*2.1),21,15,i%2?'#4f8f33':'#77b344',f())
  rect(c,34,192,194,17,'#f2ecd8');oval(c,78,206,30,8,'#87a04a');oval(c,178,206,30,8,'#87a04a')
  for(const [x,y,r] of [[48,238,33],[100,244,38],[156,240,38],[210,238,33]])lump(c,x,y,r,f,['#7f2110','#a93415','#cf5a22','#5f150a'])
  for(let i=0;i<9;i++)oval(c,28+i*26,274,20,13,'#e2912f',f())
  round(c,28,284,206,46,20,'#d68b3a')
  text(c,'BURGER',131,438,48,{font:LA,weight:900,align:'center'});round(c,55,458,152,42,7,'#241314');text(c,'バーガー',131,489,27,{weight:700,align:'center'});c.restore()
  panel(518,248)
  c.beginPath();c.arc(140,128,112,0,tau);c.fillStyle='#e7dfcf';c.fill()
  const wedge=(a,b,k,speck)=>{c.beginPath();c.moveTo(140,128);c.arc(140,128,103,a,b);c.closePath();c.fillStyle=k;c.fill();for(let i=0;i<34;i++){const t=a+(b-a)*f(),r=36+62*f();oval(c,140+r*Math.cos(t),128+r*Math.sin(t),10,2.4,speck,t+1.4)}}
  wedge(-2.2,-1.1,'#efe6b4','#d8c675');wedge(-1.1,-.1,'#7a3423','#4e1c12');wedge(-.1,.9,'#f4efe4','#ded5c2');wedge(.9,1.9,'#2b1a16','#51302a');wedge(1.9,3,'#d8722a','#f09a45');wedge(3,4.09,'#39652f','#5c8d44')
  oval(c,152,122,47,42,'#fbf8ef',.2);oval(c,150,120,18,17,'#f0ab27');oval(c,145,114,6,4,'#ffe08a')
  text(c,'K–FOOD',124,308,49,{font:LA,weight:900,align:'center'})
  c.beginPath();c.arc(112,468,130,0,tau);c.fillStyle='#2a2523';c.fill();oval(c,112,468,115,115,'#a82312');oval(c,112,468,106,106,'#c9401c')
  for(const [x,y,r] of [[66,420,30],[160,430,34],[60,520,30],[158,516,36],[108,548,28]])lump(c,x,y,r,f,['#d6913f','#e9b766','#b86f27','#f1cf8c'])
  for(let i=0;i<5;i++)oval(c,60+i*13,392+i*5,8,25,i%2?'#8fbc4c':'#5d9438',.5)
  oval(c,108,468,30,28,'#f1b125');oval(c,99,459,9,6,'#ffe28a');for(let i=0;i<12;i++)oval(c,40+f()*150,400+f()*140,8,3.4,'#4b7d2f',f()*3)
  c.restore()
  // 自動扉の右隣。下半分は定食の図、上半分のガラスは透明な別部材に重ねる。
  c.save();c.translate(772,722);c.beginPath();c.rect(0,0,264,262);c.clip();rect(c,0,0,264,262,'#c5161d')
  round(c,16,8,240,170,8,'#4b4a50')
  for(const [x,y,r,k,s] of [[52,38,25,'#e7efe0','#6f9a45'],[108,36,25,'#f2e9e2','#a82f1c'],[176,46,34,'#f2e9e2','#c8512b'],[196,128,34,'#f3f1ea','#ffffff']]){oval(c,x,y,r,r,k);for(let i=0;i<14;i++)oval(c,x+(f()-.5)*r*1.2,y+(f()-.5)*r*1.2,r*.24,r*.15,s,f()*3)}
  round(c,34,76,110,92,6,'#232023');for(let i=0;i<60;i++)oval(c,44+f()*92,84+f()*76,9,4,['#5a2c17','#7a4121','#3a1c10','#8fa04c'][Math.floor(f()*4)],f()*3)
  round(c,18,190,228,48,7,'#241314');text(c,'かんこくりょうり',132,224,26,{weight:700,align:'center'});c.restore()
  // ガラスに貼られた案内
  c.save();c.translate(1042,722);c.clearRect(0,0,250,330)
  round(c,84,14,82,30,14,'#1a1a1c');text(c,'GAMARO',125,37,21,{font:LA,weight:900,color:'#f0662b',align:'center'})
  code(c,50,52,150);text(c,'Want to know more about',125,218,11.5,{font:LA,weight:700,align:'center'})
  text(c,'GAMARO',125,246,25,{font:LA,weight:900,color:'#f0662b',align:'center'});c.restore()
  // 欄間の館名
  c.save();c.translate(1300,722);rect(c,0,0,740,74,'#8a8279')
  c.globalAlpha=.8;for(let i=0;i<4;i++){path(c,[[2+i*32,64],[36+i*32,8]],'#efece5',9);path(c,[[4+i*32,10],[40+i*32,66]],'#c9c5bd',9)};c.globalAlpha=1
  text(c,'K-RESTAURANT & GIFT SHOP',182,36,26,{font:LA,weight:700,width:364});text(c,'K-レストラン ＆ ギフトショップ',182,60,14,{weight:600,color:'#292623',width:178})
  emblem(c,648,20,26,'#1f1d1d');text(c,'KOREA',678,45,17,{font:LA,weight:700,color:'#1f1d1d'});c.restore()
}
function notices(c){
  // 録音ブースの端末
  c.save();c.translate(1300,804);rect(c,0,0,360,214,'#dfeaf5')
  text(c,'第1館では、韓国館が投げかける',180,54,14.5,{color:'#40454d',align:'center'})
  text(c,'「あなたにとって最も大切なものは何ですか？」',180,76,14.5,{weight:700,color:'#30343b',align:'center'})
  lines(c,['という問いに対する皆さまの回答を録音します。','録音された声はAIによって音楽へと変換され、'],180,97,20,13,{color:'#40454d',align:'center'})
  text(c,'光のパフォーマンスと融合した共感覚的な体験として表現されます。',180,137,13,{color:'#40454d',align:'center',width:334})
  c.beginPath();c.arc(136,184,10,0,tau);c.lineWidth=5;c.strokeStyle='#d8262f';c.stroke()
  text(c,'EXPO',150,182,8.5,{font:LA,weight:700,color:'#c52b33'});text(c,'2025',150,192,8.5,{font:LA,weight:700,color:'#c52b33'})
  emblem(c,186,174,20);text(c,'KOREA',210,190,13,{font:LA,weight:700,color:'#3c4046'});c.restore()
  // 厨房側の表示
  c.save();c.translate(1670,804);rect(c,0,0,370,150,'#c8102a')
  path(c,[[20,60],[46,38],[46,51],[66,51],[66,70],[46,70],[46,83]],null,0,true,'#fff')
  text(c,'ドリンク渡し口',86,84,38,{weight:700,width:262});unreadShop(c,88,116,250,15,'#f3c9cb',5);c.restore()
  c.save();c.translate(1670,960);rect(c,0,0,250,100,'#c8102a');text(c,'返却台',92,50,32,{weight:700,width:88});unreadShop(c,40,78,140,11,'#f3c9cb',9)
  path(c,[[232,46],[210,28],[210,39],[194,39],[194,54],[210,54],[210,65]],null,0,true,'#fff');c.restore()
  c.save();c.translate(1300,1024);rect(c,0,0,360,92,'#12243f');text(c,'GAMARO',180,68,64,{font:LA,weight:900,align:'center',width:0,color:'#f2f8ff'});c.restore()
  for(let i=0;i<5;i++){rect(c,1300+i*44,1126,44,52,'#e6e2d6');text(c,String(i+1),1322+i*44,1168,40,{font:LA,weight:500,color:'#2b2b2b',align:'center'})}
  rect(c,1300,1190,300,56,'#0d0d0f');text(c,'ORDER HERE',150+1300,1229,32,{font:LA,weight:700,align:'center'})
  // 控室側の扉の表示。下の三段は壁の素地に薄い灰色で印刷された説明で、文は判読できない。
  c.save();c.translate(1670,1066);rect(c,0,0,180,232,'#c4c0b6');text(c,'Staff Only',90,34,29,{font:LA,weight:700,color:'#4b4b4a',align:'center'})
  for(let i=0;i<3;i++){rect(c,8+i*57,52,50,168,'#a9a69f');for(let j=0;j<10;j++)unread(c,12+i*57,70+j*15,42,7,'#e2dfd7',i*20+j)};c.restore()
  // 売場の壁面画面
  c.save();c.translate(1042,1056);c.beginPath();c.rect(0,0,250,286);c.clip();rect(c,0,0,250,286,'#7a7fe0')
  c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.moveTo(20,16);c.lineTo(12,16);c.lineTo(12,54);c.lineTo(20,54);c.stroke()
  lines(c,['NATIONAL MUSEUM FOUNDATION',"OF KOREA PRESIDENT'S AWARD"],20,25,11.5,10.2,{font:LA,weight:700});text(c,'国立博物館文化財団社長賞',20,50,10.5,{weight:600})
  oval(c,150,152,128,50,'#2a1718');oval(c,150,138,128,40,'#a45a4c');oval(c,150,144,112,30,'#1b1113')
  for(const [x,y] of [[36,132],[62,176],[236,150]])for(let i=0;i<5;i++)oval(c,x+9*Math.cos(i*tau/5),y+9*Math.sin(i*tau/5),7,7,'#e9eef0')
  text(c,'Hanbok Mugunghwa',238,262,11.5,{font:LA,weight:700,align:'right'});c.restore()
  // 自立する縦幕。図記号と段組みは写真、判読できない行は語の長さだけ残す。
  c.save();c.translate(772,990);c.beginPath();c.rect(0,0,190,360);c.clip();rect(c,0,0,190,360,'#eef0f1')
  const g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,'#c9202e');g.addColorStop(.5,'#8d3a5e');g.addColorStop(1,'#2552a4');c.fillStyle=g;c.fillRect(0,0,11,360)
  c.beginPath();c.arc(40,28,9,0,tau);c.lineWidth=5;c.strokeStyle='#d8262f';c.stroke();emblem(c,92,18,20);unread(c,116,31,52,9,'#454a55',3)
  for(let j=0;j<4;j++)unread(c,28,62+j*13,126-j*14,9,'#3d434e',11+j);code(c,48,120,84)
  for(let j=0;j<6;j++)unread(c,28,222+j*11,138-(j%3)*18,7,'#6c727c',31+j)
  for(const [a,b,k] of [[[70,350],[150,280],'#2a5cb0'],[[100,362],[190,286],'#d2222f'],[[110,276],[182,342],'#2a5cb0'],[[66,306],[136,366],'#d2222f']])path(c,[a,b],k,13)
  c.restore()
  // 森の遊歩道を映す内側の横長画面
  c.save();c.translate(0,1360);c.beginPath();c.rect(0,0,1400,146);c.clip()
  const s=c.createLinearGradient(0,0,0,146);s.addColorStop(0,'#a9c98b');s.addColorStop(.5,'#5f8a44');s.addColorStop(1,'#32461f');c.fillStyle=s;c.fillRect(0,0,1400,146)
  const f=dice(19)
  for(let i=0;i<2600;i++)oval(c,f()*1400,f()*110,5+8*f(),3+4*f(),['#35591f','#6f9b41','#a5c667','#4b7430','#d9e6a8'][Math.floor(f()*5)],f()*3)
  for(let i=0;i<78;i++){const x=f()*1400,w=3+11*f()*f();const q=c.createLinearGradient(x,0,x+w,0);q.addColorStop(0,'#2a2319');q.addColorStop(.5,'#665543');q.addColorStop(1,'#231c14');c.fillStyle=q;c.fillRect(x,0,w,96+34*f())}
  path(c,[[560,146],[668,72],[706,72],[850,146]],null,0,true,'#a58d67')
  for(let i=0;i<14;i++){const t=(i/13)**2;path(c,[[660-104*t,72+66*t],[660-104*t,58+44*t]],'#5a3f29',1.5+4*t);path(c,[[714+142*t,72+66*t],[714+142*t,58+44*t]],'#5a3f29',1.5+4*t)}
  path(c,[[660,60],[556,106]],'#6b4c31',4);path(c,[[714,60],[856,106]],'#6b4c31',4);c.restore()
}
export const plates={
  pages:[[0,0,640,360],[640,0,640,360],[1280,0,640,360],[0,360,640,360],[640,360,640,360]],
  waiting:[1280,360,640,360],chicken:[0,722,244,620],burger:[250,722,262,620],food:[518,722,248,620],meal:[772,722,264,262],
  sticker:[1042,722,250,262],title:[1300,722,740,74],booth:[1300,804,360,214],drink:[1670,804,370,150],back:[1670,960,250,100],
  gamaro:[1300,1024,360,92],digits:[0,1,2,3,4].map(i=>[1300+i*44,1126,44,52]),order:[1300,1190,300,56],staff:[1670,1066,180,232],award:[1042,1056,250,286],standee:[772,990,190,360],woods:[0,1360,1400,146]
}
export const sheetHeight=1512
export function rectUV([x,y,w,h]){
  const e=.7
  return [(x+e)/2048,1-(y+h-e)/sheetHeight,(x+w-e)/2048,1-(y+e)/sheetHeight]
}
function canvas(w,h,scale){
  const o=document.createElement('canvas');o.width=Math.round(w*scale);o.height=Math.round(h*scale)
  const c=pen(o.getContext('2d'),letters);c.scale(o.width/w,o.height/h)
  return [o,c]
}
function texture(o,mip=true){
  const t=new T.CanvasTexture(o)
  t.colorSpace=T.NoColorSpace;t.anisotropy=mip?8:2;t.generateMipmaps=mip
  t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter
  return t
}
export function signSheet(mobile){
  const [o,c]=canvas(2048,sheetHeight,mobile?.75:1)
  boards(c);banners(c);notices(c)
  return texture(o)
}

// 第2室の壁に映る解説。線画は形と位置、読めた見出し・日本文は文言まで合わせる。
const figure=[[0,-88],[8,-84],[9,-73],[5,-66],[15,-62],[21,-52],[22,-30],[18,-6],[14,-4],[11,38],[13,78],[3,78],[1,20],[-2,78],[-12,78],[-11,38],[-14,-4],[-20,-8],[-22,-32],[-19,-54],[-8,-63],[-5,-68],[-8,-76],[-6,-85]]
function person(c,x,y,s,flip,color,fill){path(c,figure.map(([u,v])=>[x+u*s*flip,y+v*s]),color,2.1,true,fill)}
export function projection(mobile){
  const [o,c]=canvas(1024,640,mobile?.75:1),t=texture(o)
  function draw(alive){
    c.clearRect(0,0,1024,640);rect(c,0,0,1024,640,'#000')
    const ink=alive?'#f2f4ff':'#8fb2ff'
    text(c,'Hall 2',16,40,17,{font:LA,weight:700,color:ink})
    text(c,'A Connection from Ruin to the Revival of Life',16,60,16,{font:LA,weight:700,color:ink,width:322});text(c,'through Korean Technology',16,79,16,{font:LA,weight:700,color:ink,width:202})
    for(let i=0;i<3;i++)unread(c,16,106+i*15,286-i*46,11,ink,70+i)
    for(let i=0;i<6;i++)unread(c,16,160+i*15,[296,170,268,306,248,190][i],11,ink,80+i)
    text(c,'第2館',16,284,17,{weight:700,color:ink});text(c,'韓国の技術がつなぐ、廃墟から命の再生へ',16,308,17,{weight:700,color:ink,width:322})
    lines(c,['第2館は、韓国の技術によって回復するいのちをテーマに、','韓国の水素エネルギー技術を用いて演出されている。',,'私たちが日常で使っていた現代の機器は、','化石のようにコンクリートの瓦礫に埋もれている。','そこに来場者の吐き出す息と水素燃料が','化学反応を起こして生まれた水が降り注ぎ、','いのちをよみがえらせる源泉水として機能するのである。'],16,340,16,12.2,{color:ink})
    const gold=alive?'#ffffff':'#e7d56a'
    path(c,[[480,52],[760,52]],gold,3);path(c,[[620,14],[620,96]],gold,3)
    for(let i=0;i<8;i++){const x=480+i*40;path(c,[[x,52],[x,82],[x-9,98],[x+9,98],[x,82]],gold,2.2)}
    path(c,[[570,92],[672,92],[686,108],[678,150],[646,168],[586,168],[562,150],[556,108]],ink,2.4,true)
    for(let i=0;i<4;i++)path(c,[[568,106+i*13],[676,106+i*13]],ink,1.6)
    path(c,[[686,112],[772,96]],ink,1.5);path(c,[[682,140],[772,150]],ink,1.5)
    for(const [s,y,latin] of [['Pure water (Bubble)',98,1],['ピュアウォーター（バブル）',114],['Hyundai NEXO engine',150,1],['(Hydrogen fuel cell)',164,1],['ヒョンデ NEXO のエンジン',182],['(水素燃料電池)',196]])text(c,s,780,y,12,{font:latin?LA:undefined,weight:700,color:ink,width:0})
    c.save();c.translate(622,300)
    path(c,[[-22,-54],[0,-62],[22,-54],[22,-22],[0,-12],[-22,-22]],ink,2.4,true);path(c,[[-22,-54],[0,-44],[22,-54]],ink,2);path(c,[[0,-44],[0,-12]],ink,2)
    text(c,'Hydrogen fuel cell',0,-86,12,{font:LA,weight:700,color:ink,align:'center'});text(c,'水素燃料電池',0,-71,11.5,{weight:700,color:ink,align:'center'})
    for(const [s,x,y,a,b] of [['O₂',-62,-16,[[-46,-28],[-30,-44]],[[-70,2],[-74,20]]],['H₂O',62,-16,[[34,-44],[50,-28]],[[68,2],[74,20]]],['O₂',0,92,[[-14,86],[-40,80]],[[14,86],[42,80]]]]){text(c,s,x,y,16,{font:LA,weight:700,color:ink,align:'center'});path(c,a,ink,2);path(c,b,ink,2)}
    for(const i of [-1,1]){path(c,[[-84+i*4,26],[-84+i*16,36],[-84+i*20,62],[-84+i*5,60]],ink,2.4,true);path(c,[[80,64],[80+i*24,38],[80+i*30,56]],ink,2.4,true,alive?'#f4ffe8':null)}
    for(const [s,x,y,latin] of [['Exhaled breath',-90,82,1],['吐息',-90,97],['Plant',86,82,1],['植物',86,97]])text(c,s,x,y,12,{font:latin?LA:undefined,weight:700,color:ink,align:'center'});c.restore()
    for(const [x,s,d] of [[62,1.06,1],[142,1.06,1],[186,1.03,-1],[240,1,1]])person(c,x,536,s,d,ink,x===62&&!alive?'#7da2ff':null)
    path(c,[[318,448],[330,452],[334,466],[326,474],[330,492],[322,528],[336,560],[326,620],[312,620],[314,562],[294,540],[290,506],[304,474],[314,466]],ink,2.2,true)
    path(c,[[352,614],[352,498],[340,482],[334,494]],ink,2.6)
    for(const [x,s,d] of [[846,1,1],[892,.94,-1],[944,.9,1]])person(c,x,544,s,d,ink)
    const f=dice(3)
    if(alive)path(c,[[404,618],[430,566],[486,520],[546,506],[620,512],[688,540],[736,618]],null,0,true,'#f0f3f6')
    for(let i=0;i<9;i++){const x=436+i*33,y=596-46*Math.sin(i*.42),r=34+14*f();path(c,Array.from({length:7},(_,j)=>[x+r*(.8+.35*f())*Math.cos(j*tau/7),y+r*.62*(.8+.35*f())*Math.sin(j*tau/7)]),ink,1.7,true,alive?['#e6ebf1','#f5f8fa','#d6dfec'][i%3]:null)}
    if(alive){
      for(let i=0;i<54;i++){const x=400+f()*350,y=606-f()*98,h=16+34*f();path(c,[[x,y],[x+(f()-.5)*16,y-h]],['#7fc34e','#b3dc74','#e5f3c4'][i%3],2.4);if(i%2)for(let j=0;j<5;j++)oval(c,x+7*Math.cos(j*tau/5),y-h+7*Math.sin(j*tau/5),4.5,3.4,['#fff6d6','#ffe06d','#fff'][i%3],j)}
      path(c,[[560,552],[590,548],[594,576],[564,580]],'#2b3d69',2,true,'#3e5f9d')
    }
    path(c,[[716,610],[716,506],[728,490]],ink,2.6)
    path(c,[[726,496],[782,496]],ink,1.5);path(c,[[700,574],[742,556],[782,556]],ink,1.5)
    text(c,'Breath Pipe',790,492,12,{font:LA,weight:700,color:ink});text(c,'吐息パイプ',790,508,11.5,{color:ink});text(c,'Concrete Fossil',790,552,12,{font:LA,weight:700,color:ink});text(c,'コンクリート化石',790,568,11.5,{color:ink})
    t.needsUpdate=true
  }
  return {texture:t,draw}
}

// 第3室の三面映像。上から左・正面・右の三段。抜粋にある四場面を描き起こす。
export function cinema(mobile){
  const W=1536,H=600,[o,c]=canvas(W,H*3,mobile?.5:1),t=texture(o,false)
  const on=(i,draw)=>{c.save();c.translate(0,i*H);c.beginPath();c.rect(0,0,W,H);c.clip();draw();c.restore()}
  const black=()=>rect(c,0,0,W,H*3,'#000')
  function captions(){
    black()
    on(0,()=>{
      text(c,'The Melody Across Time',W/2,170,42,{font:LA,weight:500,align:'center'})
      lines(c,['The third hall begins with the story of a grandfather and his granddaughter in 2025,',"And follows 'Suyeon' as she grows into a high school student in 2040 and completes her grandfather's unfinished composition using future technology.",'Through this story, we hope to convey the precious value of future generations carrying on the legacy of those who came before them.',"In this immersive cinema space utilizing three screens, enjoy the harmony of the grandfather's self-playing piano and the vibrant rhythms of K-POP."],W/2,250,44,20,{font:LA,weight:600,align:'center'})
    })
    on(1,()=>{
      text(c,'同じ時間の中の旋律',W/2,196,34,{weight:800,align:'center'})
      lines(c,['第3館では、2025年の祖父と孫娘の物語から始まり、2040年に女子高生になった「スヨン」が、','祖父が残した未完成の楽曲を未来の先端技術を用いて完成させるというストーリーが展開されます。','私たちが伝えたいことは、「未来の世代が現代の想いを受け継いでいく」ということです。','三面スクリーンを活用した没入型シネマ(Immersive Cinema)の空間で、','祖父の遺品である自動演奏ピアノと、躍動感あふれるK-POPによる華やかな饗宴を、ぜひご堪能ください。'],W/2,274,45,22,{weight:700,align:'center'})
    })
    on(2,()=>{
      text(c,'같은 시간 속의 선율',W/2,170,40,{font:KR,weight:700,align:'center'})
      lines(c,['제3관은 2025년 할아버지와 손녀의 이야기로 시작해',"2040년 여고생으로 성장한 '수연'이 할아버지의 미완성곡을 미래 기술을 활용해 완성하는 이야기를 담고 있습니다.",'우리에게 가장 소중한 것 중 하나는 미래세대가 현재세대를 이어 나간다는 가치입니다.','3면을 활용한 몰입형 시네마(Immersive Cinema) 공간으로 할아버지의 유물인 자동연주 피아노와 신나는 K-POP의 향연을 만끽하시길 바랍니다.'],W/2,252,46,21,{font:KR,weight:700,align:'center'})
    })
  }
  function city(i,horizon){
    const f=dice(100+i)
    const g=c.createLinearGradient(0,0,0,horizon);g.addColorStop(0,'#0e2f63');g.addColorStop(.6,'#16557f');g.addColorStop(1,'#2a8a86');c.fillStyle=g;c.fillRect(0,0,W,horizon)
    for(let j=0;j<34;j++){
      const x=f()*W-60,w=70+130*f(),h=horizon*(.35+.7*f()),y=horizon-h
      rect(c,x,y,w,h,['#0a1a2e','#10263d','#13203a','#0d2c3d'][j%4])
      for(let v=y+10;v<horizon;v+=17)for(let u=x+7;u<x+w-9;u+=15)if(f()>.45)rect(c,u,v,10,8,['#39c7a2','#2b7fb0','#e8b152','#1c5f8f','#7be0b8'][Math.floor(f()*5)])
    }
  }
  function deck(y){
    const g=c.createLinearGradient(0,y,0,H);g.addColorStop(0,'#1b2f86');g.addColorStop(1,'#0c123f');c.fillStyle=g;c.fillRect(0,y,W,H-y)
    rect(c,0,y-7,W,8,'#f0a93f');for(let x=40;x<W;x+=190)rect(c,x,y-122,8,122,'#12161f');rect(c,0,y-124,W,6,'#4d6b86')
  }
  // 演者は衣装と楽器の構成のみ。顔は描かない。
  function player(x,base,s,{top='#79b7e4',legs='#26314f',skirt,item}={}){
    c.save();c.translate(x,base);c.scale(s,s)
    if(skirt){rect(c,-15,-72,11,70,'#caa28a');rect(c,5,-72,11,70,'#caa28a');path(c,[[-22,-102],[22,-102],[33,-66],[-33,-66]],null,0,true,legs)}
    else{path(c,[[-19,-108],[19,-108],[23,0],[7,0],[0,-78],[-9,0],[-25,0]],null,0,true,legs)}
    path(c,[[-26,-186],[26,-186],[34,-120],[22,-100],[-22,-100],[-34,-120]],null,0,true,top);rect(c,-3,-184,7,54,'#b3262e')
    oval(c,0,-207,14,18,'#c89f86');oval(c,0,-214,17,15,'#1d1716');if(skirt)path(c,[[-16,-212],[-19,-164]],'#1d1716',8)
    if(item==='bass'||item==='guitar'){oval(c,-12,-116,29,20,item==='bass'?'#e8e2d2':'#d98d38',-.35);path(c,[[6,-124],[84,-158]],'#4a2f20',6)}
    if(item==='violin'){oval(c,30,-172,18,8,'#9c3c1d',-.25);path(c,[[4,-150],[62,-188]],'#ddd2c0',2.4)}
    if(item==='cello'){oval(c,32,-78,26,42,'#a13319',.12);path(c,[[28,-118],[20,-190]],'#4a2116',6);path(c,[[-8,-92],[74,-70]],'#ddd2c0',2.4)}
    c.restore()
  }
  function rooftop(){
    on(0,()=>{city(0,440);deck(440);rect(c,0,0,210,128,'#f2b13c');player(360,586,1.7,{item:'bass',skirt:true});player(690,584,1.42,{item:'guitar'});player(960,574,1.16,{item:'guitar'})
      c.save();c.translate(1230,592);c.scale(1.9,1.9);c.translate(-1230,-592);oval(c,1230,528,44,44,'#dfe6ec');oval(c,1230,528,36,36,'#9fb0c4');for(const [x,y] of [[1180,486],[1218,470],[1262,472]])oval(c,x,y,24,12,'#2766a8');path(c,[[1286,470],[1322,452]],'#e8c566',5);c.restore()})
    on(1,()=>{city(1,452);deck(452);const g=c.createLinearGradient(0,0,190,0);g.addColorStop(0,'#c07ff0');g.addColorStop(1,'#7f6bf0');c.fillStyle=g;c.fillRect(16,170,190,300);rect(c,1190,246,280,190,'#f0a62c');rect(c,1210,264,240,154,'#f8c455')
      player(430,594,1.92,{top:'#eef0f3',legs:'#141a2c',skirt:true});player(748,596,1.92,{top:'#202741',legs:'#141a2c',skirt:true});player(1130,594,1.92,{top:'#eef0f3',legs:'#141a2c',skirt:true})
      text(c,'“CONNECTION”',768,512,50,{font:LA,weight:700,align:'center'})})
    on(2,()=>{city(2,440);deck(440);player(220,576,1.2,{item:'cello',skirt:true});player(620,584,1.5,{item:'violin',skirt:true});player(960,588,1.78,{item:'violin'});for(let j=0;j<7;j++)rect(c,1220,390+j*20,300,9,'#f0b23d')})
  }
  function skyline(x,y,w,h,top,low,ink,seed){
    const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(1,low);c.fillStyle=g;c.fillRect(x,y,w,h)
    const f=dice(seed);for(let i=0;i<46;i++){const u=x+f()*w,b=14+34*f(),v=h*(.16+.5*f()*f());rect(c,Math.min(u,x+w-b),y+h-v,b,v,ink[i%ink.length])}
  }
  function piano(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s)
    path(c,[[24,0],[24,-126],[36,-150],[106,-150],[106,0]],null,0,true,'#101014');rect(c,-2,-74,34,10,'#e9e5dc');rect(c,-8,-64,34,12,'#17171c');rect(c,2,-52,9,52,'#101014')
    rect(c,-104,-52,56,11,'#141418');rect(c,-100,-42,7,42,'#141418');rect(c,-60,-42,7,42,'#141418')
    path(c,[[-96,-54],[-94,-116],[-72,-124],[-56,-116],[-52,-54]],null,0,true,'#dfe7f0');path(c,[[-64,-108],[-36,-82],[0,-80]],'#dfe7f0',11);path(c,[[-60,-52],[-22,-46],[-18,-2]],'#20263f',13)
    oval(c,-72,-139,13,16,'#c79b80');oval(c,-75,-144,15,14,'#1a1413');c.restore()
  }
  function handwriting(x){
    c.save();c.translate(x,0)
    const line=(p,w=4)=>path(c,p,'#e9ecee',w)
    text(c,'スヨンへ , そしておじいちゃんへ',120,196,23,{weight:600});text(c,'To my granddaughter ,and to my grandfather',116,228,24,{font:LA,weight:500})
    line([[46,238],[420,196],[840,150],[1010,136],[1050,128]],3.4);line([[46,238],[110,370],[190,520]],3.4)
    line([[1046,128],[1066,84],[1050,132],[1032,176],[1038,232],[1056,250],[1040,266],[960,300],[900,316]]);line([[1056,250],[1072,300],[1090,360],[1118,368],[1138,322],[1146,268]]);line([[1120,250],[1200,352],[1258,410],[1310,506],[1390,590]])
    for(const [a,b] of [[[1180,60],[1210,140]],[[1240,86],[1236,142]],[[1290,92],[1262,150]]])line([a,b],3)
    line([[1150,162],[1240,186],[1330,160],[1392,120]],3.4)
    text(c,'수연에게',846,272,32,{font:KR,weight:400});text(c,'그리고 할아버지',800,336,24,{font:KR,weight:400})
    const f=dice(8)
    for(const [u,v,l,a] of [[470,566,760,-.34],[770,606,560,-.34],[1090,590,380,-.34]]){
      c.save();c.translate(u,v);c.rotate(a);c.globalAlpha=.72
      for(let j=0;j<5;j++)path(c,[[0,j*13-26],[l,j*13-26]],'#cfd4d8',1.8)
      for(let q=70;q<l-10;q+=26+22*f()){const h=Math.floor(f()*7)*6.5-26;oval(c,q,h,8,6,'#dde1e4',-.4);path(c,[[q+7,h],[q+7,h-38]],'#dde1e4',2.2);if(f()>.6)path(c,[[q+7,h-38],[q+34,h-44]],'#dde1e4',5)}
      for(let q=0;q<l;q+=l/4)path(c,[[q,-26],[q,26]],'#cfd4d8',2.2)
      c.beginPath();c.ellipse(26,0,10,30,.3,0,tau);c.lineWidth=3;c.strokeStyle='#dde1e4';c.stroke();c.restore()
    }
    c.restore()
  }
  function memory(){
    black()
    for(const i of [0,2])on(i,()=>{rect(c,0,0,W,H,'#15140f');const g=c.createRadialGradient(0,0,10,60,0,560);g.addColorStop(0,'#ffe9f1');g.addColorStop(.22,'#b74a7e');g.addColorStop(1,'rgba(50,20,40,0)');c.fillStyle=g;c.fillRect(0,0,760,330);handwriting(i?-30:0)})
    on(1,()=>{
      rect(c,0,0,W,H,'#7d3a18');const f=dice(6);for(let x=0;x<W;x+=9)rect(c,x,0,3,H*.8,f()>.5?'#93491f':'#6a2f13')
      rect(c,0,0,130,H,'#c79a5a');skyline(258,30,988,430,'#4aa8c9','#ffe83f',['#22384a','#2f4b57','#3b4b3c','#6d5a23'],7)
      for(const x of [258,470,706,1010,1246])rect(c,x-4,24,9,440,'#3a1e10');for(const [x,w] of [[258,212],[1010,236]])for(let j=1;j<5;j++)rect(c,x,30+j*82,w,4,'#3a1e10')
      rect(c,0,460,W,140,'#d29543');path(c,[[250,600],[470,478],[1130,478],[1330,600]],null,0,true,'#ecc56f')
      round(c,40,396,300,96,20,'#d9912e');round(c,62,352,210,66,16,'#e6a541');round(c,250,470,220,24,4,'#69331a')
      path(c,[[440,490],[520,370],[600,370],[570,470]],null,0,true,'#c75f28');rect(c,1370,300,112,16,'#321a10');rect(c,1370,316,12,164,'#321a10');rect(c,1470,316,12,164,'#321a10');piano(870,578,1.7)
    })
  }
  function future(){
    black()
    on(0,()=>{const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#1c2b55');g.addColorStop(.28,'#5b5f8f');g.addColorStop(.5,'#e6a56a');g.addColorStop(1,'#d8a3b8');c.fillStyle=g;c.fillRect(0,0,W,H)
      round(c,300,96,250,410,8,'#2c98a8');rect(c,318,116,98,170,'#0f3142');rect(c,434,116,98,170,'#0f3142');for(let i=0;i<6;i++)rect(c,330+(i%3)*66,320+Math.floor(i/3)*70,44,44,'#7fe3e4')
      rect(c,760,170,590,180,'#a9743d');rect(c,780,190,300,140,'#e9c58f');c.beginPath();c.arc(842,250,32,0,tau);c.strokeStyle='#fff7dc';c.lineWidth=5;c.stroke();for(let i=0;i<4;i++)rect(c,910,208+i*26,140,9,'#fff1cf');rect(c,1110,200,220,110,'#3a3d52')
      oval(c,520,520,170,26,'#e6d0bd');for(const x of [430,520,612])path(c,[[x,526],[x+(x-520)*.24,600]],'#c9b4a4',8);oval(c,560,72,34,26,'#f0a657');oval(c,640,120,26,20,'#f0a657')})
    on(1,()=>{const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#d9a7c4');g.addColorStop(.5,'#cfc6de');g.addColorStop(1,'#3fa7dd');c.fillStyle=g;c.fillRect(0,0,W,H)
      skyline(300,64,888,372,'#6d6ea6','#f3a673',['#28233f','#3a2d49','#57384a','#1d2138'],23);rect(c,296,60,896,5,'#fff');rect(c,0,446,W,154,'#8f8fcf')
      round(c,30,376,430,110,46,'#f0c9d2');round(c,60,340,250,70,30,'#f6d8dc');oval(c,560,462,92,22,'#f4d7da');round(c,1270,190,68,250,8,'#7fe4f4');rect(c,1400,0,6,440,'#e8fbff')
      path(c,[[1436,470],[1440,330]],'#4a3a3a',7);for(let i=0;i<16;i++)oval(c,1440+48*Math.cos(i*2.4),318+48*Math.sin(i*1.9),22,10,'#2f5a45',i);piano(842,584,1.72)})
    on(2,()=>{const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#7fb8e8');g.addColorStop(.4,'#8c8fc0');g.addColorStop(.75,'#3b3f63');g.addColorStop(1,'#23263f');c.fillStyle=g;c.fillRect(0,0,W,H);const q=c.createLinearGradient(0,470,W,600);q.addColorStop(0,'#64b5e6');q.addColorStop(1,'#245f8c');c.fillStyle=q;c.fillRect(0,490,W,110)
      rect(c,120,120,220,190,'#5b55b0');path(c,[[130,220],[190,200],[240,232],[330,196]],'#c99bff',6);rect(c,560,0,7,500,'#d9f6ff');path(c,[[690,500],[694,300]],'#3f3333',9);for(let i=0;i<14;i++)oval(c,694+64*Math.cos(i*2.4),270+74*Math.sin(i*1.7),30,17,'#2c4a3c',i);round(c,660,470,70,64,8,'#cfd6e0')
      for(let i=0;i<9;i++)rect(c,860+i*42,10,8,490,'#c9f3ff')})
  }
  const scenes=[captions,rooftop,memory,future]
  let shown=-1
  return {texture:t,show(i){if(i===shown)return false;shown=i;scenes[i]();t.needsUpdate=true;return true}}
}
