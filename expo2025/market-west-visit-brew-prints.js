// 隣棟2階の版面。2025年夏の写真で読めた文言・配色・並びだけを描き直す。写真は貼らない。
// 読めない本文は行の位置だけを薄い線で示す。掲示の人物は顔を描かず、色と輪郭にとどめる。
import {rnd,box,round,oval,path,text,lines} from './market-west-visit-prints.js'
const NAVY='#28357f',CREAM='#f5e9c8',GOLD='#e9a520',SCRIPT='"Snell Roundhand","Brush Script MT","Segoe Script",cursive',LATIN='"Arial","Helvetica Neue",sans-serif',SERIF='"Times New Roman",Georgia,serif'
const grade=(g,x0,y0,x1,y1,...c)=>{const q=g.createLinearGradient(x0,y0,x1,y1);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));return q}
// 丸いロゴ札。輪・帯・中央の店名。紋章は形を読めないため、位置だけを示す。
function logo(g,x,y,r,rim='#c9ccd0'){
  oval(g,x,y,r,r,rim);oval(g,x,y,r*.93,r*.93,CREAM);g.strokeStyle=NAVY;g.lineWidth=r*.17;g.lineCap='butt'
  for(const [a,b] of [[Math.PI*1.14,Math.PI*1.86],[Math.PI*.16,Math.PI*.84]]){g.beginPath();g.arc(x,y,r*.76,a,b);g.stroke()}
  round(g,x-r*.2,y-r*.56,r*.4,r*.3,r*.06,'#b08a3a');oval(g,x,y+r*.44,r*.24,r*.12,'#c79a35')
  text(g,'Weihenstephan',x,y+r*.02,r*.34,'#1c2350',{font:SERIF,max:r*1.62});box(g,x-r*.8,y+r*.21,r*1.6,r*.025,'#b08a3a')
}
// 白い泡の麦酒のグラス。
function glass(g,x,y,h,c=GOLD){
  const w=h*.19;path(g,`M${x-w} ${y}C${x-w*1.25} ${y+h*.3} ${x-w*.62} ${y+h*.55} ${x-w*.62} ${y+h*.9}L${x+w*.62} ${y+h*.9}C${x+w*.62} ${y+h*.55} ${x+w*1.25} ${y+h*.3} ${x+w} ${y}Z`,grade(g,x-w,0,x+w,0,'#f7c64a',c,'#c97a14'))
  round(g,x-w*1.04,y-h*.08,w*2.08,h*.17,h*.05,'#fffaf0');round(g,x-w*.8,y+h*.88,w*1.6,h*.09,h*.03,'#e9ddc4');box(g,x-w*.62,y+h*.16,w*.2,h*.56,'#fff6')
}
// 街並みの淡い線画。塔・切妻の屋根・樹木。
function town(g,w,y,h,c,seed,n){
  for(let i=0;i<n;i++){const x=w*i/n+rnd(i+seed)*w/n*.6,b=w/n*(.6+.7*rnd(i*3+seed)),q=h*(.3+.45*rnd(i*7+seed)),roof=q*(.25+.4*rnd(i*5+seed));g.globalAlpha=.35+.4*rnd(i*11+seed)
    path(g,`M${x} ${y}V${y-q}L${x+b/2} ${y-q-roof}L${x+b} ${y-q}V${y}Z`,c)
    if(i%6===2)path(g,`M${x+b*.3} ${y}V${y-h*.98}L${x+b*.45} ${y-h*1.3}L${x+b*.6} ${y-h*.98}V${y}Z`,c)
    for(let j=0;j<3;j++)box(g,x+b*(.18+.26*j),y-q*.66,b*.1,q*.2,'#ffffff66');if(i%3===0)oval(g,x+b,y-h*.1,b*.4,h*.2,c)}
  g.globalAlpha=1
}
const food=(g,x,y,k)=>{oval(g,x,y,92,40,'#f5f2ec');for(let i=0;i<20;i++){const a=x+14+rnd(i+k)*66,b=y-14+rnd(i*3+k)*24;path(g,`M${a} ${b}l${20-rnd(i)*8} ${-10+rnd(i*5)*18}`,['#eab54a','#dc9c35','#f2c867'][i%3],6)}
  if(k===1){oval(g,x-34,y-14,44,26,'#a8501e');oval(g,x-44,y-22,24,14,'#c9742c');oval(g,x-8,y-8,20,13,'#8f3f18')}else for(let i=0;i<3;i++){path(g,`M${x-76} ${y-14+i*13}q34 -14 66 0`,k?'#a33d1d':'#8b4424',13);path(g,`M${x-66} ${y-18+i*13}q24 -8 46 0`,'#c4683a',3)}
  oval(g,x-6,y+22,19,9,'#b8201c');for(let i=0;i<3;i++)oval(g,x-60+i*15,y+22,9,6,'#5f8a2c')}
export function brewPrints(p){
  const A={sign:{},monitors:[],boards:[]}
  // 窓の上段に一枚ずつ入る看板の文字。
  for(const c of '世界最古のビール醸造所')A.sign[c]=p.sheet(116,70,(g,w,h)=>{box(g,0,0,w,h,grade(g,0,0,w,h,'#3a48a6','#2a3688'));text(g,c,w/2,h/2+2,54,'#e9e2ea',{w:600});for(const x of [6,w-6])for(const y of [6,h-6])oval(g,x,y,1.8,1.8,'#141a44')})
  // 壁画。左が北の端になる向きで描く（店内から西の壁を見る）。
  A.blue=p.sheet(1500,280,(g,w,h)=>{
    box(g,0,0,w,h,grade(g,0,0,0,h,'#1f7fd0','#2e93dd','#2a86cf'));for(let i=0;i<60;i++){g.globalAlpha=.10;oval(g,rnd(i)*w,rnd(i*3)*h*.7,60+rnd(i*5)*120,8+rnd(i*7)*18,'#cfe9fb')}g.globalAlpha=1
    town(g,w,h*.80,h*.34,'#8cc4ec',3,58);box(g,0,h*.8,w,h*.2,'#2577be');for(let i=0;i<150;i++){g.globalAlpha=.3;oval(g,rnd(i+9)*w,h*(.8+.18*rnd(i*3)),12+rnd(i)*20,4+rnd(i*5)*6,i%2?'#5aa7dd':'#1f68aa')}g.globalAlpha=1
    // 中央やや南から北へ、淡い筆記体の店名。壁の寸法へ合わせて横幅を決める。
    g.save();g.translate(w*.54,h*.40);g.rotate(-.035);text(g,'Weihenstephan',0,0,150,'#f4ecd2',{font:SCRIPT,max:w*.42});g.restore()
  })
  A.stage=p.sheet(1080,216,(g,w,h)=>{
    box(g,0,0,w,h,grade(g,0,0,0,h,'#f1d9c9','#ecd9dc','#d9e1ea','#efe9e6'));for(let i=0;i<70;i++){g.globalAlpha=.13;oval(g,rnd(i)*w,rnd(i*3)*h*.8,40+rnd(i*5)*110,14+rnd(i*7)*34,['#f0a98c','#e9c0a4','#a8cbe0','#d6a9c4'][i%4])}g.globalAlpha=1
    town(g,w,h*.86,h*.32,'#9a7fc4',21,54);for(let i=0;i<120;i++){g.globalAlpha=.22;oval(g,rnd(i+40)*w,h*(.80+.17*rnd(i*3)),9+rnd(i)*24,4+rnd(i*5)*9,['#8c74bd','#b49ad4','#c6b7e0'][i%3])}g.globalAlpha=1
  })
  A.logo=p.sheet(200,200,g=>logo(g,100,100,98));A.gold=p.sheet(130,260,(g,w,h)=>{g.shadowColor='#ffd34a';g.shadowBlur=16;glass(g,w/2,34,h-60,'#ffd21e')})
  // 正面の橙の掲示。文面は店の窓の写真による。
  A.what=p.sheet(300,430,(g,w,h)=>{box(g,0,0,w,h,'#d9641c');box(g,8,8,w-16,h-16,'#c9500f');text(g,'...but an experience.',w/2,36,22,'#ffe08a',{font:LATIN});text(g,'オクトーバーフェストとは？',w/2,74,20,'#ffe9a8',{max:w-30})
    ;['オクトーバーフェストは、ドイツで','開催される世界最大のビール祭り。','伝統とにぎわい、そして美味しさを','祝うイベントです。','Weihenstephan Oktoberfestでは、','大阪・関西万博2025でその雰囲気を','そのまま再現！ 本場のビール、','ローストチキン、ドイツソーセージで、','乾杯を楽しんでください。','ビールはただの飲み物ではなく、','みんなで楽しむ“体験”なのです。'].forEach((s,i)=>text(g,s,w/2,108+i*20,14,'#fff1c4',{w:600,max:w-34}))
    path(g,`M44 ${h-58}h176v-18l42 32l-42 32v-18h-176Z`,'#d3261d');for(const x of [70,130,190])glass(g,x,h-104,34)})
  A.fest=p.sheet(210,300,(g,w,h)=>{box(g,0,0,w,h,grade(g,0,0,0,h,'#7d2b12','#d9641c','#8a3513'));path(g,`M52 84C60 34 150 34 158 84L170 200H40Z`,'#c98a3a');oval(g,w/2,92,30,36,'#e0a877');box(g,56,132,98,64,'#f1e5d2');box(g,56,196,98,30,'#a5321c');for(const x of [38,w-38])glass(g,x,128,74);lines(g,60,146,90,4,12,'#7d2b12');path(g,`M40 ${h-40}h100v-12l34 24l-34 24v-12h-100Z`,'#e02a1f')})
  A.red=p.sheet(180,260,(g,w,h)=>{box(g,0,0,w,h,grade(g,0,0,0,h,'#c1291c','#e2561f'));box(g,16,14,w-32,34,'#8f1a14');lines(g,26,24,w-52,2,11,'#ffe1a0',4);glass(g,w/2,72,150);lines(g,26,h-26,w-52,2,9,'#ffe1a0',3)})
  A.aqua=p.sheet(180,260,(g,w,h)=>{box(g,0,0,w,h,grade(g,0,0,0,h,'#29a6b4','#7fd0cf'));lines(g,20,20,w-40,3,14,'#eefcfb',6);round(g,34,84,w-68,96,10,'#f4fbf6');glass(g,w/2,92,78);lines(g,20,h-56,w-40,4,11,'#0f5964',3)})
  A.door=p.sheet(130,210,(g,w,h)=>{box(g,0,0,w,h,'#2f55b4');lines(g,16,20,w-32,2,14,'#eef3ff',6);round(g,24,60,w-48,84,8,'#e7f0fb');glass(g,w/2,66,70);lines(g,16,h-46,w-32,4,9,'#cfdcf7',3)})
  A.feather=p.sheet(130,460,(g,w,h)=>{path(g,`M8 ${h}V60Q14 4 92 2Q126 24 122 90V${h}Z`,grade(g,0,0,0,h,'#2b57c4','#1d3f9d'));round(g,42,44,52,34,5,'#c79a35');text(g,'Weihenstephan',66,98,19,'#fff',{font:SERIF,max:98});glass(g,66,152,228);text(g,'Oktoberfest',66,h-38,18,'#ffe08a',{font:SERIF,max:98})})
  // 注文台の上のモニター。
  A.monitors.push(p.sheet(512,288,(g,w,h)=>{box(g,0,0,w,h,'#fdfcf8');['#17161a','#b9242b','#e2a92a'].forEach((c,i)=>box(g,0,i*8,w,8,c));text(g,'SET MENU',w/2,46,30,'#1d1c22',{font:LATIN,w:900})
    ;[['Sausage Plate','ソーセージプレート','Grilled German sausages with','cheese, fries, and ketchup','¥2980'],['Roasted Half Chicken Plate','ローストチキンプレート(ハーフ)','Juicy half chicken with golden','fries, pickles, and tangy sauce.','¥2780'],['Currywurst Plate','カリーヴルストプレート','Classic German currywurst in','spicy tomato sauce with fries.','¥2880']].forEach((r,i)=>{const x=w*(i+.5)/3;g.save();g.translate(x,116);g.scale(.76,.76);food(g,0,0,i);g.restore();text(g,r[0],x,172,13,'#1d1c22',{font:LATIN,max:158});text(g,r[1],x,190,12,'#1d1c22',{max:158});text(g,r[2],x,209,9.5,'#55525c',{font:LATIN,w:400,max:156});text(g,r[3],x,221,9.5,'#55525c',{font:LATIN,w:400,max:156});text(g,r[4],x,250,24,'#b9242b',{font:LATIN,w:900})})}))
  A.monitors.push(p.sheet(512,288,(g,w,h)=>{box(g,0,0,w,h,grade(g,0,0,w,h,'#27408f','#3f6cc0'));text(g,'世界最古ビール醸造所',28,34,27,'#fff',{a:'left'});text(g,"The world's oldest brewery.",28,64,16,'#ffe08a',{a:'left',font:LATIN});text(g,'Weihenstephan',28,98,30,'#fff',{a:'left',font:SERIF})
    ;["Brewed at the world's oldest brewery with over 1,300 years",'of tradition, this renowned wheat beer delivers a rich aroma','of yeast and a smooth, classic German taste.'].forEach((s,i)=>text(g,s,28,128+i*15,11,'#e7eeff',{a:'left',font:LATIN,w:400,max:330}))
    ;['酵母の芳醇な香りが広がる話題の白ビール。','1300年以上の歴史を誇る現存する世界最古の','醸造所で造られた伝統的なドイツの味'].forEach((s,i)=>text(g,s,28,180+i*16,12,'#fff',{a:'left',w:600,max:330}))
    ;['¥1680','¥2480','¥4680','¥13980'].forEach((s,i)=>{glass(g,392+i*30,60+(3-i)*14,96+i*14);text(g,s,68+i*108,256,22,'#ffe08a',{font:LATIN,w:900})})}))
  // 冷蔵庫の上の淡黄の板と、扉の上の色札。
  for(const [s,c] of [['NINJA RED ALE','#d8587c'],['NINJA WHITE','#4fb0c4'],['NINJA LEMON','#f2c40c'],['ORGANIC','#3f9a4c'],['BLOOM IPA','#8a5cb0']]){A.boards.push([p.sheet(210,130,(g,w,h)=>{box(g,0,0,w,h,'#f7e6a6');text(g,s,w/2,24,19,'#7a5a2a',{font:LATIN,max:w-20});round(g,24,48,58,58,6,c+'aa');glass(g,64,50,56);lines(g,106,56,86,3,11,'#a88a52',2.4);lines(g,120,104,66,1,8,'#7a5a2a',6)}),
    p.sheet(140,50,(g,w,h)=>{box(g,0,0,w,h,c);oval(g,24,25,14,14,'#ffffff66');text(g,s,88,26,15,'#fffdf4',{font:LATIN,max:90})})])}
  return A
}
// ピザ店。緑の壁の戦士と円形闘技場、標語の板、赤い壁、注文台の文字、窓の上の文字。
export function pizzaPrints(p){
  const A={band:{}}
  A.green=p.sheet(980,270,(g,w,h)=>{
    box(g,0,0,w,h,grade(g,0,0,0,h,'#1ea84a','#27b552'));box(g,w*.05,h*.16,w*.72,h*.84,grade(g,0,0,0,h,'#bfe0ee','#f3e3c4','#e2c08e'))
    arena(g,w*.40,h*.92,w*.34,h*.52,'#d9b27a','#a97a45')
    // 兜と胴鎧の戦士。顔は描かない。
    const x=w*.19,y=h*.40;path(g,`M${x-92} ${h}C${x-96} ${y+58} ${x-40} ${y+40} ${x} ${y+38}C${x+44} ${y+40} ${x+98} ${y+58} ${x+92} ${h}Z`,'#5f5a58');for(let i=0;i<5;i++)path(g,`M${x-84+i*3} ${y+66+i*17}Q${x} ${y+88+i*17} ${x+84-i*3} ${y+66+i*17}`,'#8d8783',6)
    path(g,`M${x-30} ${y+44}V${y-6}h60v50Z`,'#a96a43');path(g,`M${x-40} ${y+22}V${y-20}Q${x-36} ${y-62} ${x} ${y-64}Q${x+36} ${y-62} ${x+40} ${y-20}V${y+22}h-14V${y-8}h-52v30Z`,'#8f8984');path(g,`M${x-12} ${y-62}C${x-10} ${y-108} ${x+62} ${y-96} ${x+64} ${y-30}Q${x+34} ${y-64} ${x-12} ${y-62}Z`,'#b3211d')
  })
  A.slogan=p.sheet(150,400,(g,w,h)=>{box(g,0,0,w,h,'#1ea84a');[['KEEP',34],['YOUR',26],['FRIENDS',28],['CLOSE',32],['AND YOUR',22],['PIZZA',44],['CLOSER',32]].reduce((y,[s,z])=>{text(g,s,w/2,y+z/2,z,s==='PIZZA'?'#d8261c':'#fff',{font:LATIN,w:900,max:w-20});return y+z+16},30)})
  A.red=p.sheet(620,220,(g,w,h)=>{box(g,0,0,w,h,'#d32a22');box(g,w*.30,h*.18,w*.70,h*.82,grade(g,0,0,0,h,'#e9c79d','#d99a5c'));arena(g,w*.62,h*.95,w*.30,h*.56,'#e2bc84','#a56a36')})
  A.imo=p.sheet(300,96,(g,w,h)=>{g.save();g.translate(w/2,h/2);g.rotate(-.05);text(g,'imo!',0,2,84,'#d3261d',{font:SCRIPT,w:900,max:w-10});g.restore()})
  A.screen=[0,1,2].map(k=>p.sheet(200,116,(g,w,h)=>{box(g,0,0,w,h,'#fbfdff');box(g,0,0,w,12,'#1ea84a');if(k<2)for(let i=0;i<3;i++){const x=36+i*64,y=48;oval(g,x,y,25,21,'#c98a3e');oval(g,x,y,21,17,'#e8b04a');for(let j=0;j<9;j++)oval(g,x+Math.cos(j*2.4)*4*Math.sqrt(j*2),y+Math.sin(j*2.4)*3.4*Math.sqrt(j*2),3.2,2.6,['#b8291c','#4b8a34','#fff3d2'][(j+k+i)%3]);lines(g,x-24,82,48,2,9,'#666',2.4)}else{lines(g,16,26,96,6,13,'#666',3);round(g,130,40,54,54,5,'#1d7f3c')}})
  )
  for(const c of 'SLICEPZATI')if(!A.band[c])A.band[c]=[['#22603f','#f7f1e2'],['#8d2230','#f7f1e2']].map(([b,f])=>p.sheet(66,44,(g,w,h)=>{box(g,0,0,w,h,b);text(g,c,w/2,h/2+1,34,f,{font:LATIN,w:900})}))
  return A
}
function arena(g,x,y,w,h,c,d){
  path(g,`M${x-w} ${y}V${y-h*.7}Q${x-w*.4} ${y-h*1.12} ${x+w*.3} ${y-h}L${x+w} ${y-h*.55}V${y}Z`,c)
  for(let r=0;r<3;r++)for(let i=0;i<13;i++){const u=-.93+i*.145,q=h*(.7+.24*Math.cos(u*1.1));if(u>.55&&r===2)continue;round(g,x+w*u,y-q*(r+1)/3.2,w*.075,q*.19,w*.03,d)}
}
