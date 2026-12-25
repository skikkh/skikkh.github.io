// C23 コモンズ-B　吊り旗・館名・壁面の描き起こし。会期写真で読めた文字だけを入れ、写真は貼らない。
import {patterns} from './flag-shapes.js'
const {PI,cos,sin,floor,round,min,max,abs}=Math
export const sans='"Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
// 番号、国旗、吊り旗の表記、首都の経緯度、地図の中心経度、写真で確認したSDGs欄の有無
export const nations={
 so:['ソマリア',['Somalia'],[45.3,2],20,0],py:['パラグアイ',['Paraguay'],[-57.6,-25.3],-70,1],
 tz:['タンザニア',['United Republic of Tanzania'],[35.7,-6.2],20,1],do:['ドミニカ共和国',['Dominican Republic'],[-69.9,18.5],-70,1],
 zm:['ザンビア',['Zambia'],[28.3,-15.4],20,1],jm:['ジャマイカ',['Jamaica'],[-76.8,18],-70,1],bj:['ベナン',['Benin'],[2.6,6.5],20,1],
 cv:['カーボベルデ',['Cabo Verde'],[-23.5,14.9],15,0],td:['チャド',['Chad'],[15,12.1],20,0],sl:['シエラレオネ',['Sierra Leone'],[-13.2,8.5],15,0],
 dj:['ジブチ',['Djibouti'],[43.1,11.6],20,1],cf:['中央アフリカ',['Central African Republic'],[18.6,4.4],20,1],
 ci:['コートジボワール',['Côte d’Ivoire'],[-5.3,6.8],20,1],tl:['東ティモール',['Timor-Leste'],[125.6,-8.6],135,0],tv:['ツバル',['Tuvalu'],[179.2,-8.5],150,0],
 fj:['フィジー',['Fiji'],[178.4,-18.1],150,1],et:['エチオピア',['Ethiopia'],[38.7,9],20,0],
 vc:['セントビンセント',['Saint Vincent and','the Grenadines'],[-61.2,13.2],-70,1],fm:['ミクロネシア',['Federated States','of Micronesia'],[158.2,6.9],150,1],
 mr:['モーリタニア',['Mauritania'],[-16,18.1],20,1],ht:['ハイチ',['Haiti'],[-72.3,18.5],-70,1],ls:['レソト',['Lesotho'],[27.5,-29.3],20,1],
 nr:['ナウル',['Nauru'],[166.9,-.5],150,1],gm:['ガンビア',['Gambia'],[-16.6,13.5],20,1],gy:['ガイアナ',['Guyana'],[-58.2,6.8],-70,1],zw:['ジンバブエ',['Zimbabwe'],[31,-17.8],20,1]}
const land=[
 [-17,15,-17,21,-13,27,-10,30,-6,35.5,0,36,10,37.3,11,33.5,15,32.3,20,31,20,33,25,32,32,31,34.5,28,37,21,39,16,43,12,51,12,48,5,41.5,-2,39,-7,40.5,-14,35,-20,35.5,-24,32.5,-27,30,-31,26,-34,20,-35,18,-32,15,-27,12,-18,13.5,-12,12,-5,9,-1,9.5,4,4.5,6.3,-2,4.8,-8,4.5,-13,8.5,-15,11.5],
 [44,-16,49.5,-12,50.3,-16,47,-25,44,-24],
 [-9.5,37,-9,43.5,-1.5,43.5,-4.5,48.5,2,51,8,54,9,57.5,12,54.2,18,54.6,21,57,24,59.5,30,60,40,66,70,68,70,45,52,46,50,44,53,37,49,38,49,42,47,43,40,43.5,38,47,33,46,28,43.5,29,41,26,40.5,23,37,20,40,13.5,45.5,18.5,40,16,38,10,44,3,43,-.5,39,-5,36],
 [26,40,36,41.5,42,41.5,49,38,53,37,62,37,62,25,57,26.5,51,28,48,30,48.5,28,51.5,25,56.5,25.5,59.5,22.5,55,17,45,13,43,13,39,21,35,28,34.5,31.5,36,36.5,30,36.5,27,37],
 [5,59,5,62,14,68,25,71,30,69.5,24,65.5,17.5,61.5,18.5,59.5,16,56.5,13,55.5,11,59,7.5,58],
 [-5.5,50,1,51,0,53.5,-2,57.5,-5,58.5,-5,55,-3,54,-4.5,52],[-10,52,-6,52,-6,55,-9,54.5],[-24,64,-14,64.5,-15,66.5,-22,66.3],
 [-77,8,-72,12,-62,10.7,-52,5,-50,0,-44,-2.5,-35,-5.5,-35,-9,-39,-13,-39,-18,-41,-22,-48,-25.5,-48.5,-28.5,-53,-33.5,-57,-34.5,-57,-38,-62,-39,-65,-42,-66,-46,-69,-50,-68,-54,-73,-53,-75,-48,-73,-40,-71.5,-30,-70,-18.5,-76,-14,-81,-6,-80,-2.5,-80,1,-77,4],
 [-97,26,-97,22,-95,18.5,-91,18.5,-90.5,21,-87,21.3,-88,16,-83.5,15,-83.5,11,-81,9,-77,8,-80,7.5,-85,10,-88,13,-94,16,-105,20,-110,25,-112,30,-117,32,-124,40,-124,48,-135,58,-150,60,-165,60,-166,68,-140,69.5,-115,68,-95,68,-94,60,-92,57,-82,55,-80,51.5,-78,58,-77,62,-70,61,-64,60,-56,53,-66,50,-60,46.5,-66,44,-70,43,-74,40,-76,35,-81,31.5,-80,26,-82,28,-84,30,-90,29.5],
 [-85,22,-80,23.2,-74.5,20.2,-77.5,19.9,-80,21.8],[-74.4,18.3,-73,19.9,-69,19.5,-68.4,18.3,-71.5,17.8],[-78.4,18.6,-76.2,18.4,-76.4,17.6,-78,17.6],
 [70,68,105,76,140,72,178,68,170,60,162,57,156,51,155,59,142,59,135,54,141,52,140,47,131,43,128,40,129.3,36,126.5,34.5,126,38,121,40,118,38.5,122,37,119,34.5,122,30,118,24.5,110,21,106,20,109,12,105,9,102.5,12,100.5,13,100,8,103.5,1.5,101,3,98,9,97,16.5,94,16,91,22.5,86,20.5,80,15,80,11,77.5,8,73,17,72.5,21,67,25,62,25,62,37,70,45],
 [130,31,131.5,33.5,140,35.5,142,39.5,141,41.5,139,38,136,36,131,34.5],[140,42,145,43.5,142,45.5],
 [120,16,122,18.5,122,14,124,12.5,126.5,8,125.5,6,122,7.5,123,11,120.5,14],[109,1.5,113,3.2,117,7,119,5,118,1,116,-4,110.5,-3],
 [95.3,5.5,104,-2,106,-5.8,101,-3],[105.5,-6,114.5,-7,114.3,-8.9,106,-7.9],[119.5,1,125,1.5,121,-1,123,-4,120.5,-5.5,119.3,-3],
 [131,-1,135,-3.3,141,-2.7,147.5,-6,150.5,-10.5,144,-8,138,-8.3,133,-4],[124,-10.4,127.2,-8,125,-8.2],
 [114,-22,122,-18,129,-15,131,-12,136.5,-12,136,-15.5,140.5,-17.5,142.5,-11,146,-19,153,-26,153,-31,150,-37.5,144,-38.5,138,-35.5,135,-34.5,131,-31.5,124,-33,118,-35,115,-34],
 [145,-41,148,-41,147,-43.5],[173,-35,178.5,-37.7,175,-41.5,174,-39],[172.5,-40.8,174,-41.8,169,-46.5,167,-45.5]]
export const shapes={
 so:[41,-.9,41,3,42,4.2,45,5,48,8,47,8,44,9,42.7,10.6,43.2,11.5,44.5,10.4,47,11.2,51.2,11.9,50.8,9.5,49,6,47.5,4,45,2,42.5,-.5,41.6,-1.6],
 jm:[-78.37,18.25,-78.2,18.45,-77.4,18.5,-76.8,18.4,-76.2,18,-76.2,17.88,-76.9,17.85,-77.2,17.7,-77.8,17.9],
 do:[-71.7,19.7,-70.5,19.9,-69.9,19.65,-69.2,19.3,-69.6,19.05,-68.7,18.95,-68.35,18.55,-68.7,18.15,-69.9,18.4,-70.6,18.2,-71.1,17.65,-71.6,17.8,-72,18.6],
 gy:[-59.8,8.3,-58.5,7.3,-57.2,6,-57.9,4.8,-57.3,3.3,-56.5,1.9,-58.8,1.3,-59.9,2.3,-59.6,4.4,-61.4,5.9,-60.7,7.2],
 tl:[124.95,-9.1,125.1,-8.75,126.5,-8.45,127.3,-8.4,126.5,-8.95,125.2,-9.45],
 zw:[25.3,-17.8,27,-17.9,28.9,-16,30.4,-15.6,31.2,-16,32.9,-16.7,33,-18,32.6,-19.8,32.4,-21.3,31.3,-22.4,29.4,-22.2,27.8,-21.5,27.7,-20.5,26.2,-19.7],
 africa:land[0]}
const step=1.95
let mask
function onLand(x,y){
 if(!mask){
  mask=new Set()
  for(const p of land){
   const xs=p.filter((_,i)=>i%2===0),ys=p.filter((_,i)=>i%2)
   for(let i=floor(min(...xs)/step);i<=max(...xs)/step;i++)for(let j=floor(min(...ys)/step);j<=max(...ys)/step;j++){
    const u=(i+.5)*step,v=(j+.5)*step;let inside=false
    for(let a=0,b=p.length-2;a<p.length;b=a,a+=2)if((p[a+1]>v)!==(p[b+1]>v)&&u<p[a]+(v-p[a+1])*(p[b]-p[a])/(p[b+1]-p[a+1]))inside=!inside
    if(inside)mask.add(i+','+j)
   }
  }
 }
 return mask.has(x+','+y)
}
export function flag(c,code,x,y,w,h){
 const [[u,v,a,b],ops]=patterns[code]
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/a,h/b);c.translate(-u,-v)
 for(const [op,param,fill,stroke,sw,rule,join,alpha] of ops){
  if(op==='s'){c.save();c.transform(...matrix(param))}
  else if(op==='e')c.restore()
  else if(op==='k')c.clip(outline(param))
  else{
   const p=outline(param)
   if(fill!=='none'){c.fillStyle=fill;c.globalAlpha=alpha;c.fill(p,rule);c.globalAlpha=1}
   if(stroke!=='none'&&sw>0){c.strokeStyle=stroke;c.lineWidth=sw;c.lineJoin=join;c.stroke(p)}
  }
 }
 c.restore()
}
function outline(v){
 if(typeof v==='string')return new Path2D(v)
 const p=new Path2D(),[k,a,b,w,h,r=0]=v
 if(k==='c')p.ellipse(a,b,w,h,0,0,2*PI)
 else if(r)p.roundRect(a,b,w,h,r)
 else p.rect(a,b,w,h)
 return p
}
function matrix(p){
 if(Array.isArray(p))return p
 let m=[1,0,0,1,0,0]
 const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]
 for(const [,k,v] of String(p||'').matchAll(/(\w+)\(([^)]*)\)/g)){
  const q=(v.match(/[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi)||[]).map(Number)
  if(k==='matrix')m=mul(m,q)
  if(k==='translate')m=mul(m,[1,0,0,1,q[0],q[1]||0])
  if(k==='scale')m=mul(m,[q[0],0,0,q[1]??q[0],0,0])
  if(k==='rotate'){
   const t=q[0]*PI/180,r=[cos(t),sin(t),-sin(t),cos(t),0,0]
   m=q.length>2?mul(mul(mul(m,[1,0,0,1,q[1],q[2]]),r),[1,0,0,1,-q[1],-q[2]]):mul(m,r)
  }
 }
 return m
}
export function text(c,s,x,y,size,k,{w,align='center',weight='bold',font=sans}={}){
 c.fillStyle=k;c.font=`${weight} ${size}px ${font}`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,w)
}
export function fill(c,w,h,k){c.fillStyle=k;c.fillRect(0,0,w,h)}
export function disc(c,x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
export function shape(c,key,x,y,w,h,k,line){
 const p=shapes[key],xs=p.filter((_,i)=>i%2===0),ys=p.filter((_,i)=>i%2),a=min(...xs),b=max(...ys),s=min(w/(max(...xs)-a),h/(b-min(...ys)))
 const ox=x+(w-s*(max(...xs)-a))/2,oy=y+(h-s*(b-min(...ys)))/2
 c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(ox+(p[i]-a)*s,oy+(b-p[i+1])*s);c.closePath()
 if(k){c.fillStyle=k;c.fill()}
 if(line){c.strokeStyle=line;c.lineWidth=2;c.stroke()}
}
// 上端の色面。青地に藤色・桃色・緑の丸い形。
function crown(c,w,h){
 fill(c,w,h,'#3468b0')
 for(const [x,y,r,k]of [[.12,.9,.19,'#2f9c84'],[.34,.2,.17,'#8c79c4'],[.53,.95,.2,'#8c79c4'],[.72,.1,.15,'#d69ac4'],[.93,.85,.18,'#d69ac4'],[.86,.1,.1,'#2f9c84']])disc(c,x*w,y*h,r*w,k)
}
const goals=['#e5243b','#dda63a','#4c9f38','#c5192d','#ff3a21','#26bde2','#fcc30b','#a21942','#fd6925','#dd1367','#fd9d24','#bf8b2e','#3f7e44','#0a97d9','#56c02b','#00689d','#19486a']
export function banner(code){
 const [ja,en,[lon,lat],mid,sdg]=nations[code]
 return (c,w,h)=>{
  fill(c,w,h,'#f1f3f5')
  c.save();c.beginPath();c.rect(0,0,w,h*.052);c.clip();crown(c,w,h*.052);c.restore()
  const y0=h*.056,y1=h*.555,cell=w/45,cx=round(mid/step),cy=round((mid===-70?2:mid>100?-2:11)/step),rows=floor((y1-y0)/cell)
  c.fillStyle='#5b9fd0'
  for(let j=0;j<rows;j++)for(let i=0;i<45;i++){
   let u=cx-22+i;const v=cy+floor(rows/2)-j;if(u*step>=180)u-=round(360/step)
   if(onLand(u,v))c.fillRect(i*cell,y0+j*cell,cell*.8,cell*.8)
  }
  const mx=(lon/step-cx+22)*cell,my=min(y1-9,y0+(cy+floor(rows/2)+1-lat/step)*cell)
  c.strokeStyle='#2b62a8';c.lineWidth=1.3;c.beginPath();c.moveTo(mx,my);c.lineTo(mx,y1);c.moveTo(0,y1);c.lineTo(w,y1);c.stroke()
  if(code==='cv'||code==='vc'){
   const x=code==='cv'?w*.38:w*.74,y=code==='cv'?my+44:my-24
   c.strokeStyle=code==='cv'?'#3ba087':'#5b9fd0';c.beginPath();c.arc(x,y,27,0,2*PI);c.stroke();c.beginPath();c.moveTo(mx,my);c.lineTo(x-(x>mx?22:-22),y-14);c.stroke()
   c.fillStyle='#5b9fd0'
   for(const [a,b]of code==='cv'?[[-14,-10],[-9,-7],[-5,-6],[9,-6],[9,1],[6,8],[2,11],[-4,12],[-9,10]]:[[-4,-13],[-2,-10],[0,2],[1,6],[-2,10],[-3,14]])c.fillRect(x+a,y+b,3.4,3.4)
  }
  disc(c,mx,my,5.4,'#d94b3d')
  text(c,ja,w/2,h*.605,ja.length>7?w/ja.length*.92:24,'#23262b',{w:w-14})
  en.forEach((t,i)=>text(c,t,w/2,h*(en.length>1?.645:.65)+i*17,en.length>1?15:19,'#23262b',{w:w-14}))
  if(sdg){const a=8.6;for(let i=0;i<17;i++){c.fillStyle=goals[i];c.fillRect(w/2-4.5*(a+2)+i%9*(a+2),h*.705+floor(i/9)*(a+2),a,a)}}
  flag(c,code,0,h*.79,w,h*.21)
 }
}
// 国名のない共通の吊り旗。上下端の色の形と、日英二組の文章の位置（文は写真から読めない）。
export const pattern=(c,w,h)=>{
 fill(c,w,h,'#f1f3f5')
 for(const [x,y,a,b,t,k]of [[.12,.0,.5,.05,.3,'#2f64b4'],[.62,.02,.42,.055,-.2,'#8c79c4'],[.98,.06,.2,.05,.4,'#35a08a'],[.05,.09,.2,.045,0,'#8c79c4'],[.9,.13,.16,.035,.2,'#2f64b4'],[.1,.985,.42,.05,.2,'#2f64b4'],[.55,1,.4,.045,0,'#35a08a'],[.95,.95,.24,.06,-.3,'#2f64b4'],[.03,.92,.17,.04,.1,'#8c79c4']]){c.fillStyle=k;c.beginPath();c.ellipse(x*w,y*h,a*w,b*h,t,0,2*PI);c.fill()}
 for(let i=0;i<5;i++){c.fillStyle='rgba(44,48,58,.78)';c.fillRect(w*.14,h*(.25+.036*i),w*(i===4?.38:.66),7);c.fillRect(w*.14,h*(.62+.034*i),w*(i===4?.3:.62),6)}
 lines(c,w*.14,h*.46,w*.68,9,9,'rgba(60,64,72,.55)',5);lines(c,w*.14,h*.81,w*.62,5,9,'rgba(60,64,72,.55)',9)
}
export function random(n){let s=n*7919%2147483647||1;return()=>{s=s*16807%2147483647;return s/2147483647}}
const wash=(c,w,h,stops)=>{const g=c.createLinearGradient(0,0,0,h);stops.forEach(([t,k])=>g.addColorStop(t,k));c.fillStyle=g;c.fillRect(0,0,w,h)}
function clouds(c,w,h,n,r,top=.42){
 for(let i=0;i<n;i++){const x=r()*w,y=r()*h*top,s=w*(.03+.06*r());for(let j=0;j<8;j++)disc(c,x+(j-4)*s*.5,y+(r()-.5)*s*.5,s*(.25+.28*r()),`rgba(250,251,252,${.17+.2*r()})`)}
}
export const mural={
 // 滝。落ち口、幾筋もの水、飛沫、足元の岩と草。
 falls:(n=1,grass=true)=>(c,w,h)=>{
  const r=random(n);wash(c,w,h,[[0,'#5a92c8'],[.2,'#b9d3e2'],[.22,'#7f8a4b'],[.27,'#c9b076'],[1,'#7d6a48']]);clouds(c,w,h,4,r,.14)
  for(let i=0;i<620;i++){
   const x=r()*w,y=h*(.255+.03*r()),l=h*(.25+.5*r());c.strokeStyle=['rgba(255,253,240,.32)','rgba(219,205,166,.34)','rgba(152,128,84,.22)'][i%3];c.lineWidth=1+r()*w*.009
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4*(r()-.5),y+l/2,x+16*(r()-.5),y+l);c.stroke()
  }
  for(let i=0;i<70;i++)disc(c,r()*w,h*(.66+.2*r()),w*(.03+.06*r()),`rgba(238,240,235,${.07+.1*r()})`)
  if(grass)for(let i=0;i<900;i++){const x=r()*w,y=h*(.99-.14*r()*abs(2*x/w-1)-.02);c.strokeStyle=['#46592a','#6d7d38','#2f4020'][i%3];c.lineWidth=1.4;c.beginPath();c.moveTo(x,y+9);c.lineTo(x+7*(r()-.5),y-h*.04*r());c.stroke()}
 },
 cascade:(c,w,h)=>{
  const r=random(5);wash(c,w,h,[[0,'#25401f'],[.35,'#4d7337'],[.4,'#6a6148'],[1,'#8b7458']])
  leaves(c,w,h*.42,420,r,['#6f9d3f','#a9c95d','#2d5526','#e0ecb0'])
  for(let j=0;j<7;j++){const y=h*(.4+.085*j);for(let i=0;i<95;i++){const x=w*(.08+.84*r());c.strokeStyle=`rgba(245,249,250,${.25+.4*r()})`;c.lineWidth=2+4*r();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+10*(r()-.5),y+h*.03,x+22*(r()-.5),y+h*.072);c.stroke()}
   for(let i=0;i<14;i++){c.fillStyle=['#8f7358','#a78d6e','#6b553f'][i%3];c.beginPath();c.ellipse(r()*w,y+h*.075,w*(.03+.04*r()),h*.016,0,0,2*PI);c.fill()}}
 },
 jungle:(n=2,sky=false)=>(c,w,h)=>{
  const r=random(n);wash(c,w,h,sky?[[0,'#9cb9cf'],[.3,'#d7e0dc'],[.36,'#4a6b3b'],[1,'#1d3216']]:[[0,'#2f4d22'],[.4,'#4d7030'],[1,'#17270f']])
  if(sky)clouds(c,w,h,7,r,.3)
  leaves(c,w,h,1100,r,['#3d6a28','#5b8a35','#1c3415','#86ab4b','#29491d'],sky?h*.34:0)
  for(let i=0;i<w/46;i++){const x=r()*w,k=2+7*r();c.strokeStyle=['#4b3c28','#2a2418','#6d5a3d'][i%3];c.lineWidth=k;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+22*(r()-.5),h*.5,x+46*(r()-.5),sky?h*.42:0);c.stroke()}
  leaves(c,w,h,700,r,['#4c7d2d','#8fb84d','#274a1b','#b8d070'],h*.5)
  for(let i=0;i<w/60;i++)frond(c,r()*w,h*(.72+.3*r()),h*.16,r,'#6fa03c')
 },
 sea:(n=3,rocks=false)=>(c,w,h)=>{
  const r=random(n);wash(c,w,h,[[0,'#1f6fc0'],[.42,'#8fc4e6'],[.55,'#d9ecf2'],[.56,'#1a7fa9'],[.76,'#37b1b4'],[.82,'#e6eee6'],[1,'#d6bd8c']]);clouds(c,w,h,9,r,.5)
  for(let i=0;i<150;i++){const y=h*(.57+.25*r());c.strokeStyle=`rgba(255,255,255,${.1+.35*(y/h-.55)*3})`;c.lineWidth=1+2*r();c.beginPath();c.moveTo(r()*w,y);c.bezierCurveTo(r()*w,y-3,r()*w,y+4,r()*w,y);c.stroke()}
  if(rocks)for(let i=0;i<7;i++){
   const x=w*(.06+.14*i+.05*r()),a=w*(.035+.03*r()),t=h*(.24+.26*r());c.fillStyle='#3b352c';c.beginPath();c.moveTo(x-a,h*.84)
   for(let k=0;k<=12;k++){const q=k/12;c.lineTo(x-a+2*a*q+a*.3*(r()-.5),h*.84-t*sin(PI*min(1,q*1.05))**.55*(1+.2*(r()-.5)))}
   c.lineTo(x+a,h*.84);c.fill();for(let k=0;k<40;k++)disc(c,x+a*1.5*(r()-.5),h*.8-t*.8*r(),1+3*r(),['rgba(160,148,124,.5)','rgba(22,20,18,.5)'][k%2])
  }
 },
 palms:(c,w,h)=>{mural.sea(8)(c,w,h);const r=random(12);for(let i=0;i<9;i++){const x=w*(.05+.12*i),y=h*(.38+.2*r());c.strokeStyle='#5c4a34';c.lineWidth=3;c.beginPath();c.moveTo(x+10,h);c.quadraticCurveTo(x,h*.7,x,y);c.stroke();frond(c,x,y,h*.17,r,'#3f7332')}},
 mount:(c,w,h)=>{
  wash(c,w,h,[[0,'#3f7ab8'],[.5,'#a7c8dd'],[.52,'#5f7a66'],[1,'#3f5a35']]);const r=random(4)
  c.fillStyle='#55708d';c.beginPath();c.moveTo(0,h*.66);c.lineTo(w*.3,h*.32);c.quadraticCurveTo(w*.42,h*.2,w*.6,h*.26);c.lineTo(w,h*.64);c.lineTo(w,h);c.lineTo(0,h);c.fill()
  c.fillStyle='#f3f5f6';c.beginPath();c.moveTo(w*.29,h*.33);c.quadraticCurveTo(w*.42,h*.2,w*.61,h*.265);for(let i=0;i<=12;i++)c.lineTo(w*(.61-.0267*i),h*(.32+(i%2?.06:0)+.02*r()));c.fill()
  for(let i=0;i<160;i++){c.fillStyle=['#36502b','#56713a','#6e8447'][i%3];c.beginPath();c.ellipse(r()*w,h*(.72+.28*r()),7+13*r(),4+5*r(),0,0,2*PI);c.fill()}
 },
 savanna:(c,w,h)=>{
  wash(c,w,h,[[0,'#8fa0a4'],[.62,'#c3cbc8'],[.64,'#8b8a3a'],[1,'#4f6a24']]);const r=random(6)
  for(let i=0;i<64;i++){const x=w*r(),y=h*(.63+.05*r()),s=w*.013;c.fillStyle='#9a5a30';c.beginPath();c.ellipse(x,y,s,s*.45,0,0,2*PI);c.fill();c.fillRect(x-s*.8,y,1.6,s);c.fillRect(x+s*.6,y,1.6,s);c.fillRect(x+s*.8,y-s*.9,2,s*.8)}
  for(let i=0;i<1500;i++){const x=r()*w,y=h*(.69+.31*r());c.strokeStyle=['#728c33','#93a548','#3f5a1f'][i%3];c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y-7);c.stroke()}
 },
 city:(c,w,h)=>{
  wash(c,w,h,[[0,'#2aa6c9'],[.36,'#7ed3df'],[.38,'#1c4fae'],[.58,'#2a6bc8'],[.6,'#7c8f62'],[1,'#4d5b46']]);const r=random(11)
  for(let i=0;i<130;i++){const y=h*(.56+.42*i/130),s=w*(.02+.035*(y/h-.5)*2),t=s*(1+3.4*r()),x=r()*w;c.fillStyle=['#d9d3c5','#b89f84','#8fa2b4','#c97b52','#e7e4da'][i%5];c.fillRect(x,y-t,s,t);c.fillStyle='rgba(40,54,72,.55)';for(let k=1;k<t/5;k++)c.fillRect(x+1,y-k*5,s-2,1.7)}
 },
 port:(c,w,h)=>{
  wash(c,w,h,[[0,'#3b7ec0'],[.6,'#bcd6e6'],[.62,'#c0643e'],[1,'#40454c']]);const r=random(13)
  for(let i=0;i<5;i++){const x=w*(.08+.18*i),y=h*.66;c.strokeStyle='#2f5fa5';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(x+8,h*.22);c.lineTo(x+34,h*.22);c.lineTo(x+42,y);c.moveTo(x-30,h*.3);c.lineTo(x+60,h*.24);c.moveTo(x+20,h*.12);c.lineTo(x-30,h*.3);c.moveTo(x+20,h*.12);c.lineTo(x+60,h*.24);c.stroke()}
  for(let j=0;j<9;j++)for(let i=0;i<34;i++){c.fillStyle=['#c4512f','#2e6b8e','#d49a3a','#8b9296','#5a7c4d'][floor(r()*5)];c.fillRect(i*w/34,h*(.64+.038*j),w/34-1,h*.035)}
 },
 cherries:(c,w,h)=>{const r=random(14);fill(c,w,h,'#4e8a35');leaves(c,w,h,260,r,['#6fb044','#2f6a26','#9fd060','#3f7f2f'],0,5)
  c.strokeStyle='#6b5a34';c.lineWidth=w*.03;c.beginPath();c.moveTo(w*.62,0);c.lineTo(w*.5,h);c.stroke()
  for(let i=0;i<72;i++){const y=h*r(),x=w*(.62-.12*y/h)+w*.34*(r()-.5),q=w*.055;disc(c,x,y,q,i%6?'#b1162a':'#7d9c37');disc(c,x-q*.3,y-q*.35,q*.32,'rgba(255,214,206,.6)');disc(c,x+q*.4,y+q*.5,q*.2,'#4b0c12')}},
 cacao:(c,w,h)=>{const r=random(15);fill(c,w,h,'#3f7a2c');leaves(c,w,h,300,r,['#7fbf46','#2c5c20','#b5dd73'],0,5);c.fillStyle='#2b241c';c.beginPath();c.moveTo(w*.42,0);c.lineTo(w*.64,0);c.lineTo(w*.6,h);c.lineTo(w*.48,h);c.fill()
  for(let i=0;i<22;i++){const x=w*(.3+.44*r()),y=h*(.1+.84*i/22),a=(r()-.5)*1.4;c.save();c.translate(x,y);c.rotate(a);c.fillStyle=i%4?'#dcbe2c':'#76a13b';c.beginPath();c.ellipse(0,0,w*.075,h*.066,0,0,2*PI);c.fill();c.strokeStyle='rgba(112,84,20,.55)';c.lineWidth=2;for(const k of [-.5,0,.5]){c.beginPath();c.ellipse(0,0,w*.075*abs(k),h*.066,0,0,2*PI);c.stroke()}c.restore()}},
 dusk:(c,w,h)=>{wash(c,w,h,[[0,'#3a2230'],[.45,'#d9662a'],[.6,'#f4b04a'],[.62,'#6a3b2a'],[1,'#1a1418']]);disc(c,w*.55,h*.5,h*.07,'#ffe6a0');const r=random(16);for(let i=0;i<14;i++){c.fillStyle='#120d10';c.beginPath();c.ellipse(w*r(),h*(.6+.02*r()),w*.07,h*.05*r()+3,0,0,2*PI);c.fill()}},
 village:(c,w,h)=>{wash(c,w,h,[[0,'#8fb7d6'],[.45,'#d8dfd2'],[.47,'#8a9a58'],[1,'#b79462']]);const r=random(17);for(let i=0;i<8;i++){const x=w*(.08+.12*i),y=h*(.6+.2*r()),s=w*.06;c.fillStyle='#a27b4d';c.fillRect(x-s*.6,y,s*1.2,s*.8);c.fillStyle='#d1ad68';c.beginPath();c.moveTo(x-s,y);c.lineTo(x,y-s*.9);c.lineTo(x+s,y);c.fill()}},
 desert:(c,w,h)=>{wash(c,w,h,[[0,'#6fa5cf'],[.5,'#dbe2dc'],[.52,'#d9a765'],[1,'#a86c38']]);const r=random(18);c.fillStyle='#c98f4f';c.beginPath();c.moveTo(0,h);for(let i=0;i<=20;i++)c.lineTo(w*i/20,h*(.62+.08*sin(i*.8)+.02*r()));c.lineTo(w,h);c.fill();c.strokeStyle='#8c5a31';c.lineWidth=w*.07;c.beginPath();c.arc(w*.6,h*.72,w*.17,PI,0);c.stroke()},
 market:(c,w,h)=>{const r=random(19);wash(c,w,h,[[0,'#a9c4d3'],[.3,'#8e8468'],[1,'#6a4d35']]);for(let i=0;i<34;i++){const x=w*r(),y=h*(.45+.5*r()),s=h*.1;c.fillStyle=['#c43b34','#e0a52d','#2d6da6','#3f8a55','#8a3f86','#e8e2d4'][i%6];c.fillRect(x-s*.4,y,s*.8,s*1.3);disc(c,x,y-s*.25,s*.28,'#4a2f22')}},
 fields:(c,w,h)=>{wash(c,w,h,[[0,'#8bb8dc'],[.36,'#dce8ea'],[.38,'#4f7f38'],[1,'#7fae44']]);c.strokeStyle='rgba(44,82,30,.5)';c.lineWidth=2;for(let i=-20;i<40;i++){c.beginPath();c.moveTo(w*.5+i*6,h*.38);c.lineTo(w*.5+i*w*.12,h);c.stroke()}},
 church:(c,w,h)=>{wash(c,w,h,[[0,'#d2a17c'],[.4,'#c7b2a6'],[.42,'#77806f'],[1,'#a48a78']]);const r=random(20);for(let i=0;i<60;i++){c.fillStyle=['#b98f7c','#d8cbbd','#8f7b70','#9a5a48'][i%4];c.fillRect(r()*w,h*(.42+.42*r()),w*.1,h*.03)}c.fillStyle='#efe9df';c.fillRect(w*.2,h*.62,w*.62,h*.3);c.fillRect(w*.26,h*.5,w*.12,h*.15);c.fillRect(w*.64,h*.5,w*.12,h*.15);c.fillStyle='#b43f36';for(const x of [.32,.7]){c.beginPath();c.ellipse(w*x,h*.5,w*.07,h*.04,0,PI,0);c.fill()}c.beginPath();c.ellipse(w*.51,h*.6,w*.1,h*.06,0,PI,0);c.fill();c.fillStyle='#6d5e58';for(let i=0;i<7;i++)c.fillRect(w*(.25+.08*i),h*.72,w*.03,h*.08)}
}
function leaves(c,w,h,n,r,ks,y0=0,size=1){
 for(let i=0;i<n;i++){const x=r()*w,y=y0+r()*(h-y0),a=(3+9*r())*size;c.fillStyle=ks[i%ks.length];c.globalAlpha=.55+.4*r();c.beginPath();c.ellipse(x,y,a,a*.36,r()*6.3,0,2*PI);c.fill()}
 c.globalAlpha=1
}
function frond(c,x,y,s,r,k){
 for(let i=0;i<9;i++){const a=-PI*(.02+.96*i/8),l=s*(.7+.4*r()),u=x+cos(a)*l,v=y+sin(a)*l*.7+l*.22;c.strokeStyle=k;c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+cos(a)*l*.6,y+sin(a)*l*.8,u,v);c.stroke()
  for(let t=.2;t<1;t+=.09){const p=x+(u-x)*t,q=y+(v-y)*t-l*.13*sin(PI*t);for(const d of [-1,1]){c.beginPath();c.moveTo(p,q);c.lineTo(p+d*l*.05,q+l*.13);c.stroke()}}}
}
// 額装の解説版。読めない本文は字を作らず、行の配置だけを灰色の帯で残す。
export function lines(c,x,y,w,rows,gap,k='rgba(70,74,80,.42)',n=1){
 const r=random(n);c.fillStyle=k;for(let i=0;i<rows;i++)c.fillRect(x,y+i*gap,w*(i%5===4?.4+.4*r():.93+.07*r()),max(1.4,gap*.3))
}
export function wrap(c,s,x,y,w,size,gap,k,weight='normal'){
 c.font=`${weight} ${size}px ${sans}`;c.fillStyle=k;c.textAlign='left';c.textBaseline='top'
 let line='';for(const t of s.match(/[A-Za-z0-9,.'’()&-]+ ?|./gu)||[]){if(line&&c.measureText(line+t).width>w){c.fillText(line,x,y);y+=gap;line=t.trimStart()}else line+=t}
 c.fillText(line,x,y);return y+gap
}
// 館内図。会期中の案内板と同じ区画番号と配色。
export function floorplan(c,w,h,at){
 fill(c,w,h,'#f4f5f6');c.strokeStyle='#6d676a';c.lineWidth=2.4;c.strokeRect(...at(0,-43.3),...((a,b)=>[b[0]-a[0],b[1]-a[1]])(at(0,-43.3),at(72.6,0)))
}
