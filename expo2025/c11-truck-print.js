// 2台の車の文字と図柄。会期の写真で読めた文言だけを描き直す。写真の画素は使わない。
// 品書きは2025年6月29日・7月4日の掲示と、同じ版面を近くで写した8月の写真から。料理の絵は形と色だけの略図。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'

const heavy='"Arial Rounded MT Bold","Hiragino Maru Gothic ProN","Arial Black","Noto Sans JP",sans-serif'
const jp='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
// 描く場所。[左,上,幅,高さ]、全体は1024四方。
const spots={menu:[0,0,840,594],drink:[0,604,560,396],logo:[572,606,440,301],white:[1000,990,20,20]}
export const areas={}
for(const [k,[x,y,w,h]] of Object.entries(spots))areas[k]=[(x+1)/1024,1-(y+h-1)/1024,(x+w-1)/1024,1-(y+1)/1024]

export function prints(mobile){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas'),size=mobile?512:1024
 canvas.width=canvas.height=size
 const g=pen(canvas.getContext('2d'),letters)
 g.scale(size/1024,size/1024)
 for(const [k,[x,y,w,h]] of Object.entries(spots)){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)
  draw[k](g,w,h);g.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=mobile?2:8
 map.name='C11 車の文字と図柄'
 return map
}
// 字面を指定した幅と高さへ合わせる。端末ごとの代替字体でも版面の位置が変わらない。
function text(g,s,x,y,w,h,font=jp,weight=700){
 g.save();g.font=`${weight} 200px ${font}`;g.textBaseline='alphabetic';g.textAlign='left'
 const m=g.measureText(s),a=m.actualBoundingBoxAscent||150,d=m.actualBoundingBoxDescent||0
 const l=m.actualBoundingBoxLeft||0,r=m.actualBoundingBoxRight||m.width
 g.translate(x,y);g.scale(w/(l+r),h/(a+d));g.fillText(s,l,a);g.restore()
}
const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
const oval=(g,c,x,y,a,b,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,t,0,7);g.fill()}
const shape=(g,c,p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function star(g,x,y,r,a){
 g.beginPath()
 for(let i=0;i<10;i++){const k=i%2?r*.382:r,t=a+i*Math.PI/5;g.lineTo(x+Math.cos(t)*k,y+Math.sin(t)*k)}
 g.closePath();g.fill()
}
function flag(g,x,y,w,h){
 fill(g,'#c4122c',x,y,w,h)
 const r=Math.min(w*.30,h*.30),a=x+w*.40,b=y+h*.5
 oval(g,'#fff',a,b,r,r);oval(g,'#c4122c',a+r*.27,b,r*.8,r*.8)
 g.fillStyle='#fff';star(g,a+r*1.08,b,r*.46,Math.PI)
}
// ハラールの丸い印。細かな文字は写っていないので輪だけを残す。
function halal(g,x,y,r){
 oval(g,'#fff',x,y,r,r);g.strokeStyle='#4f7d46';g.lineWidth=r*.18;g.beginPath();g.arc(x,y,r*.74,0,7);g.stroke()
}
function glass(g,x,y,w,h){
 shape(g,'#f3e7da',[[x,y],[x+w,y],[x+w*.84,y+h],[x+w*.16,y+h]])
 shape(g,'#d98a4a',[[x+w*.05,y+h*.20],[x+w*.95,y+h*.20],[x+w*.82,y+h*.95],[x+w*.18,y+h*.95]])
}
// 飲み物の欄。右下の一区画と、窓の下の大きな紙で同じ版面を使う。
function drinks(g,w,h){
 g.fillStyle='#fff'
 text(g,'DRINK MENU',w*.27,h*.045,w*.34,h*.065,jp,800)
 halal(g,w*.885,h*.085,h*.05);g.fillStyle='#fff'
 text(g,'☆トルコ紅茶（HOT/ICE）',w*.05,h*.225,w*.52,h*.075);text(g,'¥600',w*.63,h*.225,w*.13,h*.07)
 text(g,'Turkish Tea (HOT/COLD)',w*.10,h*.325,w*.40,h*.05,jp,500)
 text(g,'☆チェリー',w*.05,h*.455,w*.215,h*.07);text(g,'Sourcherry',w*.50,h*.465,w*.18,h*.05,jp,500)
 text(g,'☆ピーチ',w*.05,h*.585,w*.175,h*.07);text(g,'Peach',w*.50,h*.595,w*.10,h*.05,jp,500)
 text(g,'☆100%',w*.05,h*.72,w*.15,h*.07)
 // りんごの行は、写真でも同じ所が淡い茶のテープで塞がれている。
 fill(g,'#d9c9b4',w*.225,h*.695,w*.40,h*.125)
 g.fillStyle='#fff'
 text(g,'☆100%オレンジ',w*.05,h*.86,w*.33,h*.07);text(g,'Orange',w*.44,h*.87,w*.12,h*.055,jp,500);text(g,'¥680',w*.63,h*.86,w*.13,h*.07)
 flag(g,w*.80,h*.32,w*.17,h*.24);glass(g,w*.845,h*.63,w*.10,h*.29)
}
function sandwich(g,w,h){
 fill(g,'#d9d2c4',0,0,w,h);oval(g,'#f3f0ea',w*.5,h*.62,w*.47,h*.33)
 oval(g,'#5b3a24',w*.52,h*.60,w*.36,h*.15,-.10);for(let i=0;i<9;i++)oval(g,i%3?'#7b9a4a':'#b5452f',w*(.22+i*.07),h*(.56-.02*(i%2)),w*.05,h*.045)
 oval(g,'#c9924e',w*.47,h*.40,w*.38,h*.17,-.12);oval(g,'#dcae6e',w*.45,h*.36,w*.31,h*.10,-.12);oval(g,'#c08a4a',w*.53,h*.74,w*.37,h*.11,-.08)
}
function durum(g,w,h){
 fill(g,'#d6cfbf',0,0,w,h);oval(g,'#f1eee6',w*.5,h*.6,w*.48,h*.38)
 shape(g,'#e6cfa4',[[w*.06,h*.20],[w*.34,h*.10],[w*.66,h*.72],[w*.44,h*.86]]);shape(g,'#cfae78',[[w*.06,h*.20],[w*.14,h*.17],[w*.52,h*.82],[w*.44,h*.86]])
 for(let i=0;i<8;i++)oval(g,['#6b4326','#83552f','#9b4a2c'][i%3],w*(.50+.035*(i%4)),h*(.58+.07*(i>>1)*.8),w*.055,h*.05)
 for(let i=0;i<5;i++)oval(g,i%2?'#e2b63c':'#efcb58',w*(.70+.045*i),h*(.26+.05*(i%3)),w*.06,h*.05);oval(g,'#6f9444',w*.57,h*.25,w*.09,h*.06)
}
function lahmacun(g,w,h){
 fill(g,'#a8231f',0,0,w,h);oval(g,'#f2efe9',w*.5,h*.5,w*.49,h*.47);oval(g,'#c07f3c',w*.5,h*.5,w*.42,h*.38);oval(g,'#b2592a',w*.5,h*.5,w*.38,h*.33)
 for(let i=0;i<34;i++){const a=i*2.4,r=Math.sqrt((i+.5)/34);oval(g,['#8f3f22','#cf7a35','#7d5a2c','#a94a2a'][i%4],w*(.5+.34*r*Math.cos(a)),h*(.5+.29*r*Math.sin(a)),w*.03,h*.028)}
}
const draw={
 white(g,w,h){fill(g,'#fff',0,0,w,h)},
 menu(g,w,h){
  fill(g,'#f1eff0',0,0,w,h);fill(g,'#c3272f',17,17,w-34,h-34)
  const pane=(fn,x,y,a,b)=>{g.save();g.beginPath();g.rect(x,y,a,b);g.clip();g.translate(x,y);fn(g,a,b);g.restore()}
  pane(sandwich,34,36,296,212);pane(durum,452,36,282,212);pane(lahmacun,34,306,304,206)
  for(const x of [342,746]){halal(g,x+32,54,16);flag(g,x,84,66,94);g.fillStyle='#fff';text(g,'ドリンク付',x+2,194,62,15,jp,800);text(g,'with drink',x+4,216,58,13,jp,500)}
  halal(g,374,322,16);flag(g,342,352,66,94);g.fillStyle='#fff';text(g,'ドリンク付',344,462,62,15,jp,800);text(g,'with drink',346,484,58,13,jp,500)
  text(g,'ドネルサンド(ビーフ)',38,256,214,20,jp,800);text(g,'¥2,480',318,256,84,18,jp,800);text(g,'Donerkebab sandwich (Beef)',40,281,212,13,jp,500)
  text(g,'ドネルドゥルム(ビーフ)',456,256,224,20,jp,800);text(g,'¥2,480',716,256,84,18,jp,800);text(g,'Donerkebab durum (Beef)',458,281,190,13,jp,500)
  text(g,'ラフマージュン',38,522,150,20,jp,800);text(g,'¥1,980',318,522,84,18,jp,800);text(g,'Lahmacun',40,548,78,13,jp,500)
  g.save();g.translate(440,304);drinks(g,382,268);g.restore()
 },
 drink(g,w,h){fill(g,'#f1eff0',0,0,w,h);fill(g,'#c3272f',8,8,w-16,h-16);g.save();g.translate(10,10);drinks(g,w-20,h-20);g.restore()},
 // 白い抜き文字の題字。流れる帯、星を抜いた玉、三行の文字。
 logo(g,w,h){
  g.scale(w/545,h/373)
  g.fillStyle='#fff';g.beginPath();g.arc(233,50,47,0,7);g.fill()
  g.globalCompositeOperation='destination-out';star(g,240,54,31,-1.2);g.globalCompositeOperation='source-over'
  // 玉の下端は文字の上で切れている。
  g.clearRect(180,92,110,12)
  g.lineCap='round';g.lineWidth=5.4;g.strokeStyle='#fff'
  for(let i=0;i<13;i++){
   const k=i/12
   g.globalAlpha=.96-.32*Math.abs(k-.35)
   g.beginPath();g.moveTo(118+k*8,64+k*22)
   g.bezierCurveTo(28+k*44,86+k*34,-14+k*58,236+k*4,26+k*52,308-k*46)
   g.bezierCurveTo(54+k*34,396-k*104,150+k*6,376-k*108,238-k*18,312-k*54)
   g.stroke()
  }
  g.globalAlpha=1;g.lineWidth=17;g.beginPath();g.ellipse(256,274,34,27,-.75,0,7);g.stroke()
  g.fillStyle='#fff'
  text(g,'HEYDAY',126,98,214,50,heavy,900);text(g,'OF',352,116,44,28,heavy,900)
  text(g,'CIVILIZATIONS',126,168,416,52,heavy,900);text(g,'TÜRKiYE',312,236,226,58,heavy,900)
 }
}
