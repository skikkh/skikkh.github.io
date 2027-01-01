// S01 コモンズ-C 館内の看板・幕・映像面の原画。会期写真で読めた文字だけを入れる。
// 映像は実写を使わず、写真で確認した題材と配色の静止した構成に描き直す。
const {sin,cos,PI,min,max,abs,floor}=Math,TAU=2*PI
const JP='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',EN='Arial,"Helvetica Neue",sans-serif',FU='"Futura","Century Gothic","Avenir Next",sans-serif'

export function drawPrints(add,random){
 const R=random
 const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const oval=(g,x,y,a,b,c,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,abs(a),abs(b),t,0,TAU);g.fill()}
 function text(g,s,x,y,size,c,{f=JP,w=600,align='left',fit,wide,style=''}={}){
  g.font=style+' '+w+' '+size+'px '+f;g.fillStyle=c;g.textAlign=align;g.textBaseline='middle'
  if(wide){const k=min(1.35,wide/g.measureText(s).width);g.save();g.translate(x,y);g.scale(k,1);g.fillText(s,0,0);g.restore()}
  else if(fit)g.fillText(s,x,y,fit);else g.fillText(s,x,y)
 }
 const shape=(g,pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 const line=(g,pts,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 function fade(g,x,y,w,h,stops,across=false){
  const q=across?g.createLinearGradient(x,0,x+w,0):g.createLinearGradient(0,y,0,y+h)
  stops.forEach(([a,c])=>q.addColorStop(a,c));rect(g,x,y,w,h,q)
 }
 const round=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 // 未読の本文。行の長さと濃淡だけを残す。
 const unread=(g,x,y,w,rows,step,c,last=.6)=>{/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。乱数の順番だけ進める。 */for(let i=0;i<rows;i++)void[g,x,y+i*step,w*(i===rows-1?last:.94+.06*R()),step*.34,c]}
 const white=(g,w,h)=>rect(g,0,0,w,h,'#fff')
 function trees(g,x0,x1,y0,y1,n,colors,size){
  const p=Array.from({length:n},()=>[x0+(x1-x0)*R(),y0+(y1-y0)*R()]).sort((a,b)=>a[1]-b[1])
  for(const [x,y]of p){const s=size*(.6+.8*R())*(.5+.5*(y-y0)/max(1,y1-y0));oval(g,x,y,s,s*.8,colors[floor(R()*colors.length)]);oval(g,x-s*.25,y-s*.3,s*.55,s*.4,'rgba(255,255,210,.13)')}
 }
 function ridge(g,w,y,amp,h,c,f=3){
  const p=[[0,h]],a=R()*9;for(let i=0;i<=60;i++)p.push([w*i/60,y+amp*(sin(a+f*i/9)*.6+sin(a*2+f*i/4.1)*.28+R()*.1)]);p.push([w,h]);shape(g,p,c)
 }

 // 1段目　切文字
 add('モンテネグロ欧',640,96,(g,w)=>text(g,'MONTENEGRO',w/2,50,94,'#fff',{f:FU,w:500,align:'center',fit:w-10}))
 add('モンテネグロ',560,96,(g,w)=>text(g,'モンテネグロ',w/2,50,90,'#fff',{align:'center',fit:w-10}))
 add('スロベニア欧',460,96,(g,w)=>text(g,'SLOVENIA',w/2,50,88,'#fff',{f:EN,w:700,align:'center',fit:w-10}))
 add('スロベニア',430,96,(g,w)=>text(g,'スロベニア',w/2,50,86,'#fff',{w:700,align:'center',fit:w-10}))
 add('サンマリノ',1100,96,g=>{text(g,'SAN MARINO',12,50,88,'#fff',{f:FU,w:600,fit:590});text(g,'サンマリノ',690,50,74,'#fff',{w:500,fit:390})})
 add('グアテマラ',860,120,(g,w)=>{text(g,'GUATEMALA',w/2,64,112,'#fff',{f:'"Arial Rounded MT Bold","Hiragino Maru Gothic ProN",sans-serif',w:800,align:'center',wide:w-20})})
 add('聖人',190,150,g=>{['VITA','SANCTI','MARINI'].forEach((e,i)=>text(g,e,6,26+i*48,44,'#fff',{f:FU,w:400,fit:178}))})
 // 2段目
 add('イスラエル',520,420,(g,w)=>{
  text(g,'イスラエル',60,75,104,'#fff',{w:700,fit:400});text(g,'ISRAEL',104,210,122,'#fff',{f:EN,w:700,fit:400});text(g,'ישראל',70,345,132,'#fff',{f:EN,w:700,fit:400})
 })
 const emblem=(g,x,y,s,ring)=>{
  g.strokeStyle=ring;g.lineWidth=s*.2;g.beginPath();g.arc(x,y,s*.86,.12*PI,.98*PI);g.stroke()
  g.lineWidth=s*.09;g.beginPath();g.arc(x+s*.05,y-s*.1,s*.86,-.16*PI,.5*PI);g.stroke()
  for(let i=0;i<16;i++){const a=TAU*i/16;shape(g,[[x+cos(a-.16)*s*.3,y-s*.25+sin(a-.16)*s*.3],[x+cos(a)*s*.52,y-s*.25+sin(a)*s*.52],[x+cos(a+.16)*s*.3,y-s*.25+sin(a+.16)*s*.3]],'#e0a81c')}
  oval(g,x,y-s*.25,s*.36,s*.36,'#f0bd2c')
 }
 add('ウルグアイ',1000,420,(g,w,h)=>{
  rect(g,0,0,w,h,'#dfe6ea');emblem(g,250,120,66,'#1c2f57');emblem(g,740,120,66,'#1c2f57')
  text(g,'Uruguay',250,268,112,'#1c2f57',{f:'"Fira Sans","Trebuchet MS",sans-serif',w:700,align:'center',fit:390})
  rect(g,497,70,7,270,'#1c2f57');text(g,'ウルグアイ',740,274,84,'#1c2f57',{w:500,align:'center',fit:400})
 })
 add('ガボン',520,330,g=>{text(g,'GABON',70,82,128,'#efeaff',{f:EN,w:900,fit:380});text(g,'ガボン',20,236,150,'#efeaff',{w:700,fit:470})})
 add('パナマ',620,200,g=>{
  // 赤と白の放射状の花びら、右上がりの青い文字。島の表記は最後のAに符号が付く。
  for(let i=0;i<16;i++){g.save();g.translate(92,96);g.rotate(TAU*i/16);round(g,26,-9,58,18,9,i%2?'#fff':'#e23b46');g.restore()}
  text(g,'PANAMÁ',200,112,118,'#3f63ff',{f:'"Gill Sans","Trebuchet MS",sans-serif',w:600,fit:400,style:'italic'})
 })
 add('非売',460,330,g=>{
  round(g,0,150,460,180,18,'#1d59b8');text(g,'FOR SALE',230,246,92,'#e8d83c',{f:EN,w:500,align:'center',fit:400})
  round(g,72,0,310,186,93,'#e6dc3c');text(g,'NOT',227,96,92,'#1d59b8',{f:EN,w:500,align:'center'})
 })
 add('視界',420,170,g=>{text(g,'EXPANDING',10,45,70,'#fff',{f:FU,w:400,fit:400});text(g,'HORIZONS',26,122,70,'#fff',{f:FU,w:400,fit:390})})
 add('紋章',360,170,g=>{
  // 盾の三つの塔と枝の輪郭まで。銘文は判読できないため入れない。
  const c='#b8d3d8'
  for(const s of[-1,1])for(let i=0;i<9;i++){const a=.2+i*.26;oval(g,95+s*sin(a)*56,150-(1-cos(a))*62,11,5,c,s*(a-.6))}
  g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.moveTo(62,58);g.lineTo(128,58);g.quadraticCurveTo(128,118,95,134);g.quadraticCurveTo(62,118,62,58);g.stroke()
  for(const x of[78,95,112])shape(g,[[x-5,104],[x-5,80],[x,70],[x+5,80],[x+5,104]],c)
  shape(g,[[70,46],[66,28],[82,36],[95,22],[108,36],[124,28],[120,46]],c)
  oval(g,265,85,62,62,'#9c968a');oval(g,265,57,27,27,'#efe9de');oval(g,265,112,31,31,'#efe9de');rect(g,264,23,3,124,'#6f6a60')
 })
 add('設備',160,400,g=>{
  // 館内図にある表示。上から男性、女性、車いす、AED。
  rect(g,0,0,160,400,'#f3f3ef')
  const person=(x,y,s,c,skirt)=>{oval(g,x,y,s*.17,s*.17,c);if(skirt)shape(g,[[x-s*.14,y+s*.24],[x+s*.14,y+s*.24],[x+s*.34,y+s*.78],[x-s*.34,y+s*.78]],c);else round(g,x-s*.22,y+s*.22,s*.44,s*.52,5,c);rect(g,x-s*.14,y+s*.7,s*.11,s*.5,c);rect(g,x+s*.03,y+s*.7,s*.11,s*.5,c)}
  person(80,18,66,'#1e4f94');person(80,118,66,'#c93a4d',true)
  oval(g,74,218,10,10,'#1c6b5c');line(g,[[74,232],[74,258],[98,258],[106,284]],'#1c6b5c',9);g.strokeStyle='#1c6b5c';g.lineWidth=7;g.beginPath();g.arc(76,268,24,.1,PI*1.35);g.stroke()
  rect(g,0,300,160,100,'#d9422b');text(g,'AED',80,326,36,'#fff',{f:EN,w:800,align:'center'});oval(g,68,362,15,14,'#fff');oval(g,92,362,15,14,'#fff');shape(g,[[55,367],[105,367],[80,394]],'#fff')
 })

 // 3段目　縦長の幕
 function blob(g,w,h,flip){
  // 端の橙・赤の有機的な塊。上下で反転して使う。
  g.save();if(flip){g.translate(w,h);g.scale(-1,-1)}
  const hill=(c,p)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.lineTo(w,0);for(const q of p)g.bezierCurveTo(...q);g.closePath();g.fill()}
  hill('#f39a1e',[[w,h*.2,w*.93,h*.12,w*.86,h*.1],[w*.6,h*.07,w*.66,h*.03,w*.52,h*.04],[w*.32,h*.05,w*.5,h*.17,w*.2,h*.17],[w*.06,h*.17,0,h*.15,0,h*.12]])
  hill('#ee6f1c',[[w,h*.05,w*.95,h*.075,w*.8,h*.066],[w*.6,h*.055,w*.62,0,w*.5,0]])
  g.fillStyle='#e0202f';g.beginPath();g.moveTo(w*.1,h*.03);g.bezierCurveTo(w*.3,h*.02,w*.36,h*.06,w*.33,h*.1);g.bezierCurveTo(w*.31,h*.14,w*.18,h*.12,w*.2,h*.08);g.bezierCurveTo(w*.21,h*.05,w*.05,h*.05,w*.1,h*.03);g.fill()
  g.restore()
 }
 function slogan(key,ja,en,name,roman,size=38){
  add(key,210,900,(g,w,h)=>{
   white(g,w,h);blob(g,w,h);blob(g,w,h,true)
   oval(g,w,h*.29,26,58,'#ee6f1c')
   ja.forEach((s,i)=>text(g,s,16,320+i*size*1.18,size,'#d81f33',{fit:w-24}))
   const y=320+ja.length*size*1.18+8
   en.forEach((s,i)=>text(g,s,16,y+i*22,18,'#d81f33',{f:EN,w:600,fit:w-24}))
   text(g,name,16,y+en.length*22+30,22,'#383838',{fit:w-24});text(g,roman,16,y+en.length*22+54,19,'#383838',{f:EN,w:500})
  })
 }
 slogan('幕モンテネグロ',['時を超えた美、','無限の冒険、','モンテネグロ！'],['Timeless beauty,','endless adventure:','Montenegro at','EXPO 2025!'],'モンテネグロ','Montenegro',30)
 slogan('幕ウクライナ',['未来を','築く、','行動の','チカラ'],['Values Of Future,','Actions Over','Declarations'],'ウクライナ','Ukraine')
 slogan('幕サンマリノ',['イタリアの','中心、','世界最古の共和国'],['The world’s oldest','Republic located','in the heart of Italy'],'サンマリノ','San Marino',36)
 slogan('幕クロアチア',['豊かな歴史、','美しい文化、','そして、','手つかずの','自然'],[],'クロアチア','Croatia',34)
 // 欧文は3行あるが、写真がぼけて確定できないため入れない（未確認）。
 slogan('幕パナマ',['303,095以上の','自然種の生命を','守るパナマ'],[],'パナマ','Panama',26)
 const lands=[
  [-17,15,-16,22,-10,29,-6,35.5,10,37,11,33,20,31,32,31,37,20,43,12,51,12,48,5,40,-3,40,-15,35,-24,32,-29,26,-34,18,-34,15,-27,12,-17,13,-8,9,-1,9,4,4,6,-8,4.5,-13,9],
  [-9,37,-9,43,-1,44,-5,48,2,51,8,54,10,57,5,60,6,62,14,68,25,71,41,67,60,69,60,45,50,45,50,37,56,27,60,25,57,19,52,16,43,13,35,28,35,36,27,37,26,40,23,37,19,42,13,45,18,40,16,38,10,44,3,43,-1,37],
  [-5,50,1,51,0,53,-3,58,-6,57,-3,54],[44,-25,47,-25,50,-15,49,-12,44,-17],
  [-168,66,-156,71,-125,70,-95,72,-82,73,-62,60,-56,52,-66,44,-75,38,-81,31,-80,25,-84,30,-97,28,-97,20,-91,18,-87,21,-88,16,-83,15,-83,10,-79,9,-81,7.5,-87,13,-94,16,-105,20,-112,29,-117,33,-124,40,-124,48,-135,58,-152,60,-165,55],
  [-79,9,-72,12,-62,10,-51,4,-35,-6,-39,-17,-48,-27,-57,-36,-65,-42,-69,-52,-74,-50,-71,-30,-70,-18,-81,-5,-78,2]]
 const bars=(g,y,w,h,...c)=>c.forEach((v,i)=>rect(g,0,y+h*i/c.length,w,h/c.length+.5,v))
 const shield=(g,x,y,s,c,edge)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-s*.42,y-s*.5);g.lineTo(x+s*.42,y-s*.5);g.quadraticCurveTo(x+s*.45,y+s*.25,x,y+s*.56);g.quadraticCurveTo(x-s*.45,y+s*.25,x-s*.42,y-s*.5);g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=2;g.stroke()}}
 const star=(g,x,y,s,c,n=5)=>shape(g,Array.from({length:2*n},(_,i)=>{const a=-PI/2+PI*i/n,q=i%2?s*.4:s;return[x+q*cos(a),y+q*sin(a)]}),c)
 const flags={
  モンテネグロ(g,y,w,h){rect(g,0,y,w,h,'#d2a24c');rect(g,8,y+8,w-16,h-16,'#c0202b');const x=w/2,q=y+h/2;for(const s of[-1,1])shape(g,[[x,q-8],[x+s*40,q-34],[x+s*36,q],[x+s*16,q+26],[x,q+14]],'#dcae50');shield(g,x,q+4,30,'#2f63a8','#dcae50');shape(g,[[x-11,q-38],[x,q-50],[x+11,q-38],[x+8,q-28],[x-8,q-28]],'#dcae50')},
  スロベニア(g,y,w,h){bars(g,y,w,h,'#f6f6f4','#0b52a4','#d9242f');shield(g,56,y+38,34,'#0b52a4','#d9242f');shape(g,[[44,y+46],[50,y+36],[56,y+28],[62,y+36],[68,y+46]],'#fff')},
  パナマ(g,y,w,h){rect(g,0,y,w,h,'#f6f6f4');rect(g,w/2,y,w/2,h/2,'#d5202e');rect(g,0,y+h/2,w/2,h/2,'#14458f');star(g,w/4,y+h/4,20,'#14458f');star(g,w*.75,y+h*.75,20,'#d5202e')},
  イスラエル(g,y,w,h){rect(g,0,y,w,h,'#f7f7f5');rect(g,0,y+13,w,17,'#1c4ba6');rect(g,0,y+h-30,w,17,'#1c4ba6');for(const s of[1,-1])line(g,[0,1,2,3].map(i=>[w/2+24*sin(TAU*i/3),y+h/2-s*24*cos(TAU*i/3)]),'#1c4ba6',4)},
  スロバキア(g,y,w,h){bars(g,y,w,h,'#f6f6f4','#11519f','#dc2430');shield(g,64,y+h/2,62,'#dc2430','#f6f6f4');rect(g,61,y+h/2-26,6,44,'#fff');rect(g,51,y+h/2-19,26,5,'#fff');rect(g,47,y+h/2-7,34,5,'#fff');for(const x of[-13,0,13])oval(g,64+x,y+h/2+20,9,7,'#11519f')},
  クロアチア(g,y,w,h){bars(g,y,w,h,'#d6232e','#f6f6f4','#1c4a9c');const x=w/2-25,q=y+h/2-30;for(let i=0;i<5;i++)for(let j=0;j<5;j++)rect(g,x+i*10,q+j*12,10,12,(i+j)%2?'#f6f6f4':'#d6232e');for(let i=0;i<5;i++)shape(g,[[x+i*10,q],[x+i*10+2,q-13],[x+i*10+8,q-13],[x+i*10+10,q]],i%2?'#1c4a9c':'#5b93cf')},
  ガボン(g,y,w,h){bars(g,y,w,h,'#1d9a4d','#f7d11d','#3a72c0')},
  サンマリノ(g,y,w,h){bars(g,y,w,h,'#f6f6f4','#62b5e5');const x=w/2,q=y+h/2;shield(g,x,q+3,36,'#62b5e5','#d9a93c');for(const s of[-9,0,9])rect(g,x+s-2,q-8,5,15,'#f2efe4');shape(g,[[x-14,q-19],[x-9,q-32],[x,q-38],[x+9,q-32],[x+14,q-19]],'#dcae40');for(const s of[-1,1])line(g,[[x+s*24,q-14],[x+s*28,q+6],[x+s*12,q+27]],'#5f9a48',5)},
  グアテマラ(g,y,w,h){rect(g,0,y,w,h,'#f6f6f4');rect(g,0,y,w/3,h,'#4d9fd6');rect(g,w*2/3,y,w/3,h,'#4d9fd6');for(const s of[-1,1])line(g,[[w/2+s*5,y+h/2+21],[w/2+s*21,y+h/2+8],[w/2+s*19,y+h/2-15]],'#4f8a4a',5);round(g,w/2-12,y+h/2-9,24,16,2,'#efe6c4')},
  ウクライナ(g,y,w,h){bars(g,y,w,h,'#1f5fb4','#f6d32a')}
 }
 function mapBanner(name,roman,lon,lat){
  add('地図'+name,200,620,(g,w,h)=>{
   rect(g,0,0,w,372,'#f6c3a0');fade(g,0,0,w,46,[[0,'#ee7a22'],[1,'#f39a1e']]);oval(g,60,54,46,16,'#f6c3a0');oval(g,w-30,44,52,20,'#ee6f1c')
   g.save();g.beginPath();g.rect(0,48,w,324);g.clip();g.fillStyle='#ea8a61'
   for(const p of lands){g.beginPath();for(let i=0;i<p.length;i+=2){const x=100+(p[i]-lon)*2.9,y=168-(p[i+1]-lat)*3.2;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.fill()}
   g.restore();g.strokeStyle='#c93d2b';g.lineWidth=2.2;for(const r of[13,21,29,37]){g.beginPath();g.arc(100,168,r,0,TAU);g.stroke()}
   oval(g,100,168,6,6,'#c2202a');line(g,[[100,168],[100,372]],'#c2202a',2)
   rect(g,0,372,w,144,'#f7f6f2');text(g,name,w/2,410,29,'#3a3a3a',{align:'center',fit:w-20});text(g,roman,w/2,443,23,'#3a3a3a',{f:EN,w:600,align:'center',fit:w-24})
   // 小さい五つの図記号は色の並びまで。中の図柄は判読できない。
   ;['#3f9b5a','#c9313f','#d98b2c','#3a94b8','#2f6d8d'].forEach((c,i)=>rect(g,36+i*25,474,20,20,c))
   flags[name](g,516,w,104)
  })
 }
 for(const a of[['モンテネグロ','Montenegro',19.3,42.7],['スロベニア','Slovenia',14.8,46.1],['パナマ','Panama',-80,8.5],['イスラエル','Israel',35,31.5],['スロバキア','Slovakia',19.5,48.7],['クロアチア','Croatia',16,45.2],['ガボン','Gabon',11.7,-.8],['サンマリノ','San Marino',12.4,43.9],['グアテマラ','Guatemala',-90.3,15.7],['ウクライナ','Ukraine',31.4,49]])mapBanner(...a)

 const thread=['#e4314a','#f4c62c','#3fa45a','#3f7fce','#b45ac0','#f08a2c','#f4ece0','#e86ea6']
 const pick=()=>thread[floor(R()*thread.length)]
 function rosette(g,x,y,r){
  const n=[8,10,12][floor(R()*3)],a=pick(),b=pick(),c=pick()
  oval(g,x,y,r,r,'#17151b');for(let i=0;i<n*2;i++){const t=TAU*i/n/2;oval(g,x+cos(t)*r*.95,y+sin(t)*r*.95,r*.13,r*.13,i%2?'#f5efe6':'#d32f40')}
  for(let i=0;i<n;i++){const t=TAU*i/n;oval(g,x+cos(t)*r*.6,y+sin(t)*r*.6,r*.27,r*.14,i%2?a:b,t);oval(g,x+cos(t)*r*.6,y+sin(t)*r*.6,r*.13,r*.055,'#fff6de',t)}
  oval(g,x,y,r*.3,r*.3,c);for(let i=0;i<8;i++){const t=TAU*i/8;oval(g,x+cos(t)*r*.18,y+sin(t)*r*.18,r*.075,r*.045,'#fff6de',t)}oval(g,x,y,r*.08,r*.08,'#c4243b')
 }
 const slovak=(g,x,y,s,c='#eef6fb')=>{
  text(g,'slovak',x,y,96*s,c,{f:'"Trebuchet MS",Arial',w:700,fit:262*s});text(g,'a',x+318*s,y,96*s,c,{f:'"Trebuchet MS",Arial',w:700})
  oval(g,x+290*s,y-38*s,17*s,17*s,c);line(g,[[x+288*s,y-12*s],[x+287*s,y+8*s],[x+270*s,y+32*s]],c,14*s);line(g,[[x+288*s,y+6*s],[x+305*s,y+31*s]],c,13*s)
  text(g,'EXPO 2025',x,y+76*s,37*s,c,{f:EN,w:400,fit:178*s});text(g,'スロバキア',x+198*s,y+78*s,43*s,c,{w:500,fit:192*s})
 }
 add('刺繍',900,772,(g,w,h)=>{
  // 8〜9月の柄。黒地の刺繍布、白い板、木の実の鉢、左上の革色、左下のしだ。
  rect(g,0,0,w,h,'#17151b');for(let i=0;i<9;i++)rect(g,0,i*88,w*.42,82,['#e4e0d8','#d6d1c6'][i%2])
  shape(g,[[0,0],[250,0],[215,120],[120,220],[0,300]],'#b5601f');shape(g,[[0,0],[120,0],[70,110],[0,160]],'#c97a2e')
  shape(g,[[270,170],[430,60],[w,0],[w,h],[60,h],[110,640],[70,520],[150,400]],'#17151b')
  shape(g,[[520,520],[700,420],[900,470],[900,640],[640,700]],'#a51f2c')
  for(let i=0;i<150;i++){const x=80+R()*820,y=R()*h;if(x+y*.55<330||x<260&&y<330)continue;rosette(g,x,y,18+R()*38)}
  for(let i=0;i<9;i++){const t=i/9;line(g,[[0,h-10-i*26],[70+30*sin(t*3),h-60-i*30]],'#4d8a3c',9)}
  oval(g,330,300,92,92,'#d79a35');oval(g,330,296,76,74,'#7d4a1e');for(let i=0;i<17;i++)oval(g,330+52*cos(i*2.4)*Math.sqrt((i+1)/17),296+50*sin(i*2.4)*Math.sqrt((i+1)/17),17,14,['#c99a62','#b98650'][i%2]);oval(g,332,292,25,24,'#d95a3d')
  slovak(g,440,88,1.05)
 })
 add('スロベニア端末',280,500,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#2b8bb0'],[.42,'#5fa9a5'],[.55,'#4d9a63'],[1,'#1f8f46']]);ridge(g,w,190,26,h,'rgba(56,120,108,.55)');ridge(g,w,250,20,h,'rgba(35,120,76,.6)')
  rect(g,16,22,40,20,'#e9f2ef');['#3aa65b','#a8324f','#2c6fb0','#2f9a57'].forEach((c,i)=>rect(g,150+i*31,14,25,25,c))
  text(g,'Are you ready',262,142,23,'#fff',{f:EN,align:'right'});text(g,'to discover Slovenia?',262,168,23,'#fff',{f:EN,align:'right',fit:226})
  text(g,'スロベニアを',56,214,19,'#fff',{w:500});text(g,'探検しましょう',56,239,19,'#fff',{w:500});round(g,72,272,148,58,12,'#f4f8f6')
  text(g,'Start here',146,290,15,'#2d5f55',{f:EN,align:'center'});text(g,'ここからスタート',146,312,14,'#2d5f55',{w:500,align:'center'})
  text(g,'Enjoy your journey!',252,366,16,'#fff',{f:EN,align:'right'});text(g,'良い旅を！',56,392,17,'#fff',{w:500})
 })

 // 4段目　大きい映像面
 add('クイズ',580,400,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#e8dcc4'],[.12,'#4a3524'],[.17,'#e6d8bc'],[.5,'#ecdfc8'],[.86,'#e2cfae'],[.9,'#2e2a2c'],[1,'#3b3a42']])
  for(let i=0;i<80;i++)oval(g,R()*w,60+R()*280,30*R(),9*R(),'rgba(150,110,60,.06)')
  line(g,[[0,152],[106,152]],'#1c1a1c',3);line(g,[[474,152],[w,152]],'#1c1a1c',3);g.strokeStyle='#1c1a1c';g.lineWidth=5;g.beginPath();g.roundRect(106,92,368,120,58);g.stroke()
  round(g,120,104,340,96,46,'#f1a75c')
  ;['ルーマニアの選手がワールドカップに出場するためにウルグアイに到着','できませんでした。チームが彼なしで帰国すると、彼が亡くなったとい','う噂が広まり、葬儀まで行われました――実際は生きていたその選手自','身が、その葬儀に出席したのです。何が起こったのでしょうか？'].forEach((s,i)=>text(g,s,290,122+i*20,14,'#2a1c12',{align:'center',fit:306}))
  ;['彼は行きの途中、肺炎のためジェノバに残されました。','彼は自らの意思でウルグアイに長く滞在しました。','彼は帰りの旅で間違った船に乗ってしまいました。'].forEach((s,i)=>{round(g,96,234+i*38,388,30,15,'#2d2a30');text(g,s,290,250+i*38,15,'#8fd0f0',{align:'center',fit:350})})
 })
 const croatia=[13.5,45.5,14.2,45.5,14.6,45.65,15.2,45.45,15.35,45.75,15.7,45.85,15.65,46.2,16.3,46.5,16.6,46.45,17.2,46,18,45.8,18.9,45.9,19,45.5,19.4,45.2,19,44.86,18,45.1,17,45.2,16.5,45.2,15.8,45.2,15.8,44.7,16.1,44.2,16.9,43.6,17.6,43.05,18.5,42.5,18.45,42.4,17.3,42.95,16.4,43.5,15.9,43.7,15.1,44.2,14.9,44.9,14.3,45.3,13.95,44.85,13.6,45.1]
 add('気候',700,420,(g,w,h)=>{
  rect(g,0,0,w,h,'#0c0d12')
  for(let i=0;i<=14;i++)rect(g,i*50-1,0,2.4,h,'#c9ccf0');for(let i=0;i<=8;i++)rect(g,0,i*52.5-1,w,2.4,'#c9ccf0')
  ;[...'CROATIA'].forEach((s,i)=>text(g,s,25+i*50,28,43,'#fff',{f:EN,w:800,align:'center'}));text(g,'Zavižan',10,72,36,'#fff',{f:'"Times New Roman",serif',w:400,style:'italic'})
  g.save();g.beginPath();for(let i=0;i<croatia.length;i+=2)g.lineTo(196+(croatia[i]-13.5)*39,78+(46.5-croatia[i+1])*57);g.closePath();g.clip()
  const q=g.createLinearGradient(196,300,390,90);[[0,'#e23a1f'],[.28,'#f0702a'],[.46,'#f3c53c'],[.6,'#d9dc62'],[.75,'#a8d9d4'],[1,'#8fc6e0']].forEach(e=>q.addColorStop(...e));rect(g,180,60,300,270,q);g.restore()
  for(const [x,y]of[[222,190],[236,212],[252,232],[276,250],[292,262],[318,274]])oval(g,x,y,13,3.2,'#ee6a2a',.75)
  fade(g,2,158,96,210,[[0,'#3a1a90'],[.5,'#a32aa8'],[.8,'#f0702a'],[1,'#f8c33a']]);for(let i=0;i<11;i++)rect(g,4+i*9,160,3,150,i%2?'rgba(60,20,160,.5)':'rgba(240,80,170,.35)')
  oval(g,50,238,11,14,'#fbd84a');oval(g,50,292,21,44,'#f6a52e');text(g,'INSIDE THE PAVILION',50,263,9,'#2a1a5a',{f:EN,align:'center'})
  ;[['TEMPERATURE','15°C'],['RELATIVE HUMIDITY','57%'],['PRESSURE','846hPa'],['WIND SPEED','6m/s']].forEach(([a,b],i)=>{text(g,a,106,170+i*52,11,'#e6e6f4',{f:EN,w:500});text(g,b,106,188+i*52,20,'#fff',{f:EN})})
  fade(g,452,170,14,196,[[0,'#6fc4e6'],[.35,'#6fbf9c'],[.6,'#f0c03a'],[1,'#e8601f']]);text(g,'14°C',459,158,12,'#fff',{f:EN,align:'center'})
  for(let i=0;i<30;i++)oval(g,520+R()*180,10+R()*85,34*R()+8,16*R()+6,['#d9682c','#e9a33a','#2f9aa8','#7fb8a0','#c9422a'][i%5]);rect(g,500,105,200,2,'#c9ccf0')
  text(g,'ZONE',555,184,25,'#fff',{f:EN,w:500});text(g,'Dfc',555,212,27,'#fff',{f:EN,w:800});text(g,'UTC/GMT+9',508,396,14,'#fff',{f:EN,w:500});text(g,'1  5  /',520,344,45,'#fff',{f:EN,w:500})
 })
 const palm=(g,x,y,s)=>{line(g,[[x,y],[x+s*.03,y-s*.5],[x+s*.08,y-s]],'#6f5a42',s*.05);for(let i=0;i<11;i++){const a=-PI*.5+(i-5)*.42;line(g,[[x+s*.08,y-s],[x+s*.08+cos(a)*s*.33,y-s+sin(a)*s*.25],[x+s*.08+cos(a)*s*.6,y-s+sin(a)*s*.25+s*.2]],i%2?'#4c8a35':'#78ab48',s*.03)}}
 add('植林',640,360,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#7fa65a'],[.3,'#4e8f36'],[1,'#2f6f24']]);for(let i=0;i<8;i++){g.strokeStyle='rgba(236,240,232,.8)';g.lineWidth=3;g.beginPath();g.arc(330+i*42,96,30+i*3,PI,TAU);g.stroke()}
  for(let j=0;j<9;j++)for(let i=0;i<60;i++){const y=110+j*j*3.6,s=5+j*2.6;oval(g,(i+R())*w/60,y+R()*10,s,s*.6,['#6fc04a','#58ab3a','#8bd162','#3f8a2d'][floor(R()*4)],R()*3)}
  text(g,'植林、原生林の回復、河川水路の管理により、',320,300,25,'#fff',{align:'center',fit:560});text(g,'Reforestation, native forest restoration',320,332,22,'#fff',{f:EN,w:500,align:'center',fit:470})
 })
 add('密林',640,360,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#7ec4ee'],[.32,'#d9ecf2'],[.4,'#4f8f3b'],[1,'#8a6a3e']]);for(let i=0;i<16;i++)oval(g,R()*w,20+R()*70,50*R()+20,12*R()+6,'rgba(255,255,255,.72)')
  ridge(g,w,120,28,h,'#2f6b34');trees(g,0,w,120,250,520,['#2d6a2a','#4d9138','#78b24a','#1f5226'],17);shape(g,[[0,h],[0,292],[w*.4,262],[w,300],[w,h]],'#a8764a')
  for(const [x,y,s]of[[120,250,40],[210,232,34],[60,280,56]]){shape(g,[[x-s,y],[x-s*.5,y-s*.75],[x+s*.5,y-s*.75],[x+s,y]],'#a8906e');rect(g,x-s*.6,y,s*1.2,s*.5,'#6b4b33')}
  palm(g,430,320,190);palm(g,560,300,130);trees(g,0,w,322,356,90,['#5a9a3c','#7dba50'],13)
 })
 add('清流',500,360,(g,w,h)=>{
  rect(g,0,0,w,h,'#10301f');for(let i=0;i<9;i++)oval(g,60*i+20,150+i*14,64,20,'#7c7a45',.2);for(let i=0;i<70;i++)oval(g,R()*w,R()*h,8*R()+2,3*R()+1,'rgba(120,190,150,.5)',.3)
  trees(g,0,260,40,h,330,['#3f7a43','#6fa15c','#8fb978','#245a35'],20);trees(g,160,380,190,h,190,['#7fa565','#a3bd85','#3f7a43'],18);for(const [x,y]of[[410,146],[250,192],[436,236]])oval(g,x,y,28,6,'#bfd9ea',.35)
  rect(g,8,10,52,26,'#eef2ee');text(g,'I FEEL',12,17,10,'#5a6a5c',{f:EN,w:700});text(g,'SLOVENIA',12,29,10,'#4d8f45',{f:EN,w:700,fit:44})
 })
 const glyphs=[...'間国光々のGEAKB','א','ב','ש','מ','ע','ר']
 function drift(g,x,y,w,h,n,hot){for(let i=0;i<n;i++){const s=9+R()**3*46;text(g,glyphs[floor(R()*glyphs.length)],x+R()*w,y+R()*h,s,hot?['#f2f2f6','#e8566a','#b77ae8','#7fa8f0'][floor(R()*4)]:['#bfe0ff','#4fa4f0','#2467c8'][floor(R()*3)],{w:500})}}
 add('架け橋',640,360,(g,w,h)=>{
  rect(g,0,0,w,h,'#0a0b0f');oval(g,300,190,250,130,'rgba(60,62,74,.35)');text(g,'新たな架け橋',290,70,31,'#e8ecff',{w:500,align:'center'});text(g,'BRIDGING HORIZONS',290,104,20,'#cfd6f2',{f:EN,w:400,align:'center'})
  drift(g,10,130,190,215,46,true);drift(g,430,30,200,300,24,true);const q=g.createRadialGradient(330,250,2,330,250,150);[[0,'#fff3c8'],[.08,'#ffb440'],[.3,'rgba(214,82,22,.5)'],[1,'rgba(120,20,10,0)']].forEach(e=>q.addColorStop(...e));rect(g,180,100,300,260,q);rect(g,170,249,330,2.4,'rgba(255,150,90,.75)')
  for(let i=0;i<120;i++)oval(g,R()*w,R()*h,1.7*R()+.4,1.7*R()+.4,['#ffb27a','#9fc4ff','#f07aa8'][i%3])
 })
 add('レジリエンス',360,400,(g,w,h)=>{
  rect(g,0,0,w,h,'#05080f');text(g,'レジリエンス',86,62,34,'#59bcf4',{w:500});text(g,'RESILIENCE',88,96,18,'#59bcf4',{f:EN,w:500});drift(g,20,130,220,240,40)
  for(let i=0;i<620;i++){const a=R()*TAU,r=R()**.6;oval(g,232+cos(a)*r*96,226+sin(a)*r*46+20*sin(a*3),1.6,1.2,['#2b7fe0','#6cc4ff','#174f9e'][i%3])}for(let i=0;i<14;i++)line(g,[[150+R()*170,190+R()*80],[150+R()*170,190+R()*80]],'rgba(90,170,255,.4)',1)
 })

 // 5段目
 add('湖の天井',640,330,(g,w,h)=>{
  rect(g,0,0,w,h,'#4d5f58');for(let i=0;i<2600;i++){const a=R()*TAU,r=70+R()*380,x=320+cos(a)*r*1.05,y=150+sin(a)*r*.52;line(g,[[x,y],[x+cos(a)*(7+r*.05),y+sin(a)*(5+r*.03)]],['#6e8078','#3b4d48','#8b988c','#55695c'][i%4],2)}
  oval(g,320,120,150,42,'#5c7f86');shape(g,[[60,150],[180,132],[300,150],[440,138],[600,160],[640,176],[640,206],[470,196],[330,214],[150,188],[0,176],[0,150]],'#4f97a6')
  for(const [x,y,a,b]of[[170,146,120,16],[470,150,130,20]]){oval(g,x,y,a,b,'#73877c');for(let i=0;i<120;i++)line(g,[[x+(R()*2-1)*a*.92,y+b*.4],[x+(R()*2-1)*a*.92,y-b*.5]],'rgba(60,82,74,.32)',2)}
 })
 add('湖畔',900,330,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#5aa6e6'],[.3,'#b9dcf2'],[.34,'#2f9fc4'],[1,'#148a80']]);ridge(g,w,86,16,118,'#4f8f86',2);shape(g,[[0,30],[150,60],[330,98],[430,112],[0,250]],'#c3b768');shape(g,[[0,72],[210,86],[400,112],[330,180],[0,260]],'#5f9a45')
  trees(g,0,330,110,240,330,['#2f6d2a','#4d8f35','#74a84a','#1f5424'],20);shape(g,[[0,h],[0,268],[190,250],[372,150],[425,164],[330,h]],'#b5b8b6');for(let i=0;i<260;i++)oval(g,40+R()*310,190+R()*140,6*R()+2,4*R()+2,['#dcdedc','#8f9494','#b9bcba'][i%3]);shape(g,[[200,240],[350,166],[390,170],[260,276]],'#5f9a45')
  rect(g,292,120,44,74,'#c9c3b3');shape(g,[[288,120],[300,92],[312,120]],'#b5402f');shape(g,[[318,120],[329,88],[340,120]],'#b5402f');for(let i=0;i<200;i++)rect(g,430+R()*460,130+R()*190,26*R()+6,1.3,'rgba(190,240,232,.4)')
  slovak(g,640,42,.42)
 })
 add('宮殿の門',330,330,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#7ab9e6'],[1,'#bfe2ee']]);rect(g,30,110,270,130,'#dfeaf0');shape(g,[[24,112],[60,82],[270,82],[306,112]],'#8fb0c4');for(let i=0;i<9;i++)for(let j=0;j<3;j++)rect(g,44+i*28,124+j*38,13,22,'#7fa4bc');shape(g,[[130,84],[165,58],[200,84]],'#dfeaf0')
  for(let i=0;i<17;i++)line(g,[[8+i*19.6,40+18*abs(cos(i*.39))],[8+i*19.6,h]],'#26343c',3);for(const x of[82,248])for(let i=0;i<4;i++){g.strokeStyle='#26343c';g.lineWidth=4;g.beginPath();g.arc(x,190,16+i*17,0,TAU);g.stroke();oval(g,x+cos(i*1.6)*46,190+sin(i*1.6)*46,10,6,'#d1a23e',i)}
 })
 add('城',330,330,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#3f86d2'],[.5,'#b7d6ea'],[.56,'#6fa06a'],[1,'#3f8f3a']]);ridge(g,w,160,14,h,'#4f7f8c',2);ridge(g,w,236,14,h,'#5fa045')
  shape(g,[[20,250],[36,150],[70,140],[74,120],[96,118],[100,160],[150,168],[156,92],[182,92],[188,160],[250,172],[262,196],[300,204],[310,262]],'#a8987a');for(let i=0;i<60;i++)rect(g,40+R()*250,165+R()*80,7*R()+3,4,'rgba(80,66,48,.4)');shape(g,[[152,92],[169,64],[186,92]],'#8f8468');for(let i=0;i<8;i++)rect(g,52+i*30,186,6,11,'#4a4236')
 })
 add('ティターノ',500,300,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#3f7fd6'],[.55,'#a9cdf0'],[1,'#e2ecf2']]);ridge(g,w,190,12,h,'#7f9fc0',2);shape(g,[[0,h],[0,230],[90,206],[170,150],[205,96],[250,122],[292,70],[330,120],[380,104],[430,176],[w,214],[w,h]],'#5f7f58');shape(g,[[176,150],[205,98],[250,124],[292,72],[330,122],[380,106],[424,172],[300,206]],'#a59d8c')
  for(const [x,y]of[[205,98],[292,72],[380,106]]){rect(g,x-9,y-30,18,34,'#cfc3a6');for(let i=0;i<3;i++)rect(g,x-10+i*8,y-36,5,7,'#cfc3a6')}trees(g,0,w,226,h,190,['#3f6f3f','#5f8f4f','#7ba862'],15)
 })
 add('青い山',330,250,(g,w,h)=>{fade(g,0,0,w,h,[[0,'#3f8fe8'],[.5,'#1f6fdc'],[1,'#1558c4']]);shape(g,[[0,74],[60,52],[110,62],[150,30],[166,40],[196,36],[240,62],[330,56],[330,96],[200,88],[0,112]],'rgba(24,62,120,.75)');rect(g,144,18,7,16,'#24487c');rect(g,192,26,7,14,'#24487c')})
 add('ガボンの森',640,240,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#3f94b8'],[.3,'#9fcfe0'],[.36,'#24606c'],[1,'#123c40']]);for(let i=0;i<14;i++)oval(g,R()*w,14+R()*50,70*R()+20,9*R()+4,'rgba(230,246,250,.5)');ridge(g,w,72,12,h,'#2f6f80',2);ridge(g,w,96,10,h,'#24606a',3);trees(g,0,w,104,h,760,['#1c5250','#2c6f5f','#3f8a6a','#143f42'],16)
 })
 add('木の幹',230,330,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#4fc23a'],[.5,'#7be04f'],[1,'#1f6f24']],true);for(let i=0;i<40;i++)oval(g,R()*w,R()*h,22*R(),22*R(),'rgba(210,255,160,.14)')
  shape(g,[[34,0],[196,0],[184,120],[190,240],[212,h],[18,h],[40,240],[46,120]],'#6b5a30');for(let i=0;i<70;i++){const x=44+R()*142;line(g,[[x,R()*120],[x+8*R()-4,150+R()*170]],i%2?'rgba(40,30,12,.45)':'rgba(170,150,84,.4)',2.4)}
  // 洞の中の人物は再演しない。洞の輪郭と木肌の板目まで。
  oval(g,115,150,48,74,'#20180c');oval(g,115,150,38,62,'#8fa58a');for(let i=0;i<9;i++)line(g,[[84+i*8,98],[86+i*7,204]],'rgba(50,66,54,.4)',2);for(let i=0;i<16;i++)line(g,[[i*15,h],[i*15+18*sin(i),h-44]],'#3f9a34',5)
 })

 // 6段目
 add('大凧',340,340,(g,w)=>{
  // スンパンゴの大凧。羽毛のある蛇の姿と、写真で読める三つの語。
  const m=w/2,ring=(r,c)=>shape(g,Array.from({length:12},(_,i)=>[m+r*cos(TAU*(i+.5)/12),m+r*sin(TAU*(i+.5)/12)]),c)
  ring(168,'#5a2a6c');ring(158,'#7a2440');ring(150,'#17201a')
  // 外周の渦と葉。左右対称に置き、左右の端は目の形の飾り。
  const drop=(x,y,l,r,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(-l*.1,-r*1.5,l*.62,-r*.7);g.quadraticCurveTo(l,0,l*.62,r*.7);g.quadraticCurveTo(-l*.1,r*1.5,-l,0);g.fill();g.restore()}
  const hue=['#c92f38','#f0862c','#f2c63a','#4d8f3f','#3f6fb0','#a98ad0','#d9502f','#7fb84a']
  for(const e of[1,-1]){const X=v=>m+e*(v-m),A=a=>e>0?a:PI-a
   for(let i=0;i<34;i++){const a=-1.5+3*i/33;drop(X(m+138*cos(a)),m+138*sin(a),14,4.6,A(a+1.35),hue[i%8]);drop(X(m+119*cos(a+.04)),m+119*sin(a+.04),15,5,A(a+.5),hue[(i*3+2)%8])}
   for(let i=0;i<22;i++){const a=-1.45+2.9*i/21,r=96+8*sin(i*2);drop(X(m+r*cos(a)),m+r*sin(a),14,4.8,A(a-.5),hue[(i*5+4)%8]);oval(g,X(m+(r-15)*cos(a+.08)),m+(r-15)*sin(a+.08),4,4,hue[(i+1)%8])}
   for(const [l,r,c]of[[46,17,'#a98ad0'],[38,13,'#f0862c'],[30,10,'#17201a'],[20,7,'#4d8f3f'],[10,4,'#3f6fb0']])oval(g,X(282),152,l*.62,r,c)
   for(let i=0;i<4;i++)drop(X(m+18+i*13),100-6*i,17,5,A(-1.2+i*.28),['#c92f38','#a98ad0','#4d8f3f','#f0862c'][i])
  }
  // 蛇の姿の神。頭の後ろに尖った緑の花弁、白い腹を見せて巻く胴、緑の渦の尾。
  oval(g,190,186,62,58,'#17201a')
  for(let i=0;i<9;i++){const a=-2.0+i*.36;drop(208+36*cos(a),146+36*sin(a),26,10,a,i%2?'#6fae48':'#3f8f3c');drop(208+34*cos(a),146+34*sin(a),17,3,a,'#cfe08a')}
  for(let i=0;i<15;i++){const a=-.25+i*.19,x=192+54*cos(a),y=202+58*sin(a);oval(g,x,y,18,15,i%2?'#4d9a3e':'#5fae4a',a);oval(g,x-15*cos(a),y-15*sin(a),12,6,i%2?'#f0e2c0':'#d8b98a',a)}
  for(let i=0;i<6;i++)drop(124+i*5,184+i*9,20,6,-2.3-i*.22,i%2?'#7fbf58':'#3f8a3a')
  oval(g,166,214,27,25,'#2f7a38');line(g,Array.from({length:22},(_,i)=>{const a=i*.55,r=22-i;return[166+r*cos(a),214+r*sin(a)]}),'#8fce5c',3.5)
  shape(g,[[132,136],[150,128],[182,128],[206,132],[222,150],[214,168],[190,164],[158,156],[138,150]],'#4f9a4a');shape(g,[[136,150],[150,150],[196,164],[204,174],[172,186],[132,190],[122,184],[150,176],[170,168]],'#e9b93a');shape(g,[[140,153],[166,160],[186,168],[166,176],[134,184],[146,172]],'#8f1f2c')
  for(let i=0;i<5;i++){shape(g,[[142+i*9,152+i*2.6],[146+i*9,166+i*1.6],[150+i*9,154+i*2.6]],'#f6efd8');shape(g,[[140+i*9,183-i*2],[145+i*9,172-i*1],[149+i*9,181-i*2]],'#f6efd8')}
  line(g,[[134,188],[120,190],[110,184],[114,178]],'#c92f38',6);oval(g,196,146,11,11,'#c92f38');oval(g,196,146,7,7,'#f2c63a');oval(g,196,146,3.4,3.4,'#1c1c1c');line(g,[[138,136],[134,128],[142,122],[150,128]],'#3f7fb8',6);line(g,[[214,140],[226,132],[232,142],[224,150],[218,144]],'#3f7fb8',5)
  ;[...'GUATEMALA'].forEach((e,i)=>{const a=(i-4)*.145;g.save();g.translate(m+132*sin(a),m+14-132*cos(a));g.rotate(a);text(g,e,0,0,27,'#f4ecd8',{f:'"Times New Roman",serif',w:700,align:'center'});g.restore()});text(g,'Sumpango',m,82,23,'#f4ecd8',{f:'"Brush Script MT","Snell Roundhand",cursive',w:600,align:'center'});text(g,'Quetzalcoatl',92,216,16,'#f4ecd8',{f:'"Brush Script MT","Snell Roundhand",cursive',w:600,align:'center'})
 })
 function weave(g,w,h,ground,colors,row){
  rect(g,0,0,w,h,ground);let k=0
  for(let y=6;y<h-8;y+=row){const kind=k%4,c=colors[k%colors.length],e=colors[(k+1)%colors.length];k++
   if(kind===0)for(let x=0;x<w;x+=16)shape(g,[[x+8,y],[x+15,y+row*.4],[x+8,y+row*.8],[x+1,y+row*.4]],(x/16)%2?c:e)
   else if(kind===1){rect(g,0,y+row*.3,w,3,c);for(let x=4;x<w;x+=20){rect(g,x+5,y+row*.36,3,row*.4,e);oval(g,x+6,y+row*.3,6,4,c)}}
   else if(kind===2)line(g,Array.from({length:floor(w/8)+1},(_,i)=>[i*8,y+(i%2?row*.65:row*.2)]),c,3.4)
   else for(let x=0;x<w;x+=12)rect(g,x,y+row*.3,7,row*.36,(x/12)%3?c:e)}
 }
 add('織物白',260,330,(g,w,h)=>{weave(g,w,h,'#ece5d6',['#d99b26','#8a2f5a','#6b4aa0','#b8324a'],26);rect(g,84,0,3,h,'#8a2f4a');rect(g,174,0,3,h,'#8a2f4a')})
 add('織物青',260,330,(g,w,h)=>{weave(g,w,h,'#17171f',['#2f7fa8','#2f9a8a','#7a4fa8','#3f6fc0'],22);rect(g,0,0,46,h,'rgba(12,12,18,.75)');rect(g,214,0,46,h,'rgba(12,12,18,.75)')})
 add('織物帯',300,180,(g,w,h)=>{rect(g,0,0,72,h,'#b52a3a');for(let i=0;i<9;i++)rect(g,4+i*8,0,1.6,h,'#e8d5c8');g.save();g.translate(74,0);g.beginPath();g.rect(0,0,156,h);g.clip();weave(g,156,h,'#3a2f44',['#4f9a6a','#b85a9a','#d8c05a','#7f7fd0'],24);g.restore();rect(g,232,0,68,h,'#c9b72f');for(let i=0;i<9;i++)rect(g,236+i*8,0,1.6,h,'#6f7a2a')})
 add('館内図',480,340,(g,w,h)=>{
  // 会期写真の館内図。上が正面。寸法と順はこの図を基準にした。
  rect(g,0,0,w,h,'#f4f4f0');text(g,'コモンズC　館内MAP',w/2,20,24,'#1a1a1a',{w:700,align:'center'});rect(g,14,42,452,284,'#fbfbe8');g.strokeStyle='#9a9a94';g.lineWidth=3;g.strokeRect(14,42,452,284)
  const cell=(x,y,q,b,s,e)=>{rect(g,x,y,q,b,'#f0962c');text(g,s,x+q/2,y+b*.38,14,'#fff',{align:'center',fit:q-8});text(g,e,x+q/2,y+b*.76,10,'#fff',{f:EN,align:'center'})}
  ;[['クロアチア','Croatia'],['ガボン','Gabon'],['サンマリノ','San Marino'],['グアテマラ','Guatemala'],['ウクライナ','Ukraine']].forEach((e,i)=>cell(18,48+i*42,98,39,...e))
  ;[['モンテネグロ','Montenegro'],['スロベニア','Slovenia'],['パナマ','Panama'],['イスラエル','Israel'],['スロバキア','Slovakia']].forEach((e,i)=>cell(368,48+i*42,94,39,...e))
  for(const [x,y,a,b]of[[164,108,'クロアチア','ガボン'],[164,174,'サンマリノ','グアテマラ'],[328,108,'モンテネグロ','スロベニア'],[328,174,'パナマ','イスラエル']]){oval(g,x,y,42,25,'#f5b98a');text(g,a,x-6,y-9,10,'#7a4522',{align:'center'});text(g,b,x+8,y+11,10,'#7a4522',{align:'center'})}
  oval(g,246,122,31,31,'#ef8fc0');text(g,'センター',246,116,10,'#fff',{align:'center'});text(g,'ステージ',246,129,10,'#fff',{align:'center'})
  shape(g,[[192,200],[290,200],[298,248],[184,248]],'#f0962c');text(g,'ウルグアイ',241,218,15,'#fff',{align:'center'});text(g,'Uruguay',241,236,11,'#fff',{f:EN,align:'center'});shape(g,[[160,212],[188,212],[182,248],[160,248]],'#f0962c');shape(g,[[294,212],[326,212],[326,248],[300,248]],'#f0962c');text(g,'ウクライナ',172,230,7,'#fff',{align:'center'});text(g,'スロバキア',311,230,7,'#fff',{align:'center'})
  rect(g,16,274,238,50,'#b9bac0');rect(g,256,274,27,50,'#e9562f');text(g,'AED',269,290,9,'#fff',{f:EN,align:'center'});rect(g,285,274,60,50,'#a9c9ec');rect(g,347,274,52,50,'#c8dba0');rect(g,401,274,52,50,'#f2b4c4');rect(g,454,274,11,50,'#b9bac0')
  oval(g,246,58,9,9,'#e0383a');shape(g,[[238,62],[254,62],[246,76]],'#e0383a');text(g,'現在地',246,84,9,'#333',{align:'center'});for(const x of[186,312])for(const s of[-1,1])line(g,[[x,42],[x+s*9,32],[x+s*9,42]],'#c9403a',2)
 })
 add('共生',500,340,(g,w,h)=>{
  // 見出しと、二枚の写真で読めた文だけを文字にし、反射で読めない所は行の帯に留める。
  // 下地は壁の濃淡に合わせる。左は高さ2.38〜0.92m、右は2.15〜1.18mの範囲。
  fade(g,0,0,305,h,[[0,'#8e9599'],[.26,'#959ca1'],[.945,'#a2abb3'],[1,'#a3acb4']]);fade(g,305,0,195,h,[[0,'#929a9f'],[.155,'#959ca1'],[1,'#a0a9b0']])
  const c='#e6ebed',d='#bcc3c8';text(g,'共生を祝う',6,16,19,c,{w:500})
  const em=11.4,right=6+24*em,put=(y,rows)=>rows.forEach(([a,b=''],i)=>{
   const v=y+i*16.2,from=6+a.length*em+5,to=right-b.length*em-5;text(g,a,6,v,em,c,{w:400,fit:a.length*em});if(b)text(g,b,right-b.length*em,v,em,'#cfd6da',{w:400,fit:b.length*em});if(b!=='　'&&to-from>14)rect(g,from,v-2,to-from,3.2,d)
  })
  put(44,[['モンテネグロでは、山々はただ'],['く、物語を語ります。川は','は'],['人々をつなぎます。','では'],['なく、世界を迎え入れ','自然と人間が'],['切り離せない存在','が何世紀にもわ'],['たってこの土地と人','形作ってきました。　']])
  put(150,[['ここは、違いがただ','入れられるのではなく、祝福'],['される場所。過去が','石の壁を通してささやき、未'],['来が団結の力によ','築かれる場所。共に生きるこ'],['とを祝う　という','モンテネグロの本質です。'],['自然と人々、伝統と','多様性とアイデンティティ'],['が融合し、驚くべきも','生み出します。　　　　']])
  put(256,[['アドリア海に沈む夕日、','そびえる山々が落とす'],['影、人々のあたたかい笑','そのすべてが、モンテ'],['ネグロの歴史、文化、そして','ます。伝統に'],['深く根ざしながらも、世界へと','特'],['別な旅を体験してください。ヨーロッパの','秘'],['密、モンテネグロがあなたを待っています。','　']])
  text(g,'Celebrating Togetherness',316,16,13,c,{f:EN,w:600,fit:178});unread(g,316,36,176,25,11.6,d)
 })
 add('嘆きの壁',300,340,(g,w,h)=>{
  rect(g,0,0,w,h,'#1f4fae');rect(g,8,0,284,156,'#8d8a80');for(let j=0;j<5;j++)for(let i=0;i<5;i++)round(g,10+i*60-(j%2)*28,2+j*31,56,28,4,['#a5a196','#b5b0a2','#969183'][(i*3+j)%3])
  ;['イスラエルには、','願いを書いたメモを嘆きの','壁に挟む伝統があります。'].forEach((s,i)=>text(g,s,24,46+i*36,23,'#fff',{w:600,fit:250}))
  ;['エルサレム旧市街の中心にそびえ立つ嘆きの壁（西壁）は、約2000年前に','建てられた古代ユダヤ神殿の遺構です。何世代にもわたり、ユダヤ教徒で','あるか否かにかかわらず、世界中から訪れる何百万人もの人々が、小さな','メモをこの古代の石壁の間に挟み込むという伝統を受け継いできました。','この神聖な場所を通じて、自らの最も切実な祈りを神へと直接届けるとい','う慣習が、時代を超えて受け継がれています。'].forEach((s,i)=>text(g,s,24,190+i*22,11,'#e9effb',{w:500,fit:i===5?165:252}))
 })
 add('城さがし',400,320,(g,w,h)=>{
  rect(g,0,0,w,h,'#2a8ad6');oval(g,200,18,9,12,'#eef6fb');text(g,'Find your slovak castle',200,48,20,'#fff',{f:EN,w:700,align:'center'})
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){const x=66+i*47,y=74+j*66;rect(g,x,y,38,54,'#f4f8fb');oval(g,x+19,y+16,5.4,6.6,'#d8303a');line(g,[[x+19,y+26],[x+18,y+34],[x+11,y+46]],'#2a78c0',4);line(g,[[x+18.5,y+33],[x+27,y+46]],'#2a78c0',4)}
  slovak(g,164,284,.21)
 })
 add('水の床',300,300,(g,w,h)=>{rect(g,0,0,w,h,'#1d86a8');for(let i=0;i<420;i++)oval(g,R()*w,R()*h,24*R()+4,7*R()+2,['rgba(10,70,110,.35)','rgba(120,220,226,.3)','rgba(24,120,140,.4)','rgba(210,250,250,.16)'][i%4],-.5)})
 add('札',200,140,(g,w,h)=>{
  // 商品札。バーコードの帯と青い線。右は展示箱の説明札で、書き出しの一文だけが読める。
  rect(g,0,0,w,h,'#f4f4f2');rect(g,8,14,60,4,'#1d59b8');for(let i=0,x=10;x<66;i++){const s=1+R()*3;rect(g,x,24,s,48,'#26262a');x+=s+1+R()*2}rect(g,84,0,2,h,'#c9b52a')
  text(g,'ヘビー級チャンピオン、オレクサンドル・',92,16,8,'#333',{w:500,fit:102});text(g,'ウシクのサイン入りヘルメットは、',92,28,8,'#333',{w:500,fit:92});unread(g,92,40,100,7,9,'rgba(60,60,64,.55)');shape(g,[[96,112],[104,112],[112,121],[104,130],[96,130]],'#f0b21c');text(g,'DTEK',116,122,18,'#1c1c1c',{f:EN,w:900})
 })
 add('モンテネグロ端末',110,260,(g,w,h)=>{fade(g,0,0,w,h,[[0,'#26301f'],[.4,'#6f7f3a'],[1,'#8d8a78']]);g.strokeStyle='#eee';g.lineWidth=2;g.beginPath();g.arc(55,26,9,0,TAU);g.stroke();text(g,'i',55,27,12,'#eee',{f:EN,align:'center'});unread(g,28,56,54,3,12,'rgba(240,240,230,.6)');oval(g,55,190,40,46,'rgba(230,214,196,.35)')})

 // 7段目
 add('群島',400,230,(g,w,h)=>{
  fade(g,0,0,w,h,[[0,'#7fb8d8'],[.12,'#4f8fae'],[.3,'#2f8fb8'],[1,'#1c7fae']])
  // 上に森の陸地、左に小島、右下へ伸びる大きな島。右岸は浅瀬の明るい青緑と細い浜。
  ridge(g,w,26,7,46,'#2f5f4c',5);shape(g,[[80,50],[150,40],[250,46],[330,40],[400,44],[400,60],[320,64],[240,58],[170,66],[110,60]],'#5f9a4a')
  const isle=(q,scale,n)=>{const cx=q.reduce((s,e)=>s+e[0],0)/q.length,cy=q.reduce((s,e)=>s+e[1],0)/q.length,grow=(k,x=0,y=0)=>q.map(([a,b])=>[cx+(a-cx)*k+x,cy+(b-cy)*k+y]);shape(g,grow(1.16,5,4),'#3fb8b8');shape(g,grow(1.05,2,3),'#c9c39a');shape(g,q,'#2f6f34');g.save();g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();const X=q.map(e=>e[0]),Y=q.map(e=>e[1]);trees(g,min(...X),max(...X),min(...Y),max(...Y),n,['#3f8a3a','#56a046','#2c6e34','#6bb050'],scale);g.restore()}
  isle([[44,118],[62,104],[92,100],[128,96],[150,104],[138,118],[104,124],[66,130]],9,70);isle([[70,146],[96,132],[124,134],[118,150],[88,158]],8,40)
  isle([[96,214],[112,190],[150,176],[170,160],[206,150],[236,132],[262,126],[282,112],[318,104],[334,116],[326,134],[340,150],[314,170],[290,176],[272,196],[236,206],[214,228],[150,230],[112,230]],12,260)
 })
 add('クロアチア看板',900,90,(g,w,h)=>{
  rect(g,0,0,w,h,'#1b1822');[...'CROATIAクロアチア'].forEach((s,i)=>{const x=6+i*74.2;rect(g,x,8,68,74,'#4a3f63');rect(g,x+3,11,62,68,'#241d33');text(g,s,x+34,47,50,'#f3d9ff',{f:i<7?EN:JP,w:700,align:'center'})})
 })
 add('気候多様性',260,250,(g,w,h)=>{
  rect(g,0,0,w,h,'#eeeeec');for(let i=0;i<9;i++){g.strokeStyle='#333';g.lineWidth=1;g.strokeRect(10,12+i*22,11,22);if(i%3)g.strokeRect(21,12+i*22,11,22)}
  const q=g.createLinearGradient(80,0,200,0);[[0,'#4a9ad0'],[.4,'#8a5ab0'],[.7,'#d0663a'],[1,'#d9a03a']].forEach(e=>q.addColorStop(...e));text(g,'気候多様性',134,24,27,q,{f:'"Hiragino Mincho ProN","Yu Mincho",serif',align:'center'})
  g.strokeStyle='#333';g.strokeRect(66,40,136,17);text(g,'クロアチアのパビリオンへようこそ！',134,49,10,'#222',{align:'center',fit:130})
  ;['革新的なインスタレーションではクロアチアの気候を','リアルタイムで体験できます！'].forEach((s,i)=>text(g,s,134,72+i*13,8.5,'#222',{align:'center'}))
  ;['クロアチア館では、まるでクロアチアの今の天気をそのまま体験できるような、','面白いパビリオンをやっています。クロアチア全国にある45の気象観測所から送','られてくるデータを使って、5つの違う気候ゾーンの今の気温を再現しています。','なんと、13キロメートルものパイプと3トン以上の水を使ったハイテクな冷暖房シ','ステムで、クロアチアの今の気温をそのまま室内に作り出しています。','さらに、画面の下にあるQRコードをスマホで読み取ると、自分の体の熱を写し','たサーモグラフィー写真をダウンロードできます。'].forEach((s,i)=>text(g,s,40,106+i*11,6.6,'#333',{w:500,fit:210}))
  for(const x of[44,148]){rect(g,x,190,94,50,'#26282b');for(let i=0;i<14;i++)line(g,[[x+47+(i-7)*3,204],[x+4+i*6.6,238]],'#8f9498',1)}
 })
 add('グアテマラ地図',260,250,(g,w,h)=>{
  rect(g,0,0,w,h,'#3f9fc9');round(g,64,12,34,30,10,'#2d2a6a');oval(g,74,26,4,4,'#f4f4f4');oval(g,88,26,4,4,'#f4f4f4');text(g,'GUATEMALA',110,28,20,'#eef6f8',{f:EN,w:900,fit:120})
  oval(g,66,96,40,40,'#7cc0d8');g.save();g.beginPath();g.arc(66,96,39,0,TAU);g.clip();g.fillStyle='#e9dcc6';for(const p of lands.slice(4)){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(66+(p[i]+85)*.72,96-(p[i+1]-14)*.8);g.closePath();g.fill()}g.restore()
  shape(g,[[150,150],[196,150],[196,92],[226,92],[226,150],[238,176],[206,214],[168,206],[140,186]],'#2f8a94')
  for(const [x,y,a,b,c]of[[196,122,'RAINFOREST','COBÁN','#2f7a55'],[126,152,'HIGHLAND','HUEHUE','#c0342e'],[130,206,'VOLCANIC','SAN MARCOS','#c0342e']]){shape(g,[[x,y-16],[x+26,y],[x,y+16],[x-26,y]],c);text(g,a,x,y-6,6,'#fff',{f:EN,align:'center'});text(g,b,x,y+4,9,'#fff',{f:EN,w:800,align:'center',fit:42})}
 })
 add('イザヤ',260,250,g=>{
  // 石への投影。写真では縦に傾いて見える四行を、読む向きに直す。
  ;['「あなたがたは弱った手を強くし','よろめくひざを健やかにせよ','心おののくものに言え','"強くあれ、恐れてはならない"」','（聖書・イザヤ書）'].forEach((s,i)=>text(g,s,i===4?120:14,50+i*32,16.5,'#fff3c2',{w:700}))
 })
 add('心身',300,60,g=>{text(g,'心身の若返り',6,18,22,'#dfe3e2',{w:500});text(g,'Rejuvenation of Body and Mind',6,45,18,'#dfe3e2',{f:EN,w:600,fit:288})})
 add('心の家',340,60,g=>{text(g,'心を理解してくれる家',6,18,22,'#cfd4d3',{w:500});text(g,'A Home That Knows Your Heart',6,45,18,'#cfd4d3',{f:EN,w:600,fit:300})})
 add('手作り',300,60,(g,w,h)=>{rect(g,0,0,w,h,'#5f9364');text(g,'手作りの未来',4,31,46,'#f2f6f0',{fit:w-8})})
 add('山を感じる',240,80,g=>{text(g,'1—',6,14,14,'#fff',{f:FU,w:500});text(g,'FEEL THE MOUNTAIN',6,38,20,'#fff',{f:FU,w:500,fit:226});text(g,'山を感じる',150,64,15,'#fff',{w:500})})
 add('棚の画面',480,240,(g,w,h)=>{
  // 金色の棚に並ぶ小画面。緑の競技場、港の街、牧場、室内。
  rect(g,0,0,240,120,'#3f9a3a');for(let i=0;i<8;i++)rect(g,i*30,0,15,120,'#57b04a');line(g,[[120,0],[120,120]],'#eef6e8',2);g.strokeStyle='#eef6e8';g.lineWidth=2;g.beginPath();g.arc(120,60,24,0,TAU);g.stroke()
  g.save();g.translate(240,0);fade(g,0,0,240,120,[[0,'#8fc0e0'],[.45,'#dbe8ee'],[.5,'#3f7fa0'],[1,'#2f6584']]);for(let i=0;i<15;i++)rect(g,i*16,26+R()*24,14,60-26*R(),['#b8a890','#8f8a84','#d4c8b4'][i%3]);g.restore()
  g.save();g.translate(0,120);fade(g,0,0,240,120,[[0,'#7fb8e4'],[.5,'#e2eef4'],[.54,'#8fae5a'],[1,'#5f8a3a']]);for(let i=0;i<12;i++)oval(g,R()*240,76+R()*36,7,4,'#3a2a20');g.restore()
  g.save();g.translate(240,120);fade(g,0,0,240,120,[[0,'#2f3436'],[1,'#6f7f80']]);for(let i=0;i<5;i++)rect(g,16+i*44,36,32,60,['#c98a4a','#4f8fa0','#d8cfc0'][i%3]);g.restore()
 })
 add('アルプス',400,250,(g,w,h)=>{
  // スロベニア区画の右壁。青空、雪の岩峰、暗い針葉樹の谷と湖面。
  fade(g,0,0,w,h,[[0,'#1f7fd0'],[.45,'#a8d2ee'],[1,'#cfe4f0']]);for(let i=0;i<18;i++)oval(g,R()*w,20+R()*70,60*R()+16,8*R()+4,'rgba(255,255,255,.55)',-.3)
  shape(g,[[0,150],[40,118],[86,132],[140,84],[176,104],[220,62],[262,96],[300,78],[346,118],[w,96],[w,h],[0,h]],'#8fa3b8');for(const [x,y]of[[40,118],[140,84],[220,62],[300,78],[392,100]]){shape(g,[[x,y],[x+30,y+34],[x+12,y+30],[x+4,y+52],[x-10,y+28],[x-30,y+40]],'#f4f8fb')}
  ridge(g,w,150,12,h,'#1f3f5c',3);ridge(g,w,178,9,h,'#12283f',4);fade(g,0,206,w,44,[[0,'#2f7fae'],[1,'#8fc8dc']]);rect(g,356,14,34,18,'#eef2ee');text(g,'I FEEL',359,19,7,'#5a6a5c',{f:EN,w:700});text(g,'SLOVENIA',359,27,7,'#4d8f45',{f:EN,w:700,fit:28})
 })
}
