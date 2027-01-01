// E06 ノモの国　館内の印字。会期の現地写真で読めた文だけを描き直す。
// 返却壁 BeeTrip（2025年5月来場）、Travel Watch 2025-07。大地の案内 同左、Panasonic Stories 16949。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const W=2048,H=2048
// 名前 → 画素の矩形 [x,y,幅,高さ]
export const area={
 unlock:[0,0,1330,300],earth:[0,310,900,420],ideas:[910,310,820,250],caution:[1400,0,300,300],exit:[1720,0,300,150],
 energy:[0,740,680,300],perovskite:[690,740,860,240],food:[0,1050,680,300],lighting:[690,1050,680,300],making:[1380,1050,660,300],
 novitek:[0,1360,300,260],co2:[310,1360,780,260],reflects:[1100,1360,560,300],crystal:[1100,1680,560,250],
 dome:[0,1630,540,410],think:[550,1630,540,410]
}
export function region(name){
 const [x,y,w,h]=area[name]
 return {ratio:w/h,uv:(s,t)=>[(x+1+(w-2)*s)/W,1-(y+1+(h-2)*(1-t))/H]}
}
const round='"Hiragino Maru Gothic ProN","Hiragino Maru Gothic Pro","Zen Maru Gothic","BIZ UDPGothic","Yu Gothic",sans-serif'
const wide='"Avenir Next","Montserrat","Century Gothic","Segoe UI",Arial,sans-serif'
export function prints(){
 if(typeof document==='undefined')return new T.Texture()
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
 const g=pen(canvas.getContext('2d'),letters)
 const navy='#40409a'
 const at=(name,draw)=>{const [x,y,w,h]=area[name];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);draw(w,h);g.restore()}
 // ruby は [字の始まり,字の終わり,読み]。本文の文字幅から中央に置く。
 function text(s,x,y,size,{font=round,weight=600,align='left',color=navy,ruby=[],limit}={}){
  g.font=`${weight} ${size}px ${font}`;g.fillStyle=color;g.textAlign='left';g.textBaseline='alphabetic'
  let w=g.measureText(s).width;const k=limit&&w>limit?limit/w:1
  const left=align==='center'?x-w*k/2:align==='right'?x-w*k:x
  g.save();g.translate(left,y);g.scale(k,1);g.fillText(s,0,0)
  for(const [a,b,r]of ruby){
   const p=g.measureText(s.slice(0,a)).width,e=g.measureText(s.slice(0,b)).width
   g.save();g.font=`${weight} ${size*.34}px ${font}`;g.textAlign='center';g.fillText(r,(p+e)/2,-size*1.0);g.restore()
  }
  g.restore()
 }
 // 弧に沿う文字。中心、半径、中央の角度、字間を指定する。
 function arc(s,x,y,r,size,mid,gap,{font=round,weight=600,color='#33356f',up=true}={}){
  g.font=`${weight} ${size}px ${font}`;g.fillStyle=color;g.textAlign='center';g.textBaseline='alphabetic'
  const width=[...s].map(c=>g.measureText(c).width+gap),all=width.reduce((a,b)=>a+b,0)
  let run=-all/2
  ;[...s].forEach((c,i)=>{
   const a=mid+(up?1:-1)*(run+width[i]/2)/r;run+=width[i]
   g.save();g.translate(x+r*Math.sin(a),y-r*Math.cos(a));g.rotate(up?a:a+Math.PI);g.fillText(c,0,0);g.restore()
  })
 }
 at('unlock',()=>{
  text('Unlock your nature',665,150,146,{font:wide,weight:600,align:'center',limit:1290,color:'#4b43a4'})
  text('解き放て こころと からだと じぶんと せかい',690,262,54,{align:'center',limit:960,ruby:[[0,1,'と'],[2,3,'はな']]})
 })
 at('earth',()=>{
  text('ひとと自然がつながりあう世界',14,62,45,{ruby:[[3,5,'しぜん'],[12,14,'せかい']],limit:640})
  text('A world where people and nature',18,112,30,{font:wide})
  text('support each other',18,150,30,{font:wide})
  text('大地エリア',14,284,122,{weight:500,ruby:[[0,1,'だい'],[1,2,'ち']],limit:640})
  text('Earth area',16,378,78,{font:wide,weight:700,limit:480})
 })
 at('ideas',()=>{
  text('未来にむけたアイデアに',14,80,65,{weight:500,ruby:[[0,1,'み'],[1,2,'らい']],limit:760})
  text('触れてみよう',14,170,65,{weight:500,ruby:[[0,1,'ふ']],limit:420})
  text("Let's explore ideas for the future",16,232,38,{font:wide,limit:760})
 })
 at('caution',()=>{
  g.fillStyle='#d9bfc0';g.beginPath();g.arc(150,150,146,0,7);g.fill()
  g.strokeStyle='#26327f';g.lineWidth=7;g.beginPath();g.arc(150,150,139,0,7);g.stroke()
  text('叩いたり、座ったり',150,82,25,{align:'center',ruby:[[0,1,'たた'],[5,6,'すわ']]})
  text('しないでね！',150,114,25,{align:'center'})
  text('Please try not to hit or sit, okay?',150,138,13,{font:wide,align:'center',limit:230})
  g.strokeStyle='#b7283c';g.lineWidth=9
  for(const x of [104,196]){g.beginPath();g.moveTo(x-16,154);g.lineTo(x+16,184);g.moveTo(x+16,154);g.lineTo(x-16,184);g.stroke()}
  g.fillStyle='#b9c9d2';g.strokeStyle='#5d6c86';g.lineWidth=2.5
  for(const x of [104,196]){g.beginPath();g.arc(x,240,28,0,7);g.fill();g.stroke()}
  g.fillStyle='#26327f'
  g.beginPath();g.moveTo(56,192);g.lineTo(100,206);g.quadraticCurveTo(122,206,124,213);g.lineTo(84,221);g.lineTo(54,208);g.fill()
  g.beginPath();g.arc(196,195,8,0,7);g.fill()
  g.lineCap='round';g.strokeStyle='#26327f';g.lineWidth=11;g.beginPath();g.moveTo(196,208);g.lineTo(200,228);g.lineTo(219,236);g.lineTo(222,256);g.stroke()
  g.lineWidth=5;g.beginPath();g.moveTo(172,206);g.lineTo(196,210);g.lineTo(221,202);g.stroke()
 })
 at('exit',()=>{
  // 非常口の図記号。表示の大きさでは人物と戸口だけが見える。
  g.fillStyle='#08a35c';g.fillRect(0,0,300,150)
  g.fillStyle='#f4fff8';g.fillRect(166,16,74,118);g.fillStyle='#08a35c';g.beginPath();g.arc(188,38,11,0,7);g.fill()
  g.strokeStyle='#08a35c';g.lineWidth=15;g.lineCap='round';g.beginPath();g.moveTo(180,58);g.lineTo(166,88);g.lineTo(190,103);g.lineTo(178,130);g.stroke()
  g.strokeStyle='#f4fff8';g.beginPath();g.moveTo(163,88);g.lineTo(140,108);g.lineTo(112,108);g.stroke()
  g.lineWidth=11;g.beginPath();g.moveTo(166,63);g.lineTo(140,56);g.lineTo(126,75);g.stroke()
 })
 const board=(name,en,ja,line)=>at(name,()=>{
  g.strokeStyle='#33356f';g.lineWidth=3
  for(const k of [-1,0,1]){g.beginPath();g.moveTo(340+k*14,14);g.lineTo(340+k*10,30);g.stroke()}
  text(en,340,66,36,{font:wide,weight:600,align:'center',color:'#33356f'})
  arc(ja,340,560,450,43,0,17)
  arc(line,340,560,398,25,0,11,{font:wide})
 })
 board('energy','Energy','エネルギーの未来','The future of energy')
 board('food','Food','食べ物の未来','The future of food')
 board('lighting','Lighting','あかりの未来','The future of lighting')
 board('making','Manufacturing','モノづくりの未来','The future of manufacturing')
 at('perovskite',()=>{
  arc('「発電するガラス」',430,-430,500,28,Math.PI,8,{up:false})
  arc('ペロブスカイト太陽電池',430,-430,552,41,Math.PI,9,{up:false})
  arc('Glass-based Perovskite Photovoltaic',430,-430,604,27,Math.PI,6,{font:wide,up:false})
 })
 at('novitek',(w,h)=>{
  g.fillStyle='#e3f1f7';g.fillRect(0,0,w,h)
  text('Novitek',150,112,68,{font:'"Segoe UI",Arial,sans-serif',weight:300,align:'center',color:'#4b5f70',limit:236})
  g.fillStyle='#31c573';g.beginPath();g.moveTo(262,50);g.quadraticCurveTo(262,68,248,76);g.quadraticCurveTo(250,60,262,50);g.fill()
  text('ノビテク',150,208,66,{weight:500,align:'center',color:'#223744',limit:244})
 })
 at('co2',(w,h)=>{
  g.strokeStyle='#eaeff0';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6)
  text('二酸化炭素を使って環境にやさしく',390,84,47,{align:'center',color:'#fff',limit:700})
  text('いっぱい食べ物がつくれる未来へ',370,146,47,{align:'center',color:'#fff',limit:660})
  text('Using carbon dioxide to create a future',400,196,25,{font:wide,align:'center',color:'#fff',limit:560})
  text('that is environmentally friendly and full of food',400,230,25,{font:wide,align:'center',color:'#fff',limit:640})
 })
 at('reflects',()=>{
  const c={align:'center',color:'#eefaff'}
  text('ここは、きみの素直なココロと',280,74,38,{...c,limit:530,ruby:[[7,9,'すなお']]})
  text('可能性を映し出す場所',280,144,38,{...c,ruby:[[0,3,'かのうせい'],[4,5,'うつ'],[6,7,'だ'],[8,10,'ばしょ']]})
  text('This is a place that reflects',280,214,33,{...c,font:wide})
  text('your true heart and potential.',280,262,33,{...c,font:wide})
 })
 at('crystal',()=>{
  const c={align:'center',color:'#eefaff'}
  text('結晶を置こう',280,104,68,{...c,ruby:[[0,2,'けっしょう'],[3,4,'お']]})
  text('Put your crystal',280,204,55,{...c,font:wide})
 })
 at('dome',()=>{
  const c={align:'center',color:'#33356f'}
  text('五感で感じる自然の心地よさ',240,42,30,{...c,ruby:[[0,2,'ごかん'],[3,4,'かん'],[6,8,'しぜん'],[9,11,'ここち']],limit:440})
  text('バイオセンサリードーム',232,86,37,{...c,limit:420})
  g.fillStyle='#292f78';g.beginPath();g.ellipse(492,64,31,38,0,0,7);g.fill()
  text('霧',492,72,31,{align:'center',color:'#fff',ruby:[[0,1,'きり']]});text('Mist',492,92,15,{align:'center',color:'#fff',font:wide})
  text('Feel the comfort of nature with all your senses',270,124,20,{...c,font:wide})
  text('Biosensory dome',270,154,29,{...c,font:wide,weight:700})
  text('あなたの感覚で、',270,206,25,{...c,ruby:[[4,6,'かんかく']]})
  text('心地よさを探索する場所',270,248,25,{...c,ruby:[[0,2,'ここち'],[5,7,'たんさく'],[9,11,'ばしょ']]})
  text('A place to explore comfort',270,276,19,{...c,font:wide});text('through your senses',270,298,19,{...c,font:wide})
  text('不思議な空間が',270,344,23,{...c,ruby:[[0,3,'ふしぎ'],[4,6,'くうかん']]})
  text('どのように作られたか覗いてみよう',270,376,23,{...c,ruby:[[5,6,'つく'],[10,11,'のぞ']]})
  text('Take a look at how the mysterious space was created',270,400,16,{...c,font:wide})
 })
 at('think',()=>{
  const c={align:'center',color:'#23253f'}
  text('THINK',270,60,36,{...c,font:wide,weight:700})
  text('まちに調和する「発電するガラス」',270,118,31,{...c,ruby:[[3,5,'ちょうわ'],[8,10,'はつでん']],limit:500})
  text('ペロブスカイト太陽電池って',270,166,31,{...c,ruby:[[7,9,'たいよう'],[9,11,'でんち']],limit:450})
  text('なんだろう？',270,206,31,c)
  text('What is Glass-based Perovskite',270,250,23,{...c,font:wide,weight:700})
  text('photovoltaic that generates electricity',270,280,23,{...c,font:wide,weight:700})
  text('in harmony with towns?',270,310,23,{...c,font:wide,weight:700})
  g.strokeStyle='#23253f';g.lineWidth=2.5;g.setLineDash([6,4])
  for(let i=0;i<3;i++){g.beginPath();g.moveTo(268+i*42,328);g.lineTo(228+i*42,394);g.moveTo(268-i*20,328+i*33);g.lineTo(352-i*20,328+i*33);g.stroke()}
  g.setLineDash([]);g.fillStyle='#c5482f';g.beginPath();g.arc(182,350,10,0,7);g.fill()
  g.strokeStyle='#c5482f';for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(182+16*Math.cos(a),350+16*Math.sin(a));g.lineTo(182+25*Math.cos(a),350+25*Math.sin(a));g.stroke()}
 })
 const t=new T.CanvasTexture(canvas)
 t.colorSpace=T.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
 return t
}
