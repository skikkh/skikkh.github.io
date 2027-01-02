// G棟2店の文字と表示面。会期中の写真で読めた文字だけを組み、読めない文は行の濃淡に留める。
// 写真・人物・料理の絵・祭り絵の図柄は写さず、皿の位置と色だけを置く。切文字は黒地に白で描き、材質側で色と光を与える。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
const W=2048,H=1536
const jp='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',latin='"Helvetica Neue",Arial,sans-serif'
const brush='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif',round='"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP",sans-serif'
const {PI,sin,cos}=Math
// 指定の幅へ文字を納める。
function words(g,s,x,y,size,to,color,font=latin,weight=500,align=0){
 g.save();g.font=weight+' '+size+'px '+font;g.fillStyle=color;g.textBaseline='middle';g.textAlign='left'
 const w=g.measureText(s).width||1;g.translate(x-align*to,y);g.scale(to/w,1);g.fillText(s,0,0);g.restore()
}
const fill=(g,c,x,y,w,h,r=0)=>{g.fillStyle=c;if(!r){g.fillRect(x,y,w,h);return}g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
const disc=(g,x,y,r,c,s=1)=>{g.beginPath();g.ellipse(x,y,r,r*s,0,0,2*PI);g.fillStyle=c;g.fill()}
const poly=(g,c,p)=>{g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
function rows(g,x,y,w,n,step,h,c){/* 読めない行。文字に見せかけないため描かない（未確認） */}
function shade(g,x,y,w,h,list,down=true){const s=g.createLinearGradient(x,y,down?x:x+w,down?y+h:y);list.forEach(([a,c])=>s.addColorStop(a,c));g.fillStyle=s;g.fillRect(x,y,w,h)}
// 一文字を枠いっぱいに置く。
function big(g,c,x,y,size,color,font=brush){g.save();g.font='900 '+size+'px '+font;g.fillStyle=color;g.strokeStyle=color;g.lineWidth=size*.018;g.textAlign='center';g.textBaseline='middle';g.fillText(c,x,y);g.strokeText(c,x,y);g.restore()}
const down=(g,s,x,y,step,size,color,font=brush,weight=700)=>{[...s].forEach((c,i)=>words(g,c,x,y+i*step,size,size*.94,color,font,weight,.5))}
const cloth='#e9e7e2',red='#a3222b'
// 赤い牛の印。写真で分かる横向きの輪郭だけ。
function bull(g,x,y,s,c){g.save();g.translate(x,y);g.scale(s,s);poly(g,c,[[0,24],[8,14],[4,4],[14,10],[24,8],[34,14],[60,10],[88,14],[98,26],[100,56],[95,56],[92,38],[86,48],[86,76],[78,76],[77,52],[46,52],[44,76],[36,76],[34,50],[24,42],[14,36],[4,34]]);g.restore()}
const tag=['#f08a1c','#c9252c','#4c9a34']
const diamonds=(g,x,y,r,gap)=>tag.forEach((c,i)=>{poly(g,c,[[x+i*gap,y-r],[x+i*gap+r*.86,y],[x+i*gap,y+r],[x+i*gap-r*.86,y]]);fill(g,'rgba(255,255,255,.75)',x+i*gap-r*.06,y-r*.45,r*.12,r*.9)})
function bag(g,x,y,w,h){poly(g,'#d3202a',[[x,y+h],[x+w*.10,y+h*.30],[x+w*.22,y],[x+w*.36,y],[x+w*.38,y+h*.30],[x+w*.64,y+h*.30],[x+w*.68,y],[x+w*.82,y],[x+w*.92,y+h*.30],[x+w,y+h]]);words(g,'TAKE OUT',x+w*.5,y+h*.50,h*.17,w*.62,'#fff',latin,800,.5);words(g,'OK!',x+w*.5,y+h*.75,h*.30,w*.58,'#fff',latin,900,.5)}
// 皿と料理のおおよその色。
function plate(g,x,y,r,c,rim='#f3f0e8',s=.72){disc(g,x,y,r,rim,s);disc(g,x,y-r*.04,r*.78,c,s)}
const kebab1=[[.095,'ケバブサンド','KEBAB SANDWICH','#b4683a'],[.218,'ケバブ丼','KEBAB RICE BOWL','#c4532a'],[.344,'カルボナーラ','CARBONARA SPAGHETTI','#dcc07c'],[.469,'','TOMATO CHICKEN','#a8321f'],[.588,'バッファローチキン','BUFFALO CHICKEN','#b7461f'],[.703,'ラムチョップ','LAMB CHOPS','#6d3d25'],[.814,'ジャンボ牛串単品','JUMBO BEEF SKEWER','#5b3423'],[.922,'サモサ','SAMOSA','#d79a43']]
const kebab2=[[.088,'ケバブラップ','KEBAB WRAP','#b77a45'],[.218,'おつまみケバブ','OTSUMAMI KEBAB','#a85d33'],[.337,'ポテトフライ','POTATO FRIES','#e3b344'],[.460,'ナポリタン','NEAPOLITAN SPAGHETTI','#c8622a'],[.605,'ジャンボエビフライナンドッグ','JUNBO FRIED SHRIMP NAN DOG','#c98b45'],[.765,'ジャンボ牛串とナン','JUMBO BEEF SKEWER AND NAAN','#6a3d26'],[.878,'チキンナゲット','CHICKEN NUGGETS','#d08c33'],[.962,'ジューシーからあげ','','#a95f26']]
const warm=[[0,'#fde51c'],[.42,'#fbd31b'],[.62,'#f58e1f'],[.86,'#e8401f'],[1,'#e3301d']]
const curry1=[[.346,'チキンカレー（ライス）','CHICKEN CURRY(RICE)','#9b4a22'],[.466,'チキンカレー（ナン）','CHICKEN CURRY(NAN)','#d9b06a'],[.576,'豆カレー（ライス）','DAL CURRY(RICE)','#d6a54a'],[.684,'豆カレー（ナン）','DAL CURRY(NAN)','#dcb978'],[.798,'','','#5b3220'],[.911,'','','#d2a564']]
const curry2=[[.344,'バターチキンカレー（ライス）','BUTTER CHICKEN CURRY(RICE)','#cf6a2c'],[.454,'バターチキンカレー（ナン）','BUTTER CHICKEN CURRY(NAN)','#d8a35c'],[.553,'','','#dfe3e0'],[.656,'','','#dcc894'],[.757,'','','#c3482a'],[.868,'','','#b23a20']]
const poster=(g,w,h,base,list)=>{fill(g,base,0,0,w,h);for(const [x,y,r,c] of list)plate(g,x*w,y*h,r*w,c,'#ebe6dc',.62)}
const cells={
 norenCow:[300,330,(g,w,h)=>{fill(g,cloth,0,0,w,h);bull(g,96,42,1.08,red);words(g,'GYUKATSU',58,160,40,184,'#26242a',latin,700);words(g,'KYOTO',74,212,50,152,'#26242a',latin,700);words(g,'KATSUGYU',58,262,40,184,'#26242a',latin,700)}],
 noren1:[300,330,(g,w,h)=>{fill(g,cloth,0,0,w,h);big(g,'牛',150,172,246,'#1b1a1d')}],
 noren2:[300,330,(g,w,h)=>{fill(g,cloth,0,0,w,h);big(g,'カ',150,172,226,'#1b1a1d')}],
 noren3:[300,330,(g,w,h)=>{fill(g,cloth,0,0,w,h);big(g,'ツ',150,172,226,'#1b1a1d')}],
 norenEnd:[300,330,(g,w,h)=>{fill(g,cloth,0,0,w,h);down(g,'牛カツ',262,62,26,22,'#2a282c');down(g,'京都',240,104,24,20,'#2a282c');down(g,'勝牛',240,164,44,40,'#1b1a1d',brush,900)}],
 cape:[240,300,(g,w,h)=>{fill(g,'#a8202a',0,0,w,h);fill(g,'#efece6',16,14,w-32,h-74);words(g,'牛カツ',120,52,34,96,'#26242a',brush,700,.5);words(g,'京都',34,122,28,54,'#26242a',brush,700);words(g,'勝牛',94,122,58,112,'#1b1a1d',brush,900);rows(g,44,176,152,2,16,5,'#a9a49c');words(g,'GYUKATSU',120,264,38,180,'#f3efe8',latin,800,.5)}],
 shop:[760,120,(g,w,h)=>{words(g,'牛カツ',10,h*.56,78,196,'#fff',brush,800);words(g,'京都',236,h*.56,78,140,'#fff',brush,800);words(g,'勝牛',400,h*.54,112,340,'#fff',brush,900)}],
 lit:[300,190,(g,w,h)=>{shade(g,0,0,w,h,[[0,'#3a1512'],[1,'#1d0b0a']]);plate(g,92,96,58,'#8e4a3a');plate(g,212,70,38,'#a06a3c');plate(g,214,136,38,'#7c3c30');rows(g,26,16,120,1,8,8,'#d9c9b4');rows(g,150,170,120,1,8,6,'#c9b9a4')}],
 navy:[230,420,(g,w,h)=>{fill(g,'#1c2c55',0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<2;i++){fill(g,'#e6e4de',20+i*100,60+j*88,86,62,3);disc(g,63+i*100,84+j*88,20,['#8a4632','#b17a3f','#6c3a2c','#9b5f3a'][(i+j)%4],.6)}rows(g,40,24,150,2,14,6,'#cfd3df')}],
 meat:[170,420,(g,w,h)=>shade(g,0,0,w,h,[[0,'#2a1114'],[.45,'#6d2430'],[.72,'#8a3a44'],[1,'#30141a']])],
 sign:[760,294,(g,w,h)=>{fill(g,'#f6f7f1',0,0,w,h);diamonds(g,388,40,34,54);poly(g,'#cf1f28',[[108,96],[742,96],[742,196],[96,196]]);words(g,'エスニックフュージョンレストラン',128,148,70,600,'#fff',jp,800);words(g,'ETHNIC FUSION RESTAURANT',26,242,70,704,'#24407f','"Avenir Next","Trebuchet MS",'+latin,700)}],
 kebab:[1400,306,(g,w,h)=>{shade(g,0,0,w,h,warm,false);for(const [list,y] of [[kebab1,62],[kebab2,206]])for(const [x,a,b,c] of list){plate(g,x*w,y,60,c);if(a)words(g,a,x*w,y+44,22,Math.min(150,a.length*21),'#221a14',jp,800,.5);if(b)words(g,b,x*w,y+66,15,Math.min(152,b.length*9.4),'#221a14',latin,800,.5)}}],
 curry:[1400,298,(g,w,h)=>{shade(g,0,0,w,h,[[0,'#f9ea12'],[.42,'#fbdc18'],[.62,'#f69a1e'],[.86,'#e9481f'],[1,'#e2321d']],false);disc(g,150,108,118,'#a5502c',.78);disc(g,156,104,92,'#c98a3e',.72)
  const label=(x,y,a,b,size,to)=>{poly(g,'#d0262a',[[x-to*.44,y-size*.68],[x+to*.50,y-size*.68],[x+to*.46,y+size*.62],[x-to*.48,y+size*.62]]);poly(g,'#f7f5ee',[[x-to*.50,y+size*.70],[x+to*.54,y+size*.70],[x+to*.50,y+size*1.62],[x-to*.54,y+size*1.62]]);if(a)words(g,a,x,y,size,to*.84,'#fff',jp,800,.5);if(b)words(g,b,x,y+size*1.18,size*.80,to*.92,'#1d1b1a',latin,800,.5)}
  label(150,214,'ビリヤニ壺','BIRYANI POT',34,196);plate(g,.232*w,188,78,'#d7a852');label(.232*w,242,'チキンビリヤニ','CHICKEN BIRYANI',24,176)
  bag(g,.236*w,14,54,72);diamonds(g,.228*w,106,14,24);words(g,'EAT IN OK',.250*w,132,22,92,'#231d18',latin,800,.5)
  for(const [list,y] of [[curry1,56],[curry2,196]])for(const [x,a,b,c] of list){plate(g,x*w,y,54,c);label(x*w,y+50,a,b,15,138)}
  disc(g,.957*w,236,30,'#1f8a4d');words(g,'HALAL',.957*w,250,12,38,'#fff',latin,800,.5)}],
 samurai:[1400,298,(g,w,h)=>{shade(g,0,0,w,h,[[0,'#fbe617'],[.55,'#fbdc18'],[1,'#f7b81c']],false);plate(g,160,128,92,'#8c3f1e');words(g,'サムライカレー',160,32,34,200,'#23408c',jp,800,.5);words(g,'SAMURAI CURRY',176,244,30,200,'#b7261f',latin,800,.5)}],
 takeout:[330,750,(g,w,h)=>{poster(g,w,h,'#f4f3ee',[[.30,.43,.21,'#b2502c'],[.70,.41,.20,'#5d7a34'],[.29,.64,.24,'#a5321f'],[.72,.55,.20,'#c9b48c'],[.72,.68,.20,'#b2662c'],[.29,.87,.24,'#8c3a22']]);bag(g,w*.20,14,w*.60,h*.32);poly(g,'#7c3b2a',[[210,640],[300,560],[318,590],[232,690]])}],
 kebabs:[330,750,(g,w,h)=>{poster(g,w,h,'#f3f2ed',[[.34,.13,.22,'#c08a4a'],[.62,.29,.25,'#a8512e'],[.62,.52,.25,'#b5361f'],[.30,.88,.20,'#b26a35'],[.74,.88,.20,'#a8532c']]);down(g,'おいしいケバブ',36,240,54,44,'#b3222a',jp,700)}],
 eatin:[330,750,(g,w,h)=>{fill(g,'#f8d51a',0,0,w,h);diamonds(g,40,52,38,64);words(g,'EAT IN OK',98,122,40,186,'#201b17',latin,800,.5);bag(g,214,8,106,148);plate(g,172,230,92,'#e6bd74','#b57a3c',.5);fill(g,'#8f9094',44,330,112,104,6);fill(g,'#34363a',0,560,166,130);disc(g,52,580,40,'#d9b173',.35);disc(g,126,592,34,'#d9b173',.35);rows(g,16,186,12,9,34,20,'#a8862a')}],
 teal:[330,750,(g,w,h)=>poster(g,w,h,'#2f8791',[[.5,.22,.33,'#b8592c'],[.5,.55,.33,'#c98a3e'],[.5,.85,.30,'#8d4326']])],
 board:[420,590,(g,w,h)=>{fill(g,'#f7f7f5',0,0,w,h);disc(g,292,130,92,'#e9e7e2');disc(g,318,140,64,'#7d3a1c');disc(g,250,132,44,'#f8f7f2');words(g,'サムライカレー',292,40,36,176,'#25408a',jp,700,.5);words(g,'SAMURAI CURRY',300,236,30,170,'#b3222a',latin,700,.5);plate(g,206,276,38,'#7d3a1c','#e9e7e2',.7);g.strokeStyle='#2a2826';g.lineWidth=2;g.strokeRect(44,330,330,212);rows(g,56,346,306,12,16,5,'#8f8c87')}],
 flagBD:[150,100,(g,w,h)=>{fill(g,'#0c6b4f',0,0,w,h);disc(g,68,50,33,'#e0303f')}],
 flagJP:[150,100,(g,w,h)=>{fill(g,'#f5f5f3',0,0,w,h);disc(g,75,50,30,'#be0c2e')}],
 flagTR:[150,100,(g,w,h)=>{fill(g,'#d81920',0,0,w,h);disc(g,50,50,25,'#fff');disc(g,56,50,20,'#d81920');g.beginPath();for(let i=0;i<10;i++){const r=i%2?5:12.5,t=PI+i*PI/5;g.lineTo(84+r*cos(t),50+r*sin(t))}g.closePath();g.fillStyle='#fff';g.fill()}],
 flagIN:[150,100,(g,w,h)=>{fill(g,'#f2913c',0,0,w,34);fill(g,'#f6f5f1',0,33,w,34);fill(g,'#1b8a3c',0,66,w,34);g.strokeStyle='#1d2f7c';g.lineWidth=2.4;g.beginPath();g.arc(75,50,14,0,2*PI);g.stroke();for(let i=0;i<12;i++){g.beginPath();g.moveTo(75,50);g.lineTo(75+14*cos(i*PI/6),50+14*sin(i*PI/6));g.lineWidth=.9;g.stroke()}}],
 exit:[130,130,(g,w,h)=>{fill(g,'#0f9a52',0,0,w,h);fill(g,'#f2fbf4',70,22,40,86);disc(g,56,34,9,'#f2fbf4');g.strokeStyle='#f2fbf4';g.lineWidth=11;g.lineCap='round';for(const p of [[[54,46],[46,70]],[[46,70],[62,84],[58,106]],[[46,70],[34,86],[18,88]],[[52,50],[70,62]],[[52,50],[34,58]]]){g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.stroke()}}],
 step:[200,130,(g,w,h)=>{fill(g,'#e6c018',0,0,w,h);fill(g,'#1c1a16',12,10,w-24,14);for(const x of [66,130]){disc(g,x,62,17,'#1c1a16',1.35);disc(g,x+2,102,12,'#1c1a16')}}]
}
// 実物が小さい、または細部の少ない面は小さく納める。
const small={norenCow:.8,noren1:.8,noren2:.8,noren3:.8,norenEnd:.8,lit:.7,navy:.6,meat:.25,cape:.8,sign:.92,samurai:.55,takeout:.72,kebabs:.72,eatin:.72,teal:.6,board:.8,exit:.7,step:.6}
const size=([key,[w,h]])=>[w,h].map(x=>Math.round(x*(small[key]||1)))
export function prints(mobile){
 const q=mobile?.5:1,canvas=document.createElement('canvas');canvas.width=W*q;canvas.height=H*q
 const g=pen(canvas.getContext('2d'),letters);g.scale(q,q);g.fillStyle='#000';g.fillRect(0,0,W,H)
 // 空いた矩形の一覧へ、背の高い順に、上・左から詰める。
 const at={};let foot=0,used=0,free=[[0,0,W,H]]
 for(const [key,[w0,h0,draw]] of Object.entries(cells).sort((a,b)=>size(b)[1]-size(a)[1]||size(b)[0]-size(a)[0])){
  const [w,h]=size([key,[w0,h0]]),e=w+8,f=h+8,spot=free.filter(q=>q[2]>=e&&q[3]>=f).sort((a,b)=>a[1]+f-(b[1]+f)||a[0]-b[0])[0]
  if(!spot)throw Error('印刷面の領域が足りません '+key)
  const [X,Y]=spot,x=X+4,y=Y+4,next=[]
  for(const q of free){
   const [a,b,c,d]=q;if(X>=a+c||X+e<=a||Y>=b+d||Y+f<=b){next.push(q);continue}
   if(X>a)next.push([a,b,X-a,d]);if(X+e<a+c)next.push([X+e,b,a+c-X-e,d]);if(Y>b)next.push([a,b,c,Y-b]);if(Y+f<b+d)next.push([a,Y+f,c,b+d-Y-f])
  }
  free=next.filter((q,i)=>!next.some((r,j)=>j!==i&&r[0]<=q[0]&&r[1]<=q[1]&&r[0]+r[2]>=q[0]+q[2]&&r[1]+r[3]>=q[1]+q[3]&&(j<i||r[2]*r[3]>q[2]*q[3])))
  foot=Math.max(foot,Y+f);used+=e*f
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.scale(w/w0,h/h0);draw(g,w0,h0);g.restore()
  at[key]={x:(x+1.5)/W,y:(y+1.5)/H,w:(w-3)/W,h:(h-3)/H,ratio:w0/h0}
 }
 const texture=new T.CanvasTexture(canvas);texture.flipY=false;texture.anisotropy=mobile?2:8;fixedPrint(texture)
 return {at,texture,canvas,used:foot,share:used/W/H,dispose(){texture.dispose();canvas.width=canvas.height=1}}
}
