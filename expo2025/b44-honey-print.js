// 神戸養蜂場カフェの印刷面。2048角（携帯は半分）の1枚に、写真で読めた文字だけを書く。
// 読めない札と、隠れて続きの分からない所は、線の濃淡と図形に留める。料理や飲み物は写真を写さず、形と色を描き起こす。
import {fill,words,shape,dot,curve,jp,latin} from './convenience-kit.js?v=171a'
const serif='"Times New Roman","Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif',brush='"Klee One","YuKyokasho Yoko","YuKyokasho","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'
const tau=Math.PI*2,ink='#2b2722',W=2040
// 描く時の大きさ [幅,高さ]。1枚の中では layout の大きさへ縮めて置く。
const design={
 dry:[376,812],curry:[376,812],mango:[376,812],soft:[376,812],honey:[253,354],ale:[253,354],menu:[253,354],takeout:[253,354],
 sign:[880,312],cafe:[190,214],popular:[190,92],best:[170,86],toSign:[440,88],eatSign:[440,88],blue:[1120,200],strip:[914,146],red:[700,104],pay:[120,180],
 front:[1040,280],kire:[180,312],rokko:[326,150],fpizza:[210,298],fchick:[210,298],fbeers:[210,298],fdry:[180,245],
 hexA:[150,172],hexB:[150,172],hexC:[150,172],hexPot:[150,172],hexHome:[180,206],hexFruit:[180,206],hexWork:[180,206],hexClover:[150,172],hexNectar:[180,206],hexEarth:[180,206],hexSky:[150,172],hexCrop:[180,206],hexBloom:[150,172],
 brick:[420,234],ground:[234,234],notice:[170,214],small:[200,214],asahi:[60,300],grille:[200,200],pots:[386,140],gauge:[386,120],cutlery:[306,120],
 flag:[200,260],picDog:[150,210],picCurry:[160,226],picDrink:[130,210],wallDry:[100,200],easel:[190,270],aboard:[180,270],petal:[420,230],
 ...Object.fromEntries(Array.from({length:10},(_,i)=>['board'+(i+1),[474,331]]))
}
// 1枚の中の置き場所 [x,y,幅,高さ]
export const layout={
 dry:[0,0,300,648],curry:[0,653,300,648],mango:[0,1306,300,648],soft:[305,0,300,648],honey:[1590,0,216,302],ale:[305,980,180,252],menu:[305,653,230,322],takeout:[1355,0,230,322],
 sign:[610,0,720,256],cafe:[776,1767,120,135],popular:[1220,1445,150,73],best:[643,1360,134,68],toSign:[1063,1303,330,66],eatSign:[1063,1374,330,66],blue:[610,465,880,157],strip:[610,627,760,121],red:[1419,1097,610,91],
 pay:[998,1448,100,150],front:[610,261,740,199],kire:[1931,252,104,180],rokko:[1355,327,210,97],fpizza:[1419,1193,176,250],fchick:[1600,1193,176,250],fbeers:[1781,1193,176,250],fdry:[643,1165,140,190],hexA:[911,1632,112,128],
 hexB:[1022,1765,112,128],hexC:[1028,1603,112,128],hexPot:[776,1907,116,133],hexHome:[470,1448,156,179],hexFruit:[482,1237,156,179],hexWork:[615,1632,156,179],hexClover:[897,1907,116,133],hexNectar:[631,1448,156,179],hexEarth:[305,1237,172,197],
 hexSky:[901,1767,116,133],hexCrop:[615,1816,156,179],hexBloom:[1018,1905,116,133],brick:[1590,307,336,187],ground:[1830,499,180,180],notice:[460,1680,150,189],small:[1103,1448,112,120],asahi:[1961,684,40,200],grille:[776,1632,130,130],
 pots:[305,1910,270,98],gauge:[788,1354,270,84],cutlery:[1126,753,220,86],flag:[1811,0,190,247],picDog:[923,1165,116,162],picCurry:[788,1165,130,184],picDrink:[792,1443,104,168],wallDry:[901,1443,92,184],easel:[305,1448,160,227],
 aboard:[305,1680,150,225],petal:[1495,499,330,181],board1:[1375,685,288,201],board2:[1668,685,288,201],board3:[540,753,288,201],board4:[833,753,288,201],board5:[1126,891,288,201],board6:[540,959,288,201],board7:[833,959,288,201],
 board8:[1419,891,288,201],board9:[1712,891,288,201],board10:[1126,1097,288,201]
}

export const cellOf=page=>{const [l,t,r,b]=page.cells.honeySheet;return name=>{const [x,y,w,h]=layout[name];return [l+(r-l)*(x+.6)/W,t+(b-t)*(y+.6)/W,l+(r-l)*(x+w-.6)/W,t+(b-t)*(y+h-.6)/W]}}
// 印刷面の一部だけを使う
export const crop=([l,t,r,b],x0,y0,x1,y1)=>[l+(r-l)*x0,t+(b-t)*y0,l+(r-l)*x1,t+(b-t)*y1]

function dice(n){let s=n*7919%2147483647;return()=>(s=s*16807%2147483647)/2147483647}
const text=(c,s,x,y,size,color,{w,align='left',weight=600,face=jp,slant=0,line=0,width=2}={})=>{
 c.save();c.translate(x,y);if(slant)c.transform(1,0,-slant,1,0,0)
 c.font=weight+' '+size+'px '+face;c.textAlign=align;c.textBaseline='alphabetic'
 if(w){const m=c.measureText(s).width;c.scale(w/m,1)}
 if(line){c.strokeStyle=line;c.lineWidth=width;c.lineJoin='round';c.strokeText(s,0,0)}
 c.fillStyle=color;c.fillText(s,0,0);c.restore()
}
// 円弧に沿う文字。from から to（度、上が -90）へ1字ずつ置く。inside は下側の弧で文字を起こす。
const ring=(c,s,x,y,r,from,to,size,color,{inside=false,weight=700,face=latin}={})=>{
 const n=s.length;for(let i=0;i<n;i++){const a=(from+(to-from)*(i+.5)/n)*Math.PI/180;c.save();c.translate(x+r*Math.cos(a),y+r*Math.sin(a));c.rotate(a+(inside?-1:1)*Math.PI/2);c.font=weight+' '+size+'px '+face;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s[i],0,0);c.restore()}
}
const strokes=(c,x,y,w,h,n,color,seed=3)=>{const r=dice(seed);for(let i=0;i<n;i++)fill(c,x,y+h*i/n,w*(.55+.45*r()),Math.max(1,h/n*.42),color)}
const hexPath=(x,y,r)=>Array.from({length:6},(_,i)=>{const a=-Math.PI/2+i*tau/6;return [x+r*Math.cos(a),y+r*Math.sin(a)]})
const outline=(c,p,color,w)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.strokeStyle=color;c.lineWidth=w;c.lineJoin='miter';c.stroke()}
const oval=(c,x,y,a,b,color,w,turn=0)=>{c.beginPath();c.ellipse(x,y,a,b,turn,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
const scaled=(c,x,y,k,draw)=>{c.save();c.translate(x,y);c.scale(k,k);draw();c.restore()}
const blobs=(c,n,seed,area,size,colors,squash=1)=>{const r=dice(seed),[x,y,w,h]=area;for(let i=0;i<n;i++){
 const s=size*(.55+.9*r()),X=x+w*r(),Y=y+h*r(),color=colors[Math.floor(r()*colors.length)],t=r()*3;dot(c,X,Y,s,s*squash,color,t)
 // 不透明な粒には、左上の明るみと右下の陰を重ねて丸みを出す。
 if(color[0]==='#'&&s>2.2){const k=Math.min(s,s*squash);dot(c,X+k*.16,Y+k*.2,s*.92,s*squash*.86,'rgba(60,24,6,.13)',t);dot(c,X-k*.1,Y-k*.14,s*.74,s*squash*.66,color,t);dot(c,X-k*.24,Y-k*.3,s*.36,s*squash*.26,'rgba(255,255,255,.24)',t)}
}}
const clipOval=(c,x,y,a,b,draw,turn=0)=>{c.save();c.beginPath();c.ellipse(x,y,a,b,turn,0,tau);c.clip();draw();c.restore()}

// ---- 絵。どれも100前後の大きさで描き、呼ぶ側で拡大する ----
function bee(c,color,w){
 oval(c,0,3,7,11,color,w,.5);curve(c,[[-5,-1],[5,4]],color,w);curve(c,[[-7,4],[3,9]],color,w)
 dot(c,6,-10,4,3.6,color);oval(c,-9,-10,9,5,color,w,.9);oval(c,2,-20,6,10,color,w,.35);curve(c,[[9,-12],[14,-17]],color,w);curve(c,[[-5,14],[-8,20]],color,w);curve(c,[[0,14],[-1,20]],color,w)
}
function emblem(c,x,y,r,color,w=2){
 scaled(c,x,y,r/100,()=>{outline(c,hexPath(0,0,100),color,w*100/r);text(c,'KOBE',0,-54,16,color,{align:'center',weight:500,face:latin});scaled(c,0,-6,1.55,()=>bee(c,color,1.5));ring(c,'BEEKEEPERS',0,-14,55,158,-12,17,color,{inside:true,weight:500});text(c,'2018',0,70,14,color,{align:'center',weight:500,face:latin})})
}
function beer(c,h=100,{foam='#f7f3e6',tone='#eca52b',deep='#c9771a',mark=''}={}){
 // 上が広いグラス。原点は底の中央。
 const a=h*.33,b=h*.235;shape(c,[[-a,-h],[a,-h],[b,0],[-b,0]],'rgba(235,242,244,.75)')
 const g=c.createLinearGradient(-a,0,a,0);g.addColorStop(0,deep);g.addColorStop(.3,tone);g.addColorStop(.72,tone);g.addColorStop(1,deep)
 shape(c,[[-a*.93,-h*.82],[a*.93,-h*.82],[b*.9,-h*.07],[-b*.9,-h*.07]],g);shape(c,[[-a*.96,-h*.97],[a*.96,-h*.97],[a*.92,-h*.79],[-a*.92,-h*.79]],foam);dot(c,0,-h*.97,a*.95,h*.045,foam)
 if(mark){c.save();c.translate(0,-h*.44);ring(c,'ROKKO BEER',0,0,h*.2,-172,-8,h*.062,mark,{weight:700,face:serif});curve(c,[[-h*.17,h*.07],[-h*.02,h*.01],[-h*.01,h*.04],[h*.16,-h*.07]],mark,h*.018);c.restore()}
}
function tumbler(c,h,liquid,top,{ice=true,seed=5}={}){
 const a=h*.27,b=h*.2,g=c.createLinearGradient(0,-h,0,0);g.addColorStop(0,top);g.addColorStop(1,liquid)
 shape(c,[[-a,-h],[a,-h],[b,0],[-b,0]],'rgba(232,240,240,.6)');shape(c,[[-a*.92,-h*.86],[a*.92,-h*.86],[b*.88,-h*.05],[-b*.88,-h*.05]],g)
 if(ice)blobs(c,9,seed,[-a*.7,-h*.84,a*1.4,h*.4],h*.07,['rgba(255,255,255,.35)','rgba(255,255,255,.2)']);oval(c,0,-h,a,h*.035,'rgba(255,255,255,.9)',h*.012)
}
function plank(c,x,y,w,h,seed=2){fill(c,x,y,w,h,'#6b452b');const r=dice(seed);for(let i=0;i<14;i++)fill(c,x,y+h*r(),w,1+h*.012*r(),r()>.5?'#58371f':'#7d5434')}
function pizza(c,r,green=true,seed=7){
 const g=c.createRadialGradient(0,0,r*.2,0,0,r);g.addColorStop(0,'#e4873a');g.addColorStop(.8,'#cf5328');g.addColorStop(.83,'#e3b471');g.addColorStop(1,'#b97a3c');dot(c,0,0,r,r*.72,g)
 clipOval(c,0,0,r*.8,r*.56,()=>{blobs(c,34,seed,[-r*.8,-r*.55,r*1.6,r*1.1],r*.1,['#d9471f','#e06a2a','#c93c1b'],.7);blobs(c,13,seed+3,[-r*.7,-r*.45,r*1.35,r*.85],r*.15,['#f7e9c4','#f3dda6','#fbf1d8'],.62)})
 blobs(c,15,seed+8,[-r*.96,-r*.6,r*1.9,r*1.2],r*.02,['#7a4a22','#5c3416']);if(green)for(const [x,y,t] of [[-.42,-.18,.6],[.12,.08,-.5],[.16,-.3,.2],[.3,.36,.9]])dot(c,x*r,y*r,r*.115,r*.055,'#27431f',t)
}
function curryPlate(c,r,{meat=true,seed=4}={}){
 dot(c,0,0,r,r*.62,'#f1eee6');dot(c,0,0,r*.9,r*.53,'#e2ded4');clipOval(c,0,0,r*.86,r*.5,()=>{fill(c,-r,-r,r*2,r*2,'#6d2c17');for(let i=0;i<6;i++)dot(c,r*(-.86+.13*i),r*(-.3+.08*i),r*.24,r*.2,'#efe9da');blobs(c,230,seed,[-r*1.02,-r*.52,r*.86,r*.7],r*.026,['#fbf8ef','#e9e2d0','#ffffff','#f4efe2'],.45);dot(c,r*.3,-r*.24,r*.36,r*.06,'rgba(255,220,180,.16)',.2)
  blobs(c,16,seed+2,[-r*.1,-r*.3,r,r*.7],r*.1,['#7f3a1e','#5b2411','#8e4a26'],.7);if(meat)for(let i=0;i<4;i++)dot(c,r*(-.12+.2*i),r*(.02+.05*i),r*.13,r*.2,i%2?'#b9652f':'#a4501f',.3)})
}
function hotdog(c,s){dot(c,0,s*.12,s,s*.42,'#f4f1ea');c.save();c.rotate(-.3);dot(c,0,s*.02,s*.86,s*.25,'#c9803a');dot(c,0,-s*.05,s*.82,s*.15,'#e7b676');dot(c,0,-s*.07,s*.8,s*.09,'#a8552c');blobs(c,16,9,[-s*.7,-s*.17,s*1.4,s*.15],s*.05,['#f3e6b0','#e9d58c','#c92a1c'],.7);c.restore()}
function softCream(c,s){
 // 原点はコーンの縁の中央
 shape(c,[[-s*.62,0],[s*.72,0],[s*.44,s*.42],[-s*.34,s*.42]],'#c98a45');for(let i=0;i<8;i++){curve(c,[[-s*.6+i*s*.17,0],[-s*.36+i*s*.13,s*.42]],'#a4662a',s*.012);if(i<4)curve(c,[[-s*.6+i*s*.06,s*.1*i+s*.03],[s*.7-i*s*.07,s*.1*i+s*.03]],'#a4662a',s*.012)}
 c.save();c.rotate(.2);fill(c,s*.42,-s*1.25,s*.12,s*1.1,'#b9713a');c.restore()
 for(let i=0;i<8;i++){const t=i/7;dot(c,-s*(.12+.02*Math.sin(i*2)),-s*(.1+t*1.02),s*(.36-.3*t),s*.13,i%2?'#f7f5ef':'#fffefb',-.16)}
 dot(c,-s*.13,-s*1.2,s*.025,s*.1,'#fffefb',.3);blobs(c,20,11,[s*.08,-s*.36,s*.52,s*.32],s*.09,['#f3dc8f','#f8ebb8','#e6bd55','#fdf6da'],.75)
}
function mangoIce(c,s){
 dot(c,0,s*.1,s*.86,s*.2,'rgba(235,242,244,.9)');shape(c,[[-s*.86,s*.06],[s*.86,s*.06],[s*.6,s*.42],[-s*.6,s*.42]],'rgba(226,236,238,.72)')
 for(const [x,y,r] of [[-.35,-.1,.44],[.32,-.08,.46],[0,-.3,.5],[-.1,-.62,.36],[.06,-.9,.24]])dot(c,x*s,y*s,r*s,r*s*.82,'#f6b45a')
 blobs(c,50,13,[-s*.66,-s*1.0,s*1.3,s*1.05],s*.07,['#fbd08a','#fde2b4','#f29a32','#f7a93d'],.8);blobs(c,14,17,[-s*.7,-s*.28,s*1.35,s*.36],s*.13,['#f08d1c','#f5a02c','#ec7d10'],.8)
}
function chickenPlate(c,r,dark){dot(c,0,0,r,r*.6,dark?'#35363a':'#efece4');dot(c,0,0,r*.88,r*.5,dark?'#2a2b2f':'#dcd8cd');blobs(c,12,21,[-r*.75,-r*.38,r*.62,r*.5],r*.12,dark?['#eac05c','#dca83e']:['#5d9440','#83b355','#c93b26'],.6);for(let i=0;i<4;i++)dot(c,r*(.02+.17*i),r*(.06-.03*i),r*.15,r*.24,i%2?'#b0561f':'#8f3f16',.35)}
const backdrop=(c,w,h,seed,tones)=>{const g=c.createLinearGradient(0,0,0,h);tones.forEach((t,i)=>g.addColorStop(i/(tones.length-1),t));fill(c,0,0,w,h,g)}
const leaves=(c,w,h,seed)=>blobs(c,26,seed,[0,0,w,h],w*.09,['rgba(96,150,74,.35)','rgba(190,220,170,.3)','rgba(60,120,60,.3)','rgba(245,250,240,.35)'],.7)
const icon=(c,x,y,s,k)=>{c.beginPath();c.roundRect(x,y,s,s,s*.28);c.fillStyle='#f1cf7a';c.fill();const m=s/2;if(k===0){curve(c,[[x+m,y+s*.85],[x+m,y+s*.2]],ink,s*.05);for(let i=0;i<4;i++)for(const q of [-1,1])curve(c,[[x+m,y+s*(.68-.13*i)],[x+m+q*s*.2,y+s*(.54-.13*i)]],ink,s*.06)}else if(k===1){dot(c,x+m,y+m*1.1,s*.2,s*.16,ink);for(const q of [-1,1]){dot(c,x+m+q*s*.27,y+s*.32,s*.12,s*.12,ink);dot(c,x+m+q*s*.09,y+m,s*.035,s*.035,'#f1cf7a')}}else{shape(c,[[x+s*.36,y+s*.4],[x+s*.42,y+s*.28],[x+s*.42,y+s*.16],[x+s*.58,y+s*.16],[x+s*.58,y+s*.28],[x+s*.64,y+s*.4],[x+s*.64,y+s*.84],[x+s*.36,y+s*.84]],ink);fill(c,x+s*.41,y+s*.52,s*.18,s*.2,'#f1cf7a')}}
const yen=(c,s,x,y,size,color=ink)=>text(c,'¥'+s,x,y,size,color,{align:'right',weight:700,face:serif})

const draw={
 // 硝子に貼った「スーパードライ」の広告。地は透ける。
 dry(c,w,h){
  text(c,'冷やすほどに',22,86,41,'rgba(250,251,252,.95)',{slant:.18,w:236,weight:700});text(c,'キレ冴える、辛口〈生〉',12,136,41,'rgba(250,251,252,.95)',{slant:.18,w:352,weight:700});text(c,'Asahi',300,40,20,'rgba(250,251,252,.9)',{weight:700,face:latin,slant:.15})
  const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#d1cfae');g.addColorStop(.16,'#d9c53a');g.addColorStop(.5,'#e8cf3c');g.addColorStop(.86,'#d8c02f');g.addColorStop(1,'#d6d5bd')
  shape(c,[[26,200],[66,168],[190,152],[312,168],[350,200],[316,640],[60,640]],'rgba(233,241,243,.72)');shape(c,[[44,322],[332,322],[306,618],[70,618]],g);shape(c,[[34,214],[342,214],[330,330],[46,330]],'rgba(247,249,247,.94)');blobs(c,40,23,[40,318,296,20],10,['rgba(247,249,247,.85)'],.6)
  text(c,'SUPER',188,232,26,'#b5232c',{align:'center',weight:700,face:serif,slant:.12});text(c,'“DRY”',188,284,58,'#b5232c',{align:'center',weight:800,face:serif,slant:.12});fill(c,72,298,232,22,'#33342f');text(c,'“KARAKUCHI”',188,315,17,'#e8e2c6',{align:'center',weight:700,face:serif})
  for(let i=0;i<4;i++)fill(c,84,332+i*8,208-i*14,3.4,'rgba(60,62,60,.75)')
  shape(c,[[40,716],[120,664],[232,658],[140,678],[70,724]],'rgba(150,196,226,.85)');text(c,'SUPER',186,690,28,'#c3252e',{align:'center',weight:700,face:serif,slant:.12});text(c,'“DRY”',192,740,60,'#c3252e',{align:'center',weight:800,face:serif,slant:.12});text(c,'辛口〈生〉',196,784,42,'#8fc6e8',{align:'center',weight:800,slant:.12,w:226})
  const p='rgba(240,243,246,.9)';text(c,'ストップ！20歳未満飲酒・飲酒運転。妊娠中や授乳期の飲酒は、胎児・乳児の発育に悪影響を',10,796,8,p,{w:330,weight:500});text(c,'与えるおそれがあります。ほどよく、楽しく、いいお酒。すべては、お客さまの「うまい！」のために。アサヒビール株式会社',10,807,8,p,{w:330,weight:500});oval(c,358,798,12,12,p,1.4);text(c,'お酒',358,802,10,p,{align:'center'})
 },
 // 皿が2つと串の広告。上半分は写真でも細部が読めないため、色のまとまりだけ。
 curry(c,w,h){fill(c,0,0,w,h,'#23242a');blobs(c,46,31,[60,40,300,190],26,['#d8b45a','#c98b2e','#e6cf86','#8a4a22'],.45);blobs(c,30,33,[90,220,230,170],24,['#b22a2a','#8e1f26','#cf4a34','#6b2140'],.7);blobs(c,22,37,[70,360,260,90],20,['#4a4550','#5f5a63','#7b4a66'],.7)
  scaled(c,96,500,1,()=>{c.rotate(.45);curryPlate(c,118,{meat:false,seed:41})});scaled(c,96,672,1,()=>{c.rotate(.5);curryPlate(c,122,{meat:false,seed:43})})
  for(const [x,y] of [[214,440],[252,424]]){curve(c,[[x,y],[x+104,y+330]],'#c9a05c',5);for(let i=0;i<6;i++)dot(c,x+14+i*15.5,y+44+i*49,25,17,i%2?'#a8602a':'#c98438',1.25)}
  shape(c,[[300,470],[376,440],[376,700]],'#e3c62e')},
 mango(c,w,h){backdrop(c,w,h,0,['#cfe3cb','#9fc79a','#dfeedd','#c3d9c2']);leaves(c,w,h,51);scaled(c,196,420,205,()=>mangoIce(c,1));for(const [x,y,t] of [[70,690,.6],[126,742,-.3],[330,700,-.7],[300,760,.4]])dot(c,x,y,46,17,'#4f8a45',t);fill(c,0,520,w,26,'rgba(255,255,255,.35)')},
 // 上から蜜が落ちるソフトクリームと、下に赤い飲み物
 soft(c,w,h){backdrop(c,w,h,0,['#5f8f55','#3f7a45','#9fc6a8','#e8efe6','#dfe6df']);leaves(c,w,h*.55,53);shape(c,[[110,0],[250,0],[184,70],[176,70]],'#d77f3a');curve(c,[[180,60],[182,190]],'#e8b04a',7);scaled(c,176,430,232,()=>softCream(c,1));fill(c,0,744,w,68,'#a8492c');dot(c,124,748,92,20,'#c98f63');scaled(c,122,744,170,()=>tumbler(c,1,'#d9a35c','#c31f24',{seed:15}));blobs(c,8,19,[78,586,88,50],19,['#c8161d','#e2363a'],.9);leaves(c,w,90,55)},
 honey(c,w,h){beerCard(c,w,h,{ground:'#f6d61e',edge:'#f6d61e',top:'当店オリジナル',name:'はちみつビール',hand:['蜂蜜香る、','やさしいビール。'],body:['やさしい香りと自然な','甘みが広がる、飲みや','すいクラフトビール。'],stars:[3,4,3,3],swash:'#efb22d',box:'#fbeea0',tone:'#e08a2e'})},
 ale(c,w,h){fill(c,0,0,w,h,'#f4f1ee');c.save();c.translate(9,9);c.beginPath();c.rect(0,0,w-18,h-18);c.clip();beerCard(c,w-18,h-18,{ground:'#e6b3d6',edge:'#e6b3d6',top:'さかまいエール',name:'酒米ALE',hand:['兵庫県産','山田錦使用！'],body:['香り良いホップを','ふんだんにつかった','ここでしか飲めないビール'],stars:[4,3,5,3],swash:'#a56aa8',box:'#f2d9ea',tone:'#e6b045',badge:true});c.restore()},
 menu(c,w,h){
  fill(c,0,0,w,h,'#fbfaf7');text(c,'MENU',126,22,13,ink,{align:'center',weight:700,face:serif});text(c,'FOOD',12,20,8,ink,{weight:700,face:serif});fill(c,40,17,60,.7,ink);tag(c,206,6,30)
  const pic=(x,y,a,b,f)=>{c.save();c.beginPath();c.rect(x,y,a,b);c.clip();plank(c,x,y,a,b,x+y);f();c.restore()}
  pic(12,28,132,66,()=>{scaled(c,46,62,38,()=>pizza(c,1,false));scaled(c,112,62,38,()=>pizza(c,1))});const s=(t,x,y,z=4.6,k={})=>text(c,t,x,y,z,ink,{weight:500,...k})
  s('本格窯焼きナポリピッツァ〈蜂蜜がけ〉',150,38,4.6,{w:86});s('Neapolitan Pizza〈honey topping〉',150,43,3.4,{w:70});text(c,'¥1,900',150,52,6,ink,{weight:700,face:serif});s('お好きなピッツァをお選びください。',150,61,4.2,{w:84});s('Choose your favorite pizza.',150,66,3.4);c.strokeStyle='#cfc56a';c.lineWidth=.8;c.strokeRect(152,69,76,24);s('4種のチーズ',190,76,4.4,{align:'center'});s('4 kinds of cheese',190,80.5,3.2,{align:'center'});s('マルゲリータ',190,87,4.4,{align:'center'});s('Margherita',190,91.5,3.2,{align:'center'})
  const row=[['チキンランチプレート','Chicken Lunch Plate','2,000',()=>chickenPlate(c,30,false)],['タンドリーチキンカレー','Tandoori Chicken Curry','2,000',()=>curryPlate(c,32)],['プラントベースカレー','Plant-based Curry','1,200',()=>curryPlate(c,32,{meat:false})],['タンドリーチキン＆ポテト','Tandoori Chicken & Potatoes','1,600',()=>chickenPlate(c,32,true)],['巣蜜ソフトクリーム','Honeycomb Honey soft ice cream','980',()=>scaled(c,0,10,22,()=>softCream(c,1))],['マンゴーかき氷','Mango Shaved Ice','1,500',()=>scaled(c,0,8,20,()=>mangoIce(c,1))]]
  row.forEach(([a,b,p,f],i)=>{const x=12+(i%3)*78,y=100+Math.floor(i/3)*58;pic(x,y,72,38,()=>{c.save();c.translate(x+36,y+20);if(i>3)fill(c,-40,-20,80,40,'#6f9a68');f();c.restore()});s(a,x,y+44,4.4,{w:Math.min(48,a.length*4.4)});s(b,x,y+48.5,3.1,{w:Math.min(46,b.length*1.8)});yen(c,p,x+72,y+46,5.4)})
  text(c,'DRINK',12,226,9,ink,{weight:700,face:serif});fill(c,46,223,194,.7,ink)
  const cups=[['#d7e4a0','#e9eee0'],['#7a3c14','#d9b06a'],['#8c2a1c','#e0a04a'],['#c22b2b','#d84a3a'],['#eaa62c','#f3c65a'],['#e7a93a','#f3e7b8']],name=[['はちみつレモネード'],['クラフトコーラ'],['フルーツティーソーダ'],['フルーツソーダ〈いちご〉'],['フルーツソーダ〈マンゴー〉'],['生ビール']]
  cups.forEach(([l,t],i)=>{const x=12+(i%3)*40,y=232+Math.floor(i/3)*52;c.save();c.beginPath();c.rect(x,y,39.5,51);c.clip();fill(c,x,y,40,51,'#dfe8da');blobs(c,8,60+i,[x,y,40,24],6,['#7fae6c','#a9cb98']);fill(c,x,y+36,40,16,'#9b6a42');scaled(c,x+20,y+43,34,()=>tumbler(c,1,l,t,{seed:70+i}));text(c,name[i][0],x+2,y+48,3.2,'#fff',{w:Math.min(36,name[i][0].length*3.2)});c.restore()})
  const list=[['はちみつレモネード','Honey Lemonade','800'],['フルーツティーソーダ','Fruit Tea Soda','900'],['クラフトコーラ','Craft Cola',''],['珈琲〈アイス/ホット〉','Coffee〈ICE/HOT〉','600'],['フルーツソーダ〈いちご or マンゴー〉','Fruit Soda〈Strawberry or mango〉','1,200']]
  list.forEach(([a,b,p],i)=>{const x=i<2?138:192,y=236+(i<2?i*22:(i-2)*14);s(a,x,y,3.8,{w:Math.min(i<2?34:30,a.length*3.8)});s(b,x,y+4,2.8,{w:Math.min(30,b.length*1.6)});if(p)yen(c,p,x+(i<2?50:48),y,4.6)})
  fill(c,137,244,50,8,'#f3df4a');curve(c,[[140,247],[184,246]],'#1c1c1c',1);curve(c,[[140,250],[172,250]],'#1c1c1c',1)
  text(c,'SOFT DRINKS',138,290,6.4,ink,{weight:700,face:serif});fill(c,184,288,56,.7,ink);s('コーラ',138,298,4);s('Cola',138,302,3);yen(c,'550',188,298,4.8);s('オレンジジュース',192,298,4,{w:30});s('Orange juice',192,302,3);yen(c,'550',240,298,4.8)
  text(c,'ALCOHOL',138,316,6.4,ink,{weight:700,face:serif});fill(c,172,314,68,.7,ink);s('生ビール',138,324,4);s('Draft beer',138,328,3);yen(c,'800',188,324,4.8);s('ハイボール',192,324,4);s('Highball',192,328,3);yen(c,'800',240,324,4.8)
 },
 takeout(c,w,h){
  fill(c,0,0,w,h,'#f2c62a');text(c,'TAKE OUT MENU',118,24,15,ink,{align:'center',weight:700,face:serif,w:132});text(c,'こちらはテイクアウトメニューです。',118,33,4.8,ink,{align:'center',w:88});tag(c,206,0,34,true);text(c,'FOOD',26,41,8,ink,{weight:700,face:serif});fill(c,56,38,180,.7,ink)
  const s=(t,x,y,z=5,k={})=>text(c,t,x,y,z,ink,{weight:500,...k}),pics=[['ハニーマスタードホットドッグ','Honey Mustard Hot Dog','1,000','#dedad6',()=>hotdog(c,36)],['プラントベースカレー','Plant-based Curry','1,200','#5b3a26',()=>curryPlate(c,42,{meat:false})],['本格窯焼きナポリピッツァ〈蜂蜜がけ〉マルゲリータ','Neapolitan Pizza〈honey topping〉 Margherita','1,000','#4b2f20',()=>pizza(c,34)],['巣蜜ソフトクリーム','Honeycomb Honey soft ice cream','980','#6f9a68',()=>scaled(c,-6,10,26,()=>softCream(c,1))]]
  pics.forEach(([a,b,p,bg,f],i)=>{const x=26+(i%2)*108,y=45+Math.floor(i/2)*66;c.save();c.beginPath();c.rect(x,y,102,48);c.clip();fill(c,x,y,102,48,bg);c.translate(x+50,y+25);f();c.restore();s(a,x,y+54,4.8,{w:Math.min(74,a.length*4.8)});s(b,x,y+59,3.6,{w:Math.min(70,b.length*2)});yen(c,p,x+100,y+55,6)})
  text(c,'DRINK',26,186,10,ink,{weight:700,face:serif});fill(c,64,182,172,.7,ink)
  const rows=[['はちみつレモネード','Honey Lemonade','800',198],['クラフトコーラ','Craft Cola','900',224],['珈琲〈アイス/ホット〉','Coffee〈ICE/HOT〉','600',237],['ノンアルコールビール','Non-alcoholic beer','600',250],['コーラ','Cola','550',276],['オレンジジュース','Orange juice','550',289],['生ビール','Draft beer','800',315],['ハイボール','Highball','800',328]]
  for(const [a,b,p,y] of rows){s(a,26,y,4.8,{w:Math.min(50,a.length*4.8)});s(b,26,y+4.6,3.6);yen(c,p,108,y,6)}
  fill(c,22,205,92,10,'#ecc95c');curve(c,[[26,208.5],[110,208]],'#1c1c1c',1.2);curve(c,[[26,212.5],[66,212.5]],'#1c1c1c',1.2);text(c,'SOFT DRINKS',26,267,7.4,ink,{weight:700,face:serif});fill(c,80,265,30,.7,ink);text(c,'ALCOHOL',26,306,7.4,ink,{weight:700,face:serif});fill(c,64,304,46,.7,ink)
  const cup=(x,y,a,b,l,t,k)=>{c.save();c.beginPath();c.rect(x,y,a,b);c.clip();fill(c,x,y,a,b,'#cfd8cc');blobs(c,8,80+k,[x,y,a,b*.4],a*.14,['#7fa870','#e8ede4']);fill(c,x,y+b*.72,a,b*.3,'#8a5c38');dot(c,x+a/2,y+b*.86,a*.36,b*.05,'#d9a56c');scaled(c,x+a/2,y+b*.86,b*.62,()=>tumbler(c,1,l,t,{seed:90+k}));c.restore()}
  cup(116,190,58,144,'#eadf9a','#dfe6e4',1);cup(175,190,31,71,'#6a3210','#d6bd8c',2);cup(207,190,31,71,'#2a1710','#5a3a28',3);cup(175,262,31,72,'#e29a32','#f4e4b4',4);cup(207,262,31,72,'#e8b51c','#f0cf4a',5)
 },
 // 台の上の丸い容器や瓶の側面に使う小さな無地と線
 sign(c,w,h){
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fbd52a');g.addColorStop(1,'#f3c414');fill(c,0,0,w,h,g);emblem(c,212,158,122,'#26231c',3.4)
  text(c,'神戸養蜂場',402,192,96,'#26231c',{face:brush,weight:500,w:416})},
 cafe(c,w,h){c.clearRect(0,0,w,h);shape(c,hexPath(95,109,102).map(([x,y])=>[x,y+3]),'#3a2f1c');shape(c,hexPath(95,105,102),'#d9a92e');scaled(c,95,50,.9,()=>bee(c,'#6b4e1a',1.6));text(c,'CAFE',95,118,42,'#2d2515',{align:'center',weight:800,face:latin,w:112});text(c,'DINING',95,146,25,'#2d2515',{align:'center',weight:700,face:latin,w:112})},
 popular(c,w,h){c.clearRect(0,0,w,h);c.beginPath();c.ellipse(95,41,93,39,-.02,0,tau);c.fillStyle='#d9382c';c.fill();shape(c,[[24,60],[52,76],[18,90]],'#d9382c');c.save();c.translate(95,53);c.rotate(-.05);text(c,'人気商品！',4,0,31,'#fff',{align:'center',weight:700,w:144});c.restore()},
 blue(c,w,h){
  fill(c,0,0,w,h,'#2f86a8');c.save();c.beginPath();c.moveTo(0,104);c.bezierCurveTo(40,60,120,70,132,120);c.bezierCurveTo(150,150,210,160,222,200);c.lineTo(0,200);c.closePath();c.fillStyle='#eab32c';c.fill();c.restore()
  c.save();c.translate(74,150);c.rotate(-.5);dot(c,0,0,17,34,'#b9702a');for(let i=0;i<5;i++)curve(c,[[-15,-22+i*11],[15,-22+i*11]],'#7f4614',3);fill(c,-4,32,8,40,'#c98a45');c.restore()
  outline(c,hexPath(178,170,20),'#c98a1c',2);outline(c,hexPath(212,190,20),'#c98a1c',2);text(c,'当店オリジナル',18,52,42,'#f2d15a',{weight:800,w:250})
  text(c,'CRAFT BEER',170,120,104,'#f6ead0',{weight:900,face:serif,w:600});text(c,'ROKKO BEER “HONEY”',176,180,54,'#f6ead0',{weight:900,face:serif,w:588})
  const g=c.createLinearGradient(800,0,1120,0);g.addColorStop(0,'#e58a1c');g.addColorStop(.6,'#f0a22a');g.addColorStop(1,'#e8b84a');shape(c,[[842,0],[1096,0],[1076,200],[810,200]],g);shape(c,[[832,0],[846,0],[816,200],[802,200]],'rgba(246,234,208,.85)');fill(c,850,0,240,30,'#f7efdc');blobs(c,16,71,[860,40,210,150],7,['rgba(255,226,150,.6)'])},
 strip(c,w,h){
  const tone=['#f3efe6','#3f8fb6','#eebd2c','#a9508f','#ea8a2c','#f6e6cb'],x=i=>w*i/6;fill(c,0,0,w,h,tone[0])
  for(let i=1;i<6;i++){c.beginPath();c.moveTo(x(i)-10,0);c.bezierCurveTo(x(i)+26,h*.32,x(i)-34,h*.62,x(i)+12,h);c.lineTo(w,h);c.lineTo(w,0);c.closePath();c.fillStyle=tone[i];c.fill()}
  for(let i=0;i<6;i++){if(i<3)text(c,['生ビール','ハイボール','はちみつビール'][i],x(i)+72,22,13,i===1?'#fff':ink,{align:'center',weight:700});strokes(c,x(i)+30,i<3?28:10,82,i<3?8:22,i<3?1:3,i===1||i===3?'rgba(255,255,255,.7)':'rgba(70,58,48,.6)',7+i);if(i<5)scaled(c,x(i)+78,h-8,1,()=>{c.rotate(.08);beer(c,96,{tone:['#ecb93a','#dcb95c','#eea13a','#e8bd52','#5a2c1a'][i],deep:['#cf9422','#b99638','#cd7a20','#c4963a','#371a10'][i]})});else{blobs(c,22,75,[x(5)+34,56,96,52],15,['#c96a2a','#b2541e','#dd8a3c'],.8);shape(c,[[x(5)+24,96],[x(5)+140,96],[x(5)+126,h-8],[x(5)+38,h-8]],'#d2622c');for(let j=0;j<6;j++)fill(c,x(5)+92+j*8,66+j%3*5,5,34,'#f0c454')}}
  fill(c,0,h-5,w,5,'#e8b84a')},
 red(c,w,h){fill(c,0,0,w,h,'#dc4652');text(c,'当店オリジナル！',14,60,42,'#fff',{w:210,weight:700});text(c,'はちみつビール',234,66,62,'#fff',{w:300,weight:800});fill(c,234,74,300,3.4,'#fff');text(c,'あります。',540,62,42,'#fff',{w:142,weight:700});text(c,'Try our original honey beer!',382,96,20,'#fff',{align:'center',w:216,weight:600,face:latin})},
 // 会計の脇の、決済方法の案内。上の帯と、並んだ小さな四角の色まで。商標は写さない。
 pay(c,w,h){fill(c,0,0,w,h,'#f8f8f7');for(let i=0;i<14;i++)dot(c,i*9+4,6+i%3*3,6,6,['#c8262f','#2a5fb0','#f4f4f2'][i%3]);fill(c,0,14,w,6,'#f8f8f7');const r=dice(9);for(const [y,n] of [[36,3],[62,8],[86,5],[98,5],[118,8],[132,5],[158,7],[170,7]]){fill(c,8,y-9,54,2,'rgba(60,60,64,.55)');for(let i=0;i<n;i++)fill(c,10+i*(100/n),y,Math.min(11,86/n),7,['#c8262f','#2a5fb0','#e08a24','#3b9a4c','#6a6d74','#d9d9dc'][Math.floor(r()*6)])}},
 // 売店の前板。左からポテト、揚げ物、「FRIED CHICKEN」と箱、右の円。円の下側の続きは冷風機に隠れて読めない。
 front(c,w,h){
  fill(c,0,0,w,h,'#3a2a22');const r=dice(6);for(let i=0;i<30;i++)fill(c,0,h*r(),w,1.5,r()>.5?'#443228':'#33241d');for(let i=0;i<15;i++){const a=-.55+i*.075;c.save();c.translate(100,232);c.rotate(a);fill(c,-9,-190+Math.abs(i-7)*9,17,150,i%2?'#e9bd4c':'#dba636');fill(c,-9,-190+Math.abs(i-7)*9,5,150,'rgba(255,240,180,.35)');c.restore()}dot(c,246,104,62,88,'#d9c7a6',.12);clipOval(c,246,104,57,82,()=>{fill(c,180,10,140,190,'#8c5a34');blobs(c,16,78,[196,30,100,150],22,['#c4702c','#b35c20','#d98a3c'],.8)},.12);text(c,'FRENCH',186,222,29,'#f3ece0',{weight:900,face:serif,w:112});text(c,'FRIES',186,252,29,'#f3ece0',{weight:900,face:serif,w:84});text(c,'FRIED',470,56,34,'#f3ece0',{weight:900,face:serif,w:104});text(c,'CHICKEN',470,92,34,'#f3ece0',{weight:900,face:serif,w:158})
  shape(c,[[300,250],[330,92],[560,120],[652,176],[590,262],[340,276]],'#eceae6');shape(c,[[330,250],[350,150],[556,140],[588,250]],'#c9793a');blobs(c,34,77,[340,140,230,110],22,['#c4702c','#a9541d','#e2b04a','#eec66a'],.7);shape(c,[[552,122],[652,176],[590,262]],'#dcd9d3')
  const x=806,y=140;oval(c,x,y,124,124,'#e9e1d4',4);oval(c,x,y,72,72,'#e9e1d4',3);ring(c,'CRAFT BEER',x,y,98,-160,-20,30,'#e9e1d4',{weight:800,face:serif});ring(c,'DRINKING S',x,y,98,152,56,25,'#e9e1d4',{inside:true,weight:800,face:serif});fill(c,x-122,y-20,60,40,'#3a2a22');text(c,'EST.',x-92,y+9,26,'#e9e1d4',{align:'center',weight:700,face:serif})
  outline(c,[[x-34,y-58],[x+30,y-58],[x+20,y+58],[x-20,y+58]],'#e9e1d4',4);curve(c,[[x-34,y-30],[x-24,y-14],[x-18,y-34],[x+28,y-34]],'#e9e1d4',4);for(const [a,b,q] of [[-4,-6,5],[4,12,4],[-3,30,5]])oval(c,x+a,y+b,q,q,'#e9e1d4',2.6);text(c,'SET LUNCH',640,262,36,'#f3ece0',{weight:900,face:serif,w:176})},
 kire(c,w,h){fill(c,0,0,w,h,'#16181b');text(c,'Asahi',14,28,17,'#e8ebee',{weight:700,face:latin,slant:.15});text(c,'冷',104,92,56,'#f1f3f4',{weight:800});text(c,'キ',44,96,54,'#f1f3f4',{weight:800});text(c,'レ',44,152,54,'#f1f3f4',{weight:800});strokes(c,44,176,96,96,6,'rgba(230,234,238,.4)',12)},
 rokko(c,w,h){fill(c,0,0,w,h,'#1d1d1f');text(c,'ROKKO BEER',163,52,40,'#e9e4d8',{align:'center',weight:700,face:serif,w:272});text(c,'“HONEY”',163,96,40,'#e9e4d8',{align:'center',weight:700,face:serif,w:190});strokes(c,64,112,200,26,3,'rgba(233,228,216,.4)',13)},
 hexA(c,w,h){hexBase(c,w,h);strokes(c,30,38,60,10,1,'rgba(70,56,24,.6)',20);fill(c,20,66,3,44,'rgba(70,56,24,.4)');strokes(c,30,66,112,54,5,'rgba(70,56,24,.6)',21)},
 hexB(c,w,h){hexBase(c,w,h);strokes(c,56,38,50,10,1,'rgba(70,56,24,.6)',22);fill(c,128,60,3,50,'rgba(70,56,24,.4)');strokes(c,8,66,110,54,5,'rgba(70,56,24,.6)',23)},
 hexC(c,w,h){hexBase(c,w,h);strokes(c,28,38,96,10,1,'rgba(70,56,24,.65)',24);strokes(c,28,58,98,70,7,'rgba(70,56,24,.55)',25)},
 // 蜜の入った器の写真。暗い地に茶色の器と白い小花までしか分からない。
 hexPot(c,w,h){hexBase(c,w,h);hexInner(c,w,h,()=>{fill(c,0,0,w,h,'#37322e');dot(c,86,88,50,44,'#8a4a26');dot(c,86,80,44,30,'#a8592a');dot(c,90,80,30,18,'#c9803c');blobs(c,14,85,[10,10,60,150],8,['#e9e4d8','#cfc4ae'],.8)})},
 hexHome(c,w,h){hexBase(c,w,h);scaled(c,88,62,1.1,()=>{fatBee(c,1)});['あなたのお家の近くには','みつばちは','来ていますか？'].forEach((t,i)=>text(c,t,90,112+i*19,12,ink,{align:'center',weight:600,w:t.length*11}))},
 hexFruit(c,w,h){hexBase(c,w,h);['様々な果物や野菜も','みつばちの花粉ばい介による','恵みです'].forEach((t,i)=>text(c,t,90,54+i*17,11,ink,{align:'center',weight:600,w:t.length*10}));basket(c,90,146)},
 hexWork(c,w,h){hexBase(c,w,h);text(c,'働きばちは',26,72,12,ink,{weight:600});text(c,'1日2000個の花を',26,94,16,ink,{weight:500,w:122});text(c,'訪れます',26,114,12,ink,{weight:600});for(const [x,y,r] of [[96,140,15],[126,134,17],[72,146,10]]){for(let i=0;i<9;i++)dot(c,x+r*.7*Math.cos(i*tau/9),y+r*.6*Math.sin(i*tau/9),r*.24,r*.24,'#6b4a16');curve(c,[[x,y+r*.7],[x-4,y+40]],'#6b4a16',2)}},
 hexClover(c,w,h){hexBase(c,w,h);c.save();c.beginPath();hexPath(w/2,h/2,h/2-2).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();fill(c,0,0,w,h,'#3f7f39');blobs(c,18,87,[0,0,w,h],22,['#2c652d','#5da34a','#79b560'],.6);for(const [x,y] of [[58,78],[98,86]])for(let i=0;i<14;i++){const a=i*tau/14;dot(c,x+16*Math.cos(a),y+13*Math.sin(a),8,3.6,i%3?'#d9a9d6':'#b872b8',a)}c.restore()},
 hexNectar(c,w,h){hexBase(c,w,h);['みつばちは','花の蜜を吸う時に','受粉のお手伝いをします'].forEach((t,i)=>text(c,t,92,56+i*18,11.5,ink,{align:'center',weight:600,w:t.length*11}));for(let i=0;i<12;i++){const a=i*tau/12;oval(c,72+20*Math.cos(a),146+20*Math.sin(a),12,5,ink,1.4,a)}dot(c,72,146,9,9,'#a8741c');scaled(c,124,130,.75,()=>fatBee(c,1))},
 hexEarth(c,w,h){hexBase(c,w,h);text(c,'みつばちと地球の関係',90,58,12.5,ink,{align:'center',weight:700,w:124});['花粉や花蜜などをエサにする花ばち','2万種以上の花ばちが世界に分布しており','そのうちの9種類がみつばちです','地球の植物は花ばちによって','子孫をはぐくんでいます','花ばちは地球を救ってくれています'].forEach((t,i)=>text(c,t,90,82+i*15,9.4,ink,{align:'center',weight:600,w:Math.min(168,t.length*9.2)}))},
 // 青空と丘の写真。白い像は小さく、形までは作らない。
 hexSky(c,w,h){hexBase(c,w,h);hexInner(c,w,h,()=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7f9fcb');g.addColorStop(.8,'#c3d2e6');fill(c,0,0,w,h,g);blobs(c,9,88,[0,20,w,80],26,['rgba(235,240,248,.4)'],.3);blobs(c,18,89,[10,136,130,26],12,['#5f7a43','#7c9052'],.7);dot(c,86,116,6,15,'#e8e8ea',.1);dot(c,64,134,10,5,'#e8e8ea')})},
 hexCrop(c,w,h){hexBase(c,w,h);text(c,'みつばちと作物の関係',90,64,12.5,ink,{align:'center',weight:700,w:124});['野菜や果物を育てる','ビニルハウスでも','みつばちが受粉の','お手伝いをしています'].forEach((t,i)=>text(c,t,90,92+i*18,11,ink,{align:'center',weight:600,w:t.length*10.6}))},
 hexBloom(c,w,h){hexBase(c,w,h);hexInner(c,w,h,()=>{fill(c,0,0,w,h,'#2161b4');blobs(c,34,90,[46,72,90,96],14,['#f2cf2c','#e2b41c','#f8e06a'],.8);dot(c,54,56,10,5,'#4a3520',.2);dot(c,50,50,7,3,'rgba(220,220,225,.7)',-.4)})},
 toSign(c,w,h){order(c,w,h,'テイクアウト注文口','Take out order counter')},
 eatSign(c,w,h){order(c,w,h,'イートイン注文口','Eat-in order counter')},
 best(c,w,h){c.clearRect(0,0,w,h);c.beginPath();c.ellipse(85,37,83,35,-.02,0,tau);c.fillStyle='#d9382c';c.fill();shape(c,[[22,54],[50,70],[16,84]],'#d9382c');c.save();c.translate(86,48);c.rotate(-.04);text(c,'おすすめ！',2,0,27,'#fff',{align:'center',weight:700,w:122});c.restore()},
 fpizza(c,w,h){fill(c,0,0,w,h,'#2a2320');c.save();c.beginPath();c.rect(0,0,w,h/2-2);c.clip();scaled(c,w*.42,h*.24,1,()=>{const r=128;dot(c,0,0,r,r*.8,'#c9883e');dot(c,0,0,r*.9,r*.7,'#f0d267');blobs(c,40,121,[-r*.8,-r*.6,r*1.6,r*1.2],13,['#f7e6a4','#e6b93e','#fbf0c8','#d99a34'],.7);blobs(c,9,122,[-r*.7,-r*.5,r*1.4,r],5,['#5d7a34'],.6)});c.restore();c.save();c.beginPath();c.rect(0,h/2+2,w,h/2);c.clip();scaled(c,w*.44,h*.76,1,()=>pizza(c,130,true,123));c.restore()},
 fchick(c,w,h){plank(c,0,0,w,h,12);fill(c,0,0,w,h,'rgba(176,116,62,.35)');text(c,'CHICKEN&',22,26,17,'#f7f1e6',{weight:700,face:serif,w:94});text(c,'POTATO',22,46,17,'#f7f1e6',{weight:700,face:serif,w:72});strokes(c,22,54,70,18,2,'rgba(247,241,230,.6)',26);scaled(c,w*.5,h*.6,1,()=>{c.scale(1,1.28);chickenPlate(c,104,true)})},
 fbeers(c,w,h){fill(c,0,0,w,h,'#eef1e6');blobs(c,12,83,[0,0,w,110],26,['rgba(180,206,130,.75)','rgba(250,252,240,.7)','rgba(236,220,90,.5)']);fill(c,0,236,w,62,'#c9945c');dot(c,60,258,42,11,'#dcab74');dot(c,150,258,42,11,'#dcab74');scaled(c,60,256,1,()=>beer(c,176,{tone:'#ea9a2c',deep:'#d07818'}));scaled(c,150,256,1,()=>{beer(c,164,{tone:'#ecc862',deep:'#d8ab45',foam:'#f3ecd2'});blobs(c,8,124,[-34,-120,68,80],11,['rgba(255,255,255,.4)'])})},
 fdry(c,w,h){fill(c,0,0,w,h,'#191a1e');strokes(c,16,12,140,34,2,'rgba(240,242,244,.85)',27);scaled(c,90,176,1,()=>{shape(c,[[-58,-120],[58,-120],[48,0],[-48,0]],'#f2efe6');shape(c,[[-55,-66],[55,-66],[47,-3],[-47,-3]],'#dc9a22')});text(c,'“DRY”',90,92,26,'#b5232c',{align:'center',weight:800,face:serif,slant:.12});text(c,'“DRY”',90,212,28,'#c3252e',{align:'center',weight:800,face:serif,slant:.12});text(c,'辛口〈生〉',90,236,20,'#8fc6e8',{align:'center',weight:800,slant:.12})},
 // 夏の氷の旗。赤い字と青い波。左下の小さな白い文字は読めない。
 flag(c,w,h){fill(c,0,0,w,h,'#f6f5f8');text(c,'氷',98,150,138,'#e02a20',{align:'center',weight:900,face:'"Klee One","Hiragino Mincho StdN","YuMincho",'+jp,line:'#e02a20',width:9});c.fillStyle='#1f2f8f';for(const [x,y,r] of [[36,176,13],[72,168,17],[112,178,12],[142,172,15],[170,176,12]]){dot(c,x,y,r,r,'#1f2f8f');oval(c,x+r*.2,y+r*.1,r*.45,r*.45,'#f6f5f8',3)}for(const [x,y] of [[22,148],[44,158],[106,176],[166,152],[176,164]])dot(c,x,y,3.4,3.4,'#1f2f8f');c.beginPath();c.moveTo(0,206);c.bezierCurveTo(50,186,80,210,116,216);c.bezierCurveTo(150,216,170,196,200,180);c.lineTo(200,260);c.lineTo(0,260);c.closePath();c.fill();for(let i=0;i<3;i++)curve(c,[[20,212+i*8],[70,204+i*9],[122,234+i*5],[186,204+i*9]],'#f6f5f8',2.6);strokes(c,24,244,50,8,1,'#f6f5f8',28)},
 picDog(c,w,h){fill(c,0,0,w,h,'#e6d6bd');scaled(c,w*.5,h*.5,1,()=>{c.rotate(-1.1);hotdog(c,74)});strokes(c,12,h-22,70,12,1,'rgba(90,70,50,.5)',29)},
 picCurry(c,w,h){fill(c,0,0,w,h,'#cbb08a');strokes(c,14,14,84,22,2,'rgba(250,246,238,.8)',30);scaled(c,w*.52,h*.62,1,()=>{c.scale(1,1.3);curryPlate(c,72,{meat:false,seed:125})});c.save();c.translate(w-32,58);c.beginPath();for(let i=0;i<16;i++){const a=i*tau/16,r=i%2?17:24;c.lineTo(r*Math.cos(a),r*Math.sin(a))}c.closePath();c.fillStyle='#d3392c';c.fill();c.restore()},
 picDrink(c,w,h){backdrop(c,w,h,0,['#edc7a8','#e6b596']);strokes(c,16,12,90,18,2,'rgba(250,240,230,.8)',31);scaled(c,w*.5,h*.86,118,()=>tumbler(c,1,'#d4574a','#e89a86',{seed:126}))},
 wallDry(c,w,h){fill(c,0,0,w,h,'#17181b');fill(c,20,0,64,14,'#e0ab2c');text(c,'“DRY”',50,72,27,'#c3252e',{align:'center',weight:800,face:serif,slant:.12});text(c,'辛口',50,112,30,'#eef0f2',{align:'center',weight:800,slant:.12});text(c,'〈生〉',50,140,26,'#eef0f2',{align:'center',weight:800,slant:.12});strokes(c,10,170,80,18,3,'rgba(240,242,244,.5)',32)},
 // 立て看板に重ねて貼られた黄色い案内。枚数と向き、赤い丸までで、文字は読めない。
 easel(c,w,h){fill(c,0,0,w,h,'#2a2422');for(const [x,y,t] of [[36,8,.12],[104,20,.2],[14,78,-.05],[98,82,.12],[18,150,.03],[104,158,-.2]]){c.save();c.translate(x+34,y+32);c.rotate(t);fill(c,-38,-30,78,60,'#ecc055');fill(c,20,-24,18,30,'#d9584a');strokes(c,-32,-22,46,40,4,'rgba(110,60,30,.55)',33+x);dot(c,28,18,7,7,'#fbf7ee');c.restore()}dot(c,34,44,15,20,'#f6f2ea');dot(c,60,60,13,18,'#eebd34');fill(c,56,228,78,28,'#d9584a')},
 aboard(c,w,h){fill(c,0,0,w,h,'#f0e6d8');strokes(c,20,62,60,16,1,'rgba(90,70,50,.55)',34);dot(c,112,70,9,9,'#3a302a');dot(c,144,70,7,7,'#e5bd4a');scaled(c,104,186,1,()=>{c.rotate(-.75);hotdog(c,78)});strokes(c,20,238,90,14,1,'rgba(90,70,50,.4)',35)},
 // 厨房の奥に見える、白い花と蜜の器の大きな掲示
 petal(c,w,h){backdrop(c,w,h,0,['#d9c8a4','#b9a075']);blobs(c,46,127,[0,0,w*.6,h],20,['#f4efe2','#e9dfc4','#fbf8f0','#cda94a'],.6);dot(c,310,140,104,78,'#8f8a82');dot(c,310,132,94,64,'#5c3a1c');dot(c,310,128,80,48,'#b5762a');c.save();c.translate(300,60);c.rotate(.6);dot(c,0,0,26,54,'#c98f3a');for(let i=0;i<6;i++)curve(c,[[-24,-34+i*13],[24,-34+i*13]],'#8a5a1e',4);c.restore();shape(c,hexPath(150,96,40),'#e0ac2c');scaled(c,150,98,1.2,()=>bee(c,'#5c4416',1.8));text(c,'神戸養蜂場',150,172,27,'#4b3a22',{align:'center',weight:600,w:128})},
 // 右の壁。淡い灰色のれんがに白を薄く重ねた柄。横1.68m、縦0.936mで繰り返す。
 brick(c,w,h){
  fill(c,0,0,w,h,'#cfc9c1');const r=dice(17),n=12,m=7,a=w/m,b=h/n
  for(let j=0;j<n;j++)for(let i=-1;i<=m;i++){const k=((i+m)%m)*31+j*7+1,q=dice(k),x=i*a+(j%2?a/2:0),v=205+Math.round(26*q()),d=Math.round(5*q());fill(c,x+1,j*b+1,a-2,b-2,`rgb(${v+4},${v-d},${v-d-7})`);if(q()>.5)fill(c,x+3+a*.5*q(),j*b+3+b*.4*q(),a*.34*q(),b*.26,'rgba(246,243,238,.6)');if(q()>.72)fill(c,x+2+a*.6*q(),j*b+2,a*.2,b*.5,'rgba(170,160,150,.25)')}},
 // 床のモルタル。1.8m角で繰り返す淡いむら。端では濃さを戻し、継ぎ目を出さない。
 ground(c,w,h){fill(c,0,0,w,h,'#c8b89c');const r=dice(29);for(let i=0;i<64;i++){const u=34+60*r(),v=5+9*r(),x=u+(w-2*u)*r(),y=v+(h-2*v)*r();c.save();c.translate(x,y);c.scale(1,v/u);const g=c.createRadialGradient(0,0,0,0,0,u),t=r()>.5?'238,222,196':'136,112,84';g.addColorStop(0,`rgba(${t},.16)`);g.addColorStop(1,`rgba(${t},0)`);dot(c,0,0,u,u,g);c.restore()}},
 notice(c,w,h){fill(c,0,0,w,h,'#d8b23a');fill(c,11,11,w-22,h-22,'#fbf8ee');dot(c,80,32,7,6,'#dcb42c');dot(c,90,35,4,4,ink);['店内席のご利用は','イートインご注文の','お客様に限ります'].forEach((t,i)=>text(c,t,w/2,66+i*24,14.5,ink,{align:'center',weight:600,w:t.length*13.6}));strokes(c,22,130,126,20,2,'rgba(60,54,46,.45)',32);dot(c,62,184,8,8,'#d9ad2c');strokes(c,76,178,44,9,1,'rgba(60,54,46,.6)',36)},
 small(c,w,h){fill(c,0,0,w,h,'#e9d63e');fill(c,0,0,w,62,'#8fc66a');strokes(c,16,12,150,36,2,'rgba(250,250,240,.85)',33);blobs(c,20,91,[14,84,170,90],22,['#e58a3c','#f3c46a','#d9553a','#fbf3dc'],.7);strokes(c,16,184,120,18,2,'rgba(90,70,30,.5)',34)},
 asahi(c,w,h){fill(c,0,0,w,h,'#2b2f33');fill(c,3,3,w-6,h-6,'#33383d');text(c,'Asahi',10,24,14,'#e7eaec',{weight:700,face:latin,slant:.15})},
 grille(c,w,h){fill(c,0,0,w,h,'#efefec');fill(c,22,22,w-44,h-44,'#d2d3d1');for(let i=0;i<15;i++)fill(c,24,26+i*10,w-48,5,'#5b5e60')},
 // 厨房の棚の鍋や容器、機械の表示。形だけ。
 pots(c,w,h){fill(c,0,0,w,h,'#74777a');for(let i=0;i<9;i++){const x=10+i*42,t=[64,46,78,54,70,40,60,82,50][i];fill(c,x,h-t-8,34,t,['#c4c7c9','#e2e0da','#8f9396','#d6b98a','#b7babd'][i%5]);fill(c,x+3,h-t-8,6,t,'rgba(255,255,255,.35)');fill(c,x-1,h-t-11,36,4,'#dadcdd')}fill(c,0,h-8,w,8,'#aeb2b5')},
 gauge(c,w,h){fill(c,0,0,w,h,'#a7abae');for(let i=0;i<3;i++){fill(c,10+i*126,12,112,h-24,'#c2c6c8');fill(c,20+i*126,22,54,26,'#24282c');dot(c,98+i*126,36,9,9,'#4c5054');fill(c,20+i*126,64,92,28,'#8d9296')}},
 cutlery(c,w,h){fill(c,0,0,w,h,'#3d4046');for(let i=0;i<3;i++){fill(c,8+i*100,10,88,h-20,'#5b616b');fill(c,14+i*100,16,76,h-32,'#2b2e34');for(let j=0;j<7;j++)fill(c,20+i*100+j*10,20,4,h-40,j%2?'#c9ccd0':'#8f949b')}}
}
function tag(c,x,y,s,light){shape(c,[[x,y],[x+s,y],[x+s,y+s*.82],[x+s/2,y+s],[x,y+s*.82]],light?'#fbf8ee':'#e2b92c');outline(c,hexPath(x+s/2,y+s*.38,s*.24),ink,s*.03);scaled(c,x+s/2,y+s*.4,s*.011,()=>bee(c,ink,2));text(c,'神戸養蜂場',x+s/2,y+s*.76,s*.14,ink,{align:'center',weight:600,w:s*.72})}
function order(c,w,h,ja,en){fill(c,0,0,w,h,'#f4c21c');for(const [x,y] of [[18,h-14],[44,h],[w-14,h-20],[w-34,h-2],[w-16,14]])outline(c,hexPath(x,y,17),'#f7d352',3);text(c,ja,w/2,48,37,'#2c2718',{align:'center',weight:700,w:ja.length*37});text(c,en,w/2,74,19,'#2c2718',{align:'center',weight:500,face:latin,w:210})}
const fatBee=(c,k)=>{oval(c,-6,2,16,13,ink,1.6,.35);curve(c,[[-1,-10],[-7,14]],ink,4);curve(c,[[6,-7],[0,15]],ink,4);oval(c,-17,-6,8,8,ink,1.6);dot(c,-19,-7,1.4,1.4,ink);oval(c,4,-16,7,11,ink,1.5,.5);oval(c,15,-11,6,10,ink,1.5,.9);curve(c,[[-21,-13],[-24,-20]],ink,1.4)}
const basket=(c,x,y)=>{dot(c,x-22,y-24,14,14,'#e3b030');oval(c,x-22,y-24,14,14,ink,1.5);oval(c,x-34,y-12,13,13,ink,1.5);for(let i=0;i<6;i++)oval(c,x-4+(i%3)*7,y-22+Math.floor(i/3)*7,4,4,ink,1.2);oval(c,x+24,y-14,22,20,ink,1.6);for(let i=-1;i<2;i++)curve(c,[[x+24+i*11,y-31+Math.abs(i)*4],[x+24+i*14,y-13],[x+24+i*10,y+3]],ink,4);shape(c,[[x-46,y-4],[x+48,y-4],[x+34,y+28],[x-34,y+28]],'#c9982a');for(let i=0;i<8;i++)curve(c,[[x-42+i*12,y-2],[x-32+i*9,y+27]],ink,1.3);curve(c,[[x-46,y-4],[x+48,y-4]],ink,2.4)}
function hexBase(c,w,h){fill(c,0,0,w,h,'#f2cf45');const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(120,80,0,.06)');fill(c,0,0,w,h,g)}
function hexInner(c,w,h,f){c.save();c.beginPath();hexPath(w/2,h/2,h/2-13).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();f();c.restore()}
function beerCard(c,w,h,o){
 fill(c,0,0,w,h,o.ground);const k=w/253;scaled(c,0,0,k,()=>{
  blobs(c,18,o.stars[1]*13,[0,0,253,354],34,['rgba(255,255,255,.12)','rgba(150,90,0,.05)'])
  curve(c,[[24,150],[70,92],[58,152],[120,88],[100,156],[176,84],[150,154],[222,86]],o.swash,15)
  if(o.badge){dot(c,43,42,33,33,'#a8323e');text(c,'会場',43,40,20,'#fff',{align:'center',weight:700});text(c,'限定',43,62,20,'#fff',{align:'center',weight:700});text(c,o.top,190,38,11,'#fff',{align:'center',w:78});text(c,o.name,88,78,42,'#fff',{w:158,weight:800})}
  else{text(c,o.top,126,40,25,ink,{align:'center',w:168,weight:700});text(c,o.name,126,76,36,ink,{align:'center',w:212,weight:800})}
  const hand=o.badge?'#fff':'#2c2620';text(c,o.hand[0],o.badge?34:30,114,25,hand,{face:brush,weight:500,w:o.badge?110:116});text(c,o.hand[1],o.badge?66:58,144,25,hand,{face:brush,weight:500,w:o.badge?150:166})
  o.body.forEach((s,i)=>text(c,s,16,176+i*13,10.5,o.badge?'#fff':ink,{w:s.length*(o.badge?9:10.6),weight:600}));fill(c,12,212,112,82,o.box)
  ;['キレ','コク','香り','苦味'].forEach((s,i)=>{text(c,'【'+s+'】',12,228+i*18.5,11,o.badge?'#7d4a80':ink,{w:42,weight:700});text(c,'★'.repeat(o.stars[i])+'☆'.repeat(5-o.stars[i]),54,228+i*18.5,12,o.badge?'#7d4a80':ink,{w:64})})
  text(c,'ALC:5.0%',14,320,20,o.badge?'#7d4a80':ink,{w:104,weight:700,face:latin});c.save();c.translate(190,334);beer(c,186,{tone:o.tone,deep:o.tone,mark:'rgba(252,248,236,.9)'});c.restore();text(c,'¥1200',150,330,19,'#26221e',{face:brush,weight:500,w:66})
 })
}
// ---- 厨房の上の品書き10枚。1〜5は持ち帰りもできる品で、左上に赤い札が付く ----
const cloth=(c,h,tones,seed)=>{backdrop(c,474,h,0,tones);blobs(c,22,seed,[0,0,474,h*.6],44,['rgba(255,255,255,.22)','rgba(110,160,90,.25)','rgba(230,240,225,.3)'],.8)}
const table=(c,y,seed)=>{c.save();c.beginPath();c.rect(0,y,474,232-y);c.clip();plank(c,0,y,474,232-y,seed);c.restore();fill(c,0,y,474,232-y,'rgba(190,132,78,.38)')}
const badge=(c)=>{dot(c,42,40,26,26,'#f0a529');shape(c,[[26,34],[58,34],[60,62],[24,62]],'#d9382c');curve(c,[[34,34],[36,24],[48,24],[50,34]],'#d9382c',4);text(c,'TAKE',42,47,11,'#fbe9c8',{align:'center',weight:800,face:latin,w:28});text(c,'OUT',42,59,11,'#fbe9c8',{align:'center',weight:800,face:latin,w:24})}
const lemon=(c,x,y,r)=>{dot(c,x,y,r,r*.82,'#eec22a',-.2);dot(c,x-r*.25,y-r*.25,r*.5,r*.34,'rgba(255,240,150,.55)',-.3)}
const items=[
 ['はちみつレモネード','Honey Lemonade','800','',c=>{cloth(c,150,['#e9e7dc','#c7d3b8'],101);table(c,146,3);lemon(c,70,140,44);lemon(c,372,128,44);lemon(c,440,150,40);lemon(c,420,214,34);dot(c,228,206,76,17,'#d9a56c');scaled(c,228,202,176,()=>{tumbler(c,1,'#eadf8e','#e4ebe6',{seed:103});dot(c,.02,-.62,.19,.12,'#f1dc6a',-.4);dot(c,-.05,-.9,.1,.04,'#5c9145',.4)})}],
 ['巣蜜ソフトクリーム','Honeycomb Honey soft ice cream','980','02',c=>{cloth(c,232,['#4c8246','#6d9c62','#2f6236'],105);table(c,206,4);scaled(c,214,168,118,()=>softCream(c,1))}],
 ['マンゴーかき氷','Mango Shaved Ice','1,500','2',c=>{cloth(c,232,['#3d7a45','#5f9a5c','#2c5c38'],107);table(c,212,5);scaled(c,234,164,124,()=>mangoIce(c,1))}],
 ['プラントベースカレー','Plant-based Curry','1,200','0',c=>{plank(c,0,0,474,232,6);c.save();c.translate(236,112);c.rotate(.16);scaled(c,0,0,1,()=>curryPlate(c,214,{meat:false,seed:109}));c.restore()}],
 ['ハニーマスタードホットドッグ','Honey Mustard Hot Dog','1,000','02',c=>{fill(c,0,0,474,232,'#dcdad7');scaled(c,240,122,1,()=>hotdog(c,140))}],
 ['本格窯焼きナポリピッツァ〈蜂蜜がけ〉','Neapolitan Pizza〈honey topping〉','1,900','012',c=>{plank(c,0,0,474,232,5);fill(c,0,0,474,232,'rgba(20,16,14,.45)');scaled(c,222,122,1,()=>pizza(c,206,true,9));text(c,'マルゲリータ',12,216,17,'#fff',{w:96});text(c,'Margherita',118,216,15,'#fff',{face:latin,weight:500})}],
 // 7枚目は8月14日の写真に左端だけが写る。「牛カ」「Beef」より右は読めないので線に留め、絵も板とパンの色まで。
 ['牛カ','Beef','','',c=>{fill(c,0,0,474,232,'#6a5247');const r=dice(8);for(let i=0;i<18;i++)fill(c,i*27,0,2+3*r(),232,r()>.5?'#54403a':'#7d655a');shape(c,[[36,232],[70,92],[474,44],[474,232]],'#d8b57e');blobs(c,14,61,[90,96,340,104],34,['#c98f4a','#b27434','#a45c2c'],.6)}],
 ['チキンランチプレート','Chicken Lunch Plate','2,000','01',c=>{plank(c,0,0,474,232,8);scaled(c,240,122,1,()=>chickenPlate(c,214,false))}],
 ['タンドリーチキン＆ポテト','Tandoori Chicken & Potatoes','1,600','0',c=>{plank(c,0,0,474,232,9);scaled(c,240,120,1,()=>chickenPlate(c,198,true))}],
 ['タンドリーチキンカレー','Tandoori Chicken Curry','2,000','0',c=>{plank(c,0,0,474,232,10);c.save();c.translate(240,116);c.rotate(.2);curryPlate(c,214,{seed:111});c.restore()}]
]
items.forEach(([ja,en,price,marks,picture],i)=>{draw['board'+(i+1)]=(c,w,h)=>{
 fill(c,0,0,w,h,'#f8f7f4');c.save();c.beginPath();c.rect(0,0,w,232);c.clip();picture(c);c.restore();if(i<5)badge(c)
 ;[...marks].forEach((k,j)=>icon(c,w-12-(marks.length-j)*38,190,32,+k))
 text(c,ja,12,268,22,ink,{w:Math.min(330,ja.length*22),weight:700});text(c,en,12,294,17,ink,{weight:500,face:latin,w:Math.min(300,en.length*8.8)})
 if(price)text(c,'¥'+price,464,296,31,ink,{align:'right',weight:700,face:serif});else{fill(c,62,252,150,13,'rgba(70,64,58,.5)');fill(c,56,284,120,9,'rgba(70,64,58,.45)')}
}})
const clear=new Set(['dry','cafe','popular','best'])
export function print(cell){
 cell('honeySheet',W,W,c=>{fill(c,0,0,W,W,'#8b8781');for(const [name,[x,y,w,h]] of Object.entries(layout)){
  const [a,b]=design[name];
  // 透ける印刷は地を残さない。
  if(clear.has(name))c.clearRect(x-2,y-2,w+4,h+4)
  c.save();c.beginPath();c.rect(x-1,y-1,w+2,h+2);c.clip();c.translate(x,y);c.scale(w/a,h/b);draw[name](c,a,b);c.restore()}})
}
