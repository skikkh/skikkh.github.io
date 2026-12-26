// 垂れ布の刷り物。会期中の写真で読める題だけを文字にし、読めない本文は行の濃淡に留める。
// 掲示写真・人物・作品の複製はせず、位置と大きさ、明暗の色面だけを置く。
export const sheet=[2048,1024]
const W=372,H=1000,X=i=>12+i*404
export const cell=i=>[X(i)/2048,1-(12+H)/1024,(X(i)+W)/2048,1-12/1024]
const ink='#26231f'
function upright(c,text,x,y,size){
 c.font='500 '+size+'px "Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif';c.textAlign='center';c.textBaseline='middle'
 for(const ch of text){
  if('ー×・'.includes(ch)&&ch!=='×'){c.save();c.translate(x,y+size/2);if(ch==='ー')c.rotate(Math.PI/2);c.fillText(ch,0,0);c.restore()}
  else c.fillText(ch,x,y+size/2)
  y+=size*1.06
 }
}
// 縦組みの本文。行の長さだけを変えた細い列。
function columns(c,x,y,n,h,gap,seed){
 c.fillStyle='rgba(48,44,40,.62)'
 for(let i=0;i<n;i++){
  const l=h*(i===n-1?.46:.90+.10*Math.abs(Math.sin(seed+i*2.1)))
  for(let q=0;q<l;q+=7.2)c.fillRect(x-i*gap,y+q,gap*.50,5.4)
 }
}
function lines(c,x,y,w,n,gap,seed){
 c.fillStyle='rgba(48,44,40,.58)'
 for(let i=0;i<n;i++)c.fillRect(x,y+i*gap,w*(i===n-1?.4:.88+.12*Math.abs(Math.sin(seed+i*1.7))),gap*.46)
}
function field(c,x,y,w,h,tones,seed){
 const g=c.createLinearGradient(x,y,x,y+h)
 tones.forEach((t,i)=>g.addColorStop(i/(tones.length-1),t))
 c.fillStyle=g;c.fillRect(x,y,w,h)
 // 細部に見えない程度の大きな濃淡
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 for(let i=0;i<26;i++){
  const a=Math.abs(Math.sin(seed*7.1+i*12.99)),b=Math.abs(Math.sin(seed*3.3+i*78.2)),r=(.06+.13*a)*w
  c.fillStyle=i%2?'rgba(255,255,240,.055)':'rgba(0,0,0,.075)';c.beginPath();c.ellipse(x+w*b,y+h*Math.abs(Math.sin(i*4.7+seed)),r*1.6,r,a*3,0,7);c.fill()
 }
 c.restore()
}
export function drawSheet(c){
 c.fillStyle='#fbfaf7';c.fillRect(0,0,...sheet)
 let x=X(0)
 // 一枚目。題は写真で読める。
 c.fillStyle=ink;c.save();c.translate(x+296,150);c.rotate(Math.PI/2);c.font='italic 600 52px "Bradley Hand","Segoe Script","Comic Sans MS",cursive';c.textAlign='center';c.textBaseline='middle';c.fillText('Yōkan',0,0);c.restore()
 upright(c,'川連漆器×サビーヌ・マルセリス',x+246,92,18.5)
 columns(c,x+314,390,20,150,13,1);columns(c,x+314,556,14,150,13,3)
 lines(c,x+66,770,118,17,9.2,2);lines(c,x+198,770,100,13,9.2,5);lines(c,x+66,742,54,1,14,1)
 // 二枚目・三枚目。写真の並びは色面にする。
 x=X(1)
 field(c,x+38,40,280,150,['#b9cfe0','#dfe6de','#86a054','#6f8f45'],1);field(c,x+38,196,280,150,['#6d7d3f','#a7a48c','#59602f'],2)
 field(c,x+96,362,190,130,['#cfd2d2','#e9e4da','#a9623f'],3);field(c,x+96,498,190,118,['#2d2a2c','#6f6a66','#d9d6cf'],4)
 field(c,x+96,622,190,104,['#e2ddd2','#b4543c','#dcd7ca'],5);field(c,x+96,732,190,110,['#253236','#5d6a62','#c7c8bf'],6)
 x=X(2)
 field(c,x+34,34,302,420,['#31452c','#24351f','#3e4a2c','#7d7a69'],7)
 field(c,x+34,466,150,120,['#6d5b48','#3b332d'],8);field(c,x+190,466,146,176,['#3a3735','#8d7a63','#b4a78e'],9)
 field(c,x+34,712,160,120,['#c06a48','#e4d3b4','#5f7f97'],10);field(c,x+34,838,302,110,['#5a4a40','#a98f74','#d8cfbf'],11);field(c,x+202,744,134,88,['#d8d8d2','#7f8c95'],12)
 // 四枚目。題は写真で読める二行。
 x=X(3);c.fillStyle=ink
 upright(c,'グラフィックデザインと',x+300,70,21);upright(c,'空間デザイン',x+262,70,21)
 columns(c,x+206,330,11,190,14,6);columns(c,x+318,330,5,190,14,8)
 lines(c,x+52,640,126,20,9.4,4);lines(c,x+196,640,120,20,9.4,7)
 // 五枚目。題も読めないため、題の位置に少し太い列を置く。
 x=X(4);c.fillStyle='rgba(38,35,31,.78)';for(let q=0;q<9;q++)c.fillRect(x+290,80+q*21,15,16)
 columns(c,x+314,330,18,150,13,9);columns(c,x+314,496,12,150,13,11)
 lines(c,x+60,700,120,20,9.2,8);lines(c,x+194,700,114,16,9.2,3)
}
