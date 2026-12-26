// 隣棟2階の版面。2025年夏の写真で読めた文言・配色・並びだけを描き直す。写真は貼らない。
// 読めない本文は行の位置だけを薄い線で示す。掲示の人物は顔を描かず、色と輪郭にとどめる。
import {rnd,box,round,oval,path,text,lines,dish} from './market-west-visit-prints.js'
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
  // 奥の壁の苔色の面と、青と白の菱形の帯。写真の色むらだけを写し、絵柄は作らない。
  A.moss=p.sheet(470,104,(g,w,h)=>{box(g,0,0,w,h,'#7f8638');for(let i=0;i<340;i++){g.globalAlpha=.26;oval(g,rnd(i)*w,rnd(i*3+5)*h,5+rnd(i*5)*17,3+rnd(i*7)*9,['#4f6b2c','#a08a2e','#8f5a24','#3f7a52','#b7a44a'][i%5],rnd(i*11)*3)}g.globalAlpha=1})
  A.lozenge=p.sheet(26,208,(g,w,h)=>{box(g,0,0,w,h,'#f2f4f2');for(let i=0;i<7;i++){const y=(i+.5)*h/7;path(g,`M${w/2} ${y-14}L${w-1} ${y}L${w/2} ${y+14}L1 ${y}Z`,'#3f9ad8')}})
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
  // 注文台の上のモニター。配置と配色は2025年8月22日の写真2枚に合わせる。
  A.monitors.push(p.sheet(512,288,g=>{const w=512,h=342;g.scale(1,288/342);box(g,0,0,w,h,grade(g,0,0,0,h,'#9fb8d4','#b9cbdf','#a9c0d8'))
    // 中央上の三色の旗と黄色い題字。
    path(g,'M130 14Q220 24 310 17V116Q220 108 130 120Z','#17161a');path(g,'M130 48Q220 56 310 50V84Q220 78 130 84Z','#c3202a');path(g,'M130 84Q220 78 310 84V116Q220 108 130 120Z','#f0c81c');text(g,'SET MENU',220,36,29,'#fff04a',{font:LATIN,w:900,max:150,line:4,edge:'#4a4310'})
    // 白い台と、三枚の皿。
    for(const [x,y,q] of [[14,186,124],[112,206,236],[352,184,140]]){path(g,`M${x} ${y}h${q}l10 26h${-q-14}z`,'#dfe8f2');box(g,x-3,y+26,q+14,18,'#c6d4e4')}
    ;[[76,158,.66,0],[224,176,1.0,1],[410,160,.78,2]].forEach(([x,y,k,i])=>{g.save();g.translate(x,y);g.scale(k,k);food(g,0,0,i);g.restore()})
    ;[[84,206,'Sausage Plate','ソーセージプレート',['Grilled German sausages with cheese,','fries, and ketchup'],'¥2980','#17161a'],[222,248,'Roasted Half Chicken Plate','ローストチキンプレート(ハーフ)',['Juicy half chicken with golden fries, pickles, and tangy sauce.'],'¥2780','#c3202a'],[410,212,'Currywurst Plate','カリーヴルストプレート',['Classic German currywurst','in spicy tomato sauce with fries.'],'¥2880','#e8d21c']].forEach(([x,y,a,j,e,c,col],i)=>{const o={font:LATIN,line:i===2?2.4:0,edge:'#22210c'}
      text(g,a,x,y,i===1?15:13,col,{...o,w:900,max:i===1?190:122});text(g,j,x,y+13,10.5,col,{...o,font:undefined,max:i===1?150:112});e.forEach((t,k)=>text(g,t,x,y+25+k*9,7.6,col,{...o,w:500,max:i===1?200:126}));text(g,c,x,y+31+e.length*9,14.5,col,{...o,w:900});for(let k=0;k<(i===1?3:i?1:2);k++)oval(g,x+(k-(i===1?1:i?0:.5))*19,y+48+e.length*9,7,7,col)})
  }))
  A.monitors.push(p.sheet(512,288,g=>{const w=512,h=342;g.scale(1,288/342);box(g,0,0,w,h,grade(g,0,0,w,h,'#4a86dc','#2f6fd0','#3a78d6'))
    // 左上と右下の角を斜めに横切る三色の帯。
    ;[['#17161a',0],['#c3202a',1],['#f0c81c',2]].forEach(([c,i])=>{path(g,`M0 ${46+i*20}L${66+i*28} 0h28L0 ${66+i*20}Z`,c);path(g,`M${w-112+i*30} ${h}L${w} ${h-74+i*21}V${h-53+i*21}L${w-82+i*30} ${h}Z`,c)})
    box(g,0,270,w-50,2.5,'#f4d23c');box(g,0,274,w-46,34,'#f6f9fd');box(g,0,310,w-70,2.5,'#f4d23c')
    glass(g,60,86,226,'#f3b41c');text(g,'Weihenstephan',60,150,13,'#1c2350',{font:SERIF,max:66});round(g,47,118,26,20,4,'#b08a3a');logo(g,134,268,50)
    text(g,'世界最古ビール醸造所',330,32,24,'#fff',{w:500,max:226,font:'"Hiragino Mincho ProN","Yu Mincho",serif'});text(g,"The world's oldest brewery.",330,63,22,'#fff',{font:SERIF,w:500,max:276});text(g,'Weihenstephan',334,98,40,'#1c2a78',{font:SCRIPT,w:900,max:212,line:3,edge:'#ffffffcc'})
    ;['Brewed at the world\u2019s oldest brewery with over 1,300','years of tradition, this renowned wheat beer delivers a','rich aroma of yeast and a smooth, classic German taste.'].forEach((s,i)=>text(g,s,336,128+i*15,11.5,'#fff',{font:SERIF,w:500,max:240}));['酵母の芳醇な香りが広がる話題の白ビール。','1300年以上の歴史を誇る現存する','世界最古の醸造所で造られた伝統的なドイツの味'].forEach((s,i)=>text(g,s,336,180+i*17,13,'#fff',{w:500,max:258}))
    ;['¥1680','¥2480','¥4680','¥13980'].forEach((s,i)=>{round(g,202+i*71,281,62,20,2,'#e5b52c');text(g,s,228+i*71,292,15,'#b3201c',{font:SERIF,w:900,max:44});lines(g,253+i*71,286,8,3,5,'#7a5a14',1.6)})
  }))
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

// つくもうどん EXPRESS。2025年4〜5月の来場記の写真で読めた文言と値段だけを書く。屏風・壁画・卓上の絵は著作物のため描かない。
export function udonPrints(p){
  const A={},RED='#c5202c',BRUSH='"HGGyoshotai","YuKyokasho","Klee","Hiragino Mincho ProN","Yu Mincho",serif'
  const bowl=(g,x,y,r,k)=>{dish(g,x,y,r,['#e6c06a','#e9d9a8','#f0dca8','#d9a04a','#efe6cf','#7b4a2c','#dfb45a','#e9d2a0'][k%8],k*3+1,['#2f4a86','#e9edf2','#4fb3b0','#26366e','#e4e9ee','#2b2b30','#4fb3b0','#2f4a86'][k%8])
    if(k%4<2)for(let i=0;i<3;i++)path(g,`M${x-r*.3+i*r*.25} ${y+r*.2}l${r*.18} ${-r*.95}`,'#e8a53a',r*.17)}
  const head=(g,w,z)=>[...'つくもうどん'].forEach((c,i)=>{const k=(w-16)/6;box(g,8+i*k,8,k-3,z,RED);text(g,c,8+(i+.5)*k-1.5,9+z/2,z*.72,'#fff',{w:900})})
  A.menu=p.sheet(193,361,g=>{const w=230,h=430;g.scale(.84,.84);box(g,0,0,w,h,'#fbf8f0');head(g,w,40);round(g,10,56,92,66,3,'#dce8f7');bowl(g,56,84,32,0);for(let i=0;i<3;i++){bowl(g,126+i*36,82,16,i+1);lines(g,112+i*36,104,28,2,7,'#6b6259',2)}lines(g,16,113,80,1,6,RED,3)
    for(let j=0;j<2;j++){round(g,64,128+j*62,w-128,9,4,j?'#c5202c':'#2f55b0');for(let i=0;i<6;i++){bowl(g,26+i*36,154+j*62,14,i+j*3);lines(g,13+i*36,172+j*62,26,2,6,'#6b6259',2)}}
    text(g,'いなりセット',12,268,17,'#26211e',{a:'left',w:900});text(g,'+350円',118,268,21,RED,{a:'left',w:900});oval(g,206,268,14,10,'#8f2a22');oval(g,206,265,10,6,'#d9923c');box(g,10,284,w-20,2,RED)
    for(let i=0;i<2;i++){round(g,16+i*108,294,88,9,4,'#e08a2a');lines(g,14+i*108,312,92,i?3:8,10,'#7a7168',2)}round(g,122,346,98,30,3,RED);text(g,'平日のみ 170円',171,361,12,'#fff',{w:900,max:92});for(const x of [70,176])bowl(g,x,402,14,x);})
  // 注文台の上の斜めの品書き3枚。
  A.boards=[0,1,2].map(k=>p.sheet(232,250,(g,w,h)=>{box(g,0,0,w,h,'#fdf9ee');box(g,0,0,w,5,'#e9a93a')
    if(!k){[['大えび','かき氷うどん','1,650円'],['人気!!','鬼おろしえび天うどん','1,480円'],['いちおし','明太クリームうどん','1,680円']].forEach(([a,b,c],i)=>{const x=40+i*76;if(!i)round(g,4,14,72,186,3,'#d9e7f8');if(i===2)oval(g,x,36,22,17,RED);else path(g,`M${x-24} 36q4 -18 26 -17t20 18q-6 17 -26 15t-18 -14`,RED,2.4);text(g,a,x,36,13,i===2?'#fff':'#1d1a1a',{font:BRUSH,max:38});bowl(g,x,92,31,i);text(g,b,x,146,12,'#26211e',{font:BRUSH,max:70});lines(g,x-26,158,52,1,6,'#8a8178',2);text(g,c,x,180,16,'#26211e',{w:800,max:66})})
      round(g,6,208,w-12,34,2,'#fff4e2');text(g,'いなりセット',12,225,13,'#26211e',{a:'left',font:BRUSH});text(g,'+350円',88,225,16,RED,{a:'left',w:900});box(g,150,210,72,30,RED);text(g,'平日のみ 170円',186,225,11,'#fff',{w:800,max:68})}
    else if(k===1)for(let j=0;j<2;j++){round(g,86,14+j*102,60,13,6,j?'#2f55b0':RED);const n=4+j;for(let i=0;i<n;i++){const x=(i+.5)*(w-12)/n+6;bowl(g,x,54+j*102,20-j*2,i+j*2+1);lines(g,x-18,78+j*102,36,2,8,'#6b6259',2);box(g,x-14,96+j*102,28,5,'#e08a2a')}}
    else{for(let i=0;i<3;i++){bowl(g,28+i*46,50,19,i+4);lines(g,12+i*46,74,34,2,8,'#6b6259',2)}g.strokeStyle=RED;g.lineWidth=2;g.strokeRect(146,16,80,76);bowl(g,170,54,22,0);bowl(g,206,54,15,3);for(const [x,c] of [[40,'#e08a2a'],[150,'#e08a2a']])round(g,x,104,56,12,6,c);lines(g,12,126,100,9,12,'#6b6259',2.2);lines(g,128,126,92,4,13,'#6b6259',2.2);round(g,126,184,96,32,6,RED);text(g,'平日のみ 170円',174,200,13,'#fff',{w:900,max:88})}
    if(k===1){round(g,6,212,w-12,30,2,'#fff4e2');text(g,'いなりセット',12,227,13,'#26211e',{a:'left',font:BRUSH});text(g,'+350円',88,227,16,RED,{a:'left',w:900});box(g,150,214,72,26,RED);text(g,'平日のみ 170円',186,227,11,'#fff',{w:800,max:68})}}))
  A.till=p.sheet(60,84,(g,w,h)=>{box(g,0,0,w,h,'#fdfdfb');text(g,'レジ',w/2,20,20,'#2a2a2e',{w:800});lines(g,10,38,w-20,4,10,'#6a6a70',2.4)})
  // 冷蔵庫の上の横長の品書き。
  A.fridge=p.sheet(1010,184,(g,w,h)=>{box(g,0,0,w,h,'#fbf8f1');[['まるで富士山','','1,650円'],['大海老','ぷりぷり','1,480円'],['ピリ辛明太','とろ〜り温玉','1,680円'],['とり天','生姜漬け込み','1,480円'],['ふわとろ','','1,280円'],['甘辛牛肉','温玉とろける','1,680円'],['とり天','生姜漬け込み','1,480円'],['大海老','','']].forEach(([a,b,c],i)=>{const k=w/8,x=i*k,z=Math.min(19,88/a.length),v=Math.min(12,80/b.length);g.strokeStyle=RED;g.lineWidth=2;g.strokeRect(x+4,5,k-8,130);g.strokeRect(x+7,8,k-14,124)
      ;[...a].forEach((q,j)=>text(g,q,x+k*(b?.20:.24),20+j*z,z,'#1f1b1a',{font:BRUSH}));[...b].forEach((q,j)=>text(g,q,x+k*.38,18+j*v,v,'#1f1b1a',{font:BRUSH}));bowl(g,x+k*.70,62,27,i);lines(g,x+k*.52,100,k*.36,1,6,'#6b6259',2);if(c)text(g,c,x+k*.62,119,15,'#1f1b1a',{max:k*.6})})
    text(g,'ペットボトル各種',14,161,27,'#1f1b1a',{a:'left',font:BRUSH,max:218});text(g,'200円',240,160,40,RED,{a:'left',w:900,max:124});box(g,400,141,w-406,38,RED);text(g,'平日のみ',414,161,28,'#fff',{a:'left',w:900});lines(g,560,152,380,2,14,'#ffe3dc',4)})
  A.logo=p.sheet(260,260,g=>{
    g.scale(260/300,260/300)
    const K='#1b1a1c';g.strokeStyle=K;for(const [r,w] of [[141,16],[92,13]]){g.lineWidth=w;g.beginPath();g.arc(150,150,r,0,Math.PI*2);g.stroke()}
    path(g,'M62 172Q104 146 122 104l14 -5l10 6l12 -6l14 5Q194 146 238 172l-9 18Q150 160 71 190Z',K);for(const [a,b] of [[128,96],[143,122],[158,170],[171,206]])path(g,`M${a} 118Q${(a+b)/2} 142 ${b} 166`,'#a08a74',5)
    for(const v of [0,7])path(g,`M136 ${112-v}L232 ${84-v}`,K,4);for(let i=0;i<4;i++)path(g,`M${70+i*8} ${194+i*13}q20 -9 40 0t40 0t40 0t${40-i*16} 0`,K,5)
    const ring=(s,a,d)=>[...s].forEach((c,i)=>{g.save();g.translate(150,150);g.rotate(a+(i-(s.length-1)/2)*d);text(g,c,0,-116,30,K,{font:LATIN,w:900});g.restore()});ring('TSUKUMO UDON',0,.178);ring('JAPANESE SOUL FOOD',Math.PI,.158)
  })
  A.lintel=['つくも','うどん','EXPRESS'].map(s=>p.sheet(168,84,(g,w,h)=>{box(g,0,0,w,h,'#d5283a');text(g,s,w/2,h/2+2,s.length>3?32:46,'#fff',{w:800,max:w-18})}))
  // 階段の下の窓に並ぶ6枚。具と焼き色は既存の正面の絵と同じ色を使う。
  A.slices=[0,1,2,3,4,5].map(k=>p.sheet(100,122,(g,w,h)=>{box(g,0,0,w,h,['#d7cfc1','#b8ad9c','#dfd3bf','#d6cbb5','#b5a495'][k%5]);box(g,0,0,w,8,k%3?'#665245':'#9c2331');const x=w/2,y=h*.54;oval(g,x,y+4,46,38,'#7b4934');oval(g,x,y,45,37,'#d69b52');oval(g,x,y,39,31,['#aa4530','#e3bc79','#c48b47','#d6893c','#c25632','#d7ac71'][k]);for(let i=0;i<22;i++){const a=i*2.39+k,q=7.4*Math.sqrt(i);oval(g,x+Math.cos(a)*q,y+Math.sin(a)*q*.8,3+i%4,3+k%3,['#993c20','#f3cf88','#627139','#a45e32','#f8d79d'][(i*(k+1)+k)%5],a)}}))
  A.notice=p.sheet(100,70,(g,w,h)=>{box(g,0,0,w,h,'#fdfdfb');lines(g,12,12,w-24,5,10,'#5a5a60',2.6)})
  // 受け渡し口の木の札。文字は読み切れないため、行の位置だけ。
  A.pass=p.sheet(150,58,(g,w,h)=>{box(g,0,0,w,h,'#c49a5e');for(let i=0;i<6;i++)box(g,34+i*13,12,9,15,'#3a2a1c');lines(g,14,40,w-28,1,6,'#6b4a2a',4)})
  A.view=[0,1,2,3,4].map(k=>p.sheet(66,54,(g,w,h)=>{box(g,0,0,w,h,'#7d5a34');box(g,5,5,w-10,h-10,['#b9c7cf','#8fae6a','#c9a45a','#a9b7c4','#c99a4a'][k]);box(g,5,h*.55,w-10,h*.45-5,['#7f8a70','#4f7238','#8f6a34','#5f6a5a','#7a5a34'][k])}))
  A.floral=p.sheet(150,54,(g,w,h)=>{box(g,0,0,w,h,'#1f3a26');for(let i=0;i<260;i++)oval(g,rnd(i)*w,rnd(i*3)*h,2+4*rnd(i*5),2+3*rnd(i*7),['#d9402c','#e8842c','#3f8a3a','#c5202c','#2f6a34','#e8c23a'][i%6],i)})
  return A
}
