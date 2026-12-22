// 4月末〜5月の場内案内。写真で判読できる見出し・利用条件と敷地内の動線を再作図。
// 駐車枠ピッチと絵記号は略図。ここから車室数・運行本数を逆算しない。
export function parkingPrint(c,w,h){
 c.scale(w/1024,h/797)
 const ink='#202129',red='#a51a2d',blue='#004475',white='#f5f3ed',orange='#d8a767',green='#66866f'
 function word(t,x,y,s,m,k=ink,align='center'){
  c.textAlign=align;c.textBaseline='middle';c.font='650 '+s+'px "Hiragino Sans",sans-serif';c.fillStyle=k
  c.fillText(t,x,y,m)
 }
 function line(k,v,...ps){
  c.beginPath();for(const p of ps)c.lineTo(...p);c.strokeStyle=k;c.lineWidth=v;c.stroke()
 }
 function dot(x,y,r,k){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=k;c.fill()
 }
 function box(x,y,a,b,k,r=0,edge=true){
  c.beginPath();c.roundRect(x,y,a,b,r);c.fillStyle=k;c.fill()
  if(edge){c.lineWidth=1.3;c.strokeStyle=ink;c.stroke()}
 }
 function icon(x,y,t,size=30){
  c.save();c.translate(x,y);c.scale(size/32,size/32)
  box(-16,-16,32,32,t===3?white:ink,1,false)
  if(t<2){
   const a=t?13:11
   for(const d of [-1,1])box(d*7-2,4,4,5,white,1,false)
   box(-a,-7,a*2,13,white,3,false)
   if(t===1)for(let i=0;i<5;i++)box(-11+i*4.7,-5,3.5,5,ink,.6,false)
   else{
    box(-8,-10,16,8,white,2,false);box(-7,-8,14,5,ink,1,false)
    for(const d of [-1,1])dot(d*8,1,1.75,ink)
   }
  }else if(t===2){
   for(const u of [-7,7]){dot(u,4,5,white);dot(u,4,4,ink)}
   line(white,1,[7,4],[3,-7],[6,-8]);line(white,1,[-7,4],[-3,-3],[0,4],[4,-4],[-3,-4],[-5,-7])
  }else if(t===3){
   for(const d of [-1,1]){
    const k=d<0?red:blue
    dot(d*7,-11,2.5,k)
    box(d*7-4,-7,8,11,k,2,false)
    if(d<0)line(k,3,[-11,5],[-7,-6],[-3,5],[-11,5])
    for(const r of [-1,1])line(k,2.4,[d*7+r*1.7,3],[d*7+r*1.7,13])
   }
  }else{
   dot(-8,-10,2.2,white)
   line(white,2.4,[-12,-10],[-11,6],[8,6],[11,11])
   line(white,3.5,[-7,-6],[-5,2],[4,2],[9,9])
  }
  c.restore()
 }
 function arrow(x,y,d,k=ink){
  line(k,1.8,[x-d*9,y],[x+d*8,y])
  line(k,2,[x+d*3,y-1.3],[x+d*8,y],[x+d*3,y+1.3])
 }
 box(0,0,1024,797,white,0,false)
 word('夢洲障がい者用駐車場 場内案内',517,42,37,523);line(ink,2,[22,70],[1011,70])
 word('自転車出口',47,90,18,94,blue);word('自転車入口',47,110,18,94,red)
 word('現在地',499,109,26,89,red);word('管理棟',745,117,14,50)
 line(ink,1.5,[87,132],[739,135])
 line(red,1.6,[453,125],[539,126],[569,147]);dot(569,147,4.75,red)
 line(blue,18,[837,136],[946,136],[956,146],[956,170]);line(blue,14,[941,163],[956,178],[972,163])
 word('万博会場',903,190,19,88);word('（東ゲート）',903,212,17,92)
 // 2000px幅の原紙で確認できた横断部、車路の矢印と右側2車線。
 // 左上の自転車用と自家用車の通路は敷地入口とは別。車室の数は案内紙上の描線のみ。
 function hatch(points,spacing,reverse=false){
  c.save();c.beginPath()
  for(const p of points)c.lineTo(...p)
  c.closePath();c.clip()
  const x=points.map(p=>p[0]),y=points.map(p=>p[1])
  const l=Math.min(...x),r=Math.max(...x),b=Math.max(...y),t=Math.min(...y),h=b-t
  for(let i=l-h;i<=r+h;i+=spacing)line(ink,.82,[i,t],[i+(reverse?h:-h),b])
  c.restore()
 }
 function draw(d,fill){
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  c.strokeStyle=ink;c.lineWidth=1.32;c.stroke(p)
 }
 const slim=(...p)=>line(ink,1.1,...p)
 function gate(x,y){
  box(x-14,y-6.5,28,13,white,1)
  for(const [u,a] of [[-11,2],[-3,6],[7,3]])box(x+u,y-5,a,10,white)
 }
 function vertical(x,y,d){
  slim([x,y-d*8],[x,y+d*8]);line(ink,1.7,[x-1.3,y+d*3],[x,y+d*8],[x+1.3,y+d*3])
 }
 for(const [x,y,b] of [[52,189,408],[66,199,203],[66,408,189],[76,199,203],[76,408,189],[92,199,398]]){
  box(x,y,8,b,green)
  for(let u=y+3;u<y+b;u+=3.7)line(ink,.67,[x,u],[x+8,u])
 }
 slim([54,190],[64,190],[64,129],[73,129],[73,186],[78,191],[99,191],[111,602],[61,602],[54,190])
 line(red,3,[31,134],[58,134],[65,141],[65,158]);line(blue,3,[73,138],[73,130],[68,125],[31,125])
 line(red,3,[61,152],[65,158],[69,152]);line(blue,3,[38,122],[31,125],[38,128])
 icon(79,309,2,41)
 slim([111,602],[327,602]);slim([122,602],[112,211],[112,165],[485,165])
 for(let i=0;i<30;i++)box(113+i*.32,211+i*11,21,11,orange)
 box(155,178,21,22,orange);slim([166,178],[166,200])
 for(let j=0;j<15;j++){
  const x=176+j*20.58
  box(x,165,20.58,35,'#b69899')
  hatch([[x,165],[x+20.58,165],[x+20.58,200],[x,200]],4)
  box(x+5.6,178,9.38,22,'#b69899')
 }
 draw('M134,201 H517 Q545,201 545,232 V486 L535,496 H206 Q187,496 187,478 M144,543 L134,230 Q135,206 150,204')
 for(const [i,y] of [225,310,393,475].entries()){
  if(i<3)box(161+i*2,y,351-i*2,61,white,17)
  for(const t of i===3?[0]:[0,38]){
   for(let j=0;j<(i===3?5:7);j++)box(255-(j+1)*11.1,y+t,11.1,22,orange)
   for(let j=0;j<15;j++){
    const x=255+j*16
    box(x,y+t,16,22,orange)
    slim([x+7,y+t],[x+7,y+t+22])
    hatch([[x,y+t],[x+7,y+t],[x+7,y+t+22],[x,y+t+22]],4)
   }
  }
 }
 for(const y of [213,298,382,464,521])for(const x of [206,333,468])
  if(y!==521||x!==468)arrow(y===521?x+40:x,y,y===464?-1:1)
 for(const y of [255,339,423])vertical(149,y,-1)
 for(const y of [298,381])vertical(519,y,1)
 for(const x of [488,496])for(const y of [287,369])slim([x,y],[x,y+22])
 draw('M206,452 V475 C172,475 172,515 206,515 H564 Q582,515 582,498 V438 M205,475 H503 Q544,474 544,436 M191,452 C148,452 147,529 192,529 H577')
 hatch([[496,476],[544,447],[544,487],[535,496],[496,496]],8,true)
 for(let i=0;i<9;i++)box(514+i*3.3,247,1.5,17,ink)
 gate(513,172)
 icon(491,195,4,39);icon(533,195,3,38)
 for(const y of [286,332,378,424])icon(537,y,0)
 draw('M583,498 V188 Q583,162 606,162 H726 L768,204 V368 Q768,395 803,395 H836')
 draw('M604,216 H583 M583,274 H599 V216 M583,375 H599 V312 H583 M841,137 L836,477')
 box(618,226,100,154,white,34)
 for(const y of [242,343])box(650,y,35,28,white)
 for(const y of [274,306])box(650,y,58,21,white)
 gate(672,217)
 draw('M711,340 V371 H761 Q764,398 806,398 H836 M713,362 Q716,397 745,400 M621,371 L639,390 M651,394 Q670,401 733,400')
 gate(709,408)
 slim([767,138],[803,190],[809,190],[806,358])
 c.save();c.translate(753,152);c.rotate(Math.PI/4);box(0,-20,35,20,'#42454b');c.restore()
 draw('M780,215 H832 V375 L825,381 H780 Z M780,285 H832 M780,291 H832 M780,358 H832 M803,215 V358 M807,215 V358')
 for(const x of [676,742])arrow(x,409,1)
 for(const x of [690,792])arrow(x,457,-1)
 for(const x of [689,807])arrow(x,441,1)
 for(const [x,y] of [[679,256],[681,358]]){
  line(ink,1.3,[773,129],[708,129],[x,y]);dot(x,y,4,ink)
 }
 // 入口、出口、団体用の車路と自家用車用の車路の分岐。
 draw('M582,387 Q588,443 639,433 L693,420 H836 M582,515 Q610,514 623,493 Q649,437 694,436 H836 M836,447 H700 C643,447 645,529 578,529 H462')
 draw('M143,544 H374 Q385,544 385,556 V569 Q385,599 418,599 H581 Q655,599 664,525 L665,497 Q669,471 693,471 H836')
 draw('M480,529 H581 C649,529 637,461 699,461 H836 M480,529 V559 H581 Q639,559 644,506 Q638,491 633,498 M480,559 L456,574 H430 Q408,574 407,554 V533 L401,528 M337,601 H443')
 draw('M407,527 Q449,530 445,552 L431,572 M454,527 Q468,548 456,574')
 hatch([[584,411],[607,434],[630,435],[699,420],[836,420],[836,436],[692,436],[657,447],[634,473],[610,506],[583,515]],6.3,true)
 hatch([[407,527],[432,530],[445,552],[433,572],[412,570],[407,560]],6.2)
 hatch([[456,528],[480,528],[480,556],[456,573],[463,548]],5.9)
 for(const [x,y]of [[540,522],[535,564],[535,587]])gate(x,y)
 arrow(289,535,-1);arrow(560,566,-1);arrow(560,588,-1);vertical(395,548,-1)
 icon(585,302,1,40)
 line(blue,3,[816,441],[855,441],[868,450],[868,487]);line(blue,4,[862,477],[868,486],[874,477])
 line(red,3,[849,490],[849,468],[840,456],[814,456]);line(red,3,[824,450],[814,456],[824,462])
 word('入口',836,505,19,39,red);word('出口',877,505,19,39,blue)
 box(725,524,294,87,white);word('【凡例】',743,534,10,35)
 for(const [x,y,n,t] of [[745,551,1,'団体バス用乗降場'],[745,574,0,'自家用車用乗降場'],[745,597,2,'自転車駐車場'],[878,551,4,'カームダウンスペース'],[878,574,3,'トイレ']]){
  icon(x,y,n,20);word(t,x+16,y,12,120,ink,'left')
 }
 // 下端の掲示。各行の強調色は現地と同じ位置に分ける。
 dot(51,640,11,ink);dot(51,671,11,ink)
 word('お帰りの際に備えて、駐車位置をご確認ください。',74,640,24,562,ink,'left')
 word('駐車場の利用時間は',74,671,24,231,ink,'left');word('8時～23時00分',306,671,24,195,red,'left')
 word('です。',503,671,24,72,ink,'left')
 for(const y of [701,724,748,770])dot(54,y,2.5,ink)
 word('駐車場内での',73,701,20,125,ink,'left')
 word('盗難・事故等',199,701,20,116,red,'left')
 word('につきましては、一切の責任を負いません。ご了承ください。',316,701,20,553,ink,'left')
 word('無予約駐車・不正駐車',73,724,20,199,red,'left')
 word('を発見した際は、利用料金のほか損害金を請求することがあります。',273,724,20,615,ink,'left')
 word('アイドリングや騒音等、近隣の迷惑になる行為はおやめください。',73,748,20,595,ink,'left')
 word('ゴミは各自でお持ち帰りください。',73,770,20,333,ink,'left')
}
