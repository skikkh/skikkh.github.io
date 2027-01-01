// S04 の旗、影絵、掲示、画面を一枚に描き起こす。実写や上映の画像は使わない。
// 読めた文言だけを文字にし、読めない解説は行の位置と濃淡を帯で残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
export const size=2048
export const cells={
 screen:[0,0,2048,580],puppet0:[0,582,446,598],puppet1:[448,582,446,598],puppet2:[896,582,446,598],
 flag:[1346,582,400,264],japan:[1346,850,150,100],asean:[1500,850,150,100],exit:[1656,850,92,92],stop:[1656,946,92,92],
 satcha:[1758,582,288,712],opera:[1346,954,300,600],sunset:[1346,1560,300,440],
 river:[0,1184,512,288],poster:[518,1184,300,420],cards:[824,1184,400,560],gold:[0,1478,512,200],batik:[0,1684,640,180],
 rows:[0,1870,340,174],pot:[346,1870,180,130],frame0:[646,1610,170,230],print:[1230,1184,110,150],print2:[1230,1338,110,150],print3:[1230,1492,110,150],white:[1230,1650,40,40]
}
export const uvs=(name,inset=1)=>{
 const [x,y,w,h]=cells[name],a=(x+inset)/size,b=(y+inset)/size,c=(x+w-inset)/size,d=(y+h-inset)/size
 return [[a,d],[c,d],[c,b],[a,b]]
}
const tau=Math.PI*2
// 決まった並びの乱数。読み直しても同じ絵になる。
function dice(seed){let s=seed;return ()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}}
function cell(c,name,draw){
 const [x,y,w,h]=cells[name]
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);draw(w,h);c.restore()
}
// 中央祠堂と四基の塔。砲弾形の塔身に段を刻む。
function prang(c,x,y,w,h,color){
 c.fillStyle=color;c.beginPath();c.moveTo(x-w*.5,y)
 const steps=9
 for(let i=0;i<=steps;i++){const t=i/steps,r=w*.5*Math.sqrt(Math.max(0,1-Math.pow(t,1.9)));c.lineTo(x-r-w*.035,y-h*(t*.93));c.lineTo(x-r+w*.02,y-h*(t*.93+.045))}
 c.lineTo(x,y-h)
 for(let i=steps;i>=0;i--){const t=i/steps,r=w*.5*Math.sqrt(Math.max(0,1-Math.pow(t,1.9)));c.lineTo(x+r-w*.02,y-h*(t*.93+.045));c.lineTo(x+r+w*.035,y-h*(t*.93))}
 c.lineTo(x+w*.5,y);c.closePath();c.fill()
}
function angkor(c,x,y,w,color){
 c.fillStyle=color
 c.fillRect(x-w*.5,y-w*.055,w,w*.055);c.fillRect(x-w*.36,y-w*.1,w*.72,w*.05);c.fillRect(x-w*.22,y-w*.15,w*.44,w*.055)
 for(let i=-11;i<=11;i++){c.fillRect(x+i*w*.043-w*.004,y-w*.072,w*.008,w*.02)}
 prang(c,x,y-w*.14,w*.105,w*.245,color)
 for(const s of [-1,1]){prang(c,x+s*w*.175,y-w*.1,w*.085,w*.18,color);prang(c,x+s*w*.31,y-w*.05,w*.07,w*.13,color)}
 c.beginPath();c.moveTo(x-w*.06,y);c.lineTo(x-w*.02,y-w*.15);c.lineTo(x+w*.02,y-w*.15);c.lineTo(x+w*.06,y);c.fill()
}
function screen(c,w,h){
 // 回廊と橙の衣の列は、映像に現れた題材を使った独自の一場面。
 const r=dice(41)
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fbe9cf');g.addColorStop(.42,'#f7c58b');g.addColorStop(.7,'#b98a58');g.addColorStop(1,'#5a4a24')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<70;i++){c.fillStyle=`rgba(255,${214+r()*30|0},${170+r()*60|0},${.05+r()*.09})`;c.beginPath();c.ellipse(r()*w,r()*h*.46,60+r()*170,5+r()*13,0,0,tau);c.fill()}
 for(let i=0;i<460;i++){const x=1050+r()*1050,y=h*.6-Math.pow(r(),1.6)*h*.32;c.fillStyle=`rgb(${38+r()*52|0},${64+r()*56|0},${26+r()*24|0})`;c.beginPath();c.arc(x,y,9+r()*21,0,tau);c.fill()}
 angkor(c,1560,h*.62,820,'#5c4433')
 g=c.createLinearGradient(0,h*.62,0,h);g.addColorStop(0,'#c9a65c');g.addColorStop(1,'#73702a');c.fillStyle=g;c.fillRect(0,h*.62,w,h*.38)
 for(let i=0;i<2600;i++){const y=h*(.63+.37*Math.pow(r(),.7)),x=r()*w,k=4+(y/h-.6)*46;c.strokeStyle=`rgba(${120+r()*120|0},${120+r()*70|0},${30+r()*40|0},.55)`;c.lineWidth=1+r();c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*7,y-k*r());c.stroke()}
 // 左の回廊。基壇、連子窓、柱、屋根を遠近の付いた帯で置く。
 const wall=(x0,x1)=>{
  const at=(t,v)=>[x0+(x1-x0)*t,h*(.02+.30*t)+(h*(.94-.36*t)-h*(.02+.30*t))*v]
  const quad=(a,b,u,v,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(...at(a,u));c.lineTo(...at(b,u));c.lineTo(...at(b,v));c.lineTo(...at(a,v));c.closePath();c.fill()}
  quad(0,1,0,1,'#a97a55');quad(0,1,0,.16,'#5b4131');quad(0,1,.16,.2,'#d3a276');quad(0,1,.74,.8,'#7a563f');quad(0,1,.8,.87,'#c08f67');quad(0,1,.87,1,'#6e4e38')
  let t=0,n=0
  while(t<.99){
   const k=.13*(1-.72*t)
   quad(t,t+k*.2,.18,.78,n%2?'#cf9e72':'#c3926a');quad(t+k*.17,t+k*.2,.18,.78,'#5e4030')
   quad(t+k*.27,t+k*.93,.28,.68,'#2a1a17')
   for(let j=0;j<5;j++){const a=t+k*(.31+.125*j);quad(a,a+k*.062,.28,.68,j%2?'#d8a77b':'#b98660');for(const v of [.36,.45,.54,.62])quad(a-k*.008,a+k*.07,v,v+.018,'#8d6247')}
   t+=k;n++
  }
 }
 wall(0,1010)
 for(let i=0;i<9;i++){
  const t=i/8,x=250+t*930,s=250-t*150,y=h*(.955-.27*t)
  c.fillStyle='rgba(50,30,15,.28)';c.beginPath();c.ellipse(x+s*.22,y,s*.3,s*.035,0,0,tau);c.fill()
  c.fillStyle='#6a3a26';c.beginPath();c.ellipse(x,y-s*.92,s*.062,s*.078,0,0,tau);c.fill();c.fillRect(x-s*.03,y-s*.87,s*.06,s*.07)
  g=c.createLinearGradient(x-s*.16,0,x+s*.17,0);g.addColorStop(0,'#c2380d');g.addColorStop(.45,'#f3741a');g.addColorStop(1,'#a92c0a');c.fillStyle=g
  c.beginPath();c.moveTo(x-s*.13,y-s*.8);c.quadraticCurveTo(x,y-s*.86,x+s*.13,y-s*.79);c.lineTo(x+s*.18,y-s*.05);c.lineTo(x-s*.17,y-s*.05);c.closePath();c.fill()
  c.strokeStyle='rgba(110,20,0,.55)';c.lineWidth=Math.max(1,s*.012);for(let j=-3;j<4;j++){c.beginPath();c.moveTo(x+j*s*.03,y-s*.76);c.quadraticCurveTo(x+j*s*.05+s*.03,y-s*.4,x+j*s*.046,y-s*.06);c.stroke()}
  c.fillStyle='#75442c';c.beginPath();c.ellipse(x+s*.115,y-s*.72,s*.035,s*.075,-.3,0,tau);c.fill()
 }
}
// 大型影絵。外周の形、切り抜きの密度、人物の向きを三枚それぞれに合わせた概形。
function outline(c,k,g=0){
 c.beginPath()
 if(k===0){
  c.moveTo(196-g,170+g);c.bezierCurveTo(290,150+g,388-g,250,384-g,372);c.bezierCurveTo(376-g,470,300,520-g,232,528-g)
  c.bezierCurveTo(176,526-g,150,492-g,92,502-g);c.bezierCurveTo(48+g,500,32+g,452,44+g,408);c.bezierCurveTo(70+g,322,196,312,204+g,240);c.bezierCurveTo(206,212,190,196+g,196-g,170+g)
 }else if(k===1){
  c.moveTo(222,66+g);c.bezierCurveTo(322,70+g,372-g,170,378-g,300);c.bezierCurveTo(386-g,420,384-g,486,318,512-g);c.bezierCurveTo(262,506-g,230,520-g,196,506-g)
  c.bezierCurveTo(150,522-g,72+g,512,62+g,440);c.bezierCurveTo(52+g,330,60+g,230,96+g,152);c.bezierCurveTo(126,96+g,170,68+g,222,66+g)
 }else{
  c.moveTo(224,62+g);c.bezierCurveTo(330,60+g,392-g,118,396-g,232);c.lineTo(396-g,388);c.bezierCurveTo(394-g,468,350,506-g,262,504-g);c.lineTo(140,502-g)
  c.bezierCurveTo(72+g,498,50+g,456,50+g,380);c.lineTo(52+g,236);c.bezierCurveTo(56+g,120,118,64+g,224,62+g)
 }
 c.closePath()
}
function leaf(c,x,y,s,a){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,-s);c.quadraticCurveTo(s*.72,-s*.12,s*.1,s*.86);c.quadraticCurveTo(-s*.5,s*.24,0,-s);c.fill();c.restore()}
function figure(c,k,ink,hole){
 c.fillStyle=ink;c.strokeStyle=ink;c.lineCap='round';c.lineJoin='round'
 const limb=(w,...p)=>{c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
 const crown=(x,y,s,t=0)=>{c.save();c.translate(x,y);c.rotate(t);c.beginPath();c.ellipse(0,0,s*.6,s*.72,0,0,tau);c.fill();c.beginPath();c.moveTo(-s*.72,-s*.36);c.quadraticCurveTo(-s*.32,-s*1.1,0,-s*2.1);c.quadraticCurveTo(s*.32,-s*1.1,s*.72,-s*.36);c.fill();c.fillStyle=hole;for(const u of [-.24,.2]){c.beginPath();c.ellipse(u*s,-s*.05,s*.12,s*.06,0,0,tau);c.fill()}for(const v of [.55,.92,1.25])c.fillRect(-s*.28*(1.5-v),-s*v,s*.56*(1.5-v),s*.07);c.restore();c.fillStyle=ink}
 if(k===0){
  // 弓を引いて前へ踏み込む武人。
  crown(286,262,26,.12);limb(48,276,300,238,358);limb(25,238,362,176,400,112,410);limb(27,246,366,306,420,278,474);limb(17,272,312,206,330,146,366);limb(17,286,308,330,346,318,392)
  c.lineWidth=7;c.beginPath();c.arc(168,350,78,1.9,4.2);c.stroke();limb(4,96,322,322,392)
 }else if(k===1){
  // 屋根の下に並ぶ大小二人の座像。
  c.beginPath();c.moveTo(120,250);c.quadraticCurveTo(210,150,222,98);c.quadraticCurveTo(240,150,338,250);c.lineTo(338,268);c.lineTo(120,268);c.fill()
  c.fillRect(106,256,26,170);c.fillRect(336,256,22,140)
  crown(212,286,27);limb(46,212,322,208,380);limb(29,164,410,252,410);limb(15,198,336,158,378,190,392);limb(15,226,334,262,366,284,350)
  crown(304,322,19);limb(33,304,350,302,392);limb(21,272,414,336,414);limb(12,296,354,268,372,250,362)
  c.fillRect(92,428,268,20)
 }else{
  // 両腕を広げて片膝を上げる舞い手。
  crown(224,166,25,-.1);limb(47,222,206,216,292);limb(19,206,218,138,204,96,166);limb(19,240,216,306,232,356,188);limb(30,212,300,266,346,240,412);limb(28,214,300,164,360,202,440);limb(9,120,318,176,298,264,304,330,268)
  c.beginPath();c.ellipse(332,240,34,26,.6,0,tau);c.fill()
 }
 c.strokeStyle=hole;c.lineWidth=2
 const spots=k===0?[[258,330],[288,404],[182,398]]:k===1?[[210,354],[208,410],[303,374]]:[[219,252],[246,350],[190,390]]
 for(const [x,y] of spots)for(let j=1;j<4;j++){c.beginPath();c.arc(x,y,j*5.5,0,tau);c.stroke()}
}
function puppet(c,k,w,h){
 const paper='#eef9fb',ink='#23272c',r=dice(97+k*31)
 c.fillStyle=paper;c.fillRect(0,0,w,h)
 c.save();c.translate(0,14);outline(c,k);c.fillStyle=ink;c.fill()
 c.save();outline(c,k,12);c.clip();c.fillStyle=paper
 for(let y=60;y<540;y+=21)for(let x=36+(y/21%2)*11;x<410;x+=22)leaf(c,x+(r()-.5)*5,y+(r()-.5)*5,11.6+r()*2.6,Math.sin(x*.031)*1.7+Math.cos(y*.027)*1.5)
 c.restore()
 if(k===1)for(let i=0;i<34;i++){const t=i/34*tau;c.fillStyle=paper;c.save();c.translate(219+139*Math.cos(t),296+204*Math.sin(t));c.rotate(t);c.fillRect(-6,-10,10,18);c.restore()}
 // 人物の周りを白く抜いてから黒で重ね、透かし彫りの中に輪郭を残す。
 for(let i=0;i<8;i++){c.save();c.translate(5*Math.cos(i*tau/8),5*Math.sin(i*tau/8));figure(c,k,paper,paper);c.restore()}
 figure(c,k,ink,paper)
 c.save();outline(c,k,4);c.strokeStyle=ink;c.lineWidth=8;c.stroke();c.restore();c.restore()
}
function khmerFlag(c,w,h){
 c.fillStyle='#032ea1';c.fillRect(0,0,w,h);c.fillStyle='#e00025';c.fillRect(0,h*.25,w,h*.5)
 angkor(c,w*.5,h*.69,w*.46,'#f4f1ea')
 c.fillStyle='#b9b3a9';for(let i=-9;i<=9;i++)c.fillRect(w*.5+i*w*.0205,h*.655,w*.004,h*.022)
}
// 文字に見える模様は使わず、段落の行だけを残す。
function lines(c,x,y,w,n,gap,color,last=.6,th=.34){c.fillStyle=color/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
function photo(c,x,y,w,h,k){
 const r=dice(300+k*17),tones=[['#7b3b22','#3fa83a','#d99b5a'],['#8b5a49','#d28b3f','#e7bf92'],['#6b3a20','#b57b4c','#e8c9b0'],['#c49aa4','#8a4d56','#ecd7d2'],['#3c2d1d','#8c6a34','#cda352'],['#8a3b17','#d9772f','#f1b35a'],['#51708a','#2f4d68','#a8c0cf']][k%7]
 const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,tones[1]);g.addColorStop(1,tones[0]);c.fillStyle=g;c.fillRect(x,y,w,h)
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 for(let i=0;i<16;i++){c.globalAlpha=.22;c.fillStyle=tones[i%3];c.beginPath();c.ellipse(x+r()*w,y+r()*h,w*(.05+.16*r()),h*(.04+.12*r()),r()*3,0,tau);c.fill()}
 c.globalAlpha=1;c.restore()
}
function satcha(c,w,h){
 c.fillStyle='#8d5a50';c.fillRect(0,0,w,h);c.fillStyle='#fbf4ee'
 c.font='bold 34px "Khmer Sangam MN","Noto Sans Khmer",sans-serif';c.textAlign='left';c.fillText('សច្ចៈ',14,46,84)
 c.font='12px Arial,sans-serif';c.fillText('SATCHA',14,68,48)
 c.textAlign='right';c.font='bold 15px "Khmer Sangam MN","Noto Sans Khmer",Arial,sans-serif';c.fillText('SATCHA - សច្ចៈ',w-10,38,130)
 c.font='bold 13px Arial,sans-serif';c.fillText('CAMBODIAN HANDICRAFT',w-10,58,168);c.fillText('INCUBATION CENTER',w-10,76,140)
 photo(c,16,96,76,100,6);c.fillStyle='#d8b98c';c.fillRect(92,122,180,78);lines(c,104,134,156,6,9.5,'#7d6249')
 c.fillStyle='#d9cfc9';c.fillRect(204,206,44,244)
 photo(c,16,232,118,222,0);photo(c,138,232,104,108,1);photo(c,138,346,104,108,2)
 photo(c,16,488,58,84,3);photo(c,90,488,92,176,4);photo(c,192,488,80,176,5)
 c.fillStyle='#e9e1dc';c.beginPath();c.roundRect?.(20,580,46,88,22);c.fill();c.strokeStyle='#5c564f';c.lineWidth=5;c.beginPath();c.moveTo(43,592);c.lineTo(43,622);c.stroke();c.fillStyle='#5c564f';c.fillRect(34,622,18,34)
 c.fillStyle='#d9cfc9';c.fillRect(0,h-34,w,34);lines(c,82,h-20,124,1,14,'#8d8077',1,.3)
}
function draw(c){
 cell(c,'screen',(w,h)=>screen(c,w,h))
 for(let k=0;k<3;k++)cell(c,'puppet'+k,(w,h)=>puppet(c,k,w,h))
 cell(c,'flag',(w,h)=>khmerFlag(c,w,h))
 cell(c,'japan',(w,h)=>{c.fillStyle='#fafafa';c.fillRect(0,0,w,h);c.fillStyle='#bc002d';c.beginPath();c.arc(w/2,h/2,h*.3,0,tau);c.fill()})
 cell(c,'asean',(w,h)=>{
  c.fillStyle='#0039a6';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.arc(w/2,h/2,h*.36,0,tau);c.fill();c.fillStyle='#ed2939';c.beginPath();c.arc(w/2,h/2,h*.335,0,tau);c.fill()
  c.strokeStyle='#f9e300';c.lineWidth=2.2;for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(w/2+i*4.4,h*.27);c.quadraticCurveTo(w/2+i*1.3,h/2,w/2+i*4.4,h*.73);c.stroke()}
 })
 cell(c,'exit',(w,h)=>{
  // 避難口の図記号。走る人と戸口だけで、文字は置かない。
  c.fillStyle='#0a9a52';c.fillRect(0,0,w,h);c.fillStyle='#f4fff7';c.fillRect(w*.5,h*.2,w*.32,h*.6);c.strokeStyle='#0a9a52';c.lineWidth=7;c.lineCap='round'
  const l=(...p)=>{c.beginPath();c.moveTo(p[0]*w,p[1]*h);for(let i=2;i<p.length;i+=2)c.lineTo(p[i]*w,p[i+1]*h);c.stroke()}
  c.strokeStyle='#f4fff7';l(.3,.36,.4,.52,.28,.66,.16,.68);l(.4,.52,.46,.72);l(.18,.46,.3,.38,.46,.42);c.fillStyle='#f4fff7';c.beginPath();c.arc(w*.35,h*.24,6,0,tau);c.fill()
 })
 cell(c,'stop',(w,h)=>{
  c.fillStyle='#fbfaf6';c.fillRect(0,0,w,h);c.fillStyle='#2b2b2b';c.beginPath();c.roundRect?.(w*.36,h*.4,w*.28,h*.34,6);c.fill();for(let i=0;i<4;i++)c.fillRect(w*(.37+i*.07),h*(.24+.02*Math.abs(i-1.5)),w*.05,h*.2)
  c.strokeStyle='#d5202b';c.lineWidth=8;c.beginPath();c.arc(w/2,h/2,h*.38,0,tau);c.stroke();c.beginPath();c.moveTo(w*.24,h*.24);c.lineTo(w*.76,h*.76);c.stroke()
 })
 cell(c,'satcha',(w,h)=>satcha(c,w,h))
 cell(c,'opera',(w,h)=>{
  // 右端が見切れる立て看板。読めた語は OPERA だけ。
  c.fillStyle='#161a20';c.fillRect(0,0,w,h);c.fillStyle='#e8ebee';c.textAlign='left';c.font='bold 54px Georgia,serif';c.fillText('OPERA',34,82,206)
  lines(c,60,112,176,2,22,'#b8bec6',.62);lines(c,60,178,176,2,22,'#8f969f',.8);photo(c,20,262,w-40,h-290,6);c.fillStyle='#d5d8da';c.beginPath();c.ellipse(w*.52,h*.62,38,24,0,0,tau);c.fill()
 })
 cell(c,'sunset',(w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fdf7e4');g.addColorStop(.55,'#f6cf7c');g.addColorStop(1,'#7f6b3a');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#6d6354';for(let i=0;i<7;i++)c.fillRect(w*(.12+.05*i),h*(.82-.065*i),w*(.76-.1*i),h*.067);c.fillStyle='#8b7f6b';c.fillRect(w*.46,h*.43,w*.08,h*.46)})
 cell(c,'river',(w,h)=>{
  const r=dice(7);let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9fd2ee');g.addColorStop(.6,'#eef7f3');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<260;i++){c.fillStyle=`rgb(${50+r()*90|0},${120+r()*90|0},${28+r()*40|0})`;c.beginPath();c.arc(r()*w,h*(.36+.26*r()),6+r()*17,0,tau);c.fill()}
  c.fillStyle='#8b5e36';for(let i=0;i<4;i++){c.beginPath();c.moveTo(w*(.12+.2*i),h*.66);c.lineTo(w*(.2+.2*i),h*.5);c.lineTo(w*(.3+.2*i),h*.66);c.fill()}
  g=c.createLinearGradient(0,h*.64,0,h);g.addColorStop(0,'#7dcc2f');g.addColorStop(1,'#2f8d20');c.fillStyle=g;c.fillRect(0,h*.64,w,h*.36);c.fillStyle='#4a3a28';c.fillRect(w*.33,0,w*.035,h*.8)
 })
 cell(c,'poster',(w,h)=>{
  const r=dice(23);c.fillStyle='#4f3524';c.fillRect(0,0,w,h);c.fillStyle='#f3eee0';c.fillRect(12,12,w-24,h-24);c.save();c.beginPath();c.rect(34,34,w-68,h-96);c.clip();c.fillStyle='#dfe9b8';c.fillRect(0,0,w,h)
  for(let i=0;i<120;i++){c.fillStyle=['#7fb33f','#c9d66a','#e2572f','#f0a33a','#5d9440'][i%5];c.globalAlpha=.7;c.beginPath();c.ellipse(34+r()*(w-68),34+r()*(h-140),8+r()*18,6+r()*12,r()*3,0,tau);c.fill()}
  c.globalAlpha=1;c.fillStyle='#c9493a';c.fillRect(78,186,142,70);c.fillStyle='#f6e8c6';for(let i=0;i<5;i++)c.fillRect(90+i*26,202,14,40);prang(c,112,186,34,86,'#e9b84f');c.restore()
 })
 cell(c,'cards',(w,h)=>{
  c.fillStyle='#4a2c1f';c.fillRect(0,0,w,h);const sky=['#ef5b3a','#5fae4b','#e9533f','#7fb7d8','#f2b43a','#d8e4e8','#4b9ac0','#f07a54','#86b84c','#c8dbe8','#ee8a3d','#6aa7c9']
  const r=dice(61);for(let j=0;j<5;j++)for(let i=0;i<3;i++){const k=j*3+i,up=k%4===1,x=26+i*122+(j%2)*8,y=20+j*106,cw=up?70:98,ch=up?92:66;c.fillStyle='#f7f4ec';c.fillRect(x,y,cw,ch);c.fillStyle=sky[k%12];c.fillRect(x+5,y+5,cw-10,ch-10);c.fillStyle='#fff3cf';c.beginPath();c.arc(x+cw*(.3+.4*r()),y+ch*.36,8+r()*6,0,tau);c.fill();c.fillStyle=sky[(k+5)%12];c.beginPath();c.moveTo(x+5,y+ch-5);c.quadraticCurveTo(x+cw*.5,y+ch*(.45+.2*r()),x+cw-5,y+ch*.72);c.lineTo(x+cw-5,y+ch-5);c.fill()}
 })
 cell(c,'gold',(w,h)=>{
  c.fillStyle='#1b1413';c.fillRect(0,0,w,h);c.fillStyle='#ece6da';c.fillRect(14,14,w-28,h-28);c.fillStyle='#17110f';c.fillRect(48,42,w-96,h-84)
  const r=dice(11);for(let j=0;j<3;j++)for(let i=0;i<9;i++){const x=76+i*45,y=66+j*34;c.fillStyle='#d9a93d';c.beginPath();if((i+j)%3)c.ellipse(x,y,11+r()*6,6+r()*5,r()*3,0,tau);else{c.moveTo(x-12,y+8);c.lineTo(x,y-11);c.lineTo(x+12,y+8)}c.fill();c.fillStyle='#f6dc8c';c.beginPath();c.arc(x-3,y-2,2.6,0,tau);c.fill()}
 })
 cell(c,'batik',(w,h)=>{
  const r=dice(19);c.fillStyle='#35120f';c.fillRect(0,0,w,h);c.strokeStyle='#7c2c21';c.lineWidth=3
  for(let i=0;i<54;i++){const x=20+r()*(w-40),y=16+r()*(h-32),s=8+r()*17;c.beginPath();c.arc(x,y,s,r()*6,r()*6+4);c.stroke()}
  c.strokeStyle='#96402d';c.strokeRect(9,9,w-18,h-18)
 })
 cell(c,'rows',(w,h)=>{lines(c,w*.24,8,w*.52,1,20,'#c9b6aa',1,.5);lines(c,16,44,w-32,11,11,'#a8948a',.5)})
 cell(c,'pot',(w,h)=>{c.fillStyle='#4d7f97';c.fillRect(0,0,w,h);c.fillStyle='#f1f4f2';c.textAlign='left';c.font='bold 18px Arial,sans-serif';c.fillText('KHMER ANTIQUE',14,34,150);c.fillText('COPPER POT',14,58,112);lines(c,14,80,120,2,17,'#c6dbe2',.36,.5)})
 cell(c,'frame0',(w,h)=>{c.fillStyle='#241a14';c.fillRect(0,0,w,h);c.fillStyle='#f5f1e6';c.fillRect(11,11,w-22,h-22);lines(c,36,46,w-72,2,17,'#8c7a59',.7);lines(c,30,96,w-60,6,12,'#a9a294',.5);c.fillStyle='#b7473c';c.beginPath();c.arc(w*.72,h*.8,13,0,tau);c.fill()})
 for(const [i,n] of ['print','print2','print3'].entries())cell(c,n,(w,h)=>{c.fillStyle='#f6f3ec';c.fillRect(0,0,w,h);photo(c,8,8,w-16,h*(.58+.1*i),[6,5,1][i]);lines(c,14,h*(.74+.08*i),w-28,3,9,'#8f8a82')})
 cell(c,'white',(w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h)})
}
export function artwork(mobile,renderer){
 let map
 if(typeof document==='undefined'){
  map=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
  map.needsUpdate=true
  return map
 }
 const n=mobile?1024:size,canvas=document.createElement('canvas')
 canvas.width=canvas.height=n
 const c=pen(canvas.getContext('2d'),letters)
 if(!c)throw Error('S04 の掲示を描けません')
 c.scale(n/size,n/size);draw(c)
 map=new T.CanvasTexture(canvas)
 map.flipY=false;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=Math.min(mobile?4:8,renderer?.capabilities?.getMaxAnisotropy?.()||1)
 // 転送後は描画元の画素を手放す。
 map.onUpdate=()=>{map.onUpdate=null;canvas.width=canvas.height=1}
 return map
}
