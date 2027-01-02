import {pen2d} from './ext-l-ink.js'
import {rangePrint} from './east-plaza-posts.js'
import * as T from './lib/three.module.min.js'
// 正面の実写から判読できた形と色のみを作図。映像の順序は未確認。
import {modules} from './sign-modules.js'
import {appIcon} from './visitors-imprint.js'
// 日本気象の正面に写る固定帯。入手（左）は41、詳細（右）は37。中央は Visitors アイコン。
const footerSymbols=[[2182411888767,1124501084225,1599902973277,1598943831901,1600539019869,1117608802369,2187570009471,6633310208,413305604824,1213552935198,869387074292,1855067075978,1129804377213,1351856340916,1126565148394,493185116564,1248973781834,497408381998,1230912973289,2026973090878,2025323130744,175964153098,44825231995,2084938308030,479068507246,1499989818428,1244093974488,449048399402,707609274321,223369736883,2073176119491,883085531043,1647729334515,897872857856,94431244671,1725434112065,824246162269,1546359974237,1766804143197,1453196861505,513515188351],[136759709823,70110811713,100245011037,99904853597,100056745309,69873312833,136723125631,530249984,6423996876,53861797257,18045446849,133381743802,66159516641,128195882042,23905917818,42080620971,27976764510,78562166913,130638285659,43427425337,73839531336,11362550162,57519663227,61709567389,126168956099,134361323944,49751930106,69480187677,34153294448,133624297728,117323450239,82011182657,51343960157,5577976669,48657132381,31874135617,120843676287]]
// 日本気象の正面写真2枚とナビレンス掲載の15番柱。表示データは1080×1920、固定帯は下端391。
// 位置と外周の白地は正面画像に合わせる。NaviLens、動画中の図柄には転用しない。
function screenType(c,s,x,y,w,h,b=580,ink='#f8fbff'){
 c.save()
 c.font=b+' 72px "A P-OTF UD Shin Go Pr6N","Clarimo UD PE","Hiragino Sans",Arial,"Noto Sans JP",sans-serif'
 c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=ink
 const t=c.measureText(s)
 c.translate(x,y)
 c.scale(w/(t.actualBoundingBoxLeft+t.actualBoundingBoxRight),h/(t.actualBoundingBoxAscent+t.actualBoundingBoxDescent))
 c.fillText(s,t.actualBoundingBoxLeft,t.actualBoundingBoxAscent)
 c.restore()
}
function appFooter(p){
 const white='#f2f6ff',black='#151823',dark='#121522'
 function rect(x,y,w,h,c,r=0){
  p.fillStyle=c
  if(!r)p.fillRect(x,y,w,h)
  else{p.beginPath();p.roundRect(x,y,w,h,r);p.fill()}
 }
 function shape(s,c){p.fillStyle=c;p.fill(new Path2D(s))}
 p.save();p.translate(0,1529)
 rect(0,0,1080,391,black)
 screenType(p,'万博の情報は公式アプリをご覧ください',273,48,538,33,645)
 screenType(p,'For information on the Expo 2025, please see the official app.',155,91,778,27,610)
 rect(33,157,1018,2.7,white)
 for(const [k,x]of [34,516].entries()){
  rect(x,198,129,129,white)
  const grid=footerSymbols[k],d=k?107:108
  modules(p,grid,x+(129-d)/2,198+(129-d)/2,d,dark,white)
  const mark=d*(k?11:13)/grid.length
  appIcon(p,x+(129-mark)/2,198+(129-mark)/2,mark)
 }
 screenType(p,'公式アプリをダウンロード',177,200,303,25,650)
 screenType(p,'Scan here to download',177,233,227,20,540)
 screenType(p,'the official app.',177,256,159,20,540)
 for(const [x,w]of [[176,141],[327,150]]){
  rect(x,281,w,49,white,7);rect(x+2,283,w-4,45,dark,5)
 }
 shape('M201 299Q188 293 188 307C188 314 195 324 199 320L204 319C210 323 212 317 214 313Q206 306 213 301Q208 295 201 299M201 297Q201 290 208 289Q209 295 201 297',white)
 screenType(p,'Download on the',220,290,81,8,510)
 screenType(p,'App Store',217,302,90,21,550)
 shape('M338 287L358 306L338 324Z','#40bbeb')
 shape('M338 287L365 301L357 306Z','#48ae7a')
 shape('M338 324L357 306L365 311Z','#e84a62')
 shape('M365 301L374 306L365 311L357 306Z','#fcd446')
 screenType(p,'GET IT ON',380,290,54,8,540)
 screenType(p,'Google Play',380,302,89,21,540)
 screenType(p,'公式アプリの',662,200,162,26,650)
 screenType(p,'詳細はこちら',663,233,162,26,650)
 screenType(p,'Scan here for details',663,270,206,21,520)
 screenType(p,'about the official app.',663,295,222,21,520)
 rect(906,197,132,132,white);rect(923,214,98,98,'#212033')
 const code=['cpmym','cpycc','pccpc','yyymc','pmycy']
 for(const [i,row]of code.entries())for(const [j,v]of [...row].entries()){
  if(v!=='p')rect(936+j*14.4,227+i*14.4,14.6,14.6,({c:'#0eb8ed',m:'#d11785',y:'#ffdb1d'})[v])
 }
 p.restore()
}
// リング15番柱の来場案内。4月22日公開の日本語の設置事例と同じフレーム。
// 写真の手前の樹や映り込み、別の柱の動画は流用しない。
function pillar15(p){
 const ink='#20273b',white='#fafcff'
 const rect=(x,y,w,h,c,r=0)=>{p.fillStyle=c;p.beginPath();p.roundRect(x,y,w,h,r);p.fill()}
 const disk=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()}
 const shape=(s,c,w=0)=>{const line=new Path2D(s);if(w){p.strokeStyle=c;p.lineWidth=w;p.stroke(line)}else{p.fillStyle=c;p.fill(line)}}
 p.save()
 rect(0,0,1080,608,'#e5f2fa')
 screenType(p,'大阪・関西万博とSDGs',242,42,602,49,670,ink)
 const colors=['#df3b48','#e6b451','#6ca040','#bb3047','#e9543a','#2eacdf','#fbbc2c','#a8364e','#f27835','#c1317d','#ed9f31','#a88040','#356e45','#2786c1','#5aac4a','#17558a','#263b63']
 for(const [x,y,count,n]of [[372,268,6,1],[140,541,4,7],[89,394,5,11],[717,528,1,16],[717,391,1,17]]){
  for(let i=0;i<count;i++){
   const num=n+i
   rect(x+60*i,y,53,53,colors[num-1],2)
   screenType(p,String(num),x+60*i+3,y+4,num<10?7:12,11,700,white)
   // 写真はアイコンの白い印刷のみ。字列は拡大しても読めない。
   const t=x+i*60
   if(num===1){for(const u of [17,27,37]){disk(t+u,y+26,3.2,white);rect(t+u-3,y+30,6,10,white,2)}}
   if(num===2)shape('M'+(t+12)+' '+(y+29)+'h30a15 14 0 0 1 -30 0',white)
   if(num===3)shape('M'+(t+8)+' '+(y+32)+'h9l4 -7 5 14 6 -18 4 11h9',white,2)
   if(num===4)shape('M'+(t+11)+' '+(y+21)+'l16 5 16 -5v17l-16 6 -16 -6Z',white)
   if(num===5||num===10){rect(t+16,y+27,23,3,white);rect(t+16,y+34,23,3,white)}
   if(num===6)shape('M'+(t+16)+' '+(y+19)+'h24l-4 23h-16Z',white)
   if(num===7){disk(t+27,y+30,11,white);disk(t+27,y+30,6,colors[num-1])}
   if(num===8||num===9||num===11){for(let j=0;j<3;j++)rect(t+13+j*9,y+35-j*6,7,8+j*6,white)}
   if(num===12)shape('M'+(t+27)+' '+(y+32)+'c15 -27 28 25 0 0c-16 -26 -28 24 0 0',white,3)
   if(num===13||num===14)shape('M'+(t+9)+' '+(y+31)+'q17 -16 34 0q-17 17 -34 0',white)
   if(num===15){rect(t+11,y+38,31,3,white);disk(t+28,y+26,9,white)}
   if(num===16){rect(t+13,y+36,28,4,white);rect(t+17,y+30,19,3,white)}
   if(num===17){for(const [i,j]of [[24,26],[34,27],[27,35]]){disk(t+i,y+j,8,white);disk(t+i,y+j,5,colors[num-1])}}
  }
 }
 for(const [x,y,col]of [[561,403,'#796fca'],[634,447,'#eb9932'],[598,517,'#518ccb'],[507,521,'#bf689c'],[482,449,'#5daf77']]){
  disk(x,y,58,col);shape('M'+(x-55)+' '+y+'h110','#ffffff62',1.4)
 }
 // 左の運行表、右の禁止事項3列。
 rect(0,616,528,297,'#e1edf7')
 shape('M34 703L92 653L197 676L222 701V777L165 801L37 769Z','#293349')
 shape('M49 704L96 668L179 684L199 705L179 722Z','#edf4f7')
 shape('M49 716L174 731V772L50 757Z','#8ab8ca')
 shape('M124 719L148 722L176 789L153 784Z','#13848b')
 shape('M184 716L211 703L210 764L185 776Z','#bbd9e7')
 rect(73,715,3,44,ink);rect(104,718,4,52,ink);rect(158,728,3,44,ink)
 for(const [x,y]of [[61,775],[157,793],[206,773]]){disk(x,y,12,ink);disk(x,y,5,'#ccd8df')}
 screenType(p,'e Mover',261,663,174,32,690,ink)
 screenType(p,'Service on',247,716,210,32,670,'#384c87')
 screenType(p,'schedule',260,757,181,32,670,'#384c87')
 rect(552,616,528,297,'#cc112d')
 for(const x of [658,811,963]){
  rect(x-59,643,118,116,white,4)
  disk(x,700,49,'#b41933');disk(x,700,41,white)
 }
 rect(631,709,56,8,ink);rect(638,706,4,12,ink)
 shape('M634 702Q628 695 634 691Q640 686 633 679',ink,3)
 shape('M812 729Q784 720 793 699L792 684L806 695Q805 680 818 669Q816 683 829 692Q845 714 812 729',ink)
 shape('M811 726Q799 718 812 705Q828 725 811 726',white)
 for(const x of [658,811,963])shape('M'+(x-32)+' 668l64 64','#b41933',8)
 screenType(p,'禁 煙',595,777,125,35,700)
 screenType(p,'火気厳禁',750,778,117,33,700)
 // 設置事例の下段1コマ。白い角丸の後ろの赤と青、中央の立像。
 rect(0,921,1080,608,'#0361c9')
 shape('M0 921H535L0 1207ZM1080 1529H664L1080 1303Z','#d01126')
 rect(0,921,1080,608,'#eef9ff',210)
 const red='#c81429',blue='#0963b5'
 shape('M460 1314Q477 1262 511 1270L591 1270Q642 1293 613 1375L618 1490H541V1412L532 1490H448L461 1375Z',blue)
 shape('M471 1382Q507 1394 541 1375V1416L532 1490H448Z','#15518d')
 rect(446,1474,86,21,'#134578',10);rect(541,1474,82,21,'#134578',10)
 shape('M464 1267Q411 1208 427 1174L456 1169L498 1236ZM601 1225L632 1151Q675 1217 610 1253Z',blue)
 disk(544,1163,138,red)
 for(const [x,y,r]of [[422,1169,41],[450,1099,35],[508,1061,41],[567,1020,32],[617,1065,37],[653,1133,40],[661,1198,39],[606,1229,40],[528,1232,38],[489,1235,37]])disk(x,y,r,red)
 disk(545,1170,80,blue)
 for(const [x,y,r]of [[420,1174,16],[507,1060,20],[567,1021,18],[657,1197,19],[479,1242,18]]){
  disk(x,y,r,white);disk(x+3,y-5,r*.55,'#17427c')
 }
 shape('M507 1155Q547 1176 585 1152Q552 1240 507 1155',white)
 p.restore()
}
function pillar37(b){
  // 実写651-1で確認した縦配分。上の小さな明部、中央の青紫の光と下の暗い帯。
  // 696-3の別の番組との時間関係が不明。映像を転載せず、未読の文字・二次元コードを生成しない。
  const fill=(c,y,h)=>{b.fillStyle=c;b.fillRect(0,y,288,h)}
  const lightbox=(x,y,r,center,edge)=>{
    const a=b.createRadialGradient(x,y,0,x,y,r)
    a.addColorStop(0,center);a.addColorStop(1,edge)
    return a
  }
  fill('#111324',0,512)
  fill(lightbox(202,138,193,'#5f6752','#152039'),0,165)
  fill(lightbox(110,102,103,'#473c56','rgba(12,16,48,0)'),0,165)
  for(const [a,y,r] of [[84,45,6],[56,100,4],[165,133,5]]){
    b.fillStyle='#817fcc';b.beginPath();b.arc(a,y,r,0,Math.PI*2);b.fill()
  }
  fill('#191823',165,5)
  fill(lightbox(136,248,186,'#6165ff','#2822d6'),170,172)
  fill(lightbox(42,318,114,'#3837ef','rgba(26,30,168,0)'),170,172)
  fill('#161927',342,170)
  fill('#32364b',346,5)
  fill('#5a6072',379,7)
  fill('#363c4c',393,4)
  fill('#393c4e',421,2)
  fill('#282f40',432,54)
  fill('#131423',487,25)
}
// 主催資料86に載る一覧の一例。870-1で読めるのは横列と右端の画像の並び。
// 撮影日の催事順・開催時刻とは断定せず、開催時刻や未確認のリンクは掲出しない。
function listings(c){
  const row=[
    ['歌い手Ado オープニングスペシャルライブ','EXPO アリーナ「Matsuri」','L','#161628','#534b74'],
    ['いけばなの根源 池坊展','ギャラリーEAST','E','#7e5034','#e3bf84'],
    ['万博サウナ「太陽のつぼみ」','万博サウナ「太陽のつぼみ」','L','#ffa474','#332338'],
    ['Physical Twin Symphony','EXPO ホール「シャインハット」','E','#2c8fc3','#e2d9c9'],
    ['アオと夜の虹のパレード','ウォータープラザ','X','#161736','#14608a'],
    ['点字誕生200年','ギャラリーWEST','L','#fff','#eaf7ff'],
    ['ラジオ体操「TSUNAGU（つなぐ）」','EXPO アリーナ「Matsuri」','L','#c3d7db','#608c9f']
  ]
  c.fillStyle='#26252a';c.fillRect(0,0,1080,1920)
  c.fillStyle='#026a99';c.fillRect(0,0,1080,144)
  c.fillStyle='#f9fcfe';c.font='bold 60px sans-serif';c.fillText('本日のイベント情報',42,97)
  c.beginPath();c.moveTo(790,0);c.lineTo(1080,0);c.lineTo(1080,144);c.lineTo(621,144);c.fill()
  for(const [x,y,r,color] of [[1041,30,49,'#cc213a'],[1023,126,48,'#076393'],[944,44,12,'#ce3549'],[914,118,26,'#0879aa']]){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  row.forEach(([title,venue,zone,start,end],i)=>{
    c.save();c.translate(18,163+i*249)
    c.fillStyle='#16181a';c.fillRect(0,0,1044,121)
    c.fillStyle='#313136';c.fillRect(0,121,1044,120)
    c.fillStyle='#fff';c.font='bold 31px sans-serif';c.fillText(title,17,67,770)
    c.fillStyle=zone==='L'?'#55933a':zone==='E'?'#c13441':'#9964a6'
    c.beginPath();c.arc(57,181,37,0,Math.PI*2);c.fill()
    c.fillStyle='#fff';c.textAlign='center';c.font='42px sans-serif';c.fillText(zone,57,196)
    c.textAlign='left';c.font='30px sans-serif';c.fillText(venue,118,193,664)
    c.translate(807,0);c.beginPath();c.rect(0,0,237,241);c.clip()
    const g=c.createLinearGradient(0,0,0,241);g.addColorStop(0,start);g.addColorStop(1,end)
    c.fillStyle=g;c.fillRect(0,0,237,241)
    if(i===5){
      c.fillStyle='#238db2';c.font='bold 77px sans-serif';c.fillText('点字',39,142)
    }else if(i===4){
      for(const [j,color] of ['#ec7f53','#ffde8e','#8af7ec','#8c83ff'].entries()){
        c.strokeStyle=color;c.lineWidth=5;c.beginPath();c.arc(121,203,155-6*j,Math.PI,Math.PI*2);c.stroke()
      }
      c.fillStyle='#84effe';c.beginPath();c.arc(122,187,26,0,Math.PI*2);c.fill()
    }else if(i===3){
      c.fillStyle='#e0dace';c.beginPath();c.ellipse(120,133,162,53,0,0,Math.PI*2);c.fill()
      c.fillStyle='#715344';c.fillRect(0,166,237,24)
    }else if(i===1){
      c.strokeStyle='#3a563b';c.lineWidth=6
      for(let k=-3;k<=3;k++){
        c.beginPath();c.moveTo(119,182);c.quadraticCurveTo(124,98+k*11,112+27*k,59+9*k);c.stroke()
      }
      c.fillStyle='#473530';c.fillRect(68,178,102,25)
    }else{
      c.fillStyle='#ffffff30'
      for(let j=0;j<9;j++){c.beginPath();c.ellipse((j*37)%235,(j*89)%225,13,82,(i+1)*.44,0,Math.PI*2);c.fill()}
    }
    c.restore()
  })
}
// 4面の構成と固定帯。撮影時に判別できた輪郭と配色を使い、細字の推定や動画の転載はしない。
function notices(c,id){
  const fill=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
  function field(x,y,w,h,colors){
    const g=c.createLinearGradient(x,y,x+w*.18,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    fill(x,y,w,h,g)
  }
  function disc(x,y,rx,ry,ink){
    c.fillStyle=ink;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()
  }
  function hall(x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale)
    fill(0,0,437,106,'#9db6c6');fill(0,68,437,38,'#6d98ae')
    for(let k=0;k<13;k++){
      fill(15+32*k,12,29,70,k%2?'#203f5b':'#31566e')
      fill(39+32*k,0,6,104,'#d6dcda')
    }
    fill(-16,-17,477,22,'#e7edf0');fill(-16,-9,475,11,'#fdfefe')
    c.restore()
  }
  fill(0,0,1080,1920,'#151923')
  if(id===3){
    // 673-0 正面上段の青空、下端の横長の緑色の枠。
    field(0,0,1080,608,['#172342','#5e94c5','#d2e4ed','#7895a4'])
    for(let i=0;i<41;i++)disc((i*193)%1091,108+101*Math.sin(i*.77)+i*5,76+(i%4)*35,29+(i%5)*8,'#eefbff47')
    disc(543,579,631,124,'#28496a');disc(543,567,586,78,'#d5e1ed')
    disc(543,557,519,50,'#a3c7df')
    field(0,615,528,297,['#64b5de','#d1edf2']);fill(544,615,536,297,'#edf2ed')
    hall(38,783,.94);
    field(0,918,1080,608,['#b8dbe3','#f0f4ef','#e3eef3'])
    hall(36,1100,.81);
    for(let i=0;i<4;i++){
      const x=43+i*255;fill(x,1301,236,181,'#fff')
      field(x+6,1308,224,144,['#bcdeff',['#8baa87','#a4ad9b','#bed499','#95be85'][i]])
      for(let j=0;j<8;j++)disc(x+30+j*24,1394+j%3*12,18,24+j%3*8,'#68986c8c')
    }
  }else if(id===5){
    // 65-0 青い屋内の明暗、中段右の黄、下段の建築の横帯。
    field(0,0,1080,608,['#14223b','#425aa7','#1d407c'])
    for(let i=0;i<16;i++){
      const x=i*68
      fill(x,66+79*Math.cos(i*.51),21,390+58*Math.sin(i),'#9ecbff25')
    }
    disc(573,311,151,159,'#3081ae80');fill(455,301,240,248,'#172f64a1')
    field(0,615,528,297,['#1d6894','#83bad8'])
    fill(544,615,536,297,'#baa247')
    field(0,918,1080,608,['#1d92bc','#8dc5dc','#6183a1'])
    hall(19,1220,1.23);
  }else if(id===7){
    field(0,0,1080,608,['#0b2135','#8accfc','#2d3354'])
    for(let i=0;i<5;i++)disc(842+i*64,216+i%3*73,34,121,'#332448b0')
    fill(0,615,528,297,'#e4edf1');fill(544,615,536,297,'#58102b')
    for(let i=0;i<3;i++){
      const x=574+i*162;fill(x,661,120,92,'#f9dcdf')
      disc(x+60,701,28,19,'#bd5364');fill(x,779,120,12,'#d195a8')
    }
    disc(105,759,57,38,'#335066')
    fill(0,918,1080,608,'#e6e9ed')
    c.fillStyle='#152c48';c.font='bold 126px sans-serif';c.fillText('EXPO 2025',98,1128,762)
    for(const [x,y,ink] of [[200,504,'#54cd78c9'],[959,574,'#ff4973c7']]){
      const g=c.createRadialGradient(x,y,0,x,y,321);g.addColorStop(0,ink);g.addColorStop(1,'#ffffff00');fill(0,0,1080,918,g)
    }
  }else if(id===16){
    pillar15(c)
  }else if(id===13||id===14){
    // 609-4 と613-0の上下の白い面と右端の赤紫。反射の強い帯はガラス層で描く。
    field(0,0,1080,608,['#e5e6ee','#f4ede6'])
    for(let i=0;i<6;i++)disc(847+28*i,532-116*Math.sin(.36*i),25,78,'#8366869e')
    fill(0,615,528,297,'#d8ecf3');
    field(544,615,536,297,['#4c476f','#9cc6d8','#7b6999']);
    fill(0,918,1080,608,'#efeeeb')
    c.strokeStyle='#9295a8';c.lineWidth=4;c.strokeRect(704,1071,257,257)
  }else if(id===17){
    field(0,0,1080,608,['#15509d','#53b2cf'])
    c.fillStyle='#efcd95';c.beginPath();c.moveTo(0,106);c.lineTo(1080,371);c.lineTo(1080,608);c.lineTo(0,608);c.fill()
    for(let k=0;k<21;k++)fill(39+k*52,303+k*13,6,37,'#85654062')
    fill(0,615,528,297,'#efefe2');fill(544,615,536,297,'#d1e3eb')
    fill(0,918,1080,608,'#dce3eb');fill(0,1040,516,131,'#b93854')
    fill(547,1127,533,163,'#5993b3');
  }
}
// それぞれの地点で見えるときにだけ作図。同じ筐体の脚と液晶は原稿を共用する。
function bindDisplay(tex,panel,draw,light,anchor){
 const mobile=innerWidth<800||navigator.maxTouchPoints>1
 tex.anisotropy=mobile?4:8
 const set=rangePrint(tex,panel,k=>draw(k===1?(mobile?1:1.5):.25),6.2,9.5)
 const paint=panel.onBeforeRender,here=new T.Vector3(),eye=new T.Vector3()
 function present(r,s,c,g){
  if(anchor)here.copy(anchor)
  else here.setFromMatrixPosition(panel.matrixWorld)
  const dist=here.distanceToSquared(eye.setFromMatrixPosition(c.matrixWorld))
  const n=Math.min(1,light.uniforms.night.value+.67*light.uniforms.after.value)
  panel.material.uniforms.tint.value.set(1-.27*n,1-.295*n,1-.32*n)
  set(dist,true)
  paint(r,s,c,g,panel.material)
 }
 panel.onBeforeRender=function(r,s,c,g,m){if(m===panel.material)present(r,s,c,g)}
 return present
}
function guidePanel(id,scale){
 const face=document.createElement('canvas')
 face.width=1080*scale;face.height=1920*scale
 const pen=pen2d(face,{alpha:false})
 if(id===15){
  pen.save()
  pen.scale(face.width/288,face.height/512)
  pillar37(pen)
  pen.restore()
 }
 pen.scale(scale,scale)
 if(id===6||id===18)listings(pen)
 else{
  if(id!==15)notices(pen,id)
  appFooter(pen)
 }
 if(id!==15){
  const glass=pen.createLinearGradient(0,0,1080,258)
  glass.addColorStop(0,'rgba(46,61,82,.19)')
  glass.addColorStop(.42,id===14||id===6?'rgba(208,231,246,.27)':'rgba(239,247,252,.07)')
  glass.addColorStop(.72,id===14||id===7?'rgba(17,31,49,.55)':'rgba(41,62,86,.17)')
  glass.addColorStop(1,'rgba(34,45,68,.08)')
  pen.fillStyle=glass
  pen.fillRect(0,0,1080,1920)
 }
 return face
}
export function guideDisplay(mesh,id,light,w,h,mid,d){
 const tex=new T.Texture()
 const screen=new T.Mesh(new T.PlaneGeometry(w,h),light.material(11,tex,[1,1,1]))
 screen.position.set(0,mid,-d)
 screen.rotation.y=Math.PI
 screen.name='縦型案内'+id+'・正面'
 bindDisplay(tex,screen,scale=>guidePanel(id,scale),light)
 mesh.add(screen)
}

// Inochi-35・Kaze-49 の正面各一場面。表示文・コード・切替時刻は補間しない。
// 資料86の上608・中央2枠297・下608、固定帯391。露出差は保護ガラス側に分離。
function observedNotice(id,scale){
  const source=document.createElement('canvas')
  source.width=1080*scale;source.height=2176*scale
  const c=pen2d(source)
  c.scale(scale,scale)
  function block(x,y,w,h,fill){
    c.fillStyle=fill;c.fillRect(x,y,w,h)
  }
  function wash(x,y,w,h,colors){
    const g=c.createLinearGradient(x,y,x+w*.18,y+h)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    block(x,y,w,h,g)
  }
  function shape(fill,points){
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.closePath();c.fillStyle=fill;c.fill()
  }
  block(0,0,1080,1920,'#182233')
  if(id===4){
    // 緑傘脇。上部は濃紺、中央右は淡い灰紫、下部左に赤紫の区画。
    wash(0,0,1080,608,['#1d3048','#384969','#182438'])
    shape('#53688a',[[0,304],[309,318],[407,552],[0,550]])
    wash(0,616,528,297,['#7684a5','#465a7b','#9baacd'])
    wash(552,616,528,297,['#a0a1bf','#868fac','#728ca1'])
    wash(0,921,1080,608,['#6586ac','#14457b','#4d79a5'])
    block(0,921,496,205,'#95a5c5')
    block(0,1126,496,100,'#532747')
    shape('#26476b',[[499,921],[845,921],[1004,1081],[710,1190],[499,1158]])
    shape('#89a7c1',[[0,1297],[221,1225],[475,1268],[565,1332],[1080,1394],[1080,1529],[0,1529]])
    block(489,1401,506,62,'#375888')
  }else{
    // L07横。公式VR 293で読めた場面。小さい説明の行は読めないので置かない。
    const say=(t,x,y,w,h,b,ink)=>screenType(c,t,x,y,w,h,b,ink)
    wash(0,0,1080,608,['#cfd9ff','#f3f4fd','#dfe8ee','#b9c8cc'])
    shape('#c9b2ee',[[0,300],[96,360],[170,470],[120,608],[0,608]])
    say("Today's National Day is",22,158,500,44,560,'#4b5785')
    say('今日のナショナルデーは',22,220,596,56,640,'#3d4870')
    block(646,122,404,250,'#2b2a30')
    block(28,436,150,164,'#b7c9f4');block(40,452,126,134,'#dbe5fb')
    c.fillStyle='#2f9fe4';c.beginPath();c.roundRect(262,506,146,56,26);c.fill()
    block(0,616,528,297,'#f3f1fa')
    c.fillStyle='#d5dba6';c.beginPath();c.ellipse(388,776,104,40,0,0,Math.PI*2);c.fill()
    for(const [x,y,k] of [[80,782,'#8a8f96'],[166,800,'#6f7f86'],[248,786,'#7f858c'],[352,712,'#4f6b6e'],[416,694,'#3f5c66']]){
      c.fillStyle='#4a4146';c.beginPath();c.arc(x,y-26,15,0,Math.PI*2);c.fill()
      c.fillStyle=k;c.beginPath();c.roundRect(x-22,y-10,44,70,16);c.fill()
    }
    block(552,616,528,297,'#1d2a2c');block(566,680,500,226,'#a9c98d');block(566,680,500,60,'#b9c4a6')
    block(0,921,1080,608,'#eef1fb')
    block(0,921,124,150,'#c8142c');block(0,1080,124,182,'#a8404c');block(0,1270,124,259,'#5d6473')
    wash(530,921,530,330,['#bfd6da','#6f9088','#39474b'])
    c.fillStyle='#17262a';c.beginPath();c.arc(812,1010,74,0,Math.PI*2);c.fill()
    shape('#8fae92',[[690,1251],[720,1140],[800,1090],[880,1140],[905,1251]])
    say('SDGs+Beyond',158,1040,330,50,600,'#4a4f66')
    say('Future Society for Life',158,1106,520,50,600,'#4a4f66')
    say('October 02',158,1316,250,48,600,'#4a4f66')
    shape('#4a4f66',[[500,1322],[524,1340],[500,1358]])
    say('October 12',544,1316,250,48,600,'#4a4f66')
  }
  appFooter(c)
  // 写真の傘や樹木の像は固定せず、色面を横切る明暗だけを近似。
  const glass=c.createLinearGradient(0,0,1080,id===4?240:35)
  const stops=id===4?[[0,'#a4bde220'],[.31,'#e2edff20'],[.58,'#141e352b'],[1,'#17253660']]:
    [[0,'#182534b8'],[.14,'#29456085'],[.4,'#a1b7e925'],[.7,'#e0f4ff12'],[1,'#448a9929']]
  for(const [x,col] of stops)glass.addColorStop(x,col)
  block(0,0,1080,1920,glass)
  // 同一テクスチャの余白に脚の印刷を格納。発光面とは別の材質で使用。
  c.clearRect(0,1920,1080,256)
  c.translate(25,1940)
  c.fillStyle='#263444';c.font='italic 900 38px sans-serif';c.textAlign='left'
  c.fillText('KEIRIN',48,38,164)
  c.strokeStyle='#216cb3';c.lineWidth=9
  for(const [u,v,a,b] of [[82,132,49,82],[183,100,34,53]]){
    c.beginPath();c.ellipse(u,v,a,b,.48,0,Math.PI*2);c.stroke()
  }
  return source
}

export function observedTerminal(root,light,id,x,z,yaw,mid,offset,foot){
  const tex=new T.Texture()
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function add(name,w,h,u,y,d,kind,left,top,right,bottom){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(left+uv.getX(i)*(right-left))/1080,1-(bottom-uv.getY(i)*(bottom-top))/2176)
    }
    const m=light.material(kind,tex,kind===11?[1.06,1.03,1.03]:[1.55,1.54,1.62])
    const p=new T.Mesh(g,m)
    p.name='縦型案内'+id+'・'+name
    p.position.set(x+s*d+c*u,y,z+c*d-s*u)
    p.rotation.y=yaw
    root.add(p)
    return p
  }
  const screen=add('正面',.6849,1.2176,0,mid,offset,11,1,1,1079,1919)
  const leg=add('脚',.244,.209,.176,id===9?.287:.226,foot,10,25,1940,273,2156)
  const present=bindDisplay(tex,screen,k=>observedNotice(id,k),light,screen.position)
  leg.onBeforeRender=function(r,s,c,g,m){
    if(m===leg.material)present(r,s,c,g)
  }
}
