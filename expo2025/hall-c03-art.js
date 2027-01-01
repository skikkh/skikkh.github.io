// C03 館内の掲示と版面。会期写真で読めた文だけを組み直す。読めない小文は入れない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const jp='"Noto Sans JP","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif',la='"Noto Sans","Open Sans","Helvetica Neue",Arial,sans-serif',nar='"Open Sans Condensed","Arial Narrow","Helvetica Neue",Arial,sans-serif'
// signs 2048 の区画 [x,y,w,h]。上が0
export const slot={
 welcome:[0,0,900,1040],leaf:[904,0,380,520],bye:[1290,0,520,390],rainbow:[1290,396,520,440],
 building:[904,526,380,330],round0:[0,1046,300,300],round1:[304,1046,300,300],round2:[608,1046,300,300],round3:[912,1046,300,300],round4:[1216,1046,300,300],round5:[1520,1046,300,300],
 vision:[1290,842,360,200],harmony:[1654,842,300,200],energy:[0,1350,420,420],hydrogen:[424,1350,380,380],seed:[808,1350,360,360],economy:[1172,1350,320,240],loops:[1496,1350,360,270],
 pinball:[1172,1624,300,420],cityA:[1496,1624,270,200],cityB:[1770,1624,270,200],triple:[1496,1828,552,130],marker:[904,862,180,180],stand:[1496,1962,340,82],
 mirror:[1816,600,230,230],lines:[0,1774,900,268],language:[904,1774,264,264],exitsign:[1814,240,234,100],
 mealname:[1814,0,234,138],mealtall:[1824,1046,224,300],mealboard:[1860,1350,188,270],mealdish:[1088,862,196,180],price:[1840,1962,208,82]
}
export const at=(name,s=1/2048)=>{const [x,y,w,h]=slot[name];return [x*s,1-(y+h)*s,(x+w)*s,1-y*s]}
function sheet(w,h,draw){
 if(typeof document==='undefined'){const t=new T.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;return t}
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(pen(c.getContext('2d'),letters))
 const t=new T.CanvasTexture(c);t.anisotropy=8;return t
}
function text(g,rows,x,y,size,{gap=1.32,font=jp,weight=500,fill='#1d1d22',align='left',width}={}){
 g.fillStyle=fill;g.textAlign=align;g.textBaseline='alphabetic';g.font=`${weight} ${size}px ${font}`
 for(const r of rows){width?g.fillText(r,x,y,width):g.fillText(r,x,y);y+=size*gap}
 return y
}
const grad=(g,a,b,stops)=>{const q=g.createLinearGradient(...a,...b);stops.forEach(([p,c])=>q.addColorStop(p,c));return q}
// 丸みのある輪郭。点を通る閉曲線
function curve(g,pts,close=true){
 const n=pts.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
 g.beginPath();const s=m(pts[n-1],pts[0]);g.moveTo(...s)
 for(let i=0;i<n;i++)g.quadraticCurveTo(...pts[i],...m(pts[i],pts[(i+1)%n]))
 if(close)g.closePath()
}
// サーキュラー。頭の丸い胴と小さな手足、黒い目、丸い頬
export function circular(g,x,y,s,colors,tilt=0,cheek='#f3906f'){
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(s,s)
 curve(g,[[-.42,-.98],[.42,-1.02],[.86,-.55],[.86,-.05],[1.16,.22],[1.02,.46],[.82,.42],[.74,.86],[.4,1.06],[.12,.90],[-.14,.90],[-.44,1.06],[-.76,.84],[-.82,.42],[-1.04,.44],[-1.16,.2],[-.86,-.06],[-.88,-.56]])
 g.fillStyle=grad(g,[-.8,-.9],[.8,1],colors.map((c,i)=>[i/(colors.length-1),c]));g.fill()
 g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(-.24,-.52,.38,.26,-.5,0,7);g.fill()
 g.fillStyle=cheek;for(const u of [-.52,.50]){g.globalAlpha=.82;g.beginPath();g.ellipse(u,-.02,.17,.15,0,0,7);g.fill()}
 g.globalAlpha=1;g.fillStyle='#22252b'
 for(const u of [-.27,.25]){g.beginPath();g.ellipse(u,-.22,.085,.115,0,0,7);g.fill()}
 g.beginPath();g.ellipse(-.02,.04,.12,.10,0,0,7);g.fill()
 g.fillStyle='#fff';for(const u of [-.30,.22]){g.beginPath();g.arc(u,-.265,.026,0,7);g.fill()}
 g.restore()
}
const clip=(g,[x,y,w,h],f)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(w,h);g.restore()}
const wood=(g,w,h)=>{g.fillStyle='#e6d3b8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(188,150,110,.22)';g.lineWidth=1.4;for(let i=0;i<16;i++){g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,h*(i+.5)/16+7*Math.sin(x*.017+i*1.7)+4*Math.sin(x*.05+i));g.stroke()}}
function marker(g,x,y,r,a='#48a7dd',b='#5a63c9'){
 // 球を当てる標。二重丸、手前に球と電波
 g.fillStyle=grad(g,[x-r,y-r],[x+r,y+r],[[0,a],[1,b]]);g.beginPath();g.ellipse(x,y,r,r*.9,-.5,0,7);g.fill()
 g.fillStyle='#17181d';g.beginPath();g.arc(x+r*.28,y-r*.28,r*.42,0,7);g.fill();g.fillStyle='#dfe9ee';g.beginPath();g.arc(x+r*.28,y-r*.28,r*.23,0,7);g.fill();g.fillStyle='#17181d';g.beginPath();g.arc(x+r*.28,y-r*.28,r*.12,0,7);g.fill()
 g.strokeStyle='#17181d';g.lineWidth=r*.05;g.beginPath();g.ellipse(x-r*.36,y+r*.38,r*.2,r*.22,0,0,7);g.stroke();for(const q of [.12,.2,.28]){g.beginPath();g.arc(x-r*.18,y+r*.14,r*q,-1.2,.1);g.stroke()}
}
function plantIcon(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#17181d';g.lineWidth=.022;g.lineCap='round';g.lineJoin='round'
 g.beginPath();g.moveTo(0,.42);g.lineTo(0,-.46);g.stroke()
 for(const [a,l,b]of [[-.95,.5,.1],[.95,.5,.1],[-.55,.46,-.12],[.55,.46,-.12]]){const u=Math.sin(a)*l,v=b-Math.cos(a)*l*.55;g.beginPath();g.moveTo(0,b+.1);g.quadraticCurveTo(u*.3,v-.05,u,v);g.quadraticCurveTo(u*.75,v+.2,0,b+.1);g.moveTo(0,b+.1);g.lineTo(u*.8,v+.05);g.stroke()}
 for(let i=0;i<10;i++){const a=i*Math.PI/5;g.beginPath();g.moveTo(Math.cos(a-.18)*.07,-.62+Math.sin(a-.18)*.07);g.lineTo(Math.cos(a)*.2,-.62+Math.sin(a)*.2);g.lineTo(Math.cos(a+.18)*.07,-.62+Math.sin(a+.18)*.07);g.stroke()}
 g.beginPath();g.arc(0,-.62,.06,0,7);g.stroke();g.beginPath();g.moveTo(-.5,.42);g.lineTo(.5,.42);g.stroke()
 for(const q of [-.36,-.2,0,.2,.36]){g.beginPath();g.moveTo(q*.4,.42);g.bezierCurveTo(q*.6,.55,q,.55,q*1.15,.74);g.stroke()}
 g.restore()
}
function rainbow(g,cx,cy,r){
 const c=['#e3584c','#ee9347','#f3dd7e','#6fbf8a','#5b9ed6','#5b63b8','#8f6bb8'];c.forEach((k,i)=>{g.fillStyle=k;g.beginPath();g.arc(cx,cy,r*(1-i*.105),Math.PI,0);g.fill()});g.fillStyle='#d26a4d';g.beginPath();g.arc(cx,cy,r*.27,Math.PI,0);g.fill()
}
const cloud=(g,x,y,s)=>{g.fillStyle='#f4f4f3';for(const [u,v,r]of [[-.5,.05,.34],[-.05,-.2,.46],[.45,0,.36],[0,.18,.4]]){g.beginPath();g.arc(x+u*s,y+v*s,r*s,0,7);g.fill()}}
export function signSheet(){return sheet(2048,2048,g=>{
 clip(g,slot.welcome,(w,h)=>{
  // 左1.63m＋右2.05mの二面が折れて連なる。隅は x=0.443w。写真 Watch 05
  g.fillStyle='#17181b';g.fillRect(0,0,w,h);const k=w*.443
  circular(g,w*.70,h*.155,w*.155,['#6fc4c0','#cfc3a0','#f0b050'],-.18);circular(g,w*.865,h*.245,w*.115,['#e88f92','#cfc6b4','#8bbf9b'],.1)
  curve(g,[[0,h*.30],[k*.5,h*.285],[k*.95,h*.315],[k,h*.32],[k,h*.62],[0,h*.62]]);g.fillStyle=grad(g,[0,0],[k,0],[[0,'#ecd44a'],[1,'#e9a83f']]);g.fillRect(0,h*.31,k,h*.70);g.fill()
  curve(g,[[k,h*.31],[w*.50,h*.24],[w*.62,h*.185],[w*.76,h*.20],[w*.82,h*.30],[w*.84,h*.42],[w*.84,h*.52],[k,h*.56]]);g.fillStyle=grad(g,[k,h*.2],[k,h*.55],[[0,'#e2572f'],[1,'#ef9a4c']]);g.fill();g.fillRect(k,h*.33,w*.12,h*.2)
  curve(g,[[k,h*.60],[k,h*.50],[w*.62,h*.45],[w*.76,h*.37],[w*.92,h*.40],[w*1.03,h*.42],[w*1.03,h*.72],[k,h*.78]]);g.fillStyle=grad(g,[k,h*.6],[w,h*.45],[[0,'#a43a55'],[.5,'#8a4aa4'],[1,'#6a55c4']]);g.fill();g.fillRect(k,h*.5,w*.1,h*.2)
  curve(g,[[k,h*.64],[w*.55,h*.60],[w*.72,h*.57],[w*.90,h*.66],[w*.97,h*.78],[w*.90,h*.90],[w*.93,h*1.02],[k,h*1.05]]);g.fillStyle=grad(g,[k,h*.6],[w*.95,h],[[0,'#35a7ad'],[.55,'#67c3a5'],[1,'#dfe15c']]);g.fill();g.fillRect(k,h*.64,w*.12,h*.4)
  g.save();g.translate(w*.115,h*.462);g.rotate(-.13);g.font=`900 ${w*.165}px ${jp}`;for(const [d,c]of [[9,'#1c1d20'],[0,'#e4e6e8']]){g.fillStyle=c;g.textAlign='left';g.fillText('ようこそ',-d*.7,d,w*.68)}g.restore()
  g.save();g.translate(k+w*.025,h*.535);g.rotate(-.075);g.font=`700 ${w*.079}px ${nar}`;for(const [d,c]of [[6,'#26202c'],[0,'#e2e2ea']]){g.fillStyle=c;g.fillText('WELCOME',-d*.6,d,w*.30);g.fillText('WILLKOMMEN',-d*.6,d+w*.082,w*.455)}g.restore()
  circular(g,w*.225,h*.432,w*.027,['#7bc4c0','#d59ab0']);circular(g,w*.36,h*.332,w*.030,['#6b8fd0','#8a62b5']);circular(g,w*.50,h*.412,w*.027,['#c06aa0','#8a9a62']);circular(g,w*.70,h*.425,w*.032,['#f0c04e','#d8784a']);circular(g,w*.985,h*.585,w*.028,['#d07a4e','#b04a3e'])
 })
 clip(g,slot.leaf,(w,h)=>{
  g.clearRect(0,0,w,h);circular(g,w*.34,h*.52,w*.33,['#b9a6e6','#e9dfb6','#cfd3c8'],.05)
  const talk=(x,y,u,v,rows,s,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#f1f2f0';g.beginPath();g.roundRect(-u/2,-v/2,u,v,v*.3);g.fill();text(g,rows,-u*.40,-v*.5+v*.8/rows.length,s,{gap:1.35,weight:700,width:u*.8});g.restore()}
  talk(w*.33,h*.125,w*.36,h*.17,['ドイツ','パビリオンへ','ようこそ!'],20,0);talk(w*.72,h*.26,w*.34,h*.12,['Welcome to the','German pavilion!'],14,-.18);talk(w*.78,h*.45,w*.34,h*.11,['Willkommen im','Deutschen Pavillon!'],11.5,.1)
 })
 clip(g,slot.bye,(w,h)=>{wood(g,w,h);const x=w*.12
  let y=text(g,['サーキュラーのおうちはパビリオンなので、ここで','お別れです。最後の締めくくりも丸く収めましょう。','サーキュラーを滑り台ですべらせてください。','ご見学、ありがとうございました。さようなら！'],x,h*.29,17.5,{gap:1.42,weight:600})
  y=text(g,["THIS PAVILION IS THE CIRCULARS' HOME AND WHERE THEY WANT TO STAY.",'PLEASE ROUND OFF YOUR VISIT BY RETURNING YOUR CIRCULAR DOWN THE SLIDE.','THANK YOU AND GOODBYE!'],x,y+5,11.2,{font:nar,weight:700,width:w*.83})
  text(g,['DIE CIRCULARS SIND IM PAVILLON ZU HAUSE UND WOLLEN HIERBLEIBEN.','MACHE DEINEN BESUCH ZU EINER RUNDEN SACHE: ROLLE DEIN CIRCULAR','DIE RUTSCHE RUNTER. DANKE SCHÖN UND AUF WIEDERSEHEN!'],x,y+8,11.2,{font:nar,weight:700,width:w*.83})
  g.fillStyle='#f0f1ef';g.beginPath();g.roundRect(w*.58,h*.80,w*.2,h*.155,16);g.fill();text(g,['ショップでまた','お会いしましょう！'],w*.605,h*.845,9.5,{weight:700,width:w*.16});text(g,["See you later, we'll meet",'again in the shop!'],w*.605,h*.90,7,{font:la,width:w*.16})
 })
 clip(g,slot.rainbow,(w,h)=>{g.clearRect(0,0,w,h)
  curve(g,[[w*.05,h*.98],[w*.02,h*.72],[w*.16,h*.46],[w*.17,h*.22],[w*.36,h*.06],[w*.56,h*.10],[w*.74,h*.0],[w*.93,h*.08],[w*.99,h*.42],[w*.92,h*.75],[w*.97,h*1.03]]);g.fillStyle=grad(g,[0,h*.7],[w,h*.2],[[0,'#79c4a4'],[.4,'#80cfcb'],[.68,'#d9a9ae'],[1,'#d8849f']]);g.fill()
  curve(g,[[w*.10,h*.86],[w*.10,h*.62],[w*.24,h*.46],[w*.33,h*.24],[w*.52,h*.20],[w*.68,h*.36],[w*.75,h*.55],[w*.84,h*.64],[w*.80,h*.98],[w*.2,h*1.05]]);g.fillStyle=grad(g,[w*.1,h*.7],[w*.6,h*.2],[[0,'#e58a83'],[.45,'#eeb277'],[1,'#f1cf8a']]);g.fill()
  g.fillStyle='#24262c';for(const u of [.40,.565]){g.beginPath();g.ellipse(w*u,h*.405,w*.027,h*.043,0,0,7);g.fill()}curve(g,[[w*.445,h*.45],[w*.52,h*.45],[w*.52,h*.51],[w*.445,h*.51]]);g.fill()
  g.fillStyle='#e8877f';for(const u of [.29,.645]){g.beginPath();g.ellipse(w*u,h*.47,w*.052,h*.048,0,0,7);g.fill()}
  rainbow(g,w*.52,h*1.0,w*.43);cloud(g,w*.17,h*.70,46);cloud(g,w*.35,h*.83,24);cloud(g,w*.875,h*.62,46)
 })
 const face=(name,f)=>clip(g,slot[name],(w,h)=>{g.beginPath();g.arc(w/2,h/2,w/2,0,7);g.clip();f(w,h)})
 const orb=(x,y,r,a,b)=>{g.globalAlpha=.75;g.fillStyle=grad(g,[x-r,y-r],[x+r,y+r],[[0,a],[1,b]]);g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1}
 face('round0',(w,h)=>{g.fillStyle='#eaf3f5';g.fillRect(0,0,w,h);orb(w*.10,h*.42,w*.24,'#8fa0e0','#c49ae0');orb(w*.82,h*.78,w*.30,'#a5d5cc','#dfe39a');text(g,['ドイツパビリオン','資源循環性に配慮した建物'],w*.5,h*.415,19.5,{align:'center',weight:600});text(g,['The German Pavilion','– a circular building'],w*.5,h*.58,18,{align:'center',font:la,weight:700})})
 face('round1',(w,h)=>{g.fillStyle=grad(g,[0,0],[0,h],[[0,'#5f97cf'],[.62,'#a9c6df'],[.74,'#7fa0b6'],[.76,'#eef2f4'],[1,'#b9d0dd']]);g.fillRect(0,0,w,h);g.fillStyle='#8fa3b9';curve(g,[[0,h*.62],[w*.2,h*.5],[w*.45,h*.58],[w*.7,h*.42],[w,h*.52],[w,h*.75],[0,h*.75]]);g.fill();g.fillStyle='#eef2f4';g.fillRect(0,h*.75,w,h*.25)
  g.strokeStyle='#5b4630';const br=(x,y,a,l,d)=>{if(d>6)return;const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l;g.lineWidth=Math.max(.7,9-d*1.6);g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();for(const q of [-.42,.05,.44])br(u,v,a+q*(1+.12*Math.sin(d*7+x)),l*.70,d+1)};br(w*.48,h*.80,-1.57,h*.17,0)})
 face('round2',(w,h)=>{g.fillStyle=grad(g,[0,0],[0,h],[[0,'#0a1024'],[.45,'#1e3f74'],[.6,'#31619e'],[1,'#0d1c3c']]);g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const a=i*2.4;g.fillStyle=`rgba(${i%3?'170,205,240':'20,35,70'},.10)`;g.beginPath();g.ellipse(w*(.5+.42*Math.sin(a*1.3)),h*(.46+.16*Math.sin(a*2.1)),w*.13,h*.05,Math.sin(a),0,7);g.fill()}text(g,['自然界の中では全てのものが','循環しています。'],w*.6,h*.64,16.5,{align:'center',fill:'#f2f6fa'});text(g,['Everything in nature','is a cycle'],w*.6,h*.785,14.5,{align:'center',font:la,weight:700,fill:'#f2f6fa'})})
 face('round3',(w,h)=>{g.fillStyle='#aed8cb';g.fillRect(0,0,w,h);orb(w*.2,h*.32,w*.27,'#d5d777','#7dbfa9');orb(w*.88,h*.44,w*.2,'#79b4d4','#79b4d4');plantIcon(g,w*.46,h*.47,w*.30);for(const [t,u,x,y]of [['花','Blossom',.42,.1],['果実','Fruit',.86,.46],['種','Seed',.66,.87],['芽','Bud',.25,.87],['植物','Plant',.05,.46]]){text(g,[t],w*x,h*y,9.5,{weight:600});text(g,[u],w*x,h*(y+.035),8,{font:la})}g.strokeStyle='#17181d';g.lineWidth=2;for(let i=0;i<6;i++){const a=i*1.047+.35;g.beginPath();g.arc(w*.5,h*.5,w*.36,a,a+.18);g.stroke();g.beginPath();const u=w*.5+w*.36*Math.cos(a+.18),v=h*.5+h*.36*Math.sin(a+.18);g.moveTo(u-6,v-3);g.lineTo(u,v);g.lineTo(u+5,v-5);g.stroke()}})
 face('round4',(w,h)=>{g.fillStyle='#d3e2ee';g.fillRect(0,0,w,h);g.save();g.translate(w*.5,h*.48);g.rotate(.2);g.fillStyle='#8b8a84';g.fillRect(-w*.24,-h*.12,w*.48,h*.26);for(let i=0;i<8;i++){const x=w*(-.17+.11*(i%4)),y=h*(-.06+.12*(i>3));g.fillStyle='#7c6a4d';g.beginPath();g.ellipse(x,y+5,w*.045,h*.035,0,0,7);g.fill();g.fillStyle='#8aa23f';g.beginPath();g.ellipse(x,y,w*.045,h*.03,0,0,7);g.fill()}g.restore()})
 face('round5',(w,h)=>{g.fillStyle='#b9dedb';g.fillRect(0,0,w,h);circular(g,w*.56,h*.25,w*.10,['#a583cf','#cf8ab0']);circular(g,w*.32,h*.40,w*.09,['#e6a06a','#7fc0b0']);circular(g,w*.36,h*.62,w*.15,['#e8b44c','#d98a4a']);circular(g,w*.72,h*.70,w*.14,['#d97f4e','#b5545a'])})
 clip(g,slot.building,(w,h)=>{wood(g,w,h);text(g,['循環型建築'],w*.17,h*.25,21,{weight:700});text(g,['CIRCULAR BUILDING'],w*.17,h*.325,16,{font:nar,weight:700});text(g,['プロトタイプとしての','パビリオン'],w*.17,h*.41,14,{weight:700});text(g,['PAVILION AS A PROTOTYPE','PAVILLON ALS PROTOTYP'],w*.17,h*.535,10.5,{font:nar,weight:700,gap:1.7});marker(g,w*.80,h*.25,25)})
 clip(g,slot.vision,(w,h)=>{g.fillStyle=grad(g,[0,h],[w,0],[[0,'#e7c08e'],[.55,'#e0b7a6'],[1,'#a987b8']]);g.fillRect(0,0,w,h);text(g,['ビジョンを現実に'],w*.5,h*.40,31,{align:'center',weight:700,fill:'#80604a'});text(g,['FROM VISION TO REALITY','VON DER VISION ZUR REALITÄT'],w*.5,h*.57,16,{align:'center',font:nar,weight:700,gap:1.7,fill:'#80604a'})})
 clip(g,slot.harmony,(w,h)=>{g.fillStyle='#ecc0b6';g.fillRect(0,0,w,h);text(g,['… HARMONY WITH NATURE'],w*.12,h*.38,14,{font:nar,weight:700,width:w*.58});marker(g,w*.84,h*.3,20)})
 clip(g,slot.energy,(w,h)=>{wood(g,w,h);const x=w*.26;text(g,['循環型エネルギー'],x,h*.21,25,{weight:700});text(g,['CIRCULAR ENERGY'],x,h*.265,20,{font:nar,weight:700});text(g,['未来のエネルギー媒体','としてのグリーン水素'],x-8,h*.335,15.5,{weight:700});text(g,['GREEN HYDROGEN AS OUR','FUTURE ENERGY SOURCE'],x-14,h*.425,10.5,{font:nar,weight:700});text(g,['GRÜNER WASSERSTOFF ALS','ENERGIETRÄGER DER ZUKUNFT'],x-20,h*.5,10.5,{font:nar,weight:700});text(g,['2045年までに気候中立性を実現することを目指','すドイツでは、今後のエネルギー媒体としてグリ','ーン水素を重視しています。グリーン水素は各種'],x-32,h*.59,10.6,{gap:1.5})})
 clip(g,slot.hydrogen,(w,h)=>{g.fillStyle=grad(g,[0,h*.6],[w,h*.35],[[0,'#7cc3cd'],[.45,'#b9cfa4'],[.72,'#e9c06a'],[1,'#e9a53c']]);g.fillRect(0,0,w,h);const x=w*.38;text(g,['水素エネルギー'],x,h*.14,12.5,{weight:700});text(g,['ピンボールゲームで水素社会に','命を吹き込もう!'],x,h*.18,10.5);text(g,['ENERGY FROM HYDROGEN'],x-6,h*.255,9.5,{font:nar,weight:700});text(g,['Bring the hydrogen society to life','in the pinball game.'],x-6,h*.29,9,{font:la,width:w*.33});text(g,['ENERGIE AUS WASSERSTOFF'],x-10,h*.365,9.5,{font:nar,weight:700,width:w*.33})
  g.strokeStyle='#17181d';g.lineWidth=2;const fac=(x,y)=>{g.strokeRect(x,y,40,24);g.strokeRect(x+6,y-22,10,22);g.strokeRect(x+22,y-14,14,14);g.beginPath();g.arc(x+11,y-22,5,Math.PI,0);g.stroke()};fac(w*.24,h*.50);fac(w*.60,h*.55);fac(w*.12,h*.66);fac(w*.52,h*.77);for(const [a,b,c,d,e,f]of [[.40,.47,.52,.46,.59,.52],[.57,.585,.46,.58,.36,.64],[.34,.69,.43,.69,.50,.77]]){g.beginPath();g.moveTo(w*a,h*b);g.quadraticCurveTo(w*c,h*d,w*e,h*f);g.stroke();g.fillStyle='#17181d';g.beginPath();g.arc(w*e,h*f,3,0,7);g.fill()}
  marker(g,w*.84,h*.30,42,'#2f7ff0','#3a55d8')})
 clip(g,slot.seed,(w,h)=>{wood(g,w,h);text(g,['種から開花まで','完全な循環'],w*.18,h*.18,18,{weight:700});text(g,['FROM SEED TO BLOSSOM:','A PERFECT CYCLE'],w*.18,h*.29,12,{font:nar,weight:700});text(g,['VOM SAMEN BIS ZUR BLÜTE:','EIN PERFEKTER KREISLAUF'],w*.18,h*.375,12,{font:nar,weight:700,width:w*.42});plantIcon(g,w*.68,h*.60,w*.24);for(const [r,x,y]of [[['開花','Blossom','Blüte'],.64,.13],[['成長','Plant','Pflanze'],.33,.52],[['発芽','Bud','Keimpflanze'],.55,.92]])text(g,r,w*x,h*y,9,{gap:1.2});marker(g,w*.25,h*.76,38)})
 clip(g,slot.economy,(w,h)=>{g.fillStyle=grad(g,[0,h],[w,0],[[0,'#e6a58d'],[1,'#e2b8c6']]);g.fillRect(0,0,w,h);text(g,['循環経済'],w*.5,h*.50,46,{align:'center',weight:700});text(g,['CIRCULAR ECONOMY'],w*.5,h*.66,20,{align:'center',font:nar,weight:700})})
 clip(g,slot.loops,(w,h)=>{g.fillStyle='#a9b8bd';g.fillRect(0,0,w,h);const x=w*.17;text(g,['モノが循環する世界へようこそ'],x,h*.30,13,{weight:700});text(g,['循環経済では、資源をできるだけ長く','ループのなかに留めます。製品寿命を','伸ばし、修理しやすく、ライフサイクル','の終わりには再利用できるように、製','品を設計します。'],x,h*.38,11.5,{gap:1.45});text(g,['モノが循環する世界 ─ ここでは、その実'],x,h*.70,11.5)})
 clip(g,slot.pinball,(w,h)=>{g.fillStyle='#d97d8a';g.fillRect(0,0,w,h);curve(g,[[w*.10,h*.05],[w*.5,h*-.02],[w*.88,h*.06],[w*.86,h*.30],[w*.70,h*.50],[w*.95,h*.68],[w*.95,h*1.02],[w*.05,h*1.02],[w*.06,h*.72],[w*.36,h*.55],[w*.12,h*.32]]);g.fillStyle='#bfe3c6';g.fill();g.strokeStyle='#8e3f45';for(let i=0;i<5;i++){g.lineWidth=2.4;g.beginPath();g.moveTo(w*(.13+i*.012),h*.05);g.bezierCurveTo(w*(.05+i*.014),h*.24,w*(.10+i*.014),h*.34,w*(.32+i*.012),h*.46);g.stroke()}
  g.fillStyle='#d9d04a';g.fillRect(w*.33,h*.445,w*.08,h*.03);g.fillStyle='#c4626c';for(const [x,y,r]of [[.36,.20,.05],[.62,.11,.035]]){g.beginPath();g.arc(w*x,h*y,w*r,0,7);g.fill()}g.save();g.translate(w*.215,h*.17);g.rotate(-1.0);text(g,['AMMONIA CRACKER ▷'],-52,0,12,{font:la,weight:700});g.restore();g.save();g.translate(w*.745,h*.72);g.rotate(-1.45);text(g,['MULTIBALL ▷'],-30,0,13,{font:la,weight:700});g.restore();text(g,['HYDRO','BURNER'],w*.40,h*.88,25,{font:la,weight:900,fill:'#6f7f7a'})
  for(const [x,y]of [[.44,.68],[.80,.80]]){g.fillStyle='#6aa9c9';g.beginPath();g.arc(w*x,h*y,w*.09,0,7);g.fill();g.fillStyle='#d9e2e0';g.fillRect(w*x-10,h*y-9,20,18)}g.fillStyle='#20242a';g.fillRect(0,h*.535,w,3)})
 // 等角の街並み。白模型へ重ねる配色は写真の範囲
 for(const [name,seed]of [['cityA',3],['cityB',8]])clip(g,slot[name],(w,h)=>{g.fillStyle='#4d8bc0';g.fillRect(0,0,w,h);let q=seed;const r=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<9;i++)r();for(let j=-2;j<11;j++)for(let i=-2;i<9;i++){const x=(i+(j%2)*.5)*36,y=j*20,k=r();if(k<.24){g.fillStyle=['#3f8f4a','#66b04e'][i&1];for(let l=0;l<5;l++){g.beginPath();g.arc(x+r()*28,y+r()*15,5.5,0,7);g.fill()}}else{const t=8+r()*34,p=['#9f8fd8','#86c8c4','#d984a6','#93d0a0','#b9b4e6'][Math.floor(r()*5)];g.fillStyle=p;g.beginPath();g.moveTo(x,y-t);g.lineTo(x+16,y-t-9);g.lineTo(x+32,y-t);g.lineTo(x+16,y-t+9);g.fill();g.fillStyle='rgba(40,50,110,.55)';g.beginPath();g.moveTo(x,y-t);g.lineTo(x+16,y-t+9);g.lineTo(x+16,y+9);g.lineTo(x,y);g.fill();g.fillStyle=p;g.beginPath();g.moveTo(x+32,y-t);g.lineTo(x+16,y-t+9);g.lineTo(x+16,y+9);g.lineTo(x+32,y);g.fill()}}g.fillStyle='#f3f4f0';for(let i=0;i<3;i++){g.beginPath();g.roundRect(34+i*66,h-30,58,18,6);g.fill()}})
 clip(g,slot.triple,(w,h)=>{for(let i=0;i<3;i++){const x=i*w/3;g.fillStyle='#8cc7cf';g.fillRect(x+3,4,w/3-6,h-8);g.strokeStyle='#4f93a4';g.lineWidth=11;g.beginPath();g.moveTo(x+3,h*.62);g.bezierCurveTo(x+w*.1,h*.35,x+w*.2,h*.9,x+w/3-3,h*.55);g.stroke();if(i===1){g.fillStyle='#4f8f58';for(const [a,b]of [[.13,.35],[.17,.28],[.21,.36]]){g.beginPath();g.arc(x+w*a,h*b,15,0,7);g.fill()}g.fillStyle='#6d5136';g.fillRect(x+w*.168,h*.36,5,30)}if(i===2){g.fillStyle='#e7d490';g.fillRect(x+w*.08,h*.26,w*.13,h*.32);g.fillStyle='#43608c';g.fillRect(x+w*.10,h*.32,w*.09,h*.1)}circular(g,x+w*(i===2?.27:.05),h*(i?.24:.42),12,[['#e8a34c','#d97f8a'],['#f0c65a','#e08a5a'],['#8fd0c0','#6ba5dd']][i])}})
 // 素材の輪の中央画面。漫画調の植物と球の部分だけ(来場者の映像は入れない)
 clip(g,slot.mirror,(w,h)=>{g.fillStyle='#24302f';g.fillRect(0,0,w,h);g.fillStyle='#3d5a52';g.fillRect(0,h*.62,w,h*.38);for(const [x,y,s,a,c]of [[.18,.95,.62,-.35,'#2f8f55'],[.34,1.0,.72,-.08,'#4fb26a'],[.72,1.0,.66,.18,'#3a9d5c'],[.88,.96,.60,.4,'#2b7f4d'],[.54,1.02,.44,.05,'#7cc36a'],[.08,1.0,.42,-.2,'#7cc36a']]){g.save();g.translate(w*x,h*y);g.rotate(a);g.fillStyle=c;g.beginPath();g.ellipse(0,-h*s*.5,w*.085,h*s*.5,0,0,7);g.fill();g.strokeStyle='rgba(20,60,40,.55)';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,-h*s*.92);g.stroke();g.restore()}circular(g,w*.20,h*.60,w*.10,['#b58ad6','#d7a5d8'],.1)})
 clip(g,slot.marker,(w,h)=>{g.clearRect(0,0,w,h);marker(g,w/2,h/2,w*.46,'#58c2d8','#7b69d2')})
 clip(g,slot.stand,(w,h)=>{g.clearRect(0,0,w,h);text(g,['立ち位置はこちら!'],w*.25,h*.62,17,{align:'center',weight:700,fill:'#e8ecf2'});text(g,['STAND HERE!'],w*.75,h*.62,20,{align:'center',font:la,weight:700,fill:'#e8ecf2'})})
 // 球の中の線画。確認できた缶、箱、椅子状の板、眼鏡、紙袋など9種
 clip(g,slot.lines,(w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#eaf4ff';g.lineJoin='round';g.lineWidth=4;const s=h/2,P=(i,f)=>{g.save();g.translate((i%6+.5)*150,(Math.floor(i/6)+.5)*134);f();g.restore()},poly=(...p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.stroke()}
  P(0,()=>{for(const y of [-40,-26]){g.beginPath();g.ellipse(0,y,27,9,0,0,7);g.stroke()}poly([-25,-24],[-17,44],[17,44],[25,-24]);for(const x of [-12,0,12])poly([x,-16],[x*.75,40])})
  P(1,()=>{poly([-42,-6],[-6,-26],[42,-14],[6,8]);poly([-42,-6],[-42,26],[6,42],[6,8]);poly([6,8],[6,42],[42,20],[42,-14]);for(const [x,y]of [[-28,8],[-12,14],[20,8],[-20,-10],[8,-12]]){g.beginPath();g.arc(x,y,3,0,7);g.stroke()}})
  P(2,()=>{for(const d of [-12,12])poly([-44,8+d],[30,-30+d],[44,-24+d],[-30,16+d])})
  P(3,()=>{for(const x of [-22,22]){g.beginPath();g.ellipse(x,0,19,14,0,0,7);g.stroke()}g.beginPath();g.moveTo(-4,-3);g.lineTo(4,-3);g.moveTo(41,-3);g.lineTo(52,-20);g.stroke()})
  P(4,()=>{poly([-30,-34],[14,-42],[32,-26],[32,36],[-30,42]);poly([-30,-34],[-12,-24],[-12,30],[-30,42]);poly([-12,-24],[32,-26])})
  P(5,()=>{g.beginPath();g.moveTo(-36,20);g.bezierCurveTo(-60,-30,-20,-52,2,-40);g.bezierCurveTo(40,-50,56,-6,36,24);g.bezierCurveTo(20,46,-22,46,-36,20);g.stroke();for(const x of [-16,2,18]){g.beginPath();g.moveTo(x,-36);g.quadraticCurveTo(x-10,0,x+6,34);g.stroke()}})
  P(6,()=>{poly([-46,10],[-16,-22],[46,-10],[16,26]);g.beginPath();g.arc(-6,0,9,0,7);g.stroke()});P(7,()=>{for(let i=0;i<4;i++)poly([-40,-26+i*15],[12,-40+i*15],[42,-30+i*15],[-10,-14+i*15])})
  P(8,()=>{poly([-16,-44],[16,-44],[16,-26],[24,-12],[24,44],[-24,44],[-24,-12],[-16,-26]);poly([-16,-34],[16,-34])})
  P(9,()=>{g.beginPath();g.ellipse(0,0,44,24,-.35,0,7);g.stroke();g.beginPath();g.ellipse(0,0,24,11,-.35,0,7);g.stroke()});P(10,()=>{poly([-34,-30],[34,-30],[28,40],[-28,40]);g.beginPath();g.arc(0,-30,20,Math.PI,0);g.stroke()});P(11,()=>{poly([-8,-46],[8,-46],[8,30],[0,46],[-8,30]);poly([-8,-30],[8,-30])})
 })
 clip(g,slot.language,(w,h)=>{g.fillStyle=grad(g,[0,0],[0,h],[[0,'#e58f9f'],[.62,'#d5a2c0'],[1,'#7f86cf']]);g.fillRect(0,0,w,h);['JP','EN','DE'].forEach((t,i)=>{g.fillStyle='#f4f4f1';g.beginPath();g.roundRect(24+i*74,h*.40,66,58,26);g.fill();text(g,[t],57+i*74,h*.40+38,22,{align:'center',font:la,weight:700})});text(g,['言語を選んでください'],w/2,h*.76,14,{align:'center',weight:700,fill:'#fff'});text(g,['Please choose your language','Bitte wähle deine Sprache'],w/2,h*.83,11.5,{align:'center',font:la,weight:700,fill:'#fff'})})
 // 飲食と売店。窓の白文字、入口脇の立て看板、値札(写真 05_003、05_004、02_026)
 clip(g,slot.mealname,(w,h)=>{g.clearRect(0,0,w,h);text(g,['レストラン'],w/2,h*.50,42,{align:'center',weight:700,fill:'#f4f4f1',width:w*.94});text(g,['Restaurant'],w/2,h*.86,36,{align:'center',font:la,weight:600,fill:'#f4f4f1',width:w*.80})})
 clip(g,slot.mealtall,(w,h)=>{g.clearRect(0,0,w,h);for(const [t,x,l]of [['Oishii!',w*.40,h*.67],['Germany',w*.80,h*.99]]){g.save();g.translate(x,h*.995);g.rotate(-Math.PI/2);text(g,[t],0,0,76,{font:la,weight:700,fill:'#f4f4f1',width:l});g.restore()}})
 const chalk=(g,t,x,y,s,o={})=>text(g,t,x,y,s,{fill:'#eceeea',weight:600,...o})
 clip(g,slot.mealboard,(w,h)=>{
  g.fillStyle='#17191c';g.fillRect(0,0,w,h);g.fillStyle='#1f3fa0';g.fillRect(0,0,w,h*.36);g.fillStyle='#f0f0ec';g.beginPath();g.ellipse(w/2,h*.155,w*.17,h*.135,0,0,7);g.fill();g.fillStyle='#1f3fa0';g.beginPath();g.ellipse(w/2,h*.155,w*.145,h*.115,0,0,7);g.fill()
  text(g,['HB'],w/2,h*.195,31,{align:'center',font:la,weight:700,fill:'#f0f0ec'});text(g,['MÜNCHEN'],w/2,h*.34,15,{align:'center',font:la,weight:600,fill:'#f0f0ec'})
  chalk(g,['スペシャルウィーク'],w*.5,h*.46,19,{align:'center',width:w*.92});chalk(g,['おみやげ'],w*.5,h*.545,15,{align:'center'});chalk(g,['SHOP ONLY'],w*.5,h*.62,14,{align:'center',font:la});chalk(g,['全商品'],w*.42,h*.725,22,{align:'center'});chalk(g,['20'],w*.42,h*.93,52,{align:'center',font:la,weight:700});chalk(g,['%'],w*.76,h*.84,22,{align:'center',font:la});chalk(g,['オフ'],w*.78,h*.93,17,{align:'center'})})
 clip(g,slot.mealdish,(w,h)=>{g.fillStyle='#17191c';g.fillRect(0,0,w,h);chalk(g,['本日の一品'],w*.47,h*.15,25,{align:'center'});chalk(g,['DISH OF THE DAY'],w*.47,h*.25,12.5,{align:'center',font:la});chalk(g,['ローストポーク'],w*.47,h*.40,22,{align:'center'});chalk(g,['パンだんご&いんげん'],w*.47,h*.505,12.5,{align:'center'});chalk(g,['Schweinebraten','mit Semmelknödel','und grüne Bohnen'],w*.08,h*.64,14.5,{font:la,gap:1.15});chalk(g,['¥2800'],w*.70,h*.965,17,{align:'center',font:la})})
 clip(g,slot.price,(w,h)=>{const e=w/4,f=h/2;['¥900','¥350','¥190','¥390','¥1600','¥1,400'].forEach((t,i)=>{const x=(i%4)*e,y=Math.floor(i/4)*f;g.fillStyle='#17191a';g.fillRect(x,y,e,f);g.fillStyle='#2f8a53';g.fillRect(x,y,e,f*.26);text(g,[t],x+e/2,y+f*.78,17,{align:'center',font:la,weight:700,fill:'#f2f2ee',width:e*.9})})
  // 胸の三つの輪(黒・赤・金)
  const x=e*3.5,y=f*1.5;g.fillStyle='#e8eaea';g.fillRect(e*3,f,e,f);g.lineWidth=3.6;for(const [c,u,v]of [['#17181a',4,-10],['#c8242b',-6,0],['#e7b63a',4,9]]){g.strokeStyle=c;g.beginPath();g.arc(x+u,y+v,5.6,0,7);g.stroke()}})
 clip(g,slot.exitsign,(w,h)=>{g.fillStyle='#eef4ef';g.fillRect(0,0,w,h);g.fillStyle='#1c9a58';g.fillRect(w*.30,h*.10,w*.40,h*.80);g.strokeStyle='#eef4ef';g.fillStyle='#eef4ef';g.lineWidth=7;g.lineCap='round';g.beginPath();g.arc(w*.49,h*.24,6.5,0,7);g.fill();g.beginPath();g.moveTo(w*.49,h*.35);g.lineTo(w*.47,h*.58);g.lineTo(w*.52,h*.80);g.moveTo(w*.47,h*.58);g.lineTo(w*.41,h*.76);g.moveTo(w*.49,h*.37);g.lineTo(w*.56,h*.48);g.moveTo(w*.49,h*.37);g.lineTo(w*.43,h*.48);g.stroke()})
})}
export function sceneSheet(){return sheet(2048,2048,g=>{
 // 下段 y1536-2036: 循環経済の題字(映像の上)。中段: 輪に漂う物。上段: Dream Machine 七面
 const Y=v=>2048-v
 const line=(p)=>{g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();for(const [x,y]of p){g.lineWidth=1.6;g.beginPath();g.arc(x,y,13,0,7);g.stroke()}}
 g.save();g.translate(0,Y(512));line([[70,250],[176,262],[250,252]]);line([[176,262],[170,160],[176,262],[182,330],[96,420]]);line([[1130,380],[1140,150],[1132,382],[1490,290]]);line([[790,300],[840,262],[880,330],[872,420]])
 for(const [a,b,x,y]of [['ライフスタイル','Lifestyle',300,305],['パーソナルケア','Personal care',905,325],['モビリティ','Mobility',1600,250]]){text(g,[a],x,y,30,{fill:'#fff',weight:600});text(g,[b],x,y+34,25,{fill:'#fff',font:la})}g.restore()
 g.save();g.translate(0,Y(1040));let q=77;const r=()=>(q=(q*16807)%2147483647)/2147483647
 const tilt=(x,y,a,f)=>{g.save();g.translate(x,y);g.rotate(a);f();g.restore()}
 for(let i=0;i<150;i++){const x=i/150*2048,y=60+r()*376,a=r()*6.3,p=i/150
  tilt(x,y,a,()=>{const s=.8+r()*.6;g.scale(s,s)
   if(p<.12){g.fillStyle='#d9d4c8';g.beginPath();g.ellipse(0,0,22,30,0,0,7);g.fill();g.fillStyle='#b5a68e';g.beginPath();g.ellipse(3,1,16,24,0,0,7);g.fill()}
   else if(p<.34){g.fillStyle=i%2?'#f0f2ee':'#c9d4d2';g.beginPath();g.moveTo(-14,-30);g.lineTo(18,-26);g.lineTo(14,30);g.lineTo(-18,26);g.fill()}
   else if(p<.46){g.fillStyle='#e0b35c';g.beginPath();g.roundRect(-8,-18,16,36,5);g.fill();g.fillStyle='#f3ead2';g.fillRect(-8,-6,16,11)}
   else if(p<.63){g.fillStyle=i%2?'#4c5f69':'#5f7680';curve(g,[[-28,-22],[6,-28],[26,-18],[20,8],[28,24],[-6,26],[-26,16],[-18,-4]]);g.fill()}
   else if(p<.77){g.fillStyle='#dc8f99';g.fillRect(-19,-17,38,34);g.fillStyle='#eeb3ba';g.fillRect(-19,-17,38,9);g.fillStyle='#f7dfe0';g.beginPath();g.arc(0,5,6,0,7);g.fill()}
   else if(p<.93){g.fillStyle=i%2?'#8a5d44':'#a8765a';curve(g,[[-34,6],[-10,-20],[24,-14],[36,4],[12,18],[-22,20]]);g.fill();g.fillStyle='rgba(255,230,210,.28)';g.fillRect(-14,-9,26,5)}
   else{g.fillStyle='#d9e3ea';g.beginPath();g.roundRect(-16,-30,32,60,5);g.fill();g.fillStyle='#4a77d0';g.fillRect(-13,-27,26,54)}})}
 g.restore()
 // 一面 512×488。背景は計算側、ここは字と選択の円だけ
 const icons=['#ef8aa0','#4fb0d6','#c9d65a','#eec95a','#9adbd0']
 for(let i=0;i<7;i++){const x=(i%4)*512,y=Y(1062+Math.floor(i/4)*492+488);g.save();g.beginPath();g.rect(x,y,512,488);g.clip();g.translate(x,y);g.scale(1,.655)
  if(i===4){g.fillStyle=grad(g,[130,40],[330,190],[[0,'#c79adb'],[1,'#e9ef7b']]);g.beginPath();g.arc(235,150,92,0,7);g.fill();text(g,['ドリームマシン'],175,118,44,{fill:'#fff'});text(g,['Dream Machine'],175,168,44,{fill:'#fff',font:la,width:300});text(g,['未来の都市を構築しましょう！'],175,206,22,{fill:'#fff'});text(g,['Envision the city of the future!'],175,234,22,{fill:'#fff',font:la,width:310})}
  else{const h=[250,235,300,300,0,245,235][i];text(g,['未来の循環型都市で、','あなたが重視するのは何ですか。'],150,h,23,{fill:'#fff',weight:600});text(g,['What is important to you in a','circular city of the future?'],150,h+66,18,{fill:'#fff',font:la})}
  const cx=256,cy=598;if(i===6||i===0){text(g,['選択済:'],cx,470,17,{align:'center',fill:'#fff'});text(g,['創造的な都市','Creative city'],cx,492,17,{align:'center',fill:'#fff'})}
  g.strokeStyle='#39c0ec';g.lineWidth=6;g.beginPath();g.arc(cx,cy,104,3.4,4.5);g.stroke();g.fillStyle='rgba(20,66,150,.80)';g.beginPath();g.arc(cx,cy,72,0,7);g.fill();text(g,['10'],cx,cy+20,72,{align:'center',font:la,weight:800,fill:'#fff'})
  if(i===6||i===5){text(g,['もう一つビジョンを','追加！'],cx,cy+36,15,{align:'center',fill:'#fff',gap:1.15});text(g,['Add another vision'],cx,cy+76,16,{align:'center',fill:'#fff',font:la})}
  ;[[-126,-52],[126,-66],[150,36],[92,120],[-112,72]].forEach(([u,v],j)=>{g.fillStyle=icons[(i+j)%5];g.beginPath();g.ellipse(cx+u,cy+v,31,28,j,0,7);g.fill();g.strokeStyle='#26314a';g.lineWidth=2.6;if(j%3===0){g.beginPath();g.arc(cx+u+4,cy+v-12,4.5,0,7);g.stroke();g.beginPath();g.moveTo(cx+u,cy+v-5);g.lineTo(cx+u-3,cy+v+6);g.lineTo(cx+u+8,cy+v+14);g.moveTo(cx+u-3,cy+v+6);g.lineTo(cx+u-12,cy+v+12);g.stroke()}else if(j%3===1){g.strokeRect(cx+u-13,cy+v-9,26,16);g.beginPath();g.arc(cx+u-7,cy+v+10,3,0,7);g.arc(cx+u+7,cy+v+10,3,0,7);g.stroke()}else{g.beginPath();g.arc(cx+u,cy+v-4,8,0,7);g.moveTo(cx+u,cy+v+4);g.lineTo(cx+u,cy+v+15);g.stroke()}})
  g.restore()}
})}
// 坂に沿う都市壁画。左が奥(角度が大きい側)、右端が入口側。写真で確認した右端と GREEN ENERGY の範囲を描く
export const muralSpan={a0:-36,a1:166}
export function muralSheet(mobile){const W=mobile?2048:4096,H=W/4;return sheet(W,H,g=>{
 g.scale(W/4096,W/4096);g.fillStyle=grad(g,[0,0],[4096,0],[[0,'#8d7fc4'],[.18,'#b79ad0'],[.30,'#c98bb4'],[.44,'#cf4f55'],[.58,'#c8464c'],[.70,'#d0603f'],[.80,'#d6753a'],[1,'#d98443']]);g.fillRect(0,0,4096,1024)
 // 右端の題字
 text(g,['循環型都市に向けた','ドイツの歩み'],3470,300,60,{weight:700,gap:1.25,width:545});text(g,['GERMANY ON THE PATH TO CIRCULAR CITIES'],3290,462,44,{font:nar,weight:700,width:690});text(g,['DEUTSCHLAND AUF DEM WEG ZU ZIRKULÄREN STÄDTEN'],3290,540,44,{font:nar,weight:700,width:765})
 text(g,['環境保護と生活の質の','新たなスタンダード'],3420,660,24,{weight:700});text(g,['ドイツでは循環型都市を目指す自治体','が増えています。環境負荷を軽減し、','生活の質を高めることがその狙いです。','それには数多くの取り組みが必要になっ','てきます。どのようなものがあるのか、'],3420,726,20.5,{gap:1.5})
 text(g,['NEW STANDARDS FOR ENVIRONMENTAL','PROTECTION AND QUALITY OF LIFE'],3790,700,15,{font:nar,weight:700,width:270});text(g,['More and more cities in Germany are aiming to become','circular. This concept reduces strain on the environment','and improves quality of life. And it requires a multiplicity','of measures to implement. Have fun discovering them'],3790,746,13,{font:la,width:290});text(g,['NEUE MASSSTÄBE FÜR UMWELTSCHUTZ UND LEBENSQUALITÄT'],3790,838,15,{font:nar,weight:700,width:280})
 const panel=(x,y,s,a,b,frame)=>{g.save();g.translate(x,y);g.transform(s,-s*.30,s*.36,s*.80,0,0);g.fillStyle=frame;g.fillRect(-8,-8,176,126);g.fillStyle=grad(g,[0,0],[160,110],[[0,a],[1,b]]);g.fillRect(0,0,160,110);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;for(let i=0;i<=5;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,110);g.stroke()}for(let i=0;i<=3;i++){g.beginPath();g.moveTo(0,i*36.6);g.lineTo(160,i*36.6);g.stroke()}g.restore();g.fillStyle='#17181d';g.fillRect(x+150*s,y+34*s,10*s,24*s)}
 g.fillStyle='#d85560';g.beginPath();g.moveTo(2620,300);g.lineTo(3240,150);g.lineTo(3330,300);g.lineTo(2760,560);g.fill();for(let i=0;i<4;i++){g.fillStyle=['#c44a56','#cf5f6c','#d57d8a','#d993a5'][i];g.beginPath();g.moveTo(2760,560+i*30);g.lineTo(3330,300+i*30);g.lineTo(3330,318+i*30);g.lineTo(2760,580+i*30);g.fill()}
 for(const [x,y]of [[2700,280],[2900,220],[3080,180],[2790,420],[2990,350]])panel(x,y,1,'#6f63b4','#e8cf58',x%4?'#a99ac8':'#e2d06a')
 text(g,['都市開発の原動力','としてのサイエンス'],2830,680,23,{weight:700});text(g,['SCIENCE AS AN ENGINE OF','URBAN DEVELOPMENT'],2830,744,17,{font:nar,weight:700});text(g,['WISSENSCHAFT ALS MOTOR','VON STADTENTWICKLUNG'],2830,796,17,{font:nar,weight:700});text(g,['新しい都市区画の開発のなかで、ハンブルクのバー','レンフェルト研究キャンパスが見直されています。','都市の肺であるフォルクスパーク（市民公園）に','は、今後サイエンス、研究、最先端企業の拠点に加','えて、住居、レジャー、文化を融合した空間が形成','される予定です。そのようにして、応用科学技術と','社会の心地よい関係が築かれます。'],2730,850,15,{gap:1.45})
 // GREEN ENERGY の一帯。原図は写真 factsandfiction 0005_4
 g.save();g.translate(620,0)
 g.fillStyle='#c4484c';g.fillRect(-40,0,900,1024);g.fillStyle='#8fc04a';g.beginPath();g.moveTo(-40,190);g.lineTo(330,420);g.lineTo(880,250);g.lineTo(880,330);g.lineTo(330,520);g.lineTo(-40,300);g.fill()
 const turf=(x,y,s,c,d)=>{g.fillStyle='#17181d';g.beginPath();g.moveTo(x-110*s,y+14);g.lineTo(x,y+80*s+18);g.lineTo(x,y+80*s);g.lineTo(x-110*s,y-6);g.fill();g.fillStyle=grad(g,[x-110*s,y],[x+110*s,y],[[0,c],[1,d]]);g.beginPath();const e=[[x-110*s,y],[x+16*s,y-72*s],[x+118*s,y-8*s],[x,y+78*s]];for(let j=0;j<4;j++){const a=e[j],b=e[(j+1)%4];for(let i=0;i<10;i++)g.lineTo(a[0]+(b[0]-a[0])*i/10,a[1]+(b[1]-a[1])*i/10+(i%2?5:-5))}g.fill();g.fillStyle='#4f9a3a';for(let i=0;i<9;i++){const u=x-60*s+(i%3)*50*s,v=y-26*s+Math.floor(i/3)*26*s;g.beginPath();g.moveTo(u-5,v);g.lineTo(u-3,v-9);g.lineTo(u,v);g.lineTo(u+4,v-9);g.lineTo(u+6,v);g.fill()}}
 for(const [x,y,a]of [[60,70,0],[270,40,1],[480,30,0],[190,150,1],[400,130,0],[610,110,1],[330,250,0],[520,220,0],[700,190,0]])turf(x,y,1,a?'#74b942':'#f0df5a',a?'#5fae48':'#9adbb4')
 g.save();g.translate(330,500);g.rotate(-.30);g.font=`900 118px ${nar}`;for(let d=26;d>=0;d-=2){g.fillStyle='#17181d';g.fillText('GREEN ENERGY',-d*.8,-d,560)}g.lineWidth=5;g.strokeStyle='#17181d';g.strokeText('GREEN ENERGY',0,0,560);g.fillStyle='#ece7dc';g.fillText('GREEN ENERGY',0,0,560);g.restore()
 g.fillStyle=grad(g,[600,420],[900,1024],[[0,'#e06a62'],[.35,'#c79ad0'],[1,'#7c4f92']]);g.beginPath();g.moveTo(560,560);g.lineTo(900,430);g.lineTo(1080,430);g.lineTo(1080,1024);g.lineTo(420,1024);g.fill()
 g.strokeStyle='#e8d23a';g.lineWidth=17;g.lineJoin='round';g.beginPath();g.moveTo(300,700);g.lineTo(300,600);g.lineTo(520,520);g.lineTo(520,580);g.moveTo(300,820);g.lineTo(300,900);g.lineTo(460,950);g.lineTo(460,820);g.moveTo(460,880);g.lineTo(560,820);g.lineTo(560,760);g.stroke()
 for(const [x,y]of [[510,650],[420,700],[320,770]]){g.fillStyle='#17181d';g.beginPath();g.ellipse(x-34,y,78,92,.3,0,7);g.fill();g.fillStyle=grad(g,[x-70,y],[x+80,y],[[0,'#c9dd3e'],[1,'#e9e04a']]);g.beginPath();g.moveTo(x-80,y+70);g.quadraticCurveTo(x-60,y-95,x,y-105);g.quadraticCurveTo(x+66,y-90,x+84,y+70);g.quadraticCurveTo(x,y+110,x-80,y+70);g.fill();g.fillStyle='#e8d23a';g.beginPath();g.ellipse(x,y-106,20,10,0,0,7);g.fill()}
 for(const [x,y]of [[455,800],[510,762],[565,730]]){g.fillStyle='#17181d';g.fillRect(x-36,y,70,16);g.fillStyle='#d5dc4a';g.beginPath();g.moveTo(x-40,y);g.lineTo(x,y-20);g.lineTo(x+40,y-4);g.lineTo(x,y+18);g.fill()}
 for(const [x,y]of [[560,850],[650,890],[735,925],[500,930],[600,965],[690,1000]])panel(x-30,y-30,.56,'#e6dd52','#7dbf5a','#a8d5c0')
 text(g,['持続可能性への取り組み'],720,560,22,{weight:700});text(g,['COMMITMENT TO SUSTAINABILITY','ENGAGEMENT FÜR NACHHALTIGKEIT'],720,586,15,{font:nar,weight:700});text(g,['「緑のハウスナンバー」表彰','ザールラント州には、持続可能に優れた住宅の新','築や改築を表彰する制度があります。その名は「緑','のハウスナンバー」。太陽光発電システム、屋上緑','化、雨水利用、木材などの天然素材の建築利用と','いった優れた取り組みが認められると、家の標識','として「緑のハウスナンバー」が与えられます。'],700,640,13.5,{gap:1.4});text(g,['THE GREEN HOUSE NUMBER AWARD'],720,782,11.5,{font:nar,weight:700});text(g,['Homeowners in Saarland who build or renovate their','homes sustainably are honored with the “Green House','Number” for their commitment. The award recognises','efforts such as installing solar systems, creating green','roofs, harvesting rainwater and using natural raw','materials like wood.'],720,798,10.5,{font:la,gap:1.3})
 marker(g,680,780,26,'#d79ad6','#c07fcf');text(g,['窪地と緑化施設はマイクロクライメイト','を改善するだけではなく、住民にも居心地','のよい空間を提供します。'],-20,560,14.5,{gap:1.3,weight:600});text(g,['Swales and greenery not only improve the microclimate,','but also invite people to linger.'],-20,618,11,{font:la,weight:700})
 g.fillStyle='#e0635f';g.beginPath();g.moveTo(840,520);g.lineTo(1050,430);g.lineTo(1080,560);g.lineTo(960,690);g.fill();text(g,['我が家の屋根はソーラー','パネル設置に適しているのか？'],930,480,19,{weight:700});text(g,['IS MY ROOF SUITABLE FOR SOLAR ENERGY?','IST MEIN DACH FÜR SOLARENERGIE GEEIGNET?'],930,528,12,{font:nar,weight:700})
 text(g,['太陽光エネルギーの利用拡大にとって、ソーラー','パネル設置先となる屋根は貴重な資源です。ブラン','デンブルク州のソーラーアトラスは、屋根ごとに','太陽光発電の適性評価を行います。また、屋根面の','指標データや経済性試算を提供します。'],930,570,12,{gap:1.4})
 g.fillStyle='#4c9f52';for(const [x,y]of [[930,840],[1010,820],[1060,870]]){for(let i=0;i<5;i++){g.beginPath();g.arc(x+Math.cos(i*1.26)*24,y+Math.sin(i*1.26)*18,22,0,7);g.fill()}g.fillStyle='#3a3560';g.fillRect(x-3,y+30,6,110);g.fillStyle='#4c9f52'}
 g.restore()
 // 奥の側は写真で見える色と家並みの輪郭だけ。未読の文は入れない
 for(let i=0;i<4;i++){g.fillStyle=['#7db98a','#d9cf74','#6f86c0','#9fd0ae'][i];g.beginPath();g.moveTo(60+i*130,330+i*24);g.lineTo(150+i*130,270+i*24);g.lineTo(200+i*130,330+i*24);g.lineTo(200+i*130,760);g.lineTo(60+i*130,800);g.fill()}
 // 裾の黒い帯と丸い吹出口
 g.fillStyle='#15161a';curve(g,[[-40,1080],[-40,900],[300,880],[900,930],[1600,850],[2300,930],[3000,900],[3600,960],[4140,905],[4140,1080]]);g.fill()
 for(let x=70;x<4096;x+=112){g.fillStyle='#4a4d54';g.beginPath();g.arc(x,975,30,0,7);g.fill();g.fillStyle='#0d0e11';g.beginPath();g.arc(x,975,25,0,7);g.fill();g.strokeStyle='#5b5f67';g.lineWidth=3;for(let j=-2;j<=2;j++){const q=Math.sqrt(25*25-j*j*81);g.beginPath();g.moveTo(x-q,975+j*9);g.lineTo(x+q,975+j*9);g.stroke()}}
})}
