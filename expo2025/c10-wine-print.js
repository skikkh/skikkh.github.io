// C10 3階ワインバーの図版。会期写真で読めた文と、形の分かる図だけを描き起こす。
// 額の写真に写る人物と、読めない小さな文字は描かない。
import * as T from './lib/three.module.min.js'

const SANS='"Montserrat","Avenir Next","Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
const JP='"Hiragino Sans","Noto Sans JP","Yu Gothic","Meiryo",sans-serif'
const SERIF='"Optima","Gill Sans","Trajan Pro","Hiragino Mincho ProN",Georgia,serif'
export const cells={floor:[0,0,512,1024],caves:[520,0,330,460],vault:[520,470,460,330],cover:[520,810,146,206],exit:[676,810,100,160],colour:[860,0,140,210]}
const rect=([x,y,w,h])=>[(x+1)/1024,1-(y+h-1)/1024,(x+w-1)/1024,1-(y+1)/1024]
export const uv=name=>rect(cells[name])

function floorSign(g){
 // 階の案内。赤い3は板を重ねた立体なので、ここでは文字盤だけを描く。
 const ink='#17181a',red='#c3171f'
 g.fillStyle='#f2f1ed';g.fillRect(0,0,512,1024)
 g.strokeStyle=ink;g.lineWidth=2.6
 g.save();g.beginPath();g.rect(0,0,512,1024);g.clip()
 g.beginPath();g.ellipse(256,206,204,166,0,0,Math.PI*2);g.stroke()
 g.save();g.beginPath();g.ellipse(256,206,204,166,0,0,Math.PI*2);g.clip()
 for(const [y,w] of [[236,204],[214,190],[193,176],[173,163],[154,151]]){g.beginPath();g.ellipse(256,y-150,w,150,0,0,Math.PI*2);g.stroke()}
 g.restore()
 const side=(t)=>{g.beginPath();g.moveTo(20,520);g.bezierCurveTo(20,330,130,236,256,236);g.bezierCurveTo(382,236,492,330,492,520);g.lineTo(492,790);g.bezierCurveTo(492,930,384,1006,256,1006);g.bezierCurveTo(128,1006,20,930,20,790);g.closePath();t()}
 side(()=>g.stroke())
 side(()=>g.clip())
 for(const y of [384,466,590,712,836]){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke()}
 g.restore()
 const text=(s,x,y,size,color,weight=600,font=SANS,width)=>{g.font=`${weight} ${size}px ${font}`;g.fillStyle=color;g.textAlign='left';g.textBaseline='alphabetic';const w=g.measureText(s).width;g.save();g.translate(x,y);if(width&&w>width)g.scale(width/w,1);g.fillText(s,0,0);g.restore()}
 const number=(s,y,color)=>text(s,38,y,64,color,700)
 number('4',446,ink);text('展望ラウンジ',92,420,21,ink,500,JP);text('BELVEDERE',92,447,20,ink,600)
 number('3',551,red);text('ワインバー',92,494,20,red,500,JP);text('オテル・ド・パリ・モンテカルロ',92,518,18,red,500,JP,318);text('WINE CELLAR',92,549,20,red,700);text('LES CAVES DE L’HÔTEL DE PARIS MONTE-CARLO',92,573,14,red,700,SANS,330)
 number('2',674,ink);text('ディスカバー・モナコ',92,620,20,ink,500,JP);text('体験型展示',92,643,17,ink,500,JP);text('DISCOVER MONACO',92,674,21,ink,700);text('EXPERIENCE',92,697,13,ink,700)
 number('1',797,ink);text('自然の奇跡を守る',92,742,21,ink,500,JP);text('体験型展示',92,766,17,ink,500,JP);text('TAKE CARE OF WONDER',92,797,21,ink,700);text('EXPERIENCE',92,820,13,ink,700)
 // 展望、杯、手洗いの印。
 g.fillStyle=ink;g.beginPath();g.arc(440,424,5,0,7);g.fill();for(let i=-2;i<=2;i++){g.save();g.translate(440,424);g.rotate(i*.42);g.fillRect(12,-2.5,17,5);g.restore()}
 g.fillStyle=red;g.beginPath();g.moveTo(440,486);g.lineTo(466,486);g.lineTo(453,503);g.closePath();g.fill();g.fillRect(451.6,500,2.8,18);g.fillRect(445,517,16,3)
 for(const [x,up] of [[444,0],[461,1]]){g.beginPath();g.arc(x,547,3.6,0,7);g.fill();g.beginPath();if(up){g.moveTo(x-1.5,553);g.lineTo(x+1.5,553);g.lineTo(x+7,574);g.lineTo(x-7,574)}else{g.moveTo(x-7,553);g.lineTo(x+7,553);g.lineTo(x+1.5,574);g.lineTo(x-1.5,574)}g.closePath();g.fill()}
}
function caves(g){
 // 酒蔵の入口。アーチの銘「ENTRÉE DES CAVES」、右の切石、手前の卓と杯。人物は描かない。
 const [x,y,w,h]=cells.caves
 g.save();g.translate(x,y);g.fillStyle='#ecebe6';g.fillRect(0,0,w,h);g.beginPath();g.rect(26,26,w-52,h-52);g.clip()
 g.fillStyle='#8d8d8b';g.fillRect(0,0,w,h)
 for(let i=0;i<9;i++)for(let j=0;j<3;j++){g.fillStyle=['#7a7a78','#868684','#717170'][(i*2+j)%3];g.fillRect(228+j*34+(i%2)*9,30+i*40,32,38)}
 g.fillStyle='#2b2b2b';g.beginPath();g.moveTo(52,h);g.lineTo(52,150);g.quadraticCurveTo(140,78,218,118);g.lineTo(218,h);g.fill()
 g.fillStyle='#4a4a49';g.fillRect(78,168,96,170);g.strokeStyle='#1c1c1c';g.lineWidth=3;for(let i=1;i<5;i++){g.beginPath();g.moveTo(78+i*19,168);g.lineTo(78+i*19,338);g.stroke()}
 g.fillStyle='#d2d1cb';g.beginPath();g.moveTo(36,112);g.quadraticCurveTo(140,44,262,70);g.lineTo(262,104);g.quadraticCurveTo(140,80,46,146);g.closePath();g.fill();g.strokeStyle='#5b5b59';g.lineWidth=2;g.stroke()
 g.fillStyle='#1b1b1b';g.textAlign='center';g.textBaseline='middle'
 const s='ENTRÉE DES CAVES';for(let i=0;i<s.length;i++){const t=i/(s.length-1),u=54+t*196,v=121-86*t*(1-t)*1.05-33*t,a=-.46+.62*t;g.save();g.translate(u,v);g.rotate(a);g.font=`800 ${i>6&&i<11?13:19}px ${SANS}`;g.fillText(s[i],0,0);g.restore()}
 g.fillStyle='#565654';g.fillRect(0,h-96,w,96)
 g.fillStyle='#e6e5df';g.beginPath();g.moveTo(40,316);g.lineTo(222,300);g.lineTo(244,330);g.lineTo(52,350);g.fill();g.fillStyle='#c9c8c2';g.fillRect(52,344,190,10)
 g.strokeStyle='#1f1f1f';g.lineWidth=5;for(const a of [66,120,190,234]){g.beginPath();g.moveTo(a,350);g.lineTo(a+2,h-38);g.stroke()}
 g.lineWidth=1.6;for(let i=0;i<7;i++){const a=96+i*15,b=304-i*1.2+(i%2)*9;g.fillStyle=i%2?'#262626':'#a5a5a2';g.beginPath();g.arc(a,b-9,4.4,0,7);g.fill();g.beginPath();g.moveTo(a,b-5);g.lineTo(a,b+6);g.stroke()}
 g.restore()
}
function vault(g){
 // 酒蔵の通路。奥のアーチの扉と、右に続く瓶の棚。
 const [x,y,w,h]=cells.vault
 g.save();g.translate(x,y);g.fillStyle='#ecebe6';g.fillRect(0,0,w,h);g.beginPath();g.rect(24,24,w-48,h-48);g.clip()
 const sky=g.createLinearGradient(0,20,0,150);sky.addColorStop(0,'#9b9c9c');sky.addColorStop(1,'#6b6c6d');g.fillStyle=sky;g.fillRect(0,0,w,h)
 g.fillStyle='#8a8b8b';g.beginPath();g.moveTo(24,h);g.lineTo(98,212);g.lineTo(168,212);g.lineTo(330,h);g.fill()
 g.fillStyle='#3a3b3c';g.beginPath();g.moveTo(24,40);g.lineTo(62,96);g.lineTo(62,232);g.lineTo(24,300);g.fill()
 g.fillStyle='#5f6061';g.fillRect(62,92,120,122);g.fillStyle='#1d1e1f';g.beginPath();g.moveTo(94,212);g.lineTo(94,136);g.quadraticCurveTo(118,112,142,136);g.lineTo(142,212);g.fill()
 g.strokeStyle='#77797a';g.lineWidth=2;for(let i=0;i<6;i++){g.beginPath();g.moveTo(98+i*8,130);g.lineTo(98+i*8,210);g.stroke()}
 g.strokeStyle='#2a2b2c';g.lineWidth=7;g.beginPath();g.moveTo(62,110);g.quadraticCurveTo(120,74,186,108);g.stroke()
 // 奥から手前へ広がる棚と、並ぶ瓶の底。
 const top=t=>112-t*t*86,low=t=>214+t*t*104,at=t=>186+t*254
 g.fillStyle='#222324';g.beginPath();g.moveTo(at(0),top(0));for(let i=0;i<=20;i++)g.lineTo(at(i/20),top(i/20));for(let i=20;i>=0;i--)g.lineTo(at(i/20),low(i/20));g.fill()
 for(let i=0;i<46;i++){const t=(i/46)**.72,r=.9+t*2.7,n=Math.round(9+t*4);for(let j=0;j<n;j++){const v=(j+.5)/n;if(Math.abs(v-.52)<.035)continue;g.fillStyle=(i*7+j*5)%4?'#66686a':'#8b8d8f';g.beginPath();g.arc(at(t),top(t)+(low(t)-top(t))*v,r,0,7);g.fill()}}
 g.strokeStyle='#8f9192';for(const t of [.2,.44,.72,.99]){g.lineWidth=2+t*4;g.beginPath();g.moveTo(at(t),top(t));g.lineTo(at(t),low(t));g.stroke()}
 g.fillStyle='#d8d8d4';for(const [t,v] of [[.5,.33],[.86,.28],[.8,.72]])g.fillRect(at(t),top(t)+(low(t)-top(t))*v,9,11)
 g.restore()
}
function cover(g){
 const [x,y,w,h]=cells.cover,gold='#c5a059'
 g.save();g.translate(x,y);g.fillStyle='#3a3836';g.fillRect(0,0,w,h);g.strokeStyle='#4a4744';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3)
 g.strokeStyle=gold;g.lineWidth=1.3;g.beginPath();g.moveTo(43,117);g.lineTo(43,101);g.arc(73,101,30,Math.PI,0);g.lineTo(103,117);g.stroke();g.beginPath();g.arc(73,103,12,Math.PI*1.05,-.05*Math.PI);g.stroke()
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e8e2d5';const s='LES CAVES';for(let i=0;i<s.length;i++){const a=Math.PI*(1.13+.74*i/(s.length-1));g.save();g.translate(73+21*Math.cos(a),102+21*Math.sin(a));g.rotate(a+Math.PI/2);g.font=`600 8.5px ${SERIF}`;g.fillText(s[i],0,0);g.restore()}
 g.fillStyle=gold;g.font=`italic 500 7.5px ${SERIF}`;['1','8','7','4'].forEach((c,i)=>g.fillText(c,55+i*12,112))
 g.beginPath();g.moveTo(68,127);g.lineTo(66,120);g.lineTo(70,123);g.lineTo(73,118);g.lineTo(76,123);g.lineTo(80,120);g.lineTo(78,127);g.closePath();g.fill()
 g.font=`500 9.5px ${SERIF}`;g.fillText('HÔTEL de PARIS',73,136,66);g.font=`500 6px ${SERIF}`;g.fillText('MONTE-CARLO',73,145)
 g.restore()
}
function exit(g){
 // 避難口の印。走る人の図記号だけで、文字はない。
 const [x,y,w,h]=cells.exit
 g.save();g.translate(x,y);g.fillStyle='#0a9a54';g.fillRect(0,0,w,h);g.fillStyle='#f4fff8';g.fillRect(48,24,42,112);g.fillStyle='#0a9a54';g.fillRect(56,32,34,104)
 g.fillStyle='#f4fff8';g.beginPath();g.arc(57,46,8.5,0,7);g.fill();g.strokeStyle='#f4fff8';g.lineCap='round';g.lineJoin='round';g.lineWidth=11
 const line=l=>{g.beginPath();l.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke()}
 line([[50,62],[43,88]]);g.lineWidth=8;line([[50,62],[66,72],[76,64]]);line([[48,62],[32,68],[25,82]]);line([[43,88],[60,102],[57,124]]);line([[43,88],[34,108],[16,112]]);g.restore()
}
function colour(g){
 // テレビの上の額は人物の色写真。内容を作らず、台紙と写真面の境だけを示す。
 const [x,y,w,h]=cells.colour
 g.fillStyle='#f3f2ee';g.fillRect(x,y,w,h);g.fillStyle='#a7adb2';g.fillRect(x+30,y+34,w-60,h-68)
}
export function prints(mobile){
 const canvas=document.createElement('canvas'),size=mobile?512:1024
 canvas.width=canvas.height=size
 const g=canvas.getContext('2d');g.scale(size/1024,size/1024);g.fillStyle='#fff';g.fillRect(0,0,1024,1024)
 for(const draw of [floorSign,caves,vault,cover,exit,colour])draw(g)
 const t=new T.CanvasTexture(canvas)
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=mobile?4:8
 return t
}
