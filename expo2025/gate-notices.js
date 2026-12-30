import {modules} from './sign-modules.js'
// 西口の時間別の予約と赤い注意板だけ。東口・再入場・決済・撮影の案内とは区別する。
const westAudio=[136592440447,69821797185,100016563293,100299745373,100114131549,70177191233,136723125631,86573312,37828186864,16389651860,65331699411,17814444167,61877708631,56845669669,33798027609,128325507214,64026171599,4784891049,2911131382,20623134755,121891778898,30288459802,1583045186,55620840967,95494934337,5469886263,32986268388,87464535452,59877112691,13267402496,65809994623,90531964225,68467170653,29246856797,35895082589,53695598145,136502125695]
// 東ゲート外。可動板の持物図と撮影案内。位置が動くため柵への貼込みにはしない。
import * as T from './lib/three.module.min.js'
import {rangePrint} from './east-plaza-posts.js'

function lettering(c){
 const white='#f0f3f5',dark='#343f51',black='#17212d',red='#b73520'
 function text(s,x,y,w,h,weight=620,col=white){
  c.fillStyle=col;c.textAlign='left';c.textBaseline='alphabetic'
  c.font=weight+' 56px "A P-OTF UD Shin Go Pr6N","Clarimo UD PE","Hiragino Sans",Arial,"Noto Sans JP",sans-serif'
  const ink=c.measureText(s)
  c.save();c.translate(x,y)
  c.scale(w/(ink.actualBoundingBoxLeft+ink.actualBoundingBoxRight),h/(ink.actualBoundingBoxAscent+ink.actualBoundingBoxDescent))
  c.fillText(s,ink.actualBoundingBoxLeft,ink.actualBoundingBoxAscent);c.restore()
 }
 function rect(x,y,w,h,r=0,col=white){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
 }
 function circle(x,y,r,col=white){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 function path(s,col=dark,b=0){
  const line=new Path2D(s)
  if(b){c.lineWidth=b;c.strokeStyle=col;c.stroke(line)}
  else{c.fillStyle=col;c.fill(line)}
 }
 function place(x,y,size,fn){
  c.save();c.translate(x,y);c.scale(size/72,size/72);fn();c.restore()
 }
 function info(x,y,r){
  circle(x,y,r)
  circle(x,y-.486*r,.19*r,dark)
  rect(x-.15*r,y-.176*r,.298*r,.853*r,0,dark)
  rect(x-.341*r,y-.208*r,.48*r,.13*r,0,dark)
  rect(x-.341*r,y+.53*r,.675*r,.14*r,0,dark)
 }
 function pict(k){
  rect(0,0,72,72,4.6)
  if(k==='財布・小銭'){
   c.save();c.translate(19,11);c.rotate(.435)
   path('M0 0H40V17H0Z',dark,1.6)
   text('10000',4,4.3,32,8.2,700,dark)
   c.restore();rect(10,37,51,22,0,dark)
  }else if(k==='携帯電話'){
   rect(22,8,28,56,4,dark);rect(24.4,10.7,23.2,50,2.1)
   rect(29,9,14,3,1.5,dark)
  }else if(k==='鍵'){
   path('M20 25H56L64 33L57 40L54 37L50 40L47 37L43 40L40 37L36 40H29V44H20V47H12Q8 47 8 43V21Q8 17 12 17H20Z')
   rect(13,25,4.5,14,2)
  }else if(k==='加熱式電子タバコ'){
   rect(33.8,7,5.5,7,0,dark);rect(29.8,15.3,13.2,49,1.1,dark)
   for(const y of [46,50,54,58])circle(39,y,1.1)
  }else if(k==='ライター'){
   path('M13 13H25V39H13ZM25 39H54V65H25ZM34 39V25H47V39ZM38 24C24 15 44 12 37 4C51 13 35 15 38 24M41 23C40 18 46 16 43 10Q49 15 41 23')
   path('M45 27Q55 24 49 32L46 33',dark,2)
  }else if(k==='カメラ'){
   path('M9 21H25L30 13H43L49 21H63V55H9Z')
   circle(36,37,12);circle(36,37,9.4,dark)
  }else if(k==='タブレット'){
   rect(16,7.5,40,57,4,dark);rect(18.3,10,35.4,52,1.8);rect(31,8.3,10,3,1,dark)
   circle(39,9.4,.6)
  }else if(k==='パソコン'){
   path('M17 15H56V40H17ZM16 42H57L65 53V55H8V53Z')
   rect(20,18,33,19)
  }else if(k==='ペットボトル'){
   rect(31,8,10,2,0,dark);rect(31,10.8,10,1.7,0,dark)
   path('M31 13H41V16Q46 19 45 24V32Q42 35 45 38V45Q42 48 45 51V59Q45 62 41 62H31Q27 62 27 59V51Q30 48 27 45V38Q30 35 27 32V24Q26 19 31 16Z',dark,1.5)
  }else if(k==='水　筒'){
   path('M27 8H43V16H27ZM27 17H44V62H27Z')
   path('M43 11C58 10 57 27 44 25',dark,1.5)
  }else if(k==='傘・日傘'){
   path('M10 35A26 26 0 0 1 62 35Q56 28 49 35Q43 28 36 35Q30 28 23 35Q16 28 10 35')
   path('M36 4V58Q31 66 26 58V55',dark,2.1)
  }
 }
 function cells(x,y,w,k,jWidth,lines){
  place(x,y,w,()=>pict(k))
  const h=k==='加熱式電子タバコ'?8.7:10.65
  text(k,x+w/2-jWidth/2,y+w+5,jWidth,h)
  lines.forEach(([s,l],i)=>text(s,x+w/2-l/2,y+w+18+i*10.3,l,9.5,600))
 }
 function tray(y){
  c.save();c.translate(0,y)
  path('M44 0H163L179 14L196 0H316M165 21L126 46Q118 51 124 54L169 71Q174 73 181 69L229 37Q238 31 227 28L195 17L184 15L141 45M123 52L127 64L171 81Q177 84 182 80L230 46L232 32',white,4)
  c.restore()
 }
 function ban(x,y,r,type){
  place(x-r,y-r,2*r,()=>{
   circle(36,36,36);circle(36,36,33,red);circle(36,36,29)
   if(type==='煙'){
    path('M17 47L39 26L46 33L24 55ZM40 24Q43 17 52 23T58 14M18 46L26 54',black,2.5)
    path('M19 47L27 39L34 46L25 55Z',black)
   }else if(type==='火'){
    path('M30 46Q8 35 37 12Q32 23 45 30Q54 35 46 45Q32 29 39 24Q24 30 30 46M24 58L49 36L54 41L29 62',black)
   }else if(type==='危'){
    path('M15 28H21V18H25V28H31V54H15ZM22 16H27V13H22ZM40 36L37 25L44 30L47 18L49 29L59 22L55 33L63 35L55 40L59 47L46 42L39 50L34 47ZM38 49L49 42L58 52L47 57Z',black)
   }else{
    path('M12 40H21L24 34H32L36 40H42V55H12ZM38 12H56V47H38Z',black)
    circle(27,47,6);circle(27,47,4,black);circle(42,16,1.8)
   }
   path('M14 14L58 58',white,8);path('M14 14L58 58',red,5.3)
  })
 }
 function warning(){
  rect(15,944,330,137,0,red)
  ban(54,985,22,'煙');ban(207,985,22,'火');ban(54,1049,22,'危')
  text('禁煙',82,965,43,21,740);text('No Smoking',82,992,74,11.8)
  text('火気厳禁',235,966,88,21,740);text('No Open Flame',235,992,87,11.5)
  text('危険物持込厳禁',82,1033,85,19,700);text('No Hazardous Materials',82,1057,85,9.4)
  text('喫煙場所',178,1032,48,11.4,700)
  text('Areas Where Smoking',231,1032,88,5.9)
  text('is Allowed',231,1040,43.4,5.9)
  rect(178,1048,144,1)
  text('開催者が指定および',178,1052,86,8.1)
  text('承認する場所以外の喫煙は禁止',178,1062,144,8.1)
  text('Smoking is prohibited except in designated areas',178,1072,144,6,610)
 }
 return {text,rect,circle,path,info,cells,tray,warning,ban}
}

function luggage(c){
 const {text,info,cells,path,tray,warning}=lettering(c)
 info(75,78,31)
 text('手荷物検査',119,49,168,29,720)
 text('Baggage Inspection',119,88,191,19.7)
 text('ポケットの全ての手荷物を',50,129,213,17.1,630)
 text('カバンに入れてください。',50,153,204,17.1,630)
 text('Please remove all items from your',50,177,239,15,580)
 text('pockets and put them in your bag.',50,195,239,15,580)
 cells(50,222,68,'財布・小銭',54,[['Wallet, Coins',61]])
 cells(148,222,68,'携帯電話',44,[['Mobile Phone',68]])
 cells(246,222,68,'鍵',11,[['Key',18]])
 cells(50,333,68,'加熱式電子タバコ',70,[['Heated Electronic',71],['Cigarette',37]])
 cells(148,333,68,'ライター',44,[['Lighter',36]])
 cells(246,333,68,'カメラ',34,[['Camera',39]])
 path('M50 453H167L181 467L196 453H314M153 482H211Q215 482 215 486V516Q215 522 210 522H154Q149 522 149 516V487Q149 482 153 482M163 482V522M200 482V522M171 482V478Q171 475 174 475H190Q192 475 192 478V482','#f0f3f5',2.9)
 cells(50,545,68,'カメラ',34,[['Camera',39]])
 cells(148,545,68,'タブレット',54,[['Tablet',31]])
 cells(246,545,68,'パソコン',44,[['PC',14]])
 cells(50,652,68,'ペットボトル',63,[['PET Bottle',52]])
 cells(148,652,68,'水　筒',31,[['Water Bottle',62]])
 cells(246,652,68,'傘・日傘',44,[['Umbrella &',57],['Parasol',35]])
 tray(773)
 text('これらはトレーに入れて',61,864,213,17.8)
 text('手荷物検査をお受けください。',61,887,252,17.8)
 text('Please put these items in a tray',61,909,218,14,580)
 text('and submit to baggage inspection.',61,926,239,14,580)
 warning()
}
function portrait(c){
 const {text,info,rect,circle,ban}=lettering(c)
 info(74,99,31)
 text('大阪・関西万博での',114,67,125,14.6)
 text('肖像の使用および撮影について',114,86.5,194,14.6)
 text('Portrait Use and Photography in',114,107,199,12)
 text('Expo 2025 Osaka, Kansai, Japan',114,122,197,12)
 function para(y,ja,en,point=true){
  if(point)circle(46,y+7,4.9)
  ja.forEach(([s,w],i)=>text(s,55,y+18.5*i,w,13.4,610))
  en.forEach(([s,w],i)=>text(s,55,y+62.8+i*14.4,w,11.75,565))
 }
 para(166,[
  ['博覧会協会等による写真や動画の撮影時、',256],['ご来場のお客様の様子が写真や動画に映り',255],['こむ場合があります。予めご了承ください。',260]
 ],[
  ['There is a possibility that visitors to the',233],['Expo may be included in photos and videos',256],['taken by Japan Association for the 2025',235],['World Exposition (hereinafter referred to as',253],['“the Association”), etc.',128]
 ])
 para(316,[
  ['お客様が会場内で撮影された写真や動画は、',255],['他のお客様のご迷惑とならない範囲で、',240],['かつ私的利用の目的にのみご使用になれます。',258]
 ],[
  ['Photos and videos taken by visitors at the',242],['Expo site are permitted to be used only for',246],['your own personal use, provided that they',240],['do not disturb other visitors.',158]
 ])
 para(449,[
  ['なお、撮影においてトラブルが発生した場合、',253],['博覧会協会は一切の責任を負いませんので',254],['予めご了承ください。',130]
 ],[
  ['Please note that the Association will not be',251],['responsible for any problems that occur',235],['during photography and filming.',184]
 ],false)
 rect(15,580,330,260,0,'#505a6b')
 ban(69,620,22,'撮')
 text('会場内での禁止事項等',98,597,187,16,700)
 text('Further information on restrictions on',98,619,202,10.7)
 text('photography and filming at the Expo site',98,632,217,10.7)
 text('「持込禁止物・禁止行為に関する来場者向け規約」',43,659,253,10.9)
 text('“Rules and Regulations for Visitors Regarding',48,673,184,8)
 text('Prohibited Items and Activities.”',48,683,136,8)
 text('「会場での肖像の使用」および「撮影における禁止事項」',43,752,274,10.9)
 text('“Use of Portraits at the Expo site” and',48,767,158,8)
 text('“Restrictions on Photography and Filming.”',48,777,181,8)
 for(const y of [683,777]){
  rect(47,y+11,184,.69)
  text('右のQRコードをご確認ください。',48,y+15,118,6.9)
  text('Please scan the QR code.',48,y+25,82,6.3)
  for(const j of [0,1]){
   const x=237+j*42
   text(j?'English':'日本語',x+9,y-6,20,5.6)
   rect(x,y+2,37,37)
   // 写真の濃淡に合わせる。飛び先を新設しない。
   marks(c,x+2.7,y+4.7,31.6,31.6,18,18,codes[(y===683?0:2)+j],'#222935')
  }
 }
 text('※「QRコード」は株式会社デンソーウェーブの登録商標です。',48,718.5,165,5.5,520)
 text('※QR Code is a registered trademark of DENSO WAVE INCORPORATED.',48,726,209,5.4,520)
}
function marks(c,x,y,w,h,m,n,source,col){
 c.save();c.fillStyle=col
 const key='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ._'
 for(let i=0;i<m*n;i++){
  const k=key.indexOf(source[i/3|0])>>(4-2*(i%3))&3
  if(!k)continue
  c.globalAlpha=.32*k
  c.fillRect(x+w*(i%m)/m,y+h*Math.floor(i/m)/n,w/m+.035,h/n+.035)
 }
 c.restore()
}
const codes=["FlqhgluqCCwKqGABGGpqQoKlokFEFQqFllkUK.7_BQGGHWbRtqZWqREGUr.pUCUHCRwmiRiRhlCwhJkpbQmZkrHFqZpGVFLAKEFmVklkoqGA", "plG0gluqHBwKqKQFFqFkQEKpQkFEVA.glBAUGF7zBQGGriqQqW.WbQmSQHLlBCUHCByGiSmRRliwhFBVaQmZg_qFmZGnVFKEKwFmVllkomGA", "l00000Glh9hFGkGCWVBlGWmplhrZoEm6pLls6l.rOZmVuCGUB.E7HoG.K1_FGZrZqEGRFrmEHVWHTVmGyFBBlmAbGZGgJlFpGFqFvAGFlGHE", "l40000GqGhmFKFqCmZGqpFmFCqE6VALGViVkKKFCJpFBGr.JlBLG_ZqqGBREDFFCWZGFplZJmFqlJ4lG.iVJlKWq.AGGnHGwKuGLXQGKk5.V"]

// 同じ金属台車の二つの三角。下の二行は10月7日の西の予約時間の台座の接写。
function steelBase(mobile,ratio){
 const a=document.createElement('canvas')
 const k=ratio===1?(mobile?1.5:2):.25
 a.width=716*k;a.height=540*k
 const c=a.getContext('2d');c.scale(k,k)
 c.fillStyle='#3c4354';c.fillRect(0,0,716,540)
 const {text}=lettering(c)
 function triangle(x,hot){
  c.save();c.translate(x,380)
  c.beginPath();c.moveTo(-43,36);c.lineTo(0,-35);c.lineTo(43,36);c.closePath()
  c.lineJoin='round'
  c.strokeStyle='#c9cdd1';c.lineWidth=10;c.stroke()
  c.fillStyle='#edd344';c.fill();c.strokeStyle='#15171c';c.lineWidth=7;c.stroke()
  if(hot){
   c.beginPath();c.moveTo(-34,29);c.lineTo(34,29)
   c.strokeStyle='#ae2e1d';c.lineWidth=6;c.stroke()
   for(const i of [-10,0,10]){
    c.beginPath();c.moveTo(i,25);c.bezierCurveTo(i-12,13,i+12,9,i,-3)
    c.strokeStyle='#1f1e1b';c.lineWidth=2.55;c.stroke()
   }
  }else{
   c.fillStyle='#171811'
   c.fill(new Path2D('M-25 10L-8 15 -11 21 -29 15ZM-4 18L27 8 31 15 -2 25ZM-13 10Q-13 6 -8 7L0 2 1 -4 8 -8 14 0 11 4 8 3 -3 11Z'))
  }
  c.restore()
 }
 triangle(299,true);triangle(417,false)
 text('高温注意',261,427,76,15,690);text('のるな！',382,427,71,15,690)
 text('やけどに注意',272,447,54,7.5)
 text('Caution Hot Surface',259,457,79,7.2)
 text('ケガに注意',394,447,47,7.5)
 text('Do Not Step',394,457,48,7.2)
 return a
}

function print(draw,mobile,ratio){
 const a=document.createElement('canvas')
 const k=ratio===1?(mobile?2:3):.5
 a.width=360*k;a.height=1098*k
 const c=a.getContext('2d');c.scale(k,k)
 c.fillStyle='#384354';c.fillRect(0,0,360,1098)
 draw(c)
 return a
}
// 7月3日、8月26日掲載の別角。駅の横を通る人に向けた2枚で、旗前の左矢印とは別。
function westTransfer(c){
 const {text,rect,circle,path}=lettering(c)
 const ink='#171c21',red='#c03740',green='#558732',paper='#f8f8f6'
 rect(0,0,420,297,0,paper)
 text('西ゲート行',134,50,157,31,650,ink)
 text('To the WEST GATE',176,88,88,9,540,ink)
 path('M25 117L50 92V105H195V129H50V142Z',green)
 path('M398 118L373 94V106H226V130H373V143Z',red)
 rect(54,136,129,33,0,green)
 rect(240,138,127,32,0,red)
 text('BUS',91,141,57,24,450,ink)
 text('WALK',262,144,80,22,450,ink)
 path('M204 129L229 154H216V268H192V154H179Z','#777c80')
 rect(76,204,80,37,5,ink)
 path('M81 211Q81 210 83 210H91V222L84 230H81Z',paper)
 for(let i=0;i<4;i++)rect(96+i*14,210,10,12,.7,paper)
 for(const x of [96,136]){
   circle(x,240,8.8,paper)
   circle(x,240,7.1,ink)
 }
 circle(304,192,6.7,ink)
 c.save();c.lineCap='round';c.lineJoin='round'
 path('M300 205L289 215L286 226 M306 209L314 219L319 223',ink,5.1)
 path('M303 207L299 227L316 254 M299 227L295 243L282 255',ink,7.6)
 path('M299 206L306 206L302 226L296 227Z',ink,5)
 c.restore()
}
function westBusFares(c){
 const {text,rect,path}=lettering(c)
 const paper='#fbfaf6',ink='#15181c',green='#328344'
 rect(0,0,420,297,0,paper)
 rect(6,36,406,87,0,green)
 path('M9 39H409V120H9Z',paper,.9)
 text('西ゲート行きバスルート',68,46,298,26,630,paper)
 rect(67,74.2,300,1.3,0,paper)
 text('Bus route to West Gate',95,81,221,16,550,paper)
 text('（8:30AM～11:30AM）',150,101,133,13,550,paper)
 for(const [y,label,width,price,pw]of [[132,'西ゲート行き（片道）',144,'400円',49],[152,'西ゲート行き ＋ e Mover1日乗り放題',274,'1,000円',56]]){
   text('・',31,y+4,3,3.5,680,ink)
   text(label,40,y,width,14,580,ink)
   text(price,379-pw,y+1,pw,14,620,ink)
 }
 rect(27,170,351,18,0,'#f1f1eb')
 c.save();c.translate(43,176);c.rotate(-.09)
 text('現地',0,0,26,13,490,ink)
 c.restore()
 text('キャッシュレス決済のみ',72,174,127,13.5,660,ink)
 text('（現金不可）',200,176,51,9.5,630,ink)
 text('交通系IC推奨',259,175,83,13,630,ink)
 text('Cashless only (No cash accepted); ICOCA, Suica, etc recommended',55,190,303,8.7,600,ink)
 rect(6,202,405,69,0,green)
 path('M45 224L86 211V217H377V231H86V236Z',paper)
 text('西ゲートの入場予約の方のみ可',8,243,166,12,540,paper)
 text('West Gate ticket holders only',23,258,132,8,550,paper)
 text('東ゲートから西ゲートへの一方通行です',192,244,216,12,540,paper)
 text('One-way route from East Gate to West Gate',193,259,199,8,550,paper)
}
function stationFork(S,mobile){
 const {pipe,box,detail,near,light,occlude,stop}=S
 // 協会6月27日の駅横の拡大図。移動式のため駅と旗の始点から推定。uは手前から見て右。
 const x=76.04,z=145.35,green=0x205a41,silver=0xa2abb1
 const pos=(u,y,v)=>new T.Vector3(x-u,y,z+v)
 const rail=(a,b,w,col)=>pipe.bar(pos(...a),pos(...b),w,col)
 const pole=(u,v,y,top,w,col)=>pipe(x-u,(top+y)/2,z+v,w,top-y,w,col)
 const updates=[]
 for(const u of [0,1.032]){
   for(const v of [.004,1.95])pole(u,v,.04,1.653,.032,green)
   for(const h of [.105,.466,.965,1.676])rail([u,h,.01],[u,h,1.95],.027,green)
   for(let i=1;i<12;i++)detail(x-u,.888,z+i*.162,.01,1.57,.01,green)
   stop(x-u,z+.97,.039,1.965)
   occlude(x-u,z+.97,.042,1.965,.28,0,.005,.36)
 }
 for(const v of [.156,1.951]){
   for(const u of [.069,1.02])pole(u,v,.04,1.65,.026,green)
   for(const h of [.149,.978,1.722])rail([.12,h,v],[.967,h,v],.027,green)
   for(let i=1;i<9;i++)detail(x-(.07+i*.106),.918,z+v,.011,1.592,.011,green)
   for(const side of [-1,1]){
     const u=side<0?.132:.957
     let a=[u+side*.063,1.65,v]
     for(let j=1;j<=4;j++){
       const b=[u+side*.063*Math.cos(j*Math.PI/8),1.65+.072*Math.sin(j*Math.PI/8),v]
       rail(a,b,.027,green);a=b
     }
   }
 }
 box(x-.514,.103,z+.985,1.007,.044,1.90,0x349762)
 for(const u of [.065,.96])for(const v of [.093,1.89]){
   box(x-u,.065,z+v,.052,.072,.075,silver)
   pipe(x-u,.035,z+v,.07,.028,.07,0x26272a,0,0,Math.PI/2)
 }
 stop(x-.516,z+.995,1.026,1.852)
 for(const v of [-.034,-2.02]){
   pole(0,v,.026,1.085,.033,silver)
   box(x,.012,z+v,.48,.024,.039,silver)
 }
 for(const y of [1.103,.136])rail([0,y,-2.02],[0,y,-.034],.033,silver)
 for(let i=1;i<13;i++)detail(x,.62,z-.034-i*.1528,.015,.937,.015,silver)
 stop(x,z-1.03,.04,2.01)
 occlude(x,z-1.03,.04,2.01,.28,0,.005,.33)
 for(const [draw,label,u,y,v,k]of [[westTransfer,'西ゲート行・バス左と徒歩右',.23,1.487,.022,.355],[westBusFares,'西ゲート行きバスルートと料金',.241,1.18,.026,.433]]){
   const turn=Math.PI+Math.atan(k),w=.417*Math.hypot(1,k)
   const tex=new T.Texture()
   tex.anisotropy=mobile?4:8
   const face=new T.Mesh(new T.PlaneGeometry(w,.295),light.material(10,tex,[1,1,1]))
   face.name='夢洲駅横・'+label
   face.position.copy(pos(u,y,v));face.rotation.y=turn
   face.material.side=T.FrontSide;near.add(face)
   box(x-u-.0018*Math.sin(turn),y,z+v-.0018*Math.cos(turn),w+.003,.298,.002,0xe8ebe9,turn)
   for(const side of [-1,1])for(const top of [-1,1]){
     const a=[u+side*.206,y+top*.145,v+side*.206*k]
     const b=[side<0?0:.493,a[1]+top*.022,side<0?.004:.156]
     for(const h of [-.003,.003])rail([a[0],a[1]+h,a[2]-.006],b,.005,0xebede8)
   }
   updates.push(rangePrint(tex,face,ratio=>{
     const canvas=document.createElement('canvas'),scale=ratio===1?(mobile?2:3):.5
     canvas.width=420*scale;canvas.height=297*scale
     const c=canvas.getContext('2d')
     c.scale(scale,canvas.height/297)
     draw(c)
     return canvas
   },5.8,8))
 }
 return (a,b,y)=>{
   const distance=(a-x)**2+(b-z)**2+(y-1.33)**2
   for(const update of updates)update(distance,distance<48**2)
 }
}

// 駅横の台車。8月26日掲載と9月29日掲載の写真。徒歩の紙は9月の運用延長前の印字を保つ。
function passAndWalk(c){
 const {text,rect,path}=lettering(c)
 const white='#f9f9f8',red='#b11834',blue='#132e54'
 function page(x,y,color){
   rect(x,y,436,313,0,color)
   c.save();c.translate(x+8,y+8)
 }
 page(0,0,red)
 rect(0,0,420,297,0,white)
 rect(3,3,414,291,0,red)
 path('M22 113L64 29L105 113H85V270H42V113Z',white)
 text('西',131,31,188,176,850,white)
 for(const [j,s]of ['ゲ','ー','ト'].entries()){
   if(j===1)rect(366,90,6.8,43,2,white)
   else text(s,346,27+j*64,47,49,670,white)
 }
 text('West Gate',137,231,255,43,630,white)
 c.restore()
 page(436,0,blue)
 rect(0,0,420,297,0,white)
 rect(2,2,416,293,0,blue)
 text('関係者',65,15,270,89,730,white)
 text('AD Pass',66,121,254,49,660,white)
 path('M13 232L72 174V201H403V264H72V292Z',white)
 c.restore()
 page(0,313,white)
 westBusFares(c)
 c.restore()
 page(436,313,white)
 rect(0,0,420,297,0,white)
 rect(3,3,414,291,0,red)
 path('M10 9H410V194H10Z',white,.95)
 text('西ゲート行き徒歩ルート',30,15,360,31,640,white)
 rect(29,47.3,363,1.1,0,white)
 text('Walking route to West Gate',38,55,334,22,550,white)
 text('（8:30AM～12:00PM）',94,89,232,19,620,white)
 path('M84 153L151 126V139H350V167H151V181Z',white)
 text('【西ゲートの入場予約の方のみ通行可】',28,201,363,18.3,640,white)
 text('Only those who have the reservation of West Gate can',41,223,335,12.4,530,white)
 text('available',182,237,56,10,530,white)
 text('【東ゲートから西ゲートへの一方通行です】',12,251,396,18,640,white)
 text('one-way route from the East Gate to the West Gate.',44,274,329,12.8,530,white)
 c.restore()
}
function stationPass(S,frame,body,mobile){
 const {near,light,pipe,detail,occlude,stop}=S
 const x=75.244,z=92.466,a=Math.PI+.140,cs=Math.cos(a),sn=Math.sin(a)
 const rel=(u,y,h)=>new T.Vector3(x+u*cs+h*sn,y,z-u*sn+h*cs)
 const stand=new T.Mesh(frame,body)
 stand.name='夢洲駅・関係者の板と西ゲートの案内'
 stand.position.copy(rel(0,.315,-.049));stand.rotation.y=a;near.add(stand)
 const P=[],U=[],I=[]
 function poster(col,row,u,y,h,w,r,b,k=0){
   const i=P.length/3,s=Math.sin(k),c=Math.cos(k)
   const center=rel(u,y,h)
   detail(center.x-sn*.003,center.y,center.z-cs*.003,w+.003,r+.003,.003,b,a,0,k)
   for(const [j,l] of [[0,1],[1,1],[1,0],[0,0]]){
     const p=(j-.5)*w,q=(.5-l)*r
     P.push(...rel(u+p*c-q*s,y+p*s+q*c,h).toArray())
     U.push((436*col+8+420*j)/872,1-(313*row+8+297*l)/626)
   }
   I.push(i,i+1,i+2,i,i+2,i+3)
 }
 poster(0,0,-.196,2.416,-.057,.604,.422,0x991a2b,.068)
 poster(1,0,0,1.901,.006,.606,.425,0x122b51,-.009)
 poster(0,1,.078,1.469,.007,.615,.431,0xf0ede8,-.013)
 poster(1,1,.074,1.028,.008,.622,.436,0xf0ede8,.012)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
 const tex=new T.Texture();tex.anisotropy=mobile?4:8
 const face=new T.Mesh(g,light.material(10,tex,[1,1,1]))
 face.name='夢洲駅・関係者 AD Passと西ゲートの徒歩・バス'
 face.material.side=T.FrontSide;near.add(face)
 const page=rangePrint(tex,face,ratio=>{
   const canvas=document.createElement('canvas')
   const scale=ratio===1?(mobile?1.5:2.5):.25
   canvas.width=872*scale;canvas.height=626*scale
   const c=canvas.getContext('2d');c.scale(scale,canvas.height/626)
   passAndWalk(c)
   return canvas
 },6.6,9)
 const steel=new T.Texture();steel.anisotropy=mobile?4:8
 const top=new T.Mesh(new T.PlaneGeometry(.716,.54),light.material(10,steel,[1,1,1]))
 top.name='関係者の台車・高温と足元の警告'
 top.position.set(x,.1047,z);top.rotation.set(-Math.PI/2,a,0,'YXZ');near.add(top)
 const tags=rangePrint(steel,top,ratio=>steelBase(mobile,ratio),3.8,5.5)
 detail(x,.083,z,.716,.041,.54,0x474952,a)
 for(const j of [-1,1]){
   const v=rel(j*.148,.048,0)
   detail(v.x,v.y,v.z,.042,.068,.394,0x3a3d44,a)
   for(const k of [-1,1]){
     const p=rel(j*.148,.034,k*.178)
     pipe(p.x,p.y,p.z,.064,.064,.064,0x242834)
   }
   pipe(v.x,.175,v.z,.236,.136,.236,0xb6b7b6)
   pipe(v.x,.243,v.z,.205,.014,.205,0xc7c9c6)
   pipe(v.x,.245,v.z,.052,.162,.052,0x777882)
 }
 stop(x,z,.783,.633)
 occlude(x,z,.746,.57,.53,a,.005,.25)
 // 9月掲載の写真。案内の左側の連結柵と銀色の足。
 const q=x+.441
 for(let j=0;j<5;j++){
   const t=z-.13+j*2.005
   for(const v of [t,t+1.966]){
     pipe(q,.543,v,.033,1.063,.033,0xbcc1c3)
     detail(q,.013,v,.491,.026,.041,0x90989f)
   }
   for(const y of [.142,1.084])pipe.bar(new T.Vector3(q,y,t),new T.Vector3(q,y,t+1.966),.032,0xbcc1c3)
   for(let i=1;i<13;i++)detail(q,.615,t+i*.1512,.015,.918,.015,0xbcc1c3)
 }
 stop(q,z+4.86,.04,10)
 return (u,v,y)=>{
   const d=(u-x)**2+(v-z)**2
   page(d+(y-1.62)**2,d+y*y<67**2)
   tags(d+y*y,d+y*y<13**2)
 }
}

// 東ゲートを背に旗へ。位置は来場記の横柵・旗列・カルバートの開口からの推定。
// 可動板は7月掲載の2枚組。4月の腕時計・ヘッドフォンの版や別日のQR案内を重ねない。
export function inspectionNotices(S,east=true){
 if(!east)return westInspection(S)
 const fork=stationFork(S,innerWidth<800||navigator.maxTouchPoints>1)
 const x=-39.22,z=60.81
 const {detail,pipe,stop,occlude,light,near}=S
 const mobile=innerWidth<800||navigator.maxTouchPoints>1
 const pages=[],labels=[]
 const w=.626,h=1.909,r=.029
 const shape=new T.Shape()
 shape.moveTo(-w/2+r,0)
 shape.lineTo(w/2-r,0);shape.quadraticCurveTo(w/2,0,w/2,r)
 shape.lineTo(w/2,h-r);shape.quadraticCurveTo(w/2,h,w/2-r,h)
 shape.lineTo(-w/2+r,h);shape.quadraticCurveTo(-w/2,h,-w/2,h-r)
 shape.lineTo(-w/2,r);shape.quadraticCurveTo(-w/2,0,-w/2+r,0)
 const frame=new T.ExtrudeGeometry(shape,{depth:.049,bevelEnabled:false,curveSegments:4})
 const body=light.material(5,null,[.202,.229,.27])
 const pass=stationPass(S,frame,body,mobile)
 const panel=new T.ShapeGeometry(shape,4)
 const {position,uv}=panel.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/w+.5,position.getY(i)/h)
 for(const [side,draw,label] of [[1,luggage,'手荷物検査'],[-1,portrait,'肖像の使用および撮影について']]){
  const u=x+side*.422
  const plate=new T.Mesh(frame,body)
  plate.position.set(u,.315,z);near.add(plate)
  const texture=new T.Texture();texture.anisotropy=mobile?4:8
  const face=new T.Mesh(panel,light.material(10,texture,[1,1,1]))
  face.name='東ゲート前・'+label
  face.position.set(u,.315,z-.002);face.rotation.y=Math.PI;near.add(face)
  pages.push(rangePrint(texture,face,ratio=>print(draw,mobile,ratio),6,9))
  detail(u,.083,z+.015,.716,.041,.54,0x474952)
  const steel=new T.Texture();steel.anisotropy=mobile?4:8
  const top=new T.Mesh(new T.PlaneGeometry(.716,.54),light.material(10,steel,[1,1,1]))
  top.name='台車の警告・'+label
  top.position.set(u,.1047,z+.015);top.rotation.set(-Math.PI/2,0,Math.PI);near.add(top)
  labels.push(rangePrint(steel,top,ratio=>steelBase(mobile,ratio),3.8,5.5))
  for(const j of [-1,1]){
   const b=u+.148*j
   detail(b,.048,z,.042,.068,.394,0x3a3d44)
   for(const k of [-1,1])pipe(b,.034,z+.178*k,.064,.064,.064,0x242834)
   pipe(b,.175,z,.236,.136,.236,0xb6b7b6)
   pipe(b,.243,z,.205,.014,.205,0xc7c9c6)
   pipe(b,.245,z,.052,.162,.052,0x777882)
  }
  stop(u,z+.015,.716,.54)
  occlude(u,z+.015,.746,.57,.53,0,.005,.25)
 }
 // 板の間からのぞく赤白の方向矢印と各台車の金属製の重り。
 detail(x,.579,z+.093,.36,.486,.046,0xb42a26)
 for(let j=0;j<14;j++){
  const w=.216*(1-(j+.5)/14)
  detail(x+.108-(j+.5)*.0155,.579,z+.067,.016,w,.004,0xf5f4eb)
 }
 // 夢洲駅前の別の3台。4月の撮影。黒い柱を挟み、左から禁止3種、入場口、学校団体・優先入場口。
 // 2枚の写真からの位置推定。左は正面を見て左。列柵の一部にはしない。
 const ox=71.978,oz=64.81,turn=-.105,cs=Math.cos(turn),sn=Math.sin(turn)
 const local=(u,v)=>[ox+u*cs+v*sn,oz-u*sn+v*cs]
 const more=[],bases=[]
 const tagHeight=2.156-.304,ratioY=tagHeight/h
 const move=(u,y,v,w,h,d,k)=>{
  const [x,z]=local(u,v);detail(x,y,z,w,h,d,k,turn)
 }
 for(const [i,[u,label]] of [[-.591,'禁煙、火気厳禁、危険物持込厳禁'],[.473,'入場口'],[1.17,'学校団体・優先入場口']].entries()){
  const [a,b]=local(u,.005)
  const plate=new T.Mesh(frame,body)
  plate.position.set(a,.304,b);plate.rotation.y=turn;plate.scale.y=ratioY;near.add(plate)
  const tex=new T.Texture();tex.anisotropy=mobile?4:8
  const face=new T.Mesh(panel,light.material(10,tex,[1,1,1]))
  const [xx,v]=local(u,.056)
  face.position.set(xx,.304,v);face.rotation.y=turn;face.scale.y=ratioY
  face.name='駅前の可動板・'+label;near.add(face)
  more.push(rangePrint(tex,face,r=>print(c=>gateEntry(c,i),mobile,r),5.5,8))
  move(u,.083,.055,.699,.041,.54,0x53545a)
  const steel=new T.Texture();steel.anisotropy=mobile?4:8
  const top=new T.Mesh(new T.PlaneGeometry(.699,.54),light.material(10,steel,[1,1,1]))
  top.name='台車の警告・'+label
  const [ux,vz]=local(u,.055)
  top.position.set(ux,.1047,vz);top.rotation.set(-Math.PI/2,turn,0,'YXZ');near.add(top)
  bases.push(rangePrint(steel,top,r=>steelBase(mobile,r),3.8,5.5))
  for(const j of [-1,1]){
   const w=u+.148*j
   move(w,.048,.055,.042,.068,.394,0x393c42)
   const [x,z]=local(w,.055)
   for(const k of [-1,1]){
    const [ax,bz]=local(w,.055+.178*k)
    pipe(ax,.034,bz,.064,.064,.064,0x232627)
   }
   pipe(x,.175,z,.236,.136,.236,0xacaeaa)
   pipe(x,.243,z,.205,.014,.205,0xc4c8c4)
   pipe(x,.243,z,.052,.153,.052,0x696d73)
  }
  stop(ux,vz,.739,.601)
  occlude(ux,vz,.746,.57,.53,turn,.005,.25)
 }
 // 同じ写真上の柱脚と2本ずつの黒帯、上から垂れる接続線。灯具の上端は近接写真外。
 pipe(ox,3.22,oz,.284,6.44,.284,0x292831)
 pipe(ox,.021,oz,.474,.042,.474,0x49494b)
 stop(ox,oz,.358,.372)
 for(const y of [.36,.42,1.874,1.95]){
  pipe(ox,y,oz,.301,.014,.301,0x151519)
  for(const [a,b]of [[-.277,.172],[.778,.865]])move((a+b)/2,y,.00,b-a,.008,.009,0x18171c)
 }
 const badge=new T.Texture();badge.anisotropy=4
 const patch=new T.Mesh(new T.PlaneGeometry(.094,.069),light.material(10,badge,[1,1,1]))
 const [bx,bz]=local(0,.145)
 patch.position.set(bx,1.634,bz);patch.rotation.y=turn;near.add(patch)
 bases.push(rangePrint(badge,patch,()=>{
  const a=document.createElement('canvas');a.width=99;a.height=72
  const c=a.getContext('2d');c.fillStyle='#fafaf7';c.fillRect(0,0,99,72)
  marks(c,0,0,99,72,33,24,entranceMarks[3],'#202a42')
  return a
 },4,5))
 return (u,v,y)=>{
  fork(u,v,y)
  pass(u,v,y)
  const distance=(u-ox)**2+(v-oz)**2+y*y
  for(const update of more)update(distance,distance<77**2)
  for(const update of bases)update(distance,distance<12**2)
  const d=(u-x)**2+(v-z)**2+y*y
  for(const update of pages)update(d,d<77**2)
  for(const update of labels)update(d,d<12**2)
 }
}

const entranceMarks=['.GGGGGGGGGV000000000V000000000V1l1kl5llgF2HqBGGmGAF6HlCqSGvAF6Hm.lXWqAF3HGuFWCGAF0lolCCBg0F1qWFqFCVgV3CXWmFGrgF3RGGlBKrgF6Hq.op__gF2VB_Apr_wV3FxHRlJF0V3HGppqWx0V3mkG6SmnwV2B6WGSFqgV2hrWCXLmgV7BvCVnGpgV1WGrBmWGgV2GKFqVrWgV1lvZuKBugV6HKp5lBvAV2XrRGGr_gV6XrWVqGCgV3HnGB4lHwV1l10100lgF000000000Vg1lllllll','6BlvGU66RkbGU66VplmE66.GFmA66WXGlka7W_.lk61H_VKF61nGB_F65mqmWAa6pqGVE6a6GGXQ65mBHTQ65lhWXA6mVBWXF6aWVGGF65pFElka0000006llllllqGGGGGGGGGGGGGGGGGGGGG','01_LH.X_qmBqCopvHXW_LllFmtuGLVFBFLmH_.FGHFk01_H.KGKqmmBCpFKvHW_.qhGBtuW.VFGCLqr..BFqql01GqFpFllpqmCCpGGBG.GmBBBaqBVqU0garHW.aGrmh05l5kk000000000040g5g0h0g1500000010g0g100000000000000000g0000000000000000000000000000001Fk00400ggl1glAhl5l7k04000k1g000500000000001.LGGFqFyBKGhG.mqHGrVBGGGEbDRGGmKlFmmw000001V__HUvWSRGLBH.rH._q.RLrWZbCWW._LHWrXQ000001llllklllklmhKBmGFq5FhlmBp6llkAqlmkllg00000000545g0040006000500g00000gg00gl45g000500001BlqlBlmxlmBqCiBpqBlVhllulVFhqmKlqlmlhqFg001WSKr.HnCHXC_riR.KLXXy.H_LW_C.nLLrrCWyKGA001XCGm_GnSGCCGqhhFqqGChBCGGGGhGmGGmGGGiFHB000g1k01165l0gk000050hggg000000000410l11gh00000000000010000000000000000000000000000000000000000000000g000000000000000000000000000001llllllllllllqGGGGG.GGGGGGBBllllllllklhlll','w0000000107w0001l00002w005Blqk003w06g000ag02w0E00000J03w7w000007w2wu0000002U2wZ0000000.2yUpyappFEvizUqCqpqaEfyDUqCqqmaEbSDQ4kll5BobSDQ0000000bTzU0g01l10bSyU6U0bZLMfOxY1IGmZ.MvywK2Y07ZvwL2wbm906pvxZ2w2Q000007w2w0q00000t02w01F0006w02w005lllk002w0000000002Rk0400l5002']

// 4月29日の会場記録の3台。文字の大きさと位置は各台を個別に射影した360×1098の版に合わせる。
function gateEntry(c,id){
 const {text,rect,circle,path,ban}=lettering(c)
 const off='#eceef0',ink='#363637',tile='#57585b',mid='#76777b'
 rect(0,0,360,1098,0,'#47464a')
 function vertical(s,x,y,w,h){
  for(let i=0;i<s.length;i++)text(s[i],x,y+i*h,w,h*.88,700)
 }
 function rotate(s,x,y,w,h){
  c.save();c.translate(x,y);c.rotate(Math.PI*.5);text(s,0,0,h,w,700);c.restore()
 }
 function squareTurn(x,y,w,fn){
  c.save();c.translate(x,y);c.scale(w/88,w/88);fn();c.restore()
 }
 function left(x,y,w){
  squareTurn(x,y,w,()=>{
   rect(0,2,88,88,5,'#363638');rect(0,0,88,88,5,'#4c4b4e')
   path('M4 44L31 12H45L22 38H82V50H22L45 76H31Z',off)
  })
 }
 function panel(x,y,student){
  squareTurn(x,y,85,()=>{
   rect(0,0,88,88,4)
   if(student){
    path('M13 75V32H31V17H57V32H75V75H53V62H35V75Z',ink)
    circle(44,25,6);path('M44 21V25H48',ink,1.8)
    for(let u=18;u<72;u+=9)for(let z=36;z<58;z+=8)rect(u,z,5.3,5.5,.4)
   }else{
    circle(36,17,6,ink)
    path('M30 22L34 48H54L67 69L75 65M32 38H48M27 41A21 21 0 1 0 53 65',ink,4.7)
   }
  })
 }
 function broadcast(y){
  rect(16,y,328,166,0,tile)
  rect(47,y+18,57,57,3)
  circle(62,y+47,7,ink);rect(56,y+54,13,21,2,ink)
  c.save();c.translate(0,y);path('M68 71L79 58',ink,5.4);c.restore()
  rect(77,y+40,9,14,.6,ink)
  c.save();c.translate(82,y+24);path('M0 1L12 12L15 0Z',ink)
  path('M-3 5Q-3 13 7 15M-6 8Q-5 16 4 18M-9 11Q-8 17 1 20',ink,1.6);c.restore()
  text('会場内放送の',117,y+17,98,14.4,620)
  text('多言語化サービス',117,y+35,132,14,620)
  text('Multilingualization Service',117,y+53,142,9.1)
  text('for On-site Broadcasts',117,y+65,122,9.1)
  text('SoundUD',281,y+18,35,5)
  text('Webサイト',281,y+24,35,5.2)
  text('SoundUD Website',281,y+32,35,4)
  rect(281,y+40,36,36,0)
  if(id===3||id===4)modules(c,westAudio,284,y+43,30,ink,'#f0f3f5')
  else marks(c,283,y+42,32,32,30,30,entranceMarks[0],ink)
  rect(47,y+84,271,.8)
  text('上記のQRコードからWebサイトにアクセスすると、翻訳された',47,y+91,270,7.88)
  text('会場内の放送をテキストと音声で確認することができます。',47,y+102,251,7.85)
  text('Scan the QR code above to access text and audio translations of on-site broadcasts.',47,y+114,269,6.1)
  rect(47,y+127,271,.75)
  text('※「QRコード」は株式会社デンソーウェーブの登録商標です。',47,y+134,174,5.6)
  text('※ “QR Code” is a registered trademark of DENSO WAVE INCORPORATED.',47,y+143,206,5)
 }
 function cash(y){
  rect(16,y,328,150,0,mid)
  circle(77,y+45,30,'#21549a')
  text('CASH',58,y+25,38,11.6)
  text('LESS',58,y+40,36,11.9)
  text('ONLY',62,y+55,27,8.3)
  text('現金は使えません',117,y+31,132,15.5)
  text('Cash Not Accepted',117,y+51,134,12.6)
  rect(46,y+83,271,.9);rect(46,y+133,271,.9)
  marks(c,46,y+91,234,36,129,17,entranceMarks[2],off)
  rect(282,y+91,36,36,.4)
  marks(c,284,y+93,32,32,21,21,entranceMarks[1],ink)
 }
 function steps(){
  rect(16,568,328,171,0,tile)
  text('入場までの流れ',47,581,88,10.8)
  text('Flow of Admission',47,595,87,7.2)
  for(let j=0;j<3;j++){
   c.save();c.translate(47+91*j,610)
   rect(0,0,87,55,3)
   path(j<2?'M0 58H85L92 70L85 82H0Z':'M0 58H87V82H0Z',off)
   if(j===0){
    circle(18,16,5,ink);circle(68,16,5,ink)
    rect(13,22,10,29,1,ink);rect(63,22,10,29,1,ink)
    rect(5,30,75,3,0,ink);rect(38,18,21,33,1,ink)
    path('M62 11L68 8L74 11L73 14H62ZM10 26L18 21L28 28',ink,2.2)
   }else if(j===1){
    rect(37,11,22,38,3,ink);rect(39,14,18,31,2)
    path('M23 17Q27 3 40 2M27 19Q31 10 39 9M35 49L26 37L35 37L34 31L29 31L36 38L38 47',ink,2)
    marks(c,40,21,16,16,21,21,entranceMarks[1],ink)
   }else{
    circle(17,15,5,ink)
    path('M6 32L16 22L26 29L30 27M16 22L12 42L5 48M17 30L24 44',ink,4)
    rect(35,30,41,18,1,ink);marks(c,36,5,19,19,21,21,entranceMarks[1],ink)
   }
   text(['手荷物検査をする','QRコードをかざす','QRコードで入場'][j],9,61,67,7.5,700,ink)
   text(['Baggage screening','Display your QR code','Scan your QR code and enter'][j],8,71,70,5,650,ink)
   c.restore()
  }
  text('QRコードで入場できない場合は個別認証改札へ移動してください。',47,700,271,7.8)
  text('If you cannot enter with the QR code, please move to the Ticket Resolution Station.',47,713,272,5.8)
 }
 // 10月7日の西口。矢印は黒い正方形の札で、二つ目だけ左下へ回して貼っている。
 if(id===3){
  rect(0,0,360,1098,0,'#363c48')
  text('予約',101,88,159,72,740)
  text('Reservation',39,177,285,35,670)
  text('9:00',173,278,134,44,680)
  text('以降の方',178,336,125,26)
  text('Subsequent',168,366,145,24)
  for(const [j,t]of ['10:00','11:00','12:00'].entries())text(t,157,418+60*j,166,46,680)
  c.save();c.translate(-11,17);c.scale(1.06,1);steps();broadcast(740);c.restore()
  function sticker(x,y,angle){
   c.save();c.translate(x,y);c.rotate(angle)
   rect(-53,-53,106,106,2,'#292e38');rect(-52,-52,104,104,1,'#383e49')
   path('M-47 0L-19 -34H-3L-25 -7H47V7H-25L-3 34H-19Z',off)
   c.restore()
  }
  sticker(84,402,0);sticker(80,550,-.586)
  return
 }
 if(id===4){
  rect(0,0,360,1098,0,'#47494f')
  rect(15,15,330,553,0,'#d03e24')
  text('大阪・関西万博会場内は',40,54,278,27)
  text('In the Expo 2025 Osaka, Kansai, Japan',40,92,274,17)
  for(const [j,[jp,en,w,t]]of [['禁煙','No Smoking',84,'煙'],['火気厳禁','No Open Flame',160,'火'],['危険物持込厳禁','No Hazardous Materials',170,'危']].entries()){
   const y=187+131*j
   ban(89,y,45,t);text(jp,147,y-31,w,34,690)
   text(en,147,y+12,j===2?175:156,19.4,590)
  }
  rect(15,497,330,71,0,'#bd3418')
  text('喫煙場所',43,503,66,15)
  text('Areas Where Smoking is Allowed',116,507,179,11)
  text('開催者が指定および承認する場所以外の喫煙は禁止',43,527,258,13)
  text('Smoking is prohibited except in designated areas',43,545,256,11)
  steps();broadcast(740)
  return
 }
 // 東の退場側の端。和文と英文は夜景の写真で読める。下の二段は駅前の札と同じ様式で、縦だけ詰めた寸法。
 if(id===5){
  rect(0,0,360,1098,0,'#353541')
  vertical('再入場口',175,63,80,74)
  rotate('Re-entrance',152,63,47,285)
  c.save();c.translate(0,418);c.scale(1,.76);broadcast(0);c.restore()
  c.save();c.translate(0,548);c.scale(1,.9);cash(0);c.restore()
  return
 }
 if(!id){
  rect(16,15,328,554,0,'#ce401a')
  text('大阪・関西万博会場内は',47,61,270,28)
  text('In the Expo 2025 Osaka, Kansai, Japan',47,102,271,19)
  for(const [j,[jp,en,w,t]]of [['禁煙','No Smoking',77,'煙'],['火気厳禁','No Open Flame',160,'火'],['危険物持込厳禁','No Hazardous Materials',160,'危']].entries()){
   const y=206+135*j
   ban(94,y,42,t);text(jp,147,y-33,w,35,690)
   text(en,147,y+14,j?160:141,19.4,590)
  }
  steps();broadcast(740)
 }else{
  if(id===1){
   left(108,38,141)
   vertical('入場口',171,206,82,97)
   rotate('Entrance',107,206,47,271)
  }else{
   for(const i of [0,1]){
    const x=63+i*144
    left(x-6,42,99);panel(x,155,!i)
    vertical(i?'優先入場口':'学校団体',x+39,258,50,56)
    rotate(i?'Priority':'School Group',x,258,30,i?151:264)
   }
  }
  const shift=id===2?7:0
  broadcast(571+shift);cash(738+shift)
 }
}

// 10月7日。持込禁止物と禁止行為、左右で計41項目。
// 丸の中心と文字ごとの行の幅は来場記原寸を平面に戻して計測。遊泳と釣りだけは一行二図。
function westRules(c){
 const {text,rect,circle,path,info,warning}=lettering(c)
 rect(0,0,360,1098,0,'#444953')
 rect(13,15,334,929,0,'#50545c')
 info(60,63,18.2)
 text('入場に際してのお願いとお知らせ',83,46,224,17.9,680)
 text('Requests and Important Information for Admission',83,68,225,12.3)
 for(const [y,j,e,w]of [[92,'持込禁止物','Prohibited Items',76.5],[426,'禁止行為','Prohibited Acts',64]]){
  rect(43,y,265,1.2)
  text(j,43,y+6,12.8*j.length,12.1,720)
  text(e,49+12.8*j.length,y+7,w,10.2,690)
 }
 const glyphs={
 "火薬": "M30 54 34 56 32 61 29 61 27 59 27 57ZM32 43 32 46 27 48 23 62 32 73 33 78 47 79 53 74 54 81 57 83 61 82 62 73 57 67 48 76 46 75 45 69 48 62 48 58 45 55 42 59 39 59 37 55 40 52 43 52 36 46 35 43ZM65 42 66 46 73 51 69 53 64 48 61 49 60 52 62 52 66 58 67 56 69 56 74 60 73 62 69 62 70 63 79 63 71 56 73 53 77 52 69 46 68 43ZM73 35 73 30 70 29 71 25 63 29 61 36 58 35 56 30 50 36 40 31 49 38 55 33 58 37 62 39 65 37 65 33 68 34 71 39Z",
 "マッチ": "M34 42 31 43 30 46 32 58 30 60 33 65 40 68 42 71 46 71 39 77 41 81 44 81 46 79 47 74 55 69 51 69 53 66 51 68 49 67 51 63 46 68 45 66 43 69 34 62 35 60 38 60 35 51 37 50 42 52ZM76 40 72 40 67 45 72 40 74 41 64 53 75 42 76 45 67 55 75 47 77 42Z",
 "荷物": "M33 72 31 76 35 77 36 73ZM29 67 30 69 59 69 56 66ZM37 46 36 62 53 63ZM30 40 30 62 33 63 34 44ZM58 39 57 50 61 53 61 40ZM44 35 48 36 54 45 54 40 50 38 50 35ZM76 31 68 31 67 52 68 61 70 62 70 36 72 34 76 34Z",
 "刃": "M54 63 52 65 56 69 55 71 49 65 46 66 48 70 40 78 40 82 43 85 54 75 56 77 58 76 55 71 59 69ZM75 47 66 50 62 54 65 55 68 59 71 58 75 52ZM35 44 32 58 41 58 42 51ZM57 43 54 44 56 47 58 46ZM39 29 41 29 45 35 75 35 77 31 76 29Z",
 "クラブ": "M62 71 60 72 60 77 62 75ZM47 56 43 79 48 85 53 87 56 85 57 80 46 72 48 57ZM34 42 26 69 26 72 29 74 32 72 34 60ZM69 32 67 32 71 34 73 43 71 50 66 55 63 55 64 57 67 55 74 54 83 48 83 43 81 40ZM53 28 51 29 49 41 50 42Z",
 "飲料": "M53 62 53 78 56 80 68 79 65 75 57 75 55 73 55 65ZM36 53 33 57 33 78 42 81 48 77 48 58 46 55 38 57 36 55 39 53ZM59 24 59 36 54 45 57 46 59 50 69 51 69 61 71 63 71 46 65 35 66 25Z",
 "酒": "M53 78 53 82 56 84 63 84 66 82 65 78 61 80ZM37 55 36 77 45 78 48 76 48 58 41 60 40 59 42 55ZM57 22 58 27 55 46 58 47 64 53 66 58 66 50 62 34 62 22Z",
 "三脚": "M61 71 59 71 53 78 51 82 52 85 54 85 62 75ZM50 59 49 70 51 77 52 61ZM40 49 30 71 31 74 42 52ZM76 37 74 45 75 51 69 60 70 61 73 59 79 49 80 39ZM47 36 57 46 58 50 64 56 56 36ZM43 33 57 33 57 31 44 31Z",
 "場所": "M47 69 50 73 60 77 66 76 64 76 55 67ZM34 64 31 64 27 68ZM43 52 41 55 45 56 50 60ZM23 52 25 54 34 56 35 55ZM51 37 49 40 59 47 74 65 75 68 79 56 79 46 75 38 67 33 59 33Z",
 "集会": "M54 64 55 75 58 77 58 80 67 81 67 78 60 72ZM85 58 76 59 73 62 73 64 81 69 84 66ZM61 51 70 61 69 57 72 54 77 53 81 56 84 54 83 50 80 50 77 53 74 51ZM30 52 29 68 31 69 31 71 32 56 36 53 40 53 46 56 45 58 38 59 36 63 37 71 35 75 32 73 32 80 34 81 35 75 39 77 40 81 48 81 49 77 51 76 51 60 44 54 43 51 40 53 36 50ZM34 44 34 47 36 48 38 46ZM75 43 71 44 72 48 76 45ZM46 24 45 27 47 30 42 32 48 35 56 46 57 43 52 41 53 35 62 24 60 23 52 31 49 31 47 29 49 25Z",
 "署名": "M43 52 41 53 41 56 44 54ZM33 42 31 50 29 76 64 76 56 69 53 64 48 63 42 64 34 74 30 73 35 66 36 46ZM40 30 45 33 47 37 52 39 56 39 60 33 63 32 65 35 60 41 62 43 74 47 76 33 75 30Z",
 "妨害": "M27 72 27 74 30 75 62 75 62 73 59 72 56 69 56 67 44 59 36 70ZM70 57 68 61 79 70 74 63 74 58ZM37 46 36 50 39 57 41 57 44 53 39 52 37 50ZM36 23 36 25 41 28 41 31 47 32 42 33 53 33 59 35 61 42 58 44 54 44 56 47 59 47 61 49 60 52 62 53 62 43 60 39 61 35 63 38 62 23Z",
 "立入": "M53 64 55 84 58 85 59 70ZM41 50 41 56 46 57 46 84 49 85 51 62 47 59ZM44 35 49 37 64 55 64 37 57 33 49 33ZM50 23 49 28 51 30 55 30 56 24 53 22Z",
 "散布": "M34 47 25 72 34 82 43 75 43 86 46 88 61 88 62 74 55 67 52 68 52 65 49 61 44 62 43 61 47 58 44 57 43 61 42 54 38 51 36 46ZM51 39 50 40 55 46 55 48 61 50 62 55 62 50 65 48 63 48 62 50 60 48 61 45 59 48 56 47 54 39ZM54 32 48 33 45 36 49 38 53 36Z",
 "滑走": "M65 79 64 81 67 83 68 80ZM44 70 44 75 50 78 48 80 49 83 52 81 50 78 51 77 65 77 54 65 48 65ZM60 53 70 62 71 65 71 53ZM34 44 33 47 35 48 37 46ZM46 38 50 42 67 41 69 43 68 47 70 48 72 47 72 42 78 42 80 40 77 38Z",
 "喫煙": "M74 62 74 66 75 67 76 64 77 69 79 69 79 63 78 62 76 64ZM26 63 26 69 58 69 49 62ZM59 26 58 30 63 30 66 32 66 39 76 40 78 42 78 57 80 49 79 38 71 37 66 27ZM42 22 41 31 46 38 49 40 53 40 60 47 72 48 75 52 75 56 75 48 72 46 63 46 58 42 56 38 52 38 47 35 44 28 45 22Z",
 "汚損": "M50 66 55 66 55 73 49 68ZM35 60 36 62 43 62 37 66 35 70 31 69 31 79 33 81 36 80 40 84 40 80 43 78 52 84 48 76 50 73 55 74 57 76 58 83 62 84 61 72 53 63 47 61 44 55ZM20 52 21 57 29 66 31 66 32 63 23 53ZM57 22 55 24 55 27 60 30 60 32 42 32 47 37 52 37 57 40 59 45 58 48 64 53 65 57 69 53 67 36 74 35 80 40 81 37 78 33 72 30 61 31 60 30 62 28 62 23Z",
 "廃棄": "M55 69 55 73 49 80 42 77 42 74 44 72 47 72 45 70 42 71 40 82 36 81 32 77 33 69 35 66 38 69 44 63 49 67 52 66ZM54 65 49 65 45 61 43 61 39 65 34 65 31 73 31 78 39 85 43 81 49 83 57 72ZM32 42 29 46 30 49 33 49 35 47ZM22 40 25 43 30 41 27 38ZM40 30 47 35 48 39 55 39 59 41 60 44 56 46 60 49 61 53 78 50 78 32 53 27 45 27Z",
 "動植物": "M53 65 52 67 47 67 47 70 51 72 50 76 47 78 47 83 52 88 56 88 58 86 63 85 64 82 61 82 57 86 55 85 55 79 57 77 60 77 60 73ZM27 66 27 70 30 70 29 72 32 74 33 77 37 76 42 71 46 72 43 70 42 67 39 66 42 65 37 64 36 61 29 62ZM39 50 34 57 35 58 36 56 40 56 41 52ZM34 44 31 47 32 48 36 48ZM69 24 66 24 44 35 47 34 50 37 51 42 58 38 62 38 64 40 62 54 64 57 66 56 72 40 76 36 76 33Z",
 "餌": "M33 69 34 72 31 74 34 79 41 83 45 83 47 87 52 81 48 81 45 74 41 70ZM53 65 49 71 59 73 63 81 67 81 68 80ZM72 54 69 58 72 60 73 65 78 66 78 60 76 56ZM31 40 28 52 31 52 34 48 38 48 33 44ZM62 21 40 27 45 31 44 33 46 34 46 36 49 35 52 37 50 40 54 43 54 45 68 35 68 32Z",
 "拡声": "M33 64 26 71 26 73 34 65ZM25 53 26 55 33 55 33 53ZM38 47 37 58 40 67 42 69 46 69 55 65 50 60 48 65 44 68 39 64ZM49 40 65 55 67 60 75 56 81 59 83 58 82 48 78 51 74 51ZM26 36 32 43 34 43 30 38Z",
 "犬": "M29 43 32 52 30 58 28 77 35 78 41 66 54 65 57 68 57 75 60 78 65 78 57 67 39 48 34 48ZM68 31 57 48 66 57 69 55 78 59 83 47 69 38Z",
 "催涙": "M58 69 58 82 71 82ZM27 37 26 38 31 43 31 46 28 51 36 52 38 54 38 62 45 53 39 57 39 51 31 51 30 49 33 44 30 38ZM65 33 63 35 65 38 59 41 58 47 59 50 73 66 74 44 70 39 66 38 67 33ZM37 28 40 31 53 34 57 37 52 44 60 36Z",
 "無線": "M52 74 56 71 61 72 58 76 54 76ZM71 63 75 66 77 71 77 63ZM50 63 50 79 68 79 60 71 54 71 52 68 56 66ZM28 60 30 57 38 57 40 59 38 62 30 62ZM28 41 28 73 41 73 41 55 36 54 35 51 32 54 30 53 30 42ZM39 30 41 30 45 36 51 37 54 42 56 42 57 40 58 42 61 42 64 37 70 36 71 43 72 32 77 30 71 28 67 30 71 32 69 34 64 35 44 34 43 32 48 29 42 28Z",
 "のぼり": "M48 56 40 77 47 62 49 66 60 69 54 65 50 59 48 59ZM59 30 60 33 58 36 57 32ZM58 28 52 44 54 43 56 38 57 41 55 45 65 56 74 33 63 29 60 30Z",
 "ポスター": "M44 55 47 58 46 61 42 57ZM28 57 27 64 30 65 31 68 37 62 39 62 41 66 46 66 47 70 49 71 59 71 59 75 62 72 50 61 46 55 43 55 41 57ZM48 29 48 38 58 46 76 67 76 30Z",
 "商用": "M45 54 45 60 50 64 54 64 48 59ZM26 41 26 70 60 71 58 68 51 69 46 67 40 59 41 51 38 50 30 40ZM48 31 46 36 51 40 51 42 58 43 64 49 66 58 68 58 77 67 79 71 79 41 63 39 58 31Z",
 "種子": "M23 65 26 68 29 68 33 71 31 75 27 75 29 75 38 83 44 86 60 87 68 84 63 75 35 75 33 71 35 69 41 68 43 64 37 64 34 67 29 64ZM47 39 49 40 51 38 55 38 55 34 59 30 65 30 66 33 56 40 57 43 78 33 70 25 66 23 56 23 53 25Z",
 "飲酒": "M33 54 35 63 42 69 42 79 37 82 49 82 43 79 43 69 49 65 51 66 52 77 65 77 60 72 52 71 51 61 49 61 42 53ZM57 22 57 35 51 43 55 46 63 46 65 48 65 58 66 43 60 34 60 22Z",
 "水泳": "M35 51 34 55 38 62 34 66 55 65 41 53 39 49ZM54 42 57 46 57 49 60 47 67 47 72 51 77 49 73 44 67 41 61 40Z",
 "釣り": "M54 64 50 73 52 74 55 72 57 75 56 79 60 80 61 72 54 66ZM71 39 58 49 60 51 65 49 67 58 69 58 72 64 74 65 76 57 73 39ZM69 30 65 33 67 37 71 36 71 32Z",
 "無印": ""
}
 function stamp(icon,x,y){
  circle(x,y,15.9,'#d53724')
  circle(x,y,12.75,'#f7f8fa')
  if(glyphs[icon]){
   c.save();c.translate(x,y);c.scale(.341,.341);c.translate(-54,-54)
   c.fillStyle='#1d1e29';c.fill(new Path2D(glyphs[icon]),'evenodd');c.restore()
  }
  c.save();c.translate(x,y);path('M-11 -11L11 11','#d53724',3.3);c.restore()
 }
 const entries=[
  ["火薬",[["火薬類 及び",77.75,118.5,41.75,8.0],["カセットボンベ等の高圧ガス",77.75,128.25,92.5,7.75],["Explosives and high-pressure gases",77.5,139.0,92.75,7.25],["such as portable gas canisters",77.25,146.75,77.25,6.75]]],
  ["マッチ",[["マッチ等の可燃物",77.5,163.5,64.5,7.75],["Combustible items such as matches",77.25,174.25,92.75,5.75]]],
  ["荷物",[["スーツケース、",77.5,193.25,48.5,7.0],["荷物運搬用カート等",77.0,202.25,73.75,7.75],["Suitcases, luggage carts,",77.0,213.0,72.75,7.0],["or large baggage",77.0,220.25,50.0,7.25]]],
  ["刃",[["刃物類、はさみ等危険物",77.0,235.25,88.0,7.75],["Sharp objects such as knives",77.0,246.0,83.25,7.0],["and scissors",77.0,253.75,35.25,5.5]]],
  ["クラブ",[["ゴルフクラブ、バット等危険物",77.25,272.5,92.25,7.75],["Dangerous items such as",77.0,283.25,72.5,7.0],["golf clubs and bats",76.75,290.75,54.75,7.25]]],
  ["飲料",[["缶・瓶の飲料",76.5,312.25,46.75,8.0],["Canned or bottled beverages",76.5,323.25,85.0,7.25]]],
  ["酒",[["酒類全般",76.25,349.75,33.0,7.75],["Alcoholic beverages in general",76.25,360.25,92.5,7.25]]],
  ["三脚",[["カメラの一脚・三脚、自撮り棒",76.75,383.5,92.0,7.75],["Camera monopods, tripods,",76.25,394.0,81.25,7.0],["or selfie sticks",76.25,401.5,41.5,5.75]]],
  ["場所",[["場所占拠等迷惑行為",76.25,457.0,74.75,7.75],["Occupying spaces or",76.25,467.5,60.0,7.0],["creating disturbances",76.25,475.0,63.5,7.25]]],
  ["集会",[["集会・演説行為",76.5,496.75,54.5,8.0],["Assemblies and speeches",76.25,507.5,74.5,6.75]]],
  ["署名",[["寄付・署名・勧誘・調査行為",76.5,530.5,92.25,8.0],["Soliciting donations, signatures,",76.5,541.25,92.0,7.25],["or conducting surveys",76.5,549.0,63.5,7.0]]],
  ["妨害",[["通行妨害・危険行為",76.5,567.5,71.5,7.75],["Blocking traffic and engaging",76.75,578.0,86.0,7.25],["in dangerous activities",76.75,585.5,65.75,7.25]]],
  ["立入",[["立入禁止場所への立ち入り",76.5,607.75,92.5,7.75],["Entering restricted areas",76.75,618.25,72.5,7.25]]],
  ["散布",[["気体・液体・粉末等散布行為",76.75,640.75,92.25,8.0],["Spraying gases, liquids,",76.75,651.5,68.0,7.0],["or powder substances",76.75,659.0,64.0,6.0]]],
  ["滑走",[["自転車、キックボード、",77.25,673.75,76.0,7.75],["スケートボード等滑走行為",77.25,683.25,91.5,7.75],["Using bicycles, kickboards, skateboards,",76.75,693.75,93.25,7.0],["or similar items for riding",76.75,701.5,57.75,7.0]]],
  ["喫煙",[["指定場所以外での喫煙",76.75,718.75,82.25,7.75],["Smoking outside designated areas",77.0,729.5,92.25,7.25]]],
  ["汚損",[["破損・汚損行為",77.0,756.0,54.75,7.75],["Vandalizing or damaging property",77.0,766.75,92.0,7.25]]],
  ["廃棄",[["指定場所以外での廃棄行為",77.25,789.0,92.0,7.75],["Disposing of items outside",77.5,800.75,77.0,7.0],["designated areas",77.25,808.5,50.0,7.0]]],
  ["動植物",[["動植物の採取・損傷行為",77.5,827.25,88.25,7.75],["Collecting or damaging plants",77.5,838.0,87.25,7.0],["and animals",77.5,845.75,34.5,5.5]]],
  ["餌",[["給餌・捕獲・殺傷行為",77.5,864.5,77.25,7.5],["Feeding, capturing, or harming",77.75,875.0,91.5,7.25],["animals",77.5,883.0,22.5,5.25]]],
  ["拡声",[["拡声器類の使用",77.5,904.75,57.25,7.75],["Using loudspeakers",77.75,915.25,56.75,7.25]]],
  ["犬",[["動物（介助犬・聴導犬・盲導犬除く）",210.75,123.0,95.75,8.0],["Animals (except service dogs,",210.5,133.75,87.5,7.25],["hearing dogs, and guide dogs)",210.75,141.25,88.75,7.5]]],
  ["催涙",[["催涙スプレー等",210.25,155.5,55.75,8.0],["人の身体に害を及ぼすもの",210.25,165.0,96.0,8.0],["Pepper spray and other items",210.5,175.5,87.0,7.25],["that can cause bodily harm",210.0,183.0,79.0,7.25]]],
  ["無線",[["ドローン、ラジコン含む",210.5,196.75,82.5,7.75],["無線通信機器",210.0,206.25,50.0,7.75],["Drones or radio-controlled devices",210.0,216.75,96.0,6.0]]],
  ["滑走",[["自転車、キックボード、",210.25,230.25,79.5,7.75],["スケートボード等滑走物",210.0,239.5,87.5,7.75],["Bicycles, kickboards, skateboards,",209.75,250.0,96.0,7.25],["or similar gliding objects",209.5,258.0,68.75,6.5]]],
  ["のぼり",[["のぼり等掲出物",209.5,275.5,56.75,7.75],["Banners, signs, or other display items",209.5,286.0,96.0,7.25]]],
  ["拡声",[["拡声器類",209.25,312.25,32.5,7.75],["Loudspeakers",209.5,323.25,40.25,6.75]]],
  ["無印",[["大きな荷物（幅600㎜×高さ400㎜",209.0,341.75,96.0,7.75],["×奥行900㎜を超える荷物）",209.0,351.0,65.0,7.75],["Large baggage (exceeding width 600mm",209.25,360.75,95.75,7.0],["x height 400mm x depth 900mm)",209.0,367.75,76.0,7.25]]],
  ["無印",[["その他法令の定める禁止物",209.25,379.0,95.5,7.75],["安全上の不適切物",208.75,388.25,64.25,7.75],["Any hazardous materials or items",208.75,398.0,80.5,6.75],["prohibited by law or posing a safety risk",208.75,405.0,96.0,7.25]]],
  ["ポスター",[["ポスター等の掲示・配布",209.25,457.0,87.25,7.75],["Posting or distributing posters",209.0,467.5,89.25,7.25],["or printed materials",208.75,475.25,57.75,6.75]]],
  ["のぼり",[["のぼり等の掲示・携行",209.0,497.0,79.25,8.0],["Displaying or carrying banners",209.0,507.75,89.25,7.0]]],
  ["商用",[["営業・陳列・商業目的撮影・録音",208.75,530.25,95.75,7.75],["Unauthorized commercial",208.75,540.75,75.0,5.75],["photography or recording",208.75,548.5,75.0,7.25]]],
  ["無線",[["ドローン、ラジコン含む",210.25,566.25,82.0,7.75],["無線通信機器の使用",209.0,575.5,75.0,8.0],["Using drones or radio-controlled devices",209.0,586.25,96.25,7.0]]],
  ["種子",[["植物の種子を蒔く行為",209.0,607.75,81.0,8.0],["Distributing plant seeds",209.25,618.5,69.75,7.0]]],
  ["飲酒",[["指定エリア以外での飲酒",209.0,641.75,89.0,7.75],["Drinking alcohol outside",209.25,652.25,70.5,7.25],["designated areas",209.25,660.0,50.0,7.0]]],
  ["水泳",[["遊泳・釣り行為",243.25,682.5,53.75,7.75],["Swimming or fishing",243.25,692.5,59.5,7.25]]],
  ["無印",[["ゴミの場内への持込廃棄",210.0,719.0,90.0,7.75],["Bringing in and disposing of trash",209.5,729.5,95.5,7.25]]],
  ["無印",[["偽造等不正チケットの使用",209.25,756.0,95.75,8.0],["Using counterfeit or fake tickets",209.5,766.5,95.5,7.25]]],
  ["無印",[["火災予防上危険な行為",209.75,793.0,82.25,7.75],["Activities that pose a fire hazard",209.5,803.5,95.25,6.0]]],
  ["無印",[["公序良俗に反する服装・行為",209.75,826.75,95.25,8.0],["Dressing or behaving in a way that",209.75,837.5,95.5,7.0],["disrupts public order and morals",209.5,844.75,90.0,7.25]]],
  ["無印",[["その他法令の定める危険行為",209.75,858.75,95.25,7.75],["安全上の不適切行為",209.5,868.25,66.25,7.5],["Other dangerous acts prohibited",209.5,878.75,95.75,7.0],["by law or posing a safety risk",209.75,886.5,84.25,7.0]]]
 ]
 for(const [i,[icon,words]]of entries.entries()){
  const j=i>=21?i-21:i,y=135.5+(j+(j>=8?1:0))*37,x=i>=21?190.5:58
  stamp(icon,x,y)
  if(icon==='水泳')stamp('釣り',x+34,y)
  for(const [s,u,v,w,h]of words)text(s,u,v,w,h,/[ぁ-龠]/.test(s)?670:620)
 }
 warning()
}
function generalWest(c){
 const {text,rect,path,circle}=lettering(c)
 rect(0,0,360,1098,0,'#c6d0da')
 rect(27,44,306,996,0,'#e2e5ec')
 const grey='#a8b2c1'
 path('M59 115L200 68L164 129L241 200V313H169V237L120 186L69 253Z',grey)
 text('General admission',58,351,231,34,570,'#182733')
 text('gate entrance',58,403,164,33,570,'#182733')
 for(const [s,x]of [['一般入場',185],['ゲート入口',57]]){
  for(let i=0;i<s.length;i++)text(s[i],x,465+i*106,92,91,760,grey)
 }
 for(const x of [9,350])for(const y of [9,354,724,1087]){
  circle(x,y,4.1,'#53637b');circle(x+.3,y,2.2,'#9baab8')
 }
}

// 西ゲートの可動板。門の英字、右角、旗列と横柵を使い、2025年10月7日の来場記5枚から推定。
// 予約の札が手前、続く規制板は柵に直交。手荷物面は旗が左に並ぶ側から読める向き。
function westInspection(S){
 const {near,light,detail,pipe,stop,occlude}=S
 const compact=innerWidth<800||navigator.maxTouchPoints>1
 const pages=[]
 const metal=light.material(5,null,[.194,.214,.237])
 const shape=new T.Shape(),w=.626,h=1.906,r=.029
 shape.moveTo(-w/2+r,0)
 shape.lineTo(w/2-r,0);shape.quadraticCurveTo(w/2,0,w/2,r)
 shape.lineTo(w/2,h-r);shape.quadraticCurveTo(w/2,h,w/2-r,h)
 shape.lineTo(-w/2+r,h);shape.quadraticCurveTo(-w/2,h,-w/2,h-r)
 shape.lineTo(-w/2,r);shape.quadraticCurveTo(-w/2,0,-w/2+r,0)
 const body=new T.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:false,curveSegments:4})
 const panel=new T.ShapeGeometry(shape,4)
 const {position,uv}=panel.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/w+.5,position.getY(i)/h)
 const top=new T.PlaneGeometry(.716,.54)
 function mount(mesh,name,x,y,z,a,b=0){
  mesh.name='西ゲート前・'+name
  mesh.position.set(x,y,z);mesh.rotation.set(b,a,0,'YXZ')
  near.add(mesh)
 }
 function ink(geometry,name,x,y,z,a,b,draw,base=false){
  const tex=new T.Texture();tex.anisotropy=compact?4:8
  const mesh=new T.Mesh(geometry,light.material(10,tex,[1,1,1]))
  mount(mesh,name,x,y,z,a,b)
  const plane=rangePrint(tex,mesh,ratio=>base?steelBase(compact,ratio):print(draw,compact,ratio),
    base?2.9:4.35,base?4.3:6.28)
  pages.push({x,y:base?y:y+(geometry===panel?h/2:0),z,plane,limit:base?11:73})
 }
 function stand(x,z,a,name,draw,back){
  const u=Math.cos(a),v=Math.sin(a)
  function put(s,d){return [x+s*u+d*v,z-s*v+d*u]}
  const [sx,sz]=put(0,-.0275)
  mount(new T.Mesh(body,metal),name+'の縁',sx,.304,sz,a)
  for(const sign of back?[1,-1]:[1]){
   const [tx,tz]=put(0,.029)
   const b=sign>0?a:a+Math.PI
   if(sign>0)ink(panel,name,tx,.304,tz,b,0,draw)
   else ink(panel,'手荷物検査',2*x-tx,.304,2*z-tz,b,0,back)
  }
  detail(x,.083,z,.716,.041,.54,0x494c54,a)
  ink(top,'台座の二つの注意・'+name,x,.1047,z,a,-Math.PI/2,null,true)
  for(const j of [-1,1]){
   const [p,q]=put(.148*j,0)
   detail(p,.048,q,.042,.068,.394,0x393c42,a)
   for(const k of [-1,1]){
    const [s,t]=put(.148*j,.178*k)
    pipe(s,.034,t,.064,.064,.064,0x232627)
   }
   pipe(p,.175,q,.236,.136,.236,0xb6b7b6)
   pipe(p,.243,q,.205,.014,.205,0xc7c9c6)
   pipe(p,.243,q,.052,.153,.052,0x777882)
  }
  stop(x,z,.716*Math.abs(u)+.54*Math.abs(v),.716*Math.abs(v)+.54*Math.abs(u))
  occlude(x,z,.746,.57,.53,a,.005,.25)
 }
 stand(16.151,91.098,-.084,'時間別の予約',c=>gateEntry(c,3))
 stand(17.503,91.187,-1.472,'喫煙場所と三つの禁止',c=>gateEntry(c,4),luggage)
 stand(17.605,91.978,-1.467,'持込禁止物と禁止行為',westRules)
 // 広場手前の青い折畳み脚。白い紙を通して淡く見える和文・矢印に対して英字が濃い。
 const x=35.717,z=78.473,span=.747,rise=1.452
 for(const k of [1,-1]){
  const c=k>0?0x255798:0xc44931
  for(const s of [-1,1]){
   const p=x+s*(span-.022)/2
   pipe.bar(new T.Vector3(p,.012,z+k*.296),new T.Vector3(p,rise,z+k*.012),.029,c)
  }
  detail(x,rise,z+k*.016,span,.023,.023,c)
  detail(x,.698,z+k*.154,span,.023,.023,c)
 }
 for(const s of [-1,1])detail(x+s*(span-.024)/2,.381,z,.016,.02,.442,0x465471)
 detail(x,.805,z-.128,span-.03,1.3,.012,0xb4bbc0,0,.192)
 detail(x,.805,z+.128,span,1.3,.022,0x355c9a,0,-.192)
 ink(new T.PlaneGeometry(.738,1.291),'一般入場ゲート入口',x,.808,z+.153,0,-.192,generalWest)
 stop(x,z,span,.621);occlude(x,z,span,.58,.43,0,.005,.25)
 return (u,v,y)=>{
  for(const {x,y:q,z,plane,limit}of pages){
   const d=(u-x)**2+(v-z)**2+(y-q)**2
   plane(d,d<limit*limit)
  }
 }
}

// 判読できない文字は、写真で数えられる行と字数・濃淡だけを残す。文言は作らない。
function unread(c,x,y,w,h,n,alpha){
 c.save();c.fillStyle='#e4e6ec'
 const step=h/n
 for(let i=0;i<n;i++){
  c.globalAlpha=alpha
  c.fillRect(x,y+i*step+step*.09,w,step*.8)
  c.globalAlpha=alpha*.42
  c.fillRect(x+w*.2,y+i*step+step*.3,w*.6,step*.12)
 }
 c.restore()
}
function returnGuide(c){
 c.fillStyle='#353541';c.fillRect(0,0,360,1098)
 unread(c,232,62,38,392,10,.62)
 unread(c,166,62,36,612,18,.62)
 unread(c,112,62,17,632,38,.44)
}
function exitGuide(c){
 c.fillStyle='#2b3350';c.fillRect(0,0,360,1098)
 c.fillStyle='#e6e9f0';c.beginPath();c.roundRect(122,92,116,116,8);c.fill()
 c.fillStyle='#2b3350';c.globalAlpha=.55;c.fillRect(150,122,60,56);c.globalAlpha=1
 unread(c,160,246,70,560,8,.66)
 unread(c,118,246,18,520,34,.42)
}
// 退場側の可動札。東は-x端の柱の両脇に2枚、西は最前列の柱の横に3枚。位置は夜景から計算(±0.3m)。
// 座標は門の局所系で、面は場内側(-z)を向く。kitは門の部材と通行判定をそのまま使う。
export function exitNotices({near,light,box,pipe,barrier},east){
 const mobile=innerWidth<800||navigator.maxTouchPoints>1
 const pages=[],w=.63
 const boards=east?
  [[-58.6,-13.02,.2,1.5,'再入場口',c=>gateEntry(c,5)],[-57.52,-13.02,.2,1.5,'再入場の案内・文面未読',returnGuide]]:
  [[25.27,-13.6,.27,1.76,'退場側の札・文面未読',exitGuide],[.97,-13.6,.27,1.76,'退場側の札・文面未読',exitGuide],[-22.72,-13.6,.27,1.76,'退場側の札・文面未読',exitGuide]]
 const plane=new T.PlaneGeometry(w-.012,1)
 for(const [x,z,base,h,name,draw]of boards){
  box(x,base+h*.5,z,w,h,.044,east?0x34343f:0x2b3350)
  box(x,.083,z+.01,.7,.04,.5,0x474952)
  pipe(x,.15,z+.01,.052,base-.06,.052,0x777882)
  for(const i of [-1,1])for(const j of [-1,1])pipe(x+i*.27,.034,z+.01+j*.19,.064,.064,.064,0x242834,0,0,Math.PI/2)
  barrier(x,z+.01,.7,.5)
  const tex=new T.Texture();tex.anisotropy=mobile?4:8
  const face=new T.Mesh(plane,light.material(10,tex,[1,1,1]))
  face.name=(east?'東':'西')+'ゲート退場側・'+name
  face.position.set(x,base+h*.5,z-.024);face.rotation.y=Math.PI;face.scale.y=h-.012
  face.material.side=T.FrontSide;near.add(face)
  // 図版は360単位幅。板の縦横比で下端を切る。
  const span=360*h/w
  const page=rangePrint(tex,face,ratio=>{
   const a=document.createElement('canvas'),k=ratio===1?(mobile?2:3):.5
   a.width=360*k;a.height=Math.round(span*k)
   const c=a.getContext('2d');c.scale(k,k);draw(c)
   return a
  },5.5,8)
  pages.push([x,base+h*.5,z,page])
 }
 return (x,y,z)=>{
  for(const [a,b,c,page]of pages){
   const d=(x-a)**2+(y-b)**2+(z-c)**2
   page(d,d<63*63)
  }
 }
}
