// C12 の掲示。会期中の写真で読めた文だけを組み直す。読めない行は書かない。
// 出典の対応は 調査/返却/根拠.md。写真・映像のコマは一切使わない。
import {noise} from './hall-c12-kit.js'
const L=(size,...lines)=>({size,lines})
const mixed=(sizes,lines,align='left',w=600)=>({sizes,lines,align,w})

function ring(g,W){
 const c=W/2,grad=g.createRadialGradient(c,c,c*.70,c,c,c)
 for(const [a,o] of [[0,0],[.06,.98],[.22,.62],[.48,.24],[.75,.07],[1,0]])grad.addColorStop(a,`rgba(255,255,255,${o})`)
 g.fillStyle=grad;g.fillRect(0,0,W,W)
}
// 広間の大画面。通し映像4:00〜5:10の構成（左の海・右の街・緑の上の寺と屋台）だけを平面図形で新しく描く。
function mural(g,W,H){
 const r=noise(12),blob=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()}
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 rect(0,0,W,H,'#0f6b52')
 g.fillStyle='#1c57b8';g.beginPath();g.moveTo(0,H*.28);g.bezierCurveTo(W*.34,H*.30,W*.20,H*.52,W*.36,H*.66);g.bezierCurveTo(W*.48,H*.8,W*.28,H*.9,W*.33,H);g.lineTo(0,H);g.fill()
 g.strokeStyle='#e8c188';g.lineWidth=W*.045;g.beginPath();g.moveTo(-9,H*.28);g.bezierCurveTo(W*.34,H*.30,W*.20,H*.52,W*.36,H*.66);g.bezierCurveTo(W*.48,H*.8,W*.28,H*.9,W*.33,H+9);g.stroke()
 for(let i=0;i<46;i++){const x=r()*W*.30,y=H*(.34+.64*r());g.strokeStyle='#5fa2e6';g.lineWidth=2;g.beginPath();g.arc(x,y,7,.5,2.6);g.stroke()}
 const palm=(x,y,h)=>{g.strokeStyle='#b0713a';g.lineWidth=h*.07;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+h*.12,y-h*.5,x+h*.05,y-h);g.stroke()
  for(let i=0;i<7;i++){const a=i*.9;g.strokeStyle=i%2?'#2fa663':'#1e8a55';g.lineWidth=h*.09;g.beginPath();g.moveTo(x+h*.05,y-h);g.quadraticCurveTo(x+h*.05+Math.cos(a)*h*.3,y-h-h*.2,x+h*.05+Math.cos(a)*h*.45,y-h+Math.sin(a)*h*.12+h*.10);g.stroke()}}
 for(let i=0;i<34;i++)blob(W*(.02+r()*.6),H*(.02+r()*.26),13+r()*19,10+r()*12,['#178562','#0b5743','#2aa16f'][i%3])
 for(let i=0;i<30;i++)blob(W*(.42+r()*.56),H*(.42+r()*.56),12+r()*17,9+r()*12,['#178562','#0b5743','#35a86e'][i%3])
 for(let i=0;i<9;i++){const w=W*(.055+r()*.04),h=H*(.10+r()*.20),x=W*(.62+(i%3)*.115),y=H*(.40+Math.floor(i/3)*.235)
  rect(x,y-h,w,h,['#e9ecf2','#f2b8bd','#9fd1e8'][i%3]);for(let a=0;a<4;a++)for(let b=0;b<h/17-1;b++)rect(x+w*(.1+a*.22),y-h+8+b*17,w*.13,9,'#2c5fae')}
 const temple=(x,y,s)=>{for(let k=0;k<4;k++){g.fillStyle=k%2?'#d8392f':'#e38b27';g.beginPath();g.moveTo(x-s*(1-.22*k),y-s*.34*k);g.lineTo(x+s*(1-.22*k),y-s*.34*k);g.lineTo(x,y-s*(.82+.34*k));g.fill()}
  rect(x-s*.62,y,s*1.24,s*.55,'#f5eee0');for(let k=0;k<5;k++)rect(x-s*.52+k*s*.23,y+s*.06,s*.11,s*.49,'#b8862f')}
 temple(W*.22,H*.17,W*.085);temple(W*.52,H*.33,W*.07)
 g.fillStyle='#e9d9a4';g.beginPath();g.moveTo(W*.80,H*.13);g.lineTo(W*.86,H*.27);g.lineTo(W*.74,H*.27);g.fill();rect(W*.795,H*.04,W*.01,H*.1,'#e9d9a4')
 for(const [x,y] of [[.10,.46],[.16,.80],[.07,.68]]){g.fillStyle='#e6eef6';g.beginPath();g.moveTo(W*(x-.07),H*y);g.quadraticCurveTo(W*x,H*(y+.05),W*(x+.09),H*(y-.012));g.lineTo(W*(x+.05),H*(y+.018));g.lineTo(W*(x-.05),H*(y+.018));g.fill();rect(W*(x-.02),H*(y-.035),W*.05,H*.028,'#d9483b')}
 for(const [x,y,h] of [[.38,.60,54],[.45,.72,62],[.41,.88,70],[.51,.95,58]])palm(W*x,H*y,h)
 // 屋台の日除けと人の色面。
 for(let i=0;i<8;i++){const x=W*(.34+r()*.24),y=H*(.06+r()*.30);rect(x,y,26,15,'#f4efe4');for(let k=0;k<4;k++)rect(x-2+k*7.5,y-9,7.5,9,k%2?'#e5503d':'#f6d04a')}
 for(let i=0;i<30;i++){const x=W*(.36+r()*.60),y=H*(.36+r()*.60);rect(x-4,y,8,13,['#e0517c','#f2a23a','#7d4bb0','#f4efe4'][i%4]);blob(x,y-4,4,4.6,'#8a5134')}
}
// 食の皿。色と個数は来場者写真（2025年10月）。料理名は掲示の解像度が足りず書かない。
function platter(kind){
 return (g,W)=>{
  const c=W/2,r=noise(40+kind),spot=(x,y,a,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,a,0,7);g.fill()}
  spot(c,c,c*.99,'#d9a071');spot(c,c,c*.955,'#f7f5ef')
  const tones=[['#b2582e','#2c2620'],['#2c4a86','#e39335'],['#79b53c','#d8574a'],['#6aa33c','#23315e']][kind]
  const n=[34,20,16,22][kind]
  for(let i=0;i<n;i++){
   const a=i/n*Math.PI*2,x=c+Math.cos(a)*c*.80,y=c+Math.sin(a)*c*.80
   g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=g.fillStyle=tones[i%2];g.lineWidth=2.4
   if(kind===0){g.beginPath();g.ellipse(0,0,c*.055,c*.07,0,0,7);g.stroke();spot(0,0,c*.02,tones[1])}
   else if(kind===1){g.beginPath();g.moveTo(-c*.09,-c*.04);g.lineTo(c*.09,0);g.lineTo(-c*.09,c*.04);g.fill()}
   else if(kind===2){for(let k=0;k<5;k++)spot(Math.cos(k*1.257)*c*.035,Math.sin(k*1.257)*c*.035,c*.023,tones[i%2])}
   else{g.rotate(.785);g.strokeRect(-c*.045,-c*.045,c*.09,c*.09);spot(0,0,c*.016,tones[1])}
   g.restore()
  }
  if(kind===0){g.strokeStyle='#2c2620';g.lineWidth=3;for(const q of [.70,.90]){g.beginPath();g.arc(c,c,c*q,0,7);g.stroke()}}
  if(kind===3){g.strokeStyle='#3a3448';g.lineWidth=4;g.beginPath();g.arc(c,c,c*.52,0,7);g.stroke()}
  // [横,縦,皿の半径,主色,添え色,葉]
  const bowls=[
   [[-.24,-.42,.20,'#c8622f','#9cc35b',1],[.22,-.50,.21,'#5f9a3a','#c9d76b',1],[-.52,-.02,.19,'#d98f3d','#f0ddb0',1],[0,0,.20,'#e3a72f','#c5532b',1],[.52,-.04,.19,'#d3a044','#eed28d',0],[-.36,.42,.15,'#e7c6a0','#c95b35',1],[0,.58,.12,'#b5402c','#7a271c',0],[.34,.40,.15,'#7faa4a','#d9c98a',1]],
   [[-.52,-.46,.20,'#e6cf9e','#8fae5b',1],[-.02,-.52,.26,'#e07fa6','#c04a2c',1],[.52,-.46,.19,'#e8a13a','#e36b43',1],[-.36,.02,.25,'#c65a26','#e08743',0],[.42,0,.25,'#a8823c','#5b4526',0],[-.50,.52,.17,'#5b7b33','#9f4c2c',1],[.02,.46,.26,'#c9a97c','#eee6cf',1],[.50,.50,.19,'#a9c06a','#e4ddb0',1]],
   [[-.24,-.54,.27,'#a7602c','#c98b46',0],[.30,-.58,.20,'#6d9c3a','#c65a2c',0],[-.52,-.02,.28,'#3d6b2c','#c5c06a',1],[.16,-.02,.29,'#d9b36a','#cf5a35',1],[.66,-.24,.19,'#cdbb4e','#8fae45',0],[.60,.24,.18,'#c5b030','#7fa03c',1],[-.12,.56,.28,'#c9a65a','#e0c27e',1],[.40,.58,.16,'#d99a2e','#b8611f',0]],
   [[-.28,-.52,.23,'#d08a52','#6d8f3c',1],[.26,-.56,.23,'#4a3524','#6d8f3c',1],[-.58,-.04,.24,'#8a5a3a','#c0553a',1],[.02,-.02,.31,'#cc6a2a','#e09a4a',0],[.60,-.10,.23,'#bf6f2c','#8f3f22',0],[-.36,.50,.19,'#7f8f45','#cbb95a',1],[.06,.62,.19,'#c7b75a','#e6da9c',1],[.42,.42,.17,'#8f4a33','#a96648',0]]
  ][kind]
  for(const [x,y,s,a,b,leaf] of bowls){
   const X=c+x*c*.92,Y=c+y*c*.92,q=s*c
   spot(X+3,Y+4,q*1.03,'#00000040');spot(X,Y,q,'#fbfaf6');spot(X,Y,q*.93,'#e8e6e0');spot(X,Y,q*.76,a)
   for(let i=0;i<26;i++){const t=r()*7,m=Math.sqrt(r())*q*.62;spot(X+Math.cos(t)*m,Y+Math.sin(t)*m,q*(.06+.09*r()),i%3?b:a)}
   if(leaf)for(let i=0;i<5;i++){const t=r()*7,m=r()*q*.42;g.fillStyle=i%2?'#3f8a35':'#6cb046';g.beginPath();g.ellipse(X+Math.cos(t)*m,Y+Math.sin(t)*m,q*.17,q*.075,t,0,7);g.fill()}
  }
 }
}
function badge(g,W){
 const c=W/2;g.translate(c,c)
 g.fillStyle='#2f58a8';g.beginPath();for(let i=0;i<=120;i++){const a=i/120*Math.PI*2,q=c*(i%2?.985:.94);g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill()
 g.fillStyle='#f4f3f0';g.beginPath();g.arc(0,0,c*.90,0,7);g.fill()
 g.strokeStyle='#2f58a8';g.lineWidth=c*.02;for(const q of [.86,.60]){g.beginPath();g.arc(0,0,c*q,0,7);g.stroke()}
 g.fillStyle='#2f58a8';g.textAlign='center';g.font=`600 ${c*.17}px sans-serif`
 const s='Amazing Thailand Safety & Health Administration';for(let i=0;i<s.length;i++){g.save();g.rotate((i-(s.length-1)/2)*.127);g.fillText(s[i],0,-c*.665);g.restore()}
 g.font=`700 ${c*.40}px sans-serif`;g.fillText('SHA',0,c*.20)
 g.fillStyle='#b32a6c';g.font=`600 ${c*.10}px sans-serif`;g.fillText('amazing',0,-c*.34);g.font=`700 ${c*.155}px sans-serif`;g.fillText('THAILAND',0,-c*.19)
}
function noTouch(g,W,H,jp='接触禁止',en){
 g.fillStyle='#f4f3ee';g.fillRect(0,0,W,H);const c=W/2,y=W*.44,r=W*.33
 g.fillStyle='#33508f';g.fillRect(c-r*.36,y-r*.1,r*.72,r*.62);for(let i=0;i<4;i++)g.fillRect(c-r*.36+i*r*.19,y-r*(.52+.1*(i%3)),r*.14,r*.6)
 g.strokeStyle='#c8362c';g.lineWidth=W*.055;g.beginPath();g.arc(c,y,r,0,7);g.moveTo(c-r*.7,y-r*.7);g.lineTo(c+r*.7,y+r*.7);g.stroke()
 g.fillStyle='#26262a';g.textAlign='center';g.font=`700 ${W*(en?.15:.18)}px "Hiragino Sans","Yu Gothic",sans-serif`;g.fillText(jp,c,H-W*(en?.19:.05));if(en){g.font=`600 ${W*.115}px sans-serif`;g.fillText(en,c,H-W*.06)}
}
// 展示端末の浮かぶ小窓。写真では縮小画像と短い題が無数に漂う。題の読めない小窓は色だけにする。
function cloud(g,W,H){
 const r=noise(77),grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#0c0848');grad.addColorStop(.5,'#1c12a0');grad.addColorStop(1,'#0a0a3c')
 g.fillStyle=grad;g.fillRect(0,0,W,H)
 for(let i=0;i<46;i++){g.fillStyle=['#3b2ee055','#2b46ff44','#5a6cff38'][i%3];const w=16+r()*62;g.fillRect(r()*W,r()*H,w,w*.8)}
 for(let j=0;j<6;j++)for(let i=0;i<W/54;i++){
  const x=i*54+8+((j%2)*20),y=26+j*H/6.3+r()*12
  g.fillStyle=['#e9eef2','#89b06a','#5d86b8','#d8c39c','#e7d3da','#6f9a58'][Math.floor(r()*6)];g.fillRect(x,y,36,24)
  g.fillStyle=['#39703a','#c5753a','#ffffff','#3b6fa0','#a93f5c'][Math.floor(r()*5)];g.fillRect(x+5,y+11,26,13)
  g.fillStyle='#2f35c4';g.fillRect(x,y+24,36,8)
 }
}
const sheet=(title,en,scene)=>(g,W,H)=>{
 const r=noise(title.length*7)
 const sky=g.createLinearGradient(0,0,0,H*.45);sky.addColorStop(0,scene[0]);sky.addColorStop(1,scene[1]);g.fillStyle=sky;g.fillRect(0,0,W,H*.45)
 for(let i=0;i<26;i++){g.fillStyle=i%2?scene[2]:scene[3];g.beginPath();g.ellipse(r()*W,H*(.26+.2*r()),W*.09,H*.045,0,0,7);g.fill()}
 g.fillStyle='#143f86';g.fillRect(0,H*.45,W,H*.55)
 g.fillStyle='#f2a24a';g.font='700 15px "Hiragino Sans","Yu Gothic",sans-serif';for(const [i,t] of title.entries())g.fillText(t,7,H*.45+20+i*18)
 g.fillStyle='#fff';g.font='600 11.5px sans-serif';for(const [i,t] of en.entries())g.fillText(t,7,H*.45+22+title.length*18+i*14)
}
const flower=(g,W,ink='#fff',back)=>{g.fillStyle=ink;const c=W/2;for(let i=0;i<4;i++){g.save();g.translate(c,c);g.rotate(i*Math.PI/2);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(c*.62,-c*.52,0,-c*.92);g.quadraticCurveTo(-c*.62,-c*.52,0,0);g.fill();g.restore()}
 if(back)for(const [r,q] of [[.36,back],[.30,ink],[.24,back],[.18,ink],[.12,back]]){g.fillStyle=q;g.beginPath();g.arc(c,c,c*r,0,7);g.fill()}}
function icons(k){
 return (g,W)=>{
  g.strokeStyle=g.fillStyle='#fff';g.lineWidth=W*.05;g.lineJoin=g.lineCap='round';const p=(...q)=>{g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x*W,y*W):g.moveTo(x*W,y*W));g.stroke()}
  if(k===0){p([.38,.12],[.38,.42],[.14,.84],[.22,.92],[.78,.92],[.86,.84],[.62,.42],[.62,.12]);p([.32,.12],[.68,.12]);p([.5,.9],[.5,.55]);p([.40,.48],[.40,.62],[.60,.62],[.60,.48])}
  if(k===1){p([.28,.24],[.20,.36],[.20,.90],[.80,.90],[.80,.36],[.72,.24]);p([.28,.10],[.72,.10],[.72,.24],[.28,.24],[.28,.10]);p([.34,.78],[.40,.60],[.52,.62],[.60,.46],[.68,.56],[.64,.78],[.34,.78])}
  if(k===2){p([.16,.10],[.16,.90],[.28,.90],[.28,.52],[.24,.10],[.16,.10]);for(const x of [.42,.52,.62])p([x,.10],[x,.34]);p([.42,.34],[.52,.46],[.62,.34]);p([.52,.46],[.52,.90]);g.beginPath();g.rect(W*.60,W*.58,W*.32,W*.32);g.stroke();p([.76,.66],[.76,.82]);p([.68,.74],[.84,.74])}
  if(k===3){p([.18,.12],[.82,.10],[.78,.90],[.22,.92],[.18,.12]);for(const a of [-.7,0,.7]){g.save();g.translate(W*.5,W*.68);g.rotate(a);g.beginPath();g.ellipse(0,-W*.17,W*.07,W*.17,0,0,7);g.fill();g.restore()}}
 }
}
const exit=(g,W,H)=>{
 g.fillStyle='#eef6ee';g.fillRect(0,0,W,H);g.fillStyle='#0d8f49';g.fillRect(W*.03,H*.07,W*.94,H*.86);g.fillStyle='#eef6ee';g.fillRect(W*.08,H*.16,W*.30,H*.70)
 g.fillStyle='#0d8f49';g.beginPath();g.arc(W*.26,H*.31,H*.09,0,7);g.fill();g.lineWidth=H*.10;g.strokeStyle='#0d8f49';g.lineCap='round';g.beginPath();g.moveTo(W*.24,H*.43);g.lineTo(W*.20,H*.60);g.lineTo(W*.27,H*.78);g.moveTo(W*.20,H*.60);g.lineTo(W*.13,H*.76);g.moveTo(W*.16,H*.50);g.lineTo(W*.31,H*.53);g.stroke()
 g.fillStyle='#fff';g.textAlign='center';g.font=`700 ${H*.40}px "Hiragino Sans","Yu Gothic",sans-serif`;g.fillText('非常口',W*.68,H*.52);g.font=`700 ${H*.25}px sans-serif`;g.fillText('EXIT',W*.68,H*.82)
}

// 大型映像に映っていた治療室と断層撮影の装置。人物と商標は描かず、装置と部屋の構成だけを平面図形で新しく描く。
const poly=(g,W,H,c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*W,y*H):g.moveTo(x*W,y*H));g.fill()}
const oval=(g,W,H,c,x,y,a,b,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x*W,y*H,a*W,b*H,t,0,7);g.fill()}
const slab=(g,W,H,c,x,y,w,h,t)=>{g.save();g.translate(x*W,y*H);g.rotate(t);g.fillStyle=c;g.fillRect(-w*W/2,-h*H/2,w*W,h*H);g.restore()}
function therapy(g,W,H){
 const P=(c,...q)=>poly(g,W,H,c,...q),O=(...q)=>oval(g,W,H,...q),B=(...q)=>slab(g,W,H,...q)
 P('#8f7860',[0,0],[1,0],[1,1],[0,1]);P('#c2ab94',[0,0],[1,0],[1,.17],[.74,.26],[.5,.21],[.13,.17],[.03,.09]);P('#d9c0c4',[.12,.02],[.62,.0],[.72,.2],[.46,.18],[.2,.13])
 g.strokeStyle='#fff2cc';g.lineWidth=H*.012;for(const q of [[[.02,.07],[.05,.13],[.13,.175],[.44,.205]],[[.68,.23],[.99,.12]],[[.47,.15],[.7,.19]]]){g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x*W,y*H):g.moveTo(x*W,y*H));g.stroke()}
 g.strokeStyle='#7a644c';g.lineWidth=1.5;for(const x of [.03,.075,.125]){g.beginPath();g.moveTo(x*W,H*.16);g.lineTo(x*W,H*.9);g.stroke()}
 P('#e6dfea',[.13,.19],[.73,.27],[.73,.80],[.13,.87]);P('#d3c6ea',[.40,.5],[.73,.4],[.73,.8],[.36,.84]);P('#a893bd',[.73,.27],[1,.17],[1,.75],[.73,.68])
 for(let i=0;i<4;i++)for(let j=0;j<5;j++)P(j%2?'#d9d2e6':'#c4b6d8',[.745+i*.064,.29-i*.022+j*.083],[.80+i*.064,.27-i*.022+j*.083],[.80+i*.064,.335-i*.022+j*.083],[.745+i*.064,.35-i*.022+j*.083])
 P('#7d5648',[0,.9],[.13,.86],[.4,.83],[1,.72],[1,1],[0,1]);P('#5b3f9e',[.42,.84],[.8,.75],[1,.80],[1,1],[.5,1]);O('#3520b4',.53,.88,.085,.055,-.1)
 for(const [x,y,w,h] of [[.25,.2,.085,.075],[.74,.125,.12,.12],[.61,.285,.07,.05]]){B('#a9a3b2',x,y+h*.35,w*.9,h*.6,.16);B('#f6f4f8',x,y,w,h*.8,.16)}
 O('#cfc6de',.475,.50,.165,.27,.12);O('#f7f5fa',.46,.48,.15,.25,.12);O('#e2dcec',.455,.51,.092,.155,.1);O('#8ec0ff',.44,.485,.052,.075);O('#2a4fe2',.44,.485,.040,.058);O('#dfe9ff',.44,.485,.022,.032)
 B('#d8d2e2',.445,.30,.20,.17,-.5);B('#ffffff',.435,.285,.19,.15,-.5);B('#c9c2d6',.50,.41,.09,.09,-.5);B('#9c96ac',.375,.665,.13,.075,.48);B('#dcd8e6',.375,.655,.11,.055,.48);B('#bdb6cc',.545,.62,.09,.05,-.6)
 B('#f4f4f7',.19,.46,.085,.105,.02);B('#a9cfdc',.19,.455,.068,.075,.02);B('#e6e3ea',.187,.60,.010,.2,0)
 O('#ffffff',.63,.535,.11,.042,.08);O('#f3f0f6',.80,.54,.15,.05,-.06);P('#efedf2',[.53,.545],[.95,.555],[.97,.60],[.55,.585])
 P('#19181d',[.575,.60],[.96,.605],[.95,.67],[.60,.665]);P('#e9e6ee',[.565,.67],[.86,.70],[.86,.745],[.575,.72]);P('#1b1a20',[.585,.745],[.865,.76],[.885,1],[.60,.97]);g.strokeStyle='#3b3944';g.lineWidth=2;for(let i=1;i<8;i++){g.beginPath();g.moveTo(W*(.588+i*.002),H*(.745+i*.029));g.lineTo(W*(.867+i*.002),H*(.76+i*.030));g.stroke()}
}
function scanner(g,W,H){
 const P=(c,...q)=>poly(g,W,H,c,...q),O=(...q)=>oval(g,W,H,...q)
 P('#8b6a4b',[0,0],[1,0],[1,1],[0,1]);P('#cfd2d6',[0,0],[1,0],[1,.14],[.45,.10],[0,.05]);P('#fbfdff',[.72,.03],[.96,.02],[.98,.07],[.78,.09]);g.strokeStyle='#6f5239';g.lineWidth=2;for(const x of [.12,.27,.40]){g.beginPath();g.moveTo(W*x,H*.08);g.lineTo(W*x,H*.8);g.stroke()}
 P('#5f584f',[0,.84],[1,.78],[1,1],[0,1]);O('#c9cfd8',.93,.52,.60,.33);O('#f3f5f8',.97,.52,.58,.32);O('#cdd6e0',.97,.52,.33,.18);O('#3c4654',1,.52,.26,.145)
 P('#aeb7c2',[.1,.80],[.95,.66],[.95,.74],[.2,.93]);P('#ffffff',[0,.73],[.70,.55],[.95,.60],[.95,.66],[.08,.86]);O('#ffffff',.42,.63,.26,.05,-.24);P('#c4ccd6',[.52,.80],[.95,.72],[.95,1],[.6,1])
}

// 地方ごとの料理の板。来場者の写真4枚（2025年）で読めた名前と、丸い見取り図の番号。東北部の図の上の3つは写真の外なので番号を空ける。
const regional={
 北:['北部','Northern',34,[[-.33,-.50,.21,1],[.26,-.50,.21,5],[-.56,-.02,.21,4],[0,-.02,.19,2],[.56,-.02,.18,3],[-.38,.44,.13,6],[0,.56,.13,7],[.36,.38,.13,8]],[
  [['タイ北部ソーセージ＆青唐辛','子ディップ（サイウア＆ナムプ','リックヌム）'],['Northern Thai Sausage &','Northern Thai Green Chilli Dip']],[['チキンのココナッツカレー麺','（カオソーイ・ガイ）'],['Chicken Thai Coconut','Curry Noodle Soup']],[['リュウガン入りの北タイ風カレー','（ゲーンハンレー・ランヤイ）'],['Longan in Northern','Thai Yellow Curry']],
  [['発酵米麺のタイ風トマトスープ','（カノムジーン・ナムギャオ）'],['Rice Vermicelli with','Northern Thai Curry Sauce']],[['肉詰め唐辛子','（ウア・バクペット）'],['Grilled stuffed Chili','Spur Pepper']],[['発酵魚のココナッツディップ','（ロン・プラースム）'],['Pickled Fish','in Coconut Milk Dip']],
  [['タイ北部炒めスパイシーサラダ','（ラープクア）'],['Fried Spicy Minced Pork']],[['タイ北部チキンハーブスープ','（ゲーンケー・ガイ）'],['Khae Chicken Curry']]]],
 中:['中部','Central',34,[[-.44,-.48,.19,1],[.04,-.28,.24,4],[.50,-.42,.18,6],[-.42,.04,.24,3],[.46,.08,.24,2],[-.44,.56,.15,7],[0,.48,.24,5],[.46,.58,.17,8]],[
  [['タイ風スパイシースープ','（ゲーンランジュアン）'],['Aromatic Shrimp','Paste Soup']],[['インドセンダンと焼き','ナマズの甘辛魚醤ソー','ス和え（サダオナムプラー','ワーンプラードゥックヤーン）'],['Roasted Catfish with Neem','and Sweet Fish Sauce']],[['魚のすり身揚げ','（トートマン）'],['Fried Fish Cake']],
  [['蓮の葉に包んだハ','ーブ風味のおつまみ','（メアンカム・ブアルアン）'],['Savoury Sacred Lotus','leaf Wraps']],[['タイ風アジのディップ','（ナムプリックプラ','ートゥー）'],['Spicy Shrimp Paste','and Mackerel Fish']],[['海老入り香味野菜のスープ','（ゲーンリアン・クンソット）'],['Spicy Mixed Vegetable','Soup with Prawns']],
  [['四角豆と海老のスパ','イシーサラダ（ヤムトゥアプ','ーク・クンソット）'],['Prawn & Winged','Bean Salad']],[['チキンのグリ','ーンカレー'],['Green Chicken Curry']]]],
 南:['南部','Southern',34,[[-.38,-.42,.26,1],[.14,-.54,.20,4],[.56,-.28,.19,3],[-.58,.14,.24,6],[-.02,.04,.26,7],[.54,.30,.19,5],[-.20,.62,.25,2],[.30,.66,.16,8]],[
  [['ボラのウコン揚げ','（プラーカボック・トート・カミン）'],['Deep Fried Mullet with','Fresh Turmeric']],[['スパイシー豚そぼろ炒め','（クワクリン・ムー）'],['Southern Stir-Fried Pork','with Yellow Curry Paste']],[['タニシとバイチャプルーのス','パイシーカレー（ゲーンクア・','ホイコム・バイチャプルー）'],['Cockles and Betel Leaves Curry']],
  [['シダのスパイシーサラダ','（ヤム・パックグート）'],['Paco Fern Salad']],[['南部風魚の内臓ター','メリックカレー（ゲーンカミン・','タイプラー）'],['Fermented Fish Entrails','Turmeric Curry']],[['グネモンの葉の卵炒め','（バイリアン・パット・カイ）'],['Stir-fried Malindjo','Leaves with Egg']],
  [['サトー豆とエビの発酵エ','ビ味噌炒め（パット・サトー・','カピ・クンソット）'],['Stir-fried Stink Bean','and Prawn']],[['バナナの芯と豚バラの','酸味カレー（ゲーンソム・ヨー','ククルアイ・ムーサムチャン）'],['Banana Stem Sour Curry','with Pork Bell']]]],
 東北:['東北部','Northeastern',27,[[-.36,-.52,.20,0],[.30,-.52,.20,0],[-.58,-.02,.22,0],[0,.0,.23,1],[.58,.02,.22,7],[-.40,.46,.19,6],[.02,.64,.15,4],[.38,.48,.15,3]],[
  [['蒸し魚のジェオディップ添え'],['Steamed Fish with','Thai Spicy Sauce']],[['豚レバーのスパイシーサラダ','（タップワーン）'],['Pork Liver Spicy Salad']],[['発酵魚ディップ','（プラーデークボン）'],['Spicy Fermented','Fish Dip']],
  [['タケノコのスパイシースープ','（スップノーマイ）'],['Spicy Bamboo','Shoots Salad']],[['青パパイヤのサラダ','（ソムタム）'],['Spicy Green','Papaya Salad']],[['ナマズのイサーン風ハーブスープ','（ゲーンオムプラードゥック）'],['Catfish Herbal Soup']],
  [['焼き鳥のジェオソース添え','（ガイヤーン）'],['Grilled Chicken with','Thai Spicy Sauce']],[['アヒルのスパイシーサラダ','（ラープペット）'],['Spicy Duck Meat Salad']]]]
}
const dishes=k=>(g,W,H)=>{
 const [jp,en,big,spots,list]=regional[k],ink='#e9d9c4',back='#3a2028',f=(w,s)=>g.font=`${w} ${s}px "DIN Alternate","Barlow","Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif`
 g.fillStyle=ink;g.save();g.translate(W*.10,H*.13);g.scale(W*.165/64,W*.165/64);flower(g,64,ink,back);g.restore()
 g.fillStyle=ink;g.fillRect(W*.352,H*.12,W*.008,H*.76)
 g.textAlign='left';f(700,big*1.3);g.fillText(jp,W*.10,H*.72,W*.23);f(600,20);g.fillText(en,W*.103,H*.80,W*.225)
 const X=W*.55,Y=H*.205,q=W*.115;g.beginPath();g.arc(X,Y,q,0,7);g.fill();g.fillStyle=back;g.beginPath();g.arc(X,Y,q*.93,0,7);g.fill()
 for(const [x,y,r,n] of spots){g.fillStyle=ink;g.beginPath();g.arc(X+x*q,Y+y*q,r*q,0,7);g.fill();if(!n)continue;g.fillStyle=back;g.textAlign='center';f(600,r*q*1.45);g.fillText(String(n),X+x*q,Y+y*q+r*q*.52)}
 g.fillStyle=ink;g.textAlign='left'
 for(const [i,[a,b]] of list.entries()){const x=W*[.385,.60,.805][Math.floor(i/3)],w=W*(i>5?.155:.175);let y=H*(.43+.185*(i%3))
  f(600,14);g.fillText(String(i+1),x,y+3);f(500,8.2);for(const t of a){g.fillText(t,x+W*.024,y,w);y+=9.6}y+=3.6;f(500,8);for(const t of b){g.fillText(t,x+W*.024,y,w);y+=9.4}}
}
export const items={
 治療室:{box:[600,430],draw:therapy},断層:{box:[170,280],draw:scanner},
 大画面:{box:[760,860],draw:mural},
 端末:{box:[620,330],draw:cloud},
 輪光:{box:[256,256],draw:ring},
 皿0:{box:[270,270],draw:platter(0)},皿1:{box:[270,270],draw:platter(1)},皿2:{box:[270,270],draw:platter(2)},皿3:{box:[270,270],draw:platter(3)},
 認証:{box:[230,230],draw:badge},接触:{box:[72,84],draw:noTouch},花:{box:[64,64],draw:flower},非常口:{box:[190,74],draw:exit},
 印0:{box:[110,110],draw:icons(0)},印1:{box:[110,110],draw:icons(1)},印2:{box:[110,110],draw:icons(2)},印3:{box:[110,110],draw:icons(3)},
 施設1:{box:[190,200],draw:sheet(['バーンウィマン・','チェンマイ・スパリゾート'],['Panviman Chiang Mai','Spa Resort'],['#b9cfe0','#e8efe6','#3f7a35','#6fa04c'])},
 施設2:{box:[190,200],draw:sheet(['ワーリーラック・リゾート'],['Wareerak Resort'],['#4e7a34','#a7c46a','#2f6a2c','#b98d55'])},
 施設3:{box:[190,200],draw:sheet(['シーワーソム・','インターナショナル・','ヘルス・リゾート'],['Chiva-Som International','Health Resort'],['#4a4f9a','#e0a36c','#27304c','#7a4f3a'])},
 施設4:{box:[190,200],draw:sheet(['ChulaCov19: タイに','よって初めて考案・設計・','製造されたmRNAワクチン'],[],['#e8edf2','#f6f7f9','#c83a3a','#cfd8e0'])},
 // 広間
 魅力タイ:L(50,'มนต์เสน่ห์','ของประเทศไทย'),魅力日:L(54,'のタイの魅力'),ようこそ:mixed([44,24],['ようこそ！ 美しい国タイへ','Welcome to beautiful Thailand'],'center'),
 // 100 公衆衛生
 骨:mixed([40,40,28,19],['Bone','Health','Check Station','骨健康チェック']),携帯:mixed([38,38,38,17],['Smart','Portable','Health Kit','携帯型スマート健康診断キット']),
 百副:L(28,'100 ศักยภาพสาธารณสุขไทย'),百副日:L(28,'100のタイ公衆衛生のポテンシャル'),
 機器:L(20,'High technology medical equipment'),機器日:L(20,'高度な医療機器'),拠点:L(24,'国際医療ハブ'),
 札1:mixed([20,17],['アムラ','Indian Gooseberry (Phyllanthus emblica)']),札2:mixed([20,17],['アロエベラ','Aloe Vera']),札3:mixed([20,17],['タイハーバルボール','Thai Herbal Compress']),
 札4:mixed([20,17],['ゴツコラ','Gotu Kola (Centella asiatica)']),札5:mixed([20,17],['白いグアオークルア','Pueraria Mirifica']),
 // 1000 医療施設
 千副:L(36,'1,000 สถานบริการ','ทางการแพทย์'),千副日:L(36,'1,000の','医療施設'),
 信頼:L(30,'健康と観光','の目的地','として多くの','国々が信頼を','寄せるタイ'),信頼英:L(22,'Thailand is a trusted','health and tourism','destination for','many countries'),
 順5:mixed([24,24,12,20,20,20,24,14],['タイは、195カ国中で','第5位の優れた医療システム','',"Thailand boasts the world's",'fifth best healthcare system','among 195 countries.','━','Global Health Security (GHS) Index 2021']),
 順4:mixed([18,18,6,15,15,26,10],['タイが世界で最も訪れるべき','観光目的地として世界第4位','',"Thailand ranks fourth as the world's",'most visited tourist destination.','━','Visa Global Travel Intentions Study']),
 都市:mixed([26,26,26],['バンコクは、','アジア太平洋地域で','第1位の最高の都市'],'center'),都市英:L(17,'Bangkok is the','top-rated city','in Asia Pacific.'),都市典:mixed([14,17],['━','DestinAsian 2024']),
 東南:mixed([25,25,10,20,20,20,28,17],['タイは、東南アジア第1位','最高の医療システムを持つ国','','Thailand holds the top spot','for the best healthcare system','in Southeast Asia.','━','Global Health Security (GHS) Index 2021']),
 保養:mixed([25,25,25,8,20,20,20,22,15],['タイは、健康増進施設','(ウェルネスリトリート)部門で','世界第1位','',"Thailand is renowned as the world's",'premier wellness retreat destination','(Wellness Retreats)','━','traveldailynews 2022']),
 退職:mixed([18,18,6,15,15,22,11],['タイは、世界第12位の','定年退職後に住むのに最適な国','','Thailand is a popular retirement','destination, ranking twelfth worldwide.','━','International living 2024']),
 球1:mixed([24,8,18,18,14,13],['タイは、世界第1位最も訪れるべき国','',"Thailand is the world's top destination",'for international visitors.','━','CEOWORLD 2024'],'center'),
 感染:mixed([20,20,5,15,15,15,18,10],['タイが新型コロナの状況に最も','よく対応し回復した国として世界第1位','','Thailand has ranked number one','in the world in recovering and','managing the COVID-19 situation.','━','Global COVID-19 Index (GCI)'],'center'),
 球2:mixed([22,8,17,17,14,12],['タイは、健康関連活動部門で世界第2位','','Thailand ranks second globally','for health and wellness tourism.','━','traveldailynews 2022'],'center'),
 球6:mixed([20,8,16,16,14,13],['タイは、第6位の観光に訪れるべき国','','Thailand ranks sixth among',"the world's best travel destinations.",'━','The Telegraph 2024'],'center'),
 球木:mixed([17,17,17,17,8,13,13,13,13],['タイには、プラネットリー・インターナショナルの','基準を満たした医療機関が1施設あります。この基準は、','単に身体を治療するだけでなく、心をも強く健康に保つという','人間中心のケアを重視しています。','','Thailand has 1 hospital certified','with the Planetree International standard,','which emphasizes comprehensive care that supports not only','physical health but also emotional well-being.'],'center'),
 球規:mixed([40,8,15,15,15],['ISO 9001:2000','','Thailand has 37 hospitals certified with ISO 9001:2000,','demonstrating their adherence to international standards','in quality medical service management.'],'center'),
 箇所院:mixed([30,24],['箇所','Hospitals']),箇所宿:mixed([30,24],['箇所','Accommodations']),
 目的:mixed([38,8,30,30],['健康な目的地','','Thailand: A Healthy Destination','for a Sustainable Future']),
 目的日:L(18,'タイは、国際的な品質、','安全性、サービス基準を','満たす病院、医療機関、','美容サービス施設、ホテル、','宿泊施設を数多く擁して','おり、世界中のメディカル','ツーリズム客から高く','評価されています。'),
 目的英:L(16,'Thailand is well-equipped','with hospitals, health and beauty','service centers, and internationally','certified hotels and accommodations.','These facilities meet high standards','of quality, safety, and service,','making Thailand a popular choice','for medical tourists worldwide.'),
 病院:mixed([18,18,18,18,8,14,14,14,14],['タイには、Healthcare Accreditation (HA)','認証を取得した医療機関が1,491施設あります。','HA認証は、医療サービスの質を国際基準に沿って','継続的に向上させることを目指す認証です。','','Thailand has 1,491 hospitals certified by HA','(Healthcare Accreditation), demonstrating their','ongoing commitment to providing high-quality','medical services that meet international standards.']),
 宿泊:L(18,'タイには、SHA','(Amazing Thailand Safety & Health Administration)','の認証を受けた7,328の宿泊施設があり'),
 国際:L(17,'タイには、','GHA (Global Healthcare Accreditation)','認証を取得した医療機関が20施設あります。'),
 遺産:mixed([54,34,34,8,20,20],['นวดไทย มรดกโลก','ヌアット・タイ：無形文化遺産','最も健康的なセルフケア','','NUAD THAI : Intangible Cultural World Heritage by UNESCO','The healthiest self care solution'],'center'),
 // 10000 料理
 万副:L(44,'10,000 เมนูอาหารเพื่อสุขภาพ'),万副日:L(30,'10,000 のヘルシー','フードメニュー'),食生活:mixed([30,30,6,20,20,28],['タイ式の食生活、','ハーブで健康に','','Eat in the Thai way,','Eat Well with Herbs:','━']),遊び方:L(26,'遊び方'),
 味:mixed([34,18],['世界的に有名なタイの味を探検しましょう','Explore world-renowned Thai flavors.']),
 置いて:mixed([24,24,22,22],['他のメニューもあるから、','もう一度おいてみて。',"There's still more",'Lift and place it again'],'center'),
 食卓:L(58,'タイの','食卓の魅力'),食卓英:L(30,'Enchantments of Thai food'),
 食卓文:L(17,'タイ料理の魅力は、各料理の美味しさだけでなく、異なる味わいの料理を','一つの食卓に並べる「タイの食卓」にあります。これにより、食事の多様性が','促進され、美味しさがさらに高められます。また、タイの家族式の食事方法として、','皆が一緒に食事を楽しみながら、バランスの取れた栄養を摂取できます。','各地方には、地元の食材やハーブを独自の方法で扱う調理法があり、','4つの地方それぞれに特徴的な味わいの食卓が生まれています。'),
 食卓文英:L(15,'The charm of Thai food lies not just in the delicious taste of each dish,','but in its presentation as a “Thai Culinary Selection” combining various types','and flavors of food, offering a diverse array of tastes and textures that elevate','the dining experience, also fostering a Thai family-style meal where everyone','can enjoy a meal together and receive balanced nutrition. Each region has','its own method of using local herbs, creating unique food sets representative','of all four regions.'),
 北:{box:[480,460],draw:dishes('北')},中:{box:[480,460],draw:dishes('中')},南:{box:[480,460],draw:dishes('南')},東北:{box:[480,460],draw:dishes('東北')},
 北文:mixed([20,20,5,13,13],['地元のハーブが生み出す独特の','甘い香りと味','','Not spicy but uniquely sweet, featuring','various local herbs.']),中文:mixed([20,20,5,13,13],['様々な味が調和し、','繊細でバランスの取れた味わい','','A blend of diverse flavors,','offering a well-rounded and exquisite taste.']),
 南文:mixed([20,20,5,13,13],['スパイシーで独特の香りを持つ、','個性的な味わい','','Uses spices to create dishes with a distinctive','spicy taste and pungent aroma.']),東北文:mixed([20,20,5,13,13],['ハーブが効いた刺激的な味わいが、','どの料理も美味しく引き立てる','','Spicy, with local herbs that enhance','the flavor of every dish.']),
 触るな:{box:[72,84],draw:(g,W,H)=>{noTouch(g,W,H,'さわるな','Do not Touch')}},
 // 未来食品と厨房
 未来:L(44,'未来食品'),未1:mixed([28,16],['代替タンパク質','ALTERNATIVE PROTEIN']),未2:mixed([28,28,16,16],['機能性食品 &','機能性成分','FUNCTIONAL FOOD &','FUNCTIONAL INGREDIENT']),
 未3:mixed([28,28,16],['医療食品 &','個別化食品','MEDICAL FOOD & PERSONALISED FOOD']),未4:mixed([28,28,16],['オーガニック食品 &','ホールフード','ORGANIC & WHOLE FOODS']),
 献立:mixed([42,26],['ソムタム','SOM TAM']),献立左:L(22,'健康への利点を兼ね備え、','世界中の人々に愛されている'),
 // 体験の小室
 元素:mixed([30,26,26],['命の四大元素と共に','Good Health, Thai Style','with the Elements of Life']),
 部1:mixed([26,14],['首・肩・背中','Neck / Shoulder / Back']),部2:mixed([26,14],['手／腕','Hands / Arms']),部3:mixed([26,14],['脚／足','Legs / Feet']),
 具1:mixed([19,13],['フックタイプ背中マッサージ棒','Hook Back Massager']),具2:mixed([19,13],['T字型背中マッサージ棒','T-Shape Back Massager']),具3:mixed([19,13],['マッサージローラー','Roller Massager']),
 具4:mixed([19,13],['六角形型手のひらマッサージ棒','Hexagonal Palm Massager']),具5:mixed([19,13],['ツボ型手のひらマッサージ棒','Button Palm Massager']),具6:mixed([19,13],['指圧棒','Acupressure Stick']),具7:mixed([22,14],['神経ストレッチスタンド','Stretching Stand']),
 // 物販と飲食
 十万:L(30,'100,000','ผลิตภัณฑ์สร้างภูมิคุ้มกัน'),十万日:L(32,'100,000の','免疫力強化製品'),
 百万:L(28,'1,000,000','รอยยิ้มแห่งความประทับใจ'),百万日:L(30,'1,000,000の感動の笑顔'),会計:L(34,'お会計'),
 品1:mixed([22,20,24],['パッタイ','Pad Thai','1,490 円 | Yen']),品2:mixed([22,20,20,24],['鶏のマッサマンカレー','Massaman Curry','with Chicken','1,390 円 | Yen']),品3:mixed([22,20,24],['ソムタム','Som Tam Thai','1,190 円 | Yen']),品4:mixed([22,20,20,24],['タイ風焼き鳥ともち米','Grilled Chicken','& Sticky Rice','1,590 円 | Yen'])
}
