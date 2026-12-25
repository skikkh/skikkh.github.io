// S08 映像面と掲示の描画。館内上映の一場面を参照した独自の静止表現で、上映映像や写真は使わない。
// 文字は協会公式360度・地点1032 の原寸と来場者写真で読めた行だけを載せる。読めない行は作らない。
const SANS='Montserrat,"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
export const W=4096,H=2048
// 映像面ごとの領域 [x,y,幅,高さ]。1mあたり約126画素、高さ3.55m。
export const AREA={
 r1l:[0,0,1500,446],r1r:[1510,0,690,446],r2:[2210,0,1060,446],welcome:[3280,0,740,446],
 r3:[0,456,1640,446],s1:[1650,456,1640,446],nr:[3300,456,180,446],ns:[3490,456,380,446],
 f:[0,912,1690,446],w:[1700,912,1700,446],
 n:[0,1368,1060,446]
}
function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rgba=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`
function tools(g,w,h,seed){
 const r=rng(seed),R=(a,b)=>a+(b-a)*r()
 const line=(pts,c,width,a=1)=>{g.strokeStyle=rgba(c,a);g.lineWidth=width;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
 const poly=(pts,c,a=1)=>{g.fillStyle=rgba(c,a);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()}
 const oval=(x,y,a,b,c,o=1,t=0)=>{g.fillStyle=rgba(c,o);g.beginPath();g.ellipse(x,y,a,b,t,0,Math.PI*2);g.fill()}
 const ring=(x,y,a,b,c,width,o=1,t=0,s=0,e=Math.PI*2)=>{g.strokeStyle=rgba(c,o);g.lineWidth=width;g.beginPath();g.ellipse(x,y,a,b,t,s,e);g.stroke()}
 const fill=(...stops)=>{const q=g.createLinearGradient(0,0,0,h);stops.forEach((c,i)=>q.addColorStop(i/(stops.length-1),rgba(c)));g.fillStyle=q;g.fillRect(0,0,w,h)}
 const wiggle=(p,q,n,k)=>{const out=[p];for(let i=1;i<n;i++)out.push([p[0]+(q[0]-p[0])*i/n+R(-k,k),p[1]+(q[1]-p[1])*i/n+R(-k,k)]);out.push(q);return out}
 const text=(s,x,y,size,o={})=>{g.font=`${o.weight||700} ${size}px ${SANS}`;g.textAlign=o.align||'left';g.textBaseline='alphabetic'
  if(o.shade!==false){g.fillStyle='rgba(8,10,18,.55)';g.fillText(s,x+size*.06,y+size*.07)}
  g.fillStyle=o.color||'#f3f2ee';g.fillText(s,x,y)}
 // 岩肌の斑と細かな反射
 const rock=(base,hi,n)=>{for(let i=0;i<n;i++){const x=R(0,w),y=R(0,h),s=R(8,70),k=7,q=[];for(let j=0;j<k;j++){const t=j/k*6.28;q.push([x+Math.cos(t)*s*R(.5,1.3),y+Math.sin(t)*s*R(.3,.9)])}poly(q,r()<.5?base:hi,R(.04,.16))}}
 // 金継ぎ。揺らした六角網の辺を、外側の滲みと細い芯の二度描きで表す。
 const kintsugi=(cell,gold=[247,176,48],strength=1)=>{
  const node=new Map(),dx=cell*Math.sqrt(3)/2,at=(i,j,k)=>{const id=i+','+j+','+k;if(!node.has(id))node.set(id,[(i+.5*(j&1))*2*dx+R(-.3,.3)*cell,(j*1.5+(k?.5:-.5))*cell+R(-.28,.28)*cell]);return node.get(id)}
  const E=[];for(let j=-1;j*1.5*cell<h+cell*2;j++)for(let i=-1;i*2*dx<w+dx*2;i++){const p=at(i,j,1);E.push([at(i,j,0),p]);for(const n of [0,1])E.push([p,at(i+n-((j&1)?0:1),j+1,0)])}
  const paths=E.map(([p,q])=>wiggle(p,q,6,cell*.055))
  for(const p of paths)line(p,gold,cell*.13,.11*strength)
  for(const p of paths)line(p,gold,cell*.055,.38*strength)
  for(const p of paths)line(p,[255,226,150],Math.max(1.5,cell*.022),.92*strength)
  for(let i=0;i<w*h/2600;i++)oval(R(0,w),R(0,h),R(.8,3.4),R(.6,2.2),gold,R(.15,.7),R(0,3))
 }
 return {g,w,h,r,R,line,poly,oval,ring,fill,wiggle,text,rock,kintsugi}
}
function stone(t,cell=92){t.fill([47,52,72],[66,68,96],[52,50,78]);t.rock([28,32,46],[108,112,146],260);t.kintsugi(cell)}
function sphere(t,x,y,s){const {oval,ring}=t;oval(x+s*.12,y+s*.16,s*1.12,s*1.08,[10,10,14],.5);oval(x,y,s,s,[112,96,70]);oval(x-s*.1,y-s*.12,s*.78,s*.76,[190,166,120],.8);oval(x-s*.3,y-s*.36,s*.34,s*.26,[255,248,226],.95,-.6);oval(x+s*.2,y+s*.45,s*.5,s*.24,[70,54,44],.7,-.4);ring(x,y,s*1.5,s*1.44,[245,226,180],1.2,.35,0,.4,2.5)}
function tree(t,x,y,s,leaf,bloom){
 const {R,line,oval}=t,tips=[]
 const grow=(px,py,a,l,w,n)=>{const q=[px+Math.cos(a)*l,py+Math.sin(a)*l];line(t.wiggle([px,py],q,4,l*.05),[92,72,56],w);line(t.wiggle([px,py],q,3,l*.04),[156,132,104],w*.35,.7);if(n)for(const d of [R(-.75,-.35),R(-.1,.12),R(.35,.75)])grow(q[0],q[1],a+d,l*R(.62,.76),w*.6,n-1);else tips.push(q)}
 grow(x,y,-1.57,s*.32,s*.11,4)
 for(let i=0;i<9;i++)line(t.wiggle([x+R(-6,6),y],[x+R(-s*.62,s*.62),y+R(s*.05,s*.3)],6,s*.03),[112,86,58],s*.028)
 for(const q of tips)for(let k=0;k<5;k++)oval(q[0]+R(-.09,.09)*s,q[1]+R(-.09,.09)*s,R(3,8),R(2.4,5.5),leaf[(R(0,leaf.length))|0],R(.6,.95),R(0,3))
 for(let i=0;i<bloom.n;i++){const q=tips[(R(0,tips.length))|0];oval(q[0]+R(-8,8),q[1]+R(-8,8),R(3,6),R(3,6),bloom.c,.95)}
}
const PAINT={
 r1l(t){stone(t);t.text('TO SAVE LIVES',870,212,58,{align:'center',weight:800})},
 r1r(t){stone(t);t.text('生命を救うために不可欠です',345,205,40,{align:'center',weight:700})},
 r2(t){
  const {w,h,R,oval,ring,text}=t,x=670,y=222
  stone(t,120)
  for(let i=0;i<900;i++){const a=R(0,6.28),d=190+Math.abs(R(-1,1)*R(0,1))*150;oval(x+Math.cos(a)*d,y+Math.sin(a)*d*.96,R(1,4.4),R(1,4),[255,R(150,215)|0,70],R(.2,.85))}
  oval(x,y,192,190,[228,214,176],.95);oval(x,y,184,182,[24,66,52]);oval(x,y-30,150,130,[52,120,88],.45)
  tree(t,x,y+72,190,[[70,132,66],[118,166,82],[240,164,170],[250,204,206],[222,96,110]],{n:34,c:[206,36,44]})
  ring(x,y,176,174,[210,246,236],6,.6,0,3.3,4.2);ring(x,y,176,174,[210,246,236],5,.45,0,.1,.75)
  for(const [a,b,s] of [[128,70,18],[122,148,30],[300,104,26],[416,318,13],[170,370,15],[250,392,20],[330,412,11],[1030,96,12],[978,350,32],[84,420,9]])sphere(t,a,b,s)
  text('RESEARCHERS',392,128,17,{align:'center'});text('7.000',392,166,34,{align:'center',weight:600});text('(+26 %',392,206,38,{align:'center',weight:800});text('IN 5 YEARS)',392,238,27,{align:'center',weight:600})
  text('研究者:',940,112,18,{align:'center'});text('7 000人',940,152,34,{align:'center',weight:600});text('(5年間で',940,190,30,{align:'center',weight:600});text('+26%)',940,230,38,{align:'center',weight:800})
 },
 welcome(t){t.fill([30,20,20],[52,34,28],[18,14,16]);t.rock([16,12,14],[120,78,42],170);const {R,line,text}=t
  for(let i=0;i<70;i++){const x=R(250,480),y=R(110,330);line(t.wiggle([365,220],[x,y],6,16),[250,176,52],R(1,5),R(.15,.6))}
  text('ベルギーパビリオンへ',370,120,34,{align:'center'});text('ようこそ',370,168,38,{align:'center'});text('WELCOME TO',370,318,24,{align:'center',weight:600});text('THE BELGIAN PAVILION',370,362,40,{align:'center',weight:700})},
 r3(t){
  const {w,h,R,line,oval,ring,text,poly}=t,ink=[214,196,214],warm=[250,190,120]
  t.fill([38,54,82],[60,80,118],[44,54,82]);t.rock([26,34,54],[124,140,178],420)
  // 骨格・筋肉の素描。図版の複写ではなく、姿勢だけを現地の構図に合わせた線画。
  const rib=(x,y,s,c)=>{for(let i=0;i<9;i++){ring(x,y+i*s*.085,s*(.24+.05*Math.sin(i*.45)),s*.075,c,2.2,.9,0,.15,3);ring(x,y+i*s*.085,s*(.24+.05*Math.sin(i*.45)),s*.05,c,1.2,.6,0,3.3,6.1)}line([[x,y-s*.06],[x,y+s*.78]],c,5,.9)}
  const curve=(p,c,width,a=1,close)=>{const n=p.length,at=i=>close?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))],q=[];for(let i=0;i<(close?n:n-1);i++)for(let k=0;k<6;k++){const u=k/6,[A,B,C,D]=[at(i-1),at(i),at(i+1),at(i+2)];q.push([0,1].map(j=>.5*(2*B[j]+(C[j]-A[j])*u+(2*A[j]-5*B[j]+4*C[j]-D[j])*u*u+(3*B[j]-A[j]-3*C[j]+D[j])*u*u*u)))}q.push(close?q[0]:p[n-1]);if(width)line(q,c,width,a);else poly(q,c,a)}
  // 斜め前を向く頭骨。輪郭、眼窩、鼻、歯列、頬と側頭の陰影線。
  const skull=(x,y,s,c)=>{const o=[[-.30,-.08],[-.35,-.28],[-.25,-.48],[-.02,-.58],[.22,-.53],[.37,-.34],[.38,-.12],[.30,.05],[.25,.22],[.17,.38],[.02,.45],[-.12,.41],[-.20,.24],[-.27,.08]].map(([a,b])=>[x+a*s,y+b*s]),m=q=>q.map(([a,b])=>[x+a*s,y+b*s]),d=[24,30,48]
   curve(o,c,0,.30,true);curve(o,c,s*.016+.6,.95,true);oval(x-s*.15,y-s*.05,s*.085,s*.08,d,.85,.2);oval(x+s*.09,y-s*.05,s*.10,s*.085,d,.85,-.2);poly(m([[-.05,.05],[.02,.05],[0,.15],[-.05,.15]]),d,.85)
   curve(m([[-.27,-.13],[-.15,-.17],[-.04,-.11]]),c,s*.014,.9);curve(m([[.0,-.12],[.11,-.17],[.22,-.10]]),c,s*.014,.9);curve(m([[.20,.02],[.10,.10],[.12,.18]]),c,s*.012,.8);curve(m([[-.14,.23],[0,.26],[.14,.22]]),c,s*.01,.9)
   for(let i=0;i<9;i++)line(m([[-.13+i*.031,.20],[-.13+i*.031,.29]]),c,s*.007+.5,.85);for(let i=0;i<16;i++){const u=.10+i*.017;curve(m([[u,-.55+i*.012],[u+.09,-.34],[u+.06,-.14+i*.006]]),c,s*.005+.5,.55)}for(let i=0;i<8;i++)curve(m([[.12+i*.014,.10],[.15+i*.011,.22],[.08+i*.012,.36]]),c,s*.005+.4,.5)}
  const limb=(x,y,u,v,k,c)=>{const l=Math.hypot(u-x,v-y)||1,nx=-(v-y)/l,ny=(u-x)/l;for(let i=-k;i<=k;i++){const p=[];for(let j=0;j<=6;j++){const f=j/6,e=i*(2.2+4.2*Math.sin(Math.PI*Math.min(1,f*1.15))*Math.min(1,l/90))+R(-.8,.8);p.push([x+(u-x)*f+nx*e,y+(v-y)*f+ny*e])}curve(p,c,Math.abs(i)===k?2.4:1.3,Math.abs(i)===k?.9:.6)}}
  const muscle=(x,y,s,c)=>{skull(x,y-s*.44,s*.16,c);oval(x,y-s*.12,s*.17,s*.22,c,.22);for(const k of [-1,1]){limb(x+k*s*.17,y-s*.28,x+k*s*.27,y+s*.12,3,c);limb(x+k*s*.08,y+s*.08,x+k*s*.1,y+s*.34,5,c);limb(x+k*s*.1,y+s*.34,x+k*s*.09,y+s*.56,4,c);for(let i=0;i<8;i++)line([[x+k*4,y-s*.3+i*s*.045],[x+k*s*.16,y-s*.25+i*s*.04]],c,1.4,.7)}}
  rib(78,120,170,warm);skull(92,70,110,warm);limb(70,262,82,420,3,warm);limb(100,262,118,420,3,warm)
  poly([[130,232],[262,232],[238,262],[156,262]],warm,.22);for(const y of [232,246,262,300])line([[132+(y-232)*.6,y],[262-(y-232)*.6,y]],warm,3,.9);line([[168,300],[168,430]],ink,2);line([[230,300],[230,430]],ink,2)
  muscle(330,232,400,ink)
  // 中央の胸像。頭、首筋、肩、胸の筋。
  skull(760,150,185,warm);limb(738,232,712,306,4,warm);limb(784,232,812,306,4,warm);limb(718,296,602,344,6,warm);limb(806,296,922,344,6,warm);limb(740,318,640,404,8,warm);limb(784,318,884,404,8,warm);limb(604,344,560,446,5,warm);limb(920,344,968,446,5,warm);line([[762,300],[762,446]],warm,3,.9)
  rib(1110,190,190,ink);limb(1060,180,1010,330,3,ink);limb(1160,180,1220,330,3,ink);limb(1090,345,1085,440,3,ink);limb(1130,345,1140,440,3,ink)
  skull(480,350,90,ink);muscle(1340,250,300,warm);limb(1520,60,1560,250,9,warm);limb(620,40,650,140,5,ink)
  t.kintsugi(150,[240,176,70],.72)
  oval(300,246,185,96,[60,60,102],.62);oval(1402,238,170,82,[60,60,102],.62)
  text('SOME AWARDED',420,186,25,{align:'right'});text('WITH THE NOBEL PRIZE',420,212,25,{align:'right'});text('SOME WORKING',420,254,25,{align:'right'});text('BEHIND THE SCENES',420,280,25,{align:'right'});text('IN THEIR LABORATORY',420,306,25,{align:'right'})
  text('ノーベル賞受賞で',1262,190,22);text('脚光を浴びる研究者もいれば',1262,216,22);text('研究室で裏方に徹する',1262,262,22);text('研究者もいます',1262,288,22)
 },
 s1(t){
  const {w,h,R,line,oval,poly,text}=t
  t.fill([18,18,24],[34,34,44],[22,21,28]);t.rock([8,9,12],[92,90,104],240)
  for(let k=0;k<340;k++){const x=R(-60,w),y=R(0,h),l=R(60,190),a=.25*Math.sin(x*.006)+R(-.12,.12)-.18,b=[];for(let i=0;i<=8;i++)b.push([x+l*i/8,y+a*l*i/8+Math.sin(i*1.1+k)*7]);line(b,[[146,142,158],[214,206,206],[84,80,94],[226,190,142]][k&3],R(1,6),R(.12,.5))}
  for(let i=0;i<46;i++){const x=R(170,470),y=R(120,330);oval(x,y,R(8,26),R(5,16),[226,176,52],R(.5,.9),R(0,3));line(t.wiggle([330,250],[x,y],5,8),[206,150,44],2,.8)}
  // 金継ぎされた器
  const x=1010,y=182
  poly([[x-190,y-110],[x+190,y-110],[x+176,y+10],[x+118,y+110],[x+60,y+140],[x-60,y+140],[x-118,y+110],[x-176,y+10]],[206,220,238])
  for(const [p,c] of [[[[-190,-110],[-60,-110],[-112,-20],[-172,14]],[94,128,176]],[[[40,-110],[190,-110],[172,20],[92,-24]],[130,168,214]],[[[-150,56],[-60,24],[0,120],[-56,138],[-114,106]],[60,82,120]],[[[60,40],[166,34],[118,108],[40,124]],[92,140,196]]])poly(p.map(q=>[x+q[0],y+q[1]]),c)
  oval(x,y-108,190,26,[42,56,82]);oval(x,y+22,128,62,[224,152,34]);for(let i=0;i<60;i++)oval(x+R(-110,110),y+22+R(-46,46),R(3,8),R(2,5),[[146,56,22],[250,206,92]][i&1],.9,R(0,3))
  poly([[x-62,y+138],[x+62,y+138],[x+50,y+166],[x-50,y+166]],[190,206,228])
  for(const p of [[[-60,-110],[-110,-24],[-60,24],[-150,56]],[[40,-110],[92,-24],[60,40],[118,108]],[[-60,24],[0,120],[60,40]]])line(t.wiggle([x+p[0][0],y+p[0][1]],[x+p[1][0],y+p[1][1]],4,4).concat(p.slice(2).map(q=>[x+q[0],y+q[1]])),[246,196,62],6)
  text('IN THE NORTH,',800,128,34,{align:'right',weight:600});text('FLANDERS,',800,186,60,{align:'right'});text('THE DUTCH SPEAKING COMMUNITY',800,226,28,{align:'right',weight:600})
  text('FLANDERS',1540,96,34,{align:'right',color:'#ecca6b'});text('フランダース',1540,136,30,{align:'right',color:'#ecca6b',weight:500})
 },
 f(t){
  const {w,h,R,line,oval,ring,text}=t
  t.fill([20,24,24],[36,46,34],[30,40,18]);t.rock([8,12,12],[70,88,60],200)
  for(const x of [240,330,980,1180,1300,1420])line([[x,0],[x+R(-10,10),h*.92]],[186,188,176],R(7,15),.5)
  // 左右端の万華鏡状の筋と花
  for(const [x0,k] of [[95,1],[1560,-1]])for(const m of [-1,1])for(let i=0;i<15;i++){const p=[];for(let y=0;y<=h;y+=22)p.push([x0+m*(6+i*6+13*Math.sin(y*.018+i*.33)),y]);line(p,[[214,226,206],[196,206,92],[240,240,236]][i%3],R(1,3.4),.75)}
  for(let i=0;i<90;i++){const y=R(120,430),d=R(0,34);for(const m of [-1,1])oval(1560+m*d,y,6,4.4,[214,204,196],.85)}
  for(let i=0;i<15;i++)line(t.wiggle([845+R(-16,16),h*.93],[845+R(-150,150),R(40,130)],9,12),[126,94,58],R(5,16),.95)
  for(let i=0;i<5200;i++){const a=R(0,6.28),d=Math.sqrt(R(0,1)),z=1+.16*Math.sin(a*7)+.1*Math.sin(a*13);oval(845+Math.cos(a)*d*z*450,116+Math.sin(a)*d*z*122,R(3,7.5),R(1.6,3.6),[[108,150,48],[154,186,62],[72,112,40],[206,206,86]][i&3],R(.55,.95),R(0,3))}
  // 心臓を思わせる金色の塊
  oval(498,142,70,58,[196,146,30],1,.5);oval(476,120,40,30,[246,206,86],.8,.4);oval(540,96,26,40,[214,166,44],1,-.5);line([[520,70],[506,20]],[226,176,60],16);line([[552,76],[566,30]],[206,156,40],13)
  for(let i=0;i<30;i++)oval(R(300,1450),R(20,330),R(4,10),R(3,6),[214,34,26],.85,R(0,3))
  for(let i=0;i<3200;i++){const x=R(90,1600),y=h-Math.pow(R(0,1),1.6)*(104+34*Math.sin(x*.011));oval(x,y,R(2,5.6),R(1.4,3.8),[[230,176,60],[214,70,60],[236,226,206],[170,190,60],[206,96,140]][i%5],R(.6,.95),R(0,3))}
  for(let i=0;i<900;i++){const x=R(0,w);line([[x,h],[x+R(-5,5),h-R(10,46)]],[104,166,34],2,.8)}
  oval(845,196,96,96,[232,190,72]);ring(845,196,96,96,[255,234,160],5);for(let i=0;i<60;i++)oval(845+R(-70,70),196+R(-70,70),R(3,9),R(2,5),[[196,132,40],[255,244,196],[166,150,52]][i%3],.6,R(0,3))
  text('HEART -',392,84,19,{align:'right'});text('REPLICATED ON A CHIP',392,105,19,{align:'right'});text('IN A QUEST FOR KNOWLEDGE',392,126,19,{align:'right'});text('WE REPLICATE A MINIATURE',392,158,13,{align:'right',weight:600});text('VERSION OF YOUR HEART',392,174,13,{align:'right',weight:600});text('LAUNCHING IT INTO SPACE,',392,206,13,{align:'right',weight:600});text('TO UNCOVER INSIGHTS INTO',392,238,13,{align:'right',weight:600});text("THE HEART'S LIFE CYCLE AND HEALTH",392,254,13,{align:'right',weight:600})
 },
 w(t){
  const {w,h,R,line,oval,ring,poly,text}=t
  t.fill([32,42,50],[46,60,66],[58,54,52]);t.rock([18,26,32],[104,126,134],220)
  for(let i=0;i<230;i++){const x=R(0,w),y=R(0,h),s=R(10,46);ring(x,y,s,s*.7,[[166,186,186],[206,178,140],[120,146,150]][i%3],R(1,2.4),R(.2,.55),R(0,6),0,R(2,5.4))}
  for(const x of [320,880,1430])for(let i=0;i<260;i++)oval(x+R(-150,150),R(0,120)+Math.abs(R(-40,40)),R(3,10),R(2,6),[[86,146,176],[150,200,216]][i&1],R(.2,.6),R(0,3))
  // 姿勢の異なる双子像。中央の実物の両側に三枚ずつ。
  const twin=(x,y,k,m,back,flow)=>{poly([[x-74,y-118],[x+74,y-118],[x+74,y+142],[x-74,y+142]],back)
   for(let i=0;i<34;i++){const a=R(0,6.28),u=x+R(-62,62),v=y+R(-106,120);for(let j=0;j<5;j++)oval(u+Math.cos(a+j*1.26)*9,v+Math.sin(a+j*1.26)*9,8,4.4,flow,.55,a+j*1.26)}
   const s=[176,86,42],q=(a,b)=>[x+m*a*k,y+b*k];oval(...q(22,-62),10*k,13*k,s);line([q(20,-46),q(26,4)],s,24*k);line([q(20,-34),q(-22,-14)],s,9*k);line([q(24,6),q(-14,8),q(2,56)],s,15*k);oval(...q(-34,-14),23*k,23*k,[255,246,226]);oval(...q(-34,-14),32*k,32*k,[255,206,150],.3)
   poly([q(-6,34),q(34,34),q(28,100),q(0,100)],[96,96,108]);poly([[x-80,y+134],[x+80,y+134],[x+74,y+148],[x-74,y+148]],[232,232,228])}
  twin(140,232,.95,-1,[226,146,40],[244,196,96]);twin(312,232,.95,-1,[108,92,108],[176,156,170]);twin(484,232,.95,1,[74,66,72],[122,108,108])
  twin(1270,232,.95,-1,[62,62,70],[108,102,108]);twin(1440,232,.95,1,[198,56,30],[246,176,110]);twin(1610,232,.95,1,[222,126,36],[246,206,130])
  text('TAKING INTO CONSIDERATION',330,64,26,{align:'center'});text('WHAT YOU EAT,   WHERE YOU LIVE,   YOUR HABITS',330,96,20,{align:'center',weight:600})
  text('あなたが',1390,56,25,{align:'center'});text('何を食べ、どこに住み、どのような習慣を　持っているかを　取り込みます',1360,92,19,{align:'center',weight:600})
 },
 nr(t){t.fill([116,12,20],[150,22,26],[92,8,16]);const {R,ring,oval}=t;for(let y=0;y<9;y++)for(let x=0;x<4;x++){const u=x*56+(y&1)*28,v=y*56;for(const m of [-1,1]){ring(u+m*12,v,12,20,[222,92,36],3,.8,m*.5,0,4.4);ring(u+m*8,v+16,8,10,[242,146,60],2,.7,0,0,5)}oval(u,v-14,6,10,[242,150,62],.8)}},
 ns(t){
  const {w,h,line,poly,oval,ring,text}=t,x=w/2,red=[126,30,28]
  t.fill([96,24,24],[150,44,36],[70,18,18]);poly([[40,60],[w-40,60],[w-60,330],[60,330]],[226,178,152]);poly([[x-52,60],[x+52,60],[x+52,300],[x-52,300]],[112,40,36])
  for(const m of [-1,1]){poly([[x+m*76,150],[x+m*132,150],[x+m*132,330],[x+m*76,330]],[120,34,32]);poly([[x+m*84,160],[x+m*124,160],[x+m*124,328],[x+m*84,328]],m<0?[206,190,176]:[96,28,28]);ring(x+m*104,244,12,22,[90,40,40],2)
   for(let i=0;i<4;i++)ring(x+m*(116+i*9),72,34-i*6,24-i*4,[150,60,50],3,.8,0,m>0?4.6:3.1,m>0?6.3:4.8)}
  poly([[x-36,128],[x+36,128],[x+36,206],[x-36,206]],[86,92,150]);for(let i=0;i<9;i++)oval(x-28+i*7,186-(i%3)*7,5,12,[[196,196,216],[58,42,70]][i&1],.9)
  for(let i=0;i<8;i++){poly([[x-34-i*3,214+i*14],[x+34+i*3,214+i*14],[x+37+i*3,226+i*14],[x-37-i*3,226+i*14]],[172,34,38]);line([[x-36-i*3,214+i*14],[x+36+i*3,214+i*14]],[242,206,190],2)}
  for(const m of [-1,1])for(let i=0;i<10;i++)poly([[x+m*(74+i*9),338+i*11],[x+m*(150+i*5),338+i*11],[x+m*(152+i*5),346+i*11],[x+m*(74+i*9),346+i*11]],[226,204,206])
  poly([[x-70,330],[x+70,330],[x+70,342],[x-70,342]],[212,184,176]);for(let i=0;i<5;i++)poly([[x-62+i*26,348],[x-44+i*26,348],[x-44+i*26,440],[x-62+i*26,440]],[226,146,96])
  for(let i=0;i<4;i++)line([[w-34,30+i*90],[w-4,18+i*94]],[96,130,206],5);line([[w-24,20],[w-24,h]],[150,186,236],12,.8)
  text('ベルギーパビリオンに',x,96,22,{align:'center',weight:600});text('お越しいただきありがとうございました',x,122,19,{align:'center',weight:600})
 },
 n(t){
  const {w,h,R,line,poly,oval,ring,text}=t,wood=[104,34,34]
  t.fill([70,26,52],[126,44,60],[60,20,34])
  const bays=7,bw=w/bays
  for(let i=0;i<bays;i++){const x=i*bw,lit=i%2===1
   poly([[x+8,24],[x+bw-8,24],[x+bw-8,140],[x+8,140]],[[58,56,126],[86,46,86]][i&1]);for(let k=0;k<9;k++)line([[x+12+k*(bw-24)/8,26],[x+12+k*(bw-24)/8,138]],[126,132,206],3,.35)
   ring(x+bw/2,142,bw/2-8,96,[204,176,216],5,.9,0,Math.PI,Math.PI*2)
   if(lit){for(let k=0;k<13;k++)poly([[x+10+k*(bw-20)/13,160],[x+10+(k+1)*(bw-20)/13,160],[x+10+(k+1)*(bw-20)/13,412],[x+10+k*(bw-20)/13,412]],[[150,166,226],[196,176,236],[226,206,246],[132,146,210]][k&3])}
   else{poly([[x+10,160],[x+bw-10,160],[x+bw-10,412],[x+10,412]],[62,22,36]);oval(x+bw/2,250,38,54,[150,96,126]);oval(x+bw/2,250,24,40,[52,24,46]);for(let k=0;k<10;k++)ring(x+bw/2+R(-24,24),250+R(-52,52),R(6,16),R(5,12),[206,150,182],2,.8,R(0,3),0,4);poly([[x+22,330],[x+bw-22,330],[x+bw-22,408],[x+22,408]],[86,34,42]);for(let k=0;k<9;k++)line([[x+30+k*(bw-60)/8,340],[x+30+k*(bw-60)/8,400]],[166,86,86],4)}
   poly([[x-7,0],[x+9,0],[x+9,h],[x-7,h]],wood);line([[x-4,0],[x-4,h]],[222,130,126],2,.8)}
  for(const y of [0,140,410])poly([[0,y],[w,y],[w,y+20],[0,y+20]],wood);line([[0,142],[w,142]],[226,146,140],3);line([[0,430],[w,430]],[230,196,206],8,.8)
  text('THANK YOU',470,122,50,{align:'center',weight:600});text('FOR VISITING US',470,166,32,{align:'center',weight:800})
 }
}
const DIM={w:.36,n:.34,nr:.46,ns:.30,f:.16,r1l:.12,r1r:.12}
export function drawScreens(g,scale){
 g.setTransform(scale,0,0,scale,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H)
 let seed=11
 for(const [key,[x,y,w,h]] of Object.entries(AREA)){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.lineJoin='round';g.lineCap='round'
  PAINT[key](tools(g,w,h,seed+=17));if(DIM[key]){g.fillStyle=`rgba(6,6,12,${DIM[key]})`;g.fillRect(0,0,w,h)}g.restore()
 }
}
// ---- 掲示と壁面文字 ----  地色は透過。色は壁面の実写から。
export const SW=2048,SH=2048
const L={} // 名称 → [x,y,w,h]
export const SIGN=L
const put=(k,x,y,w,h,f)=>{L[k]=[x,y,w,h,f]}
const F=(g,s,x,y,size,c='#fff',weight=600,align='left')=>{g.font=`${weight} ${size}px ${SANS}`;g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(s,x,y)}
const bg=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)}
const G1='#19c6a6',Y1='#f0bd2c',K1='#f77fb0',B1='#67c0ea'
// 紙花の回廊。360度121秒・124秒、来場者写真 IMG_3098・3102、JMA B6-3・KV7 の順に読めた行。
put('flowers',0,0,1000,360,(g,w)=>{F(g,'FLOWERS OF HOPE',20,70,74,'#fff',600);F(g,'Nicht böse sein,',70,138,38,B1);F(g,'sondern ein Herz haben und',150,196,32,B1);F(g,'fröhlich',632,200,54,B1);F(g,'sein',866,200,28,B1);F(g,'あなたに幸せが訪れますように',20,322,46,'#f7a845',700)})
put('hopeA',0,370,1000,360,(g)=>{F(g,'May',20,130,44,G1);F(g,'happiness',120,130,92,G1);F(g,'be with you',120,202,64,G1);F(g,'Je veux inventer quelque chose qui aide les gens',20,30,30,Y1)})
put('hopeB',0,740,1000,360,(g)=>{F(g,'BLOEMEN VAN HOOP',330,70,58,'#fff',600);F(g,"I'd like to achieve",20,190,56,K1);F(g,'my dreams',240,256,66,K1);F(g,'and help others',90,320,50,K1);F(g,'Ich möchte meine Träume',560,130,30,K1)})
put('kibou',0,1110,1000,420,(g)=>{F(g,'希望の花',420,110,104,'#fff',700);F(g,'to be able to',90,196,54,G1);F(g,'smile every day',90,276,82,G1);F(g,'人を助けるためのものを発明したい',160,360,46,Y1,700);F(g,'BLUMEN DER HOFFNUNG',540,408,32,'#fff')})
put('hopeC',0,1540,1000,360,(g)=>{F(g,'BLUMEN DER HOFFNUNG',20,60,54,'#fff',600);F(g,'mir, dass alle Menschen',20,160,62,G1);F(g,'Superkräfte haben',200,230,58,G1);F(g,'I want to invent',300,304,50,Y1);F(g,'something',730,300,34,Y1);F(g,'that helps people',640,344,32,Y1)})
const door=(g,w,h)=>{F(g,'展示室',10,60,44,'#e9e7df');F(g,'EXHIBITION',10,106,40,'#e9e7df')}
put('exhibition',1010,0,320,120,door)
put('caution',1010,130,150,190,(g,w)=>{g.fillStyle='#eef3f6';g.beginPath();g.moveTo(75,4);g.lineTo(146,120);g.lineTo(4,120);g.closePath();g.fill();F(g,'!',75,80,62,'#2a8fd0',800,'center');F(g,'注意',75,110,25,'#d43b3b',700,'center');g.fillStyle='#38a7de';g.fillRect(8,140,134,40);F(g,'自 動',75,170,28,'#fff',700,'center')})
put('exit',1170,130,300,120,(g,w,h)=>{bg(g,w,h,'#eef8f1');g.fillStyle='#17a05d';g.fillRect(8,8,100,104);g.fillStyle='#fff';g.beginPath();g.ellipse(66,28,9,9,0,0,7);g.fill();g.lineWidth=11;g.strokeStyle='#fff';g.lineCap='round';g.beginPath();g.moveTo(60,44);g.lineTo(46,72);g.lineTo(66,82);g.lineTo(58,104);g.moveTo(46,72);g.lineTo(26,92);g.moveTo(58,50);g.lineTo(84,58);g.moveTo(56,48);g.lineTo(34,56);g.stroke();F(g,'非常口',206,58,44,'#17a05d',700,'center');F(g,'EXIT',206,98,36,'#17a05d',700,'center')})
const icon=(g,x,y,k)=>{g.strokeStyle='#e4e0d4';g.lineWidth=4;g.beginPath();if(k==='roof'){g.arc(x+30,y+18,13,3.14,6.28);g.moveTo(x,y+18);g.lineTo(x+60,y+18);g.moveTo(x+14,y+18);g.lineTo(x+14,y+44);g.moveTo(x+46,y+18);g.lineTo(x+46,y+44)}else if(k==='eat'){for(const a of [6,14,22]){g.moveTo(x+a,y);g.lineTo(x+a,y+16)}g.moveTo(x+14,y+16);g.lineTo(x+14,y+46);g.moveTo(x+44,y);g.lineTo(x+44,y+46);g.arc(x+44,y+10,8,0,6.3)}else if(k==='shop'){g.rect(x+4,y+18,50,28);g.moveTo(x,y+18);g.lineTo(x+6,y);g.lineTo(x+52,y);g.lineTo(x+58,y+18)}else{g.rect(x+4,y+4,50,22);g.moveTo(x+14,y+26);g.lineTo(x+14,y+46);g.moveTo(x+44,y+26);g.lineTo(x+44,y+46)}g.stroke()}
put('guideDark',1010,330,300,620,(g,w,h)=>{bg(g,w,h,'#292a27');const E='#e4e0d4';F(g,'↑',40,64,60,E,400);[['roof','屋上','ROOFTOP'],['eat','レストラン','RESTAURANT'],['hall','イベントセンター','EVENT CENTER']].forEach(([k,j,e],i)=>{icon(g,24,104+i*96,k);F(g,j,104,122+i*96,24,E);F(g,e,104,150+i*96,22,E);if(k==='eat')F(g,'«REVIVE»',104,176+i*96,20,E)});icon(g,24,476,'shop');F(g,'ショップ',104,496,24,E);F(g,'SHOP',104,524,22,E);F(g,'→',36,592,60,E,400)})
put('guideWhite',1320,330,330,620,(g)=>{const E='#3a3a3c',rows=[['3','屋上','ROOFTOP'],['','イベントセンター','EVENT CENTER'],['','レストラン','RESTAURANT «REVIVE»'],['2','展示室','EXHIBITION'],['','オフィス','OFFICE'],['1','ショップ','SHOP'],['','出口','EXIT']];rows.forEach(([n,j,e],i)=>{const y=50+i*82;F(g,n,8,y+12,58,E,300);F(g,j,110,y-6,23,E);F(g,e,110,y+20,e.length>18?15:19,E)});g.fillStyle=E;for(const y of [254,418])g.fillRect(0,y,320,2)})
put('upstairs',1660,330,330,330,(g)=>{const E='#e9e4da';F(g,'→',6,46,58,E,400);[['roof','屋上','ROOFTOP'],['eat','レストラン','RESTAURANT «REVIVE»'],['hall','イベントセンター','EVENT CENTER']].forEach(([k,j,e],i)=>{icon(g,8,86+i*84,k);F(g,j,88,104+i*84,24,E);F(g,e,88,132+i*84,e.length>18?17:20,E)})})
put('exitShop',1660,670,330,280,(g)=>{const E='#3a3a3c';F(g,'出口',10,60,46,E);F(g,'EXIT',10,108,42,E);F(g,'ショップ',10,196,46,E);F(g,'SHOP',10,244,42,E)})
put('storage',1010,960,420,130,(g)=>{F(g,'倉庫',150,56,34,'#3a3a3c');F(g,'STORAGE ROOM',150,100,30,'#3a3a3c');g.strokeStyle='#3a3a3c';g.lineWidth=5;g.strokeRect(34,34,86,64);g.strokeRect(58,68,22,30);g.strokeRect(82,68,22,30);g.strokeRect(82,44,22,24)})
put('shopNote',1440,960,300,420,(g,w,h)=>{bg(g,w,h,'#f4efe6');F(g,'当館ショップへは',150,130,24,'#4a3d2c',500,'center');F(g,'外側の入口よりご入店ください。',150,164,18,'#4a3d2c',500,'center');g.fillStyle='#b5762a';g.fillRect(70,220,120,34);g.beginPath();g.moveTo(190,200);g.lineTo(236,237);g.lineTo(190,274);g.closePath();g.fill();F(g,'To access our shop, please use',150,340,16,'#4a3d2c',500,'center');F(g,'the entrance located outside.',150,364,16,'#4a3d2c',500,'center')})
put('restaurant',1010,1100,420,200,(g)=>{const E='#3b3d40';F(g,'RESTAURANT',210,54,44,E,600,'center');F(g,'& EVENT CENTER',210,108,40,E,600,'center');F(g,'レストラン & イベント会場',210,162,27,E,600,'center')})
put('souvenir',1010,1310,420,130,(g)=>{F(g,'SOUVENIR SHOP',210,56,44,'#3b3d40',700,'center');F(g,'おみやげ',210,108,34,'#3b3d40',700,'center')})
put('stamp',1440,1390,300,150,(g,w,h)=>{F(g,'スタンプ',150,64,42,'#333',600,'center');F(g,'Stamp',150,116,42,'#333',600,'center')})
put('stampCard',1750,960,240,360,(g,w,h)=>{bg(g,w,h,'#f3f4f6');g.fillStyle='#1f6fc0';g.fillRect(0,0,16,h);g.fillStyle='#e2403a';g.fillRect(w-16,0,16,h);g.fillStyle='#ef7d32';g.fillRect(24,110,192,34);F(g,'S08',120,136,26,'#fff',700,'center');F(g,'ベルギー館',120,184,32,'#333',700,'center');F(g,'Belgian Pavilion',120,212,18,'#333',500,'center');g.strokeStyle='#1f6fc0';g.lineWidth=5;g.beginPath();g.arc(120,284,52,0,6.3);g.stroke()})
// 協賛者の掲示。会期写真 IMG_3105 で題と段の配置、読めた社名だけ。未読の標章は淡い位置取りのみ。
put('sponsors',1010,1550,1030,480,(g,w,h)=>{bg(g,w,h,'#f1ede6');g.fillStyle='#8a857c';g.fillRect(445,28,140,9);F(g,'WITH SPECIAL THANKS TO OUR PARTNERS',515,68,16,'#444',600,'center')
 for(const [y,s] of [[118,'DIAMOND PARTNERS'],[236,'PLATINUM PARTNERS'],[344,'GOLD PARTNERS']])F(g,s,515,y,11,'#777',500,'center')
 F(g,'Rockpanel',630,164,22,'#333',700,'center');g.fillStyle='#d32a2e';g.fillRect(826,140,72,36);F(g,'Biscoff',862,164,16,'#fff',700,'center');F(g,'UNILIN',850,284,22,'#c0392b',800,'center');F(g,'Showtex',710,284,20,'#5b8a3a',600,'center');F(g,'SOLVAY',890,398,20,'#8fb4c4',600,'center');g.fillStyle='#d32a2e';g.fillRect(172,142,44,34);g.fillRect(470,384,56,20)
 g.fillStyle='#d9d4cb';for(const [x,y,a] of [[330,150,100],[500,144,40],[190,272,56],[330,268,84],[500,272,80],[620,272,40],[400,384,54],[620,384,50],[720,384,60],[805,384,50]])g.fillRect(x-a/2,y,a,18)})
export function drawSigns(g,scale){
 g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,SW,SH)
 for(const [x,y,w,h,f] of Object.values(L)){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(g,w,h);g.restore()}
}
