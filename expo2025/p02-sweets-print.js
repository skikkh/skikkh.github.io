// 印刷面。写真で読めた文字だけを書き、読めない説明文は行の濃淡、二次元コードは読み取れない模様に留める。
import {fill,words,shape,dot,curve,pill,gothic,round,mincho,brush,latin} from './p02-sweets-kit.js'
const brown='#3d2115',gold='#f4c21d',ink='#2a2220',tau=Math.PI*2
let seed=1607
const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
const again=n=>{seed=n}
function glow(c,x,y,a,b,colors,ox=-.25,oy=-.3){
 const g=c.createRadialGradient(x+a*ox,y+b*oy,Math.min(a,b)*.05,x,y,Math.max(a,b));colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
 dot(c,x,y,a,b,g)
}
const down=(c,x,y,h,colors)=>{const g=c.createLinearGradient(x,y,x,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
// 読めない説明文
// 読めない文の場所の控え。線や点で文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。
function lines(){}
function code(c,x,y,s){again(77);fill(c,x,y,s,s,'#fff');const n=13,q=s/(n+2);for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(rnd()<.48)fill(c,x+q*(i+1),y+q*(j+1),q,q,'#33302f')}
// 焼き菓子。bite は左上をかじった姿
function bun(c,x,y,r,bite=false){
 glow(c,x,y,r*1.04,r*.96,['#ffedc0','#fbd28a','#eba955','#cf8433'])
 if(bite){c.save();c.globalCompositeOperation='destination-out';for(const [a,b] of [[-.5,-.9],[-.08,-.98],[-.86,-.58]])dot(c,x+a*r,y+b*r,r*.3,r*.3,'#000');c.restore()}
}
// 地の色の上でかじり跡を抜くときは、その地の色で塗る
function bitten(c,x,y,r,ground){bun(c,x,y,r);for(const [a,b] of [[-.5,-.9],[-.08,-.98],[-.86,-.58]])dot(c,x+a*r,y+b*r,r*.3,r*.3,ground)}
function moon(c,x,y,r,color='#f6d75a'){
 // 右がふくらんだ三日月
 c.beginPath();c.moveTo(x-r*.35,y-r*.94);c.bezierCurveTo(x+r*1.32,y-r*.9,x+r*1.32,y+r*.9,x-r*.35,y+r*.94);c.bezierCurveTo(x+r*.86,y+r*.62,x+r*.86,y-r*.62,x-r*.35,y-r*.94);c.closePath();c.fillStyle=color;c.fill()
}
function blossom(c,x,y,r,color='#f0b429'){for(let i=0;i<5;i++){const a=tau*i/5-1.57;dot(c,x+r*.55*Math.cos(a),y+r*.55*Math.sin(a),r*.42,r*.3,color,a)}dot(c,x,y,r*.16,r*.16,'#fff4c8')}
// 眉の濃い丸い顔。wink は片目を閉じたコック姿
function face(c,x,y,r,wink=false){
 dot(c,x,y,r,r*.72,'#fbe5cf')
 for(const s of [-1,1]){
  curve(c,[[x+s*r*.62,y-r*.17],[x+s*r*.4,y-r*.42,x+s*r*.13,y-r*.26]],'#2a1c18',r*.12)
  dot(c,x+s*r*.63,y+r*.22,r*.13,r*.12,'#f2a7a2')
  if(wink&&s<0)curve(c,[[x-r*.5,y+r*.05],[x-r*.34,y-r*.07,x-r*.2,y+r*.06]],'#2a1c18',r*.055)
  else dot(c,x+s*r*.32,y+r*.03,r*.065,r*.08,'#1d1412')
 }
 curve(c,[[x-r*.13,y+r*.27],[x,y+r*.37,x+r*.13,y+r*.27]],'#2a1c18',r*.045)
}
function moonHead(c,x,y,r,wink){
 dot(c,x,y,r*1.04,r*.98,gold,0,'#33231a',r*.045);dot(c,x-r*.05,y-r*.12,r*.86,r*.78,'#f8cd2e')
 moon(c,x+r*.03,y-r*.36,r*.12,'#fff1b0');face(c,x,y+r*.36,r*.6,wink)
}
function suit(c,x,y,s,color='#232a38'){
 dot(c,x,y,s*.5,s*.55,color);shape(c,[[x-s*.16,y-s*.42],[x+s*.16,y-s*.42],[x+s*.11,y+s*.25],[x-s*.11,y+s*.25]],'#fff')
 shape(c,[[x-s*.2,y-s*.48],[x,y-s*.36],[x+s*.2,y-s*.48],[x+s*.2,y-s*.22],[x,y-s*.34],[x-s*.2,y-s*.22]],'#e2483b')
 for(const q of [-1,1]){dot(c,x+q*s*.22,y+s*.62,s*.15,s*.17,color);dot(c,x+q*s*.53,y-s*.05,s*.15,s*.28,color,q*-.5)}
}
function chef(c,x,y,s){
 // 白い縁取りの切り抜き。x,y は足もとの中央、s は1m
 const outline=()=>{c.beginPath();c.ellipse(x,y-.77*s,.525*s,.49*s,0,0,tau);c.roundRect(x-.24*s,y-1.44*s,.56*s,.46*s,.1*s);c.roundRect(x-.18*s,y-.36*s,.37*s,.36*s,.08*s)}
 outline();c.strokeStyle='#26211f';c.lineWidth=.06*s;c.lineJoin='round';c.stroke();outline();c.fillStyle='#fff';c.fill();c.strokeStyle='#fff';c.lineWidth=.035*s;c.stroke()
 pill(c,x-.2*s,y-1.4*s,.48*s,.34*s,.07*s,'#f6f6f4','#3a3533',.012*s);pill(c,x-.17*s,y-1.1*s,.42*s,.1*s,.01*s,'#f6f6f4','#3a3533',.012*s)
 for(let i=1;i<8;i++)curve(c,[[x-.2*s+.06*s*i,y-1.32*s],[x-.2*s+.06*s*i,y-1.13*s]],'#8d8a88',.01*s)
 moonHead(c,x,y-.76*s,.475*s,true)
 pill(c,x-.13*s,y-.27*s,.27*s,.15*s,.03*s,'#fff','#2a2220',.012*s);for(const q of [-1,1])for(const j of [0,1])dot(c,x+q*.03*s,y-(.23-.05*j)*s,.01*s,.01*s,'#2a2220')
 pill(c,x-.12*s,y-.13*s,.25*s,.05*s,.01*s,'#d5402f');for(const q of [-1,1])pill(c,x+(q<0?-.11:.02)*s,y-.09*s,.1*s,.06*s,.02*s,'#d5402f','#2a2220',.01*s)
 curve(c,[[x-.2*s,y-.29*s],[x-.31*s,y-.33*s]],gold,.05*s);dot(c,x-.31*s,y-.34*s,.075*s,.04*s,gold,.3,'#2a2220',.01*s)
 for(const q of [-.05,0,.05])curve(c,[[x+.24*s,y-.42*s],[x+(.3+q)*s,y-.58*s,x+.38*s,y-.64*s]],'#3a3533',.011*s)
 curve(c,[[x+.24*s,y-.4*s],[x+.18*s,y-.27*s]],'#3a3533',.025*s)
}
function cow(c,x,y,r){
 for(const s of [-1,1])dot(c,x+s*r*.5,y-r*.92,r*.13,r*.22,'#f3dca0',s*.3)
 dot(c,x,y,r*1.02,r*.92,gold,0,'#33231a',r*.05);dot(c,x+r*.02,y+r*.2,r*.62,r*.55,'#fff')
 dot(c,x+r*.32,y+r*.02,r*.27,r*.33,'#878a92',.3);dot(c,x+r*.02,y+r*.45,r*.4,r*.24,'#fbe3d6')
 for(const s of [-1,1]){dot(c,x+s*r*.24,y+r*.08,r*.06,r*.1,'#1d1412');dot(c,x+s*r*.13,y+r*.42,r*.03,r*.04,'#8a5a50')}
}
function logo(c,x,y,s,color=ink,small=true){
 ;[['月',-1],['化',0],['粧',1]].forEach(([t,i])=>words(c,t,x+i*s*.92,y+(i?0:-s*.06),s*(i?1:.86),color,{face:brush,weight:600}))
 if(small)words(c,'TSUKIGESHO',x,y+s*.62,s*.37,color,{face:mincho,weight:500,gap:s*.03})
}
function logoDown(c,x,y,s,color=ink,arc='#f2cf3f'){
 if(arc)moon(c,x+s*.35,y+s*1.5,s*1.6,arc)
 ;['月','化','粧'].forEach((t,i)=>words(c,t,x-(i-1)*s*.16,y+s*(.75+.98*i),s,color,{face:brush,weight:600}))
 words(c,'TSUKIGESHO',x,y+s*3.12,s*.3,color,{face:mincho,weight:500})
}
// 栗。kind 0 橙、1 線、2 点、3 いが
function chestnut(c,x,y,r,kind,turn=0,tone='#dc6a24'){
 c.save();c.translate(x,y);c.rotate(turn)
 const line=()=>{c.beginPath();c.moveTo(0,-r);c.bezierCurveTo(r*.45,-r*.62,r,-r*.35,r,r*.18);c.bezierCurveTo(r,r*.72,r*.45,r*.82,0,r*.82);c.bezierCurveTo(-r*.45,r*.82,-r,r*.72,-r,r*.18);c.bezierCurveTo(-r,-r*.35,-r*.45,-r*.62,0,-r);c.closePath()}
 if(kind===3){const p=[];for(let i=0;i<22;i++){const a=tau*i/22,q=i%2?r:r*.62;p.push([q*Math.cos(a),q*.8*Math.sin(a)])}shape(c,p,tone)}
 else if(kind===0){line();c.fillStyle=tone;c.fill()}
 else{line();c.strokeStyle='#c9a25a';c.lineWidth=Math.max(1,r*.05);c.stroke();c.clip();if(kind===1)for(let i=-3;i<4;i++)curve(c,[[i*r*.28,-r],[i*r*.36,r]],'#c9a25a',Math.max(.8,r*.03));else for(let i=-5;i<6;i++)for(let j=-5;j<6;j++)dot(c,i*r*.2+(j&1)*r*.1,j*r*.2,r*.035,r*.035,'#c9a25a')}
 c.restore()
}
function nut(c,x,y,r,turn=0,light=0){
 c.save();c.translate(x,y);c.rotate(turn);const g=c.createRadialGradient(-r*.3,-r*.4,r*.05,0,0,r);g.addColorStop(0,light?'#a67246':'#75503a');g.addColorStop(.45,'#4b2c1f');g.addColorStop(1,'#1d110d')
 c.beginPath();c.moveTo(0,-r);c.bezierCurveTo(r*.8,-r*.75,r*1.05,r*.55,0,r*.82);c.bezierCurveTo(-r*1.05,r*.55,-r*.8,-r*.75,0,-r);c.fillStyle=g;c.fill();c.restore()
}
function cup(c,x,y,s){
 shape(c,[[x-s*.5,y-s],[x+s*.5,y-s],[x+s*.38,y+s*.62],[x-s*.38,y+s*.62]],down(c,x,y-s,s*1.6,['#e6efdc','#9dbf77','#4d7f37','#a9c78b']))
 dot(c,x,y-s,s*.55,s*.17,'#7fa65a',0,'#e9efe6',s*.05);again(5);for(let i=0;i<14;i++)dot(c,x+(rnd()-.5)*s*.8,y-s+(rnd()-.5)*s*.18,s*.05,s*.03,'#3c6a2a')
 dot(c,x,y-s*.12,s*.28,s*.28,'#f2f4ee');dot(c,x,y-s*.12,s*.19,s*.19,null,0,'#5b7651',s*.03)
}
function donut(c,x,y,r,cut){
 if(cut){glow(c,x,y,r,r*.86,['#f5ecd6','#efe2c5','#c79a66']);again(31);for(let i=0;i<34;i++){const a=rnd()*tau,q=Math.sqrt(rnd())*r*.76;dot(c,x+q*Math.cos(a),y+q*.86*Math.sin(a),r*.055,r*.035,'#7a5540')}}
 else{glow(c,x,y,r,r*.96,['#c79a80','#8d5c47','#55301f']);again(9);for(let i=0;i<210;i++){const a=rnd()*tau,q=Math.sqrt(rnd())*r*.95;dot(c,x+q*Math.cos(a),y+q*.95*Math.sin(a),r*.02,r*.02,'rgba(244,232,222,.6)')}}
}
function gelato(c,x,y,s){
 // 縦長のパイを挿した、くだいた栗のジェラート
 c.save();c.translate(x+s*.16,y-s*.62);c.rotate(.16);dot(c,0,0,s*.23,s*.62,'#d9843a');for(let i=0;i<4;i++)dot(c,0,0,s*(.2-.045*i),s*(.57-.09*i),null,0,'#f3b469',s*.018);c.restore()
 glow(c,x-s*.05,y+s*.02,s*.36,s*.27,['#f0dca8','#dcb877','#b98a4c']);again(3);for(let i=0;i<70;i++){const a=rnd()*tau,q=Math.sqrt(rnd());dot(c,x-s*.05+q*s*.34*Math.cos(a),y+s*.02+q*s*.25*Math.sin(a),s*.03,s*.02,rnd()<.5?'#f7ebc4':'#c09150',rnd()*3)}
 shape(c,[[x-s*.4,y+s*.14],[x+s*.3,y+s*.14],[x+s*.22,y+s*.62],[x-s*.31,y+s*.62]],'#fdfdfb','#d9d3ca',s*.01)
 pill(c,x-s*.2,y+s*.31,s*.28,s*.1,s*.03,'#d8322a');curve(c,[[x-s*.33,y+s*.2],[x-s*.25,y+s*.4,x-s*.28,y+s*.58]],'#e5702a',s*.02);curve(c,[[x+s*.23,y+s*.2],[x+s*.1,y+s*.42,x+s*.2,y+s*.56]],'#3c8ec4',s*.02)
}
function fruit(c,x,y,s){
 for(let i=-3;i<4;i++)curve(c,[[x-s*.05,y-s*.45],[x+i*s*.12,y-s*.8,x+i*s*.2-s*.05,y-s*(1.12-.07*Math.abs(i))]],i&1?'#3f7a2f':'#6a9a3a',s*.06)
 dot(c,x+s*.2,y-s*.22,s*.28,s*.33,'#d2702a',-.3);for(let i=0;i<5;i++)curve(c,[[x,y-s*(.4-.1*i)],[x+s*.44,y-s*(.3-.1*i)]],'#8c4418',s*.012)
 for(const q of [0,.1,.2])curve(c,[[x-s*.42,y-s*(.42-q)],[x-s*.4,y-s*(.12-q*.5),x-s*.05,y-s*(.1-q)]],'#f2c62e',s*.1)
 shape(c,[[x-s*.14,y-s*.42],[x+s*.12,y-s*.42],[x+s*.09,y+s*.1],[x-s*.11,y+s*.1]],'#fbeebb','#e2d9b4',s*.012);dot(c,x-s*.01,y-s*.42,s*.13,s*.035,'#fffbe6')
 dot(c,x+s*.27,y+s*.05,s*.15,s*.15,'#f08a1d');dot(c,x+s*.27,y+s*.05,s*.115,s*.115,'#f9b54a');pill(c,x-s*.42,y-s*.06,s*.2,s*.2,s*.05,'#f3f3f0')
}
const wood=(c,w,h)=>fill(c,0,0,w,h,down(c,0,0,h,['#8d7347','#b98d4c','#7a522a','#2b1c14']))
function pack(c,w,h,base,arc,label,n){
 fill(c,0,0,w,h,down(c,0,0,h,base));fill(c,0,0,w,h*.05,'rgba(255,255,255,.45)');fill(c,0,h*.95,w,h*.05,'rgba(0,0,0,.12)')
 again(n);for(let i=0;i<5;i++)blossom(c,w*(.08+.18*rnd()),h*(.15+.7*rnd()),w*.09,arc);moon(c,w*.62,h*.5,h*.33,arc);words(c,'月化粧',w*.56,h*.46,h*.22,label,{face:brush});words(c,'TSUKIGESHO',w*.56,h*.72,h*.1,label,{face:mincho})
}
const chip=(c,x,y,r)=>pill(c,x-r,y-r,r*2,r*2,r*.5,'#f1ede4')
const flower=(c,x,y,r)=>{for(let i=0;i<5;i++){const a=tau*i/5-1.57;dot(c,x+r*Math.cos(a),y+r*Math.sin(a),r*.62,r*.62,'#d5324a')}dot(c,x,y,r*.45,r*.45,'#fff')}
const sign={face:round,weight:900}

export const PRINTS=[
 // つきろーくん号。荷箱の客側。b 2.53〜6.64、高さ .72〜2.9 をそのまま写す
 ['side',1000,530,(c,w,h)=>{
  const s=w/4.11,ground='#f0c215';fill(c,0,0,w,h,ground)
  const X=v=>(v-2.53)*s,Y=v=>(2.9-v)*s,r=.115*s,put=(b,y,q)=>q?bitten(c,X(b),Y(y),r,ground):bun(c,X(b),Y(y),r)
  for(const q of [[2.83,2.62],[3.17,2.62],[3.49,2.62,1],[2.83,2.25],[3.17,2.25],[3.49,2.25],[2.83,1.9,1],[3.17,1.9],[3.49,1.9]])put(...q)
  for(let j=0;j<2;j++)for(let i=0;i<6;i++)put(3.8+.33*i,1.52-.41*j,!j&&i===2)
  for(let i=0;i<3;i++)put(2.82+.34*i,1.1)
  ;[2.62,2.25,1.88,1.51,1.1].forEach((v,j)=>{put(5.86,v,j===4);put(6.2,v,j===0)})
  words(c,'TSUKIGESHO',X(4.63),Y(1.235),.175*s,brown,{weight:800,face:latin,gap:2,max:1.35*s});chef(c,X(3.13),Y(.84),s)
 }],
 ['tsuki',400,56,(c,w,h)=>words(c,'TSUKIGESHO',w/2,h*.83,50,brown,{weight:800,face:latin,gap:4,max:w-8})],
 ['airLogo',330,170,(c,w)=>logo(c,w/2,94,88,'#3a2a17')],
 ['baseLogo',260,150,(c,w)=>{['月','化','粧'].forEach((t,i)=>words(c,t,w/2+(i-1)*72,76,74,'#f6c13a',{face:brush,weight:700,line:'#5a2c14',width:11}));pill(c,22,96,w-44,40,18,'#5a2c14');words(c,'TSUKIGESHO',w/2,127,30,'#f6c13a',{face:mincho,weight:700,max:w-60})}],
 ['doorFlag',112,400,(c,w,h)=>{fill(c,0,0,w,h,'#f6f3ee');bun(c,74,46,30);glow(c,46,72,32,18,['#ffe9bb','#eaa951','#b86c28']);dot(c,46,78,25,10,'#f1ddb0');moon(c,w/2+8,152,34,'rgba(236,205,80,.6)');logo(c,w/2,150,24,'#3a3130');fruit(c,60,352,104)}],
 ['entry',110,128,(c,w,h)=>{fill(c,0,0,w,h,'#fbfbfa');words(c,'TSUKIGESHO',w/2,20,11,'#8c7a55',{face:latin});words(c,'入口',w/2,72,42,'#1d2350',{weight:700});words(c,'Entrance',w/2,102,20,'#1d2350',{face:latin,weight:600})}],
 ['airRoad',120,24,(c,w,h)=>{fill(c,0,0,w,h,'#f4f1e8');words(c,'AIR ROAD',w/2,18,17,'#20201f',{face:latin,weight:800,max:w-12})}],
 ['ball',130,130,(c,w)=>{glow(c,w/2,w/2,60,60,['#fbd75c','#f5bf25','#e0a012']);dot(c,w/2,w/2,60,60,null,0,'#3a2710',4)}],
 ['bun',96,92,(c,w,h)=>bun(c,w/2,h/2,44)],['bite',96,92,(c,w,h)=>bun(c,w/2,h/2,44,true)],
 ['moonFace',240,180,(c,w,h)=>face(c,w/2,h/2,116)],
 ['cowFace',170,150,(c,w,h)=>{dot(c,w/2,h/2,80,72,'#fdfcfa');dot(c,w*.72,h*.36,33,42,'#8a8e97',.3);dot(c,w/2,h*.76,54,30,'#fbe6da');for(const s of [-1,1]){dot(c,w/2+s*32,h*.44,8,13,'#1d1412');dot(c,w/2+s*16,h*.74,4,5,'#8a5a50')}curve(c,[[w/2-13,h*.85],[w/2,h*.9,w/2+13,h*.85]],'#8a5a50',3)}],
 ['unaFace',200,150,(c,w,h)=>{for(const s of [-1,1]){dot(c,w/2+s*38,h*.36,7,14,'#1d1412');dot(c,w/2+s*66,h*.6,15,11,'#eab79a')}dot(c,w/2,h*.5,8,6,'#e2c793');c.beginPath();c.moveTo(w/2-46,h*.6);c.quadraticCurveTo(w/2,h*.72,w/2+46,h*.6);c.quadraticCurveTo(w/2+30,h*1.02,w/2,h*.98);c.quadraticCurveTo(w/2-30,h*1.02,w/2-46,h*.6);c.fillStyle='#a02a26';c.fill();dot(c,w/2,h*.88,20,9,'#e2766c')}],
 ['crescent',64,64,c=>moon(c,28,32,26,'#fdeb9a')],
 ['glassFace',210,170,(c,w,h)=>moonHead(c,w/2,h/2,80)],
 // うなくん号
 ['busName',330,84,(c,w,h)=>{fill(c,0,0,w,h,'#c62a24');words(c,'うなくん号',w/2,58,46,'#fdf6ec',{face:round,weight:800,gap:3});for(const x of [20,w-20])dot(c,x,h/2,6,6,'#e9d9b6')}],
 ['pie',430,132,(c,w,h)=>{fill(c,0,0,w,h,'#d3332b');pill(c,6,6,w-12,h-12,58,'#fbfaf7','#eaa92c',7);shape(c,[[158,40],[318,40],[318,92],[136,92]],'#d9372c');words(c,'うなぎ',207,79,33,'#2a0f0c',sign);words(c,'パイ',285,79,33,'#f5c443',sign);words(c,'浜名湖名産',88,60,15,'#5e5450');words(c,'夜のお菓子',88,86,15,'#5e5450');code(c,346,36,58)}],
 ['shunkado',400,150,(c,w,h)=>{fill(c,0,0,w,h,'#4d2a80');pill(c,28,10,w-56,86,40,'#fbfaf7','#eaa92c',6);flower(c,128,53,13);words(c,'春華堂',230,68,42,'#251c20',{face:brush,weight:700,gap:12});words(c,'SHUNKADO',w/2,128,15,'#cbb8e2',{face:latin,gap:9})}],
 ['gauge',150,108,(c,w,h)=>{const y=h*.86;dot(c,w/2,y,70,76,'#b98a3c');dot(c,w/2,y,63,68,'#f5eedb');for(let i=0;i<=10;i++){const a=Math.PI*(1.06+.88*i/10),q=i%5?48:42;curve(c,[[w/2+54*Math.cos(a),y+58*Math.sin(a)],[w/2+q*Math.cos(a),y+(q+4)*Math.sin(a)]],i>7?'#c9342a':'#4a3a30',2.6)}curve(c,[[w/2,y],[w/2+27,y-39]],'#c9342a',4);dot(c,w/2,y,6,6,'#5a3d22');words(c,'POWER LEVEL',w/2,h*.72,11,'#4a3a30',{face:latin});fill(c,0,h*.9,w,h*.1,'#b98a3c')}],
 ['packPink',84,96,(c,w,h)=>{fill(c,0,0,w,h,'#f3e4ea');curve(c,[[10,h-12],[w*.2,10,w-12,20]],'#c0447c',13);dot(c,w*.56,h*.62,23,25,'#7c3a62');dot(c,w*.56,h*.62,16,18,'#b98b4e');fill(c,0,0,w,6,'#fff')}],
 ['packPie',84,96,(c,w,h)=>{fill(c,0,0,w,h,down(c,0,0,h,['#efe0a8','#d6bd68','#e9d692']));pill(c,16,20,52,20,5,'#d8362b');words(c,'うなぎパイ',w/2,35,10,'#fff',{max:48});dot(c,w/2,68,28,12,'#cf8438');dot(c,w/2,68,18,6,'#eab063');fill(c,0,0,w,5,'#fbf3cf')}],
 ['boxCream',96,56,(c,w,h)=>{fill(c,0,0,w,h,'#efe4c4');again(15);for(let i=0;i<9;i++)dot(c,w*rnd(),h*rnd(),8,6,rnd()<.5?'#c5432f':'#7d5230',rnd()*3)}],
 ['boxBrown',96,40,(c,w,h)=>{fill(c,0,0,w,h,'#6b3a29');fill(c,0,4,w,2,'#c79c56');fill(c,0,h-6,w,2,'#c79c56');fill(c,w*.72,8,20,h-16,'#d9c79a')}],
 ['tag',64,88,(c,w,h)=>{fill(c,0,0,w,h,'#fdfcfa');dot(c,w/2,24,24,15,'#c98440');dot(c,w/2,22,14,8,'#e9bd77');pill(c,14,45,36,8,3,'#d3362b');lines(c,12,62,40,3,7)}],
 // 立て看板
 ['malasada',280,400,(c,w,h)=>{
  fill(c,0,0,w,h,'#151313');c.save();c.beginPath();c.rect(8,6,w-16,182);c.clip();wood(c,w,188);again(12);for(let i=0;i<120;i++){const a=rnd()*tau;curve(c,[[96+18*Math.cos(a),28+16*Math.sin(a)],[96+44*Math.cos(a),28+36*Math.sin(a)]],rnd()<.5?'#6d4b2c':'#97713f',1.3)}
  donut(c,206,80,48);donut(c,144,122,41,true);[[36,68],[44,96],[66,112],[58,142]].forEach(([x,y],i)=>nut(c,x,y,23,i*.8));fill(c,0,150,w,40,down(c,0,150,38,['rgba(21,19,19,0)','#151313']));c.restore()
  const left={align:'left'},price=(t,y)=>words(c,t,252,y,17,'#e8e4dd',{align:'right',face:mincho,weight:500}),bronze='rgba(169,132,87,.75)'
  words(c,'Malasada with',30,184,15,'#a98457',{align:'left',face:mincho});words(c,'Japanese chestnuts from Noto',30,203,15,'#a98457',{align:'left',face:mincho,max:222});words(c,'WAGURI能登 マラサダまろーん',30,220,9,'#e8e4dd',{align:'left',max:118})
  for(let i=0;i<4;i++)chip(c,158+14*i,222,5.4);price('¥600',236);price('¥700',298);price('¥800',356);price('¥20',386)
  fill(c,12,246,136,122,'#35393a');cup(c,112,292,24);cup(c,74,332,29);shape(c,[[36,250],[60,250],[55,276],[41,276]],'#a2814c')
  lines(c,162,254,86,1,6,bronze,3);words(c,'茶霞',162,272,10,'#e8e4dd',left);lines(c,162,311,86,1,6,bronze,3);words(c,'茶霞ラテ',162,329,10,'#e8e4dd',left);chip(c,204,349,6)
  words(c,'Paper bag',162,376,10,'#a98457',{align:'left',face:mincho});words(c,'和栗ショッパー',162,388,9,'#e8e4dd',left);code(c,16,372,22)
 }],
 ['gelato',280,400,(c,w,h)=>{
  fill(c,0,0,w,h,down(c,0,0,h,['#d9bfae','#e8d7cc','#f4efeb','#f7f5f2']));again(40);for(let i=0;i<60;i++){const a=rnd()*tau;curve(c,[[252+16*Math.cos(a),92+16*Math.sin(a)],[252+38*Math.cos(a),92+36*Math.sin(a)]],'#5f4336',1.4)}nut(c,248,104,28,.5,1);nut(c,238,196,27,2,1);nut(c,18,216,25,1.1,1)
  gelato(c,142,146,130);dot(c,58,54,44,44,'#fdfcfa');pill(c,38,20,40,11,4,'#d8362b');words(c,'うなぎパイ',58,55,15,ink,{weight:800});words(c,'ジェラート',58,73,15,ink,{weight:800});words(c,'〜空かける虹色スイーツ〜',58,86,5,ink,{max:54})
  ;['約','40','日'].forEach((t,i)=>words(c,t,76,146+15*i,12,ink));words(c,'熟',58,158,12,ink);words(c,'成',58,172,12,ink)
  words(c,'WAGURI',w/2,250,20,'#7d6a5e',{face:latin,weight:500,gap:2});words(c,'能登熟成焼き栗',w/2,270,16,'#4b3b33',{weight:600,gap:2});lines(c,52,282,176,3,7);words(c,'WAGURI GELATO',w/2,318,11,'#4b3b33',{face:latin,gap:1});lines(c,34,328,212,5,6);words(c,'¥900',w/2-4,384,24,'#2b2320',{face:latin,weight:500});for(let i=0;i<3;i++){dot(c,206+18*i,376,7,7,'#d7b765');words(c,['小麦','乳','大豆'][i],206+18*i,390,5,'#4b3b33')}
 }],
 ['council',280,400,(c,w,h)=>{
  fill(c,0,0,w,h,'#f5f5f3');fill(c,94,8,178,118,down(c,0,8,118,['#5f7a4c','#35502d','#7b8a63']));again(8);for(let i=0;i<60;i++)dot(c,98+170*rnd(),30+50*rnd(),4,7,['#26362a','#8fa471','#d7d8cf','#46543f'][i%4]);fill(c,8,72,84,54,down(c,0,72,54,['#c5a688','#8d5a40','#4c332a']))
  dot(c,16,30,6,7,'#3a312e');words(c,'和栗協議会',57,34,11,ink,{max:62});lines(c,10,46,76,2,7);words(c,'日本と地域',182,92,22,'#fbfbf6',{face:mincho,weight:600})
  lines(c,14,142,116,30,6.4);lines(c,148,142,116,30,6.4);dot(c,152,344,5,7,'#3a312e');lines(c,14,352,250,6,6)
 }],
 ['noto',280,400,(c,w,h)=>{
  fill(c,0,0,w,h,'#131110');dot(c,38,32,16,14,'#9a9691');words(c,'WAGURI能登 熟成焼き栗',58,37,15,'#d9d5ce',{align:'left',max:190});lines(c,76,47,130,1,5,'rgba(190,150,100,.5)');words(c,'Aged roasted chestnuts from Noto',141,51,9,'#be9664',{face:mincho,max:150})
  c.save();c.beginPath();c.rect(10,60,w-20,194);c.clip();c.translate(0,60);wood(c,w,240);[[92,38],[150,30],[204,50],[70,92],[128,72],[182,96],[222,116],[92,134],[144,124],[178,152],[118,166]].forEach(([x,y],i)=>nut(c,x,y,37,i*1.3,i%4===0));c.restore()
  lines(c,46,266,188,3,9,'rgba(226,220,210,.6)');lines(c,46,296,188,5,8,'rgba(176,138,92,.45)');words(c,'Approx.',122,353,8,'#cfcac2',{face:latin});words(c,'170g',122,364,10,'#cfcac2',{face:latin});words(c,'¥1,200',180,366,24,'#e6e1d8',{face:mincho,weight:500})
 }],
 ['menu',230,345,(c,w,h)=>{
  fill(c,0,0,w,h,'#fdfcf8');fill(c,8,8,w-16,24,'#f8edc4');words(c,'TSUKI GESHO',w/2,26,16,'#7a5b32',{face:latin,weight:700,gap:2});fill(c,14,46,92,66,'#a8713a');for(let i=0;i<12;i++)bun(c,26+22*(i%4),58+20*Math.floor(i/4),10);lines(c,116,52,96,6,10)
  bun(c,62,150,26);glow(c,40,166,26,15,['#fbe5b4','#e0a04e','#b36a2a']);dot(c,40,171,20,8,'#f0dcae');lines(c,116,136,40,6,10);dot(c,186,158,20,26,'#efe0c2');lines(c,14,206,200,3,9)
  ;['#c78d58','#a9bf6d','#d8b04e'].forEach((t,i)=>{const x=48+66*i;dot(c,x,268,19,24,'#f4f0e6');dot(c,x,256,15,15,t);shape(c,[[x-16,272],[x+16,272],[x+11,302],[x-11,302]],'#fff','#cbc3b2',1.2)});lines(c,18,318,194,2,8)
 }],
 // 和栗の車
 ['band',620,70,(c,w,h)=>{fill(c,0,0,w,h,'#2b1716');for(const q of [[30,38,30,0,.4],[92,30,26,1,-.5],[146,44,30,3,0],[210,34,28,2,.2],[272,40,31,0,-.7],[334,30,26,1,.9],[392,44,28,2,-.3],[452,34,31,3,.3],[512,38,27,0,.2],[568,32,28,1,-.2]])chestnut(c,...q)}],
 ['sidePattern',300,300,(c,w,h)=>{fill(c,0,0,w,h,'#331b1a');for(const q of [[46,56,42,1,.3],[128,34,30,0,-.4],[220,58,46,2,.2],[78,146,38,3,0],[176,140,40,0,.5],[262,156,36,1,-.4],[44,236,40,0,.1],[140,246,44,2,-.3],[238,252,42,3,.2]])chestnut(c,...q)}],
 ['bigNut',340,300,(c,w,h)=>{const x=w*.62,y=h*.56,r=108;fill(c,0,0,w,h,'#3a2120');chestnut(c,x,y,r,0,0,'#e0662a');c.save();c.beginPath();c.rect(x-r,y+r*.36,r*2,r*.45);c.clip();for(let i=0;i<20;i++)for(let j=0;j<5;j++)dot(c,x-r+i*11+(j&1)*5,y+r*.42+j*9,2.4,2.4,'#3a2120');c.restore();fill(c,w*.5-1,0,2,h,'#1b0e0e');dot(c,w*.5+9,h*.46,3,8,'#b9b3ac')}],
 ['banner',120,340,(c,w,h)=>{fill(c,0,0,w,h,'#1b2626');c.save();c.beginPath();c.rect(0,0,w,112);c.clip();wood(c,w,150);donut(c,80,40,34);donut(c,44,76,29,true);fill(c,0,84,w,30,down(c,0,84,28,['rgba(27,38,38,0)','#1b2626']));c.restore()
  chestnut(c,w/2,146,31,0,0,'#e9e6de');words(c,'JAPAN',w/2,140,9,'#1b2626',{face:latin});words(c,'WAGURI',w/2,151,11,'#1b2626',{face:latin,weight:800});words(c,'COUNCIL',w/2,161,8,'#1b2626',{face:latin});cup(c,76,234,25);cup(c,40,286,29)}],
 ['nutMenu',130,150,(c,w,h)=>{fill(c,0,0,w,h,'#171413');donut(c,34,34,18);donut(c,66,40,15,true);cup(c,104,40,16);for(const y of [72,96,120]){lines(c,14,y,62,2,8,'rgba(226,220,210,.6)');lines(c,96,y+3,22,1,8,'rgba(226,220,210,.8)',3)}}],
 ['cloth',520,86,(c,w)=>words(c,'和栗の未来は、きっとロマンだ。',w/2,54,32,'#4a4038',{face:mincho,weight:600,max:w-20})],
 // 物販とガチャ、案内
 ['shop',210,214,(c,w,h)=>{fill(c,0,0,w,h,down(c,0,0,h,['#b39a35','#a88e2c','#9c8226']));['月','化','粧'].forEach((t,i)=>words(c,t,w/2+(i-1)*52,86,50,'#33291a',{face:brush}));words(c,'SHOP',w/2,142,48,'#33291a',{face:mincho,weight:500,gap:4});words(c,'TSUKIGESHO',w/2,176,18,'#33291a',{face:mincho,gap:2})}],
 ['gachaFront',310,440,(c,w,h)=>{fill(c,0,0,w,h,'#f2dc2e');dot(c,w/2,h*.5,104,104,'#fbf3b4');again(19);for(let i=0;i<14;i++){const x=26+260*rnd(),y=h*(rnd()<.5?.05+.2*rnd():.7+.26*rnd());blossom(c,x,y,12,'#f0b32c')}
  logoDown(c,w/2,h*.34,46);dot(c,w/2,68,40,40,'#fff');dot(c,w/2,68,34,34,'#eceae2');pill(c,w/2-7,38,14,60,6,'#fdfdfb','#b9b5aa',1.5);curve(c,[[w/2+48,44],[w/2+66,74,w/2+40,100]],'#d7263f',9);curve(c,[[w/2-48,92],[w/2-66,62,w/2-40,36]],'#d7263f',9)
  moonHead(c,264,60,21);suit(c,264,90,18);pill(c,238,128,18,40,3,'#4e6b8b');fill(c,232,118,30,7,'#5bb0c8');pill(c,100,352,110,78,6,'#fff');fill(c,108,360,94,62,'#8f1523');fill(c,108,360,94,16,'#4d0a12');moonHead(c,58,392,28);pill(c,30,342,32,24,5,'#d7263f');words(c,'?!',46,361,19,'#fff',{weight:900});cow(c,250,408,19);pill(c,218,346,76,32,9,'#fff','#4a3f35',1.5);words(c,'何が',256,359,10,ink);words(c,'当たるかな？',256,372,10,ink,{max:70})}],
 ['gachaBuns',210,440,(c,w,h)=>{fill(c,0,0,w,h,'#fbfaf4');for(let j=0;j<11;j++)for(let i=0;i<5;i++)if(j!==5)bun(c,26+39*i,26+39*j,14);words(c,'TSUKIGESHO',w/2,234,25,brown,{face:latin,weight:800,max:w-16})}],
 ['gachaLogo',210,440,(c,w,h)=>{fill(c,0,0,w,h,'#fbfaf4');again(23);for(let i=0;i<8;i++){const x=20+170*rnd(),y=30+180*rnd();blossom(c,x,y,13,'#f0c23c')}logoDown(c,w/2,78,46);dot(c,w*.62,h+10,140,150,gold,0,'#33231a',4);moon(c,w*.62,h-88,16,'#fff1b0')}],
 ['globe',150,190,(c,w)=>logoDown(c,w/2-10,14,40)],
 ['gachaBoard',240,350,(c,w,h)=>{fill(c,0,0,w,h,'#f7e879');words(c,'オリジナルグッズ・商品が当たる',w/2,26,12,'#d3352c',{max:w-40});words(c,'巨大ガチャ',w/2,66,36,'#4a2c18',{weight:900,face:round,gap:2});words(c,'1回',72,98,18,'#d3352c',{weight:800});words(c,'1,500円',146,100,24,'#d3352c',{weight:900});moonHead(c,26,82,15);cow(c,218,84,13);pill(c,14,110,w-28,228,5,'#fdfcf4')
  for(let k=0;k<9;k++){const x=52+68*(k%3),y=146+76*Math.floor(k/3);if(k===0||k===8){moonHead(c,x,y-7,17);suit(c,x,y+15,15)}else if(k===7){fill(c,x-22,y-20,26,38,'#f4d95a');curve(c,[[x+8,y+18],[x+22,y-16]],'#2a2a33',4)}else{fill(c,x-24,y-20,22,36,['','#33407e','#e9c531','#f0d565','#2c7446','#cfe0a8','#f0d79a'][k]);for(let q=0;q<3;q++)fill(c,x+1,y-18+12*q,22,10,k===4?'#3d8b57':'#f0cf57')}lines(c,x-24,y+30,48,2,6);[['つきろーくん','ぬいぐるみ'],['金の月化粧','10個入'],['ワンピース月化粧','トートバッグ付き'],['月化粧6個入','＋ゆらゆらマスコット'],['伊右衛門月化粧6個入','＋ゆらゆらマスコット'],['つきろーくん巾着','＋万博店限定 冷感タオル'],['月化粧生サブレ','＋つきろーくんミニタオル'],['月化粧4個入','＆月化粧ボールペン'],['つきろーくん','キーホルダー']][k].forEach((s,i)=>words(c,s,x,y+34+8*i,i&&k>2&&k<8?5.6:7,'#3a2a20',{weight:700,max:63}))}}],
 ['door',230,500,(c,w,h)=>{const ground='#ecd019';fill(c,0,0,w,h,ground);bitten(c,w*.5,84,46,ground);words(c,'TSUKIGESHO',w/2,206,27,brown,{face:latin,weight:800,max:w-40});for(let j=0;j<5;j++)for(let i=0;i<4;i++)(i+j*3)%5===2?bitten(c,40+50*i,258+50*j,18,ground):bun(c,40+50*i,258+50*j,18)}],
 ['hang',170,180,(c,w,h)=>{fill(c,0,0,w,h,'#f0cf2b');dot(c,w/2,124,72,42,'#a89c88');dot(c,w/2,120,64,34,'#c5baa6');logo(c,w/2,40,32,ink,false);fill(c,56,62,60,56,'#f3e3ac');blossom(c,70,78,9,'#d08c34');bun(c,58,126,24);bun(c,112,128,24);glow(c,86,140,25,13,['#fbe5b4','#e0a04e','#b36a2a'])}],
 ['packTsuki',96,72,(c,w,h)=>pack(c,w,h,['#fbf3cd','#f1dd92','#f7ebba'],'#e2b23a',ink,41)],
 ['packGreen',96,72,(c,w,h)=>pack(c,w,h,['#2f7a49','#1c5633','#2a6e41'],'#d7c34f','#f2efd8',42)],
 ['packGold',96,72,(c,w,h)=>pack(c,w,h,['#f2cd3b','#dba71e','#efc94a'],'#fff0a8','#3d2a10',43)],
 ['reception',430,152,(c,w,h)=>{fill(c,0,0,w,h,'#fbfbf9');moon(c,126,80,40,'#f1d873');logo(c,116,84,38);words(c,'×',222,88,26,'#6c655f');shape(c,[[270,52],[402,52],[402,98],[252,98]],'#d9372c');words(c,'うなぎ',313,85,27,'#2a0f0c',sign);words(c,'パイ',375,85,27,'#f5c443',sign)}],
 ['nobori',130,430,(c,w,h)=>{fill(c,0,0,w,h,'#f5f3ed');const kana={face:mincho,weight:700};[...'浜名湖名産'].forEach((t,i)=>words(c,t,82,40+22*i,20,'#4a3430',kana));[...'夜のお菓子'].forEach((t,i)=>words(c,t,42,40+22*i,20,'#4a3430',kana));pill(c,28,154,74,206,30,'#d8342a','#f0b52e',5);[...'うなぎパイ'].forEach((t,i)=>words(c,t,65,194+37*i,36,i<3?'#1e0c0a':'#f5c443',sign));flower(c,30,398,7);words(c,'春華堂',80,407,23,ink,{face:brush,gap:3})}],
 ['noEntry',110,220,(c,w,h)=>{fill(c,0,0,w,h,'#2e3034');dot(c,w/2,38,25,25,'#d6242a');fill(c,w/2-16,34,32,8,'#fff');[...'進入禁止'].forEach((t,i)=>words(c,t,w/2,96+30*i,27,'#fff',{weight:700}));words(c,'No Entry',w/2,210,14,'#fff',{face:latin})}],
 ['extinguisher',70,50,(c,w,h)=>{fill(c,0,0,w,h,'#fff');words(c,'消火器',w/2,33,20,'#c9201f',{weight:800})}],
 ['mini',120,60,(c,w,h)=>{fill(c,0,0,w,h,'#f4d02a');moonHead(c,30,30,22);cow(c,86,32,19)}]
]
