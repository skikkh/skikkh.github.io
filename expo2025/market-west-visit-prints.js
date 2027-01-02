// 西市場の版面。会期中の写真で読めた文言・配色・並びだけを描き直す。写真は貼らない。
// 読めない本文は行の位置を薄い線で示し、料理や商品は形と色だけを描く。掲示の人物は顔を描かず、色と輪郭にとどめる。
const FONT='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
const rnd=i=>((Math.imul(i+1,2654435761)>>>0)%10007)/10007
const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
const round=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
const oval=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);g.fill()}
const path=(g,d,c,w=0)=>{const p=new Path2D(d);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
function text(g,s,x,y,size,c,{a='center',w=700,max,font=FONT,line=0,edge}={}){
  g.font=w+' '+size+'px '+font;g.textAlign=a;g.textBaseline='middle';if(line){g.lineJoin='round';g.lineWidth=line;g.strokeStyle=edge;g.strokeText(s,x,y,max)}
  g.fillStyle=c;g.fillText(s,x,y,max)
}
const lines=(g,x,y,w,n,step,c,h=1.6)=>{/* 読めない行。文字に見せかけないため描かない（未確認） */}
const outline=[[-17,14.7],[-16,20],[-13,27.5],[-9.5,30],[-6,35.8],[0,36],[10,37.3],[11,33.5],[15,32.3],[20,30.5],[23,32.5],[29,31],[34,31],[32.5,29.5],[35.5,24],[37.5,19],[43,12],[44.5,10.5],[51,11.8],[48,5],[41.5,-2],[39,-7],[40.5,-15],[35,-20],[35.5,-24],[32.7,-27],[30,-31.5],[25.5,-34],[18.5,-34.2],[15,-27],[12,-18],[13.5,-11],[9,-2],[9.5,4],[4,6.4],[-4,5.2],[-8,4.5],[-13,8.5]]
const land=(g,x,y,h,c)=>{g.fillStyle=c;g.beginPath();outline.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](x+(a+17)/71.5*h,y+(37.3-b)/71.5*h));g.closePath();g.fill()}
function dish(g,x,y,r,main,seed,rim='#f4efe6'){
  oval(g,x,y+r*.08,r,r*.86,'#0002');oval(g,x,y,r,r*.82,rim);oval(g,x,y,r*.82,r*.64,main)
  for(let i=0;i<22;i++){const a=i*2.4+seed,q=r*.66*Math.sqrt((i+.4)/22);oval(g,x+Math.cos(a)*q,y+Math.sin(a)*q*.76,r*(.07+.07*rnd(i+seed)),r*(.05+.05*rnd(i*3+seed)),['#b8401f','#e2b04a','#4f7d34','#f0dcae','#7b3418','#d9772c','#8fae4a'][(i*5+seed)%7],a)}
}
// ネオン管。光のにじみと白い芯。
function tube(g,s,x,y,size,width,w=900){
  g.save();g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.font=w+' '+size+'px "Arial Black","Hiragino Sans",sans-serif'
  const k=width/g.measureText(s).width;g.translate(x,y);g.scale(k,1)
  for(const [l,b,c] of [[size*.15,size*.18,'rgba(120,200,245,.16)'],[size*.075,size*.1,'rgba(160,222,255,.55)'],[size*.04,0,'#f6fcff']]){g.shadowColor='rgba(150,215,255,.8)';g.shadowBlur=b;g.lineWidth=l;g.strokeStyle=c;g.strokeText(s,0,0)}
  g.restore()
}
function mural(g,w,h){
  const pal=['#d43c27','#e76a2a','#f0b22e','#b3232b','#e8502c','#c93a64','#8b2f6b','#e98f2d','#9aa0a5','#f3dfb0']
  box(g,0,0,w,h,'#cf4a2a')
  for(let i=0;i<240;i++){const x=rnd(i)*w,l=4+rnd(i*3)*18,y=-20+rnd(i*5)*h*.7,q=h*(.25+.8*rnd(i*7)),c=pal[Math.floor(rnd(i*11)*pal.length)];const G=g.createLinearGradient(0,y,0,y+q);G.addColorStop(0,c);G.addColorStop(.75,c);G.addColorStop(1,c+'00');g.globalAlpha=.5+.45*rnd(i*13);g.fillStyle=G;g.fillRect(x,y,l,q)}
  g.globalAlpha=1
  // 右端の抽象画。白・桃・紫と黒い印。
  for(let i=0;i<46;i++){const x=w*.83+rnd(i+300)*w*.17;box(g,x,rnd(i*3)*h*.5,5+rnd(i)*13,h*(.2+.7*rnd(i*9)),['#f2e2cf','#e58a86','#a83a8c','#f0b22e','#d6322b','#f4c9b4'][i%6]+'d8')}
  for(let i=0;i<16;i++){const x=w*.84+rnd(i*17)*w*.15,y=h*(.05+.8*rnd(i*19));if(i%3)path(g,`M${x} ${y}l9 -3l-2 12z`,'#1c1a1f');else box(g,x,y,10,9,'#1c1a1f')}
  // 髪と青い頭巾、布、首飾り。架空の人物の壁画を大きな色面で描く。
  const X=w*.575,Y=h*.42
  for(let i=0;i<17;i++){const y=Y-96+i*15;path(g,`M${X-50} ${y}C${X-130} ${y-26} ${X-150} ${y+24} ${X-215-14*(i%4)} ${y+4*Math.sin(i)}`,i%4===2?'#2b74b8':'#17151c',11-(i%3)*2)}
  path(g,`M${X-112} ${Y+60}C${X-150} ${Y-90} ${X-96} ${Y-176} ${X+4} ${Y-172}C${X+110} ${Y-168} ${X+150} ${Y-92} ${X+128} ${Y+28}L${X+78} ${Y+126}L${X-70} ${Y+138}Z`,'#17151c')
  path(g,`M${X-78} ${Y-92}C${X-58} ${Y-168} ${X+86} ${Y-176} ${X+118} ${Y-80}C${X+158} ${Y-92} ${X+168} ${Y-28} ${X+128} ${Y+6}C${X+112} ${Y-52} ${X+66} ${Y-104} ${X-78} ${Y-92}Z`,'#2f7fbd')
  for(let i=0;i<9;i++)path(g,`M${X-62+i*20} ${Y-98-24*Math.sin(i*.45)}C${X-30+i*20} ${Y-138} ${X+20+i*14} ${Y-128} ${X+66+i*7} ${Y-60}`,['#7fc3e6','#173f6e','#1b1a22','#bfe2ee'][i%4],5)
  path(g,`M${X-62} ${Y-88}C${X-8} ${Y-114} ${X+66} ${Y-96} ${X+84} ${Y-34}C${X+94} ${Y+34} ${X+44} ${Y+104} ${X+6} ${Y+108}C${X-40} ${Y+104} ${X-86} ${Y+24} ${X-62} ${Y-88}Z`,'#6b3a24')
  path(g,`M${X-52} ${Y-70}C${X-74} ${Y+18} ${X-34} ${Y+86} ${X-4} ${Y+98}C${X-24} ${Y+30} ${X-24} ${Y-30} ${X-52} ${Y-70}Z`,'#9b5a34');path(g,`M${X+18} ${Y-20}q26 -10 48 4q-2 34 -30 40q-20 -14 -18 -44Z`,'#8a4a2c')
  for(const x of [-34,34]){path(g,`M${X+x-20} ${Y-40}q20 -13 40 0`,'#1b1216',6);oval(g,X+x,Y-20,16,8,'#f6efe4');oval(g,X+x,Y-20,7,7.5,'#1b1216')}
  path(g,`M${X-4} ${Y-20}q-12 34 -8 44q12 9 26 0`,'#4e2819',4);path(g,`M${X-32} ${Y+44}Q${X+6} ${Y+34} ${X+44} ${Y+42}Q${X+8} ${Y+88} ${X-32} ${Y+44}Z`,'#b3263b');path(g,`M${X-22} ${Y+47}Q${X+6} ${Y+42} ${X+35} ${Y+46}Q${X+8} ${Y+66} ${X-22} ${Y+47}Z`,'#fbf6ee')
  for(let i=0;i<5;i++)oval(g,X+93,Y+26+i*15,8-Math.abs(2-i)*1.5,8,['#d8cfc4','#8c8178'][i%2])
  path(g,`M${X-54} ${Y+118}L${X-196} ${Y+190}L${X-220} ${h}L${X+226} ${h}L${X+204} ${Y+180}L${X+66} ${Y+112}Z`,'#1d5e86');for(let i=0;i<34;i++)path(g,`M${X-206+rnd(i)*410} ${Y+150+rnd(i*3)*120}q22 -16 40 6`,['#e76a2a','#17151c','#7fc3e6','#c93a64','#2f8f6a'][i%5],8)
  path(g,`M${X-54} ${Y+66}Q${X-30} ${Y+136} ${X+8} ${Y+150}Q${X+50} ${Y+130} ${X+58} ${Y+66}L${X+70} ${Y+150}L${X+44} ${h}L${X-60} ${h}L${X-72} ${Y+150}Z`,'#6b3a24');path(g,`M${X-66} ${Y+92}Q${X-52} ${Y+190} ${X+8} ${Y+204}Q${X+62} ${Y+186} ${X+66} ${Y+88}L${X+118} ${Y+160}L${X+92} ${h}L${X-96} ${h}L${X-122} ${Y+176}Z`,'#f2c91f');for(let i=0;i<8;i++)path(g,`M${X-90+i*24} ${Y+176+8*(i%2)}q10 50 -4 96`,'#c99a12',4)
  // 手描きの空色の文字。
  for(const [s,x,y,l] of [['AFRICA',w*.045,h*.33,w*.32],['WE WANT',w*.03,h*.60,w*.37]]){g.save();g.font='900 '+h*.2+'px "Arial Rounded MT Bold","Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif';g.textAlign='left';g.textBaseline='middle';g.translate(x,y);g.scale(l/g.measureText(s).width,1);g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#1b2c44';g.strokeText(s,0,0);g.fillStyle='#9fd0e8';g.fillText(s,0,0);g.restore()}
}
function wax(g,w,h,k){
  box(g,0,0,w,h,['#c9932e','#e9e3d2','#4f7a3e','#d9641f'][k])
  if(k===0)for(let j=0;j<12;j++)for(let i=0;i<8;i++){const x=(i+(j%2)*.5)*w/7,y=j*h/11,a=rnd(i*13+j*7)*6.28,c=(i+j)%2?'#1f2c74':'#2aa3b8';g.save();g.translate(x,y);g.rotate(a);path(g,'M0 12C-24 8 -26 -14 -14 -17C-8 -8 -5 -8 0 -15C5 -8 8 -8 14 -17C26 -14 24 8 0 12Z',c);for(let q=-2;q<3;q++)path(g,`M0 9L${q*6} -9`,'#e8c66c',1.3);g.restore()}
  if(k===1){box(g,0,0,w,h,'#4d4a3c');for(let i=0;i<900;i++)box(g,rnd(i)*w,rnd(i*3)*h,2,2,'#8d8a70');for(let j=0;j<3;j++)for(let i=0;i<4;i++){const x=(i+.5)*w/4,y=(j+.55)*h/3;path(g,`M${x-15} ${y+34}C${x-20} ${y-52} ${x+20} ${y-52} ${x+15} ${y+34}Z`,'#23338f');for(let q=0;q<3;q++)path(g,`M${x-11+q*3} ${y+22}C${x-13+q*3} ${y-34+q*7} ${x+13-q*3} ${y-34+q*7} ${x+11-q*3} ${y+22}`,['#d87a3b','#5c79d8','#e6d6a8'][q],2.2);path(g,`M${x-15} ${y+34}l-7 15h44l-7 -15z`,'#31489f')}}
  if(k===2)for(let j=0;j<6;j++)for(let i=0;i<5;i++){const x=(i+(j%2)*.5)*w/4,y=j*h/5,c=['#7a4f9e','#c65f86','#3f58a8'][(i+j)%3];oval(g,x,y,29,29,c);for(let q=0;q<24;q++){const a=q*Math.PI/12;path(g,`M${x+Math.cos(a)*8} ${y+Math.sin(a)*8}L${x+Math.cos(a)*28} ${y+Math.sin(a)*28}`,'#f0dfe8',1.3)}oval(g,x,y,7,7,'#f1d15a')}
  if(k===3){for(let j=0;j<8;j++)for(let i=0;i<6;i++){const x=i*w/6,y=j*h/8;box(g,x+2,y+2,w/6-4,h/8-4,(i+j)%3?'#16171c':'#e7b329');if((i+j)%2)path(g,`M${x+4} ${y+h/8-5}L${x+w/12} ${y+5}L${x+w/6-4} ${y+h/8-5}`,'#d9641f',4);else for(let q=0;q<3;q++)box(g,x+6,y+7+q*11,w/6-12,4,'#4f8f3d')}}
}
function foodPoster(g,w,h,right){
  box(g,0,0,w,h,'#ef9a22');for(let i=0;i<54;i++){const y=i*h/52;for(const x of [5,w-5]){oval(g,x,y,8,8,i%2?'#27409a':'#b52d3b');oval(g,x,y,4,4,i%2?'#e9b84c':'#f3e6c8')}}
  if(!right){text(g,'AFRICAN FOOD, CULTURE AND ENTERTAINMENT',w/2,16,8,'#4a2412',{max:w-34});text(g,'PANAF',w*.46,50,42,'#fff',{w:900,max:w*.56});land(g,w*.79,34,26,'#fff');text(g,'African Dining Hall',w/2,80,17,'#fff')
    round(g,w*.14,96,w*.72,33,5,'#8b3f8f');text(g,'セットメニュー',w/2,107,14,'#fff');text(g,'SET MENU',w/2,121,8,'#fff');lines(g,30,138,w-60,2,7,'#7b4313')
    for(const [i,[y,a,c,p]] of [[162,'PANAF　オリジナル','ドリンクセット','¥ 3,900'],[190,'','クラフトビールセット','¥ 4,250']].entries()){if(a)text(g,a,30,y-9,9,'#4a2412',{a:'left'});text(g,i?'with ORIGINAL CRAFT BEER SET':'with ORIGINAL DRINK SET',30,y+13,6.5,'#7b3d1b',{a:'left',max:118});text(g,c,30,y+3,10.5,'#4a2412',{a:'left',max:118});text(g,p,w-30,y,19,'#4a2412',{a:'right'})}
    for(const [i,[a,e,c]] of [['マフェ・セット','MAFE SET','#b8582b'],['クスクス・セット','COUSCOUS SET','#e6c87e'],['ブロシェット サンドウィッチセット','BROCHETTE SANDWICH SET','#a5542c']].entries()){const y=214+i*112;round(g,22,y,w-44,103,10,'#f7c465');text(g,a,30,y+15,11.5,'#4a2412',{a:'left',max:100});text(g,e,30,y+30,7.5,'#7b3d1b',{a:'left',max:98});lines(g,30,y+41,84,6,8,'#a9692a');dish(g,w-78,y+53,49,c,i*5+2);if(i===1){oval(g,w-34,y+88,17,17,'#5f9a43');text(g,'VEGAN',w-34,y+88,8,'#fff')}}
    text(g,'+',w/2,560,24,'#fff');text(g,'セット・ドリンク',w*.42,583,14,'#4a2412');text(g,'SET DRINKS',w*.78,584,8,'#4a2412');for(let i=0;i<5;i++){box(g,40+i*42,594,17,24,['#c5592a','#6b2f45','#e0b23c','#9b5a34','#f1e3c2'][i])}
  }else for(const [y,a,e,n] of [[14,'サイドディッシュ','SIDE DISHES',6],[262,'デザート','DESSERT',2],[368,'お飲みもの','BEVERAGES',8]]){round(g,w*.12,y,w*.76,34,5,'#8b3f8f');text(g,a,w/2,y+12,14,'#fff');text(g,e,w/2,y+26,8,'#fff')
    for(let i=0;i<n;i++){const x=25+(i%2)*(w/2-17),q=y+42+Math.floor(i/2)*(a==='お飲みもの'?50:68);round(g,x,q,w/2-32,a==='お飲みもの'?44:61,7,'#f7c465');if(a==='お飲みもの')box(g,x+12,q+8,15,28,['#b5432a','#e0b23c','#7a2f45','#f1e3c2','#9b5a34','#c98a2c','#5c7f3a','#2f2320'][i]);else dish(g,x+29,q+31,24,['#b8582b','#d9a441','#8f3d22','#e6c87e'][i%4],i*3+y);lines(g,x+(a==='お飲みもの'?40:58),q+12,w/2-(a==='お飲みもの'?82:98),3,9,'#a9692a')}}
}
function board(g,w,h,right){
  box(g,0,0,w,h,'#17181a');g.strokeStyle='#4a4c50';g.lineWidth=2;g.strokeRect(3,3,w-6,h-6)
  if(!right){text(g,'セットメニュー',16,20,15,'#f3f0e8',{a:'left'});text(g,'SET MENU',150,21,10,'#d9a441',{a:'left'});text(g,'ドリンクセット ¥3,900',w-250,17,11,'#f3f0e8',{a:'left',max:225});text(g,'クラフトビールセット ¥4,250',w-250,33,11,'#f3f0e8',{a:'left',max:225})
    for(const [i,[a,e,c]] of [['マフェ・セット','MAFE SET','#b8582b'],['クスクス・セット','COUSCOUS SET','#e6c87e'],['ブロシェットサンドウィッチセット','BROCHETTE SANDWICH SET','#a5542c']].entries()){const x=14+i*208;round(g,x,48,198,h-60,6,'#e8b13a');text(g,a,x+10,64,12,'#3a1e10',{a:'left',max:98});text(g,e,x+10,80,8,'#6b3516',{a:'left',max:96});lines(g,x+10,92,84,8,8.6,'#9a651e');dish(g,x+148,108,43,c,i*4+1)}
  }else{text(g,'ニャマ・チョマセット',16,24,18,'#f3f0e8',{a:'left',max:220});text(g,'NYAMA CHOMA SET',16,42,9,'#d9a441',{a:'left'});dish(g,86,86,48,'#8f3d22',9,'#4b3324');text(g,'¥9,800',w-20,72,22,'#f3f0e8',{a:'right'});text(g,'¥10,150',w-20,100,22,'#f3f0e8',{a:'right'});lines(g,160,60,130,7,9,'#8d8f94')
    round(g,14,142,w-28,17,3,'#b5342c');text(g,'サイドディッシュ・デザート',w/2,151,11,'#fff');for(let i=0;i<5;i++){dish(g,54+i*98,190,30,['#b8582b','#5f8a3e','#d9a441','#c9672b','#4b2c1c'][i],i*7+3);lines(g,26+i*98,220,54,2,7,'#8d8f94')}
    round(g,14,238,w-28,17,3,'#b5342c');text(g,'お飲みもの',w/2,247,11,'#fff');for(const [i,[a,p]] of [['アフリカンドリンク','¥800'],['クラフトビール','¥1,200'],['コーヒー','¥800']].entries()){text(g,a,26+i*160,271,11,'#f3f0e8',{a:'left',max:100});text(g,p,26+i*160,290,14,'#e8b13a',{a:'left'});box(g,134+i*160,262,15,36,['#c5592a','#e0a92c','#3a241a'][i])}}
}
const crane=(g,w,h)=>{const G=g.createLinearGradient(0,0,w,h);G.addColorStop(0,'#5a62c9');G.addColorStop(1,'#8f9be2');g.fillStyle=G;g.fillRect(0,0,w,h);for(let i=0;i<5;i++)path(g,`M${w*.2+i*16} ${h*.86}C${w*.36+i*12} ${h*.2+i*7} ${w*.56} ${h*.5} ${w*.82-i*13} ${h*.16+i*13}`,'#eef0ff',2)}
export function upperPrints(p){
  const s=p.sheet,A={}
  A.posterL=s(270,620,(g,w,h)=>foodPoster(g,w,h,0));A.posterR=s(270,620,(g,w,h)=>foodPoster(g,w,h,1))
  // 入口の西の窓。黄緑の地にサバンナの木。
  A.savanna=s(240,540,(g,w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#e7c437');G.addColorStop(.55,'#cbbf33');G.addColorStop(1,'#7f9a2c');g.fillStyle=G;g.fillRect(0,0,w,h);oval(g,w*.68,h*.36,38,38,'#f6e58a');for(const [x,y,k] of [[90,430,1.25],[190,390,.7],[30,376,.5]]){path(g,`M${x-5*k} ${y}C${x-2*k} ${y-60*k} ${x-20*k} ${y-90*k} ${x-46*k} ${y-128*k}M${x} ${y-50*k}C${x+8*k} ${y-86*k} ${x+30*k} ${y-104*k} ${x+48*k} ${y-126*k}`,'#2c3318',8*k);for(let i=0;i<7;i++)oval(g,x-62*k+i*21*k,y-(134+7*(i%2))*k,24*k,10*k,'#2c3a1a')}path(g,`M0 ${h*.8}q60 -18 120 -4t120 -6V${h}H0Z`,'#2c3a1a')})
  A.mural=s(1120,474,mural)
  A.neon2=s(640,440,(g,w,h)=>{for(const [t,y,l] of [['THE',.115,1000],['ULTIMATE',.372,2442],['PANAFRICAN',.628,3035],['EXPERIENCE',.883,3035]])tube(g,t,w/2,h*y,86,l/3035*(w-26))})
  A.neon1=s(640,270,(g,w,h)=>{tube(g,'PANAF',w/2,h*.35,150,w-34);tube(g,'AFRICAN DINING HALL',w/2,h*.86,44,w-30)})
  A.menuB=s(500,312,(g,w,h)=>board(g,w,h,1))
  A.curtain=s(160,270,(g,w,h)=>{box(g,0,0,w,h,'#1a1c33');for(let i=0;i<9;i++){const x=10+i*17.5,c=['#d23b2f','#e7c437','#3d93cf','#e8e2d2'][i%4];for(let j=0;j<5;j++){box(g,x+3,14+j*50,3,34,c);box(g,x-1,14+j*50,11,5,c);box(g,x-1,44+j*50,11,5,c)}}})
  A.wax0=s(220,330,(g,w,h)=>wax(g,w,h,0));A.wax1=s(220,330,(g,w,h)=>wax(g,w,h,1));A.wax2=s(220,330,(g,w,h)=>wax(g,w,h,2));A.wax3=s(220,330,(g,w,h)=>wax(g,w,h,3))
  A.tv=s(320,176,crane);A.tv2=s(320,176,(g,w,h)=>{box(g,0,0,w,h,'#2b3540');for(let i=0;i<70;i++)oval(g,rnd(i)*w,rnd(i*3)*h,8+22*rnd(i*5),6+14*rnd(i*7),['#5a7f8c55','#c98a4a55','#20262c88','#8fb3bb44'][i%4]);box(g,0,h-26,w,26,'#14181cbb');text(g,"PANAF' African Dining Hall",w/2,h-13,13,'#fff')})
  A.mud=s(420,180,(g,w,h)=>{box(g,0,0,w,h,'#14120e');for(let j=0;j<6;j++)for(let i=0;i<14;i++){const x=i*30+4,y=j*30+4;if((i+j)%3===0)path(g,`M${x} ${y+22}L${x+11} ${y}L${x+22} ${y+22}`,'#e8e0cc',4);else if((i+j)%3===1){path(g,`M${x+2} ${y+2}L${x+20} ${y+20}M${x+20} ${y+2}L${x+2} ${y+20}`,'#e8e0cc',4)}else for(let q=0;q<3;q++)box(g,x,y+q*8,22,3.4,'#e8e0cc')}})
  const P={};P.kappa=s(130,260,(g,w,h)=>{box(g,0,0,w,h,'#c4242b');g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(9,9,w-18,34);text(g,'河童ラーメン本舗',w/2,22,13,'#fff',{max:w-28});text(g,'背あぶら系とんこつ醤油ラーメン',w/2,36,7,'#fff',{max:w-26});text(g,'万博店限定 河童ラーメンEX',w/2,58,9,'#fff',{max:w-16});text(g,'1,380円',w*.3,74,11,'#ffe27a');text(g,'1,200円',w*.72,74,11,'#ffe27a');dish(g,w/2,142,50,'#d9a35c',4,'#23201f');path(g,`M${w/2-20} 112q20 -16 40 0z`,'#1f1a18');// 具の名前は2025年の来場者写真で読めた物だけ。各説明文と、値段の前の小さい札は未確認なので空ける。
    text(g,'20円おトク!',16,72,5.5,'#fff',{max:24});text(g,'大阪美人たまご',6,90,7,'#fff',{a:'left',max:50});text(g,'大根の酢漬け',w-6,90,7,'#fff',{a:'right',max:46})
    for(const [t,x,y] of [['兵庫のり',8,172],['難波ネギ',w-7,172],['九条ネギ',w-16,172]])[...t].forEach((k,j)=>text(g,k,x,y+j*8,7,'#fff'))
    text(g,'自家製細麺',6,216,7.5,'#fff',{a:'left',max:40});text(g,'店内仕込みスープ',w/2,230,7.5,'#fff',{max:62});text(g,'2種類の',w-6,212,7.5,'#fff',{a:'right'});text(g,'チャーシュー',w-6,221,7.5,'#fff',{a:'right',max:42})})
  P.bowls=s(130,260,(g,w,h)=>{box(g,0,0,w,h,'#f3efe8');for(let i=0;i<4;i++)dish(g,34+(i%2)*62,42+Math.floor(i/2)*78+(i%2)*16,27,['#c9772f','#8f3d22','#d9b46a','#b8582b'][i],i*3,'#2a2422');lines(g,14,182,w-28,7,9,'#b9aea2')})
  for(const [k,a,b,c,d] of [['soda','ソーダ','#4fb0d8','#dff4fb','#bfe6f2'],['pistachio','ピスタチオ','#22301d','#c8d982','#aebf5e'],['vanilla','バニラ','#1c2f5e','#f7f0dc','#fdf9ea']])P[k]=s(130,260,(g,w,h)=>{box(g,0,0,w,h,b);text(g,k==='soda'?'ひんやり':k==='vanilla'?'北海道プレミアム':'プレミアム濃厚',w/2,20,11,'#fff',{max:w-14});text(g,a,w/2,42,20,k==='soda'?'#fff':'#e7c65a',{max:w-14});for(let i=0;i<4;i++)oval(g,w/2+3*(i%2?1:-1),196-i*29,43-i*10,19-i*2.4,i%2?d:c);path(g,`M${w/2-34} 204h68l-13 48h-42z`,'#c98f4b')})
  A.menuA=s(640,181,(g,w,h)=>board(g,w,h,0));A.souvenir=s(360,140,(g,w,h)=>{for(let i=0;i<6;i++)path(g,`M8 ${14+i*19}l11 9l-11 9z`,i%2?'#8b3f8f':'#c4242b');text(g,'PANAF',30,54,64,'#1c1c1e',{a:'left',w:900,max:250});land(g,292,22,44,'#1c1c1e');text(g,'African Souvenir Shop',32,112,25,'#1c1c1e',{a:'left',max:300})})
  A.pick=s(260,66,(g,w,h)=>text(g,'PICK UP',w/2+2,h/2,52,'#f5f6f7',{w:900,max:w-12,line:5,edge:'#7b8083'}))
  A.beer=s(110,138,(g,w,h)=>{box(g,0,0,w,h,'#b3281f');text(g,'ビールに合う!',w/2,16,14,'#ffe27a',{max:w-10});dish(g,w/2,68,36,'#9b4a22',3);lines(g,12,108,w-24,3,9,'#ffd9c9')});A.coffee=s(110,138,(g,w,h)=>{box(g,0,0,w,h,'#1f1c1a');text(g,'COFFEE',w/2,18,17,'#e8d3a8');oval(g,w/2,66,26,26,'#7a4a2a');box(g,w/2-15,50,30,38,'#f3efe6');oval(g,w/2,50,15,5,'#3a2114');text(g,'¥800',w/2,116,20,'#f3efe6')})
  A.wifi=s(110,138,(g,w,h)=>{box(g,0,0,w,h,'#f4f6f8');for(let i=1;i<4;i++){g.strokeStyle='#1f62b8';g.lineWidth=7;g.beginPath();g.arc(w/2,72,i*15,-2.35,-.79);g.stroke()}oval(g,w/2,72,6,6,'#1f62b8');text(g,'Wi-Fi',w/2,104,20,'#1f62b8')});A.coffeeAd=s(110,138,(g,w,h)=>{box(g,0,0,w,h,'#e07a2c');text(g,'COFFEE',w/2,18,18,'#3a2114');for(const x of [34,72]){box(g,x-14,44,28,58,'#f3e3c4');box(g,x-14,58,28,44,'#5a3520')}lines(g,16,116,w-32,2,8,'#5a3520')})
  P.soft=s(150,120,(g,w,h)=>{box(g,0,0,w,h,'#f6f4ec');text(g,'ソフト',52,24,21,'#26241f');text(g,'クリーム',58,50,21,'#26241f',{max:92});text(g,'¥500',36,76,13,'#26241f');text(g,'¥550',36,94,13,'#26241f');for(let i=0;i<4;i++)oval(g,116,66-i*13,20-i*4.6,9,'#a9c65c');path(g,'M100 70h32l-7 32h-18z','#c98f4b')});A.post=P
  A.moment=s(420,100,(g,w,h)=>{box(g,0,0,w,h,'#f4f1e9');text(g,'一瞬！',w/2,h/2+3,78,'#c3202a',{w:900,font:'"Hiragino Mincho ProN","Yu Mincho",serif'})});A.noren=s(560,50,(g,w,h)=>{for(let i=0;i<5;i++){box(g,i*112+1,0,110,h,'#23365f');text(g,'調理実習室'[i],i*112+56,h/2+1,31,'#f1ede2')}})
  A.ret=s(200,62,(g,w,h)=>{text(g,'RETURN',w/2,20,31,'#6d7174',{w:900,max:w-10});text(g,'返却口',w/2,48,18,'#6d7174')})
  const R={};for(const [k,t,c] of [['R','R','#c4202d'],['A','A','#c4202d'],['M','M','#c4202d'],['E','E','#c4202d'],['N','N','#c4202d'],['R2','R','#24355c'],['A2','A','#24355c'],['M2','M','#24355c'],['E2','E','#24355c'],['N2','N','#24355c'],['hi','冷','#24355c'],['e','え','#24355c'],['te','て','#24355c'],['flag','氷','#2f62a8'],['bowl','','#f0ece2']])R[k]=s(110,66,(g,w,h)=>{box(g,0,0,w,h,c);if(t)text(g,t,w/2,h/2+2,50,'#fff',{w:900});else dish(g,w/2,h/2,30,'#d9a35c',2,'#2a2422')});A.ramen=R
  return A
}

// 河童ラーメン本舗の店内。会期中の写真の黒板・品書き・学習帳の形の表紙・校則の紙を描き直す。
// 黒板の原画にある人物とキャラクターは描かず、食材だけを写真の並びで置く。品書きの品名と値段は写真で読めたもの。
// レジの札の文言だけは、入口のレジで前払いするという来場記の内容からの推定。
export function ramenPrints(p){
  const s=p.sheet,A={},INK='#24211f',RED='#b3262b',TEAL='#0d7668'
  const bowl=(g,x,y,r,main,seed,rim='#23201f')=>{dish(g,x,y,r,main,seed,rim);box(g,x-r*.42,y-r*.86,r*.84,r*.2,'#f4f1ea');text(g,'河童本舗',x,y-r*.75,r*.17,INK,{max:r*.8})}
  A.chalk=s(1008,240,(g,w,h)=>{
    text(g,'河童ラーメン本舗',150,88,35,'#e9f1ea',{w:500,max:280});lines(g,26,128,236,4,17,'#a9c0b2',2.4);text(g,'今日の日直',956,34,19,'#e9f1ea',{max:92});box(g,904,18,2,204,'#a9c0b2')
    g.save();g.translate(296,26);g.scale(.88,.93)
    for(let i=0;i<6;i++)path(g,`M100 ${130+i*6}C70 ${90+i*6} 40 ${94+i*8} -4 ${98+i*10}`,'#d9cf7c',3)
    for(let i=0;i<8;i++){const x=6+i*10,y=112+44*rnd(i*5);path(g,`M${x} ${y}q9 14 4 30`,'#f0ead0',2.4);oval(g,x,y,4.6,3.6,'#e6bd3a',.4)}
    for(let i=0;i<5;i++)path(g,`M${186+i*5} 160C${182+i*5} ${60+i*5} ${196+i*4} ${18+i*7} ${212+i*3} ${34+i*8}C${232+i*3} ${70+i*7} ${228+i*3} ${112+i*5} ${252+i*3} ${112+i*5}C${282+i*3} ${104+i*6} ${270+i*4} ${30+i*4} ${292+i*6} -6`,'#e6dd86',3.2)
    oval(g,145,178,72,41,'#d9d5c8');oval(g,145,175,72,40,'#f3f1ea');oval(g,145,181,62,33,'#ecca5c');for(let i=0;i<12;i++)oval(g,100+90*rnd(i*3),164+34*rnd(i*7),4+4*rnd(i),3+2*rnd(i*9),'#f7e39a');text(g,'河童本舗',145,143,12,'#4a4f52')
    oval(g,330,22,50,31,'#c9803f',-.5);oval(g,328,20,43,25,'#eab778',-.5);oval(g,318,14,20,9,'#f7dcae',-.5)
    for(let i=0;i<5;i++)path(g,`M${376+i*6} -4C${380+i*6} 44 ${382+i*5} 92 ${384+i*5} 128`,'#e6dd86',3.6)
    path(g,'M411 62L450 6L546 -6L541 38L470 74L421 116Z','#3f5a42');path(g,'M415 63L452 10L541 0L536 35L468 70L424 109Z','#18261b');for(let i=0;i<7;i++)path(g,`M${428+i*15} ${66-i*8}l16 -9`,'#31483a',2)
    for(let i=0;i<3;i++)path(g,`M${556+i*27} ${72-i*34}C${588+i*24} ${104-i*20} ${602+i*20} 150 ${590+i*28} 206`,'#dcd480',9)
    oval(g,664,118,17,60,'#b5623f');oval(g,662,118,11,50,'#e2a283');oval(g,612,8,42,17,'#d98a5c',-.2)
    for(const [x,y,a] of [[286,84,.3],[222,143,.8],[236,141,.2],[258,162,.9],[276,132,.5],[293,136,.1],[292,180,.4],[264,186,.9],[279,198,.2],[238,190,.6],[252,178,.1],[176,190,.3],[210,184,.7]]){g.strokeStyle='#8cc63f';g.lineWidth=3.4;g.beginPath();g.ellipse(x,y,8,4.6,a,0,Math.PI*2);g.stroke()}
    for(const [x,y,r] of [[40,72,10],[222,134,9],[322,108,14],[475,141,16]])for(let i=0;i<4;i++){const a=i*Math.PI/4,q=i%2?r*.6:r;path(g,`M${x-Math.cos(a)*q} ${y-Math.sin(a)*q}L${x+Math.cos(a)*q} ${y+Math.sin(a)*q}`,'#f1f5ef',2)}
    g.restore()
  })
  const page=(g,w,h)=>{box(g,0,0,w,h,'#f7f5f1');g.strokeStyle='#e4d9d6';g.lineWidth=1;for(let i=1;i<16;i++){g.beginPath();g.moveTo(8,i*20);g.lineTo(w-8,i*20);g.stroke()}},flag=(g,t,x,y,w)=>{path(g,`M${x} ${y}h${w}l-7 8l7 8h${-w}z`,RED);text(g,t,x+8,y+8.5,10,'#fff',{a:'left',max:w-20})}
  A.vegan=s(240,320,(g,w,h)=>{page(g,w,h);box(g,8,14,w-16,196,'#1e5733');box(g,8,168,w-16,42,'#c9b9a2');text(g,'動物性の食材を使用せず、野菜や昆布などの',w/2,30,8.4,'#fff',{max:180});text(g,'植物性の食材で作ったラーメンです。',w/2,42,8.4,'#f0dc74',{max:160});text(g,'Plant-Based',w/2,64,29,'#fff',{w:900,max:190});text(g,'Ramen',w/2,88,25,'#fff',{w:900});bowl(g,w/2,146,56,'#a56a34',5,'#c8372d');round(g,26,194,56,11,3,'#3b7a45');text(g,'数量限定商品',54,200,7.4,'#fff',{max:50});text(g,'ヴィーガン河童ラーメン ¥1,500',150,200,11,INK,{max:134,line:3,edge:'#f7f5f1'})
    flag(g,'トッピングメニュー',8,216,104);for(const [i,[n,v,c]] of [['煮玉子','¥200','#e6a23c'],['ねぎ','¥200','#4f8a34'],['のり','¥200','#1d2a22'],['大根の酢漬け','¥200','#a8322c'],['チャーシュー','各¥400','#b3785a']].entries()){const x=i<3?12+i*74:12+(i-3)*92,y=i<3?246:280;text(g,n,x,y,10,INK,{a:'left',max:58});text(g,v,x,y+13,9,INK,{a:'left'});oval(g,x+(i<3?52:66),y+10,14,9,c)}box(g,8,306,w-16,8,RED)})
  const cells=(g,list,x,y,w,h,n,r,pal)=>list.forEach(([t,v],i)=>{const a=x+(i%n)*w,b=y+Math.floor(i/n)*h;g.strokeStyle='#cbb9b6';g.lineWidth=.8;g.strokeRect(a,b,w,h);pal(a,b,i);text(g,t,a+w/2,b+h-19,9.4,INK,{max:w-8});text(g,v,a+w/2,b+h-8,9.4,INK)})
  A.menu=s(240,320,(g,w,h)=>{page(g,w,h);flag(g,'ラーメンメニュー',8,12,100);cells(g,[['河童ラーメンEX','¥1,200'],['河童ラーメンEX','¥1,200'],['赤河童ラーメンEX','¥1,200'],['黒河童ラーメンEX','¥1,200'],['白河童ラーメンEX','¥1,200'],['お子様ラーメン','¥500']],9,32,74,82,3,24,(a,b,i)=>bowl(g,a+37,b+31,27,['#b9713c','#c98a4a','#b0392a','#5a3b2a','#d9b98a','#e2b25a'][i],i*3,i===5?'#eef0f2':'#23201f'));flag(g,'セットメニュー',8,202,92);cells(g,[['半チャンセット','+¥400'],['ぎょうざセット','+¥500'],['からあげセット','+¥500']],9,222,74,78,3,24,(a,b,i)=>dish(g,a+37,b+28,26,['#cfa662','#c98a48','#8f4f28'][i],i*5+1,'#f2f2f0'));lines(g,10,308,200,1,8,'#b9aea2')})
  A.sides=s(240,320,(g,w,h)=>{page(g,w,h);flag(g,'サイドメニュー',8,8,92);[['ぎょうざ','¥400','#c98a48'],['からあげ','¥600','#8f4f28'],['やきめし','¥500／¥800','#cfa662'],['白ごはん','¥200／¥300','#f7f6f1'],['天むす','¥400','#2a2f28'],['和え玉','¥500','#b8562f'],['ソフトクリーム','¥400／¥450','#bfd16a'],['替え玉','¥200','#ecdca0']].forEach(([n,v,c],i)=>{const x=10+(i%2)*112,y=28+Math.floor(i/2)*56;g.strokeStyle='#cbb9b6';g.lineWidth=.8;g.strokeRect(x,y,110,55);oval(g,x+78,y+33,28,17,'#e9ecef');oval(g,x+78,y+31,20,11,c);text(g,n,x+6,y+13,12,INK,{a:'left',max:92});text(g,v,x+6,y+28,9,INK,{a:'left',max:44});lines(g,x+6,y+38,38,2,6,'#b9aea2',1)});flag(g,'ドリンクメニュー',8,256,98);text(g,'烏龍茶もあります!',166,265,12,INK,{max:112});[['瓶ビール','¥700','#7a3420'],['生ビール','¥600','#e0a52e'],['コカコーラ','¥300','#3a1c16'],['オレンジジュース','¥300','#efa030']].forEach(([n,v,c],i)=>{const x=12+i*56;box(g,x,280,9,30,c);box(g,x+2.5,274,4,8,c);text(g,n,x+13,287,8,INK,{a:'left',max:38});text(g,v,x+13,301,9,INK,{a:'left'})})})
  A.cover=s(186,256,(g,w,h)=>{box(g,0,0,w,h,TEAL);for(const y of [7,11])box(g,8,y,w-16,2,'#fff');text(g,'関西ラーメン百科シリーズ',w/2,20,8,'#fff');text(g,'河童ラーメン学習帳',w/2-8,35,17,'#fff',{max:138});round(g,w-34,18,22,22,2,'#fff');g.strokeStyle=RED;g.lineWidth=1.6;g.beginPath();g.arc(w-23,29,7,0,Math.PI*2);g.stroke()
    for(const [i,q] of [8,12].entries()){g.strokeStyle='#fff';g.lineWidth=i?1.4:3;g.beginPath();g.roundRect(q,40+q,w-q*2,h-48-q*2+8,14);g.stroke()}
    g.save();g.beginPath();g.roundRect(17,57,w-34,h-74,10);g.clip();box(g,0,50,w,60,'#e9ab3c');box(g,0,108,w,70,'#a97f5c');for(let i=0;i<6;i++)box(g,0,112+i*11,w,1.4,'#8f6847');bowl(g,w/2,116,62,'#a56a34',5,'#b32b26');box(g,0,178,w,70,'#fbfaf6');g.restore()
    text(g,'河童ラーメン本舗',w/2,196,18,RED,{max:w-44});box(g,17,209,w-34,1.6,TEAL);text(g,'大阪・関西万博店 メニュー',w/2,222,11,RED,{max:w-48})})
  A.rules=s(256,180,(g,w,h)=>{box(g,0,0,w,h,'#fbfbf9');text(g,'河童ラーメン学園 校則',w/2,24,18,INK,{w:500,max:w-40});lines(g,22,48,w-44,9,13,'#8d8a86',2)})
  A.order=s(260,110,(g,w,h)=>{box(g,0,0,w,h,'#f6f2e6');g.strokeStyle='#7a5334';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10);text(g,'ご注文・お会計',w/2,42,31,INK,{max:w-34});text(g,'前払い・キャッシュレス',w/2,80,18,RED,{max:w-34})})
  return A
}

// ---- 1階 ----
const logo=(g,x,y,s,c='#fff',dot='#f3c62e',edge)=>{ // 帽子の印と animate の文字
  path(g,`M${x-s*.52} ${y+s*.12}L${x-s*.62} ${y-s*.26}L${x-s*.32} ${y-s*.14}L${x-s*.2} ${y-s*.5}L${x} ${y-s*.24}L${x+s*.2} ${y-s*.5}L${x+s*.32} ${y-s*.14}L${x+s*.62} ${y-s*.26}L${x+s*.52} ${y+s*.12}Z`,c);oval(g,x,y+s*.16,s*.56,s*.17,c);path(g,`M${x-s*.42} ${y+s*.3}Q${x} ${y+s*.66} ${x+s*.42} ${y+s*.3}Z`,c)
  g.save();if(edge){g.lineJoin='round';g.lineWidth=s*.24;g.strokeStyle=edge;g.font='900 '+s*1.02+'px "Arial Rounded MT Bold","Hiragino Maru Gothic ProN",sans-serif';g.textAlign='left';g.textBaseline='middle';g.strokeText('animate',x+s*.72,y)}
  text(g,'animate',x+s*.72,y,s*1.02,c,{a:'left',w:900,font:'"Arial Rounded MT Bold","Hiragino Maru Gothic ProN",sans-serif'});const q=g.measureText('an').width,i=g.measureText('i').width;oval(g,x+s*.72+q+i/2,y-s*.4,s*.1,s*.1,dot);g.restore()}
const shapes=(g,w,h,n,seed)=>{for(let i=0;i<n;i++){const x=(i+.3+.5*rnd(i+seed))*w/n,y=h*(.22+.22*rnd(i*5+seed)),c=['#e8508e','#4fb7d9','#f29a2e','#7ac36a','#f3cf3a','#9a6bd0'][(i+seed)%6];if(i%4===0){oval(g,x,y,15,15,c);oval(g,x-9,y-15,6,10,c);oval(g,x+9,y-15,6,10,c)}else if(i%4===1){path(g,`M${x-18} ${y}q18 -26 36 0M${x-16} ${y+8}q16 -18 32 0`,c,6)}else if(i%4===2){oval(g,x-11,y,11,9,c);oval(g,x+11,y,11,9,c);box(g,x-4,y-2,8,3,c)}else path(g,`M${x} ${y-19}l6 13l14 1l-11 9l4 14l-13 -8l-13 8l4 -14l-11 -9l14 -1z`,c)}}
const ribbon=(g,x,y,w,h,label)=>{const c=['#e8508e','#f3cf3a','#4fb7d9','#ef6a3a','#7ac36a','#9a6bd0'];for(let i=0;i<w/38;i++){box(g,x+i*38,y,38,h,c[i%6]);for(let j=0;j<3;j++)oval(g,x+i*38+8+j*11,y+h/2,3.6,3.6,j%2?'#fff':'#26241f')}if(label){round(g,x,y,label.length*h*.74+14,h,3,'#d8327e');text(g,label,x+8,y+h/2+1,h*.78,'#fff',{a:'left',w:900})}}
export function lowerPrints(p){
  const s=p.sheet,A={},KM=(g,x,y,k)=>{path(g,`M${x-9*k} ${y-14*k}q4 14 -2 29`,'#d8352f',7*k);path(g,`M${x+12*k} ${y-14*k}q-12 2 -14 13q12 0 14 -13z`,'#4fae4a');path(g,`M${x-2*k} ${y+1*k}q12 4 15 14`,'#2357a8',7*k)}
  A.banner=s(760,380,(g,w,h)=>{box(g,0,0,w,h,'#2a4fae');for(let i=0;i<60;i++)box(g,rnd(i)*w,rnd(i*3)*h,30+50*rnd(i*7),3,'#3a62c4');for(let j=0;j<7;j++)box(g,0,36+j*52,w,2,'#355bbb')
    // 店のキャラクターは立ち姿の色と輪郭だけ。
    path(g,'M92 128l-34 -30l28 2l-16 -34l34 22l4 -36l26 34l26 -30l-2 36l34 -12l-20 34z','#1a1c22');oval(g,126,140,32,30,'#f1c7a2');path(g,'M92 124q34 -26 68 0l-2 10h-64z','#c9372f');path(g,'M80 180l46 -16l50 18l18 96l-24 6l-6 -30l-4 62h-72l-4 -62l-8 30l-22 -8z','#2f8f7a');path(g,'M104 176h44l6 86h-56z','#e88a2f');path(g,'M150 176q60 12 92 -16q-20 40 -88 40z','#c9372f');path(g,'M92 314h30l-4 60h-28zM132 314h30l4 60h-30z','#1f2430')
    '大阪・関西万博店に'.split('').forEach((c,i)=>text(g,c==='・'?'・':c,34,30+i*19,15,'#fff'));'いらっしゃ〜い!'.split('').forEach((c,i)=>text(g,c,14,46+i*19,15,'#fff'));text(g,'兄沢命斗',206,350,15,'#fff')
    text(g,'Anime connects the world!',500,78,33,'#fff',{max:470});logo(g,342,190,66);round(g,276,270,452,56,3,'#e9b52c');text(g,'Anime, Manga, and Game',502,299,34,'#fff',{max:430})})
  A.bonesPanel=s(220,420,(g,w,h)=>{box(g,0,0,w,h,'#fbfaf4');path(g,`M0 0H${w}V38L0 74Z`,'#ecd52f');path(g,`M0 ${h}H${w}V${h-34}L0 ${h-60}Z`,'#ecd52f');box(g,26,92,24,24,'#ecd52f');path(g,'M31 97l12 7l-12 8','#1c1c1e',4);text(g,'bones',58,105,28,'#1c1c1e',{a:'left',w:900});lines(g,26,132,w-52,8,8,'#8f8f8a');for(const x of [26,118]){box(g,x,206,76,2,'#ecd52f');lines(g,x,214,74,15,8.6,'#aaa9a2')}})
  A.board=s(860,338,(g,w,h)=>{box(g,0,0,w,h,'#f4f6f8');const q=w*.6;box(g,0,0,q-4,76,'#1f62b8');text(g,'あなたの好きなアニメ、マンガ、ゲームは?',q/2,28,24,'#fff',{max:q-24});text(g,'What are your favorite anime, manga, and games?',q/2,58,15,'#fff',{max:q-30});for(let i=0;i<13;i++){const x=70+(i%5)*92+20*rnd(i),y=110+Math.floor(i/5)*62+16*rnd(i*3);g.save();g.translate(x,y);g.rotate(rnd(i*7)*.24-.12);box(g,0,0,42,32,['#d8d2e8','#f3e3b0','#bfe3d2','#f0c9cf','#b7b4d6'][i%5]);lines(g,5,8,30,3,7,'#8b8f98');g.restore()}
    box(g,q+2,0,w-q-2,h,'#e6eef8');box(g,q+2,0,w-q-2,54,'#1f62b8');logo(g,q+26,20,21);text(g,'とは?',q+134,20,18,'#fff',{a:'left'});text(g,'アニメ・コミック・ゲームの専門店「アニメイト」',q+12,42,10,'#fff',{a:'left',max:w-q-24});for(const [x,y,c] of [[q+30,96,60],[q+64,130,82],[q+22,176,74],[q+92,70,58]])box(g,x,y,c,34,'#1f62b8');for(let i=0;i<6;i++){round(g,q+182+(i%2)*80,66+Math.floor(i/2)*88,74,82,4,'#fff');lines(g,q+189+(i%2)*80,78+Math.floor(i/2)*88,60,3,8,'#7b93b8');oval(g,q+218+(i%2)*80,122+Math.floor(i/2)*88,20,16,['#8fb6e2','#f0c9cf','#f3e3b0','#bfe3d2','#d8d2e8','#8fb6e2'][i])}logo(g,q-116,h-20,12,'#1f62b8')})
  A.art=[0,1,2,3].map(k=>s(120,188,(g,w,h)=>{const c=[['#2f4b6e','#e9b04a'],['#7c2f3a','#f0dfc4'],['#23323a','#6fc0b6'],['#c9a33a','#2a2f4a']][k];box(g,0,0,w,h,c[0]);for(let i=0;i<9;i++)path(g,`M${w/2} ${h*.42}L${w*rnd(i+k)*1.2} ${i%2?0:h}l14 0z`,c[1]+'66');oval(g,w*.5,h*.3,19,22,c[1]);path(g,`M${w*.2} ${h}C${w*.22} ${h*.5} ${w*.36} ${h*.42} ${w*.5} ${h*.42}C${w*.66} ${h*.42} ${w*.8} ${h*.52} ${w*.82} ${h}Z`,c[1]);box(g,12,h-30,w-24,13,'#fff');lines(g,12,h-12,w-24,1,5,'#fff')}))
  A.kfood=s(380,186,(g,w,h)=>{box(g,0,0,w,h,'#f6f5f2');KM(g,120,88,3.1);text(g,'K-Red',64,34,11,'#d8352f');text(g,'K-Green',172,34,11,'#3f9a3f',{a:'left'});text(g,'海外に進出する韓国食品を象徴',172,48,7.5,'#55565a',{a:'left'});text(g,'K-Blue',178,124,11,'#2357a8',{a:'left'});text(g,'韓国食品の深味を象徴',178,138,7.5,'#55565a',{a:'left'});lines(g,16,150,w-60,3,8,'#6a6b70');text(g,'韓国農水産食品流通公社',w-14,178,9,'#3c3d42',{a:'right'})})
  A.kmark=s(210,182,(g,w,h)=>{box(g,0,0,w,h,'#f6f5f2');KM(g,56,88,1.9);text(g,'FOOD',88,84,36,'#2357a8',{a:'left',w:500,max:112});text(g,'KOREAN FOOD',90,110,11,'#2357a8',{a:'left'})})
  A.cell=s(380,116,(g,w,h)=>{box(g,0,0,w,h,'#6fb2b5');text(g,'Cell Fusion C',w/2,h/2,52,'#f4fbfb',{w:500,max:w-28})});A.hb=s(110,145,(g,w,h)=>{text(g,'H',44,64,58,'#3a3538',{w:400,font:'Georgia,serif'});text(g,'B',66,84,58,'#3a3538',{w:400,font:'Georgia,serif'});text(g,'hanbok beauty'.slice(0,0),w/2,126,10,'#3a3538')});A.inga=s(200,62,(g,w,h)=>text(g,'INGA',w/2,h/2,42,'#5a3a22',{w:500}))
  // 円形画面。白地に K FOOD と桃・青の図形。
  A.kring=s(2036,78,(g,w,h)=>{box(g,0,0,w,h,'#f3f6fb');for(let i=0;i<4;i++){const x=i*w/4;KM(g,x+86,38,1.35);text(g,'FOOD',x+112,34,32,'#1f4f9a',{a:'left'});text(g,'KOREAN FOOD',x+114,58,9.5,'#1f4f9a',{a:'left'});for(let j=0;j<5;j++){oval(g,x+268+j*42,38+12*Math.sin(j*2),30,24,['#f0509a','#a9d4ee','#f7a8c8','#d7c9ef','#ef6a3a'][j],j);oval(g,x+262+j*42,30+12*Math.sin(j*2),8,6,'#ffffffaa')}text(g,'Ministry of Agriculture, Food and Rural Affairs',x+22,70,6,'#8b93a5',{a:'left'})}})
  A.kwall=s(1640,205,(g,w,h)=>{box(g,0,0,w,h,'#fbf7f2');shapes(g,w,h*.95,15,2);text(g,'K-Pop!',w*.62,58,62,'#e8327e',{w:900,line:9,edge:'#fff'});ribbon(g,0,h-52,w,30,'ACCESSORY');round(g,w*.47,h-52,142,30,3,'#4f9a4f');text(g,'MERCH',w*.47+12,h-36,23,'#fff',{a:'left',w:900});box(g,0,h-20,w,20,'#fff')})
  A.kpopwall=s(1480,200,(g,w,h)=>{box(g,0,0,w,h,'#fbf7f2');shapes(g,w,h*.95,14,5);text(g,'K-Pop!',w*.3,60,66,'#e8327e',{w:900,line:9,edge:'#fff'});ribbon(g,0,h-50,w,30,'FASHION');box(g,0,h-18,w,18,'#fff')})
  A.kfoodwall=s(1400,190,(g,w,h)=>{box(g,0,0,w,h,'#d9d6d0');text(g,'日常を彩る、本場の情熱',190,56,28,'#4a4644',{max:320});shapes(g,w*.42,h*.8,5,1);round(g,w*.5,14,300,74,8,'#2a2a55');KM(g,w*.5+42,50,1.3);text(g,'FOOD',w*.5+72,50,42,'#8fd0ff',{a:'left'});ribbon(g,0,h-78,w,34);for(let i=0;i<4;i++){box(g,i*350+4,h-40,342,36,'#fff');text(g,'韓国広場PLUS',i*350+20,h-22,20,'#c4242b',{a:'left'});text(g,'in 大阪ミナミ店',i*350+184,h-22,15,'#26241f',{a:'left'})}})
  A.bones=s(560,186,(g,w,h)=>{box(g,0,0,w,h,'#ecd52f');box(g,0,h*.52,w,h*.48,'#fbfaf4');box(g,26,24,50,50,'#1c1c1e');path(g,'M38 34l24 15l-24 15','#ecd52f',8);text(g,'bones store',92,50,48,'#1c1c1e',{a:'left',w:900,max:430});text(g,'in アニメイト大阪・関西万博店',28,h*.76,22,'#1c1c1e',{a:'left',max:500})})
  A.band=s(1020,156,(g,w,h)=>{box(g,0,0,w,h,'#fff');box(g,0,22,w,112,'#2447a6');box(g,0,64,w,26,'#f3c62e');for(const x of [150,660])logo(g,x,78,70,'#fff','#f3c62e','#2447a6')})
  A.tv2=s(320,176,(g,w,h)=>{const G=g.createLinearGradient(0,0,w,h);G.addColorStop(0,'#4a90d0');G.addColorStop(1,'#d7e9f5');g.fillStyle=G;g.fillRect(0,0,w,h);for(let i=0;i<8;i++)oval(g,rnd(i)*w,h*.3*rnd(i*3),40,12,'#ffffffaa');path(g,`M0 ${h}L90 70L150 130L220 50L${w} ${h}Z`,'#3f6f5c');box(g,0,h-24,w,24,'#111a');text(g,'bones',w-46,h-12,16,'#ecd52f',{w:900})})
  return A
}
export {rnd,box,round,oval,path,text,lines,dish}
