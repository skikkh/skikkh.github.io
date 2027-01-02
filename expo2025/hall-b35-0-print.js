// B35-0 まねき食品　印刷面。読めた文字だけを組み、読めない所は行の位置と濃淡だけを残す。
// 三文字は竣工写真の暖簾の輪郭を折れ線にした。人物の絵と写真は複製しない。
const glyph={"ま":[[36,-45,34,-46,28,-49,23,-49,16,-48,10,-44,8,-44,6,-46,5,-46,-7,-43,-12,-42,-34,-41,-41,-43,-43,-41,-47,-36,-48,-34,-48,-33,-46,-30,-37,-24,-29,-22,-25,-22,-8,-24,2,-26,3,-25,3,-23,1,-21,-9,-19,-34,-18,-42,-18,-48,-13,-50,-9,-49,-6,-46,-2,-41,1,-35,3,-13,2,4,-1,6,0,7,5,7,7,6,8,-19,8,-29,9,-37,12,-45,16,-47,18,-49,21,-50,24,-50,26,-49,28,-46,33,-45,39,-42,43,-37,46,-30,48,-24,49,-14,49,-2,48,10,44,19,39,26,33,28,34,33,38,39,40,43,39,47,37,48,35,48,31,48,28,46,25,41,20,33,15,31,13,30,-3,30,-7,31,-8,40,-11,44,-13,48,-16,50,-20,50,-23,49,-26,41,-34,38,-43],[-34,29,-33,28,-32,27,-21,24,-10,25,-5,25,-3,26,-4,27,-6,28,-14,30,-28,31,-32,30],[33,-34,35,-32,35,-30,32,-27,27,-26,26,-27,26,-31,27,-33,30,-35]],"ね":[[-24,-49,-29,-45,-31,-41,-31,-39,-27,-35,-27,-31,-30,-29,-34,-27,-36,-27,-41,-29,-45,-24,-47,-19,-47,-16,-45,-12,-41,-9,-36,-7,-35,-6,-40,1,-44,8,-47,18,-48,24,-48,28,-47,31,-43,35,-39,37,-35,36,-32,35,-31,33,-30,33,-29,34,-29,38,-27,44,-25,46,-21,48,-17,47,-12,45,-8,40,-8,36,-7,35,2,45,8,49,13,50,18,50,23,49,27,48,32,44,35,41,39,35,40,31,46,26,48,24,48,21,48,17,47,14,42,6,41,-18,43,-27,42,-31,41,-35,38,-39,35,-42,32,-44,27,-46,22,-47,16,-46,10,-44,4,-39,-3,-34,-4,-34,-6,-35,-9,-43,-13,-47,-19,-50,-22,-50],[17,20,18,22,18,24,17,27,13,29,9,30,6,29,4,26,4,25,5,23,7,21,9,20,11,19,15,19],[-29,1,-28,2,-29,13,-35,23,-37,25,-38,25,-39,24,-39,21,-38,16,-33,7,-31,3],[15,-26,17,-24,18,-20,19,-14,18,-2,18,-1,8,-1,4,0,-1,3,-4,6,-7,11,-8,11,-9,10,-8,-4,-7,-7,0,-16,7,-23,12,-26,14,-27]],"き":[[26,-48,21,-50,17,-50,12,-49,7,-46,4,-43,1,-37,1,-36,-5,-37,-24,-45,-31,-49,-32,-49,-38,-46,-44,-42,-46,-40,-46,-37,-44,-32,-41,-29,-37,-27,-18,-19,-2,-15,6,-13,7,-12,9,-8,9,-7,8,-6,1,-8,-19,-13,-34,-19,-36,-20,-44,-16,-46,-13,-46,-10,-45,-6,-43,-3,-41,-1,-36,3,-18,8,-2,12,14,14,16,15,16,18,16,22,15,24,13,26,10,27,6,28,-1,25,-12,19,-24,14,-28,13,-34,12,-41,14,-42,16,-44,20,-45,25,-44,28,-42,35,-40,39,-36,42,-34,44,-29,47,-24,49,-14,50,-11,49,-6,48,-5,46,-4,44,-5,39,-8,32,-10,30,-13,30,-20,28,-29,25,-31,22,-32,20,-32,19,-30,18,-24,18,-21,18,-11,23,-3,30,9,44,14,47,20,47,25,46,32,42,35,38,38,33,39,29,40,19,38,11,42,8,45,4,46,2,46,-1,45,-4,42,-9,41,-9,36,-7,34,-7,32,-8,31,-12,32,-14,37,-15,42,-18,45,-21,46,-23,46,-27,45,-30,39,-35,30,-33,28,-33,26,-34,26,-35,27,-38,32,-41,32,-43]]}
const sans='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif',mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif',round='"Hiragino Maru Gothic ProN","Futura","Noto Sans JP",sans-serif'
const TAU=Math.PI*2
export function text(c,s,x,y,size,k,{w=0,align='center',weight=700,font=sans}={}){
 c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=k
 if(w)c.fillText(s,x,y,w);else c.fillText(s,x,y)
}
const rect=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const disc=(c,x,y,r,k,q=r)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,r,q,0,0,TAU);c.fill()}
const poly=(c,p,k)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],p[i+1]);c.closePath();c.fill()}
const line=(c,p,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.beginPath();for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],p[i+1]);c.stroke()}
const curve=(c,p,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length-2;i+=2)c.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);c.lineTo(p.at(-2),p.at(-1));c.stroke()}
const noise=n=>{let s=n;return ()=>(s=(s*16807)%2147483647)/2147483647}
// 判読できない行。字数と行間だけを残す。
const unread=(c,x,y,w,n,gap,k,h=3)=>{/* 読めない行。文字に見せかけないため描かない（未確認） */}
export function sign(c,ch,x,y,s,k){
 c.save();c.translate(x,y);c.scale(s/100,s/100);c.fillStyle=k;c.inkShapes=1;c.beginPath();trace(c,ch);c.fill('evenodd');c.inkShapes=0;c.restore()
}
function trace(c,ch){for(const p of glyph[ch]){for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],p[i+1]);c.closePath()}}
export const noren=(c,w,h)=>{
 rect(c,0,0,w,h,'#e9e1d9')
 for(const x of [w*.336,w*.668])rect(c,x-1,h*.05,2,h,'#b9aea4')
 ;[['ま',.176],['ね',.5],['き',.823]].forEach(([k,x])=>sign(c,k,w*x,h*.605,w*.293,'#191b1c'))
}
export const mark=ch=>(c,w,h)=>{c.clearRect(0,0,w,h);sign(c,ch,w/2,h/2,w*.9,'#54413f')}
// 立方体の三面。上に「ま」、左に「き」、右に「ね」を面の傾きへ合わせる。
export const cube=(c,w,h)=>{
 c.clearRect(0,0,w,h);const W=w/2,q=h/4,ink='#33302b',e=.955
 const side=(o,a,b,ch)=>{
  c.save();c.transform(a[0],a[1],b[0],b[1],o[0],o[1])
  c.fillStyle=ink;c.inkShapes=1;c.beginPath();c.rect(-e/2,-e/2,e,e);c.scale(.008,.008);trace(c,ch);c.fill('evenodd');c.inkShapes=0;c.restore()
 }
 side([W,q],[W,q],[-W,q],'ま');side([W/2,q*2.5],[W,q],[0,q*2],'き');side([W*1.5,q*2.5],[W,-q],[0,q*2],'ね')
}
export const words=['Obrigado','Спасибо','Danke','Tack','Dank u','Děkuji','Kiitos','Takk','Go raibh|maith|agat','Tak','Ačiū','Grazzi','Obrigada','Dziękuję','Salamat','謝謝','Merci','Thank you','ありがとう']
export const word=s=>(c,w,h)=>{
 rect(c,0,0,w,h,'#c9a873');const r=noise(31+(s||'').length*7);for(let i=0;i<16;i++)rect(c,r()*w,0,1+r()*2,h,i%2?'#bf9c66':'#d1b180')
 if(s){const l=s.split('|');l.forEach((t,i)=>text(c,t,w/2,h/2+(i-(l.length-1)/2)*h*.17,h*(l.length>1?.155:.19),'#2b241c',{w:w*.84,weight:600,font:round}))}
 else unread(c,w*.26,h*.42,w*.48,3,h*.1,'#4b3f30',h*.045)
}
// 上の帯に映る竹林。来場記の静かな場面を、影絵の竹と空だけで作る。
export const grove=n=>(c,w,h)=>{
 const r=noise(n),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a8fd8');g.addColorStop(.6,'#79b2e6');g.addColorStop(1,'#58a3de');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<w/16;i++){c.globalAlpha=.05+.06*r();disc(c,r()*w,r()*h*.8,30+r()*80,'#dbe8f6',5+r()*14)}c.globalAlpha=1
 const leaf=(x,y,a,l,k)=>{const u=Math.cos(a),v=Math.sin(a);poly(c,[x,y,x+u*l*.45-v*l*.075,y+v*l*.45+u*l*.075,x+u*l,y+v*l,x+u*l*.45+v*l*.075,y+v*l*.45-u*l*.075],k)}
 for(let i=0;i<w/26;i++){
  const x=r()*w,far=r(),k=far>.55?'#3e6d94':far>.25?'#2f5273':'#274058',height=h*(.35+.6*r())
  line(c,[x,h,x+(r()-.5)*9,h-height],k,far>.55?.8:1.5)
  for(let j=0;j<11;j++){const y=h-height*(.28+.72*r()),d=r()>.5?1:-1,l=10+20*r(),bx=x+d*l,by=y-l*.24;line(c,[x,y,bx,by],k,.7);for(let m=0;m<6;m++)leaf(x+(bx-x)*(.35+m*.13),y+(by-y)*(.35+m*.13),(d>0?0:Math.PI)+d*(.35+.75*r()),9+9*r(),k)}
 }
 for(let i=0;i<w/210;i++){const x=(i+.2+.6*r())*210;line(c,[x,h,x+7,0],'#84aebf',3.4);for(let y=14;y<h;y+=31)line(c,[x+7*(1-y/h)-2,y,x+7*(1-y/h)+2,y],'#5f8ba0',1)}
}
export const pickup=(c,w,h)=>{c.clearRect(0,0,w,h);text(c,'商品お渡し口',4,h/2,h*.72,'#26231d',{align:'left',w:w*.47});text(c,'PICK UP HERE',w-4,h/2,h*.72,'#26231d',{align:'right',w:w*.47})}
export const tray=(c,w,h)=>{c.clearRect(0,0,w,h);text(c,'TRAY RETURN',w/2,h/2,h*.74,'#26231d',{w:w*.96})}
// 会計側の文字は二語の幅まで。文言は読めない。
export const unreadSign=(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<3;i++)rect(c,4+i*h*.86,h*.16,h*.7,h*.68,'#2d2a23');for(let i=0;i<7;i++)rect(c,w*.42+i*h*.6,h*.2,h*.42,h*.6,'#2d2a23')}
export const exit=(c,w,h)=>{
 rect(c,0,0,w,h,'#eef7f1');rect(c,w*.04,h*.08,w*.92,h*.84,'#1a9a63');const k='#f2faf5';rect(c,w*.62,h*.18,w*.24,h*.66,k);rect(c,w*.68,h*.26,w*.12,h*.58,'#1a9a63')
 disc(c,w*.40,h*.28,h*.085,k);line(c,[w*.38,h*.42,w*.35,h*.58],k,h*.12);line(c,[w*.35,h*.58,w*.44,h*.68,w*.42,h*.84],k,h*.075);line(c,[w*.35,h*.58,w*.29,h*.7,w*.19,h*.72],k,h*.075);line(c,[w*.25,h*.5,w*.37,h*.41,w*.49,h*.5],k,h*.06)
}
export const goodbye=(c,w,h)=>{rect(c,0,0,w,h,'#c9ab84');text(c,'お帰り口',w/2,h*.32,h*.36,'#33271c',{w:w*.86});text(c,'EXIT',w/2,h*.72,h*.34,'#33271c',{w:w*.5,weight:500})}
// 柱の案内板。読めた見出しと営業時間だけを文字にし、注意書きは行だけにする。
export const guide=(c,w,h)=>{
 const ink='#4b413c',red='#b3363a';rect(c,0,0,w,h,'#b9a89f')
 text(c,'入口',w*.47,h*.175,h*.062,ink,{weight:400});text(c,'entrance',w*.47,h*.265,h*.058,ink,{weight:400,w:w*.5});rect(c,w*.11,h*.322,w*.87,2,ink)
 ;['レストラン 10:00〜21:00','物販 9:00〜22:00','お弁当の販売は10:00〜'].forEach((t,i)=>text(c,t,w*.08,h*(.392+.044*i),h*.028,ink,{align:'left',weight:400,w:w*.8}))
 const ban=(x,y,n)=>{
  const r=w*.072;if(n===0||n===4){rect(c,x-r*.5,y-r*.1,r*.7,r*.5,ink);rect(c,x+r*.1,y-r*.75,r*.45,r*.8,ink)}
  if(n===1){rect(c,x-r*.4,y-r*.1,r*.8,r*.28,ink);rect(c,x-r*.4,y,r*.13,r*.55,ink);rect(c,x+r*.27,y,r*.13,r*.55,ink);rect(c,x-r*.6,y-r*.42,r*.36,r*.36,ink)}
  if(n===2)poly(c,[x,y-r*.6,x+r*.32,y+r*.05,x+r*.2,y+r*.45,x-r*.2,y+r*.45,x-r*.32,y+r*.05],ink)
  if(n===3)rect(c,x-r*.6,y+r*.1,r*1.1,r*.18,ink)
  c.strokeStyle=red;c.lineWidth=r*.2;c.beginPath();c.ellipse(x,y,r,r,0,0,TAU);c.stroke();line(c,[x-r*.7,y-r*.7,x+r*.7,y+r*.7],red,r*.2)
  unread(c,x-r*1.15,y+r*1.45,r*2.3,2,5,ink,2);unread(c,x-r*1.15,y+r*2.5,r*2.1,3,5,'#7d7069',1.4)
 }
 ;[.25,.46,.67].forEach((x,i)=>ban(w*x,h*.58,i));[.35,.57].forEach((x,i)=>ban(w*x,h*.81,3+i))
}
// 料理。器・飯・具だけを上から見た形で描く。
function bowl(c,x,y,r,kind,seed){
 const q=noise(seed+11);disc(c,x,y,r,kind%2?'#7c1a1c':'#1c1718');disc(c,x,y,r*.88,kind%3===2?'#caa15a':'#5b2f1b')
 for(let i=0;i<26;i++){const a=q()*TAU,d=q()*r*.68;c.save();c.translate(x+d*Math.cos(a),y+d*Math.sin(a));c.rotate(q()*3);disc(c,0,0,r*(.12+.12*q()),['#6d3a22','#8b4d2c','#a7653a','#d9b36c'][(i+kind)%4],r*.07);c.restore()}
 if(kind%3!==1){disc(c,x-r*.25,y+r*.18,r*.27,'#f7efe2');disc(c,x-r*.25,y+r*.18,r*.12,'#efa52c')}
 for(let i=0;i<5;i++)disc(c,x+r*(.18+.1*q()),y-r*(.2+.2*q()),r*.12,'#3f8a37',r*.06)
}
// 右の柱の縦長の品書き。画布の空きに合わせて横倒しに描く。文字は読めないので行だけ。
export const pillar=(c,w,h)=>{
 c.save();c.translate(0,h);c.rotate(-Math.PI/2);rect(c,0,0,h,w,'#1b1d24')
 for(let j=0;j<6;j++)for(let i=0;i<2;i++){const x=h*(.27+.46*i),y=w*(.075+.158*j);bowl(c,x,y,h*.165,i+j*2+1,i*7+j);unread(c,x-h*.18,y+h*.21,h*.36,2,5,'#c9cbd0',2)}
 rect(c,h*.03,w*.485,h*.94,2,'#8d9097');c.restore()
}
function lunch(c,x,y,w,h,kind){
 const q=noise(kind*37+5);rect(c,x,y,w,h,['#d9b377','#262022','#a8282b','#e2c695'][kind%4]);const n=kind%3+2,m=2,g=3,a=(w-g*(n+1))/n,b=(h-g*(m+1))/m
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const X=x+g+i*(a+g),Y=y+g+j*(b+g),t=(i*3+j+kind)%5;rect(c,X,Y,a,b,t===0?'#f6f1e6':'#e9d9b8');if(t===0){for(let k=0;k<14;k++)rect(c,X+q()*a*.94,Y+q()*b*.94,2,1,'#5c4a38');disc(c,X+a/2,Y+b/2,Math.min(a,b)*.13,'#c8332d')}else for(let k=0;k<7;k++)disc(c,X+a*(.15+.7*q()),Y+b*(.18+.64*q()),a*.14,['#d8622c','#8a4c26','#e8b43a','#4f8b3a','#c9413c','#f3e3c0'][Math.floor(q()*6)],b*.17)}
}
export const lunchTop=n=>(c,w,h)=>lunch(c,0,0,w,h,n)
const castle=(c,x,y,s,k,roof)=>{for(let i=0;i<4;i++){const w=s*(1-.2*i),Y=y-s*.27*i;rect(c,x-w*.36,Y-s*.15,w*.72,s*.15,k);poly(c,[x-w*.56,Y-s*.13,x-w*.3,Y-s*.27,x+w*.3,Y-s*.27,x+w*.56,Y-s*.13],roof)}}
const price=(c,s,x,y,size,k='#1e1a18')=>text(c,s,x,y,size,k,{align:'left',weight:800})
const no=(c,n,x,y,r,k,b)=>{c.strokeStyle=k;c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();text(c,String(n),x,y+1,r*1.4,k)}
// 持ち帰りの壁の光る品書き。番号・価格は読めた物だけ。
export const lamps={
 best:(c,w,h)=>{rect(c,0,0,w,h,'#17151a');lunch(c,w*.10,h*.06,w*.52,h*.28,1);lunch(c,w*.08,h*.5,w*.5,h*.3,5);rect(c,w*.74,h*.05,w*.18,h*.62,'#d9d5cd');Array.from('至高の味').forEach((s,i)=>text(c,s,w*.83,h*(.14+.13*i),h*.115,'#1b181a',{font:mincho}));price(c,'2,160円',w*.38,h*.385,h*.075,'#f7f3ea');no(c,1,w*.07,h*.36,h*.03,'#f7f3ea');no(c,2,w*.06,h*.83,h*.03,'#f7f3ea');text(c,'神戸牛すき焼き×焼肉',w*.06,h*.875,h*.06,'#f7f3ea',{align:'left',w:w*.5});text(c,'あいのせ重',w*.06,h*.94,h*.055,'#f7f3ea',{align:'left'});price(c,'1,998円',w*.62,h*.86,h*.075,'#f7f3ea')},
 castleA:(c,w,h)=>{disc(c,w/2,h/2,w/2,'#6fc0c4');disc(c,w*.5,h*.3,w*.42,'#f3efe0',h*.09);castle(c,w*.6,h*.66,w*.42,'#f7e9c4','#e0912f');for(let i=0;i<7;i++)poly(c,[w*(.12+.12*i),h*.86,w*(.18+.12*i),h*.76,w*(.24+.12*i),h*.88],i%2?'#2f3a52':'#e39a35')},
 crane:(c,w,h)=>{disc(c,w/2,h/2,w/2,'#3f7fae');castle(c,w*.26,h*.86,w*.3,'#b8d2b0','#94b89a');for(const [x,y,s] of [[.42,.38,1],[.68,.76,.75]]){poly(c,[w*(x-.24*s),h*(y+.12*s),w*(x-.04*s),h*(y-.04*s),w*(x+.12*s),h*(y-.26*s),w*(x+.1*s),h*(y+.02*s),w*(x+.22*s),h*(y+.03*s),w*x,h*(y+.12*s)],'#f5f7f4');line(c,[w*(x-.22*s),h*(y+.11*s),w*(x-.34*s),h*(y+.09*s)],'#23303c',2)}},
 pair:(c,w,h)=>{rect(c,0,0,w,h,'#f4ece4');for(let i=0;i<9;i++)line(c,[w*.03,h*(.04+.02*i),w*.3,h*(.04+.02*i)],'#e2a0a0',1);rect(c,w*.44,h*.02,w*.52,h*.2,'#c9372f');lunch(c,w*.28,h*.12,w*.5,h*.26,4);disc(c,w*.3,h*.72,w*.24,'#d9b377',h*.17);disc(c,w*.3,h*.7,w*.2,'#7a5130',h*.135);disc(c,w*.55,h*.68,w*.18,'#e0b9bb',h*.13);no(c,3,w*.06,h*.24,h*.035,'#1e1a18');text(c,'関西シウマイ弁当',w*.04,h*.335,h*.055,'#1e1a18',{align:'left'});price(c,'1,200円',w*.1,h*.4,h*.07);no(c,4,w*.65,h*.7,h*.035,'#1e1a18');text(c,'おかめ弁当',w*.64,h*.77,h*.055,'#1e1a18',{align:'left'});price(c,'1,200円',w*.68,h*.85,h*.07)},
 makunouchi:(c,w,h)=>{rect(c,0,0,w,h,'#f1f0ee');poly(c,[w*.16,h*.34,w*.5,h*.12,w*.84,h*.34,w*.68,h*.62,w*.32,h*.62],'#dcdad4');text(c,'幕の内',w*.5,h*.3,h*.15,'#5c5a4c',{font:mincho});text(c,'御辨當',w*.5,h*.46,h*.13,'#5c5a4c',{font:mincho});rect(c,w*.18,h*.84,w*.64,h*.09,'#d5d3cc')},
 title:(c,w,h)=>{disc(c,w/2,h/2,w/2,'#cdb7ae');castle(c,w*.3,h*.86,w*.62,'#d9c7bf','#9a6f70');castle(c,w*.78,h*.92,w*.5,'#d9c7bf','#a57b7a');rect(c,w*.4,h*.05,w*.23,h*.86,'#e5dbd3');c.strokeStyle='#6d3f42';c.lineWidth=3;c.strokeRect(w*.4,h*.05,w*.23,h*.86);Array.from('料理御辨當').forEach((s,i)=>text(c,s,w*.515,h*(.145+.168*i),h*.155,'#5b3136',{font:mincho,weight:800}))},
 rail:(c,w,h)=>{rect(c,0,0,w,h,'#aab09a');disc(c,w*.6,h*.36,w*.34,'#c9ccba',h*.2);poly(c,[w*.2,h*.86,w*.24,h*.42,w*.36,h*.32,w*.5,h*.42,w*.54,h*.86],'#56604f');disc(c,w*.37,h*.52,w*.115,'#3f473c');rect(c,w*.33,h*.2,w*.08,h*.14,'#4a5346');rect(c,w*.1,h*.8,w*.8,h*.03,'#6b7263');rect(c,w*.2,h*.91,w*.6,h*.035,'#87907c')},
 garden:(c,w,h)=>{disc(c,w/2,h/2,w/2,'#e6dcb0');disc(c,w*.5,h*.72,w*.4,'#cfd1a0',h*.08);castle(c,w*.62,h*.52,w*.36,'#f1e7cc','#9c9a74');for(let i=0;i<8;i++)disc(c,w*(.2+.09*i),h*(.56+.03*(i%3)),w*.08,'#97a36d',h*.045)},
 list:(c,w,h)=>{rect(c,0,0,w,h,'#f3ede1');lunch(c,w*.26,h*.04,w*.32,h*.24,8);disc(c,w*.76,h*.15,w*.16,'#a9743c',h*.11);bowl(c,w*.76,h*.14,w*.115,1,4);lunch(c,w*.12,h*.38,w*.4,h*.24,10);lunch(c,w*.66,h*.4,w*.26,h*.17,3);lunch(c,w*.54,h*.76,w*.4,h*.2,6);rect(c,0,h*.77,w*.52,h*.23,'#5fae4d');disc(c,w*.13,h*.87,w*.075,'#e9f5e2')
  for(const [n,x,y,p] of [[5,.05,.24,'2,700円'],[6,.58,.22,'1,188円'],[7,.05,.63,'1,620円'],[8,.6,.58,'993円'],[9,.24,.82,'2,322円']]){no(c,n,w*x,h*y,h*.026,'#1e1a18');price(c,p,w*(x+.05),h*(y+.075),h*.058)}
  text(c,'牛焼肉わっぱ弁当',w*.64,h*.235,h*.042,'#1e1a18',{align:'left',w:w*.34});text(c,'アニバーサリー幕の内',w*.1,h*.64,h*.042,'#1e1a18',{align:'left',w:w*.42});text(c,'関西まるごと うまいもんめぐり',w*.1,h*.255,h*.042,'#1e1a18',{align:'left',w:w*.44});text(c,'おにぎり手箱 小富士',w*.65,h*.595,h*.042,'#1e1a18',{align:'left',w:w*.33});text(c,'竹籠ベジタリアン弁当 竹あかり',w*.28,h*.833,h*.036,'#1e1a18',{align:'left',w:w*.24})}
}
lamps.night=(c,w,h)=>{rect(c,0,0,w,h,'#1b1a20');castle(c,w*.66,h*.62,w*.5,'#4b4a50','#77757a');for(let i=0;i<12;i++)disc(c,w*(.1+.08*i),h*(.8+.04*(i%3)),w*.09,'#33323a',h*.05)}
// 内壁の縦長の表示板。料理の並びと館名。読めない品名・価格は行だけ。
export const monitor=(c,w,h)=>{
 rect(c,0,0,w,h,'#1c2233');const g=c.createLinearGradient(0,0,0,h*.32);g.addColorStop(0,'#e4e6ea');g.addColorStop(1,'#59627c');c.fillStyle=g;c.fillRect(0,0,w,h*.31);bowl(c,w*.6,h*.16,w*.27,3,8);unread(c,w*.08,h*.06,w*.2,6,h*.03,'#30384a',3)
 for(let j=0;j<4;j++)for(let i=0;i<2;i++){const x=w*(.03+.485*i),y=h*(.32+.143*j),W=w*.455,H=h*.135;c.strokeStyle='#a9cf3a';c.lineWidth=3;c.strokeRect(x,y,W,H);if(j===3&&i){rect(c,x,y,W,H,'#eef3dc');unread(c,x+8,y+12,W-20,4,h*.024,'#d0632f',4);continue}rect(c,x+2,y+2,W-4,H-4,'#222b42');bowl(c,x+W*.36,y+H*.36,W*.25,j*2+i,j*7+i);bowl(c,x+W*.72,y+H*.44,W*.19,i+j,j+i*5);unread(c,x+8,y+H*.72,W*.55,2,h*.017,'#d8dce6',3);for(let m=0;m<3;m++)disc(c,x+W*(.7+.09*m),y+H*.86,W*.032,'#efb52c')}
 rect(c,0,h*.9,w,h*.045,'#dfeac0');rect(c,0,h*.945,w,h*.055,'#15181d');text(c,'MANEKI FUTURE STUDIO JAPAN',w/2,h*.973,h*.031,'#f3f4ef',{w:w*.94,font:mincho})
}
export const sake=(c,w,h)=>{
 rect(c,0,0,w,h,'#cfcfd6');rect(c,0,h*.69,w,h*.31,'#efeae6')
 for(const [x,k,a] of [[.27,'#a63a35','#3a4d6e'],[.71,'#c9b07c','#2f4a6b']]){poly(c,[w*(x-.055),h*.03,w*(x+.055),h*.03,w*(x+.05),h*.17,w*(x+.13),h*.36,w*(x+.145),h*.66,w*(x-.145),h*.66,w*(x-.13),h*.36,w*(x-.05),h*.17],'#6f9f31');rect(c,w*(x-.06),h*.02,w*.12,h*.145,'#c99a3e');rect(c,w*(x-.14),h*.46,w*.28,h*.17,k);poly(c,[w*(x-.1),h*.63,w*(x+.04),h*.5,w*(x+.14),h*.63],a);rect(c,w*(x-.055),h*.185,w*.11,h*.055,'#23252b')}
 Array.from('雅風').forEach((s,i)=>text(c,s,w*.48,h*(.1+.115*i),h*.115,'#1b1b1d',{font:mincho,weight:800}));text(c,'GAFU',w*.475,h*.31,h*.045,'#6b3f86',{font:mincho,w:w*.17})
 for(const [x,k,a,p,n] of [[.06,'#c2413d','Red Fuji「雅風」(300ml)','1,800円 (税込1,980円)','¥1,980 tax-in'],[.5,'#5fa3c4','Great Wave「雅風」(300ml)','1,500円 (税込1,650円)','¥1,650 tax-in']]){rect(c,w*x,h*.72,w*.013,h*.25,k);const o={align:'left',w:w*.4};text(c,'日本酒',w*(x+.03),h*.742,h*.034,'#232323',o);text(c,a,w*(x+.03),h*.777,h*.024,'#232323',{...o,weight:600});text(c,p,w*(x+.05),h*.818,h*.032,'#232323',o);text(c,'Japanese Sake',w*(x+.03),h*.872,h*.033,'#232323',o);text(c,n,w*(x+.06),h*.95,h*.033,'#232323',o)}
}
export const armour=(c,w,h)=>{
 rect(c,0,0,w,h,'#15130f');const gold='#c9a34a';text(c,'LIMITED SALE',w*.1,h*.09,h*.05,gold,{font:mincho,w:w*.16,weight:500});text(c,'BOTTLE ARMOR',w*.44,h*.1,h*.12,gold,{font:mincho,w:w*.46,weight:500});text(c,'SPECIAL EDITION',w*.84,h*.09,h*.05,gold,{font:mincho,w:w*.24,weight:500});rect(c,w*.03,h*.165,w*.94,h*.018,gold)
 rect(c,w*.02,h*.22,w*.22,h*.42,'#dcb92e');text(c,'お酒やワインの瓶に',w*.13,h*.3,h*.056,'#241d10',{w:w*.2});text(c,'かぶせる甲冑',w*.14,h*.38,h*.056,'#241d10',{w:w*.17});unread(c,w*.05,h*.46,w*.16,4,h*.045,'#4c3f1c',3);rect(c,w*.18,h*.2,w*.32,h*.8,'#d9d3cb')
 rect(c,w*.31,h*.4,w*.09,h*.2,'#8c1f22');poly(c,[w*.24,h*.62,w*.3,h*.46,w*.42,h*.46,w*.47,h*.62],'#3a201c');poly(c,[w*.27,h*.92,w*.3,h*.6,w*.41,h*.6,w*.45,h*.92],'#7a1c20');disc(c,w*.355,h*.36,w*.045,'#2c1b1a',h*.06);curve(c,[w*.3,h*.24,w*.33,h*.34,w*.36,h*.34,w*.41,h*.24],gold,4)
 text(c,'万博会場',w*.7,h*.33,h*.15,'#d3262b',{w:w*.31,weight:900});text(c,'限定販売',w*.7,h*.49,h*.15,'#d3262b',{w:w*.31,weight:900});text(c,'会場内の販売は当店のみです',w*.71,h*.61,h*.05,'#efece6',{w:w*.28});rect(c,w*.53,h*.7,w*.42,h*.19,'#ece7de');text(c,'¥88,000.-',w*.74,h*.8,h*.14,'#1c1a18',{w:w*.36,font:mincho});disc(c,w*.92,h*.44,w*.055,'#dfb42f',h*.08)
}
export const tag=(n,name,p)=>(c,w,h)=>{rect(c,0,0,w,h,'#f4f2ec');if(n){no(c,n,h*.42,h*.5,h*.3,'#1e1c1a')}const x=n?h*.86:6;if(name)text(c,name,x,h*.3,h*.26,'#1e1c1a',{align:'left',w:w-x-6});else unread(c,x,h*.24,w-x-10,1,9,'#4a4742',4);if(p)text(c,p,w-6,h*.68,h*.36,'#1e1c1a',{align:'right',w:w-x-6});else unread(c,x+10,h*.62,w-x-22,1,9,'#4a4742',7)}
// えきそばの箱と袋。箱の人物写真は省く。
export const noodleBox=(c,w,h)=>{rect(c,0,0,w,h,'#dfb52a');rect(c,0,h*.2,w,h*.6,'#e7cf7a');disc(c,w*.42,h*.62,w*.2,'#f4efe2',h*.3);disc(c,w*.42,h*.6,w*.165,'#d9b05c',h*.23);for(let i=0;i<6;i++)disc(c,w*(.32+.035*i),h*(.52+.03*(i%3)),w*.035,'#e7c98a',h*.07);disc(c,w*.42,h*.5,w*.05,'#5c9a3d',h*.06);text(c,'姫路駅名物 まねきの',w*.36,h*.12,h*.12,'#2a1d12',{w:w*.5});text(c,'えきそば',w*.38,h*.3,h*.22,'#2a1d12',{w:w*.5,font:mincho});rect(c,0,h*.28,w*.115,h*.72,'#c2272c');Array.from('天ぷら').forEach((s,i)=>text(c,s,w*.057,h*(.38+.14*i),h*.13,'#fbf3e4'));text(c,'3人前',w*.057,h*.83,h*.12,'#fbf3e4',{w:w*.1})}
export const noodlePoster=(c,w,h)=>{rect(c,0,0,w,h,'#f4f1ea');rect(c,0,0,w,h*.2,'#dfb52a');text(c,'えきそば',w*.4,h*.1,h*.13,'#2a1d12',{w:w*.6,font:mincho});disc(c,w*.5,h*.4,w*.3,'#e8d9b4',h*.14);disc(c,w*.5,h*.39,w*.24,'#d2a557',h*.1);unread(c,w*.12,h*.6,w*.7,2,h*.05,'#6a5b49',4);text(c,'1,186円',w*.56,h*.77,h*.11,'#c2272c',{w:w*.6});rect(c,0,h*.9,w,h*.1,'#b3262b')}
export const cup=(c,w,h)=>{rect(c,0,0,w,h,'#f4f1ea');rect(c,0,0,w,h*.24,'#dfb52a');text(c,'えきそば',w*.5,h*.12,h*.13,'#2a1d12',{w:w*.8,font:mincho});disc(c,w*.5,h*.5,w*.36,'#b3262b',h*.2);disc(c,w*.5,h*.48,w*.27,'#e0b85c',h*.14);text(c,'300円',w*.5,h*.8,h*.13,'#c2272c',{w:w*.6});rect(c,0,h*.9,w,h*.1,'#b3262b')}
export const stool=(c,w,h)=>{rect(c,0,0,w,h,'#ead23a');text(c,'話題の持ち運びイス！',w*.5,h*.1,h*.12,'#1d3f8c',{w:w*.92});rect(c,w*.7,h*.24,w*.2,h*.6,'#9aa0ac');for(let i=0;i<6;i++)rect(c,w*.7,h*(.26+.1*i),w*.2,3,'#6d7380');disc(c,w*.42,h*.36,w*.1,'#d23a2e',h*.13);text(c,'130kg',w*.42,h*.37,h*.1,'#fff6e2',{w:w*.17});text(c,'ポータブルスツール',w*.36,h*.86,h*.09,'#1d3f8c',{w:w*.6})}
export const leaflet=(c,w,h)=>{rect(c,0,0,w,h,'#f6f3ec');rect(c,w*.06,h*.05,w*.88,h*.1,'#a3262a');for(let j=0;j<3;j++)for(let i=0;i<2;i++){lunch(c,w*(.08+.46*i),h*(.2+.25*j),w*.38,h*.14,i+j*2);unread(c,w*(.08+.46*i),h*(.36+.25*j),w*.36,1,6,'#4d463e',3)}}
// 持ち帰りの天井の線画。見上げた写真から天井面の座標へ戻した。写真の外へ続く所は描かない。
export const ceiling={u0:2.05,u1:4.35,v0:3.6,v1:4.5}
export const hand=(c,w,h)=>{
 c.clearRect(0,0,w,h);const e=ceiling,k='#161514',m=a=>{const o=[];for(let i=0;i<a.length;i+=2){const d=1077-a[i+1];o.push(((a[i]-869.5)/d*1.672+3.81-e.u0)/(e.u1-e.u0)*w,(e.v1-(5.26-911/d))/(e.v1-e.v0)*h)}return o}
 for(const p of [[290,205,435,38,456,42,330,216],[318,212,449,44],[222,272,168,332,196,346,244,284],[248,296,222,354,248,364,278,318]])line(c,m(p),k,4)
 for(const p of [[262,196,280,184,294,204],[222,210,262,200,300,212,352,222,384,240,408,262,418,280,386,276,374,256],[222,210,188,226,196,250,226,276,248,304,290,324],[222,212,232,236,226,250],[252,206,262,240,248,262,266,298],[282,226,296,250,290,290],[374,236,336,222,334,250,328,290],[374,256,382,282,440,312,476,338,492,360,620,388,760,422,860,440,920,446,968,430,1000,396,996,350,978,290,962,220,964,140,980,60,1000,0],[290,324,350,350,440,400,560,432,660,462,780,508],[870,440,940,450,990,424,1006,386,994,330,976,250,972,160,990,70,1018,0]])curve(c,m(p),k,3.4)
 for(const p of [[868,182,946,178,890,214,954,234],[950,148,926,150,928,166,950,162,948,146,958,140],[958,118,930,122,936,112,928,100,958,96],[944,88,946,66,930,70,932,88,956,84,958,68],[884,30,972,40],[968,2,940,24,972,38]])line(c,m(p),k,4)
}
