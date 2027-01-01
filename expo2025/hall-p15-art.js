// P15 館内の印刷面。写真は貼らず、会期中の写真で読めた文言と版面を描き直す。
// 読めない本文は行の位置と濃さだけを線で残す（bars）。人物・風景は写真を写さず簡略な絵にする。
import {pen as inkPen} from './outline-pen.js'
import letters from './inside-type.js'
const SANS='"Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
const SERIF='Georgia,"Times New Roman","Hiragino Mincho ProN",serif',SCRIPT='"Snell Roundhand","Brush Script MT",cursive',NARROW='"Avenir Next Condensed","Arial Narrow","Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
const TAU=Math.PI*2
const rng=s=>()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return((s^s>>>14)>>>0)/4294967296}
const NAMES='BA NA|BỐ Y|BRÂU|BRU-VÂN KIỀU|CHĂM|CHƠ-RO|CHU-RU|CHỨT|CƠ HO|CỜ LAO|CO|CỐNG|CƠ-TU|DAO|Ê-ĐÊ|GIA-RAI|GIÁY|GIÉ-TRIÊNG|HÀ NHÌ|HMÔNG|HOA|HRÊ|KHÁNG|KHƠ MÚ|KHƠ-ME|KINH|LA HA|LA HỦ|LA-CHÍ|LÀO|LÔ LÔ|LỰ|MẠ|MẢNG|MNÔNG|MƯỜNG|NGÁI|NÙNG|Ơ ĐU|PÀ THẺN|PHÙ LÁ|PU PÉO|RA GLAI|RƠ MĂM|SÁN CHAY|SÁN DÌU|SI LA|TÀ-ÔI|TÀY|THÁI|THỔ|XINH-MUN|XƠ-ĐĂNG|XTIÊNG'.split('|')
function pen(c){
  const text=(s,x,y,size,color,{font=SANS,weight=400,align='left',fit,style='',spacing=0,outline}={})=>{
    c.font=`${style} ${weight} ${size}px ${font}`;c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=color
    if('letterSpacing' in c)c.letterSpacing=spacing+'px'
    if(outline){c.strokeStyle=outline[0];c.lineWidth=outline[1];c.lineJoin='round';c.strokeText(s,x,y,fit)}
    c.fillText(s,x,y,fit)
  }
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const box=(x,y,w,h,color,width=2)=>{c.strokeStyle=color;c.lineWidth=width;c.strokeRect(x,y,w,h)}
  const oval=(x,y,a,b,color,r=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()}
  const poly=(p,color,stroke,width=1.4)=>{
    c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
    if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  const line=(p,color,width=2)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
  const curve=(x,y,a,b,x2,y2,color,width=2)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,x2,y2);c.stroke()}
  const shade=(x,y,w,h,stops,side=false)=>{const g=c.createLinearGradient(x,y,side?x+w:x,side?y:y+h);stops.forEach(([a,b])=>g.addColorStop(a,b));c.fillStyle=g;c.fillRect(x,y,w,h)}
  // 折り返し。CJKは文字単位、欧文は語単位。
  const flow=(s,x,y,width,size,lead,color,o={})=>{
    c.font=`${o.weight??400} ${size}px ${o.font??SANS}`;if('letterSpacing' in c)c.letterSpacing='0px'
    const words=/[぀-鿿]/.test(s)?[...s]:s.split(/(?<= )/);let row='',at=y
    for(const q of words){if(c.measureText(row+q).width>width&&row){text(row,x,at,size,color,o);row='';at+=lead}row+=q}
    if(row)text(row,x,at,size,color,o)
    return at+lead
  }
  const bars=(x,y,w,n,lead,color,seed=1,thick=.38)=>{c.fillStyle=color/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
  const star=(x,y,r,color,turn=0)=>poly(Array.from({length:10},(_,i)=>{const a=turn-Math.PI/2+i*Math.PI/5,q=i%2?r*.382:r;return [x+q*Math.cos(a),y+q*Math.sin(a)]}),color)
  const round=(x,y,w,h,r,color,stroke,width=2)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
  return {c,text,rect,box,oval,poly,line,curve,shade,flow,bars,star,round}
}
// 重なる虹色の弧。壁の足元と看板の共通の意匠。
function arches(q,x,y,r,palette,squash=1){
  const colors=palette??['#9c8a1e','#d8c21d','#d2242a','#20814a','#7bcf62','#a31b22']
  for(let i=0;i<colors.length*1.5;i++){const k=r*(1-i/(colors.length*1.5+.4));q.c.fillStyle=colors[i%colors.length];q.c.beginPath();q.c.moveTo(x-k,y);q.c.lineTo(x-k,y-r*(squash-1));q.c.ellipse(x,y-r*(squash-1),k,k,0,Math.PI,TAU);q.c.lineTo(x+k,y);q.c.fill()}
}
function swirls(q,w,h,seed,base='#b81d2c'){
  q.rect(0,0,w,h,base);const r=rng(seed),k=['#f0d9a4','#38a48c','#e2ad2f','#c93135','#7dba65','#efe3c2','#1f7f76']
  for(let i=0;i<w*h/9000;i++){const x=r()*w,y=r()*h,s=h*(.16+.2*r());for(let j=0;j<7;j++)q.oval(x,y,s*(1-j/7),s*(1-j/7),k[(i+j)%7])}
}
function emblem(q,x,y,s){
  // ノンラーの女性と蓮、左右の雲と日。
  q.oval(x,y,s*.5,s*.5,'#173a7c')
  const {c}=q
  c.save();c.beginPath();c.arc(x,y,s*.5,0,TAU);c.clip()
  c.fillStyle='#f7f3ec';c.beginPath();c.moveTo(x-s*.12,y+s*.5);c.quadraticCurveTo(x-s*.1,y+s*.12,x+s*.1,y+s*.03);c.quadraticCurveTo(x+s*.31,y+s*.08,x+s*.31,y+s*.5);c.fill();c.restore()
  c.fillStyle='#1d64ad';c.beginPath();c.moveTo(x+s*.14,y-s*.2);c.quadraticCurveTo(x+s*.31,y-s*.03,x+s*.36,y+s*.27);c.quadraticCurveTo(x+s*.2,y+s*.15,x+s*.09,y-s*.02);c.fill()
  c.fillStyle='#f0c79a';c.beginPath();c.moveTo(x-s*.02,y-s*.21);c.quadraticCurveTo(x-s*.12,y-s*.02,x+s*.02,y+s*.03);c.lineTo(x+s*.13,y+s*.05);c.lineTo(x+s*.15,y-s*.2);c.fill()
  q.poly([[x-s*.33,y-s*.17],[x+s*.03,y-s*.5],[x+s*.36,y-s*.12],[x+s*.03,y-s*.2]],'#f2c230')
  q.line([[x-s*.3,y-s*.17],[x+s*.34,y-s*.125]],'#b98611',s*.012)
  q.line([[x+s*.0,y+s*.36],[x-s*.2,y+s*.2],[x-s*.27,y+s*.05]],'#f0c79a',s*.055)
  for(let i=-3;i<=3;i++)q.oval(x-s*.29+i*s*.036,y-s*.03-Math.abs(i)*-.012*s,s*.035,s*.1,i%2?'#e3447c':'#f39bb4',i*.3)
  const cloud=(a,b,k,col,dot)=>{for(const [i,j,r]of [[-1.1,.3,.55],[-.4,-.1,.7],[.5,.1,.62],[1.1,.35,.48]]){q.oval(a+i*k,b+j*k,r*k,r*k,'#f8f5ee');q.oval(a+i*k,b+j*k,r*k*.82,r*k*.82,col);q.oval(a+i*k,b+j*k,r*k*.52,r*k*.52,'#f8f5ee');q.oval(a+i*k,b+j*k,r*k*.34,r*k*.34,col)}q.rect(a-1.55*k,b+.55*k,3.1*k,.16*k,col);q.oval(a+.1*k,b+.12*k,.34*k,.34*k,dot)}
  cloud(x+s*.5,y+s*.12,s*.12,'#c41f4c','#e0282c');cloud(x-s*.42,y+s*.37,s*.12,'#2566b4','#f0bd2c')
}
function logo(q,x,y,s,dark=true){
  emblem(q,x,y,s*.92)
  q.text('EXPO 2025 OSAKA',x+s*.62,y+s*.62,s*.085,dark?'#23355f':'#fff',{align:'right',weight:600})
  q.text('KANSAI, JAPAN',x+s*.62,y+s*.72,s*.085,dark?'#23355f':'#fff',{align:'right',weight:600})
}
// 54民族の肖像。衣装の色と被り物だけを記号化し、人物写真は使わない。
function portrait(q,x,y,w,h,i){
  const bg=['#5a3a16','#54306b','#3c5b25','#93542a','#d8661c','#243f8a','#7d7a25','#6d2a3e'],r=rng(i*71+5),k=['#c51f36','#1d2c66','#111','#e3b32c','#e8ddc8','#2a7f6c','#c5478c','#3458a8']
  q.rect(x,y,w,h,bg[(i*5+(i/7|0))%8]);const cx=x+w*(.46+.12*r()),cy=y+h*.44,a=w*.15,col=k[r()*8|0],second=k[r()*8|0]
  const {c}=q;c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  c.fillStyle=col;c.beginPath();c.moveTo(cx-w*.36,y+h);c.quadraticCurveTo(cx-w*.3,y+h*.66,cx-a*.5,y+h*.62);c.lineTo(cx+a*.5,y+h*.62);c.quadraticCurveTo(cx+w*.31,y+h*.66,cx+w*.35,y+h);c.fill()
  q.poly([[cx-a*.45,y+h*.6],[cx+a*.45,y+h*.6],[cx+a*.15,y+h],[cx-a*.15,y+h]],second)
  q.oval(cx,cy-h*.02,a*1.28,h*.2,'#17120f');q.rect(cx-a*.38,cy+h*.1,a*.76,h*.13,'#f3cf8e')
  q.oval(cx+a*.06,cy+h*.025,a*.93,h*.155,'#f7d797')
  const style=i%6
  if(style===0)q.oval(cx,cy-h*.13,a*1.45,h*.09,second)
  if(style===1)q.poly([[cx-a*1.5,cy-h*.08],[cx,cy-h*.29],[cx+a*1.5,cy-h*.08]],col)
  if(style===2)q.line([[cx-a*1.1,cy-h*.1],[cx+a*1.1,cy-h*.1]],second,h*.045)
  if(style===3){q.oval(cx,cy-h*.16,a*1.1,h*.07,'#1c1b25');q.line([[cx-a,cy-h*.13],[cx+a,cy-h*.13]],'#d9b14b',h*.02)}
  if(style===5)q.oval(cx+a*1.05,cy-h*.09,a*.45,h*.07,second)
  q.line([[cx-a*.42,cy+h*.02],[cx-a*.12,cy+h*.026]],'#3a2317',h*.012);q.line([[cx+a*.24,cy+h*.026],[cx+a*.54,cy+h*.02]],'#3a2317',h*.012)
  q.line([[cx-a*.05,cy+h*.115],[cx+a*.2,cy+h*.115]],'#c23b35',h*.018)
  if(i%4===1)q.line([[cx+w*.2,y+h],[cx+w*.27,y+h*.7],[cx+w*.13,y+h*.52]],'#f3cf8e',w*.07)
  c.restore()
  q.text(NAMES[i],x+w*.07,y+h*.15,h*.112,'#f1df9d',{weight:700,fit:w*.88})
}
function groups(q,w,h){
  q.shade(0,0,w,h,[[0,'#0c2b57'],[.5,'#123f63'],[1,'#0c1f3e']])
  const r=rng(8);for(let i=0;i<260;i++)q.line([[r()*w,r()*h*.12],[r()*w*.1+r()*w,r()*h*.12]],['#1d6a9a55','#2b8d6b55','#4da3b855'][i%3],3)
  const m=w*.035,cw=(w-2*m)/7,y0=h*.062,ch=(h-y0)/9
  let i=0
  for(let row=0;row<9;row++)for(let col=0;col<7;col++){
    if(row>2&&row<7&&col<2||i>53)continue
    if(row===8&&col===6)continue
    portrait(q,m+col*cw,y0+row*ch,cw,ch,i++)
  }
  const x=m,y=y0+3*ch,W=2*cw,H=4*ch;q.rect(x,y,W,H,'#143472')
  q.text("COLORS OF VIETNAM'S",x+W*.5,y+H*.085,W*.083,'#eef2f6',{align:'center',weight:500,font:NARROW,spacing:W*.007,fit:W*.9})
  q.text('54',x+W*.08,y+H*.235,W*.35,'#f4ea55',{weight:700,font:NARROW})
  q.text('ETHNIC',x+W*.47,y+H*.158,W*.15,'#f4f6f8',{weight:700,font:NARROW,fit:W*.47});q.text('GROUPS',x+W*.47,y+H*.235,W*.15,'#f4f6f8',{weight:700,font:NARROW,fit:W*.47})
  q.text('ベトナムの54民族の色彩',x+W*.08,y+H*.3,W*.079,'#f4f6f8',{weight:600,fit:W*.86})
  let b=q.flow('On the land of Viet Nam, 54 ethnic groups live together, weaving a vibrant and diverse cultural tapestry. Each group carries its own distinct values, from language, clothing, and customs to unique indigenous knowledge, creating an invaluable heritage treasure.',x+W*.08,y+H*.35,W*.86,W*.037,W*.0455,'#e8edf5')
  b=q.flow('This is an artistic depiction of Viet Nam’s 54 ethnic groups, creatively reimagined by a young-generation artist in a unique way, with the message: The 54 ethnic groups of Viet Nam welcome you!',x+W*.08,b+H*.022,W*.86,W*.037,W*.0455,'#e8edf5')
  b=q.flow('ベトナムの地には、54の民族が共に暮らし、鮮やかで多彩な文化のモザイクを織りなしています。それぞれの民族は、独自の言語、衣装、習慣、そして貴重な先住民の知恵を受け継ぎ、かけがえのない文化遺産を築いています。',x+W*.08,b+H*.03,W*.86,W*.0345,W*.0465,'#e8edf5')
  q.flow('本作品は、若手アーティストが独自の視点で創造的に表現したもので、「ベトナムの54民族が、皆さまを歓迎します！」というメッセージが込められています。',x+W*.08,b+H*.02,W*.86,W*.0345,W*.0465,'#e8edf5')
}
function brand(q,w,h){
  q.rect(0,0,w,h,'#f2f0ea');logo(q,w*.5,h*.235,w*.4)
  q.c.shadowColor='#9fd2ff';q.c.shadowBlur=w*.045
  for(let i=0;i<3;i++)q.text('VIET NAM',w*.5,h*.775,w*.135,'#fff',{align:'center',weight:800,font:NARROW,spacing:w*.012,outline:['#e9f6ff',w*.018]})
  q.c.shadowBlur=0
  q.text('VIET NAM',w*.5,h*.775,w*.135,'#a3183a',{align:'center',weight:800,font:NARROW,spacing:w*.012})
  q.text('An inclusive society where people are centered',w*.5,h*.86,w*.052,'#3b5575',{align:'center',font:SERIF,style:'italic',fit:w*.95})
  q.text('人間を中心とした包摂的な社会',w*.5,h*.935,w*.037,'#b03a34',{align:'center',weight:600})
}
function archBand(q,w,h){
  q.c.clearRect(0,0,w,h);q.rect(0,0,w,h,'#f2f0ea')
  for(const [x,r,s]of [[.05,.5,1.2],[.36,.52,1.45],[.62,.62,1.45],[.95,.55,1.1],[.2,.42,1.1],[.5,.4,1],[.8,.5,1.5]])arches(q,x*w,h,r*h*.72,null,s)
}
function house(q,x,y,w,h,roof,open=1,seed=1){
  const ink='#34302c';q.poly([[x,y],[x+w,y],[x+w,y-h*.55],[x,y-h*.55]],'#efe6d2',ink)
  q.poly([[x-w*.07,y-h*.5],[x+w*1.07,y-h*.5],[x+w*.95,y-h],[x+w*.05,y-h]],roof,ink,1.8)
  const {c}=q;c.strokeStyle='#5a4238aa';c.lineWidth=.9
  for(let j=1;j<5;j++)for(let i=0;i<w/8;i++){const t=j/5,a=x-w*.07+t*w*.12+(i+j%2*.5)*8;if(a<x+w*1.05-t*w*.12){c.beginPath();c.arc(a,y-h*.5-t*h*.5,4,0,Math.PI);c.stroke()}}
  for(let i=1;i<4;i++)q.line([[x+w*i/4,y],[x+w*i/4,y-h*.5]],ink,1.3)
  if(open){q.rect(x+w*.28,y-h*.38,w*.2,h*.36,'#8d5a42');q.oval(x+w*.68,y-h*.16,w*.07,h*.07,'#c9905a');q.line([[x+w*.55,y-h*.08],[x+w*.95,y-h*.08]],ink,1.6)}
}
function figure(q,x,y,h,color,hat,seed=1){
  const ink='#312b28';q.poly([[x-h*.13,y-h*.12],[x+h*.13,y-h*.12],[x+h*.1,y-h*.66],[x-h*.1,y-h*.66]],color,ink,1.1)
  q.line([[x-h*.07,y-h*.12],[x-h*.1,y]],ink,1.6);q.line([[x+h*.06,y-h*.12],[x+h*.12,y]],ink,1.6)
  q.line([[x-h*.1,y-h*.55],[x-h*.24,y-h*(.32+.2*(seed%2))]],ink,1.5);q.line([[x+h*.1,y-h*.55],[x+h*.25,y-h*(.38+.13*(seed%3))]],ink,1.5)
  q.oval(x,y-h*.78,h*.12,h*.13,'#f4e3cd');q.c.strokeStyle=ink;q.c.lineWidth=1;q.c.stroke()
  if(hat===1)q.poly([[x-h*.24,y-h*.82],[x,y-h*1.03],[x+h*.24,y-h*.82]],'#c8573a',ink,1.1)
  else q.oval(x,y-h*.88,h*.12,h*.06,'#2c2a2e')
}
function tree(q,x,y,s,col='#7fa6c2'){
  q.poly([[x-s*.1,y],[x-s*.06,y-s*.62],[x+s*.07,y-s*.62],[x+s*.13,y]],'#c08a5b','#3b332c')
  for(const [a,b,r]of [[-.33,-.72,.26],[.3,-.68,.24],[0,-.95,.38],[-.12,-.62,.2]]){q.oval(x+a*s,y+b*s,r*s,r*s*.52,col);q.c.strokeStyle='#3a4e63';q.c.lineWidth=1.3;q.c.stroke()
    for(let i=0;i<9;i++)q.line([[x+a*s+(i-4)*r*s*.2,y+b*s-r*s*.22],[x+a*s+(i-4)*r*s*.19,y+b*s+r*s*.18]],'#46648099',.9)}
}
function street(q,w,h){
  q.rect(0,0,w,h,'#f4efe3');const roofs=['#d38673','#a7bacb','#cf7b66','#b8c5cc','#d99a84'],r=rng(31),wear=['#c24438','#4a6b97','#e3d9c6','#7f9a72','#c99b4d','#fbf7ee']
  for(let row=0;row<3;row++){
    const y=h*(.31+.325*row),s=h*.27;let x=-20+row*40,i=row*3
    while(x<w){const a=s*(.8+.55*r());if((i+row)%4===1){tree(q,x+a*.35,y,s*1.02,row===1?'#8fb09a':'#83a9c6');x+=a*.72}else{house(q,x,y-s*.03,a,s*(.8+.16*r()),roofs[i%5],1,i);x+=a*1.13}i++}
    for(let k=0;k<w/52;k++){const x=k*52+r()*28,y2=y+h*(.045+.065*r());figure(q,x,y2,h*(.105+.035*r()),wear[r()*6|0],r()>.55?1:0,k+row)}
  }
  // 輿と騎馬、幟の行列。
  for(const [x,y]of [[w*.23,h*.72],[w*.71,h*.39]]){const s=h*.1;q.line([[x-s*1.7,y-s*.55],[x+s*1.9,y-s*.55]],'#7d2a22',4);q.rect(x-s*.55,y-s*1.05,s*1.1,s*.78,'#dfb164');q.box(x-s*.55,y-s*1.05,s*1.1,s*.78,'#3b2a22',2);q.poly([[x-s*.8,y-s*1.02],[x+s*.8,y-s*1.02],[x+s*.55,y-s*1.4],[x-s*.55,y-s*1.4]],'#b63c34','#3b2a22',2);for(const i of [-1.5,-1.1,1.2,1.65])figure(q,x+i*s,y+s*.2,s*1.1,'#cf4a3e',1,2)}
  for(const [x,y]of [[w*.4,h*.4],[w*.86,h*.73]]){const s=h*.1;q.oval(x,y-s*.5,s*.55,s*.26,'#faf7f0');q.c.strokeStyle='#34302c';q.c.lineWidth=1.5;q.c.stroke();for(const i of [-.4,-.22,.25,.42])q.line([[x+i*s,y-s*.32],[x+i*s*1.1,y+s*.1]],'#34302c',2.2);q.line([[x+s*.45,y-s*.6],[x+s*.75,y-s*1.02],[x+s*.95,y-s*.9]],'#34302c',5);figure(q,x,y-s*.45,s*1.05,'#b8322f',0,1)}
  for(let i=0;i<9;i++){const x=w*(.49+.035*i),y=h*.63;q.line([[x,y],[x,y-h*.17]],'#5b4433',2);q.poly([[x,y-h*.17],[x+h*.06,y-h*.155],[x+h*.052,y-h*.09],[x,y-h*.08]],i%2?'#b83d35':'#3d6798','#e0b95a',2.4)}
}
function lotus(q,x,y,s,col='#e5419a'){
  for(let j=0;j<2;j++)for(let i=-4+j;i<=4-j;i++)q.oval(x+i*s*.17,y-s*(.28-.03*Math.abs(i))+j*s*.13,s*.1,s*.34,j?'#f58cc0':col,i*.26)
}
function greeting(q,w,h){
  q.shade(0,0,w,h,[[0,'#0a2a78'],[.55,'#0d3aa0'],[1,'#071c56']]);const faint='#3d74cf66'
  for(const [s,x,y,z]of [['Здравствуйте',.0,.09,.1],['Dzień dobry',.11,.155,.05],['Cześć',.3,.2,.12],['Hallå',.02,.28,.12],['Γεια σας',.28,.28,.055],['Ciao',.25,.42,.12],['God dag',.3,.5,.1],['BoMIS',.0,.81,.14],['Сайн байна уу',.2,.68,.045],['नमस्कार',.02,.92,.07],['bonjour',.02,1.05,.13]])q.text(s,x*w,y*h,z*w,faint,{weight:700})
  const {c}=q,x0=w*.42;c.save();c.globalAlpha=.98
  const g=c.createLinearGradient(x0,0,x0+w*.14,0);g.addColorStop(0,'#24542a00');g.addColorStop(1,'#33571f');c.fillStyle=g;c.fillRect(x0,0,w-x0,h*.56)
  const g2=c.createLinearGradient(x0,0,x0+w*.14,0);g2.addColorStop(0,'#1c405800');g2.addColorStop(1,'#26422a');c.fillStyle=g2;c.fillRect(x0,h*.55,w-x0,h*.45);c.restore()
  const r=rng(12);for(let i=0;i<60;i++){const x=w*(.52+.46*r());q.line([[x,0],[x+(r()-.5)*40,h*(.36+.14*r())]],['#6d8a2c55','#b5a13a44','#1d3214aa'][i%3],3+9*r())}
  for(let i=0;i<120;i++)q.oval(w*(.45+.55*r()),h*(.53+.09*r()),14*r(),3,i%3?'#6a7ea577':'#e2559a99')
  for(let i=0;i<60;i++)q.line([[w*(.5+.4*r()),h*(.8+.19*r())],[w*(.6+.4*r()),h*(.8+.19*r())]],'#9fb06a33',2)
  // 舟の女性。写真は使わず、帽子・櫂・蓮の配置だけを合わせる。
  const X=w*.79,Y=h*.55
  c.fillStyle='#4b3a26';c.beginPath();c.moveTo(w*.55,Y+h*.12);c.quadraticCurveTo(w*.75,Y+h*.29,w*.965,Y+h*.1);c.quadraticCurveTo(w*.76,Y+h*.17,w*.55,Y+h*.12);c.fill()
  for(let i=0;i<9;i++)q.curve(w*(.57+.045*i),Y+h*.13+Math.sin(i/2.6)*h*.03,w*(.585+.045*i),Y+h*.17,w*(.6+.043*i),Y+h*.14+Math.sin(i/2.6)*h*.035,'#8d7344',2)
  q.poly([[X-w*.065,Y+h*.13],[X-w*.05,Y-h*.13],[X+w*.05,Y-h*.13],[X+w*.075,Y+h*.13]],'#3a2150')
  q.line([[X-w*.04,Y-h*.1],[X-w*.1,Y-h*.05],[X-w*.165,Y-h*.09]],'#472a60',w*.026);q.line([[X+w*.04,Y-h*.1],[X+w*.1,Y-h*.01],[X+w*.145,Y+h*.05]],'#472a60',w*.026)
  q.line([[X-w*.17,Y-h*.1],[X-w*.29,Y+h*.05]],'#9a6335',w*.014);q.oval(X-w*.285,Y+h*.05,w*.018,h*.075,'#a76c39',.9);q.line([[X+w*.145,Y+h*.03],[X+w*.175,Y+h*.18]],'#593a26',w*.012)
  q.line([[X-w*.02,Y+h*.02],[X-w*.045,Y+h*.14]],'#eec39c',w*.028);q.oval(X,Y-h*.185,w*.038,h*.07,'#17110f');q.rect(X-w*.012,Y-h*.16,w*.024,h*.04,'#eab98f');q.oval(X,Y-h*.2,w*.032,h*.054,'#f1c9a2');for(const s of [-1,1]){q.curve(X+s*w*.013-w*.006,Y-h*.2,X+s*w*.013,Y-h*.206,X+s*w*.013+w*.006,Y-h*.2,'#2a1a14',3);q.curve(X+s*w*.013-w*.007,Y-h*.213,X+s*w*.013,Y-h*.219,X+s*w*.013+w*.007,Y-h*.213,'#3b251b',2)}q.poly([[X-w*.011,Y-h*.178],[X+w*.011,Y-h*.178],[X,Y-h*.168]],'#fff6ee','#b8483f',2);q.poly([[X-w*.092,Y-h*.205],[X,Y-h*.315],[X+w*.088,Y-h*.2],[X,Y-h*.235]],'#e7d6ab','#a98f58')
  for(const [a,b,s]of [[.575,.12,.075],[.61,.08,.085],[.655,.09,.08],[.69,.12,.07],[.72,.1,.065],[.6,.15,.075],[.645,.16,.08]])lotus(q,w*a,Y+h*b,w*s)
  for(const [a,b,s]of [[.6,.35,.06],[.66,.38,.065],[.72,.36,.055]])lotus(q,w*a,Y+h*b,w*s,'#b4306f')
  const T=(s,x,y,z,col,o={})=>q.text(s,x*w,y*h,z*w,col,{weight:700,...o})
  c.shadowColor='#0007';c.shadowBlur=6;c.shadowOffsetX=5;c.shadowOffsetY=4
  T('你好',.345,.205,.062,'#8fb3ef',{spacing:6});T('Bonjour',.49,.205,.098,'#26449c')
  T('Xin',.25,.345,.108,'#ff7051');T('chào!',.355,.452,.112,'#ff7a60');T('こんにちは',.425,.31,.058,'#eeea35');T('Hello',.19,.445,.06,'#62d08d');T('Hola',.345,.55,.074,'#53a9f3')
  c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0
}
function landscape(q,x,y,w,h,i){
  const sky=[['#4a93d8','#cfe7f2'],['#f39a4d','#fbe2a7'],['#6cb0e4','#e2f1ef'],['#3f59ad','#e3a4b4'],['#8ec4d8','#f2f1d9'],['#1f3f7d','#77a5cf']][i%6];q.shade(x,y,w,h,[[0,sky[0]],[.62,sky[1]]])
  const {c}=q,r=rng(i*13+3),k=[['#5f8a8f','#33685a'],['#97695a','#4d5b40'],['#58958a','#2d7448'],['#4d4b80','#2a375d'],['#6f9c6b','#3a7b3d'],['#335f7e','#1f4459']][i%6]
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  for(let l=0;l<2;l++){const b=[[x,y+h]];for(let j=0;j<=12;j++)b.push([x+w*j/12,y+h*(.62+.12*l-(.1+.23*(1-l))*r())]);b.push([x+w,y+h]);q.poly(b,k[l])}
  if(i%3===0){q.rect(x,y+h*.76,w,h*.24,'#4e97b4');for(let j=0;j<5;j++)q.poly([[x+w*(.1+.2*j),y+h*.78],[x+w*(.15+.2*j),y+h*(.4+.16*r())],[x+w*(.2+.2*j),y+h*(.5+.1*r())],[x+w*(.24+.2*j),y+h*.78]],k[l5(j)],'#2a5b4c55')}
  else if(i%3===1)for(let j=0;j<6;j++)q.curve(x,y+h*(.76+.045*j),x+w*.5,y+h*(.68+.06*j),x+w,y+h*(.79+.04*j),j%2?'#d4b94a':'#79a443',h*.03)
  else{q.rect(x+w*.35,y+h*.58,w*.3,h*.2,'#b2553c');q.poly([[x+w*.29,y+h*.59],[x+w*.5,y+h*.42],[x+w*.71,y+h*.59]],'#8a3a2c')}
  c.restore()
  function l5(j){return j%2}
}
function faces(q,w,h){
  // 吊り下げられた画面群。表情の明るさ、衣装、被り物の配色を記号で残す。
  const cw=w/8,ch=h/2;for(let i=0;i<16;i++){
    const x=i%8*cw,y=(i/8|0)*ch,r=rng(i*19+7),bg=['#7c9f63','#c43b3d','#4d6fae','#d49a42','#7f5fa0','#2f7d79','#cf6c8d','#8f6a45'][i%8]
    q.shade(x,y,cw,ch,[[0,bg],[1,'#26303e']])
    if(i%5===4){landscape(q,x,y,cw,ch,i);continue}
    q.poly([[x+cw*.1,y+ch],[x+cw*.3,y+ch*.68],[x+cw*.7,y+ch*.68],[x+cw*.9,y+ch]],['#b3263a','#27356b','#d9c49a','#1d5c4d'][i%4]);q.oval(x+cw*.5,y+ch*.46,cw*.29,ch*.27,'#241814');q.oval(x+cw*.5,y+ch*.49,cw*.23,ch*.22,'#dda978')
    q.oval(x+cw*.42,y+ch*.46,cw*.03,ch*.014,'#2c1a14');q.oval(x+cw*.58,y+ch*.46,cw*.03,ch*.014,'#2c1a14');q.curve(x+cw*.41,y+ch*.58,x+cw*.5,y+ch*.65,x+cw*.59,y+ch*.58,'#a83d38',ch*.014)
    if(i%3===0)q.poly([[x+cw*.06,y+ch*.4],[x+cw*.5,y+ch*.1],[x+cw*.94,y+ch*.4],[x+cw*.5,y+ch*.32]],'#e6d3a1');else if(i%3===1)q.oval(x+cw*.5,y+ch*.27,cw*.33,ch*.1,['#c5334d','#3a5aa8','#e2b13b'][i%3]);else for(let j=0;j<5;j++)q.oval(x+cw*(.3+.1*j),y+ch*.25,cw*.05,ch*.035,'#e8e2d8')
  }
}
const CITY=[
  ['HA NOI','ハノイ — ベトナムの中心地','the heart of Viet Nam','3,359.84 km²','#c5b183','#c8202c','#3a3226'],
  ['HAI PHONG','ハイフォン — 時を超えた美しさ','Timeless beauty','1,527.4 km²','#2e9ed6','#fff6df','#f2fbff'],
  ['HUE','フエ — 古都フエ、新たな地平','Ancient Capital, New Horizons','5,065 km²','#1c2f9d','#f1cf5b','#e6ebff'],
  ['HO CHI MINH','ホーチミン — 自分だけのバイブスを見つけよう','Find Your Vibes','2,095 km²','#e9e02c','#244a9c','#3b3a20'],
  ['QUANG NINH PROVINCE','クアンニン省','','','#8ed0d8','#d63a2b','#24505b']
]
function city(i){return (q,w,h)=>{
  const [name,jp,tag,area,bg,title,ink]=CITY[i];q.shade(0,0,w,h,[[0,bg],[.6,bg],[1,'#2c6f86']])
  const r=rng(i*5+2),{c}=q;for(let j=0;j<42;j++){const a=j%2?r()*w*.2:w-r()*w*.2;q.oval(a,h*(.04+.6*r()),w*.045,w*.032,['#2c8b4a','#e4b52c','#d6413f','#4aa35c','#f1e7d5'][j%5],r()*3)}
  q.oval(w*.5,h*.055,w*.045,w*.045,'#fff3');q.text(jp,w*.5,h*(i===4?.15:.125),w*.048,ink,{align:'center',weight:600,fit:w*.74})
  q.text(name,w*.5,h*(i===4?.11:.205),w*(i>2?.115:.17),title,{align:'center',weight:800,font:i===2?NARROW:SERIF,fit:w*.72});q.text(tag,w*.5,h*.25,w*.066,title,{align:'center',font:SCRIPT,style:'italic',fit:w*.7})
  if(area){q.text('AREA | 面積',w*.24,h*.313,w*.026,ink,{weight:700});q.text('~'+area,w*.24,h*.337,w*.048,ink,{weight:700,fit:w*.28});q.text('POPULATION | 人口',w*.55,h*.313,w*.026,ink,{weight:700});q.bars(w*.55,h*.323,w*.2,1,w*.05,ink,i)}
  q.bars(w*.23,h*.36,w*.25,9,h*.0145,ink+'cc',i);q.bars(w*.52,h*.36,w*.25,9,h*.0145,ink+'cc',i+7)
  q.text('Do you know?',w*.5,h*.53,w*.06,title,{align:'center',font:SCRIPT,style:'italic'});q.bars(w*.24,h*.55,w*.52,5,h*.0145,ink+'cc',i+3)
  for(const x of [.38,.62]){q.rect(w*(x-.045),h*.636,w*.09,w*.09,'#fff');const s=w*.09/9;for(let a=0;a<9;a++)for(let b=0;b<9;b++)if(r()>.5||a<3&&b<3)q.rect(w*(x-.045)+a*s,h*.636+b*s,s*.9,s*.9,'#222')}
  landscape(q,w*.17,h*.715,w*.66,h*.145,i+1);q.box(w*.17,h*.715,w*.66,h*.145,'#1a1a1a',3)
  if(i===0){q.rect(w*.2,h*.9,w*.6,h*.06,'#d1b06d');for(const x of [.27,.5,.73])q.rect(w*x-9,h*.875,18,h*.085,'#a8733f')}
  if(i===2)for(let j=0;j<5;j++)q.oval(w*(.1+.2*j),h*.96,w*.09,w*.07,['#c2357b','#4fae4a','#e8c22d','#3564b5','#e27736'][j])
  if(i===3)for(let j=0;j<9;j++)q.rect(w*(.08+.1*j),h*(.95-.09*r()),w*.07,h*.1,['#8fb8d8','#5c89b6','#d8e4ea'][j%3])
}}
const GOODS=[
  ['U MINH FOREST HONEY (CA MAU PROVINCE)','The Golden Nectar of Nature','ウーミンの森の蜂蜜（カマウ省）','','#ee7a1a','#f5b52b'],
  ["NHA TRANG BIRD'S NEST DRINK",'The Essence of the Ocean, A Gift of Health','ニャチャン産燕の巣ドリンク','','#1c7a63','#f0d9a0'],
  ['CENTRAL HIGHLAND’S RƯỢU CẦN (STRAW WINE)','The Flavor of Solidarity','テイグエン高原のカン酒','団結の味わい','#4b2342','#d9752b'],
  ['BUON MA THUOT COFFEE (DAK LAK PROVINCE)','The Taste of the Central Highlands, a Global Pride','','','#a33019','#d87a2c'],
  ['ST25 RICE (SOC TRANG PROVINCE)','The Pearl of Viet Nam','ST25米（ソクチャン省）','ベトナムの大地が生んだ珠玉','#697a34','#ead9b6'],
  ['SHAN TUYET SUOI GIANG TEA (YEN BAI PROVINCE)','The Essence of the Northwest Mountains','スオイザン・シャントゥエット茶（イエンバイ省）','西北部の山林が生んだ精華','#123d2c','#2f7a3a'],
  ['PHU QUOC FISH SAUCE (KIEN GIANG PROVINCE)','The Cultural Identity of Viet Nam','フーコックのヌクマム（キエンザン省）','ベトナム文化の象徴','#5d1016','#b51e26'],
  ['VAN PHUC SILK (HA NOI)','The Quintessence of a Thousand-Year Weaving Craft','','','#7c1326','#d43a63']
]
const PROSE={4:'Honored as the world’s best rice, ST25 Rice is not only an agricultural product but also a testament to the intelligence and ambition of the Vietnamese people in their journey to global recognition.',5:'From ancient tea trees hundreds of years old at an altitude of 1,400m, the Hmong people hand-pick each tea bud, infused with the distinctive aroma of mountain mist and the skilled craftsmanship of tea artisans.',2:'More than just a wine, Central Highlands Rượu Cần is a symbol of community bonding, where people gather around a jar of wine, sharing joy and life stories.'}
function goods(i){return (q,w,h)=>{
  const [a,b,j,k,bg,rim]=GOODS[i];q.rect(0,0,w,h,rim);if(i===2)for(let n=0;n<40;n++)q.rect(n*w/40,0,w/80,h,['#26348a','#e8a13a','#c7354a'][n%3])
  q.rect(w*.05,h*.06,w*.9,h*.88,bg);q.text(a,w*.5,h*.165,h*.068,'#f8e28c',{align:'center',weight:700,font:NARROW,fit:w*.84});q.text(b,w*.5,h*.245,h*.065,'#f5ead2',{align:'center',font:SCRIPT,style:'italic',fit:w*.8})
  if(j)q.text(j,w*.5,h*.33,h*.05,'#fff',{align:'center',weight:600,fit:w*.8});if(k)q.text(k,w*.5,h*.395,h*.048,'#fff',{align:'center',fit:w*.8})
  if(PROSE[i])q.flow(PROSE[i],w*.13,h*.47,w*.74,h*.038,h*.047,'#fff');else q.bars(w*.13,h*.44,w*.74,5,h*.047,'#fff9',i)
  q.bars(w*.13,h*.71,w*.74,3,h*.047,'#fff9',i+9)
  if(i===4)for(let n=-3;n<=3;n++)q.curve(w*.5,h*.94,w*(.5+.03*n),h*.86,w*(.5+.06*n),h*.88,'#e8b93b',5);if(i===5)q.poly([[w*.55,h*.94],[w*.68,h*.8],[w*.77,h*.86],[w*.86,h*.76],[w*.95,h*.94]],'#1f5a3c','#c9a85a');if(i===0)for(let n=0;n<5;n++)q.poly(Array.from({length:6},(_,e)=>[w*(.36+.075*n)+15*Math.cos(e*TAU/6),h*.88+15*Math.sin(e*TAU/6)]),'#ffcf45','#c55e12')
}}
function farm(q,w,h){
  q.shade(0,0,w,h,[[0,'#7e9ab0'],[.13,'#3f6b3a'],[.55,'#0e2c22'],[.6,'#213d43'],[1,'#12262d']]);const r=rng(5)
  for(let i=0;i<150;i++){const x=w*r()*1.05,y=h*(.52+.08*r()),t=h*(.32+.28*r()),lean=(r()-.5)*w*.09;q.curve(x,y,x+lean*.3,y-t*.6,x+lean,y-t,'#3e6b2c',4);for(let j=2;j<11;j++){const s=j/11,a=x+lean*s*s,b=y-t*s,l=h*.075*(1-s*.45);q.line([[a,b],[a-l,b-l*.52]],['#4d8230','#7aa63c','#2f5a27'][i%3],2.4);q.line([[a,b],[a+l,b-l*.52]],['#5b9338','#90b948','#386a2c'][i%3],2.4)}}
  for(let i=0;i<150;i++)q.line([[w*r(),h*(.63+.36*r())],[w*(r()),h*(.63+.36*r())]].map(([a,b],k,z)=>k?[z[0][0]+w*.05,z[0][1]]:[a,b]),['#6f8f9155','#a8b89144','#0b1c2288'][i%3],2.4)
  const boat=(x,y,s,shirt)=>{q.c.fillStyle='#86684a';q.c.beginPath();q.c.moveTo(x-s,y-s*.12);q.c.quadraticCurveTo(x,y+s*.28,x+s*1.05,y-s*.17);q.c.quadraticCurveTo(x,y+s*.04,x-s,y-s*.12);q.c.fill()
    for(let i=0;i<70;i++){const a=(r()-.5)*1.25;if(Math.abs(a-.18)>.12)q.oval(x+a*s,y-s*(.08+.25*r()),s*.028,s*.026,r()>.3?'#f2cf27':'#b99f1b')}
    q.poly([[x+s*.09,y],[x+s*.12,y-s*.36],[x+s*.3,y-s*.36],[x+s*.33,y]],shirt);q.oval(x+s*.21,y-s*.45,s*.06,s*.08,'#bd8b66');q.poly([[x+s*.05,y-s*.46],[x+s*.21,y-s*.62],[x+s*.37,y-s*.46]],'#d9c391');q.line([[x+s*.14,y-s*.27],[x-s*.12,y-s*.38],[x-s*.14,y+s*.2]],'#8c6d45',5)}
  boat(w*.4,h*.66,w*.085,'#cf4467');boat(w*.67,h*.7,w*.12,'#335c9d');boat(w*.93,h*.78,w*.17,'#cf3a28')
  q.rect(w*.05,h*.17,w*.3,h*.49,'#0c2136e6');q.box(w*.058,h*.18,w*.284,h*.47,'#c9d6cf',2.4)
  const Y='#f2df58';['VIETNAMESE AGRICULTURE','– WHERE PEOPLE ARE AT THE CENTER,','AND KNOWLEDGE AND TRADITION, HUMANITY','AND NATURE INTERTWINE'].forEach((s,i)=>q.text(s,w*.075,h*(.215+.027*i),h*.024,Y,{weight:700,font:NARROW,fit:w*.24}))
  q.text('ベトナム農業 – 人が中心、知識と伝統、自然と共生する調和の場',w*.075,h*.33,h*.018,'#fff',{weight:700,fit:w*.25})
  let y=h*.355;for(const s of ['Viet Nam – a country modest in size but immense in agricultural potential. From vast rice paddies to lush fruit orchards, from the rich aroma of Central Highlands coffee to the abundant gifts of the sea, Viet Nam’s agriculture tells a legendary story of quality and the remarkable spirit of its people.','From a nation once devastated by famine that claimed the lives of millions, Viet Nam has risen to become one of the world’s leading agricultural exporters, actively contributing to global efforts toward sustainable development. Viet Nam’s rice, coffee, cashews, pepper, tropical fruits, and seafood now reach over 180 countries worldwide.','Viet Nam’s agriculture is, above all, a story about people – about resilience and innovation. In the face of natural disasters, climate change, and intense global competition, Vietnamese farmers have continued to adapt and progress.','Beyond its economic role, agriculture is the cultural root of Viet Nam – a foundation preserving traditional values deeply connected to the people and the land.'])y=q.flow(s,w*.075,y,w*.125,h*.0082,h*.0108,'#e4ebe6')+h*.007
  q.bars(w*.212,h*.35,w*.118,24,h*.0108,'#e4ebe6aa',3)
  q.rect(w*.39,h*.16,w*.34,h*.31,'#0c2a2ce0');q.box(w*.398,h*.17,w*.324,h*.29,'#c9d6cf',2.4);q.oval(w*.415,h*.205,h*.016,h*.016,'#dfe8dc');q.oval(w*.415,h*.36,h*.016,h*.016,'#8fc0dc')
  q.text('Mekong Delta – A Fertile Land in Need',w*.43,h*.2,h*.017,Y,{weight:700,fit:w*.135});q.text('of Protection Against Climate Change',w*.43,h*.22,h*.017,Y,{weight:700,fit:w*.135});q.text('メコンデルタ：気候変動から守るべき肥沃な大地',w*.575,h*.2,h*.0145,Y,{weight:700,fit:w*.135});q.text('A Call to Action',w*.43,h*.365,h*.017,Y,{weight:700});q.text('行動への呼びかけ',w*.575,h*.365,h*.0145,Y,{weight:700})
  let z=q.flow('The Mekong Delta, with its intricate network of rivers and fertile lands, has long been Vietnam’s largest rice bowl and one of Southeast Asia’s most vital agricultural and aquacultural hubs. This land not only provides essential food sources but also sustains the culture and livelihoods of millions of people.',w*.43,h*.243,w*.13,h*.0072,h*.0092,'#e4ebe6');q.flow('However, the Mekong Delta is facing severe challenges from climate change and saltwater intrusion. Rising sea levels, freshwater shortages, and riverbank erosion are directly impacting local livelihoods and the region’s rich ecosystem. Without timely and sustainable solutions, this once-prosperous delta faces the risk of disappearing forever.',w*.43,z+h*.002,w*.13,h*.0072,h*.0092,'#e4ebe6')
  q.flow('Protecting the Mekong Delta is not just a regional task but a national and global responsibility. We must work together to implement green technologies, develop sustainable solutions, and raise awareness about climate change. This is not just about safeguarding a land–it is about securing the future of millions of Vietnamese people.',w*.43,h*.384,w*.13,h*.0072,h*.0092,'#e4ebe6');q.bars(w*.575,h*.235,w*.13,9,h*.0112,'#e4ebe6aa',5);q.bars(w*.575,h*.38,w*.13,6,h*.0112,'#e4ebe6aa',6)
}
function innovate(q,w,h){
  q.rect(0,0,w,h,'#0f3b78');const G='#e9cf9c';['INNOVATION AND','SCIENTIFIC-TECHNOLOGICAL DEVELOPMENT','WITH A VISION OF BUILDING AN INCLUSIVE SOCIETY','WHERE PEOPLE ARE CENTERED'].forEach((s,i)=>q.text(s,w*.06,h*(.13+.075*i),h*.07,G,{weight:800,font:NARROW,fit:w*.86}))
  q.text('イノベーションと科学技術の発展を通じて、人間を',w*.06,h*.46,h*.055,G,{weight:700,fit:w*.88});q.text('中心とした包括的な社会の構築を目指すビジョン',w*.06,h*.53,h*.055,G,{weight:700,fit:w*.86})
  q.flow('Over the past year, Viet Nam’s leadership has consistently emphasized the importance of investing in science and technology as a key driver of sustainable development and prosperity. The announcement of allocating 3% of total budget expenditure to this sector reflects Viet Nam’s strong commitment to promoting research, technological application, and innovation.',w*.06,h*.62,w*.42,h*.0245,h*.031,'#e6ecf4')
  q.flow('ベトナムの指導者は常に、科学技術への投資の重要性を強調し、これを持続可能で繁栄する社会の原動力と位置づけています。',w*.54,h*.62,w*.4,h*.028,h*.04,'#e6ecf4');q.bars(w*.54,h*.77,w*.4,4,h*.04,'#e6ecf488',8)
}
function future(q,w,h){
  q.rect(0,0,w,h,'#b98a1f');q.rect(0,0,w,h*.36,'#11386f');q.text('ベトナムの科学技術',w*.05,h*.04,h*.03,'#e6ecf4');q.bars(w*.05,h*.05,w*.9,14,h*.021,'#e6ecf4aa',2)
  q.text("VIET NAM'S FUTURE",w*.05,h*.52,h*.125,'#fff8ec',{weight:800,font:NARROW,outline:['#c2461f',h*.012],fit:w*.92});q.text("VIET NAM'S FUTURE",w*.05,h*.52,h*.125,'#fff8ec',{weight:800,font:NARROW,fit:w*.92})
  landscape(q,0,h*.61,w,h*.39,5);q.shade(0,h*.61,w,h*.24,[[0,'#4c92d8'],[1,'#c9e2f0']]);for(let i=0;i<8;i++)q.oval(w*(.08+.13*i),h*(.68+.04*(i%3)),w*.1,h*.035,'#fff9');for(let i=0;i<26;i++)q.rect(w*(i/26),h*(.9-.09*Math.abs(Math.sin(i*2.1))),w*.03,h*.2,['#486f92','#7ba0b9','#2e5674'][i%3]);q.shade(0,h*.95,w,h*.05,[[0,'#5b9a46'],[1,'#39713a']])
}
function sponsors(q,w,h){
  const p=w/5;q.rect(0,0,w,h,'#f0eee8')
  q.shade(0,0,p,h,[[0,'#117db8'],[.25,'#0c5b98'],[1,'#8dc9dd']]);q.text('スマートホームソリューション',p*.1,h*.13,p*.07,'#fff',{weight:700,fit:p*.8});q.text('RalliSmart · RangDong',p*.1,h*.18,p*.055,'#fff');q.text('ベトナム製',p*.1,h*.23,p*.08,'#fff',{weight:700});q.oval(p*.2,h*.055,p*.13,h*.03,'#e24a7d');q.text('Rạng Đông',p*.1,h*.062,p*.055,'#fff',{style:'italic',weight:700})
  for(let i=0;i<6;i++){const x=p*(.04+.48*(i%2)),y=h*(.29+.15*(i/2|0));q.rect(x,y,p*.44,h*.135,'#dfeef3');q.poly([[x,y+h*.135],[x+p*.12,y+h*.07],[x+p*.33,y+h*.07],[x+p*.44,y+h*.135]],'#a9c3cc');q.rect(x+p*.13,y+h*.028,p*.18,h*.04,'#7ea3b6')}
  for(let i=0;i<6;i++)q.round(p*(.12+.27*(i%3)),h*(.79+.08*(i/3|0)),p*.18,h*.05,6,'#f4f8f8')
  const v=p;for(const [y,t]of [[.1,0],[.52,1]]){q.rect(v+p*.2,h*y,p*.6,h*.3,'#6f4a22');q.box(v+p*.21,h*y+p*.01,p*.58,h*.3-p*.02,'#d8ac52',7);swirls(sub(q,v+p*.27,h*(y+.035),p*.46,h*.23),p*.46,h*.23,t+3,'#c78a34');q.c.restore()}q.text('VVN',v+p*.28,h*.45,p*.14,'#7b5a3a',{font:SERIF});q.text('ART',v+p*.36,h*.495,p*.12,'#b04a2b',{font:SERIF})
  const t=2*p;q.shade(t,0,p,h,[[0,'#48131a'],[.3,'#3a2325'],[1,'#b51d25']]);q.text('viettel',t+p*.12,h*.2,p*.19,'#ee2b3a',{weight:700});q.text('Creation For Mankind',t+p*.12,h*.25,p*.06,'#fff',{style:'italic'});for(let i=0;i<6;i++){q.oval(t+p*(.25+.45*(i%2)),h*(.33+.12*(i/2|0)),p*.055,p*.055,'#ef3340');q.bars(t+p*(.12+.45*(i%2)),h*(.375+.12*(i/2|0)),p*.32,2,h*.016,'#fffb',i)}
  const f=3*p;q.shade(f,0,p,h,[[0,'#a9cbe4'],[.4,'#e8eef1'],[1,'#2a56a8']]);for(let i=0;i<7;i++)q.poly([[f,h*(.24+.05*i)],[f+p*.5,h*(.31+.032*i)],[f+p,h*(.24+.05*i)],[f+p,h*(.265+.05*i)],[f+p*.5,h*(.325+.032*i)],[f,h*(.265+.05*i)]],i%2?'#f7f7f4':'#7a8b96');for(let i=0;i<30;i++)q.oval(f+p*(.1+.8*(i*37%100)/100),h*(.55+.06*(i*53%100)/100),p*.07,h*.03,'#3f7043');q.text('FPT',f+p*.5,h*.1,p*.13,'#f36f21',{align:'center',weight:800,style:'italic'});q.text('Accompany the Future',f+p*.5,h*.17,p*.083,'#c0392b',{align:'center',weight:600});q.rect(f+p*.16,h*.5,p*.68,h*.21,'#112a66');q.text('SIGNING CEREMONY',f+p*.5,h*.54,p*.05,'#fff',{align:'center'});q.bars(f+p*.24,h*.65,p*.52,2,h*.018,'#fffc',3)
  const g=4*p;q.shade(g,0,p,h,[[0,'#13512a'],[.65,'#2f7a2c'],[.8,'#5a9a3d'],[1,'#3d7a30']]);const r=rng(3);for(let i=0;i<900;i++)q.oval(g+p*r(),h*.72*r(),p*.016,p*.01,['#1c6a31','#3f8f35','#0f4122'][i%3],r()*3)
  // 経度・緯度の略線を葉の壁に白く抜く。
  const land=[[-165,66,-140,70,-100,69,-82,73,-62,60,-56,51,-66,44,-74,40,-81,31,-81,25,-90,30,-97,26,-95,18,-87,21,-88,15,-78,8,-84,10,-105,20,-114,30,-124,40,-124,49,-140,60,-160,58],[-78,8,-62,11,-50,1,-35,-6,-39,-17,-48,-26,-58,-36,-66,-46,-69,-54,-74,-50,-71,-30,-71,-18,-81,-5],[-55,60,-43,60,-22,70,-20,81,-50,82,-68,77],[-17,15,-16,28,-6,35,10,37,20,31,33,31,43,12,51,12,40,-4,40,-16,33,-28,20,-35,12,-18,9,4,-8,5],[-9,37,-9,43,-1,44,-4,48,8,54,11,57,6,60,14,68,28,71,45,67,70,72,105,77,140,73,178,69,162,60,157,52,143,58,135,46,129,36,122,39,121,30,110,21,107,11,103,9,100,14,103,2,98,10,92,22,80,8,73,20,66,25,57,26,45,13,35,29,36,37,27,37,22,37,18,41,12,45,16,38,4,43],[114,-22,130,-12,137,-15,142,-11,153,-26,147,-38,136,-34,116,-34],[96,5,106,-6,115,-8,118,4,109,1,104,2],[131,32,141,36,142,43,137,37]]
  for(const b of land){const m=[];for(let i=0;i<b.length;i+=2)m.push([g+p*(.4+.57*(b[i]+168)/348),h*(.4-.2*b[i+1]/80*1.0+.03)]);q.poly(m,'#dbe9cf')}
  q.text('HUMANITY',g+p*.36,h*.08,p*.08,'#fff',{align:'center',weight:700});q.text('Science for',g+p*.36,h*.045,p*.045,'#fff',{align:'center'});q.text('VINFUTURE',g+p*.36,h*.15,p*.05,'#fff',{align:'center'});q.text('GREEN FUTURE',g+p*.98,h*.115,p*.05,'#fff',{align:'right',weight:700});for(const [s,y]of [['USD 7.6 bn',.3],['1.7%',.375],['53,500',.45]]){q.box(g+p*.03,h*(y-.045),p*.3,h*.062,'#fff',2);q.text(s,g+p*.05,h*y-3,p*.062,'#fff',{weight:700,fit:p*.27})}
  for(let i=0;i<9;i++)q.rect(g+p*(.05+.1*i),h*(.72-.05*r()),p*.07,h*.09,'#dce6e6');q.poly([[g+p*.03,h*.9],[g+p*.06,h*.82],[g+p*.36,h*.82],[g+p*.38,h*.9]],'#75c03c');q.rect(g+p*.09,h*.835,p*.25,h*.03,'#1e3a3a');q.poly([[g+p*.52,h*.95],[g+p*.58,h*.9],[g+p*.68,h*.87],[g+p*.83,h*.87],[g+p*.94,h*.92],[g+p*.95,h*.95]],'#b81f25')
}
function sub(q,x,y,w,h){q.c.save();q.c.translate(x,y);q.c.beginPath();q.c.rect(0,0,w,h);q.c.clip();return q}
function diplomacy(q,w,h){
  q.shade(0,0,w,h,[[0,'#dfeaf2'],[.4,'#f3f2ec'],[1,'#efece4']]);const {c}=q
  // 左の曲面は世界、右の平面は日本との関係。
  const flag=(x,y,s,paint)=>{q.line([[x,y-s*.12],[x+s*.1,h*.86]],'#a2a7ab',7);c.save();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+s*.45,y+s*.13,x+s,y);c.lineTo(x+s*1.03,y+s*.58);c.quadraticCurveTo(x+s*.45,y+s*.72,x+s*.04,y+s*.6);c.clip();paint(x,y,s*1.05,s*.72);c.restore()}
  flag(w*.028,h*.18,w*.085,(x,y,a,b)=>{q.rect(x,y,a,b,'#d5202b');q.star(x+a*.48,y+b*.48,b*.28,'#ffd92e')})
  flag(w*.105,h*.06,w*.09,(x,y,a,b)=>{for(let i=0;i<13;i++)q.rect(x,y+i*b/13,a,b/13+1,i%2?'#f6f4ef':'#b8344a');q.rect(x,y,a*.42,b*.5,'#2b3c74')})
  flag(w*.055,h*.34,w*.075,(x,y,a,b)=>{q.rect(x,y,a,b,'#fbfaf6');q.oval(x+a*.5,y+b*.48,b*.24,b*.24,'#cf3341');q.oval(x+a*.5,y+b*.56,b*.2,b*.14,'#2f5aa8')})
  flag(w*.13,h*.27,w*.05,(x,y,a,b)=>{q.rect(x,y,a/3,b,'#34489c');q.rect(x+a/3,y,a/3,b,'#f4f2ec');q.rect(x+a*2/3,y,a/3,b,'#c0424e')})
  flag(w*.13,h*.52,w*.065,(x,y,a,b)=>{q.rect(x,y,a,b,'#fbfaf6');q.oval(x+a*.5,y+b*.45,b*.25,b*.25,'#d3625c')})
  const R='#a6212f';q.text('VIET NAM',w*.235,h*.2,h*.088,R,{weight:800,font:NARROW});q.text('& THE WORLD',w*.235,h*.275,h*.088,R,{weight:800,font:NARROW,fit:w*.135});q.rect(w*.235,h*.295,w*.13,h*.055,R);q.text('ベトナムと世界との関係',w*.24,h*.335,h*.035,'#fff',{weight:700,fit:w*.12})
  for(const [x,y,col,num,a,jp]of [[.205,.41,'#a6212f','194/200','Established diplomatic relations with countries worldwide','世界の200か国のうち194か国と外交関係を樹立しています。'],[.31,.41,'#b28b3e','','',''],[.25,.56,'#b28b3e','180','Maintains relations with the National Assembly / Parliament of approx. countries','約180か国の国民議会・議会と関係を維持しています。'],[.215,.72,'#27418c','500','Participates in more than … including 17 effective FTAs','500以上の二国間および多国間貿易協定に参加。'],[.325,.72,'#a6212f','','','']]){
    q.round(w*x,h*y,w*.045,h*.12,10,null,col,7);q.round(w*x+6,h*y+10,w*.092,h*.105,8,'#fbfaf5');if(num){q.flow(a,w*x+12,h*y+h*.028,w*.083,h*.0115,h*.0135,'#555');q.text(num,w*x+12,h*y+h*.09,h*.032,col,{weight:800});q.text(jp,w*x+12,h*y+h*.105,h*.0125,'#555',{fit:w*.083})}else q.bars(w*x+12,h*y+h*.03,w*.076,5,h*.018,'#7779',x*100|0)
  }
  q.rect(w*.44,h*.105,w*.025,h*.05,'#d5202b');q.star(w*.4525,h*.13,h*.017,'#ffd92e');q.rect(w*.47,h*.105,w*.025,h*.05,'#fff');q.box(w*.47,h*.105,w*.025,h*.05,'#ccc',1);q.oval(w*.4825,h*.13,h*.015,h*.015,'#d3303a')
  q.text('VIET NAM - JAPAN',w*.505,h*.15,h*.08,R,{weight:800,font:NARROW});q.text('DIPLOMATIC RELATIONS',w*.505,h*.225,h*.08,R,{weight:800,font:NARROW,fit:w*.24});q.rect(w*.505,h*.245,w*.13,h*.05,R);q.text('ベトナムと日本との関係',w*.51,h*.282,h*.034,'#fff',{weight:700,fit:w*.12})
  for(let j=0;j<3;j++){for(let i=0;i<6-j;i++){const x=w*(.44+.052*i),y=h*(.36+.165*j),k=(i+j*6)%4;q.rect(x,y,w*.045,h*.095,['#9aa3a6','#b9c7bf','#c43a35','#caa565'][k]);q.oval(x+w*.015,y+h*.04,h*.013,h*.016,'#e6c3a1');q.oval(x+w*.03,y+h*.04,h*.013,h*.016,'#e6c3a1');q.rect(x+w*.009,y+h*.058,w*.012,h*.037,'#29313d');q.rect(x+w*.024,y+h*.058,w*.012,h*.037,'#3b414b')}q.rect(w*.44,h*(.46+.165*j),w*(.31-.052*j),h*.045,'#d9d5cb');for(let i=0;i<6-j;i++)q.bars(w*(.443+.052*i),h*(.468+.165*j),w*.038,2,h*.013,'#6669',i+j*7)}
  for(let i=0;i<14;i++){const x=w*(.8+.18*(i*37%100)/100),y=h*(.06+.75*(i*61%100)/100);c.strokeStyle=['#d9c48a66','#9fc6d666','#a9cdbd66'][i%3];c.lineWidth=7;for(const r of [10,24,40]){c.beginPath();c.arc(x,y,r,0,4.6);c.stroke()}}
}
function flora(q,w,h,seed,n){const r=rng(seed);for(let i=0;i<n;i++){const x=w*r(),y=h*r(),s=6+13*r(),k=['#d5247f','#e85aa6','#b61670','#f07cba'][i%4];for(let j=0;j<4;j++)q.oval(x+s*.6*Math.cos(j*1.57+i),y+s*.6*Math.sin(j*1.57+i),s*.62,s*.42,k,j*1.57+i);if(i%3===0)q.oval(x+s,y+s,s*.7,s*.3,'#2f6b34',r()*3)}}
function hoian(q,w,h){
  q.shade(0,0,w,h,[[0,'#8f5a1e'],[.2,'#d98a2a'],[.75,'#cf7e25'],[.9,'#7a5a2c'],[1,'#2d3f4d']]);const r=rng(9);for(let i=0;i<200;i++)q.oval(w*r(),h*(.72+.16*r()),20*r()+4,8*r()+2,['#5c421d44','#a8702a55','#3a2f2544'][i%3])
  sub(q,0,0,w,h*.24);flora(q,w,h*.24,4,240);q.c.restore();sub(q,0,0,w*.22,h*.62);flora(q,w*.22,h*.62,6,150);q.c.restore()
  let a=[[w*.17,h*.9]];for(let i=1;i<12;i++)a.push([w*(.17+.035*Math.sin(i*1.4)-.004*i),h*(.9-.065*i)]);q.line(a,'#4c3018',22);q.line(a.map(([x,y])=>[x+5,y]),'#7d5128',7);q.rect(w*.05,h*.87,w*.16,h*.09,'#7b4a30');for(let i=0;i<14;i++)q.box(w*(.05+.0228*(i%7)),h*(.87+.045*(i/7|0)),w*.0228,h*.045,'#caa183',2)
}
function cuisine(q,w,h){
  sub(q,0,0,w,h);swirls(q,w,h,12);q.c.restore();q.rect(w*.27,0,w*.46,h,'#8f1838');q.text('VIETNAMESE',w*.5,h*.22,h*.16,'#f0dbb2',{align:'center',weight:800,font:NARROW,fit:w*.38});q.text('CUISINE',w*.5,h*.38,h*.17,'#f0dbb2',{align:'center',weight:800,font:NARROW,fit:w*.3});q.text('by Vietnam Gourmet',w*.5,h*.5,h*.1,'#f0dbb2',{align:'center',font:SCRIPT,style:'italic',fit:w*.34})
  q.oval(w*.5,h*.59,h*.045,h*.045,'#d8b46b');q.text('ベトナムグルメの',w*.5,h*.73,h*.07,'#f0dbb2',{align:'center',weight:600});q.text('ベトナム料理',w*.5,h*.88,h*.12,'#f0dbb2',{align:'center',weight:700})
}
function menu(q,w,h){
  q.rect(0,0,w,h,'#e3d3ae');q.rect(w*.12,h*.015,w*.76,h*.43,'#17305f');logo(q,w*.5,h*.14,w*.42,false);q.text('VIET NAM',w*.5,h*.425,w*.11,'#d92b3c',{align:'center',weight:800,font:NARROW,outline:['#fff',7]})
  const L=[['1 Bánh mì chả lụa – 1900 Yen','Vietnamese pork sausage sandwich','ベトナム風ポークソーセージサンドイッチ'],['2 Bánh mì thịt gà – 1900 Yen','Vietnamese Chicken Sandwich','ベトナム風チキンサンドイッチ'],['3 Phở trộn – 2100 Yen','Mixed Phở – ミックスフォー','ミックスフォー'],['4 Trà chanh – Lemon Tea 1200 Yen','レモンティー',''],['5 Nước dừa – 1500 Yen','Coconut Juice','ココナッツジュース'],['6 Trà sữa – Milk tea – 1300 Yen','ベトナムミルクティー','']]
  L.forEach(([a,b,j],i)=>{const x=w*(.03+.485*(i%2)),y=h*(.47+.175*(i/2|0));q.rect(x,y,w*.46,h*.165,'#f5efdf');q.text(a,x+w*.15,y+h*.027,w*.028,'#c42b2b',{weight:700,fit:w*.3});q.text(b,x+w*.15,y+h*.047,w*.02,'#333',{fit:w*.3});q.text(j,x+w*.15,y+h*.064,w*.02,'#333',{fit:w*.3});q.bars(x+w*.15,y+h*.077,w*.29,6,h*.0125,'#7777',i)
    if(i<2){q.oval(x+w*.075,y+h*.05,w*.062,h*.022,'#c98a42',-.4);q.line([[x+w*.03,y+h*.056],[x+w*.12,y+h*.04]],'#5da14a',6)}else if(i===2){q.oval(x+w*.075,y+h*.05,w*.062,w*.062,'#26282b');q.oval(x+w*.075,y+h*.05,w*.046,w*.046,'#d9a04a')}else{q.poly([[x+w*.045,y+h*.02],[x+w*.105,y+h*.02],[x+w*.097,y+h*.09],[x+w*.053,y+h*.09]],['#d98b2c','#e9efe4','#a6785a'][i-3]);q.line([[x+w*.08,y+h*.03],[x+w*.095,y]],'#c33',4)}})
}
function souvenir(q,w,h){
  q.shade(0,0,w,h,[[0,'#c81f27'],[.5,'#e23330'],[1,'#a9161f']]);for(const [x,y,r]of [[.02,.05,.34],[.09,.02,.27],[.15,.1,.2],[.04,.42,.22],[.2,0,.18],[.0,.72,.16]])for(let i=0;i<6;i++)q.oval(w*x,h*y,h*r*1.25*(1-i/6),h*r*1.25*(1-i/6),['#f0d78c','#c23a5e','#53b9a6','#f3e6c2','#e1a43a','#8f2b52'][i])
  for(const [x,y,s,a,k]of [[.86,.36,.4,.5,'#d9941d'],[.7,.1,.26,.5,'#5b87a6'],[.98,.75,.34,.5,'#b9571e'],[.84,.86,.24,.5,'#c98b1f']]){q.c.save();q.c.translate(w*x,h*y);q.c.scale(1,.62);q.c.rotate(.78);q.rect(-h*s,-h*s,2*h*s,2*h*s,'#2e2a2b');q.rect(-h*s*.84,-h*s*.84,1.68*h*s,1.68*h*s,k);q.c.restore()}
  for(let i=0;i<5;i++)q.oval(w*(.83+.017*i),h*(.33+.03*Math.abs(i-2)),h*.045,h*.02,'#c8352e',i-2);q.line([[w*.865,h*.44],[w*.868,h*.24]],'#2c8a5c',5)
  q.text('Souvenir Shop',w*.1,h*.72,h*.215,'#fff',{weight:700,fit:w*.42});q.oval(w*.146,h*.645,h*.032,h*.032,'#4ab2dd');q.oval(w*.478,h*.645,h*.032,h*.032,'#e8c832');q.text('by Blue Daisy',w*.105,h*.9,h*.13,'#8fd0ec',{font:SCRIPT,style:'italic'});q.text('お土産店',w*.535,h*.73,h*.17,'#fff',{weight:700,fit:w*.15});q.text('ブルーデイジーの',w*.565,h*.53,h*.065,'#fff',{fit:w*.12})
}
function hue(q,w,h){
  const a=w*.42;q.shade(0,0,a,h,[[0,'#123b83'],[.45,'#2f83bd'],[.6,'#e79a4f'],[.68,'#2d6d9d'],[1,'#143b6d']]);q.text('QUANG NINH',a*.5,h*.14,a*.13,'#fff',{align:'center',weight:700,font:SERIF});q.text('LIVE',a*.5,h*.42,a*.24,'#ffffffcc',{align:'center',weight:700});q.bars(a*.14,h*.18,a*.72,5,h*.016,'#fff9',2);q.poly([[a*.42,h*.62],[a*.56,h*.62],[a*.52,h*.645],[a*.45,h*.645]],'#5d2f1f');q.poly([[a*.48,h*.615],[a*.48,h*.55],[a*.55,h*.61]],'#c95d2e');q.bars(a*.14,h*.8,a*.72,8,h*.016,'#fff8',4)
  q.shade(a,0,w-a,h,[[0,'#4a1a6e'],[.22,'#a03f86'],[.4,'#f2b155'],[.56,'#f6cf79'],[.62,'#8c4a2c'],[1,'#c06f31']]);const x=(a+w)/2,b=w-a;q.text('VISIT VIET NAM YEAR',x,h*.09,b*.075,'#f5e6c5',{align:'center',weight:700,fit:b*.86});q.text('HUE 2025',x,h*.19,b*.2,'#ffeec2',{align:'center',weight:800,font:SERIF,fit:b*.84});q.text('ANCIENT CAPITAL,',x,h*.24,b*.075,'#fff',{align:'center',weight:700});q.text('NEW HORIZONS',x,h*.28,b*.075,'#fff',{align:'center',weight:700,fit:b*.84})
  // 午門の二層の楼と石の基壇
  q.rect(a+b*.05,h*.61,b*.9,h*.1,'#a8532d');for(let i=0;i<5;i++)q.rect(a+b*(.16+.16*i),h*.64,b*.055,h*.07,'#4b2016');for(const [y,s]of [[.55,.8],[.49,.52]]){q.rect(x-b*s*.44,h*y,b*s*.88,h*.062,'#c2612a');q.poly([[x-b*s*.56,h*(y+.008)],[x-b*s*.4,h*(y-.035)],[x+b*s*.4,h*(y-.035)],[x+b*s*.56,h*(y+.008)]],'#e0a232','#7d4a18',2);for(let i=0;i<9;i++)q.rect(x-b*s*.42+i*b*s*.1,h*y+h*.012,3,h*.05,'#5b2514')}
  const r=rng(6);for(let i=0;i<420;i++)q.oval(a+b*r(),h*(.73+.27*r()),10*r()+4,7*r()+3,['#d8342f','#f0c03a','#c43f86','#4d8f3f','#f3e5cf','#e2752e'][i%6])
  q.rect(a-b*.04,h*.66,b*.4,h*.3,'#2a86cf');q.oval(a+b*.16,h*.73,b*.07,b*.07,'#f3b62a');q.star(a+b*.16,h*.73,b*.04,'#fff');q.text('QUANG NINH, VIET NAM',a+b*.16,h*.81,b*.032,'#fff',{align:'center',weight:700})
}
function train(q,w,h){
  // 左から藤の花、軒の電飾と COFFEE の看板、正面を向いた赤い機関車。人物は後ろ姿の影だけで表す。
  q.shade(0,0,w,h,[[0,'#3a2416'],[.45,'#7a4520'],[1,'#2a1c16']]);const r=rng(17),{c}=q
  const glow=(x,y,R,a,b='#ffb84a00')=>{const g=c.createRadialGradient(x,y,2,x,y,R);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)}
  q.shade(w*.2,0,w*.36,h*.72,[[0,'#6b3d1c'],[.5,'#a8622a'],[1,'#40261a']]);for(let i=0;i<8;i++){const x=w*(.21+.044*i);q.rect(x,h*.08,w*.036,h*.6,['#8b4d25','#53301c','#9c6a33','#6a3a24'][i%4]);q.rect(x+w*.005,h*(.14+.05*(i%3)),w*.026,h*.11,'#f2c56a');q.line([[x+w*.018,h*(.14+.05*(i%3))],[x+w*.018,h*(.25+.05*(i%3))]],'#5a331c',4)}
  for(let i=0;i<500;i++)q.oval(w*(.55+.42*r()),h*.2*r()*r()*2,w*.012*r()+4,8,['#24471f','#3d6b2a','#16301a','#6f8f3c'][i%4],r()*3)
  q.poly([[w*.14,h*.25],[w*.31,h*.36],[w*.31,h*.385],[w*.14,h*.29]],'#3f79a8');for(let i=0;i<70;i++)q.oval(w*(.19+.1*r()),h*(.39+.16*r()),13,13,['#ffb347','#ff7a2f','#ffe08a','#e6452e'][i%4])
  for(let i=0;i<90;i++)q.oval(w*(.285+.035*r()),h*(.33+.08*r()),7,7,i%2?'#ff5a55':'#ffc2b0')
  // 線路と砂利
  q.poly([[w*.5,h],[w*.66,h*.62],[w*.98,h*.62],[w,h]],'#57493f');for(let i=0;i<420;i++)q.oval(w*(.55+.45*r()),h*(.68+.32*r()),6,4,['#8f8274','#3d332c','#6d6054'][i%3]);for(let i=0;i<9;i++)q.line([[w*(.67-.018*i),h*(.64+.045*i)],[w*(.95+.006*i),h*(.64+.045*i)]],'#a08b72',9);for(const [a,b]of [[.7,.56],[.9,.95]]){q.line([[w*a,h*.61],[w*b,h]],'#efe6d8',10);q.line([[w*a+8,h*.61],[w*b+12,h]],'#6d6054',5)}
  // 機関車
  q.shade(w*.6,h*.14,w*.38,h*.5,[[0,'#a52a1c'],[.6,'#8b1a16'],[1,'#4c1210']]);q.poly([[w*.6,h*.15],[w*.64,h*.07],[w*.94,h*.07],[w*.98,h*.15]],'#6f1714');for(const x of [.63,.82]){q.rect(w*x,h*.17,w*.13,h*.13,'#ecd08a');q.shade(w*x+6,h*.17+6,w*.13-12,h*.13-12,[[0,'#8aa0a0'],[1,'#e9c777']]);q.box(w*x,h*.17,w*.13,h*.13,'#3d0f0e',8)}
  q.poly([[w*.655,h*.35],[w*.79,h*.6],[w*.925,h*.35],[w*.885,h*.35],[w*.79,h*.525],[w*.695,h*.35]],'#f6ece0');q.rect(w*.705,h*.315,w*.17,h*.045,'#1c1a1a');q.text('D12E-639',w*.79,h*.351,h*.036,'#f4ead8',{align:'center',weight:700});q.rect(w*.6,h*.6,w*.38,h*.035,'#cfc2ae')
  for(const x of [.635,.945]){glow(w*x,h*.5,h*.2,'#ffd27acc');glow(w*x,h*.5,h*.055,'#fffdf0','#ffe9a000')}
  // 電飾の列と時計の看板
  for(let i=0;i<7;i++){const x=w*(.44+.021*i),l=.34+.2*r();for(let j=0;j<40;j++)q.oval(x+(r()-.5)*20,h*l*j/40,5+3*r(),5+3*r(),['#ffe27a','#ffc93c','#fff3b8'][j%3])}
  q.oval(w*.25,h*.105,h*.1,h*.1,'#dfe6ea');q.oval(w*.25,h*.105,h*.086,h*.086,'#28333d');for(let i=0;i<12;i++)q.line([[w*.25+h*.068*Math.cos(i*TAU/12),h*.105+h*.068*Math.sin(i*TAU/12)],[w*.25+h*.08*Math.cos(i*TAU/12),h*.105+h*.08*Math.sin(i*TAU/12)]],'#e9eef0',3);q.line([[w*.25,h*.105],[w*.25+h*.05,h*.075]],'#e9eef0',4);q.text('COFFEE',w*.25,h*.145,h*.03,'#e2559a',{align:'center',weight:700})
  q.round(w*.265,h*.47,w*.115,h*.085,8,'#1f6fc4','#9fd4ff',4);q.text('COFFEE',w*.322,h*.545,h*.045,'#f3fbff',{align:'center',weight:800})
  for(let i=0;i<2600;i++){const x=w*(.0+.185*r()),y=h*(.72*Math.pow(r(),1.25))*(.7+.3*Math.sin(x*.05));q.oval(x,y,7+4*r(),6+3*r(),['#e88fb6','#c9567f','#f6c9d8','#8c3f86','#d873a2'][i%5])}
  // 線路脇の人の影
  for(let i=0;i<13;i++){const x=w*(.025+.045*i),y=h*(.6+.05*(i%3)),t=h*(.17-.003*i);q.poly([[x-t*.34,h],[x-t*.3,y+t*.4],[x-t*.12,y+t*.27],[x+t*.12,y+t*.27],[x+t*.3,y+t*.4],[x+t*.34,h]],['#16151b','#5e2f2a','#24303c','#3a2a22','#1d1a1a'][i%5]);q.oval(x,y+t*.09,t*.145,t*.18,'#120e0d');if(i%3===0){q.line([[x+t*.25,y+t*.45],[x+t*.42,y+t*.05]],'#b07a55',t*.09);q.rect(x+t*.36,y-t*.12,t*.13,t*.2,'#dfe9ef')}}
  glow(w*.62,h*.52,h*.42,'#ff9b2f66')
}
// 角の横長画面。蓮を刺した薄布を開ける人影の場面を静止画として描く。
function curtain(q,w,h){
  q.shade(0,0,w,h,[[0,'#3aa8cf'],[.6,'#8fdcec'],[1,'#4fb4cf']]);const r=rng(77),{c}=q
  for(let i=0;i<30;i++)q.rect(w*(.42+.58*i/30),0,w*.011,h,i%2?'#ffffff33':'#1d6f9933');q.shade(0,h*.86,w,h*.14,[[0,'#17303c00'],[1,'#10232c']])
  q.shade(0,0,w*.42,h,[[0,'#1b2f3c'],[1,'#0b141a']]);q.rect(w*.23,h*.03,w*.17,h*.8,'#8fd0e2');q.rect(w*.305,0,w*.018,h*.86,'#13222b');q.rect(w*.23,h*.42,w*.17,h*.018,'#13222b');for(let i=0;i<9;i++)q.line([[w*(.02+.02*i),0],[w*(.015+.022*i),h*.95]],i%2?'#0c171d':'#2c4653',9)
  for(let i=0;i<13;i++){const x=w*(.5+.038*i),y=h*(.2+.4*r());q.curve(x,h*.9,x+w*.02*(r()-.5),h*.6,x+w*.03*(r()-.5),y,'#4e7f86',4);if(i%3===2){q.oval(x,y+h*.03,w*.045,h*.035,'#5d9aa6cc',.3)}else{for(let j=-2;j<3;j++)q.oval(x+j*w*.008,y-Math.abs(j)*-4,w*.009,h*.04,['#d8332f','#e85a49','#b8242a'][(j+2)%3],j*.35)}}
  c.save();c.fillStyle='#07090c';c.beginPath();c.moveTo(w*.1,h);c.quadraticCurveTo(w*.09,h*.55,w*.16,h*.36);c.lineTo(w*.235,h*.36);c.quadraticCurveTo(w*.29,h*.5,w*.27,h);c.fill();c.restore()
  q.oval(w*.2,h*.235,w*.042,h*.08,'#07090c');q.oval(w*.183,h*.26,w*.042,h*.1,'#07090c');q.line([[w*.23,h*.42],[w*.32,h*.4],[w*.4,h*.28]],'#07090c',h*.055);q.line([[w*.24,h*.46],[w*.33,h*.52],[w*.42,h*.42]],'#07090c',h*.05)
  q.text('Vietnam',w*.05,h*.93,h*.085,'#f4f8f8',{font:SCRIPT,weight:700});q.bars(w*.07,h*.955,w*.13,1,h*.02,'#e6f0f0aa',2)
}
function history(q,w,h){
  q.rect(0,0,w,h,'#d9723a');q.shade(w*.02,h*.05,w*.96,h*.8,[[0,'#6fb1dc'],[.4,'#dfe9e4'],[.5,'#e8d8b2'],[1,'#d8a15c']]);const r=rng(44)
  for(let i=0;i<36;i++){const x=w*(.03+.94*i/36);q.oval(x,h*(.36+.02*(i%3)),w*.028,h*.055,['#3f7f46','#2f6a3d','#5a9450'][i%3])}
  q.rect(w*.42,h*.42,w*.17,h*.24,'#c62a27');q.box(w*.42,h*.42,w*.17,h*.24,'#e9c069',5);q.star(w*.505,h*.54,h*.06,'#ffd92e');for(let i=0;i<6;i++){q.oval(w*(.445+.024*i),h*.385,h*.017,h*.022,'#f0d2af');q.rect(w*(.437+.024*i),h*.4,w*.016,h*.04,'#f7f5ef')}
  for(let i=0;i<22;i++){const x=w*(.04+.94*r()),y=h*(.3+.15*r());q.line([[x,y+h*.24],[x,y-h*.1]],'#7b5b35',3);q.rect(x,y-h*.1,w*.022,h*.045,'#d2202a');q.star(x+w*.011,y-h*.078,h*.013,'#ffd92e')}
  for(let j=0;j<9;j++)for(let i=0;i<64;i++)q.poly([[w*(.025+.95*i/64),h*(.85-.02*j)],[w*(.03+.95*i/64),h*(.8-.021*j)],[w*(.037+.95*i/64),h*(.8-.021*j)],[w*(.041+.95*i/64),h*(.85-.02*j)]],['#f7efe0','#3f6a9d','#e0a35a','#efe2c6','#c94f3d'][(i*7+j*3)%5])
  q.text('THE BIRTH OF THE DEMOCRATIC REPUBLIC OF VIET NAM',w*.03,h*.94,h*.055,'#a81f1f',{weight:700,font:NARROW,fit:w*.7})
}
function film(q,w,h){
  q.rect(0,0,w,h,'#02050f');const {c}=q,g=c.createRadialGradient(w*.35,h*.75,h*.2,w*.35,h*.75,h*1.02);g.addColorStop(0,'#1c4fae');g.addColorStop(.8,'#0b2560');g.addColorStop(.96,'#2f7ee0');g.addColorStop(1,'#02050f00');q.oval(w*.35,h*.75,h,h,g);const r=rng(23)
  for(let i=0;i<110;i++){const a=r()*TAU,d=h*.86*Math.sqrt(r());q.oval(w*.35+d*Math.cos(a),h*.75+d*Math.sin(a),h*.1*r(),h*.022*r()+2,'#dcecff2e',a)}
  for(let i=0;i<300;i++){const a=-.4+r()*.9,d=h*(.35+.58*r());q.oval(w*.35+d*Math.cos(a),h*.75+d*Math.sin(a),2.2*r()+.6,2.2*r()+.6,'#ffd67e')}
  q.text('And as Viet Nam keeps moving forward',w*.5,h*.86,h*.054,'#fff',{align:'center',weight:600});q.text('そして、ベトナムが前進し続ける中で',w*.5,h*.94,h*.048,'#fff',{align:'center',weight:600})
}
function painter(q,w,h){
  q.rect(0,0,w,h,'#e9e8e6');q.text('20TH CENTURY MODERN VIETNAMESE ART',w*.5,h*.1,h*.056,'#33363c',{align:'center',weight:700,fit:w*.9});q.text('20世紀のベトナム近代美術',w*.5,h*.165,h*.05,'#33363c',{align:'center',weight:600})
  for(const [k,name,jp]of [[0,'(VIETNAMESE, 1907–2001)','レ・フォー'],[1,'(VIETNAMESE, 1906–1980)','マイ・チュン・トゥ']]){const x=w*(.04+.5*k);q.text(name,x,h*.25,h*.03,'#44474d',{weight:600});q.text('Master of Modern Vietnamese Art',x,h*.29,h*.027,'#44474d');q.rect(x,h*.32,w*.1,h*.19,'#777a7c');q.oval(x+w*.05,h*.39,w*.02,h*.035,'#d2d0cc');q.rect(x+w*.02,h*.43,w*.06,h*.08,'#2e3032');q.text('Biography',x,h*.57,h*.025,'#33363c',{weight:700});q.bars(x,h*.59,w*.12,5,h*.028,'#6b6e74aa',k);q.bars(x,h*.77,w*.12,6,h*.028,'#6b6e74aa',k+4);q.text(jp,x+w*.36,h*.25,h*.036,'#33363c',{weight:700,fit:w*.09});q.bars(x+w*.36,h*.29,w*.085,16,h*.028,'#6b6e74aa',k+8)}
}
function canvasArt(q,w,h){q.shade(0,0,w,h,[[0,'#6a5a34'],[1,'#a18a4d']]);const r=rng(3);for(let i=0;i<70;i++)q.oval(w*r(),h*r(),22*r()+5,12*r()+4,['#c7a24d66','#53683d66','#8d3f2f55'][i%3]);for(const [x,y,s]of [[.36,.3,1],[.62,.22,.9]]){q.oval(w*x,h*y,w*.07*s,h*.06*s,'#e9c79d');q.oval(w*x,h*(y-.03),w*.08*s,h*.045*s,'#241c1b');q.poly([[w*(x-.15*s),h*.95],[w*(x-.08*s),h*(y+.07)],[w*(x+.08*s),h*(y+.07)],[w*(x+.17*s),h*.95]],s===1?'#22304a':'#d9a24b')}q.oval(w*.5,h*.9,w*.36,h*.1,'#d8b24a')}
function relief(q,w,h){
  q.shade(0,0,w,h,[[0,'#dfe7e2'],[.4,'#b9cfcf'],[1,'#8fae6f']]);const {c}=q
  for(let i=0;i<40;i++){const x=w*i/40,y=h*(.1+.1*(i%3));c.strokeStyle=['#8fb6c9','#d8b46b','#f3efe0'][i%3];c.lineWidth=5;c.beginPath();c.arc(x,y,16+(i%4)*7,Math.PI*.9,TAU*.95);c.stroke()}
  for(let i=0;i<18;i++){const x=w*(i+.3)/18;q.poly([[x-60,h*.62],[x,h*(.24+.08*(i%3))],[x+70,h*.62]],['#4f8a86','#6b9f8c','#3c7178'][i%3],'#2f4e50')}
  for(let j=0;j<8;j++)q.curve(0,h*(.62+.05*j),w*.5,h*(.55+.055*j),w,h*(.63+.05*j),['#7fa64a','#c2b451','#4f8a3d'][j%3],h*.035)
  for(let i=0;i<8;i++){const x=w*(.06+.125*i),s=h*.34;q.rect(x,h*.62,s*.8,s*.42,'#b64a2e');q.poly([[x-s*.14,h*.63],[x+s*.12,h*.46],[x+s*.68,h*.46],[x+s*.94,h*.63]],'#c9623c','#5a2a1c',2.5);for(let k=0;k<4;k++)q.rect(x+s*(.08+.2*k),h*.66,s*.07,s*.26,'#5a2a1c');if(i%2)tree(q,x+s*1.25,h*.88,s*1.1,'#4d8d45');else for(let k=0;k<3;k++)q.poly([[x+s*(1.1+.2*k),h*.85],[x+s*(1.1+.2*k),h*.5],[x+s*(1.3+.2*k),h*.55],[x+s*(1.15+.2*k),h*.63]],k%2?'#d9a93b':'#b8322f')}
}
function harbour(q,w,h){q.rect(0,0,w,h,'#17212e');const r=rng(29);for(let i=0;i<120;i++){const x=w*r(),y=h*(.25+.75*r()),a=.7+.6*r(),s=h*(.15+.12*r());q.c.save();q.c.translate(x,y);q.c.rotate(a);q.poly([[-s*1.5,0],[-s,-s*.32],[s,-s*.32],[s*1.5,0],[s,s*.32],[-s,s*.32]],['#3f7f8c','#8a5a37','#b9c0ba','#5c3528','#2f5f6d'][i%5]);for(let k=-3;k<4;k++)q.rect(k*s*.27,-s*.3,s*.09,s*.6,['#d8c9a6','#6e4a30','#c43f33'][i%3]);q.c.restore()}for(let i=0;i<46;i++){const x=w*i/46;for(let j=0;j<9;j++)q.curve(x,h*.02,x+(j-4)*10,h*.1,x+(j-4)*17,h*(.2+.06*Math.abs(j-4)),j%2?'#7b8d33':'#c2a042',5)}}
function schedule(q,w,h){q.rect(0,0,w,h,'#f6f7f4');emblem(q,w*.25,h*.1,w*.12);const a=w*.25;['Water Puppetry','Vietnamese Traditional Music'].forEach((s,i)=>q.text(s,a,h*(.2+.05*i),h*.038,'#1f2f4d',{align:'center',weight:700,fit:w*.44}));['13:30','15:00','16:30','17:30'].forEach((s,i)=>q.text(s,a,h*(.3+.04*i),h*.034,'#cc2b2b',{align:'center',weight:700}));q.text('水上人形劇',a,h*.49,h*.045,'#1f2f4d',{align:'center',weight:700});q.text('ベトナム伝統音楽',a,h*.545,h*.045,'#1f2f4d',{align:'center',weight:700});['13:30','15:00','16:30','17:30'].forEach((s,i)=>q.text(s,a,h*(.6+.04*i),h*.034,'#cc2b2b',{align:'center',weight:700}));q.poly([[w*.12,h*.86],[w*.17,h*.79],[w*.33,h*.79],[w*.38,h*.86]],'#c84a35');q.rect(w*.15,h*.86,w*.2,h*.07,'#8f2a28');q.rect(w*.03,h*.93,w*.44,h*.05,'#3f9ad0');for(const x of [.08,.42]){q.oval(w*x,h*.83,w*.03,h*.035,'#f6efe4');q.rect(w*(x-.028),h*.865,w*.056,h*.08,'#cf3f3a');q.rect(w*(x-.03),h*.785,w*.06,h*.02,'#dfb03a')}
  q.line([[w*.5,h*.03],[w*.5,h*.97]],'#ccc',2);['Bánh mì Chả lụa','Bánh mì Thịt gà','Phở Trộn','Trà chanh','Trà sữa','Cà phê'].forEach((s,i)=>{q.oval(w*.57,h*(.12+.14*i),w*.04,h*.03,['#c98a42','#b8743a','#4b8f4a','#d99a33','#a6785a','#4a3022'][i]);q.text(s,w*.64,h*(.11+.14*i),h*.028,'#333',{weight:700});q.bars(w*.64,h*(.125+.14*i),w*.2,2,h*.022,'#7777',i)});q.round(w*.79,h*.4,w*.19,h*.2,8,'#f3d52a');q.text('TAKE-OUT ONLY',w*.885,h*.5,h*.024,'#c22',{align:'center',weight:700,fit:w*.17})}
// 会期中の写真（案内板の正面）と照合。品名、訳、値段、並び、矢印の位置。
const TAKEOUT=[[.09,.13,.173,.078,'Bánh mì Chả lụa','Vietnamese Pork Sausage Sandwich','ベトナム風ポークソーセージサンドイッチ','1900¥','#c98a42'],[.467,.13,.552,.07,'Bánh mì Thịt gà','Vietnamese Chicken Sandwich','ベトナム風チキンサンドイッチ','1900¥','#b8743a'],[.794,.13,.863,.065,'Phở Trộn','Mixed Phở','ミックスフォー','2100¥','#4b8f4a'],
  [.172,.3,.216,.265,'Trà Chanh','Lemon Tea','レモンティー','1200¥','#d99a33'],[.382,.3,.426,.263,'Trà Sữa','Milk Tea','ミルクティー','1300¥','#a6785a'],[.584,.3,.62,.257,'Cà phê Sữa Việt Nam (Đá/Nóng)','Vietnamese Milk Coffee (Iced/Hot)','ベトナムミルクコーヒー（アイス/ホット）','1500¥ / 1200¥','#4a3022'],
  [.26,.49,.334,.455,'Nước Dừa','Coconut Water','ココナッツウォーター','1500¥','#8ab98a'],[.519,.49,.556,.45,'Cà phê Đen Việt Nam (Đá/Nóng)','Vietnamese Black Coffee (Iced/Hot)','ベトナムブラックコーヒー（アイス/ホット）','1400¥ / 900¥','#2c2320']]
function arrows(q,w,h){q.rect(0,0,w,h,'#f4f5f0');for(const [x,y,u,v,a,b,j,yen,k]of TAKEOUT){q.oval(w*x,h*y,w*(y>.2&&k!=='#8ab98a'?.022:.05),h*.052,k);const fit=w*(u>.8?.13:v>.2?.3:u<.2?.23:.18);q.text(a,w*u,h*(v+.009),h*.025,'#333',{weight:700,fit});[b,j,yen].forEach((s,i)=>q.text(s,w*u,h*(v+.032+.0235*i),h*.02,'#444',{fit}))}
  q.line([[w*.37,h*.61],[w*.37,h*.91]],'#555',2);q.text('Exhibition',w*.203,h*.685,h*.075,'#222',{align:'center',weight:700,fit:w*.24});q.text('展示',w*.205,h*.77,h*.06,'#222',{align:'center'});q.poly([[w*.117,h*.855],[w*.165,h*.8],[w*.165,h*.835],[w*.298,h*.835],[w*.298,h*.875],[w*.165,h*.875],[w*.165,h*.91]],'#2443b8')
  q.text('Restaurant',w*.545,h*.675,h*.075,'#222',{align:'center',weight:700,fit:w*.26});q.text('Take-out only',w*.55,h*.76,h*.058,'#222',{align:'center',weight:600,fit:w*.27});q.text('レストラン',w*.555,h*.835,h*.055,'#222',{align:'center',fit:w*.2});q.text('テイクアウトのみ',w*.555,h*.905,h*.046,'#222',{align:'center',fit:w*.26});q.poly([[w*.907,h*.745],[w*.855,h*.69],[w*.855,h*.725],[w*.733,h*.725],[w*.733,h*.765],[w*.855,h*.765],[w*.855,h*.8]],'#e04a40')}
function notes(q,w,h){q.rect(0,0,w,h,'#f8f8f4');q.text('ベトナムの楽器“クロンプット”に挑戦してみよう！',w*.5,h*.13,h*.075,'#223',{align:'center',weight:700,fit:w*.92});q.text('クロンプット',w*.06,h*.28,h*.095,'#223',{weight:700});q.text('klông pút',w*.1,h*.36,h*.05,'#223');q.text('触れずに演奏できる唯一の楽器です。',w*.05,h*.44,h*.048,'#223',{fit:w*.42});q.text('It is the only instrument that can be played without touching.',w*.05,h*.51,h*.045,'#223',{fit:w*.44});q.text('楽器にはさわらないでね！',w*.62,h*.27,h*.05,'#223',{weight:700,fit:w*.33});q.text('DO NOT TOUCH',w*.66,h*.35,h*.055,'#223',{weight:700});q.c.strokeStyle='#d22';q.c.lineWidth=h*.022;q.c.beginPath();q.c.arc(w*.56,h*.3,h*.075,0,TAU);q.c.stroke();q.line([[w*.53,h*.24],[w*.59,h*.36]],'#d22',h*.022);for(let i=0;i<9;i++)q.line([[w*(.12+.03*i),h*.68],[w*(.16+.03*i),h*.6]],'#8d6230',7);q.line([[w*.12,h*.68],[w*.12,h*.88]],'#6d4a22',5);q.line([[w*.4,h*.64],[w*.4,h*.86]],'#6d4a22',5);q.text('ポイント！Tips！',w*.75,h*.6,h*.058,'#223',{align:'center',weight:700});q.text('指の隙間から出る空気で音を鳴らします。',w*.53,h*.68,h*.045,'#223',{fit:w*.43});q.text('ふっくら手を合わせてね！',w*.53,h*.75,h*.045,'#223');q.text('Make a sound using the air that comes out from between your fingers.',w*.53,h*.83,h*.04,'#223',{weight:700,fit:w*.44});q.text('Bring your hands together puffy!',w*.53,h*.9,h*.04,'#223',{weight:700})}
function request(q,w,h){q.rect(0,0,w,h,'#eef2f4');q.rect(w*.03,h*.04,w*.94,h*.22,'#62b1dd');q.text('水上人形劇・伝統音楽演奏鑑賞のお客様へ',w*.5,h*.13,h*.07,'#17365b',{align:'center',weight:700,fit:w*.88});q.text('ベトナム館からのお願い',w*.5,h*.22,h*.07,'#17365b',{align:'center',weight:700});q.text('このエリアは通常は、展示エリアです。',w*.08,h*.38,h*.06,'#222',{weight:600,fit:w*.7});q.text('開始20分前からの待機（立ち・座り',w*.08,h*.49,h*.075,'#cc2b30',{weight:700,fit:w*.84});q.text('とも）による場所取りはかたく',w*.08,h*.59,h*.075,'#cc2b30',{weight:700,fit:w*.72});q.text('お断りいたします。',w*.08,h*.69,h*.075,'#cc2b30',{weight:700});q.text('多くの皆様がお楽しみいただけるよう、',w*.08,h*.79,h*.055,'#222',{weight:600,fit:w*.7});q.text('ご理解・ご協力よろしくお願いいたします。',w*.08,h*.87,h*.055,'#222',{weight:600,fit:w*.76});q.text('ベトナム館 館長',w*.92,h*.95,h*.05,'#222',{align:'right',weight:600})}
function silk(q,w,h){const p=w/4;['#f3efe9','#f6cfd4','#f7e3a0','#e2f1ee'].forEach((bg,k)=>{q.rect(k*p,0,p,h,bg);const r=rng(k+51);for(let i=0;i<96;i++){const x=k*p+p*r(),y=h*r(),s=4+7*r();for(let j=0;j<5;j++)q.oval(x+s*.6*Math.cos(j*1.257),y+s*.6*Math.sin(j*1.257),s*.5,s*.4,['#cf3158','#e05d86','#c83b2c','#5a74b8'][k],j*1.257);q.oval(x,y,s*.3,s*.3,'#f3c64a');q.curve(x,y,x+s*2,y+s,x+s*2.6,y+s*2.4,'#3e7d4a',2)}for(let j=0;j<8;j++)q.rect(k*p+p*j/8,0,2,h,'#5a2f2f77')})}
function scroll(q,w,h){const p=w/4;for(let k=0;k<4;k++){const x=k*p,cap=['#8d2432','#c4552a','#56508c','#4d7a5c'][k];q.shade(x,0,p,h,[[0,'#ffd98a'],[.7,'#fff0cc'],[1,'#fff6df']]);q.rect(x,0,p,h*.09,cap);q.rect(x,h*.88,p,h*.12,cap);for(let i=0;i<14;i++){q.c.strokeStyle='#f1cf8b';q.c.lineWidth=2.4;q.c.beginPath();q.c.arc(x+p*(i+.5)/14,h*.94,p*.03,0,4.8);q.c.stroke()}const c='#7b4a2a',X=x+p*.5
  if(k===0){q.oval(X,h*.5,p*.16,h*.07,c,-.3);q.curve(X-p*.1,h*.5,X-p*.36,h*.34,X-p*.1,h*.24,c,12);q.curve(X-p*.1,h*.52,X-p*.34,h*.42,X-p*.22,h*.28,c,9);q.oval(X+p*.18,h*.43,p*.05,h*.022,c)}else if(k===1){q.oval(X,h*.45,p*.1,h*.05,c);q.oval(X,h*.38,p*.055,h*.03,c);q.rect(X-p*.09,h*.47,p*.18,h*.12,c);q.oval(X+p*.18,h*.52,p*.08,h*.035,c)}else if(k===2){for(let j=0;j<7;j++)q.curve(X,h*.66,X+(j-3)*p*.06,h*.5,X+(j-3)*p*.12,h*(.36+.02*Math.abs(j-3)),c,6);q.oval(X,h*.68,p*.2,h*.02,c)}else for(const [a,b]of [[-.12,.4],[.13,.5],[0,.6]]){q.oval(X+a*p,h*b,p*.09,h*.03,c);q.oval(X+a*p+p*.08,h*(b-.03),p*.04,h*.018,c);q.line([[X+a*p,h*b],[X+a*p,h*(b+.05)]],c,5)}}}
function valance(q,w,h){q.shade(0,0,w,h,[[0,'#8d1420'],[1,'#a81a26']]);q.rect(0,0,w,h*.07,'#e7b92e');q.rect(0,h*.28,w,h*.025,'#e7b92e');for(const x of [.12,.31,.5,.69,.88]){q.curve(w*(x-.05),h*.2,w*x,h*.09,w*(x+.05),h*.2,'#d9b03c',5)}
  const dragon=(x,s)=>{const p=[];for(let i=0;i<15;i++)p.push([x+s*(i-7)*h*.043,h*(.54+.085*Math.sin(i*.95))]);q.line(p,'#d9a92f',h*.055);q.line(p,'#53a3a0',h*.018);q.oval(x+s*h*.34,h*.47,h*.05,h*.045,'#efc748');for(let i=0;i<5;i++)q.oval(x+s*(i-3)*h*.12,h*.72,h*.05,h*.02,['#4b9bbb','#dd6a93','#e9d9a0'][i%3])};dragon(w*.17,1);dragon(w*.83,-1)
  q.oval(w*.5,h*.54,h*.1,h*.1,'#e9c03d');q.oval(w*.5,h*.54,h*.06,h*.06,'#c42a2d');for(const s of [-1,1])for(let i=0;i<4;i++)q.curve(w*.5+s*h*.1,h*(.46+.05*i),w*.5+s*h*.3,h*(.36+.09*i),w*.5+s*h*.42,h*(.46+.05*i),['#e9c03d','#5db0b5','#e88aa4','#e9c03d'][i],8)
  for(const x of [.33,.67]){q.rect(w*x-h*.06,h*.29,h*.12,h*.55,'#b8202a');q.box(w*x-h*.06,h*.29,h*.12,h*.55,'#e7b92e',4)}q.rect(0,h*.82,w,h*.18,'#e2a81f');for(let i=0;i<w/5;i++)q.rect(i*5,h*.85,2,h*.15,'#a8700f')}
function crowd(q,w,h){const n=12;for(let i=0;i<24;i++)landscape(q,i%n*w/n,(i/n|0)*h/2,w/n-3,h/2-3,i)}
function craft(q,w,h){q.shade(0,0,w,h,[[0,'#f3dfae'],[1,'#e4c98a']]);const r=rng(61);for(let i=0;i<300;i++){const x=w*r(),y=h*r()*.95,s=13+10*r();for(let j=0;j<14;j++)q.line([[x,y],[x+s*Math.cos(j*.45),y+s*Math.sin(j*.45)]],j%2?'#c1141f':'#e23a37',4);q.oval(x,y,s*.3,s*.3,'#8f0f19')}}
function terrace(q,w,h){q.shade(0,0,w,h,[[0,'#16341a'],[.4,'#7d9a24'],[1,'#c3b131']]);for(let j=0;j<26;j++){const y=h*(.05+.038*j);q.c.strokeStyle=['#2f5d1f','#a9bd36','#dccb48','#587c22'][j%4];q.c.lineWidth=h*.028;q.c.beginPath();for(let i=0;i<=24;i++){const x=w*i/24,v=y+h*.05*Math.sin(i*.42+j*.35)+h*.03*Math.sin(i*1.1+j);i?q.c.lineTo(x,v):q.c.moveTo(x,v)}q.c.stroke()}q.shade(0,0,w*.42,h,[[0,'#0d2417f2'],[.6,'#143a22aa'],[1,'#1d4a2600']],true);for(let i=0;i<26;i++){const x=w*(.02+.014*i),t=h*(.16+.05*(i%4));q.poly([[x-w*.018,h*.34],[x,h*.34-t],[x+w*.018,h*.34]],['#1b4a2c','#0f3320','#2a6238'][i%3])}q.shade(w*.36,0,w*.64,h*.5,[[0,'#eef4ee'],[.45,'#dfe9dfdd'],[1,'#dfe9df00']]);q.c.strokeStyle='#b99a52';q.c.lineWidth=9;for(const x of [.71,.88]){q.c.beginPath();q.c.arc(w*x,h*.2,h*.075,.6,x<.8?5.6:6.9);q.c.stroke()}q.text('A',w*.77,h*.25,h*.13,'#2f9a83',{font:SERIF});q.text('CAO FINE JEWELLERY',w*.8,h*.34,h*.034,'#8d6b2f',{align:'center',fit:w*.3})}
function paper(q,w,h){q.rect(0,0,w,h,'#23694a');for(let i=0;i<9;i++)q.poly([[w*(i/9),h],[w*(i/9+.02),h*(.55+.12*(i%3))],[w*(i/9+.09),h*(.5+.1*(i%2))],[w*(i/9+.12),h]],['#d95432','#e6a33c','#2f8d8a','#c13b30'][i%4]);for(let i=0;i<4;i++)arches(q,w*(.12+.26*i),h,h*.2);q.poly([[w*.3,h*.4],[w*.5,h*.1],[w*.52,h*.1],[w*.75,h*.4]],null,'#d23f32',6);q.line([[w*.05,h*.42],[w*.95,h*.42]],'#d23f32',9)}
function plaque(q,w,h){q.shade(0,0,w,h,[[0,'#3f4245'],[1,'#5a5d60']]);q.oval(w*.45,h*.42,w*.27,w*.27,'#14233d');emblem(q,w*.45,h*.42,w*.5);q.c.globalCompositeOperation='color';q.rect(0,0,w,h,'#c9ab63');q.c.globalCompositeOperation='source-over';q.text('VIET NAM',w*.5,h*.9,w*.13,'#c9ab63',{align:'center',weight:700,font:NARROW})}
const list=[
  ['groups',1040,1060,groups],['brand',900,700,brand],['arches',900,330,archBand],['street',2000,700,street],['greeting',1300,1060,greeting],['faces',960,420,faces],
  ['city0',360,620,city(0)],['city1',360,620,city(1)],['city2',360,620,city(2)],['city3',360,620,city(3)],['city4',360,620,city(4)],
  ...GOODS.map((_,i)=>['goods'+i,300,290,goods(i)]),
  ['farm',2000,1160,farm],['innovate',600,560,innovate],['future',760,900,future],['sponsors',1500,640,sponsors],['diplomacy',1960,800,diplomacy],
  ['hoian',760,640,hoian],['cuisine',700,300,cuisine],['menu',400,660,menu],['souvenir',900,300,souvenir],['hue',900,860,hue],['train',1200,760,train],['history',900,430,history],['film',640,360,film],
  ['painter',900,620,painter],['canvasArt',220,300,canvasArt],['relief',1500,190,relief],['harbour',1300,260,harbour],['schedule',420,300,schedule],['arrows',400,290,arrows],['notes',420,280,notes],['request',400,280,request],
  ['silk',512,160,silk],['scroll',640,400,scroll],['valance',900,250,valance],['cards',960,150,crowd],['craft',700,230,craft],['terrace',700,560,terrace],['paper',420,560,paper],['curtain',420,340,curtain],['plaque',220,200,plaque],
  ['view',480,900,(q,w,h)=>{for(let i=0;i<3;i++){landscape(q,0,h*i/3,w,h/3-10,i+[2,0,1][i]);q.rect(0,h*(i+1)/3-10,w,10,'#0a0c10')}}]
]
// 4096角の一枚に収め、携帯では半分の画素で描く。並びの上端（スカイライン）が最も低い所へ順に置く。
export const SIZE=4096
const DENSITY=.835,GAP=6,placed=new Map()
{
  let sky=[[0,4]]
  for(const [name,dw,dh,draw]of [...list].sort((a,b)=>b[2]-a[2]||b[1]-a[1])){
    const w=Math.round(dw*DENSITY),h=Math.round(dh*DENSITY),need=w+GAP;let best=null
    for(let i=0;i<sky.length;i++){
      const x=sky[i][0];if(x+need>SIZE)break
      let y=0;for(let j=i;j<sky.length&&sky[j][0]<x+need;j++)y=Math.max(y,sky[j][1])
      if(!best||y<best.y)best={x,y}
    }
    const {x,y}=best,end=x+need;let after=4
    for(const [sx,sy]of sky)if(sx<=end)after=sy
    placed.set(name,{x:x+3,y,w,h,dw,dh,draw})
    sky=[...sky.filter(([sx])=>sx<x),[x,y+h+GAP],...(sky.some(([sx])=>sx===end)||end>=SIZE?[]:[[end,after]]),...sky.filter(([sx])=>sx>=end)]
  }
  placed.height=Math.max(...[...placed.values()].map(r=>r.y+r.h))
}
export const usedHeight=placed.height
export const regions=Object.fromEntries([...placed].map(([k,r])=>[k,[r.x/SIZE,r.y/SIZE,r.w/SIZE,r.h/SIZE]]))
export function drawArt(canvas,scale){
  canvas.width=canvas.height=SIZE*scale
  const c=inkPen(canvas.getContext('2d',{alpha:false}),letters);if(!c)throw Error('館内の印刷面を作れません')
  c.fillStyle='#8a8278';c.fillRect(0,0,canvas.width,canvas.height)
  for(const {x,y,w,h,dw,dh,draw}of placed.values()){
    c.save();c.setTransform(scale*w/dw,0,0,scale*h/dh,x*scale,y*scale);c.beginPath();c.rect(-2,-2,dw+4,dh+4);c.clip()
    draw(pen(c),dw,dh);c.restore()
  }
  return canvas
}
export function patch(name,u0,v0,u1,v1){const [x,y,w,h]=regions[name];return [x+u0*w,y+v0*h,(u1-u0)*w,(v1-v0)*h]}
