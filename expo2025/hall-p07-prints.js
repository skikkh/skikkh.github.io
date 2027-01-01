// P07 館内の印刷面と表示面。会期中の写真と映像で読めた文言だけを組み直す。
// 写真の画素は使わない。読めない小字は行の位置と濃さだけを線で残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
const tau=Math.PI*2
export const SIZE=2048
// 壁画の版。SkyDrive の壁（左壁）と JAL の映像壁の昼の街の場面。
export const MURAL={sky:[0,0,2048,844],city:[0,852,2048,1080]}
// 文字と小さな表示の版。[左,上,幅,高さ]
export const PRINT={
 entrance:[0,0,150,720],sora:[160,0,560,316],video:[730,0,620,350],port:[1360,0,680,350],
 archer:[160,330,330,700],soracle:[500,360,330,467],about:[840,360,300,424],ana:[1160,360,420,740],
 specA:[1590,360,220,420],specB:[1820,360,220,420],kix:[1590,790,300,640],
 kiosk:[0,1080,360,640],windows:[370,1110,1000,330],vertical:[370,1450,500,90],
 faqJ:[880,1450,360,250],faqE:[1250,1450,330,250],flight:[370,1550,480,280],
 logo:[880,1710,700,130],badge:[1600,1710,120,100],escape:[1740,1710,200,100],
 exit:[0,1740,200,260],tablet:[210,1840,360,200],paper:[580,1840,100,140],brands:[700,1850,460,90],notice:[1180,1850,300,190],
 planned:[1500,1850,190,190],lines:[1900,800,140,860]
}
const sans='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
const latin='"Avenir Next","Futura","Helvetica Neue",Arial,sans-serif'
function tools(c){
 let seed=7919
 const r=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const grad=(x,y,u,v,...k)=>{const g=c.createLinearGradient(x,y,u,v);k.forEach((a,i)=>g.addColorStop(i/(k.length-1),a));return g}
 const poly=(k,...p)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
 const line=(k,w,...p)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
 const disc=(x,y,a,k,b=a)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()}
 // 幅を指定した場合だけ字幅を合わせる。
 function text(s,x,y,h,k='#fff',{w=0,align='left',weight='600',font=sans}={}){
  c.save();c.fillStyle=k;c.font=weight+' '+h+'px '+font;c.textBaseline='middle';c.textAlign=align
  c.translate(x,y);if(w)c.scale(w/Math.max(1,c.measureText(s).width),1)
  c.fillText(s,0,0);c.restore()
 }
 // 未読の小字。行の長さと濃さだけを残す。
 function rows(x,y,w,n,pitch,k,h=pitch*.3){/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。乱数の順番だけ進める。 */
  for(let i=0;i<n;i++)void[x,y+i*pitch,w*(i===n-1?.55:.86+.14*r()),h,k]
 }
 // 6つの回転翼と V 字の尾翼を持つ機体の横姿。向きは右が機首。
 function craft(x,y,s,body,wing,dark='#1c232e',flip=1){
  c.save();c.translate(x,y);c.scale(s*flip,s)
  c.fillStyle=wing;c.beginPath();c.moveTo(-58,2);c.lineTo(-86,-26);c.lineTo(-74,-27);c.lineTo(-42,-2);c.closePath();c.fill()
  c.fillStyle=body;c.beginPath();c.moveTo(48,6);c.bezierCurveTo(36,-14,8,-17,-18,-11);c.lineTo(-64,-3);c.lineTo(-62,3);c.bezierCurveTo(-20,18,22,22,48,6);c.fill()
  c.fillStyle=dark;c.beginPath();c.moveTo(45,3);c.bezierCurveTo(34,-10,14,-14,0,-11);c.lineTo(-3,1);c.lineTo(30,6);c.closePath();c.fill()
  c.fillStyle=wing;c.beginPath();c.moveTo(-34,-18);c.lineTo(38,-24);c.lineTo(40,-19);c.lineTo(-30,-11);c.closePath();c.fill()
  for(let i=0;i<4;i++){const a=-28+i*21,b=-19-i*1.9;c.fillStyle=body;c.fillRect(a-3,b-4,14,6);c.fillStyle=dark;c.beginPath();c.ellipse(a+12,b-1,2.2,13,0,0,tau);c.fill()}
  c.restore()
 }
 // SKYDRIVE の円形の印。輪の切れ目と内側の一筆。
 function mark(x,y,a,k){
  c.save();c.translate(x,y);c.strokeStyle=k;c.lineCap='round';c.lineWidth=a*.15
  c.beginPath();c.arc(0,0,a,-1.15,3.55);c.stroke();c.lineWidth=a*.11;c.beginPath();c.arc(0,0,a,3.85,4.75);c.stroke()
  c.lineWidth=a*.15;c.beginPath();c.moveTo(-a*.42,a*.72);c.bezierCurveTo(-a*.2,a*.1,-a*.05,-a*.3,a*.12,-a*.58);c.stroke()
  c.beginPath();c.moveTo(-a*.3,-a*.42);c.bezierCurveTo(a*.25,-a*.85,a*.75,-a*.5,a*.45,-a*.02);c.bezierCurveTo(a*.25,a*.25,-a*.02,a*.22,-a*.12,a*.16);c.stroke()
  c.restore()
 }
 return {c,r,rect,grad,poly,line,disc,text,rows,craft,mark}
}
function towers(t,list,base){
 const {rect,grad}=t
 for(const [x,w,top,k,shade,band=0]of list){
  rect(x,top,w,base-top,grad(x,0,x+w,0,k,k,shade))
  const step=band||9
  for(let y=top+6;y<base-3;y+=step)rect(x+2,y,w-4,band?band*.45:1.6,'rgba(30,52,86,.3)')
  if(band)for(let u=x+5;u<x+w-3;u+=11)rect(u,top+4,1.2,base-top-5,'rgba(210,230,250,.2)')
 }
}
// 樹冠。奥から手前へ、暗い塊に明るい葉の房を重ねる。
function woods(t,y,h,n,size,ks,skip){
 for(let i=0;i<n;i++){
  const d=i/n,v=y+h*d,x=2048*t.r(),a=size*(.32+.95*d)*(.6+.75*t.r());if(skip?.(x,v,a))continue
  t.disc(x,v,a,ks[0],a*.72);t.disc(x-a*.12,v-a*.16,a*.82,ks[1+i%2],a*.55)
  for(let k=0;k<3;k++)t.disc(x-a*.5+a*.8*t.r(),v-a*(.18+.34*t.r()),a*(.16+.2*t.r()),ks[3+(i+k)%(ks.length-3)],a*(.1+.12*t.r()))
 }
}
// 積雲。平らな底と、いくつかの盛り上がりを小さな房で作る。
function cloud(t,x,y,w,h){
 const {c,r}=t,humps=Array.from({length:Math.max(3,Math.round(w/h*2.2))},(_,i,a)=>[(i+.5+.5*(r()-.5))/5,r()]).map(([,q],i,a)=>{const u=(i+.5)/a.length;return [x+(u-.5)*w,h*(.35+.65*Math.sin(u*Math.PI))*(.55+.5*q)]})
 for(let pass=0;pass<3;pass++)for(const [u,b]of humps)for(let k=0;k<(pass?16:12);k++){
  const a=Math.PI*r(),q=Math.sqrt(r()),px=u+Math.cos(a)*b*q*1.15,up=Math.sin(a)*b*q,s=b*(pass===2?.12+.1*r():.2+.16*r()),v=y-up,g=c.createRadialGradient(px,v,0,px,v,s)
  const lit=pass===0?'178,196,226':up>b*.32||pass===2&&up>b*.2?'255,255,255':'222,231,245';g.addColorStop(0,'rgba('+lit+',.95)');g.addColorStop(.62,'rgba('+lit+',.72)');g.addColorStop(1,'rgba('+lit+',0)');t.disc(px,v,s,g)
 }
}
// 大阪城と京橋の高層棟を前景の森ごしに望む。左に社名、右は北摂の山並みと白い集合住宅。
function skyWall(t){
 const {c,rect,grad,text,mark,poly,r,disc}=t,W=2048,H=844
 rect(0,0,W,H,grad(0,0,0,H*.86,'#3336b4','#3a55d6','#4f8fe8','#a6cdf2'))
 const glow=c.createRadialGradient(560,455,0,560,455,520)
 glow.addColorStop(0,'rgba(255,249,255,.86)');glow.addColorStop(.4,'rgba(208,226,255,.42)');glow.addColorStop(1,'rgba(180,210,255,0)')
 rect(0,0,W,H,glow)
 // 山並みは二重。右ほど高い。
 for(const [k,b,a]of [['#7c9fd4',600,22],['#3f67ac',622,46]]){
  const p=[0,H]
  for(let x=0;x<=W;x+=16){const f=Math.max(0,(x-300)/1748);p.push(x,b-a*f*(.55+.45*Math.sin(x*.0047+1.1)+.16*Math.sin(x*.019)))}
  poly(k,...p,W,H)
 }
 rect(0,622,W,H-622,grad(0,622,0,H,'#91a9c8','#c5cfda','#7f9474'))
 for(let i=0;i<2600;i++){const x=W*r(),d=i/2600,h=3+20*d*r(),w=4+17*d*(.5+r()),k=['#dfe5ec','#c3cddb','#9fb0c6','#eef1f3','#b7b3ad','#8c9fb8'][i%6];rect(x,628+d*110-h,w,h+4,k);rect(x+w*.7,628+d*110-h,w*.3,h+4,'rgba(60,84,122,.28)')
  if(d>.45&&i%4===0)disc(x+9,632+d*110,7+8*d,'#5d7f4c',5+3*d)}
 // 左から 京橋の濃紺の高層棟、白い2棟、帝国ホテル側の青い棟。
 towers(t,[[126,92,420,'#1f4f9d','#163566',16],[224,30,482,'#53688c','#36476a'],[300,62,452,'#e6eaf0','#a6b3c9'],[400,56,464,'#eceef2','#aab8cd'],
  [470,40,520,'#c5d1e2','#8fa2c0'],[540,48,540,'#8bacd6','#5f82b4',14],[596,44,476,'#5e86c9','#345892',15],[656,130,598,'#d9dee6','#b2bfd0'],[800,96,610,'#e7e7e6','#b9c1cc'],[905,70,622,'#cdd5df','#9fafc3']],748)
 // 右側の白い集合住宅の列。
 towers(t,[[1196,150,628,'#f0f1f2','#cdd5de'],[1352,58,606,'#e6e9ec','#bac6d3'],[1500,120,642,'#eef0f1','#cbd2da'],[1660,44,618,'#dfe5ea','#b4c0cd'],[1740,170,650,'#eceeee','#c6cfd8'],[1930,60,626,'#e5e8ea','#b8c3cd']],742)
 // 天守。石垣、五重の屋根、緑青の瓦と白壁。
 const x=566,y=782
 poly('#8f8d82',x-118,y,x-92,y-50,x+92,y-50,x+118,y);for(let i=0;i<150;i++)rect(x-104+208*r(),y-47+44*r(),9,1.6,'rgba(52,52,46,.4)')
 for(const [w,b,h]of [[88,736,31],[73,706,28],[59,678,26],[46,652,24],[34,628,23]]){
  rect(x-w*.84,b-h,w*1.68,h,'#f3f1e8');rect(x+w*.36,b-h,w*.48,h,'rgba(96,112,140,.24)');for(let u=-w*.7;u<w*.72;u+=11)rect(x+u,b-h*.62,4.5,h*.3,'#4b5a52')
  poly('#4c9480',x-w-13,b-h+9,x-w*.66,b-h-12,x+w*.66,b-h-12,x+w+13,b-h+9);poly('#7dbfa6',x-w-13,b-h+9,x-w*.66,b-h-12,x-w*.1,b-h-12,x-w*.3,b-h+9);rect(x-w-13,b-h+8,w*2+26,2.4,'#2f6a5a')
 }
 for(const [a,b]of [[0,724],[0,668]]){poly('#f3f1e8',x+a-22,b-24,x+a,b-45,x+a+22,b-24);c.strokeStyle='#3f8370';c.lineWidth=5;c.beginPath();c.moveTo(x+a-26,b-22);c.lineTo(x+a,b-47);c.lineTo(x+a+26,b-22);c.stroke()}
 poly('#4c9480',x-36,606,x-9,582,x+9,582,x+36,606);rect(x-14,574,3.4,11,'#e0bf5c');rect(x+11,574,3.4,11,'#e0bf5c')
 woods(t,748,104,760,30,['#1c3a17','#33601f','#2a5220','#5c8f35','#77a645','#48782b','#90b455'],(u,v)=>v<772&&Math.abs(u-x)<104)
 rect(0,826,W,18,'rgba(12,30,12,.35)')
 text('空を、走ろう。',352,306,34,'#fff',{align:'center',weight:'500',w:176})
 mark(212,364,32,'#fff');text('SKYDRIVE',262,366,48,'#fff',{w:226,weight:'700',font:latin})
}
// JAL の映像壁。三つの場面のうち、昼の海辺の街を静止で描く。
function cityWall(t){
 const {c,rect,grad,text,r,disc,craft,poly,line}=t,[,oy,W,H]=MURAL.city
 c.save();c.translate(0,oy);c.beginPath();c.rect(0,0,W,H);c.clip()
 rect(0,0,W,H,grad(0,0,0,500,'#2f5fc4','#4a83dc','#8fbcef','#cfe0f4'))
 for(const [x,y,w,h]of [[560,150,150,78],[790,300,600,150],[700,372,150,52],[1230,430,430,120],[1630,330,330,120],[1720,440,560,96],[420,450,240,70],[960,452,260,58],[1960,410,220,80]])cloud(t,x,y,w,h)
 rect(0,492,W,140,grad(0,492,0,632,'#5f8cc6','#33619f','#2c5488'))
 rect(0,612,W,H-612,grad(0,612,0,H,'#5b8a58','#3f7535','#2b5a24'));for(let i=0;i<70;i++)disc(W*r(),626+90*r(),60+90*r(),i%2?'rgba(134,178,92,.42)':'rgba(70,120,66,.4)',7+9*r())
 // 対岸の濃紺の高層群。右寄りで密。
 for(let i=0;i<210;i++){
  const q=r(),x=880+1168*Math.pow(q,.8),d=r(),h=(30+150*Math.pow(r(),2.2))*(.55+.75*Math.exp(-Math.pow((x-1440)/330,2)))
  const w=12+20*r(),k=['#2f4272','#3b5286','#506a9c','#293a66','#66749a'][i%5],y=604+24*d
  rect(x,y-h,w,h,k);rect(x+w*.68,y-h,w*.32,h,'rgba(15,28,66,.4)');for(let v=y-h+5;v<y-3;v+=7)rect(x+2,v,w*.55,1.3,'rgba(190,214,250,.35)')
 }
 // 斜めに切れた頂部と、くびれた三角の塔。
 poly('#2b3d86',1388,612,1388,408,1412,440,1446,352,1446,612);poly('#4460b0',1446,352,1478,404,1478,612,1446,612);for(let v=420;v<606;v+=8)rect(1390,v,86,1.6,'rgba(150,176,236,.4)')
 poly('#4a78c4',1286,770,1282,668,1318,622,1352,668,1346,770);poly('#2f529c',1318,622,1352,668,1346,770,1322,770);poly('#a9c8f2',1282,668,1318,622,1352,668,1318,730);poly('#5d8bd4',1318,622,1352,668,1318,730)
 for(const [x,y,w,h]of [[214,640,58,190],[276,650,40,130],[150,680,54,64],[330,690,74,58],[90,720,70,60],[430,724,92,56],[620,700,60,48],[1650,650,62,176],[1180,900,96,160],[840,1020,110,190],[1120,800,70,60],[1500,748,80,60],[1840,800,110,170],[1960,760,80,130],[560,900,100,96]]){
  rect(x,y-h,w,h,'#5c74a8');rect(x+w*.7,y-h,w*.3,h,'#33487c');rect(x-1,y-h-3,w+2,4,'#8fa3cc');for(let v=y-h+6;v<y-4;v+=9)rect(x+3,v,w*.62,3,'rgba(206,222,248,.5)')
 }
 rect(242,430,4,24,'#5878b6')
 for(const [x,y,a,b]of [[1560,920,420,96],[1480,884,240,60]])disc(x,y,a,'#3c73b8',b)
 const lake=(u,v)=>((u-1560)/440)**2+((v-920)/112)**2<1,tower=(u,v)=>[[1650,62,650],[1180,96,900],[840,110,1020],[1840,110,800],[1960,80,760],[560,100,900],[1284,70,770]].some(([a,w,b])=>u>a-6&&u<a+w+6&&v<b&&v>b-190)
 for(let i=0;i<620;i++){const d=i/620,x=W*r(),y=640+300*d,w=8+34*d*(.4+r()),h=4+20*d*r();if(lake(x,y)||tower(x,y))continue;rect(x,y-h,w,h+3,['#a9b6cb','#7f90b2','#c5ccd6','#6d7da2','#b49d8e'][i%5]);rect(x+w*.68,y-h,w*.32,h+3,'rgba(30,44,82,.4)')}
 c.strokeStyle='rgba(206,212,206,.75)';for(const [w,...p]of [[3,0,760,360,716,820,742,1130,700],[5,300,1080,470,880,760,790,900,700],[4,980,1080,1010,900,1080,820,1080,720]]){c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));c.stroke()}
 woods(t,636,460,2500,19,['#163312','#2c5c22','#23501f','#4b8432','#3c7029','#64a044','#326325'],(u,v,a)=>lake(u,v-a)||tower(u,v-a*.6)||v<700&&Math.sin(u*.017)+Math.sin(u*.041+v*.05)>.9)
 c.strokeStyle='#dfe6e6';c.lineWidth=9;c.beginPath();c.ellipse(1610,1046,430,66,0,Math.PI*1.03,Math.PI*1.95);c.stroke();c.strokeStyle='#8c9aa8';c.lineWidth=3;c.beginPath();c.ellipse(1610,1053,430,66,0,Math.PI*1.03,Math.PI*1.95);c.stroke()
 for(const [x,y,s,a,b,f]of [[1220,300,.42,'#5b80a8','#f0f3f8',1],[1010,360,.3,'#e8edf5','#c9334a',-1],[610,430,.28,'#e9eef7','#aebdd2',1],[1700,214,.8,'#c02d3c','#c02d3c',1],[1540,430,.32,'#7a9a4c','#e8e4d4',1],[330,470,.24,'#f0f3f8','#8ea2c0',-1],[1310,842,1.35,'#b8344a','#c5303f',1]])craft(x,y,s,a,b,'#1c2c4b',f)
 disc(1602,76,28,'#c4122f');poly('#4a7fd9',1597,45,1607,45,1602,60);for(let i=0;i<9;i++){const a=-Math.PI*(.08+.84*i/8);if(i===4)continue;line('#f6e6e8',1.5,1602+Math.cos(a)*17,76+Math.sin(a)*17,1602+Math.cos(a)*27,76+Math.sin(a)*27)}text('JAL',1602,80,15,'#fff',{align:'center',weight:'800',font:latin})
 text('JAPAN AIRLINES',1650,77,46,'#22252c',{w:326,weight:'800',font:latin+' '});c.restore()
}
export function muralArt(scale=1){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE*scale
 const c=pen(canvas.getContext('2d',{alpha:false}),letters);c.scale(scale,scale)
 const t=tools(c);t.rect(0,0,SIZE,SIZE,'#101114');skyWall(t);cityWall(t)
 return canvas
}
export function printArt(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE
 const c=pen(canvas.getContext('2d'),letters),t=tools(c),{rect,grad,text,rows,disc,line,poly,craft,mark,r}=t
 const plate=(name,draw)=>{const [x,y,w,h]=PRINT[name];c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()}
 plate('entrance',(w,h)=>{rect(0,0,w,h,'#1b1c20');c.translate(w*.5,h*.5);c.rotate(Math.PI/2);text('Entrance',0,4,150,'#f4f4f4',{align:'center',w:640,weight:'600',font:latin})})
 // シアター名の画面。案内と交互に出る白地の場面。
 plate('sora',(w,h)=>{
  rect(0,0,w,h,'#eceef0');c.strokeStyle='#2b2d31';c.lineWidth=7;c.lineCap='round';c.lineJoin='round'
  c.beginPath();c.moveTo(196,142);c.lineTo(312,136);c.lineTo(346,98);c.lineTo(366,98);c.lineTo(352,150);c.bezierCurveTo(330,178,262,182,214,180);c.bezierCurveTo(196,178,190,156,206,142);c.stroke()
  for(const x of [190,226,262])line('#2b2d31',6,x,114,x+24,112);line('#2b2d31',6,236,182,236,198);line('#2b2d31',6,292,180,298,196)
  text('SoraCruise',w*.5,240,42,'#2b2d31',{align:'center',w:196,weight:'500',font:latin})
 })
 // ANA×Joby の映像面。発着場の V 字の標識に駐機した機体の後ろ姿。
 plate('video',(w,h)=>{
  rect(0,0,w,h,grad(0,0,0,h,'#b9c6d3','#dfe5ea','#8e9aa6'));poly('#6d86a0',0,206,110,190,240,202,380,186,520,198,w,190,w,216,0,216)
  rect(0,214,w,h-214,'#4b5058');disc(320,292,250,'#33b8b4',46);poly('#e9eded',238,262,296,262,322,304,350,262,408,262,346,326,298,326)
  for(const s of [-1,1]){
   poly('#2a5fb2',320+s*22,196,320+s*132,92,320+s*146,98,320+s*34,210);poly('#dfe9ef',320+s*30,196,320+s*250,214,320+s*250,222,320+s*30,212)
   for(const [x,y,b]of [[146,88,46],[204,200,30],[270,206,26]]){disc(320+s*x,y+14,9,'#1b356f',20);for(let k=0;k<5;k++){const a=k*tau/5+.3;line('#20242b',7,320+s*x,y,320+s*x+Math.cos(a)*b,y+Math.sin(a)*b*.62)}}
   line('#b9c2ca',4,320+s*16,250,320+s*58,284);disc(320+s*58,286,7,'#17191d')
  }
  disc(320,226,44,'#dce9ee',36);disc(320,232,28,'#54c4c0',18);text('N542JX',266,206,14,'#24304c',{weight:'700'})
 })
 // 扉上の映像面。専用離着陸場の紹介の場面。
 plate('port',(w,h)=>{
  rect(0,0,w,h,grad(0,0,0,h,'#8f97c4','#a59cc7','#5a4a74'));poly('#d7d6e6',0,104,190,86,w,60,w,92,0,132)
  poly('#6f6288',0,132,w,92,w,h,0,h);for(const [x,y,a,b]of [[24,74,70,34],[150,66,44,24],[470,70,130,30]]){rect(x,y,a,b,'#ecebf2');rect(x,y+b*.6,a,b*.4,'#b7b3cc')}
  c.save();c.translate(196,222);c.scale(1,.42);c.lineWidth=7;c.strokeStyle='#f0ecf6';c.beginPath();c.arc(0,0,106,0,tau);c.stroke();disc(0,0,82,'#58b6dc');poly('#f3f3f8',-40,-44,-18,-44,0,14,18,-44,40,-44,8,46,-8,46);c.restore()
  c.setLineDash([22,13]);line('#e0a24f',4,310,214,430,196,560,232,650,214);c.setLineDash([])
  text('EXPO',470,268,46,'#f6f2fa',{weight:'800',font:latin});text('Vertiport',452,310,40,'#f6f2fa',{weight:'700',font:latin})
 })
 const sheet=(w,h,k)=>rect(0,0,w,h,k)
 // Entrance の奥の壁の三枚。大きい題名は判読、本文は行だけ。
 plate('archer',(w,h)=>{
  sheet(w,h,grad(0,0,0,h,'#123f86','#1d63b4','#3f9ade','#d5ecfb'));text('ARCHER 概要',18,42,25,'#fff',{w:130,weight:'700'});text('MIDNIGHT 概要',178,42,25,'#fff',{w:138,weight:'700'})
  rect(166,28,1.5,360,'rgba(255,255,255,.5)')
  for(const x of [18,94,178,250])for(let i=0;i<8;i++){/* 読めない行。文字に見せかけないため描かない（未確認） */rows(x,91+i*38,58,2,7,'rgba(220,234,250,.7)',2.4)}
  for(const [q,x,y]of [['KEY PARTNERS',94,234],['PAYLOAD',250,234],['FLIGHT RANGE',250,272],['USE CASES',250,310]])text(q,x,y,7,'#fff',{weight:'700',font:latin})
  c.save();c.translate(166,524);c.rotate(.16);poly('#20242c',-152,-22,-30,-8,30,-8,152,-22,152,-12,28,12,-28,12,-152,-12);disc(0,8,33,'#2b313b',26);disc(6,2,24,'#0f141c',15)
  for(const x of [-138,-104,-68,68,104,138]){rect(x-4,-32,8,28,'#e9edf1');for(let k=0;k<5;k++)line('#f4f6f8',4,x,-32,x+17*Math.cos(k*tau/5),-32+9*Math.sin(k*tau/5))}
  line('#20242c',6,-20,30,-34,58);line('#20242c',6,18,32,20,58);c.restore()
 })
 plate('soracle',(w,h)=>{
  sheet(w,h,'#fbf7f3');for(let x=0;x<w;x+=13)rect(x,0,7,96,'#cf3b4c');for(let x=7;x<w;x+=13)rect(x,0,6,96,'#b22a3e');disc(w*.5,134,172,'#fbf7f3',112)
  text('Soracle',w*.5,62,44,'#cf2540',{align:'center',w:120,weight:'600',font:'"Snell Roundhand","Brush Script MT",cursive'})
  rows(38,96,254,2,12,'#dd5a6b',4);text('「空の移動をもっと身近にする。',36,130,9,'#333');rows(36,143,258,7,9,'#777',2.6)
  c.fillStyle='#d32f46';c.beginPath();c.roundRect(16,212,w-32,30,14);c.fill();text('ミッション・ビジョン ▶▶▶',26,227,9,'#fff');text('地球に優しく、より身近な新しい空の移動',150,221,7.5,'#fff',{w:152});rows(150,230,146,1,8,'#fbd7dc',3)
  rect(12,262,w-24,154,'#c9d6d0');poly('#a8c7dc',12,330,90,300,150,322,214,308,250,350,200,416,40,416,12,390);rect(16,254,130,17,'#d32f46');text('関西・瀬戸内エリアでの展開イメージ',20,263,7,'#fff',{w:120})
  const hubs=[[36,378],[74,350],[128,398],[196,340],[226,346],[262,318],[298,286]]
  hubs.forEach(([x,y],i)=>{for(const [a,b]of [hubs[3],hubs[4]])if(i<3||i>4){c.strokeStyle=i%2?'#3f62b8':'#cf2540';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+a)/2,Math.min(y,b)-34,a,b);c.stroke()}disc(x,y,3,'#222')})
  rect(0,426,w,41,'#d32f46');disc(40,446,28,'#fff',15);text('Soracleの',40,441,8,'#cf2540',{align:'center'});text('将来展望',40,451,8,'#cf2540',{align:'center'});text('2027年～',88,438,8,'#fff');text('2030年代前半',88,450,8,'#fff');rows(156,436,156,2,12,'#f9ccd2',3)
 })
 plate('about',(w,h)=>{
  sheet(w,h,'#fdfaf7');rect(8,10,w-16,132,'#f7cdc8');text('「空飛ぶクルマ」とは？',20,30,12,'#d1394c',{w:116});rows(20,46,150,5,9,'#8b6a68',2.5);rect(204,22,80,56,'#dfe7ee');craft(246,52,.55,'#4f5964','#8c97a3')
  for(let i=0;i<5;i++){disc(38+i*56,112,24,'#d1394c');rows(24+i*56,106,28,2,8,'#fff',3)}
  c.strokeStyle='#d1394c';c.lineWidth=2;c.strokeRect(12,160,w-24,252);c.fillStyle='#d1394c';c.beginPath();c.roundRect(76,151,148,18,9);c.fill();text('社会にとっての必要と可能性',150,160,9,'#fff',{align:'center',w:124})
  for(let i=0;i<4;i++)rows(26+i*64,192,54,3,8,'#d1394c',2.6)
  const ks=['#4f87bd','#8fb4d3','#c98f52','#5f8f6b','#8b9aa8','#d6a15e','#3f6f9f']
  for(let i=0;i<7;i++){c.fillStyle=ks[i];c.beginPath();c.moveTo(150,326);c.arc(150,326,72,i*tau/7-1.5,(i+.95)*tau/7-1.5);c.fill()}
  disc(150,326,32,'#d1394c');text('「空飛ぶクルマ」',150,320,8,'#fff',{align:'center',w:54});text('の用途',150,332,8,'#fff',{align:'center'})
  for(const [x,y]of [[20,262],[18,320],[24,376],[238,262],[240,320],[234,380]])rows(x,y,44,2,8,'#d1394c',2.4)
 })
 plate('ana',(w,h)=>{
  sheet(w,h,grad(0,0,0,h,'#e6ebf3','#cdd5e8','#7d8dc2','#4a5a9c'));c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=44;c.beginPath();c.ellipse(60,150,210,120,-.35,0,tau);c.stroke()
  text('ANA × JOBY',w*.5,120,62,'#17191f',{align:'center',w:360,weight:'800',font:latin});text('電動エアタクシー',w*.5,190,40,'#17191f',{align:'center',w:292,weight:'600'})
 })
 plate('specA',(w,h)=>{
  sheet(w,h,'#e9ebee');rows(14,26,112,8,15,'#4b4f56',4);text('できるため限られたスペースでの運航が可能です。',14,158,8,'#2a2d33',{w:120});text('例えば大阪都心から関西国際空港までは',14,172,8,'#2a2d33',{w:120});text('14分で到着します。',14,186,8,'#2a2d33');text('「空飛ぶタクシー」という新しいモビリティーで',14,214,8,'#2a2d33',{w:120});text('シームレスな移動と空を飛ぶ楽しさを実現します。',14,228,8,'#2a2d33',{w:120})
  rows(140,26,70,16,9,'#6b7077',2.6);const en=['Powered by six electric motors,','our aircraft takes off and','lands vertically, giving us','the flexibility to serve almost','any community.'];en.forEach((s,i)=>text(s,140,180+i*10,6.4,'#2a2d33',{font:latin,weight:'500',w:[73,55,58,74,36][i]}))
 })
 plate('specB',(w,h)=>{
  sheet(w,h,'#f0f1f3')
  ;[['目標航続距離','TARGET AIRCRAFT RANGE','160 km','100 MI'],['最高速度','MAX SPEED','322 km/h','200 MPH'],['目標積載量','TARGET PAYLOAD','454 kg','1,000 LBS'],['巡航時の騒音レベル','NOISE LEVEL IN CRUISE','45 dBA','45 dBA']].forEach(([a,b,d,e],i)=>{
   const y=40+i*62;text(a,16,y,12,'#24272d');text(b,16,y+18,7.5,'#4a4e55',{font:latin});text(d,204,y,14,'#24272d',{align:'right',font:latin,weight:'500'});text(e,204,y+18,8,'#4a4e55',{align:'right',font:latin});rect(16,y+32,188,1,'#aeb3ba')
  })
 })
 plate('planned',(w,h)=>{
  sheet(w,h,'#fafafa');text('ご案内',w*.5,20,11,'#222',{align:'center'});['9月下旬から10月13日まで','実機によるデモ飛行を実施予定。','会場西側モビリティエクスペリエンス','まで、ぜひお越しください'].forEach((s,i)=>text(s,w*.5,42+i*15,10,'#222',{align:'center',w:[124,136,164,112][i],weight:'500'}))
  ;['We are planning demonstration flights using','actual aircraft from late September to October 13th.','Please come and visit the Mobility Experience.'].forEach((s,i)=>text(s,w*.5,112+i*12,7,'#333',{align:'center',w:[148,168,150][i],weight:'400',font:latin}))
  text('ANA',46,164,17,'#1b2f92',{weight:'800',font:latin});poly('#1b2f92',90,172,98,156,112,156,104,172);text('Joby',130,164,16,'#2a2f3a',{weight:'600',font:latin})
 })
 // 大阪駅から関西空港の比較。濃い地図の地に道路網と海岸線、経路の弧。左に日本語、右に英語。
 plate('kix',(w,h)=>{
  sheet(w,h,grad(0,0,0,h,'#4a55a4','#5d68b0','#8f9ac8','#a7b0d2'));for(let i=0;i<60;i++)disc(w*(.35+.65*r()),h*.42*r(),6+20*r(),'rgba(44,52,118,.28)',4+12*r())
  c.fillStyle='rgba(66,76,140,.42)';c.beginPath();c.moveTo(w,h*.3);c.lineTo(w,h);c.lineTo(w*.42,h);for(const [x,y]of [[.5,.92],[.62,.88],[.66,.8],[.74,.74],[.72,.66],[.8,.6],[.74,.52],[.66,.46],[.8,.36]])c.lineTo(w*x,h*y);c.closePath();c.fill()
  for(let i=0;i<34;i++){let x=w*(.62+.4*r()),y=h*(.05+.9*r()),a=r()*tau;c.strokeStyle='rgba(38,46,104,.5)';c.lineWidth=.7+r();c.beginPath();c.moveTo(x,y);for(let k=0;k<7;k++){a+=(r()-.5)*1.1;x+=Math.cos(a)*13;y+=Math.sin(a)*13;c.lineTo(x,y)}c.stroke()}
  const arrow=(x,y,a)=>{line('#fff',a*.22,x,y,x+a*1.5,y);line('#fff',a*.22,x+a*.9,y-a*.6,x+a*1.5,y,x+a*.9,y+a*.6)}
  text('大阪駅',20,72,44,'#fff',{w:126,weight:'600'});arrow(160,74,27);text('KIX',20,130,46,'#fff',{w:66,weight:'600',font:latin});text('OSAKA STATION',20,186,22,'#fff',{w:148,font:latin});arrow(176,187,12);text('KIX',20,211,21,'#fff',{font:latin})
  for(const [q,x,y]of [['JOBY',20,300],['14 分',20,318],['車',20,350],['55 分',20,368]])text(q,x,y,14,'#fff');for(const [q,y]of [['JOBY',388],['14 MIN',410],['CAR',446],['55 MIN',468]])text(q,236,y,19,'#fff',{align:'right',font:latin})
  c.strokeStyle='#fff';c.lineWidth=2.6;c.beginPath();c.moveTo(222,300);c.bezierCurveTo(130,300,32,420,34,596);c.stroke();disc(222,300,6,'#fff');disc(34,598,6,'#fff')
 })
 // 薄紫の壁に描かれた機体の線画。
 plate('lines',(w,h)=>{
  sheet(w,h,grad(0,0,0,h,'#a8b8d6','#7587bf','#4d5c9e'));c.strokeStyle='rgba(255,255,255,.62)';c.lineWidth=1.6;c.beginPath();c.ellipse(82,150,17,34,.1,0,tau);c.stroke()
  for(const [a,b,d,e,x,y]of [[66,132,-20,96,-10,150],[70,168,-10,190,-6,214],[76,184,30,240,54,330],[92,182,130,236,150,262],[98,140,140,118,150,96]]){c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(d,e,x,y);c.stroke()}
  c.beginPath();c.moveTo(0,500);c.quadraticCurveTo(80,520,w,478);c.stroke();c.beginPath();c.moveTo(66,600);c.lineTo(98,716);c.lineTo(108,712);c.lineTo(78,598);c.closePath();c.stroke()
 })
 // 丸紅の操作画面。充電完了の場面。
 plate('kiosk',(w,h)=>{
  sheet(w,h,'#f4f5f4');text('空の旅へ',176,44,27,'#3a3d42',{align:'center',weight:'500'});text('For a comfortable flight',176,76,16,'#3a3d42',{align:'center',font:latin,weight:'500'});text('Marubeni',326,104,19,'#d0143c',{align:'right',weight:'800',font:latin})
  disc(180,352,230,'#4d5157',214);disc(180,352,214,'#79e01f',184);rect(0,0,0,0,'#000');craft(176,300,1.5,'#ffffff','#ffffff','#ffffff');text('充電完了しました。',180,404,30,'#24461a',{align:'center',w:206});rows(96,446,170,2,18,'#55a01a',4);text('VERTICAL',180,618,15,'#7c8086',{align:'center',font:latin})
 })
 // 客室の窓2面。出発前の、街を背にした機体の正面像。
 plate('windows',(w,h)=>{
  sheet(w,h,grad(0,0,0,h,'#cfe6f8','#b9daf3','#8db9dc'));for(let i=0;i<260;i++){const x=w*r(),a=40+150*r()*r(),b=12+26*r();rect(x,h-a*.8-20,b,a+20,['rgba(236,244,250,.75)','rgba(170,200,226,.7)','rgba(120,160,198,.6)'][i%3])}
  poly('#47566a',170,86,430,76,500,60,570,76,830,86,830,96,570,98,500,112,430,98,170,96);disc(500,106,38,'#54657a',50);disc(500,92,26,'#1d2836',24)
  for(const x of [204,300,396,604,700,796]){rect(x-7,74,14,40,'#39485c');for(let k=0;k<5;k++)line('#2a3749',7,x,104,x+30*Math.cos(k*tau/5+.3),104+30*Math.sin(k*tau/5+.3))}
 })
 plate('vertical',(w,h)=>{rect(0,0,w,h,'#26272b');text('VERTICAL',26,50,50,'#eceef0',{w:330,weight:'500',font:latin});c.strokeStyle='#eceef0';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(386,24);c.quadraticCurveTo(404,54,442,48);c.moveTo(402,18);c.quadraticCurveTo(416,44,446,38);c.moveTo(394,62);c.quadraticCurveTo(424,72,452,32);c.stroke()})
 const board=(w,h)=>{rect(0,0,w,h,'#141518')}
 plate('faqJ',(w,h)=>{
  board(w,h);text('空飛ぶクルマ Q&A',w*.5,38,23,'#fff',{align:'center',w:178});rect(38,58,w-76,1.5,'#fff');text('Q. ヘリコプターと何が違うの？',40,92,15,'#fff',{w:178})
  ;['A. エンジンで動くヘリコプターとは異なり電動です。','電動なので２つの大きな違いがあります。１つ目は','飛行時のCo2排出量はゼロ。２つ目はヘリコプター','より騒音がとても小さいです。'].forEach((s,i)=>text(s,40,134+i*25,15,'#fff',{w:[280,278,276,164][i]}))
 })
 plate('faqE',(w,h)=>{
  board(w,h);text('Frequently Asked Questions',w*.5,32,20,'#fff',{align:'center',w:230,font:latin});rect(30,52,w-60,1.5,'#fff');text('Q. How is it different from a helicopter?',32,78,13,'#fff',{font:latin,w:236})
  ;['A. Unlike traditional engine-powered','helicopters, our aircraft is fully electric,','which means it produces zero CO2','emissions during flight and generates','much less noise compared to helicopters.'].forEach((s,i)=>text(s,32,112+i*24,14,'#fff',{font:latin,w:[228,250,216,232,262][i]}))
 })
 // 台上の小型画面。V 字の標識の上を飛ぶ SD-05。
 plate('flight',(w,h)=>{
  sheet(w,h,grad(0,0,0,h,'#9fd0ee','#d9ecf6','#7f8890'));rect(0,112,w,20,'#7ea56c');rect(0,130,w,h-130,'#757c84');disc(240,262,170,'#f2f5f7',74);disc(240,264,150,'#2fb0d8',64);poly('#f2f5f7',176,216,212,216,242,274,270,216,306,216,256,300,228,300)
  disc(236,112,46,'#e9eef2',24);disc(204,110,18,'#1f2a38',16);poly('#e9eef2',262,98,318,84,322,92,270,120);for(const [x,y,s]of [[116,66,1],[176,58,1],[240,54,1],[304,58,1],[350,70,.8]]){rect(x-3,y,6,12,'#22272e');disc(x,y,32*s,'rgba(38,44,52,.75)',3)}line('#22272e',6,116,74,350,76);line('#22272e',4,196,146,280,146)
 })
 c.clearRect(...PRINT.logo);plate('logo',()=>{mark(64,65,48,'#1f2a9c');text('SKYDRIVE',134,68,92,'#1f2a9c',{w:520,weight:'700',font:latin})})
 plate('badge',(w,h)=>{rect(0,0,w,h,'#101115');mark(w*.5,40,25,'#dfe2e6');text('SKYDRIVE',w*.5,84,12,'#dfe2e6',{align:'center',w:58,font:latin})})
 plate('escape',(w,h)=>{sheet(w,h,'#f2f6f1');rect(72,14,58,72,'#1c9a56');disc(104,30,6,'#f2f6f1');line('#f2f6f1',7,102,40,96,58,108,70,104,84);line('#f2f6f1',6,96,58,84,72);line('#f2f6f1',5,88,46,102,42,116,52)})
 plate('exit',(w,h)=>{sheet(w,h,'#fbfbfa');text('出口',w*.5,104,64,'#c22a34',{align:'center',w:124});text('EXIT',w*.5,172,30,'#c22a34',{align:'center',font:latin,w:70})})
 // 機体を彩色する端末。展開図、絵の具、完成の釦。
 plate('tablet',(w,h)=>{
  sheet(w,h,'#fbfbfc');rect(8,10,78,54,'#a9acb3');craft(48,40,.42,'#fff','#3e6be0');c.strokeStyle='#555';c.lineWidth=1.3
  c.beginPath();c.ellipse(222,62,98,40,0,0,tau);c.stroke();for(const s of [-1,1])poly('#191b20',128,62+s*8,150,62+s*28,206,62+s*22,214,62+s*12,160,62+s*6);poly('#3059d6',224,54,256,50,256,74,224,70);for(const [x,y]of [[180,26],[238,28],[270,62],[182,98]])disc(x,y,10,'#b59a62');poly('#d6303c',292,24,322,14,330,42,300,52);poly('#d6303c',292,100,322,110,330,82,300,72)
  c.beginPath();c.moveTo(118,150);for(const [x,y]of [[132,132],[146,150],[178,132],[190,150],[222,150],[236,132],[250,150],[282,132],[296,150],[336,142],[322,176],[128,178]])c.lineTo(x,y);c.closePath();c.stroke()
  ;['#111','#999','#fff','#b59a62','#c2174f','#8a6bd0','#27306f','#4fb4e8','#6fd8d0','#58c26a','#f4d23c','#f08a2c'].forEach((k,i)=>disc(16+i%6*13,82+Math.floor(i/6)*14,4.6,k));for(let i=0;i<4;i++)disc(18+i*18,120,2+i*1.3,'#222')
  rect(8,162,78,28,'#d8262f');text('かんせい',42,176,15,'#fff',{align:'center'})
 })
 plate('paper',(w,h)=>{sheet(w,h,'#f7f6f4');rows(12,18,76,3,11,'#c9444f',4);rows(12,58,76,7,10,'#8d9096',3)})
 c.clearRect(...PRINT.brands);plate('brands',()=>{text('ANA',70,46,44,'#fff',{w:92,weight:'800',font:latin});poly('#fff',172,64,192,26,222,26,202,64);c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(300,34);c.bezierCurveTo(318,70,318,24,344,30);c.bezierCurveTo(356,44,330,66,304,56);c.stroke();text('Joby',356,48,40,'#fff',{w:80,weight:'500',font:latin})})
 // 体験前の注意画面。四つの絵記号と行組み。文言は未読。
 plate('notice',(w,h)=>{rect(0,0,w,h,'#0d0e11');rows(40,18,220,1,8,'#f3f3f3',4);rows(54,34,190,2,9,'#f3f3f3',4);for(let i=0;i<4;i++){const x=18+i%2*142,y=66+Math.floor(i/2)*60;rect(x,y,34,36,'#e9e9ea');rect(x-4,y-4,14,14,'#c9252f');rows(x+42,y,84,5,8,'#d9dadd',3)}})
 return canvas
}
