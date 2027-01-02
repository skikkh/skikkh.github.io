// トイレの縦長の案内板（男女の型）と、棟の「施設案内」の板。担当W。
// 字、間取り、凡例は、来場者の4K動画 viVzYGfvKVc（晴れた昼）の 10741〜10742秒（L77）、11280〜11282秒（L75）を正面に直して読み、位置を測った。
// 下の白い札は小さな字と二次元の印を読み切れないので、地だけ（未確認）。
import {picto} from './ext-common-l-print.js'
import {tools} from './ext-w-guide-maps.js'
const cream='#eceae4',white='#f6f6f3',dark='#24262b',red='#c5323f',blue='#2f68b4'
const plate=(p,x,y,s,r=s*.08)=>p.round(x,y,s,s,r,white)
// 凡例の図記号。左上と大きさ。
function mark(p,k,x,y,s){
  const {figure}=tools(p)
  if(k==='女'||k==='男'){plate(p,x,y,s);figure(k,x+s/2,y+s*.12,s*.78,k==='女'?red:blue)}
  else if(k==='着替え'){ // 人と、開いた台
    plate(p,x,y,s);figure('男',x+s*.3,y+s*.14,s*.7,dark);p.line(dark,s*.045,`M${x+s*.52} ${y+s*.78}V${y+s*.56}L${x+s*.86} ${y+s*.48}V${y+s*.78}Z`)
  }else picto(p,k,x,y,s)
}
const rowsL=[['女','女性用トイレ',92,'Women',34],['男','男性用トイレ',92,'Men',19],['車椅子','バリアフリートイレ',139,'Accessible Toilet',74],['こども','こども用トイレ',107,"Children's toilet",67],['オストメイト','オストメイト用設備／オストメイト',245,'Facilities for Ostomy or Ostomate',164]]
const rowsR=[['ベビーチェア','ベビーチェア',92,'Baby chair',49],['おむつ交換','おむつ交換台',101,'Diaper changing table',101],['着替え','着替え台',67,'Changing board',73],['介助ベッド','介助用ベッド',98,'Care bed',45]]
const strip=[[['車椅子',36,'バリアフリートイレ',56,'Accessible Toilet',34],['オストメイト',132,'オストメイト用設備／オストメイト',116,'Facilities for Ostomy or Ostomate',76],['ベビーチェア',284,'ベビーチェア',47,'Baby chair',28],['おむつ交換',368,'おむつ交換台',48,'Diaper changing table',47],['着替え',457,'着替え台',33,'Changing board',36]],
  [['介助ベッド',36,'介助用ベッド',46,'Care bed',22],['こども',120,'こども用トイレ',52,"Children's toilet",36]]]
function plans(p,key){
  const {line,box,text,shape}=p
  if(key==='L75'){ // 風の広場マーケットプレイスD の北の角。映像の細かさで見分けられた壁と印だけ。
    line(cream,3.4,'M362 641H158V535H372L393 636');line(cream,2.4,'M158 589H296M316 538V584M310 601H350M332 621H359V638H332Z')
    for(const [x,y,s]of [[267,551,19],[267,613,19],[349,565,20],[172,564,8],[174,620,8],[296,572,10],[296,586,10],[363,548,9]])box(x-s/2,y-s/2,s,s,white)
    return
  }
  line(cream,3.4,'M192 602V624H118V488H438L402 625H325V602M155 547V572H371M228 572V625H244M293 572V625H270')
  line(cream,2.4,'M256 488V551M278 488V551M256 551H278M256 551V572M278 527H304M317 551H362M348 551V572M300 551V572')
  line(cream,1.8,'M174 532V572M195 532V572M217 532V572M238 532V572M168 532H179M190 532H201M212 532H222M233 532H243M124 490V502M136 490V502M192 606V622')
  line(cream,1.8,'M317 488V527M338 488V527M360 488V527M382 488V527M404 488V527M426 490L418 527M312 527H322M333 527H343M355 527H365M399 527H409')
  const {c}=p,bowl=(x,y,a=0)=>{c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='#a9aaa8';c.lineWidth=1.5;c.beginPath();c.moveTo(-5,-7);c.lineTo(-5,0);c.arc(0,0,5,Math.PI,0,true);c.lineTo(5,-7);c.closePath();c.stroke();c.restore()}
  for(const x of [130,155,173,192,211,228])bowl(x,498)
  for(const x of [328,349,371,393,413])bowl(x,503)
  for(const x of [185,206,228,249])bowl(x,563,Math.PI)
  bowl(271,562,-Math.PI/2);bowl(332,562,-Math.PI/2);bowl(292,518,-Math.PI/2);bowl(278,587,-Math.PI/2)
  for(const x of [139,161,180,338,358,379])line('#a9aaa8',1.5,`M${x-7} 621V613Q${x} 607 ${x+7} 613V621M${x} 610V615`)
  line('#a9aaa8',1.5,'M262 574H280V582H262Z')
  for(const [x,y]of [[164,560],[185,545],[207,545],[229,545],[250,545],[231,506],[303,496],[289,564],[308,565],[348,566],[327,518],[347,518],[368,518],[398,518],[419,518],[235,600],[283,602],[283,616]])box(x-4.3,y-4.3,8.6,8.6,white)
  mark(p,'男',168,507,20);mark(p,'女',373,543,20);picto(p,'車椅子',245,594,20)
  line(cream,3,'M118 664V675H388V664');shape('#d8405a','M375 678L383 691H367Z')
  text('いま、ここにいます',342,694,66,8,cream,600);text('You are here',361,705,28,5,cream,500)
}
export function toiletBoard(p,key){ // 540×1271
  const {c,box,round,text,line}=p,g=c.createLinearGradient(20,0,420,1271),{figure}=tools(p)
  g.addColorStop(0,'#363a40');g.addColorStop(1,'#23272d');box(0,0,540,1271,g)
  round(112,31,316,316,19,'#fcfbf4');figure('男女',270,82,212,'#29282b')
  text('トイレ',199,360,143,45,cream,600);text('Toilets',224,416,91,24,cream,500)
  c.lineCap='butt';c.lineJoin='miter';plans(p,key)
  strip.forEach((row,j)=>row.forEach(([k,x,ja,w,en,v])=>{const y=726+27*j;mark(p,k,x,y,19);text(ja,x+22,y+2,w,8.4,cream,600);text(en,x+22,y+13,v,5,cream,500)}))
  // 2段目の右の3つは線の印。横の字は見分けられないので描かない（未確認）。
  line(cream,2.2,'M209 769V763Q217 752 225 763V769Z');round(286,757,18,12,5,cream);round(288,759,14,8,3,'#2c3036');box(293,764,5,3,cream)
  line(cream,2.2,'M347 755H365V763Q365 773 356 773Q347 773 347 763ZM350 759H362');p.oval(356,764,2.4,2.4,cream)
  for(const [x,rows]of [[107,rowsL],[309,rowsR]])rows.forEach(([k,ja,w,en,v],i)=>{const y=797+55*i;mark(p,k,x,y,40);text(ja,x+45,y+3,w,18,cream,600);text(en,x+45,y+26,v,9.5,cream,500)})
  round(298,1083,152,112,8,'#f1f2f0')
}
// 「施設案内」の板。1510×1060（実物 0.755×0.53m）。右上の色の印は5×5の並びを2つのコマで読んだ。
export const facilitySize=[1510,1060]
export function facilityGuide(p){
  const {box,line,text,shape,c}=p
  box(0,0,1510,1060,'#2b2c30');text('施設案内',81,78,260,66,white,600);text('Facilities Guide',81,157,292,35,white,600)
  c.lineCap='butt';c.lineJoin='miter'
  line(white,9,'M323 832L479 206L1110 406L1054 639M1042 685L994 886H908M875 886H571M533 886H308V869');line(white,8,'M381 604L501 642L439 886')
  const up=(x,y,s,col)=>shape(col,`M${x} ${y-s*.55}L${x+s*.6} ${y+s*.5}H${x-s*.6}Z`)
  shape(white,'M291 829L314 851L288 856Z');up(553,905,24,white);up(891,905,24,white);shape(white,'M1049 667L1076 654V681Z');up(350,906,20,'#d8405a')
  text('いま、ここにいます',293,923,116,14,white,600);text('You are here',327,942,49,8,white,500)
  mark(p,'男',365,718,43);mark(p,'女',411,718,43);picto(p,'車椅子',365,767,43)
  up(1205,652,19,'#d8405a');up(1207,703,26,white)
  mark(p,'男',1186,737,41);mark(p,'女',1186,790,41);picto(p,'車椅子',1186,843,41)
  for(const [ja,w,en,v,y]of [['いま、ここにいます',131,'You are here',60,638],['出入口',48,'Entrance/Exit',92,690],['男性用トイレ',92,'Men',26,742],['女性用トイレ',92,'Women',48,795],['バリアフリートイレ',131,'Accessible Toilet',87,848]]){text(ja,1230,y,w,15,white,600);text(en,1230,y+20,v,10,white,500)}
  box(1138,8,362,384,white);box(1184,56,272,280,'#17181b')
  const col={c:'#7cd0ee',y:'#f6ea62',m:'#e0318a'};['c-cym','c--cy','cycc-','yycm-','-my-y'].forEach((r,j)=>[...r].forEach((k,i)=>{if(k!=='-')box(1218+i*40.7,91+j*42,41,42.3,col[k])}))
}
