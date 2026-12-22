// 大阪メトロの乗車券案内。現地の掲示は2025年7月3日と7日の2記録を照合。
// 運行時間や乗車券を現行のサービスとして案内しない。
import {leafletArt,footArt,trace} from './bus-east-ink.js'
const ink='#1d2028',paper='#fafaf8',red='#a51e3b',blue='#215194',green='#41834a',white='#fff'
function inkTools(c,w,h){
 c.scale(w/600,h/424)
 function rect(x,y,a,b,col,r=0){
  c.fillStyle=col;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()
 }
 function word(t,x,y,sz,width,col=ink,weight=600){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=col
  c.font=weight+' '+sz+'px "Hiragino Sans",sans-serif'
  c.fillText(t,x,y,width)
 }
 function arrow(x,y,len,sign,color){
  c.fillStyle=color;c.beginPath()
  for(const [dx,dy] of [[0,0],[48,-25],[48,-12],[len,-12],[len,12],[48,12],[48,25]])c.lineTo(x+dx*sign,y+dy)
  c.closePath();c.fill()
 }
 function frame(x,y,w,h,color,r=0){
  rect(x,y,w,h,color,r);rect(x+4,y+4,w-8,h-8,paper,Math.max(0,r-4))
 }
 rect(0,0,600,424,paper)
 return {word,rect,arrow,frame}
}
export function notice(n){
 return (c,w,h)=>{
  const {word,rect,arrow,frame}=inkTools(c,w,h)
  const center=(t,y,size,max=558,k=ink)=>word(t,300,y,size,max,k)
  if(n===0){
   for(const y of [6,201])rect(10,y,580,10,green)
   center('西ゲート行きバス（片道）',64,45);center('8:30～11:30',119,54)
   center('West Gate Bus (one way) 8:30 a.m. – 11:30 a.m.',171,22)
   frame(20,220,277,190,blue,28);frame(304,220,277,190,red,28)
   word('乗車券',159,281,39,229);word('Ticket',159,316,16,130)
   word('400円',159,368,44,239)
   word('e Mover',443,250,28,210);word('1日乗り放題つき',443,281,28,245)
   word('乗車券',443,312,28,185);word('Ticket + e Mover 1-day pass',443,337,13,232)
   word('1,000円',443,374,37,211)
  }else if(n===1||n===2){
   const g=c.createLinearGradient(0,0,600,0)
   g.addColorStop(0,blue);g.addColorStop(.5,'#c9d6ed');g.addColorStop(1,red)
   for(const y of [8,404])rect(12,y,576,10,g)
   if(n===1){
    center('ICカード・スマートフォンを',80,46);center('お手元にご準備ください',131,46)
    center('Please prepare your card or smartphone in advance.',174,20)
    rect(32,199,536,158,'#33363a',23)
    word('交通系IC',208,244,46,294,white);word('IC Transit Card',208,294,35,292,white)
    frame(369,222,164,87,'#dfdfdc',14)
    c.strokeStyle='#343638';c.lineWidth=3;c.strokeRect(376,228,150,74)
    c.beginPath();c.moveTo(376,234);c.lineTo(483,234);c.lineTo(443,295);c.lineTo(377,295);c.stroke()
    word('IC',495,276,26,58)
    word('※PiTaPaはチャージ残高からの引き去りのみ（ポストペイ利用不可）',300,335,14,480,white)
    trace(c,0,153,365,294,16,ink)
    center('Please inform the staff for tap-to-pay, QR payment, and e-money.',391,10,483)
   }else{
    word('以下に該当される方は',211,70,34,367);word('乗車無料となります',211,111,34,367)
    for(const [j,t] of ['Free Ride','Eligibility'].entries())word(t,497,58+j*29,27,148)
    word('The following passengers',498,117,12,155);word('can ride for free.',498,131,12,146)
    rect(409,41,1,344,'#a7a8aa')
    c.lineWidth=1.6;c.strokeStyle='#40424a'
    for(const [x,w] of [[30,370],[420,150]]){c.beginPath();c.roundRect(x,156,w,131,18);c.stroke()}
    word('・3歳以下のお子さま',202,201,27,334);word('・障がい者手帳をお持ちの方',215,244,27,348)
    for(const [i,t] of ['• Children aged','3 or under','• Passengers','with a disability','certificate'].entries())word(t,495,181+20*i,16,133)
    word('係員にお申し出ください',211,335,33,379);word('（手帳は原本の提示必須）',211,372,24,346)
    word('Please inform',494,333,20,144);word('a staff member.',494,360,20,144)
   }
  }else if(n===3){
   rect(7,6,585,25,'#172f5a');rect(7,6,185,51,'#172f5a',16)
   word('e Moverとは？',94,32,21,146,white)
   center('・「e Mover」は、会場内の６停留所を結ぶバスです。',85,22)
   center('※8:30～11:30に運行される東ゲート（夢洲駅）から西ゲート行きのバスとは異なります',109,12,505)
   for(const [i,t] of ['・e Moverの１日乗り放題券はe METROアプリや会場','内でも購入可能ですが、西ゲート行きバスご利用の','お客さまに限りセットでお買い求めいただけます。'].entries())center(t,143+25*i,21,549)
   center('・e Moverについて詳しくはこちらをスキャン ⇩（公式サイト）',230,19)
   footArt(c)
  }else if(n===4){
   leafletArt(c,0,0,600,424)
   rect(39,66,179,44,'#203960',6);word('e-Mover',128,89,28,165,white)
   rect(38,47,167,15,'#9c323c')
   word('EXPO2025 会場内・外周バス',122,56,11,154,white)
   rect(256,76,260,23,'#e7ecf1')
   word('1回利用  400 円    1日乗り放題  1,000 円',386,89,16,258)
   word('400 JPY',339,109,10,52);word('1,000 JPY',478,109,10,60)
   // 6地点の番号は北が上の配置図と異なる。7月7日の原稿の順に重ねる。
   for(const [x,y,len,text] of [[128,163,68,'1  西ゲート北ターミナル'],[137,235,66,'2  西ゲート南停留所'],[423,325,61,'3  リング東停留所'],[530,277,68,'4  東ゲート南停留所'],[414,198,67,'5  東ゲート北停留所'],[276,172,72,'6  リング西ターミナル']]){
    rect(x-len*.5,y-8,len,10,'#152e59',1.4)
    word(text,x,y-2.5,6.9,len-4,white)
   }
   for(const [x,y,j,e] of [[185,190,'西ゲート','West Gate'],[501,230,'東ゲート','East Gate']]){
    rect(x-22,y-11,44,19,'#d8dfe8',1.5)
    word(j,x,y-4,8,37);word(e,x,y+3,5.5,34)
   }
   c.save();c.translate(276,368);c.rotate(-.291)
   rect(-78,-14,156,28,'#a33941');word('ひろーい万博、',0,0,22,151,white);c.restore()
   rect(309,370,218,42,'#135384');word('ラクラク移動！',418,391,30,211,white)
  }else if(n===5){
   rect(10,55,580,132,green);rect(10,296,580,92,green)
   center('西ゲート行きバスルート',94,39,492,white);rect(65,115,470,1.8,white)
   center('Bus route to West Gate',139,26,489,white);center('（8:30AM～11:30AM）',168,22,428,white)
   center('・西ゲート行き（片道）　　　　　400円',210,23)
   center('・西ゲート行き ＋ e Mover1日乗り放題 1,000円',239,22)
   center('現地キャッシュレス決済のみ（現金不可）交通系IC推奨',266,17,491)
   center('Cashless only (No cash accepted); ICOCA, Suica, etc recommended',285,13,471)
   c.save();c.translate(0,322);c.scale(1,.66);arrow(58,0,480,1,paper);c.restore()
   center('西ゲートの入場予約の方のみ可　 東ゲートから西ゲートへの一方通行です',356,15,558,white)
   center('For West Gate ticket holders only         One-way route from East Gate to West Gate',376,12,552,white)
  }else if(n===6){
   rect(7,7,586,410,red);rect(15,15,570,394,paper);rect(17,17,566,390,red)
   center('西ゲート行き徒歩ルート',78,44,516,white)
   center('Walking route to West Gate',134,33,520,white);center('（8:30AM～12:00PM）',184,30,470,white)
   arrow(511,244,430,-1,white)
   center('【西ゲートの入場予約の方のみ通行可】',311,24,541,white)
   center('Only those who have the reservation of West Gate can',333,15,514,white)
   center('available',348,14,121,white)
   center('【東ゲートから西ゲートへの一方通行です】',369,22,546,white)
   trace(c,1,32,384,536,18,white)
  }else if(n===8){
   c.scale(1,424/804)
   center('お求めの券種により列が分かれます',46,37,574)
   center('Please line up according to the ticket type you wish to purchase.',81,17,564)
   frame(15,109,267,346,red);frame(15,472,267,314,blue)
   for(const [y,col,high] of [[262,red,646],[579,blue,791]]){
    c.strokeStyle=col;c.lineWidth=62;c.beginPath();c.moveTo(531,high);c.lineTo(531,y+29);c.quadraticCurveTo(531,y,499,y);c.lineTo(372,y);c.stroke()
    c.save();c.translate(287,y);c.scale(1.6,2.58);arrow(2,0,111,1,col);c.restore()
   }
   for(const [cy,k] of [[140,'西ゲート行き'],[183,'バス（片道）'],[223,'＋'],[259,'入場後に使える'],[284,'e Mover'],[316,'1日乗り放題券'],[353,'セットで'],[390,'1,000円'],[439,'Bus ticket to West Gate + e Mover 1-day pass'],[573,'西ゲート行き'],[620,'バス（片道）'],[705,'400円'],[768,'Bus ticket to West Gate (One way)']]){
    const small=cy===439||cy===768
    const size=small?10.7:cy===259||cy===353?18:cy===390||cy===705?54:34
    word(k,cy===353?78:cy===284?113:148,cy,size,cy===284?137:238,cy===353||cy===223?red:ink)
   }
   word('（会場内・外周バス）',227,293,8,81)
   rect(76,269,146,1.9,ink)
   trace(c,2,189,336,76,31,'#9a294b')
  }else if(n===9){
   rect(4,4,592,416,'#fbf6ec')
   // 紙の外の金網を除外し、反射で薄くなった行を3段階の濃度で戻す。
   rect(143,293,411,43,'#edd358')
   for(const [i,k] of [[3,'#b6aca1'],[7,'#716b65'],[8,ink],[4,'#ac3841']])trace(c,i,0,0,600,424,k)
  }else if(n===10){
   center('西ゲート行',116,42,374);trace(c,6,225,153,150,22,ink)
   arrow(35,202,254,1,green);arrow(565,202,254,-1,red)
   rect(280,205,40,176,'#444750')
   rect(71,239,159,33,green);word('BUS',151,258,24,125,ink)
   rect(372,239,160,33,red);trace(c,5,377,241,150,28,'#792032')
   rect(99,311,112,52,ink,8)
   for(let j=0;j<5;j++)rect(108+j*20,318,14,15,white,1)
   for(const x of [120,189])rect(x-9,353,18,22,ink,9)
   rect(437,286,21,21,ink,10)
   for(const [x,y,u,v] of [[448,311,451,342],[448,311,423,341],[448,311,474,330],[451,342,428,378],[451,342,479,375]]){
    c.strokeStyle=ink;c.lineWidth=11;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
   }
  }else if(n===11){
   rect(8,8,584,408,red);center('関係者',100,105,507,white)
   center('AD Pass',202,84,471,white);c.save();c.translate(0,329);c.scale(1.81,2.9);arrow(19,0,290,1,white);c.restore()
  }else if(n===12){
   rect(2,3,596,418,'#28272c');rect(22,24,556,376,red)
   c.save();c.translate(496,211);c.scale(2.74,4.7);arrow(0,0,151,-1,paper);c.restore()
  }else if(n===7){
   frame(4,4,592,416,red,1);rect(9,8,582,83,red);center('注意事項',50,52,402,white)
   center('東西シャトルバスに乗車される方のチケット確認は',135,24)
   center('Ticket validation for East-West Shuttle Bus passengers will begin',173,15)
   center('AM 8:00より',246,48,393);center('実施いたします。',305,27)
   center('※西ゲート入場のチケットをお持ちの方のみのご利用となります。',359,13,517)
   center('※This service is only available to those with tickets for admission through the West Gate.',381,11,497)
  }
 }
}
