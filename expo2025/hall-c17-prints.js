// C17 館内の文字・布・画面。写真で読める文だけを組み直し、読めない部分は行の濃淡に留める。
// 上映は一場面を独自の図で表す静止表現。実写の画素は使わない。
const {PI,sin,cos,hypot}=Math
const jp="'Noto Sans JP','Hiragino Sans','Yu Gothic',sans-serif",serif="'Noto Serif JP','Hiragino Mincho ProN',serif",deva="'Noto Sans Devanagari','Kohinoor Devanagari','Devanagari MT',sans-serif"
const list=[]
const add=(name,w,h,draw)=>list.push({name,w,h,draw})
const seeded=(s)=>()=>(s=(s*16807)%2147483647)/2147483647
const box=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const disc=(c,x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
const loop=(c,x,y,r,k,w=1)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke()}
const path=(c,pts,k,w=0,close=1)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}else{c.fillStyle=k;c.fill()}}
const type=(c,s,x,y,size,k,o={})=>{c.fillStyle=k;c.font=(o.weight||700)+' '+size+'px '+(o.font||jp);c.textAlign=o.align||'left';c.textBaseline='alphabetic';c.fillText(s,x,y)}
const down=(c,h,stops)=>{const g=c.createLinearGradient(0,0,0,h);stops.forEach(([t,k])=>g.addColorStop(t,k));return g}
const glow=(c,x,y,r,k,z)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,z);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
// 読めない小文字は、行の長さと濃さだけを残す。
const lines=(c,x,y,w,n,step,k,seed=7,thick=2)=>{const r=seeded(seed);for(let i=0;i<n;i++){let u=x;const end=x+w*(i===n-1?.55:.86+.14*r());while(u<end){const v=8+r()*22;box(c,u,y+i*step,Math.min(v,end-u),thick,k);u+=v+4}}}
const petal=(c,x,y,r,t,wide,k,line,w=1)=>{c.save();c.translate(x,y);c.rotate(t);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(wide,-r*.55,0,-r);c.quadraticCurveTo(-wide,-r*.55,0,0);c.closePath();if(k){c.fillStyle=k;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}c.restore()}
const flower=(c,x,y,r,n,k,core,line)=>{for(let i=0;i<n;i++)petal(c,x,y,r,i*2*PI/n,r*.42,k,line);disc(c,x,y,r*.26,core)}
const subtitle=(c,w,h,k='rgba(6,8,14,.55)')=>{box(c,w*.2,h*.86,w*.6,h*.085,k);lines(c,w*.27,h*.89,w*.46,1,1,'rgba(240,240,235,.75)',9,h*.022)}

// --- 大画面 ---
add('vista',1536,900,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#05070f'],[.62,'#0a1430'],[1,'#12305e']]))
  const r=seeded(41);for(let i=0;i<620;i++){const s=r()**5*2.3+.35;disc(c,r()*w,r()*h*.9,s,`rgba(${200+r()*55|0},${215+r()*40|0},255,${.35+.6*r()})`)}
  // 画面の下は地球の縁。
  c.save();c.beginPath();c.arc(w*.52,h*2.42,h*1.62,0,2*PI);c.clip();box(c,0,h*.74,w,h*.3,down(c,h,[[.78,'#77b6ea'],[.86,'#2a6fb8'],[1,'#123d77']]))
  for(let i=0;i<150;i++){c.save();c.translate(r()*w,h*(.80+.22*r()));c.rotate(-.2+.4*r());c.fillStyle=`rgba(240,247,252,${.12+.34*r()})`;c.beginPath();c.ellipse(0,0,14+66*r(),2+6*r(),0,0,2*PI);c.fill();c.restore()}c.restore()
  loop(c,w*.52,h*2.42,h*1.622,'rgba(150,215,255,.55)',7);loop(c,w*.52,h*2.42,h*1.632,'rgba(120,190,255,.18)',18)
  const rocket=(name,x,base,H,R,o)=>{
    const top=base-H
    if(o.boost)for(const s of [-1,1]){const b=o.boost;box(c,x+s*(R+b[0])-b[0],base-b[1],2*b[0],b[1],o.boosterColor||'#eef1f2');path(c,[[x+s*(R+b[0])-b[0],base-b[1]],[x+s*(R+b[0])+b[0],base-b[1]],[x+s*(R+b[0]),base-b[1]-3*b[0]]],'#f6f7f7')}
    box(c,x-R,top+H*.17,2*R,H*.83,'#eef1f2')
    for(const [a,b,k] of o.bands||[])box(c,x-R,top+H*a,2*R,H*(b-a),k)
    c.fillStyle='#fafafa';c.beginPath();c.moveTo(x-R*o.nose,top+H*.19);c.lineTo(x-R*o.nose,top+H*.085);c.quadraticCurveTo(x-R*o.nose*.8,top+H*.02,x,top);c.quadraticCurveTo(x+R*o.nose*.8,top+H*.02,x+R*o.nose,top+H*.085);c.lineTo(x+R*o.nose,top+H*.19);c.closePath();c.fill()
    box(c,x+R*.35,top+H*.08,R*.65,H*.9,'rgba(60,80,110,.20)')
    path(c,[[x-R*.7,base],[x+R*.7,base],[x+R*1.05,base+R*1.2],[x-R*1.05,base+R*1.2]],o.engine||'#b43a3c')
    type(c,name,x,top-20,o.size||28,'#f4f7fb',{align:'center',weight:700})
  }
  const base=h*.80
  rocket('SLV-3',w*.13,base,h*.30,6,{nose:1,bands:[[.28,.42,'#bb3f42'],[.7,.78,'#bb3f42']],size:25})
  rocket('ASLV',w*.265,base,h*.37,6,{nose:1,bands:[[.32,.36,'#30425f']],boost:[4,95],boosterColor:'#dfe4e8',size:25})
  rocket('PSLV-XL',w*.40,base,h*.47,12,{nose:1.18,bands:[[.22,.31,'#c9474a'],[.52,.62,'#c9474a'],[.80,.84,'#e9c7c3']],boost:[5,110],size:27})
  rocket('GSLV MK II',w*.555,base,h*.53,13,{nose:1.25,bands:[[.24,.27,'#3b5f94'],[.48,.50,'#8290a0']],boost:[7,170],size:27})
  rocket('SSLV',w*.70,base,h*.60,14,{nose:1.1,bands:[[.20,.25,'#4aa0c7'],[.44,.47,'#c9474a'],[.74,.77,'#c9474a'],[.96,1,'#c9474a']],size:28})
  rocket('LVM3',w*.865,base,h*.70,24,{nose:1.24,bands:[[.115,.125,'#ee8a35'],[.132,.142,'#4a9b58'],[.36,.38,'#a9b4bf'],[.55,.56,'#a9b4bf']],boost:[17,h*.40],size:32})
})
add('heritage',960,640,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#241743'],[.55,'#4b2c69'],[.8,'#6f4275'],[1,'#2a1b41']]))
  const r=seeded(71);path(c,[[0,h*.72],[w*.12,h*.42],[w*.23,h*.58],[w*.36,h*.27],[w*.5,h*.45],[w*.68,h*.20],[w*.83,h*.5],[w*.93,h*.38],[w,h*.52],[w,h],[0,h]],'#382352');path(c,[[w*.36,h*.27],[w*.30,h*.38],[w*.35,h*.36],[w*.40,h*.42],[w*.44,h*.38]],'#8c74a5');path(c,[[w*.68,h*.2],[w*.61,h*.33],[w*.66,h*.31],[w*.71,h*.38],[w*.76,h*.34]],'#8c74a5')
  // 石積みの本堂。段を重ねた塔身と前室。
  const X=w*.60,b=h*.80,s=h/640
  const block=(x,y,W,H,k)=>{box(c,x-W/2,y-H,W,H,k);for(let i=0;i<H/9;i++)box(c,x-W/2,y-i*9,W,1.2,'rgba(30,16,40,.45)')}
  block(X,b,210*s,96*s,'#a4603f');block(X+122*s,b,60*s,62*s,'#8a4b3a')
  for(let i=0;i<13;i++){const W=(150-7.6*i-.35*i*i)*s;block(X,b-(96+i*18)*s,W,18*s,i%3?'#b26a43':'#8d4e38')}
  path(c,[[X-34*s,b-330*s],[X+34*s,b-330*s],[X+20*s,b-362*s],[X-20*s,b-362*s]],'#c98c4a');box(c,X-26*s,b-370*s,52*s,8*s,'#7a4534');path(c,[[X-7*s,b-370*s],[X+7*s,b-370*s],[X,b-402*s]],'#e3b75c')
  box(c,X-20*s,b-70*s,40*s,70*s,'#2b1224');glow(c,X,b-36*s,90*s,'rgba(255,176,84,.55)','rgba(255,176,84,0)')
  box(c,0,b,w,h-b,down(c,h,[[.8,'#5a3a63'],[1,'#1d1231']]))
  for(let i=0;i<330;i++)disc(c,r()*w,r()*h,.7+1.7*r()*r(),`rgba(255,244,255,${.25+.55*r()})`)
  type(c,'KEDARNATH TEMPLE',w*.10,h*.30,30,'#f4eaf6',{weight:500})
})
add('lounge',640,380,(c,w,h)=>{
  box(c,0,0,w,h,'#141c26');glow(c,w*.5,h*.5,h*.75,'rgba(108,132,140,.75)','rgba(20,28,38,0)')
  const r=seeded(23);c.lineWidth=1.3
  for(let i=0;i<950;i++){const t=r()*2*PI,d=(r()**.6)*h*.62,x=w*.5+cos(t)*d*1.5,y=h*.5+sin(t)*d*.72,l=3+d*.055*r();c.strokeStyle=`rgba(${220+r()*35|0},${222+r()*30|0},${190+r()*50|0},${.2+.7*(1-d/h/.62)})`;c.beginPath();c.moveTo(x,y);c.lineTo(x-sin(t)*l*1.5,y+cos(t)*l*.75);c.stroke()}
})
add('innov',800,456,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#071a3f'],[1,'#0b4078']]));const r=seeded(5),p=[]
  for(let j=0;j<8;j++)for(let i=0;i<14;i++)p.push([w*(i+.5+.7*(r()-.5))/14,h*(j+.5+.7*(r()-.5))/8])
  for(const a of p)for(const b of p){const d=hypot(a[0]-b[0],a[1]-b[1]);if(d>1&&d<84)path(c,[a,b],`rgba(110,205,255,${.34*(1-d/84)})`,1.1,0)}
  for(const [x,y] of p){disc(c,x,y,1.6+2.4*r(),'#bfeaff')}
  for(let i=0;i<6;i++)loop(c,w*.5,h*.52,40+i*31,`rgba(150,220,255,${.42-i*.055})`,2)
  subtitle(c,w,h)
})
add('naga',400,240,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#8fb3b8'],[.45,'#57806a'],[1,'#22412d']]));path(c,[[0,h*.55],[w*.2,h*.3],[w*.42,h*.5],[w*.64,h*.24],[w,h*.5],[w,h],[0,h]],'#315c45');path(c,[[0,h*.8],[w*.32,h*.55],[w*.7,h*.76],[w,h*.62],[w,h],[0,h]],'#1f4531')
  path(c,[[w*.56,h*.74],[w*.70,h*.43],[w*.84,h*.74]],'#8a5a35');box(c,w*.6,h*.72,w*.2,h*.14,'#5e3a25');subtitle(c,w,h)
})
add('road',480,330,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#8cc4e4'],[.5,'#dfeef2'],[.52,'#9a7a56'],[1,'#7a5a3c']]));path(c,[[w*.46,h*.5],[w*.54,h*.5],[w*.95,h],[w*.05,h]],'#4a4e55')
  for(let i=0;i<6;i++){const t=(i/6)**1.6;box(c,w*.5-1-4*t,h*(.52+.46*t),2+8*t,h*.045*(t+.2),'#f3f1e6')}
  for(const s of [-1,1])for(let i=0;i<8;i++){const t=(i/8)**1.5;disc(c,w*(.5+s*(.09+.42*t)),h*(.49+.12*t),4+24*t,i%2?'#4e8a4c':'#3c7745')}
  subtitle(c,w,h)
})
add('rail',480,330,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#5ea4d2'],[.6,'#cfe5ea'],[1,'#4c7b55']]));path(c,[[0,h*.62],[w*.23,h*.34],[w*.5,h*.62]],'#6f9a80');path(c,[[w*.4,h*.62],[w*.74,h*.25],[w,h*.56],[w,h*.7]],'#5c8a75')
  // 谷を渡る鋼のアーチ。
  c.strokeStyle='#5b6672';c.lineWidth=7;c.beginPath();c.moveTo(w*.12,h*.92);c.quadraticCurveTo(w*.5,h*.12,w*.88,h*.92);c.stroke();box(c,0,h*.46,w,8,'#47525e')
  for(let i=1;i<12;i++){const x=i/12,y=(1-x)**2*.92+2*x*(1-x)*.12+x*x*.92;box(c,w*(.12+.76*x)-2,Math.min(h*.47,h*y),4,Math.abs(h*(y-.47)),'#5b6672')}
  box(c,w*.2,h*.405,w*.46,h*.055,'#e2772c');box(c,w*.2,h*.415,w*.46,h*.02,'#2c333c');subtitle(c,w,h)
})
add('states',640,380,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#16395c'],[.5,'#2d7787'],[1,'#0f3240']]));const r=seeded(19)
  for(let i=0;i<46;i++){const x=w*r(),H=h*(.10+.32*r());box(c,x,h*.62-H*.8,w*.028,H*.8+h*.02,`rgba(20,46,66,${.5+.4*r()})`);for(let j=0;j<H/11;j++)if(r()>.35)box(c,x+3+9*r(),h*.62-j*9,3,4,'rgba(255,214,130,.9)')}
  box(c,0,h*.62,w,h*.4,down(c,h,[[.6,'#1c5a6a'],[1,'#0a2533']]));for(let i=0;i<120;i++)box(c,w*r(),h*(.64+.3*r()),18*r()+3,1.5,'rgba(255,220,150,.38)')
  subtitle(c,w,h)
})
add('stateTall',160,480,(c,w,h)=>{box(c,0,0,w,h,down(c,h,[[0,'#6a1f3c'],[.5,'#c5593a'],[1,'#e2a349']]));for(let i=0;i<7;i++)flower(c,w*.5,h*(.09+.137*i),w*.31,12,i%2?'#f6d38c':'#fbe9c4','#7a2438','#7a2438')})
add('rear',640,380,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#3f4f86'],[1,'#6f74ab']]));for(let i=0;i<220;i++)box(c,i*w/220,0,1.1,h*.86,`rgba(${206+i%3*16},${205+i%5*9},244,${.25+.2*(i%4)/3})`)
  box(c,0,h*.2,w,9,'#c981a4');box(c,0,h*.23,w,3,'#efb4cb');box(c,0,h*.82,w,h*.18,'#0b0c12');type(c,'バーガルプル',w*.43,h*.93,26,'#f1f1ee',{weight:600,align:'center'})
})
add('diamond',360,360,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#0c6b86'],[.5,'#0b4d70'],[1,'#0c7994']]));c.strokeStyle='#4fd3e4';for(let i=0;i<5;i++){c.lineWidth=i%2?1:2.6;c.beginPath();c.moveTo(w/2,8+i*8);c.lineTo(w-8-i*8,h/2);c.lineTo(w/2,h-8-i*8);c.lineTo(8+i*8,h/2);c.closePath();c.stroke()}
  for(let i=0;i<4;i++)loop(c,w/2,h*.13,14+i*11,'rgba(98,224,240,.65)',1.6)
  for(let i=0;i<17;i++)path(c,[[w*.24+i*w*.0325,h*.285],[w*.24+(i+.5)*w*.0325,h*.262],[w*.24+(i+1)*w*.0325,h*.285]],'#46c4d8',1.2,0)
  c.save();c.beginPath();c.moveTo(w*.21,h*.30);c.lineTo(w*.79,h*.30);c.lineTo(w*.93,h*.47);c.lineTo(w*.93,h*.53);c.lineTo(w*.79,h*.68);c.lineTo(w*.21,h*.68);c.lineTo(w*.07,h*.53);c.lineTo(w*.07,h*.47);c.closePath();c.clip()
  box(c,0,h*.28,w,h*.42,down(c,h,[[.3,'#6d8fa3'],[.5,'#e6dcc4'],[.7,'#93a6ab']]));const r=seeded(3);for(let i=0;i<70;i++)glow(c,w*r(),h*(.32+.34*r()),12+34*r(),`rgba(${r()>.4?'255,250,236':'96,116,132'},.34)`,'rgba(200,200,200,0)');c.restore()
  lines(c,w*.36,h*.765,w*.28,1,1,'rgba(236,246,246,.9)',6,6)
})
add('stage',640,380,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#4d8fb5'],[.32,'#b7d3d2'],[.34,'#6c8a86'],[1,'#4f7c7b']]));const r=seeded(37)
  for(let j=0;j<20;j++)for(let i=0;i<34;i++){const t=(j/20)**1.35,y=h*(.34+.60*t),s=3+17*t;box(c,w*(i+.5*(j%2)+.6*r())/33-s,y,s*(1.2+r()),s*.72,['#d8d2c4','#b48a6c','#8fb0b1','#c9b99c','#5a7a62'][r()*5|0])}
  subtitle(c,w,h)
})
add('ministry',480,280,(c,w,h)=>{
  box(c,0,0,w,h,'#f5f6f5');path(c,[[w*.62,h*.52],[w*.70,h*.40],[w*.86,h*.42],[w*.9,h*.34],[w*.89,h*.5],[w*.80,h*.60],[w*.68,h*.61]],'#2f5d9e');for(let i=0;i<4;i++)path(c,[[w*(.66+.03*i),h*.52],[w*(.80+.02*i),h*(.45+.01*i)]],'#f5f6f5',2.4,0)
  loop(c,w*.145,h*.46,13,'#33383d',3);box(c,w*.125,h*.52,20,12,'#33383d');lines(c,w*.22,h*.43,w*.17,4,13,'#3b424a',12,5)
})
add('dancers',720,420,(c,w,h)=>{
  for(let i=0;i<6;i++){const x=i*w/6;c.save();c.beginPath();c.rect(x,0,w/6,h);c.clip();box(c,x,0,w/6,h,down(c,h,[[0,'#8da0c4'],[.45,'#55608e'],[1,'#c4cadb']]))
    // 尖頭アーチの列と光の筋、舞う人の影。
    path(c,[[x,0],[x+120,0],[x+120,h*.34],[x+108,h*.25],[x+88,h*.17],[x+60,h*.105],[x+32,h*.17],[x+12,h*.25],[x,h*.34]],'#b8856d');for(let k=0;k<6;k++)path(c,[[x+60,h*.1],[x+k*24-6,h*.86],[x+k*24+9,h*.86]],'rgba(236,240,255,.13)')
    c.save();c.translate(x+60,h*.72);const f=i%2?-1:1;c.scale(f,1);c.fillStyle='#5b3f47';c.beginPath();c.arc(1,-67,7.5,0,2*PI);c.fill();path(c,[[-7,-58],[9,-58],[7,-32],[22,2],[-18,2],[-6,-32]],'#7c4a4a');path(c,[[-6,-55],[-25,-66],[-29,-84]],'#5b3f47',4.5,0);path(c,[[8,-55],[27,-49],[36,-64]],'#5b3f47',4.5,0);path(c,[[-10,0],[-13,22]],'#5b3f47',5,0);path(c,[[11,0],[25,10],[18,20]],'#5b3f47',5,0);c.restore();glow(c,x+60,h*.86,60,'rgba(250,250,255,.45)','rgba(250,250,255,0)');c.restore()}
})
add('hallTall',160,480,(c,w,h)=>{box(c,0,0,w,h,down(c,h,[[0,'#1b2a55'],[1,'#4f2d5c']]));for(let i=0;i<9;i++)petal(c,w/2,h*.62,h*.29,(i-4)*.24,26,`rgba(${230-i*6},${150+i*8},${120+i*9},.75)`);lines(c,w*.22,h*.78,w*.56,3,18,'rgba(250,246,238,.8)',4,5)})
add('innovTall',140,520,(c,w,h)=>{box(c,0,0,w,h,down(c,h,[[0,'#07162f'],[1,'#0d3763']]));for(let i=0;i<20;i++)path(c,[[r1(i)*w,0],[r1(i+7)*w,h]],'rgba(90,190,240,.25)',1,0);c.save();c.translate(w*.60,h*.93);c.rotate(-PI/2);type(c,'INNOVATIVE INDIA',0,0,44,'#e8f6ff',{weight:700});c.restore()})
function r1(i){return (sin(i*12.9898)*43758.5453%1+1)%1}

// --- 天井布 ---
add('dome',900,900,(c,w)=>{
  box(c,0,0,w,w,'#5a2a26');const m=w/2,ring=(r,k)=>disc(c,m,m,r,k)
  ring(440,'#d58f80');ring(426,'#2e2428')
  for(let i=0;i<30;i++){const t=i*2*PI/30;flower(c,m+cos(t)*392,m+sin(t)*392,20,7,'#d7867d','#f1c7a8');for(let k=-1;k<2;k+=2)petal(c,m+cos(t+.1)*(392+k*14),m+sin(t+.1)*(392+k*14),17,t+k*1.1,6,'#a95e58')}
  ring(356,'#e0a592');ring(344,'#a8494a');for(let i=0;i<54;i++){const t=i*2*PI/54;flower(c,m+cos(t)*321,m+sin(t)*321,11,6,'#e2a08d','#6a2a30')}
  ring(297,'#efbda8');ring(288,'#33292e');ring(272,'#d88f82');for(let i=0;i<46;i++){const t=i*2*PI/46;petal(c,m+cos(t)*226,m+sin(t)*226,42,t+PI/2,15,'#b45250','#f0c1ad',1.5)}
  ring(212,'#e9b09c');ring(203,'#3a2a2e');ring(190,'#b75955');for(let i=0;i<34;i++){const t=i*2*PI/34;flower(c,m+cos(t)*170,m+sin(t)*170,12,6,'#edb7a2','#6b2b32')}
  ring(148,'#e9b19e');ring(139,'#3a2a2e');ring(130,'#e6a294');for(let i=0;i<40;i++)petal(c,m,m,128,i*2*PI/40,8,null,'#a94c4b',1.4);ring(34,'#8c3a3d');flower(c,m,m,30,16,'#e6a294','#5b2329')
})
add('fresco',900,220,(c,w,h)=>{
  box(c,0,0,w,h,'#4c2320');for(const [y,k] of [[0,'#8d4b38'],[h-20,'#8d4b38']]){box(c,0,y,w,20,k);for(let i=0;i<60;i++)petal(c,i*15+7,y+18,15,0,5,'#d09a6d')}
  const r=seeded(13);for(let i=0;i<6;i++){const x=75+i*150;c.strokeStyle='#b77a55';c.lineWidth=3;c.strokeRect(x-66,34,132,h-68);if(i%2)flower(c,x,h/2,50,12,'#b56a50','#e2b387','#f0cda5');else{for(let k=0;k<5;k++)loop(c,x-20+k*10,h/2-14+k*8,30-k*5,'#cc8f69',3);flower(c,x+34,h/2+26,19,6,'#d79d78','#7b3a2c')}}
  for(let i=0;i<340;i++)disc(c,r()*w,r()*h,1+2*r(),'rgba(30,12,10,.25)')
})
add('tribal',600,96,(c,w,h)=>{box(c,0,0,w,h,'#6d3225');box(c,0,5,w,4,'#e8cdb2');box(c,0,h-9,w,4,'#e8cdb2');const k='#f1ddc6'
  for(let i=0;i<13;i++){const x=24+i*46;if(i%4===2){loop(c,x,h/2,19,k,2);for(let j=0;j<12;j++)path(c,[[x,h/2],[x+cos(j*PI/6)*18,h/2+sin(j*PI/6)*18]],k,1,0);continue}
  disc(c,x,27,4.6,k);path(c,[[x-9,32],[x+9,32],[x,47]],k);path(c,[[x,47],[x-9,62],[x+9,62]],k);path(c,[[x-9,33],[x-18,24+i%3*7]],k,1.8,0);path(c,[[x+9,33],[x+18,45-i%3*7]],k,1.8,0);path(c,[[x-4,62],[x-7,78]],k,1.8,0);path(c,[[x+4,62],[x+8,78]],k,1.8,0)}})

// --- 表示と文字 ---
const sign=(name,ja,en,a=34,b=40)=>add(name,384,120,(c,w,h)=>{box(c,0,0,w,h,down(c,h,[[0,'#c03a25'],[1,'#a62c1b']]));ja?type(c,ja,w/2,49,a,'#fff8ee',{align:'center',weight:700}):lines(c,w*.3,30,w*.4,1,1,'rgba(255,248,238,.7)',4,14);type(c,en,w/2,95,b,'#fff8ee',{align:'center',weight:700})})
sign('signOneness','ワンネスラウンジ','Oneness Lounge');sign('signHeritage','ヘリテージゾーン','Heritage Zone');sign('signOdop','1地区1製品','ODOP');sign('signMinistry','省議室','Ministry Chambers',34,36);sign('signHall','多目的ホール','Multipurpose Hall',34,38);// 州の展示室の日本語は写真で布掛けに隠れているため、濃淡だけを置く。
sign('signState',null,'State Hall')
add('mithila',900,92,(c,w)=>type(c,'MITHILA ART GALLERY',w/2,68,66,'#171210',{align:'center',weight:700}))
add('bonds',520,130,(c,w)=>{type(c,'BONDS OF SOIL',w/2,56,56,'#2c1c14',{align:'center'});type(c,'土の絆',w/2,112,42,'#2c1c14',{align:'center'})})
add('odop',820,150,(c,w)=>{type(c,'ONE DISTRICT ONE PRODUCT',w/2,58,50,'#1d1714',{align:'center'});type(c,'Where regional craftsmanship shines',w/2,116,40,'#1d1714',{align:'center',weight:500})})
add('emblem',440,330,(c,w,h)=>{
  const k='#141b33';box(c,92,2,244,13,k);box(c,209,4,14,152,k)
  ;['WORLD','EXPO','2025','OSAKA JAPAN'].forEach((s,i)=>type(c,s,200,44+i*32,i<3?25:21.5,k,{align:'right',weight:800}));type(c,'भारत',234,46,30,k,{font:deva,weight:900});type(c,'BHARAT',234,86,26,k,{weight:900});type(c,'バーラト',234,126,26,k,{weight:900})
  type(c,'यत्र विश्वं भवत्येकनीडम्',w/2,214,31,k,{align:'center',font:deva,weight:800});box(c,10,238,w-20,5,'#d9763b')
  // 英文は写真で中央の一語が像に隠れている。その部分だけ字形を起こさない。
  type(c,'WHERE THE WORLD',16,276,20.5,k,{weight:900});type(c,'A NEST',w-16,276,20.5,k,{align:'right',weight:900});box(c,222,264,108,8,'rgba(20,27,51,.32)')
})
const label=(name,items)=>add(name,300,340,(c,w,h)=>{const k='#2b2430';items.forEach(([a,b,arrow],i)=>{const y=34+i*(items.length>3?72:92);disc(c,28,y-4,12,'#4b4350');for(let j=0;j<6;j++)disc(c,28+cos(j)*6,y-4+sin(j*1.05)*6,1.5,'#b9b1b8')
  a.forEach((s,j)=>type(c,s,48,y+j*17,13.5,k));b.forEach((s,j)=>type(c,s,170,y+j*17,13,k));lines(c,48,y+a.length*18-6,96,3,9,'rgba(43,36,48,.62)',5+i,3);lines(c,168,y+b.length*18-6,82,3,9,'rgba(43,36,48,.62)',8+i,3);if(arrow)type(c,arrow,270,y+4,21,k)});lines(c,30,h-22,240,2,9,'rgba(43,36,48,.5)',3,2)})
label('mithila1',[[['Lord Ganesha','in a Conch Shell'],['法螺貝のガネー','シャ像'],'↑'],[['Peacock'],['孔雀'],'←'],[['A Metal Ewer'],['金属製の水差し'],'→'],[['Vintage Car'],['自動車'],'↓']])
label('mithila2',[[['Rokusuke Ei’s','painting'],['永六輔の絵画'],'↑'],[['The Bridge'],['橋'],'→']])
label('mithila3',[])
add('bodhi',460,330,(c,w,h)=>{const r=seeded(8),k='rgba(38,30,26,.85)'
  for(let i=0;i<4;i++){const x=i>1?245:24,y=30+(i%2)*92;for(let j=0;j<3;j++)box(c,x,y+j*17,62,11,j%2?'#c59a4d':'#a8572f');lines(c,x+74,y+(i>1?6:2),118,i>1?5:6,10,k,11+i,3)}
  type(c,'Dhammapada',320,24,14,k);type(c,'Milindapañha',320,116,14,k);box(c,186,222,74,82,'#4a2419');disc(c,223,246,12,'#8a5438');path(c,[[200,300],[206,262],[240,262],[248,300]],'#b0642c');lines(c,274,232,160,7,10,k,31,3);lines(c,24,226,146,7,10,k,32,3);disc(c,120,316,6,'#a02a2a');type(c,'大谷大学',134,321,14,k)})
add('article',200,440,(c,w,h)=>{lines(c,14,18,120,2,18,'rgba(48,30,22,.95)',3,8);for(let i=0;i<4;i++)lines(c,14,74+i*92,172,8,10,'rgba(48,30,22,.62)',20+i,3)})
const brass=(name,a,b)=>add(name,256,56,(c,w,h)=>{box(c,0,0,w,h,down(c,h,[[0,'#d8d2c2'],[1,'#a69f8f']]));type(c,a,w/2,b?26:36,a.length>20?11.5:20,'#262420',{align:'center'});if(b)type(c,b,w/2,46,b.length>27?11:13,'#262420',{align:'center',weight:500})})
brass('chenab','CHENAB BRIDGE');brass('howrah','HOWRAH BRIDGE');brass('nagpur','ASIA’S LONGEST DOUBLE DECKER FLYOVER','2024 • NAGPUR, MAHARASHTRA');brass('sudarshan','SUDARSHAN SETU','2024 • OKHA-BEYT DWARKA, GUJARAT');brass('dhola','DHOLA SADIYA BRIDGE','2017 • TINSUKIA, ASSAM');brass('bogibeel','BOGIBEEL BRIDGE','2018 • DIBRUGARH, ASSAM')
add('exit',160,72,(c,w,h)=>{box(c,0,0,w,h,'#f4fbf4');box(c,4,4,w-8,h-8,'#12945a');box(c,18,12,34,48,'#f4fbf4');disc(c,72,20,6,'#f4fbf4');path(c,[[70,28],[60,40],[48,40]],'#f4fbf4',7,0);path(c,[[60,38],[64,50],[52,60]],'#f4fbf4',6,0);path(c,[[66,30],[80,36],[84,30]],'#f4fbf4',5,0);path(c,[[100,36],[142,36]],'#f4fbf4',7,0);path(c,[[128,22],[144,36],[128,50]],'#f4fbf4')})
add('noentry',150,210,(c,w,h)=>{box(c,0,0,w,h,'#f3f3f1');disc(c,w/2,64,46,'#d3262a');box(c,w/2-31,55,62,18,'#fff');type(c,'立入禁止',w/2,150,28,'#c62a2a',{align:'center'});type(c,'NO ENTRY',w/2,186,21,'#c62a2a',{align:'center'})})
add('mayur',300,460,(c,w,h)=>{
  box(c,0,0,w,h,down(c,h,[[0,'#3a62b0'],[1,'#2a4a95']]));for(let i=0;i<9;i++)loop(c,w*.62,h*.36,110+i*22,'rgba(120,160,225,.22)',1.5)
  c.fillStyle='#f8f8f6';c.beginPath();c.ellipse(w*.60,h*.37,108,104,-.15,0,2*PI);c.fill();loop(c,w*.6,h*.37,118,'rgba(250,250,250,.7)',4)
  const X=w*.60;type(c,"Hi, I'm Mayur",X+8,h*.325,19,'#23346f',{align:'center'});type(c,'The Mascot of',X+10,h*.375,10.5,'#23346f',{align:'center',weight:500});type(c,'India Pavilion - Bharat at',X+10,h*.402,10.5,'#23346f',{align:'center',weight:500});type(c,'Expo 2025, Osaka, Japan',X+10,h*.43,10.5,'#23346f',{align:'center',weight:500})
  box(c,X-37,h*.455,94,15,'#a8322c');type(c,'13-04-2025 to 13-10-2025',X+10,h*.479,7.2,'#fff',{align:'center'})
  // 孔雀の人形の姿。青い胴、橙の翼と足。
  const b='#1b62a3';c.fillStyle='rgba(20,30,70,.4)';c.beginPath();c.ellipse(w*.5,h*.87,76,14,-.2,0,2*PI);c.fill();c.fillStyle=b;c.beginPath();c.ellipse(w*.32,h*.75,31,56,0,0,2*PI);c.fill();path(c,[[w*.265,h*.68],[w*.285,h*.50],[w*.355,h*.50],[w*.375,h*.68]],b);disc(c,w*.32,h*.475,18,b);for(let i=-1;i<2;i++)petal(c,w*.32,h*.44,27,i*.4,7,'#17518c');for(const s of [-1,1]){c.fillStyle='#e8902b';c.beginPath();c.ellipse(w*.32+s*34,h*.725,12,34,s*-.25,0,2*PI);c.fill();disc(c,w*.32+s*7,h*.468,6,'#fff');disc(c,w*.32+s*7,h*.468,3.2,'#15151a');path(c,[[w*.32+s*11,h*.86],[w*.32+s*15,h*.90]],'#e8902b',8,0)}path(c,[[w*.32-5,h*.484],[w*.32+5,h*.484],[w*.32,h*.51]],'#f0a52c')
  box(c,0,h-22,w,22,'#eef1f5');lines(c,10,h-13,270,1,1,'#33406f',3,4)
})
add('bazaar',240,330,(c,w,h)=>{box(c,0,0,w,h,'#16737c');box(c,10,10,w-20,h-20,'#0f626c');for(const [x,y] of [[200,46],[206,268],[34,284]])flower(c,x,y,40,12,'#d8583b','#f3c04b','#f3c04b');for(let i=-2;i<3;i++)petal(c,64,78,42,i*.45,11,'#f1a32d','#b9502e');type(c,'BHARAT',24,126,38,'#f07a3a');type(c,'BAZAAR',24,164,38,'#f07a3a');type(c,'インド雑貨',24,214,34,'#fbf6e8');lines(c,24,236,150,2,12,'rgba(251,246,232,.7)',3,4)})
// 印の台の掲示。会場の公式人物の絵は正確な原図がないため描かず、色の面と読める文だけを置く。
add('stamp',220,300,(c,w,h)=>{box(c,0,0,w,h,'#f7f6f2');c.strokeStyle='#cf3a35';c.lineWidth=9;c.strokeRect(10,10,w-20,h*.62);const r=seeded(29);for(let j=0;j<17;j++)for(let i=0;i<17;i++)if(r()>.52)box(c,34+i*9,24+j*9,9,9,'rgba(52,52,58,.62)');box(c,72,72,76,56,'#f7f6f2');type(c,'GET THE',110,96,16,'#cf3a35',{align:'center'});type(c,'STAMP!',110,116,17,'#cf3a35',{align:'center'});box(c,10,h*.68,w-20,h*.29,'#27458f');type(c,'スマホでも',114,h*.79,20,'#fff',{align:'center'});type(c,'スタンプラリー',114,h*.89,22,'#fff',{align:'center'})})
add('stampNote',260,170,(c,w,h)=>{box(c,0,0,w,h,'#f4efe2');type(c,'全て同じスタンプです。',14,58,21,'#2a2622');type(c,'おせたら右へ →',46,92,20,'#2a2622',{weight:500});type(c,'All stamps have',32,126,19,'#2a2622',{weight:500,font:serif});type(c,'the same design',32,150,19,'#2a2622',{weight:500,font:serif})})

// --- 布と図案 ---
add('ikat',320,320,(c,w,h)=>{box(c,0,0,w,h,'#9d3020');for(let j=0;j<8;j++){const y=j*40;box(c,0,y,w,3,'#ecd2b0');box(c,0,y+36,w,2,'#3b1410');if(j%2)for(let i=0;i<10;i++){const x=16+i*32;path(c,[[x-9,y+31],[x-9,y+18],[x+5,y+18],[x+9,y+9],[x+12,y+14],[x+8,y+20],[x+8,y+31],[x+5,y+31],[x+5,y+24],[x-5,y+24],[x-5,y+31]],'#ecd2b0')}else for(let i=0;i<20;i++){path(c,[[i*16,y+32],[i*16+8,y+9],[i*16+16,y+32]],i%2?'#ecd2b0':'#54190f');path(c,[[i*16+4,y+32],[i*16+8,y+20],[i*16+12,y+32]],'#c98438')}}})
add('stripe',200,200,(c,w,h)=>{box(c,0,0,w,h,'#17130f');for(let j=0;j<4;j++){const y=6+j*50,k=['#d4762e','#caa03c','#d25631','#d4a04a'][j];box(c,0,y,w,25,k);for(let i=0;i<8;i++){path(c,[[i*25,y+12.5],[i*25+12.5,y+3],[i*25+25,y+12.5],[i*25+12.5,y+22]],'#2a1b12');path(c,[[i*25+7,y+12.5],[i*25+12.5,y+8],[i*25+18,y+12.5],[i*25+12.5,y+17]],'#f0dcae')}}})
add('oval',200,200,(c,w,h)=>{box(c,0,0,w,h,'#e7dcc4');for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=i*25+12.5,y=j*25+12.5,k=['#c96a2c','#2f5f8f','#5d8a55','#b8862f'][(i+j*3)%4];c.save();c.translate(x,y);c.rotate((i+j)%2?PI/4:-PI/4);c.strokeStyle=k;c.lineWidth=4;c.beginPath();c.ellipse(0,0,14,7,0,0,2*PI);c.stroke();c.restore();disc(c,x,y,2.4,k)}})
add('chair',160,160,(c,w,h)=>{box(c,0,0,w,h,'#d9a62b');for(let j=0;j<5;j++)for(let i=0;i<5;i++){flower(c,i*32+16,j*32+16,13,8,(i+j)%2?'#b5522a':'#3d7a6a','#f3dd9a')}})
add('jaliwall',200,200,(c,w,h)=>{box(c,0,0,w,h,'#c48b52');for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=i*25+12.5,y=j*25+12.5;path(c,[[x-11,y],[x,y-11],[x+11,y],[x,y+11]],'#8a5229',3);disc(c,x,y,3.4,'#8a5229')}})
const rug=(name,k,m,l,z)=>add(name,420,420,(c,w,h)=>{
  box(c,0,0,w,h,k);box(c,14,14,w-28,h-28,l);box(c,22,22,w-44,h-44,m);for(let i=0;i<15;i++)for(const [x,y] of [[36+i*25,39],[36+i*25,h-39],[39,36+i*25],[w-39,36+i*25]]){path(c,[[x-9,y],[x,y-9],[x+9,y],[x,y+9]],l);disc(c,x,y,3,z)}
  box(c,58,58,w-116,h-116,l);box(c,63,63,w-126,h-126,k);const r=seeded(name.length*7+3)
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){const x=92+i*59,y=92+j*59;c.strokeStyle=(i+j)%2?l:z;c.lineWidth=5;c.beginPath();c.moveTo(x-24,y+16);c.quadraticCurveTo(x-6,y-26,x+5,y);c.quadraticCurveTo(x+14,y+22,x+25,y-14);c.stroke();flower(c,x+4,y-1,13,6,r()>.5?m:z,l)}
})
rug('rugDark','#2b2320','#8f3f34','#e2d2b8','#74806c');rug('rugPale','#e7ddcc','#8e93ad','#4e4559','#c47a7f')
add('geo',300,300,(c,w,h)=>{box(c,0,0,w,h,'#e8e2d5');for(let j=0;j<6;j++)for(let i=0;i<6;i++){const x=i*50+25,y=j*50+25;for(let k=0;k<3;k++)path(c,[[x-24+k*8,y],[x,y-24+k*8],[x+24-k*8,y],[x,y+24-k*8]],k%2?'#e8e2d5':'#3a4152');}for(const y of [0,h-10])box(c,0,y,w,10,'#3a4152')})
const sari=(name,k,edge,gold,style)=>add(name,200,300,(c,w,h)=>{
  box(c,0,0,w,h,k);if(style===1)box(c,0,h*.72,w,h*.28,edge);box(c,0,0,12,h,edge);box(c,w-12,0,12,h,edge);for(let i=0;i<20;i++){path(c,[[1,i*15],[11,i*15+7],[1,i*15+14]],gold);path(c,[[w-1,i*15],[w-11,i*15+7],[w-1,i*15+14]],gold)}
  for(let j=0;j<12;j++)for(let i=0;i<7;i++){const x=28+i*25+(j%2)*12,y=14+j*18;if(x<w-16)style===2?path(c,[[x-4,y],[x,y-5],[x+4,y],[x,y+5]],gold):disc(c,x,y,2,gold)}
  const b=h*.74;for(const y of [b,b+22,h-18])box(c,12,y,w-24,3,gold);for(let i=0;i<8;i++)petal(c,24+i*22,h-24,32,0,9,null,gold,2);for(let i=0;i<11;i++)path(c,[[14+i*16,b+20],[22+i*16,b+5],[30+i*16,b+20]],gold,1.6,0)
})
sari('sariBlue','#2456b8','#e0702d','#b79ad2',1);sari('sariWhite','#ece4d8','#d9c7ac','#b98d76',2);sari('sariViolet','#50308c','#3d2470','#c89a43',1);sari('sariOrange','#dc8327','#8f6d24','#e9c765',1);sari('sariPink','#c62470','#d9622c','#eebf5e',2);sari('sariBlack','#191516','#b52a2c','#cfa14a',1);sari('sariPlum','#4b3252','#e2d8cc','#d9cdbf',2);sari('sariRed','#b2262f','#4a2a78','#e7dccb',2)
add('cushion',160,160,(c,w,h)=>{box(c,0,0,w,h,'#17264f');for(let i=0;i<8;i++)petal(c,80,80,48,i*PI/4,15,'#e9e6dc','#17264f',2);disc(c,80,80,13,'#17264f');flower(c,80,80,11,8,'#c9a55a','#e9e6dc');for(const [x,y] of [[20,20],[140,20],[20,140],[140,140]])flower(c,x,y,12,6,'#e9e6dc','#17264f')})
add('patch',200,200,(c,w,h)=>{const r=seeded(57),ks=['#a82a3a','#2c3f76','#d08a35','#3e7a62','#7b2f63','#e1cfa4','#c04f32'];for(let j=0;j<5;j++)for(let i=0;i<5;i++){const x=i*40,y=j*40,k=ks[r()*7|0],q=ks[r()*7|0];box(c,x,y,40,40,k);r()>.5?flower(c,x+20,y+20,17,8,q,'#f1e3bb'):[0,1,2].forEach(z=>loop(c,x+20,y+20,5+z*5,z%2?'#f1e3bb':q,2.6));c.strokeStyle='#f1e3bb';c.lineWidth=1.2;c.strokeRect(x+2,y+2,36,36)}})
add('phul',160,160,(c,w,h)=>{box(c,0,0,w,h,'#17130f');for(const [x,y,s] of [[44,44,31],[116,52,28],[62,116,33],[128,126,24]]){flower(c,x,y,s,8,'#d63a86','#efd46c');for(let i=0;i<3;i++)petal(c,x+s*.8,y+s*.6,22,1+i*.8,7,'#3f9a55')}c.strokeStyle='#e7c55d';c.lineWidth=2.5;for(let i=0;i<4;i++){c.beginPath();c.arc(20+i*42,82+(i%2)*12,11,0,4.4);c.stroke()}})
add('brocade',200,280,(c,w,h)=>{box(c,0,0,w,h,'#7d1522');c.strokeStyle='#d9ac48';c.lineWidth=6;c.strokeRect(9,9,w-18,h-18);c.lineWidth=2;c.strokeRect(20,20,w-40,h-40);path(c,[[80,226],[120,226],[126,186],[110,170],[90,170],[74,186]],'#d9ac48');const r=seeded(15);for(let i=0;i<44;i++){const t=(i/44-.5)*3,l=50+88*r();petal(c,100+sin(t)*l*.62,168-cos(t)*l*.86,20,t,7,i%3?'#d9ac48':'#eed28c')}})
// 細密画は、縁取りと主題の大きな形だけを独自に描く。
const mini=(name,kind)=>add(name,160,200,(c,w,h)=>{
  const K=[['#efe5cf','#8e2f28'],['#1c1a1e','#d8b355'],['#f0e6cc','#2f5b4b'],['#e6d2a4','#6b2b20'],['#f4efe2','#243c63'],['#bf4a2c','#f2dca4']][kind];box(c,0,0,w,h,K[0]);c.strokeStyle=K[1];c.lineWidth=7;c.strokeRect(9,9,w-18,h-18);for(let i=0;i<13;i++)for(const y of [18,h-18])disc(c,20+i*10,y,2.4,K[1])
  if(kind===0||kind===4){for(let i=0;i<14;i++)petal(c,80,132,82,(i-6.5)*.21,9,i%2?'#3e7d80':'#c9762f',K[1]);c.fillStyle='#2c5f93';c.beginPath();c.ellipse(80,136,15,25,0,0,2*PI);c.fill();path(c,[[80,118],[78,92],[86,84]],'#2c5f93',7,0);path(c,[[74,160],[72,174]],K[1],2,0);path(c,[[86,160],[88,174]],K[1],2,0)}
  else if(kind===1){path(c,[[26,150],[134,150],[120,166],[40,166]],K[1]);for(let i=0;i<5;i++){petal(c,40+i*20,146,40+i%2*12,0,9,K[1]);disc(c,40+i*20,100-i%2*12,5,K[1])}}
  else if(kind===2||kind===3){path(c,[[80,176],[76,116],[84,116]],K[1]);for(let i=0;i<30;i++){const t=(i/30-.5)*3.5;petal(c,80+sin(t)*(20+i%3*16),108-cos(t)*(16+i%3*17),16,t,6,i%2?'#4d8450':K[1])}for(const s of [-1,1]){disc(c,80+s*36,158,8,K[1]);path(c,[[80+s*36-10,180],[80+s*36+10,180],[80+s*36,160]],K[1])}}
  else{for(let i=0;i<4;i++)loop(c,80,100,18+i*13,K[1],3.5);flower(c,80,100,20,10,K[1],K[0])}
})
for(let i=0;i<6;i++)mini('mini'+i,i)
add('eiPainting',200,220,(c,w,h)=>{
  // 永六輔の絵の額。笛を持つ人物と向き合う人物の大きな輪郭だけ。
  box(c,0,0,w,h,'#eee9dc');c.strokeStyle='#8c8678';c.lineWidth=1.5;c.strokeRect(26,26,w-52,h-52);const k='#4b4436',o='#d3903f'
  for(const [x,f] of [[72,1],[128,-1]]){c.save();c.translate(x,0);c.scale(f,1);c.strokeStyle=k;c.lineWidth=2;c.beginPath();c.arc(0,72,12,0,2*PI);c.stroke();for(let i=0;i<5;i++)petal(c,-2,60,16,(i-2)*.5,4,null,k,1.2);path(c,[[-9,86],[11,86],[14,120],[22,172],[-20,172],[-12,120]],k,2);path(c,[[-10,122],[13,122],[19,160],[-16,160]],o);path(c,[[10,92],[26,88],[32,78]],k,2.4,0);for(let i=0;i<5;i++)path(c,[[-14+i*7,126],[-17+i*9,166]],k,1,0);disc(c,4,71,2,k);c.restore()}
  path(c,[[84,78],[122,70]],k,3,0)
})
add('circuit',420,560,(c,w,h)=>{
  box(c,0,0,w,h,'#121214');const r=seeded(77),k='#d9a27c'
  const trace=(pts,z=k)=>{path(c,pts,z,1.8,0);for(const p of [pts[0],pts[pts.length-1]]){disc(c,p[0],p[1],4,'#e9d8c4');disc(c,p[0],p[1],1.6,'#121214')}}
  for(let i=0;i<13;i++){const d=i*9;trace([[24+d,40+d*.6],[24+d,150-d*.3],[70+d,190-d*.3],[150-d*.2,190-d*.3],[190-d*.2,150-d*.4]])}
  for(let i=0;i<11;i++){const d=i*9;trace([[w-24-d,44+d*.5],[w-24-d,180-d*.4],[w-80-d,236-d*.4],[232+d*.2,236-d*.4]],i%3?k:'#cfcac2')}
  for(let i=0;i<8;i++){c.strokeStyle=k;c.lineWidth=1.8;c.beginPath();c.ellipse(w*.46,h*.60,30+i*13,18+i*9,0,.25,5.6);c.stroke()}
  for(let i=0;i<30;i++){const x=20+i*13;trace([[x,h-14],[x,h-70-90*r()],[x+(r()>.5?14:-12),h-120-80*r()]],i%4?k:'#cfcac2')}
  for(const [x,y] of [[196,170],[210,286],[180,330]])for(let j=0;j<3;j++)for(let i=0;i<4;i++)box(c,x+i*11,y+j*13,6,9,'#efe6d8');for(let i=0;i<26;i++)box(c,30+r()*(w-60),30+r()*(h-90),8,8,r()>.5?'#d98a4a':'#e7cfae')
})
add('touch',480,300,(c,w,h)=>{
  box(c,0,0,w,h,'#17262b');c.strokeStyle='#d8883e';c.lineWidth=4;c.strokeRect(12,14,176,250);for(let i=0;i<9;i++)path(c,[[26+i*18,30],[26+i*18,90+i*9],[40+i*15,130+i*7]],'rgba(200,215,214,.6)',1.4,0);for(let i=0;i<30;i++)box(c,24+(i*37)%150,40+(i*53)%170,5,5,'#dfe6e2')
  type(c,'Threaded Frequencies',326,38,20,'#d5de72',{align:'center',font:serif});type(c,'India Pavilion Bharat, Expo 2025 Osaka',326,55,10,'#e8ece8',{align:'center'});box(c,254,72,142,72,'#d8d4cc');disc(c,356,98,18,'#4d3a33');path(c,[[330,144],[340,116],[374,116],[388,144]],'#2c3440')
  c.save();c.translate(232,92);c.rotate(-.03);box(c,0,0,118,60,'#f2f1ec');type(c,'お手は触れないで',7,22,12.5,'#2a2a2a');type(c,'Keep your',7,38,12.5,'#2a2a2a');type(c,'hands off',30,53,12.5,'#2a2a2a');path(c,[[84,56],[114,30],[114,56]],'#236d9c');c.restore();lines(c,226,172,210,11,10,'rgba(232,238,234,.78)',21,3);type(c,'スレッド・フリークエンシーズ',22,284,12,'#e8ece8')
})
add('sand',360,360,(c,w)=>{
  const m=w/2;box(c,0,0,w,w,'#1b1a18');disc(c,m,m,176,'#d6c5c3');const glowAt=(t,k)=>{c.save();c.beginPath();c.arc(m,m,175,0,2*PI);c.clip();glow(c,m+cos(t)*176,m+sin(t)*176,190,k,'rgba(255,255,255,0)');c.restore()};glowAt(PI*1.02,'rgba(96,236,110,.85)');glowAt(-.55,'rgba(110,110,255,.85)');glowAt(1.0,'rgba(255,92,120,.8)')
  for(let i=1;i<19;i++)loop(c,m,m-20,i*8.6,'rgba(120,90,110,.16)',1.2)
  // 金属球が砂に描く線。菩提樹の館章と文字。
  c.strokeStyle='rgba(255,252,250,.95)';for(let i=0;i<9;i++)petal(c,m,m+36,122,(i-4)*.31,14,null,'rgba(250,246,248,.95)',3.4);for(let i=0;i<8;i++)petal(c,m,m+36,78,(i-3.5)*.33,10,null,'rgba(120,95,112,.7)',1.8);path(c,[[m-7,m+40],[m-7,m-20]],'#fbf8f8',3,0);path(c,[[m+7,m+40],[m+7,m-20]],'#fbf8f8',3,0);path(c,[[m-150,m+42],[m+150,m+42]],'#fbf8f8',3.4,0);path(c,[[m-146,m+50],[m+146,m+50]],'rgba(120,95,112,.6)',2,0);type(c,'バーラト',m,m+116,54,'rgba(252,248,249,.95)',{align:'center',weight:500});loop(c,m,m,174,'rgba(245,245,250,.9)',4)
})
add('solar',128,128,(c,w)=>{box(c,0,0,w,w,'#2b4f9e');for(let i=0;i<=10;i++){box(c,i*12.8-.7,0,1.5,w,'#c6d2ec');box(c,0,i*12.8-.7,w,1.5,'#c6d2ec')}})
add('check',64,64,(c)=>{box(c,0,0,64,64,'#f3f2ee');for(let j=0;j<8;j++)for(let i=0;i<8;i++)if((i+j)%2)box(c,i*8,j*8,8,8,'#17181a')})
add('train',512,72,(c,w,h)=>{
  // 橙と灰の列車の側面。前頭部は立体側で作る。
  box(c,0,0,w,h,'#4b5057');box(c,0,0,w,11,'#8d949b');box(c,0,h-13,w,13,'#23262b');path(c,[[0,h-13],[0,38],[70,24],[128,24],[88,h-13]],'#e2601f');box(c,120,18,300,21,'#15181d');for(let i=0;i<9;i++)box(c,126+i*33,21,26,15,'#2c4156');path(c,[[430,h-13],[450,11],[w,11],[w,h-13]],'#e2601f');for(const x of [96,436]){box(c,x,15,17,43,'#30353b');box(c,x+4,20,9,16,'#7d93a5')}box(c,132,45,280,4,'#e2601f');box(c,238,8,8,3,'#f0953d');box(c,238,11,8,3,'#fff');box(c,238,14,8,3,'#3d9b58')
})
add('quiz',480,280,(c,w,h)=>{box(c,0,0,w,h,down(c,h,[[0,'#0f2f86'],[1,'#081646']]));glow(c,w*.6,h*.55,150,'rgba(70,130,235,.55)','rgba(20,60,160,0)');type(c,'知識を試そう',w*.47,h*.22,30,'#eaf3ff',{align:'center'});loop(c,w*.76,h*.18,15,'#eaf3ff',2.5);type(c,'?',w*.76,h*.215,22,'#eaf3ff',{align:'center'})})
add('book',120,160,(c,w,h)=>{box(c,0,0,w,h,'#efe6d3');box(c,0,0,w,54,'#b44b2f');lines(c,12,22,96,2,14,'#f7ecd4',3,6);flower(c,60,100,30,10,'#c8762c','#5a2b1f','#5a2b1f')})
// --- 第212回の追加。案内の紙と赤い表示は、写真で読める文と組み方に合わせる。 ---
const paper=(name,rows,left)=>add(name,200,284,(c,w,h)=>{box(c,0,0,w,h,'#f4f3ee');rows.forEach(([s,y,z])=>type(c,s,w/2,y,z,'#1d1d1f',{align:'center',weight:500,font:serif}));const y=178,k='#1d5f96';box(c,left?54:22,y-14,124,28,k);path(c,left?[[56,y-32],[16,y],[56,y+32]]:[[144,y-32],[184,y],[144,y+32]],k)})
paper('guideShop',[['インド雑貨のお土産屋',62,18],['Gift Shop BHARAT Bazar',90,16]],true)
paper('guideFood',[['インド料理のお店',44,18],['（テイクアウト専門店）',72,17],['BHARAT Food Court',98,17],['Take out only',124,17]],false)
add('vip',300,240,(c,w,h)=>{for(const [y,a,b] of [[0,'VIPラウンジ','VIP Lounge'],[122,'グリーンルーム','Green room']]){box(c,0,y,w,118,down(c,h,[[0,'#c03a25'],[1,'#a62c1b']]));type(c,a,108,y+46,27,'#fff8ee',{align:'center'});type(c,b,108,y+90,32,'#fff8ee',{align:'center'});disc(c,252,y+59,30,'#fff8ee');path(c,[[234,y+59],[266,y+59]],'#b3301e',6,0);path(c,[[255,y+45],[270,y+59],[255,y+73]],'#b3301e',6,0)}})
// 奥の間の肩掛け。生成りに赤と緑の花の裾、緑褐色に濃い縁。
const stole=(name,k,edge,u,v,style)=>add(name,140,280,(c,w,h)=>{const r=seeded(name.length*11);box(c,0,0,w,h,k);for(let i=0;i<70;i++)box(c,0,i*4,w,1,'rgba(60,44,24,.10)')
  if(style){for(const x of [0,w-26]){box(c,x,0,26,h,edge);for(let i=0;i<20;i++)path(c,[[x+3,i*14],[x+13,i*14+7],[x+23,i*14],[x+13,i*14+11]],u,1.8)}for(const y of [h-86,h-58,h-30])box(c,26,y,w-52,12,v)}
  else{box(c,0,0,9,h,edge);box(c,w-9,0,9,h,edge);for(let i=0;i<46;i++)flower(c,12+r()*(w-24),h*.62+r()*h*.30,4+4*r(),6,r()>.45?u:v,'#e8d9b0');for(const y of [h*.60,h*.94])box(c,0,y,w,5,u)}
  for(let i=0;i<28;i++)box(c,i*5+1,h-12,2,12,k)})
stole('stoleBeige','#cdbd92','#8f8a5a','#a8483a','#6f8350',0);stole('stoleBrown','#6d6245','#3b3327','#b9a878','#a99667',1)
// 縞の茣蓙。褐色の綾の地に白い縦縞、黒い縁。
add('mat',120,300,(c,w,h)=>{box(c,0,0,w,h,'#6f6450');for(let j=0;j<50;j++)for(let i=0;i<20;i++)path(c,[[i*6+3,j*6],[i*6+6,j*6+3],[i*6+3,j*6+6],[i*6,j*6+3]],(i+j)%2?'#574c3a':'#857962',1,1);for(const x of [16,45,69,98]){box(c,x,0,7,h,'#ece8dc');for(let j=0;j<60;j++)box(c,x,j*5,7,1,'#c9c2af')}c.strokeStyle='#17171a';c.lineWidth=6;c.strokeRect(3,3,w-6,h-6)})
// 右ラウンジの陳列台に敷く刺繍布。青と桃の花、緑の葉。
add('crewel',300,130,(c,w,h)=>{const r=seeded(61);box(c,0,0,w,h,'#e9e4d6');for(const m of [5,20]){c.strokeStyle='#7f9a72';c.lineWidth=1.5;c.strokeRect(m,m,w-2*m,h-2*m)}for(let i=0;i<23;i++)for(const y of [12.5,h-12.5])flower(c,14+i*12.4,y,5,5,i%2?'#6f8fc0':'#b0647a','#e8d08a');for(let i=0;i<9;i++)for(const x of [12.5,w-12.5])flower(c,x,18+i*12,5,5,i%2?'#6f8fc0':'#b0647a','#e8d08a')
  for(let i=0;i<30;i++){const x=34+r()*(w-68),y=30+r()*(h-60),t=r()*6.28;for(const s of [-1,1])petal(c,x,y,15,t+s*.9,4,'#6d8f62');flower(c,x,y,7+4*r(),6,['#a8485e','#5f82b8','#c98a94'][i%3],'#ecd48e')}})
add('leafpad',120,120,(c,w,h)=>{box(c,0,0,w,h,'#ece9dc');for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=22+i*38,y=30+j*36;path(c,[[x,y+15],[x,y-13]],'#7e9268',1.5,0);for(const s of [-1,1])for(let q=0;q<3;q++)petal(c,x,y+9-q*8,12,s*.95,3.4,q%2?'#8da577':'#6f8a5c')}})
// 奥の間の後ろの壁の白い幕。画角の外と小字は読めないので、行の濃淡と丸い印の位置だけを残す。
add('cloth10',320,260,(c,w,h)=>{box(c,0,0,w,h,'#ecebe6');lines(c,60,26,200,2,22,'rgba(176,50,44,.78)',5,10);lines(c,84,82,150,1,1,'rgba(44,110,168,.8)',6,13);lines(c,126,104,110,1,1,'rgba(66,140,82,.8)',8,8);for(const [x,s] of [[92,34],[226,34]]){disc(c,x,164,s,'#dfe4ea');loop(c,x,164,s,'#27457e',7);loop(c,x,164,s-11,'#27457e',1.5)}lines(c,60,214,72,1,1,'rgba(176,50,44,.7)',7,8);lines(c,200,214,54,1,1,'rgba(176,50,44,.7)',9,8);lines(c,112,240,96,1,1,'rgba(40,44,60,.7)',10,6)})
add('frieze',512,64,(c,w,h)=>{box(c,0,0,w,h,'#5a3222');for(let i=0;i<8;i++){flower(c,32+i*64,h/2,24,12,'#8f5836','#c78d58','#3c2015');for(const s of [-1,1])petal(c,64+i*64,h/2,22,s*PI/2,8,'#a06a42')}box(c,0,0,w,4,'#c08a58');box(c,0,h-4,w,4,'#c08a58')})

export function pack(width){
  const slots={},order=[...list].sort((a,b)=>b.h-a.h||b.w-a.w),rows=[];let y=0
  for(const e of order){
    let row=rows.find(r=>e.h<=r.h&&r.x+e.w+8<=width&&(e.h>r.h*.62||r.h<140))
    if(!row){row={x:0,y,h:e.h};rows.push(row);y+=e.h+8}
    slots[e.name]={...e,x:row.x,y:row.y};row.x+=e.w+8
  }
  return {slots,height:y}
}
// 一枚の画布へまとめる。uv は左下・右上。
export function prints(mobile){
  const W=4096,{slots,height}=pack(W),k=mobile?.5:1,canvas=document.createElement('canvas')
  canvas.width=W*k;canvas.height=Math.ceil(height*k/4)*4
  const H=canvas.height/k,c=canvas.getContext('2d'),uv={}
  for(const s of Object.values(slots)){
    c.save();c.scale(k,k);c.translate(s.x,s.y);c.beginPath();c.rect(0,0,s.w,s.h);c.clip();s.draw(c,s.w,s.h);c.restore()
    uv[s.name]=[(s.x+1)/W,1-(s.y+s.h-1)/H,(s.x+s.w-1)/W,1-(s.y+1)/H]
  }
  return {canvas,slots:uv}
}
